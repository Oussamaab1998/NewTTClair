-- Decision data, stage E1 (docs/EVENTS_PLAN.md §6, §7): the phone's events
-- arrive here in batches through public.ingest_events. The `analytics`
-- schema is not exposed to the app: no phone can read anything back, not
-- even its own events. The owner reads it in Studio (as postgres).
--
-- Who sent it is auth.uid() from the session token, never a field of the
-- event. Ids and numbers only: the function drops text fields again here,
-- whatever the phone sent (the phone filters first, src/telemetry/upload).
--
-- Kept 30 days (the nightly job of stage E4 deletes older raw rows; a job
-- that deletes is created by the owner in Studio, the connector refuses
-- DELETE).

create schema if not exists analytics;
revoke all on schema analytics from public, anon, authenticated;

-- Which event types are taken. The owner can switch a type off in Studio
-- (Table Editor > analytics > event_types > `on`), with no app release.
create table analytics.event_types (
  t text primary key,
  "on" boolean not null default true,
  note text
);

insert into analytics.event_types (t, note) values
  ('answer', 'old lesson feed: an answer'),
  ('not_sure', 'old lesson feed'),
  ('hint', 'old lesson feed'),
  ('deepdive', 'old lesson feed'),
  ('reveal', 'old lesson feed'),
  ('skip', 'old lesson feed'),
  ('self_report', 'old lesson feed'),
  ('transfer', 'old lesson feed'),
  ('mode', 'old lesson feed'),
  ('request', 'old lesson feed'),
  ('offer_response', 'old lesson feed'),
  ('part_done', 'a question done'),
  ('exercise_reset', '«Recommencer»'),
  ('component_event', 'paper, splash, reset dialog, components'),
  ('component_error', 'a component that failed'),
  ('feedback', 'end-of-question card (no text)'),
  ('tutor_answer', 'counts only'),
  ('ask', 'long-press / question box (no text)'),
  ('error_noted', 'a mistake the engine named'),
  ('proof_step', 'proof chain act'),
  ('dock', 'writing dock fold'),
  ('bac', 'Bac tab'),
  ('error_review', '«Mes erreurs»'),
  ('ai_help', '«Demande au prof»'),
  ('help_question', '«Des questions ?»'),
  ('help_kind', 'help kinds'),
  ('explain_pref', 'what helps him'),
  ('account', 'account actions'),
  ('code', 'code checks'),
  ('lesson_download', 'lesson downloads');

create table analytics.batches (
  id bigint generated always as identity primary key,
  user_id uuid not null,
  received_at timestamptz not null default now(),
  is_guest boolean not null,
  app_version text,
  platform text,
  os_version text,
  language text,
  explain_language text,
  track text,
  -- The phone key (src/account/phoneKey.ts), hashed again with a secret
  -- kept only here: the same phone gives the same hash, nobody can go back.
  phone_hash text,
  events integer not null,
  accepted integer not null,
  skipped integer not null,
  dropped integer,
  expired integer
);
create index batches_user_received on analytics.batches (user_id, received_at);
create index batches_received on analytics.batches (received_at);

create table analytics.events (
  user_id uuid not null,
  id text not null,
  ts timestamptz not null,
  received_at timestamptz not null default now(),
  t text not null,
  -- The event's action / name when it has one (`app.open`, `ExamPaper.opened`).
  action text,
  session_id text not null,
  exercise_id text not null,
  question_id text not null,
  step_id text not null,
  content_version text,
  data jsonb not null default '{}'::jsonb,
  primary key (user_id, id)
);
create index events_ts on analytics.events (ts);
create index events_t_ts on analytics.events (t, ts);

create table analytics.secrets (
  name text primary key,
  value text not null
);
insert into analytics.secrets (name, value)
values ('phone_salt', encode(extensions.gen_random_bytes(32), 'hex'));

alter table analytics.event_types enable row level security;
alter table analytics.batches enable row level security;
alter table analytics.events enable row level security;
alter table analytics.secrets enable row level security;
revoke all on all tables in schema analytics from public, anon, authenticated;

comment on schema analytics is
  'Decision data (docs/EVENTS_PLAN.md): events from phones, summaries, report views. Not exposed to the app.';
comment on table analytics.events is
  'Raw events from phones (ids and numbers only), kept 30 days; written only by public.ingest_events.';
comment on table analytics.batches is
  'One row per upload: app version, platform, language, class, hashed phone key, counts.';
comment on table analytics.event_types is
  'Event types taken by ingest_events; untick `on` to stop one without an app release.';

