# B1 map: 2s-tome2 (2ème Sciences, tome 2)

Map: `docs/content/b1/2s-tome2.json`. Index: `docs/exercises/index/2s-tome2.json` (30 exercises, none `app:`). Sources read: `docs/exercises/2sc/T2_CH01_SUITES_ARITHMETIQUES.md` to `T2_CH10_STATISTIQUES.md`. Checked with `python3 -I tools/content/gaps.py`: 0 map errors.

Mapper, 2026-12-07, against `probability-v2` after 5fc1149. Code opened to settle doubts: `src/method/templatesRelation.ts` (fn_relation, fn_equiv), `src/method/templatesIntLines.ts`, `src/method/intLetters.ts`, `src/method/templatesFunction.ts` (fn_rewrite).

## Counts

- 324 questions in 30 exercises.
- `ok`: 44. `extend`: 7. `missing`: 273.

| exercise | ok | extend | missing | missing ids |
|---|---|---|---|---|
| 2s-suar-1 | 2 | 2 | 11 | tpl.sequence_basic, engine.sequences, line.letters, comp.PointPlacer |
| 2s-suar-2 | 1 | 0 | 5 | tpl.sequence_basic, engine.sequences |
| 2s-suar-3 | 3 | 1 | 7 | tpl.sequence_basic, engine.sequences, line.sequence, tpl.sequence_study |
| 2s-suge-1 | 2 | 2 | 12 | sequences (basic, engine, line), line.letters, tpl.polynomial, line.solution_set, comp.PointPlacer, tpl.analytic_geometry |
| 2s-suge-2 | 1 | 0 | 8 | sequences (basic, study, engine, line), line.letters |
| 2s-suge-3 | 1 | 0 | 9 | sequences (basic, study, engine, line) |
| 2s-gen-1 | 7 | 1 | 6 | tpl.fn_value, line.letters, new:tpl.variation_no_derivative, proof.reasons_lower |
| 2s-gen-2 | 1 | 0 | 4 | engine.geo2d, tpl.geo_values, tpl.areas, comp.GeometryCanvas, line.letters, new:tpl.variation_no_derivative |
| 2s-gen-3 | 5 | 1 | 8 | new:tpl.variation_no_derivative, line.letters, tpl.curve_read, tpl.polynomial, tpl.absolute_value, line.solution_set, line.exact_real, tpl.fn_value |
| 2s-fref-1 | 5 | 0 | 10 | new:tpl.ref_curves, new:tpl.variation_no_derivative, line.letters, tpl.fn_value, tpl.polynomial, tpl.curve_draw, line.solution_set |
| 2s-fref-2 | 5 | 0 | 5 | new:tpl.ref_curves, new:tpl.variation_no_derivative, line.letters, tpl.fn_value, tpl.polynomial |
| 2s-fref-3 | 4 | 0 | 6 | new:tpl.ref_curves, new:tpl.variation_no_derivative, line.letters, tpl.fn_value, tpl.curve_draw |
| 2s-trig-1 | 2 | 0 | 12 | tpl.trig, line.exact_real, comp.TrigCircle, line.solution_set, tpl.polynomial |
| 2s-trig-2 | 0 | 0 | 14 | engine.geo2d, tpl.geo_values, tpl.areas, tpl.trig, line.exact_real, tpl.numbers, line.letters, comp.TrigCircle, comp.GeometryCanvas |
| 2s-trig-3 | 1 | 0 | 7 | tpl.trig, tpl.polynomial, line.letters, line.solution_set, line.exact_real, comp.TrigCircle, engine.geo2d, tpl.geo_values, tpl.areas |
| 2s-gan-1 | 0 | 0 | 14 | engine.geo2d, tpl.analytic_geometry, line.vector, tpl.geo_claims, line.letters, line.exact_real, tpl.areas, line.system |
| 2s-gan-2 | 0 | 0 | 9 | same + tpl.polynomial, tpl.numbers, line.param |
| 2s-gan-3 | 0 | 0 | 11 | same + line.param, tpl.absolute_value, line.solution_set |
| 2s-dpe-1, dpe-2, dpe-3 | 0 | 0 | 29 | engine.space, tpl.space, proof.reasons_lower, comp.SolidViewer, tpl.geo_claims, line.vector, line.exact_real, tpl.areas, tpl.numbers |
| 2s-par-1, par-2, par-3 | 0 | 0 | 27 | engine.space, tpl.space, proof.reasons_lower, comp.SolidViewer, tpl.geo_claims, tpl.geo_values, tpl.areas, line.exact_real, tpl.numbers, tpl.fn_value |
| 2s-orth-1, orth-2, orth-3 | 0 | 0 | 32 | engine.space, tpl.space, proof.reasons_lower, comp.SolidViewer, line.exact_real, tpl.areas, tpl.geo_claims |
| 2s-stat-1 | 2 | 0 | 11 | engine.stats, tpl.stats_one, comp.StatsDistribution, tpl.numbers |
| 2s-stat-2 | 0 | 0 | 9 | same |
| 2s-stat-3 | 2 | 0 | 7 | same |

