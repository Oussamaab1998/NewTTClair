# The brief for the other AI

The owner pastes ONE of the two variants below into the other AI, whole, from «BEGIN» to «END». Everything between those lines is written to the other AI.

- **Variant A**: an agent with a checkout of the repo that can run commands (a coding agent). Give it the path of the test worktree (`COMPARE.md`, «Before the test»), never the main folder.
- **Variant B**: a chat AI with uploaded files only. Upload the 7 files of `bundle/` (`FILES.md`) with the brief, then save each reply for `assemble.py` (`COMPARE.md`, «Variant B»).

The common part is the same in both variants, so the two results can be compared with each other too.

---

## Variant A (an agent with a checkout)

```text
===== BEGIN =====
You are building one exercise for MathClair, a mobile app that teaches Tunisian high-school maths. We are testing whether you can build an exercise with the same quality as our own pipeline. We already built this exercise ourselves; your version will be compared with ours by the checks below and by a teacher's reading. Our built files of it are not in your checkout. Do not look for them anywhere else.

## 1. What the app is

- Tunisian students (3ème année secondaire and Bac, scientific sections) work exam-style exercises step by step.
- The student works on a «board»: for each question he orders a short plan (3 to 5 cards), then writes lines (an equivalence, a limit, a derivative, an equation of a tangent…) or picks cards. The ENGINE (src/engine, src/method) checks every line. Nothing the student sees as a mathematical fact is typed by hand: values come from the exercise's `values` (engine calls) and are shown as \val{id}; each question's steps come from a template (fn_equiv, fn_limit_lines, fn_derivative, fn_variation, fn_tangent, fn_relation…) whose args the engine checks when the graph is built.
- Each line or card step has help in three levels that give and never ask (1 the idea, 2 a small example with its own numbers, 3 the method on our numbers), each level 1 and 2 in three kinds (Dessin, Exemple, Règle), and three prepared questions with prepared answers. Then similar questions he does alone.
- Languages: the exam paper is in French. The tutor speaks Tunisian Arabic (derja), with French class words kept in French in their own runs. Every derja sentence has a simple-French twin («simple»), shown to students who chose French.

## 2. Hard rules (never break one)

1. Correctness is computed, never generated. Every number shown as a fact is \val{id}, computed by the engine from `values`. You never type a value by hand, never decide yourself that an answer is right. If the corrigé and the engine disagree, the engine wins: write it down in your plan.
2. No `eval`, no `new Function`, no code that runs student input.
3. Components and templates come from the registry only (src/components/registry.ts, src/method/templates*.ts). Something new for the whole app (a template, a template argument, an engine function, a component, a schema field, a word in a shared library) is NOT yours to build: describe it in your plan file, and STOP on that question (mark it «Bientôt» if the rest can go on). Report it.
4. `reviewed: false` everywhere (a Tunisian teacher reads the derja later).
5. Right-to-left rules: math is never inside an Arabic run. It goes in `math`, on its own line. A French word inside a derja sentence is its own `fr` run. Digits and formulas never share a line with Arabic words. Bidi controls and special spaces are written as \u escapes, never as literal characters.
6. Derja, not standard Arabic, and the class words in French: domaine, limite, la fonction, l'exposant, la variable, croissante, tableau de variation, tangente, forme indéterminée. The words follow docs/DERJA_PASS.md «Word choices» and the rules «Clear for a medium student» in docs/NEW_EXERCISE.md (D113). The list of refused words is src/content/clarity.ts and src/ai/prompt/lexicon.ts; the check names each one.
7. Never copy text from a série, a devoir or a book found online. The statement and the corrigé we give you are ours. Write your own explanations; do not copy the corrigé's sentences into the help.
8. No personal data anywhere.

## 3. Your task

Build, under a NEW app id, the exercise «Exercice 3» of docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md (its statement, our corrigé, and its check script docs/exercises/3se/check_t1_ch06.py with exact fractions), through stage 3 of docs/NEW_EXERCISE.md.

- App id: `3s-derivee-other-ex3`
- Chapter for the start command: `3s-se.fonction-derivee`; subject: `analysis`. It is shared with three other chapters (3s-m.fonction-derivee, 3s-st.derivabilite, 3s-si.fonctions-derivees), so delete the `"section"` line the skeleton writes into the exercise JSON (docs/content/SHARING.md: no sin/cos/tan, only notions every section has learnt).
- Question-id prefix: `ox3` (for example `ox3Q1a`). Every question id starts with it.
- French title: «Exercice 3 : fonction rationnelle et tangentes parallèles (essai)». No other exercise of the app may have the same French title.
- The gap-map rows of this exercise (docs/content/b1/3s-analyse-b.json, rows with "exercise": "3sab-fd-3") say which template each paper question fits. They are a starting point, not a promise.

The statement (also in the source file):

    Soit f la fonction définie par f(x) = (x² + 3)/(x − 1). On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).
    1. a) Déterminer l'ensemble de définition D_f de f.
       b) Calculer les limites de f en −∞, en +∞, à gauche en 1 et à droite en 1.
    2. a) Montrer que pour tout x de D_f : f'(x) = (x − 3)(x + 1)/(x − 1)².
       b) Dresser le tableau de variation de f et préciser ses extrema locaux.
    3. a) Donner une équation de la tangente T à 𝒞 au point A d'abscisse 0.
       b) Montrer que 𝒞 admet exactement un autre point B en lequel la tangente T' est parallèle à T. Donner une équation de T'.
       c) Préciser les points de 𝒞 en lesquels la tangente est parallèle à l'axe des abscisses.
    4. a) Déduire du tableau de variation que pour tout réel x > 1 : f(x) ≥ 6.
       b) En déduire que pour tout réel x > 1 : x² + 3 ≥ 6(x − 1). Retrouver ce résultat directement.

One paper question may become several app questions (one board step each), for example one per limit. Decide it in your plan and say why.

## 4. Read first

In this order: CLAUDE.md; docs/NEW_EXERCISE.md (all of it: stages 0 to 3, «Clear for a medium student», «Working with few tokens»); the source exercise and its check script; the gap-map rows; docs/content/B1_CAPABILITIES.md Part 1 (what the templates, line kinds, keys and components can do); docs/DERJA_PASS.md («Word choices»); docs/HELP_KINDS_PLAN.md; docs/WARMUP.md; the decisions D99, D100, D107, D109, D111, D113, D114, D122, D123, D125, D128 in docs/DECISIONS.md.

Models to copy STRUCTURE from (never sentences, never numbers): `4s-ln-ex2` (its plan doc docs/exercises/4S-LN-EX2.md is the model for yours, with its «Tutor notes» section), `4s-m-ln-ex1`, `4s-m-exp-ex1`, `bac2022c-ex4`. Content files are large (about 1.5 MB per exercise): never read a whole one; print one question or one ladder with a short python3 or jq command.

## 5. Commands

- Start: `npm run new-exercise -- 3s-derivee-other-ex3 --chapter 3s-se.fonction-derivee --subject analysis`
- After each piece of work (about a second): `npm run check:exercise -- 3s-derivee-other-ex3 --stage <n> --fast`. Fix only what it names.
- The derja twins tool if useful: tools/exercise/twins.ts (docs/DERJA_PASS.md).
- Never: `--register`, `npm run catalog:index`, `npm run check`, `npm test`, the simulator, git, network calls, installing packages. Never edit, format or revert a file that is not one of yours (list in 6), even when a check names it: report it.

## 6. The files you produce (only these)

1. src/content/exercises/3s-derivee-other-ex3.json: the exercise (paper, values, warm-up, one part per app question with its method step, plan cards, picks, recipe, similar questions).
2. src/content/exercises/3s-derivee-other-ex3.misconceptions.json: its misconceptions and slips, each with a French `title` and `why` for «Mes erreurs». A slip of a line written with a letter takes the id `mut.<id>`.
3. src/content/trips.3s-derivee-other-ex3.json: the maps: an overview, then one map per question (what we have, what is asked, the steps = the plan cards, the check at the end, what comes after).
4. src/content/help/3s-derivee-other-ex3.json: for every line and card step, the 3 levels, the three kinds (`kinds`), the 3 prepared questions; then a glossary of 3 or more entries.
5. docs/exercises/3S-DERIVEE-OTHER-EX3.md: the stage 0 plan (the exercise as printed, the questions one line each with their template and what he writes or picks, every number as the engine computes it, what is new for the app, the fact that decides and its picture for each question), then a section «Tutor notes» (English, one note per question, each naming the picture and the registry component that draws it).
6. Optional: src/content/help/3s-derivee-other-ex3.test.ts, the exercise's own help test, for what the general rules cannot see (copy the shape of src/content/help/bac2022c-ex4.test.ts).

The play test (src/hybrid/conductor/3s-derivee-other-ex3.play.test.ts) is stage 4: leave the skeleton's file as it is.

## 7. Stage 0

Write the plan in the plan file. This is a test: do not wait for an answer. If the plan needs nothing new for the app, write «test run: nothing new, defaults used» under «Owner's answer» and go on. If a question needs something new, describe it, mark that question «Bientôt», and go on with the others.

## 8. Known pitfalls (from our own builds)

- `=`, `×` or any math symbol inside an Arabic run is refused: say it in words or put it in `math`.
- «؟» only in a prepared question. A help level or answer never asks, not even rhetorically.
- A help example must never use a value of the question or of its similar questions (print the similar questions' values first; numbers in sevenths, eighths or ninths rarely clash). In analysis the check sees few numbers, so keep examples off the question's own limits, f(0), extremum values, slopes and tangent equations yourself.
- A level 3 «method» line to fill needs at least 3 characters per template; a card step's level never copies its right card.
- A picture never draws the step's answer: plot a model g or h with other numbers, and name it (`name`) so it never reads as f.
- `{1}` inside a `fr` skeleton is read as a node reference: write the interval without braces.
- One idea keeps one word across the whole exercise.

## 9. Definition of done

- `npm run check:exercise -- 3s-derivee-other-ex3 --stage 3 --fast` shows ✓ on every line of stages 1, 2 and 3 (no ✗). ⚠ lines are allowed only if you explain each one.
- The plan file has its «Tutor notes», one per question.
- Every paper question is built, or marked «Bientôt» with the reason.

## 10. Your report (at the end, in plain text)

1. The last output of `npm run check:exercise -- 3s-derivee-other-ex3 --stage 3 --fast`, whole.
2. The list of app questions: id, paper number, template, what the student writes or picks at each step.
3. Anything new the app would need, and every «Bientôt» question with its reason.
4. Deviations from docs/NEW_EXERCISE.md and why.
5. Derja words you were unsure of.
6. What in our docs was unclear, wrong or missing.
7. How long it took, how many check runs, and your token use or cost if you can see it.
8. The files you read that are not in section 4 (so we know what you used).
===== END =====
```

