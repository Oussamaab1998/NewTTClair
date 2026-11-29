# Accounts, 3 open exercises and the activation code: design

Asked by the owner on 2026-11-19. He answered the first draft's questions the same day; his decisions are below. Mockups: row 6 of the canvas «TTeClair lesson mockups». **Nothing is built.**

**Changed on 2026-11-23 (D112, `docs/BACKEND_PLAN.md`):** the server is **Supabase**, not Firebase, so sections 6 and 7 are replaced by BACKEND_PLAN.md. The login at the code is an e-mail **or a pseudo** (no phone number). Codes last 6 months or 1 year from activation (not until 31 July), sent by e-mail after a transfer (see the launch plan). The rest of this design stands.

## The owner's decisions (2026-11-19)

1. **Sign in** with an e-mail **or** a phone number, and a password.
2. **No account needed to start.** He uses the app as a guest. An account is needed to keep his data online and comes with the code: the code and the account go together.
3. **3 open exercises:** the first 3 of his class, on a list on the server.
4. **A code opens everything until 31 July** of the school year.
5. **One phone at a time per account.** Progress stays on the phone (MMKV), as today. Copying it to the account is for later.
6. **Codes are for individuals,** handed out by local bookshops. **The app never talks about buying:** no price, no «acheter», no «payer», no shop, no link to get a code.
7. **Server: Firebase** (his choice, after the comparison in section 6). Its three workarounds are in section 7.
8. **Minors:** a box «Mes parents sont d'accord» on the account form, until legal advice.

## 1. What the student lives

1. **First launch.** The welcome pages, then «Commencer» (6a). He picks his class (as today) and lands on the home as a guest: 3 exercises open, the others with a lock (6b).
2. **«J'ai un code»** (on the home, on a lock, or in the profile) opens the code sheet (6c). He types `K7QM-4XPR`.
3. **The code is good.** «Crée ton compte pour garder ton accès» (6d): e-mail or phone, a password, «Mes parents sont d'accord».
4. **Done.** «Ton compte est activé», everything open until 31 July (6e).
5. **Another phone, or the app reinstalled.** «Se connecter» (6f) brings his class and his access back.
   - If the account is open on another phone: «Ton compte est ouvert sur un autre téléphone. Si tu continues ici, il se ferme là-bas.»
6. **Profile.**
   - As a guest (6g): «J'ai un code», «Se connecter», his class, «Mes erreurs».
   - With an account (6h): his access and its date, his class, «Mes erreurs», «Se déconnecter», «Supprimer mon compte».

## 2. The account

- **E-mail or phone, and a password.** A switch at the top of the form.
  - A phone number is the Tunisian `+216` and 8 digits.
- **«Mot de passe oublié»:**
  - with an e-mail, a reset e-mail;
  - with a phone, v1 is «Écris à l'équipe» (a contact page), because an SMS code costs money for each message. SMS reset later if wanted.
- **Collected:** the e-mail or the phone, the password, the class, «Mes parents sont d'accord». A first name is not asked.
  - Nothing personal is ever sent to the AI. The tutor keeps working with skills and lines only (CLAUDE.md rule 8).
- **One phone at a time.** The account keeps the id of its active phone. Signing in on another phone shows the warning (1.5); continuing closes the session on the first phone. His progress stays on each phone (MMKV); only the class and the access follow the account.
- **«Supprimer mon compte»** deletes the account and frees nothing: a used code stays used. Apple and Google both ask for this in apps where an account can be created.
- **Minors:** «Mes parents sont d'accord» on the account form. The age of digital consent in Tunisia, who must consent, and where the data may be stored are still OPEN (PILOT_CONSENT.md, OPEN 1).

## 3. The 3 open exercises

