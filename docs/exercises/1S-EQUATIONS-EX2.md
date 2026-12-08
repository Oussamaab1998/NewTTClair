# 1s-equations-ex2

- Chapter: `1s.equations-premier-degre` (Équations et inéquations du premier degré à une inconnue, year 1s). One chapter: not shared. The 1s track has no section (`sections: []` in the curriculum map), so the skeleton wrote no `"section"`, and none is added. First 1ère exercise in the app.
- Subject: analysis (default of batch D1: the app has no algebra subject yet; the picker tag says «Analyse»).
- Source: our own exercise, `1s-eq-2` in `docs/exercises/1s/CH13_EQUATIONS_INEQUATIONS.md` (Exercice 2, «Choisir un tarif»), with its corrigé.
- Models in the app (structure only): `3s-limites-ex4` (lm4Q4b, lm4Q3b: `fn_equiv` with picks before and after), `3s-derivee-ex3`. Words follow `4s-ln-ex2` and `bac2022c-ex4`.
- Question-id prefix: `eq2` (batch D1, round 3).
- Generator: `eq2/` in the batch's side-session notes folder (`gen.py` writes the exercise, its misconceptions, the trips and the help; edit the .py, never the JSON by hand). Probes: `probe.ts` + `cases.json` (graphs), `judge2.ts` + `j2.json`, `j3.json` (his lines), `judge.ts` + `jcases.json` (⇔ chains).
- Stage: 4 (2026-12-08): registered by the coordinator; play test 18/18; TUTOR_NOTES written. `check:exercise` stops only on `src/mistakes/words.test.ts`, which names other exercises' slips (fd2, nd4, xp1), none of this one.

## Stage 0: the plan

### The exercise, as printed

Une piscine municipale propose trois tarifs pour une année :
- Tarif A : 4 D par entrée.
- Tarif B : une carte annuelle de 30 D, puis 2,5 D par entrée.
- Tarif C : un abonnement de 120 D, avec un nombre d'entrées illimité.

On note x le nombre d'entrées dans l'année (x est un entier naturel) et A(x), B(x), C(x) les prix payés, en dinars, avec chacun des tarifs.

1. a) Exprimer A(x), B(x) et C(x) en fonction de x. b) Calculer A(15), B(15) et C(15). Quel est le tarif le moins cher pour 15 entrées ?
2. a) Résoudre l'inéquation A(x) < B(x). Pour quelle valeur de x les tarifs A et B donnent-ils le même prix ? b) Résoudre l'inéquation B(x) < C(x).
3. Un nageur dispose de 100 D pour l'année. Pour chaque tarif, peut-il le payer, et combien d'entrées au plus ? Quel tarif doit-il choisir ?

In the JSON: the text before question 1 is the `statement`; the paper has one part with an `intro` that pins the three prices as a `math` line (D113 rule 1: the «function» here is the three formulas, shown on every step once 1.a found them; before 1.a, the intro shows the three tarifs).

### The questions (7 app questions from 5 paper questions, none «Bientôt»)

A paper question that asks two things is split into two app questions with the same label (as `3s-asymptotes-ex5`, `3s-derivee-ex3`).

| Paper | Id | Template | Cards | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `eq2Q1a` | `fn_rewrite` `expr: "30+2.5x"`, `given: false`, `hidden: true` (no chip gives the form away), no `name` | idea, rewrite, conclude | price = card + price of one entrée × x (pick); B(x) as a line in x, `30 + 2,5x` (expr line; `2,5x + 30` also a goal); the three formulas A(x) = 4x, B(x) = 30 + 2,5x, C(x) = 120 (pick) | — |
| 1.b | `eq2Q1b` | `num_exact` `ref: "30+2.5*15"`, `target: "67.5"`, `label: "B(15)"` | idea, compute, conclude | replace x by 15 in each formula (pick); B(15) = 30 + 2,5 × 15 = 30 + 37,5 = 67,5 (exact line); A(15) = 60, B(15) = 67,5, C(15) = 120, so tarif A (pick, values `\val`) | eq2Q1a |
| 2.a | `eq2Q2a1` | `fn_equiv` `start: "4x<30+2.5x"`, `on: [0, +∞[`, goal `x<20` | rewrite, solve, conclude | A(x) < B(x) means 4x < 30 + 2,5x (pick); 4x < 30 + 2,5x ⇔ 1,5x < 30 ⇔ x < 20 (⇔ line); x entier naturel: S = {0 ; 1 ; … ; 19} (pick) | eq2Q1a |
| 2.a | `eq2Q2a2` | `fn_equiv` `start: "4x=30+2.5x"`, `on: [0, +∞[`, goal `x=20` | rewrite, solve, conclude | the same price means A(x) = B(x) (pick); 4x = 30 + 2,5x ⇔ 1,5x = 30 ⇔ x = 20 (⇔ line); 20 entrées, both 80 D (pick) | eq2Q1a |
| 2.b | `eq2Q2b` | `fn_equiv` `start: "30+2.5x<120"`, `on: [0, +∞[`, goal `x<36` | rewrite, solve, conclude | B(x) < C(x) means 30 + 2,5x < 120 (pick); ⇔ 2,5x < 90 ⇔ x < 36 (⇔ line); S = {0 ; 1 ; … ; 35} (pick) | eq2Q1a |
| 3 | `eq2Q3a` | `fn_equiv` `start: "4x<=100"`, `on: [0, +∞[`, goal `x<=25` | rewrite, solve, conclude | «dispose de 100 D» means A(x) ≤ 100 (pick); 4x ≤ 100 ⇔ x ≤ 25 (⇔ line); au plus 25 entrées (pick) | eq2Q1a |
| 3 | `eq2Q3b` | `fn_equiv` `start: "30+2.5x<=100"`, `on: [0, +∞[`, goal `x<=28` | rewrite, solve, conclude | B(x) ≤ 100 (pick); 30 + 2,5x ≤ 100 ⇔ 2,5x ≤ 70 ⇔ x ≤ 28 (⇔ line); C: 120 > 100 impossible; A: 25, B: 28, so tarif B (pick) | eq2Q1a, eq2Q3a |

