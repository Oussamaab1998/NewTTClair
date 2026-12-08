# 3s-derivee-ex3

- Chapter: `3s-se.fonction-derivee` (Fonction dérivée, year 3s, sciences-experimentales)
- Also for (D128 sharing, linked by the coordinator at registration): `3s-m.fonction-derivee`, `3s-st.derivabilite`, `3s-si.fonctions-derivees`. Shared exercise: no `"section"` in the JSON.
- Subject: analysis
- Source: our own exercise, `3sab-fd-3` in `docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md` (Exercice 3), with its corrigé; its check: `check_t1_ch06.py` (exact fractions).
- Model in the app: `3s-se-etude-fonctions-ex1` (the same shape: a rational function, its domain, its limits, f′ given, the table with two extrema, tangents parallel to a line). Structure only; the words follow `4s-ln-ex2` and `bac2022c-ex4`.
- Question-id prefix: `fd3` (batch D1 pilot).
- Stage: 3 (stages 1 to 3 pass with `--fast`); waits for registration (stage 4) in batch D1.
- Generator: `fd3/` in the batch's side-session notes folder (`gen_ex.py` → exercise + misconceptions, `gen_trips.py`, `gen_help.py`, helpers `common.py`, `q1.py`…`q4.py`, `flat.py`; edit the .py, never the JSON by hand).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie par f(x) = (x² + 3)/(x − 1). On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).

1. a) Déterminer l'ensemble de définition D_f de f.
   b) Calculer les limites de f en −∞, en +∞, à gauche en 1 et à droite en 1.
2. a) Montrer que pour tout x de D_f : f′(x) = (x − 3)(x + 1)/(x − 1)².
   b) Dresser le tableau de variation de f et préciser ses extrema locaux.
3. a) Donner une équation de la tangente T à 𝒞 au point A d'abscisse 0.
   b) Montrer que 𝒞 admet exactement un autre point B en lequel la tangente T′ est parallèle à T. Donner une équation de T′.
   c) Préciser les points de 𝒞 en lesquels la tangente est parallèle à l'axe des abscisses.
4. a) Déduire du tableau de variation que pour tout réel x > 1 : f(x) ≥ 6.
   b) En déduire que pour tout réel x > 1 : x² + 3 ≥ 6(x − 1). Retrouver ce résultat directement.

In the JSON: no `statement` (the paper starts with «1.»); one paper part whose `intro` holds «Soit f la fonction définie sur ℝ ∖ {1} par» + the `math` line f(x) = (x² + 3)/(x − 1) (pinned on every step, D113 rule 1). The paper prints «Soit f la fonction définie par» (the domain is question 1.a), so the intro says «Soit f la fonction définie par» with no set.

### The questions: one app question per board step (14, none «Bientôt»)

