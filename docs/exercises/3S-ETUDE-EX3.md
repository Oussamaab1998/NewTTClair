# 3s-etude-ex3

- Chapters (D128, shared; linked by the coordinator at registration): `3s-se.etude-de-fonctions` (first), `3s-m.etude-de-fonctions`, `3s-st.etude-de-fonctions`, `3s-si.etude-fonctions-polynomes`. Shared: the exercise JSON has no `section` line.
- Subject: analysis. Shared with SI: no sin/cos/tan (none in the exercise).
- Source: our own exercise, `3sab-etu-3` in `docs/exercises/3se/T1_CH07_ETUDE_DE_FONCTIONS.md` (Exercice 3, «Étude d'une fonction polynôme de degré 3, centre de symétrie, courbe de f(|x|)»), with its corrigé.
- Models in the app (structure; words from D1 exercises that pass the clarity checks): `3s-stsi-derivee-ex1` (`sf1B1a/b` limits of a cubic, `sf1B2a` derivative, `sf1B2b` table, `sf1B3a` tangent, `sf1B3b` fn_equiv), `3s-derivee-ex3` `fd3Q2b` (`top2`), `3s-etude-ex4` (`et4A2` centre by `fn_rewrite`, `et4B4b` sketch), `bac2025c-ex2` `b25c2I3c` (position curve/tangent by `fn_equiv`), `3s-generalites-ex3` `gn3Q5` (`curve_read` count cases, pack C).
- Question-id prefix: `et3` (batch D2, round 2).
- Stage: 0 → 3.

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ℝ par f(x) = x³ + 3x² − 1. On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).
1. Calculer les limites de f en −∞ et en +∞.
2. a) Calculer f′(x) et étudier son signe. b) Dresser le tableau de variation de f et préciser ses extrema locaux.
3. a) Montrer que le point I(−1, 1) est un centre de symétrie de 𝒞. b) Donner une équation de la tangente T à 𝒞 au point I. c) Vérifier que pour tout réel x : f(x) − (−3x − 2) = (x + 1)³. En déduire la position de 𝒞 par rapport à T. Que remarque-t-on au point I ?
4. a) Vérifier que pour tout réel x : f(x) + 1 = x²(x + 3) et f(x) − 3 = (x − 1)(x + 2)². b) Discuter graphiquement, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m. Utiliser le a) pour les cas m = −1 et m = 3.
5. Tracer T et 𝒞.
6. (Not for SI.) g(x) = f(|x|): parity, 𝒞′ from 𝒞, g(x) = 0.

In the JSON: no `statement` (the paper starts with the function). One part, f pinned.

### The questions: one app question per board step (14, none «Bientôt»)

| Paper | Id | Template | What he writes or picks | Uses |
|---|---|---|---|---|
| 1 | `et3Q1a` | `fn_limit_lines` at −∞, goal x³(1 + 3/x − 1/x³) | the forme indéterminée (−∞) + (+∞) and the factor line; −∞ (lim line); no horizontal asymptote (pick) | — |
| 1 | `et3Q1b` | `fn_limit_lines` at +∞, no goal | no forme indéterminée (pick); +∞ (lim line); interpret (pick) | — |
| 2.a | `et3Q2a` | `fn_derivative` target 3x(x + 2), goal 3x² + 6x, inner 3x² of x³ | rule (pick); (x³)′ = 3x²; f′(x) | — |
| 2.a–b | `et3Q2b` | `fn_variation` at −2 top 3, at2 0 top2 −1 | sign of 3x(x + 2) (pick, paper 2.a «son signe»); f(−2) = 3, f(0) = −1 (lines); ends (pick); table + extrema (pick) | Q1, Q2a |
| 3.a | `et3Q3a` | `fn_rewrite` ref f(−2 − x), target 2 − f(x) | the rule f(2a − x) + f(x) = 2b with I(−1, 1) (pick); f(−2 − x) down to −x³ − 3x² + 3 = 2 − f(x) (line); I centre (pick) | — |
| 3.b | `et3Q3b` | `fn_tangent` at −1, deriv 3x(x + 2), target −3x − 2 | f′(−1) = −3; f(−1) = 1; y = −3x − 2 | Q2a |
| 3.c | `et3Q3c1` | `fn_rewrite` ref f(x) − (−3x − 2), target (x + 1)³ | idea (pick); x³ + 3x² + 3x + 1 = (x + 1)³ (line); conclusion (pick) | Q3b |
| 3.c | `et3Q3c2` | `fn_equiv` start (x + 1)³ > 0, goal x > −1 | the sign of a cube is the sign of x + 1 (pick); x > −1 (line); 𝒞 below T then above, crossing at I (pick: «Que remarque-t-on») | Q3c1 |
| 4.a | `et3Q4a1` | `fn_rewrite` ref f(x) + 1, target x²(x + 3) | idea (pick); line; conclusion (pick) | — |
| 4.a | `et3Q4a2` | `fn_rewrite` ref f(x) − 3, target (x − 1)(x + 2)² | same | — |
| 4.b | `et3Q4b1` | `fn_equiv` start x²(x + 3) = 0, set, goals x = 0 ou x = −3, S = {−3; 0} | f(x) = −1 ⇔ x²(x + 3) = 0 by 4.a (pick); the solutions (line) | Q4a1 |
| 4.b | `et3Q4b2` | `fn_equiv` start (x − 1)(x + 2)² = 0, set, goals x = 1 ou x = −2, S = {−2; 1} | same, by 4.a | Q4a2 |
| 4.b | `et3Q4b3` | `curve_read` count, cases −1 < m < 3: 3, m = −1: 2, m = 3: 2 | the horizontal line y = m swept (look pick); three counts read1–read3 (lines); the full discussion with m < −1 or m > 3: 1 (pick) | Q2b, Q4b1, Q4b2 |
| 5 | `et3Q5` | `fn_sketch` f | symmetry I (pick); no asymptote (pick); tops (pick) | all |

