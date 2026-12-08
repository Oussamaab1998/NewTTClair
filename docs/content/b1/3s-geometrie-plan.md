# B1 map: 3s-geometrie-plan (3ème, géométrie plane, trigonométrie, complexes)

Map: `docs/content/b1/3s-geometrie-plan.json`. Index: `docs/exercises/index/3s-geometrie-plan.json` (23 exercises, none `app:`). Sources read: `docs/exercises/3se/T2_CH01` to `T2_CH04`, `docs/exercises/3s/3s-geometrie-plan/ANGLES_ORIENTES.md`, `TRIGONOMETRIE.md`, `ROTATIONS.md`. Checked with `python3 -I tools/content/gaps.py`: 0 map errors.

Mapper, 2026-12-07.

## Counts

- 223 questions in 23 exercises (scalar product 3, oriented angles 5, trigonometry 8, complex 4, rotations 3).
- `ok`: 20. `extend`: 4. `missing`: 199.

The 20 `ok` rows are all trigonometric identities «pour tout réel x» (cos 3x, r cos(x − φ), linearisation, factor forms, the identity QCMs), played with `have:tpl.fn_rewrite` on `have:line.expr_x` (sin, cos, π are on the Fonctions keys; 3ème works in radians, so rule 12 does not apply), plus `3s-gp-tr-4` 4b (a domain picked from the sign table, rule 16).

The 4 `extend` rows:
- `3s-gp-tr-1` 3b and 4c: a trig inequation on a bounded interval whose answer is ONE interval (−π/12 ≤ x ≤ 7π/12). Workaround: `have:tpl.fn_equiv` on D = ]−π, π] (sin is in the parser, π ends are read, see `src/method/trigPoints.test.ts`). The arc read on the circle stays a card.
- `3s-gp-tr-7` 2b.i and `3s-gp-tr-8` 3: a double inequality (−1 ≤ f(x) ≤ 3) with `have:tpl.fn_relation`, which takes one claim.

## The 10 most used `need:` / `new:` ids

| id | questions | exercises |
|---|---|---|
| `need:engine.geo2d` | 101 | 12 |
| `need:line.exact_real` | 52 | 16 |
| `need:tpl.trig` | 46 | 12 |
| `need:tpl.geo_values` | 42 | 10 |
| `need:line.angle` | 42 | 9 |
| `need:engine.complex` | 41 | 4 |
| `need:line.vector` | 37 | 7 |
| `need:line.complex` | 30 | 4 |
| `need:tpl.geo_claims` | 27 | 9 |
| `need:tpl.complex_geometry` | 20 | 3 |

The others: `tpl.complex_equation` 19, `line.solution_set` 17, `tpl.transformations` 17, `line.letters` 15, `tpl.analytic_geometry` 14, `proof.reasons_lower` 13, `comp.GeometryCanvas` 10 (one per exercise with a figure, rule 9), `comp.LocusTracer` 9, `tpl.fn_value` 5, `line.system` 4, `comp.TrigCircle` 4, `tpl.polynomial` 3, `key.more_functions` 2, `tpl.areas` 2, `comp.TableBuilder` 1, `comp.ComplexPlane` 1, `comp.PointPlacer` 1. No `new:` id was needed.

## Buildable today

None. Every exercise has at least one `missing` question.

The cheapest wins in this unit (greedy, unit only):
1. `need:line.exact_real` + `need:tpl.trig`: `3s-gp-tr-6` and `3s-gp-tr-8` become buildable (tr-8 with its one `extend`).
2. + `need:tpl.fn_value`: `3s-gp-tr-7`.
3. Then `need:line.solution_set` (+ `need:comp.TrigCircle`) opens `tr-1`, `tr-3`; `need:tpl.polynomial` opens `tr-2`, `tr-5`; `need:comp.TableBuilder` opens `tr-4`.

So the 8 trigonometry exercises are reachable with five pieces that are all needed elsewhere too. Oriented angles, scalar product and rotations all wait for `need:engine.geo2d` with `need:line.angle` (oriented angles), `need:line.vector` (scalar product) and `need:tpl.transformations` (rotations). Complex numbers wait for the whole complex family.

## How I mapped (choices another mapper should know)

