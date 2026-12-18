-- Decision data, stage E4 (docs/EVENTS_PLAN.md §7.2, §8): the small tables
-- kept 2 years, the nightly job that fills them from the raw events, the
-- chapter list, and the `report_…` views the owner reads in Studio
-- (Table Editor > schema analytics). Applied with the connector.
-- The deletes (raw events after 30 days, summaries after 2 years) are in
-- 20261218230100_analytics_purge.sql, which the owner runs in Studio (the
-- connector refuses SQL holding a delete).
-- Days are Tunisian days (Africa/Tunis).

create extension if not exists pg_cron;

-- «Supprimer mon compte» deletes the auth user: his analytics rows go with him.
alter table analytics.events
  add constraint events_user_fk foreign key (user_id) references auth.users (id) on delete cascade;
alter table analytics.batches
  add constraint batches_user_fk foreign key (user_id) references auth.users (id) on delete cascade;
create index if not exists events_received on analytics.events (received_at);
create index if not exists events_session on analytics.events (user_id, session_id);

-- The chapter list (npm run content:upload, public.analytics_set_chapters).
-- One row per class and chapter; `exercises`: [{id, questions}] that count
-- for it. Rows of an older upload stay; only the latest `version` is read.
create table analytics.chapters (
  track text not null,
  chapter_id text not null,
  pos int not null,
  title text not null,
  exercises jsonb not null default '[]'::jsonb,
  version bigint not null,
  primary key (track, chapter_id)
);
create table analytics.exercises (
  exercise_id text primary key,
  questions text[] not null,
  version bigint not null
);

-- A question done once (a `part_done` with at least one step his: the app's rule).
create table analytics.done_questions (
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  question_id text not null,
  first_done_at timestamptz not null,
  primary key (user_id, exercise_id, question_id)
);

-- One try of a question (one board session).
create table analytics.question_runs (
  user_id uuid not null references auth.users (id) on delete cascade,
  session_id text not null,
  exercise_id text not null,
  question_id text not null,
  started_at timestamptz not null,
  ended_at timestamptz not null,
  -- done | left | open (no end seen yet)
  outcome text not null,
  steps_settled int not null default 0,
  steps_revealed int not null default 0,
  lines_wrong int not null default 0,
  lines_unknown int not null default 0,
  help_max int not null default 0,
  active_ms bigint,
  last_step text,
  primary key (user_id, session_id)
);

create table analytics.student_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  minutes_front numeric(8, 1) not null default 0,
  opens int not null default 0,
  questions_started int not null default 0,
  questions_done int not null default 0,
  steps_settled int not null default 0,
  help_levels int not null default 0,
  lines_wrong int not null default 0,
  ai_presses int not null default 0,
  app_errors int not null default 0,
  primary key (user_id, day)
);

create table analytics.step_days (
  day date not null,
  exercise_id text not null,
  question_id text not null,
  step_id text not null,
  students int not null default 0,
  shown int not null default 0,
  settled int not null default 0,
  first_try int not null default 0,
  after_wrong int not null default 0,
  after_help int not null default 0,
  after_ai int not null default 0,
  after_reveal int not null default 0,
  solo int not null default 0,
  revealed int not null default 0,
  lines_wrong int not null default 0,
  lines_unknown int not null default 0,
  median_ms int,
  left_here int not null default 0,
  primary key (day, exercise_id, question_id, step_id)
);

create table analytics.students (
  user_id uuid primary key references auth.users (id) on delete cascade,
  is_guest boolean,
  first_seen timestamptz not null,
  last_seen timestamptz not null,
  track text,
  platform text,
  app_version text,
  language text,
  explain_language text,
  days_active int not null default 0,
  questions_started int not null default 0,
  questions_done int not null default 0,
  exercises_done int not null default 0,
  chapters_tried int not null default 0,
  chapters_done int not null default 0,
  last_screen text,
  last_exercise text,
  last_question text,
  last_step text,
  updated_at timestamptz not null default now()
);

