# 3s-se-asymptotes-ex1

- Chapter: `3s-se.limites-et-asymptotes` (Limites et comportements asymptotiques, year 3s, sciences-experimentales)
- Subject: analysis
- Source: our own exercise, «Exercice 1 — Calcul de limites, asymptotes d'une fonction rationnelle» in `docs/exercises/3se/T1_CH04_LIMITES_COMPORTEMENTS_ASYMPTOTIQUES.md` (values checked by `docs/exercises/3se/check_t1_ch04.py`, run with `python3 -I`)
- Model in the app: `4s-m-ln-ex1` / `4s-m-exp-ex1` (fn_limit_lines, fn_rewrite, fn_equiv); words copied in style only from those and `bac2022c-ex4`
- Question id prefix: `la1`
- Stage: 4 done (2026-11-29): registered by the coordinator, play test 22/22, TUTOR_NOTES added, `check:exercise` says «Ready». Stage 5 (full check, simulator) waits for its slot.

## Stage 0: the plan

### The exercise, as printed (French)

Partie A
1. Calculer les limites suivantes. a) lim(x→−∞) (−2x³ + 5x² − 7) ; b) lim(x→+∞) (3x² − x + 4)/(1 − 2x²) ; c) lim(x→−∞) (x² + 1)/(x + 3) ; d) lim(x→3⁻) (x + 1)/(x − 3) et lim(x→3⁺) (x + 1)/(x − 3).
2. Interpréter graphiquement les résultats du 1. b) et du 1. d).
3. a) Montrer que pour tout réel x > 0 : √(x² + 4x) − x = 4/(√(1 + 4/x) + 1).
   b) En déduire lim(x→+∞) (√(x² + 4x) − x), puis montrer que la droite y = x + 2 est une asymptote à la courbe de x ↦ √(x² + 4x) au voisinage de +∞.

Partie B. Soit f la fonction définie sur ℝ \ {2} par f(x) = (2x² − 3x − 1)/(x − 2), 𝒞 sa courbe.
1. Déterminer a, b, c tels que f(x) = ax + b + c/(x − 2).
2. Limites de f en −∞, +∞, 2⁻, 2⁺. Quelle asymptote ?
3. Δ : y = 2x + 1. a) Δ asymptote en +∞ et en −∞. b) Position de 𝒞 et Δ. c) MP en fonction de x ; MP < 0.01.
4. I intersection des asymptotes. a) Coordonnées de I. b) N symétrique de M par rapport à I. c) N ∈ 𝒞. Conclure.

No `statement` (Partie A starts with «1.»); Partie B's opening is its paper `intro` with f as a `math` line (rule 1). Partie A pins each question's own function in its wording.

### The questions (20 parts; one paper question split like ln «1.a»)

Every value is the engine's: each graph below was built by `buildGraphFor` (the limit checked by `limitOf`/`checkLimit`, each goal by `sameNear`, each rewrite by `equalsRef`) on 2026-11-29, all OK. The official values agree (check_t1_ch04.py ✓).

