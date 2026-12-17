# 4. The finished plan doc of 1s-somvec-1, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/1S-SOMVEC-1.md =====
# 1s-somvec-1

- Chapter: `1s.somme-de-vecteurs` (Somme de deux vecteurs - Vecteurs colinéaires, year 1s)
- Subject: analysis (geometry on the board: `vec_lines`, `vec_claim`, `geo_claims`)
- Source: our own exercise, `docs/exercises/1s/CH05_SOMME_VECTEURS_COLINEAIRES.md` «Exercice 1» (checked by `check_ch05.py`)
- Pilot of pack V, slice V1 (`docs/content/PACK_V_PLAN.md`; owner's answer 2026-12-14: mockup A «Flèche sur le pad», every default)
- Generator: `side-session-notes/<coordinator>/pack-v/somvec1/` (q.py, mis.py, gen_ex.py, gen_trips.py, gen_help.py, help_*.py; `./run.sh <stage>`)
- Stage: 3 passes (`--fast`); waiting for stage 4 (register, play test, tutor notes in `notes.ts`)

## Stage 0: the plan

Owner's answer: 2026-12-14, «A, keep defaults» for pack V (D128 note). Parallel batch: the pieces this plan needs are the V1 pieces built in this session; nothing else new.

The exercise, as printed:

> ABC est un triangle. On note I le milieu de [BC] et J le milieu de [AC].
> 1. a) Construire le point D tel que →AD = →AB + →AC. Quelle est la nature du quadrilatère ABDC ?
>    b) Montrer que I est le milieu de [AD]. En déduire que →AB + →AC = 2→AI.
> 2. Construire le point E tel que →BE = →BA + →BC.
>    a) Montrer que →CE = →BA et que →CD = →AB.
>    b) En déduire que →CD + →CE = →0, puis que C est le milieu de [DE].
> 3. a) Montrer que →ED = 2→AB.
>    b) Que peut-on en déduire pour les droites (AB) et (ED) ? Comparer les distances ED et AB. Quelle est la nature du quadrilatère ABDE ?
> 4. On note G le centre de gravité du triangle ABC.
>    a) Exprimer →AG en fonction de →AI, puis en fonction de →AD.
>    b) Montrer que →GB + →GC = 2→GI.
>    c) On note G′ le symétrique de G par rapport à I. Montrer que G est le milieu de [AG′]. En déduire que →GA + →GB + →GC = →0.
> 5. a) Montrer que J est le milieu de [BE].
>    b) En déduire que →BG = (1/3)→BE. Que peut-on dire des points B, G et E ?

The figure (one list of points, A B C free, so every claim is checked on 6 positions): I = B*C, J = A*C,
D = B + →AC, E = A + →BC, G centroid, G′ along [G, I] with k = 2. Every vector equality and claim below is
checked by the engine when the graph is built (`vecEqual` / `checkGeoClaim`: «always» on the 6 positions).

| q | Template | Steps (plan cards) | He writes | Reason |
|---|---|---|---|---|
| 1a | geo_claims | idea (pick), claim, conclude (pick) | «ABDC parallélogramme» | gl.regle-parallelogramme |
| 1b | vec_lines | idea (pick: the diagonals), vector, conclude | →AB + →AC = →AD = 2→AI (given) | pick |
| 2 | — | «Bientôt» | (a construction: E is drawn on the figure) | |
| 2a | vec_lines | idea, vector, vector2, conclude | →CE = →BA ; →CD = →AB | gl.regle-parallelogramme (BAEC) |
| 2b | vec_claim | idea, vector, claim, conclude | →CD + →CE = →AB + →BA = →0 (given); C = D*E | gl.milieu-vecteurs |
| 3a | vec_lines | idea, vector, conclude | →ED = →EC + →CD = →AB + →AB = 2→AB (given) | gl.milieu-vecteurs |
| 3b | geo_claims | idea, claim, claim2, claim3, conclude | (AB) // (ED) ; ED = 2*AB ; ABDE trapèze | gl.colineaires-paralleles |
| 4a | vec_lines | idea, vector, vector2, conclude | →AG = (2/3)→AI ; →AG = (1/3)→AD | pick |
| 4b | vec_lines | idea, vector, conclude | →GB + →GC = →GI + →IB + →GI + →IC = 2→GI (given) | gl.milieu-vecteurs (I of [BC]) |
| 4c | vec_lines | idea (pick: G midpoint of [AG′]), vector, conclude | →GA + →GB + →GC = →GA + 2→GI = →0 (given) | gl.milieu-vecteurs (G of [AG′]) |
| 5a | geo_claims | idea, claim, conclude | J = B*E | pick |
| 5b | vec_claim | idea, vector, claim, conclude | →BG = (2/3)→BJ = (1/3)→BE (given); B, G, E alignés | gl.colineaires-alignes |

