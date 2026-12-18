-- A guest's AI spending also counted per phone key (docs/BACKEND_PLAN.md §4,
-- §6.12 «Phone key»). A reinstall makes a new anonymous user but sends the
-- same phone key (src/native/NativePhoneKey.ts: Keychain / ANDROID_ID, salted
-- SHA-256 on the phone), so the guest's month and day caps read the larger of
-- his own spend and his phone's. Written only by the `ai` Edge Function
-- (service role); nobody else can read it.

create table public.ai_spend_phone (
  -- What the app sends in `x-phone-key`: 8 to 128 of [A-Za-z0-9_-]
  -- ('p1-' + 64 hex for the native key). Never a raw device id.
  phone_key text not null check (phone_key ~ '^[A-Za-z0-9_-]{8,128}$'),
  period text not null check (period ~ '^(d:\d{4}-\d{2}-\d{2}|m:\d{4}-\d{2})$'),
  usd numeric(12, 6) not null default 0 check (usd >= 0),
  calls integer not null default 0 check (calls >= 0),
  updated_at timestamptz not null default now(),
  primary key (phone_key, period)
);

comment on table public.ai_spend_phone is
  'Guest AI cost per phone key per Tunisia day/month; written only by the ai Edge Function.';

alter table public.ai_spend_phone enable row level security;
revoke all on public.ai_spend_phone from anon, authenticated;
grant select, insert, update on public.ai_spend_phone to service_role;

-- ai_charge plus the phone: the same as the 5-argument one, and for a guest
-- with a phone key, his phone's day and month too, in the same transaction.
-- (The 5-argument ai_charge stays for a function version that does not send
-- the phone yet.)
create or replace function public.ai_charge(
  p_user uuid,
  p_guest boolean,
  p_day text,
  p_month text,
  p_usd numeric,
  p_phone text
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  perform public.ai_charge(p_user, p_guest, p_day, p_month, p_usd);
  if p_guest and p_phone is not null then
    insert into public.ai_spend_phone as s (phone_key, period, usd, calls)
    values (p_phone, p_day, p_usd, 1), (p_phone, p_month, p_usd, 1)
    on conflict (phone_key, period) do update
      set usd = s.usd + excluded.usd, calls = s.calls + 1, updated_at = now();
  end if;
end;
$$;

revoke all on function public.ai_charge(uuid, boolean, text, text, numeric, text) from public, anon, authenticated;
grant execute on function public.ai_charge(uuid, boolean, text, text, numeric, text) to service_role;