Paper 1.b asks four limits: four app questions, as `ef1Q2a1`…`ef1Q2a4`. Paper 3.b asks two things (the point B, then T′): two app questions. Paper 4.b asks «en déduire» and «directement»: two app questions.

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `fd3Q1a` | `fn_equiv`, start x − 1 = 0, goal x = 1 | rewrite, solve, conclude | f(x) exists ⇔ the denominator is not 0 (pick); x − 1 = 0 ⇔ x = 1 (⇔ line); D_f = ℝ ∖ {1} (pick) | — |
| 1.b | `fd3Q1b1` | `fn_limit_lines` at −∞, goals x(1 + 3/x²)/(1 − 1/x), x + 1 + 4/(x − 1) | rewrite, limit, interpret | factorise the highest terms (line); lim = −∞ (lim line); no horizontal asymptote, f goes down (pick) | — |
| 1.b | `fd3Q1b2` | `fn_limit_lines` at +∞, same goals | rewrite, limit, interpret | same, +∞ | fd3Q1b1 |
| 1.b | `fd3Q1b3` | `fn_limit_lines` at 1⁻ | rewrite, limit, interpret | numerator → 4, denominator → 0⁻ (pick); −∞ (lim line); x = 1 vertical asymptote (pick) | fd3Q1a |
| 1.b | `fd3Q1b4` | `fn_limit_lines` at 1⁺ | rewrite, limit, interpret | numerator → 4, denominator → 0⁺ (pick); +∞ (lim line); the curve goes up along x = 1 (pick) | fd3Q1b3 |
| 2.a | `fd3Q2a` | `fn_derivative`, target (x − 3)(x + 1)/(x − 1)², goal (x² − 2x − 3)/(x − 1)², inner v = x − 1 | rule, inner, derive | quotient rule u/v (pick); v′(x) = 1 (line); f′(x) down to the target (lines) | — |
| 2.b | `fd3Q2b` | `fn_variation`, top f(−1) = −2, top2 f(3) = 6 (Pack 0 `top2`, first use in content) | sign, top, top2, ends, table | sign of f′ = sign of (x − 3)(x + 1), (x − 1)² > 0 (pick); f(−1) = −2 (line); f(3) = 6 (line); the four limits from 1.b (pick); the table, maximum local −2 in −1, minimum local 6 in 3 (pick) | fd3Q1b1-4, fd3Q2a |
| 3.a | `fd3Q3a` | `fn_tangent` at 0 | slope, value, line | f′(0) = −3 (line); f(0) = −3 (line); y = −3x − 3 (line) | fd3Q2a |
| 3.b | `fd3Q3b1` | `fn_equiv`, start f′(x) = −3, goals 4x² − 8x = 0, 4x(x − 2) = 0, x(x − 2) = 0 | rewrite, solve, conclude | parallel ⇔ same slope: f′(a) = −3 (pick); the ⇔ chain (lines); a = 0 is A, a = 2 gives B(2, 7), the only other one (pick) | fd3Q3a |
| 3.b | `fd3Q3b2` | `fn_tangent` at 2 | slope, parallel, value, line | f′(2) = −3 (line); T′ ∥ T because f′(2) = f′(0) (pick); f(2) = 7 (line); y = −3x + 13 (line) | fd3Q3b1 |
| 3.c | `fd3Q3c` | `fn_equiv`, start f′(x) = 0, goal (x − 3)(x + 1) = 0 | rewrite, solve, conclude | parallel to the x-axis ⇔ slope 0 ⇔ f′(x) = 0 (pick); the ⇔ line (line); the points (−1, −2) and (3, 6), read in the table (pick) | fd3Q2a, fd3Q2b |
| 4.a | `fd3Q4a` | `fn_relation` f(x) ≥ 6 on ]1, +∞[, `given` | rewrite, compare, conclude | on ]1, +∞[ the minimum is f(3) = 6 (pick); f(x) ≥ 6 (relation line); equality only at x = 3 (pick) | fd3Q2b |
| 4.b | `fd3Q4b1` | `fn_relation` x² + 3 ≥ 6(x − 1) on ]1, +∞[, `given` | rewrite, compare, conclude | multiply both sides by x − 1 > 0, the sense stays (pick); the relation line; the conclusion (pick) | fd3Q4a |
| 4.b | `fd3Q4b2` | `fn_relation` x² + 3 − 6(x − 1) ≥ 0 on ℝ, rewriteGoals (x − 3)², x² − 6x + 9 | rewrite, compare, conclude | x² + 3 − 6(x − 1) = x² − 6x + 9 = (x − 3)² (lines); (x − 3)² ≥ 0 (relation line); true for every real x, so for x > 1 (pick) | — |

### The numbers (engine)

All 14 graphs and their 27 similar-question graphs were built on 2026-12-07 with the templates' own checks (probe `fd3/probe.ts` + `fd3/cases.json` in the notes folder: 41 OK, 0 refused).

- `fn_equiv`: x − 1 = 0 ⇔ x = 1. (x − 3)(x + 1)/(x − 1)² = −3 ⇔ 4x² − 8x = 0 ⇔ x(x − 2) = 0 (x ≠ 1). (x − 3)(x + 1)/(x − 1)² = 0 ⇔ (x − 3)(x + 1) = 0.
- `fn_limit_lines`: −∞ at −∞, +∞ at +∞, −∞ at 1⁻, +∞ at 1⁺; the rewrite goals x(1 + 3/x²)/(1 − 1/x) and x + 1 + 4/(x − 1) both equal f.
- `fn_derivative`: f′(x) = (x² − 2x − 3)/(x − 1)² = (x − 3)(x + 1)/(x − 1)² (checked on D_f).
- `fn_variation`: f(−1) = −2 (top), f(3) = 6 (top2), fractions.
- `fn_tangent` at 0: f′(0) = −3, f(0) = −3, T: y = −3x − 3. At 2: f′(2) = −3, f(2) = 7, T′: y = −3x + 13.
- `fn_relation`: f(x) ≥ 6 on ]1, +∞[; x² + 3 ≥ 6(x − 1) on ]1, +∞[; x² + 3 − 6(x − 1) = (x − 3)² ≥ 0 on ℝ.
- The corrigé agrees with the engine on every value (no typo found).

### Steps, facts, pictures (D113)

- **fd3Q1a** Fact: a quotient exists when its denominator is not 0. Picture: `FunctionPlot` of a model g(x) = 1/(x − 2) with a `vline` at 2 (the hole in the domain). Slip: solving numerator = 0 (`fd3_numerator_zero`).
- **fd3Q1b1/b2** Fact: at ±∞ a rational function behaves like the quotient of its highest terms, x²/x = x. Rule 5: small table «terme | limite». Rule 7: factorise first (line), then read the limit. Picture: `FunctionPlot` of a model h(x) = (x² + 1)/(x + 2) far out, next to y = x. Slips: `fi_as_one` (∞/∞ read as 1), `dominant_sign`.
- **fd3Q1b3/b4** Fact: numerator → 4 > 0, denominator → 0 with the sign of x − 1. Picture: `FunctionPlot` of a model 2/(x − 3) with its `vline` (never f). Slip: `pole_side`.
- **fd3Q2a** Fact: (u/v)′ = (u′v − uv′)/v², u = x² + 3, v = x − 1. Picture: `TangentSlope` on a model quotient. Slips: `den_not_squared`, `quotient_sign`, `fd3_quotient_of_derivatives` (u′/v′ = 2x).
- **fd3Q2b** Fact: (x − 1)² > 0, so f′ has the sign of (x − 3)(x + 1): + outside the roots, − between. Picture: `FunctionPlot` of a model (x − 2)(x + 4) with `colorBySign`. Slip: `fd3_den_sign` (f(−1) computed with +2 below).
- **fd3Q3a** Fact: y = f′(a)(x − a) + f(a). Picture: `TangentSlope` on a model at 0. Slip: `tangent_sign`.
- **fd3Q3b1** Fact: parallel lines have the same coefficient directeur. Picture: `TangentSlope` of a model with two parallel tangents. Slip: `fd3_parallel_value` (f(a) = −3 instead of f′(a) = −3).
- **fd3Q3b2** Fact: same formula at 2. Slip: `tangent_sign`.
- **fd3Q3c** Fact: parallel to the x-axis ⇔ slope 0. Picture: a model curve with its two horizontal tangents (`FunctionPlot` with `hline`). Slip: `fd3_points_x_only` (gives x, not the points).
- **fd3Q4a** Fact: on ]1, +∞[ the smallest value of f is the minimum f(3) = 6. Picture: `FunctionPlot` of a model with an `hline` at its minimum. Slip: `fd3_min_whole_domain` (forgets x < 1 where f < 0).
- **fd3Q4b1** Fact: multiplying by a positive number keeps the sense. Picture: a number line / `FunctionPlot` of x − 1 > 0 on ]1, +∞[. Slip: `fd3_multiply_one_side`.
- **fd3Q4b2** Fact: x² − 6x + 9 is the square (x − 3)², and a square is ≥ 0. Picture: `FunctionPlot` of a model (x − 2)² touching the axis. Slip: `fd3_minus_bracket` (−6(x − 1) = −6x − 6).

Similar questions (same structure and twist, one family each): g(x) = (x² + 5)/(x − 2) and h(x) = (x² + 1)/(3 − x) for the limits, h(x) = (x² + 8)/(x + 1) for the derivative to part 4 (its 4.a twist is a maximum on ]−∞, −1[, so 4.b's twist flips the sense).

### New for the app

Nothing new. Every template, argument (`top2` from Pack 0) and component exists. New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. Four sections.** Shared by SE, M, ST, SI (D128). **Default: in all four chapters.**
- **Q2. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-07: parallel batch: nothing new, defaults used.

## Decisions

- **2026-12-07, built by adapting.** The questions are built from the board steps of `3s-se-etude-fonctions-ex1` (1.a, the limits at 1⁻/1⁺, 2.a, 2.b, the tangents), `3s-se-asymptotes-ex1` `la1A1c` (the help of the limits at ±∞, factorised form), `4s-ln-ex2` `lxB2c` (4.a, 4.b1) and `3s-se-nombre-derive-ex2` `nd2q5b` (4.b2), every text, number, slip and picture rewritten for f. The generator is `fd3/` in the batch's notes folder (`gen_ex.py`, `gen_trips.py`, `gen_help.py`; edit the .py, never the JSON by hand).
- **Deviations from the plan.** (1) 1.b at ±∞: the board line is the factorised form x(1 + 3/x²)/(1 − 1/x) (the plan's second goal x + 1 + 4/(x − 1) is also accepted). (2) 3.a (`fd3Q3a`) has no pick cards: slope, value, line are three lines, like `ef1Q5b2` without its centre card. (3) 2.b (`fd3Q2b`) has no similar questions (like `ef1Q3b`: a whole table is not a short similar question). (4) The pictures of the plan (D113) are the help's figures (`FunctionPlot`, `TangentSlope` on named models g, h), not new board components. (5) The slips are named in our misconceptions file: 28 reused from the model exercises with our numbers in their signatures, 7 new (`fd3_axis_cut`, `fd3_axis_slope_one`, `fd3_min_whole_domain`, `fd3_sense_flip`, `fd3_one_side`, `fd3_square_sign`, `mut.fd3_minus_bracket`); the plan's other new slip names were covered by existing ids (`derivative_apart_card`, `mut.den_value_slip`, `parallel_as_intersection`, `point_ordinate_missing`).
- **Help models.** No example uses a value of f: the tangent examples moved from slope −3 (the slope of T) to g′(7) = 5/9, and the value examples of 2.b from g = x − 2 + 9/(x − 2) (minimum 6, the minimum of f) to g(x) = (x² + 16)/x.
- **«Bientôt»:** none; all 14 questions are on the board.

## Tutor notes

For `TUTOR_NOTES['3s-derivee-ex3']` in `src/ai/packs/notes.ts` (stage 4, written when it is this exercise's turn; all `hybridOnly: true`). f(x) = (x² + 3)/(x − 1) on ℝ ∖ {1}, f′(x) = (x − 3)(x + 1)/(x − 1)².

- **fd3Q1a** (domain, fn_equiv): pick «x − 1 ≠ 0», one ⇔ line x − 1 = 0 ⇔ x = 1, pick D_f = ]−∞, 1[ ∪ ]1, +∞[. Confusions: numerator ≠ 0 (domain_numerator), «x − 1 > 0» (domain_sqrt_rule), D_f = {1} (domain_inverted). Picture: FunctionPlot of a model g = (x + 7)/(x − 3) with its vline (never f). Never first: the value 1.
- **fd3Q1b1 / fd3Q1b2** (lim at −∞ / +∞, fn_limit_lines, goal x(1 + 3/x²)/(1 − 1/x)): ∞/∞, factorise the highest terms, x → ∓∞… → ±∞ and the quotient → 1; result −∞ at −∞, +∞ at +∞; interpret pick: no horizontal asymptote. Confusions: 1 (fi_as_one), the opposite sign (dominant_sign). Picture: FunctionPlot of the model g = (x² − 5)/(x + 7) far out; LimitExplorer at ±∞ for «Explique autrement».
- **fd3Q1b3 / fd3Q1b4** (lim at 1⁻ / 1⁺): pick numerator → 4, denominator → 0⁻ / 0⁺; one lim line −∞ / +∞; interpret: the curve goes down / up along x = 1. Confusions: 0/0 (not_indeterminate), side swapped (side_sign, pole_side), the curve crossing x = 1 (curve_crosses_pole). Picture: LimitExplorer at 1 with the side, or a model with its vertical asymptote.
- **fd3Q2a** (fn_derivative, quotient rule, u = x² + 3, v = x − 1, v′ = 1): target (x − 3)(x + 1)/(x − 1)², through (x² − 2x − 3)/(x − 1)². Confusions: u′/v′ (derivative_apart_card), u′v + uv′ (rule_product_for_quotient), denominator not squared (den_not_squared), uv′ − u′v (quotient_sign). Picture: TangentSlope on a model to show what f′ measures.
- **fd3Q2b** (fn_variation with top f(−1) = −2 and top2 f(3) = 6, the first content use of Pack 0 `top2`): sign of (x − 3)(x + 1) since (x − 1)² > 0; ends from 1.b; table with double bar at 1, maximum local −2 at −1, minimum local 6 at 3 (max < min: two branches). Confusions: f′ > 0 from the squared denominator (sign_from_denominator), trinomial sign inverted, f(1) given a value (value_at_pole), f(−1) with x left in the denominator (den_value_slip), «no maximum because −2 < 6» (local_extrema_compare). Picture: VariationTableBuilder / VariationGrid, then FunctionPlot of a model with its two turning points.
- **fd3Q3a** (fn_tangent at 0): f′(0) = −3, f(0) = −3, T: y = −3x − 3 (three lines, no pick). Confusion: the sign inside x − a (tangent_sign, y = −3x + 3). Picture: TangentSlope on a model g at another point.
- **fd3Q3b1** (fn_equiv f′(x) = −3 ⇔ 4x² − 8x = 0 ⇔ x(x − 2) = 0): pick «parallel ⇔ same coefficient directeur»; conclude pick: x = 0 is A, x = 2 gives B(2, 7), the only other point. Confusions: f(x) = −3x − 3 (parallel_as_intersection), f′(x) = 1/3 (parallel_as_perpendicular), keeping only x = 0 (product_zero_one_root), points without ordinate (point_ordinate_missing). Picture: TangentSlope of a model with two parallel tangents.
- **fd3Q3b2** (fn_tangent at 2 with the parallel card): f′(2) = −3 = f′(0), f(2) = 7, T′: y = −3x + 13. Confusions: T′ = T (parallel_as_same_line), perpendicular (parallel_as_perpendicular), tangent_sign (y = −3x + 1). Picture: the same parallel tangents.
- **fd3Q3c** (fn_equiv f′(x) = 0 ⇔ (x − 3)(x + 1) = 0): pick «parallel to the x-axis ⇔ f′(x) = 0»; conclude: the points (−1, −2) and (3, 6), the two extrema of the table. Confusions: f(x) = 0 (fd3_axis_cut), f′(x) = 1 (fd3_axis_slope_one), only the abscissas, ordinate 0 (point_ordinate_missing). Picture: FunctionPlot of a model with an hline at each turning point.
- **fd3Q4a** (fn_relation f(x) ≥ 6 on ]1, +∞[, given): pick «on ]1, +∞[ the minimum is f(3) = 6»; relation line f(x) ≥ f(3) = 6; conclude: equality only at 3. Confusions: a maximum (sign_arrow_mismatch), strict > (ineq_strict), «for every x of D_f» (fd3_min_whole_domain: f < 0 for x < 1). Picture: FunctionPlot of h = x + 16/x with the hline at its minimum.
- **fd3Q4b1** (fn_relation x² + 3 ≥ 6(x − 1) on ]1, +∞[, given): pick «x − 1 > 0, multiply without changing the sense»; line x² + 3 = f(x)(x − 1) ≥ 6(x − 1); conclude, equality at 3. Confusions: the sense flipped (fd3_sense_flip), only one side multiplied (fd3_one_side), strict >, true only for x > 3. Picture: the same h, «above stays above» after multiplying by a positive.
- **fd3Q4b2** (fn_relation x² + 3 − 6(x − 1) ≥ 0 on ℝ, rewrite goals x² − 6x + 9 and (x − 3)²): lines x² + 3 − 6x + 6 = x² − 6x + 9 = (x − 3)², then (x − 3)² ≥ 0; conclude: true for every real, so for x > 1. Confusions: −6(x − 1) = −6x − 6 (fd3_minus_bracket), a square negative (fd3_square_sign), «only for x > 3». Picture: FunctionPlot of a model (x − 2)² touching the axis.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
