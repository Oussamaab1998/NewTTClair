# A new exercise, stage by stage

How to add an exercise (a bac paper, a 3ème exercise, our own) so it follows everything the four exercises of the app follow. The work goes in stages, and each stage ends with a check that takes a few seconds. A mistake is found minutes after it is made, at the step and file where it is, never after an hour of work.

## The commands

| When | Command | What it does |
|---|---|---|
| Start | `npm run new-exercise -- <id> --chapter <chapter-id> --subject probability` | Creates the files with placeholders. Nothing is in the app yet: the app and `npm run check` stay as they were while the exercise is written. |
| After each piece of work | `npm run check:exercise -- <id> --stage <n>` | One ✓ or ✗ per rule for stages 1 to n, each ✗ with where to fix it, then the next thing to do. About one second. |
| Stages 1 to 3 pass | `npm run new-exercise -- <id> --register` | Puts it in the app: `src/app/exercises.ts` (and its summary in `src/app/catalogIndex.generated.json`), the trips and help registries, its chapter in `src/content/curriculumMap.json`. It refuses while stages 1 to 3 fail. After editing an exercise that is already in the app: `npm run catalog:index` (a test says when). |
| Stage 4 | `npm run check:exercise -- <id>` | Every stage, then the exercise's own tests. Ends with «Ready». |
| Last | `npm run check` | Lint, types, every test of the app. |

`--fast` skips the jest run at the end of `check:exercise`. `--subject` is `probability` or `analysis`; `--section` is only needed when the chapter's track has several sections.

## Working with few tokens (2026-11-29)

An exercise is about 1.5 MB of JSON, and most of what an exercise build costs is the model reading files again, not writing (measured on the ln and exp builds). So:

- **One fresh session per exercise.** A session that coordinates other work never opens the exercise's files.
- **Never read a whole content file.** Print only the part you need with a short script (`python3 -c` with `json`, or `jq`): one question, one step, one ladder. To learn the shape, print one question of the reference exercise, not the file.
- **Write by inserting text**, one question at a time, with a script that finds the place (string-aware brace matching). Never load and re-dump a whole JSON file: it reformats every line and the diff becomes unreadable.
- **Run the check after each piece** (`--stage n --fast`) and fix only what it names. Do not re-read a file to "verify" an edit the check already passed.
- The words of the derja and the French twins: `tools/exercise/twins.ts` (`extract --missing`, `check`, `apply`) works chunk by chunk, so no one reads the whole file (`docs/DERJA_PASS.md`).

## Building several exercises at once (2026-11-29)

Several sessions may build exercises at the same time in this one folder (owner, 2026-11-29: ten at once). Each follows these rules so no session breaks or overwrites another's work:

