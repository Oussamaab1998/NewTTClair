-- SQL tests of the push tables and functions (supabase/migrations/20261218235000_push.sql).
-- Run in Studio's SQL Editor or with the Supabase connector's execute_sql, in the
-- daytime (07:00-21:59 Tunis; at night only test sends leave, and the block
-- says so). Nothing is kept: the block ends with an error that undoes everything,
-- and the error's message is the list of results. Every line must read as its
-- name says (run on 2026-12-18 at 14:00: all 40 as expected). Run it when no
-- real send is due (push_next handles every due row).
do $$
declare
  g uuid := gen_random_uuid();  -- a guest, 4s maths
  a uuid := gen_random_uuid();  -- an account, 4s maths, access ends in 3 days
  b uuid := gen_random_uuid();  -- an account, 3s sciences, access for a year
  c uuid := gen_random_uuid();  -- a guest, 3s sciences, last open 20 days ago
  t uuid := gen_random_uuid();  -- the owner's test account
  run1 uuid := gen_random_uuid();
  run2 uuid := gen_random_uuid();
  n1 uuid; n2 uuid; n3 uuid; n4 uuid; nt uuid;
  r jsonb := '{}'::jsonb;
  v jsonb;
  ok boolean;
begin
  if private.is_night(now()) then
    raise exception 'RESULTS night: run this test between 07:00 and 21:59 Tunis time';
  end if;
  insert into auth.users (id, aud, role, email, is_anonymous) values
    (g, 'authenticated', 'authenticated', null, true),
    (a, 'authenticated', 'authenticated', 'sqltest-pa@pseudo.mathclair.invalid', false),
    (b, 'authenticated', 'authenticated', 'sqltest-pb@pseudo.mathclair.invalid', false),
    (c, 'authenticated', 'authenticated', null, true),
    (t, 'authenticated', 'authenticated', 'sqltest-pt@pseudo.mathclair.invalid', false);
  insert into public.access (user_id, valid_until) values
    (a, now() + interval '3 days'), (b, now() + interval '1 year');
  insert into public.push_testers (user_id, note) values (t, 'SQL TEST');

  -- the phones register
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', g, 'role', 'authenticated', 'is_anonymous', true)::text, true);
  r := r || jsonb_build_object('1_G_register', public.push_register('tok-g-0000000000000000000001', 'android', '4s:mathematiques', true) ->> 'ok');
  r := r || jsonb_build_object('2_bad_class', public.push_register('tok-g-0000000000000000000001', 'android', '4s:<b>', true) ->> 'reason');
  r := r || jsonb_build_object('3_bad_platform', public.push_register('tok-g-0000000000000000000001', 'web', null, true) ->> 'reason');
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  perform public.push_register('tok-a-0000000000000000000001', 'ios', '4s:mathematiques', true);
  perform public.push_register('tok-a-0000000000000000000002', 'android', '4s:mathematiques', true);
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  perform public.push_register('tok-b-0000000000000000000001', 'android', '3s:sciences', true);
  perform public.push_register('tok-b-0000000000000000000002', 'android', '3s:sciences', false);
  perform set_config('request.jwt.claims', json_build_object('sub', c, 'role', 'authenticated', 'is_anonymous', true)::text, true);
  perform public.push_register('tok-c-0000000000000000000001', 'ios', '3s:sciences', true);
  perform set_config('request.jwt.claims', json_build_object('sub', t, 'role', 'authenticated')::text, true);
  perform public.push_register('tok-t-0000000000000000000001', 'android', '1s:-', true);

  begin
    perform count(*) from public.push_tokens;
    r := r || jsonb_build_object('4_phone_reads_tokens', true);
  exception when insufficient_privilege then
    r := r || jsonb_build_object('4_phone_reads_tokens', false);
  end;
  begin
    insert into public.notifications (title, body) values ('x', 'y');
    r := r || jsonb_build_object('5_phone_inserts_send', true);
  exception when insufficient_privilege then
    r := r || jsonb_build_object('5_phone_inserts_send', false);
  end;
  reset role;

  update public.push_tokens set last_open_at = now() - interval '20 days' where user_id = c;
  r := r || jsonb_build_object('6_tokens_kept', (select count(*) from public.push_tokens
    where user_id in (g, a, b, c, t)));

  -- the rules of a row
  begin
    insert into public.notifications (title, body, target) values ('T', 'B', 'chapter');
    r := r || jsonb_build_object('7_chapter_needs_id', false);
  exception when check_violation then
    r := r || jsonb_build_object('7_chapter_needs_id', true);
  end;
  begin
    insert into public.notifications (title, body) values (repeat('x', 41), 'B');
    r := r || jsonb_build_object('8_title_41_refused', false);
  exception when check_violation then
    r := r || jsonb_build_object('8_title_41_refused', true);
  end;

  -- N1: everyone in 4s maths, a chapter
  insert into public.notifications (title, body, target, target_id, classes, status)
  values ('Nouveau', 'Un exercice t''attend', 'chapter', '4s-m-ln', '{4s:mathematiques}', 'sent')
  returning id into n1;
  r := r || jsonb_build_object('9_insert_forced_planned', (select status from public.notifications where id = n1));

  v := public.push_next(run1, 500);
  r := r || jsonb_build_object('10_N1_phones', (select count(*) from jsonb_array_elements(v -> 'items') i
    where (i ->> 'n')::uuid = n1));
  r := r || jsonb_build_object('11_N1_students', (select string_agg(case u when g then 'g' when a then 'a' else '?' end, '' order by case u when g then 1 else 2 end)
    from (select distinct (i ->> 'u')::uuid as u from jsonb_array_elements(v -> 'items') i where (i ->> 'n')::uuid = n1) x));
  r := r || jsonb_build_object('12_other_run_busy', public.push_next(run2, 500) -> 'busy');

  -- N2: every class, while N1 is out: g and a already reached today
  insert into public.notifications (title, body, target) values ('Bonjour', 'Reviens', 'home') returning id into n2;
  update public.notifications set body = 'Reviens vite' where id = n2;   -- a planned row may change
  v := public.push_next(run1, 500);
  r := r || jsonb_build_object('13_N2', (select jsonb_object_agg(case s.user_id when g then 'g' when a then 'a' when b then 'b' when c then 'c' when t then 't' end, s.result)
    from private.notification_sends s where s.notification_id = n2));
  r := r || jsonb_build_object('14_b_only_allowed_phone', (select count(*) from jsonb_array_elements(v -> 'items') i
    where (i ->> 'u')::uuid = b));

  -- results: g reached, a failed on both phones, b and c reached
  v := public.push_report(run1, jsonb_build_array(
    jsonb_build_object('n', n1, 'u', g, 'ok_tokens', 1),
    jsonb_build_object('n', n1, 'u', a, 'ok_tokens', 0),
    jsonb_build_object('n', n2, 'u', b, 'ok_tokens', 1),
    jsonb_build_object('n', n2, 'u', c, 'ok_tokens', 1)));
  r := r || jsonb_build_object('15_report_updated', v -> 'updated');
  r := r || jsonb_build_object('16_status', (select jsonb_build_object('n1', (select status from public.notifications where id = n1),
    'n2', (select status from public.notifications where id = n2))));
  r := r || jsonb_build_object('17_counts_n1', (select jsonb_build_object('students', students, 'sent', sent, 'failed', failed)
    from public.notification_counts where notification_id = n1));
  r := r || jsonb_build_object('18_counts_n2', (select jsonb_build_object('sent', sent, 'limit', limit_skipped)
    from public.notification_counts where notification_id = n2));

  -- a sent row cannot change; cancelling a planned one works
  begin
    update public.notifications set title = 'Autre' where id = n1;
    r := r || jsonb_build_object('19_sent_frozen', false);
  exception when raise_exception then
    r := r || jsonb_build_object('19_sent_frozen', true);
  end;
  begin
    update public.notifications set status = 'sent' where id = n2;
    r := r || jsonb_build_object('20_status_by_hand', 'accepted');
  exception when raise_exception then
    r := r || jsonb_build_object('20_status_by_hand', 'refused');
  end;
  insert into public.notifications (title, body, send_at) values ('Plus tard', 'Ce soir', now() + interval '1 hour') returning id into n3;
  update public.notifications set status = 'cancelled' where id = n3 and status in ('planned', 'sending');
  r := r || jsonb_build_object('21_cancelled', (select status || ':' || (cancelled_at is not null) from public.notifications where id = n3));

  -- the audiences (planned or limit both mean «chosen»); tomorrow nobody has a limit
  insert into public.notifications (title, body, audience, status) values ('A', 'B', 'no_access', 'planned') returning id into n4;
  perform private.push_plan(n4);
  r := r || jsonb_build_object('22_no_access', (select string_agg(case user_id when g then 'g' when c then 'c' when t then 't' else '?' end, '' order by 1)
    from private.notification_sends where notification_id = n4));
  insert into public.notifications (title, body, audience) values ('A', 'B', 'ending_7d') returning id into n4;
  perform private.push_plan(n4);
  r := r || jsonb_build_object('23_ending_7d', (select string_agg(case user_id when a then 'a' else '?' end, '')
    from private.notification_sends where notification_id = n4));
  insert into public.notifications (title, body, audience) values ('A', 'B', 'with_access') returning id into n4;
  perform private.push_plan(n4);
  r := r || jsonb_build_object('24_with_access', (select string_agg(case user_id when a then 'a' when b then 'b' else '?' end, '' order by 1)
    from private.notification_sends where notification_id = n4));
  insert into public.notifications (title, body, audience) values ('A', 'B', 'stopped_14d') returning id into n4;
  perform private.push_plan(n4);
  r := r || jsonb_build_object('25_stopped_14d', (select string_agg(case user_id when c then 'c' else '?' end, '')
    from private.notification_sends where notification_id = n4));
  insert into public.notifications (title, body, audience, user_id, classes) values ('A', 'B', 'one', b, '{4s:mathematiques}') returning id into n4;
  perform private.push_plan(n4);
  r := r || jsonb_build_object('26_one_outside_class', (select count(*) from private.notification_sends where notification_id = n4));

  -- the test send: only the tester, even though he is a guest-free account in 1ère
  insert into public.notifications (title, body, is_test) values ('Essai', 'Ceci est un essai', true) returning id into nt;
  v := public.push_next(run1, 500);
  r := r || jsonb_build_object('27_test_goes_to', (select string_agg(case (i ->> 'u')::uuid when t then 't' else '?' end, '')
    from jsonb_array_elements(v -> 'items') i where (i ->> 'n')::uuid = nt));
  perform public.push_done(run1);
  r := r || jsonb_build_object('28_lease_freed', public.push_next(run2, 1) ? 'items');
  perform public.push_done(run2);

  -- the tap
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', g, 'role', 'authenticated', 'is_anonymous', true)::text, true);
  r := r || jsonb_build_object('29_G_opened', public.push_opened(n1) -> 'ok');
  perform set_config('request.jwt.claims', json_build_object('sub', b, 'role', 'authenticated')::text, true);
  r := r || jsonb_build_object('30_B_not_his', public.push_opened(n1) -> 'ok');
  reset role;
  r := r || jsonb_build_object('31_opened_count', (select opened from public.notification_counts where notification_id = n1));

  r := r || jsonb_build_object(
    '32_anon_cannot_register', not has_function_privilege('anon', 'public.push_register(text,text,text,boolean)', 'execute'),
    '33_phone_cannot_push_next', not has_function_privilege('authenticated', 'public.push_next(uuid,int)', 'execute'),
    '34_phone_cannot_read_counts', not has_table_privilege('authenticated', 'public.notification_counts', 'select'),
    '35_tokens_go_with_account', (select confdeltype = 'c' from pg_constraint
      where conrelid = 'public.push_tokens'::regclass and contype = 'f'),
    '36_night_22h', private.is_night('2026-12-18 22:00 Africa/Tunis'::timestamptz),
    '37_day_07h', not private.is_night('2026-12-18 07:00 Africa/Tunis'::timestamptz),
    '38_night_0659', private.is_night('2026-12-18 06:59 Africa/Tunis'::timestamptz),
    '39_cron_token_ok', public.push_cron_ok((select decrypted_secret from vault.decrypted_secrets where name = 'push_cron_token'))
      and not public.push_cron_ok('nope'),
    '40_cron_job', (select count(*) from cron.job where jobname = 'push-send'));

  -- Expected: 1 true, 2 bad_input, 3 bad_input, 4 false, 5 false, 6 7,
  -- 7 true, 8 true, 9 planned, 10 3 (g 1 + a 2), 11 "ga", 12 true,
  -- 13 {g: limit, a: limit, b: sending, c: sending, t: sending}, 14 1,
  -- 15 4, 16 {n1: sent, n2: sending} (t still out), 17 {2, 1, 1},
  -- 18 {sent 2, limit 2}, 19 true, 20 refused, 21 cancelled:true,
  -- 22 "cgt" (order may vary), 23 "a", 24 "ab", 25 "c", 26 0, 27 "t",
  -- 28 true, 29 true, 30 false, 31 1, 32-39 true, 40 1.
  raise exception 'RESULTS %', r;  -- undoes everything above
end $$;