Paper 2.a «étudier son signe» is the sign pick of `et3Q2b` (as `sf1B2b` does). Paper 3.c is two questions (rewrite, then the sign: D113 rule 7). Paper 4.b is three questions: the two given cases by ⇔, then the sweep.

**Question 6 is left out** (see Q1 below): the exercise is shared with SI, whose programme has no «courbe déduite d'une autre» (SHARING.md T6), and the source itself marks question 6 «Pas pour Sc. de l'informatique».

**Q5 and the « J'écris seul » sheet:** `fn_sketch` is picks only (no `curve_draw` placement step), so the sheet shows the same picks; nothing goes through the grid.

### The numbers (engine)

All 14 graphs and their similar-question graphs built with the templates' own checks on 2026-12-10 (`et3/probe.ts` + `et3/cases.json` in the shared notes folder).

- lim(−∞) f = −∞ (forme indéterminée, factor x³); lim(+∞) f = +∞ (no forme indéterminée).
- f′(x) = 3x(x + 2) (`fn_derivative`, also 3x² + 6x).
- f(−2) = 3, f(0) = −1 (`fn_variation` top, top2).
- f(−2 − x) = −x³ − 3x² + 3 = 2 − f(x) (`fn_rewrite`): centre I(−1, 1).
- f′(−1) = −3, f(−1) = 1, T: y = −3x − 2 (`fn_tangent`).
- f(x) − (−3x − 2) = (x + 1)³; (x + 1)³ > 0 ⇔ x > −1 (`fn_equiv`).
- f(x) + 1 = x²(x + 3); f(x) − 3 = (x − 1)(x + 2)² (`fn_rewrite`).
- x²(x + 3) = 0 ⇔ S = {−3; 0}; (x − 1)(x + 2)² = 0 ⇔ S = {−2; 1} (`fn_equiv`, set).
- Counts (`curve_read` `countForCase`): 3 between the tops, 2 at each top; 1 outside (in the conclusion pick).
- The corrigé agrees with the engine on every value.

Engine note: `fn_equiv` refuses x³ + 3x² − 1 = −1 ⇔ x²(x + 3) = 0 («boundary»): its sampling misses the double root at 0 (also f(x) = 3 with the double root −2). So 4.b starts from the factored form of 4.a, as the paper says («Utiliser le a)»); the step f(x) = −1 ⇔ f(x) + 1 = 0 is a pick.

Similar questions (own functions): limits h(x) = x³ + 6x² − 5 / −x³ − 2x² + 4 (−∞), x³ + 5x² + 2 / −x³ − 4x² + 1 (+∞); derivative x³ − 3x² + 4 / −x³ + 6x² − 2; centre x³ + 3x² + 2 (centre (−1, 4)) / x³ − 3x + 1 (centre (0, 1)); tangent x³ − 3x² + 2 at 1 / x³ + 3x² − 4 at 0; cube rewrite (x − 1)³ / (x + 2)³; 4.a rewrites with x³ − 3x² + 2 and x³ − 3x + 1. `et3Q2b`, `et3Q5` have no similar question (pick-led, as `sf1B2b`, `et4B4b`).

### Steps, facts, pictures (D113)

