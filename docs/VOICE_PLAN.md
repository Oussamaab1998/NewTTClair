# Voice, version 1: « Dis ta ligne » (plan)

Status: version 1 built 2026-11-21, not committed.
- iOS is checked on the simulator, with Apple's server standing in for on-device French.
- Android was rewritten to match iOS on 2026-11-22. Its Kotlin compiles (`./gradlew :app:compileDebugKotlin`, no APK). It has not run on a phone yet. Owner: "let's go to voice and do it the best way we can".

Mockups: canvas boards 2a « Dis ta ligne » and 2b « C'est ça ? » (https://claude.ai/artifact/Re16Na3JfF8D4nrBGbYeDZ). The research is on board 4b and in `docs/WRITING_KEYPAD_PLAN.md`.

## What the student does
1. On a line with x, he taps the mic beside the line (or holds it while he speaks).
2. He reads his line as at the board: « e puissance x sur un plus e puissance deux x ». While he speaks he sees the words and a level bar.
3. **« C'est ça ? »** shows 1 to 3 written versions of what he said.
   - Where it is ambiguous, there is more than one: « + 1 » on top or beside, an exponent that stops or goes on.
   - He taps one, and it goes into his line at the cursor.
   - « Redire » listens again. « Clavier » closes the panel.
4. Nothing is judged before « Valider ». Then the engine checks the line exactly like a typed one.

## Rules
- **The voice proposes, the engine decides.** No candidate is ever marked right or wrong before « Valider » (hard rule 1).
- **On the phone only.** We ask the recognizer for on-device recognition. If the phone cannot do it in French, the mic does not show, so no audio leaves the phone. We record nothing: we keep the transcript in the line's key trace (`voice:`), not the audio. The minors' data question stays open for version 2, which needs a server.
- **The exercise's own words as hints.** The recognizer gets the maths words (puissance, sur, racine, fin de la puissance…) and the statement's pieces said aloud (« e puissance deux x », « un plus e puissance deux x »).
- **A few fixed words** remove the ambiguity, and the help text teaches them:
  - « sur » (divided by);
  - « puissance », and « au carré » / « au cube »;
  - « fin de la puissance »;
  - « ouvre / ferme la parenthèse »;
  - « racine de », « ln de », « valeur absolue de ».
- **Lines with x only for now** (analyse), the same lines that have the dock. Probability lines can follow: their numbers and « fois » work the same way.

## Pieces
1. **`src/voice/spokenMath.ts` (pure).** French speech to candidate expressions.
   - It reads words and symbols (« plus » and « + », « deux » and « 2 »).
   - At each ambiguous point it tries the short and the long reading (an exponent, a fraction's top and bottom, a function's argument).
   - It parses each reading with the safe parser and keeps the ones with different values (checked on samples).
   - It ranks them: the explicit closers first, then the pieces the statement and his lines contain, then the simplest. At most 3.
   - `speak(nodes)` gives the French for the hints.
