# The backend on Supabase: accounts, the AI server, exercises downloaded, progress backup

Asked by the owner on 2026-11-23: one backend, users, adding chapters without a new version of the app. First written for Firebase; the owner then chose **Supabase** the same day, after a comparison. Decision D112. **Nothing is built.** It builds on `docs/ACCOUNTS_PLAN.md` (codes, the one-phone rule, the screens) and replaces its sections 6 and 7 (the Firebase server).

## Review 2026-12-17

Checked against the app as it is on `probability-v2` at 32c9745 (code, not docs). Asked because the owner's priority is now: **adding new exercises from the backend to the students' phones, without a store release**. Nothing was built for this review; only this file changed.

### What changed since 2026-11-23

- **The content is 16 times bigger.** 148 exercises are in the app (they were 9). Each one is made of 4 JSON files plus its entries in 4 TypeScript files (section 6.1). Together they put about **55 MB of minified JSON into the JavaScript bundle** (88 MB on disk for the exercises, 63 MB for the help, 7.7 MB for the maps). In November the whole Hermes bundle was 7.6 MB and the APK 47.6 MB (`docs/PERFORMANCE.md`). The size of today's release bundle was **not measured** in this review.
- **One exercise, compressed, is about 52 KB on average** (57 KB to 185 KB measured: `bac2026c-ex2` 57 KB, `4s-ln-ex2` 112 KB, `3s-se-fonction-derivee-ex1` 185 KB, gzip -9 of its 4 files). The plan's 70 KB is still about right; its "9 exercises weigh 5.2 MB" is out of date.
- **The launch bar changed (D128, 2026-12-12):** 2 exercises per chapter slot (178 slots), about 100 to 115 more exercises, so **about 250 to 260 at launch**, not 2,500. If every exercise stayed in the bundle, that is about 95 MB of JSON in the app. That is too big for cheap phones, but no longer impossible.
- **The tutor notes grew from 1,515 to 25,625 lines** (`src/ai/packs/notes.ts`, 1.28 MB of TypeScript). They are still code.
- **Exercises now rely on code that grows with the content.** There are 106 method templates (`tpl.*`, in 53 `src/method/templates*.ts` files); 28 of them are used by one exercise only. Exercises name 330 distinct engine calls (many of them `expr:` formulas read by the safe parser), and there are 37 components and 16 shared mistake libraries. The batches built on new pieces changed 14 to 109 code files each (8b5bde3, 07555f0). The last batch of 20 exercises (32c9745) changed **no engine code**, only the registries. So both kinds exist: "content only" and "needs a new piece".
- **The AI has five callers, not one:** the planner, the AI-led tutor, the one-move AI of the board, «Demande au prof» (D110) and the «Formules» teacher. They use two transports (section 5).
- **The account lock is still on in debug builds only.** The app still has e-mail or phone (no pseudo), and `createAccount` and `redeemCode` are still two separate calls (section 2).
- The guest's AI allowance in the code is **$1 a month** (`GUEST_MONTHLY_USD`, from `AI_HELP_PLAN.md` question 7). This plan and D112 say $0.50 (question 1 below).

### The owner's answers (2026-12-17, after the review)

- **Supabase only, on the free plan, for now.** No other server, no Sentry for now.
- **Every student sees every exercise of his class**, including the new ones we publish. A student without access sees them **locked** (this answers question 2: all exercises are listed and downloadable; the lock is in the app).
- **Go fast, with good quality:** content delivery first.
- Consequences written by the review: accounts and codes use only Supabase's built-in parts (anonymous sign-in, a login added to the anonymous user, Postgres functions for `check_code` and `redeem`), so they need **no Edge Function**. The only piece that still needs one is the AI, because its key must never be in the app (CLAUDE.md rule 3). An Edge Function is part of Supabase and runs on the free plan. Free-plan limits (storage, downloads, the pause after a week with no activity) were not re-checked in this review; check them when the project is created.

### The most important findings

1. **An exercise is registered in code in 4 places.** These are `src/app/exercises.ts` (`CATALOG`, 148 `require` pairs), `src/content/help/help.ts` (148 static imports), `src/hybrid/tour/tour.ts` (148 static imports) and `src/ai/packs/notes.ts` (`TUTOR_NOTES`, a TypeScript object). Three data files also point at exercises: `curriculumMap.json` (which chapter), `catalogIndex.generated.json` (the summary) and `bac/papers.json` (`appId`). A downloaded exercise is blocked by all 7 today. Everything else is already data, named by validated names. That is the good news: CLAUDE.md rule 4 made this possible.
2. **Downloading exercises is mostly a data job, not a rewrite.** The exercise, misconceptions, help and maps are already JSON. The notes are pure data written in TypeScript. No exercise uses an image file. Figures are data (points, curves) drawn by components.
3. **A downloaded exercise can only use the pieces the phone already has.** The plan's "component level" is right, but one number set by hand would be wrong often, because pieces are added almost every week. Section 6.4 proposes an automatic check instead. At each store release we save a snapshot of the names the app knows. At publish we compare each exercise against every snapshot. The phone also re-checks with `loadChecked`, which already refuses unknown names and fields (strict zod plus the walk-through check).
4. **Section 6's storage rule conflicts with D104.** D104 says any exercise's paper can be read without an access. The plan says only open exercises can be downloaded by a guest. Since the paper lives inside the exercise file, one of the two has to change (question 2 below).
5. **The guest's 3 free exercises could move by themselves.** They are "the first 3 of his class in programme order" (D128, 2026-12-08, `defaultOpen`). A new exercise published in an early chapter would change them on every phone. The open list must be written by the publish step, not computed on the phone (question 3 below).
6. **Reading a downloaded exercise can stay synchronous.** Fourteen files read `CATALOG` synchronously (38 places, including `LessonScreen`). Keeping each downloaded exercise in **its own MMKV instance** (one small file each, read only when opened) means no new native library and no loading state in those 14 files. Section 6.3 proposes this, to be confirmed in the spike. The plan's file library stays the fallback.
7. **The AI server must check more than the budget.** The phone builds the whole request (system prompt, tools, thinking, the fallback beta). A stolen session could use our key for anything. The function must allow only our models, cap `max_tokens` and the request size, and allow only known tool names (section 5). The price table (`aiCostUsd`) must move to the server.
8. **The backup misses the record the home reads.** `done-parts` (its own MMKV instance, `tteclair-progress`) holds the ✓ marks. Also missing: `explain.language.v1` (derja or French, D114) and `bac.section` / `bac.lastPaper` (section 7).
9. **The ledgers to move to the server are 8, not 4** (section 4).
10. **Over the air matters more than in November** for the owner's goal. Any exercise that needs a new template waits for a store release and for students to update. The test (section 9) is cheap (3 to 5 days) and decides it.

### Section by section

| Section | Verdict | What |
|---|---|---|
| Owner's decisions | **still right** | Kept as they are. Decision 6 is kept; its storage rule conflicts with D104 (question 2). |
| 1. The pieces | **still right** | Cost table not re-measured. Supabase limits (150 s, Pro quotas) not re-read: no network in this review; re-check in the spike. |
| 2. Accounts | **out of date** (small) | The app still has e-mail or phone and two calls (`createAccount`, then `redeemCode`); `redeem` in one function changes `src/account/service.ts`. The session token: ACCOUNTS_PLAN section 8 says secure storage, this plan says MMKV (plain text). See section 2. |
| 3. Tables | **missing** | The `exercises` table needs more columns, plus a manifest (section 6.5). |
| 4. Limits | **out of date** | 8 ledgers, not 4; the guest allowance is $1 in the code. |
| 5. AI server | **out of date** | 5 callers, 2 transports; the AI is "on" when a key exists (`LessonScreen`); the request checks are missing. |
| 6. Exercises downloaded | **out of date + missing** | Rewritten below: what an exercise is made of, the 7 places, the pack, versions, the check, fallback, signing, offline, rollback, chapters, size of the work. |
| 7. Backup | **out of date** | 3 keys missing; done-parts lives in its own MMKV instance. |
| 8. Events | **still right**, **missing** 2 things | Content events (download, refused, failed) and the report queue (`queue.reports.v1`) need a destination. |
| 9. Over the air | **still right** | Not re-read online. Its weight for the owner's goal is higher (finding 10). |
| 10. Order | **out of date** | New order below. |
| ACCOUNTS_PLAN 3, the open exercises | **still right**, one **missing** rule | The list is on the server, by class. Missing: it must be written by publish, not computed on the phone (finding 5). "The first launch needs the network once" is no longer true if the open exercises and a manifest are bundled. |
| ACCOUNTS_PLAN 4, the code | **replaced** (already noted there) | 6 months or 1 year from activation, not 31 July. |
| ACCOUNTS_PLAN 8, in the app | **out of date** | The token's place (secure storage or MMKV) is not settled (section 2). The `account` and `code` events exist on the fake server. |
| ACCOUNTS_PLAN 9, the order | **replaced** by the order below | Step 1 (the app on the fake server) is built. |

### The new order (content delivery first: the review agrees with the owner's priority)

Sizes are working days of one builder session, tests included, and a simulator pass where there are screens.

| # | Step | Size | Needs |
|---|---|---|---|
| 0 | **The owner:** the Supabase project, e-mail sender, Sentry, the domain (section 10, step 0, unchanged). | his time | nothing; in parallel with C1 |
| C1 | **One exercise = one set of data.** The 4 registries read through one `ContentSource`; the notes become one JSON per exercise; `--register` writes one generated list. No visible change. | 2 to 3 | nothing |
| S | **Spike** (section 10, step 1) plus content: an MMKV instance per exercise (write, read and clear 1 MB, on iOS and Android), gzip from Storage, `JSON.parse` time of the biggest exercise on a cheap Android phone, a Storage download with an anonymous session. | 1 to 1.5 | step 0 |
| C2 | **The manifest drives the catalogue:** chapters, summaries, the Bac links and the open list come from one manifest (bundled copy first); the catalogue can change between two lessons. | 2 | C1 |
| C3 | **Content API snapshots + `publish:exercise`** (pack, check against every snapshot, hash, sign, upload, rollback, withdraw), with a fake content server for tests and the simulator. | 2 to 3 | C1 |
| C4 | **Download on the phone:** manifest fetch and signature check, download when opened, keep the last good copy, eviction, the cards «Téléchargement…», «Mets à jour l'application», «Bientôt», content events. | 3 | C2, C3, S |
| C5 | **Supabase side of content:** bucket, `exercises` table, manifest, Storage rules. **First real exercise published to a test build.** | 1 | step 0, C4 |
| C6 | **Shrink the app:** the release bundle keeps only what question 4 says; measure the APK and IPA before and after. | 1 to 2 | C5 |
| 3 | The phone key + the AI server + the guests' daily cap (section 10, step 3). **Still before any build goes to students.** | 4 to 5 | S |
| 2 | Accounts on the real server (section 10, step 2). | 4 to 5 | S |
| 9 | The over-the-air test (section 9), if the owner says yes to question 6. | 3 to 5 | C5 |
| 5 | Progress backup and events (sections 7, 8). | 4 to 6 | 2 |
| 6 | Sentry, the `config` table, the privacy and deletion pages. | 2 | 0 |

C1 to C6 together: **about 12 to 15 days**, of which C1 to C3 need no server and can start now. The first exercise reaches a phone from Supabase at the end of C5 (about 9 to 12 days).

### Questions for the owner (default if no answer)

1. **A guest's AI money per phone per month: $0.50 (this plan) or $1 (what the app does today)?** Default: **$1**, as built, because it was measured with «Demande au prof» and $0.50 is about 5 to 10 presses.
2. **Can a guest download every exercise, or only his 3 open ones?** If only the 3, a locked exercise's paper cannot be read (D104 says it can), unless we send the paper separately. Default: **every signed-in phone, guest included, can download every exercise; the lock stays in the app and on the AI server.** Content could be copied by someone determined; downloads are limited per phone.
3. **When we publish a new exercise in an early chapter, do a guest's 3 free exercises change?** Default: **no.** The free list changes only when you change it; the publish step writes it.
4. **What is inside the app at launch, for a first start without network?** (a) only each class's 3 free exercises, so a small app where the rest needs the network once; (b) every launch exercise, about 95 MB of JSON, a big app that works offline from day 1; (c) the free ones plus the first exercise of each chapter. Default: **(a)**, as decided in November (section 6), measured in C6 before the store.
5. **When a new exercise needs a piece the student's app does not have, what does he see?** Default: **the exercise in its chapter with «Mets à jour l'application»**, not hidden. He sees that it exists.
6. **Run the over-the-air test before launch?** Default: **yes, right after C5** (3 to 5 days). It decides whether new pieces (templates, components) can reach phones without the store. No decision changes until the test is done.

