-- Migration 002 — Add country, city, browser, system and bot flag to visits
-- Run in Supabase SQL Editor

alter table purrdoku.visits
  add column if not exists country text check (length(country) <= 2), -- ej: "MX"
  add column if not exists city text check (length(city) <= 80),
  add column if not exists browser text check (length(browser) <= 30),
  add column if not exists os text check (length(os) <= 30),
  add column if not exists is_bot boolean not null default false;

grant insert (country, city, browser, os, is_bot) on purrdoku.visits to anon, authenticated;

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
