-- Migration 005 — Keep which visitors are one's own
-- Run in Supabase SQL Editor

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
