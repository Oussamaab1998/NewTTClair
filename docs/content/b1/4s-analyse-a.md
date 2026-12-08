# B1 map: 4s-analyse-a (Bac: continuité et limites, dérivabilité, réciproques, étude de fonctions, primitives, équations différentielles; four sections)

Written 2026-12-07 against the board on `probability-v2` (after 5fc1149), following `B1_BRIEF.md` and the 20 «How to use» rules of `B1_CAPABILITIES.md`. Index: `docs/exercises/index/4s-analyse-a.json`. Mapped: the 25 entries whose source is not `app:` (17 own exercises, 8 bac exercises of Sc. exp, Sc. techniques and Sc. info). The 4 `app:` entries (bac Maths 2022p4, 2023c3, 2025c2, 2026p4) are skipped. Map: `docs/content/b1/4s-analyse-a.json`, 274 questions. `python3 -I tools/content/gaps.py` reports 0 map errors.

How I judged `have:`: I read `templatesFunction.ts`, `templatesLimit.ts`, `templatesRelation.ts`, `limit.ts` (the known-limit table, `sin_rate` with any U → 0), `constantPoint.ts`, `exprLine.ts`, `equivalence.ts` (how lines are sampled), and the template args of the built bac exercises `bac2023c-ex3`, `bac2024p-ex3`, `bac2025c-ex2`, `bac2026p-ex4`, `bac2022p-ex4`, `bac2025p-ex4`, `bac2026c-ex4`. The bac statements come from `docs/bac/sciences-*/`.

## Counts by status

| status | questions |
|---|---|
| ok | 135 |
| extend | 21 |
| missing | 118 |
| **total** | **274** |

By exercise:

| exercise | ok | extend | missing | missing ids |
|---|---|---|---|---|
| 4s-aa-lim-1 | 2 | 1 | 6 | tpl.curve_read, line.solution_set, tpl.analysis_small |
| 4s-aa-lim-2 | 11 | 1 | 2 | tpl.analysis_small, tpl.curve_read |
| 4s-aa-lim-3 | 6 | 1 | 2 | tpl.analysis_small, line.solution_set |
| 4s-aa-der-1 | 9 | 2 | 1 | tpl.analysis_small |
| 4s-aa-der-2 | 4 | 1 | 3 | line.exact_real, tpl.fn_value |
| 4s-aa-der-3 | 5 | 3 | 1 | tpl.analysis_small |
| 4s-aa-rec-1 | 2 | 2 | 4 | tpl.reciprocal, line.param |
| 4s-aa-rec-2 | 5 | 1 | 5 | tpl.reciprocal, tpl.fn_value, line.param |
| 4s-aa-rec-3 | 0 | 1 | 8 | tpl.reciprocal, line.exact_real, key.more_functions, tpl.fn_value |
| 4s-aa-etu-1 | 7 | 1 | 2 | tpl.polynomial, line.letters, tpl.curve_read |
| 4s-aa-etu-2 | 9 | 2 | 1 | tpl.reciprocal |
| 4s-aa-pri-1 | 1 | 0 | 8 | tpl.primitive |
| 4s-aa-pri-2 | 1 | 0 | 4 | tpl.primitive, line.param, tpl.polynomial, line.letters |
| 4s-aa-pri-3 | 2 | 0 | 6 | tpl.primitive, line.exact_real, line.param, key.more_functions |
| 4s-aa-ed-1 | 2 | 1 | 4 | tpl.diffeq, line.param |
| 4s-aa-ed-2 | 2 | 1 | 5 | tpl.diffeq, line.param, tpl.polynomial, line.exact_real |
| 4s-aa-ed-3 | 0 | 0 | 9 | line.letters, line.exact_real, tpl.diffeq, line.param, line.integral, tpl.primitive, tpl.integral_bounds |
| 4s-aa-bac-se-2022p4 | 10 | 2 | 4 | line.exact_real, tpl.analysis_small, tpl.curve_draw, line.integral, tpl.integral_bounds, tpl.ipp, line.letters |
| 4s-aa-bac-se-2026p4 | 8 | 0 | 7 | line.relation_const, tpl.reciprocal, line.integral, tpl.primitive, comp.AreaUnderCurve, sequences (line, engine, study), line.limit_n |
| 4s-aa-bac-se-2023c4 | 7 | 1 | 7 | sequences (line, engine, study), line.limit_n, line.integral, tpl.primitive, line.relation_const, comp.AreaUnderCurve, line.exact_real |
| 4s-aa-bac-se-2025p4 | 7 | 0 | 8 | line.exact_real, tpl.curve_read, tpl.curve_draw, comp.AreaUnderCurve, line.integral, line.letters, line.param, line.sequence, tpl.integral_bounds, line.limit_n |
| 4s-aa-bac-st-2023p4 | 8 | 0 | 6 | line.exact_real, tpl.reciprocal, line.integral, comp.AreaUnderCurve |
| 4s-aa-bac-st-2026p4 | 9 | 0 | 5 | tpl.analysis_small, tpl.curve_draw, line.integral, line.param, tpl.ipp, comp.AreaUnderCurve, line.letters |
| 4s-aa-bac-si-2025p4 | 11 | 0 | 3 | line.relation_const, tpl.curve_draw |
| 4s-aa-bac-si-2022p4 | 7 | 0 | 7 | tpl.curve_read, comp.AreaUnderCurve, line.integral, line.letters, line.solution_set, line.exact_real, tpl.fn_value |

