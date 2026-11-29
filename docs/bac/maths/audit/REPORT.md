# Coverage audit: does the plan cover every Bac Maths sub-question?

Done 2026-11-29. Every sub-question of the 18 sessions (2018 to 2026) was mapped to the pieces in [CATALOGUE.md](CATALOGUE.md): what the app has today, plus C1 to C21 from [../CAPABILITIES_PLAN.md](../CAPABILITIES_PLAN.md). One JSON file per session sits in this folder. `python3 -I docs/bac/maths/audit/sum.py docs/bac/maths` checks them against the note tables (0 problems) and adds them up.

Six agents did the mapping from the note files, three sessions each. Each one read the full wording, not only the first-guess column.

## Result

| | Count |
|---|---|
| Sub-questions | 803 |
| With a gap (no piece of the plan covers it, or covers it badly) | **154 (19 %)** |
| Marked « not sure » (a piece probably covers it, to confirm at build time) | 166 (21 %) |
| Exercises with no gap at all | **21 of 73** |
| Exercises with no gap and nothing unsure | 17 of 73 |

**So the first plan was not enough.** With C1 to C21 alone, only 21 exercises could be built completely and well.

By family (a question counted under its main maths piece):

| Family | Sub-questions | With a gap | Unsure |
|---|---|---|---|
| Transformations (T) | 209 | 52 | 55 |
| Arithmetic (A) | 129 | 27 | 27 |
| Existing analysis lines (E) | 126 | 13 | 16 |
| Complex numbers (Z) | 85 | 12 | 14 |
| Integrals (C5) | 75 | 15 | 15 |
| Sequences (C6) | 53 | 9 | 11 |
| Probability (P) | 43 | 6 | 6 |
| Curves (C8), reciprocal (C7), other analysis (C9) | 58 | 8 | 9 |
| Pure proof shape (C1) | 14 | 10 | 10 |
| Space, conics | 11 | 2 | 3 |

Two more facts from the counts:
- **The shared list of reasons is needed everywhere.** `X.reasons` appears in 180 sub-questions across 47 exercises. The plan mentioned it but did not list it as a piece to build.
- **Most-used pieces:** C1.chain (405 sub-questions, 69 exercises), E.limit (108), T.image (105), T.elements (97), A.congruence (92). C1 is confirmed as the first thing to build.

## The gaps, grouped

Counts are sub-questions blocked. The groups come from the agents' gap notes (each session file lists its own).

