# 4s-ea-espace-1 — Exercice 1 : produit scalaire, produit vectoriel, aire et volume d'un tétraèdre

Batch 5, exercise 2. Version `4s-ea-espace-1-0.1.0`. Subject `analysis`. Paper number 1. Teacher review remains pending.

Bac — Géométrie dans l’espace, exercice commun aux sections Mathématiques, Sciences expérimentales et Sciences techniques

- Chapter: `4s-m.geometrie-dans-l-espace`
- All chapter placements — `4s-m.geometrie-dans-l-espace`, `4s-se.produit-scalaire-vectoriel-espace`, `4s-st.produit-scalaire-vectoriel-mixte`
- Section — shared across the listed tracks, with the section field omitted

## Stage 0 — Paper and board plan

The [reference script](4s/4s-espace-arithmetique/check_espace.py) passed 47 checks across its source file. The worked solutions below agree with the reference. Keep AD as the altitude from D. The second computation of the area of ABD uses the right angle at A and checks the cross product calculation independently.

## Exercice 1 — Produit scalaire, produit vectoriel, aire, volume d'un tétraèdre

L'espace est rapporté à un repère orthonormé direct (O, i, j, k). On considère les points A(1, 1, 1), B(4, −1, 1), C(1, 3, 0) et D(3, 4, 7).

1. a) Calculer AB·AC. Le triangle ABC est-il rectangle en A ? En déduire une valeur de cos(BAC).
   b) Calculer les composantes du vecteur AB∧AC. En déduire que les points A, B et C ne sont pas alignés.
   c) Calculer l'aire du triangle ABC.
2. a) Calculer AD·AB et AD·AC. En déduire que la droite (AD) est orthogonale au plan (ABC).
   b) Vérifier que AD = AB∧AC.
   c) Calculer la distance AD, puis le volume du tétraèdre ABCD.
3. a) Calculer AB∧AD et en déduire l'aire du triangle ABD.
   b) Retrouver cette aire en utilisant la question 2.a).

## Student work

