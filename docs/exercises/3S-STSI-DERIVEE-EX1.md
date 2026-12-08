# 3s-stsi-derivee-ex1

- Chapter: `3s-st.derivabilite` (Dérivabilité, year 3s, sciences-techniques)
- Also for (D128 sharing, linked by the coordinator at registration): `3s-si.fonctions-derivees`. Shared exercise: no `"section"` in the JSON. Shared with SI: no sin/cos/tan.
- Subject: analysis
- Source: our own exercise, index id `3sab-stsi-f-1`, `docs/exercises/3s/3s-analyse-b/ST_SI_FONCTIONS.md` (Exercice 1, with its corrigé).
- Models in the app: `3s-se-fonction-derivee-ex1` (fd1A1a/c/d/e: the derivative rules; fd1B3a1/a2: a cubic's limits) and `3s-derivee-ex3` (fd3Q2b: the table with `top2`; fd3Q3a: the tangent; fd3Q3c: horizontal tangents). Structure only; words follow `3s-derivee-ex3` and `4s-ln-ex2`.
- Question-id prefix: `sf1` (batch D1, round 3).
- Generator: `sf1/` in the batch's side-session notes folder (edit the .py, never the JSON by hand).

## Stage 0: the plan

### The exercise, as printed

**Partie A.** Pour chaque question, une seule réponse est exacte. Indiquer laquelle, avec justification.

1. La fonction f : x ↦ √(2x + 5) est dérivable sur ]−5/2, +∞[ et f′(x) est égal à : a) 1/(2√(2x + 5)) b) 1/√(2x + 5) c) 2/√(2x + 5)
2. g est une fonction dérivable en 1 telle que g(1) = 3 et g′(1) = −2. La tangente à la courbe de g au point d'abscisse 1 a pour équation : a) y = −2x + 5 b) y = 3x − 2 c) y = −2x + 3
3. La dérivée de h : x ↦ (x² − 1)(x + 2) est : a) x ↦ 2x b) x ↦ 3x² + 4x − 1 c) x ↦ 3x² + 4x + 1
4. La dérivée de k : x ↦ (3x − 1)/(x + 2) sur ]−2, +∞[ est : a) x ↦ 7/(x + 2)² b) x ↦ −7/(x + 2)² c) x ↦ 3

**Partie B.** Soit f la fonction définie sur ℝ par f(x) = 2x³ − 3x² − 12x + 1, et 𝒞 sa courbe dans un repère orthonormé.

1. Calculer les limites de f en −∞ et en +∞.
2. a) Montrer que pour tout réel x : f′(x) = 6(x − 2)(x + 1). b) Dresser le tableau de variation de f et préciser ses extrema locaux.
3. a) Donner une équation de la tangente T à 𝒞 au point d'abscisse 0. b) Préciser les points de 𝒞 en lesquels la tangente est horizontale.

In the JSON: no `statement` (Partie A and Partie B share nothing). Each QCM question is its own paper part (as `3s-stsi-continuite-ex4`), its function as the part's `math` intro line, the QCM sentence and the three answers in the intro too. Question A2 has no formula for g: its intro's math line is «g(1) = 3, g′(1) = −2» (the board pins it). Partie B is one paper part with f as its math line (D113 rule 1). Function names: f in A1, g in A2, h in A3, k in A4 (the templates accept k), f in Partie B.

