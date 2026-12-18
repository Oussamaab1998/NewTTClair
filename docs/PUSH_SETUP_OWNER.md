# Notifications: what only you can do (about 30 minutes)

Written 2026-12-18 for the push notifications (docs/PUSH_PLAN.md). The code is being
built meanwhile; it works without these steps (no push is sent) and starts sending as
soon as they are done. **Never paste a key or the content of a key file in a chat.**

The app ids (checked in the native projects): **iOS `app.mathclair`**, **Android
`app.mathclair`**. (Debug builds on the Mac simulators keep the old id
`org.reactjs.native.example.NewTTClair`; they do not need Firebase.)

## A. Firebase project (free, «Spark» plan)

1. Go to https://console.firebase.google.com → **Add project** → name `MathClair`.
   Google Analytics: **off** (we have our own events; less data on minors).
2. In the project: **Add app → iOS**. Bundle ID: `app.mathclair`. Nickname: MathClair
   iOS. App Store ID: leave empty. → **Download `GoogleService-Info.plist`**.
   Skip the next steps of the wizard (SDK, code): I do them.
3. **Add app → Android**. Package name: `app.mathclair`. Nickname: MathClair Android.
   SHA-1: leave empty. → **Download `google-services.json`**. Skip the rest.
4. Put the two files here (exact names, no « (1) » in the name):
   - `ios/NewTTClair/GoogleService-Info.plist`
   - `android/app/google-services.json`

   These two files are **not secrets** (they only say which Firebase project the app
   belongs to; they are inside every app on the store anyway). **Default: I commit
   them** so every build has them. Tell me if you prefer them kept out of git.

## B. Apple push key (.p8), once for all your apps

5. https://developer.apple.com/account → **Certificates, IDs & Profiles → Identifiers**
   → `app.mathclair` (if it is not in the list: **+** → App IDs → App → Explicit
   `app.mathclair`, description MathClair). Tick **Push Notifications** → **Save**.
6. **Keys → +** → name `MathClair push` → tick **Apple Push Notifications service
   (APNs)** → Continue → Register → **Download** (Apple lets you download it only
   once; keep it in a safe place, not in the project folder). Note the **Key ID**
   (10 characters) and your **Team ID** (top right of the page).
7. Back in Firebase: **Project settings (gear) → Cloud Messaging → Apple app
   configuration → APNs Authentication Key → Upload**: the .p8 file, the Key ID, the
   Team ID.

## C. The server key into Supabase (the real secret)

8. Firebase: **Project settings → Service accounts → Generate new private key** →
   Generate. A `.json` file downloads. **This one is a secret.**
9. Supabase: https://supabase.com/dashboard/project/erxzwnepinaynqsugwpw/functions/secrets
   → **Add new secret**:
   - Name: `FCM_SERVICE_ACCOUNT`
   - Value: open the .json file in TextEdit, select all, copy, paste the whole text.
   → Save.
10. **Delete the downloaded .json file** (Downloads and the Trash). Never put it in the
    project folder, a mail or a chat. If it ever leaks: Firebase → Service accounts →
    delete that key and make a new one (step 8-9 again).

## D. Your test phone (for «M'envoyer un essai»)

11. Once I send you a new APK: install it on your phone, sign in with **your own
    account**, finish one exercise, and say yes to notifications.
12. Then tell me «my phone is ready»: I give you one line to run in Supabase's SQL
    Editor that marks your account as the test phone (no key needed).

## When it is done

Just tell me «Firebase done» (steps A-C). I then check, without reading any key, that
the secret exists and that a test push reaches the simulator / your phone.