Each board includes a reading prompt, a plan, worked steps, a final check, a recipe and two independent practice questions. The table shows one accepted path.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1.a | es1Q1a | `sp_values` | `Pick AB=(3;-2;0)` → `Write vec(AB).vec(AC)=3*0+(-2)*2+0*(-1)=-4` → `Write -4/(sqrt(13)*sqrt(5))=-4/sqrt(65)` → `Pick L’angle en A est obtus.` |
| 1.b | es1Q1b | `sp_values` | `Pick (-2)×(-1)-0×2` → `Write vec(AB)^^vec(AC)=(2;3;6)` → `Pick A, B et C définissent un plan unique.` |
| 1.c | es1Q1c | `sp_values` | `Pick N/2` → `Write sqrt(2^2+3^2+6^2)=7` → `Write 7/2` → `Pick 7/2` |
| 2.a | es1Q2a | `sp_values` | `Pick AB, AC` → `Write vec(AD).vec(AB)=2*3+3*(-2)+6*0=0` → `Write vec(AD).vec(AC)=2*0+3*2+6*(-1)=0` → `Pick (AD)⊥(ABC)` |
| 2.b | es1Q2b | `sp_values` | `Pick (3-1;4-1;7-1)` → `Write vec(AD)=vec(AB)^^vec(AC)=(2;3;6)` → `Pick AD=AB∧AC` |
| 2.c | es1Q2c | `sp_values` | `Pick AD` → `Write AD=sqrt(4+9+36)=7` → `Write (7/2)*7/3=49/6` → `Pick V=49/6` |
| 3.a | es1Q3a | `sp_values` | `Pick AB∧AD` → `Write vec(AB)^^vec(AD)=(-12;-18;13)` → `Write sqrt(637)/2=7*sqrt(13)/2` → `Pick 7√13/2` |
| 3.b | es1Q3b | `sp_values` | `Pick AB⊥AD` → `Write AB=sqrt(9+4)=sqrt(13)` → `Write AB*AD/2=7*sqrt(13)/2` → `Pick 7√13/2` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| es1Q1a | AB a pour composantes (3, −2, 0) et AC a pour composantes (0, 2, −1). Le produit scalaire vaut −4. Il est négatif, donc l’angle en A est obtus et le triangle n’est pas rectangle en A. Comme AB² = 13 et AC² = 5, cos(BAC) = −4/√65. | the two equal displacements from U to V and from V to W and the three perpendicular segments from U and the two triangular halves of UVTW |
| es1Q1b | Les composantes de AB∧AC sont ((−2)(−1), −3(−1), 3 × 2), soit (2, 3, 6). Le produit vectoriel est non nul. Les points A, B et C ne sont donc pas alignés. | the three perpendicular segments from U and the two triangular halves of UVTW |
| es1Q1c | La norme de AB∧AC vaut √(4 + 9 + 36) = 7. Le triangle ABC occupe la moitié du parallélogramme construit sur AB et AC. Son aire vaut 7/2. | the two triangular halves of UVTW and the right triangle TUV with perpendicular leg TU |
| es1Q2a | AD a pour composantes (2, 3, 6). AD·AB = 6 − 6 = 0 et AD·AC = 6 − 6 = 0. Les deux directions AB et AC ne sont pas colinéaires. La droite (AD) est donc perpendiculaire au plan (ABC). | the three perpendicular segments from U |
| es1Q2b | Le vecteur AD a pour composantes (3 − 1, 4 − 1, 7 − 1) = (2, 3, 6). Comme les trois composantes coïncident, →AD = →AB ∧ →AC. | the two equal displacements from U to V and from V to W and the three perpendicular segments from U |
| es1Q2c | La hauteur AD est perpendiculaire à (ABC) et AD = √49 = 7. Le volume de ABCD est (7/2) × 7 / 3 = 49/6 unités de volume. | the base UVW and the perpendicular height UT and the right triangle TUV with perpendicular leg TU |
| es1Q3a | AB∧AD a pour composantes (−12, −18, 13). Le carré de sa norme vaut 144 + 324 + 169 = 637 = 49 × 13. L’aire de ABD vaut √637 / 2 = 7√13 / 2. | the three perpendicular segments from U and the two triangular halves of UVTW |
| es1Q3b | Comme AD est perpendiculaire à AB, le triangle ABD est rectangle en A. AB = √13 et AD = 7. L’aire vaut AB × AD / 2 = 7√13 / 2, comme en 3.a. | the three perpendicular segments from U and the right triangle TUV with perpendicular leg TU and the base UVW and the perpendicular height UT |

### Engine values

The following calls supply the integers in the paper, examples and practice statements. Input data use the identity function. The graphs check the expressions against their targets. Signs, division and radical notation remain in the formula.

| Key | Engine call | Integer |
| --- | --- | ---: |
| n0 | `fnAt(expr:x, 0)` | 0 |
| n1 | `fnAt(expr:x, 1)` | 1 |
| n2 | `fnAt(expr:x, 2)` | 2 |
| n3 | `fnAt(expr:x, 3)` | 3 |
| n4 | `fnAt(expr:x, 4)` | 4 |
| n5 | `fnAt(expr:x, 5)` | 5 |
| n6 | `fnAt(expr:x, 6)` | 6 |
| n7 | `fnAt(expr:x, 7)` | 7 |
| n9 | `fnAt(expr:x, 9)` | 9 |
| n12 | `fnAt(expr:x, 12)` | 12 |
| n13 | `fnAt(expr:3^2+2^2, 0)` | 13 |
| n18 | `fnAt(expr:x, 18)` | 18 |
| n19 | `fnAt(expr:x, 19)` | 19 |
| n20 | `fnAt(expr:x, 20)` | 20 |
| n21 | `fnAt(expr:x, 21)` | 21 |
| n22 | `fnAt(expr:x, 22)` | 22 |
| n23 | `fnAt(expr:x, 23)` | 23 |
| n24 | `fnAt(expr:x, 24)` | 24 |
| n25 | `fnAt(expr:x, 25)` | 25 |
| n31 | `fnAt(expr:x, 31)` | 31 |
| n32 | `fnAt(expr:x, 32)` | 32 |
| n33 | `fnAt(expr:x, 33)` | 33 |
| n34 | `fnAt(expr:x, 34)` | 34 |
| n35 | `fnAt(expr:x, 35)` | 35 |
| n36 | `fnAt(expr:x, 36)` | 36 |
| n37 | `fnAt(expr:x, 37)` | 37 |
| n38 | `fnAt(expr:x, 38)` | 38 |
| n49 | `fnAt(expr:2^2+3^2+6^2, 0)` | 49 |
| n64 | `fnAt(expr:x, 64)` | 64 |
| n65 | `fnAt(expr:13*5, 0)` | 65 |
| n91 | `fnAt(expr:x, 91)` | 91 |
| n144 | `fnAt(expr:12^2, 0)` | 144 |
| n169 | `fnAt(expr:13^2, 0)` | 169 |
| n324 | `fnAt(expr:18^2, 0)` | 324 |
| n637 | `fnAt(expr:144+324+169, 0)` | 637 |

