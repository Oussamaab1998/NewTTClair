# 4. The finished plan doc of 4s-etude-ex2, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/4S-ETUDE-EX2.md =====
# 4s-etude-ex2

- Index id `4s-aa-etu-2`, batch D3 (`docs/content/D_BATCH3.md`), question prefix `eu2`.
- Chapters: `4s-se.etude-de-fonctions`, `4s-st.etude-de-fonctions`, `4s-si.etude-de-fonctions` (shared: no `section` in the JSON).
- Subject: analysis
- Source: our own exercise, `docs/exercises/4s/4s-analyse-a/ETUDE_FONCTIONS.md#exercice-2` (check script `check_etude_fonctions.py`).
- Models in the app: `3s-m-asymptotes-ex6` (same family √(x² + bx + c) + x: conjugate, asymptotes, positions), `4s-derivabilite-ex1` and `4s-derivabilite-ex2` (derivative, tangent, two-sided bound), `4s-reciproques-ex2` (bijection), `4s-exp-ex3` (encadrement), `3s-asymptotes-ex5` (√ equation by fn_equiv). Generators: rc2 kit, in the shared notes folder `eu2/`.
- Stage: 3 passes with `--fast`; waits to register.

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ℝ par f(x) = x + √(x² + 2x + 2), et 𝒞_f sa courbe dans un repère orthonormé.

1) a) Vérifier que pour tout réel x, x² + 2x + 2 = (x + 1)² + 1 > 0.
   b) Montrer que lim f(x) = −1 quand x → −∞. Interpréter graphiquement.
   c) Montrer que la droite D : y = 2x + 1 est une asymptote à 𝒞_f au voisinage de +∞ et que 𝒞_f est au-dessus de D.
2) a) Montrer que pour tout réel x, f′(x) = 1 + (x + 1)/√((x + 1)² + 1), et que 0 < f′(x) < 2.
   b) Dresser le tableau de variation de f. En déduire que f réalise une bijection de ℝ sur un intervalle que l'on précisera.
3) a) Calculer f(−1) et donner une équation de la tangente T à 𝒞_f au point A d'abscisse −1.
   b) Montrer que pour tout réel x, f(x) − (x + 1) = √((x + 1)² + 1) − 1. En déduire la position de 𝒞_f par rapport à T.
4) a) Montrer que l'équation f(x) = 3x admet une unique solution α dans ℝ et que 1 < α < 1,5.
   b) Montrer que α est solution de l'équation 3x² − 2x − 2 = 0. En déduire la valeur exacte de α.
5) Tracer D, T et 𝒞_f.

No `statement` (the paper starts at 1); the part's opening pins f(x) = x + √(x² + 2x + 2).

### The questions (15 on the board)

