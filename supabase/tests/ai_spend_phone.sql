-- SQL tests of a guest's AI spend counted per phone key
-- (supabase/migrations/20261218100000_ai_spend_phone.sql).
-- Run in Studio's SQL Editor or with the Supabase connector's execute_sql.
-- Nothing is kept: the block ends with an error that undoes everything, and
-- the error's message is the list of results. Every line must read as its
-- name says (run on 2026-12-18: all 5 as expected; the same check was also
-- run as a rolled-back transaction on two real guests of one simulator).
do $$
declare
  g1 uuid := gen_random_uuid();  -- a guest
  g2 uuid := gen_random_uuid();  -- the same phone after a reinstall: a new guest
  a uuid := gen_random_uuid();   -- an account on that phone
  k text := 'p1-sqltest-phone-key';
  r jsonb := '{}'::jsonb;
  m numeric;
begin
  insert into auth.users (id, aud, role, is_anonymous) values
    (g1, 'authenticated', 'authenticated', true),
    (g2, 'authenticated', 'authenticated', true),
    (a, 'authenticated', 'authenticated', false);

  perform public.ai_charge(g1, true, 'd:2026-12-18', 'm:2026-12', 0.4, k);
  perform public.ai_charge(g2, true, 'd:2026-12-18', 'm:2026-12', 0.3, k);
  select usd into m from public.ai_spend_phone where phone_key = k and period = 'm:2026-12';
  r := r || jsonb_build_object('1 phone month = both guests (0.7)', m);
  select usd into m from public.ai_spend where user_id = g2 and period = 'm:2026-12';
  r := r || jsonb_build_object('2 the new guest alone (0.3)', m);

  perform public.ai_charge(a, false, 'd:2026-12-18', 'm:2026-12', 0.5, k);
  select usd into m from public.ai_spend_phone where phone_key = k and period = 'm:2026-12';
  r := r || jsonb_build_object('3 an account does not count on the phone (0.7)', m);

  perform public.ai_charge(g1, true, 'd:2026-12-18', 'm:2026-12', 0.1, null);
  select usd into m from public.ai_spend_phone where phone_key = k and period = 'm:2026-12';
  r := r || jsonb_build_object('4 no phone key: phone unchanged (0.7)', m);

  r := r || jsonb_build_object(
    '5 the app cannot read or write it (false false)',
    array[has_table_privilege('authenticated', 'public.ai_spend_phone', 'select'),
          has_table_privilege('authenticated', 'public.ai_spend_phone', 'insert')]);

  raise exception 'results (all undone): %', r;
end;
$$;
