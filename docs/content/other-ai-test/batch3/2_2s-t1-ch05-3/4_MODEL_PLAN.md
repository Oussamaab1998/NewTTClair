# 4. The finished plan doc of 2s-t1-ch05-1, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/2S-T1-CH05-1.md =====
# 2s-t1-ch05-1

- Chapter: `2s-sc.calcul-vectoriel` (Calcul vectoriel, year 2s, sciences)
- Subject: analysis
- Source: our own exercise, `docs/exercises/2sc/T1_CH05_CALCUL_VECTORIEL.md#exercice-1` (check `docs/exercises/2sc/check_t1_ch05.py`)
- Model in the app: `1s-somvec-1` (pack V1) for questions 1 to 4, `1s-repere-3` (pack V2) for question 5
- Stage: 3 (stages 1 to 3 pass with `--fast`); the coordinator's go (pack V, 2026-12-14) stands for stage 0
- Generator: side-session notes `pack-v2/ch051/` (`q.py` questions 1 to 4, `q5.py` question 5, `mis.py`, `gen_ex.py`,
  `gen_trips.py`, `gen_help.py` + `help_a/b/c.py`, `./run.sh <stage>`)

## Stage 0: the plan

ABC a triangle, I = B*C, G its centroid. E and F with 2→EA + →EB = →0 and →CF = 2→FA. P the symmetric of A about B,
Q with →AQ = (2/3)→AC. Every value below is checked by the engine on the figure (6 positions of the free triangle for
questions 1 to 4; the repère A(0 ; 0), B(1 ; 0), C(0 ; 1) for question 5).

| Part | Asked | Template | Plan cards | His lines |
|---|---|---|---|---|
| c51Q1 (1) | simplify u, v (M any point) | vec_lines | idea (pick), vector, vector2, conclude (pick) | u = … = 2→BA; v = … = →AB |
| c51Q2a (2.a) | →AE = (1/3)→AB, →AF = (1/3)→AC; construct E, F | vec_lines (given) | idea, vector, vector2, conclude (pick: the construction) | 2→EA + →EA + →AB = →0, 3→EA = −→AB, →AE = (1/3)→AB; same for F |
| c51Q2b (2.b) | →EF with →BC; (EF) and (BC) | vec_claim | idea, vector, claim, conclude | →EF = →EA + →AF = … = (1/3)→BC; (EF) // (BC) (gl.colineaires-paralleles) |
| c51Q3a (3.a) | →AG = (1/3)(→AB + →AC) | vec_lines (given) | idea, vector, conclude | 3→GA + →AB + →AC = →0, →AG = (1/3)→AB + (1/3)→AC |
| c51Q3b (3.b) | AEGF parallélogramme | vec_claim | idea, vector, claim, conclude | →AE + →AF = … = →AG; AEGF parallélogramme (gl.regle-parallelogramme) |
| c51Q3c (3.c) | J = E*F is the midpoint of [AG] | geo_claims | idea, claim, conclude | J = A*G |
| c51Q3d (3.c suite) | →AJ = (1/3)→AI | vec_lines (given) | idea (pick: →AG = (2/3)→AI), vector, conclude | →AJ = (1/2)→AG = (1/3)→AI |
| c51Q4 (4) | P, I, Q alignés | vec_claim | idea, vector, vector2, claim, conclude | →PI = −(3/2)→AB + (1/2)→AC (basis); →PQ = … = (4/3)→PI; P, I, Q alignés (gl.colineaires-alignes) |
| c51Q5a (5.a) | I, G, E in (A, →AB, →AC) | repere_values | idea (pick: B(1 ; 0), C(0 ; 1)), coords ×3, conclude | I(1/2 ; 1/2), G(1/3 ; 1/3), E(1/3 ; 0) |
| c51Q5b (5.a suite) | F, P, Q | repere_values | idea, coords ×3, conclude | F(0 ; 1/3), P(2 ; 0), Q(0 ; 2/3) |
| c51Q5c (5.b) | (EF) // (BC) by det | repere_values + claim | idea (pick: xy′ − yx′), coords, coords2, claim, conclude | →EF(−1/3 ; 1/3); det(→EF, →BC) = 0; (EF) // (BC) |
| c51Q5d (5.b suite) | P, I, Q alignés by det | repere_values + claim | idea, coords, claim, conclude | det(→PI, →PQ) = 0; P, I, Q alignés |

