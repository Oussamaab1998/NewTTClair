# 4. The finished plan doc of 1s-somvec-2, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/1S-SOMVEC-2.md =====
# 1ère · Somme de vecteurs · Relation de Chasles et règle du parallélogramme

**1s-somvec-2** · analysis · exercise 2 · 1s-somvec-2-0.1.0 · reviewed false

[Chapter and correction](1s/CH05_SOMME_VECTEURS_COLINEAIRES.md) · [Exact checks](1s/check_ch05.py) · [Board tests](../../src/content/help/1s-somvec-2.test.ts)

## Stage 0

The common 1ère programme covers `1s.somme-de-vecteurs`. Omit the section field. All five paper items fit the current engine. Question 1 uses two boards so students can practise joining arrows on a closed path before dealing with subtraction. The two differences share a board to make the change of endpoint explicit. The warm-up covers opposites, Chasles, returning to the starting point and midpoint notation.

GeometryCanvas starts with five arbitrary free points. Question 2 resets the drawing to a triangle. D is the image of B by the translation of vector AC. E is its image by the opposite translation. The drawing shows the triangle first, adds the first contour after 2.a, and shows both contours in 2.c. The last drawing isolates AC and the two halves of ED. No grid, coordinates, measurements or answer marks are needed. Practice 2.b only uses the second construction.

## Exercice 2 — Relation de Chasles et règle du parallélogramme

1. A, B, C, D et M sont des points quelconques du plan. Simplifier :

       u = vec(AB) + vec(CA) + vec(BC)      v = vec(MB) − vec(MA) + vec(BC)      w = vec(AB) − vec(CB) − vec(DC)

2. ABC est un triangle. On construit les points D et E tels que

       vec(AD) = vec(AB) + vec(AC)      et      vec(AE) = vec(AB) − vec(AC)

   a) Quelle est la nature du quadrilatère ABDC ? Justifier.
   b) Montrer que vec(AE) = vec(CB). En déduire que AEBC est un parallélogramme.
   c) Montrer que vec(BD) = vec(AC) et que vec(BE) = vec(CA). En déduire que B = D*E.
3. Montrer que vec(ED) = 2 vec(AC). En déduire que les droites (ED) et (AC) sont parallèles et que ED = 2 AC.

## Boards and decisions

| Board | Paper | Template | Student work in order |
|---|---|---|---|
| sv2Q1u | 1 (u) | vec_lines | Choose BC to follow AB. Reorder the sum and write the path via AC to the zero vector. Choose the explanation that the start and end coincide for every placement. |
| sv2Q1vw | 1 (v, w) | vec_lines | Choose AM as the opposite of MA. Write the route through M to C. Reverse both subtracted vectors in w and write the route to D. Compare the two endpoint letters and the common starting point. |
| sv2Q2a | 2.a | geo_claims | Pick AD as the diagonal. Name ABDC in contour order and write its nature. Select the parallelogram rule with non-aligned A, B, C and the given sum. |
| sv2Q2b | 2.b | vec_claim | Choose CA for the negative of AC. Write AE as CA followed by AB, hence CB. Name AEBC as a parallelogram. Explain why alignment of A, E, C would force B onto (AC), contradicting the triangle. |
| sv2Q2c | 2.c | vec_claim | Reuse both preceding quadrilaterals. Pick B as common origin. Expand BD and BE via A to obtain AC and CA respectively. Write `B = D*E` for the midpoint of [DE]. Select the vanishing sum of the two opposite vectors. |
| sv2Q3 | 3 | vec_claim | Pick the route EB then BD. Reverse BE from 2.c and write the doubled vector. Write parallelism, then the length equality. Pick the consequences of the positive, nonzero factor two. The triangle ensures AC is nonzero and B lies off (AC). |

## Values and checks

| Key | Engine call | Result | Use |
|---|---|---:|---|
| `n0` | `countExpr("1-1")` | 0 | Zero vector on returning to the starting point |
| `n2` | `countExpr("1+1")` | 2 | Equal successive displacements and length ratio |

The chapter check uses exact arithmetic for the vector sums, both translations, both parallelograms, the midpoint, parallelism and length ratio. Its results agree with the correction. The engine requires intermediate steps on each of the seven vector calculations. In `B = D*E` the star separates endpoints. In `ED=2*AC` it multiplies a length.

## Accepted written lines

Read each cell from top to bottom. The first practice uses P, Q, R, S, T and U as needed. The second uses K, L, N, H, F and G. It adds a fourth leg to the closed path, changes which vectors are subtracted, swaps the summands in the construction and reverses the requested arrows in the last three boards. Each practice supplies its own givens.

