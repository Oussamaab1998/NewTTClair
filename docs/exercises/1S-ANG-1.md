# 1ère · Angles · Bissectrice, droites parallèles et losange

**1s-ang-1** · analysis · exercise 1 · 1s-ang-1-0.1.0 · reviewed false

[Paper and correction](1s/CH01_ANGLES.md) · [Chapter checks](1s/check_ch01.py) · [Board tests](../../src/content/help/1s-ang-1.test.ts)

## Stage 0

The common 1ère programme covers `1s.angles`. Omit the section field. Every item fits the existing engine. Separate the construction in 1.i from the third angle in 1.ii so the sum of the two base angles can be used twice. Split 5.a into two boards for four named angles. Each pair has its own check, so a correct number attached to the wrong vertex is distinguishable. The final five steps join the angle proof to the proof about the diagonals.

The warm-up covers the middle letter of an angle, a triangle’s angle sum, a bisector and a straight angle. Use degrees for all angle measures. The construction uses only the given length and angles, a bisector, an intersection and a parallel. The written work needs no trigonometry or similarity theorem.

## Exercice 1 — Bissectrice, angles alternes-internes et correspondants, losange

On construit un triangle ABC tel que BC = 7 cm, l'angle ABC mesure 60° et l'angle ACB mesure 40°.

1. Décrire la construction du triangle ABC, puis calculer l'angle BAC.
2. La bissectrice de l'angle ABC coupe le segment [AC] en D.
   a) Calculer les angles ABD et DBC.
   b) Calculer l'angle ADB, puis l'angle BDC. Contrôler le résultat dans le triangle BDC.
3. La parallèle à (BC) passant par D coupe le segment [AB] en E.
   a) Montrer que l'angle EDB mesure 30°. En déduire la nature du triangle EBD.
   b) Calculer les angles AED et ADE.
4. Soit F le point du segment [BC] tel que l'angle CDF mesure 80°.
   a) Montrer que les droites (DF) et (AB) sont parallèles.
   b) Montrer que le quadrilatère BEDF est un losange.
5. a) Calculer les quatre angles du losange BEDF.
   b) Calculer l'angle BDF. En déduire que la demi-droite [DB) est la bissectrice de l'angle EDF, puis montrer que (EF) ⟂ (BD).

## Construction

GeometryCanvas draws the base first. The two rays meet at A. U and V set the directions of the rays and remain hidden. W sets the bisector from B. Its intersection with [AC] gives D in 2.a. Introduce E in 3.a by drawing the parallel to (BC) through D. In 4.a rotate C around D by −80° to obtain hidden X. Intersect the ray from D through X with [BC] to obtain F. This leaves the parallelism of (DF) and (AB) to be proved. The initial figures contain no answer marks. The separate help diagrams use IJKLMN, including both diagonals for the final proof.

## Boards and decisions

| Board | Paper | Template | Student work in order |
|---|---|---|---|
| an1Q1i | 1.i | geo_values | Choose the 7 cm base and the two rays on the same side. Write the sum 100°. Select the strict comparison with a straight angle that allows the triangle to close. |
| an1Q1ii | 1.ii | geo_values | Choose the triangle sum. Subtract the result of 1.i to find BAC. Check the sum of all three angles. |
| an1Q2a | 2.a | geo_values | Identify ABC as the whole angle. Write both halves separately, naming ABD first and DBC second. Check that they reconstruct ABC. |
| an1Q2b | 2.b | geo_values | Use D on [AC] to identify BAD with BAC. Reuse 1.ii and 2.a for ADB, then take its supplement for BDC. Choose the independent check in BDC with 30°, 40° and 110°. |
| an1Q3a | 3.a | geo_claims | Pick (BD) as transversal. Write EDB using the alternate interior angle DBC. Since EBD equals ABD, name E as the apex of the isosceles triangle. Choose EB = ED. |
| an1Q3b | 3.b | geo_values | Choose the two transversals in order. Use corresponding angles on (AB) for AED and on (AC) for ADE. Pick the common angle at A to check the sum in AED. |
| an1Q4a | 4.a | geo_claims | Pair CDF with CAB. The rays toward C have the same sense and F and B lie on the same side of (AC). Use 1.ii and the given 80° to write the parallelism. Choose the converse for corresponding angles. |
| an1Q4b | 4.b | geo_claims | Choose both pairs of opposite parallels using 4.a and the construction of E. Write the parallelogram first, then the rhombus. Identify 3.a as the source of EB = ED for the adjacent sides. |
| an1Q5ai | 5.a.i | geo_values | Choose the whole angle ABC. Write EBF and use the supplement of AED from 3.b for BED. Check the consecutive angles of the rhombus. |
| an1Q5aii | 5.a.ii | geo_values | Pick the vertex opposite D. Use 5.a.i to write EDF and DFB from their opposite angles. Check that the four angles total 360°. |
| an1Q5b | 5.b | geo_claims | Choose DBA as alternate interior to BDF. Write the measure using 2.a and 4.a. Compare the adjacent halves at D using 3.a and 5.a.ii. Write the bisector ray, then perpendicularity. Select the reason using EB = ED and FB = FD, which put two distinct points on the perpendicular bisector of [BD]. |

