# 3s-stsi-fonctions-ex3

- Chapters (D128, shared; linked by the coordinator at registration): `3s-si.fonctions-derivees` (first), `3s-si.etude-fonctions-polynomes`. Shared (two chapters): the exercise JSON has no `section` line, as `3s-stsi-etude-ex4`.
- Subject: analysis. No sin/cos/tan.
- Source: our own exercise, `3sab-stsi-f-3` in `docs/exercises/3s/3s-analyse-b/ST_SI_FONCTIONS.md` (Exercice 3, «Une fonction polynôme de degré 3 définie par des conditions»), with its corrigé and `check_st_si_fonctions.py` (all checks pass, 2026-12-12).
- Models in the app (structure only): `3s-stsi-etude-ex4` (`sf4Q1a` letter_lines with `derivativeOf`, `sf4Q4` centre, `sf4Q5a1/2` discussion in two steps), `3s-etude-ex3` (same kind of cubic: `et3Q1a/b` limits, `et3Q2a` derivative, `et3Q2b` table with two tops, `et3Q3a` centre, `et3Q3c2` position by ⇔, `et3Q4a*` rewrite, `et3Q5` sketch), `3s-stsi-derivee-ex1` (`sf1B3a` tangent at 0), `3s-derivee-ex4` (`fd4Q2c` letter_lines value at 0), `1s-sys-1` (`sys_solve`), `4s-derivabilite-ex3` (`dv3Q2b1` analysis_small inflection).
- Question-id prefix: `sf3` (wave 4, session 1).
- Stage: 3 (`--stage 3 --fast` green except three `mut.sys_*` slips of another session's work in progress; waits for registration).

## Stage 0: the plan

### The exercise, as printed

On cherche une fonction f définie sur ℝ par f(x) = ax³ + bx + c (a, b, c réels), dont la courbe 𝒞 dans un repère orthonormé vérifie : 𝒞 coupe l'axe des ordonnées au point d'ordonnée 2 ; 𝒞 passe par le point B(−1, 4) ; 𝒞 admet une tangente horizontale au point d'abscisse 1.

1. a) Traduire ces trois conditions par trois équations d'inconnues a, b et c. b) Résoudre ce système et montrer que f(x) = x³ − 3x + 2.
2. a) Calculer les limites de f en −∞ et en +∞. b) Calculer f′(x), puis dresser le tableau de variation de f.
3. a) Calculer f″(x). Montrer que 𝒞 admet un point d'inflexion I que l'on précisera. b) Montrer que I est un centre de symétrie de 𝒞. c) Donner une équation de la tangente T à 𝒞 en I, puis étudier la position de 𝒞 par rapport à T.
4. a) Vérifier que pour tout réel x : f(x) = (x − 1)²(x + 2) et f(x) − 4 = (x + 1)²(x − 2). b) Discuter graphiquement, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m. c) Tracer T et 𝒞.

In the JSON: no `statement`. Two paper parts, so the board pins the right function (D113 rule 1): «Partie 1» (1.a–1.b, f(x) = ax³ + bx + c pinned, the three conditions in its intro) and «Partie 2» (from 2.a, f(x) = x³ − 3x + 2 pinned).

### The questions: one app question per board step (19 after the build, none «Bientôt»)

