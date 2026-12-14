# 4sab-int-5

- Chapters: `4s-m.integrales` and `4s-se.integrales` (Intégrales, year 4s, Maths and Sciences exp.)
- Subject: analysis
- Source: our own exercise, «Exercice 5» of `docs/exercises/4s/4s-analyse-b/INTEGRALES.md` (values checked by `check_integrales.py`)
- Model in the app: `4s-primitives-ex1` (pack C pilot, the same generator shape)
- Stage: 4, «Ready» (2026-12-11). Pilot of pack D, ordered by the coordinator; the screen of 3.b (`comp.AreaUnderCurve`) approved by the owner, mockup A «Les quatre bords» with B's tap-to-hatch as a mode, 2026-12-11.
- Generator (outside the repo): the session notes folder, `area-int5/` (`./run.sh <stage>` regenerates the four content files and runs the check).

## Séries and devoirs read first (never copied)

Read on 2026-12-11 for 4ème Maths and Sciences exp., to see what Tunisian classes ask on integrals. Nothing was copied; the exercise is our own.

| Where | What | Class | What it asks |
|---|---|---|---|
| sigmaths.net | Série «Thème : Intégrale», 2015-16 | 4ème Maths | plain integrals (powers, sin, rational, x·sin x), integration by parts and its proof, F(x) = ∫ f with a sin x bound, area between a curve and the axis, position of two curves then the area between them, volume |
| sigmaths.net | Série, 2016-17 | 4ème Maths | by parts for the area between a curve and its inverse, a function defined by an integral, Iₙ = ∫(1 − x²)ⁿ by parts |
| bac.mourajaa.com | Série «Intégrales» | 4ème Maths | QCM/vrai-faux on sign and order, functions defined by an integral, «hachurer» two domains then their areas in u.a., unit 2 cm and an area between x = 1 and x = 2 |
| bac.mourajaa.com | «Calcul intégral», 2014-15 (and 2016-17) | 4ème Maths | x√(x² + 1), cos⁴, by parts, a hatched area, an area in cm² with unit 2 cm, volume in cm³, sequences with an encadrement |
| bac.mourajaa.com | Série «Intégrales», 2019-20 | 4ème Maths et Sc. exp. | F(x) = ∫ₓ²ˣ f with 0 ≤ f(t) ≤ f(x), sequences of integrals |
| sigmaths.net | Devoir de synthèse n°2, 2010-11 | 4ème Sc. exp. | QCM on the sign of ∫ read on a graph, ∫(1 − x)ⁿeˣ with an encadrement, area A(α) and its limit, volume |
| devoir.tn (search snippet only, not opened) | séries 2014-15 and 2017-18 | 4ème Sc. exp. | functions defined by an integral, a recurrence on Iₙ, x·cos 2x by parts |

What we took from them: areas are mostly in u.a., and in cm² with a graphic unit of 2 cm now and then (our 3.b); «étudier la position» comes before the area between two curves (our 3.a then 3.b). The valeur moyenne (our 4) is in the programme (Maths and Sc. exp.) but was not met in the séries opened.

## The exercise (as printed)

1. Calculer A = ∫₀² (3x² − 2x + 1) dx ; B = ∫₀¹ 2x/(x² + 1)² dx ; C = ∫₀⁴ √(2x + 1) dx ; D = ∫₀^{π/2} sin x cos²x dx.
2. À l'aide d'une intégration par parties, calculer K = ∫₀^{π/2} x cos x dx et L = ∫₀^{π} x sin x dx.
3. Repère orthonormé d'unité graphique 2 cm ; 𝒫 : y = −x² + 3x, D : y = x.
   a) Abscisses des points d'intersection de 𝒫 et D, position de 𝒫 par rapport à D entre ces points.
   b) L'aire 𝒜 en cm² de la partie limitée par 𝒫 et D.
4. La valeur moyenne de sinus sur [0, π].

## The questions on the board

Every value is the engine's (the template checks F′ = f, the value exactly, the area region by `aboveOn` and the schema).

| Question | Template | Steps (plan cards, then picks off the plan) | Engine values |
|---|---|---|---|
| i51a-i51d (1.a-1.d) | `int_value` | form (pick), primitive (line), value (line), conclude (pick) | 6, 1/2, 26/3, 1/3 |
| i52a, i52b (2.a, 2.b) | `int_parts` | choice (pick before the plan), du, v, boundary, rest, result (lines), conclusion (pick after the result) | π/2 − 1, π |
| i53a (3.a) | `fn_equiv` (`set: true`) | rewrite (pick), solve (one chain of ⇔ to S = {0 ; 2}), the position (pick) | S = {0 ; 2} |
| i53b (3.b) | `int_value` + `region` + `area` | region (a line from **AreaUnderCurve**: haut = 𝒫, bas = D, x = 0..2), form (pick), primitive, value, area (lines), conclusion (pick after the area) | I = 4/3 u.a., 𝒜 = 16/3 cm² |
| i54 (4) | `int_bounds` `ask: mean` | a primitive of sin (pick), the mean (line), conclude (pick) | 2/π |

Slips named on the board (`mut.`): i5_bounds_swapped (F(0) − F(2)), i5_derive_instead, i5_power_no_divide, i5_sign_inverse, i5_inner_factor, i5_cos_sign, i5_cos_primitive_sign, i5_unit_side (I × 2). Pick mistakes: i5_integral_function, i5_product_primitive, i5_ipp_wrong_choice, i5_ipp_sign, i5_divide_by_x, i5_axis_not_line, i5_position_sign, i5_area_order, i5_area_one_curve, i5_unit_forgot, i5_mean_no_divide, i5_mean_endpoints.

## Decisions

- **Five plan cards at most** (schema): `int_parts` has seven cards and 3.b six, so the choice of u and v′ and the conclusions of 2.a, 2.b and 3.b are picks off the plan (ids `p_choice`, `p_conclude`, after `plan` / the last line card). Every line card stays on the plan. Their help ladders are keyed by the pick id.
- **Question 4 needs three plan cards**: `int_bounds` `ask: mean` has only mean and conclude, so a pick on the card key `integrate1` («une primitive de sin») comes first.
- **Integral names**: the paper's A, B, C, D are kept as `name` (labels only); his value lines start «F(b) − F(a) = …». 3.b's integral is I.
- **The similar questions of 3.b have no region step**: their statement says which curve is on top, and he writes the integral and the area. The similar-question review has no area judge (it was built for the step only), and typing «haut=…» on the keypad would be no exercise.
- **The similar questions of 2.a, 2.b name their integral J**: an `int_parts` result left unnamed (label I) is not credited as «I = …» in a similar question (shared code, `reviewLine`), see «Open questions».
- `\mathcal` and `\mu` are refused by the formula check: 𝒫, 𝒜 and μ are written as Unicode letters in math.

## Open questions (for the coordinator)

- Shared code: in a similar question, an `int_parts` (or `int_value`) result with no `name` cannot be written «I = …» (`reviewSimilar` answers «other»); with a name (J, K) it is credited. Worked around with J.
- Shared code: `reviewLine` (similar questions) has no branch for area nodes (and none for GridPlacer `place` nodes either); a similar question with a region step could not be finished. Worked around (no region in the similar questions).

## Tutor notes

In `src/ai/packs/notes.ts` (`TUTOR_NOTES['4sab-int-5']`), one per question: the route, the named confusions, «never first», and the component that helps: AreaUnderCurve read-only on a model (1.a-1.d, 3.b, 4), FunctionPlot on a model primitive or parabola (1, 2, 3.a). 3.b's step is the AreaUnderCurve screen itself.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
