# B1 map: 4s-analyse-b (Bac: ln, exp, intégrales, suites, four sections)

Pilot map, written 2026-12-07 against the board on `probability-v2` (after 5fc1149). It was revised the same day to follow the «How to use» rules 13 to 20 and the new ids of `B1_CAPABILITIES.md`. Index: `docs/exercises/index/4s-analyse-b.json`. Mapped: the 24 entries whose source is not `app:` (14 own exercises, 10 bac exercises of Sc. exp, Sc. techniques and Sc. info). Map: `docs/content/b1/4s-analyse-b.json`, 258 questions. `python3 -I tools/content/gaps.py` reports no error.

How I judged `have:`: I read `templatesFunction.ts`, `templatesLimit.ts`, `templatesRelation.ts`, `templatesIntLines.ts`, `lineChain.ts` (value lines) and `limit.ts` (the scale rules), and the args of every analysis template in the built ln/exp exercises (`bac2024p-ex3`, `4s-m-ln-ex1`, `4s-m-exp-ex1`, `bac2022c-ex4`, `bac2023p-ex4`, `bac2025c-ex2`, `bac2026p-ex4`…).

## Counts by status

| status | questions |
|---|---|
| ok | 103 |
| extend | 2 |
| missing | 153 |
| **total** | **258** |

By exercise:

| exercise | ok | extend | missing | missing ids |
|---|---|---|---|---|
| 4sab-ln-1 | 7 | 0 | 3 | line.exact_real, line.solution_set, tpl.curve_read |
| 4sab-ln-2 | 11 | 0 | 1 | line.exact_real |
| 4sab-exp-1 | 7 | 0 | 2 | line.exact_real, line.solution_set |
| 4sab-exp-2 | 9 | 1 | 2 | line.exact_real, tpl.analysis_small |
| 4sab-int-1 | 1 | 0 | 6 | line.integral, tpl.ipp, line.exact_real, comp.AreaUnderCurve, tpl.absolute_value |
| 4sab-int-2 | 1 | 1 | 6 | line.integral, tpl.ipp, tpl.integral_bounds, line.exact_real, line.param, line.letters, tpl.fn_value, comp.AreaUnderCurve |
| 4sab-int-3 | 0 | 0 | 13 | line.integral, tpl.integral_function, tpl.integral_bounds, line.param, line.sequence, engine.sequences, tpl.sequence_study, line.limit_n, line.exact_real |
| 4sab-int-4 | 2 | 0 | 10 | line.integral, tpl.ipp, tpl.integral_bounds, line.param, line.sequence, engine.sequences, tpl.sequence_study, line.limit_n, line.exact_real, comp.AreaUnderCurve |
| 4sab-int-5 | 0 | 0 | 9 | line.integral, tpl.ipp, tpl.integral_bounds, line.exact_real, line.solution_set, comp.AreaUnderCurve |
| 4sab-int-6 | 0 | 0 | 11 | line.integral, tpl.integral_function, tpl.integral_bounds, tpl.trig, line.letters, line.exact_real |
| 4sab-int-7 | 9 | 0 | 4 | line.integral, tpl.ipp, line.param, line.letters, tpl.fn_value, line.exact_real, comp.AreaUnderCurve |
| 4sab-sui-1 | 0 | 0 | 5 | line.sequence, engine.sequences, tpl.sequence_basic, tpl.sequence_study, line.limit_n, line.letters, line.exact_real |
| 4sab-sui-2 | 1 | 0 | 7 | line.sequence, engine.sequences, tpl.sequence_basic, tpl.sequence_study, line.limit_n |
| 4sab-sui-3 | 1 | 0 | 8 | line.sequence, engine.sequences, tpl.sequence_basic, tpl.sequence_study, line.limit_n, line.letters |
| 4sab-bac-se-int | 0 | 0 | 7 | line.integral, tpl.ipp, tpl.integral_bounds, line.param, line.sequence, line.limit_n, line.exact_real |
| 4sab-bac-se-ln | 11 | 0 | 6 | tpl.analysis_small, line.relation_const, tpl.reciprocal, line.integral, tpl.ipp, line.exact_real, comp.AreaUnderCurve |
| 4sab-bac-se-exp | 7 | 0 | 10 | tpl.curve_read, tpl.analysis_small, tpl.curve_draw, tpl.fn_value, line.vector, line.integral, tpl.ipp, line.exact_real, comp.AreaUnderCurve |
| 4sab-bac-se-sui | 0 | 0 | 10 | line.sequence, engine.sequences, tpl.sequence_basic, tpl.sequence_study, line.limit_n, line.param, tpl.absolute_value |
| 4sab-bac-st-sui | 0 | 0 | 7 | line.sequence, engine.sequences, tpl.sequence_basic, tpl.sequence_study, line.limit_n, line.letters |
| 4sab-bac-st-ln | 13 | 0 | 4 | line.exact_real, line.integral, line.param, line.letters, line.solution_set, comp.AreaUnderCurve |
| 4sab-bac-st-exp | 8 | 0 | 6 | line.integral, line.param, line.letters, line.sequence, engine.sequences, tpl.sequence_study, line.limit_n, comp.AreaUnderCurve |
| 4sab-bac-si-sui | 0 | 0 | 8 | line.sequence, engine.sequences, tpl.sequence_basic, tpl.sequence_study, line.limit_n, line.exact_real |
| 4sab-bac-si-ln | 5 | 0 | 6 | line.param, line.system, tpl.curve_read, line.integral, tpl.ipp, line.exact_real, comp.AreaUnderCurve |
| 4sab-bac-si-exp | 10 | 0 | 2 | tpl.analysis_small, line.integral, line.exact_real, comp.AreaUnderCurve |

