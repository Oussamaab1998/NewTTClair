# B1 map: 3s-analyse-b (3ème: fonction dérivée, étude de fonctions, fonctions trigonométriques, suites, limites de suites)

Written 2026-12-07 against the board on `probability-v2` (after 5fc1149). Index: `docs/exercises/index/3s-analyse-b.json`. I mapped the 21 entries whose source is not `app:`. The 3 skipped entries are 3sab-fd-1, 3sab-etu-1 and 3sab-trf-1, already built as 3s-se-fonction-derivee-ex1, 3s-se-etude-fonctions-ex1 and 3s-se-fonctions-trigo-ex1. Map: `docs/content/b1/3s-analyse-b.json`, 212 questions. `python3 -I tools/content/gaps.py` reports no error (0 map errors).

How I judged `have:`:
- I read `templatesFunction.ts` (fn_variation, fn_rewrite and fn_tangent args), `templatesIntLines.ts` and `intLetters.ts`.
- I read the args used by the three built 3ème exercises of this unit. They show the patterns this map relies on:
  - a centre or axis of symmetry is played by `fn_rewrite` with `ref: f(2a − x)`;
  - a trig function in radians works in every analysis template (`at: "pi/6"`, `on` intervals in π);
  - a domain is played by `fn_equiv` and then a pick;
  - «tangente parallèle à Δ» is played by `fn_equiv` down to a factored form.

## Counts by status

| status | questions |
|---|---|
| ok | 104 |
| extend | 12 |
| missing | 96 |
| **total** | **212** |

By exercise:

| exercise | ok | extend | missing | missing ids |
|---|---|---|---|---|
| 3sab-fd-2 | 4 | 0 | 2 | tpl.fn_value |
| 3sab-fd-3 | 8 | 1 | 0 | none |
| 3sab-fd-4 | 7 | 1 | 4 | line.param, line.letters, tpl.fn_value, tpl.curve_read |
| 3sab-etu-2 | 10 | 0 | 5 | tpl.absolute_value, proof.reasons_lower, tpl.analysis_small, tpl.fn_value |
| 3sab-etu-3 | 10 | 1 | 1 | tpl.curve_read |
| 3sab-etu-4 | 11 | 0 | 1 | tpl.fn_value |
| 3sab-trf-2 | 6 | 1 | 1 | tpl.trig |
| 3sab-trf-3 | 5 | 0 | 1 | tpl.trig, line.exact_real |
| 3sab-trf-4 | 8 | 0 | 3 | tpl.trig, tpl.curve_read, tpl.analysis_small |
| 3sab-sui-1 | 3 | 0 | 12 | sequences (engine, line, basic, study), tpl.fn_value, comp.PointPlacer, comp.SequenceExplorer |
| 3sab-sui-2 | 1 | 0 | 7 | sequences (engine, line, basic, study) |
| 3sab-sui-3 | 0 | 0 | 9 | sequences, tpl.trig, line.exact_real, line.letters |
| 3sab-lsu-1 | 0 | 2 | 4 | line.limit_n |
| 3sab-lsu-2 | 3 | 1 | 8 | sequences, line.limit_n |
| 3sab-lsu-3 | 1 | 0 | 8 | sequences, line.limit_n |
| 3sab-stsi-f-1 | 7 | 2 | 0 | none |
| 3sab-stsi-f-2 | 3 | 1 | 5 | tpl.analysis_small, line.letters, new:tpl.affine_approx |
| 3sab-stsi-f-3 | 5 | 1 | 4 | line.param, line.letters, line.system, tpl.analysis_small, tpl.curve_read |
| 3sab-stsi-f-4 | 9 | 1 | 3 | line.param, line.letters, tpl.curve_read |
| 3sab-stsi-s-1 | 1 | 0 | 8 | sequences, line.letters |
| 3sab-stsi-s-2 | 2 | 0 | 10 | sequences, tpl.sequence_study, line.limit_n |

Function studies are mostly `ok`: 102 of the 116 ok/extend questions are in the 13 analysis and trig exercises. The 8 sequence exercises are missing almost everywhere. Their only `ok` questions are thresholds («le plus petit entier n», with `int_lines` ⇔ chains), identities in n of an explicit uₙ, and picks.

## The missing ids used most

| id | questions | exercises |
|---|---|---|
| `need:line.sequence` | 44 | 7 |
| `need:engine.sequences` | 35 | 7 |
| `need:tpl.sequence_basic` | 29 | 7 |
| `need:line.limit_n` | 11 | 4 |
| `need:tpl.analysis_small` | 8 | 4 |
| `need:tpl.fn_value` | 7 | 5 |
| `need:tpl.trig` | 7 | 4 |
| `need:tpl.curve_read` | 6 | 5 |
| `need:line.letters` | 6 | 6 |
| `need:tpl.sequence_study` | 6 | 4 |

Then:
- `need:line.param`: 3 questions;
- `need:line.exact_real`: 3;
- `need:tpl.absolute_value`, `need:proof.reasons_lower`, `need:comp.PointPlacer`, `need:comp.SequenceExplorer`, `need:line.system`: 1 each;
- `new:tpl.affine_approx`: 1.

The one `new:` id:
- `new:tpl.affine_approx`: approximation affine f(a + h) ≈ f(a) + f′(a)h, then a numeric value (√4.04 ≈ 2.01) and its error against the calculator (stsi-f-2 4b). This is a 3ème Sc. techniques skill. It could join `need:tpl.analysis_small` in B2.

