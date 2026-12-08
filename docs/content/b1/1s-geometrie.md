# B1 map: 1s-geometrie (1ère année, géométrie)

Map: `docs/content/b1/1s-geometrie.json`. Index: `docs/exercises/index/1s-geometrie.json` (22 exercises, none `app:`). Sources read: `docs/exercises/1s/CH01_ANGLES.md` to `CH08_SECTIONS_PLANES.md`. Checked with `python3 -I tools/content/gaps.py`: 0 map errors.

Pilot mapper, 2026-12-07. Revised the same day to follow «How to use» rules 9 to 19 and the new ids of `B1_CAPABILITIES.md`.

## Counts

- 223 questions in 22 exercises (one more than the first version: `1s-repere-1` 1a is now split, rule 11).
- `ok`: 0. `extend`: 0. `missing`: 223.

The first version had 2 `ok` rows (`1s-trigo-3` A1, A2, identities in an acute angle x). By rule 12 a question in degrees needs `need:tpl.trig`, so they are `missing` now. Their note keeps the workaround: `tpl.fn_rewrite` on `line.expr_x` would check them, because the identity does not depend on the unit.

## The 10 most used `need:` ids

| id | questions | exercises |
|---|---|---|
| `need:engine.geo2d` | 188 | 20 |
| `need:proof.reasons_lower` | 154 | 22 |
| `need:tpl.geo_claims` | 93 | 18 |
| `need:tpl.geo_values` | 80 | 15 |
| `need:line.vector` | 54 | 10 |
| `need:tpl.analytic_geometry` | 40 | 4 |
| `need:line.exact_real` | 38 | 12 |
| `need:tpl.numbers` | 31 | 11 |
| `need:tpl.areas` | 26 | 10 |
| `need:tpl.transformations` | 26 | 5 |

The others:

| id | questions | exercises |
|---|---|---|
| `need:comp.GeometryCanvas` | 22 | 17 |
| `need:tpl.trig` | 19 | 3 |
| `need:engine.space` + `need:tpl.space` | 17 each | 2 |
| `need:comp.PointPlacer` | 5 | 3 |
| `need:comp.SolidViewer` | 2 | 2 |
| `need:tpl.absolute_value` | 2 | 1 |
| `need:line.letters` | 2 | 1 |
| `need:comp.LocusTracer` | 1 | 1 |
| `need:line.solution_set` | 1 | 1 |
| `need:line.system` | 1 | 1 |

There are no `new:` ids left (`new:geo.area` is `need:tpl.areas` and `new:geo.place_points` is `need:comp.PointPlacer`).

## Buildable today

None. Even the 1ère reason cards are missing (`need:proof.reasons_lower`, on all 22 exercises).

What each exercise needs beyond the core five ids (`engine.geo2d`, `tpl.geo_values`, `tpl.geo_claims`, `proof.reasons_lower`, `comp.GeometryCanvas`):

| needs beyond the core | exercises |
|---|---|
| nothing more | `1s-ang-1`, `1s-thales-3` |
| `tpl.areas` | `1s-thales-1` |
| `line.vector` | `1s-somvec-1`, `1s-somvec-2`, `1s-somvec-3` |
| `line.vector` + `tpl.transformations` | `1s-transl-2`, `1s-transl-3` (and `1s-transl-1` with `tpl.areas`) |
| `line.exact_real` + `tpl.numbers` | `1s-ang-3`, `1s-thales-2` |

The trigonometry exercises also need `tpl.trig`. The repère exercises need `tpl.analytic_geometry` and `line.vector`, plus `comp.PointPlacer` for three of them. The space exercises need `engine.space`, `tpl.space`, `tpl.areas` and `comp.SolidViewer`.

## How I mapped

