# 3s-stsi-etude-ex4

- Chapters (D128, shared; linked by the coordinator at registration): `3s-st.etude-de-fonctions` (first), `3s-si.etude-fonctions-rationnelles`. Shared: the exercise JSON has no `section` line.
- Subject: analysis. Shared with SI: no sin/cos/tan (none in the exercise).
- Source: our own exercise, `3sab-stsi-f-4` in `docs/exercises/3s/3s-analyse-b/ST_SI_FONCTIONS.md` (Exercice 4, «Fonction rationnelle à paramètres : asymptotes, centre de symétrie, courbe de |f|»), with its corrigé and `check_st_si_fonctions.py`.
- Models in the app (structure only): `3s-etude-ex4` (`et4B2a3/4` limits at the pole, `et4B3a1` derivative, `et4B3a2` table, `et4B3b` centre, `et4B4b` sketch), `3s-asymptotes-ex5` (f = x + 1 + 2/(x − 1): `as5Q2a` limit at −∞, `as5Q2b1` oblique asymptote), `3s-etude-ex3` (`et3Q2b` table with two tops, `et3Q3c2` position by ⇔, `et3Q4b3` curve_read discussion), `3s-nombre-derive-ex5` (`nd5Q5b1` fn_equiv with a letter), `3s-nombre-derive-ex4` (`nd4Q3a` letter_lines), `3s-stsi-derivee-ex1`.
- Question-id prefix: `sf4` (batch D2, round 2).
- Stage: 3 (check `--stage 3 --fast` green; waits for registration).

## Stage 0: the plan

### The exercise, as printed

Soit a et b deux réels et f la fonction définie sur ℝ ∖ {2} par f(x) = x + a + b/(x − 2). On note 𝒞 sa courbe dans un repère orthonormé. On sait que 𝒞 admet au point A(0, −1) une tangente parallèle à l'axe des abscisses.

1. a) Calculer f′(x) en fonction de b. b) Traduire les données par deux équations et en déduire que a = 1 et b = 4.
   Dans la suite, f(x) = x + 1 + 4/(x − 2).
2. a) Vérifier que pour tout x ≠ 2 : f(x) = (x² − x + 2)/(x − 2). b) Calculer les limites de f en −∞, en +∞, à gauche et à droite en 2. c) En déduire que la droite Δ : y = x + 1 est une asymptote à 𝒞 en −∞ et en +∞, et préciser l'autre asymptote. d) Étudier la position relative de 𝒞 et de Δ.
3. a) Montrer que pour tout x ≠ 2 : f′(x) = x(x − 4)/(x − 2)². b) Dresser le tableau de variation de f.
4. Montrer que le point I(2, 3) est un centre de symétrie de 𝒞.
5. a) Discuter graphiquement, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m. b) Tracer Δ et 𝒞.
6. (Sc. techniques seulement) g(x) = |f(x)| …

In the JSON: no `statement`. Two paper parts: «Partie 1» (questions 1.a–1.b, function f(x) = x + a + b/(x − 2) pinned) and «Partie 2» (from «Dans la suite», f(x) = x + 1 + 4/(x − 2) pinned), because the board pins one function per part (D113 rule 1).

### The questions: one app question per board step (17 after the build, none «Bientôt»)

