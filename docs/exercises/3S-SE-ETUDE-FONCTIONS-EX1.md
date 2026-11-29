# 3s-se-etude-fonctions-ex1

- Chapter: `3s-se.etude-de-fonctions` (Exemples d'étude de fonctions, year 3s, sciences-experimentales)
- Subject: analysis
- Source: our own exercise, «Exercice 1 — Étude d'une fonction x ↦ (ax² + bx + c)/(dx + e)», `docs/exercises/3se/T1_CH07_ETUDE_DE_FONCTIONS.md` (values checked by `check_t1_ch07.py`: «all 17267 checks passed», 2026-11-29)
- Model in the app: bac2022c-ex4, 4s-m-ln-ex1, 4s-m-exp-ex1 (structure and wording style)
- Question id prefix: `ef1`
- Stage: 4 «Ready» (2026-11-29): registered by the coordinator, play test 24/24, TUTOR_NOTES added; waits for the simulator (stage 5)

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie par f(x) = (x² + 2x + 5)/(x + 1). On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).

1. a) Déterminer l'ensemble de définition D_f de f. b) Déterminer les réels a, b et c tels que, pour tout x de D_f : f(x) = ax + b + c/(x + 1).
2. a) Calculer les limites de f en −∞, en +∞, à gauche en −1 et à droite en −1. b) Montrer que 𝒞 admet une asymptote verticale, et une asymptote oblique D au voisinage de +∞ et de −∞. Donner leurs équations. c) Étudier la position relative de 𝒞 et de D.
3. a) Montrer que pour tout x de D_f : f'(x) = (x − 1)(x + 3)/(x + 1)². b) Dresser le tableau de variation de f et préciser ses extrema locaux.
4. Montrer que le point I(−1, 0) est un centre de symétrie de 𝒞.
5. a) Déterminer les points de 𝒞 en lesquels la tangente est parallèle à la droite Δ : y = −3x. b) Donner une équation de chacune de ces tangentes, puis vérifier qu'elles sont symétriques l'une de l'autre par rapport à I.
6. Tracer les asymptotes, les tangentes du 5. et la courbe 𝒞.
7. a) Discuter graphiquement, suivant m, le nombre de solutions de f(x) = m. b) Le retrouver par le calcul.

No `statement` text before 1 except the function: the paper has one part whose `intro` pins f (rule 1) and 𝒞.

### The questions (17 on the board, Q7 «bientôt»)

Every graph below was built by the engine on 2026-11-29 (`buildGraphFor`, scratch script): each builds, and its sample right lines are credited.

