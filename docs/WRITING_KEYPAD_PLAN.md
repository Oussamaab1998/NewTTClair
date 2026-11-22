# Writing in analyse: the keypad and the sheet (plan)

Status: built on 2026-11-21 (D97), uncommitted; see "Built" at the end. Plan written the same day. The owner picked this idea from the writing canvas: https://claude.ai/artifact/Re16Na3JfF8D4nrBGbYeDZ (boards 1a « La copie » and 1b « Clavier analyse »). The other ideas on the canvas each get their own plan later: transform the line (1c), voice (row 2) and the photo of the paper (3a).

## Where writing happens today
- Every line on the board goes through the **Worksheet** (`src/lesson/worksheet/Worksheet.tsx`). The path is `HybridLessonScreen` → `StepCard` / `SoloSheet` → `LineEntry` → `Worksheet`. The Formules drills (`DrillSession`, with `letters="x"`) and the warm-up also use it.
- The Worksheet draws everything inside the board's scroll: the prompt, his page, the line, the tiles, the pad and a full-width « Valider ».
- Its pad is a calculator. It has 4 rows (digits, ( ), ×, ÷, + −, ← →, `,` and =). Lines with x get one more row: x, e and a power. The fraction key shows as ÷.
- So on the ex4 A1 screen, about half the screen is keys. His earlier lines scroll away, and the keys that analyse needs most (fraction, power, e) are on the last row.

## What changes for the student
1. **A smaller keypad for lines with x.** These are the analyse steps, the Formules derivative drills and the warm-up lines with x. There are two layers, switched with chips:
   - « f(x) »: x, e, fraction, power, ( ), ), +, −, ×, =, 1, 2 and ⌫. That is 2 rows on a 390 pt phone; on narrow phones the rows wrap by width, as today.
   - « 123 »: 0 to 9, the comma, ⌫, and ← → (see question 1).
2. **The fraction key is drawn as a fraction**, not ÷. It behaves the same: the editor's `div` and `frac` are already the same key.
3. **A long press on e** opens its variants (eˣ, e⁻ˣ, e²ˣ, e^□) above the key. He taps one, and a tap anywhere else closes them.
   - The variants come from the powers of e in the statement and in his own lines.
   - A variant inserts exactly what typing it would (the same editor nodes).
4. **Chips of expression pieces.** Today's tiles also get pieces of expressions, for example e²ˣ and (1 + e²ˣ) from the statement, and e⁻ˣ once he has written f(−x).
   - The tiles rule stays: only what the statement prints or what he wrote in a line the engine credited. Never the form a step must reach (hard rule 6). At most one row.
5. **No arrow keys on the main layer.** He drags a finger along the line and the cursor follows, about one place per 14 pt. Tapping a symbol already moves the cursor (EDITOR.md).
   - Under the hood the drag presses the editor's own ← → keys, so the editor rules and their tests do not change.
6. **The line docks at the bottom.** The line, the chips and the keypad sit at the bottom of the board, above the « Le prof » bar, and his lines scroll above them.
   - When he scrolls up to read, the keypad folds away. A tap on the line brings it back.
7. **A « BUT » strip** is pinned above his lines, but only when the statement prints the target: A1 (reach f(x)) and A3a (the f′(x) to show).
   - It never appears in A2, where the form to reach is the answer.
   - It is authored per step in the exercise JSON, never computed.
8. **« Valider » becomes a compact button beside the line**, keeping its word (question 4), instead of a full-width row.

## Built for every exercise, not only ex4 (owner, 2026-11-21)
The owner's condition for going ahead: "our inputs need to work with all our mathematic exercises, and analyse especially needs more than this exercise."

So the keypad is built as a general system:
- **A catalog of keys.** Every key the app can show is listed once, with its label, its spoken name and what it types. A pad is built from a **key set** per step:
  - the default set comes from what the step writes (probability numbers, x, n, counting), so existing exercises need no content edits;
  - a step can name extra keys in its content.
- **Layers.** Each set gets a main layer, « 123 » and « fonctions ». Rows wrap by screen width. A new key is one catalog entry, not a new pad.
- **Variants and chips come from any statement** (the powers, the parenthesized sums, the functions it uses), never from a list written for ex4.
- **New notation in this build: ln, √, |x|, sin, cos, tan.** The safe parser already reads them in every form a student writes, for example `2ln(x)`, `x·ln(x)`, `ln(x)(1+x)` and `ttan(x)` (all checked). So the line engine can judge them today.
  - In the editor they are a parenthesis group with a name: they move, delete and select exactly like ( ).
  - They are drawn as ln(…), √ with its bar, |…| and sin(…).
  - They sit on the « fonctions » layer of every line with x.