Why not `set: true` on the ⇔ chains: x is an entier naturel, and a set of whole numbers {0 ; 1 ; … ; 19} is not one the set reader reads (it reads intervals and finite lists). The chain ends on the condition `x < 20` on [0, +∞[, and the set of whole numbers is a pick (gap map rule 16; the map's note says «S = {0, …, 19} a pick»).

### The numbers (engine)

All 7 graphs build (probe `eq2/probe.ts`, 2026-12-08); his lines were judged with `eq2/judge.ts` and `eq2/judge2.ts`:

- `fn_rewrite` 30 + 2.5x: «30+2,5x», «30 + 2,5 × x», «2,5x+30» credit; «30x+2,5» is the slip `eq2_swap`, «32,5x» is `eq2_merge`; «2,5x» is wrong.
- `num_exact` 30 + 2.5 × 15 = 67.5: «30+2,5×15=30+37,5=67,5» credit; «32,5×15=487,5» is `eq2_merge15`; «…=68» a mismatch.
- `fn_equiv` 4x < 30 + 2.5x on [0, +∞[ ⇔ x < 20: «⇔ 1,5x<30 ⇔ x<20» accepted; «⇔ x>20» is `ineq_direction`; «⇔ 6,5x<30» is `ineq_false_somewhere`.
- `fn_equiv` 30 + 2.5x ≤ 100 ⇔ x ≤ 28: «⇔ 2,5x≤130» is `iff_only_implies`.
- A(15) = `fnAt(4x, 15)` = 60, C(15) = 120, A(20) = `fnAt(4x, 20)` = 80, kept as `values`.
- The corrigé agrees with the engine (no typo).

### Steps, facts, pictures (D113)

- **eq2Q1a** Fact: a price with a fixed part and a part per entrée is «fixe + prix d'une entrée × x». Picture: `FunctionPlot` of a model tarif g(x) = 10 + 3x (a line starting at 10), named g. Slips: `mut.eq2_swap` (30x + 2,5), `mut.eq2_merge` (32,5x); pick slips `eq2_c_times` (C(x) = 120x), `eq2_a_plus` (A(x) = 4 + x).
- **eq2Q1b** Fact: compute each price by replacing x by 15, then compare three numbers. Picture: `FunctionPlot` of a model with its point at x = 3. Slips: `mut.eq2_merge15`; pick slip `eq2_cheapest_formula` (picks the smallest price per entrée, B, instead of comparing totals).
- **eq2Q2a1** Fact: subtract 2,5x from both sides, divide by 1,5 (positive: the sign stays); x whole: the solutions are the whole numbers before 20. Picture: `FunctionPlot` of two model lines 3x and 8 + x, where one is under the other. Slips: `ineq_direction`, pick slips `eq2_twenty_in` (keeps 20), `eq2_real_interval` (writes [0 ; 20[ for whole numbers).
- **eq2Q2a2** Fact: the same price is an equation; the two lines meet. Picture: the same two model lines and their meeting point. Pick slip `eq2_price_for_x` (gives the price 80 as the number of entrées).
- **eq2Q2b** Fact: B is cheaper than C as long as 30 + 2,5x < 120. Picture: a model line under a horizontal line y = 9 (named h). Pick slip `eq2_thirtysix_in` (keeps 36).
- **eq2Q3a** Fact: «dispose de 100 D» is «prix ≤ 100», a large inequality. Picture: a model line under y = 9. Pick slip `eq2_strict_budget` (x < 25, loses 25).
- **eq2Q3b** Fact: same for B; then C costs 120 > 100 whatever x; choose the tarif with the most entrées. Pick slips `eq2_cheapest_per_entry` (picks A since cheapest at 15 entrées), `eq2_c_unlimited` (C because unlimited).

Each question also has two similar questions (`same_structure` and `twist`) with other tarifs, built on the same template (numbers in the generator `eq2/qs.py`), and the warm-up has 3 questions (a decimal product, a first-degree inequation, the whole numbers below a bound).

### What is new for the app

Nothing new: parallel batch, defaults used. Two limits met, handled with content only:
- A template `name` must be a lowercase function letter (f, g, h…): A(x), B(x) cannot name a line. The lines are written without a name (the skeleton prints «B(x) =» before his line), and `num_exact` uses `label: "B(15)"`.
- A set of whole numbers is not read by `set: true`: the set stays a pick (above).

- The owner's answer: parallel batch: nothing new, defaults used.

## Decisions

- 7 app questions from 5 paper questions: 2.a and 3 each ask two things and are split (same label), so every value he gives is computed (A(15) and C(15) stay in the 1.b conclusion card, as A(x) and C(x) in 1.a: one-step facts, the engine line is the B one).
- No «Bientôt» question.
- The help's models never use the exercise's tarifs: g(x) = 9 + 7x (card 9 D, 7 D per séance), the pair 11x and 8 + 7x (difference h(x) = 4x − 8, equal at 2), budgets 58, 50 (50/7 ≈ 7,14, to show «au plus» = the whole number below), 86.

## Tutor notes

For `TUTOR_NOTES['1s-equations-ex2']` (stage 4, `src/ai/packs/notes.ts`, `hybridOnly: true`). The student is in 1ère (first year of lycée): keep every number small and every step one operation.

- **eq2Q1a** (1.a, modelling): A price = a fixed part paid once + the price of one entry × x. B(x) = 30 + 2,5x is the written line; A(x) = 4x and C(x) = 120 are in the conclusion card. Typical slips: multiplying the card by x (30x + 2,5, (30 + 2,5)x), C(x) = 120x, A(x) = 4 + x. Picture: `FunctionPlot` of a model tarif g(x) = 9 + 7x (name g, domain [0, 10]): the line starts at the card on the vertical axis and rises by the same step per séance; for C, a horizontal line w(x) = 64. Never plot 30 + 2,5x itself before he wrote it.
- **eq2Q1b** (1.b, value and comparison): replace x by 15 where it stands; multiplication before addition: 30 + 2,5 × 15 = 30 + 37,5 = 67,5. Then compare totals A(15) = 60, B(15) = 67,5, C(15) = 120: A is cheapest. Slips: (30 + 2,5) × 15, choosing B because its entry is cheaper, choosing C because «illimité». Picture: `FunctionPlot` of g(x) = 9 + 7x with a `point` marker at x = 4 (its height is the price).
- **eq2Q2a1** (2.a, inequation A(x) < B(x)): 4x < 30 + 2,5x ⇔ 1,5x < 30 ⇔ x < 20, dividing by a positive number keeps the sign; x is an entier naturel, so S = {0 ; 1 ; … ; 19} (20 excluded: strict; not [0 ; 20[: whole numbers). Picture: `FunctionPlot` of the difference of two model prices h(x) = 4x − 8 (11x against 8 + 7x) with an `hline` at 0 and a `vline` at 2: where h is under the axis, the first tarif is cheaper.
- **eq2Q2a2** (2.a, equation A(x) = B(x)): «the same price» is an equation: 4x = 30 + 2,5x ⇔ 1,5x = 30 ⇔ x = 20; then A(20) = B(20) = 80 D. Slips: answering 80 (the price) or 30 (the card) as the number of entries; writing < instead of =. Picture: the same `FunctionPlot` h(x) = 4x − 8 with a `point` at its zero x = 2.
- **eq2Q2b** (2.b, inequation B(x) < C(x)): C(x) = 120 is a number, not 120x: 30 + 2,5x < 120 ⇔ 2,5x < 90 ⇔ x < 36; S = {0 ; 1 ; … ; 35}. Picture: `FunctionPlot` of g(x) = 9 + 7x with an `hline` at 58 (a model fixed tarif) and a `vline` at 7 where they meet.
- **eq2Q3a** (3, budget for tarif A): «dispose de 100 D» is «prix ≤ 100» (≤, not <: he can spend exactly 100): 4x ≤ 100 ⇔ x ≤ 25, au plus 25 entrées. When a division does not fall exactly, «au plus» is the whole number just below (model 7x ≤ 50 ⇔ x ≤ 50/7 ≈ 7,14 → 7). Picture: `FunctionPlot` of k(x) = 7x with an `hline` at 50 (the budget).
- **eq2Q3b** (3, tarifs B and C, the choice): the card is paid from the same budget: 30 + 2,5x ≤ 100 ⇔ 2,5x ≤ 70 ⇔ x ≤ 28; C costs 120 > 100 whatever x, impossible; A gives 25, B gives 28, so tarif B. Slips: forgetting the card (2,5x ≤ 100), choosing C for «illimité», keeping A because it was cheapest for 15 entries. Picture: `FunctionPlot` of g(x) = 9 + 7x with an `hline` at 86 and a `vline` at 11.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