### The questions: 10 app questions, none «Bientôt»

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| A.1 | `sf1A1` | `fn_derivative` √(2x + 5), on ]−5/2, +∞[ | rule, inner, derive + pick `p_answer` | rule (√u)′ = u′/(2√u) (pick); u′(x) = 2 (line); f′(x) = 2/(2√(2x + 5)) = 1/√(2x + 5) (lines); the QCM answer b) (pick, «Ma copie») | — |
| A.2 | `sf1A2` | `fn_tangent` `hidden: true` (Pack 0: any g with g(1) = 3, g′(1) = −2; x² − 4x + 6 is never shown) | slope, value, line + pick `p_answer` | g′(1) = −2 (line); g(1) = 3 (line); y = −2(x − 1) + 3 = −2x + 5 (line); answer a) (pick) | — |
| A.3 | `sf1A3` | `fn_derivative` (x² − 1)(x + 2) | rule, inner, derive + `p_answer` | product rule (uv)′ = u′v + uv′ (pick); u′(x) = 2x (line); h′(x) = 2x(x + 2) + (x² − 1) = 3x² + 4x − 1 (lines); answer b) (pick) | — |
| A.4 | `sf1A4` | `fn_derivative` (3x − 1)/(x + 2), on ]−2, +∞[ | rule, inner, derive + `p_answer` | quotient rule (pick); v′(x) = 1 (line); k′(x) = (3(x + 2) − (3x − 1))/(x + 2)² = 7/(x + 2)² (lines); answer a) (pick) | — |
| B.1 | `sf1B1a` | `fn_limit_lines` at −∞, goal x³(2 − 3/x − 12/x² + 1/x³) | rewrite, limit, interpret | factorise by x³ (line, a forme indéterminée here too, see Decisions); −∞ (lim line); interpret (pick) | — |
| B.1 | `sf1B1b` | `fn_limit_lines` at +∞, goal x³(2 − 3/x − 12/x² + 1/x³) | rewrite, limit, interpret | factorise by x³ (line); +∞ (lim line); interpret (pick) | sf1B1a |
| B.2.a | `sf1B2a` | `fn_derivative` target 6(x − 2)(x + 1), goals 6x² − 6x − 12, 6(x² − x − 2) | rule, inner, derive | polynomial: term by term (pick); (2x³)′ = 6x² (line); f′(x) down to the target (lines) | — |
| B.2.b | `sf1B2b` | `fn_variation` top f(−1) = 8, `top2` f(2) = −19 | sign, top, top2, ends, table | sign of f′ = sign of (x − 2)(x + 1) (pick); f(−1) = 8 (line); f(2) = −19 (line); ends −∞, +∞ from B.1 (pick); the table, maximum local 8 at −1, minimum local −19 at 2 (pick) | sf1B1a/b, sf1B2a |
| B.3.a | `sf1B3a` | `fn_tangent` at 0 | slope, value, line | f′(0) = −12 (line); f(0) = 1 (line); y = −12x + 1 (line) | sf1B2a |
| B.3.b | `sf1B3b` | `fn_equiv` start 6(x − 2)(x + 1) = 0, goal (x − 2)(x + 1) = 0 | rewrite, solve, conclude | horizontal ⇔ slope 0 ⇔ f′(x) = 0 (pick); the ⇔ line (line); the points (−1, 8) and (2, −19), read in the table (pick) | sf1B2a, sf1B2b |