| Paper | Id | Template | What he writes or picks | Uses |
|---|---|---|---|---|
| 1.a | `sf3Q1a1` | `letter_lines` letters x, a, b, c; `derivativeOf` ax³ + bx + c; target 3ax² + b | the idea: a, b, c are fixed numbers (pick); f′(x) (line); conclusion (pick) | — |
| 1.a | `sf3Q1a2` | `letter_lines` letters a, b, c; ref f(0) = a·0³ + b·0 + c; target c | «coupe l'axe des ordonnées en 2» ⇔ f(0) = 2 (pick); f(0) = c (line); c = 2 (pick) | — |
| 1.a | `sf3Q1a3` | `letter_lines` ref f(−1) = a(−1)³ + b(−1) + c; target −a − b + c | B ∈ 𝒞 ⇔ f(−1) = 4 (pick); f(−1) (line); −a − b + c = 4 (pick) | — |
| 1.a | `sf3Q1a4` | `letter_lines` ref f′(1) = 3a·1² + b; target 3a + b | tangente horizontale en 1 ⇔ f′(1) = 0 (pick); f′(1) (line); 3a + b = 0 (pick) | Q1a1 |
| 1.b | `sf3Q1b` | `sys_solve` unknowns a, b, c; c = 2, −a − b + c = 4, 3a + b = 0; expect (1, −3, 2) | the method: substitution of c (pick); the lines; S = {(1; −3; 2)}, so f(x) = x³ − 3x + 2 (pick) | Q1a2–4 |
| 2.a | `sf3Q2a1` | `fn_limit_lines` at −∞, value −∞, goal x³(1 − 3/x² + 2/x³) | the forme indéterminée (pick); factorise, then the limit; interpret (pick) | — |
| 2.a | `sf3Q2a2` | same at +∞, value +∞ | same | — |
| 2.b | `sf3Q2b1` | `fn_derivative` target 3(x − 1)(x + 1), goals 3x² − 3, 3(x² − 1), inner 3x² of x³ | the rule (pick); (x³)′; f′(x) lines | — |
| 2.b | `sf3Q2b2` | `fn_variation` top f(−1) = 4, top2 f(1) = 0 | sign of f′ (pick); f(−1), f(1) (lines); the ends (pick); the table (pick) | Q2a*, Q2b1 |
| 3.a | `sf3Q3a1` | `fn_derivative` of f′ = 3x² − 3, `derivative: f''`, target 6x | the rule (pick); (3x²)′; f″(x) (lines) | Q2b1 |
| 3.a | `sf3Q3a2` | `analysis_small` ask inflection, second 6x, at 0, value 2 | the sign of f″ (pick); f(0) = 2 (line); I(0, 2) (pick) | Q3a1 |
| 3.b | `sf3Q3b` | `fn_rewrite` ref f(−x), target 4 − f(x), goal −x³ + 3x + 2 | the rule f(2a − x) + f(x) = 2b with I(0, 2) (pick); f(−x) (line); I centre (pick) | Q3a |
| 3.c | `sf3Q3c1` | `fn_tangent` at 0, deriv 3x² − 3, target −3x + 2 | f′(0), f(0) (lines); T : y = −3x + 2 (line); conclusion (pick) | Q2b1 |
| 3.c | `sf3Q3c2` | `fn_equiv` start f(x) − (−3x + 2) > 0, goals x³ > 0, x > 0 | the sign of f(x) − y decides (pick); lines; 𝒞 below T on ]−∞, 0[, above on ]0, +∞[, crosses T at I (pick) | Q3c1 |
| 4.a | `sf3Q4a1` | `fn_rewrite` ref (x − 1)²(x + 2), target x³ − 3x + 2, goal (x² − 2x + 1)(x + 2) | develop the factored form (pick); lines; = f(x) (pick) | — |
| 4.a | `sf3Q4a2` | `fn_rewrite` ref (x + 1)²(x − 2), target x³ − 3x − 2, goal (x² + 2x + 1)(x − 2) | same; = f(x) − 4 (pick) | — |
| 4.b | `sf3Q4b1` | `curve_read` count: m < 0 → 1, m = 0 → 2, 0 < m < 4 → 3 | look at the table (pick); 3 counts (lines); the three cases (pick) | Q2b2, Q4a1 |
| 4.b | `sf3Q4b2` | `curve_read` count: m = 4 → 2, m > 4 → 1 | look (pick); 2 counts (lines); the whole discussion (pick) | Q2b2, Q4a2, Q4b1 |
| 4.c | `sf3Q4c` | `fn_sketch` x³ − 3x + 2 | symmetry, tops, the points (picks) | all |

Splits (D113 rule 7, and the board's 5 plan cards): 3.a in two (f″ then the inflection: `analysis_small` takes f″ as given); 1.a in four (f′(x), then one condition per question); 2.a by side; 2.b derivative then table; 3.c tangent then position; 4.a one identity per question; 4.b in two (3 + 2 cases, as `sf4Q5a1/2`).

### The numbers (engine)

All 19 graphs built with the templates' own checks on 2026-12-12 (`sf3/probe.ts` + `sf3/cases.json` in the shared notes folder).

- f′(x) = 3ax² + b (`letter_lines` `derivativeOf`, compared in x, a, b, c); f(0) = c; f(−1) = −a − b + c; f′(1) = 3a + b.
- c = 2, −a − b + c = 4, 3a + b = 0 ⇒ (a, b, c) = (1, −3, 2) (`sys_solve`, `expect` checked).
- lim(−∞) f = −∞, lim(+∞) f = +∞ (`fn_limit_lines`).
- f′(x) = 3(x − 1)(x + 1); f(−1) = 4 (max local), f(1) = 0 (min local) (`fn_derivative`, `fn_variation`).
- f″(x) = 6x, changes sign at 0, f(0) = 2: I(0, 2) (`analysis_small` inflection).
- f(−x) = 4 − f(x) (`fn_rewrite`): I(0, 2) centre.
- f′(0) = −3, f(0) = 2: T : y = −3x + 2 (`fn_tangent`); f(x) − (−3x + 2) = x³ > 0 ⇔ x > 0 (`fn_equiv`).
- (x − 1)²(x + 2) = x³ − 3x + 2, (x + 1)²(x − 2) = x³ − 3x − 2 (`fn_rewrite`).
- f(x) = m: 1, 2, 3, 2, 1 solutions for m < 0, m = 0, 0 < m < 4, m = 4, m > 4 (`curve_read` count).
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **Q1a1** Fact: a, b, c are fixed numbers; (x³)′ = 3x², c′ = 0. Picture: `FunctionPlot` of a model cubic.
- **Q1a2–4** Fact: a condition on the curve is an equation: on the y-axis ⇔ x = 0; a point (x₀, y₀) on 𝒞 ⇔ f(x₀) = y₀; horizontal tangent ⇔ f′(x₀) = 0. Picture: `FunctionPlot` of a model with its point and flat tangent.
- **Q1b** Fact: c is known: substitute, then eliminate b. Picture: none needed (a system); the level 2 example uses another system.
- **Q2a1/2** Fact: x³ − 3x is (−∞) + (+∞) at −∞: factorise by x³; the bracket → 1. Picture: `FunctionPlot` of a model cubic, its ends.
- **Q2b1/2** Fact: f′(x) = 3(x − 1)(x + 1), positive outside the roots. Two tops, f(−1) = 4, f(1) = 0.
- **Q3a** Fact: f″ changes sign at 0, so the concavity changes. Picture: `FunctionPlot` of a model with its inflection point.
- **Q3b** Fact: f(2a − x) + f(x) = 2b with a = 0, b = 2: f(−x) + f(x) = 4.
- **Q3c1/2** Fact: T at the inflection point; the sign of x³ decides: the curve crosses its tangent at I. Picture: `TangentSlope` / `FunctionPlot` of a model crossing its tangent.
- **Q4a** Fact: develop the square first, then the product.
- **Q4b** Fact: count the crossings of y = m with the curve, from the table (max 4, min 0); at m = 0 and m = 4 a double root (the factored forms of 4.a). Picture: `FunctionPlot` of a model with a horizontal line y = m.
- **Q4c** Fact: the points I(0, 2), (−1, 4), (1, 0), (−2, 0), (2, 4), the flat tangents, T, symmetric about I.

### What the «J'écris seul» sheet does

No `curve_draw` step: Q4c is a `fn_sketch` (picks). The sheet shows its usual lines-and-picks; `sys_solve` lines as in `1s-sys-1`.

### New for the app

Nothing new. Every template and argument exists. New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. 1.a in four questions** (f′(x), then one condition per question), so each translation is one step. **Default: yes.**
- **Q2. Two paper parts** (the function with a, b, c; then f(x) = x³ − 3x + 2). **Default: yes.**
- **Q3. 4.b in two questions** (3 + 2 cases), the board's limit of 5 plan cards. **Default: yes.**
- **Q4. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-12: parallel batch: nothing new, defaults used.

## Decisions

- 2026-12-12, defaults used (parallel batch): 1.a in four, two paper parts, 4.b in two, words `reviewed: false`.
- 2026-12-12, at build: **3.a in two questions** (`sf3Q3a1` f″(x) by `fn_derivative` with `derivative: "f''"`, as `xp2B3a1`; `sf3Q3a2` the inflection by `analysis_small`, which reads f″ as given). 19 questions.
- 2026-12-12, at build: 2.b's first question asks f′(x) «comme un produit» (target 3(x − 1)(x + 1)), so the sign is read in the table step.
- The help reuses our own app's ladders where the step is the same (levels 1–2, the three kinds and the prepared questions: `3s-stsi-etude-ex4` for 1.a, `1s-sys-1` for 1.b, `3s-stsi-derivee-ex1` for 2.a, 2.b, 3.a (f″) and 3.c (tangent), `4s-derivabilite-ex3` for the inflection, `3s-etude-ex3` for 3.b, 3.c (position), 4.a, 4.b, 4.c); every «method» level (62) is ours. Prepared questions that named a slip this exercise does not carry keep their words and lose the link.
- Builder scripts: `sf3/` in the shared notes folder (`python3 gen_ex.py && python3 gen_trips.py && python3 gen_help.py`).

## Tutor notes

- **sf3Q1a1** (f′(x) = 3ax² + b with the letters): picture `FunctionPlot` of a model cubic g(x) = x³ − 12x: the letters are fixed numbers, the method of a polynomial does not change. Slips: a letter derived as if it were x, c kept in f′, the exponent kept (3ax³).
- **sf3Q1a2** (y-axis at 2 ⇒ c = 2): picture `FunctionPlot` of a model with its point on the y-axis: on that axis x = 0, so the condition is f(0) = 2. Slips: the axes swapped (f(2) = 0), a and b kept in f(0).
- **sf3Q1a3** (B(−1, 4) ∈ 𝒞 ⇒ −a − b + c = 4): picture `FunctionPlot` of a model with a marked point: the abscissa goes into f, the ordinate comes out. Slips: coordinates swapped, (−1)³ taken positive.
- **sf3Q1a4** (horizontal tangent at 1 ⇒ 3a + b = 0): picture `FunctionPlot` of a model with a flat tangent at a top (`markers` hline + point): horizontal tangent ⇔ f′(x₀) = 0. Slips: f(1) = 0 instead of f′(1) = 0, the 3 of 3a dropped.
- **sf3Q1b** (the system ⇒ a = 1, b = −3, c = 2): no curve; write the three equations one under the other, replace c = 2, then subtract to remove b. Slips: a sign lost when moving 2, the minus of −a − b dropped, b written without its sign in f(x), c forgotten in f(x).
- **sf3Q2a1 / sf3Q2a2** (limits at −∞ and +∞): picture `FunctionPlot` of a model cubic showing both ends; forme indéterminée (−∞) + (+∞), factorise by x³, the bracket → 1. Slips: the FI taken as a value, the wrong sign of x³ at −∞, a horizontal asymptote announced.
- **sf3Q2b1** (f′(x) = 3(x − 1)(x + 1)): picture `FunctionPlot` of f′ (a parabola) with its two roots. The line starts from the derivative written term by term (3x² − 3·1); the factor 3 then x² − 1 = (x − 1)(x + 1). Slips: the constant 2 kept, −3x derived as −3x, the exponent kept.
- **sf3Q2b2** (table, max f(−1) = 4, min f(1) = 0): picture `FunctionPlot` of a model cubic with its two tops (hlines at the tops). Slips: (−1)³ taken positive, −3 × (−1) taken negative, the extrema given as their abscissas.
- **sf3Q3a1** (f″(x) = 6x): picture `FunctionPlot` of f′ and its slope; f″ is the derivative of f′, the constant −3 goes. Slips: f derived again instead of f′, the constant kept (6x − 3).
- **sf3Q3a2** (inflection I(0, 2)): picture `FunctionPlot` of g(x) = x³ − 12x around 0 (its own extras frame): the curve changes its bending where f″ changes sign. Slips: f″(0) = 0 alone taken as enough, f′(0) = 0 used.
- **sf3Q3b** (I(0, 2) centre): picture `FunctionPlot` of a model cubic with its centre (a half-turn around the inflection point); f(−x) + f(x) = 4 = 2 × 2. Slips: the point being on the curve taken as proof, (−x)³ or −3(−x) with a sign error, an axis of symmetry announced.
- **sf3Q3c1** (T : y = −3x + 2): picture `TangentSlope` or `FunctionPlot` of a model with its tangent at the inflection point; y = f′(0)(x − 0) + f(0). Slips: the value and the slope swapped, the sign of f(0).
- **sf3Q3c2** (position: f(x) − (−3x + 2) = x³): picture `FunctionPlot` of a model crossing its tangent at the inflection point: below before, above after. Slips: the minus before the bracket applied to one term only, x³ taken always positive.
- **sf3Q4a1 / sf3Q4a2** (the two factored forms): no curve needed; develop the square first, then the product; f(x) − 4 = x³ − 3x − 2. Slips: the double product forgotten in (x ∓ 1)², the 4 added instead of subtracted, the shift forgotten (f(x) instead of f(x) − 4).
- **sf3Q4b1** (m < 0: 1, m = 0: 2, 0 < m < 4: 3): picture `FunctionPlot` of f with horizontal lines y = 0 and y = 4 (its extras frame) and a moving y = m; at m = 0 the line touches the min (1, 0) and cuts at −2 (f(x) = (x − 1)²(x + 2)). Slips: a top counted twice, no solution below the minimum (the infinite branches forgotten).
- **sf3Q4b2** (m = 4: 2, m > 4: 1, then the whole discussion): same picture with y = 4 touching (−1, 4) and cutting at 2 (f(x) − 4 = (x + 1)²(x − 2)). Slips: the same, at the maximum.
- **sf3Q4c** (T and 𝒞): picture `FunctionPlot` of f with the points (−2, 0), (−1, 4), I(0, 2), (1, 0), (2, 4) (its extras frame) and the line T; no asymptote, symmetric about I, crosses T at I. Slips: the line y = 4 taken as an asymptote, a vertical axis of symmetry.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
