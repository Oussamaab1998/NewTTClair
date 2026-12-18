-- Decision data, stage E4, part 2 (docs/EVENTS_PLAN.md §7.2, owner's
-- answer 6): raw events and batches kept 30 days, the small tables 2 years.
-- Kept apart from 20261218230000_analytics_reports.sql because the Supabase
-- connector refuses any SQL holding a delete: the owner runs this file once
-- in Supabase Studio > SQL Editor (paste, Run). Needs that file first.
-- Safe to run twice.

create or replace function analytics.purge()
returns jsonb
language plpgsql
volatile
set search_path = ''
as $$
declare
  n_events int; n_batches int; n_days int; n_steps int; n_runs int; n_students int; n_logs int;
begin
  delete from analytics.events where received_at < now() - interval '30 days';
  get diagnostics n_events = row_count;
  delete from analytics.batches where received_at < now() - interval '30 days';
  get diagnostics n_batches = row_count;
  delete from analytics.student_days where day < (now() - interval '2 years')::date;
  get diagnostics n_days = row_count;
  delete from analytics.step_days where day < (now() - interval '2 years')::date;
  get diagnostics n_steps = row_count;
  delete from analytics.question_runs where ended_at < now() - interval '2 years';
  get diagnostics n_runs = row_count;
  delete from analytics.students where last_seen < now() - interval '2 years';
  get diagnostics n_students = row_count;
  delete from analytics.rollup_runs where started_at < now() - interval '90 days';
  get diagnostics n_logs = row_count;
  return jsonb_build_object('events', n_events, 'batches', n_batches, 'student_days', n_days,
    'step_days', n_steps, 'question_runs', n_runs, 'students', n_students, 'rollup_runs', n_logs);
end;
$$;
revoke all on function analytics.purge() from public, anon, authenticated;

-- 03:30 in Tunisia, after the nightly summary (analytics-rollup at 03:00).
select cron.unschedule('analytics-purge')
  where exists (select 1 from cron.job where jobname = 'analytics-purge');
select cron.schedule('analytics-purge', '30 2 * * *', 'select analytics.purge()');

-- Check: both jobs are listed.
select jobname, schedule, command from cron.job where jobname like 'analytics-%' order by jobname;
