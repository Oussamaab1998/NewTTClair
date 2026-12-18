-- Push notifications (docs/PUSH_PLAN.md, the contract the admin dashboard uses).
-- Phones never read these tables: they call push_register() and push_opened().
-- The Edge Function push-send (service role) calls push_next() / push_report().
-- This project gives new tables no rights by default: every grant is written out.

create extension if not exists pg_net;

-- ---------------------------------------------------------------- helpers

-- A class key as the app writes it (src/account/state.ts classKey): "4s:mathematiques", "1s:-".
create or replace function private.is_class_key(p text)
returns boolean
language sql
immutable
set search_path = ''
as $$ select p ~ '^[1-4]s:(-|[a-z]+(-[a-z]+)*)$' and length(p) <= 40 $$;

create or replace function private.are_class_keys(p text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(private.is_class_key(c)), true) and cardinality(p) <= 20
  from unnest(p) as c
$$;

-- The Tunis calendar day and hour of a moment.
create or replace function private.tunis_day(p timestamptz)
returns date
language sql
immutable
set search_path = ''
as $$ select (p at time zone 'Africa/Tunis')::date $$;

create or replace function private.is_night(p timestamptz)
returns boolean
language sql
immutable
set search_path = ''
as $$ select extract(hour from (p at time zone 'Africa/Tunis')) not between 7 and 21 $$;

-- ---------------------------------------------------------------- tables

create table public.push_tokens (
  token text primary key check (length(token) between 20 and 4096),
  user_id uuid not null references auth.users (id) on delete cascade,
  platform text not null check (platform in ('ios', 'android')),
  class_key text check (class_key is null or private.is_class_key(class_key)),
  allowed boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_open_at timestamptz not null default now()
);
comment on table public.push_tokens is
  'One row per phone that can get pushes (FCM token). Written by push_register(); dead tokens deleted by push-send. Never readable by phones.';
create index push_tokens_user on public.push_tokens (user_id);
create index push_tokens_class on public.push_tokens (class_key) where allowed;

create table public.push_testers (
  user_id uuid primary key references auth.users (id) on delete cascade,
  note text check (note is null or char_length(note) <= 60),
  added_at timestamptz not null default now()
);
comment on table public.push_testers is
  'The owner''s test accounts: an is_test notification goes only to their phones.';

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 40),
  body text not null check (char_length(body) between 1 and 120),
  target text not null default 'resume'
    check (target in ('resume', 'home', 'chapter', 'exercise', 'code')),
  target_id text check (target_id is null or target_id ~ '^[A-Za-z0-9._:-]{1,100}$'),
  classes text[] not null default '{}' check (private.are_class_keys(classes)),
  audience text not null default 'all'
    check (audience in ('all', 'no_access', 'with_access', 'ending_7d', 'stopped_14d', 'one')),
  user_id uuid references auth.users (id) on delete cascade,
  opening_id uuid,
  send_at timestamptz not null default now(),
  is_test boolean not null default false,
  note text check (note is null or char_length(note) <= 200),
  status text not null default 'planned'
    check (status in ('planned', 'sending', 'sent', 'cancelled')),
  created_at timestamptz not null default now(),
  started_at timestamptz,
  finished_at timestamptz,
  cancelled_at timestamptz,
  constraint notifications_target_id check ((target in ('chapter', 'exercise')) = (target_id is not null)),
  constraint notifications_one check ((audience = 'one') = (user_id is not null))
);
comment on table public.notifications is
  'One row per push send, inserted by the admin dashboard; status moved by push-send. Contract: docs/PUSH_PLAN.md.';
create index notifications_due on public.notifications (send_at) where status in ('planned', 'sending');