Paper B.1 asks two limits: two app questions (as fd1B3a1/a2). Each QCM question ends with a pick of its own id (`p_answer`, placed after the last card, as `as6Q2c`'s `p_position`): three cards a) b) c), each with its math and its reason (rule 9), its «Ma copie» line ending «Réponse a)».

### The numbers (engine)

All 10 graphs and their similar-question graphs were built on 2026-12-08 with the templates' own checks (probe `sf1/probe.ts` + `sf1/cases.json` in the notes folder: 19 OK, 0 refused).

- `fn_derivative`: (√(2x + 5))′ = 1/√(2x + 5) on ]−5/2, +∞[; ((x² − 1)(x + 2))′ = 3x² + 4x − 1; ((3x − 1)/(x + 2))′ = 7/(x + 2)² on ]−2, +∞[; f′(x) = 6x² − 6x − 12 = 6(x − 2)(x + 1).
- `fn_tangent` (hidden g = x² − 4x + 6): g′(1) = −2, g(1) = 3, y = −2x + 5. At 0 for f: f′(0) = −12, f(0) = 1, T: y = −12x + 1.
- `fn_limit_lines`: −∞ at −∞, +∞ at +∞.
- `fn_variation`: f(−1) = 8 (top), f(2) = −19 (top2).
- `fn_equiv`: 6(x − 2)(x + 1) = 0 ⇔ (x − 2)(x + 1) = 0.
- The corrigé agrees with the engine on every value (answers b, a, b, a; no typo found).

### Steps, facts, pictures (D113)

- **sf1A1** Fact: (√u)′ = u′/(2√u), u = 2x + 5 > 0 on ]−5/2, +∞[, u′ = 2 simplifies with the 2. Picture: `TangentSlope` on a model √ curve. Slips: `chain_factor_forgotten` (answer a), `sqrt_two_forgotten` (answer c).
- **sf1A2** Fact: y = g′(a)(x − a) + g(a). Picture: `TangentSlope` on a model at another point. Slips: `sf1_slope_value_swapped` (answer b), `sf1_tangent_no_shift` (answer c).
- **sf1A3** Fact: (uv)′ = u′v + uv′. Picture: `TangentSlope` on a model product. Slips: `product_rule_as_product` (answer a), `sf1_minus_one_sign` (answer c).
- **sf1A4** Fact: (u/v)′ = (u′v − uv′)/v². Slips: `quotient_sign` (answer b), `quotient_apart` (answer c).
- **sf1B1a/b** Fact: at ±∞ a polynomial behaves like its term of highest degree 2x³. Table «terme | limite» (rule 5), factorise first (rule 7). Picture: `FunctionPlot` of a model cubic far out. Slips: `inf_sign`, `fi_as_value`, `dominant_term_wrong`.
- **sf1B2a** Fact: derive term by term, then factorise by 6 and check (x − 2)(x + 1) = x² − x − 2. Slips: `linear_term_kept_x`, `constant_derivative_kept`.
- **sf1B2b** Fact: 6 > 0, so f′ has the sign of (x − 2)(x + 1): + outside the roots, − between. Picture: `FunctionPlot` of a model with `colorBySign`. Slips: sign inverted, extrema read as their abscissas.
- **sf1B3a** Fact: y = f′(0)(x − 0) + f(0). Slip: `tangent_sign`.
- **sf1B3b** Fact: horizontal ⇔ slope 0 ⇔ f′(x) = 0. Picture: a model curve with its horizontal tangents (`FunctionPlot` with `hline`). Slip: gives the abscissas only, not the points.

Similar questions (same + twist): √(3x + 4) / √(7 − 4x); h(x) = x² − 6x + 12 at 2; (x² + 3)(x − 1); (2x + 5)/(x + 3); x³ − 6x² + 2; 2x³ + 3x² − 36x + 5 for 2.a to 3.b. Values checked against the examples of the help.

### New for the app

Nothing new. Every template and argument exists (`hidden` and `top2` from Pack 0). New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. Two sections.** Shared by ST and SI (D128). **Default: in both chapters.**
- **Q2. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

- **2026-12-08, B.1 at −∞:** f at −∞ is also a forme indéterminée (−∞ − ∞ + ∞), so both limits are factorised lines (`fn_limit_lines` with the goal x³(2 − 3/x − 12/x² + 1/x³)). The plan's B.1a row said «no forme indéterminée»; the board follows the maths.
- **2026-12-08, the QCM `goals`:** A.1, A.3 and A.4 have no intermediate `goals` (only the target). With `given: true`, a first side already in `goals` counts as a copy («skipped start»), and a QCM needs the simplified form to compare anyway. The intermediate forms (2/(2√(2x + 5)), 2x(x + 2) + (x² − 1)…) are accepted on the way as support lines.
- **2026-12-08, the QCM answer:** each QCM ends with its own pick `p_answer` (three cards a) b) c), «Ma copie» line «Réponse x)»), with a ladder of its own (`m<qid>.p_answer`, figure `TangentSlope` on x³).
- **2026-12-08, B.2.b:** no similar questions (as fd3Q2b). Its ladders use the model p(x) = x³ − 3x (no pole), not the model exercise's rational function.
- **2026-12-08, help:** the copied ladders that spoke of √x (A.3), a pole (B.2.b) or parallel tangents (B.3.b) were rewritten for our functions (`sf1/help_fix.py`). Prepared questions whose misconception is neither ours nor shared lose their `misconception` key.

## Tutor notes