- **The list is on the server** (`open_exercises`, by class): the first 3 of his class. If his class has fewer, the bac exercises of the nearest section fill the 3. The owner changes it without a new version of the app.
- **A guest's list is kept on the phone** for offline use, and refreshed when the network is there. The first launch needs the network once.
- **A locked exercise** is visible with a lock (shape and word). A tap opens the code sheet. Its exam paper can be read; the lesson does not open.
- **Stays open everywhere:** the warm-up of an open exercise, «Mes erreurs», the teacher on an open exercise.
- **The AI server** checks the access before each call (D4): no AI call on a locked exercise, a daily allowance per access.

## 4. The activation code

- **Format:** 8 characters in two groups, `K7QM-4XPR`, from letters and digits that cannot be confused (no 0/O, no 1/I/L).
  - The field adds the dash, takes lower case, and reads a pasted code with spaces.
- **Checked on the server only,** in two steps:
  1. «Is this code good?» (it exists, is unused, has not expired). It is not used yet.
  2. After the account is created, the code is tied to that account in one step that cannot be done twice.

  Codes are stored hashed; 5 wrong tries in an hour make the field wait.
- **What a code holds:**
  - everything open;
  - its end date (31 July of the school year);
  - a batch label for the owner (for example «Librairie X, Sfax, lot 3»). The app never shows the label.
- **Making codes:** the owner makes a batch (how many, end date, label), prints or sends them to the bookshops. With a script on his computer (section 7); a small admin page later if needed.
- **Messages:**
  - «Ce code n'existe pas. Vérifie les lettres.»
  - «Ce code est déjà utilisé.»
  - «Ce code a expiré.»
  - «Trop d'essais. Réessaie dans une heure.»
- **At the end date** the account goes back to the 3 open exercises. His progress stays.

## 5. What the app never says

No price, no «acheter», «payer», «prix», «abonnement», «librairie», «bibliothèque», no link or contact that leads to getting a code. The code is only «un code d'activation» that he has. A test will scan the app's words (fr and ar-TN) for these, as the help's banned words are scanned today.

**Not legal advice:** Apple's rule (App Store Review Guidelines 3.1.1) is about the way content is unlocked, not only about the words. An app that opens its own exercises with codes sold outside the stores can still be refused at review. Keeping the app silent about buying is necessary, but it may not be enough. The risk is lower on Google Play and on the APK.

## 6. Firebase or Supabase: Firebase (replaced: Supabase, D112)

**Replaced on 2026-11-23:** the owner chose Supabase after a second comparison; the server is now described in `docs/BACKEND_PLAN.md`. Sections 6 and 7 below are kept as the history of the Firebase choice.

Both could do the job. Supabase had phone + password, the code check and «one phone at a time» built in. The owner chose **Firebase** (2026-11-19): it is well known, its free quotas for accounts and the database are large, and push notifications, crash reports and analytics can come later in the same place. The three things Supabase had built in are done as below.

## 7. The server, with Firebase

Everything in an EU region (`europe-west1`). Whether Tunisian rules ask for something else is OPEN (legal advice).

**Firebase Authentication, e-mail and password provider only.**
- An **e-mail account** is a plain Firebase account; «Mot de passe oublié» sends Firebase's reset e-mail.
- A **phone account** (workaround 1): Firebase has no phone + password sign-in (its phone sign-in is an SMS code, paid per message). So the phone is turned into a login that looks like an e-mail and is never shown: `21698123456@tel.tteclair.app`, with his password. The app shows only «+216 98 123 456».
  - Its password is reset by the team: an admin script, after «Écris à l'équipe».

**Firestore.** The app can only read its own documents; only the Cloud Functions write access and codes (security rules).

| Collection | What | Who writes |
|---|---|---|
| `profiles/{uid}` | year, section, parents agree, active device id, created at | the app (its own; not the device id) |
| `access/{uid}` | plan (`open` / `full`), valid until, code id | Cloud Functions only |
| `codes/{hash}` | batch label, valid until, used by, used at, revoked | Cloud Functions and the admin script only; never readable by the app |
| `config/open_exercises` | exercise ids by class | the owner (console) |