- **A key is shown only when the engine can judge a line that uses it.**
  - The notation the exercise banks need next does not pass this rule yet. It is listed below, in order, as separate engine tasks.
  - `docs/exercises/COMPONENTS_NEEDED.md` already lists what the Worksheet lacks for the 110 bank exercises.

**Next notation (each needs the line engine first, then it is one catalog entry and one editor node):**
1. Relations and chains: <, ≤, >, ≥, ⇔. Inequality lines and encadrements, used in 1ère, 2ème and 3ème.
2. lim with x → a and ±∞. Limit lines: today A2 writes the rewritten form and the value instead.
3. Indices and primes: uₙ, f′(x). Sequences and derivatives written by name.
4. Intervals, ∈ and ℝ: domains and solution sets.
5. π and exact surds (2√7): trigonometry, exact values.
6. i, z̄ and |z|: complex numbers.
7. Vectors (vec(AB), coordinates): geometry.

## Your answers (2026-11-21)
- **Question 1:** the owner's answer was the generality condition above. That is now part of the plan; the arrow keys follow the default (they live on « 123 »).
- **Questions 2 to 5:** no preference, so the defaults apply. Probability lines dock too. « BUT » appears only when the statement prints the target. « Valider » keeps its word. I build on top of the uncommitted work without committing.

## What does not change
- The editor rules (`docs/EDITOR.md`), the engine, how a line is judged, the scaffolds, the 3-level « Je ne sais pas » ladder and the hint rules.
- **Probability lines keep their calculator pad.** Only the docking (point 6) applies to them, if you say yes to question 2.
- **lim, ±∞ and f′ from board 1b are not in this build.**
  - The line engine cannot judge them yet.
  - They are items 2 and 3 of the "Next notation" list above.
  - ln, √ and |x| are in this build.

## Steps
Each step ends with `npm run check` green, and `npm run check:exercise -- bac2022c-ex4 --fast` after step 5.

0. **The key catalog and the function groups.**
   - `src/lesson/worksheet/keys.ts` holds the catalog, the key sets and their layers. Its tests check that today's probability pads come out exactly as they are now.
   - In `editor.ts` and `MathEditor.tsx`, a group gets an optional `fn` (ln, sqrt, abs, sin, cos, tan) covering typing, drawing, `serialize`, `toLine`, `deserialize` and `fromExpression`.
   - Tests: every function line round-trips through the editor and is read by the safe parser.
1. **Expression pieces (pure code).**
   - Add `src/lesson/worksheet/pieces.ts`: the pieces of an expression (powers of e, parenthesized sums) and the e-variants built from them. `buildTiles` gets the pieces from the statement's expression and from his credited lines.
   - Tests:
     - ex4's statement gives eˣ, e²ˣ and 1 + e²ˣ;
     - no piece that only the goal of a step contains;
     - no duplicates;
     - at most `MAX_TILES`.
2. **The pad for lines with x.**
   - In `Worksheet.tsx`, `Pad` gets the two layers, the fraction icon and the long-press variants.
   - i18n keys go in both `fr.json` and `ar-TN.json`. The labels are French (D96).
   - RNTL tests:
     - switching layers;
     - long press e, then tap e²ˣ, gives the same nodes as typing e, power, 2, x;
     - probability lines still show the calculator pad (the existing tests stay unchanged).
3. **Drag to move the cursor.**
   - `EditorLine` gets an optional horizontal drag, using `PanResponder` like the sliders (D36).
   - The pure function `dragSteps(dx)` is tested. The drag itself is tried by hand on the simulator and later on an Android APK.
4. **The docked line.**
   - A small dock slot in `HybridLessonScreen`, a footer above the « Le prof » bar, where the Worksheet puts its line, chips and pad. The page stays in the scroll.
   - On each key, only the footer redraws. This is measured with the editor's render counter, as in editor v2.
   - `SoloSheet`, `DrillSession` and the warm-up get the same dock.
5. **The « BUT » strip.**
   - Add an optional `goal` to the step in the content schema, authored for A1 and A3a in `bac2022c-ex4.json`, and drawn on the board above the page.
   - `check:exercise` checks that the goal is printed in the statement.
6. **Events and docs.**
   - Log `chip_used {source, text}`, `key_variant {key, variant}`, `pad_layer {layer}` and `cursor_drag {places}` in `docs/DATA.md`.
   - Add D97 in `docs/DECISIONS.md` and a « Keypad v3 » section in `docs/EDITOR.md`.
7. **Checks on the simulator** (iPhone 17 Pro, `-devLlm off`, by its UDID):
   - ex4 A1 lines 1 to 3 and A3a;
   - a Formules derivative drill;
   - a warm-up line;
   - for probability, ex2 1.a and the urn's question 1, to show they did not change. This is the regression rule for shared code.
   - Also one narrow-screen check, where the keys wrap.
   - Not covered here: the drag on a cheap Android phone (needs the APK).

