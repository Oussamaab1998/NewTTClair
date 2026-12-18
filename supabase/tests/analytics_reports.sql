-- SQL test of the decision-data reports (supabase/migrations/
-- 20261218230000_analytics_reports.sql): made-up events of two students,
-- the nightly job, then every report. Nothing is kept: the block ends with
-- an error that undoes everything; its message is the list of results.
-- Run in Studio's SQL Editor or with the connector's execute_sql.
--
-- Student 1 (4s-m): question 1 with one wrong named line, question 2 at the
-- first try: the exercise and its chapter are done.
-- Student 2 (4s-m), 20 days ago: an unknown wrong line, help level 2, the
-- answer shown, left the question there; stopped since.
do $$
declare
  s1 uuid := gen_random_uuid();
  s2 uuid := gen_random_uuid();
  now_ms timestamptz := now();
  old timestamptz := now() - interval '20 days';
  r jsonb := '{}'::jsonb;
  v jsonb;
  snap jsonb;
begin
  insert into auth.users (id, aud, role, email, is_anonymous) values
    (s1, 'authenticated', 'authenticated', null, true),
    (s2, 'authenticated', 'authenticated', null, true);
  insert into analytics.batches (user_id, is_guest, app_version, platform, language, track, events, accepted, skipped)
  values (s1, true, '0.0.1', 'ios', 'fr', '4s-m', 1, 1, 0),
         (s2, true, '0.0.1', 'android', 'fr', '4s-m', 1, 1, 0);

  v := public.analytics_set_chapters(jsonb_build_object(
    'chapters', jsonb_build_array(
      jsonb_build_object('track', '4s-m', 'chapter_id', 'sqltest.A', 'pos', 1, 'title', 'Chapitre A',
        'exercises', jsonb_build_array(jsonb_build_object('id', 'sqltest-exA', 'questions', jsonb_build_array('1', '2')))),
      jsonb_build_object('track', '4s-m', 'chapter_id', 'sqltest.B', 'pos', 2, 'title', 'Chapitre B',
        'exercises', jsonb_build_array(jsonb_build_object('id', 'sqltest-exB', 'questions', jsonb_build_array('1'))))),
    'exercises', jsonb_build_array(
      jsonb_build_object('id', 'sqltest-exA', 'questions', jsonb_build_array('1', '2')),
      jsonb_build_object('id', 'sqltest-exB', 'questions', jsonb_build_array('1')))));
  r := r || jsonb_build_object('01_chapters_set_2_and_2', v);

  insert into analytics.events (user_id, id, ts, t, action, session_id, exercise_id, question_id, step_id, data) values
    (s1, 'a1', now_ms, 'app', 'open', 'app-1', 'app', 'app', 'open', '{"action":"open"}'),
    (s1, 'a2', now_ms, 'screen', 'lesson', 'app-1', 'sqltest-exA', 'app', 'lesson', '{"name":"lesson"}'),
    (s1, 'b1', now_ms, 'question', 'start', 'board-A1', 'sqltest-exA', '1', 'q', '{"action":"start"}'),
    (s1, 'b2', now_ms, 'step', 'shown', 'board-A1', 'sqltest-exA', '1', 's1', '{"action":"shown","kind":"lines"}'),
    (s1, 'b3', now_ms, 'line', null, 'board-A1', 'sqltest-exA', '1', 's1', '{"result":"wrong","act":"line","misconceptionId":"mut.x"}'),
    (s1, 'b4', now_ms, 'line', null, 'board-A1', 'sqltest-exA', '1', 's1', '{"result":"right","act":"line"}'),
    (s1, 'b5', now_ms, 'step', 'settled', 'board-A1', 'sqltest-exA', '1', 's1', '{"action":"settled","how":"after_wrong","wrong":1,"helpLevel":0,"durationMs":30000}'),
    (s1, 'b6', now_ms, 'question', 'done', 'board-A1', 'sqltest-exA', '1', 'q', '{"action":"done","settled":1,"revealed":0,"durationMs":40000}'),
    (s1, 'b7', now_ms, 'part_done', null, 'board-A1', 'sqltest-exA', '1', 'board', '{"counted":1,"answered":1,"revealed":0}'),
    (s1, 'c1', now_ms, 'question', 'start', 'board-A2', 'sqltest-exA', '2', 'q', '{"action":"start"}'),
    (s1, 'c2', now_ms, 'step', 'settled', 'board-A2', 'sqltest-exA', '2', 's1', '{"action":"settled","how":"first_try","wrong":0,"helpLevel":0,"durationMs":10000}'),
    (s1, 'c3', now_ms, 'question', 'done', 'board-A2', 'sqltest-exA', '2', 'q', '{"action":"done","settled":1,"revealed":0,"durationMs":20000}'),
    (s1, 'c4', now_ms, 'part_done', null, 'board-A2', 'sqltest-exA', '2', 'board', '{"counted":1,"answered":1,"revealed":0}'),
    (s1, 'a3', now_ms, 'app', 'background', 'app-1', 'app', 'app', 'background', '{"action":"background","ms":600000}'),
    (s2, 'd1', old, 'question', 'start', 'board-A3', 'sqltest-exA', '1', 'q', '{"action":"start"}'),
    (s2, 'd2', old, 'step', 'shown', 'board-A3', 'sqltest-exA', '1', 's1', '{"action":"shown","kind":"lines"}'),
    (s2, 'd3', old, 'line', null, 'board-A3', 'sqltest-exA', '1', 's1', '{"result":"wrong","act":"line","unknown":true}'),
    (s2, 'd4', old, 'help', 'level', 'board-A3', 'sqltest-exA', '1', 's1', '{"action":"level","level":2}'),
    (s2, 'd5', old, 'step', 'revealed', 'board-A3', 'sqltest-exA', '1', 's1', '{"action":"revealed","wrong":1,"durationMs":90000}'),
    (s2, 'd6', old, 'question', 'leave', 'board-A3', 'sqltest-exA', '1', 'q', '{"action":"leave","settled":0,"revealed":1,"lastStep":"s1","durationMs":95000}'),
    (s2, 'd7', old, 'screen', 'chapter', 'app-2', 'app', 'app', 'chapter', '{"name":"chapter"}');

  v := analytics.rollup('-infinity');
  r := r || jsonb_build_object('02_rollup_counts', v - 'since');
  snap := (select jsonb_agg(to_jsonb(q) - 'updated_at' order by q.questions_done desc)
    from analytics.students q where q.user_id in (s1, s2));
  v := analytics.rollup('-infinity');
  r := r || jsonb_build_object('03_rollup_again_same_rows', snap = (select jsonb_agg(to_jsonb(q) - 'updated_at' order by q.questions_done desc)
    from analytics.students q where q.user_id in (s1, s2)));

  r := r || jsonb_build_object('04_students', (select jsonb_agg(jsonb_build_object(
      'who', case when q.user_id = s1 then 's1' else 's2' end, 'track', q.track, 'days', q.days_active,
      'started', q.questions_started, 'done', q.questions_done, 'ex_done', q.exercises_done,
      'ch_tried', q.chapters_tried, 'ch_done', q.chapters_done, 'last_screen', q.last_screen,
      'last', concat_ws(' · ', q.last_exercise, q.last_question, q.last_step)) order by q.questions_done desc)
    from analytics.students q where q.user_id in (s1, s2)));
  r := r || jsonb_build_object('05_runs', (select jsonb_agg(jsonb_build_object('s', q.session_id, 'outcome', q.outcome,
      'settled', q.steps_settled, 'revealed', q.steps_revealed, 'wrong', q.lines_wrong, 'unknown', q.lines_unknown,
      'help', q.help_max, 'ms', q.active_ms, 'last', q.last_step) order by q.session_id)
    from analytics.question_runs q where q.user_id in (s1, s2)));
  r := r || jsonb_build_object('06_s1_day', (select jsonb_build_object('minutes', d.minutes_front, 'opens', d.opens,
      'started', d.questions_started, 'done', d.questions_done, 'settled', d.steps_settled, 'wrong', d.lines_wrong)
    from analytics.student_days d where d.user_id = s1));
  r := r || jsonb_build_object('07_funnel_this_week', (select to_jsonb(f) from analytics.report_funnel f
    where f.week = date_trunc('week', now() at time zone 'Africa/Tunis')::date));
  r := r || jsonb_build_object('08_dropoff', (select jsonb_agg(to_jsonb(d)) from analytics.report_dropoff d));
  r := r || jsonb_build_object('09_chapters', (select jsonb_agg(jsonb_build_object('chapter', c.chapter, 'tried', c.tried,
      'ex', c.finished_an_exercise, 'done', c.finished_the_chapter, 'min', c.median_minutes) order by c.pos)
    from analytics.report_chapters c where c.track = '4s-m'));
  r := r || jsonb_build_object('10_hard_steps', (select jsonb_agg(to_jsonb(h) order by h.question_id)
    from analytics.report_hard_steps h where h.exercise_id = 'sqltest-exA'));
  r := r || jsonb_build_object('11_students_report', (select jsonb_agg(jsonb_build_object('kind', q.kind,
      'last_place', q.last_place, 'ai', q.ai_usd) order by q.questions_done desc)
    from analytics.report_students q where q.user_id in (s1, s2)));
  r := r || jsonb_build_object('12_mix', (select jsonb_agg(to_jsonb(m)) from analytics.report_mix m where m.track = '4s-m'));

  -- A phone cannot read them nor send the chapter list.
  set local role authenticated;
  perform set_config('request.jwt.claims', json_build_object('sub', s1, 'role', 'authenticated')::text, true);
  begin
    perform 1 from analytics.report_students;
    r := r || jsonb_build_object('13_phone_reads_reports', 'READ (bad)');
  exception when insufficient_privilege then
    r := r || jsonb_build_object('13_phone_reads_reports', 'refused');
  end;
  begin
    perform public.analytics_set_chapters('{"chapters":[],"exercises":[]}');
    r := r || jsonb_build_object('14_phone_sets_chapters', 'ALLOWED (bad)');
  exception when insufficient_privilege then
    r := r || jsonb_build_object('14_phone_sets_chapters', 'refused');
  end;
  reset role;

  raise exception 'RESULTS %', r;
end $$;
