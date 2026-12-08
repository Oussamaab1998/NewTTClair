# 4s-derivabilite-ex2

- Chapters: `4s-se.derivabilite` (first), `4s-m.derivabilite`, `4s-st.derivabilite`, `4s-si.derivation-primitives` (D128 sharing: no `section` line; no sin/cos/tan, as SI shares it)
- Subject: analysis
- Source: our own exercise, `4s-aa-der-2` in `docs/exercises/4s/4s-analyse-a/DERIVABILITE.md` (Exercice 2). Gap map rows: `docs/content/b1/4s-analyse-a.json`, `exercise` = `4s-aa-der-2`.
- Model in the app: `4s-ln-ex2` (fn_derivative, fn_value, fn_relation), `bac2022p-ex4` A3 (f(x) = x has one solution: `fn_variation` + proof chain), `3s-derivee-ex3` (fn_relation, fn_equiv).
- Batch D1, round 3 (`docs/content/D_BATCH1.md`). Question-id prefix: `dv2`.
- Stage: 3 passes (`check:exercise --stage 3 --fast`); waits to be registered.

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur I = [1, 2] par f(x) = 1 + 1/(1 + x).

1) a) Calculer f′(x) et montrer que pour tout x ∈ I, |f′(x)| ≤ 1/4.
   b) Montrer que f(I) ⊂ I.
2) a) Montrer que l'équation f(x) = x admet une unique solution α dans I.
   b) Montrer que α = √2.
3) Montrer que pour tout x ∈ I, |f(x) − √2| ≤ (1/4)|x − √2|.
4) On pose a = 3/2, b = f(a), c = f(b) et d = f(c).
   a) Calculer b, c et d sous forme de fractions.
   b) Montrer que |d − √2| ≤ (1/4)³ |a − √2|.
   c) Sachant que 1,4 < √2 < 1,5, en déduire que d est une valeur approchée de √2 à 2·10⁻³ près.

In the JSON: no `statement`; one paper part whose `intro` holds the function as a `math` line (pinned on the board, D113 rule 1).

### The questions: one app question per board step (12)

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `dv2Q1a1` | `fn_derivative` on [1, 2] | rule, inner, derive | the rule: 1/v with v = 1 + x (pick); v′(x) = 1 (line); f′(x) = −1/(1 + x)² (line) | — |
| 1.a | `dv2Q1a2` | `fn_relation`, `given` | rewrite, compare, conclude | \|f′(x)\| = 1/(1 + x)² because a square is positive (pick); 1/(1 + x)² ≤ 1/4 since 1 + x ≥ 2 (relation lines); conclusion for every x of I (pick) | dv2Q1a1 |
| 1.b | `dv2Q1b` | `fn_relation` with `lower` (1 ≤ f(x) ≤ 2) | rewrite, compare, bound, conclude | idea: f(I) ⊂ I means 1 ≤ f(x) ≤ 2 for every x of I (pick); f(x) = 1 + 1/(1 + x) ≤ 1 + 1/2 = 3/2 ≤ 2 (lines); f(x) ≥ 1 + 1/3 = 4/3 ≥ 1 (lines); f(I) ⊂ I (pick) | — |
| 2.a | `dv2Q2a` | `fn_variation` of φ(x) = f(x) − x, + proof chain | sign, ends, table (the proof) | φ strictly decreasing: f′ < 0 and −x decreasing (pick); φ(1) = 1/2 > 0 and φ(2) = −2/3 < 0 (pick, engine values); the proof: φ continue, strictement décroissante, changes sign → one α (proof chain, reasons `an.continuite-usuelles`, `an.somme-monotones`, `an.solution-unique`) | dv2Q1a1 |
| 2.b | `dv2Q2b` | `fn_equiv` on [1, 2] | rewrite, solve, conclude | multiply by 1 + x > 0 (pick); 1 + 1/(1 + x) = x ⇔ x² = 2 ⇔ x = √2 (⇔ lines, x ≥ 1 keeps only √2); α = √2 since the solution is unique (pick) | dv2Q2a |
| 3 | `dv2Q3` | `fn_relation`, `given`, + proof chain | rewrite (the proof), compare, conclude | the proof: f dérivable on I, \|f′\| ≤ 1/4 (1.a), √2 ∈ I, so the inégalité des accroissements finis between x and √2 (reason `an.accroissements-finis`); \|f(x) − √2\| = \|f(x) − f(√2)\| ≤ (1/4)\|x − √2\| (relation line); conclusion (pick) | dv2Q1a2, dv2Q2b |
| 4.a | `dv2Q4a1` | `fn_value` at 3/2 | replace, value, conclude | replace x by 3/2 (pick); b = f(3/2) = 1 + 2/5 = 7/5 (line); b is in I (pick) | — |
| 4.a | `dv2Q4a2` | `fn_value` at 7/5 | replace, value, conclude | c = f(7/5) = 1 + 5/12 = 17/12 | dv2Q4a1 |
| 4.a | `dv2Q4a3` | `fn_value` at 17/12 | replace, value, conclude | d = f(17/12) = 1 + 12/29 = 41/29 | dv2Q4a2 |
| 4.b | `dv2Q4b` | `num_claim` (pack B1), constants a, b, c, d, + proof chain | idea (the proof), compare, conclude | the proof: a, b, c ∈ I (f(I) ⊂ I, 1.b), so 3 applies at a, b, c (reasons `q:1.b`, `q:3`); the chain \|d − √2\| ≤ (1/4)\|c − √2\| ≤ (1/4)²\|b − √2\| ≤ (1/4)³\|a − √2\| (number lines with the letters); conclusion (pick) | dv2Q1b, dv2Q3, dv2Q4a* |
| 4.c | `dv2Q4c1` | `num_claim` | idea, compare, conclude | idea: subtract from 3/2 reverses 1,4 < √2 < 1,5 (pick); 0 < 3/2 − √2 < 0,1 (number lines); conclusion (pick) | — |
| 4.c | `dv2Q4c2` | `num_claim`, constants a, d | idea, compare, conclude | idea: put 4.b and 4.c1 together (pick); \|d − √2\| ≤ (1/64)\|a − √2\| < 0,1/64 = 1/640 < 0,002 (number lines); d = 41/29 is a valeur approchée of √2 à 2·10⁻³ près (pick) | dv2Q4b, dv2Q4c1 |

