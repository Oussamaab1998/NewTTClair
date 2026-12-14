# 3s-etude-ex2

- Chapters: `3s-m.etude-de-fonctions`, `3s-se.etude-de-fonctions` (shared, no `section` line)
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH07_ETUDE_DE_FONCTIONS.md#exercice-2` (engine check `docs/exercises/3se/check_t1_ch07.py`: all 28084 checks passed, 2026-12-12)
- Models in the app: `3s-nombre-derive-ex5` (same function family: domain, axis, half-tangents, derivative), `3s-se-asymptotes-ex2` (limits at ±∞, conjugate, oblique asymptote and position), `3s-etude-ex3` / `3s-etude-ex4` (identity check, equation, table, sketch), `1s-eq-3` (|x + c| ≥ r), `1s-aff-2` (a value on a line)
- Stage: 3 passed (`npm run check:exercise -- 3s-etude-ex2 --stage 3 --fast`), waits for registration and stage 4
- Generator: side-session notes `et2/` (gen_ex.py, gen_help.py, gen_trips.py; q1/q2/q4/q5/q7 = questions, h_rest = help)

## Stage 0: the plan

### The exercise, in French

Le plan est muni d'un repère orthonormé (O, i, j). On considère le cercle Γ de centre Ω(−1, 0) et de rayon 3, et pour tout réel x le point M(x, 0) de l'axe des abscisses. Lorsque M est extérieur à Γ, on note T un point de Γ tel que la droite (MT) soit tangente à Γ en T. Lorsque M est sur Γ, on pose T = M. On s'intéresse à la longueur MT.