create table private.notification_sends (
  notification_id uuid not null references public.notifications (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  is_test boolean not null default false,
  result text not null default 'planned'
    check (result in ('planned', 'sending', 'sent', 'failed', 'limit')),
  tokens int not null default 0,
  ok_tokens int not null default 0,
  planned_at timestamptz not null default now(),
  picked_at timestamptz,
  sent_at timestamptz,
  opened_at timestamptz,
  primary key (notification_id, user_id)
);
create index notification_sends_user_day on private.notification_sends (user_id, day);
create index notification_sends_open on private.notification_sends (notification_id, result);

-- One push-send run at a time.
create table private.push_lease (
  id int primary key default 1 check (id = 1),
  run uuid,
  until timestamptz not null default '-infinity'
);
insert into private.push_lease (id) values (1);

alter table public.push_tokens enable row level security;
alter table public.push_testers enable row level security;
alter table public.notifications enable row level security;
alter table private.notification_sends enable row level security;
alter table private.push_lease enable row level security;

revoke all on table public.push_tokens from public, anon, authenticated;
revoke all on table public.push_testers from public, anon, authenticated;
revoke all on table public.notifications from public, anon, authenticated;
revoke all on table private.notification_sends from public, anon, authenticated;
revoke all on table private.push_lease from public, anon, authenticated;

-- push-send deletes dead tokens through the API; the dashboard (database login,
-- or the secret key) plans and cancels sends.
grant select, delete on table public.push_tokens to service_role;
grant select, insert, update on table public.notifications to service_role;
grant select, insert, update on table public.push_testers to service_role;

-- ---------------------------------------------------------------- guard

-- Once a send has left `planned`, only cancelling it is accepted; a planned
-- row's text may still change, its status only to cancelled (or to sending
-- by push_next, which sets the flag below).
create or replace function private.notifications_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_setting('mathclair.push_server', true) = 'on' then
    return new;
  end if;
  if new.status is distinct from old.status then
    if new.status = 'cancelled' and old.status in ('planned', 'sending') then
      new.cancelled_at := now();
      return new;
    end if;
    raise exception 'notifications: status % -> % is not allowed (only cancelling)', old.status, new.status;
  end if;
  if old.status <> 'planned' then
    raise exception 'notifications: a % send cannot change; cancel it and insert a new one', old.status;
  end if;
  return new;
end;
$$;

create trigger notifications_guard
  before update on public.notifications
  for each row execute function private.notifications_guard();

create or replace function private.notifications_insert_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if current_setting('mathclair.push_server', true) is distinct from 'on' then
    new.status := 'planned';
    new.started_at := null;
    new.finished_at := null;
    new.cancelled_at := null;
    new.created_at := now();
  end if;
  return new;
end;
$$;

create trigger notifications_insert_guard
  before insert on public.notifications
  for each row execute function private.notifications_insert_guard();

-- ---------------------------------------------------------------- the phone's functions

-- Saves this phone's token with his class; called on each app open (the app
-- throttles to once an hour) and when the token or the permission changes.
create or replace function public.push_register(
  p_token text, p_platform text, p_class text default null, p_allowed boolean default true)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'signed_out');
  end if;
  if p_token is null or length(p_token) not between 20 and 4096
     or p_platform not in ('ios', 'android')
     or (p_class is not null and not private.is_class_key(p_class)) then
    return jsonb_build_object('ok', false, 'reason', 'bad_input');
  end if;
  insert into public.push_tokens as t (token, user_id, platform, class_key, allowed)
  values (p_token, v_uid, p_platform, p_class, coalesce(p_allowed, true))
  on conflict (token) do update
    set user_id = excluded.user_id,
        platform = excluded.platform,
        class_key = excluded.class_key,
        allowed = excluded.allowed,
        updated_at = case
          when (t.user_id, t.class_key, t.allowed) is distinct from
               (excluded.user_id, excluded.class_key, excluded.allowed) then now()
          else t.updated_at end,
        last_open_at = now();
  return jsonb_build_object('ok', true);
end;
$$;

-- His first tap on a send (the count «opened»).
create or replace function public.push_opened(p_notification uuid)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_n int;
begin
  if v_uid is null or p_notification is null then
    return jsonb_build_object('ok', false);
  end if;
  update private.notification_sends s
     set opened_at = coalesce(s.opened_at, now())
   where s.notification_id = p_notification and s.user_id = v_uid;
  get diagnostics v_n = row_count;
  return jsonb_build_object('ok', v_n > 0);
end;
$$;

revoke all on function public.push_register(text, text, text, boolean) from public, anon;
revoke all on function public.push_opened(uuid) from public, anon;
grant execute on function public.push_register(text, text, text, boolean) to authenticated;
grant execute on function public.push_opened(uuid) to authenticated;

-- ---------------------------------------------------------------- planning

-- The students a send goes to, with the daily limit applied: one row each in
-- notification_sends (`planned` or `limit`). Runs once per send.
create or replace function private.push_plan(p_id uuid)
returns int
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  n public.notifications;
  v_day date := private.tunis_day(now());
  v_count int;
