# 3s-se-nombre-derive-ex1

- Chapter: `3s-se.nombre-derive` (Nombre dérivé, year 3s, sciences-experimentales)
- Subject: analysis
- Source: our own exercise, «Exercice 1 — Nombre dérivé, tangente, approximation affine, demi-tangentes» in `docs/exercises/3se/T1_CH05_NOMBRE_DERIVE.md` (values checked by `check_t1_ch05.py`: «all 11830 checks passed», 2026-11-29)
- Model in the app: `4s-m-ln-ex1` (fn_limit_lines, fn_tangent, fn_derivative, fn_equiv, fn_relation, fn_rewrite); words copied only from `4s-m-ln-ex1`, `4s-m-exp-ex1`, `bac2022c-ex4`
- Question id prefix: `nd1`
- Stage: 4 done, `check:exercise` says «Ready» (2026-11-29; registered by the coordinating session, play test 28/28, `TUTOR_NOTES` added). Stage 5 (full check, simulator) waits for its slot (parallel batch: nothing new, defaults used)

## Stage 0: the plan

### The exercise, as shown in the app (French)

Le plan est muni d'un repère orthonormé (O, i, j). (No `statement`: the paper starts with «1.»; each part has its own opening with its function as a `math` line.)

1. Soit f la fonction définie sur ℝ \ {−1} par f(x) = (2x − 1)/(x + 1), et 𝒞_f sa courbe représentative.
   a) Montrer, en revenant à la définition, que f est dérivable en 0 et que f′(0) = 3.
   b) Donner une équation de la tangente T à 𝒞_f au point d'abscisse 0.
   c) Vérifier que pour tout réel x ≠ −1 : f(x) = −1 + 3x − 3x²/(1 + x). En déduire l'approximation affine de f(x) pour x voisin de 0, puis une valeur approchée de f(0,01).
      Montrer que pour tout x > 0 : −1 + 3x − f(x) < 3x². En déduire que l'erreur commise est inférieure à 0,0003.
   d) Calculer f′(x) pour tout réel x ≠ −1. Déterminer les points de 𝒞_f en lesquels la tangente est parallèle à la droite d'équation y = 3x + 2, et donner une équation de la tangente au point d'abscisse −2.
2. Soit g la fonction définie sur [−3, +∞[ par g(x) = √(x + 3).
   a) Montrer que g est dérivable en 1 et calculer g′(1).
   b) Donner l'approximation affine de g au voisinage de 1. En déduire, sans calculatrice, des valeurs approchées de √4,02 et de √3,96.
   c) Étudier la dérivabilité de g à droite en −3. Interpréter graphiquement.
3. Calculer les limites suivantes, puis reconnaître le nombre dérivé qu'elles donnent.
   a) lim(x→2) (√(x + 7) − 3)/(x − 2)
   b) lim(x→0) ((2x + 1)⁴ − 1)/x
4. Soit φ la fonction définie sur ℝ par φ(x) = (x − 1)|x + 2|.
   a) Montrer que φ est continue en −2.
   b) Calculer le nombre dérivé à droite et le nombre dérivé à gauche de φ en −2.
   c) φ est-elle dérivable en −2 ? Donner des équations des demi-tangentes à la courbe de φ au point d'abscisse −2.

