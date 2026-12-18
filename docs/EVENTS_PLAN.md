# Events plan: what students really do in the app

Asked by the owner on 2026-12-18: "we need something to tell us what user did and what good and bad in the app … add events for every action on the app, to know also who complete a chapter, who install the app but try only 3 chapters, how much the users progress … not full backup but data to take decisions".

**Status:** the owner said yes to the plan with every default on 2026-12-18 (section 10). Stages E1 to E5 are built (section 11); sending is **off in release builds** until the privacy page and the minors question are settled (question 7). Left for the owner: run `supabase/migrations/20261218230100_analytics_purge.sql` once in Studio, and the next `npm run content:upload` sends the chapter list. It builds on `docs/DATA.md` §2 (the event model), `docs/BACKEND_PLAN.md` §8 (events) and §6.12 (the Supabase base).

This is **not** the progress backup (owner, 2026-12-18: no backup for now). The phone keeps everything it keeps today. What goes up is a small, anonymous copy of *what happened*, made for counting.

---

## 1. In one page

- **Today the app cannot answer the owner's questions.** The event log exists on the phone (MMKV `tteclair-events`), but **nothing is ever sent**, and the main lesson screen (the board) writes almost nothing: no line right or wrong, no step done, no help level opened, no question done, no time. The first real student test (2026-11-24) left **13 events for a whole session**, all of them mistakes and AI help (`docs/ux-test-2026-11-24/REPORT.md`). App opens, screens, the class chosen, crashes: not recorded either (section 3).
- **The plan:**
  1. Add the missing events (11 small new kinds, section 5), mostly on the board and for app open/close, screens and errors, and connect the «Formules» and teacher events that are written but not plugged in.
  2. Send them to our Supabase, in the background, in batches, **never during a lesson action, never throwing** (section 6).
  3. On Supabase, each night, turn them into a few small tables (one row per student, per day, per question tried, per step), and keep the raw events only 30 days (section 7).
  4. The owner reads **ready-made report tables in Supabase Studio** (section 8): the funnel, who stops after ≤ 3 chapters, chapter completion, the hardest steps, AI cost, crashes, retention, classes, guest → account.
- **Privacy:** ids and numbers only. Never a name, pseudo, e-mail, code, password or anything the student typed in words. The server takes the student id from his session, never from the event (section 6.4).
- **Cost:** free plan is enough up to about **500 to 1,000 active students a month**; past that, the Pro plan (which `BACKEND_PLAN.md` already plans before real students) (section 7.3).
- **Size of the work:** about **8.5 to 11.5 working days** in 5 stages (section 9).
- **7 questions for the owner**, each with a default (section 10).

---

## 2. What exists today

### 2.1 On the phone

| Piece | Where | What it does |
|---|---|---|
| Event types | `src/telemetry/events.ts` (`EventSchema`, zod) | Every event is checked before it is stored. Base fields: `id`, `ts`, `sessionId`, `studentId`, `exerciseId`, `contentVersion`, `questionId`, `stepId`. |
| The log | `src/telemetry/log.ts` (`EventLog`) | Stamps id, time and session; a storage problem never breaks the screen. |
| The store | `src/telemetry/eventStore.ts`, `src/app/appEventStore.ts` | MMKV instance `tteclair-events`: chunks of 50 events, at most 40 chunks (about 2,000 events), sealed chunks older than 90 days deleted at start. Oldest dropped first (counted in `dropped`). |
| Reports queue | `src/telemetry/reports.ts` | «Signaler» reports: device info + last 20 events. Stays on the phone. |
| Device info | `src/app/device.ts` | App version, platform, OS version, language. Used by reports only. |
| Student id in events | everywhere | The constant `'local-anon'`. Not a problem: the server will use the Supabase id of the session that sends the batch. |

**Nothing uploads events.** `BACKEND_PLAN.md` §8 planned it ("one compressed file per session in a Storage bucket") and the 2026-12-17 review said it was still right but missing content events and the report queue. This plan changes the destination (a table, not files; section 7.1) because files in Storage cannot be counted with SQL.

### 2.2 On Supabase (checked 2026-12-18)

- Database **12 MB** of the free plan's **500 MB**; 7 users (4 guests), all test users.
- Tables: `ai_spend`, `ai_spend_total`, `config`, `codes`, `access`, `profiles`, `devices`. **`ai_spend` already gives the exact AI cost per student per day and month**: no new event is needed for money.
- `pg_cron` (nightly jobs) is available on the free plan, not installed yet.
- Free plan facts (Supabase docs, read 2026-12-18): the database goes **read-only past 500 MB**; 5 GB + 5 GB egress a month; a free project **pauses after 7 days with little activity** (students using the app keep it awake).

---

## 3. Inventory: screens and actions

From a sweep of the code on 2026-12-18 (`probability-v2`, working tree). "Stored" = written to `tteclair-events`. "MISSING" = no event at all. "Elsewhere" = kept in another MMKV key, which is fine for the screen but useless for counting.

**The path students use:** App → tabs → «Accueil» → chapter → paper → warm-up → **the board** (`LiveHybridLessonScreen` → `HybridLessonScreen`; release builds always take it, `src/config/tutorMode.ts`). The old feed (`useLesson`, which logs everything well) is only a fallback for a question with no board frames. So **the well-logged screen is the one students almost never see.**

