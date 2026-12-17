-- Accounts, part 2 (docs/BACKEND_PLAN.md §2): the two functions that delete,
-- each only the CALLER's own data. Kept apart from 20261217230000_accounts.sql
-- because the Supabase connector refuses any SQL holding a DELETE; the owner
-- runs this file once in Supabase Studio > SQL Editor (paste, Run).
-- Needs 20261217230000_accounts.sql first. Safe to run twice.

-- One phone at a time (§2). Makes this phone the account's active one.
-- When another phone is active: without p_take_over, {ok: false, reason:
-- 'other_device'}; with it, this phone takes over and the account's other
-- sessions are ended (they cannot refresh their token any more; the other
-- phone also sees `active: false` in account_status and signs out).
create or replace function public.claim_device(p_device text, p_take_over boolean default false)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_current text;
  v_session uuid := nullif((select auth.jwt()) ->> 'session_id', '')::uuid;
begin
  if v_uid is null or not private.is_permanent(v_uid) then
    return jsonb_build_object('ok', false, 'reason', 'signed_out');
  end if;
  if p_device is null or length(p_device) not between 8 and 128 then
    return jsonb_build_object('ok', false, 'reason', 'bad_device');
  end if;
  insert into public.devices (user_id, device_key) values (v_uid, p_device)
    on conflict (user_id) do nothing;
  select d.device_key into v_current from public.devices d where d.user_id = v_uid for update;
  if v_current = p_device then
    return jsonb_build_object('ok', true);
  end if;
  if not coalesce(p_take_over, false) then
    return jsonb_build_object('ok', false, 'reason', 'other_device');
  end if;
  update public.devices set device_key = p_device, claimed_at = now() where user_id = v_uid;
  delete from auth.sessions s
    where s.user_id = v_uid and (v_session is null or s.id <> v_session);
  return jsonb_build_object('ok', true, 'took_over', true);
end;
$$;

-- «Supprimer mon compte» (Apple and Google ask for it). Deletes the user;
-- his profile, access and phone go with him (cascade); a used code stays
-- used (codes.used_at). Guests cannot call it.
create or replace function public.delete_my_account()
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null or not private.is_permanent(v_uid) then
    return jsonb_build_object('ok', false);
  end if;
  delete from auth.users u where u.id = v_uid;
  return jsonb_build_object('ok', true);
end;
$$;

revoke all on function public.claim_device(text, boolean) from public, anon;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.claim_device(text, boolean) to authenticated;
grant execute on function public.delete_my_account() to authenticated;