Where the `ok` rows are: the function chapters (rewrites, parity, «pour tout x» bounds and extremums, one-condition inequations, «Tracer» by rule 17), the sequence thresholds and «is it a term» questions (⇔ chains on n with `int_lines`), three trigonometric identities in x, and four statistics cards (vocabulary and interpretations of earlier values).

## The 10 most used `need:` / `new:` ids

| id | questions | exercises |
|---|---|---|
| `need:engine.space` + `need:tpl.space` | 86 each | 9 |
| `need:proof.reasons_lower` | 67 | 10 |
| `need:engine.geo2d` | 48 | 6 |
| `need:engine.sequences` | 47 | 6 |
| `need:tpl.sequence_basic` | 45 | 6 |
| `need:line.exact_real` | 41 | 11 |
| `need:line.letters` | 35 | 14 |
| `need:tpl.analytic_geometry` | 34 | 4 |
| `need:tpl.trig` | 27 | 3 |
| `need:engine.stats` + `need:tpl.stats_one` | 27 each | 3 |

The others: `need:tpl.geo_claims` 26, `need:line.vector` 17, `need:tpl.areas` 15, `need:line.solution_set` 11, `need:tpl.numbers` 11, `need:line.sequence` 9, `need:tpl.polynomial` 9, `need:tpl.fn_value` 9, `new:tpl.variation_no_derivative` 9, `need:tpl.geo_values` 9, `need:comp.SolidViewer` 9, `new:tpl.ref_curves` 8, `need:comp.TrigCircle` 8, `need:line.param` 7, `need:comp.StatsDistribution` 7, `need:line.system` 6, `need:tpl.sequence_study` 5, `need:tpl.absolute_value` 3, `need:tpl.curve_draw` 3, `need:comp.PointPlacer` 2, `need:comp.GeometryCanvas` 2, `need:tpl.curve_read` 2.

The two `new:` ids:
- `new:tpl.variation_no_derivative` (9 q, 6 ex): sens de variation **without f′** (1ère/2ème): the sign of f(a) − f(b) (or of the rate) for a ≤ b in an interval, by cases; monotony of a composition with a reference function (√, squares ordered); the table by pieces or by symmetry (f(|x|), |f|); the table chosen or built. `have:tpl.fn_variation` is built on the sign of f′, which 2ème does not have. Its identity step «f(a) − f(b) = …» also needs `need:line.letters` (a and b).
- `new:tpl.ref_curves` (8 q, 3 ex): the 2ème «fonctions de référence»: read the vertex and axis of a parabola from the canonical form, or the centre and asymptotes of a hyperbola from the reduced form (engine-checked picks, not only cards), and prove that a curve is the image of another by a translation, a homothety or the symmetry (x, y) ↦ (x, −y) («M ∈ P₀ ⟺ M′ ∈ P₁», lines in x, y, x′, y′, so also `need:line.letters`). `need:tpl.transformations` is about points and figures, not curves given by an equation.

