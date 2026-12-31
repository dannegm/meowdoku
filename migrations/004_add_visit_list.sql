-- Migration 004 — List every visit with filters, sorting and pages
-- Run in Supabase SQL Editor

-- Also in 003, repeated so this one only needs 001 and 002.
alter table purrdoku.visits
  add column if not exists agent text check (length(agent) <= 300);

grant insert (agent) on purrdoku.visits to anon, authenticated;

-- Bots are counted apart and left out of every other figure.
create or replace function purrdoku.stats(p_key text, p_timezone text default 'UTC')
returns jsonb
language sql
security definer
stable
set search_path = ''
as $$
  with people as (
    select * from purrdoku.visits where not is_bot
  ),
  breakdown as (
    select kind, name, count(*) as total,
      row_number() over (partition by kind order by count(*) desc, name) as rank
    from people,
      lateral (values
        ('countries', country),
        ('cities', city),
        ('browsers', browser),
        ('systems', os)
      ) as field (kind, name)
    where name is not null
    group by kind, name
  )
  select case when exists (select 1 from purrdoku.admin where key = p_key) then
    jsonb_build_object(
      'total', (select count(*) from people),
      'uniques', (select count(distinct visitor) from people),
      'bots', (select count(*) from purrdoku.visits where is_bot),
      'codes', (
        select coalesce(jsonb_agg(c order by c.total desc), '[]'::jsonb)
        from (
          select
            code,
            count(*) as total,
            count(distinct visitor) as uniques,
            count(*) filter (where device = 'mobile') as mobile,
            count(*) filter (where device = 'desktop') as desktop,
            max(created_at) as last
          from people
          group by code
        ) c
      ),
      'breakdowns', (
        select coalesce(jsonb_object_agg(kind, items), '{}'::jsonb)
        from (
          select kind, jsonb_agg(jsonb_build_object('name', name, 'total', total) order by rank) as items
          from breakdown
          where rank <= 8
          group by kind
        ) b
      ),
      'daily', (
        select jsonb_agg(d order by d.day)
        from (
          select day::date as day, count(v.id) as total
          from generate_series(
            (now() at time zone p_timezone)::date - 29,
            (now() at time zone p_timezone)::date,
            interval '1 day'
          ) as day
          left join people v
            on (v.created_at at time zone p_timezone)::date = day::date
          group by day
        ) d
      )
    )
  end;
$$;

-- One page of visits, people and bots alike, for the table of the panel.
create or replace function purrdoku.visit_list(
  p_key text,
  p_kind text default 'all', -- all | human | bot
  p_code text default '', -- empty: every code
  p_search text default '',
  p_sort text default 'created_at',
  p_dir text default 'desc',
  p_page integer default 1,
  p_per_page integer default 25
)
returns jsonb
language sql
security definer
stable
set search_path = ''
as $$
  with filtered as (
    select
      id, created_at, code, visitor, device, browser, os, country, city, is_bot, agent,
      case p_sort
        when 'is_bot' then is_bot::text
        when 'code' then code
        when 'visitor' then visitor::text
        when 'device' then device
        when 'browser' then browser
        when 'os' then os
        when 'country' then concat_ws(' ', country, city)
        else to_char(created_at at time zone 'UTC', 'YYYYMMDDHH24MISSUS')
      end as sort_key
    from purrdoku.visits
    where (p_kind = 'all' or is_bot = (p_kind = 'bot'))
      and (p_code = '' or code = p_code)
      and (
        p_search = ''
        or position(
          lower(p_search)
          in lower(concat_ws(' ', code, visitor, browser, os, country, city, agent))
        ) > 0
      )
  ),
  sorted as (
    select *, row_number() over (
      order by
        case when p_dir = 'asc' then sort_key end asc nulls last,
        case when p_dir <> 'asc' then sort_key end desc nulls last,
        created_at desc
    ) as row_no
    from filtered
  )
  select case when exists (select 1 from purrdoku.admin where key = p_key) then
    jsonb_build_object(
      'total', (select count(*) from filtered),
      'rows', (
        select coalesce(jsonb_agg(to_jsonb(s) - 'sort_key' - 'row_no' order by s.row_no), '[]'::jsonb)
        from sorted s
        where s.row_no > (greatest(p_page, 1) - 1) * least(p_per_page, 100)
          and s.row_no <= greatest(p_page, 1) * least(p_per_page, 100)
      )
    )
  end;
$$;

grant execute on function purrdoku.visit_list(text, text, text, text, text, text, integer, integer)
  to anon, authenticated;
