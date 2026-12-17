# 1. The rules (read all of it first)

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/NEW_EXERCISE.md =====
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
2. **Not while the batch runs:** `--register`, `npm run catalog:index`, `TUTOR_NOTES` (one shared file), the simulator, the full `npm run check` or `npm test` (ten full runs at once time each other out). Run only `npm run check:exercise -- <id> --stage <n> --fast`, plus `npx jest <your own test file>` when needed.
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
3. The tutor notes for the AI teacher: `TUTOR_NOTES['<id>']` in `src/ai/packs/notes.ts`, one entry per question (English, for the model, `hybridOnly: true`). The check shows ⚠ while they are missing. Each note names the picture that helps on that question (a curve near the point, a tree, an urn) and the component that draws it, so «Explique autrement» and «Un autre exemple» can show it: in the first UX test the AI drew nothing because the notes named no component (`docs/VISUALS_AUDIT.md`).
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

===== FILE: CLAUDE.md =====
# Tteclair — project instructions for Claude Code

## What we are building
A mobile app (bare React Native, new project) that helps Tunisian baccalauréat students (Section Mathématiques) **understand** math exercises, step by step, including students who are struggling. The experience is a vertical, conversation-style lesson: tutor blocks, interactive visuals, questions with options, an "I don't know" button that opens a deeper explanation, long-press on any text to ask, and line-by-line writing. An AI planner chooses the next best step for each student **from a menu of prebuilt components**.

Read before coding: `docs/ARCHITECTURE.md`, `docs/DATA.md`, `docs/COMPONENTS_CONTRACT.md`, `docs/PLANNER.md`, `docs/ROADMAP.md`.

## Languages (important)
- Exams are in **French**. Explanations are in **Tunisian Arabic (derja)**, with **French math terms kept in French** (domaine, limite, paire, au moins un, simultané, tableau de variation).
- Exam-paper writing examples are always in French.
- UI text lives in i18n files (`ar-TN`, `fr`). Never hardcode strings in components.
- All Arabic text must be reviewed by a Tunisian math teacher before release. Mark unreviewed content `reviewed: false`.

## RTL / LTR rules (we already hit these bugs in prototypes)
- Math is ALWAYS rendered as its own block, left-to-right, never inline inside an Arabic sentence.
- Arabic sentences must not contain Latin/French words in the middle unless isolated (use separate `<Text>` runs with `writingDirection: 'ltr'` or Unicode isolates U+2066 ... U+2069). Test on iOS AND Android; isolation behavior differs. (Needs device verification.)
- Digits and formulas never share a line with Arabic words.
- Do not rely on color alone; add shape/text.

## Hard rules
1. **Correctness is computed, never generated.** All numeric answers, probabilities, derivatives, limits come from `src/engine`. The LLM never decides if an answer is right and never produces math values shown as facts.
2. **No `eval` / `new Function` on student input.** Use a safe expression parser (e.g. mathjs restricted scope or our own grammar). Prototypes used `new Function`; production must not.
3. **No API keys in the app.** LLM calls go through our backend proxy only.
4. **Components are chosen from the registry** (`docs/COMPONENTS_CONTRACT.md`). JSON content and AI output reference components by name + validated props. Unknown components or invalid props -> fallback, never crash.
5. **Every interaction emits an event** (`docs/DATA.md`). If it is not logged, the planner cannot use it.
6. **Never show the full answer before the hint ladder is used** (max 3 levels), unless the student explicitly reaches the end of the ladder.
7. **A student must act on every screen** (tap, choose, type, drag). No wall-of-text screens.
8. Minors' data: store skill IDs and minimal text; no personal details in prompts. Check Tunisian rules before launch (unknown, needs legal advice).

## Stack (installed in Phase 0; open choices in `docs/DECISIONS.md`)
Bare React Native 0.88 + TypeScript (strict + `noUncheckedIndexedAccess` + `exactOptionalPropertyTypes`), `react-native-svg`, `react-native-reanimated` 4 (+ `react-native-worklets`), `react-native-gesture-handler` 3, `zod` 4, `i18next`/`react-i18next`, `react-native-webview` + `katex` (math renderer spike), Jest + React Native Testing Library 14. Versions are pinned exactly. Reanimated and worklets are installed but no component uses them yet (sliders are stepped `PanResponder` + state, DECISIONS D36). Storage (SQLite vs MMKV) and math renderer: Proposed in DECISIONS.md, not final.

## Performance targets (to be measured, not assumed)
Many users have cheap Android phones. Interactive visuals should stay smooth while dragging a slider; precompute curve points; avoid re-rendering the whole lesson feed on each drag tick. Measure on a low-end Android device early.

## How to work with me
- Work in small tasks. Before large changes, show a short plan.
- Each component: props schema (zod), events, a readonly/replay mode, unit tests for engine logic, a storybook-like demo screen.
- Do not copy the official correction text verbatim; write our own explanations.
- Official-correction typos exist (see `docs/exercises/EX2_PROBABILITY.md`). Verify with the engine.
- If a requirement is unclear, ask one precise question.
- **A new exercise: follow `docs/NEW_EXERCISE.md`.** Start it with `npm run new-exercise`, get the owner's yes on the plan (stage 0), and run `npm run check:exercise -- <id> --stage <n>` after each piece of work (about a second), never only at the end.

## Commands
- Install: `npm ci` then `npm run pods` (CocoaPods via Bundler)
- Dev server: `npm start` (after changing `babel.config.js` or native deps: `npx react-native start --reset-cache`)
- iOS: `npm run ios` (or `npx react-native run-ios --simulator "iPhone 17 Pro"`)
- Android: `npm run android` (deferred: we test on iOS only for now)
- All checks: `npm run check` (= `lint` + `typecheck` + `test`)
- Single steps: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:watch`
- Regenerate KaTeX CSS after upgrading `katex`: `npm run build:katex-css`
- Replay harness: `npm run replay -- table|convert|agree ...` (see `tools/replay/README.md`)
- New exercise: `npm run new-exercise -- <id> --chapter <chapter-id> --subject probability|analysis`, then `--register` once stages 1 to 3 pass; its check: `npm run check:exercise -- <id> [--stage n] [--fast]` (see `docs/NEW_EXERCISE.md`)

Gotchas: RN Testing Library 14 `render`/`fireEvent` are async (`await` them). Write bidi controls and special spaces as `\u` escapes, never literal characters (a test enforces it).

===== FILE: docs/DERJA_PASS.md =====
# The derja pass: clear derja and its simple French (D113, D114)

This is how every tutor sentence of an exercise is rewritten:
- in **clear Tunisian derja**, following the owner's rules from 2026-11-25 (D113);
- with its **simple-French twin**, shown when the student chose «Français simple» (D114).

The tool is `tools/exercise/twins.ts`: `extract` cuts the sentences into chunks, `check` checks a chunk's rewrites, `apply` writes them back. The approved example is the canvas «Question 1.a réécrite» (https://claude.ai/artifact/P4P9pgr5psotmKduspnaZS).

## What you produce

For every item of the chunk, one object:

```json
{ "key": "<the item's key, copied exactly>", "ar": [runs], "simple": "French sentence", "math": "only if it changes" }
```

- `ar`: the new derja sentence, as runs:
  - `{"ar": "…"}` holds Arabic only;
  - `{"fr": "…"}` holds one French class word or phrase;
  - two `fr` runs never touch: an Arabic run with letters goes between them.
  - «و» alone before a French run keeps a space after it: `{"ar": "، و "}`, not `"، و"` (glued, it reads like a «g»: «on factoriseg»; D123).
- `simple`: the same sentence in simple French.
- `math`: leave it out to keep the item's formula as it is. Add it only when the item has none, to show a symbol you took out of the words (`x \to 0^{+}`, `\ln x`). Never put a value or a result in it that the item does not already state.

Write the whole list as one JSON array to your output file. Then run `npx tsx tools/exercise/twins.ts check <chunk> <output>` until it prints ✓.

## The derja (`ar`)

1. **Short, one idea.** About 15 words at most. Two short sentences are better than one long one.
2. **Tunisian, not standard Arabic.**
   - Use: برشا، شوية، توّا، باش، كيفاش، علاش، شنوّة، موش، فما، ما فماش، نجّم، يلزم، زوز، أما.
   - Never use: لكن، هل، بس، مزيان، دوك، هاذا، الاتنين، علمًا، لماذا، اثنين، واش، الدالة، المتغيّر، الأُس.
   - The check knows these lists.
3. **No unclear words.** Each has a replacement:

   | Old | Write instead |
   |---|---|
   | القطع / قطعة | «terme» / «termes» as an `fr` run: «كل » + «terme» + « وين يمشي» |
   | يتعاركو | what it means: «forme indéterminée» (`fr` run), «ما نجّموش نقولو النتيجة دغري» |
   | يربح | «يكبر أسرع» |
   | عامل مشترك | «on factorise par x» (`fr` run) |
   | ما لا نهاية / لا نهاية | «plus l'infini» / «moins l'infini» (`fr` run) |
   | بلا حدّ | «يمشي لـ» + «moins l'infini» (`fr` run) |
   | غامض | «indéterminée» (`fr` run) |
   | كتيبة | «l'écriture» (`fr` run), or «نكتبوها بطريقة أخرى» |
   | «la variable» standing for x | say where x goes in words: «قريب من الصفر من اليمين», «في» + «plus l'infini»; or move `x \to …` into `math` when the item has none |
   | «le logarithme» standing for ln x | «ln» is a symbol: say «اللوغاريتم» only if you must; better, a short sentence and `\ln x` in `math` when the item has none |

4. **French class words stay French**, each as its own `fr` run, as whole words: limite, terme, forme indéterminée, dérivée, tangente, asymptote verticale / horizontale / oblique, courbe, tableau de variation, la fonction, positive / négative, plus l'infini, moins l'infini, on factorise par x, croissante / décroissante, nombre dérivé, encadrement.
5. **No digits, no symbols, no Latin letters in an `ar` run.** Also no digits or formulas inside an `fr` run: a formula goes in `math`.
   - A single letter that names something may be its own `fr` run: the variable «x», a function «f» / «g», a curve «Δ», a point «O». So «كي » + `x` + « أكبر من الصفر», never «المجهول» or «الحرف هذا» for x.
   - Anything longer («−x», «f(x)», «2x», «−∞», «0⁻») is a formula: say it in words («عكس » + `x`, `moins l'infini`, «قريب من الصفر من اليسار») or put it in `math`.
6. **Keep the meaning and the job of the sentence.** Check its `where`:
   - a card `(card false)` stays wrong and `(card true)` stays right, saying the same thing;
   - a feedback still explains the same mistake;
   - a hint gives no more than it did;
   - a question stays a question (ends with «؟»), and a statement stays a statement;
   - a help level never gives the answer the original did not give.
7. **Same sentence, same rewrite.** An item used in several places (`where` has several paths) is one sentence: rewrite it so it fits all of them.
8. Use the Arabic comma «،» and question mark «؟».

## Word choices: the same in every exercise

Decided on 2026-11-28, after the ln helpers chose differently:

| Meaning | In derja | In French |
|---|---|---|
| a term of a sum | «terme» / «termes» (`fr` run) | terme |
| a factor of a product | «facteur» / «facteurs» (`fr` run) | facteur |
| positive, negative (sign) | «positif», «négatif», «positive», «négative», «nul» (`fr` run, agreeing with its noun) | positif, négatif |
| strictly | «strictement positif» (`fr` run) | strictement |
| largest / smallest value | «maximum», «minimum» (`fr` run) | maximum, minimum |
| the curve | «la courbe» (`fr` run) | la courbe |
| numerator, denominator | «البسط», «المقام» (owner, 2026-11-30; «الفوق / التحت» only for above / below: which curve is above, a bound from above) | numérateur, dénominateur |
| increasing, decreasing | «croissante», «décroissante» (`fr` run) | croissante, décroissante |
| the exponential | «l'exponentielle» (`fr` run), the formula `e^{x}` in `math` | l'exponentielle |
| the logarithm | «اللوغاريتم» only where no formula fits, else `\ln x` in `math` | le logarithme |
| an earlier question | «كي قرينا» + the function's letter (`fr` run, e.g. `g`) (owner, 2026-11-30, was «كي درسنا») | « quand on a étudié g » |
| the variable | `x` (`fr` run, one letter) | x |
| the side of a point | «من اليمين», «من اليسار» | à droite, à gauche |
| the position of a curve | «la position» (`fr` run) | la position |
| a bound of an interval | «l'encadrement» (`fr` run) for «الحصر» | l'encadrement |