Nothing is «Bientôt»: 12 of 12 parts on the board. Nothing new in the app's code for this exercise.

## Decisions

- **The repère (A, →AB, →AC) (rows 5a, 5b) with no new piece.** Coordinates in an affine repère, the determinant's
  zero and alignment do not change under an affine map, so `repere_values` judges question 5 on the repère
  A(0 ; 0), B(1 ; 0), C(0 ; 1); the pinned figure is the ordinary triangle of questions 1 to 4. No distance or
  angle is asked there (they would be wrong in a non-orthonormal repère).
- Questions 3.c, 5.a and 5.b are split in two parts each (a plan holds 5 cards at most); the paper keeps the
  source's wording, the second part labelled «(suite)».
- 2.a «Construire E et F» is the conclude pick (where E and F are: at a third of [AB] and [AC] from A).
- 3.a: the end may be written factored, (1/3)(→AB + →AC) as in the statement, or expanded: the V1 judge accepts
  one number times a simple sum as an end (`factoredForm` in `src/engine/vectors.ts`, added 2026-12-14 on the
  coordinator's go, test in `src/method/packV1.test.ts`).
- Own slips (12, `mis.py`): c51_moins_oublie, c51_bc_somme, c51_tiers_cote, c51_centre_deux_tiers,
  c51_ordre_sommets, c51_milieu_point, c51_paralleles_alignes, c51_repere_longueurs, c51_symetrique_sens,
  c51_det_lignes, c51_det_perpendiculaires, c51_m_reste.

## Tutor notes (for `TUTOR_NOTES['2s-t1-ch05-1']` at stage 4, English, hybridOnly)

- c51Q1: A minus sign turns a vector round (−→MB = →BM); then chain the arrows so each starts where the last ends;
  M disappears. For v, →BC = −→AB + →AC. Picture: GeometryCanvas `vectors` with two chained arrows and their sum.
- c51Q2a: Pass through A inside the defining equality (→EB = →EA + →AB), regroup the unknown vector, divide.
  Construction: E at a third of [AB] from A. Picture: a segment cut in three with the point at the first mark.
- c51Q2b: →EF = →EA + →AF = (1/3)→BC; colinear vectors give parallel lines (gl.colineaires-paralleles).
  Picture: a small triangle with its «third» segment parallel to the base.
- c51Q3a: Pass through A in →GB and →GC: 3→GA + →AB + →AC = →0. End on the expanded form. Picture: the triangle
  with its centroid on the median.
- c51Q3b: →AE + →AF = →AG, the parallelogram rule (gl.regle-parallelogramme); name it in order AEGF (A and G opposite).
  Picture: two arrows from one point and their diagonal.
- c51Q3c: The diagonals of a parallelogram share their midpoint. Picture: a parallelogram with both diagonals.
- c51Q3d: →AJ = (1/2)→AG and →AG = (2/3)→AI. Picture: the median with G at two thirds and J at one third.
- c51Q4: Write →PI and →PQ with →AB and →AC, find k with →PQ = k→PI, conclude aligned (gl.colineaires-alignes).
  Picture: three aligned points with two arrows from the first.
- c51Q5a / c51Q5b: In (A, →AB, →AC), M(x ; y) means →AM = x→AB + y→AC: read the two numbers from the vector
  equalities already proved. B(1 ; 0), C(0 ; 1). Picture: a slanted grid is not drawn; use the words and the
  triangle.
- c51Q5c / c51Q5d: det(→u, →v) = xy′ − yx′; zero means colinear: parallel lines, or aligned points when the two
  vectors share their start. Picture: two parallel arrows on a small grid.