begin
  select * into n from public.notifications where id = p_id;
  if n.id is null then
    return 0;
  end if;

  if n.is_test then
    insert into private.notification_sends (notification_id, user_id, day, is_test, result)
    select n.id, pt.user_id, v_day, true, 'planned'
    from public.push_testers pt
    where exists (select 1 from public.push_tokens t where t.user_id = pt.user_id and t.allowed)
    on conflict do nothing;
    get diagnostics v_count = row_count;
    return v_count;
  end if;

  with phones as (
    select t.user_id, max(t.last_open_at) as last_open
    from public.push_tokens t
    where t.allowed
      and (cardinality(n.classes) = 0 or t.class_key = any (n.classes))
    group by t.user_id
  ),
  chosen as (
    select p.user_id
    from phones p
    left join public.access a on a.user_id = p.user_id
    where case n.audience
      when 'all' then true
      when 'no_access' then a.valid_until is null or a.valid_until <= now()
      when 'with_access' then a.valid_until > now()
      when 'ending_7d' then a.valid_until > now() and a.valid_until <= now() + interval '7 days'
      when 'stopped_14d' then p.last_open < now() - interval '14 days'
      when 'one' then p.user_id = n.user_id
      else false
    end
  )
  insert into private.notification_sends (notification_id, user_id, day, is_test, result)
  select n.id, c.user_id, v_day, false,
    case when exists (
      select 1 from private.notification_sends s
      where s.user_id = c.user_id and s.day = v_day and not s.is_test
        and s.result in ('planned', 'sending', 'sent')
        and s.notification_id <> n.id
    ) then 'limit' else 'planned' end
  from chosen c
  on conflict do nothing;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- One batch for push-send: takes the lease, starts what is due, hands out up
-- to p_limit phones. Returns { busy } or { items: [{ n, u, token, platform,
-- title, body, target, tid }] }.
create or replace function public.push_next(p_run uuid, p_limit int default 500)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_now timestamptz := now();
  v_night boolean := private.is_night(now());
  v_lease private.push_lease;
  r record;
  v_items jsonb;
begin
  update private.push_lease l
     set run = p_run, until = v_now + interval '3 minutes'
   where l.id = 1 and (l.until < v_now or l.run = p_run)
  returning * into v_lease;
  if v_lease.id is null then
    return jsonb_build_object('busy', true);
  end if;

  perform set_config('mathclair.push_server', 'on', true);

  -- a crashed run: its students stay unsent, never sent twice
  update private.notification_sends s
     set result = 'failed'
   where s.result = 'sending' and s.picked_at < v_now - interval '10 minutes';

  -- start what is due (at night: only tests)
  for r in
    select n.id from public.notifications n
    where n.status = 'planned' and n.send_at <= v_now and (n.is_test or not v_night)
    order by n.send_at, n.created_at
    for update skip locked
  loop
    update public.notifications set status = 'sending', started_at = v_now where id = r.id;
    perform private.push_plan(r.id);
  end loop;

  -- hand out phones
  with picked as (
    select s.notification_id, s.user_id
    from private.notification_sends s
    join public.notifications n on n.id = s.notification_id
    where s.result = 'planned' and n.status = 'sending'
    order by n.started_at, s.notification_id
    limit greatest(1, least(coalesce(p_limit, 500), 1000))
    for update of s skip locked
  ),
  marked as (
    update private.notification_sends s
       set result = 'sending', picked_at = v_now,
           tokens = (select count(*) from public.push_tokens t where t.user_id = s.user_id and t.allowed)
      from picked p
     where s.notification_id = p.notification_id and s.user_id = p.user_id
    returning s.notification_id, s.user_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
      'n', m.notification_id, 'u', m.user_id, 'token', t.token, 'platform', t.platform,
      'title', n.title, 'body', n.body, 'target', n.target, 'tid', n.target_id)), '[]'::jsonb)
    into v_items
  from marked m
  join public.notifications n on n.id = m.notification_id
  join public.push_tokens t on t.user_id = m.user_id and t.allowed;

  -- students with no phone left (a token deleted meanwhile)
  update private.notification_sends s set result = 'failed'
   where s.result = 'sending' and s.picked_at = v_now and s.tokens = 0;

  perform private.push_finish();
  return jsonb_build_object('items', v_items);
end;
$$;

-- Marks sends with nothing left as sent.
create or replace function private.push_finish()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  perform set_config('mathclair.push_server', 'on', true);
  update public.notifications n
     set status = 'sent', finished_at = now()
   where n.status = 'sending'
     and not exists (
       select 1 from private.notification_sends s
       where s.notification_id = n.id and s.result in ('planned', 'sending'));