Changes from the source, each a default (owner may refuse):
- **D-a. h → x.** The source writes the rates with h (f(h), h → 0). The app's lines are in x (x → a), so 1.c, 2.a, 4.b are written in x. Same mathematics, the form of the manual's first definition.
- **D-b. k → φ.** The templates name a function with f, g, h, u, v, φ or ψ only; part 4's k becomes φ.
- **D-c. Question 3.** The source says «En utilisant un nombre dérivé». The engine knows the rates of ln, exp, sin, cos, tan at a point, not the rate of any u (√(x + 7), (2x + 1)⁴), so a line «= u′(2)» cannot be judged today. Default: the limit is computed in lines (conjugate for 3.a, a⁴ − 1 = (a − 1)(a + 1)(a² + 1) for 3.b), and the closing pick («l'interprétation») names the nombre dérivé it is (u′(2) = 1/6, v′(0) = 8). The real «use the nombre dérivé» route needs a new engine leaf (the rate of a derivable u at a point): **something new for the whole app, not built; for the owner to decide**.
- **D-d. 1.c split.** The error bound is its own question with its own claim (−1 + 3x − f(x) < 3x² for x > 0), so he writes it (fn_relation) instead of reading it.
- **D-e. 4.c's half-tangent.** fn_tangent needs a derivable function: on [−2, +∞[, φ(x) = (x − 1)(x + 2) = u(x), so the right half-tangent is the tangent to u at −2 (y = −3x − 6), written in lines; the left one (y = 3x + 6, from φ′_g(−2) = 3) is the closing pick.

### The questions (16), one line each

| id | label | asked | template | uses |
|---|---|---|---|---|
| nd1Q1a | 1.a | lim (f(x) − f(0))/x = 3 | fn_limit_lines (given) | — |
| nd1Q1b | 1.b | T : y = 3x − 1 | fn_tangent at 0 | f′(0) = 3 (1.a) |
| nd1Q1c1 | 1.c | f(x) = −1 + 3x − 3x²/(1 + x); f(0,01) ≈ −0,97 | fn_rewrite + pick | f′(0), f(0) (1.a, 1.b) |
| nd1Q1c2 | 1.c | −1 + 3x − f(x) < 3x² on ]0, +∞[; erreur < 0,0003 | fn_relation + pick | the form (1.c) |
| nd1Q1d1 | 1.d | f′(x) = 3/(x + 1)² | fn_derivative (quotient) | — |
| nd1Q1d2 | 1.d | f′(x) = 3 ⇔ x(x + 2) = 0: points A(0, −1), B(−2, 5) | fn_equiv + pick | f′ (1.d) |
| nd1Q1d3 | 1.d | tangente en −2 : y = 3x + 11 | fn_tangent at −2 (parallel pick) | f′(−2) = 3 |
| nd1Q2a | 2.a | lim (g(x) − g(1))/(x − 1) = 1/4 | fn_limit_lines (conjugate) | — |
| nd1Q2b | 2.b | approximation : y = x/4 + 7/4; √4,02 ≈ 2,005, √3,96 ≈ 1,99 | fn_tangent at 1 + pick | g′(1) (2.a) |
| nd1Q2c | 2.c | lim x→−3⁺ (g(x) − g(−3))/(x + 3) = +∞: demi-tangente verticale | fn_limit_lines right | — |
| nd1Q3a | 3.a | lim = 1/6 = u′(2), u(x) = √(x + 7) | fn_limit_lines (conjugate) | — |
| nd1Q3b | 3.b | lim = 8 = v′(0), v(x) = (2x + 1)⁴ | fn_limit_lines (factor) | — |
| nd1Q4a | 4.a | lim x→−2 φ(x) = 0 = φ(−2): continue | fn_limit_lines (no FI: pick) | — |
| nd1Q4b1 | 4.b | à droite : (φ(x) − φ(−2))/(x + 2) = x − 1 → −3 | fn_limit_lines right | φ(−2) = 0 (4.a) |
| nd1Q4b2 | 4.b | à gauche : = 1 − x → 3; pas dérivable | fn_limit_lines left | 4.b droite |
| nd1Q4c | 4.c | demi-tangente à droite y = −3x − 6; à gauche y = 3x + 6 | fn_tangent (u) + pick | φ′_d, φ′_g (4.b) |

### The numbers (all from the engine)

- Graph args (main + similar questions, 48 graphs) built by the templates' own checks (`buildGraphFor`): every limit by `checkLimit`, every goal by `sameNear`/`needsWork`, every tangent by the numeric derivative and `exactValue`, the equation by `sameTruthSet`. All 48 «OK» on 2026-11-29 (scratch probe).
- `values` (fnAt): f(0) = −1, f(−2) = 5, f′(0) = 3, f′(−2) = 3, f(0,01) ≈ −0,97 by the affine form (−1 + 3x at 0,01), 3x² at 0,01 = 0,0003, g(1) = 2, g′(1) = 1/4, x/4 + 7/4 at 1,02 = 2,005 and at 0,96 = 1,99, φ(−2) = 0. Same as the source's corrigé and `check_t1_ch05.py`.

### Steps, what he writes or picks, the board

The templates' cards. Line steps are judged by the engine (expr / limit / relation lines); sentence steps are picks with cards carrying their `copy` (Ma copie).

- **Limits (1a, 2a, 2c, 3a, 3b, 4b1, 4b2):** plan (rewrite → limit → interpret); `limit_form` line (simplify the rate: (2x − 1 + x + 1)/(x(x + 1)), conjugate, |x + 2| = ±(x + 2)); `limit` line; interpret pick (dérivable, nombre dérivé = …, demi-tangente verticale, point anguleux).
- **4a:** no forme indéterminée: rewrite is a pick («pas de forme indéterminée»), `limit` line, conclude pick (continue car lim = φ(−2)).
- **Tangents (1b, 1d3, 2b, 4c):** slope value line, (1d3: parallel pick «même coefficient directeur»), value line, line y = …, conclude pick (2b: the two approximations; 4c: both half-tangents).
- **1c1:** idea pick, rewrite lines to −1 + 3x − 3x²/(1 + x), conclude pick (approximation affine, f(0,01) ≈ −0,97).
- **1c2:** rewrite lines (−1 + 3x − f(x) = 3x²/(1 + x)), compare (1/(1 + x) < 1 for x > 0), conclude pick (erreur < 3 × 0,01² = 0,0003).
- **1d1:** rule pick (u/v), inner line (v′ = 1), derive lines to 3/(x + 1)².
- **1d2:** rewrite pick (parallel ⇔ f′(x) = 3), ⇔ chain to x(x + 2) = 0, conclude pick (A(0, −1), B(−2, 5)).

### Clear for a medium student: the fact that decides, the picture, the split

- 1a, 2a, 4b: «le nombre dérivé = la limite du taux de variation»; picture: the curve with the secant through (a, f(a)) and a nearby point, turning into the tangent (level 2 `figure` / extras: `TangentExplorer`-style curve, the same component the ln tangent uses). Split: simplify the fraction first (no lim), then read the limit.
- 1b, 1d3, 2b, 4c: «y = f′(a)(x − a) + f(a)»; picture: the curve and its tangent at the point.
- 1c: «près de 0, la courbe et la tangente se confondent»; picture: curve + tangent, zoom near 0.
- 2c: «taux → +∞ : demi-tangente verticale»; picture: √ curve starting vertical at (−3, 0).
- 3: «0/0 en a: c'est un taux de variation»; split: rewrite, then the limit.
- 4: «|x + 2| change d'écriture en −2»; picture: φ's curve with its corner at (−2, 0) and the two half-tangents.

### What is new for the app

Nothing (parallel batch: nothing new, defaults used). One proposal for the owner, not built: D-c (an engine leaf for «the rate of u at a is u′(a)»).

- The owner's answer: parallel batch: nothing new, defaults used (2026-11-29). D-a to D-e are defaults he may change.

## Decisions

- 2026-11-29, parallel batch: stages 1 to 3 built and green with `--fast` (16 questions, 51 help steps with 3 prepared questions each, 16 maps, warm-up of 4). Written by a Python generator, kept outside the repo in the shared notes folder (`nd1-generator/`, run `run.sh <stage>`), so later word changes can be regenerated instead of hand-edited.
- Slips with new «Mes erreurs» words, in the exercise's own misconceptions file: `mut.value_for_derivative`, `mut.chain_factor_dropped`, `mut.tangent_side_swapped`, `mut.den_not_squared` (copy of ln's words). Card misconceptions: `value_for_derivative`, `interpretation_misplaced`, `parallel_same_point`, `half_tangent_swapped`, `approx_wrong_point`, `continuity_from_value`, `not_derivable_missed`, `vertical_for_horizontal`. Library slips reused as they are: `tangent_sign`, `quotient_sign`.
- 0,0003 is not an engine value (`fnAt` refuses 3/10000 as «not a small exact fraction»): it is printed by the question itself, so the copy writes it as text. Every other value shown as a fact is `\val{…}` (f(0), f′(0), f(−2), f′(−2), the affine value −0,97, √4,02 ≈ 2,005, √3,96 ≈ 1,99, φ(−2)).
- Help pictures: `SecantToTangent` (secant turning into the tangent) on the definition steps, `FunctionPlot` with a point marker on the tangent, √ edge and corner steps.
- Own help test `src/content/help/3s-se-nombre-derive-ex1.test.ts` (no CATALOG, so it runs before registration): ladders and questions complete, no exercise function inside an example or a prepared answer, no example line ending on its step's result, «؟» only in prepared questions. Passes.

