# Performance and launch time

Audit of 2026-11-22 (owner: "enhance the performance as much as we can for Android and iOS, and the launching time"). Measured on the Mac (Node, JIT off as the closest stand-in for Hermes, which has no JIT) and from the release APK; **not measured on a phone yet**.

## Done

### 1. The exercises load when opened, not at launch

**Before:** `src/app/exercises.ts` built `CATALOG` when it was first imported: the zod schema, the engine values, the method expansion and the walk-through check of **every** exercise. The home reads `CATALOG` on its first render, so all of it ran before the first frame. Node, JIT off: about 860 ms for the 7 exercises (the 3ème files 170 to 235 ms each), and it grew with each exercise.

**Now:**
- Each catalog entry loads its JSON (a `require` inside a function, so Metro runs the JSON module only then) and checks it the first time its `result` or `raw` is read; the result is kept.
- The screens that list every exercise read its **summary** instead (`src/app/catalogSummary.ts`): title, subject, section, number, parts, warm-up, paper, paper labels. The summaries are written to `src/app/catalogIndex.generated.json` (4 KB) by `npm run catalog:index`; `npm run new-exercise -- <id> --register` runs it.
- Readers moved to the summary: the home (its data, its hero card), `findPart`, `allParts`, `partLabel`, the chapters' data, the account's default open exercises and counts, the exercise title of the account screens.
- Guards: `src/app/catalogSummary.test.ts` fails when the file no longer matches the content (each exercise's summary is recomputed from its loaded content) and checks that the lists do not load an entry; `src/app/screens/home/HomeScreen.launch.test.tsx` renders the home and fails if any exercise is loaded; `npm run check:exercise` stage 4 has a row for the summary.
- An exercise missing from the summary file still works: its summary is computed from its loaded content (slower, never wrong).

**Measured:** see "Numbers" below.

**Still loads every exercise it shows:** the exercise list (`ExercisePicker`) and a chapter's screen (`ChapterScreen`) read each card's statement, chips and resume point from the loaded exercise. With 7 exercises that is the old cost when the list opens; with 20 per chapter it will be seconds on a cheap phone. Next step: put the card's fields in the summary too.

## Not done yet, by priority

| # | What | Why | Status |
|---|---|---|---|
| 2 | Start screen (iOS LaunchScreen still says «NewTTClair / Powered by React Native» on white; Android has no splash) on the paper colour with the logo, plus its animation | The first frame looks instant when the splash matches it | **Waits for the branding and market work** (owner, 2026-11-22) |
| 3 | Remove Reanimated + worklets | Unused today, but gesture-handler `require`s them at load: 644 KB of JS and a second JS runtime at launch, about 2.9 MB of native code per ABI on Android | **Kept**: the start-screen animation may use it. Decide with item 2 |
| 4 | Android R8 + resource shrinking (`enableProguardInReleaseBuilds = false` today) | 12.9 MB of dex uncompressed; less to load at start | Needs a full test pass on a phone |
| 5 | Android: one APK per ABI, or an AAB on the Play Store | The APK carries arm64 and armv7: 47.6 MB, about 14 MB of it the ABI the phone does not use | Before the store release |
| 6 | The home reads a small summary of progress instead of every saved event (up to 2,000 JSON lines, `readHome`) | Grows with use | To do |
| 7 | Content out of the JS bundle (download per chapter) | About 0.45 MB per exercise (JSON + help) is in the bundle; the launch plan's hundreds of exercises would make the app 100 MB+ | Before the content grows |
| 8 | KaTeX + WebView only serve the dev Bidi screen | 428 KB of JS and the WebView module, if the native renderer wins (D1) | With D1 |
| 9 | App-specific Android baseline profile | The APK ships a 2.4 KB profile from libraries only; RN starts mostly in C++ and JS, so the gain is smaller | Later |

Already fine: Hermes and the New Architecture on both platforms; fonts about 6 ms (October); the formula feed list is windowed (`windowSize` 3); i18n init is synchronous and small; the AI model check runs in the background; the demo screens are in the bundle but never run unless dev mode is on.

## Numbers

| Measure | Before | After |
|---|---|---|
| Checking the 7 exercises (zod, engine, method steps, walk-throughs), Node, JIT off, warm | about 860 ms, before the first frame | 0 at launch; one exercise when it opens (45 to 235 ms on the Mac, JIT off) |
| Launch path in Node, JIT off: require the catalog, build the home data, part labels, `findPart` (5 interleaved runs, same load) | 1,489 to 1,918 ms | 490 to 623 ms (what is left is mostly Node compiling the TypeScript modules; the app ships bytecode) |
| What the catalog module requires at load, in the release bundle (checked in the minified Metro output) | the 14 exercise JSON modules, the loader, the schema | only `catalogIndex.generated.json` (4 KB); the JSON, the loader and the schema are required inside the functions that run on open |
| Release APK (universal arm64 + armv7) | 47.6 MB: arm64 libs 20.0, armv7 libs 13.8, dex 12.9, Hermes bundle 7.6, fonts 0.9 | unchanged |

The time on a phone is not measured: Hermes has no JIT and a cheap Android CPU is several times slower than the Mac, so the saving there should be larger than the Mac's ~1 s, but that is an estimate.

## How to measure on a phone (next)

- Android, cold start: `adb shell am force-stop com.newttclair`, then `adb shell am start -W -n com.newttclair/.MainActivity`; read `TotalTime`; 10 runs, median; on a release APK.
- iOS: a temporary probe in `index.js` as in docs/PROGRESS.md (D0, Release build, 10 warm runs).
- Inside the app: `src/perf/probe.ts` (render counts and commit times, dev builds).
