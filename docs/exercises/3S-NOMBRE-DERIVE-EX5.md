# 3s-nombre-derive-ex5

- Chapters: `3s-se.nombre-derive` (first), `3s-m.nombre-derive` (Nombre dérivé, year 3s). Shared (D128): no `section` line.
- Subject: analysis
- Source: our own exercise, `3s-aa-nd-5` in `docs/exercises/3se/T1_CH05_NOMBRE_DERIVE.md` (Exercice 5, «Demi-tangentes verticales, axe de symétrie et tangente parallèle»), with its corrigé.
- Models in the app (structure only; the words follow `4s-ln-ex2`, `bac2022c-ex4` and the D1 exercises): `3s-si-derivabilite-ex6` (one-sided rates with a root, tangents), `3s-limites-ex4` (`fn_equiv` `set: true` and `variable`), `3s-derivee-ex3` (`fn_derivative`, `fn_tangent` with the «parallel» pick), `3s-se-asymptotes-ex1` `la1B4c` (a symmetry by `fn_rewrite`), `3s-asymptotes-ex5` (a value step).
- Question-id prefix: `nd5` (batch D1, round 3).
- Stage: 3 (stages 1 to 3 pass with `--fast`), not registered.

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie par f(x) = √(x² − 2x − 8), et 𝒞 sa courbe dans un repère orthonormé.

1. Déterminer l'ensemble de définition D_f de f.
2. Montrer que la droite d'équation x = 1 est un axe de symétrie de 𝒞.
3. a) Étudier la dérivabilité de f à droite en 4. Interpréter graphiquement.
   b) En déduire, sans calcul, la dérivabilité de f à gauche en −2 et l'interprétation graphique.
4. Soit a > 4. Justifier que f est dérivable en a et que f′(a) = (a − 1) / √(a² − 2a − 8).
5. a) Montrer que pour tout a > 4 : f′(a) = 5/4 ⟺ a² − 2a − 24 = 0 et a > 1.
   b) En déduire qu'il existe un unique point M₀ de 𝒞 d'abscisse supérieure à 4 en lequel la tangente est parallèle à la droite d'équation y = (5/4)x. Donner ses coordonnées et une équation de cette tangente.
6. a) Calculer lim(x→6) (√(x² − 2x − 8) − 4) / (x − 6).
   b) Donner une valeur approchée de √(6.02² − 2 × 6.02 − 8) à l'aide de l'approximation affine de f en 6.

In the JSON: no `statement` (the paper starts with «1.»); one paper part whose `intro` is «Soit f la fonction définie par» with the `math` line f(x) = √(x² − 2x − 8), pinned on every step (D113 rule 1). Shared SE/M: no sin/cos/tan; √ and the nombre dérivé are taught in both.

### The questions: one app question per board step (10, none «Bientôt»)

Paper 5.b asks two things (the point, then the tangent): two app questions.

