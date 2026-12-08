# 3s-nombre-derive-ex4

- Chapters (D128, shared): `3s-se.nombre-derive` (given to `--chapter`), `3s-m.nombre-derive`, `3s-si.derivabilite`. Shared: no `section` line in the JSON. No sin/cos/tan (shared with SI); √ and polynomials only.
- Subject: analysis
- Source: our own exercise, `3s-aa-nd-4` in `docs/exercises/3se/T1_CH05_NOMBRE_DERIVE.md` (Exercice 4, «Dérivabilité au raccord»), with its corrigé.
- Models in the app (structure only; the words follow `3s-si-derivabilite-ex6`, which passed the clarity checks and is Ready): `3s-si-derivabilite-ex6` (same shape: continuity at the join, one-sided rates, point anguleux and two half-tangents, a derivative by the definition, a tangent), `3s-derivee-ex3` (tangent parallel to a line).
- Question-id prefix: `nd4` (batch D1, round 3).
- Stage: 3 (stages 1 to 3 pass with `--fast`, 2026-12-08), not registered.

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ℝ par f(x) = x² − 3x + 2 si x < 2, f(x) = √(x² + 5) − 3 si x ≥ 2. On note 𝒞 sa courbe dans un repère orthonormé.

1. Montrer que f est continue en 2.
2. a) Montrer que pour tout x > 2 : (f(x) − f(2))/(x − 2) = (x + 2)/(√(x² + 5) + 3).
   b) En déduire que f est dérivable à droite en 2 et calculer f′_d(2).
   c) Étudier la dérivabilité de f à gauche en 2.
   d) f est-elle dérivable en 2 ? Interpréter graphiquement et donner des équations des demi-tangentes à 𝒞 au point d'abscisse 2.
3. a) Soit a < 2. Montrer, en revenant à la définition, que f est dérivable en a et que f′(a) = 2a − 3.
   b) Déterminer le point de 𝒞 d'abscisse strictement inférieure à 2 en lequel la tangente est parallèle à la droite d'équation y = −x + 5. Donner une équation de cette tangente.
4. Déduire du 2. la limite lim(x→2⁺) (√(x² + 5) − 3)/(x² − 4).

In the JSON: no `statement` (the paper starts with «1.»); one paper part whose `intro` is «Soit f la fonction définie sur ℝ par» with the two-line `math` of f, pinned on every step (D113 rule 1).

### The questions: one app question per board step (9, none «Bientôt»)

As in `nd6`, the function on each board is the piece that holds there: v(x) = x² − 3x + 2 for x ≤ 2, u(x) = √(x² + 5) − 3 for x ≥ 2. Only the two half-tangents (2.d) name the pieces u and v on the board, because `fn_tangent` prints «f′(2)» and f′(2) does not exist.