| # | Gap | Blocks | Sessions | Where it goes in the plan |
|---|---|---|---|---|
| G1 | **Plain figure claims.** Midpoint, equal lengths, the nature of a triangle or quadrilateral, parallel, perpendicular, collinear, concyclic, inscribed angle, bisector, centroid, incentre. Also figures with a non-special angle or a free width (check on random instances with a tolerance), and « for every position of A ». The plan only checked claims about maps (T) and affixes (Z). | 53 | 15 | C15 grows into a figure engine; C22 holds the synthetic reason cards (Thalès, Pythagore, inscribed angle…) |
| G5 | **An integer parameter inside lines** (n, k, m, p, a, d): xⁿ, t²ⁿ, families Fₙ, C(n,k), a sum with n terms, a congruence with a symbolic exponent and a condition (m ≥ 2), a general prime p, a limit with a in ]0, 1[. Nearly every part B or C of an analysis exercise needs it. | 34 | 11 | new **C23** |
| G2 | **Oriented-angle and vector lines**: (u⃗, v⃗) ≡ θ [2π], Chasles for angles and vectors, the scalar product, an angle equation modulo π kept in an interval. | 12 | 5 | new **C25** |
| G3 | **Construction tools**: a compass circle, transfer a length, copy an angle, a ray at a given angle, a bisector, divide a segment in a ratio, line ∩ circle, a free point dragged on a circle. Also given curves used as rulers on an analysis annexe (carry e or 1/e to place a point). | 12 | 7 | C16 (GeometryCanvas) and C8 grow |
| G4 | **More proof shapes**: by contradiction (« il n'existe pas »), analyse then synthèse, double inclusion. Also an open last question with several valid routes, where the app must accept any right chain. | 10 | 7 | C1 grows |
| G8 | **Limits and infinite branches**: a change-of-variable step (X = −1/x², t = 1/x, h = 1/n), the usual limits ln(1+h)/h and (eᵘ − 1)/u, and branch readings (parabolic branch towards (Ox) or (Oy), vertical half-tangent) with their cards. | 9 | 6 | E.limit and X.interpret grow (C9) |
| G7 | **arctan and equations in z and z̄**: tan⁻¹ as a named function (values, limit π/2, derivative 1/(1+x²)), a line written u z + v z̄ = c, a 2×2 system in z and z̄. | 8 | 2 | C7 and C13 grow |
| G6 | **Identities true only through a relation**: f(α) = α, α e^α = 1 (so e^{2α} = 1/α²), or a² + b² = 1 + 2b (M on the circle). Sampling x alone rejects a right line. | 6 | 3 | new **C24** |
| G9 | **Arithmetic extras**: a residue table in two variables, a system of two congruences in two unknowns (two independent parameters), moduli that are not coprime (answer mod the lcm), divisors of a power of a prime, identifying coefficients a, b, c. | 6 | 5 | C11, C12 and E.equiv grow |
| G10 | **Probability extras**: an urn whose replacement depends on the first ball, a law with symbolic n (with G5), picking the integer that maximises E(Xₙ) from a graph. | 3 | 2 | C10 grows |
| G11 | **Areas and curves**: an area by symmetry about y = x, a region bounded by three curves to identify before integrating, a curve sliding to y = φ(x + n). | 4 | 4 | C5 and C8 grow |
| G12 | **Space with a parameter**: a family of spheres S_λ, homotheties between two spheres. | 2 | 1 | C18 grows |

## What each gap needs before it is built

| Needs a mockup (a screen the owner must see) | Needs a short doc (engine or line, no new screen) |
|---|---|
| G1 + G3: GeometryCanvas with its construction tools and figure claims (one canvas, the biggest) | G5: C23 integer parameters |
| G4: new proof shapes, added as boards to the C1 canvas | G6: C24 checking under a relation |
| G2: oriented-angle and vector lines (only the keypad row and how a line reads) | G7, G8, G9, G10, G12: extensions of existing pieces |
| G11: picking a region before computing an area | C22: the shared reason library (a list for a teacher to read, not a screen) |

## Not finished by this audit

- **The 166 « unsure » sub-questions.** A piece probably covers each one; confirm it when the pilot of that piece is built. Most are in transformations (55) and arithmetic (27), the two subjects with no engine yet.
- **The audit maps questions to pieces, not to the quality of help.** Pictures, «Je ne sais pas» levels and derja are checked per exercise at build time, as today.
- **Every gap row falls in one of G1 to G12** (sorted by its gap note, 5 by hand), and each group now has a piece in the plan.

## Second mapping (2026-11-29, after D115 to D120)

The 154 gap rows were mapped again, by three agents, to the new ids and the approved designs (D115 to D120, docs C22, C23, C24). Files: `remap-1.json`, `remap-2.json`, `remap-3.json`, each row with `new_caps`, `covered` and `still_missing`.

| Result | Rows |
|---|---|
| Covered | 149 |
| Partly covered | 5 |
| Not covered | 0 |

The 5 partial rows were each closed by a small addition, written the same day:
- **2023 P Ex3 1a and 2022 C Ex3 A2b:** C23 gets a `where` whose modulus is another parameter (« d divise a + 2 »), and `derived` parameters (m = (p − 2)/3).
- **2018 C Ex3 4a and 2019 C Ex5 3b:** curves used as rulers (C8) may borrow GeometryCanvas tools (length transfer, midpoint, ratio) when the question needs them.
- **2020 C Ex4 A2e:** « tracer » (C8.draw) also checks an infinite branch's direction.

**So every one of the 803 sub-questions now has a piece of the plan to handle it.** On paper only: nothing is built yet.

Two cautions from the agents:
- **Pieces with only a line in the plan.** About 20 covered rows rest on « pieces that grow » that have a single line in the plan and no design doc of their own. They are: E.change_var, X.branch, A.two_var, A.lcm, A.prime_power, E.identify, Z.conj_eq, S.param, C10.dependent, the integer maximiser, C5.symmetry and C7.arctan. Each gets its details in the plan of the piece it extends, written before that piece is built, as for every capability.
- **The inscribed-angle card** (`ge.angle-inscrit`) is written without orientation, while three questions use it with oriented angles. A « check » note now asks the teacher to add the oriented form.
