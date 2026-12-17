# 1ère · Vecteurs et translations · Deux translations dans un parallélogramme

**1s-transl-3** · analysis · exercise 3 · 1s-transl-3-0.1.0 · reviewed false

[Paper and correction](1s/CH04_VECTEURS_TRANSLATIONS.md) · [Exact chapter checker](1s/check_ch04.py) · [Batch 4 package](../content/other-ai-test/batch4/5_1s-transl-3/2_SOURCE.md)

## Stage 0

The common 1ère programme uses `1s.vecteurs-et-translations`. Omit the section field. Each of the eleven paper questions gets its own board. All use existing templates. The student constructs the two images on paper and writes both defining vector equalities on the first board. H represents O′ throughout the work on the image circle.

Use chapter 4 properties of directed segments, parallelograms, translations and circles. Use the middle-school theorem locating the centre of gravity two thirds of the way from a vertex along a median. Keep coordinates internal to the drawing. The proofs use neither vector sums nor Chasles. The warm-up reviews midpoint notation, orientation, the image of a point, radius and median.

## Exercice 3 — Deux translations dans un parallélogramme

ABCD est un parallélogramme de centre O. On note t₁ la translation de vecteur vec(AB) et t₂ la translation de vecteur vec(AD).

1. a) Construire les points E = t₁(B) et F = t₂(D).
   b) Montrer que B = A*E et que D = A*F.
2. a) Montrer que vec(BE) = vec(DC). En déduire que BECD est un parallélogramme.
   b) Montrer de même que DFCB est un parallélogramme.
   c) En déduire que vec(EC) = vec(CF), puis que C = E*F.
3. Soit (Γ) le cercle de centre O passant par A.
   a) Justifier que C appartient à (Γ).
   b) On note (Γ') l'image de (Γ) par t₁ et O' = t₁(O). Préciser le centre et le rayon de (Γ'). Montrer que B appartient à (Γ').
   c) Montrer que O' = E*C.
4. Soit G le centre de gravité du triangle AEF.
   a) Justifier que G appartient au segment [AC] et que AG = (2/3) AC.
   b) Montrer que CG = (2/3) CO.
   c) En déduire que G est aussi le centre de gravité du triangle BCD.

## Board sequence

| Board | Template | Earlier answers | Student work and justification |
|---|---|---|---|
| tl3Q1a | vec_lines | — | Choose how to extend the sides, construct E and F, write the two equalities and verify the order from A. |
| tl3Q1b | geo_claims | 1a | Apply the equal consecutive vectors criterion to distinct points. Write both midpoint relations and explain why distances alone are insufficient. |
| tl3Q2a | vec_claim | 1a | Check D lies off (BE), use AB as intermediate vector, give BECD in cyclic order and justify the classification. |
| tl3Q2b | vec_claim | 1a | Check B lies off (DF), pass through vector AD, name DFCB and verify the direction from B to C. |
| tl3Q2c | vec_claim | 2a, 2b | Reverse both FC and DB. Link EC and CF through BD and use the criterion for the midpoint of [EF]. |
| tl3Q3a | geo_claims | — | Choose O as midpoint of [AC], compare OC with OA and apply the definition of the circle. |
| tl3Q3b | geo_claims | — | Choose the pair H and OA, write the equality of radii and justify membership of B using the image of A. |
| tl3Q3c | geo_claims | 1a, 2a | Map B and D to E and C. Establish H on [EC] before writing the midpoint relation. Justify it by preservation of the two half lengths. |
| tl3Q4a | geo_claims | 2c | Identify the midpoint of the opposite side, place G on [AC], write the fraction and verify that measurement starts at A. |
| tl3Q4b | geo_claims | 4a | Subtract AG from AC. Give CG first relative to AC, then relative to CO. Check the substitution AC = 2CO. |
| tl3Q4c | geo_claims | 4a, 4b | Compare AG and AO from A, establish G on [CO], name the second triangle and check the median and ratio from C. |

## Construction and exact checks

A, B and D are free. Translate D by the vector from A to B to obtain C, then take O as the midpoint of [AC]. Translate B by the first displacement and D by the second to obtain E and F. Translate O by the first displacement to get H. Construct G only as the centroid of AEF. Its role in BCD follows independently.

The starting diagrams hide E and F during construction and omit the image circle during its proof. The first circle passes through A. The display keeps H hidden while the student works out its position. On 4.a the given triangle and its side midpoint are visible. On 4.b and 4.c retain E and F as hidden construction dependencies of G so that the two halves of the diagonal are easy to compare.

The second practice reverses the order of the first constructions and the vector directions used in the two parallelograms. The circle image uses the other translation, which sends K to N, I to J and [NL] to [QM]. The final median is measured from M. The same-structure practice uses another drawing and fresh labels.

## Written submissions


