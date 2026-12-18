# Admin dashboard: plan (waits for the owner's yes)

Asked by the owner on 2026-12-18: "a dashboard so I can check and follow … a new Next.js project linked to Supabase … fully local, only from this laptop … activate accounts, give codes, see analytics".

**Mockup:** the canvas «MathClair admin dashboard mockup» (https://claude.ai/artifact/WCYSKjAyYFXjxPgSa2nz5T), 9 screens, with example numbers. **Nothing is built.**

Added on 2026-12-18 at the owner's request: "open all the exercises for a section or year … or open an exercise only or a chapter for 3 days, or open all the app for all sections … and send a notification to them" → screens 8 · Ouvertures and 9 · Notifications (section 2b).

## 1. What it is

- A small website that runs **only on this Mac**: `npm run dev` in its folder, then open `http://localhost:3100`. It listens to this Mac only (`127.0.0.1`), so no other computer or phone can open it, and it needs no login.
- Its own folder next to the app, `../mathclair-admin`, with its own git. The app's Jest, Metro and builds never see it, and nothing of it ships to the stores.
- It reads and writes the same Supabase project as the app. Every call to Supabase runs on the Mac's side of the website (Next.js server code). **The keys never reach the browser page.**

## 2. The screens (as in the mockup)

| Screen | What you see | What you can do | Where the data comes from |
|---|---|---|---|
| 1 · Aujourd'hui | installs this week, active students, accounts with access, AI cost today; how far this week's students got; a to-do list (access ending, app errors, codes running out, nightly jobs); the 3 hardest steps | refresh the numbers now | `analytics.students`, `report_funnel`, `report_hard_steps`, `report_errors`, `public.access`, `public.codes`, `public.ai_spend*` |
| 2 · Élèves | every student, guests included (a guest shows as «invité 3f2a91…»): class, access, last visit, days active, chapters tried and done, AI cost, where they stopped | search by pseudo, e-mail or id; filter (with access, guests, stopped 14 days, access ending soon); CSV | `report_students` + `public.access` + `auth.users` (login) |
| 3 · Fiche élève | his access, phone, account, numbers, minutes per day, his chapters, his last questions | extend 6 months / 1 year; stop the access; free his phone; new password (shown once); delete the account (type the pseudo to confirm) | `students`, `student_days`, `question_runs`, `chapter_questions`, `access`, `devices`, `profiles` |
| 4 · Activer un élève | after a transfer: A) a new student: make 1 code + a ready message to copy (e-mail, WhatsApp); B) he already has an account: find him, add 6 months or 1 year (from his end date) | the two actions; the last activations | `codes`, `access`, the new `admin_log` |
| 5 · Codes | the batches (made, used, left, duration, use-before) | make a batch (how many, 6 months / 1 year, name, use-before) shown once with copy / CSV / page to print; find a code a student sends you (who used it, when); cancel a batch's unused codes | `public.codes` |
| 6 · Analyse | progress by week of install; who stopped and where; chapters per class; the hardest steps; app errors; who the students are | class and period filters | the `report_…` views (E4) |
| 8 · Ouvertures | the openings in progress and planned (what, for whom, until when, students who came, exercises started); the finished ones with their result (notifications opened, students who came, exercises done, **students who got full access in the 14 days after**) | a new opening: what (the whole app / every exercise of a class / a chapter / one exercise), for which classes, among whom (everyone without access, accounts without access, guests), how long (1 day, 3 days, 7 days, until a date; now or later), and the notification + home card; a test to your own phone; +2 days; close now; cancel a planned one | the new `openings`, `notifications`, `push_tokens` tables; `analytics` events |
| 9 · Notifications | phones that can get notifications, sent this month, opened, turned off; every send with its numbers | a message without opening anything: to which classes, which group (everyone, without access, with access, access ending in 7 days, stopped for 14 days or more, one student), title and text, what a tap opens (where he stopped, home, a chapter, an exercise, «J'ai un code»), when (now, tonight 19:00, a date); a test to your own phone; cancel a planned send | `notifications`, `push_tokens`, `analytics` |
| 7 · Coût IA et santé | AI cost today, month, guests vs the $20/day ceiling, per day, the top students; database size; last nightly summary; cleanup job; lessons and chapter list; event sending; minimum app version | run the summary now; change the minimum app version | `ai_spend`, `ai_spend_total`, `cron.job`, `analytics.rollup_runs`, `public.config`, the size of the database |

## 2b. Openings and notifications: what the app and the server need

These two screens are not only the dashboard: **the app must learn to read openings and to receive notifications.** Both must be in the **first store build**; after that, opening and sending need no app update.

**Openings (server + app code, no native piece):**
- A table `public.openings`: what (`all`, `class`, `chapter`, `exercise`), which chapter or exercise, which classes (none = all), among whom (`no_access`, `accounts_no_access`, `guests`), start, end, closed at, your note. Phones cannot read the table; a function `openings_now(class)` gives a phone the openings of his class that are on now or start in the next 7 days.
- The app already has a place for a server «open list» (`open_exercises` in `public.config`, `src/account/state.ts`); today it holds only the 3 free exercises. It gets the openings at launch and when it comes back to the front, keeps them on the phone with their end time, and checks the time itself: an opening ends on time even with no network. A student in the middle of an exercise when it closes can finish it.
- On screen: the lock becomes «Ouvert 3 jours» (text, not only color), and a card on top of the home screen during the opening.
- **The AI server must agree:** it checks access before answering, so it must also accept an exercise that is open now (same rule, on the server).
- Events (hard rule 5, ids only): `opening { action: "seen" | "start", openingId, exerciseId? }`, so the dashboard can count «students who came» and «activated after».
- Students with full access see nothing change.

**Notifications (a native piece → a new store build):**
- Phones get pushes through **Firebase Cloud Messaging** (free; it also delivers to iPhones through Apple's push service). In the app: `@react-native-firebase/app` + `messaging`, new pods, a new build. It sits next to the revision planner's own reminders (`docs/REVISION_PLAN.md`, a local-notification library), so the two are built together before the store.
- **You set up once:** a free Firebase project with the iOS and Android apps (`app.mathclair`), and an Apple push key (.p8, from your Apple developer account) added to Firebase. Its server key goes into Supabase as a secret, never in the app or a chat.
- The phone asks permission **after his first finished exercise**, not at first launch (a refused permission is hard to get back). On Android 13+ it is a system question.
- The phone saves its push token with his class: table `push_tokens` (user id, token, platform, class, allowed, updated), written by a function, never readable by phones. A token is not a name, but it is a phone id: deleted with the account.
- Sending: the dashboard writes a `notifications` row; a small Edge Function `push-send`, run every 5 minutes by pg_cron, sends what is due through Firebase (so «tonight at 19:00» works with the Mac closed). It keeps one row per student sent (`private.notification_sends`) for the numbers and the limits.
- Limits: **at most 1 notification a day per student**, **never between 22:00 and 07:00** (Tunis time; a night send leaves at 07:00). Students already reached that day get only the home card.
- The same text goes to everyone in the group: nothing personal in it (no name, no mark). «Where he stopped» is found by the phone when he taps.
- A tap opens the app at the place chosen (deep link); event `notif_open { notificationId }`.

## 3. How it talks to Supabase

- **The database line** (Postgres connection string) for reading and writing the tables, in one step each. This is what lets the dashboard read the `analytics` schema, which phones can never reach.
- **The secret key** (the one `npm run content:upload` already uses) only for account actions: a new password, deleting an account. Supabase does those through its own admin API.
- Both are read from the app's `.env.supabase.local` (one place for secrets). **You add one line yourself**, `SUPABASE_DB_URL=…`, copied from Supabase Studio > Connect > «Session pooler». Never in a chat or a commit. The dashboard never prints them.
- Deletes are fine here (unlike the connector): freeing a phone, cancelling codes, deleting an account all run from the dashboard. Every action is written to a log.

## 4. Small server changes (one migration)

1. `private.admin_log`: every dashboard action (when, what, which student, your note). It feeds «Dernières activations».
2. Nothing else changes in the app's tables. The dashboard writes the same rows the app's functions write:
   - extending = `access.valid_until` moved forward;
   - stopping = `valid_until` set to now;
   - a new student's code = a `codes` row in a batch named after your note;
   - cancelling = `revoked = true` on the unused codes (they stay listed).
3. Codes are made the same way as `npm run codes:create` (same letters, same hash). A test checks that a code made by the dashboard is accepted by the app's `redeem`.

## 5. What it is built with

The latest Next.js (App Router) + TypeScript strict, plain CSS like the mockup (no UI kit), the `postgres` driver, `@supabase/supabase-js` for the account actions, `zod` for forms, Vitest for tests. Charts are plain bars, no chart library.

## 6. Build order (after your yes)

Each stage ends with tests, a look at the page in the in-app browser (no simulator) and a short report.

1. **The project and the connection.** Screens 1 (Aujourd'hui) and 7 (Coût IA et santé), read only.
2. **Élèves** and **Fiche élève**, read only.
3. **The actions:** Activer (A and B), extend, stop, free the phone, new password, delete, plus the `admin_log` migration. Tested on test accounts only.
4. **Codes:** make a batch, find a code, cancel the unused codes.
5. **Analyse.**
6. **Ouvertures:** the `openings` table and `openings_now`, the app side (lock label, home card, kept end time, events), the AI server's check, screen 8 without notifications. Tested in Jest and on the simulator with a test opening.
7. **Notifications:** after you set up Firebase and the Apple key: the native piece in the app (iOS first, then Android), `push_tokens`, the `push-send` function and its cron job, screen 9, the notification part of screen 8. Checked with «M'envoyer un essai» to your own phone. Needs a new store build.

## 7. Questions for the owner (each has a default)

1. **Language of the dashboard:** French, as in the mockup (default), or English?
2. **Folder:** `../mathclair-admin` with its own git (default), or inside this repo?
3. **The database line:** you add `SUPABASE_DB_URL=…` yourself to `.env.supabase.local` before stage 1 (default). Without it only the account actions could work.
4. **Logins in the dashboard:** show pseudos and e-mails, since it runs only on your Mac (default), or only the short id?
5. **Notifications to phones** (Firebase + a new store build, stage 7) **(default)**, or only the card on the home screen (no native piece, but a student sees it only when he opens the app)?
6. **Who sees an opening by default:** everyone without access, guests included **(default)**, or only accounts?
7. **Limits:** at most 1 notification a day per student and none between 22:00 and 07:00 **(default)**?

## 8. Not in it (later, if you want)

Sending the e-mail or WhatsApp from the dashboard (you copy the message), payments, editing lessons, the weekly text summary, the revision planner, a phone version.
