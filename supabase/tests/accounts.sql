-- SQL tests of the account functions (supabase/migrations/20261217230000_accounts.sql).
-- Run in Studio's SQL Editor or with the Supabase connector's execute_sql.
-- Nothing is kept: the block ends with an error that undoes everything, and
-- the error's message is the list of results. Every line must read as its
-- name says (run on 2026-12-17: all 23 as expected).
--
-- claim_device and delete_my_account (20261217230100_accounts_own_deletes.sql)
-- are tested by supabase/tests/accounts_own_deletes.sql.
do $$
declare
  a uuid := gen_random_uuid();  -- an account
  b uuid := gen_random_uuid();  -- another account
  g uuid := gen_random_uuid();  -- a guest
  r jsonb := '{}'::jsonb;
  v jsonb;
  first_until bigint;
begin
  insert into auth.users (id, aud, role, email, is_anonymous) values
    (a, 'authenticated', 'authenticated', 'sqltest-a@u.mathclair-placeholder.invalid', false),
    (b, 'authenticated', 'authenticated', 'sqltest-b@u.mathclair-placeholder.invalid', false),
    (g, 'authenticated', 'authenticated', null, true);
  insert into public.codes (hash, months, batch, use_before, revoked) values
    (private.code_hash('TSTA2345'), 12, 'SQL TEST', null, false),
    (private.code_hash('TSTB2345'), 6, 'SQL TEST', now() - interval '1 day', false),
    (private.code_hash('TSTC2345'), 6, 'SQL TEST', null, true),
    (private.code_hash('TSTD2345'), 6, 'SQL TEST', null, false);

  set local role authenticated;

  -- A, an account
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  r := r || jsonb_build_object('1_A_check_good', public.check_code('tsta-2345', 'dev-A-0001'));
  r := r || jsonb_build_object('2_A_check_wrong', public.check_code('ZZZZ-ZZZZ', 'dev-A-0001'));
  v := public.redeem('TSTA2345', 'dev-A-0001');
  first_until := (v->>'valid_until')::bigint;
  r := r || jsonb_build_object('3_A_redeem', v ->> 'ok',
    '3_A_months_ok', abs(first_until - (extract(epoch from now() + interval '12 months') * 1000)::bigint) < 60000);
  v := public.redeem('TSTA2345', 'dev-A-0001');
  r := r || jsonb_build_object('4_A_redeem_again_same_end', (v->>'ok')::boolean and (v->>'valid_until')::bigint = first_until);
  r := r || jsonb_build_object('5_A_reads_own_access_same_id', (select user_id = a from public.access));
  r := r || jsonb_build_object('6_A_status_d1', public.account_status('dev-A-0001'));
  r := r || jsonb_build_object('7_A_status_other_phone', public.account_status('dev-X-9999') -> 'active');

  -- B, another account: the used code is refused
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  r := r || jsonb_build_object('8_B_check_used', public.check_code('TSTA2345', 'dev-B-0001'));
  r := r || jsonb_build_object('9_B_redeem_used', public.redeem('TSTA2345', 'dev-B-0001'));
  r := r || jsonb_build_object('10_B_expired', public.redeem('TSTB2345', 'dev-B-0001') ->> 'reason');
  r := r || jsonb_build_object('11_B_revoked', public.check_code('TSTC2345', 'dev-B-0001') ->> 'reason');
  r := r || jsonb_build_object('12_B_sees_no_access_rows', (select count(*) from public.access));
  r := r || jsonb_build_object('13_B_wrong5', public.check_code('YYYYYYYY', 'dev-B-0001') ->> 'reason');
  r := r || jsonb_build_object('14_B_good_after_5_wrong', public.check_code('TSTD2345', 'dev-B-0001') ->> 'reason');

  -- G, a guest: can check, cannot redeem (a login first)
  perform set_config('request.jwt.claims', json_build_object('sub', g, 'role', 'authenticated', 'is_anonymous', true)::text, true);
  r := r || jsonb_build_object('16_G_check', public.check_code('TSTD2345', 'dev-G-0001') ->> 'ok');
  r := r || jsonb_build_object('17_G_redeem', public.redeem('TSTD2345', 'dev-G-0001') ->> 'reason');
  r := r || jsonb_build_object('18_G_tries_by_phone_key', public.check_code('TSTD2345', 'dev-B-0001') ->> 'reason');
  r := r || jsonb_build_object('19_G_status', public.account_status('dev-G-0001'));

  reset role;
  r := r || jsonb_build_object(
    '20_codes_unreadable', not has_table_privilege('authenticated', 'public.codes', 'select'),
    '21_tries_unreadable', not has_table_privilege('authenticated', 'private.code_tries', 'select'),
    '22_anon_cannot_call', not has_function_privilege('anon', 'public.redeem(text,text)', 'execute'),
    '23_code_used_by_A', (select used_by = a from public.codes where hash = private.code_hash('TSTA2345')));

  -- Expected: 1 ok, 2 unknown, 3 true + true, 4 true, 5 true, 6 full + active,
  -- 7 false, 8 used, 9 used, 10 expired, 11 expired, 12 0, 13 unknown,
  -- 14 too_many, 16 true, 17 signed_out, 18 too_many, 19 signed_in false,
  -- 20-23 true.
  raise exception 'RESULTS %', r;  -- undoes everything above
end $$;
