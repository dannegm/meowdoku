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
grant insert (code, visitor, device) on purrdoku.visits to anon, authenticated;

create or replace function purrdoku.stats(p_key text, p_timezone text default 'UTC')
returns jsonb
language sql
security definer
stable
set search_path = ''
as $$
  select case when exists (select 1 from purrdoku.admin where key = p_key) then
    jsonb_build_object(
      'total', (select count(*) from purrdoku.visits),
      'uniques', (select count(distinct visitor) from purrdoku.visits),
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
          from purrdoku.visits
          group by code
        ) c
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
          left join purrdoku.visits v
            on (v.created_at at time zone p_timezone)::date = day::date
          group by day
        ) d
      )
    )
  end;
$$;

grant execute on function purrdoku.stats(text, text) to anon, authenticated;