| Board | Paper | Same structure | Twist |
|---|---|---|---|
| sv2Q1u | `vec(AB)+vec(CA)+vec(BC)=vec(AB)+vec(BC)+vec(CA)=vec(AC)+vec(CA)=vec(0)` | `vec(QP)+vec(RQ)+vec(PR)=vec(RQ)+vec(QP)+vec(PR)=vec(RP)+vec(PR)=vec(0)` | `vec(KL)+vec(NH)+vec(LN)+vec(HK)=vec(KL)+vec(LN)+vec(NH)+vec(HK)=vec(KN)+vec(NH)+vec(HK)=vec(KH)+vec(HK)=vec(0)` |
| sv2Q1vw | `vec(MB)-vec(MA)+vec(BC)=vec(AM)+vec(MB)+vec(BC)=vec(AB)+vec(BC)=vec(AC)`<br>`vec(AB)-vec(CB)-vec(DC)=vec(AB)+vec(BC)+vec(CD)=vec(AC)+vec(CD)=vec(AD)` | `vec(UQ)-vec(UR)+vec(QP)=vec(RU)+vec(UQ)+vec(QP)=vec(RQ)+vec(QP)=vec(RP)`<br>`vec(PQ)-vec(RQ)-vec(SR)=vec(PQ)+vec(QR)+vec(RS)=vec(PR)+vec(RS)=vec(PS)` | `vec(GL)-vec(GK)-vec(NL)=vec(KG)+vec(GL)+vec(LN)=vec(KL)+vec(LN)=vec(KN)`<br>`vec(HN)-vec(LN)-vec(KL)=vec(HN)+vec(NL)+vec(LK)=vec(HL)+vec(LK)=vec(HK)` |
| sv2Q2a | `ABDC parallélogramme` | `PQSR parallélogramme` | `KLHN parallélogramme` |
| sv2Q2b | `vec(AE)=vec(AB)-vec(AC)=vec(CA)+vec(AB)=vec(CB)`<br>`AEBC parallélogramme` | `vec(PT)=vec(PQ)-vec(PR)=vec(RP)+vec(PQ)=vec(RQ)`<br>`PTQR parallélogramme` | `vec(FK)=vec(KN)-vec(KL)=vec(LK)+vec(KN)=vec(LN)`<br>`KFLN parallélogramme` |
| sv2Q2c | `vec(BD)=vec(BA)+vec(AD)=vec(BA)+vec(AB)+vec(AC)=vec(AC)`<br>`vec(BE)=vec(BA)+vec(AE)=vec(BA)+vec(AB)-vec(AC)=vec(CA)`<br>`B = D*E` | `vec(QS)=vec(QP)+vec(PS)=vec(QP)+vec(PQ)+vec(PR)=vec(PR)`<br>`vec(QT)=vec(QP)+vec(PT)=vec(QP)+vec(PQ)-vec(PR)=vec(RP)`<br>`Q = S*T` | `vec(HL)=vec(HK)+vec(KL)=vec(NK)+vec(LK)+vec(KL)=vec(NK)`<br>`vec(FL)=vec(FK)+vec(KL)=vec(KN)+vec(LK)+vec(KL)=vec(KN)`<br>`L = H*F` |
| sv2Q3 | `vec(ED)=vec(EB)+vec(BD)=vec(AC)+vec(AC)=2vec(AC)`<br>`(ED) // (AC)`<br>`ED=2*AC` | `vec(TS)=vec(TQ)+vec(QS)=vec(PR)+vec(PR)=2vec(PR)`<br>`(TS) // (PR)`<br>`TS=2*PR` | `vec(HF)=vec(HL)+vec(LF)=vec(NK)+vec(NK)=2vec(NK)`<br>`(HF) // (NK)`<br>`HF=2*NK` |

## Authoring checks

The six boards have 24 bilingual help ladders, 72 prepared questions and 12 independent practices. Tests cover the 36 written lines, 12 specific wrong answers, seven skipped calculations, the choices, the links between results and the diagrams for all three sets of data. Registration, play tests, simulator testing and teacher review remain pending.

## Tutor notes

- **sv2Q1u.** On GeometryCanvas, follow X to Y to Z, then replace the two legs with the dashed shortcut. Close the loop back to X. Moving a vertex changes the distance travelled while preserving zero displacement.
- **sv2Q1vw.** On GeometryCanvas, read the two arrowheads between X and Y in turn. Trace X to U to Y to Z. The difference of the two vectors from U is the displacement between their tips.
- **sv2Q2a.** On GeometryCanvas, translate the arrow XZ to start at Y. Trace the sides of XYWZ. The dashed diagonal XW is the sum of the arrows from X.
- **sv2Q2b.** On GeometryCanvas, translate Y by the opposite vector ZX to obtain V. Compare XV and ZY. The walk around XVYZ traverses the second arrow backwards. If V lay on (XZ), Y would also lie there.
- **sv2Q2c.** On GeometryCanvas, follow the two arrows starting at Y towards W and V. They represent XZ and ZX. The matching marks and opposite directions illustrate why Y is the midpoint.
- **sv2Q3.** On GeometryCanvas, turn the first half around to follow V to Y to W. Both arrows now represent XZ, so the whole displacement is twice XZ. Compare the directions first, then count the marked intervals for the lengths.

