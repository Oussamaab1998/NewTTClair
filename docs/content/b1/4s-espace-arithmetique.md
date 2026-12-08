# B1 map: 4s-espace-arithmetique (Bac: space geometry, arithmetic, matrices and systems for Info)

Written 2026-12-07 against the board on `probability-v2` (after 5fc1149), with `B1_CAPABILITIES.md` rules 1 to 20. Index: `docs/exercises/index/4s-espace-arithmetique.json`. Mapped: all 19 entries (no `app:` entry in this unit): 3 own space exercises, 5 own arithmetic exercises, 2 own matrix exercises, 9 bac exercises (Maths, Sc. exp, Sc. techniques, Sc. info). Map: `docs/content/b1/4s-espace-arithmetique.json`, 159 questions. `python3 -I tools/content/gaps.py` reports no error.

How I judged `have:`: space, arithmetic and matrices have no engine and no template today (Part 1.9: «absent»). I read `src/method/templatesIntLines.ts` and `src/method/intLetters.ts` to see how much of the arithmetic the whole-number lines can carry: formulas and ⇔ chains in n, k, m on a grid of whole values with **min ≥ 0** (`readLetters` refuses a negative min, so k ∈ ℤ is not possible today).

## Counts by status

| status | questions |
|---|---|
| ok | 2 |
| extend | 2 |
| missing | 155 |
| **total** | **159** |

By exercise:

| exercise | ok | extend | missing | missing ids |
|---|---|---|---|---|
| 4s-ea-espace-1 | 0 | 0 | 8 | engine.space, tpl.space, line.vector, line.exact_real |
| 4s-ea-espace-2 | 0 | 0 | 10 | the space three, line.letters, line.exact_real |
| 4s-ea-espace-3 | 0 | 0 | 8 | the space three, line.letters, line.exact_real, line.solution_set, tpl.absolute_value |
| 4s-ea-arith-1 | 0 | 0 | 8 | engine.arith, line.congruence, tpl.residues, comp.ArithBoards |
| 4s-ea-arith-2 | 1 | 0 | 9 | engine.arith, line.congruence, tpl.residues, comp.ArithBoards |
| 4s-ea-arith-3 | 0 | 1 | 5 | engine.arith, line.congruence, tpl.euclid_bezout, tpl.residues, comp.ArithBoards |
| 4s-ea-arith-4 | 0 | 1 | 6 | engine.arith, line.congruence, tpl.euclid_bezout, tpl.residues |
| 4s-ea-arith-5 | 0 | 0 | 10 | engine.arith, line.congruence, tpl.residues |
| 4s-ea-matrices-1 | 0 | 0 | 10 | tpl.matrix, line.system, new:line.matrix_algebra |
| 4s-ea-matrices-2 | 0 | 0 | 7 | tpl.matrix, line.system, line.letters, tpl.fn_value, new:line.matrix_algebra |
| 4s-ea-bac-m-2019p-2 | 0 | 0 | 7 | the space three, line.letters, line.exact_real, line.solution_set, tpl.transformations |
| 4s-ea-bac-m-2023c-4 | 0 | 0 | 6 | engine.arith, line.congruence, tpl.residues, comp.ArithBoards |
| 4s-ea-bac-m-2024p-4 | 0 | 0 | 7 | engine.arith, line.congruence, tpl.euclid_bezout, tpl.residues, comp.ArithBoards |
| 4s-ea-bac-se-2024p-4 | 0 | 0 | 11 | the space three, line.letters, line.solution_set, tpl.absolute_value |
| 4s-ea-bac-se-2025p-2 | 0 | 0 | 9 | the space three, line.letters, line.exact_real, tpl.absolute_value |
| 4s-ea-bac-st-2022p-1 | 0 | 0 | 11 | the space three, line.letters, line.exact_real |
| 4s-ea-bac-st-2026p-2 | 0 | 0 | 11 | the space three, line.letters, line.exact_real |
| 4s-ea-bac-si-2025p-2 | 0 | 0 | 6 | engine.arith, line.congruence, tpl.euclid_bezout |
| 4s-ea-bac-si-2025p-3 | 1 | 0 | 6 | tpl.matrix, line.system, new:line.matrix_algebra |

«The space three» = `need:engine.space` + `need:tpl.space` + `need:line.vector`. Every space question needs all three: the coordinates, the products and the norms are vector lines, and every value or claim comes from the space engine.

## The 10 missing ids used most

| id | questions | exercises |
|---|---|---|
| `need:engine.space` | 75 | 8 |
| `need:tpl.space` | 75 | 8 |
| `need:line.vector` | 75 | 8 |
| `need:engine.arith` | 57 | 8 |
| `need:line.congruence` | 48 | 8 |
| `need:line.letters` | 34 | 8 |
| `need:tpl.residues` | 28 | 7 |
| `need:tpl.matrix` | 20 | 3 |
| `need:line.exact_real` | 18 | 7 |
| `need:tpl.euclid_bezout` | 13 | 4 |

Then: `need:comp.ArithBoards` 6 q (residue tables to fill and the Euclid ladder), `new:line.matrix_algebra` 4, `need:line.system` 4, `need:tpl.absolute_value` 3, `need:line.solution_set` 3, `need:tpl.fn_value` 1, `need:tpl.transformations` 1 (homotheties of space, B1 3c).