## Questions for you (each has a default)
1. **Arrow keys:** take them off the main layer and keep them on « 123 » as a fallback? *Default: yes.*
2. **Docking for probability lines too:** same layout everywhere, with their calculator keys unchanged? *Default: yes, one layout to keep working.*
3. **« BUT » strip:** only when the statement prints the target (A1, A3a), never in A2? *Default: yes.*
4. **« Valider »:** keep the word on a compact button beside the line, not a ✓ alone as in mockup 1a? *Default: keep the word.*
5. **Uncommitted work:** the files this touches (Worksheet, StepCard, HybridLessonScreen, SoloSheet, DrillSession, the warm-up, DATA.md) already hold other work that is not committed (Formules, accounts and more). Should I build on top without committing, as now? *Default: yes, and the report lists exactly what this plan changed.*

## Built (2026-11-21)
Every step except the event log is built. Changes from the plan:
- **« BUT » reuses the step's existing `target` field.** By the schema's definition it is printed in the statement, so there is no new `goal` field. In A2 it shows « lim f(x) = 0 », the printed target, not the rewritten form, which is the answer.
- **Probability lines are not docked**, a change from the default you accepted for question 2. Docked, their 5-row calculator left the step card about 180 pt (simulator screenshot), so they stay inline as before. Only lines with x dock.
- **The dock keeps its bottom row 66 pt from the screen edge.** At 43 pt the simulator lost 1 fast tap in 6 on that row.
- **The dock is on the board and the solo sheet.** The Formules drills and the warm-up still draw the Worksheet inline: they have no dock provider yet (one line each to add later).
- **The new key trace is not stored on the board.** The trace names (`piece:`, `variant:`, `drag:`) are produced, but the board keeps no event log (DATA.md notes the gap).
- **Not seen on a phone yet:** the drag on a cheap Android phone (needs the APK).
- **Seen on the iPhone 17 Pro simulator (AI off), ex4 A1:**
  - the « BUT » strip;
  - the chips;
  - the long press on e and e^□;
  - the hold-then-slide drag into the denominator;
  - a line sent and read by the engine;
  - the « Fonctions » layer with √ and ln drawn;
  - folding and unfolding;
  - 9 fast taps without a loss after the padding fix;
  - the urn's question 1 calculator, unchanged.
- **Not seen:** a 320 pt screen (`-devWidth` only narrows the old lesson) and the Formules drill screen (its tests pass).

## Files this plan changed (2026-11-21)
Several of these files already held other uncommitted work. These are this plan's parts only.
- **New:**
  - `src/lesson/worksheet/keys.ts` and `keys.test.ts`
  - `src/lesson/worksheet/pieces.ts` and `pieces.test.ts`
  - `src/lesson/worksheet/Dock.tsx`
  - `src/lesson/worksheet/WorksheetPad.test.tsx`
  - this file
- **Editor:**
  - `src/lesson/lines/editor.ts`: `FN_KEYS`, `fn` groups, `via` on insert
  - `src/lesson/lines/editor.test.ts`
  - `src/lesson/lines/MathEditor.tsx`: drawing, key labels, long press, cursor drag
  - `src/lesson/lines/lineScroll.ts` and its test: `dragSteps`
- **Worksheet:**
  - `src/lesson/worksheet/Worksheet.tsx`: pad, chips, dock, « Valider » beside the line
  - `src/lesson/worksheet/model.ts`: `pressAs`, names in the trace
  - `src/lesson/worksheet/tiles.ts`: the `piece` source
  - `src/lesson/worksheet/scaffold.ts`: keeps `fn`
- **Method:**
  - `src/method/graph.ts`: `printed`
  - `src/method/templatesFunction.ts`: sets `printed`
- **Board:**
  - `src/app/screens/hybrid/HybridLessonScreen.tsx`: dock and « BUT »
  - `src/app/screens/hybrid/HybridLessonScreen.test.tsx`: one test
  - `src/app/screens/hybrid/StepCard.tsx`: `printed`, `DockHidden`
  - `src/app/screens/hybrid/LineEntry.tsx`: chips, variants, tile filter
  - `src/app/screens/hybrid/useHybridSession.ts`: `printed`, `target`
  - `src/app/screens/hybrid/solo/SoloSheet.tsx`: `printed`
- **Text:** `src/i18n/fr.json` and `src/i18n/ar-TN.json`: `worksheet.layer.*`, `worksheet.key.*`, `piece`, `variants`, `variantsHint`, `unfold`, `hybrid.goal.*`
- **Docs:** `docs/DECISIONS.md` (D97), `docs/DATA.md`, `docs/EDITOR.md`