- **Values and claims.** A length, an angle in degrees or a ratio is `need:tpl.geo_values`. A claim (parallel, perpendicular, midpoint, nature, on a circle, médiatrice, centre de gravité) is `need:tpl.geo_claims`. «Compute, then deduce» questions list both. `need:engine.geo2d` goes on every plane question, because only that engine computes those values and claims (rule 13).
- **Reasons and proofs.** Every «car …» is `need:proof.reasons_lower`; there is no `have:proof.reasons` left (Bac only). A «Montrer que» keeps `have:proof.chain`.
- **Figures (rule 9).** `need:comp.GeometryCanvas` goes on:
  - the first question of each exercise with an exam figure;
  - questions where the student builds something (Construire, Faire une figure, the partage of a segment, an angle with tan = 3/4).

  Other canvas cases:
  - `1s-trigo-3`: the figure is on B4, because Partie A has no figure.
  - `1s-somvec-2`: it is on question 1, as the rule says, though the figure is only used from question 2.

  `need:comp.PointPlacer` is used when points are placed or coordinates read on a grid: `1s-repere-1` 1a.ii, `1s-repere-3` 1, and `1s-qdt-1` 1a, 2a, 4b (in 4b the sense of the turn is read on the grid). `need:comp.SolidViewer` is on the first question of each space exercise. I dropped `need:comp.RightTriangleTrig`: it only illustrates.
- **Numbers.**
  - Fractions use `have:line.calc` + `have:key.calc`.
  - Rational values written with squares use `have:line.real_value` + `have:key.reals`.
  - √ or π values use `need:line.exact_real`.
  - `need:tpl.numbers` is added when the number skill itself is asked: simplest radical form, rounding «à 0.01 près», the conjugate.
- **Areas, perimeters, volumes, scale.** All are `need:tpl.areas`. Volumes of a solid cut by a plane also list `need:engine.space` + `need:tpl.space`. The volume of a whole solid from its given dimensions does not.
- **Type (rule 10).** The type follows the final product: `geo2d.length`, `geo2d.angle`, `geo2d.nature`, `geo2d.parallel`, `geo2d.midpoint`, `geo3d.section`, `geo3d.volume`, and so on. `proof.*` is used once: `1s-thales-1` 3c, «not parallel» by contradiction.
- **Splits (rule 11).**
  - `1s-ang-1` 1 became 1.i (construction) and 1.ii (angle).
  - `1s-repere-1` 1a became 1a.i (abscissas) and 1a.ii (placing).
  - Constructions printed before sub-questions are their own object (`1s-transl-2` 3, `1s-somvec-1` 2).

## What does not fit the scheme

- `1s-ang-2` 3c: a locus whose answer is a set of points (a circle minus two points). I used `need:comp.LocusTracer` + a card. There is no checked way to write a set of points.
- `1s-repere-1` 2b: the points of a line at distance 3 from K. This is |x + 2| = 3 with two answers, so I used `need:tpl.absolute_value` + `need:line.solution_set`.
- `1s-repere-1` 6a: colinearity with an unknown coordinate gives x + 1 = 5k and 10 = 5k, so I used `need:line.system`.
- `1s-sect-2` 1c: a cone development (sector angle 360 × R / l, sector area). I used `need:tpl.areas` + `need:tpl.space`.

## Remarks on the brief

The first-version remarks (naming split parts, the canvas rule, splitting `geo_claims`, areas and point placing, types, exact reals, degrees, reasons for 1ère) are now handled by rules 9 to 19 and the new ids. What is left:

1. **Rule 12 removed this unit's only `ok` rows.** «Never `have:` analysis lines» for degree questions also applies to identities in an acute angle x. Those lines would check them, since the identity holds in any unit. If that is wanted, fine. If not, rule 12 could say «unless the question uses no angle value» and make them `extend` (rule 15).
2. **Rule 9 for exercises without an exam figure** (Partie A has none, a repère exercise where the student places the points): say whether the figure goes on the first question that uses it. I did that for `1s-trigo-3` B4, but followed the rule literally for `1s-somvec-2` question 1.
3. **`have:key.reals` has no √ key.** So «AC = √144 = 12» (a fraction, so `line.real_value` would read it) cannot be typed. It is a one-key extension. I did not mark those rows `extend`, because they are `missing` anyway.
4. **`gaps.py` could check more.** It does not flag a duplicate (exercise, q) pair, and it does not check `type` against the listed families.