- **Principal measures** (29π/3 → −π/3, Chasles on abstract u, v, w): `need:tpl.trig` + `need:line.angle` (no figure, so no `engine.geo2d`). Placing the points on the trigonometric circle adds `need:comp.TrigCircle`.
- **Oriented angles on a figure**: `need:engine.geo2d` + `need:line.angle` + `need:tpl.geo_values` (the measure is the value); claims (aligned, parallel, perpendicular, nature) use `need:tpl.geo_claims` + `have:proof.chain`.
- **Scalar product**: `need:line.vector` (scalar product, norms, coordinates) + `need:tpl.geo_values`; in a repère also `need:tpl.analytic_geometry`. Line equations and identities in x and y add `need:line.letters`.
- **Trig equations** in ℝ or on an interval with two or more solutions: `need:tpl.trig` + `need:line.solution_set`. I assumed `tpl.trig` carries the «+ 2kπ» families (its row says so); I did not add `need:line.param` for x and k sharing a line (see below).
- **Exact trig values** (cos(π/12) = (√6 + √2)/4): `need:tpl.trig` + `need:line.exact_real`. A value that is a fraction (S = 2, S = 3/2, cos a = −4/5) uses `have:line.real_value` or `have:line.calc`.
- **«Calculer f(0), f(π/6)…»** for a trig function: `need:tpl.fn_value` (no template asks for a plain f(a) today), with `need:line.exact_real` when a value is 1 + √3.
- **Sets of points** (lignes de niveau, «Déterminer l'ensemble»): `need:comp.LocusTracer` for naming the set, with the engine of the subject. Complex sets use `need:tpl.complex_geometry`.
- **Approximate angles in radians** (≈ 1.38 rad from cos = √7/14): `need:key.more_functions` (arccos).
- **Rotations**: `need:engine.geo2d` + `need:tpl.transformations`, with `need:tpl.geo_claims` for natures and `need:line.angle` for angles.
- **Figures** (rule 9): `need:comp.GeometryCanvas` once per synthetic exercise on its first figure question, or on its «Faire une figure» question (ao-3, ao-4). Placing complex points from affixes is `need:comp.PointPlacer`; «représenter» a complex set is `need:comp.ComplexPlane`.
- **Splits** (rule 11): `3s-gp-tr-1` 4b.i / 4b.ii (solve, then check π/12) and `3s-gp-tr-7` 2b.i / 2b.ii (the bound, then the values reaching it).
- **Reasons**: I used `have:proof.reasons` where a bac card fits 3ème as it is: `ge.chasles-angles`, `ge.angle-inscrit`, `ge.angles-alignement-orthogonalite`, `ge.produit-scalaire`, `ge.triangle-equilateral`, `tr.rotation-caracterisation`, `tr.centre-rotation`, `tr.composee-rotations-translations`, `cx.module-argument-produit`. I used `need:proof.reasons_lower` where no card exists (see below).

## What does not fit the scheme

- **x and k in one line.** «x = 13π/24 + kπ» is a line where x and the whole letter k meet. Rule 18 would ask for `need:line.param`; the `tpl.trig` row says it covers «solutions + 2kπ». I left `line.param` out (7 rows solved in ℝ). B2 should decide which piece owns it.
- **Trig inequations to one interval.** `fn_equiv` already compares truth sets by sampling and reads π ends, so it may play them now (I wrote `extend`). Not tested on a trig chain.
- **`3s-gp-tr-4` 4b** is `ok` by rule 16 (the union [0, π/6] ∪ [5π/6, 2π[ picked), but the sign table of 4a it comes from is `missing` (`need:comp.TableBuilder`). The pick has no checked chain before it today.
- **QCMs and vrai/faux** (ps-3 A, tr-6 A, cx-3 A): mapped with the piece that computes the value behind the right option, plus `have:generic.cards` or `have:proof.true_false`.
- **Lengths in a letter** (`3s-gp-rot-2` 3c, 3d: DE = 2a, GD = 2a√3/3): `need:line.letters` + `need:line.exact_real`.

### `have:` ids that do not do what the list says

- **`have:proof.reasons`**: the list says the geometry cards are bac level only and sends 1ère to 3ème to `need:proof.reasons_lower`. For 3ème that is too strict: oriented angles, the angle inscrit, rotations, module and argument are 3ème topics and their bac cards fit as written. What is really missing for 3ème: Al-Kashi, the théorème de la médiane, the projection rule AB·AC = AB·AH, the déterminant as u′·v, the isosceles-triangle rule for oriented angles, the cas d'égalité des triangles, vector Chasles, and every trigonometric formula (addition, duplication, angles associés, cos a = cos b ⟺ …). The library has no trigonometry subject at all.
- **`need:line.exact_real` is partly there.** `fn_tangent`'s `slopeExact` already judges constant lines such as `f'(0) = −4sin(−π/3)` then `2sqrt(3)` with `judgeExprLine` (`src/method/trigPoints.test.ts`). The same judge on constant expressions might cover many exact trig values (cos(π/12) written down to (√6 + √2)/4) without a new number system. Worth a check in B2.
- **`have:key.reals`**: π is readable on an analysis value line (`trigPoints.test.ts`), but the value row (`REAL_ROW` = e, power, ln) has no π, sin or cos key, so f(π/6) cannot be typed there.