| Board | Paper | Same structure | Twist |
|---|---|---|---|
| tl3Q1a | `vec(BE)=vec(AB)`<br>`vec(DF)=vec(AD)` | `vec(QT)=vec(PQ)`<br>`vec(SU)=vec(PS)` | `vec(NQ)=vec(KN)`<br>`vec(LP)=vec(KL)` |
| tl3Q1b | `B = A*E`<br>`D = A*F` | `Q = P*T`<br>`S = P*U` | `N = K*Q`<br>`L = K*P` |
| tl3Q2a | `vec(BE)=vec(AB)=vec(DC)`<br>`BECD parallélogramme` | `vec(QT)=vec(PQ)=vec(SR)`<br>`QTRS parallélogramme` | `vec(PL)=vec(LK)=vec(MN)`<br>`PLNM parallélogramme` |
| tl3Q2b | `vec(DF)=vec(AD)=vec(BC)`<br>`DFCB parallélogramme` | `vec(SU)=vec(PS)=vec(QR)`<br>`SURQ parallélogramme` | `vec(QN)=vec(NK)=vec(ML)`<br>`QNLM parallélogramme` |
| tl3Q2c | `vec(EC)=vec(BD)=vec(CF)`<br>`C = E*F` | `vec(TR)=vec(QS)=vec(RU)`<br>`R = T*U` | `vec(QM)=vec(NL)=vec(MP)`<br>`M = Q*P` |
| tl3Q3a | `OC = OA` | `IR = IP` | `IK = IM` |
| tl3Q3b | `HB = OA` | `JQ = IP` | `JN = IK` |
| tl3Q3c | `H ∈ [EC]`<br>`H = E*C` | `J ∈ [TR]`<br>`J = T*R` | `J ∈ [QM]`<br>`J = Q*M` |
| tl3Q4a | `G ∈ [AC]`<br>`AG = 2/3*AC` | `K ∈ [PR]`<br>`PK = 2/3*PR` | `S ∈ [KM]`<br>`SK = 2/3*MK` |
| tl3Q4b | `CG = 1/3*AC`<br>`CG = 2/3*CO` | `RK = 1/3*PR`<br>`RK = 2/3*RI` | `SM = 1/3*MK`<br>`SM = 2/3*IM` |
| tl3Q4c | `G ∈ [CO]`<br>`G centre de gravité de BCD` | `K ∈ [RI]`<br>`K centre de gravité de QRS` | `S ∈ [MI]`<br>`S centre de gravité de NML` |

## Authoring checks

The [fixtures](../../src/content/fixtures/1s-transl-3.ts) give all 60 written submissions for the paper and both practices. The [43 authoring tests](../../src/content/help/1s-transl-3.test.ts) cover those answers, the 20 checked mistakes, the order of proof steps, links to earlier results and the geometry across engine-generated positions. The 42 steps have three levels of help and 126 distinct prepared questions with answers in Tunisian Arabic and simple French.

Registration, play tests, simulator testing and teacher review are pending.

## Tutor notes

The separate worked example uses a parallelogram UVWX of centre J. The first translation sends U to V and V to Y. The second sends U to X and X to Z. L is the image of J by the first translation. T is given as the centre of gravity of UYZ.

- **tl3Q1a** · GeometryCanvas draws UV and VY in the same direction and UX and XZ in the other direction. Follow the initial point of each arrow before copying its length.
- **tl3Q1b** · GeometryCanvas uses separate tick patterns on [UY] and [UZ]. V and X lie between the corresponding endpoints and divide the segments into equal lengths.
- **tl3Q2a** · GeometryCanvas shows the equal vectors VY and XW through UV. X is off (VY), so follow V, Y, W, X around the boundary.
- **tl3Q2b** · GeometryCanvas carries UX onto XZ and VW. V lies off (XZ). Check the order X, Z, W, V.
- **tl3Q2c** · GeometryCanvas shows YW, VX and WZ with the same orientation. Reverse both ZW and XV to obtain the last equality. Consecutive equal vectors give W as midpoint of [YZ].
- **tl3Q3a** · GeometryCanvas places J at the midpoint of [UW]. The equality JW = JU puts W on the circle through U.
- **tl3Q3b** · GeometryCanvas distinguishes the original circle from its dashed image. J moves to L and U moves to V. The new radius LV equals JU.
- **tl3Q3c** · GeometryCanvas maps [VX] to [YW]. First locate L on [YW], then use YL = VJ = JX = LW.
- **tl3Q4a** · GeometryCanvas marks YW = WZ. The median from U is [UW], and UT is two thirds of UW.
- **tl3Q4b** · GeometryCanvas isolates the diagonal. WT is one third of UW. Since UW = 2WJ, the same distance is two thirds of WJ.
- **tl3Q4c** · GeometryCanvas shows the triangle VWX and J as midpoint of [VX]. Compare UT with UJ to place T between J and W. Only then use the two-thirds ratio measured from W to identify the shared centre of gravity.