| id | label | template, args (engine result) | cards | uses |
|---|---|---|---|---|
| la1A1a | 1.a | fn_limit_lines `-2x^3+5x^2-7` at −∞ → +∞ (no FI) | rewrite pick, limit line | — |
| la1A1b | 1.b (+ 2) | fn_limit_lines `(3x^2-x+4)/(1-2x^2)` at +∞ → −3/2, goal `(3-1/x+4/x^2)/(1/x^2-2)` (∞/∞) | rewrite line, limit line, interpret pick: y = −3/2 horizontal (question 2 for 1.b) | — |
| la1A1c | 1.c | fn_limit_lines `(x^2+1)/(x+3)` at −∞ → −∞, goal `x(1+1/x^2)/(1+3/x)` | rewrite line, limit line | — |
| la1A1d1 | 1.d | fn_limit_lines `(x+1)/(x-3)` at 3⁻ → −∞ | rewrite pick (sign of x − 3), limit line | — |
| la1A1d2 | 1.d (+ 2) | same at 3⁺ → +∞ | rewrite pick, limit line, interpret pick: x = 3 vertical, both sides (question 2 for 1.d) | la1A1d1 |
| la1A3a | 3.a | fn_rewrite ref `sqrt(x^2+4x)-x` target `4x/(sqrt(x^2+4x)+x)` (the conjugate, true for every x where defined) | idea pick (conjugate), rewrite line, conclude pick (x > 0: √(x²+4x) = x√(1 + 4/x), divide by x) | — |
| la1A3b1 | 3.b | fn_limit_lines `sqrt(x^2+4x)-x` at +∞ → 2, goal `4/(sqrt(1+4/x)+1)` (+∞ − ∞) | rewrite line, limit line | la1A3a |
| la1A3b2 | 3.b | fn_limit_lines body `sqrt(x^2+4x)-(x+2)` at +∞ → 0 (given), goal `4/(sqrt(1+4/x)+1)-2` | rewrite line, limit line, interpret pick (oblique y = x + 2) | la1A3b1 |
| la1B1 | 1 | fn_rewrite ref f target `2x+1+1/(x-2)`, exclude 2 | idea pick (common denominator, identify), rewrite line, conclude pick (a = 2, b = 1, c = 1) | — |
| la1B2a | 2 | fn_limit_lines f at −∞ → −∞, goals `2x+1+1/(x-2)`, `x(2-3/x-1/x^2)/(1-2/x)` | rewrite line, limit line | la1B1 |
| la1B2b | 2 | f at +∞ → +∞, same goals | rewrite line, limit line | la1B1 |
| la1B2c | 2 | f at 2⁻ → −∞ (no FI) | rewrite pick, limit line | la1B1 |
| la1B2d | 2 | f at 2⁺ → +∞, interpret pick x = 2 vertical | rewrite pick, limit line, interpret pick | la1B2c |
| la1B3a1 | 3.a | fn_limit_lines body `f(x)-(2x+1)` at +∞ → 0 (given), goal `1/(x-2)` | rewrite line, limit line, interpret pick | la1B1 |
| la1B3a2 | 3.a | same at −∞ | rewrite line, limit line, interpret pick | la1B1 |
| la1B3b | 3.b | fn_equiv `1/(x-2)`, start `1/(x-2)>0`, goal `x>2` | rewrite pick (sign of f(x) − (2x + 1)), solve line, conclude pick (above for x > 2, below for x < 2, no common point) | la1B1 |
| la1B3c | 3.c | fn_equiv `1/abs(x-2)`, start `1/abs(x-2)<0.01`, goal `abs(x-2)>100` | rewrite pick (MP = 1/|x − 2|), solve line, conclude pick (x < −98 ou x > 102) | la1B1 |
| la1B4a | 4.a | fn_rewrite ref `2*2+1` target `5` | idea pick (I on x = 2 and on Δ), rewrite line, conclude pick I(2, 5) | la1B2d, la1B3a1 |
| la1B4b | 4.b | fn_rewrite ref `2*2-x` target `4-x` | idea pick (I midpoint of [MN]), rewrite line x_N, conclude pick N(4 − x, 10 − f(x)) | la1B4a |
| la1B4c | 4.c | fn_rewrite ref `2(4-x)+1+1/((4-x)-2)` target `10-(2x+1+1/(x-2))`, goal `9-2x-1/(x-2)`, exclude 2 | idea pick (compute f(4 − x) with the form of 1), rewrite line, conclude pick (N ∈ 𝒞: I centre de symétrie) | la1B1, la1B4b |

### For each question: the fact that decides, its picture, the split

- 1.a: a polynomial at ±∞ has the limit of its highest term (−2x³ → +∞ at −∞); no FI since every term goes to +∞ or a number. Picture: FunctionPlot of the polynomial on [−3, 3].
- 1.b, 1.c: ∞/∞ written as math; transform first (factorise by the highest power top and bottom: a line with holes), then read the limit term by term. Picture: 1.b FunctionPlot with the `asymptote` marker y = −3/2.
- 1.d: x + 1 → 4 and x − 3 → 0 with its sign (negative on the left, positive on the right), as a small sign card; then the line. Picture: FunctionPlot with a `vline` at 3.
- 2: the limit again, then the meaning: finite at ±∞ → horizontal; infinite at a number → vertical.
- 3.a: the conjugate (a − b)(a + b) = a² − b² first (line), then the x > 0 move as a pick: √(x²) = x only because x > 0.
- 3.b: +∞ − ∞ written as math; the rewritten form from 3.a; then f(x) − (x + 2) → 0 gives the oblique asymptote. Picture: FunctionPlot of √(x² + 4x) on [0, 8].
- B1: reduce ax + b + c/(x − 2) to one fraction and identify (or divide); the line reaches 2x + 1 + 1/(x − 2).
- B2: at ±∞, the form of B1: 2x + 1 → ±∞ and 1/(x − 2) → 0; at 2⁻/2⁺, 2x + 1 → 5 and 1/(x − 2) → ∓∞ by the sign of x − 2. Picture: FunctionPlot of f with a `vline` at 2.
- B3.a: f(x) − (2x + 1) = 1/(x − 2) → 0. B3.b: the sign of 1/(x − 2) decides the position (`colorBySign` plot of 1/(x − 2)). B3.c: MP = 1/|x − 2|, invert the inequality (both sides positive).
- B4: I on both asymptotes; I midpoint of [MN]; f(4 − x) + f(x) = 10.