Almost all the ok questions are function studies: limits, asymptotes, branches paraboliques, position, f′, tables, «en déduire» inequalities, tangents, TVI, and «Tracer (C)» through `fn_sketch` (rule 17). Integrals and sequences are missing as whole chapters.

## The 10 missing ids used most

| id | questions | exercises |
|---|---|---|
| `need:line.sequence` | 63 | 10 |
| `need:line.integral` | 59 | 14 |
| `need:line.exact_real` | 40 | 19 |
| `need:engine.sequences` | 32 | 9 |
| `need:line.param` | 20 | 9 |
| `need:line.limit_n` | 17 | 10 |
| `need:tpl.sequence_study` | 15 | 9 |
| `need:tpl.sequence_basic` | 13 | 6 |
| `need:tpl.ipp` | 12 | 9 |
| `need:comp.AreaUnderCurve` | 11 | 11 |

Then: `need:tpl.integral_bounds` 11 q, `need:line.letters` 10, `need:tpl.integral_function` 10, `need:tpl.curve_read` 5, `need:tpl.analysis_small` 5, `need:line.solution_set` 4, `need:tpl.fn_value` 4, `need:tpl.trig` 3, `need:tpl.reciprocal` 3, `need:tpl.absolute_value` 2, and 1 each for `need:line.relation_const`, `need:line.vector`, `need:tpl.curve_draw`, `need:line.system`. No `new:` id is left.

The 2 `extend`:
- **`fn_encadrement`: a second root β.** exp-2 B4b (the pad has only the α key).
- **`fn_relation`: a double inequality.** int-2 A3a (1/3 ≤ 1/(eˣ + 1) ≤ 1/2). int-6 B5a has the same issue in the letter t, so it is `missing` with `need:line.letters`.

By rule 19, the six former extends on non-fraction values are now `missing` with `need:line.exact_real`:
- non-fraction table tops: ln-1 2c (2 − 2 ln 2), exp-1 2d (ln 2);
- tangent values with e: ln-2 B3b and bac-st-ln 4a (tangent at e; `fn_tangent` also needs `at` as a constant), exp-2 B3b, bac-se-exp II3a.

## Exercises buildable today (every question `ok`)