### The «extend» rows 4b and 4c

The gap map now marks both `ok` (pack B1 built `num_claim` and `line.relation_const`). Chosen: **built** with `num_claim`, no workaround and no «Bientôt». The reasons (which earlier result makes each link true) are in a proof chain (4.b) and in the idea picks (4.c).

### The numbers (engine, probed on 2026-12-08 with `buildGraphFor` and `judgeRelationLine`)

- `fn_derivative` confirms f′(x) = −1/(1 + x)² on [1, 2].
- `fn_relation`: \|−1/(1 + x)²\| ≤ 1/4; 1 ≤ f(x) ≤ 2 (`lower`; f(x) = 1 + 1/(1 + x) ≤ 1 + 1/2 = 3/2 ≤ 2 accepted as final for the upper card, f(x) ≥ 1 + 1/3 = 4/3 ≥ 1 for the lower card); \|f(x) − √2\| ≤ (1/4)\|x − √2\| (the line \|f(x) − √2\| = \|f(x) − f(√2)\| ≤ (1/4)\|x − √2\| is accepted as final).
- `fn_variation` of φ(x) = 1 + 1/(1 + x) − x builds; φ(1) = 1/2, φ(2) = −2/3 (`fnAt` values).
- `fn_equiv`: 1 + 1/(1 + x) = x ⇔ x² = 2 ⇔ x = √2 on [1, 2].
- `fn_value`: f(3/2) = 7/5, f(7/5) = 17/12, f(17/12) = 41/29.
- `num_claim` with a = 3/2, b = 7/5, c = 17/12, d = 41/29: \|d − √2\| ≤ (1/4)³\|a − √2\| holds; the chain through c and b is accepted as final; the claim copied alone finishes nothing. 0 < 3/2 − √2 < 0,1 holds. \|d − √2\| < 0,002 holds (\|d − √2\| ≈ 4,2·10⁻⁴); the chain \|d − √2\| ≤ (1/64)\|a − √2\| < (1/64) × 0,1, then 1/640 < 0,002, is accepted as final.
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **Q1a1** Fact: (1/v)′ = −v′/v². Picture: `FunctionPlot` of a model 1/(x + 2) with `TangentSlope` (the slope is negative everywhere). Slips: `quotient_sign`, `den_not_squared` (library).
- **Q1a2** Fact: on [1, 2], 1 + x ≥ 2, so (1 + x)² ≥ 4 and its inverse ≤ 1/4 (the inverse reverses ≤ for positive numbers). Picture: `FunctionPlot` of a model 1/(x + 3)² on [0, 2] with an `hline` at its top. Slip: the inverse kept in the same order (own `dv2_inverse_order`).
- **Q1b** Fact: f(I) ⊂ I means every value f(x) lies between 1 and 2. Picture: `FunctionPlot` of a model with the band 1 ≤ y ≤ 2 (two `hline`s). Slip: f(I) ⊂ I read as «I is inside f(I)» (own `dv2_inclusion_way`).
- **Q2a** Fact: a continuous strictly monotone function that changes sign has exactly one zero. Picture: `FunctionPlot` of a model decreasing function crossing 0 once. Slips: TVI alone gives one solution (own `dv2_tvi_unique`), `b22p4_sum_monotone`-like sum slip (own `dv2_sum_monotone`).
- **Q2b** Fact: multiply by 1 + x > 0 keeps the ⇔; x² = 2 has two roots, I keeps √2. Picture: the curve y = f(x) and the line y = x crossing once in I. Slip: keeping −√2 (own `dv2_negative_root`).
- **Q3** Fact: the inégalité des accroissements finis: \|f(x) − f(y)\| ≤ M\|x − y\| when \|f′\| ≤ M on the interval. Picture: `FunctionPlot` of a model with two points and the slope bound. Slip: forgetting that √2 must be in I (own `dv2_point_in_I`).
- **Q4a1–3** Fact: replace x by the number, add the fractions. Picture: `FunctionPlot` of f with the point. Slip: 1/(1 + 3/2) computed as 1 + 2/3 (own `dv2_fraction_inverse`).
- **Q4b** Fact: each new number is the image of the one before, and 3 applies to each because they stay in I. Picture: none needed beyond the chain (a number line of a, b, c, d around √2 in the extras).
- **Q4c1** Fact: 1,4 < √2 < 1,5 gives −1,5 < −√2 < −1,4, then add 3/2. Slip: subtracting without reversing (own `dv2_reverse_order`).
- **Q4c2** Fact: (1/4)³ = 1/64, and 0,1/64 = 1/640 ≈ 0,0016 < 0,002.

