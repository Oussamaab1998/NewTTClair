-- The push notifications' two app events (docs/PUSH_PLAN.md §4, docs/DATA.md):
-- taken by public.ingest_events like the other app events. Ids only.
insert into analytics.event_types (t, note) values
  ('notif_permission', 'push permission: sheet offered, later, system question asked, answered'),
  ('notif_open', 'a push tapped: notificationId and target only')
on conflict (t) do nothing;