The 7 `extend`:
- Sequence nature by a workaround (rule 15): `2s-suar-1` 1a, 1c; `2s-suge-1` 1a, 1b. `int_lines` writes aₙ₊₁ − aₙ or aₙ₊₁/aₙ as a formula in n down to the constant, with refs taken from the given formula. A `need:tpl.sequence_basic` would play them as a «nature» step.
- `2s-suar-3` 4a: UₙUₙ₊₁ = (1/2)(Uₙ − Uₙ₊₁) written in n with Uₙ = 1/(2n + 1), on `int_lines`.
- `2s-gen-1` 2: antécédents by one `fn_equiv` per value; for k = 1 the chain ends on «0 = 2» (empty truth set). I could not tell from the code whether a goal with no x is accepted.
- `2s-gen-3` 2b.i: «g(x) = f(x) pour x ≥ 0». `fn_relation` takes only <, ≤, >, ≥ (`relArg`, templatesRelation.ts) and `fn_rewrite` has no interval (it samples all of ℝ, where |x| ≠ x). One of them needs `=` on an interval.

## Buildable today

None. Every exercise has at least one `missing` question.

Nearest:
- **2s-gen-1**: 7 ok + 1 extend; missing `need:tpl.fn_value` (1b, 1c, 5c), `need:line.letters` + `new:tpl.variation_no_derivative` (4b, 4c), and the «pas de maximum» proof by the absurd (5b.ii).
- **2s-fref-2**: 5 ok; missing `new:tpl.ref_curves`, `new:tpl.variation_no_derivative`, `need:tpl.fn_value` (one value φ(15)), `need:tpl.polynomial` (Δ).
- **2s-gen-3**, **2s-fref-1**, **2s-fref-3**: the same family of ids (+ `need:tpl.curve_draw` / `need:tpl.curve_read` for graphic readings).

So for this unit, `need:tpl.fn_value` + `need:line.letters` + the two `new:` ids would unlock most of the function chapters (3 and 4). Sequences need `need:tpl.sequence_basic` + `need:engine.sequences` first (45 questions). The geometry, space, trigonometry and statistics chapters wait on their engines.

## How I mapped (choices another mapper should know)