### Board computations

| Question | Engine expressions and targets |
| --- | --- |
| es1Q1a | `vec(AB).vec(AC) → -4` · `(vec(AB).vec(AC))/(AB*AC) → -4/sqrt(65)` |
| es1Q1b | `vec(AB)^^vec(AC) → (2;3;6)` |
| es1Q1c | `norm(vec(AB)^^vec(AC)) → 7` · `norm(vec(AB)^^vec(AC))/2 → 7/2` |
| es1Q2a | `vec(AD).vec(AB) → 0` · `vec(AD).vec(AC) → 0` |
| es1Q2b | `vec(AD) → (2;3;6)` |
| es1Q2c | `AD → 7` · `norm(vec(AB)^^vec(AC))*AD/6 → 49/6` |
| es1Q3a | `vec(AB)^^vec(AD) → (-12;-18;13)` · `norm(vec(AB)^^vec(AD))/2 → 7*sqrt(13)/2` |
| es1Q3b | `AB → sqrt(13)` · `AB*AD/2 → 7*sqrt(13)/2` |

## Teaching decisions and engine boundaries

Use SolidViewer for points and segments only. The explanatory models use their own points and remain read-only. The actual board permits point selection. The equations and the written solution describe the planes and any curved surfaces or sections.

The space engine evaluates expressions and supported geometric claims. Where the claim grammar cannot parse a sentence, the board uses a multiple-choice conclusion backed by the calculation and separate mathematical tests. No new component or deferred question is needed.

## Review

The play suite checks wrong answers, recovery, the help path and both practice variants. The content suite checks models, prepared questions, misconception links and reference calculations. Registration in the shared catalogue, a simulator run and a teacher’s reading remain separate.

## Tutor notes

- **es1Q1a** — Keep the two vectors based at A. The sign of the scalar product decides the angle before either length is calculated. Use SolidViewer to show the two equal displacements from U to V and from V to W and the three perpendicular segments from U and the two triangular halves of UVTW.

- **es1Q1b** — Read the cyclic order of the components. Reversing the two vectors reverses every sign. Use SolidViewer to show the three perpendicular segments from U and the two triangular halves of UVTW.

- **es1Q1c** — Use the diagonal of a parallelogram to explain why its area must be halved. Use SolidViewer to show the two triangular halves of UVTW and the right triangle TUV with perpendicular leg TU.

- **es1Q2a** — Test both named products even though their values coincide. The directions in the base are independent. Use SolidViewer to show the three perpendicular segments from U.

- **es1Q2b** — A parallel direction alone cannot establish equality. Compare the components, including orientation. Use SolidViewer to show the two equal displacements from U to V and from V to W and the three perpendicular segments from U.

- **es1Q2c** — The altitude ends at A. Use the area already obtained for ABC exactly once. Use SolidViewer to show the base UVW and the perpendicular height UT and the right triangle TUV with perpendicular leg TU.

- **es1Q3a** — Keep the sign of the middle component. The length only uses squares, so it cannot detect a reversed product. Use SolidViewer to show the three perpendicular segments from U and the two triangular halves of UVTW.

- **es1Q3b** — Use the right angle at A for a second proof. The base and height are already perpendicular. Use SolidViewer to show the three perpendicular segments from U and the right triangle TUV with perpendicular leg TU and the base UVW and the perpendicular height UT.
