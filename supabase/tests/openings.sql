-- SQL test of openings_now (supabase/migrations/20261219002000_openings.sql).
-- Run on 2026-12-18 with the connector: all 8 as expected, nothing kept.
-- Nothing is kept: the block ends with an error that undoes everything, and
-- the error's message is the list of results.
do $$
declare
  g uuid := gen_random_uuid();  -- a guest
  a uuid := gen_random_uuid();  -- an account without access
  f uuid := gen_random_uuid();  -- an account with full access
  r jsonb := '{}'::jsonb;
  v jsonb;
  o_all uuid; o_ln uuid; o_acc uuid; o_later uuid; o_closed uuid; o_past uuid; o_far uuid;
begin
  insert into auth.users (id, aud, role, email, is_anonymous) values
    (g, 'authenticated', 'authenticated', null, true),
    (a, 'authenticated', 'authenticated', 'sqltest-op-a@pseudo.mathclair.invalid', false),
    (f, 'authenticated', 'authenticated', 'sqltest-op-f@pseudo.mathclair.invalid', false);
  insert into public.access (user_id, plan, valid_until) values (f, 'full', now() + interval '30 days');

  insert into public.openings (what, tracks, audience, title, starts_at, ends_at)
    values ('all', '{}', 'no_access', 'SQLTEST all', now() - interval '1 hour', now() + interval '2 days') returning id into o_all;
  insert into public.openings (what, chapter_id, exercises, tracks, audience, title, starts_at, ends_at)
    values ('chapter', '4s-m.ln', '{4s-m-ln-ex1,4s-m-ln-ex2}', '{4s-m}', 'guests', 'SQLTEST ln', now() - interval '1 hour', now() + interval '3 days') returning id into o_ln;
  insert into public.openings (what, exercises, tracks, audience, title, starts_at, ends_at)
    values ('exercise', '{bac2024-ex2}', '{4s-m,4s-se}', 'accounts_no_access', 'SQLTEST acc', now() - interval '1 hour', now() + interval '1 day') returning id into o_acc;
  insert into public.openings (what, tracks, title, starts_at, ends_at)
    values ('class', '{4s-m}', 'SQLTEST later', now() + interval '3 days', now() + interval '5 days') returning id into o_later;
  insert into public.openings (what, title, starts_at, ends_at, closed_at)
    values ('all', 'SQLTEST closed', now() - interval '1 hour', now() + interval '1 day', now()) returning id into o_closed;
  insert into public.openings (what, title, starts_at, ends_at)
    values ('all', 'SQLTEST past', now() - interval '3 days', now() - interval '1 hour') returning id into o_past;
  insert into public.openings (what, title, starts_at, ends_at)
    values ('all', 'SQLTEST far', now() + interval '10 days', now() + interval '12 days') returning id into o_far;

  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', g, 'role', 'authenticated')::text, true);
  v := public.openings_now('4s-m');
  r := r || jsonb_build_object('1_guest_4s_m', (select jsonb_agg(e->>'title' order by e->>'title') from jsonb_array_elements(v) e));
  v := public.openings_now('4s-se');
  r := r || jsonb_build_object('2_guest_4s_se', (select jsonb_agg(e->>'title' order by e->>'title') from jsonb_array_elements(v) e));
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  v := public.openings_now('4s-m');
  r := r || jsonb_build_object('3_account_4s_m', (select jsonb_agg(e->>'title' order by e->>'title') from jsonb_array_elements(v) e),
    '3_shape', (select e - 'id' - 'startsAt' - 'endsAt' from jsonb_array_elements(v) e where e->>'title' = 'SQLTEST acc'));
  v := public.openings_now(null);
  r := r || jsonb_build_object('4_no_class', (select jsonb_agg(e->>'title' order by e->>'title') from jsonb_array_elements(v) e));
  perform set_config('request.jwt.claims', json_build_object('sub', f, 'role', 'authenticated')::text, true);
  r := r || jsonb_build_object('5_full_access_sees_nothing', public.openings_now('4s-m'));
  begin
    perform 1 from public.openings;
    r := r || jsonb_build_object('6_phone_cannot_read_table', false);
  exception when insufficient_privilege then
    r := r || jsonb_build_object('6_phone_cannot_read_table', true);
  end;
  reset role;
  r := r || jsonb_build_object('7_anon_cannot_call', not has_function_privilege('anon', 'public.openings_now(text)', 'execute'));

  begin
    insert into public.openings (what, title, starts_at, ends_at) values ('chapter', 'x', now(), now() + interval '1 day');
    r := r || jsonb_build_object('8_bad_rows_refused', false);
  exception when check_violation then
    begin
      insert into public.openings (what, tracks, title, starts_at, ends_at) values ('all', '{"4s-m; drop"}', 'x', now(), now() + interval '1 day');
      r := r || jsonb_build_object('8_bad_rows_refused', false);
    exception when check_violation then
      r := r || jsonb_build_object('8_bad_rows_refused', true);
    end;
  end;
  raise exception 'RESULTS %', r;
end $$;