1. a) Montrer que M est sur Γ ou extérieur à Γ si et seulement si x ∈ ]−∞, −4] ∪ [2, +∞[. b) Montrer que, dans ce cas, MT = √(x² + 2x − 8).

On note f(x) = √(x² + 2x − 8) et 𝒞 sa courbe.

2. a) D_f. b) Δ : x = −1 axe de symétrie de 𝒞 ; interprétation.
3. a) Dérivabilité à droite en 2, interprétation. b) Comportement de 𝒞 en −4.
4. a) f′(x) sur ]2, +∞[ et ]−∞, −4[. b) Limites en ±∞, tableau de variation.
5. a) x² + 2x − 8 = (x + 1)² − 9. b) f(x) − (x + 1) = −9 / (f(x) + x + 1) pour x ≥ 2. c) D : y = x + 1 asymptote en +∞, position sur [2, +∞[. d) Asymptote D′ en −∞ ; MT et ΩM quand M est très loin.
6. Tracer Γ, D, D′, 𝒞.
7. Les points M tels que MT = 4 ; ΩM.

### The questions on the board (18, all «available», none «Bientôt»)

| id | paper | asks | uses | board (template) |
|---|---|---|---|---|
| et2Q1a | 1.a | M on/outside Γ ⟺ x ∈ ]−∞, −4] ∪ [2, +∞[ | — | `abs_solve` \|x + 1\| ≥ 3 (centre −1, radius 3) |
| et2Q1b | 1.b | MT = √(x² + 2x − 8) | r_outside | `fn_rewrite` ref √((x − (−1))² − 3²) |
| et2Q2a | 2.a | D_f | r_mt | `fn_equiv` (set) |
| et2Q2b | 2.b | axis x = −1 + interpretation | r_df | `fn_rewrite` f(−2 − x) |
| et2Q3a | 3.a | not derivable at 2⁺, vertical half-tangent | — | `fn_limit_lines` rate at 2⁺ → +∞ |
| et2Q3b | 3.b | same at −4⁻ | r_axis | `fn_limit_lines` rate at −4⁻ → −∞ |
| et2Q4a | 4.a | f′(x) = (x + 1)/√(x² + 2x − 8) | — | `fn_derivative` (judged on ]2, +∞[) |
| et2Q4b1 | 4.b | lim +∞ = +∞ | — | `fn_limit_lines` |
| et2Q4b2 | 4.b | lim −∞ = +∞ | — | `fn_limit_lines` (x² factored out) |
| et2Q4b3 | 4.b | table | r_deriv, r_lim_p, r_lim_m | `fn_variation` |
| et2Q5a | 5.a | (x + 1)² − 9 | — | `fn_rewrite` |
| et2Q5b | 5.b | conjugate, x ≥ 2 | r_canon | `fn_rewrite` on [2, +∞[ |
| et2Q5c | 5.c | D asymptote + position (below) | r_conj, r_lim_p | `fn_limit_lines` + position pick |
| et2Q5d1 | 5.d | D′ : y = −x − 1 | r_axis, r_asym_p, r_lim_m | `fn_limit_lines` at −∞ + symmetry pick |
| et2Q5d2 | 5.d | MT − ΩM → 0 | r_conj, r_asym_p | `fn_limit_lines` of √(x² + 2x − 8) − \|x + 1\| at +∞ |
| et2Q6 | 6 | sketch | r_df, r_axis, r_half2, r_halfm4, r_table, r_asym_p, r_pos, r_asym_m | `fn_sketch` |
| et2Q7a | 7 | MT = 4 ⟺ x = 4 or x = −6 | r_mt, r_df | `fn_equiv` (set) |
| et2Q7b | 7 | ΩM = 5 | r_mt4 | `fn_value` g(x) = \|x + 1\| at 4 |

### The numbers (engine, never typed by hand)

D_f = ]−∞, −4] ∪ [2, +∞[ ; f(−2 − x) = f(x) ; rate (f(x) − f(2))/(x − 2) → +∞ at 2⁺, (f(x) − f(−4))/(x + 4) → −∞ at −4⁻ ; f′(x) = (x + 1)/√(x² + 2x − 8) ; lim ±∞ f = +∞ ; f(x) − (x + 1) = −9/(f(x) + x + 1) < 0 on [2, +∞[ ; f(x) − (−x − 1) → 0 at −∞ ; MT = 4 ⟺ x ∈ {−6, 4} ; ΩM = |4 + 1| = |−6 + 1| = 5. Checked by the board templates (stage 1 «it loads») and by `check_t1_ch07.py` (28084 checks).

### What is new for the app

Nothing: only existing templates, components and skills.

### Owner's answer

parallel batch: nothing new, defaults used (2026-12-12).

## Decisions (deviations from the paper)

- 4.b split in three (4b1, 4b2, 4b3), 5.d in two (5d1, 5d2), 7 in two (7a, 7b); 5.c kept as one question (asymptote line, then the position as a pick).
- 4.a: the board judges the derivative on ]2, +∞[ (the template takes one interval); the text and the copy cover both intervals.
- 2.b: the geometric interpretation (M and M′ symmetric about Ω give the same MT) is in the conclusion card and the model copy.
- 5.d (second part): judged as the limit of √(x² + 2x − 8) − |x + 1| at +∞ (= MT − ΩM); −∞ is said by symmetry in words.
- 6: `FunctionPlot` draws only 𝒞 (one curve); Γ, D and D′ are named in the picks, the skeleton and the copy.
- 7b: `fn_value` of g(x) = |x + 1| at 4; the second point (−6) is in the conclusion pick.

## Tutor notes

- **et2Q1a** (|x + 1| ≥ 3): help pictures `FunctionPlot` of |x − 7| with the line y = 9 (reading as a distance; the curve is above the line on both sides). Slips: centre sign (|x − 1|), inside/outside swapped (≤ instead of ≥), open brackets at −4 and 2.
- **et2Q1b** (MT by Pythagore): picture `FunctionPlot` of h(x) = √(x² − 10x + 21), the tangent length from N(x, 0) to the circle of centre K(5, 0) and radius 2. Slips: hypotenuse taken as MT (MT² = ΩM² + ΩT²), lengths subtracted without squares, (x + 1)² = x² + 1, the formula claimed for all x or one side only.
- **et2Q2a** (D_f): pictures `FunctionPlot` of x² − 6x (positive outside its roots) and of √(x² − 6x) (it exists only there). Slips: the sign between the roots, a strict inequality, the root sign.
- **et2Q2b** (axis x = −1): pictures `FunctionPlot` of x² − 6x and √(x² − 6x) (axis x = 3); the interpretation is M and M′ symmetric about Ω. Slips: f(−x) (axis (Oy)), f(x + 2).
- **et2Q3a / et2Q3b** (vertical half-tangents): picture `FunctionPlot` of √(x² − 6x) near the ends of its domain, the secant getting steep. Slips: «f(2) = 0 so derivable», the limit read as an asymptote, the wrong side at −4.
- **et2Q4a** (f′): pictures `TangentSlope` on √(x² − 6x) and `FunctionPlot` of x² − 6x (u′/(2√u)). Slips: the 2 kept, u′ forgotten.
- **et2Q4b1 / et2Q4b2** (limits at ±∞): picture `FunctionPlot` of √(x² − 6x + 18) far away (no horizontal line); words say «MT grows without end». Slips: a forme indéterminée seen at +∞, a negative limit for a root, a horizontal asymptote from an infinite limit.
- **et2Q4b3** (table): pictures `FunctionPlot` of g(x) = √(x² − 4) and of its derivative x/√(x² − 4) (below zero on the left, above on the right, nothing between −2 and 2). Slips: sign read from the root, a sign change at −1, the gap filled, +∞ at 2.
- **et2Q5a** ((x + 1)² − 9): picture `TangentSlope` on x³ − 6x² + 10x − 3 (model of `3s-etude-ex3`; an identity checked on a number). Slips: (x + 1)² = x² + 1, «a square minus a number is always positive».
- **et2Q5b** (conjugate): pictures `FunctionPlot` of √(x² − 6x + 18) − (x − 3) and √(x² − 6x + 18) + x − 3. Slips: a sum of squares from the conjugate, the identity claimed on all ℝ.
- **et2Q5c** (D asymptote, below): extra `FunctionPlot` of f(x) − (x + 1) on [2, 30] (negative, tending to 0). Slips: the limit of the numerator (−9), above/below swapped, position read from the limit.
- **et2Q5d1** (D′): extra `FunctionPlot` of f(x) + x + 1 on [−30, −4]. Slips: same slips at −∞, D′ as the image of D by O instead of Δ.
- **et2Q5d2** (MT − ΩM → 0): extra `FunctionPlot` of √(x² + 2x − 8) − |x + 1| on [2, 30]. Slips: MT tends to the radius 3, MT = ΩM exactly.
- **et2Q6** (sketch): extra `FunctionPlot` of f on [−10, 8] with points at −4, 2, 4, −6; help pictures `FunctionPlot` of g(x) = √(x² − 4) (axis (Oy), asymptotes y = ±x, vertical tangents at ±2). Slips: a vertical asymptote x = −1 in the gap, one asymptote only, the two branches joined, both branches going up.
- **et2Q7a** (MT = 4): help picture `FunctionPlot` of √(x² − 9) with the line y = 4 (two crossing points ±5). Slips: only one side squared (= 4), one point only, the roots' signs.
- **et2Q7b** (ΩM = 5): help picture `FunctionPlot` of |x − 5| with N(9, 0) and N(1, 0). Slips: |x − 1|, ΩM = MT + ΩT, a negative distance, ΩM = the radius.

## Open questions

Word choices I was unsure of (all `reviewed: false`):
- «نربّعو» for «on élève au carré».
- «تطوال» for «devient plus longue» (the tangent MT).
- «مقسوم على زوز» / «فراغ» for the table «coupé en deux, avec un vide».
- «عموديًا» (with tanwīn) for «verticalement».
- «يلصق» (kept from `3s-se-asymptotes-ex2`) for «se colle à».

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
