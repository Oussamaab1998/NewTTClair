# Push notifications: plan and table contract

Status: **building (2026-12-18).** Approved by the owner on 2026-12-18 with the
defaults of `docs/ADMIN_DASHBOARD_PLAN.md` §7 (questions 5-7): real pushes through
Firebase, **at most 1 a day per student**, **none from 22:00 to 07:00 Tunis time**.
Owner's one-time setup: `docs/PUSH_SETUP_OWNER.md`.

Who does what:
- **The admin dashboard** (`../mathclair-admin`) only **inserts** `notifications`
  rows, **cancels** them, and **reads** the counts (section 3). It never sends.
- **This repo** owns delivery: the tables, the `push-send` Edge Function and its
  cron job, the app's native piece, token saving, taps.

## 1. The table contract (keep stable: the dashboard depends on it)

Migration: `supabase/migrations/20261218235000_push.sql`. Phones cannot read any of
these tables; they only call the two functions of section 4.

### `public.notifications`: one row per send, written by the dashboard

| Column | Type | Rule |
|---|---|---|
| `id` | uuid | default `gen_random_uuid()` |
| `title` | text | 1 to **40** characters (sent as written, never translated) |
| `body` | text | 1 to **120** characters |
| `target` | text | what a tap opens: `resume` (where he stopped, found by the phone), `home`, `chapter`, `exercise`, `code` (Profil «J'ai un code»). Default `resume` |
| `target_id` | text | the chapter id or exercise id; **required for `chapter` and `exercise`, null otherwise**; letters, digits, `. _ : -`, ≤100 |
| `classes` | text[] | class keys as the app writes them: `"<year>:<section or ->"`, e.g. `4s:mathematiques`, `1s:-`. **Empty = every class** |
| `audience` | text | `all`, `no_access` (guests and accounts without a running access), `with_access`, `ending_7d` (access ends in the next 7 days), `stopped_14d` (no app open for 14 days or more), `one` |
| `user_id` | uuid | **required when `audience = 'one'`, null otherwise**. Deleted with the account |
| `opening_id` | uuid | optional: the opening this send announces (foreign key to `public.openings`, `on delete set null`, migration `20261219003000`) |
| `send_at` | timestamptz | default `now()`. «Tonight 19:00» = `'<date> 19:00 Africa/Tunis'` |
| `is_test` | boolean | default false. **«M'envoyer un essai»**: goes only to the phones of `public.push_testers`, now (night or not), not counted in the daily limit, `classes` and `audience` ignored |
| `note` | text | optional, ≤200, the owner's own label; never sent |
| `status` | text | `planned` → `sending` → `sent`; or `cancelled`. **Written by the server, except cancelling** |
| `created_at`, `started_at`, `finished_at`, `cancelled_at` | timestamptz | set by the server |

**Planning a send:** `insert into public.notifications (title, body, target, target_id,
classes, audience, user_id, send_at, is_test, opening_id, note) values (…)`. Nothing
else. A row whose `send_at` has passed leaves at the next run (every 5 minutes).

**Cancelling:** `update public.notifications set status = 'cancelled' where id = $1
and status in ('planned', 'sending')`. A `sending` row stops before its next batch
(students already reached stay reached). A trigger guards the rows: an insert
always starts as `planned` (whatever status it carries); a `planned` row may still
change (text, time, audience); once it has left `planned`, nothing but
`status = 'cancelled'` is accepted; no status can be set by hand except
`cancelled`. To change a send that has started: cancel it and insert a new one.

**Sending now** (the test button, without waiting up to 5 minutes): after the insert,
`POST https://erxzwnepinaynqsugwpw.supabase.co/functions/v1/push-send` with
`Authorization: Bearer <the project's secret key>` and body `{}`. Optional: the cron
job picks it up anyway.

### `public.push_testers`: the owner's test phones

`user_id` (uuid, primary key, deleted with the account), `note` (≤60), `added_at`.
A test send goes to every allowed phone of these accounts. Filled by the owner (Studio
or the dashboard).

### `public.push_tokens`: one row per phone that can get pushes (server only)

`token` (FCM token, primary key), `user_id` (deleted with the account), `platform`
(`ios`/`android`), `class_key` (as above, may be null), `allowed` (false = he turned
notifications off), `created_at`, `updated_at`, `last_open_at` (the last app open,
at most once an hour). Written only by `push_register()`; dead tokens are deleted by
`push-send`; tokens not opened for 270 days by the purge.

### `private.notification_sends`: one row per student and send

`notification_id`, `user_id`, `day` (Tunis date it was planned for), `is_test`,
`result` (`planned`, `sending`, `sent`, `failed`, `limit` = already reached that day),
`tokens` (phones tried), `ok_tokens`, `planned_at`, `sent_at`, `opened_at` (his first
tap). Primary key (`notification_id`, `user_id`): **a student never gets the same send
twice.** Kept 180 days (purge).

## 2. How a send leaves (`push-send`, every 5 minutes)

1. pg_cron job `push-send` (`*/5 * * * *`) runs `private.push_tick()`: if a row is
   due (`planned` with `send_at <= now()`, or `sending`), it calls the Edge Function
   through `pg_net` with a random token kept in Vault (`push_cron_token`). Nothing due:
   no call.
2. The function stops at once (nothing consumed) if its secret `FCM_SERVICE_ACCOUNT`
   is missing.
3. `push_next()` (one run at a time: a 3-minute lease) moves due rows to `sending` and
   plans their students once:
   - **night (22:00-06:59 Tunis): nothing but tests leaves**; a row due at night
     leaves at 07:00;
   - students = allowed tokens whose class is in `classes` (or any class), then the
     `audience` rule, then **the daily limit**: a student who already has a non-test
     send `planned`, `sending` or `sent` that Tunis day gets a `limit` row instead;
   - then hands out up to 500 phones of `planned` students, marking them `sending`.
4. The function sends each phone through **FCM HTTP v1** (OAuth from the service
   account; 25 at a time; time-to-live 1 day), then `push_report()` marks each student
   `sent` (one phone reached is enough) or `failed`, and the function **deletes the
   tokens Firebase calls dead** (`UNREGISTERED`, or `INVALID_ARGUMENT` on the token).
5. A `sending` row with no `planned`/`sending` student left becomes `sent`
   (`finished_at`). A student stuck in `sending` for 10 minutes (a crash) becomes
   `failed`: never sent twice.

The push carries only `title`, `body` and the data `{ nid, target, tid }`: no name,
no mark. «Where he stopped» is found by the phone.

## 3. What the dashboard reads

- `public.notification_counts` (view, one row per notification): `notification_id`,
  `students` (rows planned), `sent`, `failed`, `limit_skipped`, `pending`, `opened`,
  `open_rate` (opened / sent).
- `public.push_reach` (view, one row per `class_key`, null = no class): `phones`
  (allowed tokens), `students` (allowed), `turned_off` (students whose every phone is
  `allowed = false`).
- «Sent this month» = sum of `sent` over notifications with `finished_at` this month.

The views and tables are not readable by phones (`anon`, `authenticated`); the
dashboard reads them with the database login.

## 4. The app side

- Library: `@react-native-firebase/app` + `messaging` (FCM; iOS through Apple's push
  service). The revision planner's local reminders (`docs/REVISION_PLAN.md`) will add
  `react-native-notify-kit` beside it (it is built to sit next to Firebase messaging).
- **Permission asked after his first finished exercise**, never at first launch, with
  one explanation sheet first: mockup A, chosen by the owner on 2026-12-18
  (`src/app/screens/push/PushAskSheet.tsx`, words in the `push` i18n namespace). It
  rises over the home itself; only «Oui, préviens-moi» opens the system question
  (Android 13+: `POST_NOTIFICATIONS`). «Plus tard», a tap outside or back closes it.
- On each app open (at most once an hour) and when the token changes:
  `push_register(token, platform, class_key, allowed)` (signed-in users, guests too).
- A tap: `push_opened(notification_id)` + event `notif_open { notificationId }`, then
  the app opens the target.
- Events (ids only): `notif_permission { action: 'offer' | 'later' | 'asked' |
  'answered', granted? }`, `notif_open { notificationId, target }` (in
  `analytics.event_types` since migration `20261219000000`).
- Where a tap lands (`LessonScreen` `pushRequest`): `chapter` opens that chapter on its
  exercises; `exercise` opens it where he stopped; `code` opens Profil «J'ai un code»
  (only where accounts are on); `resume` and `home` open the home, whose first card is
  «Continuer». An unknown chapter or exercise opens the home. A tap that arrives before
  the onboarding is finished is dropped.
- Code: `src/push/` (`data.ts` reads the payload, `native.ts` wraps Firebase and is
  null when the native module is not built in, `push.ts` the rules, `live.ts` the wiring
  started from `MainTabs`). «Plus tard» brings the card back once, after another
  finished exercise and 7 days.
- **iOS native (2026-12-18, built and tested on the simulator):** the Podfile builds
  every pod as a dynamic framework (React Native Firebase 27 brings Firebase through
  Swift Package Manager and needs it; `USE_FRAMEWORKS` still overrides).
  `AppDelegate.swift` calls `FirebaseApp.configure()` only when
  `GoogleService-Info.plist` is in the app, so a build without the owner's file starts
  as before with push off. A build phase «[Push] Copy GoogleService-Info.plist when
  present» copies the file from `ios/NewTTClair/` if it is there. Also: the push
  entitlement (`NewTTClair.entitlements`, `aps-environment` development; Xcode switches
  it for store builds), `UIBackgroundModes` remote-notification, `firebase.json`
  (banner + list + sound while the app is open). SPM versions pinned in
  `ios/NewTTClair.xcworkspace/xcshareddata/swiftpm/Package.resolved`.
- Simulator check (fake Firebase file, never committed): no file → app starts normally;
  with the file → Firebase starts; the sheet shows over the home; «Oui, préviens-moi»
  opens the iOS question; a `xcrun simctl push` with `target: chapter` opens that chapter
  with the app open, in the background, and closed. A simulator gets no real FCM token
  (Apple gives none there), so token saving and a real send need a phone.
- Simulator taps by hand: the payload needs `gcm.message_id` (Firebase ignores a tap
  without it) next to `nid`, `target`, `tid`. Debug launch arg `-devPushAsk on` counts
  one finished exercise so the sheet shows right after the onboarding.
- Bundle ids: Release is `app.mathclair` (the Firebase iOS app), Debug keeps
  `org.reactjs.native.example.NewTTClair`. A real push to a phone therefore needs a
  Release build (or a second iOS app in Firebase for the Debug id).
- **Android native (2026-12-18):** Firebase is autolinked; `android/build.gradle` pins
  the google-services Gradle plugin 4.4.4 and `android/app/build.gradle` applies it only
  when `android/app/google-services.json` exists (without it the APK builds as before,
  push off). `POST_NOTIFICATIONS` in the manifest (asked on Android 13+ after «Oui,
  préviens-moi»).
- Android check (2026-12-18, fake google-services.json, never committed): the release
  APK builds with the plugin applied, starts on the Pixel 9 Pro emulator (Android 16)
  on the onboarding, «FirebaseApp initialization successful», no crash. Token, the
  Android question and taps still to check on a phone with the real file.
- Firebase files: `ios/NewTTClair/GoogleService-Info.plist` (project `mathclair-fdd93`,
  bundle `app.mathclair`) committed; `google-services.json` still to come from the owner.

## 5. Owner-run SQL (the connector refuses DELETE and DROP)

Run once each in Studio's SQL Editor (paste, Run); both are safe to run twice:
- `supabase/migrations/20261218235100_push_purge.sql`: the nightly purge (sends older
  than 180 days, tokens not opened for 270 days, finished sends after 2 years).
- `supabase/migrations/20261218235020_push_pg_net_schema.sql`: moves `pg_net` out of
  schema `public` (security advisor warning).

## 5b. Checks

- `supabase/tests/push.sql` (execute_sql or Studio, daytime): 40 lines, all as
  expected on 2026-12-18.
- `src/push/pushSendLogic.test.ts` (Jest): the function's message, Firebase answers,
  JWT, batching.
- Live on 2026-12-18: a wrong caller gets 401; the cron token is accepted and the
  function stops at `no_fcm_secret` until the owner sets the secret.

## 6. Not in it

Openings («Ouvertures») on the phone, the dashboard screens, the revision planner's
reminders, rich pushes (images, buttons), per-student text.
