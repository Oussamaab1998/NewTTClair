# The backend on Supabase: accounts, the AI server, exercises downloaded, progress backup

Asked by the owner on 2026-11-23: one backend, users, adding chapters without a new version of the app. First written for Firebase; the owner then chose **Supabase** the same day, after a comparison. Decision D112. **Nothing is built.** It builds on `docs/ACCOUNTS_PLAN.md` (codes, the one-phone rule, the screens) and replaces its sections 6 and 7 (the Firebase server).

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

## 3. The tables

Every table has row-level security: a phone reads only its own rows, and only the server writes access, codes, counters and devices.

| Table | What | Who writes |
|---|---|---|
| `profiles` | his class, parents agree, created at | the app (his own row) |
| `access` | plan, valid until, code id | the server only |
| `codes` | hashed code, duration (6 months or 1 year), batch label, used by, used at, revoked | the server and the owner's script; never readable by a phone |
| `devices` | his active phone key | the server only |
| `ai_spend` | spending by month and by day, for an account or a phone key | the server only |
| `exercises` | each exercise: version, classes, the level it needs, its summary, its file | the publish command |
| `config` | open exercises by class, minimum app version, switches (backup on/off, guest AI on/off) | the owner |
| `progress`, `student_state` | the backup (section 7) | the app (his own rows) |

`check_code` is a database function: exists, unused, not expired, 5 wrong tries an hour per phone key. Codes are stored hashed. **Making codes:** a script on the owner's computer (the secret server key stays there, never in the repo) takes how many, the duration and the label, writes the hashed codes and prints the codes. The owner sees the batches and who used them in Studio.

## 4. Limits per account and per phone

**The problem today:** the AI ledgers (`ai.month.v1`, `ai.day.v1`, `teacher.spend.v1`, `hybrid.spend.v1`) and the device id (`device.v1`, a random id) live in MMKV. Deleting the app, or clearing its data, wipes them: a fresh allowance.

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

## 6. Exercises downloaded, not built in

**Why:** today 9 exercises weigh 5.2 MB. A new one (exercise, errors, maps, help) is about 0.8 MB, 70 KB compressed. The launch bar (about 2,500 exercises) is about 2 GB: it cannot be inside the app.

**What the phone does:**
- **At start:** it reads **the list of his class** from the `exercises` table (chapters, names, versions, the summaries the home reads today from `catalogIndex.generated.json`). Small.
- **When he opens an exercise:** it downloads that exercise from Storage (about 70 KB, about a second) and keeps it. Next time it opens at once. It can fetch the next exercise of the chapter in the background.
- **When we fix an exercise:** its version goes up in the table; only that exercise is downloaded again.
- **When he changes class:** only the list changes. His progress is kept by exercise, not by class. An exercise shared by two sections is not downloaded twice.
- **Space:** past about 150 MB, the app deletes the downloaded exercises opened longest ago. They can be downloaded again. **Progress is never deleted.**
- **Built into the app:** the 3 open exercises of each class, so the first launch works at once.

**Files, not MMKV.** MMKV is for small things and keeps its content loaded together. Each exercise is saved as its own file in the app's private folder and read only when opened. React Native cannot write files by itself: a small file library is added once (its choice is a step of its own: maintained, New Architecture, Android and iOS).

**Storage rules:** the `exercises` bucket is private. An open exercise can be read by anyone signed in (guests too); the others need a valid access row.

**Safety:**
- Every downloaded exercise goes through the same checks as today (`loadChecked`: schema, engine values, walk-throughs). One that fails is not used; the old copy stays, or the exercise shows «Bientôt» (CLAUDE.md rule 4: never crash).
- **A component level.** The app knows which components and engine functions it has (a number, raised when we add one). Each exercise says the level it needs. An exercise above the phone's level shows «Mets à jour l'application» instead of opening. The `config` table can also ask for a minimum app version.

**On our side:**
- `npm run publish:exercise -- <id>` (and `publish:chapter`): runs `check:exercise`, builds the exercise's file (exercise, errors, maps, help, tutor notes, summary), compresses it, uploads it, writes its row in `exercises`.
- The tutor notes move from TypeScript (`src/ai/packs/notes.ts`, 1,515 lines) to JSON, so they travel with the exercise.
- `CATALOG`, `catalogIndex.generated.json` and `curriculumMap.json` become what the phone downloads; the build keeps a copy for the open exercises and the tests.
- Build the components the chapters need **before** launch (`COMPONENTS_NEEDED.md`), so most new exercises after launch are content only.

## 7. Progress backup, built so it cannot break the app

**What is backed up:** for each exercise, his record and where he stopped (`hybrid.record.v1.*`, `hybrid.resume.v1.*`, `ai.carried.v1.*`); «Mes erreurs» (`mistakes.v1`); «Formules» (`formulas.v1`, `formulas.feed.v1`); what the AI knows of him (`ai.profile.v1`); his class and onboarding (`student.class.v1`, `onboarding.v1`); his active days (`home.activeDays.v1`). Not the AI ledgers (on the server now, section 4) and not the event log (section 8).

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

## 9. Updating the code over the air: under study

**What it is.** The JavaScript part of the app (screens, components, engine) is downloaded by the phone and used at its next start, without a store release. Native changes (a native library, a React Native upgrade) still need the store. The tool: **Hot Updater** (open source, MIT, latest v1.1.0); a Supabase version of it exists (`@hot-updater/supabase`).

**Why it matters for exercises:** a new exercise that uses only existing components needs no code (section 6). Only a new component or engine function needs code. Then the choice is a store release (Android: hours; iOS: usually a day of review; many students update late) or an update over the air.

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

1. **The guest's AI allowance per phone per month?** Default: $0.50 (about 10 to 25 help presses on Sonnet, an estimate), then the prepared help only.
2. **The guests' total daily cap?** Default: $20 a day.
3. **The domain** for the hidden pseudo logins and the e-mail sender: we must own it, so no mail can ever go elsewhere. Default: a domain the owner owns; he names it.
4. **Over the air (section 9):** run the test now or after launch? Default: after steps 1 to 6.
