-- db.sql — canonical schema for Purrdoku (Supabase / PostgreSQL, schema `purrdoku`)
-- This file is the single source of truth for recreating the database from scratch.
-- It is NOT a migration history — it always reflects the current desired state.
-- Changes go through a new migrations/NNN_*.sql AND an update here.

create schema if not exists purrdoku;

create table if not exists purrdoku.visits (
  id bigint generated always as identity primary key,
  code text not null check (code ~ '^[a-z0-9-]{1,16}$'), -- the `t` of /qr?t=
  visitor uuid not null, -- random, kept in the browser: only to count unique visitors
  device text not null check (device in ('mobile', 'desktop')),
  country text check (length(country) <= 2), -- ej: "MX"
  city text check (length(city) <= 80),
  browser text check (length(browser) <= 30),
  os text check (length(os) <= 30),
  is_bot boolean not null default false,
  agent text check (length(agent) <= 300), -- only for bots
  created_at timestamptz not null default now()
);

create index if not exists idx_visits_created_at on purrdoku.visits (created_at desc);

-- The key that opens the stats panel. It is generated here and never leaves the database.
create table if not exists purrdoku.admin (
  key text primary key
);

insert into purrdoku.admin (key)
  select replace(gen_random_uuid()::text, '-', '')
  where not exists (select 1 from purrdoku.admin);

-- Anyone can add a visit; nobody can read the tables directly.
alter table purrdoku.visits enable row level security;
alter table purrdoku.admin enable row level security;

drop policy if exists "visits: anyone can insert" on purrdoku.visits;
create policy "visits: anyone can insert"
  on purrdoku.visits for insert to anon, authenticated with check (true);

grant usage on schema purrdoku to anon, authenticated;
grant insert (code, visitor, device, country, city, browser, os, is_bot, agent) on purrdoku.visits to anon, authenticated;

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

grant execute on function purrdoku.stats(text, text) to anon, authenticated;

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

create table if not exists purrdoku.own_visitors (
  visitor uuid primary key,
  created_at timestamptz not null default now()
);

-- Only reachable through the functions below, which ask for the key.
alter table purrdoku.own_visitors enable row level security;

create or replace function purrdoku.own_visitor_list(p_key text)
returns jsonb
language sql
security definer
stable
set search_path = ''
as $$
  select case when exists (select 1 from purrdoku.admin where key = p_key) then
    (select coalesce(jsonb_agg(visitor), '[]'::jsonb) from purrdoku.own_visitors)
  end;
$$;

create or replace function purrdoku.mark_visitor(p_key text, p_visitor uuid, p_mine boolean)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not exists (select 1 from purrdoku.admin where key = p_key) then
    return;
  end if;

  if p_mine then
    insert into purrdoku.own_visitors (visitor) values (p_visitor)
      on conflict (visitor) do nothing;
  else
    delete from purrdoku.own_visitors where visitor = p_visitor;
  end if;
end;
$$;

grant execute on function purrdoku.own_visitor_list(text) to anon, authenticated;
grant execute on function purrdoku.mark_visitor(text, uuid, boolean) to anon, authenticated;