## Open questions (plain words, each with a default)

1. Question 3 says «en utilisant un nombre dérivé», but the app can only check the limit when he simplifies the fraction. Default: he simplifies, then recognises the nombre dérivé in a last choice. Teaching the true «it is u′(2)» line needs one engine addition for every exercise.
2. Part 4's function is called φ instead of k (the app only names functions f, g, h, u, v, φ, ψ). Default: φ.

## Tutor notes

For `TUTOR_NOTES['3s-se-nombre-derive-ex1']` in `src/ai/packs/notes.ts` (stage 4, one session at a time). English, `hybridOnly: true`.

- **nd1Q1a** — f′(0) by the definition: write (f(x) − f(0))/x, put f(x) + 1 over x + 1 to get 3x/(x(x + 1)) = 3/(x + 1), then let x → 0. Typical slip: plugging 0 into the first fraction (0/0) or answering f(0) = −1. Picture: `SecantToTangent` on `expr:(2x-1)/(x+1)` with x0 = 0 (domain [−0.8, 2]): the secant through (0, −1) turns into the tangent of slope 3.
- **nd1Q1b** — tangent at 0: slope f′(0) = 3 from 1.a, value f(0) = −1, y = 3(x − 0) + (−1) = 3x − 1. Slip: y = f′(a)(x − a) − f(a) (gives 3x + 1). Picture: `FunctionPlot` of `expr:(2x-1)/(x+1)` on [−0.8, 2] with a point marker at 0, the line drawn by eye; or `TangentSlope` with x0 = 0 on a domain that stays right of −1.
- **nd1Q1c1** — verify f(x) = −1 + 3x − 3x²/(1 + x) by writing 2x − 1 = (−1 + 3x)(1 + x) − 3x² over 1 + x; then near 0 the 3x²/(1 + x) term is tiny, so f(x) ≈ −1 + 3x (the tangent) and f(0,01) ≈ −0,97. Slip: testing one value of x instead of all x. Picture: `FunctionPlot` of f on [−0.5, 0.5] with a point at 0: the curve and its tangent nearly coincide.
- **nd1Q1c2** — the error: −1 + 3x − f(x) = 3x²/(1 + x) < 3x² for x > 0 because 1 + x > 1; at x = 0,01 the error is below 3 × 0,01² = 0,0003. Slip: thinking the error is 0 because x is small. Picture: `FunctionPlot` of `expr:3x^2/(1+x)` and of `expr:3x^2` on [0, 0.5] to show one under the other.
- **nd1Q1d1** — f′(x) by the quotient rule: u = 2x − 1, v = x + 1, u′ = 2, v′ = 1, f′(x) = (2(x + 1) − (2x − 1))/(x + 1)² = 3/(x + 1)². Slips: plus instead of minus (`quotient_sign`), denominator not squared. No picture needed; `TangentSlope` on f (domain right of −1) shows the slope staying positive.
- **nd1Q1d2** — tangent parallel to y = 3x + 2 ⇔ f′(x) = 3 ⇔ (x + 1)² = 1 ⇔ x(x + 2) = 0: points A(0, −1) and B(−2, 5). Slips: writing f(x) = 3; keeping only one root; giving abscissas instead of points. Picture: `FunctionPlot` of f on [−4, 2] with point markers at 0 and −2 (two parallel tangents).
- **nd1Q1d3** — tangent at B: f′(−2) = 3 (same slope as the line, so parallel), f(−2) = 5, y = 3(x + 2) + 5 = 3x + 11. Slip: x − (−2) written x − 2. Picture: `FunctionPlot` of f on [−4, −1.2] with a point at −2.
- **nd1Q2a** — g′(1) for g(x) = √(x + 3): conjugate, (√(x + 3) − 2)/(x − 1) = 1/(√(x + 3) + 2) → 1/4. Slips: forgetting the conjugate (0/0 again), answering g(1) = 2. Picture: `SecantToTangent` on `expr:sqrt(x+3)` with x0 = 1, domain [−3, 6].
- **nd1Q2b** — affine approximation = tangent at 1: y = (1/4)(x − 1) + 2 = x/4 + 7/4; √4,02 = g(1,02) ≈ 2,005 and √3,96 = g(0,96) ≈ 1,99. Slip: substituting 4,02 for x instead of 1,02. Picture: `FunctionPlot` of `expr:sqrt(x+3)` on [−3, 5] with a point at 1.
- **nd1Q2c** — right derivative at −3: (g(x) − g(−3))/(x + 3) = 1/√(x + 3) → +∞, so g is not derivable on the right at −3 and the curve has a vertical half-tangent at (−3, 0). Slips: horizontal half-tangent; vertical asymptote (the function itself tends to 0). Picture: `FunctionPlot` of `expr:sqrt(x+3)` on [−3, 3] with a point at −3 (the curve starts vertical).
- **nd1Q3a** — lim x→2 (√(x + 7) − 3)/(x − 2): conjugate gives 1/(√(x + 7) + 3) → 1/6; this quotient is the rate of u(x) = √(x + 7) at 2, so the limit is u′(2) = 1/6 (check: u′(x) = 1/(2√(x + 7))). Slips: 0/0 read as 0 or as "no limit"; answering u(2) = 3. Picture: `SecantToTangent` on `expr:sqrt(x+7)` with x0 = 2.
- **nd1Q3b** — lim x→0 ((2x + 1)⁴ − 1)/x: a⁴ − 1 = (a − 1)(a + 1)(a² + 1) with a − 1 = 2x gives 2(2x + 2)((2x + 1)² + 1) → 8 = v′(0) for v(x) = (2x + 1)⁴. Slip: forgetting the inner factor 2 (answer 4). Picture: `SecantToTangent` on `expr:(2x+1)^4` with x0 = 0, domain [−1, 0.6].
- **nd1Q4a** — continuity of φ(x) = (x − 1)|x + 2| at −2: x − 1 → −3 and |x + 2| → 0, no forme indéterminée, limit 0 = φ(−2). Slips: concluding from the value alone; calling −3 × 0 indeterminate; "continuous so derivable". Picture: `FunctionPlot` of `expr:(x-1)*abs(x+2)` on [−4, 1] with a point at −2 (no break, but a corner).
- **nd1Q4b1** — right derivative: for x > −2, |x + 2| = x + 2, the rate is x − 1 → −3 = φ′_d(−2). Slip: saying "derivable" after one side. Picture: same `FunctionPlot` of φ, zoom right of −2.
- **nd1Q4b2** — left derivative: for x < −2, |x + 2| = −(x + 2), the rate is 1 − x → 3 = φ′_g(−2) ≠ −3, so φ is not derivable at −2 (point anguleux). Slips: "both exist, so derivable"; "continuous, so derivable". Picture: `FunctionPlot` of φ on [−4, 1] with a point at −2: the corner.
- **nd1Q4c** — half-tangents: on [−2, +∞[ φ = u(x) = (x − 1)(x + 2), u′(−2) = −3, u(−2) = 0, right half-tangent y = −3x − 6 (x ≥ −2); left one y = 3x + 6 (x ≤ −2). Slips: swapping the two slopes; one tangent for both sides. Picture: `FunctionPlot` of φ on [−4, 1] with a point at −2; describe the two half-lines leaving the corner.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