1. **Only your exercise's own files:** `src/content/exercises/<id>.json` and `<id>.misconceptions.json`, `src/content/trips.<id>.json`, `src/content/help/<id>.json` and `<id>.test.ts`, `src/hybrid/conductor/<id>.play.test.ts`, `docs/exercises/<ID>.md`. Never edit, format, revert or "fix" any other file, even when a check names it: report it instead.
2. **Not while the batch runs:** `--register`, `npm run catalog:index`, `src/content/notes/index.ts` (one shared list), the simulator, the full `npm run check` or `npm test` (ten full runs at once time each other out). Run only `npm run check:exercise -- <id> --stage <n> --fast`, plus `npx jest <your own test file>` when needed.
3. **Something new for the whole app stops you:** a template, a component, an engine function, a schema field, a word in a shared library. Describe it in your plan file, tell the owner in plain words with a default, and wait. It is built once, by one session, for every exercise that needs it. Your new slips and their «Mes erreurs» words go in your own misconceptions file. A slip of a line written with a letter (`knownWrong`) takes the id `mut.<id>` there, because the board looks its words up under `mut.<id>`.
4. **Stage 0:** a plan that needs nothing new goes on with its defaults without waiting (write «parallel batch: nothing new, defaults used» under the owner's answer). A plan that needs something new waits for the owner's yes.
5. **Question ids** start with the prefix your brief gives you, so two sessions never pick the same id.
6. **When `--stage 3 --fast` passes:** write the stage 4 tutor notes in your plan file (section «Tutor notes», English, one per question, each naming the picture and component that help), report «ready to register», and wait. Stages 4 and 5 (register, play test, notes, full check, simulator) are done one exercise at a time, when a message says it is your turn.
7. **A failure in a file you did not touch** belongs to another session's work in progress: name it in your report and go on.

## The id

- Lowercase words and digits joined by «-».
- A bac paper: `bac<year><p|c>-…`, like the ones already in the app (`bac2022c-ex2`, `bac2022p-sc-ex2`). The `bac2022p` part puts it in the home screen's exam sessions.
- Any other exercise: no `bac` at the start, for example `3s-se-proba-ex1`.
- Question ids are unique across the whole app (a question is found by its id alone). Prefix them, for example `s3t1` instead of `t1`. Stage 1 checks it.

## Stage 0: the plan, and the owner's yes (no code)

Write it in `docs/exercises/<ID>.md` (the skeleton command creates it):

- the whole exercise in French, as printed;
- the questions, one line each, and what each one uses from the ones before;
- every number, as the engine computes it (the engine call and its result). Never a value typed by hand. If the official correction gives another value, write it down: the engine is right until proven otherwise (see `docs/exercises/EX2_PROBABILITY.md`);
- each question's steps (the plan cards), what he writes or picks at each step, and the components on the board;
- anything new for the app (a component, an engine function, a subject). Each new thing is its own approval, and a new screen needs a mockup first;
- for each question, following «Clear for a medium student» below: the fact that decides it, the picture that shows that fact, and how the hard step is split (transform first, then read).

Show the plan to the owner and wait for a yes. Then go on.

## Clear for a medium student (every stage, D113)

These rules come from the owner's retest of «Logarithme, asymptote et tangente» (`docs/ux-test-2026-11-25-ln/REPORT.md`) and the canvas he approved, «Question 1.a réécrite» (https://claude.ai/artifact/P4P9pgr5psotmKduspnaZS). Every new exercise follows them. The exercises already in the app are rewritten to them question by question.

What he sees:

1. **The function is always on screen.** Each part's opening has its function as a `math` line (`{"fr": "Soit f la fonction définie sur ℝ par", "math": "f(x) = …"}`), and the board pins it on every step, picks included. Checked in stage 1.
2. **The fact that decides comes first.** Level 1 «L'idée» names the terms with their math (ln x and −x + 1) and gives the fact that decides (ln x → −∞ in 0⁺). It never waits for level 3.
3. **A picture where a curve explains.** Show the curve of the function that decides (ln near 0, eˣ at −∞) next to that fact. Today this is a level 2 `figure` or an `extras` frame (`docs/VISUALS_AUDIT.md`, F2). A picture in level 1 itself needs F4.
4. **A known mistake brings its picture** when one fits: `mistakePictures` on the method (F1).
5. **Limits are read term by term, in a small table** («terme | limite», then the result), as on the board in class.
6. **The indeterminate form is written as math:** (+∞) + (−∞), 0 × ∞, ∞/∞. It is never only said.
7. **One hard thing per step.** Transform first (factorise, with holes and chips, no lim), then read the limit. A step that asks for the transformed limit in one line is split in two.
8. **A worked example reads its own result to the end** (3 − ln x/x → 3, x → +∞, so +∞). It goes the same way as the question (to −∞ when the question goes to −∞).
9. **Every card has math when one card has math.** On a pick, if one card has a math line, all of them do. The right card never says more than the others.

How it is said:

10. **One short derja sentence, then its math on its own line.** The sentence has no math in it and no French noun standing for a symbol.
11. **Show the symbol: x, ln x, −∞.** Never «la variable», «le logarithme» or «بلا حدّ» for them.
12. **Class words stay in French, each as its own run:** terme, limite, forme indéterminée, on factorise par x, croît plus vite.
13. **No unclear words:**
    - no standard Arabic (ما لا نهاية, عامل مشترك);
    - no images (يتعاركو, يربح);
    - no names a student does not use (القطع, كتيبة, الشكل غامض).
    - no «الدالة», «الأُس», «المتغيّر»: say «la fonction», «l'exposant», «la variable», each its own `fr` run (D107); «زوز» for two before a noun, never «زوج» or «اثنين» (`src/ai/prompt/lexicon.ts`);
    - `src/content/clarity.ts` lists them, each with what to write instead. The check gives ✗ in a new exercise, so it cannot be registered, and ⚠ in an exercise already in the app.
    - Counts on 2026-11-25: ln 502, exp 180, ex4 97, the probability exercises 22 or fewer.
    - A word the owner refuses is added to that list.
14. **A Tunisian teacher reads the derja before release** (`reviewed: false`).
15. **Every derja sentence has its simple-French twin** (`"simple"` beside its `"ar"`, D114). It is shown when the student chose «Français simple»: one short French sentence with the same meaning, the class words kept, and the math still on its own line in `"math"`. The owner reads the French. Checked in stages 1 to 3: ✗ in a new exercise, ⚠ in an exercise already in the app until its twins are written (ln on 2026-11-27: 0 of 2,318). In a new exercise, write the twin with each sentence, not in a pass at the end. Titles inside the content (a finding, a map) are sentences too and need their twin.
16. **The same words in every exercise.** Before writing any derja, read `docs/DERJA_PASS.md`: its «Word choices: the same in every exercise» (and its probability and counting list) says which word to use for each idea (x is its own one-letter `fr` run, never «المجهول»; positif, maximum…). One idea keeps one word across all the questions of the exercise.

## Stage 1: the exercise

Files: `src/content/exercises/<id>.json` and `<id>.misconceptions.json`. Copy the shape of an exercise of the same kind: `bac2022p-sc-ex2` (a probability tree), `bac2022c-ex2` (counting, a law, the binomial law), `bac2022c-ex4` (a function), `4s-m-ln-ex1` and `4s-m-exp-ex1` (limits and relation lines). For the words, copy only from an exercise whose check says ✓ for clear words and French twins: on 2026-11-29 that is `4s-m-ln-ex1`, `4s-m-exp-ex1`, `bac2022c-ex4` and `bac2022c-ex2`. The three 3ème exercises still have their old derja and no twins (0 of 1,305 in `3s-se-probabilites-ex2`): take their structure, never their sentences.

- `statement` is only the text printed before question 1, what all parts share («Une urne contient 3 boules rouges…»). A part's opening («Tirage successif avec remise : …») goes in that part's `paper` `intro`, each question in its `wording`. The screens print the statement, then each part's opening above its first question, so a question copied into the statement shows twice. A paper that starts with «1.» has no `statement`. Stage 1 checks it.
- Every value shown as a fact is `\val{id}`, computed by the engine from `values`.
- Each question is one method step: a plan (3 to 5 cards), steps where he writes a line or picks a card, the recipe, the similar questions.
- Limits and inequalities (D109) have their own templates, judged by the engine and checked when the graph is built (`src/method/templatesLimit.ts`, `templatesRelation.ts`): `fn_limit_lines` (one limit, one point: `expr`, `at` `"+inf"`/`"-inf"`/a number, `side`, `value`, `given`, optional `name`, `body`, `goals`, `knownWrong`, `valueSlips`, `lemmas`; with no forme indéterminée its `rewrite` card is a pick), `fn_relation` (a claim for every x of `on`), `fn_equiv` (a chain of ⇔ to `goals`), `fn_encadrement` (α by the signs of `g`). A limit the engine cannot confirm (a slow forme indéterminée) is refused: make it a pick. Every slip id they name (`knownWrong`, `valueSlips`, a lemma's `slips`) needs its «Mes erreurs» words. The board looks a `knownWrong` slip's words up as `mut.<id>`, in the shared library or in the exercise's own misconceptions file, which the loader joins. So a new slip goes in your own file with the id `mut.<id>`. A bare id there is named on the board with no words. `src/method/exprSlips.test.ts` checks this.
- Arabic is in `ar` runs, Tunisian darija, with French class words kept in French in their own `fr` runs. Math is never inside an Arabic run: it goes in `math`, on its own line. The words follow «Clear for a medium student» (rules 10 to 13).
- An analysis exercise: each part's opening has its function as a `math` line (rule 1).
- «Ma copie» (D100): when the exam copy of a question has sentences (L'ensemble, La conclusion, La règle…), each sentence is a pick whose cards carry their `copy` (the French sentence written on the copy) and whose pick has a French `title`. The solo sheet then shows the copy in its parts. Example: the picks of `bac2022c-ex4` Partie A (A1 to A4). A question with no sentence (probability, so far) keeps the lines-only sheet.
- A goal he knows before writing (« Montrer que… », the parity f(−x) = f(x), a given f′(x)): the templates mark it (`given`, D99), so a line that only copies the goal finishes nothing. Use `fn_parity` and `fn_derivative` for these, not a free line.
- The warm-up (`docs/WARMUP.md`): 3 or more main questions, each `topic` a short French term.
- Every error the board can name (its slips, its known wrong values, its cards with a misconception) has a `title` and a `why` in simple French, for «Mes erreurs» (`docs/MISTAKES_PLAN.md`). A slip already in a library keeps its words; a new one gets them where it is written.
- `reviewed: false` everywhere.

Check: `npm run check:exercise -- <id> --stage 1`

## Stage 2: the maps (trips)

File: `src/content/trips.<id>.json`. An overview of the exercise (its questions in order), then one map per question: what we have, what is asked, its steps (the plan cards, in order), the check at the end, what comes after. A result carried from an earlier question names that question and its node.

Check: `npm run check:exercise -- <id> --stage 2`

## Stage 3: the help, one question at a time

File: `src/content/help/<id>.json` (D88). For every step where he writes a line or picks a card, three levels that give and never ask:

1. the idea;
2. a small example with its own numbers, solved in front of him. Its lines are true, and no value is one of the exercise or of its similar questions;
3. the method on our numbers. A line step has a line to fill: slots, value chips, and the line accepted by the engine. A card step has no line, and no level copies its right card.

**Levels 1 and 2 come in three kinds (D125, `docs/HELP_KINDS_PLAN.md`):** «Dessin» (a picture), «Exemple» (small numbers), «Règle» (the rule in clean lines). The student sees three tabs, and the kind that helps him most opens first. Level 1's «Règle» is `idea` and level 2's «Exemple» is `example`. Every step also has `kinds` with the four other pieces:

| `kinds.` | Kind | What it holds |
|---|---|---|
| `idea.picture` | level 1 Dessin | ONE sentence (`say`) and a small picture (`figure`: a registry component, read-only) |
| `idea.example` | level 1 Exemple | one or two number lines (`lines`), for example `\ln 0{,}001 \approx -6{,}91`, and an optional sentence after |
| `example.picture` | level 2 Dessin | one or two sentences saying what to look at, the picture, an optional legend |
| `example.rule` | level 2 Règle | one to three clean lines (`say` + `math`), an optional note |

- Pick the picture that explains the step: the curve of the function that decides (ln near 0, eˣ at −∞), a tree with its counts, an urn, a number line. Reuse one picture across the steps of the same idea.
- A «≈» line is checked by the engine to the decimals it shows (ln, exp, sqrt and fractions are computed); a line the engine cannot compute is refused. Like the example: no value of the question or of its similar questions.
- The kinds never write his answer line: he still writes it himself. A picture does not draw the step's answer either (on the step that asks for the asymptote x = 0, draw a model whose asymptote is x = 2).
- Name every model you plot (`name`: g, h… in `FunctionPlot` and `TangentSlope`), so its title never reads as the exercise's own f; when the curve is a difference such as g(x) − 3x, give it its own letter (h).
- A probability picture is drawn read-only: `EventAreaModel` lights its events and lists their parts, `PartWholeBar` shows the part placed with its calculation, `SlotsPattern` shows one pattern marked, `ComplementView` shows both values; none shows an instruction or a button. `EventAreaModel` labels are read by the student: write them as words («M3 seul», «L et E», «A ∪ B», «k = 0», 12 characters at most); only ids stay short codes.

With the three levels, every step has its **three prepared questions** (`questions`, D111, «Des questions ?» under the help): what a medium student asks himself at this step, each with a prepared answer shown at once, free. Choose them well:

- a question in his voice, one sentence in derja ending with «؟» (French words as their own `fr` runs);
- the best ones name a known mistake of the step (`misconception`: an id of the exercise's misconceptions), for example «علاش نضربو وما نزيدوش؟»; the others ask about a word, a symbol, a calculation (a fraction to divide) or a check of his result;
- the answer gives and never asks: 1 to 3 sentences, up to 4 solved lines with numbers of its own, one sentence after;
- like the example: true lines, no value of the question or of its similar questions, and on a card step no copy of the right card.

Write them here in Claude Code (no API cost, no drafting tool). Example: `bac2022p-sc-ex2.json`, 15 steps, 45 questions.

Then a glossary of 3 or more entries (the symbols and the paper's French words he can long-press).

The words: no question mark («؟» "?") in a level or an answer (only a prepared question ends with one), none of the refused words (the check names the word and what to say instead). Write one question's ladders and prepared questions, run the check, fix what it names, then the next question.

What the general rules cannot see (for example a value of the exercise inside an example's story) goes in the exercise's own help test, `src/content/help/<id>.test.ts`. Copy `bac2022c-ex2.test.ts` or `bac2022p-sc-ex2.test.ts`.

Tips that saved rounds of fixes (D111):

- Before writing a question's examples and answers, print the values of the question **and of its similar questions** (the `sim_same` and `sim_twist` nodes of its graph): the check refuses any of them in an example. Example numbers in sevenths, eighths or ninths rarely clash.
- In analysis the value check sees little (a graph holds few numbers), so it cannot protect you: keep examples and answers off the question's own verdict, limit, f(0), sign and table.
- A level or an answer has no «؟», and is never a rhetorical question.

Check: `npm run check:exercise -- <id> --stage 3`

## Stage 4: in the app

1. `npm run new-exercise -- <id> --register`.
2. The play test, `src/hybrid/conductor/<id>.play.test.ts` (the skeleton has a todo). One test per question, from the trip to the recipe and the similar questions, with no AI. The right lines are written from the engine's values. The helpers are in `src/hybrid/conductor/playKit.ts` (`playOn`, `line`, `pick`). Examples: `src/hybrid/conductor/bac2022pScEx2.test.ts`, `src/method/ex2Content.test.ts`.
3. The tutor notes for the AI teacher: `src/content/notes/<id>.json` (`--register` writes it empty: `{ "questions": {} }`), one entry per question in `questions`; remarks for the authors go in `"about"` (a list of strings, never sent to the model) (English, for the model, `hybridOnly: true`). The check shows ⚠ while they are missing. Each note names the picture that helps on that question (a curve near the point, a tree, an urn) and the component that draws it, so «Explique autrement» and «Un autre exemple» can show it: in the first UX test the AI drew nothing because the notes named no component (`docs/VISUALS_AUDIT.md`).
4. If an app test fails because it counts the exercises, make it count from `CATALOG`; never just change the number.

Check: `npm run check:exercise -- <id>`, until «Ready».

## Stage 5: the full check, then the simulator

- `npm run check`.
- On the iOS simulator, with the AI off: `-devLlm off -devMover slow -devReset <id> -devPart <id>/<question>` (the board's mover ignores `-devLlm`). Play each question once: the paper first, writing alone, step by step, «ما نعرفش» to the third level, «Des questions ?», a long press to select text. Then once more with «Français simple» chosen (the «Derja | FR» chip in the step card): every tutor sentence must be French, with no derja left and no French text pushed to the right. Run `-devReset <id>` again after a scripted pass.
- Tell the owner: what was built, how the numbers were checked, what was not checked, and his questions in plain words, each with a default.
- Commit only when the owner asks.

## Not possible yet without the owner

- **Another subject** than probability or analysis: `ExerciseSchema.subject`, and an engine and components for it.
- **Another section** than mathematiques or sciences-experimentales: `ExerciseSchema.section` (`src/content/schema.ts`), plus its labels in `picker.section`, `lesson.sectionShort` and `home.section` (`fr`, `ar-TN`).
- **The home screen counts every exercise of the app** in its domains, whatever the student's class (D85, "not done yet"). A 3ème exercise shows in a bac student's «Probabilités» count.
- Optional files only the tree exercise has (not needed for a new one): prepared cases (`src/content/cases.<id>.json`), reply templates (`src/content/replyTemplates.<id>.json`).

## Where each rule is checked

| Rule | Code | Test over every exercise |
|---|---|---|
| It loads: schema, engine values, method graphs, walk-throughs | `loadChecked` in `src/app/exercises.ts` | `src/app/exerciseCoverage.test.ts` |
| Its own question ids and French name (its French title after «Exercice n :») | `tools/exercise/check.ts` | `ExercisePicker.test.tsx`, `exerciseCoverage.test.ts` |
| The warm-up | `src/warmup/warmup.ts` | `src/warmup/warmup.test.ts` |
| Its errors' French title and why | `src/mistakes/words.ts` | `src/mistakes/words.test.ts` |
| The maps fit the exercise | `src/hybrid/tour/checks.ts` | `exerciseCoverage.test.ts` |
| The help | `src/content/help/checks.ts` | `src/content/help/help.test.ts` |
| In its chapter, its section | `tools/exercise/check.ts` | `src/content/curriculum.test.ts` |
| A play test with no todo | `tools/exercise/files.ts` | `exerciseCoverage.test.ts` |
| Analysis: each part pins its function | `pinnedFunctionIssues` in `src/content/paper.ts` | `src/app/screens/hybrid/AnalysisBoard.test.tsx` |
| No unclear word (✗ new, ⚠ in the app), «الدالة», «الأُس», «المتغيّر» included | `unclearIn` in `src/content/clarity.ts` | `src/content/clarity.test.ts` (the list), `__tests__/derjaWords.test.js` (whole app); `check:exercise` stages 1 to 3 |
| No non-Tunisian form («اثنين», «زوج» for two…) | `bannedIn` in `src/ai/prompt/lexicon.ts` | `check:exercise` stages 1 to 3 |
| Every derja sentence has its French twin (✗ new, ⚠ in the app) | `frenchTwins` in `src/content/clarity.ts`; the twin's own checks in `RichSchema` | `src/content/clarity.test.ts`, `src/i18n/explain.test.tsx`; `check:exercise` stages 1 to 3 |
| A similar question has its step's keys | `graphNotationOf` in `src/method/graph.ts` | `src/app/screens/hybrid/AnalysisBoard.test.tsx` |

A new rule goes in the shared code (`checks.ts`), so the tests and `check:exercise` never disagree.

Some app-wide tests read every exercise and are not rules of `check:exercise` yet: `src/content/readSteps.test.ts` (a read step never names the word to find before its last hint), `src/mistakes/words.test.ts` («Mes erreurs» words), `src/method/exprSlips.test.ts` (every `knownWrong` slip is in the library), `src/ai/prompt/lexicon.test.ts` and `__tests__/derjaWords.test.js` (words), `__tests__/themeHygiene.test.js` (it also reads the tutor notes). Since 2026-11-29, `check:exercise` without `--fast` runs them in stage 4. A failure names its exercise, file or slip: run `npx jest <that test>` to see the lines, and fix only yours.