end;
$$;

-- The results of a batch: [{ n, u, ok_tokens }] (one per student handed
-- out). A student is sent when one phone took it.
create or replace function public.push_report(p_run uuid, p_results jsonb)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_n int;
begin
  update private.notification_sends s
     set result = case when (x.ok_tokens) > 0 then 'sent' else 'failed' end,
         ok_tokens = x.ok_tokens,
         sent_at = case when (x.ok_tokens) > 0 then now() else null end
    from jsonb_to_recordset(coalesce(p_results, '[]'::jsonb)) as x(n uuid, u uuid, ok_tokens int)
   where s.notification_id = x.n and s.user_id = x.u and s.result = 'sending';
  get diagnostics v_n = row_count;
  perform private.push_finish();
  return jsonb_build_object('ok', true, 'updated', v_n);
end;
$$;

-- Ends a run: frees the lease.
create or replace function public.push_done(p_run uuid)
returns void
language sql
volatile
security definer
set search_path = ''
as $$ update private.push_lease set until = '-infinity' where id = 1 and run = p_run $$;

-- The cron job's token (Vault), checked by push-send.
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'push_cron_token',
  'pg_cron -> Edge Function push-send (docs/PUSH_PLAN.md)');

create or replace function public.push_cron_ok(p_token text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select s.decrypted_secret = p_token
                   from vault.decrypted_secrets s where s.name = 'push_cron_token'), false)
$$;

revoke all on function public.push_next(uuid, int) from public, anon, authenticated;
revoke all on function public.push_report(uuid, jsonb) from public, anon, authenticated;
revoke all on function public.push_done(uuid) from public, anon, authenticated;
revoke all on function public.push_cron_ok(text) from public, anon, authenticated;
revoke all on function private.push_plan(uuid) from public, anon, authenticated;
revoke all on function private.push_finish() from public, anon, authenticated;
grant execute on function public.push_next(uuid, int) to service_role;
grant execute on function public.push_report(uuid, jsonb) to service_role;
grant execute on function public.push_done(uuid) to service_role;
grant execute on function public.push_cron_ok(text) to service_role;

-- ---------------------------------------------------------------- cron

-- Calls push-send only when something is due.
create or replace function private.push_tick()
returns void
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  if exists (
    select 1 from public.notifications n
    where (n.status = 'planned' and n.send_at <= now() and (n.is_test or not private.is_night(now())))
       or n.status = 'sending') then
    perform net.http_post(
      url := 'https://erxzwnepinaynqsugwpw.supabase.co/functions/v1/push-send',
      headers := jsonb_build_object(
        'content-type', 'application/json',
        'x-push-cron', (select s.decrypted_secret from vault.decrypted_secrets s where s.name = 'push_cron_token')),
      body := '{}'::jsonb,
      timeout_milliseconds := 150000);
  end if;
end;
$$;
revoke all on function private.push_tick() from public, anon, authenticated;

select cron.schedule('push-send', '*/5 * * * *', 'select private.push_tick()');

-- ---------------------------------------------------------------- counts (dashboard)

-- Owner's rights (not security_invoker): the service role has no access to
-- schema private; phones get nothing (revoked below).
create view public.notification_counts as
select n.id as notification_id,
  count(s.user_id) as students,
  count(*) filter (where s.result = 'sent') as sent,
  count(*) filter (where s.result = 'failed') as failed,
  count(*) filter (where s.result = 'limit') as limit_skipped,
  count(*) filter (where s.result in ('planned', 'sending')) as pending,
  count(s.opened_at) as opened,
  round(count(s.opened_at)::numeric / nullif(count(*) filter (where s.result = 'sent'), 0), 3) as open_rate
from public.notifications n
left join private.notification_sends s on s.notification_id = n.id
group by n.id;

create view public.push_reach as
with per_user as (
  select t.user_id, t.class_key, bool_or(t.allowed) as any_allowed, count(*) filter (where t.allowed) as phones
  from public.push_tokens t
  group by t.user_id, t.class_key
)
select class_key,
  sum(phones)::int as phones,
  count(*) filter (where any_allowed)::int as students,
  count(*) filter (where not any_allowed)::int as turned_off
from per_user
group by class_key;

revoke all on public.notification_counts from public, anon, authenticated;
revoke all on public.push_reach from public, anon, authenticated;
grant select on public.notification_counts to service_role;
grant select on public.push_reach to service_role;