None.
- **4sab-ln-2** is the nearest: its only missing question is the tangent at e (B3b, `need:line.exact_real`). Every other question is `ok`, «Tracer» included (rule 17).
- Then **4sab-exp-1**: `need:line.solution_set` + `need:line.exact_real` (the table's top value ln 2).
- **4sab-exp-2**: `need:tpl.analysis_small` + `need:line.exact_real`, plus one extend.
- **4sab-ln-1**: `need:line.solution_set` + `need:tpl.curve_read` + `need:line.exact_real`.
- **4sab-bac-si-exp**: `need:tpl.analysis_small`, then the area question.

`need:line.exact_real` alone would unlock ln-2, and it is on 19 of the 24 exercises.

## How I applied the rules

- **Rules 13 and 20, sequences.**
  - Every limit of a sequence is `need:line.limit_n`, including a limit found by ℓ = f(ℓ) (sui-1 4, bac-st-sui 1c), gendarmes, comparison and suites adjacentes.
  - Monotony, bounds, monotone convergence and the nature of a sequence are `need:tpl.sequence_study`. That includes «ni arithmétique ni géométrique» (sui-1 1) and «(vₙ) est géométrique» (sui-2 2a, bac-st-sui 2a), which keep `need:tpl.sequence_basic` for the term, v₀ and the ratio.
  - Récurrence claims list `need:engine.sequences`. So do terms and study questions whose values come only from the recurrence. Pure identities in uₙ do not.
- **Rule 17, drawing.** Every «Tracer» question is `have:tpl.fn_sketch` + `have:comp.FunctionPlot`, `ok`. The one `need:tpl.curve_draw` left is bac-se-exp II3d: «construire (T) parallèle à (OF) par G, placer E» is a placement the board must check.
- **Integrals.**
  - Value by a primitive, linearity, Chasles: `need:line.integral`.
  - Intégration par parties: `need:tpl.ipp`.
  - Positivity, inequality to a bound, mean value, encadrements of Iₙ: `need:tpl.integral_bounds`.
  - x ↦ ∫ with bounds in x: `need:tpl.integral_function`.
  - `need:tpl.primitive` is gone from this map: no question here asks for a primitive alone. «F est une primitive de f» is `fn_derivative`.
- **Rule 19, non-fraction values.** `need:line.exact_real` is on every value with e, ln, π or √ that is not a fraction: integrals, Iₙ terms, A(e), u₁ = √7, U₂ = e⁻¹, the inflection point, the tops of tables (2 − 2 ln 2, ln 2) and f(a) of tangents (e − 1 − 1/e, 2 − 2e⁻², 1 + 2/e, e + 2/e). All these questions are `missing`.
- **Rule 18, letters.** λ, t, ℓ, a, b, I, J are kept. `need:line.param` is used when x and the letter share a line (∫₀^λ x e⁻ˣ dx, (ax + b) ln(x + 3), αⁿ). `need:line.letters` is used when the letter stands alone (lim A(λ), ℓ = √(3ℓ + 4), (ln(1/λ))² = (ln λ)², 1 − t² ≤ 1/(1 + t²)).
- **Rules 14 and 16.** Two method steps per question are allowed (rewrite then limit; value then sign). Domains and «S = …» stay picks after a checked ⇔ chain.

## What still does not fit the scheme

- **F(x) = ∫₀ˣ 1/(1 + t²) dt is arctan** (int-6 B). Even with `need:tpl.integral_function`, the engine has no expression for F unless arctan exists (`need:key.more_functions`). I did not list that id, because students never write arctan, but the builder should know.
- **Irrationality of e** (sui-3 4a, 4b): integer reasoning with picked claims (`have:proof.*`), plus `need:line.sequence` / `need:line.letters`.
- **Areas in cm²** (unit graphique 2 cm, ×4) have no id of their own. They sit in `need:line.integral` + `need:comp.AreaUnderCurve`. The area under f⁻¹ through the symmetry (bac-se-ln 7c) adds `need:tpl.reciprocal`.
- **Reading given figures.** Reading a printed table (the sign table of g′ in bac-st-ln 1a, the table of g in bac-se-ln 4a) is `ok` with picks. Reading the annex curve of f′ (bac-se-exp II1a, II2a; bac-si-ln II1a, II1b) is `need:tpl.curve_read`.

## Remarks on the brief

Both rounds of remarks are now in `B1_CAPABILITIES.md`:
- the first round: rules 13 to 19 and the new ids;
- the second round: rule 19 wins over the template lines, and rule 20 for sequences.

I have nothing left to raise. One small point for B2: `need:tpl.sequence_basic` still lists «nature» in its row, while rule 20 puts the nature under `need:tpl.sequence_study`. A geometric auxiliary sequence therefore carries both ids in this map.
