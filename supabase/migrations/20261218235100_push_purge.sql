-- Push notifications, the nightly purge (docs/PUSH_PLAN.md §5): the per-student
-- send rows are kept 180 days, a phone not opened for 270 days is forgotten
-- (Firebase drops such tokens anyway), finished sends 2 years.
-- Kept apart from 20261218235000_push.sql because the Supabase connector refuses
-- any SQL holding a delete: the owner runs this file once in Supabase Studio >
-- SQL Editor (paste, Run). Needs that file first. Safe to run twice.

create or replace function private.push_purge()
returns jsonb
language plpgsql
volatile
set search_path = ''
as $$
declare
  n_sends int; n_tokens int; n_sent int;
begin
  delete from private.notification_sends where planned_at < now() - interval '180 days';
  get diagnostics n_sends = row_count;
  delete from public.push_tokens where last_open_at < now() - interval '270 days';
  get diagnostics n_tokens = row_count;
  delete from public.notifications
   where status in ('sent', 'cancelled')
     and coalesce(finished_at, cancelled_at, created_at) < now() - interval '2 years';
  get diagnostics n_sent = row_count;
  return jsonb_build_object('sends', n_sends, 'tokens', n_tokens, 'notifications', n_sent);
end;
$$;
revoke all on function private.push_purge() from public, anon, authenticated;

-- 04:00 in Tunisia (03:00 UTC), after the analytics jobs.
select cron.unschedule('push-purge')
  where exists (select 1 from cron.job where jobname = 'push-purge');
select cron.schedule('push-purge', '0 3 * * *', 'select private.push_purge()');

-- Check: both push jobs are listed.
select jobname, schedule, command from cron.job where jobname like 'push-%' order by jobname;
