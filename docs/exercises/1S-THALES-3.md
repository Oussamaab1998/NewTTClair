# 1s-thales-3

- Chapter: `1s.theoreme-de-thales-et-sa-reciproque` (Théorème de Thalès et sa réciproque, year 1s)
- Subject: analysis (the pilots of the batch use analysis; no algebra/geometry subject yet)
- Source: `docs/exercises/1s/CH02_THALES.md`, exercise 3 (our own, «hard» level of D128 A5); values checked by `docs/exercises/1s/check_ch02.py`
- Model in the app: `1s-thales-2` (pack G1 pilot), `1s-ang-3`
- Built by session d5 builder of batch D5 (`docs/content/D_BATCH5.md`), 2026-12-12. Generator: shared notes folder `th3/` (`./run.sh <stage>`: q.py figures, q1.py 1.a/1.b/2, q2.py 3.a-3.c, q3.py 4.a-4.d, mis.py, gen_ex.py, gen_trips.py, gen_help.py + help_a.py/help_b.py).
- Stage: 3 passes (`npm run check:exercise -- 1s-thales-3 --stage 3 --fast`); waits for registration and stage 4.

## Stage 0: the plan

Parallel batch: nothing new, defaults used (every piece exists: `tpl.geo_values`, `tpl.geo_claims`, `gl.*` reason cards, `comp.GeometryCanvas` pinned).

The exercise (French, as printed): ABC est un triangle tel que AB = 6 cm, AC = 9 cm et BC = 12 cm. K et L sont les points du segment [BC] tels que BK = KL = LC. Faire une figure. 1. La parallèle à (AB) passant par K coupe [AC] en M. a) Calculer CM et KM. b) En déduire AM. 2. La parallèle à (AC) passant par L coupe [AB] en N. Calculer BN et LN, puis AN. 3. a) Montrer que (MN) // (BC). b) Calculer MN. c) En déduire que le quadrilatère NMLK est un parallélogramme. 4. Les droites (KM) et (LN) se coupent en G. Soit J = B*C. a) Justifier que J = K*L. b) Dans le triangle JBA, la parallèle à (AB) passant par K coupe [JA] en G₁. Montrer que JG₁ = (1/3) JA. c) Dans le triangle JCA, la parallèle à (AC) passant par L coupe [JA] en G₂. Montrer que JG₂ = (1/3) JA. d) En déduire que G₁ = G₂ = G, puis que G est le centre de gravité du triangle ABC.

The figure (one PointDef list, `q.py` FIG / FIG4): B(0,0), C(12,0), A(99/24, √(36 − (99/24)²)) so AB = 6, AC = 9; K, L along [BC] at 1/3, 2/3; M = parallel to (AB) through K ∩ (AC); N = parallel to (AC) through L ∩ (AB); J = B*C; G = (KM) ∩ (LN); G1, G2 = the two parallels ∩ (JA). Every value below is a `target` of a method block, so the build checks it on this figure (check_ch02 agrees).

| Q | Template | Steps (cards) | Engine values | Reason card |
|---|---|---|---|---|
| 1.a | geo_values | rapports (pick), CK, CM, KM, conclusion (pick) | CK = 8, CM = 6, KM = 4 | gl.thales (C; K, B; M, A) |
| 1.b | geo_values | M ∈ [AC] (pick), AM, conclusion | AM = 3 | — |
| 2 | geo_values | rapports, BN, LN, AN, conclusion | BN = 4, LN = 6, AN = 2 | gl.thales (B; L, C; N, A) |
| 3.a | geo_claims | théorème (pick), AN/AB, AM/AC, (MN) // (BC), conclusion | 1/3, 1/3 | gl.thales-reciproque (A; N, B; M, C) |
| 3.b | geo_values | rapports, MN, conclusion | MN = 4 | gl.thales (A; N, B; M, C) |
| 3.c | geo_claims | propriété (pick), KL, «NMLK parallélogramme», conclusion | KL = 4 | none (see deviations) |
| 4.a | geo_claims | J entre K et L (pick), JK, JL, «J = K*L», conclusion | JK = JL = 2 | — |
| 4.b | geo_values | rapports, JG1/JA (given), conclusion | 1/3 | gl.thales (J; K, B; G1, A) |
| 4.c | geo_values | rapports, JG2/JA (given), conclusion | 1/3 | gl.thales (J; L, C; G2, A) |
| 4.d | geo_claims | G₁ = G₂ = G (pick), AG/AJ, «G centre de gravité de ABC», conclusion | 2/3 | none |