Never in method text (steps, hints, cards): «partie», «combiner», «جزء», «نجمعو», «تجميع»; no digits in a French run («A.1.d»). Help levels and «Des questions ?» never repeat a card's exact words.

### Probability and counting (2026-11-28)

The exam's words, as in class, each as its own `fr` run; everyday things stay in Tunisian.

| Meaning | In derja | In French |
|---|---|---|
| probability | «la probabilité» / «probabilité» (`fr` run), not «احتمال» | la probabilité |
| event, contrary event | «l'événement», «l'événement contraire» (`fr` run), not «الحدث» / «العكس متاعو» | événement, événement contraire |
| outcome | «issue» / «issues» (`fr` run) | issue |
| a draw | «tirage» (`fr` run), not «تيراج»; «tirage simultané», «avec remise», «sans remise» | tirage |
| ball, box | «كورة» / «كور», «صندوق» (Tunisian, clear) | boule, urne |
| colour of ONE ball | «كورة حمرة», «كورة بيضة», «كورة كحلة» (owner, 2026-11-30); many balls keep «حمر», «كحل» | rouge, blanche, noire |
| tree, branch, node | «l'arbre», «la branche», «le nœud» (`fr` run), not «الشجرة» / «الفرع» / «العقدة» | arbre, branche, nœud |
| expectation of X | «l'espérance» (`fr` run), never «المتوسّط» | l'espérance |
| variance, standard deviation | «la variance», «l'écart-type» (`fr` run), never «التبعثر» | la variance, l'écart-type |
| law of X | «la loi de probabilité» or «la loi de» + `X` (`fr` run), never «قانون الجداء» | la loi |
| random variable | «la variable aléatoire» (`fr` run); «la variable» alone is fine here | variable aléatoire |
| success, failure | «succès», «échec» (`fr` run); in a game «يربح» / «يخسر» stay | succès, échec |
| independent | «indépendants» (`fr` run, agreeing) | indépendants |
| at least, at most, exactly | «au moins un», «au plus», «exactement» (`fr` run) | au moins, au plus, exactement |
| counting words | «combinaison», «arrangement», «factorielle», «permutation», «sous-ensemble», «parties» (`fr` run) | the same |
| multiply, add | «نضربو», «نزيدو» (never «نجمعو») | multiplier, additionner |

«parties» (the subsets of a set) is a class word, but it is also a refused word in method text: there, say «les sous-ensembles».

## Owner's word review (2026-11-30)

From the doc «Mots en derja à vérifier» and a reviewer's report, decided by the owner:

- **Numerator, denominator:** «البسط», «المقام», never «الفوق / التحت» or «اللوطة» for them.
- **The student's method:** «الطريقة» («طريقتك»), not «الوصفة».
- **A simple French math word goes in French**, as its own `fr` run, with the Arabic around it agreeing with the French gender («la courbe تطلع», «le point هذا»):

| Arabic (do not write) | French run |
|---|---|
| المعادلة, المتراجحة | l'équation, l'inéquation |
| القيمة, القيم, القيمة المطلقة | la valeur, les valeurs, la valeur absolue |
| الجدول, الجداء, المربّع | le tableau, le produit, le carré |
| المجال, الميل | l'intervalle, le coefficient directeur |
| المنحنى, الخطّ (a line on a graph) | la courbe, la droite |
| النقطة, الجذر, القوس | le point, la racine, la parenthèse |
| العلامة (the sign + / −) | le signe |
| موجب, سالب | positif / positive, négatif / négative |
| الحدث, التيراج, الاحتمال | l'événement, le tirage, la probabilité |
| الشجرة, الفرع, العقدة | l'arbre, la branche, le nœud |

- **These stay in Arabic** (natural, every student knows them): الكسر, الصفر, البسط, المقام, العدد, النتيجة.
- **Not banned everywhere:** «قطعة», «جزء», «الحدث», «الفرع», «العقدة» can be right in another meaning (a coin, a part of something). Prefer the French for the math idea; the method-text ban on «جزء» stays (it hands out the decomposition).
- **Avoid** (unchanged): لماذا، هل، لكن، واش، مزيان، دوك، اثنين، الدالة، المتغيّر، الأُس، عامل مشترك (say «facteur commun»)، ما لا نهاية، بلا حدّ، غامض، يتعاركو، المجهول، الحرف هذا، تجميع.

All of it stays `reviewed: false` until a Tunisian maths teacher reads it.

## The simple French (`simple`)

1. **Short and simple**, the French of a lycée student: present tense, «on», short sentences, the class words above.
2. **The same meaning as the derja.** Not a word-for-word translation, but nothing added and nothing removed.
3. **Short symbols may sit inline** (x, ln x, 0, f), since French reads left to right. A longer formula stays in `math`, and the French does not repeat it.
4. **No value that the item does not already state.** No Arabic. A question ends with « ? ». No «!».

## Examples

| Before | `ar` after | `simple` |
|---|---|---|
| «اختار الجملة اللي تقول القطع وين يمشيو.» | «اختار الجملة اللي تقول كل » + `terme` + « وين يمشي.» | «Choisis la phrase qui dit où va chaque terme.» |
| `le logarithme` + « يهبط بلا حدّ، والباقي يقرب لعدد: هذا موش » + `forme indéterminée` + «.» (math: ln x → −∞, −x + 1 → 1) | «الـ » + `terme` + « الأول يمشي لـ » + `moins l'infini` + «، والثاني يقرب لعدد: هذي موش » + `forme indéterminée` + «.» | «Le premier terme va vers moins l'infini, le second vers un nombre : ce n'est pas une forme indéterminée.» |
| «كي » + `la variable` + « تكبر برشا، قطعة تكبر وقطعة تهبط: نبدّلو الكتيبة قبل ما نقراو » + `la limite` + «.» | «في » + `plus l'infini` + «، » + `terme` + « يكبر والآخر يهبط: هذي » + `forme indéterminée` + «. نكتبوها بطريقة أخرى قبل ما نقراو » + `la limite` + «.» | «En plus l'infini, un terme grandit et l'autre descend : c'est une forme indéterminée. On l'écrit autrement avant de lire la limite.» |
| «اكتب » + `la limite` + « وبدّل الكتيبة: خرّج » + `la variable` + « عامل مشترك.» | «اكتب » + `la limite` + « و » + `on factorise par x` + «.» | «Écris la limite et factorise par x.» |
| «زوز قطع يتعاركو: ما نعرفوش شكون يربح.» | «زوز » + `termes` + « يمشيو في اتجاه عكس بعضهم: هذي » + `forme indéterminée` + «.» | «Deux termes vont dans des sens opposés : c'est une forme indéterminée.» |

## What the checks after `apply` caught on ln (2026-11-27)

`apply`, then `npm run check:exercise -- <id>` until «Ready». These rules come from other checks than the chunk check:
- **Method text** (steps, hints, cards): never «partie», «combiner», «جزء», «نجمعو» or «تجميع» (`src/method/words.ts`; in probability they hand out the decomposition). Refer back to an earlier question by what was studied («كي درسنا» + `φ`), not «Partie A».
- **Help levels and «Des questions ?»** never repeat a card's exact words, not even words shared by all the cards («القاعدة متاع الكسر» → «قاعدة الكسر»).
- **A help rule with the exam's French beside it** («نكتبو في الورقة:» + `fr`) is a sentence too: it gets its `simple`.
- **Consistency across chunks:** helpers chose differently for positif / موجب and for maximum / أكبر قيمة. Pick one per exercise before the teacher reads it.

## On exp (2026-11-28)

- **Titles are sentences too:** a finding's title and a map step's title («النتيجة», «الكتيبة») need their twin. Only the exercise's own name is skipped. Before 2026-11-28 the tool skipped every `title`, so they were done by hand.
- **What is left:** `extract <id> <out> --missing` lists only the sentences with no twin yet, after the big pass.
- **Compare the chunks before `apply`:** list the short `fr` runs and a few Arabic words per chunk. On exp, one helper wrote x as «المجهول», another as «الحرف هذا», a third as `x`.
- **A rewrite equal to another sentence** takes that sentence's twin when it is applied after it (same words, same French). Check the few that change.

## Done

- **4s-m-ln-ex1** (2026-11-27): 1,566 unique sentences in 6 chunks. Clear words ✓, French twins 1,595 / 247 / 732 (exercise, maps with their titles, help). Plus the 1.a changes from the canvas «Question 1.a réécrite».
- **4s-m-exp-ex1** (2026-11-28): 1,857 unique sentences in 6 chunks, then 37 titles by hand. Clear words ✓, French twins 1,857 / 271 / 851.
- **bac2022c-ex4** (2026-11-28): 762 unique sentences in 4 chunks, «Ready» on the first `apply` (titles included). Clear words ✓ (97 before, among them «la variable» for x ×53), French twins 538 / 73 / 384.
- **Left (2026-11-28):** the six probability exercises (bac2022c-ex2, bac2022c-sc-ex2, bac2022p-sc-ex2, the three 3ème), about 9,900 sentence uses.

===== FILE: docs/DECISIONS.md (excerpt) =====
# DECISIONS.md, excerpt: the decisions an exercise builder follows