create table analytics.rollup_runs (
  id bigint generated always as identity primary key,
  started_at timestamptz not null default now(),
  since timestamptz not null,
  counts jsonb
);

alter table analytics.chapters enable row level security;
alter table analytics.exercises enable row level security;
alter table analytics.done_questions enable row level security;
alter table analytics.question_runs enable row level security;
alter table analytics.student_days enable row level security;
alter table analytics.step_days enable row level security;
alter table analytics.students enable row level security;
alter table analytics.rollup_runs enable row level security;

-- The latest chapter list, one row per question that counts.
create view analytics.chapter_questions with (security_invoker = true) as
select c.track, c.chapter_id, c.pos, c.title, x ->> 'id' as exercise_id, q.question_id
from analytics.chapters c
cross join lateral jsonb_array_elements(c.exercises) x
cross join lateral jsonb_array_elements_text(x -> 'questions') q (question_id)
where c.version = (select max(version) from analytics.chapters);

-- ---------------------------------------------------------------------------
-- The chapter list, sent by `npm run content:upload` with the secret key.
create or replace function public.analytics_set_chapters(p jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v bigint := (extract(epoch from clock_timestamp()) * 1000)::bigint;
  n_c int;
  n_x int;
begin
  if jsonb_typeof(p -> 'chapters') <> 'array' or jsonb_typeof(p -> 'exercises') <> 'array' then
    raise exception 'chapters and exercises must be arrays' using errcode = '22023';
  end if;
  insert into analytics.chapters (track, chapter_id, pos, title, exercises, version)
  select c ->> 'track', c ->> 'chapter_id', (c ->> 'pos')::int, left(c ->> 'title', 200),
         coalesce(c -> 'exercises', '[]'::jsonb), v
  from jsonb_array_elements(p -> 'chapters') c
  on conflict (track, chapter_id) do update
    set pos = excluded.pos, title = excluded.title, exercises = excluded.exercises, version = excluded.version;
  get diagnostics n_c = row_count;
  insert into analytics.exercises (exercise_id, questions, version)
  select x ->> 'id', array(select jsonb_array_elements_text(x -> 'questions')), v
  from jsonb_array_elements(p -> 'exercises') x
  on conflict (exercise_id) do update
    set questions = excluded.questions, version = excluded.version;
  get diagnostics n_x = row_count;
  return jsonb_build_object('chapters', n_c, 'exercises', n_x);
end;
$$;
revoke all on function public.analytics_set_chapters(jsonb) from public, anon, authenticated;
grant execute on function public.analytics_set_chapters(jsonb) to service_role;

-- ---------------------------------------------------------------------------
-- The nightly job: every group touched by the events received since the
-- last run (an hour of margin) is computed again from the raw events, then
-- written over (insert … on conflict do update). Safe to run twice.
create or replace function analytics.rollup(p_since timestamptz default null)
returns jsonb
language plpgsql
volatile
set search_path = ''
as $$
declare
  v_since timestamptz := coalesce(
    p_since,
    (select max(r.started_at) - interval '1 hour' from analytics.rollup_runs r),
    '-infinity'::timestamptz);
  n_done int; n_runs int; n_days int; n_steps int; n_students int;
begin
  drop table if exists pg_temp._new;
  create temp table _new on commit drop as
    select e.* from analytics.events e where e.received_at >= v_since;

  -- Questions done.
  insert into analytics.done_questions (user_id, exercise_id, question_id, first_done_at)
  select user_id, exercise_id, question_id, min(ts)
  from pg_temp._new
  where t = 'part_done' and coalesce((data ->> 'answered')::int, 0) >= 1
  group by 1, 2, 3
  on conflict (user_id, exercise_id, question_id) do update
    set first_done_at = least(analytics.done_questions.first_done_at, excluded.first_done_at);
  get diagnostics n_done = row_count;

  -- Tries of a question (board sessions).
  insert into analytics.question_runs as r (user_id, session_id, exercise_id, question_id,
    started_at, ended_at, outcome, steps_settled, steps_revealed, lines_wrong, lines_unknown,
    help_max, active_ms, last_step)
  select e.user_id, e.session_id, min(e.exercise_id), min(e.question_id),
    min(e.ts), max(e.ts),
    case when bool_or(e.t = 'question' and e.action = 'done') then 'done'
         when bool_or(e.t = 'question' and e.action = 'leave') then 'left'
         else 'open' end,
    count(*) filter (where e.t = 'step' and e.action = 'settled'),
    count(*) filter (where e.t = 'step' and e.action = 'revealed'),
    count(*) filter (where e.t = 'line' and e.data ->> 'result' = 'wrong'),
    count(*) filter (where e.t = 'line' and e.data ? 'unknown'),
    coalesce(max((e.data ->> 'level')::int) filter (where e.t = 'help'), 0),
    max((e.data ->> 'durationMs')::bigint) filter (where e.t = 'question' and e.action in ('done', 'leave')),
    coalesce(
      (array_agg(e.data ->> 'lastStep' order by e.ts desc) filter (where e.t = 'question' and e.action = 'leave'))[1],
      (array_agg(e.step_id order by e.ts desc) filter (where e.t = 'step' and e.action = 'shown'))[1])
  from analytics.events e
  where e.session_id like 'board-%'
    and (e.user_id, e.session_id) in (select distinct user_id, session_id from pg_temp._new where session_id like 'board-%')
  group by e.user_id, e.session_id
  on conflict (user_id, session_id) do update set
    exercise_id = excluded.exercise_id, question_id = excluded.question_id,
    started_at = excluded.started_at, ended_at = excluded.ended_at, outcome = excluded.outcome,
    steps_settled = excluded.steps_settled, steps_revealed = excluded.steps_revealed,
    lines_wrong = excluded.lines_wrong, lines_unknown = excluded.lines_unknown,
    help_max = excluded.help_max, active_ms = excluded.active_ms, last_step = excluded.last_step;
  get diagnostics n_runs = row_count;

  -- A student's days.
  insert into analytics.student_days as d (user_id, day, minutes_front, opens, questions_started,
    questions_done, steps_settled, help_levels, lines_wrong, ai_presses, app_errors)
  select e.user_id, (e.ts at time zone 'Africa/Tunis')::date,
    round(coalesce(sum((e.data ->> 'ms')::numeric) filter (where e.t = 'app' and e.action = 'background'), 0) / 60000, 1),
    count(*) filter (where e.t = 'app' and e.action in ('open', 'foreground')),
    count(*) filter (where e.t = 'question' and e.action in ('start', 'resume')),
    count(*) filter (where e.t = 'question' and e.action = 'done'),
    count(*) filter (where e.t = 'step' and e.action = 'settled'),
    count(*) filter (where e.t = 'help'),
    count(*) filter (where e.t = 'line' and e.data ->> 'result' = 'wrong'),
    count(*) filter (where e.t = 'ai_help' and e.action = 'asked'),
    count(*) filter (where e.t = 'app_error')
  from analytics.events e
  where (e.user_id, (e.ts at time zone 'Africa/Tunis')::date) in
    (select distinct user_id, (ts at time zone 'Africa/Tunis')::date from pg_temp._new)
  group by 1, 2
  on conflict (user_id, day) do update set
    minutes_front = excluded.minutes_front, opens = excluded.opens,
    questions_started = excluded.questions_started, questions_done = excluded.questions_done,
    steps_settled = excluded.steps_settled, help_levels = excluded.help_levels,
    lines_wrong = excluded.lines_wrong, ai_presses = excluded.ai_presses, app_errors = excluded.app_errors;
  get diagnostics n_days = row_count;

  -- Steps by day (the step a `leave` names counts as "left here").
  insert into analytics.step_days as s (day, exercise_id, question_id, step_id, students, shown,
    settled, first_try, after_wrong, after_help, after_ai, after_reveal, solo, revealed,
    lines_wrong, lines_unknown, median_ms, left_here)
  with x as (
    select (e.ts at time zone 'Africa/Tunis')::date as day, e.exercise_id, e.question_id,
      case when e.t = 'question' then e.data ->> 'lastStep' else e.step_id end as step,
      e.user_id, e.t, e.action, e.data
    from analytics.events e
    where e.t in ('step', 'line') or (e.t = 'question' and e.action = 'leave')
  ),
  touched as (
    select distinct (ts at time zone 'Africa/Tunis')::date as day, exercise_id, question_id,
      case when t = 'question' then data ->> 'lastStep' else step_id end as step
    from pg_temp._new
    where t in ('step', 'line') or (t = 'question' and action = 'leave')
  )
  select x.day, x.exercise_id, x.question_id, x.step,
    count(distinct x.user_id),
    count(*) filter (where x.t = 'step' and x.action = 'shown'),
    count(*) filter (where x.t = 'step' and x.action = 'settled'),
    count(*) filter (where x.t = 'step' and x.data ->> 'how' = 'first_try'),
    count(*) filter (where x.t = 'step' and x.data ->> 'how' = 'after_wrong'),
    count(*) filter (where x.t = 'step' and x.data ->> 'how' = 'after_help'),
    count(*) filter (where x.t = 'step' and x.data ->> 'how' = 'after_ai'),
    count(*) filter (where x.t = 'step' and x.data ->> 'how' = 'after_reveal'),
    count(*) filter (where x.t = 'step' and x.data ->> 'how' = 'solo'),
    count(*) filter (where x.t = 'step' and x.action = 'revealed'),
    count(*) filter (where x.t = 'line' and x.data ->> 'result' = 'wrong'),
    count(*) filter (where x.t = 'line' and x.data ? 'unknown'),
    (percentile_cont(0.5) within group (order by (x.data ->> 'durationMs')::numeric)
      filter (where x.t = 'step' and x.action = 'settled'))::int,
    count(*) filter (where x.t = 'question')
  from x
  join touched tt using (day, exercise_id, question_id, step)
  where x.step is not null and x.step not in ('q', 'solo', 'trip')
  group by 1, 2, 3, 4
  on conflict (day, exercise_id, question_id, step_id) do update set
    students = excluded.students, shown = excluded.shown, settled = excluded.settled,
    first_try = excluded.first_try, after_wrong = excluded.after_wrong,
    after_help = excluded.after_help, after_ai = excluded.after_ai,
    after_reveal = excluded.after_reveal, solo = excluded.solo, revealed = excluded.revealed,
    lines_wrong = excluded.lines_wrong, lines_unknown = excluded.lines_unknown,
    median_ms = excluded.median_ms, left_here = excluded.left_here;
  get diagnostics n_steps = row_count;

  -- Students: the ones with new events.
  insert into analytics.students as s (user_id, is_guest, first_seen, last_seen, track, platform,
    app_version, language, explain_language, days_active, questions_started, questions_done,
    exercises_done, chapters_tried, chapters_done, last_screen, last_exercise, last_question,
    last_step, updated_at)
  with u as (select distinct user_id from pg_temp._new),
  seen as (
    select e.user_id, min(e.ts) as first_seen, max(e.ts) as last_seen,
      (array_agg(e.data ->> 'name' order by e.ts desc) filter (where e.t = 'screen'))[1] as last_screen
    from analytics.events e join u using (user_id) group by e.user_id
  ),
  b as (
    select distinct on (bt.user_id) bt.user_id, bt.is_guest, bt.track, bt.platform, bt.app_version,
      bt.language, bt.explain_language
    from analytics.batches bt join u using (user_id)
    order by bt.user_id, bt.received_at desc
  ),
  dq as (
    select d.user_id, d.exercise_id, array_agg(d.question_id) as qs
    from analytics.done_questions d join u using (user_id)
    group by d.user_id, d.exercise_id
  ),
  ex_done as (
    select dq.user_id, count(*) as n
    from dq join analytics.exercises x using (exercise_id)
    where cardinality(x.questions) > 0 and x.questions <@ dq.qs
    group by dq.user_id
  ),
  cq as (
    select cq.track, cq.chapter_id, cq.exercise_id, cq.question_id from analytics.chapter_questions cq
  ),
  ch as (
    select u.user_id, cq.chapter_id,
      bool_or(exists (select 1 from analytics.question_runs r
        where r.user_id = u.user_id and r.exercise_id = cq.exercise_id)) as tried,
      bool_and(exists (select 1 from analytics.done_questions d
        where d.user_id = u.user_id and d.exercise_id = cq.exercise_id and d.question_id = cq.question_id)) as done
    from u
    left join b using (user_id)
    join cq on cq.track = coalesce(b.track, cq.track)
    group by u.user_id, cq.chapter_id
  ),
  last_run as (
    select distinct on (r.user_id) r.user_id, r.exercise_id, r.question_id, r.last_step
    from analytics.question_runs r join u using (user_id)
    order by r.user_id, r.ended_at desc
  )
  select u.user_id, b.is_guest, seen.first_seen, seen.last_seen, b.track, b.platform,
    b.app_version, b.language, b.explain_language,
    (select count(*) from analytics.student_days d where d.user_id = u.user_id),
    (select count(*) from analytics.question_runs r where r.user_id = u.user_id),
    (select count(*) from analytics.done_questions d where d.user_id = u.user_id),
    coalesce((select n from ex_done where ex_done.user_id = u.user_id), 0),
    (select count(*) from ch where ch.user_id = u.user_id and ch.tried),
    (select count(*) from ch where ch.user_id = u.user_id and ch.done),
    seen.last_screen, last_run.exercise_id, last_run.question_id, last_run.last_step, now()
  from u
  join seen using (user_id)
  left join b using (user_id)
  left join last_run using (user_id)
  on conflict (user_id) do update set
    is_guest = coalesce(excluded.is_guest, s.is_guest),
    first_seen = least(s.first_seen, excluded.first_seen),
    last_seen = greatest(s.last_seen, excluded.last_seen),
    track = coalesce(excluded.track, s.track), platform = coalesce(excluded.platform, s.platform),
    app_version = coalesce(excluded.app_version, s.app_version),
    language = coalesce(excluded.language, s.language),
    explain_language = coalesce(excluded.explain_language, s.explain_language),
    days_active = excluded.days_active, questions_started = excluded.questions_started,
    questions_done = excluded.questions_done, exercises_done = excluded.exercises_done,
    chapters_tried = excluded.chapters_tried, chapters_done = excluded.chapters_done,
    last_screen = coalesce(excluded.last_screen, s.last_screen),
    last_exercise = coalesce(excluded.last_exercise, s.last_exercise),
    last_question = coalesce(excluded.last_question, s.last_question),
    last_step = coalesce(excluded.last_step, s.last_step),
    updated_at = now();
  get diagnostics n_students = row_count;

  insert into analytics.rollup_runs (since, counts) values (v_since, jsonb_build_object(
    'events', (select count(*) from pg_temp._new), 'done_questions', n_done, 'question_runs', n_runs,
    'student_days', n_days, 'step_days', n_steps, 'students', n_students));
  return jsonb_build_object('since', v_since, 'events', (select count(*) from pg_temp._new),
    'done_questions', n_done, 'question_runs', n_runs, 'student_days', n_days,
    'step_days', n_steps, 'students', n_students);
end;
$$;
revoke all on function analytics.rollup(timestamptz) from public, anon, authenticated;

-- 03:00 in Tunisia (02:00 UTC), every night.
select cron.schedule('analytics-rollup', '0 2 * * *', 'select analytics.rollup()');

-- ---------------------------------------------------------------------------
-- The reports (Studio > Table Editor > schema analytics > report_…).

-- Per week of first open: how far students got.
create view analytics.report_funnel with (security_invoker = true) as
select date_trunc('week', s.first_seen at time zone 'Africa/Tunis')::date as week,
  count(*) as installed,
  count(*) filter (where s.questions_started > 0) as opened_a_question,
  count(*) filter (where s.questions_done > 0) as finished_a_question,
  round(100.0 * count(*) filter (where s.questions_done > 0) / count(*)) as pct_finished_a_question,
  count(*) filter (where s.exercises_done > 0) as finished_an_exercise,
  count(*) filter (where s.chapters_done > 0) as finished_a_chapter,
  round(100.0 * count(*) filter (where s.chapters_done > 0) / count(*)) as pct_finished_a_chapter,
  count(*) filter (where exists (
    select 1 from analytics.student_days d
    where d.user_id = s.user_id and d.day >= (s.first_seen at time zone 'Africa/Tunis')::date + 7)) as active_after_day_7
from analytics.students s
group by 1
order by 1 desc;

-- Students who stopped (no event for 14 days), by how many chapters they tried.
create view analytics.report_dropoff with (security_invoker = true) as
select case when s.chapters_tried = 0 then '0'
            when s.chapters_tried = 1 then '1'
            when s.chapters_tried <= 3 then '2 to 3'
            else '4 or more' end as chapters_tried,
  count(*) as students_stopped,
  round(100.0 * count(*) / nullif((select count(*) from analytics.students), 0), 1) as pct_of_all_students,
  mode() within group (order by s.last_screen) as common_last_screen,
  mode() within group (order by s.last_exercise || ' · ' || s.last_question || ' · ' || coalesce(s.last_step, '')) as common_last_place
from analytics.students s
where s.last_seen < now() - interval '14 days'
group by 1
order by min(s.chapters_tried);

-- Per class and chapter: students of that class who tried it, finished an exercise of it, finished it.
create view analytics.report_chapters with (security_invoker = true) as
with q as (select * from analytics.chapter_questions),
per as (
  select s.user_id, q.track, q.chapter_id,
    bool_or(exists (select 1 from analytics.question_runs r
      where r.user_id = s.user_id and r.exercise_id = q.exercise_id)) as tried,
    bool_and(exists (select 1 from analytics.done_questions d
      where d.user_id = s.user_id and d.exercise_id = q.exercise_id and d.question_id = q.question_id)) as done
  from analytics.students s
  join q on q.track = s.track
  group by s.user_id, q.track, q.chapter_id
),
ex as (
  select s.user_id, q.track, q.chapter_id, q.exercise_id,
    bool_and(exists (select 1 from analytics.done_questions d
      where d.user_id = s.user_id and d.exercise_id = q.exercise_id and d.question_id = q.question_id)) as done
  from analytics.students s
  join q on q.track = s.track
  group by s.user_id, q.track, q.chapter_id, q.exercise_id
),
minutes as (
  select s.user_id, q.track, q.chapter_id, sum(r.active_ms) / 60000.0 as m
  from analytics.students s
  join (select distinct track, chapter_id, exercise_id from analytics.chapter_questions) q on q.track = s.track
  join analytics.question_runs r on r.user_id = s.user_id and r.exercise_id = q.exercise_id
  group by s.user_id, q.track, q.chapter_id
)
select c.track, c.pos, c.title as chapter,
  jsonb_array_length(c.exercises) as exercises,
  count(distinct per.user_id) filter (where per.tried) as tried,
  count(distinct ex.user_id) filter (where ex.done) as finished_an_exercise,
  count(distinct per.user_id) filter (where per.done) as finished_the_chapter,
  round((select percentile_cont(0.5) within group (order by m.m) from minutes m
    where m.track = c.track and m.chapter_id = c.chapter_id)::numeric, 1) as median_minutes
from analytics.chapters c
left join per on per.track = c.track and per.chapter_id = c.chapter_id
left join ex on ex.track = c.track and ex.chapter_id = c.chapter_id
where c.version = (select max(version) from analytics.chapters)
group by c.track, c.pos, c.title, c.chapter_id, c.exercises
order by c.track, c.pos;

-- The steps of the last 30 days, worst first (from the raw events).
create view analytics.report_hard_steps with (security_invoker = true) as
with x as (
  select e.exercise_id, e.question_id,
    case when e.t = 'question' then e.data ->> 'lastStep' else e.step_id end as step,
    e.user_id, e.t, e.action, e.data
  from analytics.events e
  where e.ts > now() - interval '30 days'
    and (e.t in ('step', 'line') or (e.t = 'question' and e.action = 'leave'))
)
select x.exercise_id, x.question_id, x.step,
  count(distinct x.user_id) as students,
  count(*) filter (where x.t = 'step' and x.action = 'settled') as settled,
  round(100.0 * count(*) filter (where x.t = 'step' and x.data ->> 'how' = 'first_try')
    / nullif(count(*) filter (where x.t = 'step' and x.action = 'settled'), 0)) as pct_first_try,
  count(*) filter (where x.t = 'step' and x.action = 'settled' and (x.data ->> 'helpLevel')::int >= 2) as needed_help_2_or_more,
  count(*) filter (where x.t = 'step' and x.action = 'revealed') as revealed,
  round((percentile_cont(0.5) within group (order by (x.data ->> 'durationMs')::numeric)
    filter (where x.t = 'step' and x.action = 'settled') / 1000)::numeric) as median_seconds,
  count(*) filter (where x.t = 'question') as left_the_question_here,
  count(*) filter (where x.t = 'line' and x.data ->> 'result' = 'wrong') as wrong_lines,
  count(*) filter (where x.t = 'line' and x.data ? 'unknown') as wrong_not_recognised
from x
where x.step is not null and x.step not in ('q', 'solo', 'trip')
group by 1, 2, 3
order by left_the_question_here desc, revealed desc, pct_first_try asc nulls last;

-- One row per student (anonymous id), with his AI cost.
create view analytics.report_students with (security_invoker = true) as
select left(s.user_id::text, 8) || '…' as student,
  case when s.is_guest then 'guest' else 'account' end as kind,
  s.track, s.platform, s.app_version,
  (s.first_seen at time zone 'Africa/Tunis')::date as first_seen,
  (s.last_seen at time zone 'Africa/Tunis')::date as last_seen,
  s.days_active, s.chapters_tried, s.chapters_done, s.exercises_done, s.questions_done,
  coalesce((select round(sum(a.usd), 2) from public.ai_spend a
    where a.user_id = s.user_id and a.period like 'm:%'), 0) as ai_usd,
  concat_ws(' · ', s.last_exercise, s.last_question, s.last_step) as last_place,
  s.last_screen,
  s.user_id
from analytics.students s
order by s.last_seen desc;

-- App errors of the last 30 days, by signature and screen.
create view analytics.report_errors with (security_invoker = true) as
select e.data ->> 'sig' as signature, e.data ->> 'kind' as kind, e.data ->> 'where' as screen,
  count(*) as times, count(distinct e.user_id) as students,
  max(e.ts) as last_time
from analytics.events e
where e.t = 'app_error' and e.ts > now() - interval '30 days'
group by 1, 2, 3
order by students desc, times desc;

-- Who the students are: class, phone, language, guest or account.
create view analytics.report_mix with (security_invoker = true) as
select s.track, s.platform, s.explain_language,
  case when s.is_guest then 'guest' else 'account' end as kind,
  count(*) as students,
  count(*) filter (where s.last_seen > now() - interval '14 days') as active_last_14_days
from analytics.students s
group by 1, 2, 3, 4
order by students desc;

revoke all on all tables in schema analytics from anon, authenticated;