The 12 `extend`:
- **A table with two local extrema (7 questions):** fd-3 2b, fd-4 3b, etu-3 2b, trf-2 2b, stsi-f-1 B2b, stsi-f-3 2b, stsi-f-4 3b. `fn_variation` computes one `top`. The second extremum value is only in the table card. The built ef1 Q3b and fd1 B3b play such tables the same way.
- fd-4 3b also needs the limits, played by a second step (`fn_limit_lines`).
- **lsu-1 1a, 1b:** the limit of a sequence uₙ = h(n) is played in x through h(x), as the corrigé itself does. `lim h(n) = lim h(x)` is picked. A lim line in n is `need:line.limit_n`.
- **lsu-2 1b.ii:** f([1, 3]) ⊂ [1, 3] is a double inequality. `fn_relation` takes one relation.
- **stsi-f-1 A2:** the tangent from g(1) = 3 and g′(1) = −2, with g not given. `fn_tangent` needs `expr`, so content would have to pick some g.
- **stsi-f-2 3b:** the table of a piecewise function. `fn_variation` takes one `expr`.

## Exercises buildable today (every question `ok`)

None. Two are one small extension away:
- **3sab-fd-3:** 8 ok and 1 extend (the table's second extremum, f(3) = 6). Under the ef1 Q3b convention, it is buildable now.
- **3sab-stsi-f-1:** 7 ok and 2 extends (two tops, and the QCM tangent with g not given).

Next nearest:
- **3sab-etu-4:** one plain value, f(0) = 3, needs `need:tpl.fn_value`.
- **3sab-fd-2:** two optimisation answers are plain values: `need:tpl.fn_value`.
- **3sab-etu-3:** the discussion f(x) = m needs `need:tpl.curve_read`, plus one extend.
- **3sab-trf-2:** the trig equation needs `need:tpl.trig`, plus one extend.

`need:tpl.fn_value` (S) and an «at most two tops» extension of `fn_variation` would make fd-2, fd-3, etu-4 and stsi-f-1 fully buildable.

## What does not fit the scheme

- **Two tops.** The built 3ème exercises play a two-extremum table with one computed top: the other value is written in the table card. I mapped those tables `extend`, by rule 6. If B2 accepts the built convention, 7 questions become `ok`, and with them 3sab-fd-3.
- **Sequence limits in x.** At 3ème, lim uₙ for uₙ = f(n) (f rational or root) is taught through lim f(x). So `fn_limit_lines` plays those questions with no new piece. Sequences with qⁿ, cos n or sin n cannot be played that way: there is no exp at 3ème, and «x real» changes the bound. I mapped those `need:line.limit_n`. For the comparisons with cos n and sin n (lsu-1 2a, 2b), the bound itself holds for every real x, so `fn_relation` in x plays it.
- **uₙ₊₁ − uₙ for an explicit uₙ** (sui-1 A2b, lsu-3 3). The difference written in n is an `int_lines` chain. Only its start «uₙ₊₁ − uₙ» needs indices. I kept `need:line.sequence`, as the 4s pilot did. Write a rule on whether a start rewritten in n is enough.
- **Terms of an explicit sequence** (sui-1 A1a, B4c). Terms like u₀…u₁₀ of (3n + 1)/(n + 2) are plain values of f(n). I used `need:tpl.fn_value`, not the sequence ids. Terms of a recurrent sequence use the sequence ids.
- **Trig equations.** `fn_equiv` takes cos(2x + π/3) = −1/2 to one form, and rule 16 lets «S» be a pick. But the step cos u = cos a ⇔ u = ±a + 2kπ is the skill itself, and `need:tpl.trig` names it. So I mapped trf-2 3a and trf-4 3b `missing`. Rule 12 covers degrees only: say whether radian equations must be checked, or may stay picks after the chain.
- **Periodicity, axis and centre.** f(x + T) = f(x), f(2a − x) = f(x) and f(2a − x) = 2b − f(x) are «Montrer que … = …» identities, so I mapped them `ok` with `fn_rewrite`, as the built ef1 Q4 does. The domain condition «2a − x ∈ D» is a pick. Giving the period itself (2π/|a|, trf-3 1) is `need:tpl.trig` with `need:line.exact_real`.
- **Parameters a, b, c from conditions.** f′(x) «en fonction de a» puts x and a in one line, so it is `need:line.param`. When each condition gives one letter at a time, I used `need:line.letters`. The 3 × 3 system (stsi-f-3 1b) is `need:line.system`.
- **«Discuter suivant m».** Five exercises have it, all mapped `need:tpl.curve_read`. In etu-3 4b, the special cases m = −1 and m = 3 can already be played by `fn_equiv` on the factored forms.
- **Geometry inside analysis (etu-2 1b).** MT² = (x + 1)² − 9 is an x-line. The reasons (tangent ⊥ radius, Pythagore) are 3ème geometry: `need:proof.reasons_lower`. The figure only illustrates and the paper prints none, so I did not add `need:comp.GeometryCanvas`.
- **Analysis reasons at 3ème.** For TVI / bijection reasons in 3ème proof chains (etu-3 6c), I used `have:proof.reasons`. The list says the reason library is Bac level only for geometry. Confirm that its analysis cards serve 3ème too.

## `have:` ids that do less than the list says

- **`have:line.expr_n` / `have:tpl.int_lines`:** int-letter lines read no reals: no cos, no π, no √. «uₙ = 2cos(π/2ⁿ⁺¹)» or an explicit uₙ with √ cannot be an expr_n line. The list says only «a formula in n».
- **`have:tpl.fn_variation`:** one `top` only, and one `expr`. A piecewise function cannot be studied (see «extend» above).
- **`have:tpl.fn_tangent`:** it needs `expr`. A QCM tangent from given values g(a), g′(a) has no template.