- **sf1A1** (√(2x + 5), QCM): the root rule (√u)′ = u′/(2√u); u = 2x + 5 is strictly positive on ]−5/2, +∞[ and u′ = 2 cancels the 2. Answer b). Answer a) forgets u′ (`chain_factor_forgotten`); c) forgets the 2 under the root (`sqrt_two_forgotten`). Picture: `FunctionPlot` of a model u = x² + 6x + 11 always above the axis (rule), `TangentSlope` on √(x² + 6x + 11) (derive); the answer pick shows `TangentSlope` on x³.
- **sf1A2** (tangent from given values, QCM): y = g′(1)(x − 1) + g(1) with g′(1) = −2 and g(1) = 3, both read in the question (g is never given: `hidden`). Answer a) y = −2x + 5. b) swaps slope and value (`sf1_slope_value_swapped`); c) forgets x − 1 (`sf1_tangent_no_shift`: test x = 1 gives 1, not 3). Picture: `TangentSlope` on a model rational g at another point.
- **sf1A3** ((x² − 1)(x + 2), QCM): product rule with u = x + 2, v = x² − 1, v′ = 2x; h′(x) = (x² − 1) + 2x(x + 2) = 3x² + 4x − 1. Answer b). a) multiplies the derivatives (`product_rule_as_product`); c) turns −1 into +1 (`sf1_minus_one_sign`). Picture: `FunctionPlot` of the model product x²(x − 3) (rule), `TangentSlope` on x² − 4 (the constant does not change the slope), `TangentSlope` on x(x − 4) (two terms).
- **sf1A4** ((3x − 1)/(x + 2), QCM): quotient rule on ]−2, +∞[, numerator 3(x + 2) − (3x − 1) = 7. Answer a) 7/(x + 2)². b) swaps the order in the numerator (`quotient_sign`); c) derives top and bottom apart (`quotient_apart`). Picture: `FunctionPlot` of a model fraction and of the line x − 5, `TangentSlope` on 3x/(x + 1).
- **sf1B1a** (lim at −∞): forme indéterminée, factorise by x³; the bracket tends to 2 > 0 and x³ to −∞, so −∞. Picture: `FunctionPlot` of the model cubics 2x³ − 5x² and 4x² − x³ far out; `FunctionPlot` of −1 + 2/(x² + 1) to contrast a finite limit (interpret: no horizontal asymptote).
- **sf1B1b** (lim at +∞): same road, +∞. Same pictures as B1a.
- **sf1B2a** («Montrer» f′(x) = 6(x − 2)(x + 1)): term by term 6x² − 6x − 12, factorise by 6, check (x − 2)(x + 1) = x² − x − 2. Slips: `linear_term_kept_x`, `constant_derivative_kept`, `power_keeps_exponent`. Picture: `FunctionPlot` of x⁵ + 2x (a polynomial, no break), `TangentSlope` on x³ and 2x² − x + 6.
- **sf1B2b** (table): 6 > 0, so f′ has the sign of (x − 2)(x + 1): + 0 − 0 +; f(−1) = 8 maximum local, f(2) = −19 minimum local; ends −∞ and +∞ from B.1. Slips: `trinomial_sign_inverted`, `sign_arrow_mismatch`, `sf1_extremum_is_abscissa`, `ends_swapped`, `cube_of_negative`. Picture: `FunctionPlot` of the model p(x) = x³ − 3x with `colorBySign` (sign), its two turning points (table), its two far ends (ends); `FunctionPlot` of a model fraction for the value lines.
- **sf1B3a** (tangent at 0): f′(0) = −12 from 2.a, f(0) = 1 (only the constant stays), T: y = −12x + 1. Slip: `tangent_sign`. Picture: `TangentSlope` on a model rational function.
- **sf1B3b** (horizontal tangents): horizontal ⇔ slope 0 ⇔ f′(x) = 0 ⇔ (x − 2)(x + 1) = 0; the points (−1, 8) and (2, −19), ordinates read in the table. Slips: `sf1_axis_cut` (solves f(x) = 0), `sf1_axis_slope_one`, `point_ordinate_missing`. Picture: `TangentSlope` on x³ − 3x at its turning points, `FunctionPlot` of its derivative 3(x − 1)(x + 1) cutting the axis, `FunctionPlot` of x³ − 3x with the two points.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