| Paper | Id | Template | Cards | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1 | `nd4Q1` | `fn_limit_lines` x² − 3x + 2 at 2⁻, value 0 | rewrite (pick), limit, interpret (pick) | the left expression, no forme indéterminée (pick); lim(x→2⁻) f(x) = 0 (lim line); f(2) = √9 − 3 = 0 = the limit, so continue en 2 (pick) | — |
| 2.a, 2.b | `nd4Q2a` | `fn_limit_lines` u, body (f(x) − f(2))/(x − 2) at 2⁺, goal (x + 2)/(√(x² + 5) + 3), value 2/3 | rewrite, limit, interpret | the quantité conjuguée line(s) down to the goal; lim = 2/3; dérivable à droite, f′_d(2) = 2/3 (pick) | nd4Q1 |
| 2.c | `nd4Q2c` | `fn_limit_lines` v, body (f(x) − f(2))/(x − 2) at 2⁻, goal x − 1, value 1 | rewrite, limit, interpret | factor (x − 1)(x − 2), the rate is x − 1; lim = 1; dérivable à gauche, f′_g(2) = 1 (pick) | nd4Q1 |
| 2.d | `nd4Q2d1` | `fn_tangent` u at 2, target 2x/3 − 4/3 | slope, value, line, conclude | u′(2) = 2/3; u(2) = 0; y = (2/3)x − 4/3 (lines); f not dérivable, point anguleux (pick) | nd4Q2a, nd4Q2c |
| 2.d | `nd4Q2d2` | `fn_tangent` v at 2, target x − 2 | slope, value, line, conclude | v′(2) = 1; v(2) = 0; y = x − 2; the two half-tangents, x ≥ 2 and x ≤ 2 (pick) | nd4Q2c, nd4Q2d1 |
| 3.a | `nd4Q3a` | `letter_lines` (pack B1), letters a on ]−∞, 2[ and h, names f = x² − 3x + 2, ref (f(a + h) − f(a))/h, target 2a − 3 + h | idea, compute, conclude | the definition with h (pick); the lines in a and h down to 2a − 3 + h; h → 0 so f′(a) = 2a − 3 (pick) | — |
| 3.b | `nd4Q3b1` | `fn_equiv` 2x − 3 = −1 ⇔ x = 1 on ]−∞, 2[ | rewrite, solve, conclude | parallel ⇔ same slope ⇔ f′(x) = −1 (pick); the ⇔ chain to x = 1; x = 1 < 2, the point (1, 0) (pick) | nd4Q3a |
| 3.b | `nd4Q3b2` | `fn_tangent` f = x² − 3x + 2 at 1, target −x + 1 | slope, value, line, conclude | f′(1) = −1; f(1) = 0; y = −x + 1 | nd4Q3a, nd4Q3b1 |
| 4 | `nd4Q4` | `fn_limit_lines` (√(x² + 5) − 3)/(x² − 4) at 2⁺, goal 1/(√(x² + 5) + 3), value 1/6 | rewrite, limit, interpret | x² − 4 = (x − 2)(x + 2): the quotient is the rate of 2.a times 1/(x + 2) (line); 1/6 | nd4Q2a |

3.a: the corrigé writes the rate with h, f(a + h); the board does the same with the B1 letters a and h (the gap map's note). The limit h → 0 is the conclusion pick (2a − 3 + h → 2a − 3).

### The numbers (engine)

All 9 graphs and their 18 similar-question graphs built with the templates' own checks on 2026-12-08 (probe in the notes folder `nd4/`, `cases.json` and `c2.json`).

- f(2) = u(2) = √9 − 3 = 0; lim(x→2⁻) v(x) = 0.
- (u(x) − 0)/(x − 2) = (x + 2)/(√(x² + 5) + 3) → 2/3 at 2⁺; (v(x) − 0)/(x − 2) = x − 1 → 1 at 2⁻.
- `fn_tangent` u at 2: u′(2) = 2/3, u(2) = 0, y = (2/3)x − 4/3; v at 2: v′(2) = 1, v(2) = 0, y = x − 2.
- `letter_lines`: (f(a + h) − f(a))/h = 2a − 3 + h for a < 2 and h ≠ 0.
- 2x − 3 = −1 ⇔ x = 1; f(1) = 0, f′(1) = −1, tangent y = −x + 1.
- (√(x² + 5) − 3)/(x² − 4) = 1/(√(x² + 5) + 3) for x > 2 → 1/6.
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **nd4Q1** Fact: on the left f is the polynomial x² − 3x + 2, so its limit is its value at 2; f(2) comes from the other expression, √9 − 3. Picture: `FunctionPlot` of a model piecewise curve joined at a point (not f). Slips: `nd4_wrong_piece`, `nd4_value_only`, `nd4_two_formulas`.
- **nd4Q2a** Fact: multiply by the quantité conjuguée √(x² + 5) + 3; the top becomes x² − 4 = (x − 2)(x + 2). Picture: `TangentSlope` on a model. Slips: `nd4_conj_sign`, `nd4_rate_is_value`.
- **nd4Q2c** Fact: x² − 3x + 2 = (x − 1)(x − 2), so the rate is x − 1. Picture: `TangentSlope` on a model.
- **nd4Q2d1 / Q2d2** Fact: 2/3 ≠ 1 ⇒ not dérivable, a point anguleux with two half-tangents, each y = f′_side(2)(x − 2) + f(2) on its side. Picture: `FunctionPlot` of a model with a corner. Slips: `tangent_sign`, `nd4_side_swapped`.
- **nd4Q3a** Fact: f(a + h) − f(a) = 2ah + h² − 3h, every term has h. Slip: `nd4_h_dropped` (h dropped before the limit).
- **nd4Q3b1 / Q3b2** Fact: parallel lines have the same slope, so f′(a) = −1. Picture: `TangentSlope` on a model. Slips: `nd4_slope_is_point` (the abscissa −1 taken), `tangent_sign`.
- **nd4Q4** Fact: x² − 4 = (x − 2)(x + 2), the quotient is the rate of 2.a divided by x + 2. Slip: `nd4_q4_rate_only` (2/3 given as the limit).

### New for the app

Nothing new. Every template and argument exists (`letter_lines` comes with pack B1). New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. 2.a and 2.b are one board question** («Montrer… En déduire…», as `nd6Q2a`). **Default: yes.**
- **Q2. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

2026-12-08, built by the batch D1 session (stages 1 to 3 pass with `--fast`):

- **2.a and 2.b are one board question** (`nd4Q2a`), as planned (default Q1): the conjugate lines lead to the goal, the limit gives 2/3, the interpret pick says «dérivable à droite, f′_d(2) = 2/3».
- **2.d is two board questions** (`nd4Q2d1` right half-tangent on u, `nd4Q2d2` left half-tangent on v). Only these two name the pieces u and v, because `fn_tangent` prints «f′(2)» and f′(2) does not exist.
- **3.a uses `letter_lines`** (pack B1) with the letters a on ]−∞, 2[ and h; the h → 0 step is the conclude pick (2a − 3 + h → 2a − 3).
- **3.b is two board questions** (`nd4Q3b1` the ⇔ chain 2x − 3 = −1 ⇔ x = 1, `nd4Q3b2` the tangent at B(1, 0): y = −x + 1).
- **4.** the goal line is 1/(√(x² + 5) + 3), so the student writes the rate of 2.a times 1/(x + 2) collapsed to one fraction; the value 1/6 is the engine's.
- Skill ids: `distributivity` and `forme-indeterminee` (the plan's «factorisation» and «limits» are not in the skill map).
- The 3.b slip is named `nd4_slope_as_ordinate` (the plan said `nd4_slope_is_point`): the slope −1 written as the point's ordinate.
- New slips in our own misconceptions file only: `mut.nd4_conj_half`, `nd4_rule_not_definition`, `nd4_value_not_rate`, `nd4_h_kept`, `mut.nd4_h_dropped`, `nd4_slope_as_ordinate`, `mut.nd4_q4_rate_only`, `nd4_fi_no_limit`. Nothing new for the app.
- Help models (never f, never a similar-question value): g(x) = x² − 4x + 5 (x < 4), √(x² + 9) (x ≥ 4), with g(4) = 5, g′_g(4) = 4, g′_d(4) = 4/5; corner m(x) = 3 − |x − 4|; k(x) = x² − 6x with k′(a) = 2a − 6 and the tangent parallel to y = 4x + 1 at (5, −5); quotient q(x) = (√(x² + 9) − 5)/(x² − 4x) → 1/5 at 4⁺.
- The generators (exercise, maps, help) are in the notes folder `nd4/` (`gen_ex.py`, `gen_trips.py`, `gen_help.py`).

## Tutor notes

- **nd4Q1 (1. continuity at 2).** Left of 2, f is the polynomial, so its limit is its value; f(2) comes from the other piece, √9 − 3 = 0. Picture: `FunctionPlot` of the model g, one piece at a time (left piece then right piece), with the joining point marked and its value shown. Watch for the wrong piece taken at 2⁻ and for «the value alone proves continuity».
- **nd4Q2a (2.a + 2.b, right rate).** Multiply top and bottom by √(x² + 5) + 3; the top becomes x² − 4 = (x − 2)(x + 2) and x − 2 cancels; the limit 2/3 is f′_d(2). Picture: `TangentSlope` on the right piece of g at 4 (secants turning into the right half-tangent). Watch for the conjugate sign and for the conjugate applied to only the top.
- **nd4Q2c (2.c, left rate).** x² − 3x + 2 = (x − 1)(x − 2), the rate is x − 1, its limit 1 is f′_g(2). Picture: `TangentSlope` on the left piece of g at 4. Watch for the rate confused with the value.
- **nd4Q2d1 (2.d, right half-tangent, then «dérivable ?»).** Slope u′(2) = 2/3, value u(2) = 0, y = (2/3)x − 4/3 for x ≥ 2; 2/3 ≠ 1 so not dérivable, point anguleux. Pictures: `TangentSlope` on the right piece of g for slope/value/line; `FunctionPlot` of the corner m(x) = 3 − |x − 4| for the conclusion. Watch for «continue so dérivable» and the sides swapped.
- **nd4Q2d2 (2.d, left half-tangent).** Slope v′(2) = 1, value 0, y = x − 2 for x ≤ 2; two half-tangents, each with its side. Pictures: `TangentSlope` on the left piece of g; `FunctionPlot` of the corner m for the conclusion. Watch for averaging the two slopes and for writing whole lines.
- **nd4Q3a (3.a, f′(a) by the definition).** (f(a + h) − f(a))/h = (2ah + h² − 3h)/h = 2a − 3 + h, then h → 0. Picture: `TangentSlope` on the model k(x) = x² − 6x (secants between a and a + h becoming the tangent). Watch for the rule used instead of the definition, (a + h)² = a² + h², and h kept in the result.
- **nd4Q3b1 (3.b, the point).** Parallel ⇔ same slope: 2x − 3 = −1 ⇔ x = 1 < 2, the point B(1, 0). Pictures: `TangentSlope` on k for the condition and the solve; `FunctionPlot` of k with the point for the conclusion. Watch for solving f(x) = the line (intersection), the perpendicular rule, and the slope taken as the ordinate.
- **nd4Q3b2 (3.b, the tangent).** f′(1) = −1 equals the line's slope; f(1) = 0; y = −x + 1. Pictures: `TangentSlope` on k at 5 for slope, parallel and line; `FunctionPlot` of k for the value. Watch for «parallel = same line» and the sign in x − a.
- **nd4Q4 (4., the limit from 2.).** x² − 4 = (x − 2)(x + 2): the quotient is the rate of 2.a times 1/(x + 2), so the limit is (2/3)(1/4) = 1/6, or directly 1/(√(x² + 5) + 3) → 1/6. Picture: `FunctionPlot` of the model quotient q near 4⁺. Watch for 2/3 given as the answer (the rate alone) and «forme indéterminée = no limit».

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
