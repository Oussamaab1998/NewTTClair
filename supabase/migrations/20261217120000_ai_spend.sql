-- AI spending counted on the server (docs/BACKEND_PLAN.md §4, §5, §6.12).
-- Written only by the `ai` Edge Function (service role). A user reads only
-- his own rows. Periods are Tunisia's calendar day and month (UTC+1).

create table public.ai_spend (
  user_id uuid not null references auth.users (id) on delete cascade,
  -- 'd:YYYY-MM-DD' (a day) or 'm:YYYY-MM' (a month), Tunisia time
  period text not null check (period ~ '^(d:\d{4}-\d{2}-\d{2}|m:\d{4}-\d{2})$'),
  usd numeric(12, 6) not null default 0 check (usd >= 0),
  calls integer not null default 0 check (calls >= 0),
  updated_at timestamptz not null default now(),
  primary key (user_id, period)
);

comment on table public.ai_spend is
  'AI cost per user per Tunisia day/month; written only by the ai Edge Function.';

-- All guests together, per day ('guests' scope): the $20/day ceiling.
create table public.ai_spend_total (
  scope text not null check (scope in ('guests', 'all')),
  period text not null check (period ~ '^(d:\d{4}-\d{2}-\d{2}|m:\d{4}-\d{2})$'),
  usd numeric(12, 6) not null default 0 check (usd >= 0),
  calls integer not null default 0 check (calls >= 0),
  updated_at timestamptz not null default now(),
  primary key (scope, period)
);

comment on table public.ai_spend_total is
  'AI cost of all guests / all users per Tunisia day/month; server only.';

alter table public.ai_spend enable row level security;
alter table public.ai_spend_total enable row level security;

-- A signed-in user (guest included) reads his own rows; nobody writes from the app.
create policy "ai_spend: read own rows"
  on public.ai_spend for select
  to authenticated
  using ((select auth.uid()) = user_id);

revoke insert, update, delete on public.ai_spend from anon, authenticated;
revoke all on public.ai_spend_total from anon, authenticated;

-- Adds one call's real cost to the user's day and month, and to the totals,
-- in one transaction. Callable by the service role only.
create or replace function public.ai_charge(
  p_user uuid,
  p_guest boolean,
  p_day text,
  p_month text,
  p_usd numeric
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if p_usd is null or p_usd < 0 then
    raise exception 'ai_charge: bad amount';
  end if;
  insert into public.ai_spend as s (user_id, period, usd, calls)
  values (p_user, p_day, p_usd, 1), (p_user, p_month, p_usd, 1)
  on conflict (user_id, period) do update
    set usd = s.usd + excluded.usd, calls = s.calls + 1, updated_at = now();
  insert into public.ai_spend_total as t (scope, period, usd, calls)
  values ('all', p_day, p_usd, 1), ('all', p_month, p_usd, 1)
  on conflict (scope, period) do update
    set usd = t.usd + excluded.usd, calls = t.calls + 1, updated_at = now();
  if p_guest then
    insert into public.ai_spend_total as t (scope, period, usd, calls)
    values ('guests', p_day, p_usd, 1), ('guests', p_month, p_usd, 1)
    on conflict (scope, period) do update
      set usd = t.usd + excluded.usd, calls = t.calls + 1, updated_at = now();
  end if;
end;
$$;

revoke all on function public.ai_charge(uuid, boolean, text, text, numeric) from public, anon, authenticated;
grant execute on function public.ai_charge(uuid, boolean, text, text, numeric) to service_role;
