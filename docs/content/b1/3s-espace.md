# B1 map: 3s-espace (3ème année, géométrie dans l'espace)

Map: `docs/content/b1/3s-espace.json`. Index: `docs/exercises/index/3s-espace.json` (14 exercises, none `app:`). Sources read: `docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md`, `T2_CH06_PRODUIT_SCALAIRE_ESPACE.md`, `T2_CH07_DROITES_ET_PLANS.md`, `docs/exercises/3s/3s-espace/PRODUIT_VECTORIEL.md`, `SPHERE.md`. Checked with `python3 -I tools/content/gaps.py`: 0 map errors.

Mapper, 2026-12-07.

## Counts

- 131 questions in 14 exercises.
- `ok`: 0. `extend`: 0. `missing`: 131.

Every question needs a value or a claim about points, vectors, planes or spheres in space. The app has no space engine (`EXERCISE_SUBJECTS` has the tag `space`, nothing behind it), so rule 13 puts `need:engine.space` on 130 of the 131 questions. The one without it is `3s-esp-sph-1` 1a, which is pure algebra (completing three squares with a parameter).

## The 10 most used `need:` / `new:` ids

| id | questions | exercises |
|---|---|---|
| `need:engine.space` | 130 | 14 |
| `need:tpl.space` | 122 | 14 |
| `need:line.vector` | 90 | 14 |
| `need:proof.reasons_lower` | 71 | 14 |
| `need:line.letters` | 43 | 12 |
| `need:line.exact_real` | 22 | 7 |
| `need:comp.SolidViewer` | 20 | 9 |
| `need:line.system` | 13 | 6 |
| `need:tpl.areas` | 8 | 5 |
| `need:line.param` | 6 | 3 |

The others: `need:tpl.polynomial` 4, `need:line.solution_set` 4 (both only in `3s-esp-sph-1`), `need:tpl.trig` 3. No `new:` id was needed.

## Buildable today

None. These four pieces are needed by every exercise: `engine.space`, `tpl.space`, `line.vector` and `proof.reasons_lower`. With them in place, the exercises still need:

| exercise | still needed |
|---|---|
| `3s-esp-dp-1` | `line.letters` |
| `3s-esp-vec-2` | `line.letters`, `line.system` |
| `3s-esp-dp-2` | `line.letters`, `line.system` |
| `3s-esp-vec-1`, `3s-esp-dp-4` | `line.letters`, `line.system`, `SolidViewer` |
| `3s-esp-dp-3` | `line.letters`, `line.system`, `line.param` |
| `3s-esp-vec-3` | the same plus `SolidViewer` |
| `3s-esp-pv-1` | `line.exact_real`, `tpl.areas`, `SolidViewer` |
| `3s-esp-pv-3` | `line.exact_real`, `line.letters`, `SolidViewer` |
| `3s-esp-pv-2` | `line.exact_real`, `line.letters`, `tpl.areas`, `SolidViewer` |
| `3s-esp-ps-1`, `3s-esp-ps-2`, `3s-esp-ps-3` | `line.exact_real`, `tpl.areas`, `tpl.trig`, `SolidViewer` (and `line.letters` for ps-1 and ps-2) |
| `3s-esp-sph-1` | `line.exact_real`, `line.letters`, `line.param`, `line.solution_set`, `tpl.polynomial` |

The cheapest first exercise is `3s-esp-dp-1` (droite et plan: the core four plus `line.letters`).

## How I mapped (choices another mapper should know)

- **Core of every question:** `need:engine.space` + `need:tpl.space`. I added `need:line.vector` whenever the student writes components, coordinates (x, y, z), a scalar or vector product, a norm, or a vector equality.
- **Lengths and norms** that come out irrational (√2, 3√2, √34, 2√3, 5√14/7) add `need:line.exact_real` (rule 19). Lengths that come out as fractions (SI = 5, BK = 2/3) do not.
- **Letters:** I used `need:line.letters` for the following, when the letter stands alone in its line (rule 18):
  - parametric representations (x = 1 + α);
  - Cartesian equations in x, y, z;
  - unknowns λ, m, a, b in a condition (m + 2 = 0, 25λ − 12 = 0);
  - coordinates in t (M(0, t, 0)).

  I used `need:line.param` only when two letters must be sampled together on one line:
  - the system in a, b with the parameter t (`vec-3` 6b, 6c);
  - the identity in α and m (`dp-3` 2b);
  - the discussion (m + 2)β + 2m − 1 = 0 (`dp-3` 3b);
  - x, y, z with m in the sphere family (`sph-1` 1a, 1b).