Notes on the ids:
- `need:line.letters` is mostly the space equations: a plane or a sphere in x, y, z (several real letters), a parametric line in t, a parameter m, λ or t alone (|m − 3| = 9, d(J, P) = 3t + 3, 16 + (1 + λ)² = (λ − 1)² + 4). Also det(A_α) = 7 − α.
- `need:line.exact_real`: √3, √6, 2√2, √5, 2√5, √14, √2, 7√13/2, (4/3)√2, −4/√65, 6√t. When the question can compare squares (AB² = 24 > 9) I did not list it.
- The one `new:` id, **`new:line.matrix_algebra`**: lines in matrix letters (M² − 5M + 6I₃ = O ⟹ M(5I₃ − M) = 6I₃ ⟹ M⁻¹ = ⅙(5I₃ − M); M³ = 19M − 30I₃; A × (½B) = I₃; BX = Y ⟹ X = AY), judged by the matrix engine (substitute the matrices, compare entries). `need:tpl.matrix` covers sums, products, determinants and inverses with numbers, not lines in the letters M, I₃, X. It could merge into `need:tpl.matrix` in B2.

The 2 `extend` (both through `have:tpl.int_lines`, a workaround by rule 15):
- arith-3 q2: 0 < 3 + 12k < 50 ⟺ 0 ≤ k ≤ 3. It needs k ∈ ℤ (a negative min, refused today by `readLetters`) and a double inequality in the ⇔ chain; the four couples stay a pick.
- arith-4 q3 (colis): 250 ≤ 47 + 88k ≤ 350 ⟺ k = 3, then N = 311. A double inequality on k ≥ 0. N = 47 + 88k is an input from 2b, which is itself missing.

The 2 `ok`:
- arith-2 1a.i: 2a − b = 2(n + 4) − (2n + 3) = 5, a line in n (`have:tpl.int_lines`). The «tout diviseur commun divise 5» half is split off as 1a.ii, missing (`need:engine.arith`).
- bac-si-2025p-3 4b: read the triple of 3b as the three prices (input + pick). Its values come from 3b, which needs `need:tpl.matrix`.

## Exercises buildable today (every question `ok`)

None, and none is close: space, arithmetic and matrices have no engine. The smallest sets of pieces that would open whole exercises:
- **Arithmetic** (8 exercises): `need:engine.arith` + `need:line.congruence` + `need:tpl.residues` open arith-1, arith-5 and bac-m-2023c-4 (with `need:comp.ArithBoards` for arith-1 and 2023c-4); add `need:tpl.euclid_bezout` for arith-3, arith-4, bac-m-2024p-4 and bac-si-2025p-2 (bac-si-2025p-2 needs only engine.arith, line.congruence and euclid_bezout).
- **Matrices** (3 exercises): `need:tpl.matrix` + `need:line.system` + `new:line.matrix_algebra` open matrices-1 and bac-si-2025p-3; matrices-2 also needs `need:line.letters` (α) and `need:tpl.fn_value` (f(4)).
- **Space** (8 exercises): the space three + `need:line.letters` + `need:line.exact_real` open espace-1, espace-2, bac-st-2022p-1 and bac-st-2026p-2; add `need:tpl.absolute_value` + `need:line.solution_set` for espace-3, bac-se-2024p-4, bac-se-2025p-2; add `need:tpl.transformations` for bac-m-2019p-2.

## What does not fit the scheme

- **No figure in these statements.** Every space exercise is given by coordinates only (the bac papers print no figure). By rule 9, `need:comp.SolidViewer` is listed nowhere: there is no exam picture to draw and no question asks to build or read a figure. Yet a 3-D picture (a plane cutting a sphere, the projected centre, the section circle) would clearly help a struggling student. B2 may want to count SolidViewer as a picture (shown through `have:generic.picture` once the component is built) for all 8 space exercises.
- **Proof claims in space and arithmetic** («donc (AD) ⊥ (ABC)», «d divise 5», «P = (OAB)») can only be picked sentences today (Part 1.2). I mapped them with `have:proof.chain` / `proof.equiv` / `proof.cases` / `proof.contradiction` + `have:proof.reasons` plus the subject's engine. The reason library has only 10 space cards and 24 arithmetic cards: Gauss, Fermat, «7 premier, 7 | X² ⟹ 7 | X», «une droite coupe une sphère en au plus deux points», «plan tangent ⊥ rayon» should be checked against it when the pieces are built.
- **Integers in ℤ.** Every arithmetic answer is in ℤ (k ∈ ℤ, x = 6 + 7k). `have:line.equiv_n` and `have:tpl.int_lines` read whole numbers ≥ 0 only. This is part of `need:line.congruence` («k ∈ ℤ»), but a negative min in `readLetters` alone would already open the two `extend` questions.
- **Decimals as data** (bac-si-2025p-3: 40,6 ; 29,2 ; 60,2 and the answer 5,6 ; 7,8 ; 4). `need:tpl.matrix` must take decimal entries and give decimal answers (exact as fractions).
- **x is an integer in arithmetic** (Pₙ(x) ≡ 0 [7], x² − x ≡ 1 [5]). These lines mix x and n as whole numbers: `need:line.congruence` must read x as an integer letter, unlike every analysis line.
- **One official correction is wrong**: bac Maths 2019 ex. 2, 3c swaps the two homothety centres (noted in the exercise file and in the map's note).
- **Programme limits written into the exercises**: no produit mixte, no déterminant in space (correctif A3), no Cramer in Info. `need:tpl.space` should not need them for this unit.