### Board components
FunctionPlot (extras frames, markers `vline`/`asymptote`, `colorBySign`), the lim line and relation line boards of the templates. No new component.

### What is new for the app
Nothing: parallel batch: nothing new, defaults used. Two content choices to disclose:
1. 3.a stops the line at the conjugate form (true for every x where defined, so `fn_rewrite` can check it); the step «x > 0, so √(x² + 4x) = x√(1 + 4/x), divide by x» is the conclusion pick. A full line to the printed form needs an `on: x > 0` domain for `fn_rewrite` (new; not built).
2. Question 2 («Interpréter graphiquement les résultats du 1. b) et du 1. d)») is printed as a sub-question (`subs`) of 1.b and of 1.d (right side): every `fn_limit_lines` question already ends with its meaning pick, so the asymptote is read right after its limit, with no limit written twice. Partie A is cut into paper parts by expression («Partie A — 1. a)», …) so the board pins the right expression on each question (rule 1).
3. The 3ème manual's rule «a polynomial / a rational function has the limit of its highest terms» is not accepted as a lim line: `lim(−2x³ + 5x² − 7) = lim(−2x³)` gets the note «same limit, not the same function» (`same_limit`). Our steps teach factorising by the highest power (accepted) and keep the rule as the check. To accept the rule's line would be an engine change for the whole app (see Open questions).
4. Every value comes from the engine: each graph is built by the template (limit by `limitOf`/`checkLimit`, each goal by `sameNear`, each rewrite by `equalsRef`); every help «line to fill» earns credit on its step (stage 3 check).

### The owner's answer
- 2026-11-29: parallel batch: nothing new, defaults used.

## Decisions

## Open questions

- For the owner: should a 3ème student's line «lim(−2x³ + 5x² − 7) = lim(−2x³)» (the manual's highest-term rule) count as a step? Today it gets a note and he must factorise. Default: keep factorising (nothing new); accepting the rule is an engine change, one session for every 3ème limit exercise.
- For the owner: 3.a ends its line at the conjugate form 4x/(√(x² + 4x) + x), and «x > 0 so √(x² + 4x) = x√(1 + 4/x), divide by x» is a pick. Default: keep it; a full line needs an `on` domain for `fn_rewrite` (new).

## Tutor notes

For `TUTOR_NOTES['3s-se-asymptotes-ex1']` (stage 4, one session at a time). English, for the model, `hybridOnly: true`. Each names the picture and the component.

