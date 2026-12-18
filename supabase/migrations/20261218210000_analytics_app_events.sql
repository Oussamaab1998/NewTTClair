-- Decision data, stage E2 (docs/EVENTS_PLAN.md §5.1): the app's own events.
insert into analytics.event_types (t, note) values
  ('app', 'open, first_open, foreground, background, unclean_exit'),
  ('screen', 'a screen shown (name, exercise, chapter)'),
  ('onboarding', 'class chosen (done) or changed'),
  ('setting', 'explanations language, night mode'),
  ('app_error', 'a JavaScript error: kind, screen, signature (never the message)')
on conflict (t) do nothing;
