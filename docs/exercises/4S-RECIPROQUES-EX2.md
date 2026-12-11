# 4s-reciproques-ex2

- Chapter: `4s-se.fonctions-reciproques` (Fonctions réciproques, year 4s)
- Also for: `4s-m.fonctions-reciproques`, `4s-st.fonction-strictement-monotone` (D128 sharing: no `section` line; no sin/cos/tan, no ln/exp)
- Subject: analysis
- Source: our own exercise, `4s-aa-rec-2` in `docs/exercises/4s/4s-analyse-a/RECIPROQUES.md` (Exercice 2, values checked by `check_reciproques.py`). Batch D2, round 3.
- Models in the app: `4s-primitives-ex1` (pack C pilot, structure of a pack C question), `4s-derivabilite-ex1` (√ function on a half-line: limit lines, fn_derivative, fn_variation, fn_relation).
- Question-id prefix: `rc2` (`rc21a`, `rc24b1`).
- Stage: 0, the plan. Parallel batch: nothing new, defaults used.

## Stage 0: the plan

### The exercise, as printed in the app

Soit f la fonction définie sur [1, +∞[ par f(x) = x − 2√x. On note 𝒞 sa courbe dans un repère orthonormé (O, i⃗, j⃗).

1) a) Calculer lim f(x) quand x → +∞.
   b) Montrer que f est dérivable sur [1, +∞[ et que f′(x) = 1 − 1/√x. Dresser le tableau de variation de f.
2) a) Montrer que f réalise une bijection de [1, +∞[ sur un intervalle J que l'on précisera.
   b) Calculer f(4). En déduire que f⁻¹ est dérivable en 0, calculer (f⁻¹)′(0) et donner une équation de la tangente à 𝒞′ au point d'abscisse 0.
3) a) Vérifier que pour tout x ≥ 1, f(x) = (√x − 1)² − 1.
   b) En déduire que pour tout x ∈ J, f⁻¹(x) = x + 2 + 2√(x + 1).
4) a) Étudier la dérivabilité de f⁻¹ à droite en −1. Interpréter graphiquement.
   b) Calculer (f⁻¹)′(x) pour x > −1 et retrouver (f⁻¹)′(0).
5) a) Étudier la position de 𝒞 par rapport à Δ : y = x.
   b) Tracer 𝒞 et 𝒞′ dans un même repère.

In the JSON: no `statement` would print the function twice, so the function goes in the one part's opening (`Soit f la fonction définie sur [1, +∞[ par`, math `f(x) = x - 2\sqrt{x}`), pinned on every step (D113 rule 1). One paper part.

### The questions: one app question per board step (12)

