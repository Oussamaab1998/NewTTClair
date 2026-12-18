-- SQL tests of public.ingest_events (supabase/migrations/20261218200000_analytics_events.sql).
-- Run in Studio's SQL Editor or with the Supabase connector's execute_sql.
-- Nothing is kept: the block ends with an error that undoes everything, and
-- the error's message is the list of results. Every line must read as its
-- name says.
do $$
declare
  g uuid := gen_random_uuid();  -- a guest
  a uuid := gen_random_uuid();  -- an account
  r jsonb := '{}'::jsonb;
  now_ms bigint := (extract(epoch from now()) * 1000)::bigint;
  base jsonb;
  hdr jsonb := '{"appVersion":"0.0.1","platform":"ios","osVersion":"26.0","language":"fr","explainLanguage":"ar-TN","track":"4s-m","phone":"p1-0123456789abcdef","dropped":0,"expired":0}';
  v jsonb;
  big jsonb;
begin
  insert into auth.users (id, aud, role, email, is_anonymous) values
    (g, 'authenticated', 'authenticated', null, true),
    (a, 'authenticated', 'authenticated', 'sqltest-ev@pseudo.mathclair.invalid', false);
  base := jsonb_build_object('sessionId', 'board-x-1', 'studentId', 'local-anon',
    'exerciseId', '4s-ln-ex1', 'questionId', '1a', 'stepId', 's3', 'contentVersion', 'v1');

  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', g, 'role', 'authenticated', 'is_anonymous', true)::text, true);

  v := public.ingest_events(hdr, jsonb_build_array(
    base || jsonb_build_object('id', 'ev-1', 'ts', now_ms, 't', 'error_noted', 'misconceptionId', 'mut.inf_sign', 'source', 'line'),
    base || jsonb_build_object('id', 'ev-2', 'ts', now_ms, 't', 'llm_call', 'requestId', 'x'),
    base || jsonb_build_object('id', 'ev-3', 'ts', now_ms, 't', 'component_event', 'component', 'LinesEditor', 'name', 'line_wrong', 'text', 'my name is Ali', 'payload', jsonb_build_object('raw', 'x+1', 'where', 'whole')),
    base || jsonb_build_object('id', 'ev-4', 'ts', now_ms + 3 * 86400000, 't', 'dock', 'action', 'fold', 'via', 'tap'),
    base || jsonb_build_object('id', 'ev 5', 'ts', now_ms, 't', 'dock', 'action', 'fold', 'via', 'tap'),
    jsonb_build_object('id', 'ev-6', 'ts', now_ms, 't', 'dock')
  ));
  r := r || jsonb_build_object('1_first_batch_accepted2_skipped4', v);
  v := public.ingest_events(hdr, jsonb_build_array(
    base || jsonb_build_object('id', 'ev-1', 'ts', now_ms, 't', 'error_noted', 'misconceptionId', 'mut.inf_sign', 'source', 'line')));
  r := r || jsonb_build_object('2_same_event_again_accepted0', v -> 'accepted');
  begin
    perform 1 from analytics.events;
    r := r || jsonb_build_object('3_phone_reads_events', 'READ (bad)');
  exception when insufficient_privilege then
    r := r || jsonb_build_object('3_phone_reads_events', 'refused');
  end;
  big := (select jsonb_agg(base || jsonb_build_object('id', 'b-' || i, 'ts', now_ms, 't', 'dock')) from generate_series(1, 501) i);
  begin
    perform public.ingest_events(hdr, big);
    r := r || jsonb_build_object('4_501_events', 'taken (bad)');
  exception when sqlstate '22023' then
    r := r || jsonb_build_object('4_501_events', 'refused');
  end;
  begin
    perform public.ingest_events('[]'::jsonb, '[]'::jsonb);
    r := r || jsonb_build_object('5_header_not_object', 'taken (bad)');
  exception when sqlstate '22023' then
    r := r || jsonb_build_object('5_header_not_object', 'refused');
  end;

  -- The account: is_guest false, its own rows.
  perform set_config('request.jwt.claims', json_build_object('sub', a, 'role', 'authenticated')::text, true);
  v := public.ingest_events(hdr - 'phone', jsonb_build_array(
    base || jsonb_build_object('id', 'ev-1', 'ts', now_ms, 't', 'bac', 'action', 'paper')));
  r := r || jsonb_build_object('6_account_same_id_other_user_accepted1', v -> 'accepted');

  -- No session at all.
  perform set_config('request.jwt.claims', '{}', true);
  begin
    perform public.ingest_events(hdr, '[]'::jsonb);
    r := r || jsonb_build_object('7_no_session', 'taken (bad)');
  exception when sqlstate '28000' then
    r := r || jsonb_build_object('7_no_session', 'refused');
  end;
  set local role anon;
  begin
    perform public.ingest_events(hdr, '[]'::jsonb);
    r := r || jsonb_build_object('8_anon_role', 'ran (bad)');
  exception when insufficient_privilege then
    r := r || jsonb_build_object('8_anon_role', 'refused');
  end;

  reset role;
  r := r || jsonb_build_object(
    '9_guest_rows', (select jsonb_agg(jsonb_build_object('id', id, 't', t, 'action', action, 'data', data) order by id) from analytics.events where user_id = g),
    '10_guest_batches', (select jsonb_agg(jsonb_build_array(is_guest, track, length(phone_hash), accepted, skipped)) from analytics.batches where user_id = g),
    '11_account_batch', (select jsonb_agg(jsonb_build_array(is_guest, phone_hash is null)) from analytics.batches where user_id = a));

  -- 200 batches in a day: the next one waits.
  insert into analytics.batches (user_id, is_guest, events, accepted, skipped)
    select g, true, 0, 0, 0 from generate_series(1, 200);
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', g, 'role', 'authenticated', 'is_anonymous', true)::text, true);
  r := r || jsonb_build_object('12_rate', public.ingest_events(hdr, '[]'::jsonb));

  raise exception 'RESULTS %', r;
end;
$$;