-- One upload: { header, events }. Returns { ok, accepted, skipped } or
-- { ok: false, reason } (rate). A malformed batch raises (the phone counts
-- it as refused). Safe to send twice: an event id already kept is ignored.
create or replace function public.ingest_events(header jsonb, events jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := auth.uid();
  guest boolean := coalesce((auth.jwt() ->> 'is_anonymous')::boolean, false);
  n integer;
  e jsonb;
  d jsonb;
  ms double precision;
  accepted integer := 0;
  skipped integer := 0;
  phone text := header ->> 'phone';
  ok_types text[];
  -- Text a student could have typed or said: never kept, at any level we read.
  banned text[] := array['text', 'quoted', 'raw', 'value', 'keys', 'snapshot',
    'heard', 'calc', 'route', 'placement', 'table', 'set', 'law', 'lines',
    'line', 'expr', 'message', 'email', 'pseudo', 'code', 'password'];
  base text[] := array['id', 'ts', 't', 'sessionId', 'studentId', 'exerciseId',
    'questionId', 'stepId', 'contentVersion'];
  inserted integer;
begin
  if uid is null then
    raise exception 'not signed in' using errcode = '28000';
  end if;
  if jsonb_typeof(header) is distinct from 'object'
    or jsonb_typeof(events) is distinct from 'array' then
    raise exception 'bad batch' using errcode = '22023';
  end if;
  n := jsonb_array_length(events);
  if n > 500 or pg_column_size(events) > 300000 or pg_column_size(header) > 2000 then
    raise exception 'batch too big' using errcode = '22023';
  end if;
  if (select count(*) from analytics.batches b
      where b.user_id = uid and b.received_at > now() - interval '1 day') >= 200 then
    return jsonb_build_object('ok', false, 'reason', 'rate');
  end if;

  select array_agg(et.t) into ok_types from analytics.event_types et where et."on";

  for e in select value from jsonb_array_elements(events) loop
    begin
      ms := (e ->> 'ts')::double precision;
      if jsonb_typeof(e) <> 'object'
        or not (e ->> 't' = any (ok_types))
        or coalesce(e ->> 'id', '') !~ '^[A-Za-z0-9._:-]{1,80}$'
        or ms is null
        or ms < extract(epoch from now() - interval '120 days') * 1000
        or ms > extract(epoch from now() + interval '1 day') * 1000
        or length(coalesce(e ->> 'sessionId', '')) not between 1 and 120
        or length(coalesce(e ->> 'exerciseId', '')) not between 1 and 120
        or length(coalesce(e ->> 'questionId', '')) not between 1 and 120
        or length(coalesce(e ->> 'stepId', '')) not between 1 and 120 then
        skipped := skipped + 1;
        continue;
      end if;
      d := (e - base) - banned;
      if jsonb_typeof(d -> 'payload') = 'object' then
        d := jsonb_set(d, '{payload}', (d -> 'payload') - banned);
      end if;
      if pg_column_size(d) > 2048 then
        d := jsonb_build_object('cut', true);
      end if;
      insert into analytics.events (user_id, id, ts, t, action, session_id,
        exercise_id, question_id, step_id, content_version, data)
      values (uid, e ->> 'id', to_timestamp(ms / 1000.0), e ->> 't',
        left(coalesce(d ->> 'action', d ->> 'name'), 64),
        e ->> 'sessionId', e ->> 'exerciseId', e ->> 'questionId',
        e ->> 'stepId', left(e ->> 'contentVersion', 80), d)
      on conflict do nothing;
      get diagnostics inserted = row_count;
      accepted := accepted + inserted;
    exception when others then
      skipped := skipped + 1;
    end;
  end loop;

  insert into analytics.batches (user_id, is_guest, app_version, platform,
    os_version, language, explain_language, track, phone_hash, events,
    accepted, skipped, dropped, expired)
  values (uid, guest,
    left(header ->> 'appVersion', 40), left(header ->> 'platform', 20),
    left(header ->> 'osVersion', 40), left(header ->> 'language', 20),
    left(header ->> 'explainLanguage', 20), left(header ->> 'track', 40),
    case when length(phone) between 8 and 128 then
      encode(extensions.digest(
        (select s.value from analytics.secrets s where s.name = 'phone_salt') || phone,
        'sha256'), 'hex')
    end,
    n, accepted, skipped,
    case when jsonb_typeof(header -> 'dropped') = 'number' then (header ->> 'dropped')::integer end,
    case when jsonb_typeof(header -> 'expired') = 'number' then (header ->> 'expired')::integer end);

  return jsonb_build_object('ok', true, 'accepted', accepted, 'skipped', skipped);
end;
$$;

revoke all on function public.ingest_events(jsonb, jsonb) from public, anon;
grant execute on function public.ingest_events(jsonb, jsonb) to authenticated;