As in 4s-analyse-b, the function-study questions (limits, asymptotes, branches, position, f′, table, tangent at a rational point, TVI, «Tracer») are `ok` almost everywhere. What is missing is chapter-shaped: réciproques, primitives and équations différentielles have no template, and the bac exercises end on integrals and sequences.

## The 10 missing ids used most

| id | questions | exercises |
|---|---|---|
| `need:line.exact_real` | 24 | 10 |
| `need:tpl.reciprocal` | 20 | 6 |
| `need:tpl.primitive` | 18 | 6 |
| `need:line.integral` | 15 | 8 |
| `need:line.param` | 14 | 9 |
| `need:line.letters` | 14 | 7 |
| `need:tpl.curve_read` | 13 | 5 |
| `need:comp.AreaUnderCurve` | 11 | 6 |
| `need:line.sequence` | 11 | 3 |
| `need:tpl.diffeq` | 10 | 3 |

Then: `need:tpl.analysis_small` 7 q (7 exercises), `need:line.relation_const` 7, `need:tpl.fn_value` 5, `need:tpl.curve_draw` 5, `need:tpl.sequence_study` 5, `need:key.more_functions` 4, `need:engine.sequences` 4, `need:line.limit_n` 4, `need:line.solution_set` 3, `need:tpl.polynomial` 3, `need:tpl.integral_bounds` 3, `need:tpl.ipp` 2. No `new:` id was needed.

The 21 `extend`, by the piece that needs the addition:
- **No interval on expr lines** (4): `fn_rewrite`, `fn_derivative` and `have:line.expr_x` compare the two sides on samples of all of [−10, 10]. An identity that holds only on the exercise's interval is judged wrong: √(x² − 4)/(x − 2) = √((x + 2)/(x − 2)) (der-1 1a, false for x < −2), |tan x| = tan x (rec-3 1), |cos x| = cos x (der-3 3a, 3c). `fn_relation`'s `rewriteGoals` already compare on `on`; the same `on` for `fn_rewrite` and `fn_derivative` would close these.
- **f″ and (f⁻¹)′ read back as f′(x)** (4): `fn_derivative` fixes `goalNames` to f′(x) and ignores `name`. der-1 5a.i, der-3 2a, bac-se-2022p4 B4b, rec-2 4b.i.
- **Double inequality in `fn_relation`** (4): lim-3 1a, der-2 1b (f(I) ⊂ I), etu-2 2a.ii (0 < f′ < 2), bac-se-2022p4 B6a.
- **`fn_variation` with two extrema** (2): etu-1 3b (−6 and 2), lim-2 4c (2 at the junction and 3/2, piecewise f).
- **β** (1): bac-se-2023c4 I2c, the encadrement is on the second root β.
- **Workarounds** (6, rule 15): lim-1 4b (`fn_limit_lines` fed the hidden formula of the annex curve), rec-1 3 (f⁻¹ values by `fn_equiv`), rec-1 5b (`fn_tangent` on the formula of f⁻¹, lines named f), etu-2 4b (`fn_equiv` in x instead of α), ed-1 2c and ed-2 B1 (a differential equation checked by `fn_derivative` then `fn_rewrite`).

## Exercises buildable today (every question `ok`)