- la1A1a: limit of −2x³ + 5x² − 7 at −∞. Each term alone: x³ → −∞, times −2 → +∞; 5x² → +∞; no forme indéterminée, so +∞. The classic slip is the sign of −2x³ (mut.leading_sign). Picture: FunctionPlot of `expr:-2x^3+5x^2-7` on [−3, 3], the left branch climbing.
- la1A1b: (3x² − x + 4)/(1 − 2x²) at +∞ is ∞/∞; factorise x² top and bottom, read 3/(−2) = −3/2; the sign of −2 is the slip (mut.ratio_sign), ∞/∞ = 1 the other (mut.fi_as_one). Question 2: y = −3/2 horizontal asymptote at +∞. Picture: FunctionPlot on [1, 12] with the `asymptote` marker y = −1.5; LimitExplorer with numerator/denominator if he doubts ∞/∞.
- la1A1c: (x² + 1)/(x + 3) at −∞; factorise by x, x(1 + 1/x²)/(1 + 3/x) → −∞; the square on top does not give the sign (mut.square_sign_kept). Picture: FunctionPlot on [−20, −4].
- la1A1d1 / la1A1d2: (x + 1)/(x − 3) near 3: top → 4, bottom → 0⁻ on the left, 0⁺ on the right; limits −∞ and +∞; x = 3 vertical asymptote (question 2 for 1.d, both sides). Picture: FunctionPlot on [−2, 8] with a `vline` at 3; a number line of the sign of x − 3.
- la1A3a: √(x² + 4x) − x, x > 0: multiply and divide by the conjugate √(x² + 4x) + x, the top becomes 4x; then x > 0 lets √(x² + 4x) = x√(1 + 4/x) and dividing by x gives the printed form. Slips: √(a + b) = √a + √b (sqrt_split), x not squared in the conjugate (mut.conj_square_forgotten), √(x²) = x for every x (sqrt_square_any_x). No curve needed; a numeric check at x = 1 helps.
- la1A3b1: +∞ − ∞, so use 3.a: 4/(√(1 + 4/x) + 1) → 4/2 = 2; slips 0 (mut.fi_as_value) and 4 (mut.sqrt_to_zero). Meaning: the vertical gap to y = x tends to 2. Picture: FunctionPlot of `expr:sqrt(x^2+4x)` on [0, 10].
- la1A3b2: √(x² + 4x) − (x + 2) = (√(x² + 4x) − x) − 2 → 0, so y = x + 2 is an oblique asymptote at +∞; forgetting the 2 is mut.intercept_kept. Picture: FunctionPlot of `expr:sqrt(x^2+4x)` on [0, 12] (the line is not drawn by the component; describe it).
- la1B1: f(x) = (2x² − 3x − 1)/(x − 2): write 2x² − 3x − 1 = (2x + 1)(x − 2) + 1, so f(x) = 2x + 1 + 1/(x − 2), a = 2, b = 1, c = 1. Slips: cancelling x in a sum (cancel_terms_in_sum), copying the numerator's coefficients (coef_copied), remainder −1 (mut.remainder_sign). No curve; a check by recombining.
- la1B2a / la1B2b: limits of f at −∞ / +∞ with the form of 1: 1/(x − 2) → 0, 2x + 1 → ∓∞ / ±∞. Slip: the ratio 2 of the leading coefficients (mut.ratio_as_limit). Picture: FunctionPlot of f on [−6, 10] with a `vline` at 2.
- la1B2c / la1B2d: near 2: 2x + 1 → 5 and 1/(x − 2) → −∞ on the left, +∞ on the right; x = 2 vertical asymptote («Quelle asymptote ?» on 2⁺). Slip: f(2) computed (value_at_pole). Same FunctionPlot with the `vline`.
- la1B3a1 / la1B3a2: f(x) − (2x + 1) = 1/(x − 2) → 0 at +∞ and −∞: Δ oblique asymptote both sides; giving 1 is mut.remainder_as_limit. Picture: FunctionPlot of f on [−6, 10].
- la1B3b: position = sign of 1/(x − 2): above Δ for x > 2, below for x < 2, no common point. Slips: the sign of f instead of the difference (position_sign_of_f), the bottom's sign ignored (den_sign_ignored), above/below swapped (position_reversed). Picture: FunctionPlot of `expr:1/(x-2)` with `colorBySign` and a `vline` at 2.
- la1B3c: MP = |f(x) − (2x + 1)| = 1/|x − 2|; both sides positive, invert: |x − 2| > 100, so x < −98 or x > 102. Slips: no absolute value (distance_sign_dropped), −98 < x < 102 (abs_inequality_reversed), one side only (abs_one_side). Picture: FunctionPlot of `expr:1/abs(x-2)` on [−10, 14].
- la1B4a: I on x = 2 and on Δ: y = 2 × 2 + 1 = 5, I(2 ; 5). Slips: asymptotes taken as the axes, coordinates swapped. Picture: FunctionPlot of `expr:2x+1` with a `vline` at 2 and a `point` at 2.
- la1B4b: I midpoint of [MN]: x_N = 4 − x, y_N = 10 − f(x). Slips: adding instead of the midpoint (midpoint_added), signs reversed (midpoint_sign). No curve; a numeric M (x = 3, f(3) = 8 → N(1 ; 2)) helps.
- la1B4c: f(4 − x) = 2(4 − x) + 1 + 1/(2 − x) = 9 − 2x − 1/(x − 2) = 10 − f(x): N on 𝒞 for every x ≠ 2, so I(2 ; 5) is a centre of symmetry. Slips: f(4 − x) = f(4) − f(x) (function_linear), the sign of the opposite bottom (mut.opposite_bottom_sign), axis instead of centre (axis_vs_centre). Picture: FunctionPlot of f on [−6, 10] with the `vline` at 2; say «a half-turn around I».

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
