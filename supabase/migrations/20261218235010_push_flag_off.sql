-- The server flag `mathclair.push_server` (lets push_next move a send's status
-- past the guard) is switched off again at the end of each server step, so a
-- later statement in the same transaction meets the guard (found by
-- supabase/tests/push.sql, lines 19-21).
create or replace function private.push_finish()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform set_config('mathclair.push_server', 'on', true);
  update public.notifications n
     set status = 'sent', finished_at = now()
   where n.status = 'sending'
     and not exists (
       select 1 from private.notification_sends s
       where s.notification_id = n.id and s.result in ('planned', 'sending'));
  perform set_config('mathclair.push_server', 'off', true);
end;
$$;
revoke all on function private.push_finish() from public, anon, authenticated;