- **Q1a/Q1b** Fact: a polynomial behaves like its term of highest degree at ±∞; at −∞, x³ → −∞ and 3x² → +∞ clash. Picture: `FunctionPlot` of a model cubic. Slips: the FI read as a value, the sign of x³ at −∞.
- **Q2a** Fact: (xⁿ)′ = n xⁿ⁻¹, then factor 3x. Picture: `TangentSlope` on a model cubic.
- **Q2b** Fact: 3x(x + 2) is a trinôme with roots −2 and 0, positive outside. Picture: `FunctionPlot` of a model f′ (parabola) above / below the axis. Slips: the sign inside the roots, f(−2) computed with (−2)² = −4.
- **Q3a** Fact: f(2a − x) + f(x) = 2b. Picture: `FunctionPlot` of a model cubic with its centre marked.
- **Q3b** Fact: y = f′(a)(x − a) + f(a). Picture: `TangentSlope`.
- **Q3c1/Q3c2** Fact: the sign of f(x) − (tangent) gives the position; a cube has the sign of its base. Picture: `FunctionPlot` of a model cubic and its tangent at the centre, crossing.
- **Q4a1/Q4a2** Fact: expand the product and compare.
- **Q4b1–3** Fact: the solutions of f(x) = m are where y = m meets 𝒞; the tops 3 and −1 are the borders. Picture: `FunctionPlot` of a model cubic with a horizontal line.
- **Q5** Fact: place I, the tops, the points (−3, −1) and (1, 3), the tangent T, then the curve symmetric about I.

### New for the app

Nothing new. Every template and argument exists. New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. Question 6 (g(x) = f(|x|)) left out**, because the exercise is shared with SI and SI does not study a curve deduced from another. It could go later into an M/SE/ST exercise. **Default: left out.**
- **Q2. Paper 4.b in three app questions**: m = −1 and m = 3 by ⇔ from the factored forms of 4.a, then the sweep of y = m. **Default: yes.**
- **Q3. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-10: parallel batch: nothing new, defaults used.

## Decisions

Deviations from the stage 0 plan, all inside existing templates (nothing new for the app):

- **Question 6 left out** (owner default Q1): SI shares the exercise and has no «courbe déduite».
- **Paper 2.a is two app questions.** `et3Q2a` proves f′(x) = 3x(x + 2) (worded «Montrer que …», as the paper gives the factored form). The paper's «étudier son signe» is the sign pick of `et3Q2b`.
- **Paper 4.b is three app questions** (owner default Q2). `et3Q4b1` and `et3Q4b2` start from the factored forms of 4.a, because `fn_equiv` cannot follow x³ + 3x² − 1 = −1 to its double root (engine note above). f(x) = −1 ⇔ f(x) + 1 = 0 is the rewrite pick.
- **`et3Q4b3` reads three cases, not five.** A method step holds at most 5 plan cards (look + reads + conclude), so the reads are −1 < m < 3, m = −1 and m = 3, as `gn3Q5` does. The outer cases (m < −1 or m > 3: one solution) are a line of the skeleton and part of the right card of the conclusion pick. The two similar questions use the same three cases.
- **Extras pictures:**
  - `et3Q4b3` shows f's own curve (`FunctionPlot`, horizontal lines at 3 and −1) after the look card.
  - `et3Q5` shows it after the symmetry card. These are the board's extras, not help.
- **No similar question for `et3Q2b` and `et3Q5`** (pick-led, as `sf1B2b` and `et4B4b`).
- **The help (stage 3):**
  - Reused from the polynomial model ladders, with their own example functions and our level 3: `sf1B1a` for Q1a, `sf1B2a` for Q2a, `sf1B2b` for Q2b, `sf1B3a` for Q3b. A few prepared questions were swapped for ones that fit our numbers.
  - Written fresh: Q1b, Q3a, Q3c, Q4a, Q4b and Q5. The rational-function models of `as5`, `et4` and `bac2025c` did not fit a polynomial.
  - The model functions are k, u, q, p, r and c (see Tutor notes). `src/content/help/3s-etude-ex3.test.ts` keeps them apart from f and the similar functions.

## Tutor notes

- **et3Q1a** (lim at −∞, forme indéterminée):
  - Pictures: `FunctionPlot` of k(x) = 2x³ − 5x² and 4x² − x³, and of −1 + 2/(x² + 1) for the asymptote card (the `sf1` models).
  - What it shows: far out, x³ wins over the term with the minus, so factoring by x³ leaves a bracket that tends to a number.
  - Slips: the forme indéterminée read as 0, the sign of x³ at −∞, an asymptote wanted from an infinite limit.
- **et3Q1b** (lim at +∞, no forme indéterminée):
  - Picture: `FunctionPlot` of u(x) = x³ + 4x + 2.
  - What it shows: every term goes up, so the sum goes up; no factoring is needed.
  - Slips: factoring out of habit, the constant believed to change the limit.
- **et3Q2a** (f′(x) = 3x(x + 2)):
  - Pictures: `FunctionPlot` of x⁵ + 2x, and `TangentSlope` of x³ and of 2x² − x + 6 (the `sf1` models).
  - What it shows: each term is derived apart, and the constant disappears. Then factor by 3x.
  - Slips: the constant kept, the coefficient lost, the sum rule taken as a product.
