-- Admin dashboard stage 7 (Notifications, docs/ADMIN_DASHBOARD_PLAN.md):
-- the dashboard logs its sends, cancels and test phones; a send may announce
-- an opening (docs/PUSH_PLAN.md §1: «no foreign key yet; added when
-- `openings` exists»).
alter table private.admin_log drop constraint admin_log_action_check;
alter table private.admin_log add constraint admin_log_action_check check (action in (
  'code_made', 'extend', 'stop', 'free_phone', 'new_password', 'delete_account',
  'min_version', 'codes_made', 'codes_cancelled',
  'opening_made', 'opening_closed', 'opening_extended',
  'notif_made', 'notif_cancelled', 'tester_added', 'tester_removed'
));

alter table public.notifications
  add constraint notifications_opening_fk foreign key (opening_id)
  references public.openings (id) on delete set null;
create index if not exists notifications_opening on public.notifications (opening_id)
  where opening_id is not null;
