# 3s-derivee-ex4

- Chapter: `3s-se.fonction-derivee` (Fonction dérivée, year 3s, sciences-experimentales)
- Also for (D128 sharing, linked by the coordinator at registration): `3s-m.fonction-derivee`. Shared exercise: no `"section"` in the JSON.
- Subject: analysis
- Source: our own exercise, `3sab-fd-4` in `docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md` (Exercice 4), with its corrigé; its check: `check_t1_ch06.py`.
- Models in the app: `3s-derivee-ex3` (derivative, table with two extrema, tangent, relations), `3s-nombre-derive-ex3` (pack C `curve_read` on an annex curve), `3s-etude-ex3` (`fn_rewrite`, `curve_read` count by cases), `3s-nombre-derive-ex4` (`letter_lines`). Structure only; the words follow `4s-ln-ex2` and `bac2022c-ex4`.
- Question-id prefix: `fd4` (batch D2, round 2).
- Generator: `fd4/` in the batch's side-session notes folder (`gen_ex.py`, `gen_trips.py`, `gen_help.py`, `run.sh`; edit the .py, never the JSON by hand).

## Stage 0: the plan

### The exercise, as printed

On considère la fonction f définie sur ℝ par f(x) = (ax + b)/(x² + 1), où a et b sont deux réels. Sur la figure, on a tracé dans un repère orthonormé deux courbes 𝒞₁ et 𝒞₂ : l'une est la courbe de f, l'autre la courbe de f′. 𝒞₁ passe par A(0, −3) ; elle a une tangente horizontale aux points (−1/2, −4) et (2, 1) ; l'axe des abscisses est asymptote à 𝒞₁ en −∞ et en +∞. 𝒞₂ passe par (0, 4) et coupe l'axe des abscisses exactement en −1/2 et en 2 ; l'axe des abscisses est aussi asymptote à 𝒞₂.

1. Laquelle des deux courbes est celle de f ? Justifier.
2. a) Lire f(0) et f′(0). b) Montrer que f′(x) = (−ax² − 2bx + a)/(x² + 1)². c) En déduire que a = 4 et b = −3. Vérifier que f(2) = 1.
3. a) Montrer que f′(x) = −2(2x + 1)(x − 2)/(x² + 1)². b) Dresser le tableau de variation de f (avec les limites en ±∞).
4. a) Vérifier que f(x) − 1 = −(x − 2)²/(x² + 1) et f(x) + 4 = (2x + 1)²/(x² + 1). b) En déduire que f admet sur ℝ un maximum et un minimum.
5. T est la tangente à la courbe de f en A. a) Une équation de T. b) Montrer que f(x) − (4x − 3) = −x²(4x − 3)/(x² + 1). c) Position relative de la courbe de f et de T.
6. Discuter, suivant m, le nombre de solutions de f(x) = m.

In the JSON: a `statement` (the two curves and what is read on them), the exercise `figure` (GridPlacer read-only, the two curves 𝒞₁ = f and 𝒞₂ = f′ and the point A), one paper part whose `intro` holds the function `f(x) = (ax + b)/(x² + 1)` then, from 3.a, the board pins f(x) = (4x − 3)/(x² + 1) (each question pins its own math, D113 rule 1).

### The questions: one app question per board step (17, none «Bientôt»)

