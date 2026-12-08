# B1 map: 4s-complexes-transformations (Bac: complex numbers, isometries, déplacements, similitudes, conics)

Written 2026-12-07 against the board on `probability-v2` (after 5fc1149). Index: `docs/exercises/index/4s-complexes-transformations.json`. Mapped: all 21 entries (none is `app:`): 5 own complex exercises, 6 bac complex exercises (Sc. exp, Sc. techniques, Info, Maths), 6 own transformation exercises, 3 bac Maths transformation exercises, 1 conics exercise. Map: `docs/content/b1/4s-complexes-transformations.json`, 190 questions. `python3 -I tools/content/gaps.py` reports no error for this file.

How I judged: Part 1 of `B1_CAPABILITIES.md` says `complex.ts` is an empty stub, there is no plane-geometry or transformation engine, and the parser has no `i`. So every question whose value or claim is a complex number, an affix, a modulus, an argument, or a transformation is `missing` (hard rule 1, rules 6 and 13). I opened `src/method/templatesFunction.ts` (fn_tangent) for the one conics workaround, and `src/content/reasons/reasons.json` for the reason cards (25 `cx.*`, 38 `tr.*` and the `ge.*` cards cover this unit's «car …» well).

## Counts by status

| status | questions |
|---|---|
| ok | 0 |
| extend | 1 |
| missing | 189 |
| **total** | **190** |

By exercise:

| exercise | questions | extend | missing | missing ids |
|---|---|---|---|---|
| 4s-ct-cpx-1 | 9 | 0 | 9 | complex (engine, line, equation, geometry), exact_real, letters, PointPlacer |
| 4s-ct-cpx-2 | 8 | 0 | 8 | complex ×4, exact_real, polynomial, letters, areas |
| 4s-ct-cpx-3 | 8 | 0 | 8 | complex ×4, exact_real, angle, solution_set, GeometryCanvas |
| 4s-ct-cpx-4 | 9 | 0 | 9 | complex ×4, exact_real, angle, trig, LocusTracer |
| 4s-ct-cpx-5 | 9 | 0 | 9 | complex (engine, line, geometry), letters, angle, exact_real, LocusTracer, ComplexPlane, GeometryCanvas |
| 4s-ct-bac-se-2026p-3 | 12 | 0 | 12 | complex ×4, exact_real, trig, angle, letters, relation_const, solution_set, GeometryCanvas |
| 4s-ct-bac-se-2023p-2 | 12 | 0 | 12 | complex ×4, exact_real, letters, GeometryCanvas |
| 4s-ct-bac-st-2025c-2 | 11 | 0 | 11 | complex ×4, exact_real, trig, letters, solution_set, areas |
| 4s-ct-bac-st-2023p-1 | 11 | 0 | 11 | complex ×4, exact_real, angle, solution_set, areas, PointPlacer, GeometryCanvas |
| 4s-ct-bac-si-2025p-1 | 10 | 0 | 10 | complex ×4, exact_real, areas, analytic_geometry, geo_claims, PointPlacer |
| 4s-ct-bac-m-2024p-1 | 9 | 0 | 9 | complex ×4, exact_real, angle, trig, geo_values, ComplexPlane, GeometryCanvas |
| 4s-ct-iso-1 | 6 | 0 | 6 | engine.geo2d, transformations, angle, vector, GeometryCanvas |
| 4s-ct-iso-2 | 7 | 0 | 7 | engine.geo2d, transformations, angle, vector, GeometryCanvas |
| 4s-ct-bac-m-2019c-1 | 3 | 0 | 3 | engine.geo2d, transformations, vector, GeometryCanvas |
| 4s-ct-dep-1 | 6 | 0 | 6 | engine.geo2d, transformations, angle, GeometryCanvas |
| 4s-ct-dep-2 | 8 | 0 | 8 | engine.geo2d, transformations, vector, LocusTracer, GeometryCanvas |
| 4s-ct-bac-m-2025c-3 | 9 | 0 | 9 | engine.geo2d, transformations, geo_claims, geo_values, angle, GeometryCanvas |
| 4s-ct-sim-1 | 8 | 0 | 8 | engine.geo2d, transformations, geo_values, angle, vector, complex ×4 (écriture complexe), GeometryCanvas |
| 4s-ct-sim-2 | 11 | 0 | 11 | engine.geo2d, transformations, geo_claims, angle, vector, exact_real, complex ×4, GeometryCanvas |
| 4s-ct-bac-m-2025p-1 | 13 | 0 | 13 | engine.geo2d, transformations, geo_claims, geo_values, angle, vector, exact_real, GeometryCanvas |
| 4s-ct-con-1 | 11 | 1 | 10 | conics, analytic_geometry, letters, exact_real, vector, integral, primitive, AreaUnderCurve |

«complex ×4» = `need:engine.complex`, `need:line.complex`, `need:tpl.complex_equation`, `need:tpl.complex_geometry`.

## The 10 missing ids used most

| id | questions | exercises |
|---|---|---|
| `need:engine.complex` | 98 | 13 |
| `need:line.complex` | 98 | 13 |
| `need:engine.geo2d` | 64 | 9 |
| `need:tpl.complex_geometry` | 62 | 13 |
| `need:tpl.transformations` | 62 | 9 |
| `need:line.exact_real` | 57 | 14 |
| `need:tpl.complex_equation` | 38 | 12 |
| `need:line.angle` | 24 | 13 |
| `need:comp.GeometryCanvas` | 22 | 15 |
| `need:line.letters` | 17 | 7 |

Then: `need:line.vector` 14 q (8 ex), `need:tpl.geo_claims` 12 (4), `need:tpl.trig` 8 (4), `need:tpl.geo_values` 6 (4), `need:tpl.conics` 6 (1), `need:tpl.areas` 5 (4), `need:comp.LocusTracer` 5 (3), `need:tpl.analytic_geometry` 5 (2), `need:line.solution_set` 4 (4), `need:comp.PointPlacer` 3 (3), `need:comp.ComplexPlane` 2 (2), `need:line.relation_const` 2 (1), and one question each for `need:tpl.polynomial`, `need:line.integral`, `need:tpl.primitive`, `need:comp.AreaUnderCurve`. No `new:` id was needed.

## Buildable today

None. No question is `ok`. The one `extend` is 4s-ct-con-1 A3a (the tangent to the parabola y² = 4x at A(4 ; 4)), played through `have:tpl.fn_tangent` on the arc y = 2√x (f(4) = 4 and f′(4) = 1/2 are fractions), with x − 2y + 4 = 0 as a closing pick (rule 15).

Even with the whole complex set built (the four complex ids + `need:line.exact_real` + `need:line.angle`), no complex exercise becomes fully playable: each one also has a «Construire / Placer» question (`need:comp.GeometryCanvas` or `need:comp.PointPlacer`), a cartesian equation in x and y (`need:line.letters`), an «ou» chain (`need:line.solution_set`) or a trig formula (`need:tpl.trig`). The transformation exercises need `need:engine.geo2d` + `need:tpl.transformations` + `need:comp.GeometryCanvas` on every exercise, plus `need:line.angle` / `need:line.vector`.

## How I applied the rules here

- **Complex lines and √ / π.** Values like √3 + i, 2√2, e^(iπ/6), arg ≡ π/12 also carry `need:line.exact_real` (rule 19): 57 of the 98 complex questions. If `need:line.complex` is built to read √ and π itself, B2 can fold these two together for this unit.
- **Oriented angles.** `need:line.angle` is listed when the student writes an angle «≡ … [2π]» (or [π]): (OA→, OB→), arg conditions, the angle of a rotation or a similitude. A plain exponential form (module + argument as one value) is `need:line.complex` only.
- **Real letters inside complex lines.** z = 1 + ib (b real), r and θ in z = re^(iθ), z = x + iy: `need:line.letters` (rule 18). A parameter θ inside e^(iθ) alone is left to `need:line.complex` («a parameter θ by sampling»).
- **Figures (rule 9).** Every «Construire» / «Placer» is a component step (`need:comp.GeometryCanvas` with `have:generic.plan`, or `need:comp.PointPlacer` for points from coordinates). In the transformation exercises the figure drawn from data (square, rectangle, triangle, the annex figure) is counted once, on the first question.
- **QCM and vrai/faux.** The pick (`have:generic.cards`, `have:proof.true_false`) is listed, but the composition it names must be computed (`need:engine.geo2d` + `need:tpl.transformations`), so these are `missing` (rule 6).
- **Loci.** `need:comp.LocusTracer` is listed on «Déterminer l'ensemble des points» questions (the visual); «Montrer que Γ est …» questions carry only the engine ids.
- **Splits (rule 11).** A value then a construction under one number is split: B1 2b.i / 2b.ii, sim-2 3b.i / 3b.ii, B9 3c.i / 3c.ii; B4 4 is split into the nature (4.i) and the area (4.ii).

## What does not fit the scheme

- **Two engines for the same claim.** The écriture complexe of a similitude (sim-1 5, sim-2 4) and the «z′ = f(z)» questions sit between `need:engine.complex` and `need:engine.geo2d`; the list says the geo2d engine treats transformations «as complex maps». I listed `need:engine.complex` + `need:tpl.complex_geometry` + `need:tpl.transformations` there and no `need:engine.geo2d`. B2 may want one engine for both.
- **Identities on a constraint.** B1 4a and 4b (z z̄ = a z̄ + ā z only on the circle ζ; r = 4cos(θ − π/6)) use `need:line.relation_const`, whose text speaks of a constant like α. It is the closest id («identities that hold only on a constraint»).
- **aⁿ real ⟺ n = 6k** (cpx-3 4b): an angle congruence that ends on a set of whole numbers. I used `need:line.angle` + `need:line.solution_set`; it also touches arithmetic.
- **Conics.** `need:tpl.conics` (one exercise, a «faded» chapter) is used only by 4s-ct-con-1. The reason library has `ge.parabole` but no ellipse card. The area under the arc (A5) is a plain integral question (`need:line.integral`).
- **Remarkable points** (orthocentre, B5 2d; incentre, B9 4c) are figure claims (`need:tpl.geo_claims`) proved with complex numbers; reason cards exist (`ge.hauteurs-orthocentre`, `ge.bissectrices-cercle-inscrit`).