---

## Variant B (a chat AI with uploaded files only)

Upload, with this brief, the 7 files of `docs/content/other-ai-test/bundle/` (`FILES.md` says what each is).

```text
===== BEGIN =====
You are building one exercise for MathClair, a mobile app that teaches Tunisian high-school maths. We are testing whether you can build an exercise with the same quality as our own pipeline. We already built this exercise ourselves; your version will be compared with ours by our check script and by a teacher's reading. You cannot run commands: you write the files, we run the checks and may send you back the lines they refuse.

The uploaded files are repo files merged together. Each starts with «===== FILE: <repo path> =====».
- 1_RULES.md: how to build an exercise (docs/NEW_EXERCISE.md, read all of it), the project rules (CLAUDE.md), the word choices (docs/DERJA_PASS.md), the decisions you follow, the sharing rules, the help kinds, the warm-up.
- 2_SOURCE.md: the exercise to build, our corrigé, its check script (exact values), its gap-map rows.
- 3_CAPABILITIES.md: what the app can do today: templates and their args, line kinds, keys, components.
- 4_MODEL_PLAN.md: the plan doc of a finished exercise (4s-ln-ex2): the model for your plan doc.
- 5_MODEL_EXCERPT.json: that finished exercise's files: three questions whole (lxB1a a limit, lxB2c a relation, lxB3b a tangent) in the exercise, the maps and the help; the others with only their method graphs; its whole misconceptions file. Copy its STRUCTURE, never its sentences or numbers.
- 6_SCHEMAS.ts.txt: the zod schemas your files must pass (exercise, help, maps, components).
- 7_TEMPLATES_AND_CHECKS.ts.txt: the analysis templates, the refused words (clarity.ts, lexicon.ts) and the help rules (checks.ts). Use them to check your own work before you send it.

## 1. What the app is

- Tunisian students (3ème année secondaire and Bac, scientific sections) work exam-style exercises step by step.
- The student works on a «board»: for each question he orders a short plan (3 to 5 cards), then writes lines (an equivalence, a limit, a derivative, an equation of a tangent…) or picks cards. The ENGINE checks every line. Nothing the student sees as a mathematical fact is typed by hand: values come from the exercise's `values` (engine calls) and are shown as \val{id}; each question's steps come from a template (fn_equiv, fn_limit_lines, fn_derivative, fn_variation, fn_tangent, fn_relation…) whose args the engine checks when the graph is built.
- Each line or card step has help in three levels that give and never ask (1 the idea, 2 a small example with its own numbers, 3 the method on our numbers), each level 1 and 2 in three kinds (Dessin, Exemple, Règle), and three prepared questions with prepared answers. Then similar questions he does alone.
- Languages: the exam paper is in French. The tutor speaks Tunisian Arabic (derja), with French class words kept in French in their own runs. Every derja sentence has a simple-French twin («simple»), shown to students who chose French.

## 2. Hard rules (never break one)

1. Correctness is computed, never generated. Every number shown as a fact is \val{id}, computed by the engine from `values`. You never type a value by hand, never decide yourself that an answer is right. If the corrigé and the check script disagree, the check script wins: write it down in your plan.
2. No `eval`, no `new Function`, no code that runs student input.
3. Components and templates come from the registry only (the templates and components in 3_CAPABILITIES.md and 6_SCHEMAS.ts.txt). Something new for the whole app (a template, a template argument, an engine function, a component, a schema field, a word in a shared library) is NOT yours to build: describe it in your plan, mark that question «Bientôt», and go on with the others.
4. `reviewed: false` everywhere (a Tunisian teacher reads the derja later).
5. Right-to-left rules: math is never inside an Arabic run. It goes in `math`, on its own line. A French word inside a derja sentence is its own `fr` run. Digits and formulas never share a line with Arabic words. Bidi controls and special spaces are written as \u escapes in the JSON, never as literal characters.
6. Derja, not standard Arabic, and the class words in French: domaine, limite, la fonction, l'exposant, la variable, croissante, tableau de variation, tangente, forme indéterminée. The words follow «Word choices» (DERJA_PASS.md) and «Clear for a medium student» (NEW_EXERCISE.md, D113). The refused words are in clarity.ts and lexicon.ts (file 7).
7. Never copy text from a série, a devoir or a book. The statement and corrigé we give you are ours. Write your own explanations; do not copy the corrigé's sentences into the help.
8. No personal data anywhere.

## 3. Your task

Build, under a NEW app id, the exercise in 2_SOURCE.md, through stage 3 of NEW_EXERCISE.md.

- App id: `3s-derivee-other-ex3`; contentVersion `3s-derivee-other-ex3-0.1.0`; subject `analysis`; number 3.
- It is shared between four chapters (3s-se.fonction-derivee, 3s-m.fonction-derivee, 3s-st.derivabilite, 3s-si.fonctions-derivees): the exercise JSON has NO `"section"` field. No sin/cos/tan; only notions every section has learnt (SHARING.md).
- Question-id prefix: `ox3` (for example `ox3Q1a`). Every question id starts with it.
- French title: «Exercice 3 : fonction rationnelle et tangentes parallèles (essai)».
- The gap-map rows say which template each paper question fits. They are a starting point, not a promise.
- One paper question may become several app questions (one board step each), for example one per limit. Decide it in your plan and say why.

## 4. How to return files (exactly this, or our script cannot read them)

Each file is one block: a line «=== FILE: <name> ===», then a fenced code block holding only the file's content. JSON may be on one line. The plan, which is Markdown, uses a fence of FOUR backticks (````markdown … ````) so the fences inside it do not end it. Names:

- `plan.md`: the plan doc (the model is 4_MODEL_PLAN.md): the exercise as printed, the questions one line each with their template and what he writes or picks, every number as the engine computes it (the `values` call and the check script's result), what is new for the app, for each question the fact that decides it and its picture; at the end a section «Tutor notes» (English, one note per question, each naming the picture and the registry component that draws it).
- `exercise.head.json`: the exercise JSON WITHOUT its `parts` array (id, contentVersion, reviewed, title, number, subject, warmup, paper, values, results, deepDives, variants…). Its `paper.parts[].questions[]` lists every app question id in order: that order is the order of the parts.
- `misconceptions.json`: the misconceptions file (a JSON array), with every entry the whole exercise shares.
- `trips.overview.json`: the value of the maps file's `overview`.
- `help.glossary.json`: the help file's `glossary` array (3 or more entries).
- For EACH app question `<q>`:
  - `part.<q>.json`: that question's object of the exercise's `parts` array;
  - `trip.<q>.json`: the value of the maps file's `questions["<q>"]`;
  - `help.<q>.json`: the value of the help file's `ladders["<q>"]` (keys like `m<q>.<card id>`, as in the model);
  - `misconceptions.<q>.json` (only if needed): a JSON array of entries added for that question.

We put them together into the four files ourselves (exerciseId, contentVersion and reviewed of the maps and help files are written for you). A later block with the same name replaces an earlier one, so to fix a file, send it again whole.

## 5. The order of your replies

1. Reply 1: `plan.md` (stage 0, without the Tutor notes yet), then STOP and wait. We may answer «go on».
2. Reply 2: `exercise.head.json`, `misconceptions.json`, `trips.overview.json`, `help.glossary.json`.
3. Then one reply per app question, in order: its `part`, `trip`, `help` (and `misconceptions.<q>` if any). Say at the start of each reply which question it is and how many are left.
4. Last reply: `plan.md` again, whole, now with its «Tutor notes», then your report (section 8).

If a reply would be cut off for length, stop at the end of a whole file block and say «continued»: we answer «go on».

Then we run our checks and may send you the lines they refuse (✗), file by file: answer with the corrected blocks only.

## 6. Check your own work before each reply

You cannot run our checks, so read them in file 7 and apply them yourself:
- the schemas in file 6 (strict objects: no field the schema does not name);
- every value is \val{id} of a `values` entry, every template arg as 3_CAPABILITIES.md and the template code describe;
- no refused word (clarity.ts, lexicon.ts), a `simple` twin beside every derja sentence (`ar`), math only in `math`;
- the help rules in checks.ts: 3 levels per line and card step, the kinds, 3 prepared questions, no «؟» except in a prepared question, no level copying a card step's right card, example lines true and with no value of the question or of its similar questions.

## 7. Known pitfalls (from our own builds)

- `=`, `×` or any math symbol inside an Arabic run is refused: say it in words or put it in `math`.
- «؟» only in a prepared question. A help level or answer never asks, not even rhetorically.
- A help example must never use a value of the question or of its similar questions (numbers in sevenths, eighths or ninths rarely clash). In analysis our check sees few numbers, so keep examples off the question's own limits, f(0), extremum values, slopes and tangent equations yourself.
- A level 3 «method» line to fill needs at least 3 characters per template; a card step's level never copies its right card.
- A picture never draws the step's answer: plot a model g or h with other numbers, and name it (`name`) so it never reads as f.
- `{1}` inside a `fr` skeleton is read as a node reference: write the interval without braces.
- One idea keeps one word across the whole exercise.

## 8. Your report (in your last reply, plain text)

1. The list of app questions: id, paper number, template, what the student writes or picks at each step.
2. Anything new the app would need, and every «Bientôt» question with its reason.
3. Deviations from NEW_EXERCISE.md and why.
4. Derja words you were unsure of.
5. What in our docs was unclear, wrong or missing.
6. Anything you could not check yourself and expect our check to refuse.
===== END =====
```