2. **Native module `SpeechLine`** (Turbo Native Module, app-level codegen `TteclairSpecs`).
   - Methods: `availability(locale)`, `requestPermission()`, `start({ locale, hints, onDeviceOnly, audioFile })`, `stop()`, `cancel()`.
   - Events: `onReady`, `onResult { transcripts, final }`, `onLevel`, `onError`, `onEnd`, `onDownload`.
   - `onReady`: the recognizer hears from now on. Until then the panel says « Un instant… » and « Parle quand tu vois « Je t'écoute ». » (with a spinner); the first words heard count as ready too. Android sends it at `onReadyForSpeech`, once per listening. iOS sends it as soon as the task starts: its microphone buffers go to the request from the start, so nothing is lost there.
   - iOS: `SFSpeechRecognizer` (fr-FR, `requiresOnDeviceRecognition`, `contextualStrings`, up to 3 transcriptions). `audioFile` transcribes a file instead of the mic, for the simulator checks: `say -v Thomas` makes the files.
   - Android: `SpeechRecognizer`, in `android/app/src/main/java/com/newttclair/speech/`. It does what the iOS module does:
     - **On the device only.** It uses the on-device recognizer (Android 12+). On Android 13+ the mic shows only once French is installed for it (`checkRecognitionSupport`). Android 12 cannot tell in advance: a listening without French says so (`no_on_device`), and the mic hides from then on.
     - **Through pauses until « J'ai fini ».** Android stops by itself after a short silence. On Android 13+ a segmented session goes on across pauses. Otherwise, or when a recognizer ignores it, it listens again and keeps the words before (as iOS does after a pause). At most a minute, like iOS; a stop that gets no answer ends after 3 s with the words so far.
     - The exercise's words as `EXTRA_BIASING_STRINGS`, and offensive words masked (Android 13+). 3 results, partial results.
     - The level is sent at most 10 times a second (cheap phones).
     - Errors: silence and « nothing understood » make it listen again; a busy recognizer is created again; the words heard before an error are kept.
     - The microphone permission is asked from JS (`PermissionsAndroid`); `requestPermission` only reports it.
     - Debug builds log the final words: `adb logcat -s SpeechLine`.
     - The dev flags (`-devVoice`, `-devVoiceFile`) are iOS only (`Settings`). An Android emulator can use the computer's microphone.
     - **French download (owner, 2026-11-22).** When the on-device recognizer can download French but has not (Android 13+, `checkRecognitionSupport`), the mic still shows.
       - Tapping it opens a popup in the voice panel: « La voix a besoin du français », with « Télécharger » or « Plus tard ».
       - « Télécharger » calls `triggerModelDownload`. Android 14+ reports progress (« Téléchargement du français… 40 % ») and the end; then « Le français est prêt » with « Dire ma ligne ».
       - If the phone waits for Wi-Fi, it says so. Android 13 gives no news after the start (« Réessaie le micro dans quelques minutes »). A failure offers « Réessayer ».
       - iOS has no such API; there `downloadable` is always false.
       - Seen on the Android 16 emulator (2026-11-22):
         - An on-device recognizer is there (Android System Intelligence), but nothing is installed for it. `fr-FR` is downloadable.
         - « Télécharger » then shows **Android's own confirmation**: « Download Français (France) update… (56.96 MB) », with Cancel / Download. The download took about 30 s, then « Le français est prêt » and « Dire ma ligne ».
         - A first try ended in an error (code 5) after the confirmation was touched. Our panel showed « Réessayer », and the retry worked.
         - The microphone permission dialog, « Je t'écoute » and listening again after silence (code 7) all work.
         - The emulator could not open the Mac's microphone (« coreaudio: Could not initialize record »): macOS has not given it microphone access. So the words were tested with recordings (below).
     - **Recordings in debug builds** (`-e devVoiceFile`, like iOS `-devVoiceFile`):
       ```
       adb push t1.wav /sdcard/Android/data/com.newttclair/files/voice/
       adb shell am start -n com.newttclair/.MainActivity -e devVoiceFile t1.wav,t2.wav
       ```
       - The files are 16-bit PCM WAV (`afconvert -f WAVE -d LEI16@16000 -c 1 a.aiff a.wav`), on Android 13+ (`EXTRA_AUDIO_SOURCE`).
       - Each listening reads the next file at its real speed, from the moment the recognizer is ready, then stops as if « J'ai fini » was tapped.
     - **Results on the emulator (2026-11-22)**, with the same 8 Thomas lines, « x plus deux sur quatre » and the pause line:
       - Google's on-device French heard far more than Apple's server did. The reader then puts the intended line first for 9 of 10 and offers it for 10 of 10. The tenth is « x plus deux sur quatre », where x + 2/4 comes first on purpose.
       - The line said in 3 pieces with 2.5 s pauses came back whole, in one result.
       - Pick, « Valider » and the engine's note all work on Android.
     - **Fixed by these runs:**
       - `EXTRA_SPEECH_INPUT_MINIMUM_LENGTH_MILLIS` must be an Int. Google's recognizer ignored our Long, and with it the whole segmented session (« ignoring EXTRA_SEGMENTED_SESSION » in its log).
       - « foie » / « foi » (a spoken « x »), « exponentiel » without « -le », and « moins de x » (= « moins deux x ») are now read.
     - **Cold start (fixed 2026-11-22, owner: "Yes, add it").** The first listening after the phone starts can wait seconds for the recognizer (8 s on the emulator; then 10 to 40 ms). Words said before it was ready were lost, while the panel already said « Je t'écoute ». Now it says « Un instant… » until `onReady`.
       - Checked on the emulator: the event arrives and the panel turns to « Je t'écoute » before the first words. The slow start could not be made again: after stopping the recognizer, and after restarting the emulator, it was ready in 84 ms and 19 ms. The 8 s came on the first listening after the French download. The waiting panel itself is covered by the screen tests (`VoiceFlow.test.tsx`).