Similar questions: one same-structure and one twist per question, with other functions g, h (no value of this exercise).

### New for the app

Nothing new. Every template, line kind, reason card and component exists (pack 0, A and B1). New slips and their «Mes erreurs» words go in our own misconceptions file.

### Owner's answer

parallel batch: nothing new, defaults used (in the four chapters of the row; derja + simple-French twins, `reviewed: false`).

## Decisions

- Owner's answer to stage 0: parallel batch (D_BATCH1 round 3), nothing new for the whole app, defaults used.
- Rows 4b and 4c («extend»): built with the `num_claim` pack (B1). 4b is a proof chain (in I by 1.b, then 3 applied in a, b, c) plus the `num_claim` chain |d − √2| ≤ (1/4)³|a − √2|; 4c is split in two (4c1 the encadrement 0 < a − √2 < 0,1, 4c2 the deduction |d − √2| < 2·10⁻³). No «Bientôt» question.
- 12 board questions: 1.a split in two (f′, then |f′| ≤ 1/4), 4.a split in three (b, c, d), 4.c split in two.
- The proof chains of 3 and 4b come first on their question: they are placed after `read` (a proof placed after its own card id never reaches the route).
- `num_claim` only marks the chain final when it ends on the claim's own form (1/4)³|a − √2|; a chain ending on 1/64·|a − √2| is accepted as support.
- Q2a has no similar questions (its proof is the whole answer); the other questions have two each, values checked by the engine (x² = 3, x² = 5; g(√3) = √3, h(√5) = √5; same and twist chains for 4b; the 4c encadrements).
- The help fill of `c_derive` (1.a) is the chain `0 − 1/(1+x)^2 = −1/(1+x)^2`: the line −1/(1+x)² alone gets `line_note` in the help check's state (the step's node is already credited on the way). To watch in stage 4.

## Tutor notes (stage 4, for `TUTOR_NOTES['4s-derivabilite-ex2']`, hybridOnly)

One note per question (stage 4 copies them into `TUTOR_NOTES` in `src/ai/packs/notes.ts`).