Own slips (`1s-somvec-1.misconceptions.json`): sv1_parallelogramme_ordre, sv1_longueur_vecteur, sv1_diagonales,
sv1_somme_difference, sv1_milieu_egaux, sv1_milieu_point, sv1_colineaires_perpendiculaires, sv1_longueur_double,
sv1_trapeze_parallelogramme, sv1_centre_tiers, sv1_alignes_paralleles; with the shared `mut.vec_*` slips of V1.

## Decisions

- Question 2 «Construire E» is «Bientôt»: a construction is not a vector line, and `geo_place` places a point on a drawn object, which E is not. D and E are drawn on the exercise figure from the start.
- 1a «Construire D»: the construction is shown on the figure; the question built is the nature of ABDC.
- 4c: «G milieu de [AG′]» is the idea pick (lengths on the median), the line is the vector sum to →0.
- Every derja sentence and card is `reviewed: false`.

## Open questions

None for the owner. Unsure words are listed in the pack V report (`pack-v/NOTE.md`).

## Tutor notes (for `TUTOR_NOTES['1s-somvec-1']` at stage 4, English, hybridOnly)

- sv1Q1a: The parallelogram rule: two vectors from the same point A add along the diagonal [AD]. Name the quadrilateral in the order of its tour (A, B, D, C), never ABCD. Picture: GeometryCanvas of a small triangle with the two vectors from one point and their sum drawn as arrows (`vectors` prop), the fourth vertex dashed.
- sv1Q1b: The diagonals of a parallelogram share their midpoint, so I (midpoint of [BC]) is the midpoint of [AD]; then →AD = 2→AI. Picture: GeometryCanvas of a parallelogram with both diagonals and their common midpoint, arrows →AD and →AI.
- sv1Q2a: Opposite sides of a parallelogram are the same vector when read in the same direction (BAEC: →BA = →CE). The common mistake is the reversed vector. Picture: GeometryCanvas of a parallelogram with two arrows on opposite sides, same direction (ok), and one reversed (off, dashed).
- sv1Q2b: Replace with 2a, then Chasles: →AB + →BA = →AA = →0; a sum from C equal to →0 means C is the midpoint. Picture: GeometryCanvas of a segment with its midpoint and two arrows from the midpoint to the ends.
- sv1Q3a: Chasles through C: →ED = →EC + →CD; →EC is the opposite of →CE = →BA, so →EC = →AB. Picture: GeometryCanvas with arrows head to tail (K→L, L→M, K→M), then a parallelogram with one reversed arrow dashed.
- sv1Q3b: →ED = 2→AB: collinear vectors give parallel lines and ED = 2AB; two parallel sides of different lengths make a trapezoid, not a parallelogram. Picture: GeometryCanvas of a trapezoid with the two parallel arrows, one twice the other.
- sv1Q4a: The centroid is two thirds of the median from the vertex: →AG = (2/3)→AI, and →AI = (1/2)→AD gives (1/3)→AD. Picture: GeometryCanvas of a triangle with one median and G marked, arrows →AG and →AI.
- sv1Q4b: Chasles through the midpoint I in both vectors; →IB + →IC = →0 because I is the midpoint. Picture: GeometryCanvas with the two arrows from I to B and to C, opposite.
- sv1Q4c: G is the midpoint of [AG′] (AG = (2/3)AI = GG′); then →GA + 2→GI = →GA + →GG′ = →0. Picture: GeometryCanvas of the median AI extended to G′, with arrows →GA and →GG′ opposite.
- sv1Q5a: BAEC is a parallelogram; its diagonals [BE] and [AC] share their midpoint J. Picture: GeometryCanvas of a parallelogram with both diagonals.
- sv1Q5b: G on the median [BJ] at two thirds from B, J midpoint of [BE], so →BG = (1/3)→BE; collinear vectors from the same point give aligned points. Picture: GeometryCanvas of the segment [BE] with J and G marked and the arrows →BG, →BE.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

