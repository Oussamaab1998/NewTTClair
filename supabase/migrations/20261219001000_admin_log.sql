-- The owner's dashboard (../mathclair-admin, docs/ADMIN_DASHBOARD_PLAN.md):
-- one row per action taken from it. No foreign key to auth.users, so the
-- row stays after an account is deleted. Never a code or a password: only
-- ids, the batch label, months, dates and the owner's own note.
create table private.admin_log (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  action text not null check (action in (
    'code_made', 'extend', 'stop', 'free_phone', 'new_password', 'delete_account',
    'min_version', 'codes_made', 'codes_cancelled'
  )),
  user_id uuid,
  detail jsonb not null default '{}'::jsonb check (length(detail::text) <= 2000),
  note text check (note is null or length(note) <= 300)
);
create index admin_log_at on private.admin_log (at desc);
create index admin_log_user on private.admin_log (user_id, at desc);

comment on table private.admin_log is
  'Actions taken from the owner''s local dashboard; read by its «Dernières activations». Server only.';

revoke all on table private.admin_log from public, anon, authenticated;