- **et3Q2b** (sign, f(−2) = 3, f(0) = −1, table):
  - Pictures: `FunctionPlot` of p(x) = x³ − 3x (whose derivative is 3(x − 1)(x + 1)), and of (x² + 16)/x for the value cards (the `sf1` models).
  - What it shows: the product is positive outside its roots, and the arrows follow the sign.
  - Slips: the sign inside the roots inverted, the abscissa −2 given as the maximum, (−2)³ with the wrong sign.
- **et3Q3a** (I(−1, 1) centre):
  - Picture: `FunctionPlot` of q(x) = x³ + 6x² + 9x + 1 with its centre (−2, −1) marked.
  - What it shows: a half-turn around the point, and q(−4) + q(0) = −2.
  - Slips: f(−x) as if the centre were O, centre mixed with axis, «I is on the curve so it is the centre», one value taken as a proof.
- **et3Q3b** (T: y = −3x − 2):
  - Pictures: `TangentSlope` and `FunctionPlot` of g(x) = x − 2 + 9/(x − 2) (the `sf1` model).
  - What it shows: the slope is the derivative at the point, and the ordinate is the value of the function.
  - Slips: x − (−1) left as x − 1 (no shift), the derivative used for the ordinate.
- **et3Q3c1** (f(x) − (−3x − 2) = (x + 1)³):
  - Picture: `TangentSlope` of k(x) = x³ − 6x² + 10x − 3 at x0 = 2. Its tangent is y = −2x + 5, and k(x) − (−2x + 5) = (x − 2)³.
  - What it shows: the gap between curve and tangent grows like a cube near the point.
  - Slips: the minus distributed to one term only, (x + 1)³ = x³ + 1, one value taken as a proof.
- **et3Q3c2** (position of 𝒞 and T):
  - Picture: the same `TangentSlope` of k.
  - What it shows: below the tangent on the left, above on the right, and crossing at the point. (x − 2)³ > 0 ⇔ x > 2.
  - Slips: «a cube is always positive», the sign of x read instead of x + 1, above and below swapped.
- **et3Q4a1** (f(x) + 1 = x²(x + 3)):
  - Picture: `FunctionPlot` of p(x) = x³ − 5x² + 2 with y = 2 drawn. p(x) − 2 = x²(x − 5).
  - What it shows: the horizontal line meets the curve at the roots of the product.
  - Slips: (x + a)² without the double product, a single value taken as a proof.
- **et3Q4a2** (f(x) − 3 = (x − 1)(x + 2)²):
  - Picture: `FunctionPlot` of r(x) = x³ − 12x + 1 with y = −15 drawn. r(x) + 15 = (x − 2)²(x + 4).
  - Slips: the same as `et3Q4a1`.
- **et3Q4b1 / et3Q4b2** (S = {−3; 0}, S = {−2; 1}):
  - Pictures: `FunctionPlot` of x³ − 5x² (roots 0 and 5) and of (x + 4)(x − 2)² (roots −4 and 2), each with the x-axis.
  - What it shows: a squared factor gives one solution, where the curve touches the line.
  - Slips: the root's sign (x + 3 = 0 ⇒ x = 3), the value m given as a solution, three solutions counted for three factors.
- **et3Q4b3** (number of solutions of f(x) = m):
  - Picture: `FunctionPlot` of c(x) = x³ − 3x (maximum 2 at −1, minimum −2 at 1) with a horizontal line at 1, −2 or 2.
  - What it shows: sweep the line from bottom to top and count 1, 2, 3, 2, 1. f's own curve is also an extra on the board.
  - Slips: counting with a vertical line, a tangent point not counted, zero solutions outside the tops, a top taken as an asymptote.
- **et3Q5** (tracer T et 𝒞):
  - Pictures: `FunctionPlot` and `TangentSlope` of c(x) = x³ − 3x, which has centre O and tangent y = −3x at O.
  - What it shows: no asymptote for a polynomial, one piece gives the other by a half-turn, and the curve crosses its tangent at the centre.
  - Slips: a top or the centre taken as an asymptote, centre mixed with axis.

## Open questions

- Words I was unsure of; the teacher should read them:
  - «المكعّب» (cube), «تقصّ» (crosses), «لتحت / من لوطة للفوق» (downwards / from bottom to top), «morceau» kept in French.
  - «نصّ دورة» (half-turn), «يتلاقاو» (they meet).
- Engine: `fn_equiv` refuses the unfactored f(x) = −1 and f(x) = 3 (double roots missed by its sampling). This is worked around here and not a pack C issue; it could be reported to whoever owns `fn_equiv`.
- Pack C: `curve_read` count cases worked as their notes say. The only limit met was the 5-card plan cap, which is not a pack C rule.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
