-- Openings («Ouvertures», docs/ADMIN_DASHBOARD_PLAN.md §2b): the owner opens
-- part of the app for free, for a few days, to some classes, from his local
-- dashboard (../mathclair-admin). Students with full access see nothing
-- change. The lessons bucket and the AI server never checked which exercises
-- are open (only the app does), so nothing else on the server changes.
--
-- Phones cannot read the table; `openings_now(track)` gives a phone the
-- openings for his class and his kind (guest / account without access) that
-- are on now or start within 7 days. The phone keeps them with their end
-- time and checks the clock itself, so an opening ends on time offline.

-- Lists of ids and of track ids, for the checks below (a check cannot hold a subquery).
create or replace function private.are_ids(p text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(x ~ '^[A-Za-z0-9._:-]{1,100}$'), true) and cardinality(p) <= 300
  from unnest(p) as x
$$;

create or replace function private.are_tracks(p text[])
returns boolean
language sql
immutable
set search_path = ''
as $$
  select coalesce(bool_and(x ~ '^[1-4]s(-[a-z]{1,3})?$'), true) and cardinality(p) <= 20
  from unnest(p) as x
$$;

create table public.openings (
  id uuid primary key default gen_random_uuid(),
  -- 'all': the whole app; 'class': every exercise of the chosen classes;
  -- 'chapter' / 'exercise': the exercises listed in `exercises`.
  what text not null check (what in ('all', 'class', 'chapter', 'exercise')),
  chapter_id text check (chapter_id is null or chapter_id ~ '^[A-Za-z0-9._:-]{1,100}$'),
  -- The exercise ids open (empty for 'all' and 'class').
  exercises text[] not null default '{}' check (private.are_ids(exercises)),
  -- Track ids ('4s-m', '2s-sc', '1s'…); empty = every class.
  tracks text[] not null default '{}' check (private.are_tracks(tracks)),
  -- Among those without full access: everyone, accounts only, guests only.
  audience text not null default 'no_access'
    check (audience in ('no_access', 'accounts_no_access', 'guests')),
  -- Shown on the phone's card («Logarithme népérien», «Toute l'app»).
  title text not null check (char_length(title) between 1 and 80),
  -- A card on top of the home during the opening.
  card boolean not null default true,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  -- «Fermer» in the dashboard: the lock comes back at the phone's next refresh.
  closed_at timestamptz,
  note text check (note is null or char_length(note) <= 200),
  created_at timestamptz not null default now(),
  constraint openings_dates check (ends_at > starts_at and ends_at <= starts_at + interval '62 days'),
  constraint openings_list check ((what in ('all', 'class')) = (cardinality(exercises) = 0)),
  constraint openings_chapter check ((what = 'chapter') = (chapter_id is not null)),
  constraint openings_class check (what <> 'class' or cardinality(tracks) > 0)
);
comment on table public.openings is
  'Free openings made by the owner''s dashboard; phones read them only through openings_now(track).';
create index openings_live on public.openings (ends_at) where closed_at is null;

alter table public.openings enable row level security;
revoke all on table public.openings from public, anon, authenticated;

create or replace function public.openings_now(p_track text)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_uid uuid := auth.uid();
  v_guest boolean;
begin
  if v_uid is null then
    return '[]'::jsonb;
  end if;
  if exists (select 1 from public.access a where a.user_id = v_uid and a.valid_until > now()) then
    return '[]'::jsonb;
  end if;
  select coalesce(u.is_anonymous, false) into v_guest from auth.users u where u.id = v_uid;
  return coalesce((
    select jsonb_agg(jsonb_build_object(
        'id', o.id,
        'what', o.what,
        'chapterId', o.chapter_id,
        'exercises', to_jsonb(o.exercises),
        'title', o.title,
        'card', o.card,
        'startsAt', private.ms(o.starts_at),
        'endsAt', private.ms(o.ends_at))
      order by o.starts_at, o.id)
    from public.openings o
    where o.closed_at is null
      and o.ends_at > now()
      and o.starts_at <= now() + interval '7 days'
      and (cardinality(o.tracks) = 0 or p_track = any (o.tracks))
      and case o.audience
        when 'no_access' then true
        when 'guests' then coalesce(v_guest, false)
        else not coalesce(v_guest, true)
      end
  ), '[]'::jsonb);
end;
$$;

revoke all on function private.are_ids(text[]) from public, anon, authenticated;
revoke all on function private.are_tracks(text[]) from public, anon, authenticated;
revoke all on function public.openings_now(text) from public, anon;
grant execute on function public.openings_now(text) to authenticated;

-- The app's event (ids only): an opening's card seen, an opened exercise started.
insert into analytics.event_types (t, note) values
  ('opening', 'an opening: card seen or an open exercise started; openingId and exerciseId only')
on conflict (t) do nothing;

-- The dashboard logs its openings (applied as its own migration, admin_log_openings).
alter table private.admin_log drop constraint admin_log_action_check;
alter table private.admin_log add constraint admin_log_action_check check (action in (
  'code_made', 'extend', 'stop', 'free_phone', 'new_password', 'delete_account',
  'min_version', 'codes_made', 'codes_cancelled',
  'opening_made', 'opening_closed', 'opening_extended'
));