3. **`src/voice/speech.ts`.** The interface the screens use: the native module, or a fake in tests.
4. **The Worksheet.** The mic button beside the line, the listening panel (2a) and « C'est ça ? » (2b) in place of the chips and keys, with i18n in French.
5. **Trace.** `heard:<words>`, `voice_pick:<n>`, and `voice:<expr>` for what went in. These are recorded with the line; the board still keeps no event log.
   - `heard` keeps only the words the reader understood, with «…» for the rest. A recognizer's guess can be any word, even a rude one: the child never sees it, and the trace never keeps it (`cleanHeard`).

## Checks
- Unit tests of the grammar on a corpus of lines from ex4 A1 to A3, ln, √, |x|, and recognizer spellings (« E », « 2X », « + »).
- Screen tests with a fake recognizer.
- iOS simulator: real recognition of `say` audio files, one per corpus line, counting how many come out right first.
- Android: written alongside, compiled and tried on a phone only when the owner asks for an APK.

## Built and measured (2026-11-21)

**End to end on the iOS simulator** (iPhone 17 Pro, ex4 A1):
- mic, permission dialog, listening panel, recognition, « C'est ça ? », the chosen line in the field, « Valider », and the engine's note on it.
- The simulator has no French on the device, so these runs use `-devVoice server`. A real iPhone with French on the device has not been tried yet.

**Fixes from the runs:**
- **Pauses.** On iOS 17+ the recognizer starts a new utterance after a pause and drops the words before it.
  - The module keeps the earlier utterances and puts them back in front.
  - A new utterance is one that starts after the last one ended, or after the recognizer's « utterance closed » mark.
  - A result that repeats the words already kept is not doubled (the first version printed the line twice).
  - Checked: a line said in three pieces with 2.5 s pauses came back whole, once.
- **Sound-alikes.** « e puissance x » came back as « deux puissance six ».
  - « six » may be read as x, and « deux » / « huit » just before « puissance » as e. Each swap costs a little, so the swap wins only when the reading matches the pieces of his exercise (e^x, 1 + e^{2x}).
  - Without the exercise, « deux puissance six » stays 2^6.
- **Repairs.**
  - « puissance » with nothing before it gets an e.
  - A « fois » with nothing after it to multiply is x (« racine de fois plus un »).
  - « Rêve de moins X égal … » is a misheard « f de … » label.
  - « exponentielle de moins x » takes the signed factor.
  - A long argument may stop at « fois » (√(x+1)·x²).
  - « dos » is 2.
- **« sur » after a sum** (the owner's try, 2026-11-22: « x plus deux sur quatre » gave only x + 2/4).
  - « sur » still takes the term before it first, like the fraction key.
  - The whole sum before it is now the second reading, (x+2)/4. It comes first when his exercise contains it.

**Synthetic voices are a poor stand-in for a student.**
- The macOS voices drop or mangle the short letters.
  - « Jacques » got 1 line of 6 right.
  - « Thomas » got 1 of 8 exactly, but the words were close enough that the reader now puts the intended line first for 6 of 8 and offers it for 7. The miss is a « un » the recognizer dropped.
- The real measure is still to come: real students' voices on a real iPhone, with French on the device.

## Questions for the owner (each has a default)
1. **If a phone can't recognize French on the device:** hide the mic, or let Apple's or Google's server do it? *Default: hide it (nothing leaves the phone).*
2. **Probability lines:** voice there too once analyse works? *Default: yes, as a next step.*
3. **A real-voice test:** 2 or 3 students read 10 lines each on a real iPhone (on-device French); we count the lines right first and offered. *Default: yes, at the next student session.*
4. **Android:** try voice on a phone with the next APK. *Default: only when you ask for it.*
5. ~~Android phones without French « offline »~~ — **decided by the owner (2026-11-22):** "when a phone dont have it we need to give him popup when try to use the mic to ask him to download it". Built: see « French download » above. Android 11 and older still get no mic (no on-device recognizer at all).