| Area | Action | Today | Where in the code |
|---|---|---|---|
| **App** | open, cold start | MISSING (only a tap on «skip» of the splash) | `src/app/splash/AppSplash.tsx` |
| | to background / back to the front | MISSING (AppState only refreshes the backend and account) | `src/backend/index.ts` |
| | crash, JavaScript error | MISSING: no global handler, no app-level error boundary; the board drops component errors | `src/components/ComponentHost.tsx`, `hybrid/StepCard.tsx` |
| **Onboarding** | class, section, language, done | MISSING (elsewhere: `student.class.v1`, `onboarding.v1`, `explain.language.v1`) | `screens/onboarding/OnboardingScreen.tsx` |
| **Home, tabs** | home seen, card tapped, tab switched, «Changer» class | MISSING | `screens/home/HomeScreen.tsx`, `screens/tabs/MainTabs.tsx` |
| **Chapters** | chapter list, chapter opened, exercise list | MISSING | `screens/chapters/ChaptersFlow.tsx`, `ExercisePicker.tsx` |
| | «Recommencer» | stored: `component_event` ResetDialog + `exercise_reset` | `src/app/ResetDialog.tsx` |
| **Paper** | opened, «Commencer», closed | stored: `component_event` ExamPaper | `screens/ExamPaperScreen.tsx` |
| **Download** | started, done, failed (+ reason, bytes, ms), retry, back | stored: `lesson_download` | `screens/LessonDownload.tsx` |
| **Warm-up** | «Quand tu bloques…» answer | stored: `explain_pref` | `hybrid/warmup/WarmupGate.tsx` |
| | warm-up questions answered, done | MISSING (elsewhere: `ai.profile.v1`) | same |
| **Board** | question opened | MISSING | `hybrid/useHybridSession.ts` |
| | line / pick right | MISSING (elsewhere: `hybrid.record.v1.*`) | same |
| | line / pick wrong, **recognized** by the engine | stored: `error_noted` | `src/mistakes/fromBoard.ts` |
| | line wrong **not recognized**, invalid line | MISSING | same |
| | proof chain act | stored: `proof_step` (+ `error_noted`) | same |
| | component used inside a step | MISSING (elsewhere: the record's snapshots) | `useHybridSession.ts` |
| | step settled | MISSING | same |
| | **time on a step or a question** | MISSING (a dev overlay keeps it in memory only) | same |
| | «Je ne sais pas» pressed, help level 1, 2 | stored **only** when the ladder has kinds: `help_kind shown` | `hybrid/ladder/LadderView.tsx` |
| | help level 3, solution revealed | MISSING | `src/hybrid/conductor/conductor.ts` |
| | help kind switched, helped / missed | stored: `help_kind` | `hybrid/aihelp/useAiHelp.ts` |
| | «Demande au prof» (AI) | stored: `ai_help` (+ cost, ms) | same |
| | «Des questions ?» | stored: `help_question` | same |
| | **question done** | **elsewhere only**: `part_done` goes to `tteclair-progress` (the ✓ marks), not to the log | `useHybridSession.ts`, `src/state/doneParts.ts` |
| | **exercise done** | MISSING (no such moment exists) | — |
| | «Suivant», «Liste», back (leaving) | MISSING | `HybridLessonScreen.tsx` |
| | board sheets (Exercice, الطريق, Trouvé), trip map start | MISSING | same, `board/RoadTab.tsx` |
| | writing dock folded / opened | stored: `dock` | same |
| | language chip derja / FR | MISSING (elsewhere: `explain.language.v1`) | `hybrid/LanguageChip.tsx` |
| | «J'écris seul»: open, hand-off, back | MISSING (its lines: `error_noted` when recognized; proof check: `proof_step`) | `HybridLessonScreen.tsx` |
| | teacher drawer («الأستاذ») | MISSING: `teacher_*` events exist as types but are not connected and not in `EventSchema` | `hybrid/teacher/types.ts` |
| | «Signaler», end-of-question feedback card | MISSING (they exist on the old feed only) | — |
| **Formules** | every action (view, drill, check, feed cards) | MISSING: `formula_*` types exist but nothing is connected and they are not in `EventSchema` | `screens/formulas/*`, `src/formulas/events.ts` |
| **Mes erreurs** | list, filter, open, tap, pick, understood | stored: `error_review` | `screens/mistakes/MistakesFlow.tsx` |
| **Bac tab** | paper, all, view, chapter, exercise, soon, notify, wording | stored: `bac` | `screens/bac/BacFlow.tsx` |
| **Account, code** | created, signed in/out, deleted, took over; code checked / accepted / refused | stored, **debug builds only**: release builds have no account screens yet (`App.tsx` `Accounts`) | `src/account/AccountProvider.tsx` |
| **Profile** | night mode | MISSING; «Commencer toujours par»: stored `explain_pref` (debug only, like the profile) | `screens/account/ProfileScreen.tsx` |

**Also missing on every stored event:** app version, platform, OS, language, class. `studentId` is always `'local-anon'`. Nothing reads `currentUserId()` outside `src/backend`. **Nothing uploads.**

**Counted:** of about 40 student actions in this table, **15 are stored** (2 of them only in debug builds), and none of them say "he opened the app", "he finished a question", or "he spent 3 minutes on this step". This is the gap the owner felt.

---

## 4. The owner's questions, and what each needs

Written as the owner would ask them. "Have" = the event exists and is stored today. "New" = section 5.

| # | The owner asks | What answers it | Events and fields needed | Have / new |
|---|---|---|---|---|
| Q1 | **How many install, open a first lesson, finish a first question, finish a first chapter?** (the funnel) | `report_funnel` | `app.first_open`; `screen` (paper, board); `question.start`; `question.done`; chapter done computed on the server from the curriculum map | all **new** (part_done exists but goes to the progress record, not the log) |
| Q2 | **Who tried 3 chapters or fewer and then stopped coming?** Where did they stop: which screen, which exercise, which step? | `report_dropoff` | `question.start` with the chapter; last `screen` and last `step.shown` before the last `app.background`; "stopped" = no `app.open` for 14 days | **new** |
| Q3 | **Which chapters and exercises get finished, which get abandoned?** | `report_chapters`, `report_exercises` | `question.start` / `question.done` / `question.leave` per exercise and question | **new** |
| Q4 | **How far does each student go?** | `report_students` (one row per student) | days active, chapters tried / done, questions done, last seen, class | **new** (from the above) |
| Q5 | **Which steps are too hard or broken?** (time per step, help used, wrong answers, revealed) | `report_hard_steps` | `step.shown` → `step.settled` / `step.revealed` with `ms`, `wrong`, `helpLevel`; `line` with `result` and the engine's `misconceptionId` (or "unknown wrong") | **new** (only `error_noted` today) |
| Q6 | **Is the help used, and does it help?** («Je ne sais pas» levels, kinds, «Des questions ?», AI) | `report_help` | `help.level` (new); `help_kind`, `help_question`, `ai_help` (have) | partly have |
| Q7 | **How much AI does each student use, and what does it cost?** | `report_ai` | `ai_spend` table (server, exact); `ai_help.asked/shown/failed` (have) | **have** (to upload) |
| Q8 | **Do lesson downloads fail?** | `report_downloads` | `lesson_download` (have: started/done/failed + reason, bytes, ms) | **have** (to upload) |
| Q9 | **Does the app crash or show errors to students?** | `report_errors` | `app_error` (JS error, screen error boundary, a start after an unclean exit) | **new** |
| Q10 | **Do students come back after 1, 7, 30 days?** | `report_retention` | `app.open` per day, first day | **new** |
| Q11 | **Which classes and sections, which phones, derja or French?** | `report_mix` | batch header: class (track id), platform, OS, app version, language | **new** (header) |
| Q12 | **How many guests type a code, how many make an account?** | `report_conversion` | `code` / `account` events (have, debug builds only until accounts ship in release) + server tables `codes`, `access` (exact, already there) | **have** + server tables |
| Q13 | **What do students use besides lessons?** (Formules, Mes erreurs, Bac tab, the teacher) | `report_features` | `screen` (new) + `bac`, `error_review` (have) + `formula_*`, `teacher_*` (written, not connected) | partly have |
| Q14 | **Did a new app version make things worse?** | any report, split by `app_version` | header `appVersion` | **new** (header) |

**Definitions** (the owner can change them; question 3 in section 10):
- **Installed** = the first `app.first_open` from a phone (with the phone key, a reinstall on the same phone is not a new install).
- **Active on a day** = at least one `app.open` or `app.foreground` that day (Tunisia time).
- **Chapter tried** = he started at least one question of an exercise of that chapter.
- **Chapter done** = **every exercise** of that chapter that exists on his app version has all its questions done (`question.done`). Also shown: "at least one exercise done" (softer).
- **Stopped** = no app open for **14 days**. A student who stopped after trying **≤ 3 chapters** is the owner's "tried only 3 chapters".
- **A hard step** = many students need help level 2 or more, or reveal it, or spend more than 3 minutes, or leave the question on it.

---

## 5. New events

Same rules as every event in `DATA.md` §2: zod-checked, ids and numbers only, emitted on the phone, stored in `tteclair-events`. Names are short on purpose (they are counted millions of times). Each new kind gets its Jest test when built.

### 5.1 App and navigation

| Event | When | Fields |
|---|---|---|
| `app { action: "first_open" }` | The very first start on this install. | — |
| `app { action: "open" }` | Every cold start. | `ms` (start to first screen) |
| `app { action: "foreground" \| "background" }` | The app comes back / leaves the screen (`AppState`). | `ms` on background = time in front since the last foreground |
| `app { action: "unclean_exit" }` | At start, when the last run has no `background` and no clean close: the app was killed or crashed (native crashes included, without Sentry). | `lastScreen` |
| `screen { name }` | Each screen shown. `name` from a fixed list: `onboarding.class`, `onboarding.section`, `home`, `chapter`, `paper`, `warmup`, `board`, `solo`, `trip`, `formulas`, `formulas.feed`, `mistakes`, `bac`, `profile`, `account.code`, `account.create`, `account.signin`, `download`, … | `exerciseId` / `chapter` when the screen has one |
| `onboarding { action: "class" \| "section" \| "done" \| "changed" }` | Class and section chosen (also «Changer» on home). | `track` (e.g. `4s-m`) |
| `setting { name, value }` | Language derja / French, night mode, «Commencer toujours par». | ids only |
| `app_error { kind, where, code }` | A JavaScript error caught by the global handler (`fatal` or not) or by a screen's error boundary (`render`). | `kind`: `fatal \| js \| render`; `where`: the screen name; `code`: the error's class name + the first app file and line of its stack (`HybridLessonScreen.tsx:412`), **never the message** (it can hold student content) |

### 5.2 The lesson board (the main gap)

`sessionId` = the board's session (`board-…`, already used by `error_noted`), so a whole try of a question is one session.

| Event | When | Fields |
|---|---|---|
| `question { action: "start" \| "resume" }` | He enters a question (fresh, or «Continuer» on a kept state). | `chapter` (curriculum chapter id) |
| `question { action: "done" }` | The question reaches its end (today only a `part_done` in the progress record). Also written to the log from now on. | `settled`, `revealed`, `ms` (active time) |
| `question { action: "leave" }` | He leaves before the end (back, another tab, app to background for good). | `lastStep`, `settled`, `ms` |
| `step { action: "shown" }` | A step becomes the active one. | `kind` (`line`, `pick`, `table`, `place`, `proof`, …) |
| `step { action: "settled" }` | The engine credits the step. | `how`: `first_try \| after_wrong \| after_help \| after_ai`; `wrong` (count); `helpLevel` (highest opened, 0 to 3); `ms` (active time on the step, background time removed) |
| `step { action: "revealed" }` | The end of the help ladder showed the answer. | `wrong`, `ms` |
| `line { result }` | A line / pick / table / placing is judged. | `result`: `right \| wrong \| invalid \| unchanged`; `misconceptionId` when the engine named one; `unknown: true` when wrong and not recognized; `via`: `keys \| voice \| tiles` |
| `help { action: "level" }` | «Je ne sais pas» / a help level opens. | `level` 1 to 3, `kind` (the existing `help_kind` stays) |
| `warmup { action: "shown" \| "answered" \| "skipped" }` | The exercise warm-up. | `itemId`, `correct` |
| `solo { action: "open" \| "check" \| "close" }` | «J'écris seul». | `result` on check |

`exercise_reset` («Recommencer») exists; it is checked that it reaches the log from the board too.

### 5.3 Written but not connected (cheap)

- **«Formules»:** `formula_view`, `formula_drill`, `formula_check`, `formula_card` (`src/formulas/events.ts`, zod, ids and verdicts only). Waiting to be joined to `EventSchema` "once «Mes erreurs» is committed" (it is); `MainTabs` passes no `onEvent`.
- **The teacher drawer:** `teacher_ask` (from, kind; no text), `teacher_answer` (source, cost), `teacher_no_answer`, `teacher_understood`, `teacher_context`, `teacher_key`, `teacher_close` (`hybrid/teacher/types.ts`). The board and the Formules feed mount it with no `onEvent`.

### 5.4 What the app already writes (kept as they are)

`error_noted`, `proof_step`, `dock`, `ai_help`, `help_kind`, `help_question`, `explain_pref`, `bac`, `error_review`, `lesson_download`, `account`, `code`, `component_event` (ExamPaper, LaunchSplash, ResetDialog). `DATA.md` documents them.

### 5.5 Never in an event

Names, pseudo, e-mail, phone number, password, activation code, anything typed in words (the AI question box, «Écris à l'équipe», feedback text), the AI's answers, audio or the words heard by «Dis ta ligne» (`heard:` in key traces), the student's lines (see question 5), error messages. The upload filter (section 6.4) removes these fields even if a future event adds them by mistake.

---

## 6. Sending: how it never breaks or slows the app

### 6.1 The path

```
screen ─ append ─▶ tteclair-events (MMKV, as today)
                        │  cursor: last event sent (chunk, line)
                        ▼
              uploader (background, idle moments only)
                        │  filter (allowlist of types and fields)
                        │  batch ≤ 500 events, ≤ 256 KB
                        ▼
   supabase.rpc('ingest_events', { header, events })   ← his session token
                        ▼
   analytics.events (raw, 30 days)  ──nightly──▶  analytics.* small tables (2 years)
                                                         ▼
                                              analytics.report_* views (Studio)
```

### 6.2 When it sends

- After the app comes to the front and has been idle for 20 s (no touch on a lesson), at most once every 10 minutes.
- When he leaves a question (back to the chapter), after the screen has changed (`InteractionManager.runAfterInteractions`).
- **Never** while a finger is on a slider, the keypad is open, a voice line is recording, or a lesson animation runs. Never at app start before the first screen. Not on `background` (iOS gives too little time; the next foreground sends it).
- Only when signed in (a guest counts: `currentUserId()` not null). A first launch offline sends later.

### 6.3 The rules

1. **Never throws, never waits.** Every call wrapped; the screen never awaits the uploader.
2. **Nothing on the phone is deleted because of the server.** The store keeps its own rules (2,000 events, 90 days). The uploader only moves a cursor (`events.upload.v1` in the same MMKV instance) after the server says "ok".
3. **Safe to send twice.** The server ignores an event id it already has (unique per student), so a retry after a lost answer counts nothing twice.
4. **Retry with a growing wait:** 1 min, 5 min, 30 min, 2 h, then every 6 h. A refused batch (bad data) is skipped after 3 refusals and counted, so one bad event never blocks the rest.
5. **Kill switch and dial in `config`** (no new release needed): `events_upload` = `on` / `off`, and `events_types` = the allowlist. If Supabase fills up, the owner turns the chattiest kinds off in one click.
6. **Lost events are counted, not hidden:** the header carries `dropped` and `expired` from the store, so a report can say "this phone lost 300 events while offline".
7. **Small:** one batch is at most 500 events ≈ 125 KB of JSON (the app's requests are not compressed). A student who plays an hour sends 1 to 3 batches, on mobile data about the size of one lesson download.

### 6.4 The server function (`ingest_events`, SQL, no Edge Function)

Like `check_code` and `redeem` (built 2026-12-17): a Postgres function, signed-in users only (guests included), `anon` refused.
- **The student id is `auth.uid()`** from the token. The phone never says who it is.
- Checks: ≤ 500 events, ≤ 256 KB; each event's type in the allowlist; known fields only (others dropped); strings ≤ 64 characters, ids matching `[A-Za-z0-9._:-]`; timestamps not in the future by more than a day.
- Writes into `analytics.events`. The `analytics` schema is **not exposed to the app**: no phone can read anything back, even its own events.
- Header (once per batch, stored in `analytics.batches`): app version, platform, OS version, language, class (track id), **phone key hashed with a server secret** (once the phone key lands), `dropped`, `expired`.
- A rate cap per student: 50 batches a day (a broken phone in a loop cannot fill the database).

### 6.5 Privacy (CLAUDE.md rule 8)

- Pseudonymous: the Supabase id only. Linking an id to a person is possible only for accounts, through `profiles`/`auth.users`, which only the owner reads.
- No text from the student (section 5.5). The filter is on both sides: the phone's allowlist and the server's.
- **«Supprimer mon compte»** also deletes his `analytics` rows (added to `delete_my_account`; the owner runs it in Studio, the connector refuses DELETE).
- Kept: raw events **30 days**, the small tables **2 years** (question 6).
- The privacy page must say it: "we count how the app is used (which exercises, which steps, how long), without your name". **Needs the legal review already open in `docs/PILOT_CONSENT.md`** (age of consent in Tunisia; minors). Not a blocker for building; a blocker for turning it on for real students (question 7).

---

## 7. On Supabase

### 7.1 Why a table and not files

`BACKEND_PLAN.md` §8 said "one compressed file per session in a Storage bucket". Files are 10 times smaller, but SQL cannot read them: every report would need a script on the owner's computer. A table with a short life (30 days) plus small summary tables answers every question in section 4 from Studio. **Proposed change to §8; the owner decides (question 1).**

### 7.2 The tables (schema `analytics`, not exposed)

| Table | One row per | Kept | Main columns |
|---|---|---|---|
| `events` | event | **30 days** | user, ts, type, action, exercise, question, step, session, small `data` (jsonb) |
| `batches` | upload | 30 days | user, received, app version, platform, OS, language, track, phone key hash, dropped |
| `students` | student | 2 years | first seen, last seen, track, platform, app version, language, guest/account, days active, chapters tried, chapters done, exercises done, questions done, last screen, last exercise / question / step |
| `student_days` | student × day | 2 years | minutes in front, questions started / done, steps settled, help levels, AI presses, errors |
| `question_runs` | try of a question | 2 years | user, exercise, question, chapter, start, end, outcome (`done \| left \| revealed_all`), steps settled, wrong lines, highest help level, AI presses, active ms, last step |
| `step_days` | step × day | 2 years | shown, settled first try / after wrong / after help, revealed, wrong lines, unknown wrong lines, median ms, "left here" |
| `chapters` | chapter of the curriculum | — | copied from `curriculumMap.json` + the manifest at each upload, so the server knows which exercises make a chapter |

A nightly job (`pg_cron`, 03:00 Tunisia time) adds yesterday's events to the small tables, then deletes raw events older than 30 days. **A job that deletes must be created by the owner in Studio's SQL Editor** (the connector refuses DELETE, as for `accounts_own_deletes.sql`).

### 7.3 Volume and the free plan (500 MB)

Measured in stage E5 (2026-12-18): **370 bytes per stored event** (table and its indexes, 5,000 made-up board events inserted and measured, then undone). On the board, a step settled at the first try writes 3 events (shown, the right line, settled); a step with one named mistake and one help level writes 6 (shown, the wrong line, `error_noted`, help, the right line, settled); a question adds 2 or 3 (start, done or leave, `part_done`). So one question tried ≈ 15 to 30 events with the screens; an active student ≈ 30 questions a month + app/screen events ≈ **1,100 events a month ≈ 400 KB** in Postgres. The small tables add about 1 KB per student per active day.

| | 1,000 installs | 10,000 installs |
|---|---|---|
| Active in a month (guess: 40 %) | 400 | 4,000 |
| Raw events kept (30 days) | ~160 MB | ~1.6 GB |
| Small tables after a year | ~40 MB | ~400 MB |
| Upload traffic a month | ~0.15 GB | ~1.5 GB (sending is not counted in the free plan's egress; the answers are tiny) |
| **Fits the free plan?** | **yes** | **no: Pro** ($25/month, 8 GB) |

If it gets close before Pro: shorten raw to 14 days, or turn off `line` events (the chattiest) with the `config` dial. Upload traffic is small next to lesson downloads (8.3 MB for all lessons, per student once).

---

## 8. How the owner reads it

### 8.1 The simplest thing: ready-made report tables in Studio

Supabase Studio → **Table Editor** → schema **`analytics`** → the views named `report_…`. Each opens like a spreadsheet (sort, filter, export to CSV). No new screen, no new tool. The same queries are also saved as **SQL snippets** («Reports») for when he wants to change a number (e.g. 14 days → 30 days).

Later, if he wants it: one small web page with the same numbers and a few charts (a separate mockup first).

### 8.2 Mockup: what he would read

Example numbers, made up to show the shape. Nothing is built.

**`report_funnel`** (one row per week of first open)

| week | installed | opened a lesson | finished 1 question | finished 1 exercise | finished 1 chapter | still active day 7 |
|---|---|---|---|---|---|---|
| 2027-01-04 | 212 | 171 (81 %) | 118 (56 %) | 64 (30 %) | 19 (9 %) | 88 (42 %) |
| 2027-01-11 | 340 | 262 (77 %) | 170 (50 %) | 85 (25 %) | 24 (7 %) | 129 (38 %) |

**`report_dropoff`** (students who stopped, by how far they went)

| chapters tried | students who stopped | % of installs | most common last screen | most common last step |
|---|---|---|---|---|
| 0 (never opened a lesson) | 79 | 14 % | `home` | — |
| 1 | 96 | 17 % | `board` | `4s-ln-ex1 · 1.a · s3` |
| 2 to 3 | 71 | 13 % | `board` | `4s-limites-ex1 · 2 · s2` |
| 4 or more | 40 | 7 % | `chapter` | — |

**`report_chapters`** (per class and chapter)

| track | chapter | students who tried | finished ≥ 1 exercise | finished the chapter | median time |
|---|---|---|---|---|---|
| 4s-m | Limites et continuité | 310 | 162 (52 %) | 58 (19 %) | 41 min |
| 4s-m | Fonction logarithme | 204 | 71 (35 %) | 12 (6 %) | 52 min |

**`report_hard_steps`** (the 20 worst steps of the last 30 days)

| exercise · question · step | students | settled first try | needed help ≥ 2 | revealed | median time | left the question here | wrong, not recognized |
|---|---|---|---|---|---|---|---|
| 4s-ln-ex1 · 1.a · s3 | 140 | 18 % | 51 % | 22 % | 3 min 40 | 27 | 64 |
| 3s-se-generalites-ex1 · 2 · s1 | 96 | 33 % | 30 % | 9 % | 1 min 50 | 6 | 3 |

A high "wrong, not recognized" means the engine does not know a common wrong answer (content to add). A high "left here" means students give up on that step (too hard or broken).

**`report_students`** (one row per student, anonymous id)

| student | track | first seen | last seen | days active | chapters tried | chapters done | questions done | AI $ | last place |
|---|---|---|---|---|---|---|---|---|---|
| 7f3a… (guest) | 4s-se | 2027-01-04 | 2027-01-19 | 9 | 4 | 1 | 23 | 0.31 | 4s-se · Dérivabilité · ex2 · 3.b |
| c21e… (account) | 4s-m | 2027-01-05 | 2027-01-06 | 2 | 1 | 0 | 2 | 0.00 | 4s-m · Limites · ex1 · 1.a |

**Also:** `report_retention` (day 1 / 7 / 30 by week), `report_help` (help levels and kinds, «ça t'a aidé»), `report_ai` (from `ai_spend`: per student, per day, total), `report_downloads` (fails by reason and app version), `report_errors` (error code × screen × app version, students touched), `report_mix` (class, section, platform, language), `report_conversion` (guests → code tried → code accepted → account), `report_features` (Formules, Mes erreurs, Bac: students who opened each, times).

### 8.3 A weekly summary (optional, later)

A saved query that writes one short text a week ("this week: 340 installs, 50 % finished a question, the hardest step is …"). Not in the first stages.

---

## 9. Stages (after the owner's yes)

One stage at a time; each with Jest for every new event and the uploader, and a simulator check. Sizes are working days of one builder session.

| # | Stage | Size | Checked by |
|---|---|---|---|
| E1 | **Sending what exists:** `ingest_events` + `analytics.events` / `batches`, the uploader (cursor, filter, retries, kill switch), the header. | 2 to 3 | Jest (offline, refused batch, twice sent, cap, never during typing); SQL tests; simulator: play, background, see the rows in `analytics.events` |
| E2 | **App and navigation events:** `app`, `screen`, `onboarding`, `setting`, `app_error` (global handler + error boundary per tab + unclean exit). | 1.5 to 2 | Jest per event; simulator: a forced test error in a debug-only screen shows in `app_error` |
| E3 | **Board events:** `question`, `step`, `line`, `help.level`, `warmup`, `solo`; `part_done` into the log; time per step without background time; connect `formula_*` and `teacher_*` (section 5.3). | 2.5 to 3.5 | Jest per event on the board's existing tests; simulator: one question played, events match what was done |
| E4 | **Server reports:** the small tables, the nightly job, the 30-day delete (owner runs it in Studio), the `report_*` views, the chapter list upload with `content:upload`. | 2 | SQL tests on made-up events; the views read on the simulator's real data |
| E5 | **The owner reads it** with the simulator's and his own phone's data; we fix what is unclear. Measure real event counts and update section 7.3. | 0.5 to 1 | the owner |

**Total: about 8.5 to 11.5 days.** `docs/DATA.md` gets the new events as they are built. Order with other work: after the phone key (being built now; the header uses it), independent of the AI and lessons sessions.

---

## 10. Questions for the owner (answered 2026-12-18: every default)

1. **Where the raw events go: a Supabase table kept 30 days (readable in Studio) instead of files in Storage (BACKEND_PLAN §8)?** Default: **the table**, so every report is a ready-made view and no script is needed.
2. **Send events from guests too (not only accounts)?** Most students start as guests, so without them the funnel and drop-off are blind. Default: **yes, guests too**, pseudonymous.
3. **"Finished a chapter" = every exercise of the chapter done, and "stopped" = no app open for 14 days?** Default: **yes**; the reports also show the softer "at least one exercise done".
4. **The reports in Supabase Studio first, a web page later only if you want one?** Default: **Studio first.**
5. **Send the student's math line when the engine does not recognize a wrong answer?** It helps fix exercises (it shows the common wrong answers we miss). It comes from the math keypad only (digits, x, operators), cut to 80 characters, never words or voice text. Default: **no for now**; only the "not recognized" count. Say yes and it is one switch in `config`.
6. **How long to keep:** raw events 30 days, the small tables 2 years? Default: **yes.**
7. **Turn on sending for real students only after the privacy page says it and the legal question on minors (PILOT_CONSENT.md) is answered?** Building and testing on our phones needs nothing. Default: **yes**: built and tested now, `events_upload` stays `off` in `config` for release builds until you switch it on.

---

## 11. What is built

### E1: sending what exists (2026-12-18)

**On Supabase** (applied with the connector; `supabase/migrations/20261218200000_analytics_events.sql`):
- Schema **`analytics`**, not exposed to the app (a phone that asks for it gets 406; no grants to `anon` or `authenticated`). Tables `events` (raw, one row per event, key = student + event id), `batches` (one row per upload: app version, platform, OS, language, explanations language, class, hashed phone key, counts), `event_types` (the types taken; **untick `on` in Studio to stop one, no release needed**), `secrets` (the salt of the phone hash; never leaves the database).
- **`public.ingest_events(header, events)`**: signed-in users only (guests included; `anon` refused). The student is `auth.uid()`. At most 500 events and about 300 KB a batch, 200 batches a student a day (then `{ ok: false, reason: "rate" }`). Each event: a known type, an id of letters / digits / `._:-`, a time between 120 days ago and tomorrow, base fields of 1 to 120 characters; else it is skipped and counted. Text fields are dropped again here (`text`, `raw`, `value`, `keys`, `snapshot`, `heard`, `code`, `email`, `pseudo`, …, also inside `payload`); a `data` over 2 KB becomes `{ "cut": true }`. An id already kept is ignored (sending twice counts once).

**On the phone:**
- `src/telemetry/eventStore.ts`: `since(cursor, max)`, reads the events after a place in the store (chunk, line) without changing anything; says when events after the cursor were already dropped by the cap.
- `src/telemetry/upload/filter.ts`: what may leave the phone (the same types and the same dropped fields as the server; a test reads the migration to check they agree). Strings over 64 characters, deeper objects and arrays over 20 items are dropped; `studentId` is never sent.
- `src/telemetry/upload/uploader.ts`: batches of 500 (or 240,000 characters), at most 4 per run, one run at a time; its cursor `events.upload.v1` (MMKV `tteclair-events`) moves only after "ok"; waits 1 min, 5 min, 30 min, 2 h, 6 h after failures; 6 h after "rate"; a batch refused 3 times is passed over and counted; the header carries the store's `dropped` and `expired`. Never throws.
- `src/telemetry/upload/send.ts`: the `rpc('ingest_events')` call and how its answer is read (no answer, 401, 408, 429, 5xx: try later; other errors: refused).
- `src/app/eventsUpload.ts`, started in `App.tsx` after `startBackend()`: 30 s after launch, 20 s after coming back to the front, at most every 10 minutes; each run after an idle moment (`requestIdleCallback`); never on going to the background; only with a session. Header: app version, platform, OS, UI language, explanations language, class (track id), **phone key** (`nativePhoneKey()`, the key of commit badd438 that survives a reinstall; else `deviceId()`).
- **The switch** (`src/config/events.ts`): `EVENTS_UPLOAD_IN_RELEASE = false`, so **release builds send nothing**, whatever `config` says. Debug builds send unless the `config` row `events_upload` is `"off"`. To switch on for students later: set the constant to true in a release **and** add the row `events_upload` = `"on"`.

**Checked:**
- Jest: `eventStore.test.ts` (6 new: reading in pieces, from the middle, empty store, events lost to the cap, a full chunk dropped loses nothing, a damaged line), `upload/filter.test.ts` (6, including the agreement with the migration), `upload/send.test.ts` (4), `upload/uploader.test.ts` (12: off, once each, relaunch, 500 × 4, no network and the waits, a send that throws, refused 3 times, rate, types not sent, one run at a time, lost events counted, a broken store), `app/eventsUpload.test.ts` (3: the switch). The App, source hygiene, module names and no-eval tests pass. Typecheck clean on these files and `App.tsx`; lint clean.
- SQL (`supabase/tests/analytics_events.sql`, undoes itself): 12 as expected (2 of 6 events kept, 4 skipped: an unknown type, a time 3 days ahead, a bad id, missing fields; typed text and a line dropped from the payload; the same event again counts 0; a phone cannot read the table; 501 events and a bad header refused; another student may use the same event id; no session and `anon` refused; guest flag, class and a 64-character phone hash on the batch; the 201st batch of a day waits).
- **Live, through the real API** (curl as a new anonymous guest, no simulator): 2 events → `accepted: 2`; the same again → `accepted: 0`; no token → 401; reading `analytics` → 406; in the table, the `ask` event kept `via` and lost its text.
- **Not checked:** a real phone sending (no simulator pass, to save memory as the owner asked; the pieces are the ones checked above, and the 30 s timer runs only with a client). 
- **Left on Supabase by the live check:** the test guest `e139f1b4-…` with 2 events and 2 batches in `analytics` (exercise `events-e1-test`). The connector asks for a confirmation before a DELETE, which could not be shown, so they stay; the 30-day cleanup of stage E4 removes the events and batches.

### E2: the app's life and its screens (2026-12-18)

**New event types** (`src/telemetry/events.ts`; on the server `supabase/migrations/20261218210000_analytics_app_events.sql`, applied):
- `app`: `first_open` (once per install), `open`, `foreground`, `background` (with `ms`, the time in front, and `lastScreen`), `unclean_exit` (at start, when the last run ended while in front: killed or crashed).
- `screen`: the screen shown (onboarding, home, class, chapter, chapters, exercises, paper, download, lesson, mistakes, account, formulas, bac), with the exercise, the account page or the chapter when there is one. The same screen twice in a row counts once.
- `onboarding`: `done` (the class chosen the first time) or `changed` (a new class later), with the track id.
- `setting`: explanations `ar` / `fr`, night `on` / `off`.
- `app_error`: `js` or `fatal`, with `sig` = the error's class, a short hash of its message (**never the message**) and its first file:line (in release builds, the bundle's line:column), and the screen it happened on.

**On the phone:**
- `src/app/appEvents.ts` builds them (session `app-<time>`, `questionId` `app`, `stepId` the action or screen, `exerciseId` the exercise shown, else `app`) and checks each against `EventSchema` before storing.
- `src/app/appEventsLive.ts` wires it: started in `App.tsx`; AppState for front / background; the global error handler is wrapped (the old one still runs); the explanations switch reports itself; `nightMode.saveNightChoice` records its choice and marks the run as closed (its restart is not an unclean exit). `MainTabs` reports the tab; `LessonScreen` reports the home stack's screen and the onboarding.
- **Their own store**: MMKV `tteclair-app-events` (`appLifeEventStore()`), not the lesson log. The home's "activity", the done parts and the planner read the lesson log; app and screen events there would have changed what the home shows. The uploader now runs one after the other on both stores, each with its own cursor (`events.upload.v1` in each instance).

**Checked:** Jest `appEvents.test.ts` (8: first open once, an unclean exit counted with its last screen, background with its time in front, the same screen once and the home tab's screen again, an error's signature without its message and a fatal one counted once, release-build signatures, class and settings events as ids that pass the upload filter, a wrong event or a broken store never throws), `upload/filter.test.ts` (reads both migrations), `events.test.ts`, `eventsUpload.test.ts`, `MainTabs.test.tsx`, `LessonScreen.test.tsx`, `LessonScreen.tabs.test.tsx`, `LessonScreen.account.test.tsx`, `App.test.tsx`, source hygiene, module names. Typecheck clean on the changed files and `App.tsx`; lint clean. SQL (undone after): one of each new type sent by a test guest → 6 accepted; an extra `message` on `app_error` was dropped.
**Not checked:** on a phone (no simulator, as asked).

### E3: the lesson board, the warm-up, «Formules» and the teacher drawer (2026-12-18)

**New event types** (`src/telemetry/events.ts`; server: `supabase/migrations/20261218220000_analytics_board_events.sql`, applied):
- `question` (`start`, `resume`, `done`, `leave` with the step he was on), `step` (`shown` with its kind; `settled` with how: first try, after a wrong answer, after help, after an AI answer, after the answer was shown, or on the solo sheet; with the wrong answers before it and the highest help level; `revealed`), `line` (`right`, `partial` = right but the step is not finished, `wrong` with the mistake's id or `unknown`, `invalid` = unreadable; which kind of answer: line, card, order, proof, component…; never the line), `help` (level 1 to 3), `solo` (open, close, proof checked), `warmup` (each answer's verdict, then the end), `teacher` (the drawer: ask, answer, no answer, understood, context, key, close; never the text), and the four `formula_*` events already written in `src/formulas/events.ts`.
- Times are **active times** (`durationMs`): `src/app/activeClock.ts` counts only the time the app is in front, so a step left open overnight is not counted as hours.
- The board's `part_done` is now in the log too (the server counts done questions with the app's own rule: at least one step his).

**On the phone:**
- `src/app/screens/hybrid/boardEvents.ts` (pure) reads one act: the engine's reason gives the verdict; the state before and after give the step that settled and the one shown. `useHybridSession` calls it after each act, in the board's `board-…` session, with the first mistake the engine named («Mes erreurs» already computes it). It writes `question start / resume` and the first step on opening, `leave` on closing a question not done, and asks the uploader to send soon (`requestEventsUpload`, which now does nothing unless the uploader was started).
- `WarmupGate` writes the warm-up's events when it ends (skipped or answered).
- `src/app/toolEvents.ts`: «Formules» (`MainTabs` passes `onEvent`) and the feed's drawer go to the app's own store (`tteclair-app-events`); the board's drawer goes to the board's session (`HybridLessonScreen`, one prop).

**Checked:** Jest `boardEvents.test.ts` (7: a real play of bac2022p-sc-ex2 t1 with a wrong named line, «ما نعرفش», a right line, the next step and leaving; the same question written alone to its end with `done` and `part_done`; unknown and unreadable lines, a reveal then the step settled after it, first try and after AI, a component's own verdict, back from the sheet), `toolEvents.test.ts` (2), `WarmupGate.test.tsx` (one new), `useHybridSession.errors.test.ts` (now counts only `error_noted`). Typecheck clean on the changed files; lint clean. SQL (undone after): one of each new type through `ingest_events`.
**Not done in E3:** the `via` of a line (keys, voice, tiles: the board does not know it today); the error boundary per tab (`app_error` kind `render`, E2 has the global handler only); `exercise_reset` from the board was already in the log.

### E4: the summaries, the nightly job and the reports (2026-12-18)

**On Supabase** (`supabase/migrations/20261218230000_analytics_reports.sql`, applied with the connector):
- **Small tables, kept 2 years:** `students` (one row per student: guest or account, class, phone, first and last day, days active, questions started and done, exercises done, chapters tried and done, last screen, last place), `student_days` (minutes in front, opens, questions, steps, help, wrong lines, AI presses, errors), `question_runs` (each try of a question: done, left or open; steps settled and shown; wrong and unknown lines; highest help level; active time; last step), `step_days` (each step by day: shown, settled first try / after a wrong answer / after help / after AI / after the answer / alone, shown answers, wrong and unknown lines, median time, "left here"), `done_questions`.
- **The chapter list:** `chapters` (each class's chapters with the exercises and questions that count, from `src/content/curriculumMap.json` and the lessons of the manifest) and `exercises` (each exercise's questions). Sent by `npm run content:upload` after the lessons (`public.analytics_set_chapters`, secret key only; `tools/analytics/chapters.ts`). **Not sent yet**: the next `npm run content:upload` fills it; until then `report_chapters` is empty and "chapters done" counts 0. "Exercise done" = every question of it done; "chapter done" = every question the chapter counts done (its `parts` when it has some).
- **The nightly job** `analytics.rollup()` (`pg_cron`, 03:00 Tunisian time): every student, day, try and step touched by the events received since the last run is computed again from the raw events and written over, so running it twice changes nothing. Run it by hand in Studio's SQL Editor: `select analytics.rollup();`.
- **The reports** (Studio > Table Editor > schema `analytics`): `report_funnel` (per week of first open: installed, opened a question, finished a question / an exercise / a chapter, active after day 7), `report_dropoff` (students with no event for 14 days, by chapters tried, with their most common last screen and place), `report_chapters` (per class and chapter: tried, finished an exercise, finished the chapter, median minutes), `report_hard_steps` (the last 30 days, worst first: % first try, help ≥ 2, answers shown, median time, left the question here, wrong lines the engine did not recognise), `report_students` (one row per student with his AI cost from `ai_spend`), `report_errors` (app errors by signature and screen), `report_mix` (class, phone, language, guest or account).
- **Deleting an account** deletes his analytics rows (foreign keys to `auth.users` with cascade), so «Supprimer mon compte» needs no change.
- Nothing is readable from a phone (no grants to `anon` / `authenticated`; the views run with the reader's rights).

**For the owner to run once** in Studio > SQL Editor (the connector refuses deletes): `supabase/migrations/20261218230100_analytics_purge.sql`. It adds `analytics.purge()` (raw events and batches after 30 days, the small tables after 2 years) and its nightly job at 03:30. Until it runs, nothing is deleted (the database grows; at today's size that is weeks of margin).

**Checked:** SQL `supabase/tests/analytics_reports.sql` (undoes itself): two made-up students. One finishes both questions of an exercise: exercise and chapter done, 10 minutes in front. The other, 20 days ago, writes an unrecognised wrong line, opens help level 2, sees the answer and leaves. Every report read as expected: funnel 50 % finished a chapter; drop-off "1 chapter tried, last place exA · 1 · s1"; chapter A tried 2 / done 1, median 1.3 min; hard step 0 % first try, 1 shown answer, 1 left here, 1 unrecognised. A second run gives the same rows. A phone can read no report and cannot send the chapter list. Jest `tools/analytics/chapters.test.ts` (3). Typecheck and lint clean.

### E5: measured, and how to read it (2026-12-18)

- **Size:** 370 bytes per stored event; about 400 KB per active student a month (§7.3 updated). The free plan holds about 1,000 installs comfortably; near 10,000 installs it needs Pro or a shorter raw window.
- **How to read it:** Supabase Studio > Table Editor > schema `analytics` > a `report_…` view (sort and filter like a spreadsheet, export to CSV). The numbers are as of the last nightly run; for fresh numbers run `select analytics.rollup();` in the SQL Editor first.
- **Not measured yet:** real counts from a phone. Debug builds send (release builds do not), so the first real numbers come from his own phone or the simulator: play a question, wait up to 10 minutes (or bring the app back to the front), run `select analytics.rollup();`, then open `report_students` and `report_hard_steps`. No simulator pass was made in this work (the owner asked to save memory); every piece was checked with Jest and with SQL on made-up data.
- **Left out on purpose, for later:** `via` of a line (keys, voice, tiles), an error boundary per tab (`app_error` kind `render`), the weekly text summary (§8.3), `report_retention`, `report_help`, `report_conversion`, `report_features`, `report_downloads` (the events for them are sent; the views can be added when the owner asks).
