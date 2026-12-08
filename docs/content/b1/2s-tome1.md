# B1 map: 2s-tome1 (2ème Sciences, tome 1)

Map: `docs/content/b1/2s-tome1.json`. Index: `docs/exercises/index/2s-tome1.json` (27 exercises, none `app:`). Sources read: `docs/exercises/2sc/T1_CH01_CALCUL_DANS_R.md` to `T1_CH09_ROTATIONS.md` (statements and corrigés). Checked with `python3 -I tools/content/gaps.py`: 0 map errors.

Mapper, 2026-12-07.

## Counts

- 254 questions in 27 exercises.
- `ok`: 12. `extend`: 5. `missing`: 237.

The `ok` rows are rewritings in x or n and one inequality claim, all on built templates:
- `tpl.fn_rewrite`: ch02-2 B1b, B4a, B4c.i; ch03-1 5b; ch03-3 3b, 5a; ch09-1 3c.
- `tpl.fn_relation` + `tpl.fn_equiv`: ch02-1 1b; ch02-2 B1a.
- `tpl.int_lines`: ch04-2 3a, ch04-3 2a (identities in n), ch04-3 3c (⇔ chain on k).

The `extend` rows:
- 3 rows are a form that is not printed («Écrire sous forme canonique», «Factoriser»): ch02-1 1a, 2b; ch02-2 B2a. `fn_rewrite` hard-codes `given: true` (`src/method/templatesFunction.ts`), so it needs a `given: false` arg.
- 2 rows are inequations whose answer is one interval, played through `fn_equiv` as a workaround: ch01-2 3b (|x + 1| ≤ 2), ch01-3 2c ((2x − 1)/(x + 3) ≤ 1).

## The 10 most used `need:` ids

| id | questions | exercises |
|---|---|---|
| `need:engine.geo2d` | 139 | 15 |
| `need:proof.reasons_lower` | 76 | 16 |
| `need:line.vector` | 75 | 13 |
| `need:tpl.transformations` | 67 | 9 |
| `need:tpl.geo_claims` | 49 | 14 |
| `need:line.exact_real` | 35 | 10 |
| `need:comp.GeometryCanvas` | 29 | 13 |
| `need:line.solution_set` | 27 | 11 |
| `need:tpl.polynomial` | 27 | 7 |
| `need:tpl.barycentre` | 27 | 5 |

The others: `need:tpl.numbers` 25, `need:engine.arith` 23, `need:line.letters` 22, `need:tpl.analytic_geometry` 18, `need:tpl.integers_basic` 16, `need:tpl.geo_values` 11, `need:comp.LocusTracer` 10, `need:tpl.absolute_value` 8, `need:comp.TableBuilder` 6, `need:tpl.fn_value` 6, `need:tpl.residues` 4, `need:tpl.areas` 4, `need:line.relation_const` 3, `need:line.system` 1, `need:tpl.trig` 1.

I needed no `new:` id.

## Buildable today

None. Every exercise has at least one `missing` question. The tome has two halves:

- **Chapters 1 to 4 (numbers, second degree, polynomials, arithmetic; 12 exercises).** They are blocked by a few mid-size pieces, not by an engine. In greedy order: `tpl.polynomial` + `line.solution_set` + `line.letters` unlock ch02-3. Then `comp.TableBuilder` unlocks ch02-1, and `tpl.fn_value` unlocks ch02-2, ch03-1 and ch03-2. `line.exact_real` + `tpl.numbers` + `tpl.absolute_value` unlock ch01-1 and ch01-2. Arithmetic needs `engine.arith` + `tpl.integers_basic` (+ `tpl.residues` for ch04-1 and ch04-3).
- **Chapters 5 to 9 (vectors, barycentre, translations, homotheties, rotations; 15 exercises).** Nothing moves without `engine.geo2d` + `tpl.geo_claims` + `proof.reasons_lower` + `GeometryCanvas`. With those, `tpl.transformations` unlocks ch09-3, then `line.vector` unlocks ch07-1 and ch07-3, then `tpl.analytic_geometry`, `tpl.barycentre`, `LocusTracer` and `tpl.geo_values` unlock most of the rest.

## How I mapped (choices another mapper should know)

