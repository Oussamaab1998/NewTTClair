# 4s-reciproques-ex1

- Chapter: `4s-m.fonctions-reciproques` (Fonctions réciproques, year 4s)
- Also for: `4s-se.fonctions-reciproques`, `4s-st.fonction-strictement-monotone`, `4s-si.continuite` (D128 sharing: no `section` line; no sin/cos/tan, no ln/exp)
- Subject: analysis
- Source: our own exercise, `4s-aa-rec-1` in `docs/exercises/4s/4s-analyse-a/RECIPROQUES.md` (Exercice 1, values checked by `check_reciproques.py`). Batch D3, round 1.
- Models in the app: `4s-reciproques-ex2` (same chapter, pack C `reciprocal`, built and ready), `3s-derivee-ex4` (fn_derivative of a quotient over x² + 1).
- Question-id prefix: `rc1` (`rc11a`, `rc11b1`).
- Stage: 3 passes (`--stage 3 --fast`), ready to register. Parallel batch: nothing new, defaults used.

## Stage 0: the plan

### The exercise, as printed in the app

Soit f la fonction définie sur [0, +∞[ par f(x) = x²/(x² + 1). On note 𝒞 sa courbe dans un repère orthonormé (O, i⃗, j⃗), et 𝒞′ la courbe de f⁻¹.

1) a) Calculer lim f(x) quand x → +∞. Interpréter graphiquement.
   b) Montrer que pour tout x ≥ 0, f′(x) = 2x/(x² + 1)². Dresser le tableau de variation de f.
2) Montrer que f réalise une bijection de [0, +∞[ sur un intervalle J que l'on précisera.
3) Calculer f⁻¹(1/2) et f⁻¹(4/5).
4) Montrer que pour tout x ∈ J, f⁻¹(x) = √(x/(1 − x)).
5) a) Justifier que f⁻¹ est dérivable en 1/2 et calculer (f⁻¹)′(1/2).
   b) Donner une équation de la tangente à 𝒞′ au point d'abscisse 1/2.
6) Tracer 𝒞, 𝒞′ et leurs asymptotes dans un même repère.

In the JSON: no `statement`; the function goes in the one part's opening (`Soit f la fonction définie sur [0, +∞[ par`, math `f(x) = \frac{x^{2}}{x^{2} + 1}`), pinned on every step (D113 rule 1). One paper part.

### The questions: one app question per board step (8)