| Paper | Id | Template | Cards (pick = P) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1 | `nd5Q1` | `fn_equiv` `set: true`, start x² − 2x − 8 ≥ 0, goals (x − 4)(x + 2) ≥ 0, «x ≤ −2 ou x ≥ 4», S = ]−∞ ; −2] ∪ [4 ; +∞[ | rewrite (P), solve, conclude (P) | «under the root ≥ 0» (P); the ⇔ chain to the set (line); D_f = ]−∞, −2] ∪ [4, +∞[ (P) | — |
| 2 | `nd5Q2` | `fn_rewrite` √((2 − x)² − 2(2 − x) − 8) → √(x² − 2x − 8) | idea (P), rewrite, conclude (P) | «2 − x ∈ D_f, compute f(2 − x)» (P); the expansion line; f(2 − x) = f(x), axis x = 1 (P) | nd5Q1 |
| 3.a | `nd5Q3a` | `fn_limit_lines` f, body (f(x) − f(4))/(x − 4), 4⁺, value +∞, goals (x + 2)/√(x² − 2x − 8), √((x + 2)/(x − 4)) | rewrite, limit, interpret (P) | the simplified rate (line); +∞ (lim line); not dérivable, demi-tangente verticale at (4, 0) (P) | nd5Q1 |
| 3.b | `nd5Q3b` | `fn_limit_lines` f, body (f(x) − f(−2))/(x + 2), −2⁻, value −∞, goal (x − 4)/√(x² − 2x − 8) | rewrite, limit, interpret (P) | the rate (line); −∞; not dérivable, demi-tangente verticale at (−2, 0), the symmetric of 3.a (P) | nd5Q2, nd5Q3a |
| 4 | `nd5Q4` | `fn_derivative` f = √v, v = x² − 2x − 8, inner 2x − 2, target (x − 1)/√(x² − 2x − 8) | rule (P), inner, derive | √v with v > 0 on ]4, +∞[ (P); v′(x) = 2x − 2; f′(x) (lines) | nd5Q1 |
| 5.a | `nd5Q5a` | `fn_equiv` `variable: "a"` on ]4, +∞[, start (a − 1)/√(a² − 2a − 8) = 5/4, goal a² − 2a − 24 = 0 | rewrite (P), solve, conclude (P) | f′(a) from 4 (P); the ⇔ chain (square both positive sides); «a > 1 holds» (P) | nd5Q4 |
| 5.b | `nd5Q5b1` | `fn_equiv` `variable: "a"`, `set: true` on ]4, +∞[, start a² − 2a − 24 = 0, goals (a − 6)(a + 4) = 0, a = 6, S = {6} | rewrite (P), solve, conclude (P) | parallel ⇔ same slope 5/4 (P); the chain to a = 6; one point M₀(6, 4) (P) | nd5Q5a |
| 5.b | `nd5Q5b2` | `fn_tangent` f at 6, target 5x/4 − 7/2 | slope, parallel (P), value, line | f′(6) = 5/4; parallel to y = 5x/4 (P); f(6) = 4; y = 5x/4 − 7/2 | nd5Q4, nd5Q5b1 |
| 6.a | `nd5Q6a` | `fn_limit_lines` (√(x² − 2x − 8) − 4)/(x − 6) at 6, value 5/4, goal (x + 4)/(√(x² − 2x − 8) + 4) | rewrite, limit, interpret (P) | the quantité conjuguée line; 5/4; «it is f′(6)» (P) | nd5Q5b2 |
| 6.b | `nd5Q6b` | `num_exact` 4 + (5/4) × 0,02 = 4,025 (label f(6) + f′(6) × 0,02) | idea (P), compute, conclude (P) | f(6 + h) ≈ f(6) + f′(6)h with h = 0,02 (P); the value line; √(6,02² − 2 × 6,02 − 8) ≈ 4,025 (P) | nd5Q5b2, nd5Q6a |

### The numbers (engine)

All 10 graphs and their 20 similar-question graphs built with the templates' own checks on 2026-12-08 (probe `nd5/probe.ts` + `cases.json`, `c2.json`, `c3.json` in the shared notes folder).

- x² − 2x − 8 ≥ 0 ⟺ x ≤ −2 ou x ≥ 4 (`fn_equiv` `set: true` accepts S = ]−∞ ; −2] ∪ [4 ; +∞[).
- f(2 − x): (2 − x)² − 2(2 − x) − 8 = x² − 2x − 8 (`fn_rewrite`).
- (f(x) − f(4))/(x − 4) = (x + 2)/√(x² − 2x − 8) → +∞ at 4⁺; (f(x) − f(−2))/(x + 2) = (x − 4)/√(x² − 2x − 8) → −∞ at −2⁻.
- f′(x) = (2x − 2)/(2√(x² − 2x − 8)) = (x − 1)/√(x² − 2x − 8) on ]4, +∞[ (`fn_derivative`, inner 2x − 2).
- (a − 1)/√(a² − 2a − 8) = 5/4 ⟺ a² − 2a − 24 = 0 on ]4, +∞[; ⟺ a = 6 (`fn_equiv` `variable: "a"`).
- `fn_tangent` f at 6: f′(6) = 5/4, f(6) = 4, y = 5x/4 − 7/2.
- (√(x² − 2x − 8) − 4)/(x − 6) = (x + 4)/(√(x² − 2x − 8) + 4) → 5/4.
- 4 + (5/4) × 0,02 = 4,025 (`num_exact`).
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **nd5Q1** Fact: a square root needs what is under it ≥ 0; the trinôme (x − 4)(x + 2) is positive outside its roots. Picture: `FunctionPlot` of a model trinôme above 0 outside its roots. Slip: `nd5_sign_inside` (−2 ≤ x ≤ 4, the sign inside the roots).
- **nd5Q2** Fact: x = 1 is an axis when 2 − x is in D_f and f(2 − x) = f(x). Picture: `FunctionPlot` of a model with an axis (q(x) = x² − 6x, axis x = 3). Slip: `nd5_axis_square` (−(2 − x) kept as −2 − x).
- **nd5Q3a / Q3b** Fact: the rate is (x + 2)/√(…) whose bottom → 0⁺: the rate → ±∞, a vertical demi-tangente. Picture: `TangentSlope` / `FunctionPlot` of a model √ curve leaving its point vertically. Slips: `nd5_infinite_derivable` («f′_d(4) = +∞»), `nd5_horizontal` (horizontal), `inf_sign`.
- **nd5Q4** Fact: (√v)′ = v′/(2√v) where v > 0. Slips: `nd5_inner_forgotten`, `nd5_half_forgotten`.
- **nd5Q5a / Q5b1** Fact: both sides positive, so squaring keeps ⇔; parallel ⇔ same slope. Slips: `nd5_both_roots` (a = −4 kept), `nd5_square_one_side`.
- **nd5Q5b2** Fact: y = f′(6)(x − 6) + f(6). Slip: `tangent_sign`.
- **nd5Q6a** Fact: the quotient is the rate of f at 6, or multiply by the quantité conjuguée. Slip: `nd5_fi_as_zero` (0).
- **nd5Q6b** Fact: near 6, f(6 + h) ≈ f(6) + f′(6)h. Picture: `TangentSlope` (the tangent hugging the curve). Slip: `nd5_h_is_point` (h = 6,02).

### New for the app

Nothing new. Every template and argument exists (pack A `num_exact`, pack B1 `set: true` and `variable`). New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. 3.b «sans calcul».** The board has no picks-only question (see `3s-generalites-ex4` Q4). 3.b is built as the rate at −2⁻ (one line, as the corrigé's remark), with the symmetry of 2 told in the text step and as a card of the interpretation. The app wording says «En déduire … ; le vérifier par le calcul du taux de variation». **Default: this.**
- **Q2. 4 in x.** The board writes f′(x) for x > 4 (`fn_derivative`); the wording says «pour tout x > 4». 5.a stays in a (`variable: "a"`). **Default: this.**
- **Q3. 6.b.** The value 4 + (5/4) × 0,02 is a `num_exact` line; the «≈ f(6,02)» is the conclusion pick. **Default: this.**
- **Q4. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

- 2026-12-08, Q1 to Q4: defaults used (parallel batch, nothing new for the app).
- 3.b is computed: the rate at −2⁻ in one line, the symmetry of 2 told in the text step and in the interpretation pick. The board has no picks-only question.
- 4 is written in x for x > 4 (`fn_derivative`); 5.a stays in a (`fn_equiv` `variable: "a"`).
- 5.b is two app questions: `nd5Q5b1` (the point, `fn_equiv` `set: true`) and `nd5Q5b2` (the tangent, `fn_tangent`).
- 6.b is a `num_exact` line; «≈» and the name f(6,02) are in the conclusion pick.
- `fn_derivative` (`nd5Q4` and its similar question g = √(x² − 4x − 5)) carries `on` (]4, +∞[, ]5, +∞[): without it the line judge samples [−10, 10], where the root is undefined on half the points.
- Help models of its own: k(x) = √(x² − 6x) (roots 0 and 6, axis x = 3, demi-tangentes at 6⁺ and 0⁻, k′ = (x − 3)/√(x² − 6x)) and n(x) = √(x² + 15) (n(7) = 8, n′(7) = 7/8, tangent y = 7x/8 + 15/8, n(7,1) ≈ 8,09). No value of the exercise or of its similar questions.
- The Q4 help fill is `2(x − 1)/(2√(…)) = (x − 1)/√(…)`: the board credits it; the line `f′(x) = (2x − 2)/(2√(…)) = (x − 1)/√(…)` gets only a note (its first side is a goal form, see Open questions).

## Tutor notes

- **nd5Q1** (D_f): a root needs what is under it ≥ 0; the trinôme (x − 4)(x + 2) is positive outside its roots, roots included. Picture: `FunctionPlot` of the model trinôme x² − 6x coloured by sign. Watch `nd5_sign_inside` (the inside of the roots) and `nd5_root_strict` (open brackets).
- **nd5Q2** (axis x = 1): 2 − x is the symmetric of x; expand (2 − x)² − 2(2 − x) − 8 back to x² − 2x − 8. Picture: `FunctionPlot` of k(x) = √(x² − 6x), a mirror around x = 3. Watch `nd5_minus_bracket` (the minus not given to both terms) and `nd5_axis_parity` (f(−x)).
- **nd5Q3a** (4⁺): at the edge the rate is 0/0; multiply by the root to get (x + 2)/√(…) whose bottom → 0⁺: +∞, not dérivable, a vertical demi-tangente at (4, 0). Picture: `FunctionPlot` of k near 6, leaving its point vertically. Watch `nd5_infinite_derivable` and `nd5_horizontal`.
- **nd5Q3b** (−2⁻): the same at the other edge, (x − 4)/√(…) → −∞; the symmetric of 3.a by the axis x = 1. Picture: `FunctionPlot` of k near 0. Watch `nd5_sym_same_sign` (the sign of the infinity copied from 3.a).
- **nd5Q4** (f′): (√v)′ = v′/(2√v) where v > 0, so only on ]4, +∞[; v′ = 2x − 2, then divide by 2. Picture: `TangentSlope` of k at 8. Watch `nd5_inner_forgotten`, `nd5_half_forgotten`, `nd5_derivable_at_root`.
- **nd5Q5a** (f′(a) = 5/4): produit en croix, then square: both sides are positive because a > 1. Picture: `TangentSlope` of n(x) = √(x² + 15) at 7. Watch `nd5_square_always` (squaring without the sign condition).
- **nd5Q5b1** (the point M₀): parallel means the same slope 5/4; (a − 6)(a + 4) = 0 and only a = 6 is in ]4, +∞[; M₀(6, 4). Picture: `TangentSlope` of n. Watch `nd5_both_roots` (a = −4 kept) and `nd5_point_y_is_slope`.
- **nd5Q5b2** (the tangent): f′(6) = 5/4, parallel to y = 5x/4, f(6) = 4, y = 5x/4 − 7/2. Picture: `TangentSlope` of n at 7. Watch `nd5_tangent_sign`, `nd5_point_forgotten`, `nd5_parallel_point`.
- **nd5Q6a** (limit at 6): 0/0; quantité conjuguée, then (x − 6)(x + 4) cancels: 5/4. It is the rate of f at 6, so f′(6). Picture: `TangentSlope` of n (the secant turns into the tangent). Watch `nd5_conj_sign`, `nd5_fi_as_zero`, `nd5_rate_is_value`.
- **nd5Q6b** (approximation): f(6 + h) ≈ f(6) + f′(6)h with h = 0,02: 4 + 5/4 × 0,02 = 4,025, written with ≈. Picture: `TangentSlope` of n (the tangent hugging the curve). Watch `nd5_h_is_point` (h = 6,02), `nd5_approx_exact` (=), `nd5_approx_slope`.

## Open questions

- `nd5Q4`: the board credits `2(x − 1)/(2√(…)) = (x − 1)/√(…)`, but the natural line `f′(x) = (2x − 2)/(2√(x² − 2x − 8)) = (x − 1)/√(…)` and the bare target get only a note («unexplained»): the first side is the goal form given in the graph. Other D1 exercises met the same (see the `sf1`, `bac2026c-ex4` notes). To check in stage 4; worth a look by whoever owns the line judge.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