Slips with a line (`mut.` in the misconceptions file): th3_mauvais_morceau (CM = AC/3, KM = AB/3, BN, LN, CK = BK, KL = BL, JK = BK), th3_rapport_inverse, th3_somme (AM = AC + CM, AN = AB + BN), th3_rapport_morceaux (AN/NB, AM/MC, JK/KB…), th3_mauvaise_droite ((MN) // (AC)), th3_gravite_tiers (AG/AJ = JG/JA). Pick-only: th3_sommet, th3_direct_reciproque, th3_un_rapport, th3_parallelogramme_parallele, th3_milieu_distance, th3_deux_points.

Help (own numbers, never the exercise's): triangle RST with RP = 7, RS = 11, RT = 22, ST = 33 (ratio 7/11); segment [UV] = 20 with UW = 13; quadrilateral EFGH with EF = HG = 7; segment [UV] = 36, midpoint I, UP = 11, UQ = 25; triangle RST with median RI = 21 (RG = 14). Pictures: read-only GeometryCanvas of each model.

## Decisions

- «Faire une figure» is not a step: the figure is given, pinned (GeometryCanvas folded above the board; 3.x adds [MN] and the shaded NMLK, 4.x adds G, J and the median [AJ]).
- G₁, G₂: point ids `G1`, `G2` in the figure; a line writes `JG1/JA` (G then 1). The wording shows G₁ and math `G_{1}`.
- 4.b, 4.c: «Montrer que JG₁ = (1/3) JA» is a value line JG1/JA = 1/3 marked `given`, so copying the goal finishes nothing.
- 4.d: «G₁ = G₂ = G» is the opening pick (no claim reader for «G1 = G2»), then the value AG/AJ = 2/3, then the claim «G centre de gravité de ABC».

## Deviations and limits met

- 3.c: no `gl.*` card for «deux côtés opposés parallèles et de même longueur» (only `gl.parallelogramme-cotes` with both pairs parallel, and the diagonals card). The step has no bound reason card; the property is the opening pick. Candidate card for a later G pack: `gl.parallelogramme-cotes-egaux`.
- 4.a, 4.d: no reason card either (midpoint from lengths; `gl.centre-gravite` is the forward property, its converse is not a card).
- The claim fills «NMLK {}» with the chip «parallélogramme» and «G centre de gravité de {}» pass the help fill check; whether the student pad has the words to type them was not tried on the simulator.

## Open questions (owner; defaults taken)

- None new.

## Tutor notes

For `src/ai/packs/notes.ts` (`TUTOR_NOTES['1s-thales-3']`), stage 4. The pinned figure is a GeometryCanvas of the triangle ABC with the ticks BK = KL = LC; tapping a point writes its letter.

- th3Q1a: Thalès in the triangle CBA from the vertex C, (KM) ∥ (BA). First CK = CL + LK = 8 (two pieces of 4), so CK/CB = 8/12 = 2/3; then CM = 9 × 2/3 = 6 and KM = 6 × 2/3 = 4. Typical slips: one piece instead of two (CM = 3, KM = 2), the ratio upside down (CM = 13.5), ratios from B. Help picture: read-only GeometryCanvas of a triangle RST with (PQ) ∥ (ST) and RP/RS = 7/11.
- th3Q1b: M ∈ [AC], so AM = AC − CM = 9 − 6 = 3. Slip: adding (AM = 15). Picture: a GeometryCanvas segment [UV] cut at W (13 + 7 = 20).
- th3Q2: Thalès in BCA from B, (LN) ∥ (CA), BL = 8, BL/BC = 2/3: BN = 4, LN = 6, then AN = AB − BN = 2. Same slips as 1.a. Picture: the RST triangle, then the cut segment for AN.
- th3Q3a: the converse in ABC from A: AN/AB = 2/6 = 1/3 and AM/AC = 3/9 = 1/3, same order, so (MN) ∥ (BC). Main mistake: using Thalès itself (the parallel is what we prove), or one ratio alone; the line slip AM/MC = 1/2 divides by the piece. Picture: RST with RP/RS = RQ/RT = 7/11.
- th3Q3b: now (MN) ∥ (BC) is known, Thalès from A: MN/BC = AN/AB = 1/3, MN = 4. Slips: AN/NB gives 6, inverse gives 36.
- th3Q3c: (NM) ∥ (KL) because (BC) is (KL); NM = KL = 4; a non-crossed quadrilateral with two opposite sides parallel and equal is a parallelogram. Main mistake: parallel alone (a trapezoid) or calling it a losange. Picture: GeometryCanvas of a parallelogram EFGH with the arrow and tick marks.
- th3Q4a: J = B*C, BJ = 6, and BK = 4 < 6 < 8 = BL, so J ∈ [KL]; JK = JL = 2, so J = K*L. Mistake: equal distances without J on [KL]. Picture: a GeometryCanvas segment [UV] with its midpoint I between P and Q (IP = IQ = 7).
- th3Q4b: Thalès in JBA from J, (KG₁) ∥ (BA): JG₁/JA = JK/JB = 2/6 = 1/3. Slip: JK/KB = 1/2 (the piece). The student writes G₁ as G then 1 on the pad. Picture: the RST triangle.
- th3Q4c: the same in JCA from J with L: JG₂/JA = JL/JC = 2/6 = 1/3.
- th3Q4d: G₁ and G₂ are on [JA] at the same distance from J, so they are one point; it lies on (KM) and on (LN), so it is G. [AJ] is the median from A and AG/AJ = 1 − 1/3 = 2/3, so G is the centre of gravity. Slip: AG = AJ/3 (measured from the wrong end). Picture: a GeometryCanvas triangle RST with two medians meeting at G (RG = 14, GI = 7 on RI = 21).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