## Values and independent checks

Each value below is a `countExpr` call. The first two columns give the engine key and its input. The written geometry targets are independently validated from the constructed points and the reasons bound to those points. The chapter checker agrees with the correction, including the 70° and 110° pair, the two 30° halves at D and the four angles in contour order.

| Key | Expression | Result |
|---|---|---:|
| `n2` | `2` | 2 |
| `n6` | `6` | 6 |
| `n7` | `7` | 7 |
| `n8` | `8` | 8 |
| `n9` | `9` | 9 |
| `n28` | `56/2` | 28 |
| `n30` | `60/2` | 30 |
| `n34` | `68/2` | 34 |
| `n36` | `72/2` | 36 |
| `n40` | `40` | 40 |
| `n46` | `46` | 46 |
| `n49` | `49` | 49 |
| `n52` | `52` | 52 |
| `n56` | `56` | 56 |
| `n60` | `60` | 60 |
| `n62` | `180-72-46` | 62 |
| `n63` | `180-68-49` | 63 |
| `n68` | `68` | 68 |
| `n70` | `180-80-30` | 70 |
| `n72` | `72` | 72 |
| `n80` | `180-60-40` | 80 |
| `n83` | `34+49` | 83 |
| `n90` | `90` | 90 |
| `n100` | `60+40` | 100 |
| `n108` | `180-72` | 108 |
| `n110` | `180-70` | 110 |
| `n112` | `180-68` | 112 |
| `n117` | `68+49` | 117 |
| `n120` | `180-60` | 120 |
| `n124` | `180-56` | 124 |
| `n131` | `63+68` | 131 |
| `n180` | `180` | 180 |
| `n360` | `2*180` | 360 |

## Accepted written lines

Each cell lists the lines in board order. Measures entered with `ang` are in degrees. The first practice uses P, Q, R, S, T, L with QR = 8 cm and base angles 72° and 46°. The second uses K, L, M, N, H, G with LM = 9 cm and base angles 56° and 52°. It reflects the construction below the base, including the sign of the rotation. Each prompt includes its own givens. For 5.b the practices use the angle at the end of the diagonal inside the rhombus, so the large triangle is unnecessary. All proof roles are bound to the letters of that practice.