### Decisions this review proposes to change (not decided)

- **D112, "exercises are downloaded one by one" — keep, add:** the publish step also writes the guests' open list and the chapter placements (questions 2 and 3). Reason: the phone must not compute either from a list that changes.
- **Section 6's "files, not MMKV":** replace with "one MMKV instance per downloaded exercise, files as the fallback", if the spike confirms it. Reason: no new native library, and synchronous reads keep the 14 screens that read `CATALOG` as they are.
- **Section 6's "component level" number:** replace with automatic snapshots (section 6.4). Reason: a number raised by hand would be forgotten when a template is added, and a forgotten raise is a crash or a refused exercise on old phones.

## The owner's decisions (2026-11-23)

1. **Supabase** for the server (not Firebase, which D95 had chosen).
2. **Code changes ship as new store releases.** Updating the code over the air is under study (section 9); nothing depends on it.
3. **Guests** get an invisible Supabase id: no login, nothing to remember.
4. **At a valid code**, he creates his login: an **e-mail or a pseudo**, and **a password he chooses**. No phone number.
5. **Forgotten password with a pseudo:** «Écris à l'équipe» and the team resets it (v1). Later: a link sent to the e-mail that received the code.
6. **Exercises are downloaded one by one,** when he opens them. The list of his class comes first. **Changing class resets nothing.**
7. **Progress backup before launch,** on one condition: it must never break the app or make it crash.
8. **Limits per account and per phone,** so that reinstalling the app or clearing its data does not give a fresh allowance.

Taken as a default (the owner did not object; say if not): **codes last 6 months or 1 year from activation** (not until 31 July); the owner sends the code by e-mail himself at first.

## 1. The pieces

The Supabase project is in an EU region (Frankfurt, or Paris if offered). Whether Tunisian rules ask for something else is OPEN (legal advice).