| Paper | Id | Template | Cards | What he writes or picks |
|---|---|---|---|---|
| 1.a | `rc21a` | `fn_limit_lines`, at +∞, value +∞, goal √x(√x − 2) | rewrite, limit, interpret | the factor line x − 2√x = √x(√x − 2) (line, after the forme indéterminée (+∞) − (+∞)); lim = +∞ (line); what the limit says (pick, with `copy`) |
| 1.b.i | `rc21b1` | `fn_derivative`, `given`, on [1, +∞[ | rule, inner, derive | x ↦ √x is dérivable on ]0, +∞[ (pick); (√x)′ = 1/(2√x) (line); f′(x) = 1 − 2/(2√x) = 1 − 1/√x (line, the goal is given) |
| 1.b.ii | `rc21b2` | `fn_variation` on [1, +∞[ | sign, ends, table (no `top`: f(1) = −1 is an end with f′(1) = 0) | sign of f′ (pick); f(1) = −1 and +∞ (pick); the table (pick) |
| 2.a | `rc22a` | `reciprocal`, `ask: bijection`, ends −1 and +∞ | monotone, start, end, image, conclude | continue and strictement croissante (pick); f(1) = −1 (value line); lim = +∞ (limit line); J = [−1, +∞[ (pick); conclusion (pick, with `copy`) |
| 2.b | `rc22b` | `reciprocal`, `ask: derivative` at 0 | antecedent, slope, value, tangent, conclude | f(4) = 0 so f⁻¹(0) = 4 (value); f′(4) = 1/2 (value); (f⁻¹)′(0) = 2 (value); y = 2x + 4 (line); f⁻¹ dérivable en 0 because f′(4) ≠ 0 (pick) |
| 3.a | `rc23a` | `fn_rewrite`, `given`, ref (√x − 1)² − 1 → x − 2√x | idea, rewrite, conclude | (a − b)² = a² − 2ab + b² (pick); (√x − 1)² − 1 = x − 2√x + 1 − 1 = x − 2√x (line); conclusion (pick) |
| 3.b | `rc23b` | `reciprocal`, `ask: formula`, image [−1, +∞[ | antecedent, image, formula, conclude | f(y) = x ⇔ (√y − 1)² = x + 1 (pick, idea card on the unused key `antecedent`); √y − 1 = +√(x + 1) since √y − 1 ≥ 0 (pick, idea card on the unused key `image`); f⁻¹(x) = (1 + √(x + 1))² = x + 2 + 2√(x + 1) (line); conclusion (pick) |
| 4.a | `rc24a` | `fn_limit_lines`, body (x + 2 + 2√(x + 1) − 1)/(x + 1), at −1 right, value +∞ | rewrite, limit, interpret | the rate = 1 + 2/√(x + 1) (line); lim = +∞ (line); not dérivable à droite, demi-tangente verticale at B(−1 ; 1) (pick) |
| 4.b.i | `rc24b1` | `fn_derivative`, `derivative: "(f^-1)'"` (pack 0), on ]−1, +∞[ | rule, inner, derive | a sum with √u (pick); (√(x + 1))′ = 1/(2√(x + 1)) (line); (f⁻¹)′(x) = 1 + 1/√(x + 1) (line) |
| 4.b.ii | `rc24b2` | `fn_value`, `name: "g"`, expr 1 + 1/√(x + 1), at 0 | replace, value, conclude | replace x by 0 (pick); 1 + 1/√1 = 2 (line); same as 2.b (pick) |
| 5.a | `rc25a` | `fn_relation`, f(x) − x < 0 on [1, +∞[ | rewrite, compare, conclude | f(x) − x = −2√x (line); −2√x < 0 (line); 𝒞 below Δ (pick) |
| 5.b | `rc25b` | `reciprocal`, `ask: mirror`, point 4 (value 0), feature vertical tangent at −1 | symmetry, point, conclude | 𝒞′ is the mirror of 𝒞 about Δ (pick); f(4) = 0 so (0 ; 4) ∈ 𝒞′ (value); the facts of 𝒞′ (pick: B(−1 ; 1) with a vertical half-tangent, slope 2 at (0 ; 4), above Δ) |

No «Bientôt», no «extend» row (the 11 map rows of `4s-aa-rec-2` are all `ok`).

### The numbers (engine probe of 2026-12-10, scratch `rc2/probe.ts`)

All 12 graphs build:
- 1.a: `limitOf` x − 2√x at +∞ = +∞; the line «lim(x→+∞)√x(√x − 2) = +∞» is credited.
- 1.b: `fn_derivative` confirms f′ = 1 − 1/√x on [1, +∞[ and (√x)′ = 1/(2√x). `fn_variation`: f(1) = −1, f increasing, +∞.
- 2.a: `reciprocal` (`monotoneBreak` none on [1, +∞[ up); start f(1) = −1, end lim = +∞, so J = [−1, +∞[.
- 2.b: `inverseAt(f, I, 0)` = 4; `slopeAt(f, 4)` = 1/2; 1/slope = 2; tangent 2(x − 0) + 4 = 2x + 4.
- 3.a: `fn_rewrite` checks (√x − 1)² − 1 ≡ x − 2√x on [1, +∞[.
- 3.b: `checkInverse` confirms x + 2 + 2√(x + 1) is f⁻¹ on [−1, +∞[; the line (1 + √(x + 1))² = x + 2 + 2√(x + 1) is credited.
- 4.a: rate (x + 1 + 2√(x + 1))/(x + 1) = 1 + 2/√(x + 1) → +∞ at −1⁺ (`limitOf`).
- 4.b: `fn_derivative` confirms (f⁻¹)′(x) = 1 + 1/√(x + 1) on ]−1, +∞[; at 0 it is 2 (`fn_value`), equal to 2.b.
- 5.a: f(x) − x = −2√x < 0 on [1, +∞[ (`fn_relation`).
- 5.b: f(4) = 0; f′(f⁻¹(−1)) = f′(1) = 0 confirms the vertical tangent of 𝒞′ at −1.
- The corrigé in RECIPROQUES.md agrees on every value.

### Known slips (own misconceptions file, `mut.rc2_*`)

- `rc2_sqrt_half` (√x)′ written 1/√x, giving f′(x) = 1 − 2/√x;
- `rc2_slope_not_inverted` tangent to 𝒞′ with slope f′(4) = 1/2 (y = x/2 + 4);
- `rc2_point_forgotten` tangent y = 2x (the point (0 ; 4) forgotten);
- `rc2_square_forgot_middle` (√y − 1)² read as y − 1 (no middle term), so f⁻¹(x) = x + 2 or (x + 1)² ;
- `rc2_minus_root` √y − 1 = −√(x + 1) kept, f⁻¹(x) = x + 2 − 2√(x + 1);
- `rc2_inner_lost` (√(x + 1))′ = 1/√(x + 1) twice, (f⁻¹)′(x) = 1 + 2/√(x + 1);
- pick slips: J = [1, +∞[ (the start of I copied), f⁻¹ dérivable because f is, «tangente horizontale» at B, 𝒞 above Δ.

### Facts and pictures (D113)

- 1.a: the forme indéterminée (+∞) − (+∞) is written as math; factor by √x. Picture: `FunctionPlot` of f (it climbs, slowly at first).
- 1.b: f′(x) = 1 − 1/√x ≥ 0 since √x ≥ 1, zero only at 1. Picture: `TangentSlope` on f near 1 (flat at 1, then positive).
- 2.a: continue + strictement monotone ⇒ bijection onto [f(1), lim) . Picture: `FunctionPlot` of f with the point (1 ; −1) and a horizontal guide y = −1.
- 2.b: (f⁻¹)′(b) = 1/f′(a) when f(a) = b and f′(a) ≠ 0. Picture: `TangentSlope` of a model (its own numbers); the tangent's slope flips over Δ.
- 3.b: the sign condition √y − 1 ≥ 0 picks one root. Picture: none beyond the lines (the number line √y ≥ 1).
- 4.a: the rate goes to +∞: a vertical half-tangent. Picture: `FunctionPlot` of the formula x + 2 + 2√(x + 1) near −1 (marker `point` at −1).
- 5.a: f(x) − x = −2√x < 0. Picture: `FunctionPlot` of f with the line y = x is not drawable (no oblique marker): `FunctionPlot` of h(x) = −2√x (below the axis).
- 5.b: 𝒞′ is 𝒞 reflected in Δ: (a ; b) ∈ 𝒞 ⇔ (b ; a) ∈ 𝒞′. Pictures: `FunctionPlot` of f and `FunctionPlot` of f⁻¹ (two frames; no component draws both curves with Δ).

### New for the app

Nothing new: `reciprocal` (pack C), `fn_limit_lines`, `fn_derivative` (with the pack 0 name `(f^-1)'`), `fn_variation`, `fn_value`, `fn_rewrite`, `fn_relation` exist. New slips go in our own misconceptions file. Workarounds inside the exercise (probe, reported, not changed):
- a line with the label f⁻¹(0) =, (f⁻¹)′(0) = or f⁻¹(x) = is unreadable: he writes the bare value or the expression, and the prompt prints the label;
- `fn_value` takes one letter: 4.b.ii names (f⁻¹)′ «g» in its wording;
- `fn_limit_lines` takes one letter: 4.a writes the rate of f⁻¹ with its formula as the body, and the node names say «le taux de f⁻¹».
- `reciprocal` formula gives two cards (formula, conclude): 3.b adds two idea picks on the template's unused keys `antecedent` and `image`.
- 5.b: the paper's drawing is a pick + a value (the mirror); the « J'écris seul » sheet shows its pad for the value (no grid step in this exercise).

### Owner's answer

Parallel batch: nothing new, defaults used (shared in the three chapters, derja + simple-French twins, `reviewed: false`).

## Decisions

- Built in the parallel batch D2 (round 3) with the defaults: shared in the three chapters (no `section`), derja + simple-French twins, `reviewed: false`.
- 2.b's «Calculer f(4)» is folded into the antecedent card (f⁻¹(0) = 4).
- 4.a: `fn_limit_lines` takes one letter, so the rate of f⁻¹ is written with its formula as the body; node names say «le taux de f⁻¹».
- 4.b.ii: `fn_value` takes one letter, so the wording names (f⁻¹)′ «g».
- 3.b: `reciprocal` formula gives only two cards; two idea picks sit on the unused keys `antecedent` and `image`.
- 5.b: the drawing is a pick (symmetry) + a value (the mirror point (0 ; 4)); no `fn_sketch`, no grid.
- 1.b.ii (variation) has no similar questions (picks only), as in dv1.
- Help: 41 ladders, models with their own numbers (q = x − 3√x, s = 3x − 4√x, k = x − √x, p = x + 4√x, m = x − 10√x, r = x + 3√(x + 5), n = x − 5√x). Fill lines use `1-2*1/(2sqrt(x))` (the board skips `1-2/(2sqrt(x))`) and `(4)` for the bare antecedent (a fill template needs 3 characters).

## Tutor notes

One per question (English, for the model): the picture that helps and the component that draws it.

- `rc21a` (1.a, lim f at +∞): `FunctionPlot` of a model q(x) = x − 3√x (name q): it dips then climbs without end. The fact: (+∞) − (+∞) is a forme indéterminée; factor by √x, then a product of two +∞. Watch for «+∞ − +∞ = 0» (`mut.rc2_fi_zero`).
- `rc21b1` (1.b.i, f′(x) = 1 − 1/√x): `TangentSlope` on s(x) = 3x − 4√x (and on √x for the inner step). (√x)′ = 1/(2√x) only for x > 0; the 2 simplifies with the 2 in front. Watch for (√x)′ = 1/√x (`mut.rc2_sqrt_half`). «Montrer que» asks for the calculation.
- `rc21b2` (1.b.ii, tableau de variation): `FunctionPlot` of k′(x) = 1 − 1/(2√x) (horizontal line at 0) and of k(x) = x − √x from its end point. f′ is 0 only at the closed end 1, positive after: f strictly increasing from f(1) = −1 to +∞. Watch for a sign change invented at the end.
- `rc22a` (2.a, bijection onto J = [−1, +∞[): `FunctionPlot` of p(x) = x + 4√x with the start point and the horizontal guide: every horizontal line above the start cuts the curve once. Continue + strictement monotone ⇒ bijection. Watch for J = [1, +∞[ (I copied) and for «dérivable suffit».
- `rc22b` (2.b, (f⁻¹)′(0) and the tangent to 𝒞′): `TangentSlope` on p at 9 and on its reciprocal q(x) = x + 8 − 4√(x + 4) at 21. f(4) = 0, so f⁻¹(0) = 4; f′(4) = 1/2 ≠ 0, so (f⁻¹)′(0) = 2; tangent y = 2x + 4. Watch for the slope not inverted (y = x/2 + 4), the point forgotten (y = 2x), and f⁻¹ read as 1/f.
- `rc23a` (3.a, f(x) = (√x − 1)² − 1): `FunctionPlot` of m(x) = x − 10√x (min −25). Develop the new expression back to f. Watch for (a − b)² = a² − b² (`mut.rc2_square_forgot_middle`); one tested number is not a proof.
- `rc23b` (3.b, f⁻¹(x) = x + 2 + 2√(x + 1)): `FunctionPlot` of m⁻¹(x) = x + 50 + 10√(x + 25) from its start point. Solve f(y) = x with y ≥ 1: √y − 1 ≥ 0 picks the positive root. Watch for −√(x + 1) kept (`mut.rc2_minus_root`), the middle term lost, and «x ≥ 1» instead of J.
- `rc24a` (4.a, rate of f⁻¹ at −1 → +∞): `FunctionPlot` of r(x) = x + 3√(x + 5) with its start point, then `TangentSlope` near −5 (almost vertical). Simplify before replacing x; 2/√(x + 1) → +∞. Conclusion: not dérivable à droite at −1, demi-tangente verticale at B. Watch for «horizontale» and for «asymptote».
- `rc24b1` (4.b.i, (f⁻¹)′(x) = 1 + 1/√(x + 1)): `TangentSlope` on r and on √(x + 5). Derive the formula directly; u′ = 1. Watch for (√(x + 1))′ = 1/√(x + 1) (`mut.rc2_inner_lost`) and for 1/f′(x) (the rule takes f′ at f⁻¹(x)).
- `rc24b2` (4.b.ii, g(0) = 2): `FunctionPlot` of g(x) = 1 + 3/(2√(x + 5)) with its point. Replace x by 0 (not 4): √1 = 1, g(0) = 2, the same as 2.b. Watch for 1/2 (that is f′(4)).
- `rc25a` (5.a, 𝒞 below Δ): `FunctionPlot` of h(x) = −5√x, under the axis (no component draws a curve with an oblique line). f(x) − x = −2√x < 0 for x ≥ 1. Watch for «négatif = dessus».
- `rc25b` (5.b, 𝒞′ = mirror of 𝒞 in Δ): two `FunctionPlot` frames, p and p⁻¹ (no component draws both with Δ). (a ; b) ∈ 𝒞 ⇔ (b ; a) ∈ 𝒞′: f(4) = 0 gives (0 ; 4) on 𝒞′; the horizontal tangent at A becomes vertical at B; 𝒞′ is above Δ. Watch for symmetry in O and «tangente horizontale» at B.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
