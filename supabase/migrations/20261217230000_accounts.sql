-- Accounts and activation codes (docs/BACKEND_PLAN.md §2, §3, §4;
-- docs/ACCOUNTS_PLAN.md §2, §4). Applied to the project with the Supabase
-- connector on 2026-12-17. `claim_device` and `delete_my_account` are in
-- 20261217230100_accounts_own_deletes.sql: the connector refuses any SQL
-- holding a DELETE, so the owner runs that file in Studio's SQL Editor.
--
-- A guest is an anonymous Supabase user (§6.12). At a good code, the app adds
-- a login to that same user with Supabase's own `auth.updateUser({ email,
-- password })` (same user id: nothing done as a guest is lost), then calls
-- `redeem`, which ties the code to him and writes his access. A pseudo is a
-- hidden e-mail `<pseudo>@<PSEUDO_LOGIN_DOMAIN>` (src/config/accounts.ts).
--
-- Tables: only the functions below and the owner's codes script write
-- `codes`, `access`, `devices` and `code_tries`; a phone reads its own
-- `access`, `devices` and `profiles` rows and writes its own `profiles` row.
-- `codes` and `code_tries` are never readable from a phone.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;

-- ---------------------------------------------------------------- tables --

create table public.codes (
  -- sha256 (hex) of the code as normalised by the app: upper case, no
  -- spaces or dashes (`K7QM4XPR`). The code itself is never stored.
  hash text primary key check (hash ~ '^[0-9a-f]{64}$'),
  -- How long the access lasts from the day it is used.
  months integer not null check (months in (6, 12)),
  -- Last moment the code can be used (null: no limit).
  use_before timestamptz,
  -- The owner's label for the batch (never shown in the app).
  batch text not null check (length(batch) between 1 and 120),
  created_at timestamptz not null default now(),
  -- Set when used. `used_at` stays when the account is deleted, so a used
  -- code stays used (ACCOUNTS_PLAN §2).
  used_by uuid references auth.users (id) on delete set null,
  used_at timestamptz,
  revoked boolean not null default false
);
comment on table public.codes is
  'Activation codes, hashed; written by the owner''s codes script and redeem(); never readable by a phone.';
create index codes_used_by on public.codes (used_by);
create index codes_batch on public.codes (batch);

create table public.access (
  user_id uuid primary key references auth.users (id) on delete cascade,
  plan text not null default 'full' check (plan = 'full'),
  valid_until timestamptz not null,
  code_hash text references public.codes (hash),
  updated_at timestamptz not null default now()
);
comment on table public.access is
  'Full access of an account until valid_until (no row: the 3 open exercises); written by redeem() only.';
create index access_code_hash on public.access (code_hash);

create table public.profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- The app's StudentClass `{ year, section }`, checked by the app on read.
  class jsonb check (class is null or (jsonb_typeof(class) = 'object' and length(class::text) <= 200)),
  parents_agree boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is
  'His class and «Mes parents sont d''accord»; each account writes its own row.';

create table public.devices (
  user_id uuid primary key references auth.users (id) on delete cascade,
  -- The phone's key. Today the app's own random id (`device.v1`, lost on a
  -- reinstall); later the phone key of the native module (§4).
  device_key text not null check (length(device_key) between 8 and 128),
  claimed_at timestamptz not null default now()
);
comment on table public.devices is
  'The one active phone of an account; written by claim_device() only.';

create table private.code_tries (
  id bigint generated always as identity primary key,
  user_id uuid references auth.users (id) on delete cascade,
  device_key text,
  at timestamptz not null default now()
);
create index code_tries_user on private.code_tries (user_id, at);
create index code_tries_device on private.code_tries (device_key, at);

-- ------------------------------------------------------ row-level security --

alter table public.codes enable row level security;
alter table public.access enable row level security;
alter table public.profiles enable row level security;
alter table public.devices enable row level security;
alter table private.code_tries enable row level security;

revoke all on table public.codes from anon, authenticated;
revoke all on table public.access from anon, authenticated;
revoke all on table public.profiles from anon, authenticated;
revoke all on table public.devices from anon, authenticated;
revoke all on table private.code_tries from anon, authenticated;

grant select on table public.access to authenticated;
create policy "an account reads its own access"
  on public.access for select to authenticated
  using ((select auth.uid()) = user_id);

grant select on table public.devices to authenticated;
create policy "an account reads its own phone"
  on public.devices for select to authenticated
  using ((select auth.uid()) = user_id);

grant select, insert, update on table public.profiles to authenticated;
create policy "an account reads its own profile"
  on public.profiles for select to authenticated
  using ((select auth.uid()) = user_id);
-- Guests have no profile row: only a permanent user (not `is_anonymous`).
create policy "an account writes its own profile"
  on public.profiles for insert to authenticated
  with check (
    (select auth.uid()) = user_id
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );
create policy "an account changes its own profile"
  on public.profiles for update to authenticated
  using ((select auth.uid()) = user_id)
  with check (
    (select auth.uid()) = user_id
    and coalesce(((select auth.jwt()) ->> 'is_anonymous')::boolean, false) = false
  );

-- --------------------------------------------------------------- helpers --

-- The hash of a code as typed: upper case, spaces and dashes removed.
create or replace function private.code_hash(p_code text)
returns text
language sql
immutable
set search_path = ''
as $$
  select encode(
    sha256(convert_to(upper(regexp_replace(coalesce(p_code, ''), '[[:space:]-]+', '', 'g')), 'UTF8')),
    'hex')
$$;

-- Milliseconds since 1970 (the app's dates).
create or replace function private.ms(p_at timestamptz)
returns bigint
language sql
immutable
set search_path = ''
as $$ select (extract(epoch from p_at) * 1000)::bigint $$;

-- Is the caller a permanent user (a login, not a guest)? Read from
-- auth.users, not from the token: right after updateUser the token still
-- says `is_anonymous` until it is refreshed.
create or replace function private.is_permanent(p_uid uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select not u.is_anonymous from auth.users u where u.id = p_uid), false)
$$;

-- Wrong tries in the last hour, by this user or this phone.
create or replace function private.tries_last_hour(p_uid uuid, p_device text)
returns integer
language sql
stable
security definer
set search_path = ''
as $$
  select count(*)::integer from private.code_tries t
  where t.at > now() - interval '1 hour'
    and (t.user_id = p_uid or (p_device is not null and t.device_key = p_device))
$$;

-- Why a code cannot be used by this user now (null: it can, or he already
-- used it himself).
create or replace function private.code_refusal(c public.codes, p_uid uuid)
returns text
language sql
stable
set search_path = ''
as $$
  select case
    when c.hash is null then 'unknown'
    when c.used_at is not null and c.used_by is not distinct from p_uid then null
    when c.used_at is not null then 'used'
    when c.revoked then 'expired'
    when c.use_before is not null and c.use_before < now() then 'expired'
    else null
  end
$$;

-- --------------------------------------------------- functions for the app --

-- «Is this code good?» It is not used. 5 wrong tries an hour per user or
-- phone. Answer: {ok: true, valid_until (ms, if used now)} or
-- {ok: false, reason: unknown|used|expired|too_many|signed_out}.
create or replace function public.check_code(p_code text, p_device text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_code public.codes;
  v_reason text;
  v_from timestamptz;
begin
  if v_uid is null then
    return jsonb_build_object('ok', false, 'reason', 'signed_out');
  end if;
  if private.tries_last_hour(v_uid, p_device) >= 5 then
    return jsonb_build_object('ok', false, 'reason', 'too_many');
  end if;
  select * into v_code from public.codes c where c.hash = private.code_hash(p_code);
  v_reason := private.code_refusal(v_code, v_uid);
  if v_reason is not null then
    insert into private.code_tries (user_id, device_key) values (v_uid, left(p_device, 128));
    return jsonb_build_object('ok', false, 'reason', v_reason);
  end if;
  if v_code.used_by = v_uid then
    select a.valid_until into v_from from public.access a where a.user_id = v_uid;
    return jsonb_build_object('ok', true, 'valid_until', private.ms(coalesce(v_from, now())));
  end if;
  select greatest(now(), coalesce(max(a.valid_until), now())) into v_from
    from public.access a where a.user_id = v_uid;
  return jsonb_build_object('ok', true,
    'valid_until', private.ms(v_from + make_interval(months => v_code.months)));
end;
$$;

-- Ties a good code to the signed-in account, once, and writes his access.
-- Only for a permanent user (a guest adds his login first). A code already
-- used by him answers ok again (safe to send twice). A second code adds its
-- months after the current end date.
-- Answer: {ok: true, plan: 'full', valid_until (ms)} or
-- {ok: false, reason: unknown|used|expired|too_many|signed_out}.
create or replace function public.redeem(p_code text, p_device text default null)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_hash text := private.code_hash(p_code);
  v_code public.codes;
  v_reason text;
  v_until timestamptz;
begin
  if v_uid is null or not private.is_permanent(v_uid) then
    return jsonb_build_object('ok', false, 'reason', 'signed_out');
  end if;
  if private.tries_last_hour(v_uid, p_device) >= 5 then
    return jsonb_build_object('ok', false, 'reason', 'too_many');
  end if;
  -- One redeem at a time per code: the row is locked until the end.
  select * into v_code from public.codes c where c.hash = v_hash for update;
  v_reason := private.code_refusal(v_code, v_uid);
  if v_reason is not null then
    insert into private.code_tries (user_id, device_key) values (v_uid, left(p_device, 128));
    return jsonb_build_object('ok', false, 'reason', v_reason);
  end if;
  if v_code.used_by = v_uid then
    select a.valid_until into v_until from public.access a where a.user_id = v_uid;
    return jsonb_build_object('ok', true, 'plan', 'full',
      'valid_until', private.ms(coalesce(v_until, now())));
  end if;
  select greatest(now(), coalesce(max(a.valid_until), now())) + make_interval(months => v_code.months)
    into v_until from public.access a where a.user_id = v_uid;
  update public.codes set used_by = v_uid, used_at = now() where hash = v_hash;
  insert into public.access (user_id, plan, valid_until, code_hash)
    values (v_uid, 'full', v_until, v_hash)
    on conflict (user_id) do update
      set valid_until = excluded.valid_until, code_hash = excluded.code_hash, updated_at = now();
  return jsonb_build_object('ok', true, 'plan', 'full', 'valid_until', private.ms(v_until));
end;
$$;

-- On launch and when the app comes back: his access, whether this phone is
-- still his active one, and his class. A permanent user with no phone yet
-- gets this one. Guests: {signed_in: false}.
create or replace function public.account_status(p_device text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_until timestamptz;
  v_current text;
  v_class jsonb;
begin
  if v_uid is null or not private.is_permanent(v_uid) then
    return jsonb_build_object('signed_in', false);
  end if;
  select a.valid_until into v_until from public.access a where a.user_id = v_uid;
  select d.device_key into v_current from public.devices d where d.user_id = v_uid;
  if v_current is null and p_device is not null and length(p_device) between 8 and 128 then
    insert into public.devices (user_id, device_key) values (v_uid, p_device)
      on conflict (user_id) do nothing;
    select d.device_key into v_current from public.devices d where d.user_id = v_uid;
  end if;
  select p.class into v_class from public.profiles p where p.user_id = v_uid;
  return jsonb_build_object(
    'signed_in', true,
    'plan', case when v_until > now() then 'full' else 'open' end,
    'valid_until', case when v_until > now() then private.ms(v_until) end,
    'active', v_current is not distinct from p_device,
    'class', v_class);
end;
$$;

-- ------------------------------------------------------------ privileges --

revoke all on function private.code_hash(text) from public, anon, authenticated;
revoke all on function private.ms(timestamptz) from public, anon, authenticated;
revoke all on function private.is_permanent(uuid) from public, anon, authenticated;
revoke all on function private.tries_last_hour(uuid, text) from public, anon, authenticated;
revoke all on function private.code_refusal(public.codes, uuid) from public, anon, authenticated;

revoke all on function public.check_code(text, text) from public, anon;
revoke all on function public.redeem(text, text) from public, anon;
revoke all on function public.account_status(text) from public, anon;
grant execute on function public.check_code(text, text) to authenticated;
grant execute on function public.redeem(text, text) to authenticated;
grant execute on function public.account_status(text) to authenticated;