| Need | Supabase | When |
|---|---|---|
| Guests, then e-mail or pseudo accounts | Auth (anonymous sign-in, e-mail + password) | Before launch |
| Codes, access, one phone at a time | Postgres tables and functions (section 3) | Before launch |
| The owner sees codes, accounts, payments | Studio (the dashboard's table editor and SQL) | Before launch |
| The AI server, the AI budget | An Edge Function + its secrets + Postgres (section 5) | **Before any build goes to students** |
| Exercises and the list of each class | Storage + a table (section 6) | Before launch |
| Minimum app version, switches | A `config` table every phone reads | Before launch |
| Progress backup | Postgres (section 7) | Before launch |
| Our learning events (`docs/DATA.md`) | Storage, one compressed file per session (section 8) | Before launch |

**Outside Supabase** (Supabase has none of these):

| Need | Service | Cost |
|---|---|---|
| Password reset e-mails, and later the codes by e-mail | An e-mail sender plugged into Supabase (Brevo or Resend). Supabase's own sender is for tests: 2 e-mails an hour, to the team only | Free tier |
| Crash reports | Sentry (`@sentry/react-native`) | Free up to 5,000 errors a month |
| Privacy page, account deletion page (both stores ask) | GitHub Pages or Cloudflare Pages | Free |
| Notifications (later) | Google's FCM for Android (any backend goes through it), Apple's APNs for iOS | Free |

**What Supabase cannot do that Firebase did: App Check** (proof that a call comes from our real app). Section 4 says how we live without it.

**In the app:** `@supabase/supabase-js`, plain JavaScript (no native SDK), its session kept with an MMKV adapter. The project's public key is meant to be in the app; only the server's secret key and the AI key are secrets, and neither ever goes in the app (CLAUDE.md rule 3).

**Cost** (a month, estimates; the AI average is the October target, not measured on real students):

| | Building | 500 paying | 2,000 paying | 10,000 paying |
|---|---|---|---|---|
| Supabase + Sentry + e-mails | $0 (free plan) | about $25 | about $30 | about $105 |
| AI, expected (about $3 per paying student, $0.20 per new guest) | tests only | about $1,900 | about $7,000 | about $34,000 |
| AI, worst case (everyone at the $8 cap) | | $5,000 | $18,500 | $90,000 |

The free plan pauses a project after a week with no activity: fine for building, **Pro ($25 a month) before real students**. Pro includes 100,000 monthly users, 8 GB of database, 100 GB of files and 250 GB of downloads; a spend cap can stop usage charges. The AI, not the backend, decides the margin: the $8 cap is close to the price of a month.

## 2. Accounts: what changes from ACCOUNTS_PLAN.md

- **A guest is an anonymous Supabase user.** The app signs in anonymously at the first launch; the student sees nothing. Anonymous users have the normal signed-in role, with `is_anonymous` in their token, so the rules can tell them apart.
  - Supabase limits anonymous sign-ins to 30 an hour per internet address. Phones on a Tunisian mobile network often share one address: **raise it in the dashboard before the launch ads**. Supabase advises a CAPTCHA; we start without one and add an invisible one (Cloudflare Turnstile, in the WebView we already have) only if abuse shows.
- **At a valid code**, «Crée ton compte» asks for an e-mail **or** a pseudo, and a password. One Edge Function, `redeem`, does it all on the server:
  1. checks the code again (exists, unused, not expired);
  2. turns his anonymous user into a permanent one with that login and password, the e-mail marked as confirmed (Supabase's admin API), so the same id is kept and nothing done as a guest is lost;
  3. in one transaction, marks the code used by him and writes his access.

  Safe to send twice: a code already used by him answers "done". To verify in step 1 (the spike): turning an anonymous user into a permanent one through the admin API keeps his id.
- **A pseudo** becomes a hidden login `pseudo@u.<our domain>`, never shown and never sent mail. Supabase refuses a login that already exists, so two students cannot take the same pseudo.
  - A pseudo: 3 to 20 letters, digits, `.` or `_`; upper and lower case are the same pseudo.
- **The phone number is removed** from the account form (`src/account/identifier.ts` and the account screens).
- **«Mot de passe oublié»:** with an e-mail, Supabase's reset e-mail (through our e-mail sender); with a pseudo, «Écris à l'équipe» and an admin script resets it.
- **One phone at a time:** the `devices` table keeps his active phone key (section 4). `claim_device` makes this phone the active one; the other phone sees it at its next start or return to the front, and signs out. The AI server refuses a call from a phone that is not the active one. Supabase's "single session per user" setting (Pro) is a second layer; it acts only when the session's token is renewed (about every hour).
- Unchanged: «Supprimer mon compte» (an Edge Function deletes the user; a used code stays used); «Mes parents sont d'accord».

**Review 2026-12-17, what the app has today:**
- **Not built yet:** the pseudo. `src/account/identifier.ts` still offers e-mail or phone (`216…@<domain>` login for a phone), and the screens follow it.
- **An interface change:** `src/account/service.ts` calls `createAccount`, then `redeemCode`. A single `redeem` that checks the code, makes the login and writes the access in one go changes that interface and `CreateAccountScreen`. Do it in step 2, so an account never exists without its code.
- **The lock** is still on in debug builds only (`App.tsx` wires the fake server only when `__DEV__`). Release builds are all open until the real server exists. Keep it so.
- **Where the session token lives:** ACCOUNTS_PLAN section 8 says the phone's secure storage; this plan says an MMKV adapter, and MMKV is plain text unless encrypted. Proposal: keep the session in the Keychain / Keystore through the same small native module as the phone key (section 4), or in an encrypted MMKV instance whose key is kept there. To settle in the spike.

## 3. The tables

Every table has row-level security: a phone reads only its own rows, and only the server writes access, codes, counters and devices.

| Table | What | Who writes |
|---|---|---|
| `profiles` | his class, parents agree, created at | the app (his own row) |
| `access` | plan, valid until, code id | the server only |
| `codes` | hashed code, duration (6 months or 1 year), batch label, used by, used at, revoked | the server and the owner's script; never readable by a phone |
| `devices` | his active phone key | the server only |
| `ai_spend` | spending by month and by day, for an account or a phone key | the server only |
| `exercises` | each exercise: id, version, contentVersion, `minApi`, sha256, size, file path, summary, placements (chapter, order), Bac link, status (live / withdrawn), published at *(columns completed in the review, section 6.5)* | the publish command |
| `content_releases` | each manifest: its number, when, by which publish, its signature *(added in the review)* | the publish command |
| `config` | open exercises by class, minimum app version, switches (backup on/off, guest AI on/off, content downloads on/off) | the owner; the open list is also written by publish (review question 3) |
| `progress`, `student_state` | the backup (section 7) | the app (his own rows) |

`check_code` is a database function: exists, unused, not expired, 5 wrong tries an hour per phone key. Codes are stored hashed. **Making codes:** a script on the owner's computer (the secret server key stays there, never in the repo) takes how many, the duration and the label, writes the hashed codes and prints the codes. The owner sees the batches and who used them in Studio.

## 4. Limits per account and per phone

**The problem today:** the AI ledgers and the device id (`device.v1`, a random id) live in MMKV. Deleting the app, or clearing its data, wipes them: a fresh allowance. *Review 2026-12-17: the ledgers are 8, not 4:* `ai.month.v1` and `ai.day.v1` (the month and day budget, `src/ai/budget/monthly.ts`), `teacher.spend.v1` (the «Formules» teacher), `hybrid.spend.v1` and `hybrid.questions.v1` (the board's AI), `ai.spend.v1` (the AI-led tutor), `llm.spend.v1` and `llm.cap.v1` (the planner). `timing.spend.v1` and `scenario.spend.v1` are dev-only. All of them become views of what the server says. The amounts are in the code: $8 a month and $1 a day per account, **$1 a month per guest** (`GUEST_MONTHLY_USD`, not the $0.50 of section 11; review question 1).

**The fix:**
1. **Every counter moves to the server** (`ai_spend`, written only by the AI function). The phone keeps nothing that can be reset to gain anything.
2. **A phone key that survives a reinstall**, from a small native module of our own (like `AppRestart` and the speech module; no new library):
   - **Android:** `ANDROID_ID`. It stays the same for our app on that phone after a reinstall and after clearing the data; it changes only after a factory reset.
   - **iOS:** a random id kept in the Keychain, which iOS keeps when the app is deleted. Apple does not promise this; if it ever stops, Apple's DeviceCheck replaces it.
3. **What is counted where:**
   - a **guest**: by phone key (his anonymous id changes at each reinstall, the phone key does not);
   - an **account**: by account, plus the one-phone rule.

**Without App Check**, a script could invent phone keys and anonymous users and spend guest allowances. Paid accounts are safe (they need a code). So:
- **a total daily cap for all guests together** (default $20 a day): past it, guests get the prepared help only. Abuse can never cost more than that.
- the anonymous sign-in limit per internet address (section 2);
- **if abuse shows:** check Apple's App Attest and Google's Play Integrity ourselves in the Edge Function, or use Firebase App Check for that one job.

What it cannot stop: a factory reset or a second phone gives a guest a new guest allowance. A guest only has 3 exercises, so the guest's AI allowance stays small (section 11).

## 5. The AI server

An Edge Function `ai`, in the project's region.

1. The app sends the request **without any AI key**, with his session token and his phone key.
2. The function checks:
   - he is signed in (guest or account);
   - this exercise is open to him (one of the 3 open ones, or his access is valid);
   - his budget for the month and the day (section 4), and for a guest the guests' daily total;
   - the phone is his active phone (account only).
3. It calls Anthropic with the key kept in the function's **secrets**. The key never leaves the server.
4. It adds the cost to his counter in one transaction (`charge_ai`) and returns the answer.

**Time:** an Edge Function must start answering within 150 seconds. The function makes **one** model call (90 s at most) and returns; a retry, when needed, comes from the app, as a new call. Its computing time is small (it only passes the request on).

In the app: `src/ai/transport/messagesApi.ts` calls the function instead of `api.anthropic.com` (its host goes in the allowlist of `src/config/llm.ts`); the ledgers in `src/ai/budget/monthly.ts` become a view of what the server says. The key and `llmLocal.generated` leave the app. Rules that stay on the phone (the engine checks every number, the verifier, the banned words) do not change.

**Review 2026-12-17: what the app does today, and what the function must add.**
- **Five callers, two transports:**
  - the planner (`src/app/appLlm.ts`, `src/planner/llm/anthropic.ts`, with an OpenAI adapter still in the code);
  - the AI-led tutor (`useTutorSession`);
  - the board's one-move AI (`src/hybrid/live.ts`);
  - «Demande au prof» (`src/ai/help/help.ts`, D110);
  - the «Formules» teacher (`src/ai/teacher/teacher.ts`, created in `MainTabs`).

  Each one receives the key from `localLlmConfig()` in 5 screens: `appLlm.ts`, `MainTabs.tsx`, `useTutorSession.ts`, `LiveHybridLessonScreen.tsx` (3 times), `LessonScreen.tsx`. One `aiTransport()` factory should replace those calls, so the switch to the function happens in one place. The planner's transport (`src/planner/llm/anthropic.ts`) moves too. The OpenAI adapter is left out of production builds.
- **"AI on" today means "a key exists"** (`LessonScreen`: `aiOn = anthropicApiKey.length > 0`). It becomes "the server says this phone may use the AI" (signed in, budget left, guest AI switch on).
- **The phone builds the whole request** (system prompt, tools, adaptive thinking, prompt caching, the `server-side-fallback` beta, retries in the app). So anyone holding a valid session could send any prompt on our key. The function must also check, before calling Anthropic:
  - the model is one of ours (`AI_MODELS`);
  - `max_tokens` is under a cap;
  - the body is under a size cap;
  - the tool names are ours;
  - no beta is used other than ours.

  The budget still bounds the damage per account and for all guests together. A check of the system prompt against the pinned prompts (golden tests) is possible later, if abuse shows.
- **The price table moves to the server** (`aiCostUsd` and `aiChargeUsd` in `src/ai/config.ts`): the server computes what a call cost from the usage Anthropic returns. The phone's copy is only for showing.
- **A key exists today** in the gitignored local module, for debug and opt-in builds (D10, D21). It must be **rotated** when the function is live, and again after any opt-in build has left the owner's phone.

## 6. Exercises downloaded, not built in

*Rewritten in the review of 2026-12-17. The owner's decisions are kept: downloaded one by one when opened, the list of his class first, changing class resets nothing, the 3 open exercises built in.*

**Why:** the owner's first priority (2026-12-17) is to add exercises after release without a store update. There is also a size reason. Today 148 exercises put about 55 MB of minified JSON into the app; at launch, about 250 to 260 exercises (D128) would put about 95 MB. One exercise is about 52 KB compressed on average (57 to 185 KB measured).

**What the phone does** (unchanged from 2026-11-23, with the review's details):
- **At start:** it uses the last manifest it has (section 6.5), the bundled one at first, and fetches a newer one in the background. The new manifest is applied **between two lessons** (on the home, a chapter or the picker), never during a lesson.
- **When he opens an exercise** not on the phone: «Téléchargement…» (about a second), then it opens. Next time it opens at once. It may fetch the next exercise of the chapter in the background on Wi-Fi or when the last download was fast.
- **When we fix an exercise:** its `version` goes up in the manifest; only that exercise is downloaded again, the next time he opens it. The old copy is used until the new one has passed every check.
- **When he changes class:** only the list changes. Progress is kept by exercise. An exercise shared by two sections is downloaded once.
- **Space:** past about 150 MB, the downloaded exercises opened longest ago are deleted (never a built-in one). They can be downloaded again. **Progress is never deleted.**
- **Built into the app:** see question 4 of the review (default: the 3 open exercises of each class), plus a copy of the manifest, so a first start with no network works.

### 6.1 What an exercise is made of today, and what must travel with it

| Piece | Where today | How the app finds it | Data or code | Travels in the pack |
|---|---|---|---|---|
| The exercise (statement, paper, parts, method frames, warm-up, «Des questions ?», help kinds) | `src/content/exercises/<id>.json` | `require` in `CATALOG` (`src/app/exercises.ts`) | data | yes |
| Its misconceptions | `src/content/exercises/<id>.misconceptions.json` | `require` in `CATALOG` | data | yes |
| Its help ladders and glossary | `src/content/help/<id>.json` | static import + `HELP_SOURCES` (`src/content/help/help.ts`) | data | yes |
| Its maps (the question trip) | `src/content/trips.<id>.json` (old ones `trips.sc-ex2.json`) | static import + `SOURCES` (`src/hybrid/tour/tour.ts`) | data | yes |
| Its tutor notes | inside `TUTOR_NOTES` (`src/ai/packs/notes.ts`, TypeScript) | the object key | **data written as code** | yes, after C1 moves them to `<id>.notes.json` |
| Its summary (title, subject, section, number, parts, warm-up, paper, paper labels) | `src/app/catalogIndex.generated.json` | `INDEX[id]` | data, generated | in the manifest |
| Its chapter(s) and order | `src/content/curriculumMap.json` (`chapters[].exercises`) | the map file | data | in the manifest (placements) |
| Its Bac paper link | `src/content/bac/papers.json` (`appId`) | the papers file | data, generated by `docs/bac/maths/papers.py` | in the manifest |
| Figures | inside the exercise (points, curves, component props) | — | data | yes (no image file exists in any exercise) |
| Components it names (37 in `REGISTRY`) | `src/components/` | name → registry | **code** | no: store release (or over the air, section 9) |
| Engine calls it names (330 distinct values across exercises, many of them `expr:` formulas) | `src/engine/calls.ts` and the engine | name → `runEngineCall` | **code** | no |
| Method templates (`tpl.*`, 106) | `src/method/templates*.ts`, registered when `library.ts` loads | name | **code** | no |
| Shared mistake libraries (16 `methodMutations.*.misconceptions.json`) | `src/content/` | static imports in `src/method/library.ts` | data, shared by many exercises | no in v1 (a new mutation ships with the store release that needs it); later a shared pack |
| Skills | `src/content/skillMap.json` | the map file | data, shared | no in v1; checked as a name like the others |
| Prepared small cases (`src/ai/move/prepared.ts` `CODED`), «Mes erreurs» seed (`src/mistakes/seed.ts`) | code, 5 old exercises only | id | code | no: a downloaded exercise simply has none (already the case for 143 exercises) |
| Its play test, docs, generator notes | `__tests__`, `docs/exercises/` | — | our side only | no |

Nothing else names an exercise id in app code (searched: every `.ts` and `.tsx` under `src/`, tests and dev code left out).

### 6.2 What blocks a downloaded exercise today (registration that is code)

1. `src/app/exercises.ts`: `CATALOG` is a `const` array of 148 `entry(id, () => require(...), () => require(...))`. Metro bundles every `require`d file, so a file that is not in the bundle cannot be added.
2. `src/content/help/help.ts`: 148 static imports, all run when `help.ts` is first imported, and `HELP_SOURCES`.
3. `src/hybrid/tour/tour.ts`: 148 static imports in `SOURCES`, parsed into `FILES` at import.
4. `src/ai/packs/notes.ts`: `TUTOR_NOTES` (25,625 lines).
5. `src/content/curriculumMap.json`, imported by `curriculum.ts`: which chapter.
6. `src/app/catalogIndex.generated.json`, imported by `exercises.ts`: the summary.
7. `src/content/bac/papers.json`: the Bac tab's link.

Also: `tools/exercise/new.ts --register` and `tools/exercise/files.ts` (`REGISTRIES`) write 1 to 4, and `catalog:index` writes 6. And `defaultOpen` (`src/account/state.ts`) computes the 3 free exercises from the catalogue's order (finding 5).

### 6.3 The design on the phone

- **One `ContentSource`** (C1): `exercise(id)`, `misconceptions(id)`, `help(id)`, `trips(id)`, `notes(id)`, each returning the raw JSON or `null`, **synchronously**. Two layers: **downloaded** (newest valid version) over **bundled**. The 4 registries read through it; their hand-kept lists are replaced by one generated `src/content/bundled.generated.ts` (the `require` calls Metro needs), written by `--register`. Tests read the repository's files as today.
- **Where a downloaded exercise lives:** **one MMKV instance per exercise** (`tteclair-ex-<id>`), holding one key per piece and a small header (`version`, `sha256`, `minApi`, last opened). MMKV maps only the instances that were created, so 150 downloaded exercises do not sit in memory. Reads stay synchronous: `CatalogEntry.result` and `helpFor` keep their shape. To confirm in the spike: write, read and clear 1 MB on both systems, and how to delete an instance's file (`clearAll` then `trim`, or a delete call if react-native-mmkv 4.3 has one). **Fallback:** a file library (the plan's choice), and then the 14 readers of `CATALOG` get a loading state (adds about 2 days).
- **One more MMKV instance, `tteclair-content`:** the last good manifest, the list of downloaded exercises and their sizes for eviction, and the "to download" queue.
- **The catalogue becomes a store:** `CATALOG` is built from the manifest's entries (summary and placements), not from a list in code. It is replaced only at a safe moment (between lessons), with a version number the home, chapters, picker and Bac tab listen to. The 14 files that read `CATALOG` today read `catalog()` instead. Inside a lesson nothing changes.
- **Every downloaded exercise goes through the same checks as today** (`loadChecked`: zod, engine values, walk-throughs, plus `HelpFileSchema` and the trip schema), **before** it replaces the old copy. One that fails is not used: the old copy stays, or the card says «Bientôt» (CLAUDE.md rule 4: never crash). The failure is sent as an event (section 8).
- **No `eval`, no code in a pack.** A pack is JSON; the safe expression parser reads every `expr:` formula, as today (rule 2).

### 6.4 Will this app's engine play this pack? (the content API)

The question is whether every name the exercise uses exists in the student's app, and whether every field it has is known to that app's schema. One number set by hand would be forgotten (pieces are added almost every week), so the check is automatic:

1. **`CONTENT_API`**, an integer in the app (`src/content/api.ts`), raised by the release script **at each store release** (not by hand per piece).
2. **A snapshot per release:** `npm run content:api` writes `content-api/<n>.json` (committed): the names this app knows (engine call names and the `expr:` function list, templates, components, frame types, step kinds, line keys, procedure ids, skills, mutation ids) and the JSON Schema of the exercise, misconceptions, help, trips and notes (zod 4's `z.toJSONSchema`).
3. **At publish**, the exercise is checked against **every snapshot still supported**. The lowest level it passes is its `minApi`; it is written in the manifest. If it passes none (it needs a piece not released yet), publishing is refused.
4. **On the phone:** an entry with `minApi` above the phone's `CONTENT_API` is not downloaded. Its card shows «Mets à jour l'application» (question 5). The `config` table's minimum app version still exists for the rare case where an old app must stop.
5. **The phone's own check stays the authority:** a JSON Schema cannot express every rule (the walk-throughs, the RTL runs, engine values). `loadChecked` on the phone catches what the snapshot missed, and the event tells us.

**What a store release must therefore carry:** every new component, engine call, template, line key or schema field. **What a content pack can carry:** everything in the "travels" column of 6.1. A new exercise built only from existing pieces (like the 20 of batch 32c9745) is content only. One built on a new pack (like the D-batches) needs a store release first, or over the air (section 9).

### 6.5 The pack and the manifest

- **The exercise pack:** one gzip JSON file per exercise version: `{ format: 1, id, version, contentVersion, minApi, exercise, misconceptions, help, trips, notes }`. Stored at `exercises/<id>/<sha256>.json.gz` and **never overwritten** (a new version is a new file).
- **Versions:** `version` is an integer per exercise, given by the server, always going up; it orders copies. `contentVersion` stays the authored string the events log (`docs/DATA.md`). Publish refuses a changed exercise whose `contentVersion` did not change, so events can tell versions apart.
- **The manifest:** one small file, about 100 KB for 260 exercises, about 15 KB compressed: `{ manifestVersion, createdAt, exercises: [{ id, version, contentVersion, minApi, sha256, bytes, path, summary, placements: [{ chapter, order }], bac?: { paper, n }, status: 'live' | 'withdrawn' }], openByClass, chapters? }`. `openByClass` is written by publish (finding 5, question 3). `chapters` is present only when the chapter list itself changed (the curriculum map's skeleton stays bundled).
- **Integrity and signing:** the manifest is **signed** with an Ed25519 key that stays on the owner's computer (like the codes script's key). The app has the public key and checks the signature, then each pack's `sha256` before parsing. This needs two small pure-JavaScript libraries (for example `@noble/curves` and `@noble/hashes`; no native code; pinned like every dependency). Why sign when HTTPS exists: a wrong Storage rule, or someone with dashboard access, could otherwise push content to every minor's phone. Packs are data only, but their words still reach children.
- **Caching:** the phone keeps the last manifest that passed the signature check. With no network it uses that one, and the downloaded exercises open normally.
- **First launch with no network:** the bundled manifest and the bundled exercises (question 4). Every other exercise shows in its chapter with «Connecte-toi pour le télécharger» when tapped. Nothing else needs the network.
- **A bad pack, rollback:** `npm run publish:exercise -- <id> --rollback` publishes the previous file again **as a new version** (the version still goes up, so phones take it). `--withdraw` marks it `withdrawn`: phones hide its card at the next manifest (a downloaded copy is not opened), and progress stays. A pack that fails on phones (events) is withdrawn the same way.
- **How a new exercise shows up in a chapter:** publish adds its entry with its placements. At the next manifest the phone rebuilds the catalogue and the chapter lists it at its `order`, with the same card as the others (`summary` gives the title and parts without downloading it). No «Nouveau» badge in v1.

### 6.6 On our side

- `npm run publish:exercise -- <id>` (and `publish:chapter`, `--rollback`, `--withdraw`, `--dry-run`): runs `check:exercise` (all stages), builds the pack, checks it against the snapshots (`minApi`), uploads it, writes its row in `exercises`, rebuilds and signs the manifest, uploads it last (so a phone never sees an entry whose file is missing). The server's secret key and the signing key stay on the owner's computer.
- Before the server exists: the same command writes to a local folder, served by a fake content server in dev builds (`-devContent local`), like the fake account server.
- The tutor notes move from TypeScript to `src/content/notes/<id>.json` (a one-time script, then the TypeScript file is deleted; `QuestionNotes` gets a zod schema).
- `catalogIndex.generated.json`, the curriculum map's exercise lists and the papers' `appId` become what publish writes into the manifest; the bundled copy is generated from the same code, and the tests check that they agree.
- **Storage rules:** the bucket `exercises` is private; a signed-in phone (guests included, anonymous sign-in) can read the packs and the manifest; only the publish command writes. Which exercises a guest may download: question 2 of the review (default: all).

### 6.7 What the app must change, and its size

| Step | Files | Size |
|---|---|---|
| C1 `ContentSource`, the notes to JSON, one generated bundled list, `--register` and `REGISTRIES` updated | `exercises.ts`, `help.ts`, `tour.ts`, `notes.ts` and its 4 readers, `tools/exercise/new.ts`, `files.ts`, `check.ts`, `catalogIndex.ts`, their tests | 2 to 3 days |
| C2 the manifest drives the catalogue; placements, Bac links and the open list from it; safe-moment swap | `exercises.ts`, `curriculum.ts`, `bac/index.ts`, `account/state.ts` (`defaultOpen`), the 14 readers of `CATALOG` | 2 days |
| C3 `CONTENT_API`, snapshots, `publish:exercise`, signing, fake content server | `tools/exercise/`, `src/content/api.ts`, `src/app/dev/` | 2 to 3 days |
| C4 download, verify, keep last good, eviction, cards, events | new `src/content/remote/`, the chapter and picker cards, `telemetry/events.ts` | 3 days |
| C5 Supabase bucket, table, rules, first real publish | server + owner's computer | 1 day |
| C6 release bundle keeps only what question 4 says; measure | `bundled.generated.ts` for release, `metro.config.js` if needed | 1 to 2 days |

Plus the spike's content part (half a day). **About 12 to 15 days in all.** If the MMKV-per-exercise idea fails in the spike, add about 2 days for async reads.

### 6.8 Before launch, on the content side

- Build the pieces the chapters need **before** launch (`COMPONENTS_NEEDED.md`, the D128 gap map), so that most new exercises after launch are content only. This is still right. The packs still missing (vectors, space, transformations, arithmetic, statistics, sequences: D128, 2026-12-12) are exactly the ones a content pack cannot deliver.
- Do not change what an exercise's JSON means in a later release without a new field: an old app would read the old meaning. A change of meaning is a new name.

### 6.9 The owner's design (2026-12-17): the paper in the app, the lesson downloaded

Owner, 2026-12-17: "each exercise can be seen as a paper on the card, as the app does now, but cannot be played; the steps and the rest are downloaded", and "we cannot leave all the exercises in the app, for size, and not every user needs every exercise".

- **An exercise is split in two:**
  - **its paper:** id, title, subject, section, number, statement, paper, figure, the parts' ids and labels, contentVersion. About 2.7 KB, about 150 KB compressed for all 148. It is in the app for every class, and new ones come in the manifest.
  - **its lesson:** the parts' steps, the warm-up, the misconceptions, the help, the maps, the tutor notes. About 50 to 185 KB compressed. It is downloaded the first time «Commencer» is tapped, and only by a student who has access.
- **Every student sees every exercise of his class with its paper, new ones included.** Without access, «Commencer» shows the lock, as today.
- **Inside the app:** every paper, nothing else. *Owner, 2026-12-17: "don't keep any exercises in the app; it will not work offline". No free lesson is bundled either: the first lesson needs the network once.* A 1ère student never downloads a Bac lesson.
- This replaces question 4 of the review (answer: (a), with the papers) and settles question 2 (lessons are downloaded only with access; papers are seen by all).

### 6.10 The pilot: Bac Mathématiques first (owner, 2026-12-17)

Owner: "start with the Bac Maths exercises only; we check first that everything is fine with Supabase and the download, and if all is good we complete the other exercises." The owner creates the free Supabase project now.

**Scope:** the 41 exercises linked from the track `4s-m` in `curriculumMap.json` (shared exercises included). Every other class stays exactly as today.

**Order of the pilot:**
1. **The lesson packer** (`npm run content:pack`): builds one lesson package per Bac Maths exercise (`{ format, id, version, contentVersion, exercise, misconceptions, help, trips, notes }`) and one `manifest.json` into a gitignored folder. It is a script only: no exercise file changes.
2. **The app reads a downloaded lesson first:** a downloaded package, kept in its own MMKV instance (`tteclair-lesson-<id>`), is used before the bundled files by the catalogue, the help, the maps and the tutor notes. The changes are small, in the 4 places that find a lesson; the new code lives in `src/content/lessons/`. Every downloaded package goes through `loadChecked` and the help schema before it is kept; a package that fails is never used.
3. **The download screen:** opening a Bac Maths lesson that is not on the phone shows «Téléchargement…», downloads it from Supabase Storage (plain `fetch`, no new library) and opens it. With no network: «Pas de connexion. Réessaie.» A launch argument for debug builds, `-devContent remote`, makes the app ignore the bundled Bac Maths lessons, so the simulator proves the download path while the files are still in the repo.
4. **Supabase:** a Storage bucket `lessons` (readable with the project's public key for the pilot; tied to access when the codes are built), the packages and the manifest uploaded by `npm run content:upload` from the owner's computer. The secret key stays in a gitignored file on his computer and is never printed.
5. **Check:** on the simulator, with `-devContent remote`, the 41 Bac Maths exercises download and play; with no network the message shows; the cards and papers show without a download.
6. **If all is good:** papers split out for real, the bundled Bac Maths lessons removed from the release bundle, then the other classes. *Done for Bac Maths 2026-12-17: section 6.11.*

**Built 2026-12-17 (steps 1 to 3, uncommitted; no network call made):**
- `npm run content:pack` (`tools/content/pack.ts`) writes the 41 packages and `manifest.json` into `build/content/` (already ignored by git). Every package passes the same check the phone runs. Measured: 41 packages, 12 MB as JSON, **2.0 MB compressed (about 50 KB each)**; the largest is `4s-m-exp-ex1` (629 KB raw). `npm run content:pack -- --serve` also serves them on `http://localhost:8765` for the simulator.
- The package format: `src/content/lessons/pack.ts` (zod). The single lookup `downloadedLesson(id)`: `src/content/lessons/downloaded.ts`. The four places that find a lesson ask it first: `entry()` in `src/app/exercises.ts`, `helpFor` in `src/content/help/help.ts`, `tripFileFor` in `src/hybrid/tour/tour.ts`, and a new `notesFor` in `src/ai/packs/notes.ts` (used by `hasTutorNotes` and `build.ts`).
- On the phone (`src/app/lessons/`): `accept.ts` (the check before keeping), `store.ts` (one MMKV instance per lesson plus a small index; a lesson saved while another is open is used only from the next opening), `remote.ts` (manifest, download, https to listed hosts only, offline uses the kept copy, a failed new version keeps the old one), `appLessons.ts` (the app's store, installed at start in `App.tsx`).
- The screen `src/app/screens/LessonDownload.tsx` («Téléchargement de l'exercice…», «Pas de connexion…», «Réessayer», «Retour»), shown by `LessonScreen` for every way into a lesson; texts in the `download` namespace (fr, ar-TN); event `lesson_download` (docs/DATA.md).
- Debug launch arguments: `-devContent remote` and `-devContentUrl http://localhost:8765`.
- Tests: `src/app/lessons/lessons.test.ts` (12) and `src/app/screens/LessonDownload.test.tsx` (2).
- **Release builds behave as before:** `CONTENT_BASE_URL` is empty in `src/config/content.ts` and nothing asks for a download without `-devContent remote`.

**Simulator check 2026-12-17 (iPhone simulator, local server, `-devContent remote -devLlm off -devMover slow`):** `4s-primitives-ex1` downloaded (manifest + package) and opened on the board, $0.0000; `bac2026c-ex2` with the server stopped showed «Pas de connexion. Vérifie internet et réessaie.», and «Réessayer» after the server came back downloaded and opened it; `4s-primitives-ex1` opened again with the server stopped (kept copy, no network call needed). Not yet checked: the real Supabase bucket, the other 39 exercises one by one, Arabic texts on screen.

**Supabase check 2026-12-17 (the owner's project `erxzwnepinaynqsugwpw`, public bucket `lessons`, uploaded by hand from the dashboard):** the uploaded manifest is identical to the local one (41 lessons, same versions); Supabase serves the packages compressed by itself (`content-encoding: gzip`: a 495 KB lesson travels as 59 KB), so no compression of our own is needed. On the simulator, without any local server, `4s-ln-ex2` and `bac2025c-ex1` downloaded from Supabase and opened. The address is in `src/config/content.ts` (not a secret; no key in the app).

**Fixed on the way:** MMKV keeps room for 8 more values the size of a large one, so a 500 KB lesson took **4 MB** on disk (41 lessons would be about 160 MB). The store now calls MMKV's `trim()` after each save: `bac2025c-ex1` takes 512 KB.

**Simplest upload for the pilot:** no upload script and no secret key needed. In the Supabase dashboard: Storage, new bucket `lessons`, **public**; then drag the content of `build/content/` (the `manifest.json` file and the `lessons` folder) into it. The app needs only the project URL (`https://<project>.supabase.co`), which is not a secret. `npm run content:upload` comes later, when uploads become frequent.

**Left for after the pilot (on purpose):** signing the manifest and checking each package's hash (2 small libraries), compression (to measure first: Storage may already compress), the content API snapshots (`minApi`), rollback and withdraw commands, new exercises that are not in the app at all.

### 6.11 Release builds without the Bac Maths lessons (built 2026-12-17)

Owner, 2026-12-17: "remove the bundled Bac Maths lessons from the app"; "don't keep any exercises in the app, it will not work offline"; the other defaults kept (debug builds keep everything; a release check against Supabase).

**What the release app carries for the 41 pilot exercises:** only the paper. **What it no longer carries:** the exercise's steps, warm-up and answers, its misconceptions, its help and its maps. The tutor notes stay bundled for now (256 KB for the 41; they are one 1.3 MB code file for all exercises, to split with the other classes).

**How:**
- **The paper files:** `npm run content:papers` writes `src/content/papers/<id>.json` (title, number, subject, section, statement, figure, paper, parts' ids and goals, contentVersion, reviewed) from each *loaded* exercise, so computed values (`\val{…}`) are already in the text. 41 files, 165 KB in all (about 4 KB each). `npm run content:pack` also brings them up to date. `src/content/paperOnly.test.ts` fails when one is stale, as `catalogSummary.test.ts` does for the index. **Whoever edits a Bac Maths exercise runs `npm run content:papers` and commits the result.**
- **Metro, release only:** `tools/metro/lessonResolver.js` reads `src/content/papers/release.json` and puts the paper where the exercise's file was, `[]` for its misconceptions and `null` for its help and maps. Debug builds, Jest and the tools still read every file, so the sessions building exercises are not affected. `BUNDLE_ALL_LESSONS=1` keeps every lesson in a release build (one that must work offline).
- **The app:** a catalogue entry knows when it holds only a paper (`lessonInApp`, `paperOfEntry` in `src/app/exercises.ts`). The chapter cards, the list cards, the exam paper screen and the reset dialog read the paper; opening the lesson goes through the download screen (`needsDownload`) as in the pilot. Two lookups that skipped a downloaded package were fixed on the way: the trip maps (`tourFor`) and the «Derja | FR» switch's help check.
- **The release check:** `npm run check:release-content` (run first by `npm run apk`) fails when the paper files are stale, or when the bucket's `manifest.json` does not list every pilot lesson with the version the repo builds today. Then: `npm run content:pack` and upload `build/content` again. It reads only the bucket's manifest (with the secret key since 2026-12-18, §6.12 «Lessons for signed-in users only»). **The iOS archive does not run it by itself: run it before archiving.**

**Measured (iOS release bundle, minified JS):** **82.2 MB → 64.9 MB** (17.2 MB less, −21 %); compressed 10.6 MB → 8.6 MB. The release bundle holds the 41 papers and none of the 41 lessons. The release check passed against the owner's bucket on 2026-12-17 (41 lessons, same versions).

**Release app checked on the iPhone simulator (2026-12-17, Release build, real Supabase):** with the class set to Bac Mathématiques, the «Continuité et limites» cards and the paper of `4s-limites-ex1` (statement and figure) showed with no download; «Commencer» showed «نحمّلو في التمرين…», downloaded the lesson from Supabase and opened it on the board, with its trip map. Not checked in this pass: no network in the Release app (checked in the pilot), the Android APK.

**Debug builds read the repo's files**, even when a downloaded copy is on the phone; only `-devContent remote` makes them use the copies, as a release build does. Before this, a simulator that had downloaded a lesson kept showing that copy, and an edit to the exercise did not show.

**What this means for a student:** the first time he opens any Bac Maths lesson he needs the network (about 50 KB compressed each); after that it opens offline. The cards and the papers show with no network. A student of another class who opens a shared exercise (23 of the 41 are also in other classes) downloads it too.

### 6.12 The backend base (built 2026-12-17)

Three sessions built the base in parallel on 2026-12-17; each adds its own part below. This is step 1 of section 10 (the spike), without the Android pass, the pseudo account and the Edge Function call.

#### Supabase in the app and the invisible guest

**The project:** `erxzwnepinaynqsugwpw`, region **eu-west-1 (Ireland)**, found from the database's address, free plan. Anonymous sign-ins are **on** (turned on by the owner on 2026-12-17; they were off at the first check).

**In the app:**
- `@supabase/supabase-js` **2.120.1** and `react-native-url-polyfill` **4.0.0** (supabase-js builds its requests with `URL`), both pinned and both plain JavaScript: **no native rebuild, no pods**.
- `src/config/supabase.ts`: the project URL and its **publishable key** (`sb_publishable_…`, public, meant for apps; not the legacy anon JWT). The secret key is not in the app and was never read.
- `src/backend/client.ts`: the client. Its session is kept in **its own MMKV instance, `tteclair-auth`**, under the key `mathclair.auth.v1`, with supabase-js's `processLock` and no session read from URLs. It is plain text like every MMKV instance. Section 2's open question (Keychain or encrypted MMKV) is **still open**: settle it with the phone key (step 3).
- `src/backend/guest.ts`: the invisible guest. `App.tsx` calls `startBackend()` once at launch, next to `appLessons()`. It **never waits and never throws**. With no session on the phone, it signs in anonymously in the background. Each failure (offline, Supabase down, anonymous sign-ins switched off) is tried again after 5 s, 15 s, 1 min, 5 min, then every 15 min, and at once when the app comes back to the front. Tokens refresh only while the app is in front (supabase-js's advice for apps).
- **Same id across launches:** the id is read from the kept session at once, before any network call. **A second guest is never made while a session is kept.** When an expired session cannot be refreshed because the phone is offline, supabase-js keeps it and the guest only tries again. A new anonymous sign-in happens only when the phone holds no session at all: the first launch, or supabase-js dropped the session because the server refused it for good.
- `src/backend/remoteConfig.ts` + migration `supabase/migrations/20261217200000_config.sql` (applied with the connector): table **`config`** (`key`, `value` jsonb), row-level security on, **readable by any signed-in user (guests included), by nobody without a session, written by nobody from the app** (no write policy, writes revoked). One row: `min_app_version` = `"0.0.0"`. Nothing in the app uses a value yet. The phone reads it once per launch after sign-in and keeps the last good copy in `tteclair-auth`. Supabase's security advisor warns that guests can read `config`; that is on purpose.
- Debug builds only: `-devBackend off` (no client) and `-devBackend unreachable` (a server that never answers: the offline path).
- Jest never talks to Supabase: `jest.setup.ts` replaces `src/backend/client` with one that throws, so `startBackend()` does nothing in tests.

**The API for the other sessions** (`src/backend/index.ts`, the only file to import):

| Call | What |
|---|---|
| `startBackend()` | Once at launch (already in `App.tsx`). |
| `currentUserId(): string \| null` | This phone's Supabase user id, synchronous; null before the first sign-in succeeded. |
| `accessToken(): Promise<string \| null>` | A fresh access token for an Edge Function (`Authorization: Bearer …`); signs in or refreshes first if needed; null when offline / not signed in / `-devBackend off`. Never throws. |
| `onUserIdChange(fn)` | Told when the id changes (null: signed out); returns an unsubscribe. |
| `supabaseClient()` | The client itself (rpc, Storage, `auth.updateUser` for the accounts step), or null. |
| `remoteConfig()` | The `config` table's last good copy (`{}` before the first read). |

**Checked:**
- Jest: `src/backend/guest.test.ts`, 16 tests on fakes (first launch, same id, offline first launch and the growing wait, back to the front, anonymous sign-ins off, no second guest while offline with a kept session, a dropped session, shared attempts, a broken library, the session store, the config read and its kept copy). The App, hygiene and launch tests pass. Full typecheck is clean.
- **iOS simulator** (debug, `-devLlm off -devMover slow`, MathClair-batch):
  - **First launch** made the anonymous user `685d8618-…` (checked in `auth.users` with the connector) and read `config` under row-level security. Without a session, the same read is refused (401).
  - **Relaunch** kept the same id, and no new user was made.
  - **`-devBackend unreachable` with a kept session:** the app works and the id is kept.
  - **`-devBackend unreachable` on a first launch** (session store moved away): the app opens and works with no id. The session store was put back afterwards.
- **Not checked:** Android; a token refreshed after an hour; the retry *within one run* on the device (covered by Jest only); the Edge Function call (the AI session's part); an anonymous user turned into a pseudo account (the accounts step).
- **Supabase now holds 2 anonymous test users:** the one above, and `4a7b3ce5-…` (made 22:13 by another session). They can stay; deleting test users later needs the owner's yes.

#### The AI through our server

The Anthropic key leaves the app (CLAUDE.md rule 3): release builds call our Edge Function `ai`, which holds the key in its secret `ANTHROPIC_API_KEY` (set by the owner) and counts what each student spends. Section 5's design, with the review's checks.

**On Supabase** (applied and deployed with the connector; code in the repo):
- **Tables** (`supabase/migrations/20261217120000_ai_spend.sql`, `…121000_ai_spend_grants.sql`): `ai_spend` (user, period `d:YYYY-MM-DD` or `m:YYYY-MM` in Tunisia time, usd, calls) and `ai_spend_total` (`guests` and `all`, per day and month). Row-level security on both: **a signed-in user reads only his own `ai_spend` rows; nobody writes from the app; `ai_spend_total` is server only.** One Postgres function, `ai_charge`, adds a call to the day, the month and the totals in one transaction; only the service role may run it. **This project gives new tables no rights by default:** the second migration grants them (without it the function could not read its own table).
- **The function** (`supabase/functions/ai/index.ts`; rules in `logic.ts`, no Deno code, so Jest and tsc check them). `verify_jwt` is off because the function checks the token itself (`auth.getUser`). In order:
  1. a signed-in Supabase user, guests (anonymous) included;
  2. the request: `{ body }`, the Messages API body as the app builds it today. **Allowed:** only Sonnet 5.5 and Haiku 5.5, `max_tokens` ≤ 16,000, the body ≤ 1 MB, ≤ 200 messages, ≤ 24 tools, **only our 16 tool names** (custom tools, no server tools), known top-level fields only (no `stream`, no `metadata`), `output_config` = effort / format only. The refusal-fallback beta is added by the server when `fallbacks` is set; the app sends no header of its own;
  3. the caps, same rules as the phone (`src/ai/budget/monthly.ts`): **$8 a month and $1 a day per account, $1 a month per guest, days paced past 75 % of the month, $20 a day for all guests together**. Under them, the call goes; its own cost may pass them a little (it is known only after the answer). Over: 402, no model call;
  4. **one** model call, 90 s at most; a retry is a new call from the app;
  5. the real cost from the answer's usage (the app's price table, copied; an unknown model is priced as Sonnet), charged with `ai_charge`;
  6. `200 { message, cost_usd, spend }`. Errors are `{ error: { source: server | anthropic, kind, reason?, type?, code? } }`: short codes only, never the provider's message.
- **Guest or account:** today an anonymous user is a guest and any other user is an account. The `access` table and the phone key (section 4) do not exist yet, so **a guest is counted by his Supabase id, not by phone**: reinstalling gives a new guest allowance, until the phone key is built.

**In the app:**
- `src/ai/transport/serverTransport.ts`: the same `MessagesTransport` as the direct one, so the help («Demande au prof»), the teacher, the board's moves and the AI-led tutor did not change. It sends the student's access token (`accessToken()` from `src/backend`, through the seam `src/ai/transport/serverAuth.ts`), never a key. Retries as before (network, 408, 429, 5xx, 529; never a cap, a refused request or a timeout); an expired token gets one more try with a fresh one.
- `src/app/aiConnection.ts`: the one place that picks the way. **Release builds: the function. Debug builds: the local key, as before; `-devAi server` picks the function.** `LessonScreen`'s «AI on» is now `aiAvailable()` (a key, or a way to get a session token), not «a key exists».
- **The month's budget becomes a view of the server** on the function's way (`src/ai/budget/serverBudget.ts`, MMKV key `ai.server.v1`): each answer carries his spend; «back tomorrow» / «back on the 1st» read it; adding does nothing (the server counted). On the local-key way, `ai.month.v1` / `ai.day.v1` work as before.
- **Kept on the phone, as before** (they limit a question or a session, not money): `hybrid.spend.v1`, `hybrid.questions.v1`, `teacher.spend.v1`, `ai.spend.v1`. **The planner** (`appLlm.ts`, `llm.spend.v1`, `llm.cap.v1`) still uses only the local key: release builds have none, so it stays off there, as before. *(2026-12-18: moved to the function too, see below.)*

**Checked:**
- Jest: `src/ai/transport/serverTransport.test.ts` (16: the request has the token and no key, no call without a session, cap → `spend_limit`, refused request, retries, Anthropic errors, a fresh token, gateway errors, the spend view, the seam) and `serverLogic.test.ts` (22: **the function and the app agree** on models, prices, caps, Tunisia periods and every tool name the app sends; the request checks). If an app change breaks these, update `logic.ts` and deploy the function again. Full typecheck clean.
- **Live, with curl as a new anonymous user:** no token → 401; Opus, a foreign tool, 64,000 tokens, `stream` → 400; a Haiku «ok» → 200, $0.0000038, his rows in `ai_spend` (read with his own token; writing and reading the totals refused, 403). His month set to $1 → 402 `month`; his day set to $1 → 402 `day`, with no model call.
- **iOS simulator** (debug, `-devAi server -devLlm off -devMover slow -devTeacher canned`, «iPhone 17» 4A7E0B88, because another session was using MathClair-batch): `4s-limites-ex1` question 1.a.i, «Je ne sais pas», then **«Explique autrement»: the answer «Autrement dit» came through the function** (one request, 200 in 6 s). The server charged **2 model calls, $0.054**, to the new anonymous user (the help makes a second call when its own checks refuse the first answer).
- **Spent on these checks: about $0.054.**
- **Not checked:** a release build on a device; Android; the AI-led tutor and the teacher through the function (same transport); a token refreshed after an hour; the guests' $20 total reached.

**Left to do:**
- **Rotate the Anthropic key** once no build that carries the old one is in use, and keep `.env.llm.local` for debug only (section 5).
- The phone key, the `access` table (accounts vs guests by code, not by «anonymous or not»), the one-phone rule, the guest AI switch in `config`.
- A test user made by this check stays in Supabase (`4a7b3ce5-…`, its rows set to the caps); the simulator's guest is `7774e11c-…`. Deleting them needs the owner's yes.

**2026-12-18: every AI caller goes through the function in release builds.**
- **Who calls the model, and how** (grep of `src/`, the key module left out):

  | Caller | Code | Debug build | Release build |
  |---|---|---|---|
  | «Demande au prof» (help) | `src/ai/help/help.ts`, `LiveHybridLessonScreen` | local key (`-devAi server`: function) | function |
  | The board's one-move AI | `src/hybrid/live.ts`, `LiveHybridLessonScreen` | same | function |
  | The «Formules» teacher | `src/ai/teacher/teacher.ts`, `MainTabs` | same | function |
  | The AI-led tutor | `useTutorSession` (`-devTutorMode ai`) | same | function (release builds use the board, so it is not shown) |
  | **The planner** (the scripted lesson, questions with no board) | `src/app/appLlm.ts` | same | **function (new)** |

  All five go through `src/app/aiConnection.ts`. Nothing else calls a model: the OpenAI adapter is used only by the replay tools and by `LLM_CONFIG.provider = 'openai'`, which no build selects. Release bundles still get the blank key module (`tools/metro/keyResolver.js`).
- **The planner on the function:** `src/planner/llm/serverPlanner.ts` sends the same request as the direct transport (`anthropicBody`) through the server transport, **with no retry** (the planner has 5 s and the rules answer meanwhile). The startup model check makes no call there (the server's allow-list pins the models; a test checks the planner's requests pass it). **The server needed no change:** Haiku, 600 / 900 tokens, no tools, `output_config` format + effort are already allowed.
- **Money caps are the server's only.** On the function's way the planner no longer has the phone's $0.50 a day (`llm.spend.v1`). What stays on the phone limits a question, a session, a feature's share or a number of calls, never money: `llm.cap.v1` (200 planner calls a day), `hybrid.questions.v1`, `hybrid.spend.v1`, `ai.spend.v1`, `teacher.spend.v1` (the teacher uses the month's budget view instead when it has one, as in the app). Reinstalling resets them, which costs nothing past the server's caps.
- **Checked:**
  - Jest: `src/planner/llm/serverPlanner.test.ts` (13: the request goes to our function with the token and no key, the answer read, a cap is `spend_limit` with no retry, no session means no call, refused / cut / bad answers, **the server's allow-list takes the planner's real plan and tutor requests**) and `src/app/appLlm.test.ts` (3: server route = function with no phone money cap; no session source or no key = rules only).
  - **Live, as new guests, with the app's own code run from a script** (bundled with the blank key module):
    - **the planner:** a real plan answer for the ex2 fixture, $0.0018 cold, then $0.0004 a call. **Time: 6.8 s cold (a cache write), 3.2 to 4.3 s warm**, against the planner's 5 s limit. The function adds about 0.5 to 1 s (sign-in check, spend reads);
    - **the «Formules» teacher:** a checked answer, $0.016, and the spend view updated from the server;
    - **a token older than an hour:** the app's guest code (`createGuest`, `makeSupabaseClient`) with its kept session aged past its hour gave a new token for the same guest (in `auth.refresh_tokens`: the first refresh token revoked, a new one made from it 0.25 s later). The function refused the dead token (401), the transport asked for a fresh one and the call went through (2 attempts);
    - **the guests' $20 a day:** a test row `guests` / today = $20 in `ai_spend_total` → a guest's call got **402 `cap: guests`** with no model call. The test row was put back to $0 within a minute (it stays as an empty row: deleting it needs the owner's yes).
  - **A Release build on the iOS simulator** (MathClair-batch, the Release `.app` that the lessons-lock session built at 09:12 from this tree; its bundle has the function's address, the planner's server transport and **no key-shaped string**; the debug app was left untouched): on `3s-se-denombrement-ex2` the board opened, which happens only when the AI is available. In «Le prof», «C'est quoi un arrangement ?» **asked on question 1.a got «Le prof ne peut pas répondre»** after 2 calls (both 200 through the function: the teacher's own checks refused both answers, probably because 1.a is solved with an arrangement); **asked as a general question, a full answer came back** (A₅², 5!, the difference from a combination). Before the call, the app refreshed its kept session (`grant_type=refresh_token` in the gateway log). The server counted **4 calls, $0.0378** for this guest (`da549287-…`). Release builds have no `$` badge (it is the debug overlay), so the server's rows are the record.
- **Not checked:** Android (not required this time); a real device; the planner's 5 s limit on a slow phone network (the cold call already passes it: the rules answer stays, the call is still charged).
- **Spent on these checks:** about **$0.059** (planner $0.0044, teacher script $0.0162, token check $0.000004, Release build $0.0378).
- **After the phone-key deploy (function version 2, same day):** one planner call as a new guest (`7dfc1455-…`) with a test phone key: 200 in 4.1 s, $0.0018, counted for the guest and in `ai_spend_phone` for that key.
- **Test users made:** `01bb7095-…`, `47e69a2f-…`, `7dfc1455-…` (anonymous), and the test key `p1-plannercheck20261218` in `ai_spend_phone`; deleting them needs the owner's yes.
- **Not checked in the app:** the AI-led tutor (`-devTutorMode ai`): release builds never show it (they use the board), and it uses the same transport as the help and the teacher. The planner in the app itself: release builds use it only on questions with no board; its code was checked live from a script instead.

#### Accounts and codes on the real server (built 2026-12-17)

Section 10 step 2: the tables of section 3, the code check, the guest who becomes an account **with the same user id**, one phone at a time, the owner's codes script. The screens of ACCOUNTS_PLAN are kept; the **pseudo** replaces the phone number (section 2).

**On Supabase:**
- `supabase/migrations/20261217230000_accounts.sql` (applied with the connector): tables **`codes`** (sha256 of the code, 6 or 12 months, optional «use before», batch label, used by / at, revoked; **no phone can read it**), **`access`** (full until a date; no row = the 3 open exercises), **`profiles`** (his class, «Mes parents sont d'accord»; his own row, accounts only), **`devices`** (his one active phone), and `private.code_tries` (wrong tries, not readable). Functions for the app (signed-in users only, not `anon`): **`check_code`** (good / unknown / used / expired / too_many: 5 wrong tries an hour per user **or** per phone key), **`redeem`** (only for an account, not a guest; ties the code once, in one transaction with its row locked; the same code again by him answers ok with the same date; a second code adds its months after the current end), **`account_status`** (his access, whether this phone is the active one, his class; records the phone when none is set). The grants are written out: this project gives new tables no rights by default.
- `supabase/migrations/20261217230100_accounts_own_deletes.sql`: **`claim_device`** (one phone at a time; with «Continuer ici» it moves the account to this phone and ends its other sessions) and **`delete_my_account`** («Supprimer mon compte»; a used code stays used). **The connector refuses any SQL that holds a DELETE**, even inside a function, so **the owner ran this file in Studio's SQL Editor (2026-12-18)**. A later migration that deletes goes the same way.
- **Auth setting changed by the owner (2026-12-17): "Confirm email" is off.** It must stay off: with it on, a guest cannot get a pseudo login at all (the hidden e-mail cannot receive the confirmation), and Supabase's test mailer does not send to students.
- **The guest becomes the account with Supabase's own `auth.updateUser({ email, password })`** on his anonymous session: no Edge Function, no admin key. Checked live: same id, `is_anonymous` false.
- **The pseudo's hidden e-mail ends in `.invalid`** (owner, 2026-12-18: he owns no domain yet): `PSEUDO_LOGIN_DOMAIN = 'pseudo.mathclair.invalid'` in `src/config/accounts.ts`. `.invalid` is reserved (RFC 2606), so no mail for a pseudo account can ever reach anyone; nobody e-mails a pseudo account (the team resets its password). **It stays when the owner buys a domain**: that domain is for the mail sender of real e-mail logins. Checked live 2026-12-18: a new guest gets `…@pseudo.mathclair.invalid` with the same id, confirmed at once, no confirmation e-mail pending, and signs in with it. Supabase refuses to change the e-mail of an account whose current address is `.invalid` (`email_address_invalid` on the old address), so **never change this constant** once students have pseudo accounts. Real e-mail logins keep Supabase's built-in mail sender for now.

**The owner's codes:** `npm run codes:create -- --count 20 --months 12 --batch "Librairie X, Sfax, lot 3"` (optional `--use-before 2027-12-31`, `--dry-run`). It writes only the hashes to `codes`, with the secret key read from `.env.supabase.local` (never printed), and prints the codes **once**: they are kept nowhere else. Studio shows each batch and who used its codes (`codes.used_by`). Code: `tools/accounts/codes.ts`, `codesLib.ts` (its hash is checked against the server's in Jest).

**In the app:**
- `src/account/supabaseService.ts`: the Supabase server behind the same `AccountService` as the fake one; `src/account/supabaseBackend.ts`: its view of the app's one client (`src/backend`, new `storedAuthUser()`).
  - **Creating the account:** the login is added to his guest user, then a fresh token, his profile row, this phone claimed; then `redeem` (as before, two steps: if the code fails after the login exists, the screen already says so and sends him to his profile, where «J'ai un code» works).
  - **Signing in** replaces the guest's session; if the account is open on another phone and he cancels, **the guest's own session is put back** (same guest id).
  - **Refresh** (launch, back to the front): `account_status`; another phone active, or the account's session gone from this phone → signed out here, a new guest comes by itself (§6.12 guest).
  - The open list of a class is read from `config` key `open_exercises` (`{ "4s:sciences-experimentales": [...] }`); no row = the app's default, as before (`src/account/state.ts` unchanged).
- **The phone key is still the app's own random id** (`device.v1`, made once, lost on a reinstall). The native phone key (section 4) will replace it with no server change: the functions take any key of 8 to 128 characters. *Done 2026-12-18: see «The phone key» below.*
- **Pseudo instead of phone** (`src/account/identifier.ts`, the screens, fr/ar-TN): 3 to 20 letters, digits, `.` or `_`, any case is the same pseudo; «Ce pseudo est déjà pris»; the profile shows the pseudo; «Mot de passe oublié» with a pseudo says «écris à l'équipe». Events say `kind: "pseudo"` (`phone` only in old logs).
- **Which server:** debug builds use Supabase; **`-devAccountServer fake`**, or `-devAccount full|guest` (screenshot passes), use the fake server, which stays for Jest. **Release builds still have no lock** (everything open), as before: turning the lock on for students is the owner's call.

**Checked:**
- Jest: `src/account/supabaseService.test.ts` (13, a fake Supabase: same id, pseudo taken, "Confirm email" on is never a success, codes, the other phone and the guest put back, refresh, delete, the open list, the kept session), `tools/accounts/codesLib.test.ts` (4), and the account, flow, provider, events, i18n, launch, App and hygiene tests. Full typecheck and lint clean.
- **SQL** (`supabase/tests/accounts.sql`, a block that undoes itself): a good code, a wrong code refused, redeemed then **refused for another account** («used»), redeemed twice by the same account (same date), expired and revoked codes refused, 5 wrong tries → «too many» (also for another user on the same phone key), a guest cannot redeem, an account reads only its own access, the codes and tries are unreadable, `anon` cannot call the functions. All 23 as expected.
- **iOS simulator** (debug, MathClair-batch, `-devLlm off -devMover slow`): guest `685d8618-…` → «J'ai un code» → `ZZZZ-ZZZZ` refused («Ce code n'existe pas») → test code accepted → «Pseudo» `simtest_ali` + password + parents → «Ton compte est activé, jusqu'au 17 décembre 2027». On Supabase: **the same user `685d8618-…`**, now with the pseudo login, his access, class and «parents d'accord», the code used by him, no new user. **Relaunch: still signed in**, «Accès complet», the profile shows `simtest_ali`, the phone recorded.
- **A second phone** (a script signing in to `simtest_ali`): the server tells it **it is not the active phone** (`active: false`); a wrong password is refused. **Take-over (2026-12-18):** without «Continuer ici» it is refused (`other_device`); with it, the simulator's session on the server is ended, and **the simulator, brought back to the front, drops to «Sans compte» with «Ton compte a été ouvert sur un autre téléphone. Tu es déconnecté ici.»** on the profile. Signing in again on the simulator shows «Ton compte est ouvert sur un autre téléphone» → «Continuer ici» → «Accès complet jusqu'au 17 décembre 2027», the simulator is the active phone again and the other phone's session is ended.
- **SQL** (`supabase/tests/accounts_own_deletes.sql`, 2026-12-18): claim, same phone again, another phone refused then taking over (the first phone's session ended, its own kept), a short key refused, a guest can neither claim nor delete, «Supprimer mon compte» removes the user and his access while his code stays used, another user untouched. All 17 as expected.
- **Not checked yet:** «Supprimer mon compte» from the app's screen (checked in SQL only); Android; an e-mail account end to end (same path as the pseudo); «Mot de passe oublié» by e-mail (Supabase's test mailer: 2 e-mails an hour, team only, until an e-mail sender is set).

**Test data left on Supabase** (deleting needs the owner's yes): the account `simtest_ali` (= the simulator's former guest `685d8618-…`) and the account `nodetest_…` (`db8c0832-…`, made to check that a guest keeps his id), both still on the first placeholder `@u.mathclair-placeholder.invalid` (Supabase would not move them, so `simtest_ali` can no longer sign in by pseudo; its kept session on the simulator still works), the account `domaintest_…` (`652e5918-…`, the live check of `pseudo.mathclair.invalid`), and 2 test codes in the batch «TEST accounts session 2026-12-17 (simulator)», one of them used.

**For the AI server (`supabase/functions/ai`):** «guest or account» can now read `access` (a valid row = paid) and `devices` (the active phone) instead of «anonymous or not».

#### Every class: release builds carry only the papers (built 2026-12-17)

What was done for Bac Maths (§6.11) now covers **every exercise of the catalogue** (155 on 2026-12-17: 148 committed, 7 still being built by other sessions). Owner's decisions kept: every exercise of a class is listed with its paper; no lesson in the app; the first opening of a lesson needs the network; debug builds keep every file; a release check stops a release whose Supabase lessons differ from the repo.

**What changed:**
- **The tutor notes are data.** `src/ai/packs/notes.ts` (1.3 MB of code, `TUTOR_NOTES`) became one file per exercise, `src/content/notes/<id>.json` = `{ "about"?: [...], "questions": { <question id>: notes } }`. `about` keeps the authors' comments that were in the code (never sent to the model). The list `src/content/notes/index.ts` (`NOTES_FILES`) loads a file the first time it is needed; `notesFor(id)` still asks a downloaded lesson first, then `bundledNotes(id)`. The schema is `NotesFileSchema` (`src/content/lessons/pack.ts`); `src/content/notes/notes.test.ts` checks every file. The 41 Bac Maths packages kept the same version (the notes did not change), so nothing had to be uploaded again for them.
- **No more pilot list.** `PILOT_TRACK`, `tools/content/pilot.ts` and `pilotIds()` are gone; `lessonIds()` (`tools/content/papers.ts`) is the whole catalogue. `content:papers`, `content:pack` and `check:release-content` cover every exercise.
- **The release swap is a rule, not a list.** `src/content/papers/release.json` is gone. `tools/metro/lessonResolver.js` swaps by folder in release bundles: `src/content/exercises/<id>.json` → its paper, `<id>.misconceptions.json` → `[]`, `src/content/help/*.json`, `src/content/trips.*.json` and `src/content/notes/*.json` → `null`. **An exercise without its paper stops the release build** with «run npm run content:papers» (seen working: a throwaway exercise registered during a build stopped it).
- **Building exercises:** `npm run new-exercise -- <id> --register` now also writes an empty `src/content/notes/<id>.json`, its line in the notes list, and its paper. `npm run check:exercise` has two changed rows in stage 4: «its paper is up to date» (fix: `npm run content:papers -- <id>`) and the tutor notes row, which reads the new file. `docs/NEW_EXERCISE.md` says where the notes go now. **Whoever edits an exercise runs `npm run content:papers -- <id>`** (the check says so) and commits the paper.
- **`npm run content:upload`** (`tools/content/upload.ts`): sends `build/content` to the bucket `lessons` (private since 2026-12-18, §6.12 «Lessons for signed-in users only»), lesson files first and `manifest.json` last (so a phone never reads a manifest whose file is missing). Only what changed is sent: a lesson's path holds its version, so a lesson the bucket's manifest already lists at that version is skipped. Before sending, it checks every local file against the manifest (version hash, size). It refuses a manifest that would drop lessons the bucket lists (a partial `content:pack -- <id>`) unless `--allow-removal`; old lesson files are never deleted. Lesson files are sent with a one-year cache (their path never changes content), the manifest with one minute. `--dry-run` sends nothing (it reads the key to read the bucket's manifest).
- **The key:** the project's secret key (Supabase: Settings > API Keys, a `sb_secret_…` key, or the legacy `service_role` key), on one line of `.env.supabase.local` at the repo's root: `SUPABASE_SECRET_KEY=…`. Git ignores the file (`.gitignore`). The script never prints or logs it and sends it only to the project's own Storage address. Nobody else reads that file; never paste the key in a chat.

**How to upload (the owner, on his computer):**
1. Once: create `.env.supabase.local` with the line above.
2. `npm run content:pack` (all lessons, about 20 seconds), then `npm run content:upload -- --dry-run` to see what would be sent, then `npm run content:upload`.
3. `npm run check:release-content` must say «Supabase has the repo's N lessons». It runs before `npm run apk`; run it by hand before an iOS archive.

**Measured (2026-12-17, 155 exercises):**
- Lessons: 155 packages, 56 MB as JSON, **about 8.3 MB compressed** (Supabase compresses on the way, §6.10). On the first upload, 114 lessons to send (42.8 MB as JSON); the 41 Bac Maths ones were already there.
- Papers in the app: 155 files, 0.6 MB as JSON in all.
- **iOS release JS bundle (minified): 82.5 MB with every lesson (`BUNDLE_ALL_LESSONS=1`) → 8.5 MB** (−90 %); compressed 10.7 MB → 2.2 MB. With Bac Maths only out (§6.11) it was 64.9 MB for 148 exercises. The release bundle holds 155 papers and no lesson, help, map or tutor note.

**Release app checked on the iPhone simulator (2026-12-17, Release build):** 3ème Sc. exp.: the «Généralités sur les fonctions» cards and the paper of `3s-se-generalites-ex1` (statement, formula, questions) showed with no download; 1ère: the «Angles» cards and the paper of `1s-ang-3` (with its figure) showed with no download. «Commencer» on the 3ème exercise, before the upload, showed «التمرين هذا مازال ما حضرش. ارجع قريب.» with «عاود» and «رجوع» (the lesson is not in the bucket's manifest yet): no crash. **After the owner's first upload (same day, 114 lessons, then the manifest; `check:release-content` passes for 155), on a Release build of the current code:** `3s-se-generalites-ex1` (3ème Sc. exp.) and `1s-ang-3` (1ère) downloaded at «Commencer», showed their warm-up, and opened on the board; the 3ème step took an answer (credited, next step with the keypad), the 1ère trip map showed. Not checked: Android, no network in this Release build (checked in the pilot).

**Supabase's CDN keeps the manifest about a minute after an upload** (a plain URL served the old 41-lesson list while `?t=…` already had 155). `check:release-content` and `content:upload` now read it with `?t=<time>`, so they see the bucket as it is; `content:upload` ends by saying phones may see the new list about a minute later (the manifest is sent with a one-minute cache).

#### Lessons for signed-in users only (2026-12-18)

Before: the bucket `lessons` was public, so anyone with a URL could download every lesson (exercise, help, maps, notes). Now **only a signed-in user of the app reads it; the invisible anonymous guest counts as signed in.**

**The design:**
- **A private bucket, one read rule:** `storage.objects`, `select`, role `authenticated` (Supabase gives anonymous guests that role), `bucket_id = 'lessons'` (`supabase/migrations/20261218120000_lessons_read_signed_in.sql`). Nobody without a session; no write from the app (uploads use the secret key, which skips the rule).
- **The app sends the user's token**, not a signed URL: `GET /storage/v1/object/authenticated/lessons/<path>` with `Authorization: Bearer <accessToken()>` and `apikey: <publishable key>` (`src/config/content.ts`, `src/app/lessons/remote.ts`, `appLessons.ts`). A signed URL would need the same token plus one more request per lesson, for nothing more.
- **No session** (first launch offline, Supabase unreachable): no call is made; the screen says «offline» (`reason: offline`, `detail: no_session`). The cards and the papers never needed the network; a lesson already on the phone still opens offline. **A refused token** (Storage answers 400 with «403» in its body, or 401/403): the app refreshes the session once (`auth.refreshSession()`, then `accessToken()`; when the refresh is refused for good, supabase-js drops the session and a new guest signs in) and tries once more. Never a crash.
- **The manifest is private too:** a bucket is public or private as a whole, and the manifest is read only when a lesson opens, which needs the network and a session anyway. The app asks for it with `?t=<time>`, because Supabase's CDN keeps a private file about 15 minutes per user (`cache-control: private, max-age=899`, `vary: Authorization, apikey`).
- **Gzip is still served** on the authenticated address (checked with curl). **The CDN no longer shares a lesson between students** (each user is a cache miss): about 50 KB compressed per lesson, from Ireland; fine for the free plan's egress.
- **The tools read the bucket with the secret key** (`tools/content/bucket.ts`, the key reader moved there from `upload.ts`): `check:release-content` and `content:upload` (even `--dry-run`, which still sends nothing) now need `.env.supabase.local`. The key is never printed.

**Order of the switch:** (1) the read rule, harmless while the bucket is public (applied 2026-12-18); (2) the app change, checked against the public bucket; (3) the bucket made private (`supabase/migrations/20261218120100_lessons_bucket_private.sql`), with the owner's yes; (4) the checks again. **Every build made before step 2 can no longer download a lesson after step 3** (only debug and test builds; no student has one). **To undo step 3:** `update storage.buckets set public = true where id = 'lessons';` in Studio's SQL Editor.

**Checked before the switch (2026-12-18, bucket still public):** Jest `src/app/lessons/lessons.test.ts` (24: the token and the publishable key on every request, no call without a session and the kept copy still opens, one session restore after a refused token then the download, only one more try, a restore that fails, no restore for a missing file, no token to a `-devContentUrl` server, the app's options with no backend); `check:release-content` passes (155) and `content:upload -- --dry-run` reads the bucket, both with the key; iOS simulator (MathClair-batch): the debug app with `-devContent remote` read the manifest and downloaded `1s-thales-2` through `/object/authenticated/` (200 in Supabase's logs), and a Release build (bundle `app.mathclair`, installed beside the debug app) made a new guest and downloaded `3s-se-denombrement-ex2` the same way, then showed its warm-up.

**The switch: the bucket became private on 2026-12-18 at 09:00 UTC (owner's yes).** Checked after it:
- **curl:** a lesson never fetched before (`3s-stsi-continuite-ex4`) and the manifest are refused at the public address («Bucket not found»), at the authenticated address with no header (400), with only the publishable key (400 «Object not found»: `anon` has no rule) and with a broken token (400, «403» in the body); **with a guest's token: 200, gzip.**
- **Tools:** `check:release-content` passes (155) and `content:upload -- --dry-run` reads the bucket (155 there, 0 to send), both with the key.
- **iOS simulator (MathClair-batch):** the debug app (fresh install, `-devContent remote`, class set to 3ème Sc. exp.) downloaded `3s-se-generalites-ex1` at 09:07, and the Release build at 09:09, both through `/object/authenticated/` (manifest and lesson 200 in Supabase's logs); the Release app opened the exercise on the board.
- **The CDN keeps old public copies:** the old public manifest address was still served from the Tunis edge 5 minutes after the switch (`HIT`, though it was sent with `max-age=60`), and so was a lesson file fetched publicly that morning; a lesson never fetched publicly is refused. Supabase's cache purge (`DELETE /storage/v1/cdn/lessons` with the key) answers **403 «FeatureNotEnabled»** on the free plan (Pro only). So copies that edges cached before the switch stay reachable at their exact addresses until each edge drops them (sooner if nobody asks for them). This leaks nothing a guest cannot read anyway; on Pro, one purge call would end it.
- **Test users made by these checks** (delete only with the owner's yes): `c0f695a4-…` (curl), and the Release app's guest `da549287-…` (with $0.038 of AI spend from the «AI in release builds» session's check).

**What it does not stop:** anyone can still sign in as a guest with the app's public key and read every lesson; this stops plain links and scraping without a session. Gating lessons by `access` (paid) is for when the lock is turned on. **Lesson files fetched through the old public address were cached by the CDN for a year** (`max-age=31536000`, and the free plan cannot purge): such a file may stay reachable at its exact address (a hash nobody can guess without the old manifest) until the CDN drops it. New versions uploaded after the switch were never public.

#### The phone key (built 2026-12-18)

Section 4, point 2: a phone key that survives a reinstall, from a native module of our own (no new library).

- **The module** `PhoneKey` (`src/native/NativePhoneKey.ts`, app codegen `TteclairSpecs`): **iOS** `ios/NewTTClair/PhoneKey/RCTPhoneKey.mm`, a random 32-byte id kept in the Keychain as `AfterFirstUnlockThisDeviceOnly` (never synced to iCloud, never restored onto another phone); **Android** `android/app/src/main/java/com/newttclair/phonekey/`, `Settings.Secure.ANDROID_ID` (one per signing key and phone, the same after a reinstall or clearing the data, new after a factory reset; the old buggy value `9774d56d682e549c` refused). **The raw id never leaves the native code:** it returns only SHA-256 of `mathclair.phone-key.v1:<id>`. The salt is not a secret; it makes our key different from any other app's hash of the same id.
- **In the app** (`src/account/phoneKey.ts`, `deviceId` in `src/account/state.ts`): the key is `p1-` + 64 hex (67 characters, inside the server's 8 to 128). Order: (1) an install that already has `device.v1` keeps it, so **nobody already signed in is signed out by the change** (a reinstall clears it); (2) else the native key, read once per start and not stored; (3) else (no module, it failed) the old random id, made once. Never throws.
- **Who uses it:** the accounts' functions as before (`check_code`, `redeem`, `account_status`, `claim_device`: no server change), and now **the AI function**: the app sends it as `x-phone-key` (`setAiPhoneKeySource` in `src/ai/transport/serverAuth.ts`, registered in `src/app/aiConnection.ts`).
- **On the server:** `supabase/migrations/20261218100000_ai_spend_phone.sql` (applied with the connector): table **`ai_spend_phone`** (per phone key, day and month; only the function's service role reads or writes it) and a 6-argument **`ai_charge(…, p_phone)`** that also adds a guest's call to his phone (the 5-argument one stays for an older function version). The function (`supabase/functions/ai/index.ts`, `phoneKeyOf` and `guestSpendWithPhone` in `logic.ts`) counts **a guest's month and day as the larger of his own spending and his phone's**; an account is still counted per account. The header is optional: a call without it is counted per guest as before (a script can invent keys anyway; the guests' $20 a day is still the ceiling, section 4).
- **Checked:**
  - Jest: `src/account/phoneKey.test.ts` (8), `src/ai/transport/serverPhoneKey.test.ts` (5); the transport, server-logic and account tests still pass; full typecheck clean.
  - SQL: `supabase/tests/ai_spend_phone.sql` (5, all as expected, nothing kept).
  - **iOS simulator (debug build, MathClair-batch):** fresh install → one Keychain item made (`cku` = after first unlock, this device only, not synced); **the app deleted → the item stays; reinstalled → the same item read, none made**. On the server, a wrong activation code before and after the reinstall: **two different guest users, the same phone key** (`p1-9c0b…`, in `private.code_tries`).
  - Android: the Kotlin compiles against the generated spec (`compileDebugKotlin`). **Not run on an emulator or phone** (memory was short with other sessions running).
- **Deployed 2026-12-18 (owner's yes):** the `ai` function is version 2 (these files); it starts and refuses a call with no token as before. No live AI call was made for these checks ($0 spent): the first real guest call with the header will write the first `ai_spend_phone` rows.
- **Limits:** Apple does not promise that Keychain items outlive the app (if that ever changes, DeviceCheck replaces it). A factory reset or a second phone still gives a new guest allowance (section 4).

**The session token (section 2's open question): kept in plain MMKV for now.** Recommendation: leave it. What it protects is a guest's or student's sign-in, not money or personal details; the app's files are private to it on a phone that is not rooted or jailbroken; the one-phone rule limits a copied account session. Moving it would need a second native piece (iOS Keychain is easy; Android needs a Keystore-wrapped key, about a day with tests on both systems). Worth doing before paid codes are sold widely, or if account sharing shows. A side effect to know: on iOS, a session kept in the Keychain would also survive a reinstall (the guest would keep his id), which the phone key now makes unnecessary for the AI allowance.

## 7. Progress backup, built so it cannot break the app

**What is backed up:** for each exercise, his record and where he stopped (`hybrid.record.v1.*`, `hybrid.resume.v1.*`, `ai.carried.v1.*`); «Mes erreurs» (`mistakes.v1`); «Formules» (`formulas.v1`, `formulas.feed.v1`); what the AI knows of him (`ai.profile.v1`); his class and onboarding (`student.class.v1`, `onboarding.v1`); his active days (`home.activeDays.v1`). Not the AI ledgers (on the server now, section 4) and not the event log (section 8).

*Review 2026-12-17, missing from this list:*
- **`done-parts`**, the record of the parts he finished (the ✓ marks, «Continuer», the paper sheet). It is kept in its own MMKV instance, `tteclair-progress` (`src/state/doneParts.ts`), and is the most important piece to back up.
- `explain.language.v1`: derja or simple French (D114).
- `bac.section` and `bac.lastPaper`: the Bac tab.
- Optional: `theme.night.v1`.

The warm-up answers are already covered (they are in `ai.profile.v1`). The «Recommencer» reset is recorded through events (D25), so a restore must also apply the record's own reset (`exercise_reset` forgets that exercise in `done-parts`).

**Where:** `progress` (one row per exercise: his id, the exercise, the data, a format number, the time) and `student_state` (one row for the rest).

**Only accounts are backed up.** A guest has no login to come back to. When a guest creates his account, everything he has is sent then.

**The rules that keep it safe:**
1. **The phone stays the master.** Every screen reads and writes MMKV exactly as today. The backup is a copy, never in the way of a screen.
2. **It never runs at a busy moment:** when he leaves an exercise and when the app goes to the background, at most once every few minutes. Never while he drags, types or records.
3. **It never throws.** Every call is wrapped; a failure (no network, server error) is logged as an event and tried again later, with a growing wait. Nothing on the phone is ever deleted because of the server. Supabase's app library keeps nothing offline by itself, so the app keeps a small "to send" list in MMKV.
4. **A restore happens only** when he signs in on a phone that has no progress, or after the one-phone switch. Every piece is checked (zod) before it is used; a bad piece is skipped, never applied.
5. **Merging:** for each exercise, the newer one wins; «Mes erreurs» are joined by id. With one phone at a time, two phones disagreeing should be rare.
6. **A format number.** A phone with an older app ignores a row written by a newer app instead of misreading it.
7. **A switch in `config`** turns the backup off without a new release.
8. **Each save is all or nothing** (one row written in one statement), so an app killed in the middle leaves the old copy, not half a copy.

**Tests:** no network, a server error, a broken row, a row from a newer app, the app killed during a write, a big «Mes erreurs»; then two simulators: he plays on one, signs in on the other, finds his progress. Sentry watches it after release.

## 8. Events

The events of `docs/DATA.md` stay in their store on the phone and are sent in batches: one compressed file per session in a Storage bucket the phone can add to but not read. Never a code, an e-mail, a pseudo or a password in an event. Totals the planner or the owner need can go in tables later.

*Review 2026-12-17:*
- **Still right.** The store is the MMKV `tteclair-events` instance: chunks of 50 events, at most 40 chunks (about 2,000 events), sealed chunks older than 90 days deleted (D2 follow-up). Upload the sealed chunks, mark what was sent, and never delete anything because of the server. The 2,000-event cap means a phone offline for long loses the oldest events, not the newest.
- **Missing: content events.** Exercise downloaded (id, version, bytes, ms), refused because of `minApi`, failed `loadChecked` (id, version, error codes, never content), manifest signature refused, exercise evicted. Without them, a bad pack is invisible.
- **Missing: the report queue.** `queue.reports.v1` (the student's «signaler» reports and questions, D13 and D19) needs a destination too, with the same rules.

## 9. Updating the code over the air: under study

**What it is.** The JavaScript part of the app (screens, components, engine) is downloaded by the phone and used at its next start, without a store release. Native changes (a native library, a React Native upgrade) still need the store. The tool: **Hot Updater** (open source, MIT, latest v1.1.0); a Supabase version of it exists (`@hot-updater/supabase`).

**Why it matters for exercises:** a new exercise that uses only existing components needs no code (section 6). Only a new component or engine function needs code. Then the choice is a store release (Android: hours; iOS: usually a day of review; many students update late) or an update over the air.

*Review 2026-12-17:* this case is common, not rare. 28 of the 106 method templates serve one exercise only, and the content batches built on new pieces changed 14 to 109 code files each. Without over the air, every such exercise waits for a store release and for the student to update (its card says «Mets à jour l'application», section 6.4). The documentation was not re-read in this review (no network). Over the air does not replace the content API check: a JavaScript update changes `CONTENT_API` as a store release does, and its snapshot is committed the same way.

**What its documentation shows (read 2026-11-23, hot-updater.dev):**
- **Only to compatible apps:** the "fingerprint" mode hashes the native side; an update goes only to app builds with the same hash, and the deploy stops if the native side changed.
- **Step by step:** `deploy -r 10` sends to 10% of phones first; channels (a "beta" channel for the owner's phones); `bundle disable` to stop an update.
- **Signing** (RSA) is available, off by default.
- **Store rules:** its own page says JavaScript updates are not exempt. Apple (guideline 2.5.2) and Google ask that downloaded code does not change what the app is. Fixes and a new component for a new chapter of the same app are the usual use; big new features go through the store.

**What its documentation does not show:** whether a phone goes back by itself to the previous version when a new update crashes at start, and what phones that already installed a bad update do after `bundle disable`. These decide whether it can break the app.

**The test before any decision** (about 2 to 3 days to set up, 1 to 2 days to test, on iOS and Android, on a test build only):
1. Install it, its Supabase part, the fingerprint mode, signing on.
2. Send a normal update: does it arrive, at the next start, on both systems?
3. **Send an update that crashes at start on purpose:** does the phone come back to the working version by itself?
4. Send an update while the native side changed: is it refused?
5. Cut the network during a download: does the app still start on the old version?

If test 3 fails, we do not use it (or we find a tool that does it). Until then, code changes ship as store releases. It can be added in any later store release; nothing in sections 1 to 8 depends on it.

## 10. Order

*Review 2026-12-17: replaced by the new order at the top of this file (content delivery first, steps C1 to C6). The steps below keep their numbers there.*

0. **The owner:** creates the Supabase project (EU region, free plan for building; Pro before real students), a Brevo (or Resend) account for the e-mails and a Sentry account; buys or names the domain for the pseudo logins and the e-mail sender. Shares the project's URL and public key (not the secret key).
1. **Spike, about a day:** `supabase-js` in the app with the MMKV session; anonymous sign-in; an anonymous user turned into a pseudo account (same id); one table read under row-level security; one Edge Function call. On iOS and Android. If something fails, we stop and talk.
2. **Accounts on the real server:** the tables, `check_code`, `redeem`, `claim_device`, the codes script, anonymous guests, e-mail or pseudo (ACCOUNTS_PLAN.md section 9, steps 3 and 4, with section 2 here). The app's `src/account/service.ts` gets a Supabase version next to the fake server.
3. **The phone key + the AI server + the guests' daily cap;** the AI key leaves the app (sections 4 and 5).
4. **Exercises downloaded + the publish command** (section 6).
5. **Progress backup** (section 7) and **events** (section 8).
6. **Sentry, the `config` table, the privacy and deletion pages.**
7. **The over-the-air test** (section 9), when the owner wants it.

Tests at each step, then a pass on the iOS simulator and the owner's Android phone.

## 11. Open questions (default if no answer)

1. **The guest's AI allowance per phone per month?** Default: $0.50 (about 10 to 25 help presses on Sonnet, an estimate), then the prepared help only. *Review 2026-12-17: the app already uses $1 (`GUEST_MONTHLY_USD`, AI_HELP_PLAN question 7); asked again at the top, default $1.*
2. **The guests' total daily cap?** Default: $20 a day.
3. **The domain** for the hidden pseudo logins and the e-mail sender: we must own it, so no mail can ever go elsewhere. Default: a domain the owner owns; he names it.
4. **Over the air (section 9):** run the test now or after launch? Default: after steps 1 to 6. *Review 2026-12-17: proposed default changed to "right after C5", asked again at the top (question 6).*