| Paper | Id | Template | What he writes or picks | Uses |
|---|---|---|---|---|
| 1.a | `sf4Q1a` | `letter_lines` letters x, a, b; `derivativeOf` x + a + b/(x − 2); target 1 − b/(x − 2)² | the idea: a is a constant, (b/(x − 2))′ (pick); f′(x) in b (line); conclusion (pick) | — |
| 1.b | `sf4Q1b1` | `fn_equiv` variable b, start 1 − b/4 = 0 | horizontal tangent at 0 ⇒ f′(0) = 0 (pick); b/4 = 1, b = 4 (lines); b = 4 (pick) | Q1a |
| 1.b | `sf4Q1b2` | `fn_equiv` variable a, start a − 4/2 = −1 | A ∈ 𝒞 ⇒ f(0) = −1 (pick); a − 2 = −1, a = 1 (lines); a = 1 (pick) | Q1b1 |
| 2.a | `sf4Q2a` | `fn_rewrite` x + 1 + 4/(x − 2) → (x² − x + 2)/(x − 2), exclude 2 | same denominator (pick); lines; conclusion (pick) | — |
| 2.b | `sf4Q2b1` | `fn_limit_lines` at −∞, value −∞ | the terms (pick); −∞ (lim line); interpret (pick) | — |
| 2.b | `sf4Q2b2` | `fn_limit_lines` at +∞, value +∞ | same | — |
| 2.b | `sf4Q2b3` | `fn_limit_lines` at 2⁻, value −∞ | sign of x − 2 on the left (pick); −∞; interpret (pick) | — |
| 2.b–c | `sf4Q2b4` | `fn_limit_lines` at 2⁺, value +∞ | same; x = 2 asymptote verticale (pick: «l'autre asymptote» of 2.c) | Q2b3 |
| 2.c | `sf4Q2c1` | `fn_limit_lines` body f(x) − (x + 1) at −∞, value 0, given | f(x) − (x + 1) = 4/(x − 2) (line); 0 (lim line); Δ asymptote at −∞ (pick) | — |
| 2.c | `sf4Q2c2` | same at +∞ | same; Δ asymptote at −∞ and +∞ (pick) | Q2c1 |
| 2.d | `sf4Q2d` | `fn_equiv` start 4/(x − 2) > 0, goals x − 2 > 0, x > 2 | the sign of f(x) − (x + 1) decides (pick); lines; 𝒞 below Δ on ]−∞, 2[, above on ]2, +∞[ (pick) | Q2c1 |
| 3.a | `sf4Q3a` | `fn_derivative` target x(x − 4)/(x − 2)², inner 1 of x − 2, given | the rule (pick); (x − 2)′ = 1; f′(x) lines to the target | — |
| 3.b | `sf4Q3b` | `fn_variation` with top f(0) = −1 and top2 f(4) = 7 | sign of f′ (pick); f(0), f(4) (lines); the ends (pick); the table (pick) | Q2b*, Q3a |
| 4 | `sf4Q4` | `fn_rewrite` ref f(4 − x), target 6 − f(x), exclude 2 | the rule f(2a − x) + f(x) = 2b with I(2, 3) (pick); f(4 − x) computed (line); I centre (pick) | — |
| 5.a | `sf4Q5a1` | `curve_read` pieces on ]−∞, 2[ and ]2, +∞[, 3 count cases | look at the table (pick); the count for m < −1, m = −1, −1 < m < 7 (3 lines); the three cases (pick) | Q3b |
| 5.a | `sf4Q5a2` | same pieces, 2 count cases | look (pick); the count for m = 7, m > 7 (2 lines); the whole discussion (pick) | Q3b, Q5a1 |
| 5.b | `sf4Q5b` | `fn_sketch` f | symmetry, asymptotes, tops (picks) | all |

Paper 2.b and 2.c are split by side (D113 rule 7). «L'autre asymptote» of 2.c is the interpret pick of `sf4Q2b4`, as `et4B2a4` does.

**Question 6 is left out** (shared exercise, `docs/content/SHARING.md`: only notions every section of the row has been taught; the source says «sans la question 6 en SI», the curve of |f| is not in the SI programme). Not «Bientôt»: it is not shown.

### The numbers (engine)

All 16 graphs built with the templates' own checks on 2026-12-10 (`sf4/probe.ts` + `sf4/cases.json`, `sf4/c2.json` in the shared notes folder).

- f′(x) = 1 − b/(x − 2)² (`letter_lines` `derivativeOf`: compared numerically in x, a, b).
- f′(0) = 0 ⇔ 1 − b/4 = 0 ⇔ b = 4; f(0) = −1 ⇔ a − 4/2 = −1 ⇔ a = 1 (`fn_equiv` variable b, a).
- x + 1 + 4/(x − 2) = (x² − x + 2)/(x − 2), x ≠ 2 (`fn_rewrite`).
- lim(−∞) f = −∞, lim(+∞) f = +∞, lim(2⁻) f = −∞, lim(2⁺) f = +∞ (`fn_limit_lines`).
- lim(±∞) [f(x) − (x + 1)] = 0 with f(x) − (x + 1) = 4/(x − 2) (`fn_limit_lines`, body, given).
- 4/(x − 2) > 0 ⇔ x > 2 (`fn_equiv`).
- f′(x) = x(x − 4)/(x − 2)² (`fn_derivative`); f(0) = −1, f(4) = 7 (`fn_variation` top/top2).
- f(4 − x) = 6 − f(x) (`fn_rewrite`): I(2, 3).
- f(x) = m: 2, 1, 0, 1, 2 solutions for m < −1, m = −1, −1 < m < 7, m = 7, m > 7 (`curve_read` count, the function given as two pieces either side of 2: with one formula on ℝ the case «m < −1» is refused).
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **Q1a** Fact: a is a constant (derivative 0); (b/(x − 2))′ = −b/(x − 2)². Picture: `FunctionPlot` of a model with its horizontal tangent.
- **Q1b1/Q1b2** Fact: horizontal tangent at 0 ⇔ f′(0) = 0; A on 𝒞 ⇔ f(0) = −1. One letter at a time. Picture: `FunctionPlot` of a model with the point and its flat tangent.
- **Q2a** Fact: same denominator: (x + 1)(x − 2) + 4.
- **Q2b1–4** Fact: at ±∞ the term x + 1 decides, 4/(x − 2) → 0; near 2 the sign of x − 2 decides. Picture: `FunctionPlot` of a model with its vertical asymptote.
- **Q2c1/2** Fact: f(x) − (x + 1) = 4/(x − 2) → 0 ⇒ Δ asymptote. Picture: model curve and its slant line.
- **Q2d** Fact: the sign of f(x) − (x + 1) gives above/below.
- **Q3a/Q3b** Fact: f′ has the sign of x(x − 4); the double bar at 2. Two tops, f(0) = −1 (max local) and f(4) = 7 (min local): the max is below the min (two branches).
- **Q4** Fact: f(2a − x) + f(x) = 2b with I(2, 3) (crossing point of the asymptotes).
- **Q5a** Fact: count the crossings of y = m with the table's arrows on both branches.
- **Q5b** Fact: asymptotes first, then A(0, −1), (4, 7), I, two branches symmetric about I.

### What the «J'écris seul» sheet does

No `curve_draw` step: Q5b is a `fn_sketch` (picks), as in `3s-etude-ex4`. The sheet shows its usual lines-and-picks.

### New for the app

Nothing new. Every template and argument exists. New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. Question 6 left out** (the curve of |f| is ST only; the exercise is shared with SI). **Default: yes.**
- **Q2. Two paper parts** (the function with a, b; then f with a = 1, b = 4), so the board pins the right function. **Default: yes.**
- **Q3. 1.b in two questions** (b first from f′(0) = 0, then a from f(0) = −1). **Default: yes.**
- **Q4. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-10: parallel batch: nothing new, defaults used.

## Decisions

- 2026-12-10, defaults used (parallel batch): Q6 left out, two paper parts, 1.b in two questions, words `reviewed: false`.
- 2026-12-10, at build: **5.a split in two questions** (`sf4Q5a1`: m < −1, m = −1, −1 < m < 7; `sf4Q5a2`: m = 7, m > 7 and the whole discussion). A board step holds at most 5 plan cards (`src/content/schema.ts`, `plan.cards` max 5) and `curve_read` always adds «look» and «conclude», so one step reads at most 3 cases. The split follows the two tops (max local −1, then min local 7). New result `r_count_low` (3 cases) used by `sf4Q5a2`.
- The help reuses our own app's ladders where the step is the same (`3s-etude-ex4`, `3s-etude-ex3`, `3s-asymptotes-ex5`, `3s-stsi-derivee-ex1`); 16 ladders are written for this exercise (Q1a, Q1b1 solve/conclude, Q1b2, Q2a, Q5a reads and conclusions); every «method» level (56) is ours. Prepared questions that named a slip of another exercise keep their words and lose the link (`misconception`), since this exercise does not carry that slip.

## Tutor notes

- **sf4Q1a** (f′(x) = 1 − b/(x − 2)² with the letters): picture `FunctionPlot` of v(x) = 2x + 5 + 18/(x − 5) with its vertical line x = 5 and the point at 2: the letters are fixed numbers, the method does not change. Slips: a letter derived as if it were x, the constant a kept, (x − 2) not squared, the minus sign lost.
- **sf4Q1b1** (horizontal tangent at A ⇒ b = 4): picture `FunctionPlot` of v with its flat tangent at 2 (horizontal tangent ⇔ f′(x₀) = 0). Slips: b/4 = 1 solved as b = 1/4, the letter a looked for here, a point written instead of a number.
- **sf4Q1b2** (A ∈ 𝒞 ⇒ a = 1): picture `FunctionPlot` of v with the point B(2, 3) and the line y = 3: the abscissa goes into f, the ordinate comes out. Slips: coordinates swapped, the fraction 4/(0 − 2) dropped or taken positive.
- **sf4Q2a** (one fraction): picture `FunctionPlot` of r(x) = 5 + 1/(x − 4): two writings, the same curve. Slip: numerators and denominators added; the student must start from x + 1 + 4/(x − 2) (a line starting from f(x) = … is not graded).
- **sf4Q2b1 / sf4Q2b2** (limits at −∞ and +∞): picture `FunctionPlot` of a model with no horizontal asymptote; x + 1 decides, the fraction tends to 0. Slips: ∞/∞, a horizontal asymptote announced for an infinite limit.
- **sf4Q2b3 / sf4Q2b4** (limits at 2 on each side, x = 2): picture `FunctionPlot` of r near x = 4: one side plunges, the other shoots up. Slips: the same sign on both sides, replacing x by 2.
- **sf4Q2c1 / sf4Q2c2** (Δ : y = x + 1 at −∞ and +∞): picture `FunctionPlot` of a model with its slant asymptote: the gap f(x) − (x + 1) is the fraction, it tends to 0. Slips: Δ said asymptote with a non-zero gap, only one side.
- **sf4Q2d** (position of 𝒞 and Δ): picture `FunctionPlot` of a model, the curve under then above its slant line; 4 > 0 so the sign is the sign of x − 2. Slips: the sign of the numerator alone, the sign of x instead of x − 2.
- **sf4Q3a** (f′(x) = x(x − 4)/(x − 2)²): picture `FunctionPlot` of r and of r′ (`3s-etude-ex4`'s figures): the rule, then one same denominator. The line to write starts with the rule applied (1 − 4·1/(x − 2)²); f′(x) = 1 − 4/(x − 2)² written alone is not graded.
- **sf4Q3b** (table, max f(0) = −1, min f(4) = 7): picture `FunctionPlot` of a model with its two tops; the double bar at 2. Slips: 4/(0 − 2) taken positive (f(0) = 3), the max read as bigger than the min.
- **sf4Q4** (I(2, 3) centre): picture `FunctionPlot` of r with its centre (4, 5): a half-turn around the crossing of the asymptotes. Slips: a point of the curve as centre, f(2a − x) computed with a sign error.
- **sf4Q5a1** (m < −1: 2, m = −1: 1, −1 < m < 7: 0): picture `FunctionPlot` of k(x) = x + 25/x with a horizontal line y = m (max −10, min 10): the max is under the min, two branches. Slip: solutions counted in the gap between the max and the min, the top counted twice.
- **sf4Q5a2** (m = 7: 1, m > 7: 2, then the whole discussion): same picture with y = 10 and y = 20, then both top lines. Slips: the gap, the minimum counted twice.
- **sf4Q5b** (Δ and 𝒞): picture `FunctionPlot` of r with its asymptotes and points (`3s-etude-ex4`'s figures): asymptotes first, then the tops and I, two branches symmetric about I. Slip: Δ drawn horizontal.

## Open questions

- A student who writes f′(x) = 1 − 4/(x − 2)² directly (sf4Q3a), or f(x) = ((x + 1)(x − 2) + 4)/(x − 2) (sf4Q2a), gets no credit (the board answers «unexplained»); he must start from the rule applied or from x + 1 + 4/(x − 2). Same behaviour as the model steps; the owner may want it relaxed app-wide.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