None. Closest:
- **4s-aa-der-1**: 1 missing (5a.ii, no inflection point: `need:tpl.analysis_small`) and 2 extends (interval on `fn_rewrite`, f″ label).
- **4s-aa-der-3**: 1 missing (2b.i, inflection at O: `need:tpl.analysis_small`) and 3 extends (f″ label, interval for g = f∘tan).
- **4s-aa-etu-2**: 1 missing (2b.ii, bijection onto ]−1, +∞[: `need:tpl.reciprocal`) and 2 extends (0 < f′ < 2, α's exact value via `fn_equiv`).
- **4s-aa-lim-2**: 2 missing (continuity at the junction: `need:tpl.analysis_small`; discussion on m: `need:tpl.curve_read`) and 1 extend.
- **4s-aa-etu-1**: 2 missing (a, b, c by identification: `need:tpl.polynomial`; discussion on m: `need:tpl.curve_read`) and 1 extend (two tops).
- **4s-aa-bac-si-2025p4**: 3 missing (ln β = −β and f′(β) = 1 + β: `need:line.relation_const`; tangent drawn through B: `need:tpl.curve_draw`).

So `need:tpl.analysis_small` plus the three small extends (interval, f″ label, double inequality) would make der-1 and der-3 fully playable; adding `need:tpl.reciprocal` gives etu-2.

## What does not fit the scheme

- **One-sided derivability is played today.** The list puts «one-sided derivatives and demi-tangentes» in `need:tpl.analysis_small`, but `bac2023c-ex3` q2 plays «f dérivable à droite» with `fn_limit_lines` on the rate body and a picked interpretation. I mapped those `ok` (der-1 1b, rec-2 4a, bac-st-2026p4 3), and kept `need:tpl.analysis_small` for continuity at a junction of two formulas, extension by continuity with a value to define, f″ sign and inflection. A one-sided continuity where f(a) is printed (bac-st-2026p4 2b) is `ok` (one lim line and a pick). lim-3 3 («g est-elle prolongeable ? » answer no, two different one-sided limits) is `ok` too: no extension has to be defined.
- **Functions known only by a curve.** lim-1 gives f by its annex curve (the author's note says it is x − 1 + 1/(x − 1)). Reading questions are `need:tpl.curve_read`. The composite limits (4b) can be checked with the hidden formula: `extend` (workaround).
- **Images of intervals** («Déterminer f(]1, +∞[)», «f([0, +∞[)»): the answer is an interval. I used `need:line.solution_set` (it covers intervals). «f réalise une bijection de I sur J que l'on précisera» is `need:tpl.reciprocal`.
- **Functions known only by F′ = f or as a reciprocal**: F, the primitive of 1/(√x(1 + x)) with F(1) = 0 (pri-3), and k = h⁻¹ = tan⁻¹ (rec-3). The parser has no expression for them. I used `need:tpl.primitive` / `need:tpl.reciprocal`, plus `need:key.more_functions` when a line has to evaluate them (φ = k(x) + k(1/x), 0 ≤ k(x) ≤ x, F = 2 tan⁻¹√t − π/2). `analysis.ts` has a numeric integral (Simpson) that could give F's values without tan⁻¹.
- **Differential equations have no type family.** I typed them `analysis.diffeq_*` and `proof.equivalence`.
- **Time conversions** (ed-3 A3b, B2b: 3,944 h → 3 h 57 min) have no id. I folded them into `need:line.exact_real` beside the ⇔ chain in t (`need:line.letters`).
- **A plain value inside an otherwise `ok` question** (der-2 4a b = f(3/2) = 7/5; rec-2 2b f(4) = 0; bac-si-2022p4 4b f(0) = 0) makes it `missing` through `need:tpl.fn_value`, even when the value is a small fraction that `have:line.calc` reads: no template asks a plain value.
- **Split questions (rule 11).** I split a paper question only when its parts get different statuses: lim-2 3, der-1 5a, der-3 2b, rec-2 4b, etu-2 2a and 2b, ed-2 B3, bac-si-2022p4 4a.
- **The minimum used for a sign** (bac-se-2022p4 A2: u(−1) = 1 − 1/e; bac-st-2023p4 A2c: 5/2 + (1/2) ln 2) is `need:line.exact_real` by rule 19, even though `fn_relation` could check the final claim 1 + xe^x > 0 directly.

## `have:` ids that do not do what the list says

1. **`have:line.expr_x`, `have:tpl.fn_rewrite`, `have:tpl.fn_derivative` are not «on the domain».** Lines are sampled at nice points and 24 random points of [−10, 10]. A step that is true only on the exercise's interval (|cos x| = cos x on ]−π/2, π/2[, √((x−2)(x+2))/(x−2) = √((x+2)/(x−2)) for x > 2) is judged «different». `exclude` only skips points. The list should say «an identity true only on an interval is `extend`».
2. **`have:tpl.fn_derivative` always names its result f′(x)** (`goalNames: ["f'(x)"]`, the `name` arg is not read). A «Montrer que f″(x) = …» or «(f⁻¹)′(x)» question reads back as f′(x).
3. **`have:tpl.fn_derivative`'s load check can be empty.** It checks the target at the fixed points −2, −0.7, 0, 0.4, 1.3. When f is undefined there (f(x) = 2 + √(x² − 4) on [2, +∞[, der-1), every comparison is with NaN and passes, so a wrong `target` would not be caught when the exercise loads. The list says «check every arg when the exercise loads»; that is not true for such domains.
4. **One-sided derivability** is listed under `need:tpl.analysis_small`, but `have:tpl.fn_limit_lines` with a rate body already plays it (bac2023c-ex3). See «What does not fit».