- **Sequences.** Terms, r or q from two terms, «exprimer Uₙ», sums: `need:tpl.sequence_basic` + `need:engine.sequences` (the value comes from the sequence's definition). `need:line.sequence` only when the student must write indexed terms (substituting the recurrence, Vₙ₊₁ = …, Uₙ in terms of Vₙ). Bounds (Uₙ < 6, 0 < Vₙ ≤ 1/2, Tₙ < 1/2): `need:tpl.sequence_study` (rule 20). Thresholds («le plus petit n tel que»), «2027 est-il un terme ?» and «(n + 1)² = 2025»: `ok` on `int_lines` + `line.equiv_n` with the explicit formula of an earlier question (`generic.inputs`), as the 4s-analyse-b pilot did. Calculator searches («à l'aide de la calculatrice») are played as the ⇔ chain; the calculator table is a picture.
- **Functions, 2ème (no limits, no derivatives).** Rewrites and «vérifier que» → `fn_rewrite`; «pour tout x, f(x) ≥ m» and extremums → `fn_relation` + a pick for «atteint en»; one-condition (in)equations → `fn_equiv`, with two-root equations stopped on a product = 0 and S picked (rule 16); a √ equation with a condition uses `fn_equiv`'s `on` interval + `proof.cases`. «Tracer» → `fn_sketch` (rule 17); a point, a sign or a solution read on the student's drawing → `need:tpl.curve_draw` (rule 17); «discuter le nombre de solutions de g(x) = m» → `need:tpl.curve_read`. Plain values f(a), a table of values, the ordinates of intersection points → `need:tpl.fn_value`.
- **Trigonometry.** The chapter works in radians on [0, π] (exact values in π), so identities in x are `ok` on `fn_rewrite` (as in 1s-geometrie). Exact values, «from one ratio», equations on [0, π]: `need:tpl.trig` (+ `need:line.exact_real` when the answer has √ or π, + `need:comp.TrigCircle` when the method is «how many points of the half circle»). Al-Kashi, loi des sinus and areas: `need:engine.geo2d` + `need:tpl.geo_values` / `need:tpl.areas` + `need:tpl.trig`. Angles in degrees from a cosine (calculator) → `need:tpl.trig` + `need:tpl.numbers`.
- **Analytic geometry.** Every question: `need:engine.geo2d` + `need:tpl.analytic_geometry`; plus `need:line.vector` for components and det, `need:line.letters` for an equation in x and y (a line, a circle) or in k, `need:line.param` for the family Δₘ and Γₖ (a parameter with x and y), `need:line.system` for intersections and the 3×3 system. No figure is printed, so no `GeometryCanvas`.
- **Space.** Every question: `need:engine.space` + `need:tpl.space`. Proofs: `have:proof.chain` (or `proof.contradiction`) + `need:proof.reasons_lower` (the bac space cards do not cover 2ème: droite des milieux, théorème du toit, plan médiateur, axe d'un cercle). `need:tpl.geo_claims` when a plane claim inside the solid is the key step (centre of gravity, parallelogram, midpoint theorem, isosceles trapezium). `need:comp.SolidViewer` once per exercise, on its first question (rule 9). Lengths with radicals: `need:line.exact_real`; areas and volumes: `need:tpl.areas`.
- **Statistics.** `need:engine.stats` + `need:tpl.stats_one`; `need:comp.StatsDistribution` for «représenter / construire» (bars, histogram, polygon, box plot) and for reading the polygon; `need:tpl.numbers` for σ and percentages rounded to 0.01. Vocabulary and interpretations of earlier values are `ok` with cards (as 1s-numerique did).
- **Split questions** (rule 11): `suge-1` 2a (q³ = 27 / the factorisation in q), `gen-1` 5b (f(x) < 1 / no maximum), `gen-3` 1c, 2b (solve / draw), `fref-1` A2b, B1a, B1b, B2b, `fref-3` 3, `dpe-2` 3b, `orth-1` 1b, `orth-3` 2b, 3a (proof / value).

## What does not fit the scheme

- **Variations without f′** and **reference curves**: no id; written as the two `new:` ids above. Both will come back in 1ère (and 3ème before derivatives).
- **`int_lines` grids are small** (n from `min` to `min + 10`, `intLetters.ts`). A threshold at n = 500 or a term of rank 674 or 1013 (`suar-1` 3c, `suar-3` 2c, 2d) only works if the content sets the letter's `min` near the answer. I mapped them `ok` with that note; B2 should confirm it is acceptable.
- **«Is 2026 a term?»**: the ⇔ chain stops on 3n = 2021 (no whole solution); the reason (divisibility, parity) is a pick. I kept it `ok`.
- **Rounded values.** I used `need:tpl.numbers` for «σ arrondi à 0.01» and «valeur approchée à 0.01 près» (as 1s-geometrie). The 4s-probabilites-statistiques map wrote `new:line.rounded` (31 q) for the same thing: B2 should merge them.
- **The cube-root equation q³ = 27** (`suge-1` 2a.ii) is a polynomial in the letter q: `need:tpl.polynomial` + `need:line.letters`. Rule 18 forbids renaming q to x, and that is what makes it missing.
- **`2s-gen-2` 1a** (AQ = 6 − x, then Pythagore in AMQ): the chain to the printed S(x) plays on `fn_rewrite`, but the expression of a length in x comes from the figure, so `need:engine.geo2d` + `need:tpl.geo_values`. A moving figure linked to S(x) would be `need:comp.ParameterPlayground` (I did not add it: it only illustrates).
- **`2s-stat-3` 4** (adding 1 point): the variance proof with Σ nᵢ(yᵢ + 1)² is written as cards; no line reads Σ (`need:line.sequence` has Σ, but this is not a sequence).

### `have:` ids that do not do what the list says

- **`have:tpl.fn_relation`**: the list (and `have:line.relation`) says «a chain of = < ≤ > ≥», but the template's `rel` argument refuses `=` (`relArg` in `templatesRelation.ts`: «rel must be <, ≤, > or ≥»). So «g(x) = f(x) pour tout x ≥ 0» has no template: `fn_rewrite` samples all of ℝ and has no interval argument.
- **`have:tpl.fn_variation`**: it is built on the sign of f′. Every 2ème «sens de variation» (by f(a) − f(b)) is outside it, hence `new:tpl.variation_no_derivative`.
- **`have:tpl.int_lines` / `have:line.equiv_n`**: «on a grid of small whole values» is right; a large answer needs the content to move the grid (see above).
- **`have:key.reals`**: no √ key (already noted by the 1s pilot). Al-Kashi lines such as BC = √4900 = 70 or BD = √1914.0625 = 43.75 are rational but cannot be typed.
