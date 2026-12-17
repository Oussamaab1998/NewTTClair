# 1ère · Vecteurs et translations · Parallélogramme et translation

**1s-transl-2** · analysis · exercise 2 · 1s-transl-2-0.1.0 · reviewed false

[Paper and correction](1s/CH04_VECTEURS_TRANSLATIONS.md) · [Exact chapter checker](1s/check_ch04.py) · [Batch 4 package](../content/other-ai-test/batch4/3_1s-transl-2/2_SOURCE.md)

## Stage 0

The common 1ère programme has a single chapter `1s.vecteurs-et-translations`. Omit the section field. The seven paper items each have one board. The current engine covers the full exercise. Use the batch defaults and leave registration pending.

Use only directed segments, midpoint properties, parallelograms and translations. No vector sums, Chasles or coordinate proofs. All positions in the graphs are drawing data. The three vertices of the triangle stay free. The warm-up covers the star notation, the order of vector endpoints, an image and a diagonal.

## Exercice 2 — Parallélogramme et translation

ABC est un triangle. On note I = A*C et t la translation de vecteur vec(BC).

1. Construire le point D tel que vec(AD) = vec(BC). Quelle est la nature du quadrilatère ABCD ? Justifier.
2. Montrer que I = B*D.
3. Construire le point E tel que C = B*E.
   a) Montrer que vec(CE) = vec(AD).
   b) En déduire que ADEC est un parallélogramme, puis que vec(AC) = vec(DE).
4. a) Déterminer les images par t des points B, A et C.
   b) En déduire l'image du triangle ABC par t, puis justifier que DE = AC.

## Board sequence

| Board | Template and dependencies | Work and deciding fact |
|---|---|---|
| tl2Q1 | geo_claims · triangle ABC | Choose how to copy BC from A and construct D on paper. Name ABCD and use equal vectors with non-alignment. GeometryCanvas withholds D. |
| tl2Q2 | geo_claims · 1 | Identify the diagonals, write the second midpoint relation and justify it by the common midpoint theorem. |
| tl2Q3 | geo_place · given B and C | Select the side, place E on the full line in GeometryCanvas and check the two lengths after establishing betweenness. |
| tl2Q3a | vec_lines · 3 | Use the midpoint, write the chain through BC and identify the construction that justifies its final link. A copy of the goal is insufficient. |
| tl2Q3b | vec_lines · 3 and 3a | Use AD and CE with the same orientation. Since A lies outside (CE), ADEC is a non-flat parallelogram. Compare AC with DE and reverse both arrows to check. |
| tl2Q4a | vec_lines · 3a and definition of D | Choose the image of B. Write AD and CE as vectors equal to BC. Give the images in the requested order B, A, C. |
| tl2Q4b | geo_claims · 4a | Reorder the images to match A, B, C. Identify DCE, write the length equality without arrows and justify it by distance preservation. |

## Construction and exact checks

`mid(A,C)` defines I, `translate(A,BC)` defines D and `translate(C,BC)` defines E. The checker verifies the construction and each geometric conclusion. No numerical distances are given. The arrow keys in the submissions below represent directed segments. A star separates the two endpoints of a segment whose midpoint is named on the left.

On the placement board the printed segment is extended to a line. A student taps the figure. The engine encodes a position in twelfths of the oriented reference segment. E is two copies of BC from B, so the position is 24/12. The last practice uses the reverse orientation and the opposite side of the origin, giving −12/12. Starting figures hide the construction target. After placement the remaining boards use the derived point.

## Written submissions

| Board | Paper | Same structure | Twist |
|---|---|---|---|
| tl2Q1 | `ABCD parallélogramme` | `PQRS parallélogramme` | `KLMN parallélogramme` |
| tl2Q2 | `I = B*D` | `J = Q*S` | `H = K*M` |
| tl2Q3 | `E[(BC)]24/12` | `T[(QR)]24/12` | `F[(ML)]-12/12` |
| tl2Q3a | `vec(CE)=vec(BC)=vec(AD)` | `vec(RT)=vec(QR)=vec(PS)` | `vec(FM)=vec(ML)=vec(NK)` |
| tl2Q3b | `vec(AC)=vec(DE)` | `vec(PR)=vec(ST)` | `vec(MK)=vec(FN)` |
| tl2Q4a | `vec(AD)=vec(BC)`<br>`vec(CE)=vec(BC)` | `vec(PS)=vec(QR)`<br>`vec(RT)=vec(QR)` | `vec(NK)=vec(ML)`<br>`vec(FM)=vec(ML)` |
| tl2Q4b | `DE = AC` | `ST = PR` | `KM = NF` |

## Authoring checks

[Answer fixtures](../../src/content/fixtures/1s-transl-2.ts) cover the paper and both practices. The [authoring tests](../../src/content/help/1s-transl-2.test.ts) verify the board order, links to earlier answers, choices, feedback, written lines and placement geometry. A bare restatement of the equality in 3.a must leave the intermediate step open. All seven boards use existing templates. Registration, play tests, simulator testing and teacher review are pending.

## Tutor notes

Each GeometryCanvas example uses a separate triangle UVW. The translation of vector VW sends U to X and W to Y. J is the midpoint of [UW].

- **tl2Q1** · GeometryCanvas draws UVWX. Compare the arrows UX and VW, starting at the correct vertices. U lies off (VW), so the equal vectors give a non-flat parallelogram.
- **tl2Q2** · GeometryCanvas draws both diagonals. Match UJ with JW and VJ with JX. Both diagonals have midpoint J even when their lengths differ.
- **tl2Q3** · GeometryCanvas shows V, W and Y in order. Keep going beyond W by one length VW to make W the midpoint of [VY]. On the paper board, tap beyond C.
- **tl2Q3a** · GeometryCanvas shows WY, VW and UX. Read the first equality from the midpoint and the second from the construction. Connect them through VW.
- **tl2Q3b** · GeometryCanvas traces UXYW. Since U lies off (WY) and the vectors UX and WY agree, read the other pair in the directions U to W and X to Y. Reversing one arrow alone changes the vector.
- **tl2Q4a** · GeometryCanvas starts the arrows at V, U and W in that order. Their endpoints are W, X and Y. Keep the order requested even when it differs from the triangle name.
- **tl2Q4b** · GeometryCanvas pairs triangle UVW with XWY. Follow the endpoints of [UW] to [XY]. The translation preserves their distance, so the final equality compares lengths.