| id | label | template and args (F = `(x^2+2x+5)/(x+1)`) | uses |
|---|---|---|---|
| ef1Q1a | 1.a | `fn_equiv` start `x+1=0`, goal `x=-1`; picks: rewrite («f(x) existe ⇔ x + 1 ≠ 0»), conclude (D_f = ℝ ∖ {−1}) | — |
| ef1Q1b | 1.b | `fn_rewrite` ref F, target `x+1+4/(x+1)`, exclude −1; picks idea (on met tout sur (x + 1)), conclude (a = 1, b = 1, c = 4) | 1.a |
| ef1Q2a1 | 2.a | `fn_limit_lines` at −∞, value −∞, goals [`x+1+4/(x+1)`] (∞/∞ in F, read term by term after 1.b) | 1.b |
| ef1Q2a2 | 2.a | same at +∞, value +∞ | 1.b |
| ef1Q2a3 | 2.a | `fn_limit_lines` at −1 left, value −∞ (no FI: rewrite pick «4 / 0⁻») | 1.a |
| ef1Q2a4 | 2.a | at −1 right, value +∞ | 1.a |
| ef1Q2b1 | 2.b | `fn_limit_lines` body `f(x)-(x+1)`, at +∞, value 0, given, goals [`4/(x+1)`]; interpret pick: x = −1 asymptote verticale (2.a) and D : y = x + 1 asymptote oblique | 1.b, 2.a |
| ef1Q2b2 | 2.b | same at −∞ | 1.b |
| ef1Q2c1 | 2.c | `fn_relation` lhs `f(x)-(x+1)` > 0 on ]−1, +∞[, rewriteGoals [`4/(x+1)`]; conclude: 𝒞 au-dessus de D | 2.b |
| ef1Q2c2 | 2.c | same, < 0 on ]−∞, −1[; conclude: 𝒞 au-dessous de D | 2.b |
| ef1Q3a | 3.a | `fn_derivative` target `(x-1)(x+3)/(x+1)^2`, goals [`1-4/(x+1)^2`], inner `1` of `x+1`, exclude −1; pick rule (quotient, or the form of 1.b) | 1.b |
| ef1Q3b | 3.b | `fn_variation` at 1, top f(1) = 4; picks sign (signe du trinôme (x − 1)(x + 3)), ends (the four limits of 2.a), table (with f(−3) = −4 and the double bar at −1) | 2.a, 3.a |
| ef1Q4 | 4 | `fn_rewrite` ref f(−2 − x) written out, target `-(x+1)-4/(x+1)`; picks idea (2(−1) − x ∈ D_f, compute f(−2 − x)), conclude (= −f(x) = 2 × 0 − f(x)) | 1.b |
| ef1Q5a | 5.a | `fn_equiv` start `1-4/(x+1)^2=-3`, goals [`(x+1)^2=1`, `x(x+2)=0`]; picks rewrite (parallèle ⇔ même coefficient directeur, f′(x) = −3), conclude (A(0, 5), B(−2, −5)) | 3.a |
| ef1Q5b1 | 5.b | `fn_tangent` at 0, target `-3x+5` (parallel pick) | 5.a |
| ef1Q5b2 | 5.b | `fn_tangent` at −2, target `-3x-11`; closing pick: milieu de [AB] = I, tangents symmetric about I | 5.a, 4 |
| ef1Q6 | 6 | `fn_sketch` (no top: picks asymptote, symmetry, curve) | all |
| (7) | 7 | status «soon»: no template discusses a parameter m (see Open questions) | — |

### The numbers (engine)

`values`: `fnAt` on `expr:(x^2+2x+5)/(x+1)` at 1, −3, 0, −2 (4, −4, 5, −5); f′ at 0 and −2 (−3) from `expr:(x-1)(x+3)/(x+1)^2`. Limits and forms are judged by the templates (`fn_limit_lines` confirms each value). Nothing typed by hand. The source's values agree with the engine (no typo found).

### Steps and help

Each question: the template's 3 to 5 plan cards, the lines or picks above, read token, recipe, method card, skeleton, two similar questions (same and twist, each with its own engine-built graph). Help: 3 levels + 3 prepared questions on every line and pick step; glossary ≥ 3.

### Clear for a medium student (D113)

- f is pinned in the part's intro (`math`), so it is on every step.
- Limits at ±∞: the fact first, «x + 1 → ±∞ and 4/(x + 1) → 0», in a small «terme | limite» table at level 1; the form ∞/∞ written as math; transform (1.b's form) first, then read.
- At −1: the fact «x + 1 → 0⁻ (or 0⁺), 4 stays 4», the sign of the denominator decides. Picture: the curve near x = −1 (level 2 `figure`).
- Asymptote oblique and position: the fact «f(x) − (x + 1) = 4/(x + 1)», its sign decides the position.
- Variation: the sign of (x − 1)(x + 3), (x + 1)² > 0.
- Symmetry: «2a − x» with a = −1 is −2 − x, then f(−2 − x) = −f(x).

### New for the app

Nothing. Parallel batch: nothing new, defaults used.

## The owner's answer

Parallel batch (2026-11-29): nothing new, defaults used. Q7 waits as «bientôt» (default) until the owner decides.

## Decisions

- 2.b's vertical asymptote is concluded in the interpret pick of ef1Q2b1, from the limits at −1 of 2.a (no template reads «limite infinie ⇒ asymptote verticale» on its own).
- 4 uses `fn_rewrite` (f(−2 − x) written down to −(x + 1) − 4/(x + 1)): `fn_relation` refuses «=».
- 5.a's ⇔ chain ends at x(x + 2) = 0 (the engine has no «ou»); the conclude pick says x = 0 ou x = −2.
- 3.b has one top line (f(1) = 4); f(−3) = −4 is in the table cards as an engine value.

## Open questions (for the owner, each with a default)

1. Question 7 (the number of solutions of f(x) = m, by the curve then by the discriminant m² − 16): it needs a new template (a parameter m). Default: shown «bientôt», not built.

## Tutor notes

For `TUTOR_NOTES['3s-se-etude-fonctions-ex1']` in `src/ai/packs/notes.ts` (stage 4, written when it is this exercise's turn; all `hybridOnly: true`). f(x) = (x² + 2x + 5)/(x + 1) = x + 1 + 4/(x + 1) on ℝ ∖ {−1}.

- **ef1Q1a** (domain, fn_equiv): pick «x + 1 ≠ 0», one ⇔ line x + 1 = 0 ⇔ x = −1, pick D_f = ]−∞, −1[ ∪ ]−1, +∞[. Confusions: numerator ≠ 0 (domain_numerator), «x + 1 > 0» (domain_sqrt_rule), D_f = {−1} (domain_inverted). Picture: FunctionPlot of f with a gap at x = −1 (domain [−6, 4]). Never first: the value −1.
- **ef1Q1b** (fn_rewrite): idea pick (same denominator, compare numerators), lines down to x + 1 + 4/(x + 1) (x² + 2x + 5 = (x + 1)² + 4), pick a = 1, b = 1, c = 4. Confusions: a, b, c read off the numerator (coefficients_read_off), c = −4 (remainder_sign), one value of x only (one_equation_three_unknowns). Picture: FunctionPlot of f with the line y = x + 1 (shows «droite + petite fraction»).
- **ef1Q2a1 / ef1Q2a2** (lim at −∞ / +∞, fn_limit_lines with goal x + 1 + 4/(x + 1)): ∞/∞ in the fraction; term by term x + 1 → ∓∞… → ±∞, 4/(x + 1) → 0; result −∞ at −∞, +∞ at +∞; interpret pick: no horizontal asymptote. Confusions: 1 (fi_as_one), the opposite sign (dominant_sign). Picture: FunctionPlot of f on [−10, 8] showing both ends; LimitExplorer at ±∞ for «Explique autrement».
- **ef1Q2a3 / ef1Q2a4** (lim at −1⁻ / −1⁺): pick numerator → 4, denominator → 0⁻ / 0⁺; one lim line, −∞ / +∞; interpret: the curve goes down / up along x = −1. Confusions: 0/0 (not_indeterminate), side swapped (side_sign, pole_side), the curve crossing x = −1 (curve_crosses_pole). Picture: LimitExplorer at −1 with the side, or FunctionPlot near −1 (domain [−3, 1]).
- **ef1Q2b1 / ef1Q2b2** (oblique asymptote at +∞ / −∞, body f(x) − (x + 1), goal 4/(x + 1), value 0): interpret pick in 2b1 names both x = −1 (vertical, from 2.a's limits at −1) and D : y = x + 1; 2b2 only D at −∞. Confusions: y = 0 horizontal (interpretation_misplaced), y = x (oblique_constant_dropped), the curve meeting D (curve_meets_asymptote). Picture: FunctionPlot of f together with y = x + 1 and x = −1.
- **ef1Q2c1 / ef1Q2c2** (position, fn_relation f(x) − (x + 1) > 0 on ]−1, +∞[ / < 0 on ]−∞, −1[): rewrite to 4/(x + 1), sign of x + 1, pick above / below. Confusions: above and below swapped (position_reversed), a crossing point (curve_meets_asymptote). Picture: FunctionPlot of f and D, one branch above, the other below.
- **ef1Q3a** (fn_derivative, quotient rule, u = x² + 2x + 5, v = x + 1, v′ = 1; also 1 − 4/(x + 1)² from 1.b): target (x − 1)(x + 3)/(x + 1)². Confusions: u′/v′ (derivative_apart), denominator not squared (den_not_squared), uv′ − u′v (quotient_sign). Picture: TangentSlope or SecantToTangent on f at a point of the right branch to show what f′ measures.
- **ef1Q3b** (fn_variation, top f(1) = 4): sign of (x − 1)(x + 3) since (x + 1)² > 0; ends from 2.a; table with double bar at −1, max −4 at −3, min 4 at 1 (max < min: two branches). Confusions: f′ > 0 from the squared denominator (sign_from_denominator), trinomial sign inverted, f(−1) given a value (value_at_pole), «no minimum because 4 > −4» (local_extrema_compare). Picture: VariationTableBuilder / VariationGrid, then FunctionPlot of f with the points (−3, −4) and (1, 4).
- **ef1Q4** (centre I(−1, 0), fn_rewrite of f(−2 − x) down to −(x + 1) − 4/(x + 1)): idea pick «2a − x = −2 − x ∈ D_f, compare with 2 × 0 − f(x)», conclude pick. Confusions: «f is odd» (center_as_origin), an axis x = −1 (center_axis_confused). Picture: FoldSymmetry (point symmetry about I) or FunctionPlot of f with I marked; I is where the asymptotes meet.
- **ef1Q5a** (fn_equiv from f′(x) = −3 to 4x² + 8x = 0 and x(x + 2) = 0): pick «parallel ⇔ f′(x) = −3», chain of ⇔, pick A(0, 5) and B(−2, −5). Confusions: f(x) = −3x (parallel_as_intersection), f′(x) = 1/3 (parallel_as_perpendicular), only x = 0 (product_zero_one_root), points with ordinate 0 (point_ordinate_missing). Picture: TangentSlope on f with Δ : y = −3x, sliding to the two points.
- **ef1Q5b1 / ef1Q5b2** (fn_tangent at 0 / −2): slope −3, value 5 / −5, T_A : y = −3x + 5, T_B : y = −3x − 11; 5b1 has the «parallel to Δ» pick, 5b2 the closing pick «milieu de [AB] = I, T_B is the image of T_A». Confusions: sign in x − a (tangent_sign), T_A = Δ (parallel_as_same_line), symmetry from equal slopes alone (symmetry_by_slope_only). Picture: FunctionPlot of f with both tangents and I (PointOnCurve at A and B).
- **ef1Q6** (fn_sketch, all picks): asymptotes x = −1 and D, symmetry about I, the curve (right branch down to (1, 4) then up above D; left branch by symmetry); ends with a FunctionPlot of f marking A, B, (1, 4), (−3, −4). Confusions: one asymptote only (vertical_asymptote_forgotten), crossing the x-axis (curve_cuts_x_axis: x² + 2x + 5 has no root), one stroke through x = −1 (curve_crosses_pole). Picture: FunctionPlot of f with D, x = −1, T_A, T_B.
- **Q7** is «bientôt»: no note.

## How it was built (for stage 4 fixes)

The four JSON files are generated by a script (one Python module per question group), not edited by hand: `ef1-generator/` in this batch's shared notes folder (`gen.py` writes the exercise, its misconceptions, the maps and the help; `lib.py` holds the shared words). Edit there and rerun `python3 gen.py`, then `npm run check:exercise -- 3s-se-etude-fonctions-ex1 --stage 3 --fast`. The own help test: `npx jest src/content/help/3s-se-etude-fonctions-ex1.test.ts` (3 tests, green 2026-11-29).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