- **D99. A goal he knows needs its calculation** (owner, 2026-11-22: "in analyse he can write the answer in one line and the app takes it as correct; he needs to write it line by line as in the exam, like « Montrer que f est paire »").
  - **The rule:** on a step whose goal he knows before writing (f(x) for a parity; the « Montrer que » form of f′, and of a similar « Calculer h′(x) »), a line that reaches the goal finishes the step only when the calculation comes before it (on an earlier line of the step, or earlier in the same chain) and the goal is written in its form, not only by its name. `f(−x) = f(x)`, f(x) copied, and `f(−x) = e^(−x)/(1 + e^(−2x)) = f(x)` (the simplification skipped) finish nothing. A whole chain on one line still counts: each "=" is checked, as on the copy.
  - **What he sees:** the line is right, so it is not a mistake (event outcome `unexplained`, like a value alone in probability; never a slip in «Mes erreurs»). The board says «هذي النتيجة يعطيها السؤال. اكتب الحساب اللي يوصّل ليها…» (or, after the start, «التبسيط ناقص…»); on the solo sheet it is «Cette ligne ne compte pas» with that sentence.
  - **Not changed:** a step whose goal he finds himself (the limit's rewritten form, v′(x)) still finishes in one line; probability lines already need their calculation (`bareOk`).
  - **Code:** `ExprSpec.given` and the `skipped` verdict (`src/method/exprLine.ts`), set by `fn_parity` and `fn_derivative`; the old lesson now passes his lines on the way (`Frame.exprLines`); the similar-question review keeps them per step. Arabic reviewed: false.
  - **Then:** the solo sheet's missing domain and conclusion sentences became D100.

- **D100. « Ma copie » in its parts: the copy's sentences are chosen on the sheet** (owner, 2026-11-22: "build A", mockups A1 to A4 at https://claude.ai/artifact/WKRxbEiaJUEEaFEqpV3gv7).
  - **What he sees:** when a question's copy has sentences, the solo sheet shows « Ma copie » in numbered parts, in the exam's order: each sentence part (L'ensemble, La conclusion, La règle...) and one « Le calcul » part with the worksheet (all the line steps). « Choisir la phrase » opens a sheet over the copy with the pick's French sentences. A wrong sentence: «الجملة هاذي ما تتحسبش.» with the trap's own explanation, and he chooses again. The right one is written on the copy. A sentence after the calculation is locked («S'ouvre quand le calcul est fini») until the line steps before it are done. The question ends when every part is written. Then the whole copy, « Question finie », and the next question (or the list). The end card is new for every solo sheet: before, a question finished alone stayed on the sheet with no way on.
  - **Judging:** a sentence is the pick's own card (`copy` on each card, a French `title` on the pick), judged as in the steps (same truth, traps, misconceptions and explanations). A wrong one with a misconception counts in «Mes erreurs» (`kind: 'pick'`). New act field: `choice.frame`; new reasons `solo_pick`, `solo_pick_wrong`. «تعطّلت؟» goes back to the first part not done, a sentence included.
  - **Content:** all 9 picks of bac2022c-ex4 Partie A (A1 to A4) have their sentences; reviewed: false. A question with no sentence of the copy (probability, so far) keeps the lines-only sheet.
  - **Code:** `soloParts`, `soloPick` (`src/hybrid/conductor/conductor.ts`), `SoloPart` (types.ts), `CopyParts.tsx` and `SoloSheet.tsx` (`src/app/screens/hybrid/solo`), the schema's `copy` (`src/content/schema.ts`).
  - **Not done:** a long press does not ask the teacher inside the sentence sheet (it is its own modal); the board still logs no event for a solo act other than the errors.

- **D107. Starting a question, the help boxes, a right line, and the words** (owner, 2026-11-22, canvas «MathClair · Starting a question», https://claude.ai/artifact/KozzYcw87YTBsrqBGGrbTm).
  - **Starting (design A):** on the exam paper the two ways sit in the highlighted «انت هنا» card, where the student taps: «Pas à pas, avec le prof» first, «J'écris la solution seul» under it (when the question has a line to write), then the derja line «تنجم تبدّل الطريقة…». A tap on the card itself starts the steps. The «كيفاش تحب تخدم السؤال هذا؟» panel under the paper is gone. A later question opens scrolled to its card. `QuestionRow` takes `actions` and `onPress`; `ExerciseTab` takes `now`.
  - **The help boxes (design A):** each level is a white card with a picture tile (a bulb, a notebook, the stairs), its French name and a short French subtitle («Pour démarrer», «Sur un petit exemple», «Avec les nombres de l'exercice»). The «le premier sur trois ●○○» stepper is gone. The method's sentences are numbered steps when there are several; the general formula and the example's rule are framed with a «Règle» tag. A level already read folds to its picture and name.
  - **A right line that is not the end of the step:** when it is named by a formula (f(−x), p(A ∩ F)) and he wrote the value alone, his line is read back as «f(−x) = …», and the note only says «سطر مليح. كمّل.» (green). Before, a yellow box said «هذا السطر يحسب: f(−x)», which the owner found unclear.
  - **Words:** «الدالة», «الأُس» and «المتغيّر» are not Tunisian derja. The tutor says «la fonction», «l'exposant» / «les exposants», «la variable» («la variable aléatoire»), and «l'exponentielle» for الأُسّي, each its own French run. Replaced in all content, the Arabic UI texts (rephrased in derja or made French where a string cannot mix letters), and the AI tutor's analysis prompt. `__tests__/derjaWords.test.js` keeps them out. Two French runs with only a space between them swap on screen, so they are one run now (43 merged) and the content lint flags it (`fr_runs_apart`). A short French term (24 characters or fewer) no longer breaks across lines (no-break spaces in the renderer).
  - **Seen on the iPhone 17 Pro simulator:** the paper with the two buttons in the card, the read-back of a right first line, the three help levels.

- **D109. Limit lines and relation lines: the relations built, the limit keys wired** (owner, 2026-11-23: "Yes, build it" on `docs/LIM_RELATION_LINES_PLAN.md`, every default of its §6; order relations, then limits). Numbered D109 because two other D108 entries (the splash, the home) were written at the same time.
  - **What he can write:** on a step whose node has a relation judge, a third row on « f(x) »: < ≤ > ≥ ⇔ 0 (⇒ is read by the engine, no key: open question 3). An encadrement step keeps the calculator with < ≤ > ≥ α; a sign step with < ≤ > ≥. A step whose node has a limit judge gets lim ∞ 0, with the long press on lim (x → +∞, x → −∞, x → a⁺ / a⁻ / a for the step's points, x → □) and on ∞ (+∞, −∞); no step has a limit judge yet (next build). The printed function's name is a chip: f(x) on a line with x, f(□) on a line of numbers (open question 1). Every other pad (parity, derivative, Formules, probability, counting) is unchanged.
  - **The editor:** relations live at the top level like "=" and split the line into sides (term, widen, wrap and the fraction key never cross them); ∞ and α are symbols; the `lim` node is « lim » over « x → point » and covers the rest of its side (`lim_not_at_start`, `lim_without_body`; an empty point is `empty_slot`); in its point, + or − after a number or ")" writes ⁺ or ⁻, at its start the sign (+∞); → or ↑ leaves it; ⌫ removes it whole (undo chip « Limite retirée »). Engine strings (`toLine`): `x^(2)-ln(x)≥x^(2)-x+1`, `(1+ln(x))/x>0⇔1+ln(x)>0`, `lim(x→+∞)e^(-x)=0`, `lim(x→1⁺)1/(x-1)`, `0,47<α<0,48`, `f(0,47)<0`. `serialize`, `deserialize` and `fromExpression(…, {line: true})` round-trip them; a scaffold keeps a lim and the relations locked.
  - **The line reader** (`src/method/lineSides.ts`): splits at depth 0 on ⇔ ⇒ then = < ≤ > ≥, reads each side as a lim side (`lim(x→AT)` + body), an expression in x, a value (numbers, e, ±∞), a form (∞/∞, +∞ − ∞, 0 × ∞, 0/0, by the extended reals of `src/engine/extendedReal.ts`) or α alone; holds ∞ aside as a letter and reads f(u) as the printed expression. The safe parser is unchanged: every older judge answers «unreadable» on the new notation, never «right» (tested on number lines, lines with x and every card of `fn_limit`).
  - **The engine** (`src/engine/relation.ts`): `holdsOn` (a claim for every x of I: nice points, ends, a 400-point grid out to 10⁶ and down to 10⁻⁶, random points, refined minima, exact zero tests at rational points through `src/engine/exactValue.ts`; floats carry their rounding error, and a point where an exponential under- or overflows is dropped), `sameTruthSet` (⇔ and ⇒: same, complement, boundary, subset, superset, different, with the engine's x), `numbersRelate`, `rootIn` and `sideOfRoot` (α decided by the sign of g, never by comparing floats near α). Its «known limits» are in its header.
  - **The judge** (`src/method/relationLine.ts`): claims (a chain from lhs to the form of rhs; `≥ = >` shows `>`; a true claim of another form is a right line on the way, so the copy's two lines `ln(x) − x + 1 ≤ 0` then `ln(x) ≤ x − 1` count; with `given`, the claim alone is a copy, D99), ⇔ chains to a goal form (mirrored goals count), the signs at the bounds (both in one line, `f(0,47) < 0 < f(0,48)`, or one per line) and the encadrement (finished at the asked amplitude; wider is a note, not counted). New slips, each with its «Mes erreurs» French words: « Le sens de l'inégalité » (`ineq_direction`), « Stricte ou large » (`ineq_strict`), « Vraie pour certains x seulement » (`ineq_false_somewhere`, the engine's x shown as its own line under «جرّب بالعدد هذا:»), « Une implication, pas une équivalence » (`iff_only_implies`), « Une inégalité trop faible » (`strict_needed`), « L'encadrement de α » (`alpha_outside`). New notes (not slips): `rel_wide`, `rel_mixed`, `rel_false` (a false relation on numbers: wrong, no slip). Derja reviewed: false.
  - **Templates** (`src/method/templatesRelation.ts`): `fn_relation` (cards rewrite, compare, conclude; `rewriteGoals` makes the rewrite card an `expr` step), `fn_equiv` (rewrite, solve, conclude), `fn_encadrement` (tvi, signs, frame, conclude: the optional closing pick). Every argument is checked at build (the claim holds on its interval, known wrong sides differ, goals have the start's solutions, one sign change, a printed encadrement holds α with the amplitude). Node names: the content's `names`, else `method.relationNode.*` (never the urn words).
  - **Deviation from the plan:** the encadrement's two sign lines are one node (`signs`, finished when both bounds' signs are shown), not `bound_lo` / `bound_hi`, because the board keeps one main line node per card.
  - **Not done here:** the limit engine, the limit judge and `fn_limit_lines` (other builds; the hooks are `GraphNode.limit`, `evaluateLine` in `frame.ts`, `notationOf` in `graph.ts` with `limitPoints`); the AI tutor's analysis prompt (`ma2`); voice for the new lines (open question 9); a «vérifier que» rewrite line written `f(x) − x = …` (the `expr` judge reads no name).
  - **Limits, built after (2026-11-23): the judge** (`src/method/limitLine.ts`, `judgeLimitLine`). A line `lim(x→a) A = lim(x→a) B = … = value`, side by side: a lim side at the step's point whose body equals his last body near the point (`sameNear`) goes on rewriting it; a lim side at another point (or side) is « Le mauvais point » (`lim_wrong_point`); a lim side that is not his function near the point is a part's limit (a lemma, `lim e^(−x) = 0`), judged on its own by `checkLimit`, a right line on the way, never the end (its content slips name it); a form side after a lim side is a right step named «forme indéterminée» when it is one of the engine's forms of that body (`formsAt`), and where the rules give the limit it is « Une forme déterminée » (`not_indeterminate`); a value after a lim side is checked by `checkLimit` (the sign of ∞ swapped is « Le signe de l'infini », `inf_sign`; a content value slip names its road first); values chained by "=" must be equal in the extended reals (`0/(0+1) = 0`, `1/(0+∞) = 0`, open question 5); an expression equal to the lim body after it, or an expression followed by its limit, is « La limite oubliée » (`lim_dropped`, counted in «Mes erreurs», open question 13); a line of expressions only is algebra on the way. Notes, never slips: a value given to a form (`lim_fi_value`), ∞ with no sign (`lim_inf_unsigned`, open question 12), two lim bodies that differ near the point with the same limit (`lim_same_limit`). Limit lines use "=" only (version 1).
  - **When a limit step ends (D99, open questions 4 and 6):** its rewriting card at the first lim body of his function whose operation rules give no forme indéterminée (computed: the content's `goals` are optional, checked at build and shown at the end of the help ladder); its value card on the value, and when the statement prints it (`given`) or the rules find a forme indéterminée (`needsWork`), only after some work on this line or an earlier one: a rewriting (a lim body not in the form of the function), a right form line (never the end itself), a substitution side. The value with no work is a copy when the statement prints it (`expr_show_start`), else «write the calculation» (`show_work`): right, nothing credited, nothing counted. The value card counts the rewriting card's accepted lines as its work (`LimitSpec.workFrom`), so the value alone ends it there, read back «lim_{x→a} f(x) = value» (D107); a line that ends both cards on paper ends both on the solo sheet and in a similar question's review (`also`). With neither, `lim (x²+1) = 2` or the value alone ends it in one line.
  - **The template** (`src/method/templatesLimit.ts`, `fn_limit_lines`, cards `rewrite`, `limit`, `interpret`): a superset of `fn_limit`'s arguments; node `limit_form` (the rewriting) only when the engine finds a forme indéterminée at the point (otherwise the rewriting card is the content's pick «pas de forme indéterminée», the ln exercise's open question 3), node `limit` (the value); labels «lim_{x→a} f(x)», names `method.limitNode.*`; the lim keys with the statement's finite point. Every argument is checked at build (the engine's limit, known and equal to `value`; goals equal near the point with no forme indéterminée; known wrong rewritings, value slips and lemma slips that differ); content the engine cannot confirm is refused. Ex4 A2 stays `fn_limit` (open question 7).
  - **One ∞-table:** `src/engine/extendedReal.ts` now adapts the limit engine's table (`evaluateExtended` in `src/engine/limit.ts`) instead of keeping its own; the form names are the engine's (`inf-inf`, `0*inf`, `inf/inf`, `0/0`; `1^inf`, `0^0`, `inf^0` too). `1/e^(−∞)` is now +∞ on a line (e^(−∞) is 0⁺), as in the engine.
  - **An engine addition:** toward ±∞, a numbers run that an overflow cut after fewer than 8 points is read again on a finer grid (16 points a decade): ex4's own similar question e^(2x)/(1 + e^(4x)) was «unknown» (5 points before e^(4x) overflows) and is now confirmed. Only runs that were unclear can change.
  - **The small additions of the two 4ème Mathématiques exercises** (owner's yes on `docs/exercises/BAC-M-LN-EX1.md` and `BAC-M-EXP-EX1.md`): `fn_derivative` takes `exclude` (its fixed check points skip a pole; the specs skip samples there); `fn_variation` and `fn_sketch` without `top` (no node, the cards are picks); `fn_rewrite` («Vérifier que f(x) = …», cards `idea`, `rewrite`, `conclude`, one `expr` node with the calculation first); `fn_tangent` (cards `slope`, `parallel`, `value`, `line`, `conclude`: the values f′(a) and f(a), exact, then `f′(a)(x − a) + f(a)` with the numbers down to the printed equation; «T : y =» stays on the paper skeleton, a line with y reads nothing). Value lines of an analysis question read e, ln and powers as reals (exact where `exactValue` reaches: ln 1 = 0, e⁰ = 1; else a float within rounding of a small fraction; e and ln 2 alone stay «not a number»), and their calculator gets e, □ⁿ, ln. On ex4 this makes lines such as `e^0/(1+e^0) = 1/2` readable (they were unreadable); nothing it accepted changes.
  - **Still not done:** the AI tutor's analysis prompt (`ma2`) and voice for limit lines; ex4 A2 itself on lim lines (on the owner's yes); the two exercises' content (another build).

- **D111. «Des questions ?»: three prepared questions with prepared answers on every step (built; all 9 exercises written, not yet read by a teacher)** (owner, 2026-11-23: "give like 3 suggestions of question that we think can come in mind of the medium student ... well chosen for each step", then "Yes, prepared answers"; mockup boards H to K on the canvas «MathClair · Aide du prof»; plan `docs/HELP_QUESTIONS_PLAN.md`).
  - **What:** under the two AI buttons of the open help level, «Des questions ?» (folded) opens 3 questions in the student's derja. A tap shows the prepared answer at once, with «Explique autrement» under it for a personal AI version (D110).
  - **Where they live:** both the questions and the answers are stored in each step's help ladder.
    - Claude Code writes them here, from the step's known mistakes and its help levels (owner, 2026-11-23: "why we not use our subscripton"; no API cost, no drafting tool).
    - The checks refuse a value of the question or of its similar questions, a false "=", a copy of a card step's right card and non-Tunisian words.
    - They are read before release (`reviewed: false`).
  - **Size:** 312 steps, 936 questions, exercise by exercise. Done 2026-11-23: all 9 exercises (312 steps, 936 questions), `reviewed: false`; `QUESTIONS_PENDING` (`src/content/help/checks.ts`) is empty. A new exercise needs them at stage 3.
  - **Later:** AI-written follow-ups after an AI answer (board K).

- **D113. Clear for a medium student: the rules every exercise follows, and a check for unclear words** (owner, 2026-11-25, after the retest of «Logarithme, asymptote et tangente» and the canvas «Question 1.a réécrite»: "yes this is better … I hope these clear visuals and enhancements will be for the other and future exercises, so please note this in our exercise builder"; he named القطع, يتعاركو, يربح and عامل مشترك as unclear).
  - **The 14 rules** are in `docs/NEW_EXERCISE.md`, section «Clear for a medium student»:
    - the function always pinned;
    - the deciding fact at level 1, with its curve;
    - limits read in a table;
    - the indeterminate form written as math;
    - one hard thing per step;
    - examples that read their result;
    - math on every card;
    - short derja with the math on its own line, symbols shown, class words in French, no unclear words.
  - **Checked:**
    - `pinnedFunctionIssues` (stage 1);
    - `src/content/clarity.ts` (stages 1 to 3): ✗ in a new exercise, so `--register` refuses it, and ⚠ in the nine already in the app.
  - **Not decided yet:** a derja / simple French switch for the explanations. Proposed, waiting for the owner's choice.

- **D114. The explanations in derja or in simple French: one choice per student (built 2026-11-27; content not translated yet)** (owner, 2026-11-27: «Switch + clearer derja», then "Yes, build it" on the canvas «Derja ou français simple», https://claude.ai/artifact/SMAuyJmdSYVvURMzXj4nNS).
  - **The choice:** asked on the onboarding's last page (page 4, after the two examples; the canvas had it as page 3), kept in the app store (`explain.language.v1`), changed at any time with «Derja | FR» at the top of the lesson's step card. The chip shows only where the exercise or its help has French twins.
  - **What switches:** each tutor sentence's simple-French twin (`"simple"` beside its `"ar"`, `RichSchema`), shown instead of the derja; the app's texts (i18next goes to `fr`). The math, the exam's French and the frame stay. A sentence with no twin stays in derja. «En français» in the long-press selection shows one paragraph's twin whatever the mode. «Demande au prof» and «Le prof» answer in French blocks when French is chosen (said in the turn's text, so the cached rules keep their bytes).
  - **Kept apart from the AI:** components' props and AI answers use `RichPropsSchema` (no twin), so the AI tool schemas and prompts do not move (the golden tests stay).
  - **ln done (2026-11-27):**
    - every tutor sentence of 4s-m-ln-ex1 rewritten in clear derja with its French twin (`docs/DERJA_PASS.md`, tool `tools/exercise/twins.ts`), and its 1.a changes from the approved canvas;
    - `check:exercise` «Ready»: clear words ✓ and twins 1,595 / 247 / 732 (maps counted with their step titles since 2026-11-28);
    - checked on the simulator in both languages.
  - **exp done (2026-11-28):**
    - every tutor sentence of 4s-m-exp-ex1 rewritten the same way: 1,857 unique sentences in 6 chunks, then the 37 finding and map titles by hand;
    - the word choices are now written down in `docs/DERJA_PASS.md`, so all exercises agree (x as its own one-letter French run, never «المجهول»);
    - `check:exercise` «Ready»: clear words ✓ and twins 1,857 / 271 / 851;
    - checked on the simulator in both languages (screens `docs/language-switch/exp-*`).
  - **App texts take their direction from their first letter (2026-11-28):** a style forced `writingDirection: 'rtl'` on the app's texts, so in French their full stop went to the start of the line (« .sur un mot »). A run of every test in French found 306 such texts.
    - The forced direction is gone from about 80 app-text styles in about 40 files. Each text now reads from its first letter: derja right to left, as before; French left to right.
    - This is safe because every derja app string starts with an Arabic letter. `src/i18n/direction.test.ts` keeps it so.
    - Derja content keeps its forced direction, because it can start with a French run: the exercise's sentences, his own words, quotes, the AI's text.
    - Guard: `src/app/screens/hybrid/FrenchDirection.test.tsx` renders a question in French (start card, steps, «Ma copie») and fails on any French text laid out right to left.
    - Left as they are: the old feed's lines card, whose message is a derja sentence built from app text, and the AI chat's buttons, already wrapped in left-to-right marks. Also fixed: «L'erreur est dans le le dénominateur».
    - Screens: `docs/language-switch/rtl-sweep-*`.
  - **ex4 done (2026-11-28):** every tutor sentence of bac2022c-ex4 rewritten the same way (762 unique sentences in 4 chunks). `check:exercise` «Ready» on the first apply: clear words ✓ (97 unclear before), twins 538 / 73 / 384. Checked on the simulator in both languages (`docs/language-switch/ex4-*`).
  - **Next:** the six probability exercises. The builder counts the twins (✗ new, ⚠ in the app).
  - **Still to read:** the derja by a Tunisian teacher, the French by the owner (both `reviewed: false`).

- **D122. The owner's derja word review** (owner, 2026-11-30, from the doc «Mots en derja à vérifier» and a reviewer's report). Numerator / denominator are «البسط» / «المقام» («الفوق / التحت» stay only for above / below: which curve is above, a bound from above or below); the student's method is «الطريقة» (was «الوصفة»); one ball is «كورة حمرة / بيضة / كحلة»; an earlier question is «كي قرينا». Every math word whose French is simple goes in French as its own `fr` run, the Arabic around it agreeing with the French gender (list in `docs/DERJA_PASS.md`, «Owner's word review»); «الكسر», «الصفر», «البسط», «المقام», «العدد», «النتيجة» stay Arabic. Applied to all content and the Arabic UI texts, the AI prompts (`promptAnalysis.ts`, `help/prompt.ts`, `workedExample.ts`) and their pinned hashes; old-version fixtures left as they were. A sentence where the French word would sit right next to another French run, or would leave no Arabic at all, keeps its Arabic word. Still `reviewed: false` until a Tunisian maths teacher reads it.

- **D123. «و» before a French word keeps its space** (owner, 2026-11-30, after the simulator check of D122). A «و» alone at the end of an Arabic run, touching the next French run («، و» + `on factorise`, «A و» + `F`), is drawn against the Latin letters and reads like a «g» («on factoriseg», «Fg A»). A space now follows it in all 1,274 places (69 content files; frozen fixtures had none). `findRunIssues` (`src/lesson/rich/runs.ts`) flags it as `waw_glued_to_fr`, so the content loader, `check:exercise`, the help checks and the twins tool refuse it. The AI's runs already got this space from `spaceRunBoundaries`. Other prefixes glued to French («الـfacteur», «بـ», «لـ») read fine and are unchanged.

- **D125. Help in three kinds, chosen by what helps him** (owner, 2026-12-03, from the canvas «MathClair · Comment il comprend (aide adaptée)», https://claude.ai/artifact/VhbKoAhaeFBY9b9vVpmCos). Nothing built yet.
  - **Kinds:** «Dessin» (a picture: curve, tree, urn, figure), «Exemple» (small numbers), «Règle» (the rule in 2–3 clean lines). No fourth kind for now.
  - **Where:** level 1 («L'idée») and level 2 of «Je ne sais pas» both come in the three kinds, and «Explique autrement» starts with his kind. Level 3 (the method on our numbers) stays the same for everyone.
  - **He sees the three tabs** and can switch with one tap; his best kind opens first, with one line saying why.
  - **The signal:** a kind «helped» when his next try on that step is right with no more help, judged by the engine. The profile keeps one count per kind.
  - **«Ce qui t'aide» shows in his profile**, kind words only, with «Commencer toujours par: Automatique».
  - **Warm-up first guess:** one tap («Quand tu bloques, qu'est-ce qui t'aide le plus ?»); what he does replaces it.
  - **All three kinds are written by us for now** (not the AI live), so the help works with no AI; the AI may take over «Exemple» later. Every number comes from the engine.
  - **When a kind leads:** once its «helped» count is ahead of each other kind by 2 (owner, choice 7); until then the order is Dessin → Exemple → Règle, or his warm-up answer first.
- The three tabs always read left to right, «Dessin» on the left, in derja too (owner, 2026-12-03).
  - Applies to every exercise: the 20 built ones are migrated, and `docs/NEW_EXERCISE.md` stage 3 requires the kinds before the content batch.

- **D128. Content by a list of 3 exercises per chapter, shared between sections, checked against Tunisian séries and devoirs** (owner, 2026-12-06). Plan and progress: `docs/CONTENT_PLAN.md`. Before building more exercises, 3 exercises are listed for every chapter of every class. The gap map of those exercises gives the missing engine pieces, which are built one at a time with a pilot; the exercises follow in batches behind each piece. More exercises per chapter come later, as needed.
  - **Sharing:** an exercise is written once and tagged for every section whose programme contains all of it; a section gets its own only where its programme differs.
  - **Tunisian pedagogy:** before writing a chapter's exercises, read the CNP textbook, the programme, and the séries and devoirs available online for that class and section (devoir.tn, sigmaths.net, tadris.tn; the official papers for the Bac). List the ones read in the chapter's file. They guide the question types, order, notation and level; our text is our own, never copied.
  - The 3 exercises of a chapter cover its question types (one basic, one classic devoir, one bac or end-of-term style).
  - Launch bar: assumed to be 3 per chapter, with 6 as the later target (owner may correct).
  - 2026-12-06, after A1–A3 (`docs/content/SHARING.md`): the filling rule is approved (lightest group 3 core; each deeper group 2 core + 1 own; Bac: 1 of the 3 from the section's own bac paper). The 11 chapters that have faded from real devoirs (1ère quart de tour, sections planes, exploitation de l'information; 3ème M statistiques; 3ème SI logique, numération; Bac M coniques, statistiques; Bac SE équations différentielles; Bac SI probabilités, variables aléatoires) stay in the app with **1 exercise each, built last**.
  - 2026-12-07, first shared exercise (`4s-ln-ex2`, owner «Yes, all four»): an exercise shared between sections has no `section` field. It is linked in each section's chapter (`src/content/curriculumMap.json`), all of one year, never a bac paper (`src/content/curriculum.test.ts`). It shows no section tag in the picker and the lesson; the home card names the student's own section (`home.section.*`, now for every section).
  - 2026-12-08 (owner «Yes, keep the rule»): a guest's 3 free exercises stay the first 3 of his class in programme order (`defaultOpen`, `src/account/state.ts`), shared exercises included. A Bac Sc. exp. guest therefore no longer gets a bac paper free; the server's open list can still name others.
  - 2026-12-11 (owner «Yes, A for both»): the area under a curve (`comp.AreaUnderCurve`, pack D) is built from mockup A «Les quatre bords» of `docs/content/mockups/area-under-curve-mockups.html`, with B's tap-to-hatch as a mode; C later. The plane geometry screen (`comp.GeometryCanvas`, pack G) is built from mockup A «Figure épinglée» of `docs/content/mockups/geometry-canvas-mockups.html`; B and C are not built. Pack G's six other questions (`docs/content/PACK_G_PLAN.md` (e)) keep their defaults until the owner says otherwise.
  - 2026-12-12 (owner «lets go 2 per chapter and when we finish all the chapters then we will start adding new ones»): **the launch target is 2 exercises per chapter slot**, every slot of every class and section, no empty chapter. Chapters that already have 3 keep them. The 3rd exercise per chapter comes after every chapter has 2. Count that day: 178 slots: 37 with 3, 35 with 2, 24 with 1, 82 with none; about 100 to 115 exercises still to build (shared between sections), most of them blocked on the vector, space, transformation, arithmetic, statistics and sequence pieces. 7 slots have only one planned exercise and need a second one listed: 3s-m.statistiques, 3s-si.logique, 3s-si.systemes-de-numeration, 4s-m.coniques, 4s-m.statistiques, 4s-si.probabilites, 4s-si.variables-aleatoires.
  - 2026-12-14 (owner «A, keep defaults»): pack V (vectors and repère, plan `docs/content/PACK_V_PLAN.md`) is built from mockup A «Flèche sur le pad» of `docs/content/mockups/vector-line-mockups.html`: he types → and two letters (pad or taps on the pinned figure); after «Vérifier» the figure draws his arrows head to tail, a wrong line shows them opposite (dashed, not colour alone). Defaults kept: components as a column, points A(−2 ; 1), «;» and «,» both read; sets of points picked from engine-sampled cards before LocusTracer; the scalar product (3ème) is slice V4 of this pack; arccos key on scalar-product steps only; order V1, then V4 and V2 together, then V3. B and C are not built (C may become a «ما نعرفش» level later).
  - 2026-12-12 (owner «A, keep defaults»): the trig circle (`comp.TrigCircle`, pack F) is built from mockup A «Toucher les graduations» of `docs/content/mockups/trig-circle-mockups.html`; B and C are not built. Pack F's six other questions (`docs/content/PACK_F_PLAN.md` (e)) keep their defaults: pilot 3s-gp-tr-6 now, then 3s-gp-tr-3 as the circle's test; ≡, ℤ and the pair chips on the pad; the sign of cos a from the interval is a pick; non-remarkable values stay «Bientôt»; inequations read on the circle then written as a set; degrees wait for F4.
  - 2026-12-12 (owner «A, keep defaults»): the complex plane (`comp.ComplexPlane`, pack J) is built from mockup A «Repère + affixes» of `docs/content/mockups/complex-plane-mockups.html` (G1's GeometryCanvas in repère mode); B and C are not built. Pack J's six other questions (`docs/content/PACK_J_PLAN.md` (e)) keep their defaults: the conjugate bar key writes conj(□); √(−9) refused with a named note; δ by lines when the paper asks; any measure on an argument line, the principal one only when asked; exact on multiples of π/12, else 10⁻⁹; no e^{iθ} key on 3ème steps.
  - 2026-12-08 (owner «A + C»): «Tracer la courbe» (`tpl.curve_draw`, pack C) is built from mockups A and C of `docs/content/mockups/curve_draw_mockups.html`: the student taps grid points (A); a tangent is drawn in two steps, the point then «avance / monte» (C). Option B (sliding along the curve) is not built.

===== FILE: docs/content/SHARING.md =====
# Which exercises can be shared between sections (step A1 of CONTENT_PLAN.md)

Built 2026-12-06 from the official programme «Programmes de mathématiques, 3ème & 4ème années» (Sept. 2006, https://www.sigmaths.net/Programme%20math_3_4.pdf):
- 3ème: Maths p. 8–15, Sc. exp p. 16–22, Sc. techniques p. 23–27, Sc. info p. 28–34;
- 4ème: Maths p. 44–51, Sc. exp p. 52–57, Sc. techniques p. 58–63, Sc. info p. 64–70.

Two textbooks with a text layer were also read: 4ème Maths tome 2 and 4ème Sc. info. The other 4ème books are scans and were not read.

`reviewed: false`. Step A2 is the owner's reading. **Step A3 (séries, devoirs and bac papers read online, 2026-12-06) corrected the programme in several places: see «What the séries and devoirs changed» at the end, which wins over the tables where they disagree.** Per-class details: `docs/content/sources/<track>.md`.

**1ère and 2ème need no table.** Each is one class: 1ère is common to all students, and 2ème Sciences and Technologie de l'informatique share one programme and one textbook (one track, `2s-sc`).

Section codes: **M** Mathématiques, **SE** Sciences expérimentales, **ST** Sciences techniques, **SI** Sciences de l'informatique.

## What the programmes say, in short

- **M and SE have word-for-word the same analysis programme, in 3ème and in 4ème.** Their analysis exercises can always be shared.
- **They differ elsewhere:**
  - 3ème: SE has no rotations, no produit vectoriel, no sphère and no arithmetic.
  - 4ème: M alone has isométries, déplacements, similitudes, coniques, arithmetic and the transformations of space.
- **ST is a lighter M:**
  - limits are intuitive, «no definitions»;
  - every theorem is admitted;
  - in 3ème, finding an oblique asymptote is «hors programme».
- **SI is lighter still:**
  - in 4ème, no trigonometric functions at all;
  - complex numbers without argument, trigonometric or exponential form;
  - SI's own chapters: logique, systèmes de numération, systèmes linéaires (and arithmetic).
- **4ème probability, random variables and statistics have the same text in all four sections.**

## How an exercise is shared

Each «topic» below groups the chapters of different sections that teach the same mathematics; titles often differ. A topic gets one of three verdicts:

- **SHARE ALL:** one exercise fits every section listed, as it is.
- **CORE + EXTRA:** exercises on the common core fit every section; a section that goes further also gets an exercise of its own for its extra content.
- **OWN:** the chapter exists in one section only.

**How the 3 per chapter are filled** (proposed; the owner may change it):
- **SHARE ALL:** 3 shared exercises.
- **CORE + EXTRA:**
  - the lightest group gets 3 core exercises;
  - each deeper group gets 2 of those core exercises + 1 of its own, on its extra content.
- **OWN:** 3 of its own.
- **Bac year only:** of each chapter's 3, the «bac-style» one comes from **that section's own bac papers**, because the same chapter is asked at different depths in each section's bac.

Rules for every shared exercise:
- **Wording:** no «prove the theorem» or «by the definition» question when ST or SI is in the share (their theorems are admitted).
- **4ème SI:** no sin/cos/tan in an analysis exercise shared with SI.
- **SI complex numbers:** only modulus, conjugate and equations.
- **3ème ST:** an oblique asymptote is asked as «show this line is an asymptote» or «deduce it» after a given decomposition, not «find a and b» (A3).
- **Notions taught later:** an exercise uses only notions every section in its share has already been taught. Chapter order differs: in 4ème, ST does integrals after exp and sequences last, and SI does sequences first.
- **Neutral names:** where the sections name a notion differently, the exercise avoids the name. For example, «déterminant de trois vecteurs» in M/SE is «produit mixte» in ST.

## 3ème année

| # | Topic | Chapters (M / SE / ST / SI) | Common core | Who goes further, with what | Verdict |
|---|---|---|---|---|---|
| T1 | General facts on functions | `generalites-sur-les-fonctions` in all four | domain, parity, periodicity, variations, extrema, operations | M/SE: domain of √f (f polynomial or rational), majorant/minorant, restriction. ST also lists second-degree equations and inequations. | CORE + EXTRA (M/SE) |
| T2 | Limits, asymptotes | M/SE `limites-et-continuite` + `limites-et-asymptotes`; ST `notion-de-limite`; SI `limites-continuite` | limits at a point and at infinity, operations, asymptotes x=a, y=b, branches infinies (intuitive) | M/SE: definitions, prolongement par continuité, limit through the nombre dérivé, a rewrite to find a limit. **Finding an oblique asymptote: M, SE, SI; not ST.** | CORE + EXTRA (M/SE; an oblique-asymptote exercise for M/SE/SI) |
| T3 | Continuity | M/SE `continuite`; ST `continuite`; SI `limites-continuite` | continuity at a point or on an interval, from a formula or a graph | M/SE: image of an interval, f(x)=k has a solution (theorem not named «TVI»), dichotomy | CORE + EXTRA (M/SE) |
| T4 | Nombre dérivé, tangent | M/SE `nombre-derive`; ST/SI `derivabilite` | taux d'accroissement, tangent and half-tangents, approximate value | M/SE: approximation affine named, nombre dérivé used for a limit | CORE + EXTRA (small, M/SE) |
| T5 | Derivative, variations | M/SE `fonction-derivee`; ST `derivabilite`; SI `fonctions-derivees` | derivative by operations, sign of f′ → variations, extrema | none | SHARE ALL |
| T6 | Étude de fonctions | M/SE/ST `etude-de-fonctions`; SI `etude-fonctions-polynomes` + `etude-fonctions-rationnelles` | polynomials (degrees 1–3, bicarrées), affines par intervalles, (ax+b)/(cx+d), (ax²+bx+c)/(dx+e), √(ax+b), symmetry, relative position | M/SE/ST: (ax²+bx+c)/(dx²+ex+f), √(ax²+bx+c), a curve drawn from another | CORE + EXTRA (M/SE/ST; oblique asymptote not for ST) |
| T7 | Circular functions | M/SE `fonctions-trigonometriques`; ST `fonctions-circulaires`; SI `etude-fonctions-rationnelles` (trig part) | sin(ax+b), cos(ax+b) | M/SE/ST: tan | CORE + EXTRA (tan: M/SE/ST) |
| T8 | Sequences | M/SE `suites-reelles` + `limites-de-suites-reelles`; ST/SI `suites-reelles` | arithmetic and geometric, sum of a geometric sequence, its limit, u(n+1)=a·u(n)+b with an auxiliary geometric sequence | M/SE/ST: homographic f. M/SE only: u(n)=f(n), monotone and bounded by récurrence, convergence by definition, 3 comparison theorems (proved) | CORE + EXTRA. `limites-de-suites-reelles` is M+SE only (SHARE ALL between them). |
| T9 | Dot product in the plane | M/SE/ST `produit-scalaire-dans-le-plan`; SI `produit-scalaire` | lengths and angles, Al-Kashi, equation of a line or a circle | M/SE/ST: lieux, configurations, lignes de niveau (unsure whether SI covers them) | SHARE ALL for computations; lignes de niveau M/SE/ST |
| T10 | Angles orientés | M/SE/ST `angles-orientes`; SI: arcs orientés only, inside `trigonometrie` | oriented arcs, a measure of an angle, trig circle | M/SE: mesure principale, inscribed angle, déterminant of two vectors, sets of points (MA,MB) ≡ α | CORE + EXTRA (M/SE) |
| T11 | Trigonometry | M/SE `trigonometrie`; ST `formules-trigonometriques` + `equations-trigonometriques`; SI `trigonometrie` | cos/sin/tan of a real, addition and double-angle formulas, cos x = c and sin x = c | M/SE/ST: cos(ax+b)=c, tan x = c, inequations; M/SE: coordonnées polaires, a cos x + b sin x = r cos(x−φ) | CORE + EXTRA (two groups) |
| T12 | Complex numbers | M/SE/ST `nombres-complexes` | algebraic and trig form, affixe, conjugate, modulus and argument | none | SHARE ALL (M/SE/ST) |
| T13 | Vectors in space | M/SE/ST `vecteurs-de-l-espace` | operations, a basis of three vectors | name det(u,v,w) in no shared exercise | SHARE ALL (M/SE/ST) |
| T14 | Dot product in space | M `produit-scalaire-et-vectoriel-espace` (part); SE `produit-scalaire-dans-l-espace`; ST `produit-scalaire-espace` | same text in all three | none | SHARE ALL (M/SE/ST) |
| T15 | Produit vectoriel | M `produit-scalaire-et-vectoriel-espace` (part); ST `produit-vectoriel-mixte` | properties, areas, sets of points | «produit mixte» named only in ST (unsure for M) | SHARE ALL (M+ST) |
| T16 | Lines and planes in space | M `droites-plans-sphere` (part); SE `droites-et-plans`; ST `droites-et-plans-de-l-espace` | parametric line and plane, cartesian plane, intersections | M/SE: cartesian equations of a line, relative position | CORE + EXTRA (M/SE) |
| T17 | Dénombrement | `denombrement` in all four | arrangements, permutations, combinaisons, binomial formula | nᵖ named in ST/SI (unsure in M/SE) | SHARE ALL |
| T18 | Probability | `probabilites` in all four | probability on a finite set, union and intersection, equiprobability | M/SE: successive trials, trees | CORE + EXTRA (M/SE) |
| T19 | Statistics | M/SE/ST `statistiques` (SI: none) | one-variable and two-variable series, point moyen | M/SE: distribution normale | CORE + EXTRA (M/SE) |
| T20 | Arithmetic | M `divisibilite` + `nombres-premiers`; SI `arithmetique` | division euclidienne, PGCD, PPCM, Gauss, primes | M: Fermat, decomposition, primality by √n, notations a\|b, ∧, ∨; SI: crible, sets of divisors | CORE + EXTRA (M) |

**3ème OWN chapters:**
- **M:**
  - `rotations` (definition, properties, composing two rotations with the same centre);
  - the sphère part of `droites-plans-sphere`.
- **SI:**
  - `logique` (propositions, truth tables, De Morgan, contraposée);
  - `systemes-de-numeration` (bases 2, 8, 16);
  - `systemes-lineaires` (2×2 to 3×3, substitution, Gauss pivot).

## 4ème année (Bac)

| # | Topic | Chapters (M / SE / ST / SI) | Common core | Who goes further, with what | Verdict |
|---|---|---|---|---|---|
| B1 | Limits and continuity | M/SE/ST `continuite-et-limites`; SI `limites-de-fonctions` + `continuite` | limit operations, order, composition, TVI, bijection, asymptotes, dichotomy | M/SE: continuous on [a,b] is bounded and reaches its bounds. **SI: no trig.** | CORE + EXTRA (core without trig) |
| B2 | Derivatives | `derivabilite` (M/SE/ST); SI `derivation-primitives` | derivative, composition, variations, f″ and inflexion, derivative of a reciprocal, inequalities des accroissements finis | M/SE prove, ST/SI admit; SI has no affine approximation and no trig | SHARE ALL (non-trig) |
| B3 | Reciprocal functions | M/SE `fonctions-reciproques`; ST `fonction-strictement-monotone`; SI `continuite` (part IV) | bijection, curve of f⁻¹, (f⁻¹)′, x^(1/n) | reciprocals of trig functions in M/SE: unsure | CORE + EXTRA |
| B4 | Function study | SE/ST/SI `etude-de-fonctions` (M: inside other chapters) | polynomial and rational functions | M/SE/ST: trig functions | CORE + EXTRA (trig: M/SE/ST) |
| B5 | Primitives | `primitives` (M/SE/ST); SI `derivation-primitives` | primitives of usual functions, the one that vanishes at a | none (no trig for SI) | SHARE ALL |
| B6 | Integrals | `integrales` in all four | F(b)−F(a), linearity, Chasles, positivity, **integration by parts**, mean value, areas | M/SE/ST: volumes. M/SE: x ↦ ∫ₐ^{v(x)} f, integral sequences, rectangle method | CORE + EXTRA (two groups) |
| B7 | Logarithm | `fonction-logarithme` in all four | ln, limits, ln(u(x)) | M/SE: x^r; the SI book adds log decimal | SHARE ALL (core) |
| B8 | Exponential | `fonction-exponentielle` in all four | exp, limits, e^{u(x)}, a^x | M/SE: x^r as a family | SHARE ALL (core) |
| B9 | Sequences | `suites-reelles` in all four | bounds, monotone convergence, comparison, u(n+1)=f(u(n)) and l = f(l) | M/SE: suites adjacentes, integral sequences; SI: an algorithm or flowchart | CORE + EXTRA (M/SE) |
| B10 | Differential equations | M/SE `equations-differentielles` | y′ = ay + b, y″ + ω²y = 0 | none | SHARE ALL (M+SE) |
| B11 | Complex numbers | M `nombres-complexes`; SE/ST `nombres-complexes` + `equations-a-coefficients-complexes`; SI `nombres-complexes` | **for all four:** algebraic form, conjugate, modulus, square roots, second-degree equations | M/SE/ST: argument, trig and exponential forms, Euler, nth roots. M: translations, homothéties, rotations in complex form | CORE + EXTRA (three levels) |
| B12 | Space geometry | M `geometrie-dans-l-espace`; SE `produit-scalaire-vectoriel-espace` + `droites-plans-spheres`; ST `produit-scalaire-vectoriel-mixte` + `droites-et-plans-dans-l-espace` | dot and cross products, distances, lines, planes, sphere (SE and ST: identical text) | M: translations and homothéties of space | CORE + EXTRA (M) |
| B13 | Probability | M `probabilites`; SE/ST `probabilites-ensemble-fini`; SI `probabilites` | **same text in all four:** conditional probability, independence, total probability, Bayes, trees | none | SHARE ALL |
| B14 | Random variables | M `probabilites`; SE/ST/SI `variables-aleatoires` | **same text in all four:** law, E, V, σ, Bernoulli, binomial, uniform and exponential laws, cumulative distribution function | none | SHARE ALL |
| B15 | Statistics | `statistiques` in all four | **same text in all four:** two variables, covariance, correlation, regression lines (least squares, Mayer) | none | SHARE ALL |
| B16 | Arithmetic | M `divisibilite` + `identite-de-bezout`; SI `arithmetique` | **same programme text:** divisibility, congruences, PGCD/PPCM, Bézout, ax + by = c | M book: Fermat, inverse mod n | CORE + EXTRA (M) |

**4ème OWN chapters:**
- **M:**
  - `isometries-du-plan`;
  - `deplacements`;
  - `similitudes`;
  - `coniques`.
- **SI:**
  - `systemes-lineaires` (matrices up to 3×3, determinants, inverse, systems). A «three planes» exercise from SE/ST could be reworded for it (unsure).

## What this means for the count (estimate)

Counted with the filling rule above:
- one count per topic, plus 1 per deeper group;
- OWN chapters: 3 each;
- Bac: 2 shared + 1 from each section's own bac paper per chapter.

| Year | Chapter slots × 3 (no sharing) | With sharing (estimate) | Already written (lists, not built) |
|---|---|---|---|
| 1ère | 48 | 48 | 32 |
| 2ème | 57 | 57 | 38 |
| 3ème | 231 | about 92 | 40 (Sc. exp) |
| Bac | 198 | about 110 to 120 (66 of them from the bac papers) | the bac Maths papers (18 papers; they fill the 19 M slots' bac-style exercise) |
| **Total** | **534** | **about 300** | |

Sharing cuts the work from 534 to about 300 exercises (about 40 % less). About 130 of those 300 are already written (the 110 in the 1ère, 2ème and 3ème Sc. exp lists) or exist as bac Maths exercises. The other sections' bac papers (SE, ST, SI) still have to be collected.

## To check in step A3 (séries and devoirs online): all answered, see the next section

These are things the programme leaves open; the séries and devoirs of each section will tell:
1. **Programme age:** the programme is from 2006. Any later reduction (allègement) is not in it.
   - The 4ème SI programme still lists graph theory and lines and planes in space, but the SI textbook has neither, so they were probably dropped.
2. **Récurrence** has no chapter of its own in any section. It is probably taught inside suites (M/SE/ST) and logique (SI).
3. **3ème ST:**
   - second-degree equations and inequations have no chapter (probably inside généralités);
   - which trig equations ST really solves: cos x = c, or cos(ax+b) = c.
4. **«Produit mixte» vs «déterminant de trois vecteurs»:** what M uses.
5. **nᵖ** (applications of a finite set) in M/SE dénombrement.
6. **Lignes de niveau** in SI.
7. **Reciprocals of trig functions** in 4ème M/SE.
8. **Congruences** in 3ème M `divisibilite`.
9. **x^r** in 4ème ST.

## Possible changes to the curriculum map (not made; owner to say)

- 4ème SI: graph theory and space geometry are not in the map. Leave them out if A3 confirms they were dropped.
- 3ème: no change; every programme block has a chapter.

## What the séries and devoirs changed (A3, 2026-12-06)

Six readers went through about 500 documents: devoirs, séries and bac papers, mostly from 2018 or later, from devoir.tn, devoirat.net and sigmaths.net. Details and links are in `docs/content/sources/`. Counts are their reading notes (about ±2).

### Corrections to the tables

**3ème**
- **M vs SE analysis:** the basic and devoir exercises are shared as they are; the same teachers give both classes the same functions and steps. The hard / bac-style exercise is a Maths extra. Maths-only extras seen:
  - double-radical limits;
  - x − E(x);
  - TVI with an encadrement to 10⁻³;
  - abstract function families;
  - √ with vertical half-tangents;
  - a parameter for continuity and derivability.
- **ST goes beyond its 2006 text.** Teachers ask:
  - oblique asymptotes (show or deduce), f″ and inflexion, the approximation affine, existence of a solution on an interval (T2, T4, T6);
  - cos(ax+b) = c and a cos x + b sin x = r cos(x−φ) (T11).

  So ST joins the M/SE group for these extras: T11 becomes core + one extra group (M/SE/ST).
- **SI:**
  - SI asks tan and cos(2x) = c (T7, T11), and lignes de niveau (T9).
  - Its own chapters are barely tested: `logique` once in 38 papers, `systemes-de-numeration` never.
  - Récurrence is taught at the start of `arithmetique`.
- **T20 arithmetic, M:** congruences a ≡ b [n] are not used in 3ème, only remainders and divisibility. Récurrence for M lives in `divisibilite` (4³ᵏ − 1 divisible by 7, Σk²).
- **T15:** M writes AB∧AC and never says «produit mixte»; ST never says it either.
- **T17:** nᵖ is used in all sections, without its name.

**Bac year**
- **B6 integrals:**
  - x ↦ ∫ₐ^{v(x)} f and integral sequences are also in SE and ST devoirs, so the extra group is M/SE/ST, not M/SE.
  - **Volumes of revolution are asked nowhere** (0 devoirs, 0 bac papers in SE or ST): drop them from the extras.
  - SI: areas and integration by parts only.
- **B3:** reciprocals of trig functions are asked in M (written tan⁻¹, never «arctan») and in SE. M has a standard skeleton: h = f(cos²x) bijective, the derivative of h⁻¹, k(x) + k(1/x) constant.
- **B9:** suites adjacentes are SE (and M) only, 0 in ST. ST bac papers ask a récurrence by name in 9 of 9.
- **B10:** differential equations: in M devoirs only the first order is really solved (the second order is a QCM or V/F). In SE they are in 2018-19 devoirs but in 0 of the 10 SE bac papers of 2022–26.
- **B12:** SE and ST use the same space-geometry questions (sharing confirmed). There is no produit mixte; a volume is a third of the base area times a distance.
- **B11:** the SE bac complex exercise opens with a second-degree equation (10 of 10 papers), usually with a hint (Δ = (…)² or a given root). SI never asks an argument or an exponential form.
- **4ème SI:**
  - graph theory left the programme in 2009/10 (stated in the 2009 bac correction);
  - space geometry is gone from the exams;
  - reciprocal functions are in 2018-25 devoirs but in no SI bac paper since 2022;
  - probability is in no SI bac paper since 2018 (devoirs until 2017-18);
  - trig appears only in bounds such as |sin x| ≤ 1.

### Chapters that seem to have faded (owner decided 2026-12-06: 1 exercise each, built last)

In the papers read, these chapters stop appearing after some year, but no official lightened programme was found to confirm it:

| Class | Chapter | What the readers saw |
|---|---|---|
| 1ère | `quart-de-tour`, `sections-planes-d-un-solide`, `exploitation-de-l-information` | in every paper up to May 2018, in none of 2018-19 to 2021-22 |
| 3ème M | `statistiques` | in no Maths paper since 2010-11 (0 of 46 since 2013); Sc. exp still has it |
| 3ème SI | `logique`, `systemes-de-numeration` | once and never in 38 papers |
| Bac M | `coniques`, `statistiques` | 0 of 31 devoirs since 2020-21; never a whole bac exercise |
| Bac SE | `equations-differentielles` | 2018-19 devoirs only, 0 bac 2022–26 |
| Bac SI | `probabilites`, `variables-aleatoires` | devoirs until 2017-18, no bac since 2018 |

**Decided (owner, 2026-12-06):** keep each of these chapters in the app (it is still in the textbook, and a teacher may still teach it), but give it **1 exercise instead of 3**, and build it last.

### What real devoirs look like (for every A4 writer)

- **A QCM or V/F opener** («avec justification») of 3 to 4 points starts most devoirs de contrôle n°1 and about 1 paper in 4.
- **Graph reading** is everywhere: «number of solutions of f(x) = m», limits and branches read on a curve, f(|x|) and |f| curves, u₁ to u₃ built on the curve with y = x (ST bac).
- **Stories are rare in geometry and analysis.** They appear in systems, statistics and some optimisation problems.
- **Habits by class:**
  - 1ère: «I = B*C» for a midpoint; systems «deduce» a second system in |x|, x², √x or 1/y.
  - 2ème: barycentre exercises end with sets of points ‖aMA + bMB + cMC‖ = k; images are written f⟨(AC)⟩; «sans calculer Δ» with sums like x₁³ + x₂³; u(n+1) = a·u(n) + b with an auxiliary geometric sequence, already in 2ème.
- **Exercises are reused** across years and schools, sometimes word for word, and the year a site gives a file is often wrong (only the printed date counts).
- **Bac shapes:**
  - ST: complex and analysis 9/9, space 8/9, a sequence 6/9; probability and statistics mostly in the contrôle session.
  - SI since 2022: complex first, then two or three of arithmetic, matrices, statistics and a sequence, then ln or exp analysis worth 6–7 points; statistics only in the contrôle session.
  - SE: space geometry left the bac in 2022–23, then came back in every paper of 2024–26; statistics in the contrôle sessions, often with a ln-transformed second model.

### The existing lists need reshaping, not only a 3rd exercise (A5)

The 110 written exercises (1ère, 2ème, 3ème Sc. exp) mostly have a good first exercise. The second is usually a story («voiture–antenne», «toboggan», «grande roue», clock face, bridge, ice-cream cone), and no paper has stories like these. Some topics they teach are absent from real 3ème Sc. exp papers: dichotomie, tan study, binomial formula, one-variable statistics. A5 keeps a story as the «basic» exercise where it fits, and makes the other two devoir-shaped. The per-chapter advice is in each class file («Existing 2 / 3rd» lines).

### Bac papers of the other sections

- **Sc. exp:** all 10 papers of 2022–26 found.
- **Technique:** 9 found; 2024 contrôle missing.
- **Info:** 7 found; 2024 principale, 2024 contrôle and 2025 contrôle missing.

Each paper's overview (points, chapter, one line) is in `docs/content/sources/4s-se.md`, `4s-st.md` and `4s-si.md`. The exact file links (their names carry teacher names, so they are kept out of the project) are in `~/Documents/reactnative/tteclair-sources/2026-12-06-a3/`.

===== FILE: docs/HELP_KINDS_PLAN.md =====
# Help in three kinds, chosen by what helps him (D125)

Owner decision D125 (2026-12-03), from the canvas «MathClair · Comment il comprend (aide adaptée)»:
https://claude.ai/artifact/VhbKoAhaeFBY9b9vVpmCos

## What the student gets

- Levels 1 and 2 of «Je ne sais pas» each come in three kinds: **Dessin** (a picture), **Exemple** (small numbers), **Règle** (the rule in clean lines).
- The kind that has helped **him** most opens first. He sees the three tabs and can switch with one tap.
- Level 3 (the method on the exercise's numbers, with the line to fill) is the same for everyone.
- «Explique autrement» (the AI) starts with his kind.
- His profile shows «Ce qui t'aide», with «Commencer toujours par: Automatique».
- The warm-up asks once: «Quand tu bloques en maths, qu'est-ce qui t'aide le plus ?».

## How the app learns his kind

- A kind **helped** on a step when his next try on that step is right with no more help opened. The engine judges it, never the AI.
- The profile keeps one count per kind: shown, helped.
- A kind leads once its «helped» count is ahead of each other kind by **2**. Until then the order is his warm-up answer first, then Dessin → Exemple → Règle.
- He can fix the first kind in his profile; then the counts are kept but do not change the order.

## What one step carries (the content format)

Today a step's ladder has `idea` (level 1), `example` (level 2) and `method` (level 3). Two of the six kind slots already exist:

| | Dessin | Exemple | Règle |
|---|---|---|---|
| Level 1 | `kinds.idea.picture` (new) | `kinds.idea.example` (new) | `idea` (today's words + legend) |
| Level 2 | `kinds.example.picture` (new) | `example` (today's solved example) | `kinds.example.rule` (new) |

So each step needs **four new pieces**. Level 1 pieces are short (one sentence, a small picture or one or two number lines); level 2 pieces are full.

- `picture`: a registry component drawn read-only (`figure`), one or two sentences saying what to look at (`say`), an optional legend.
- `example` (level 1): one or two number lines (`lines`, each `math` with an optional `say`), an optional sentence after.
- `rule` (level 2): one to three lines (`lines`), an optional note.

All three kinds are written by us for now (owner, choice 6), so the help works with no AI. Every text has its derja and simple-French twins, `reviewed: false`.

## Checks (`src/content/help/checks.ts`, run by `check:exercise` stage 3 and `help.test.ts`)

- `kinds`: every step of every exercise has the four pieces (`KINDS_PENDING`, the 20 built before D125, emptied during stage 5 and then removed).
- The rules that already read the ladder also read the kinds: no question, no banned word, every formula drawable, no copy of a card step's right card, no value of a similar question.
- Every picture is a component the registry draws.
- Every number line is true: `=` sides are equal (exact), and a `≈` line is right to the decimals it shows (the engine computes the left side, ln and exp included).

## Stages

1. **Format and checks.** Schema (`kinds` optional on a ladder), the checks above, `KINDS_PENDING` with the 20 built exercises, `docs/NEW_EXERCISE.md` stage 3. No screen changes.
2. **Screens.** The three tabs in levels 1 and 2 (LadderView), his kind first, one line saying why; events `help_kind_shown` and `help_kind_switched` (docs/DATA.md). A step with no kinds shows today's levels.
3. **Learning his kind.** Per-kind counts in the profile (`src/ai/profile`), the «helped» signal from the board, the lead rule, the warm-up question, «Ce qui t'aide» in the profile, «Commencer toujours par», the tutor digest line and «Explique autrement» starting with his kind.
4. **Pilot: the ln exercise (`4s-m-ln-ex1`).** All its steps get their four pieces. Checked on the simulator in derja and French; the owner plays it.
5. **Migrate the other 19 exercises**, in parallel sessions, one exercise each; each one leaves `KINDS_PENDING` when its check is green.
6. **The content batch** builds new exercises in this format from day one.

## Progress

- 2026-12-03: D125 recorded; this plan written.
- 2026-12-03, **stage 1 done** (uncommitted):
  - `src/content/help/schema.ts`: `EXPLANATION_KINDS`, `KindsSchema` (level 1 short: one sentence, at most two number lines), `kinds` optional on a ladder.
  - `src/content/help/checks.ts`: the `kinds` rule with `KINDS_PENDING` (the 20 built exercises); texts, formulas, figures and number lines of the pieces go through the existing rules; `latexToReal` and `approxIssue` check a «≈» line to the decimals it shows. In the kind pieces an uncheckable «≈» line is refused; in older examples an approximation with letters (k(x) ≈ 3 + x) still passes.
  - `src/content/help/kinds.test.ts` (7 tests); `docs/NEW_EXERCISE.md` stage 3 asks for the four pieces.
  - Type check and lint clean; `src/content/help`, `__tests__` and `tools` tests green (828). No screen changed.
- 2026-12-03, **stage 2 done** (uncommitted):
  - `LadderView.tsx`: levels 1 and 2 of a step with `kinds` show the tabs «Dessin», «Exemple», «Règle» (`KindTabs`), open on the first kind of `kindOrder` (default Dessin → Exemple → Règle, no why line), one tap switches; level 2 is titled «Pour comprendre». Level 3 unchanged. A step without kinds is drawn as before.
  - `help_kind` event (`shown` once per level, `switched` with `from`), logged through `useAiHelp().kindEvent`; `docs/DATA.md`.
  - «Je ne sais pas : explique-moi plus» on level 1 when the step has kinds; the i18n keys for the tabs and the three «why» lines (used from stage 3).
  - Pilot content: `4s-m-ln-ex1` / `ln1A1a1` / `mln1A1a1.c_rewrite` has its four pieces (derja + French).
  - `LadderKinds.test.tsx` (4 tests); type check, lint, the hybrid/telemetry/i18n/help/`__tests__` suites green (975 tests).
  - Checked on the iPhone 17 Pro simulator ($0.0000): both levels, all three tabs, the engine markers of the level 2 picture.
  - The tabs always read left to right, «Dessin» on the left, in derja too (owner, 2026-12-03).
- 2026-12-03: the step card and the help card inside it have narrower sides (16 → 10 pt and 12 → 8 pt): about 20 pt more width for the help text on a phone (owner: «we are losing some spaces without a reason»). The screen's 16 pt gutter is unchanged.
- 2026-12-03, **stage 3 done** (uncommitted):
  - `src/ai/profile/kinds.ts` (pure): per-kind counts in the profile (`explain.counts`: shown, helped), the lead by 2, the order (his choice > the kind that leads > his warm-up answer > Dessin → Exemple → Règle), the «helped» signal from two board states (`kindOutcome`: the step settled → helped; a wrong try or the next level → missed), the tutor's digest line. `kinds.test.ts` (7 tests).
  - The board (`useAiHelp`): a reading per step and level, from `shown` / `switched` to his next act; the result goes into the profile and the log (`help_kind` `helped` / `missed`). The ladder takes his order once when it opens on a step, so a level never changes kind under him.
  - «Explique autrement» starts with his kind when one is known (`startWith` in the help request, one line in the prompt); the profile digest carries the counts for every AI call.
  - The warm-up question (`WarmupKindScreen`), once in his life, before the first warm-up he meets; «Je ne sais pas encore» counts as asked. `explain_pref` event.
  - «Ce qui t'aide» and «Commencer toujours par» in his profile (`HelpKindsCard`), as in the mockup.
  - Tests: `LadderKinds.test.tsx` (8), `HelpKindsCard.test.tsx` (3), `WarmupGate.test.tsx` (+2). Every changed suite green; in a full run the only failures not explained by load timeouts are `cardShapes` and `treeContent`, which test content files this work does not touch.
- 2026-12-03, **stage 4 content done** (uncommitted; the owner has not played it yet):
  - `src/content/help/4s-m-ln-ex1.json`: all 53 steps have their four pieces (Dessin and Exemple for level 1, Dessin and Règle for level 2), in derja and simple French, `reviewed: false`. Written by four writers on one brief, merged after; `4s-m-ln-ex1` left `KINDS_PENDING`. `check:exercise` all four stages ✓ (French twins 1 182 of 1 182; the clear-words ⚠ lists only older text).
  - One piece redone before the merge: ln1A1a1 «c_interpret» drew ln x with its asymptote at x = 0, the step's own answer; it now uses ln(x − 2), asymptote x = 2.
  - `TangentSlope` gets an optional `name` (as `FunctionPlot`), so a help picture's model reads «g'(x)», not the exercise's «f'(x)»; content only (not offered to the AI). In Partie B, where f is the exercise's function, every model plot is named: g, or h where the curve is a difference such as g(x) − 3x.
  - Simulator (iPhone 17 Pro, $0.0000): derja ln1B2a (TangentSlope, Exemple), French ln1A1a1 (Exemple, Dessin). Level 2 pieces not looked at on screen; the check draws every figure.
  - For the teacher's reading: new words «la pente», «le coefficient directeur», «بلا صفر», «خطّ»; a few generic rules sit close to the student's line (ln1A1a2 c_limit «a < 0», ln1A1c1 c_rule (u+v)' = u'+v', ln1B1c c_solve); FunctionPlot draws one curve, so oblique asymptotes and parallel lines are shown in words only.
- 2026-12-03/04, **stage 5 done** (uncommitted; brief `docs/HELP_KINDS_MIGRATION.md`):
  - The 19 other built exercises got their four pieces, one writer session each: 801 steps across the 20 exercises have `kinds`. For each help file, HEAD and the new file are identical once `kinds` is removed. `KINDS_PENDING` is gone: `kindIssues` refuses a step without kinds in every exercise. All 20 exercises: `check:exercise` 0 ✗, «Ready».
  - Read-only means a picture. `EventAreaModel`, `PartWholeBar`, `SlotsPattern` and `ComplementView` drawn read-only without a snapshot (a help «Dessin») show no instruction and no dead button: the events are lit and listed with their parts, the part is placed with its calculation («الجزء:» / «La part :»), one pattern is marked (the first k), the outcomes toggle is hidden. A past card (read-only with its snapshot) is unchanged. One test per component.
  - `EventAreaModel` labels the student reads can have spaces, accents, ∪, ∩ and = (`ShownLabel`, 12 characters; ids keep `Label`). The help pictures now read «M3 seul», «L et E», «M3 ∪ M5», «k = 0», «0 b»… This also fixes four boards of `3s-se-probabilites-ex1` («F seul», «A ∪ B»), which the old rule refused, so the student saw the fallback.
  - Picture components used: FunctionPlot 965, TangentSlope 176, EventAreaModel 107, ProbabilityTree 78, ChoiceProduct 71, GroupBoxes 61, OutcomeSpace 60, LawChart 25, SecantToTangent 23, SlotsPattern 13, Urn 9, ComplementView 8, PartWholeBar 6.
  - Simulator (iPhone 17 Pro, $0.0000): 3s-se-denombrement-ex1 1.c, level 1, derja (Exemple, then the EventAreaModel Dessin). The other three pictures are checked by their tests only.
  - Writers' findings: `latexToReal` cannot read braces inside `\frac` (`\frac{3e^{8}}{e^{8}+4}`) or a `\sqrt` in a denominator, and the writers worked around it; `\omega`, `\subset`, `\sim` are not drawn. The doubtful steps and new words are listed in each writer's report (sessions «Kinds: <id>»). Example: bac2022c-ex4 A4 `c_sym` (an even model shows the symmetry the right card names) and the new noun «أختو».
  - Full suite: the only failures not caused by load are `cardShapes` and `treeContent` (bac2022p-sc-ex2 cards and slips), on files stage 5 does not touch; they fail the same way at HEAD.

===== FILE: docs/WARMUP.md =====
# The warm-up before an exercise

The owner decided this on 2026-11-17. Each exercise has **its own** small questions. They are asked **once, before the whole exercise**, never before each question.

They check what the exercise needs: its own skills, and the older skills under them (from earlier school years).

**What the student sees**
- **First, an explanation (D84).** «قبل ما نبداو»: we want to know his level on what this exercise needs. Four short lines: small questions one by one; not an exam, no mark; «ما نعرفش» helps too; his answers guide him in the exercise. Then «باش نثبّتو في:» with chips of what it checks (the main questions' `topic`, in French). Then «نبداو التسخين»; «نفوتو للتمرين» goes straight to the exercise.
  - This text is the screen's own (i18n `warmup.*`), the same for every exercise. An exercise can add one sentence of its own with the optional `intro`.
- **Each question:** a header with «تسخين قبل التمرين», the exercise title and a progress bar ("1 / 4"), then «هالسؤال يثبّت في» with the question's topic chip.
- It is not a test: «ما نعرفش» is an answer, «نفوتو للتمرين» skips the rest, and nothing is ever marked right or wrong.
- The end shows one general sentence (`done.clean` when he got everything right, `done.gaps` otherwise), then «نبداو التمرين».

**What his answers feed**
- His profile: evidence on each skill, which drives the worksheet's scaffolds. The record is in `warmups[exerciseId]`.
- The tutor: lines at the top of the profile digest in every AI call for this exercise (`src/ai/profile/digest.ts`).

«ابدا من جديد» forgets the warm-up with the rest of the exercise.

**Code**
- `src/warmup/warmup.ts`: the walk, the content checks, the tutor lines.
- `src/app/screens/hybrid/warmup/`: the screen and the gate in front of the lesson board.
- `applyWarmup` in `src/ai/profile/profile.ts`.
- The schema: `WarmupSchema` in `src/content/schema.ts`.

## Adding the warm-up of a new exercise
Put it in the exercise's JSON, as `"warmup"`:
```json
"warmup": {
  "start": ["w1", "w2", "w3"],
  "questions": [
    { "id": "w1", "skill": "combinations-count", "topic": "dénombrement",
      "prompt": { "ar": [{ "ar": "صندوق فيه أربعة كور..." }] },
      "input": { "kind": "line", "answer": "C(4,2)", "keys": "counting",
                 "wrong": [{ "expr": "4*3", "means": "counted ordered draws" }] },
      "down": "w1b" },
    { "id": "w2", "skill": "exp-rules", "topic": "exponentielle",
      "prompt": { "ar": [{ "ar": "شنوّة يساوي الضرب هذا؟" }], "math": "e^{2} \\times e^{3}" },
      "input": { "kind": "pick", "cards": [
        { "id": "k_add", "text": { "math": "e^{5}" }, "truth": "true" },
        { "id": "k_mul", "text": { "math": "e^{6}" }, "truth": "false", "means": "multiplies the exponents" } ] } }
  ],
  "done": { "clean": { "ar": [{ "ar": "الحاجات اللي يحتاجها التمرين واضحة عندك..." }] }, "gaps": { "ar": [{ "ar": "عرفنا وين نبداو..." }] } },
  "reviewed": false
}
```

**Rules (the loader and `src/warmup/warmup.test.ts` check them)**
- **Size:** 3 to 5 main questions in `start`. At most 5 questions are asked in all, easier ones included.
- **Skills:** each question checks one skill of `src/content/skillMap.json`. Start with the skill closest to the exercise; its `down` is the easier, older skill to ask when he misses it.
- **Topic:** each question has a `topic`, the French math term the student knows for what it checks («dénombrement», «événement contraire»). It is at most 32 characters, in lower-case letters, with no digits, no math and no answer. The explanation screen lists the main questions' topics once each, so two main questions on the same thing share one chip.
- **Line answers:**
  - `answer` is a calculation the engine reads (`C(4,2)`, `1-1/4`), never a typed value.
  - `wrong` lists known wrong calculations; each must differ from the answer and carries a short English `means` for the tutor.
  - `keys: "counting"` adds the C and ! keys.
- **Picks:** exactly one card has `truth: "true"`. A wrong card's `means` says what that choice shows about him.
- **No spoilers:** never a number, a question or a calculation of the exercise itself. Use other numbers (the tree's warm-up uses 3/5, not the tree's fractions).
- **Arabic:**
  - Tunisian darija, with no digit inside an Arabic run.
  - Formulas go in `math`, and a French term goes in its own `fr` run.
  - Mark it `reviewed: false` until a teacher reads it.

## The warm-ups today

### bac2022c-ex2: Exercice 2 : probabilités
Main questions, in order: w_pairs, w_comp, w_zero, w_mean.

| Question | Topic | Skill (year) | Kind | Prompt | If missed |
|---|---|---|---|---|---|
| w_pairs | dénombrement | combinations-count (4s) | line | صندوق فيه أربعة كور. نجبدو زوز كور مع بعض: قدّاش من تيراج ممكن؟ | w_list |
| w_list | lister les cas | listing-systematically (9b) | line | ثلاثة كور مكتوب عليهم أ، ب، ج. نجبدو زوز مع بعض: قدّاش من زوز مختلف؟ | - |
| w_comp | événement contraire | complement-event (4s) | line | هذا احتمال حدث. شنوّة احتمال العكس متاعو؟ $p(A) = \frac{1}{4}$ | w_frac |
| w_frac | fractions | fractions-operations (7b) | line | احسب: $1 - \frac{3}{10}$ | - |
| w_zero | produit nul | product-zero (9b) | pick | شنوّة قيمة الجداء هذا؟ $(-1) \times 0$ | - |
| w_mean | espérance | expectation (4s) | line | متغيّر ياخذ القيمتين هاذوما، كل وحدة باحتمال نص. شنوّة المتوسّط متاعو؟ $0 \quad \text{et} \quad 2$ | - |

### bac2022c-ex4: Exercice 4 : étude d'une fonction
Main questions, in order: w_parity, w_exp, w_limit, w_quot.

| Question | Topic | Skill (year) | Kind | Prompt | If missed |
|---|---|---|---|---|---|
| w_parity | parité | function-parity (2s) | pick | الدالة هاذي: $g(x) = x^{2} + 1$ | - |
| w_exp | exponentielle | exp-rules (4s) | pick | شنوّة يساوي الضرب هذا؟ $e^{2} \times e^{3}$ | w_pow |
| w_pow | puissances | powers-rules (8b) | pick | شنوّة يساوي الضرب هذا؟ $2^{2} \times 2^{3}$ | - |
| w_limit | limites | exp-limits (4s) | pick | كي المتغيّر يكبر برشا، وين يمشي العدد هذا؟ $e^{-x}$ | w_sign |
| w_sign | signe de l'exponentielle | exp-rules (4s) | pick | شنوّة علامة العدد هذا؟ $e^{-3}$ | - |
| w_quot | dérivée d'un quotient | quotient-rule (3s) | pick | شنوّة قاعدة الكسر؟ $\left(\frac{u}{v}\right)'$ | w_der |
| w_der | dérivée | derivative-meaning (3s) | pick | شنوّة يساوي الحساب هذا؟ $\left(x^{2}\right)'$ | - |

### bac2022c-sc-ex2: Exercice 2 : probabilités (urne rouge et noire)
Main questions, in order: w_draws, w_product, w_ratio, w_binom.

| Question | Topic | Skill (year) | Kind | Prompt | If missed |
|---|---|---|---|---|---|
| w_draws | dénombrement | combinations-count (4s) | line | صندوق فيه خمسة كور. نجبدو ثلاثة مع بعض: قدّاش من تيراج ممكن؟ | w_list |
| w_list | lister les cas | listing-systematically (9b) | line | ثلاثة كور مكتوب عليهم أ، ب، ج. نجبدو زوز مع بعض: قدّاش من زوز مختلف؟ | - |
| w_product | principe multiplicatif | multiplication-principle (4s) | line | عندنا ثلاثة مريولات وزوز سراول. قدّاش من لبسة مختلفة ننجّمو نعملو؟ | - |
| w_ratio | équiprobabilité | probability-by-counting (4s) | line | صندوق فيه زوز كور حمر وثلاثة كحل. نجبدو كورة وحدة: شنوّة احتمال إنّها حمراء؟ | - |
| w_binom | loi binomiale | binomial-law (4s) | pick | نرميو قطعة نقود ثلاثة مرّات. شنوّة الصحيح على المرّات هاذوما؟ | - |

### bac2022p-sc-ex2: Exercice 2 : arbre de probabilité
Main questions, in order: w_mult, w_branch, w_cond, w_comp.

| Question | Topic | Skill (year) | Kind | Prompt | If missed |
|---|---|---|---|---|---|
| w_mult | produit de fractions | fractions-operations (7b) | line | احسب: $\frac{3}{5} \times \frac{1}{2}$ | w_simplify |
| w_simplify | simplification | fractions-simplify (7b) | pick | شنوّة الكسر اللي يساوي هذا؟ $\frac{6}{12}$ | - |
| w_branch | arbre pondéré | probability-tree (4s) | pick | في شجرة احتمالات، الفروع اللي يخرجو من نفس العقدة: قدّاش مجموعهم؟ | - |
| w_cond | probabilité conditionnelle | conditional-probability (4s) | pick | شنوّة تعني الكتيبة هاذي؟ $p(F/A)$ | - |
| w_comp | événement contraire | complement-event (4s) | line | هذا احتمال حدث. شنوّة احتمال العكس متاعو؟ $p(A) = \frac{3}{5}$ | - |