- **Systems:** `need:line.system` where the student solves a 3-equation system: a basis, components in a basis, coplanarity, an overdetermined system with no solution, elimination of parameters, the intersection of two planes.
- **Reasons:** the 10 `space` cards (Bac level) cover alignment, plan par trois points, représentation paramétrique, the sphere equation, sphere ∩ plane, systèmes équivalents and the normal of ax + by + cz + d = 0. Where one of these is the reason, I listed `have:proof.reasons`. For the rest I listed `need:proof.reasons_lower`. The missing 3ème cards are listed under «`have:` ids that do not do what the list says» below.
- **`need:comp.SolidViewer` (rule 9):**
  - Once, on the first question, for every exercise whose statement names a solid (cube, tétraèdre, pyramide).
  - On each question where the student reads the cube: the vrai/faux and the QCM on the cube, and the vertex coordinates read off the cube in `vec-1` 2, `pv-1` 2a and `dp-4` 1b.
  - On `vec-3` 5b, where moving t shows the segment K describes.
  - I put none on the pure coordinate exercises with no solid (`vec-2`, `dp-1`, `dp-2`, `dp-3`, `sph-1`).
- **Angles:** π/3 and π/4 from a cosine are `need:line.exact_real` + `need:tpl.trig`. The ≈ 61.9° of `ps-2` 2b (calculator arccos in degrees) is `need:tpl.trig` (rule 12).
- **Areas:** a triangle or square area by base × height is `need:tpl.areas`. An area by ½‖u ∧ v‖ and a pyramid volume stay under `need:tpl.space`.
- **Natures and loci** (équilatéral, isocèle, «Γ est une droite», «K décrit ]IJ[»): a card (`have:generic.cards`) on engine values. They stay `missing` because of the engine.

## What does not fit the scheme

- **Sets of points as answers.** Three questions have one:
  - `vec-3` 5b: K describes the open segment ]IJ[;
  - `pv-3` 4c: Γ is a line, then its parametric representation;
  - `sph-1` 2: Ω_m describes Δ without the segment [Ω₀Ω_{1/2}].

  `need:comp.LocusTracer` is a plane tool, so I used a card plus `SolidViewer` or `line.letters`. A space locus has no checked answer form.
- **Parametric representations are three lines with a shared letter** (x = 1 + α, y = 2 − α, z = −1 + 2α). `need:line.letters` lets the letters be typed, but nothing in the list says the three lines are judged together as one line in space (any point and any colinear direction vector must be accepted). I put that judging inside `need:tpl.space`. B2 should know it is a real part of that template.
- **QCM on vectors (`pv-1` 1)**: the answer is a vector picked among three. I used `have:generic.cards`, with `engine.space` checking the vector so the card is not the only check (rule 6).
- **Synthetic vector proofs with a parameter t (`vec-3` Part A)**: checking «vec(MN) = (1 − t)·vec(AB)» needs a hidden random tetrahedron and t sampled. `need:engine.space` promises the hidden frame, and `need:line.vector` + `need:line.letters` cover the line. Whether vectors and a real letter can share a line is not said in either id.
- **`sph-1` 1a** (completing squares in x, y, z with m) is typed `algebra.identity`. It uses `need:tpl.polynomial` and `need:line.param`, not the space engine.

### `have:` ids that do not do what the list says (for 3ème space)

- **`have:proof.reasons`, the space cards:** they are written for the Bac:
  - `sp.plans-secants` decides with normal vectors and ∧, but 3ème Sc. exp. and Technique do chapter 7 before the scalar product (proportional triplets);
  - `sp.vecteur-normal` speaks of ax + by + cz + d and AB ∧ AC, not «orthogonal to two non-colinear vectors of the plane»;
  - `sp.distance-point-plan` gives the Bac formula, while 3ème computes the distance through the projection.

  Missing for 3ème:
  - Chasles for vectors and the parallelogram rule;
  - famille liée, basis, uniqueness of components, coplanarity by a combination;
  - a line parallel to a plane through a famille liée;
  - u·v = ‖u‖‖v‖cos;
  - a line orthogonal to a plane through two vectors;
  - the volume of a pyramid;
  - parallel planes ⟺ proportional triplets;
  - two lines neither secant nor parallel are not coplanar;
  - i ∧ j = k, u ∧ v = 0 ⟺ colinear, ‖u ∧ v‖ = area;
  - a line and a point off it determine one plane.

  That is why `need:proof.reasons_lower` is on 71 questions.