| Paper | Id | Template | Cards | What he writes or picks |
|---|---|---|---|---|
| 1 | `fd4Q1` | `curve_read` (hidden f), reads `of: "f'"` at −1/2 and 2 | look, read1, read2, conclude | the slopes of 𝒞₁ at −1/2 and 2 are 0 (bare values); conclusion pick: 𝒞₂ is zero exactly where 𝒞₁ is flat, so 𝒞₁ = f, 𝒞₂ = f′ |
| 2.a | `fd4Q2a` | `curve_read`, read f(0), read f′(0) | look, read1, read2, conclude | −3 on 𝒞₁, 4 on 𝒞₂ |
| 2.b | `fd4Q2b` | `letter_lines` letters a, b, x, `derivativeOf` (ax + b)/(x² + 1), `given` | idea, compute, conclude | the quotient rule (pick), lines from (a(x² + 1) − (ax + b)·2x)/(x² + 1)² to the printed form |
| 2.c | `fd4Q2c` | `letter_lines` letters a, b: (a·0 + b)/(0² + 1) = b | idea, compute, conclude | f(0) in the letters is b (line); conclusion pick: b = −3, and f′(0) = a gives a = 4 |
| 2.c | `fd4Q2d` | `fn_value` f(2) = 1, `given` | replace, value, conclude | (8 − 3)/(4 + 1) = 1 (line), the point (2, 1) of 𝒞₁ (pick) |
| 3.a | `fd4Q3a` | `fn_derivative`, v = x² + 1, v′ = 2x, goal (−4x² + 6x + 4)/(x² + 1)² | rule, inner, derive | quotient rule (pick), v′(x) = 2x, the lines to the factorised form |
| 3.b | `fd4Q3b` | `fn_variation` top f(−1/2) = −4, top2 f(2) = 1 | sign, top, top2, ends, table | sign of −2(2x + 1)(x − 2) (pick), the two values (lines), limits 0 at ±∞ (pick: f behaves like 4/x), the table (pick) |
| 4.a | `fd4Q4a1` | `fn_rewrite` f(x) − 1 → −(x − 2)²/(x² + 1) | idea, rewrite, conclude | same denominator (pick), lines, conclusion (pick) |
| 4.a | `fd4Q4a2` | `fn_rewrite` f(x) + 4 → (2x + 1)²/(x² + 1) | idea, rewrite, conclude | same |
| 4.b | `fd4Q4b1` | `fn_relation` f(x) − 1 ≤ 0 on ℝ | rewrite, compare, conclude | the 4.a form (pick), relation line, maximum 1 reached at 2 only (pick) |
| 4.b | `fd4Q4b2` | `fn_relation` f(x) + 4 ≥ 0 on ℝ | rewrite, compare, conclude | same, minimum −4 at −1/2 |
| 5.a | `fd4Q5a` | `fn_tangent` at 0, deriv from 3.a | slope, value, line | f′(0) = 4, f(0) = −3, y = 4x − 3 |
| 5.b | `fd4Q5b` | `fn_rewrite` f(x) − (4x − 3) → −x²(4x − 3)/(x² + 1) | idea, rewrite, conclude | factor 4x − 3 (pick), lines, conclusion |
| 5.c | `fd4Q5c1` | `fn_relation` f(x) − (4x − 3) ≥ 0 on ]−∞, 3/4] | rewrite, compare, conclude | sign of −(4x − 3) with x² ≥ 0 (pick), relation line, the curve above T, common points at 0 and 3/4 (pick) |
| 5.c | `fd4Q5c2` | `fn_relation` f(x) − (4x − 3) ≤ 0 on [3/4, +∞[ | rewrite, compare, conclude | same, below |
| 6 | `fd4Q6a` | `curve_read` count by cases, m < 0 | look, read1, read2, read3, conclude | the count for m < −4, m = −4, −4 < m < 0 (0, 1, 2) |
| 6 | `fd4Q6b` | `curve_read` count by cases, m ≥ 0 | look, read1, read2, read3, conclude | the count for m = 0, 0 < m < 1, m = 1 (1, 2, 1); the conclusion adds m > 1: 0 |

### The numbers (engine)

All 17 graphs built with the templates' own checks (probe `fd4/probe.ts` + `cases.json`, `c2.json` … `c5.json`; 0 refused):

- `curve_read`: f′(−1/2) = 0, f′(2) = 0; f(0) = −3, f′(0) = 4; counts 0, 1, 2, 1, 2, 1, 0 (each case confirmed by the engine).
- `letter_lines`: (a(x² + 1) − (ax + b)·2x)/(x² + 1)² is the derivative of (ax + b)/(x² + 1) (sampled in a, b, x) and equals (−ax² − 2bx + a)/(x² + 1)²; (a·0 + b)/(0² + 1) = b.
- `fn_value`: f(2) = 1. `fn_derivative`: f′(x) = (−4x² + 6x + 4)/(x² + 1)² = −2(2x + 1)(x − 2)/(x² + 1)².
- `fn_variation`: f(−1/2) = −4, f(2) = 1. `fn_tangent`: f′(0) = 4, f(0) = −3, T: y = 4x − 3.
- `fn_rewrite`: the three identities of 4.a and 5.b. `fn_relation`: f(x) ≤ 1, f(x) ≥ −4 on ℝ; f(x) ≥ 4x − 3 on ]−∞, 3/4], ≤ on [3/4, +∞[.
- The corrigé agrees with the engine on every value (no typo).

### Facts and pictures (D113)

- 1: f′(x) = 0 where the tangent is flat; 𝒞₂ is zero exactly there. Picture: `TangentSlope` of a model with a flat tangent.
- 2.a: a point (a, y) of a curve gives its value at a. Picture: `FunctionPlot` with a point marker.
- 2.b, 3.a: (u/v)′ = (u′v − uv′)/v². Picture: `TangentSlope` on a model quotient.
- 2.c: put 0 in the formula; then compare with the reading. Picture: `FunctionPlot` with the point on the y-axis.
- 3.b: (x² + 1)² > 0, so f′ has the sign of −2(2x + 1)(x − 2). Picture: `FunctionPlot` of a model trinomial with `colorBySign`.
- 4.a, 5.b: one fraction with the same denominator, then a remarkable identity / a common factor. Picture: none needed beyond a line example (Exemple, Règle).
- 4.b: a square over a positive is ≥ 0. Picture: `FunctionPlot` of a model with an `hline` at its maximum.
- 5.a: y = f′(a)(x − a) + f(a). Picture: `TangentSlope` on a model.
- 5.c: the sign of f(x) − (tangent) says above / below. Picture: `FunctionPlot` of a model and its tangent.
- 6: f(x) = m ⇔ the line y = m meets the curve. Picture: `FunctionPlot` of a model with an `hline`.

Similar questions: g(x) = (3x + 4)/(x² + 1) (same structure: extrema −1/2 at −3 and 9/2 at 1/3, tangent at 0 y = 3x + 4) and h(x) = 2x/(x² + 1) (twist: odd, extrema ∓1 at ∓1, tangent y = 2x crossing at 0). 3.b has none (as `fd3Q2b`).

### New for the app

Nothing new. Every template and argument exists (pack B1 `letter_lines`, pack C `curve_read`, Pack 0 `top2`). New slips go in our own misconceptions file.

### Owner's answer

2026-12-10: parallel batch: nothing new, defaults used.

## Decisions

- 2026-12-10 (build, parallel batch, defaults): question 6 is two app questions, `fd4Q6a` (m < 0) and `fd4Q6b` (m ≥ 0), because a plan holds at most 5 cards and 7 cases need 9. The paper wording is split the same way («… m < 0» / «Même question pour m ≥ 0.»); the 6b conclusion also names m > 1: 0.
- 2.c is two app questions: `fd4Q2c` (a and b from f(0) and f′(0)) and `fd4Q2d` (the check f(2) = 1).
- 3.b: the limits at ±∞ are a pick card (`ends`) inside `fd4Q3b`, not a separate lim question (the paper does not ask for them apart).
- 4.b and 5.c use `fn_relation` without `rewriteGoals`: the rewrite card is a pick that cites the form of 4.a / 5.b («En déduire»), so the student does not redo the algebra.
- 5.a has no picks: slope, value and line are three lines (engine-checked).
- Line forms: lines start from the expression (`(4x-3)/(x^2+1)-1=...`), not from `f(x)-1=`, which the engine cannot read; `2x(4x-3)`, not `(4x-3)2x`.
- Help examples use our own functions w(x) = 12x/(x² + 9), u(x) = (x + 5)/(x² + 3), k(x) = (px + q)/(x² + 3), v(x) = (2x + 5)/(x² + 2), never f, g or h.

## Tutor notes

Pictures are drawn by the named component from props in `src/content/help/3s-derivee-ex4.json` (the board figure is `GridPlacer` with 𝒞₁ and 𝒞₂).

- `fd4Q1`: which curve is f? Compare the flat tangents of one curve with the zeros of the other; height says nothing. Picture: `GridPlacer` with w and w′ (flat at M(3, 2), N(−3, −2)); `TangentSlope` of w at 3 for the flat-tangent reads.
- `fd4Q2a`: f(0) is read on 𝒞₁, f′(0) on 𝒞₂ (the derivative is drawn, no tangent to estimate). Picture: `GridPlacer` w / w′ with P(0, 0) and the point (0, 4/3) on w′.
- `fd4Q2b`: quotient rule with letters; a and b are fixed numbers. Picture: `TangentSlope` on u(x) = (x + 5)/(x² + 3).
- `fd4Q2c`: put 0 in the formula (a·0 vanishes), then equal it to the reading; f′(0) = a the same way. Picture: `GridPlacer` w / w′ (points on the y-axis).
- `fd4Q2d`: f(2) = 1 checks a and b against the point (2, 1) of 𝒞₁. Picture: `FunctionPlot` of w with its two extremum points.
- `fd4Q3a`: quotient rule, then develop and factorise; check by expanding −2(2x + 1)(x − 2). Picture: `TangentSlope` on u; `FunctionPlot` of x² + 3 for v′ = 2x.
- `fd4Q3b`: denominator a positive square, so the sign is that of −2(2x + 1)(x − 2) (the −2 flips it); limits 0 (degree 1 over degree 2). Pictures: `FunctionPlot` of −3(x + 5)(x − 1) with `colorBySign`; `FunctionPlot` of (5x + 1)/(x² + 7) with the asymptote; `FunctionPlot` of w for the table.
- `fd4Q4a1`, `fd4Q4a2`: write the number with the same denominator, develop, see a remarkable identity. Picture: `FunctionPlot` of w with the line y = 2; `FunctionPlot` of −2(x − 3)²/(x² + 9) with `colorBySign` (zero at one point only).
- `fd4Q4b1`, `fd4Q4b2`: «En déduire»: the 4.a form gives the sign at once; the max / min is global and reached where the square is 0. Picture: `FunctionPlot` of w with `hline` at 2 (max) or −2 (min).
- `fd4Q5a`: y = f′(0)(x − 0) + f(0). Picture: `TangentSlope` of w (tangent at the origin y = 4x/3).
- `fd4Q5b`: factor 4x − 3 instead of expanding; 1 − (x² + 1) = −x². Picture: `FunctionPlot` of w(x) − 4x/3 with `colorBySign`.
- `fd4Q5c1`, `fd4Q5c2`: x² ≥ 0 and x² + 1 > 0, so the sign is that of −(4x − 3); positive means above; common points where the difference is 0. Picture: the same difference plot, then `TangentSlope` of w at the origin.
- `fd4Q6a`, `fd4Q6b`: f(x) = m ⇔ the horizontal line y = m meets the curve; count by moving m from bottom to top; the axis is an asymptote, so m = 0 gives the one root 3/4 only. Picture: `FunctionPlot` of w with `hline` at 3/2 and −2.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