| Paper | Id | Template | Cards | What he writes or picks |
|---|---|---|---|---|
| 1.a | `rc11a` | `fn_limit_lines`, at +∞, value 1, goal 1/(1 + 1/x²) | rewrite, limit, interpret | the limit after factorising by x² (line, after the forme indéterminée ∞/∞); lim = 1 (line); y = 1 asymptote horizontale (pick, with `copy`) |
| 1.b.i | `rc11b1` | `fn_derivative`, `given`, quotient, inner (x² + 1)′ = 2x | rule, inner, derive | f is a quotient, denominator never 0 (pick); (x² + 1)′ = 2x (line); f′(x) = [2x(x² + 1) − x²·2x]/(x² + 1)² = 2x/(x² + 1)² (line, the goal is given) |
| 1.b.ii | `rc11b2` | `fn_variation`, top 0 at 0 | sign, top, ends, table | sign of f′ (pick); f(0) = 0 (line); the bouts f(0) = 0 and lim = 1 (pick); the table (pick) |
| 2 | `rc12` | `reciprocal`, `ask: bijection`, ends 0 and 1 | monotone, start, end, image, conclude | continue and strictement croissante (pick); f(0) = 0 (value line); lim = 1 (limit line); J = [0, 1[ (pick); conclusion (pick, with `copy`) |
| 3 | `rc13` | `reciprocal`, `ask: value` at 4/5 (**extend row, now the proper piece**) | antecedent, image, value, conclude | f⁻¹(b) = a ⇔ f(a) = b with a ≥ 0 (idea pick, on the unused key `antecedent`); f(1) = 1/2 so f⁻¹(1/2) = 1 (pick, on the unused key `image`); f⁻¹(4/5) = 2 (line: he solves x²/(x² + 1) = 4/5); conclusion (pick) |
| 4 | `rc14` | `reciprocal`, `ask: formula`, image [0, 1[ | antecedent, image, formula, conclude | f(y) = x ⇔ y²(1 − x) = x (idea pick on `antecedent`); y ≥ 0 and 1 − x > 0 pick the positive root (pick on `image`); f⁻¹(x) = √(x/(1 − x)) (line); conclusion (pick) |
| 5.a + 5.b | `rc15` | `reciprocal`, `ask: derivative` at 1/2 with `tangent` (**5.b was an extend row, now the proper piece**) | antecedent, slope, value, tangent, conclude | f⁻¹(1/2) = 1 (value); f′(1) = 1/2 (value); (f⁻¹)′(1/2) = 2 (value); y = 2x (line); f⁻¹ dérivable en 1/2 because f′(1) ≠ 0 (pick) |
| 6 | `rc16` | `reciprocal`, `ask: mirror`, point 2 (value 4/5), features vertical tangent at 0 and asymptote 1 toward +∞ | symmetry, point, image, conclude | 𝒞′ is the mirror of 𝒞 about Δ (pick); f(2) = 4/5 so (4/5 ; 2) ∈ 𝒞′ (value); y = 1 becomes x = 1 (pick on the unused key `image`); the facts of 𝒞′ (pick: O with a vertical half-tangent, asymptote x = 1, above Δ) |

5.a and 5.b are one app question (like 2.b of `4s-reciproques-ex2`): the template's tangent node needs the antecedent and the value of the same graph. The question's label is «5».

No «Bientôt». The two `extend` rows (3 and 5b) use pack C's `reciprocal` (`ask: value`, and `ask: derivative` with `tangent`), not the workaround of the map notes (fn_equiv, fn_tangent on the formula).

### The numbers (engine probe of 2026-12-11, scratch `rc1/probe.ts`)

All 8 graphs and their 14 similar graphs build:
- 1.a: `limitOf` x²/(x² + 1) at +∞ = 1; «lim(x→+∞)1/(1+1/x^2)» is credited on `limit_form`, «… = 1» on `limit`.
- 1.b: `fn_derivative` confirms f′ = 2x/(x² + 1)² on [0, +∞[ and (x² + 1)′ = 2x; «(2x(x^2+1)-x^2*2x)/(x^2+1)^2=2x/(x^2+1)^2» is credited; 2x/(x² + 1) is the shared slip `den_not_squared`.
- 1.b.ii: `fn_variation` top f(0) = 0 (line «0» credited).
- 2: `reciprocal` (`monotoneBreak` none on [0, +∞[ up); start f(0) = 0, end lim = 1 (open), so J = [0, 1[.
- 3: `inverseAt(f, I, 4/5)` = 2 (line «2» credited, −2 and 1 refused); f(1) = 1/2.
- 4: `checkInverse` confirms √(x/(1 − x)) is f⁻¹ on [0, 1[; −√(x/(1 − x)) and x/(1 − x) are own slips.
- 5: `inverseAt(f, I, 1/2)` = 1; `slopeAt(f, 1)` = 1/2; 1/slope = 2; tangent 2(x − 1/2) + 1 = 2x. The slips y = x/2 + 3/4 (slope not inverted) and y = 2x − 1 (point (1 ; 1/2) of 𝒞 used) are recognised.
- 6: f(2) = 4/5; f′(f⁻¹(0)) = f′(0) = 0 (vertical tangent of 𝒞′ at O); lim f = 1 at +∞ (asymptote x = 1 of 𝒞′).
- The corrigé in RECIPROQUES.md agrees on every value.

### Known slips (own misconceptions file, `mut.rc1_*`)

- `den_not_squared` (shared library): f′(x) = 2x/(x² + 1);
- `rc1_minus_root`: f⁻¹(x) = −√(x/(1 − x)) kept;
- `rc1_root_forgotten`: f⁻¹(x) = x/(1 − x) (y² taken for y);
- `rc1_slope_not_inverted`: tangent with slope f′(1) = 1/2 (y = x/2 + 3/4);
- `rc1_point_swapped`: tangent through (1 ; 1/2), the point of 𝒞 (y = 2x − 1);
- pick slips: lim = 0 or +∞ («the degree»), J = [0, +∞[ (I copied), J = [0, 1] (1 never reached), f⁻¹(1/2) = 2 (1/f(1/2)), f⁻¹ dérivable because f is, «tangente horizontale» of 𝒞′ at O, y = 1 kept as asymptote of 𝒞′.

### Facts and pictures (D113)

- 1.a: ∞/∞ is written as math; factor by x² top and bottom. Picture: `FunctionPlot` of a model with its horizontal asymptote marker.
- 1.b: the quotient rule (u/v)′ = (u′v − uv′)/v², v = x² + 1 > 0. Picture: `TangentSlope` on a model.
- 1.b.ii: f′(x) ≥ 0, zero only at 0. Picture: `FunctionPlot` of a model from its end point.
- 2: continue + strictement monotone ⇒ bijection onto [f(0), lim[. Picture: `FunctionPlot` with the start point and the asymptote marker.
- 3: f⁻¹(b) = a ⇔ f(a) = b. Picture: `FunctionPlot` of a model with a point.
- 4: the sign conditions y ≥ 0 and 1 − x > 0. Picture: none beyond the lines.
- 5: (f⁻¹)′(b) = 1/f′(a). Picture: `TangentSlope` of a model.
- 6: (a ; b) ∈ 𝒞 ⇔ (b ; a) ∈ 𝒞′; horizontal tangent ↔ vertical; y = L ↔ x = L. Pictures: two `FunctionPlot` frames (no component draws both curves with Δ).

### New for the app

Nothing new: `reciprocal` (pack C), `fn_limit_lines`, `fn_derivative`, `fn_variation` exist. New slips go in our own misconceptions file. Workarounds inside the exercise (from rc2's notes):
- a line with the label f⁻¹(…) = or (f⁻¹)′(…) = is unreadable: he writes the bare value or the expression, and the prompt prints the label;
- `reciprocal` value and formula give two cards: idea picks sit on the template's unused keys `antecedent` and `image`;
- 6: the drawing is picks + a value (the mirror point); the « J'écris seul » sheet shows its pad for the value (no grid step).

### Owner's answer

Parallel batch: nothing new, defaults used (shared in the four chapters, derja + simple-French twins, `reviewed: false`).

## Decisions

- Built in the parallel batch D3 (round 1) with the defaults: shared in the four chapters (no `section`), derja + simple-French twins, `reviewed: false`.
- The two `extend` rows use pack C's `reciprocal`: 3 with `ask: value` (the line is f⁻¹(4/5) = 2; f⁻¹(1/2) = 1 is a pick on the unused key `image`, with an idea pick on `antecedent`), 5b with `ask: derivative` + `tangent` (y = 2x credited as `2(x-1/2)+1=2x` or `2x` after a worked line).
- 5.a and 5.b are one app question `rc15` (label «5»), as 2.b of `4s-reciproques-ex2`.
- 1.b.ii gives `fn_variation` a `top` (f(0) = 0, a line) so the card is a line, not a pick; no similar questions there (like rc2's table).
- 4: `reciprocal` formula gives two cards; idea picks sit on the unused keys `antecedent` (f(y) = x ⇔ y²(1 − x) = x) and `image` (the positive root).
- 6: `reciprocal` mirror + an extra pick on the unused key `image` (y = 1 becomes x = 1); both features (vertical tangent at 0, asymptote 1 toward +∞) are checked by the engine.
- 1.b.i: `goals` left out on purpose: with the worked quotient line as a goal, the board answers «skipped» (a goal form counts as the given goal).
- Help: 32 ladders on own models q(x) = 5x²/(x² + 3), k(x) = x²/(x² + 9), m(x) = 3x²/(x² + 2) and its reciprocal n(x) = √(2x/(3 − x)). Fill lines use `(0)`, `(1)`, `(2)`, `(2x)` (a fill template needs 3 characters).

## Tutor notes

One per question (English, for the model): the picture that helps and the component that draws it.

- `rc11a` (1.a, lim f at +∞ = 1, asymptote y = 1): `FunctionPlot` of a model q(x) = 5x²/(x² + 3) with an `asymptote` marker at 5. The fact: ∞/∞ is a forme indéterminée; factor the denominator by x², then 1/x² → 0. A finite limit at +∞ gives a horizontal asymptote. Watch for «+∞ because the numerator grows» (`rc1_fi_numerator`) and «x = 1 vertical» (`rc1_asymptote_axis`).
- `rc11b1` (1.b.i, f′(x) = 2x/(x² + 1)²): `TangentSlope` on k(x) = x²/(x² + 9) at 3. Quotient of polynomials, x² + 1 > 0; (u/v)′ = (u′v − uv′)/v². «Montrer que» asks for the calculation. Watch for the denominator not squared (`mut.den_not_squared`) and the order u′v − uv′ (`mut.quotient_sign`).
- `rc11b2` (1.b.ii, tableau de variation): `FunctionPlot` of m(x) = 3x²/(x² + 2) from its point at 0, with its asymptote. f′ is 0 only at the closed end 0, positive after: f strictly increasing from f(0) = 0 towards 1, never reaching 1. Watch for a sign change invented at the end (`rc1_sign_change_at_end`) and «maximum 1» (`rc1_limit_reached`).
- `rc12` (2, bijection onto J = [0, 1[): `FunctionPlot` of m with the start point and the asymptote marker: every horizontal line between them cuts the curve once. Continue + strictement monotone ⇒ bijection; J = [f(0), lim[ with an open bracket. Watch for J = [0, +∞[ (`rc1_J_is_I`), J = [0, 1] (`rc1_limit_reached`) and «dérivable suffit» (`rc1_bij_needs_monotone`).
- `rc13` (3, f⁻¹(1/2) = 1 and f⁻¹(4/5) = 2): `FunctionPlot` of m with points at 2 and 4 (m(2) = 2, m(4) = 8/3). f⁻¹(b) = a ⇔ f(a) = b with a ≥ 0; solve x²/(x² + 1) = 4/5 ⇒ x² = 4 ⇒ x = 2. Watch for 1/f(b) (`rc1_inverse_as_reciprocal`) and keeping −2 (`rc1_negative_antecedent`).
- `rc14` (4, f⁻¹(x) = √(x/(1 − x))): `FunctionPlot` of n(x) = √(2x/(3 − x)), the reciprocal of m. Solve f(y) = x: y²(1 − x) = x; 1 − x > 0 allows the division, y ≥ 0 picks the positive root. Watch for the denominator dropped (`rc1_den_dropped`), the negative root (`mut.rc1_minus_root`), y² taken for y (`mut.rc1_root_forgotten`) and «x ≥ 0» instead of J.
- `rc15` (5, (f⁻¹)′(1/2) = 2 and the tangent y = 2x): `TangentSlope` on m at 2 and on n at 2. f(1) = 1/2, f′(1) = 1/2 ≠ 0, so (f⁻¹)′(1/2) = 1/f′(1) = 2; tangent y = 2(x − 1/2) + 1. Watch for the slope not inverted (`mut.rc1_slope_not_inverted`, y = x/2 + 3/4), the point of 𝒞 used (`mut.rc1_point_swapped`, y = 2x − 1) and f′ taken at 1/2 (`rc1_derivative_at_b`).
- `rc16` (6, 𝒞 and 𝒞′): two `FunctionPlot` frames, m and n (no component draws both curves with Δ). (a ; b) ∈ 𝒞 ⇔ (b ; a) ∈ 𝒞′: f(2) = 4/5 gives (4/5 ; 2); y = 1 becomes the vertical asymptote x = 1; the horizontal tangent at O becomes a vertical half-tangent. Watch for the wrong axis (`rc1_mirror_axis`), y = 1 kept (`rc1_asymptote_kept`) and «tangente horizontale» on 𝒞′ (`rc1_vertical_vs_horizontal`).

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