- **Radicals** (ch01, the roots of the second degree, lengths like 2√5): `need:tpl.numbers` (the 2ème number skill) + `need:line.exact_real` (the value itself), by rule 19. When the value is a whole number but the lines hold √3 (ch01-2 1c, ch01-3 1c), I used `have:line.real_value` + `need:tpl.numbers` and noted that the value pad has no √ key.
- **Equations with two solutions** (x = a ou x = b, S = {…}): `need:line.solution_set`, because `line.equiv_x` refuses «ou». **Inequations whose answer is one interval** stay on `have:tpl.fn_equiv` (−3 ≤ x ≤ 1, −√3 < x < √3). **Unions** need `need:line.solution_set`.
- **Sign tables** («Dresser le tableau de signe», the sign of a product or a quotient): `need:comp.TableBuilder`. The sign of one trinôme alone is under `need:tpl.polynomial`.
- **Δ, roots, factorisation by a root, identification, sum and product of roots, degree**: `need:tpl.polynomial`. Writing a printed form (P(x)/(x² − 9) = (x + 2)(2x − 1)/(x + 3)) is `have:tpl.fn_rewrite`.
- **Letters** (rule 18): a substitution X = x², the parameter a in P(3) = 27 + 9a, m, n, p by identification, x₁ and x₂, φ, t, L, R, q in n = 5q + r. Each is `need:line.letters`. The golden-ratio reductions (φ³ = 2φ + 1 using φ² = φ + 1) are `need:line.relation_const`.
- **Plain values** (prices at L = 30, P(1), Q(3), the other side 60 − 2 × 15): `need:tpl.fn_value`. No template computes them (rule 6).
- **Arithmetic**: `need:engine.arith` on every question whose claim or value is about integers, with `need:tpl.integers_basic` (criteria, remainders, gcd, divisors) or `need:tpl.residues` (case split by remainder). Identities in n are `have:tpl.int_lines`. The reasons are `have:proof.reasons`: the bac arithmetic cards (`ar.divisibilite-combinaison`, `ar.parite`, `ar.pgcd`, `ar.consecutifs-premiers-entre-eux`) fit 2ème.
- **Geometry**: `need:engine.geo2d` everywhere. Then:
  - `need:line.vector` for vector equalities and Chasles chains;
  - `need:tpl.geo_claims` for claims (parallel, aligned, midpoint, nature);
  - `need:tpl.geo_values` for lengths and angles;
  - `need:tpl.barycentre`, `need:tpl.transformations` and `need:tpl.analytic_geometry` (repère) by chapter;
  - `have:proof.chain` + `need:proof.reasons_lower` for every «Montrer que» (rule: 1ère to 3ème reasons).
- **`need:comp.GeometryCanvas`** by rule 9: once per exercise on its first question for the statement figure, and on each «Construire / Placer / Faire une figure». Where a question both proves and constructs, I split it by rule 11 (`2a.i` proof, `2a.ii` construction): 9 splits. «Déterminer l'ensemble des points» is `need:comp.LocusTracer`. Repère exercises (ch05-2, ch05-3) have no figure.
- **Modelling cards** (the enclos side 60 − 2x, Pythagore before d² or S(x)): a `have:generic.cards` card, then `have:tpl.fn_rewrite` to the printed form, so they can be `ok`.

## What does not fit the scheme

- **Radians in 2ème geometry** (ch09-1 1b, 4b: angles π/6, 5π/12, an arc length π√2). `need:tpl.geo_values` describes angles in degrees, and `need:tpl.trig` covers degree/radian conversion (ch09-1 1a). I used `tpl.geo_values` + `line.exact_real` with a note. B2 should say whether `geo_values` takes radians.
- **An «arbre de choix» in arithmetic** (ch04-1 4b): a tree of remainders. `have:generic.figure_tree` is a probability tree only. I used `need:tpl.residues` + `have:proof.cases` + a card. No new id, because the residue table does the same job.
- **Unknown digits** (4c17, 6a3b, 5a6b): `need:line.letters` for the digit letters plus `need:engine.arith`. Nothing names «a digit from 0 to 9» as a constraint. The engine's brute force (in `engine.arith`) covers it.
- **The enclos label «d² = …»** (ch02-2 B4a, B4c): I counted the line from x² + (60 − 2x)², with «d² =» left on the paper skeleton. If the board wants the student to write «d² =», that is `line.letters`.
- **Domains** (ch03-1 5a, ch03-3 3a): the domain itself may be a pick (rule 16), but the chain before it (x² − 9 = 0 ⇔ x = 3 ou x = −3) needs «ou», so these are `missing` through `line.solution_set`.

## `have:` ids that do not do what the list says

- **`have:tpl.fn_rewrite`** is right as written («factorising to a printed form»), but mappers should know that `given: true` is hard-coded. «Écrire sous forme canonique» and «Factoriser» without a printed target are therefore `extend`, not `ok`.
- **`have:key.reals`** still has no √ key (`REAL_ROW` = e, pow, ln in `src/lesson/worksheet/keys.ts`). So a whole-number value reached through radicals («a + b = (2 − √3) + (2 + √3) = 4») cannot be typed on a value line. The 1ère pilot reported this too.
- **`have:proof.reasons`**: the arithmetic and transformation cards exist, but they are bac cards. There are no cards for the 2ème divisibility criteria (by 3, 4, 8, 9, 11, 25), and none for the 2ème non-oriented rotation («tourner de α dans le sens direct»). I used `need:proof.reasons_lower` for the geometry proofs and kept `have:proof.reasons` for the arithmetic proofs (combination, parity, gcd).
