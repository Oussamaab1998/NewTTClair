# 4. The finished plan doc of 2s-gan-1, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/2S-GAN-1.md =====
# 2s-gan-1

- Chapter: `2s-sc.geometrie-analytique` (Géométrie analytique, year 2s, sciences)
- Subject: analysis
- Source: our own exercise, `docs/exercises/2sc/T2_CH06_GEOMETRIE_ANALYTIQUE.md#exercice-1` (check `docs/exercises/2sc/check_t2_ch06.py`)
- Model in the app: `1s-repere-3` (pack V2)
- Stage: 3 (stages 1 to 3 pass with `--fast`); the coordinator's go (pack V, 2026-12-14) stands for stage 0
- Generator: side-session notes `pack-v2/gan1/` (`q.py`, `mis.py`, `gen_ex.py`, `gen_trips.py`, `gen_help.py` +
  `help_a/b/c.py`, `./run.sh <stage>`; briefs `BUILD_BRIEF.md`, `HELP_BRIEF.md`)

## Stage 0: the plan

Orthonormal repère, A(−2 ; 1), B(2 ; 3), C(4 ; −1). The paper's Ω (midpoint of [AC]) is named I in the app (point
names are capitals); the meeting point of 5.b is named L («On note L(x ; y) leur point d'intersection»). Every value is
checked by the engine (`src/engine/repere.ts`) on the fixed figure when the graph is built.

| Part | Asked | Template | His lines |
|---|---|---|---|
| gan1Q1a (1.a) | →AB, →AC | repere_values | →AB = (2 − (−2) ; 3 − 1) = (4 ; 2), →AC(6 ; −2) |
| gan1Q1b (1.a suite, 1.b) | det, a base, not aligned | repere_values | det(→AB, →AC) = 4(−2) − 6 × 2 = −20; conclude pick: ≠ 0 |
| gan1Q1c (1.c) | E on the x-axis, A, B, E aligned | repere_values, unknown E + meet | →AE = (x + 2 ; −1), det = −2x − 8 = 0, E(−4 ; 0) |
| gan1Q2a (2.a) | (AB) cartesian | repere_equations | det(→AM, →AB) = 0 ⟺ … ⟺ x − 2y + 4 = 0 |
| gan1Q2b (2.b) | reduced, slope, direction vector | repere_equations | y = ½x + 2; conclude pick: ½ and (2 ; 1) |
| gan1Q2c (2.c) | Δ through C parallel to (AB) | repere_equations | det(→CM, (2 ; 1)) = 0 ⟺ x − 2y − 6 = 0 |
| gan1Q3a (3.a) | (BC) reduced | repere_equations + nameless value | m′ = (−1 − 3)/(4 − 2) = −2; y = −2(x − 2) + 3 ⟺ y = −2x + 7 |
| gan1Q3a2 (3.a suite) | (AB) ⟂ (BC) | repere_values + claim | ½ × (−2) = −1; (AB) ⟂ (BC) |
| gan1Q3b (3.b) | BA, BC, nature | repere_values + claim | BA = BC = 2√5; ABC rectangle isocèle en B |
| gan1Q3c (3.c) | D, the square, D ∈ Δ | repere_values (unknown D) + nameless + claim | D(0 ; −3); 0 − 2(−3) − 6 = 0; ABCD carré |
| gan1Q4a (4.a) | d(C, (AB)), compare with BC | repere_values, nameless | \|4 − 2(−1) + 4\|/√5 = 10/√5 = 2√5; conclude pick: B is the projection |
| gan1Q4b (4.b) | area of ABCD | repere_values | AB² = 20 |
| gan1Q5a (5.a) | I, Δ′ with normal →AC | repere_equations + value | I(1 ; 0); 6(x − 1) − 2(y − 0) = 0 ⟺ 3x − y − 3 = 0 |
| gan1Q5b (5.b) | sécantes, the meeting point | repere_values (nameless + unknown L + meet) + claim | 3(−2) − (−1)1 = −5; y = 3x − 3, …, L(2 ; 3); L = B |
| gan1Q5c (5.c) | D ∈ Δ′, médiatrice, diagonal | repere_values nameless + claim | 3 × 0 − (−3) − 3 = 0; (BD) médiatrice de [AC] |

Nothing is «Bientôt»: 15 of 15 parts on the board.

## What is new for the app (V2, 2026-12-14, on the coordinator's brief «a small V2 extension … with tests»)

- `meet` on a value step with `unknown` (`src/engine/repere.ts` `linearAtPoint`, `src/method/repLine.ts`,
  `src/method/templatesRepere.ts`): an equation in x and y is a step when it is linear (each component of a pair too)
  and true at the unknown point: the point where two lines meet (5.b), and E(x ; 0) on an axis (1.c). Without `meet`,
  x and y on both sides must still be an identity (a point from a condition).
- A nameless step whose chain ends on a content `knownWrong` value names that slip (4.a: 10/5 = 2, no root).
- The distance from a point to a line needs no code: the nameless value `abs(det(vec(AB), vec(AC)))/AB`.
- Tests: `src/method/packV2.test.ts` (+7).

## Decisions

- Question ids `gan1Q…` (the builder found `gn1Q…` taken by 3s-se-generalites-ex1); misconception ids stay `gn1_*`.
- 1.a and 1.b: the det is its own part (1.a suite), whose conclude pick answers 1.b (the claims have no negation).
- 3.a split in two (5 cards at most). The hints show the point form y = −2(x − 2) + 3, and in 5.a the normal-vector
  form 6(x − 1) − 2(y − 0) = 0: a line with the letter p or c does not read on the board.
- The paper has two parts: questions 1 to 4 (the statement and A, B, C), question 5 («Soit I le milieu du segment [AC]»).

## Tutor notes (for `TUTOR_NOTES['2s-gan-1']` at stage 4, English, hybridOnly)

- gan1Q1a: components = arrival minus start. Picture: GeometryCanvas `grid` + `vectors`, an arrow of its own with its staircase.
- gan1Q1b: det(→u, →v) = xy′ − yx′; ≠ 0 means not colinear: a base, the three points not aligned. Picture: two arrows of its own, not parallel.
- gan1Q1c: a point of the x-axis is E(x ; 0); aligned ⟺ det(→AB, →AE) = 0, an equation in x. Picture: a line of its own crossing the x-axis.
- gan1Q2a: M(x ; y) ∈ (AB) ⟺ det(→AM, →AB) = 0. Picture: a free point M on a line with →AM and →AB colinear.
- gan1Q2b: isolate y: the slope is the number before x, a direction vector is (−b ; a) = (2 ; 1). Picture: a line with its staircase «+2 →, +1 ↑».
- gan1Q2c: parallel lines share a direction vector; same det method from C. Picture: two parallel lines of its own.
- gan1Q3a: slope m′ = Δy/Δx, then the line through B. Picture: the staircase between two points of its own.
- gan1Q3a2: in an orthonormal repère, two lines are perpendicular when the product of the slopes is −1. Picture: two perpendicular staircases (+2, +1) and (+1, −2).
- gan1Q3b: distances with the root of the sum of squares; right angle from 3.a, equal sides: right isosceles in B. Picture: a right isosceles triangle of its own on the grid.
- gan1Q3c: D(x ; y) with →AD = →BC; a parallelogram with a right angle and equal adjacent sides is a square; D ∈ Δ by substituting. Picture: a square of its own on the grid.
- gan1Q4a: d(M, ax + by + c = 0) = |ax_M + by_M + c|/√(a² + b²); = BC because B is the orthogonal projection of C on (AB). Picture: a point, a line and the perpendicular segment.
- gan1Q4b: area of a square = side². Picture: a square of its own.
- gan1Q5a: the midpoint by the mean; a line of normal vector (a ; b) is ax + by + c = 0, through I. Picture: a line with a normal arrow.
- gan1Q5b: ab′ − a′b ≠ 0 means secant; substitute to find L, which is B. Picture: two crossing lines of its own.
- gan1Q5c: D ∈ Δ′ by substituting; through the midpoint and perpendicular to (AC): the médiatrice, here the diagonal (BD) of the square. Picture: a square with its two diagonals.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