- `dv2Q1a1` (f′(x)): f(x) = 1 + 1/(1 + x) on I = [1, 2]; the constant gives 0, (1/u)′ = −u′/u² with u = 1 + x, u′ = 1, so f′(x) = −1/(1 + x)². Picture: the curve of f on I going down, `FunctionPlot` (help: model 1/(x + 4) and the line x + 4, `FunctionPlot`). Watch for the minus sign lost and for (1 + x) not squared.
- `dv2Q1a2` (|f′(x)| ≤ 1/4): |f′(x)| = 1/(1 + x)²; on I, 1 + x ≥ 2 so (1 + x)² ≥ 4 and the inverse reverses the order: ≤ 1/4. Picture: `FunctionPlot` of the model 1/(x + 3)² and of |x| (help). Watch for the order kept when inverting and for the big end 3 used instead of the small end 2.
- `dv2Q1b` (f(I) ⊂ I): 2 ≤ 1 + x ≤ 3 gives 1/3 ≤ 1/(1 + x) ≤ 1/2, so 4/3 ≤ f(x) ≤ 3/2, inside [1, 2]. Picture: the curve of f between the hlines y = 1 and y = 2, `FunctionPlot` with hline markers (help: model 3 + 2/(x + 2)). Watch for the inclusion read the wrong way (I ⊂ f(I)).
- `dv2Q2a` (one solution of f(x) = x): φ(x) = f(x) − x, φ′ = f′ − 1 < 0, φ continuous and strictly decreasing, φ(1) = 1/2 > 0, φ(2) = −2/3 < 0, so one α in I (proof chain with its «car»). Picture: φ crossing 0 once, `FunctionPlot` with colorBySign (help: model 4 − x²). Watch for «φ increasing» (sum of two decreasing functions) and for the TVI giving existence only.
- `dv2Q2b` (α = √2): f(x) = x ⇔ 1/(1 + x) = x − 1 ⇔ x² = 2 ⇔ x = √2 in I (−√2 is not in I). Picture: the line x + 3 and the parabola x² − 7 meeting, `FunctionPlot` (help). Watch for −√2 kept.
- `dv2Q3` (|f(x) − √2| ≤ 1/4 |x − √2|): proof chain (f dérivable on I, |f′| ≤ 1/4 by 1.a, x and √2 in I), then f(√2) = √2 by 2.b, the inégalité des accroissements finis. Picture: `FunctionPlot` of the model √x (help). Watch for the inequality used for a number outside I.
- `dv2Q4a1` (b = 7/5): b = f(3/2) = 1 + 1/(5/2) = 1 + 2/5 = 7/5, and 1 < 7/5 < 2. Picture: the point of f at 3/2 with its value, `FunctionPlot` point marker (help: model 1 + 1/(3 + x)). Watch for 1/(5/2) written 5/2.
- `dv2Q4a2` (c = 17/12): c = f(7/5) = 1 + 5/12 = 17/12. Same picture at 7/5. Same watch.
- `dv2Q4a3` (d = 41/29): d = f(17/12) = 1 + 12/29 = 41/29. Same picture at 17/12. Same watch.
- `dv2Q4b` (|d − √2| ≤ (1/4)³ |a − √2|): proof chain (a, b, c in I by 1.b, so 3 applies in a, b and c), then the `num_claim` chain d → c → b → a, one factor 1/4 per step. Picture: the shrinking model 3·(1/3)^x, `FunctionPlot` (help). Watch for (1/4)³ read as 3/4 and for the chain started at a.
- `dv2Q4c1` (0 < a − √2 < 0,1): from 1,4 < √2 < 1,5, minus reverses the order: 0 < 3/2 − √2 < 0,1. Picture: the line −x reversing the order, `FunctionPlot` (help). Watch for the order kept after the minus and for √2 taken from the calculator.
- `dv2Q4c2` (d valeur approchée of √2 à 2·10⁻³ près): |d − √2| ≤ (1/64)|a − √2| < 0,1/64 = 1/640 < 0,002. Picture: a, b on the curve of f with the hline √2, `FunctionPlot` (help: model 3·(1/3)^x). Watch for d said equal to √2 and for 1/4³ computed as 3/4 or 1/12.

## Open questions

- None blocking. Words to check with the teacher: φ for f(x) − x (the paper has no name for it), «point fixe» in the overview, «المقام» for the denominator, «الحدّ من الفوق/التحت» for upper/lower bound, «valeur approchée» and «la précision» kept in French, «la racine» and «la parenthèse» in French runs.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