| Board | Paper | Same structure | Twist |
|---|---|---|---|
| an1Q1i | `ang(ABC)+ang(ACB)=60+40=100` | `ang(PQR)+ang(PRQ)=72+46=118` | `ang(KLM)+ang(KML)=56+52=108` |
| an1Q1ii | `ang(BAC)=180-100=80` | `ang(QPR)=180-118=62` | `ang(LKM)=180-108=72` |
| an1Q2a | `ang(ABD)=60/2=30`<br>`ang(DBC)=60/2=30` | `ang(PQS)=72/2=36`<br>`ang(SQR)=72/2=36` | `ang(KLN)=56/2=28`<br>`ang(NLM)=56/2=28` |
| an1Q2b | `ang(ADB)=180-80-30=70`<br>`ang(BDC)=180-70=110` | `ang(PSQ)=180-62-36=82`<br>`ang(QSR)=180-82=98` | `ang(KNL)=180-72-28=80`<br>`ang(LNM)=180-80=100` |
| an1Q3a | `ang(EDB)=ang(DBC)=30`<br>`EBD isocèle en E` | `ang(TSQ)=ang(SQR)=36`<br>`TQS isocèle en T` | `ang(HNL)=ang(NLM)=28`<br>`HLN isocèle en H` |
| an1Q3b | `ang(AED)=ang(ABC)=60`<br>`ang(ADE)=ang(ACB)=40` | `ang(PTS)=ang(PQR)=72`<br>`ang(PST)=ang(PRQ)=46` | `ang(KHN)=ang(KLM)=56`<br>`ang(KNH)=ang(KML)=52` |
| an1Q4a | `(DF) // (AB)` | `(SL) // (PQ)` | `(NG) // (KL)` |
| an1Q4b | `BEDF parallélogramme`<br>`BEDF losange` | `QTSL parallélogramme`<br>`QTSL losange` | `LHNG parallélogramme`<br>`LHNG losange` |
| an1Q5ai | `ang(EBF)=ang(ABC)=60`<br>`ang(BED)=180-60=120` | `ang(TQL)=ang(PQR)=72`<br>`ang(QTS)=180-72=108` | `ang(HLG)=ang(KLM)=56`<br>`ang(LHN)=180-56=124` |
| an1Q5aii | `ang(EDF)=ang(EBF)=60`<br>`ang(DFB)=ang(BED)=120` | `ang(TSL)=ang(TQL)=72`<br>`ang(SLQ)=ang(QTS)=108` | `ang(HNG)=ang(HLG)=56`<br>`ang(NGL)=ang(LHN)=124` |
| an1Q5b | `ang(BDF)=ang(ABD)=30`<br>`[DB) bissectrice de EDF^`<br>`(EF) ⟂ (BD)` | `ang(QSL)=ang(TQS)=36`<br>`[SQ) bissectrice de TSL^`<br>`(TL) ⟂ (QS)` | `ang(LNG)=ang(HLN)=28`<br>`[NL) bissectrice de HNG^`<br>`(HG) ⟂ (LN)` |

## Authoring checks

The eleven boards contain 42 bilingual help ladders, 126 prepared question slots and 22 practices. The tests cover 60 correct written submissions, 20 named mistakes, swapped equal angle names, board links, choices, construction steps and the geometry of the paper, both practice sets and the separate model. Registration, play tests, simulator testing and teacher review remain pending.

## Tutor notes

In the help model, JK = 6 cm. The angles at J and K measure 68° and 49°. L is on [IK], M is on [IJ] and N is on [JK].

- **an1Q1i.** On GeometryCanvas, follow the rays from J and K on the same side of the base. Their angles sum to 117°, leaving room for I.
- **an1Q1ii.** Use the triangle on GeometryCanvas to locate I opposite the base. The missing angle is 63°. Add all three measures to check.
- **an1Q2a.** On GeometryCanvas, compare the two arcs on either side of JL at J. They each measure 34°. This tells us about angles, without identifying L as a midpoint.
- **an1Q2b.** On GeometryCanvas, follow the straight line through I, L and K. Find 83° in IJL and 97° on the other side. Check 97° + 34° + 49° in JLK.
- **an1Q3a.** On GeometryCanvas, follow the transversal JL between ML and JK. The equal base angles at J and L leave M as the apex of the isosceles triangle.
- **an1Q3b.** On GeometryCanvas, follow IJ for the 68° pair, then IK for the 49° pair. Use the common 63° angle at I to check IML.
- **an1Q4a.** On GeometryCanvas, compare KLN with KIJ. Both measure 63° and occupy corresponding positions on IK. Establish parallelism only after this comparison.
- **an1Q4b.** On GeometryCanvas, trace JMLN. Compare opposite arrows in pairs before using MJ = ML from the isosceles triangle. The four side lengths agree.
- **an1Q5ai.** On GeometryCanvas, use the full 68° angle at J and cross the line through M to distinguish the interior 112° from the exterior 68°.
- **an1Q5aii.** On GeometryCanvas, pair J with L and M with N. Follow the contour through 68°, 112°, 68° and 112°. The two triangles give the same total.
- **an1Q5b.** On GeometryCanvas, compare MLJ and JLN, each 34°. For the second proof follow the equal lengths from M and then N to J and L. The two points determine the perpendicular bisector of [JL].