| id | label | template | what he does | uses |
|---|---|---|---|---|
| eu2Q1a | 1.a | fn_relation (rewriteGoals (x+1)²+1) | writes the canonical form, then compares to 0; picks «définie sur ℝ» | — |
| eu2Q1b1 | 1.b | fn_rewrite on ]−∞, 0[ | conjugate, then divides top and bottom by x (√(x²·…) = −x√(…) for x < 0); picks why x < 0 changes the sign | 1.a |
| eu2Q1b2 | 1.b | fn_limit_lines at −∞, value −1 | limit of the rewritten form, term by term; picks the asymptote y = −1 | eu2Q1b1 |
| eu2Q1c1 | 1.c | fn_rewrite | f(x) − (2x + 1) = √(x²+2x+2) − (x+1) = 1/(√(x²+2x+2) + x + 1) by the conjugate | — |
| eu2Q1c2 | 1.c | fn_limit_lines, body f(x) − (2x+1), given | limit 0; picks «D asymptote en +∞» | eu2Q1c1 |
| eu2Q1c3 | 1.c | fn_relation f(x) − (2x+1) > 0 on ℝ | writes √((x+1)²+1) − (x+1), compares with \|x+1\| − (x+1) ≥ 0; picks «au-dessus de D» | 1.a |
| eu2Q2a1 | 2.a | fn_derivative, given | (x²+2x+2)′ = 2x+2, then f′(x) with the one half simplified | 1.a |
| eu2Q2a2 | 2.a | fn_relation with lower (0 < f′(x) < 2), given | picks the fact −1 < (x+1)/√(…) < 1, then writes both bounds | eu2Q2a1 |
| eu2Q2b1 | 2.b | fn_variation (monotone, no top line) | picks sign, ends (−1 and +∞), table | 2.a, 1.b, 1.c |
| eu2Q2b2 | 2.b | reciprocal ask bijection, ends −1, +∞ | picks the theorem, writes the two limits, picks J = ]−1, +∞[ and the conclusion | eu2Q2b1 |
| eu2Q3a | 3.a | fn_tangent at −1 | f(−1) = 0, f′(−1) = 1, T : y = x + 1 | 2.a |
| eu2Q3b | 3.b | fn_relation f(x) − (x+1) ≥ 0 on ℝ, rewriteGoals | writes √((x+1)²+1) − 1, compares with √1 − 1 = 0; picks «au-dessus de T, touche en A» | 3.a |
| eu2Q4a | 4.a | fn_encadrement, φ(x) = √(x²+2x+2) − 2x on [1 ; 1,5] | picks the theorem (φ continue, strictement décroissante since φ′ = f′ − 3 < 0), signs of φ(1), φ(1,5), writes 1 < α < 1,5 | 2.a |
| eu2Q4b | 4.b | fn_equiv on ]0, +∞[ (the `extend` workaround) | f(x) = 3x ⇔ √(x²+2x+2) = 2x ⇔ x² + 2x + 2 = 4x² ⇔ 3x² − 2x − 2 = 0 ⇔ x = (1 + √7)/3 | 4.a |
| eu2Q5 | 5 | fn_sketch | picks the drawing facts: asymptotes, A and T, curve above both | all |

**4.b (`extend` row):** built with the workaround of the gap-map note: `fn_equiv` written in x on ]0, +∞[ (α > 1 > 0 from 4.a, so squaring is allowed). No proper piece exists (`tpl.polynomial` is not built); the discriminant step is his own line inside the chain. Written in x, not α; the conclude pick names α.

### The numbers (engine)

- `values`: only `fm1` = `fnAt(expr:x+sqrt(x^2+2x+2), -1)` = 0 (f(−1)); the non-exact values (f(0) = √2, φ(1) ≈ 0,236, φ(1,5) ≈ −0,307) were refused by the stage 1 check and are written in words or checked by fn_encadrement instead. α = (1 + √7)/3 ≈ 1,215.
- The templates check at build time: lim(−∞) f = −1, lim(+∞) (f(x) − (2x+1)) = 0, f′ = target, 0 < f′ < 2 on ℝ, f′(−1) = 1, T : y = x + 1, f(x) − (x+1) ≥ 0, α ∈ ]1 ; 1,5[, the ⇔ chain on ]0, +∞[ (x = (1 − √7)/3 refused).
- The corrigé agrees with the engine everywhere.

### Pieces, pictures

- Nothing new for the app: templates fn_relation (with `lower`), fn_rewrite, fn_limit_lines, fn_derivative, fn_variation, reciprocal (pack C), fn_tangent, fn_encadrement, fn_equiv, fn_sketch; pictures by FunctionPlot (with markers hline/point (no oblique-line marker: the picture of D is the gap d(x) = f(x) − (2x + 1) above the axis)) and TangentSlope, read-only.
- No sin/cos/tan (shared with SI); only notions all three sections have (racine carrée, limites, dérivée, bijection, TVI).
- «J'écris seul» sheet: line steps keep the keypad; no `curve_draw` step.

### Owner's answer

Batch D3 approved 2026-12-11 («start batch D3 too»). Parallel batch: nothing new, defaults used.

## Decisions

- Each printed question with two jobs is split so one step does one hard thing (D113 rule 7): 1.b (rewrite, then limit), 1.c (rewrite, limit, position), 2.a (derivative, bound), 2.b (table, bijection).
- 1.b: the conjugate form (2x+2)/(√(…) − x) still holds ∞/∞ at −∞, so the limit is read only on the form divided by x (the engine refuses the other goal).
- 3.b: one question: the printed identity is the rewrite card of `fn_relation`, the position the conclude pick (contact only at A).
- 4.a: uniqueness on ℝ is the theorem pick (φ strictly decreasing on ℝ since φ′ = f′ − 3 < −1), not a line.
- Line forms the judge needs (probed in `eu2/cases*.json`): a relation rewrite line starts from the expression, not from f(x); the derivative line keeps a factor visible (1 + 2(x+1)/(2√…) = …); the tangent line is written 1(x + 1) + 0 = x + 1.

## Open questions

None.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Tutor notes

One per question (English, for the model): the picture that helps and the component that draws it. Help examples use one model, k(x) = x + √(x² + 10x + 89) = x + √((x + 5)² + 64) (lim −5 at −∞, asymptote y = 2x + 5, k(−5) = 3, tangent y = x + 8, k(x) = 3x at β = (5 + 2√73)/3 ∈ ]7 ; 8[).

- `eu2Q1a` (1.a, x² + 2x + 2 > 0, so f defined on ℝ): `FunctionPlot` of q(x) = x² + 10x + 89 with its lowest point. Forme canonique (x + 1)² + 1 ≥ 1 > 0. Watch for the constant not corrected (`mut.eu2_square_constant`) and «(x + 1)² < 0 when x + 1 < 0» (`eu2_square_sign`).
- `eu2Q1b1` (1.b, conjugate form at −∞): `FunctionPlot` of k on the left with the horizontal line y = −5. (−∞) + (+∞) is a forme indéterminée; conjugate, then divide by x with √(x²) = −x for x < 0. Watch for √(x²) = x (`mut.eu2_abs_forgotten`) and the conjugate with the wrong sign (`mut.eu2_conj_sign`).
- `eu2Q1b2` (1.b, lim f = −1 at −∞, horizontal asymptote): same picture. Each term's limit: numerator → 2, denominator → −2. Watch for 0 (`mut.eu2_fi_zero`), +1 (`mut.eu2_minus_lost`), and «asymptote verticale» (`eu2_asym_axis`).
- `eu2Q1c1` (1.c, f(x) − (2x + 1) = 1/(√(x² + 2x + 2) + x + 1)): `FunctionPlot` of the gap d(x) = √((x + 5)² + 64) − (x + 5) with the axis. Watch for a sum in the numerator (`mut.eu2_conj_plus`) and √(a + b) = √a + √b (`eu2_sqrt_split`).
- `eu2Q1c2` (1.c, lim of the gap = 0 at +∞, oblique asymptote D): the same gap picture, falling to the axis. A number over +∞ tends to 0. Watch for «the limit is the numerator» (`mut.eu2_numerator_limit`).
- `eu2Q1c3` (1.c, 𝒞_f above D): gap picture, always above the axis. √((x + 1)² + 1) > |x + 1| ≥ x + 1. Watch for the reversed reading (`eu2_position_reversed`) and «above only near +∞».
- `eu2Q2a1` (2.a, f′(x) = 1 + (x + 1)/√((x + 1)² + 1)): `FunctionPlot` of k and of g = k′ (between 0 and 2). (√u)′ = u′/(2√u), u′ = 2x + 2, simplify by 2. Watch for u′/√u (`mut.eu2_sqrt_half`) and u′ forgotten (`mut.eu2_inner_forgotten`).
- `eu2Q2a2` (2.a, 0 < f′(x) < 2): `FunctionPlot` of g = k′ with the axis: it never reaches 0 or 2. |x + 1| < √((x + 1)² + 1) gives −1 < fraction < 1. Watch for «≤ 2» (2 is only a limit).
- `eu2Q2b1` (2.b, tableau de variation, pick-only, no similar question): `FunctionPlot` of k and g. f′ > 0 everywhere; ends −1 and +∞. Watch for a sign change invented at −1 (`eu2_sign_at_vertex`: f′(−1) = 1, the fraction is 0) and for the limits reached (`eu2_limit_reached`).
- `eu2Q2b2` (2.b, bijection of ℝ onto J = ]−1, +∞[): `FunctionPlot` of k: every horizontal line above y = −5 cuts the curve once. Continue + strictement croissante. Watch for J closed at −1 (`eu2_limit_reached`), J = ℝ (`eu2_J_is_I`), «dérivable suffit» (`eu2_bij_needs_monotone`).
- `eu2Q3a` (3.a, T : y = x + 1 at A(−1 ; 0)): `TangentSlope` on k at −5. f(−1) = 0, f′(−1) = 1. Watch for x − 1 (`mut.tangent_sign`), the point forgotten (`mut.eu2_point_forgotten`, y = x), and T taken for an asymptote (`eu2_tangent_asymptote`).
- `eu2Q3b` (3.b, 𝒞_f above T, touching at A): `FunctionPlot` of e(x) = √((x + 5)² + 64) − 8 touching the axis at −5, then `TangentSlope`. Gap √((x + 1)² + 1) − 1 ≥ 0, equal to 0 only at −1. Watch for «traverse T» (`eu2_touch_cross`).
- `eu2Q4a` (4.a, φ(x) = 0 has one solution α, 1 < α < 1,5): `FunctionPlot` of p(x) = √(x² + 10x + 89) − 2x on [0 ; 12], crossing the axis once between 7 and 8. φ′ = f′ − 3 < 0 because f′ < 2; φ(1) > 0 > φ(1,5) by comparing squares. Watch for «continue suffit» (`eu2_unique_needs_monotone`) and α = the midpoint (`eu2_alpha_midpoint`).
- `eu2Q4b` (4.b, α = (1 + √7)/3; the index's extend row, built with fn_equiv in x on ]0, +∞[): same p picture. Both sides positive since x > 0, square, 3x² − 2x − 2 = 0, keep the positive root. Watch for «on peut toujours élever au carré» (`eu2_square_both_signs`) and the negative root (`eu2_negative_root`).
- `eu2Q5` (5, sketch, pick-only, no similar question): `FunctionPlot` of k with y = −5 and the point B(−5 ; 3), then `TangentSlope` at −5. Order: asymptotes (y = −1 left, D right), A and T of slope 1, then the curve rising, above D and T, through (0 ; √2). Watch for the asymptotes swapped, T as an asymptote, and a minimum at A.