**Cloud Functions** (workaround 2: the code is checked on a server; this needs the **Blaze plan**, pay as you go with a card; its free monthly quotas cover a small launch; check the current prices):
- `checkCode(code)`: exists, unused, not expired. It does not use the code; 5 wrong tries an hour per phone.
- `redeemCode(code)`: in one transaction, marks the code used by this account and writes `access`. It also puts the access in the account's token (custom claims: plan and end date), so the AI proxy reads it without a database call.
- `claimDevice(deviceId)` (workaround 3, one phone at a time):
  - makes this phone the active one;
  - cuts the other phones' sessions (revokes the old tokens);
  - puts the device id in the token.

  On the other phone, the app sees at its next start (or when it comes back to the front) that it is not the active phone any more and signs out.
- **When an account is deleted:** a function removes its profile and access. A used code stays used.

**Making codes:** a script on the owner's computer (the Firebase admin key stays there, never in the repo). The owner gives the number, the end date and the batch label; the script writes the hashed codes to `codes` and prints the codes for the bookshops. The console shows the batches.

**In the app:** the Firebase JavaScript SDK (no native module, simpler with the new architecture of React Native 0.88), its session kept with an MMKV adapter. The Firebase web configuration is not a secret (it names the project), unlike an AI key (CLAUDE.md rule 3 is about those).

**The AI proxy (D4)** checks the Firebase token (Google's public keys), its plan and end date, and that the device id sent with the call is the active one.

**What the owner sets up (I cannot do it for him):**
1. Create the Firebase project, EU region.
2. Turn on e-mail/password sign-in.
3. Move it to the Blaze plan (a card).
4. Create the app entries (iOS, Android) and share the web configuration.
5. Keep the admin key on his computer, for the codes script.

## 8. In the app

| Place | Change |
|---|---|
| Onboarding | After the welcome pages: «Commencer» (guest) or «Se connecter». Then the class picker, as today. |
| New screens | The code sheet; «Crée ton compte» after a good code (e-mail or phone); Se connecter (with the other-phone warning); Mot de passe oublié; Compte activé; Profil (guest and account). |
| Home | The profile button; the line «3 exercices ouverts sur 4» with «J'ai un code»; a lock on closed exercises. |
| Lists (picker, chapters) | The lock; a tap opens the code sheet. |
| Lesson | A closed exercise does not open (its paper can be read). |
| `src/account/` | The session (its token in the phone's secure storage: a new native library, its own decision), the access kept for offline use, `isOpen(exerciseId)`. Debug launch arguments open everything. |
| Events | `account` (created, signed in, signed out, deleted, device claimed), `code` (checked, accepted, refused with its reason). Never the code, the e-mail or the phone. |

## Progress

- **Step 1, the app on the fake server (2026-11-19, uncommitted):**
  - the core in `src/account/` (code shape, e-mail or phone, the service interface, the fake server with its rules, the phone's state, «isOpen» with the first 3 of his class, `AccountProvider` and its `account`/`code` events);
  - the lock wired in `LessonScreen` (one guard for every way into a lesson), the home's strip and profile button, locks in the picker and the chapters, «Se connecter» on the onboarding's class page, the no-buying-words test;
  - the screens in `src/app/screens/account/`.

  The lock is on in debug builds only (the fake server must not ship); release builds stay all open until Firebase. Dev arguments: `-devAccount guest|full|reset`, `-devAccountScreen code|create|signin|forgot|profile`. Screenshot runs on a locked exercise need `-devAccount full`.

## 9. Order

The app side can start before the Firebase project exists. Every call to the server goes through one interface (`src/account/service.ts`), with a fake server in memory for tests and the simulator. Firebase plugs in when the project is ready.

1. **The app, on the fake server:** the guest's open list, the locks, the code sheet, «Crée ton compte», «Compte activé», the profile (guest and account), the word scan (section 5).
2. **The owner sets up Firebase** (section 7, his list).
3. **Firebase:** the rules, the three functions, the codes script; the app's service on the real server.
4. **Signing in and the one-phone rule** on two simulators.
5. **The AI proxy** checks the token.
6. **Tests** at each step, then a pass on iOS and on the owner's Android phone.
