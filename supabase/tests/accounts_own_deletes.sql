-- SQL tests of claim_device and delete_my_account
-- (supabase/migrations/20261217230100_accounts_own_deletes.sql).
-- Run in Studio's SQL Editor or with the connector's execute_sql.
-- Nothing is kept: the block ends with an error that undoes everything, and
-- the error's message is the list of results (run on 2026-12-18 with the
-- connector, which accepted it: all 17 as expected).
do $$
declare
  a uuid := gen_random_uuid();  -- an account
  g uuid := gen_random_uuid();  -- a guest
  s1 uuid := gen_random_uuid(); -- a's session on phone 1
  s2 uuid := gen_random_uuid(); -- a's session on phone 2
  r jsonb := '{}'::jsonb;
begin
  insert into auth.users (id, aud, role, email, is_anonymous) values
    (a, 'authenticated', 'authenticated', 'sqltest-own@pseudo.mathclair.invalid', false),
    (g, 'authenticated', 'authenticated', null, true);
  insert into auth.sessions (id, user_id, created_at, updated_at) values
    (s1, a, now(), now()), (s2, a, now(), now());
  insert into public.codes (hash, months, batch) values (private.code_hash('TSTE2345'), 12, 'SQL TEST');

  set local role authenticated;

  -- phone 1
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'session_id', s1)::text, true);
  r := r || jsonb_build_object('1_claim_first', public.claim_device('dev-one-0001'));
  r := r || jsonb_build_object('2_claim_same', public.claim_device('dev-one-0001'));
  r := r || jsonb_build_object('3_redeem', public.redeem('TSTE2345', 'dev-one-0001') ->> 'ok');

  -- phone 2
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'session_id', s2)::text, true);
  r := r || jsonb_build_object('4_claim_other', public.claim_device('dev-two-0002'));
  r := r || jsonb_build_object('5_status_other', public.account_status('dev-two-0002') -> 'active');
  r := r || jsonb_build_object('6_take_over', public.claim_device('dev-two-0002', true));
  r := r || jsonb_build_object('7_status_now', public.account_status('dev-two-0002') -> 'active');
  r := r || jsonb_build_object('8_bad_key', public.claim_device('short') ->> 'reason');

  -- a guest
  perform set_config('request.jwt.claims', json_build_object('sub', g, 'role', 'authenticated', 'is_anonymous', true)::text, true);
  r := r || jsonb_build_object('9_guest_claim', public.claim_device('dev-gst-0003') ->> 'reason');
  r := r || jsonb_build_object('10_guest_delete', public.delete_my_account());

  reset role;
  r := r || jsonb_build_object(
    '11_phone1_session_gone', not exists (select 1 from auth.sessions where id = s1),
    '12_phone2_session_kept', exists (select 1 from auth.sessions where id = s2));

  -- the account deletes itself (from phone 2)
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated', 'session_id', s2)::text, true);
  r := r || jsonb_build_object('13_delete', public.delete_my_account());
  reset role;
  r := r || jsonb_build_object(
    '14_user_gone', not exists (select 1 from auth.users where id = a),
    '15_access_gone', not exists (select 1 from public.access where user_id = a),
    '16_code_still_used', (select used_at is not null and used_by is null from public.codes where hash = private.code_hash('TSTE2345')),
    '17_guest_kept', exists (select 1 from auth.users where id = g));

  -- Expected: 1 ok, 2 ok, 3 true, 4 other_device, 5 false, 6 ok + took_over,
  -- 7 true, 8 bad_device, 9 signed_out, 10 ok false, 11 true, 12 true,
  -- 13 ok, 14-17 true.
  raise exception 'RESULTS %', r;  -- undoes everything above
end $$;
