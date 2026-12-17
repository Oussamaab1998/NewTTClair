-- Switches every phone reads once per launch (docs/BACKEND_PLAN.md §1,
-- §6.12): minimum app version, feature switches. Readable by any signed-in
-- user (an anonymous guest included: Supabase gives guests the
-- `authenticated` role); nobody can read it without a session. Written only
-- by the owner in Studio (or a migration); the app never writes it.
-- Applied to the project with the Supabase connector on 2026-12-17.

create table public.config (
  key text primary key check (key ~ '^[a-z][a-z0-9_.]{0,63}$'),
  value jsonb not null,
  updated_at timestamptz not null default now()
);

comment on table public.config is
  'Small app switches; read by every signed-in phone, written by the owner only.';

alter table public.config enable row level security;

create policy "config is readable by signed-in users"
  on public.config
  for select
  to authenticated
  using (true);

-- Row-level security already refuses every write (no write policy); the
-- grants say the same, so a future policy cannot open writes by mistake.
revoke all on table public.config from anon, authenticated;
grant select on table public.config to authenticated;

-- 0.0.0: no version is refused yet (the app does not check it yet).
insert into public.config (key, value) values
  ('min_app_version', '"0.0.0"'::jsonb);
