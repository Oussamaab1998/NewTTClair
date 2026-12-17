# 3s-esp-dp-4 — Exercice 2 : dans un cube : plan, droite perpendiculaire, projeté orthogonal, orthocentre

Batch 6, exercise 5. Version `3s-esp-dp-4-0.1.0`. Subject `analysis`. Paper number 2. Teacher review remains pending.

3ème année, tome 2 — Droites et plans, Mathématiques, Sciences expérimentales et Sciences techniques

- Chapter: `3s-se.droites-et-plans`
- All chapter placements — `3s-se.droites-et-plans`, `3s-m.droites-plans-sphere`, `3s-st.produit-scalaire-espace`
- Section — shared across the listed tracks, with the section field omitted

## Stage 0 — Paper and board plan

The [reference script](3se/check_t2_ch07.py) passed 25,110 checks across its source file. The worked solutions below agree with the reference. Use the two-unit cube with the native orthonormal coordinates. Keep K hidden until the foot has been calculated. Split 1.b into three boards for the axes, other vertices and midpoints. In 3.b the equivalent form z − 2 = 0 precedes the line. In 5.b two altitudes suffice, and the third scalar product is a check.

## Exercice 2 — Dans un cube : plan, droite perpendiculaire, projeté orthogonal

ABCDEFGH est un cube d'arête 2 : ABCD et EFGH sont deux faces carrées opposées, et [AE], [BF], [CG], [DH] sont des arêtes. On note I le milieu de [AB] et J le milieu de [BC].
On munit l'espace du repère (A, i, j, k), où i, j et k sont les vecteurs définis par vec(AB) = 2i, vec(AD) = 2j et vec(AE) = 2k.

1. a) Justifier que le repère (A, i, j, k) est orthonormé.
   b) Donner les coordonnées des points B, C, D, E, F, G, I et J.
2. a) Montrer que les points I, J et F ne sont pas alignés.
   b) Montrer que le vecteur n(2, −2, −1) est normal au plan (IJF).
   c) En déduire qu'une équation cartésienne du plan (IJF) est 2x − 2y − z − 2 = 0.
3. a) Montrer que la droite (AC) est strictement parallèle au plan (IJF).
   b) Donner une équation cartésienne du plan (EFG). Déterminer une représentation paramétrique de la droite Δ intersection des plans (IJF) et (EFG). Vérifier que Δ passe par F et qu'elle est parallèle à la droite (EG).
4. Soit δ la droite passant par B et perpendiculaire au plan (IJF).
   a) Donner une représentation paramétrique de δ.
   b) La droite δ coupe le plan (IJF) en un point K (K est le projeté orthogonal de B sur (IJF)). Calculer les coordonnées de K.
   c) Calculer la distance BK.
5. a) Calculer les produits scalaires vec(IK)·vec(JF) et vec(JK)·vec(IF).
   b) En déduire que K est l'orthocentre du triangle IJF.

## Student work

Each board includes a reading prompt, a plan, worked steps, a final check, a recipe and two independent practice questions. The table shows one accepted path.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1.a | dp4Q1a | `sp_values` | `Pick i=AB/2` → `Write AB/2=2/2=1` → `Write vec(AB).vec(AD)=2*0+0*2+0*0=0` → `Pick Les trois vecteurs sont orthogonaux deux à deux et unitaires.` |
| 1.b (1) | dp4Q1b1 | `sp_values` | `Pick A(0;0;0)` → `Write B(2;0;0)` → `Write D(0;2;0)` → `Write E(0;0;2)` → `Pick x_B=y_D=z_E=2` |
| 1.b (2) | dp4Q1b2 | `sp_values` | `Pick AB+AD` → `Write C(2;2;0)` → `Write F(2;0;2)` → `Write G(2;2;2)` → `Pick z_F=z_G=2` |
| 1.b (3) | dp4Q1b3 | `sp_values` | `Pick (A+B)/2, (B+C)/2` → `Write I(1;0;0)` → `Write J(2;1;0)` → `Pick BI=BJ=1` |
| 2.a | dp4Q2a | `sp_values` | `Pick IJ=(1;1;0)` → `Write vec(IF)=(1;0;2)` → `Write k=1` → `Pick I, J et F ne sont pas alignés.` |
| 2.b | dp4Q2b | `sp_values` | `Pick IJ, IF` → `Write n.vec(IJ)=2-2+0=0` → `Write n.vec(IF)=2+0-2=0` → `Pick Le vecteur n est normal à (IJF).` |
| 2.c | dp4Q2c | `sp_equations` | `Pick (2;-2;-1)` → `Write 2*(x-1)-2*y-z=0 ⇔ 2*x-2*y-z-2=0` → `Pick 2x-2y-z-2=0` |
| 3.a | dp4Q3a | `sp_values` | `Pick AC=2IJ` → `Write 2*0-2*0-0-2=-2` → `Pick (AC) est strictement parallèle à (IJF).` |
| 3.b | dp4Q3b | `sp_equations` | `Pick z=2` → `Write z-2=0` → `Write x=2+t ; y=t ; z=2` → `Pick F∈Δ, Δ∥(EG)` |
| 4.a | dp4Q4a | `sp_equations` | `Pick (2;-2;-1)` → `Write x=2+2*t ; y=-2*t ; z=-1*t` → `Pick B(2;0;0)` |
| 4.b | dp4Q4b | `sp_values` | `Pick 9t+2=0` → `Write t=-2/9` → `Write K(14/9;4/9;2/9)` → `Pick K∈(IJF)` |
| 4.c | dp4Q4c | `sp_values` | `Pick BK=(-4/9;4/9;2/9)` → `Write BK=sqrt(36/81)=2/3` → `Pick BK=2/3` |
| 5.a | dp4Q5a | `sp_values` | `Pick IK=(5/9;4/9;2/9)` → `Write vec(IK).vec(JF)=0-4/9+4/9=0` → `Write vec(JK).vec(IF)=-4/9+0+4/9=0` → `Pick IK⊥JF, JK⊥IF` |
| 5.b | dp4Q5b | `sp_values` | `Pick (IK), (JK)` → `Write vec(FK).vec(IJ)=-4/9+4/9+0=0` → `Pick K est l’orthocentre du triangle IJF.` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| dp4Q1a | Les arêtes issues de A sont perpendiculaires deux à deux. Les vecteurs i, j et k en sont les moitiés et restent orthogonaux deux à deux. Chaque norme vaut 2/2 = 1. Le repère est orthonormé. | the right triangle TUV with perpendicular leg TU and the three perpendicular segments from U |
| dp4Q1b1 | A est l’origine. Les arêtes suivent les axes et ont chacune pour longueur 2. On lit B(2, 0, 0), D(0, 2, 0) et E(0, 0, 2). | the base UVW and the perpendicular height UT |
| dp4Q1b2 | On a AC = AB + AD, AF = AB + AE et AG = AB + AD + AE. D’où C(2, 2, 0), F(2, 0, 2) et G(2, 2, 2). | the two equal displacements from U to V and from V to W and the base UVW and the perpendicular height UT |
| dp4Q1b3 | Les moyennes des extrémités de [AB] et [BC] donnent I(1, 0, 0) et J(2, 1, 0). Ce sont deux milieux et BI = BJ = 1. | the median UJ and the two-thirds point T |
| dp4Q2a | IJ = (1, 1, 0) et IF = (1, 0, 2). Si IF = k IJ, la première composante impose k = 1. La dernière donnerait 2 = 0. Les trois points ne sont pas alignés. | the two equal displacements from U to V and from V to W and the three perpendicular segments from U |
| dp4Q2b | On calcule n·IJ = 2 − 2 = 0 et n·IF = 2 − 2 = 0. Le vecteur n est non nul et orthogonal à deux directions non colinéaires du plan. Il est normal à (IJF). | the three perpendicular segments from U |
| dp4Q2c | Une équation a la forme 2x − 2y − z + d = 0. Comme I appartient au plan, 2 + d = 0. Le plan (IJF) a pour équation 2x − 2y − z − 2 = 0. Les points J et F la vérifient aussi. | the three perpendicular segments from U |
| dp4Q3a | On a AC = (2, 2, 0) = 2IJ. La direction de (AC) est donc parallèle au plan (IJF). En A le premier membre vaut −2. La droite (AC) est strictement parallèle au plan. | the three perpendicular segments from U and the offset parallel segments TJ and UV |
| dp4Q3b | Le plan (EFG) a pour équation z = 2. Dans (IJF), il reste x − y = 2. Avec y = t, on obtient Δ donnée par x = 2 + t, y = t et z = 2. Pour t = 0 on retrouve F. Son directeur u = (1, 1, 0) vérifie EG = 2u, donc Δ est parallèle à (EG). | the base UVW and the perpendicular height UT and the two equal displacements from U to V and from V to W |
| dp4Q4a | La droite δ passe par B et admet n comme vecteur directeur. Une représentation est x = 2 + 2t, y = −2t et z = −t pour t réel. | the two equal displacements from U to V and from V to W |
| dp4Q4b | La substitution donne 2(2 + 2t) − 2(−2t) − (−t) − 2 = 9t + 2. On trouve t = −2/9. Ainsi K(14/9, 4/9, 2/9). Le contrôle donne (28 − 8 − 2 − 18)/9 = 0. | the segment JT crossing the model plane at U and the offset parallel segments TJ and UV |
| dp4Q4c | Le vecteur BK vaut (−4/9, 4/9, 2/9). Alors BK² = (16 + 16 + 4)/81 = 4/9. On en déduit BK = 2/3. | the two equal displacements from U to V and from V to W and the right triangle TUV with perpendicular leg TU |
| dp4Q5a | IK = (5/9, 4/9, 2/9) et JF = (0, −1, 2), donc IK·JF = −4/9 + 4/9 = 0. JK = (−4/9, −5/9, 2/9) et IF = (1, 0, 2), donc JK·IF = −4/9 + 4/9 = 0. | the two equal displacements from U to V and from V to W and the three perpendicular segments from U |
| dp4Q5b | Le point K appartient au plan (IJF). Les droites (IK) et (JK) sont les hauteurs issues de I et J, car elles sont perpendiculaires à JF et IF respectivement. Leur intersection K est l’orthocentre. Le contrôle FK·IJ = 0 confirme la troisième hauteur. | the two triangular halves of UVTW and the three perpendicular segments from U |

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
| n8 | `fnAt(expr:x, 8)` | 8 |
| n9 | `fnAt(expr:4+4+1, 0)` | 9 |
| n14 | `fnAt(expr:18-4, 0)` | 14 |
| n16 | `fnAt(expr:x, 16)` | 16 |
| n18 | `fnAt(expr:x, 18)` | 18 |
| n22 | `fnAt(expr:x, 22)` | 22 |
| n23 | `fnAt(expr:x, 23)` | 23 |
| n24 | `fnAt(expr:x, 24)` | 24 |
| n25 | `fnAt(expr:x, 25)` | 25 |
| n26 | `fnAt(expr:x, 26)` | 26 |
| n27 | `fnAt(expr:x, 27)` | 27 |
| n28 | `fnAt(expr:2*14, 0)` | 28 |
| n29 | `fnAt(expr:x, 29)` | 29 |
| n30 | `fnAt(expr:x, 30)` | 30 |
| n31 | `fnAt(expr:x, 31)` | 31 |
| n33 | `fnAt(expr:x, 33)` | 33 |
| n34 | `fnAt(expr:x, 34)` | 34 |
| n35 | `fnAt(expr:x, 35)` | 35 |
| n36 | `fnAt(expr:16+16+4, 0)` | 36 |
| n37 | `fnAt(expr:x, 37)` | 37 |
| n38 | `fnAt(expr:x, 38)` | 38 |
| n39 | `fnAt(expr:x, 39)` | 39 |
| n40 | `fnAt(expr:x, 40)` | 40 |
| n41 | `fnAt(expr:x, 41)` | 41 |
| n42 | `fnAt(expr:x, 42)` | 42 |
| n43 | `fnAt(expr:x, 43)` | 43 |
| n44 | `fnAt(expr:x, 44)` | 44 |
| n46 | `fnAt(expr:x, 46)` | 46 |
| n47 | `fnAt(expr:x, 47)` | 47 |
| n63 | `fnAt(expr:x, 63)` | 63 |
| n75 | `fnAt(expr:x, 75)` | 75 |
| n76 | `fnAt(expr:x, 76)` | 76 |
| n81 | `fnAt(expr:9^2, 0)` | 81 |
| n84 | `fnAt(expr:x, 84)` | 84 |
| n96 | `fnAt(expr:x, 96)` | 96 |
| n102 | `fnAt(expr:x, 102)` | 102 |
| n128 | `fnAt(expr:x, 128)` | 128 |
| n135 | `fnAt(expr:x, 135)` | 135 |
| n136 | `fnAt(expr:x, 136)` | 136 |
| n180 | `fnAt(expr:x, 180)` | 180 |

### Board computations

| Question | Engine expressions and targets |
| --- | --- |
| dp4Q1a | `AB/2 → 1` · `vec(AB).vec(AD) → 0` |
| dp4Q1b1 | `B → (2;0;0)` · `D → (0;2;0)` · `E → (0;0;2)` |
| dp4Q1b2 | `C → (2;2;0)` · `F → (2;0;2)` · `G → (2;2;2)` |
| dp4Q1b3 | `I → (1;0;0)` · `J → (2;1;0)` |
| dp4Q2a | `vec(IF) → (1;0;2)` · `k → 1` |
| dp4Q2b | `n.vec(IJ) → 0` · `n.vec(IF) → 0` |
| dp4Q2c | `plane → 2*x-2*y-z-2=0` |
| dp4Q3a | `2*0-2*0-0-2 → -2` |
| dp4Q3b | `plane → z-2=0` · `x=2+t ; y=t ; z=2` |
| dp4Q4a | `x=2+2*t ; y=-2*t ; z=-1*t` |
| dp4Q4b | `t → -2/9` · `K → (14/9;4/9;2/9)` |
| dp4Q4c | `BK → 2/3` |
| dp4Q5a | `vec(IK).vec(JF) → 0` · `vec(JK).vec(IF) → 0` |
| dp4Q5b | `vec(FK).vec(IJ) → 0` |

## Teaching decisions and engine boundaries

SolidViewer shows the solid when given, the named points and the relevant segments. The explanatory models use their own points and remain read-only. The actual board permits point selection. The equations and the written solution describe the planes and intersections.

The space engine evaluates expressions and supported geometric claims. Where the claim grammar cannot parse a sentence, the board uses a multiple-choice conclusion backed by the calculation and separate mathematical tests. No new component or deferred question is needed.

## Review

The play suite checks wrong answers, recovery, the help path and both practice variants. The content suite checks models, prepared questions, misconception links and reference calculations. Registration in the shared catalogue, a simulator run and a teacher’s reading remain separate.

## Tutor notes

- **dp4Q1a** — Use cube geometry for the right angles before making any coordinate calculation. Use SolidViewer to show the right triangle TUV with perpendicular leg TU and the three perpendicular segments from U.

- **dp4Q1b1** — Each edge spans two units. Keep the unused components zero. Use SolidViewer to show the base UVW and the perpendicular height UT.

- **dp4Q1b2** — Compare the bottom and top faces by a translation along AE. Use SolidViewer to show the two equal displacements from U to V and from V to W and the base UVW and the perpendicular height UT.

- **dp4Q1b3** — The abscissa stays at two along BC. Use SolidViewer to show the median UJ and the two-thirds point T.

- **dp4Q2a** — A zero component remains zero after scaling. Use SolidViewer to show the two equal displacements from U to V and from V to W and the three perpendicular segments from U.

- **dp4Q2b** — Both dot products are necessary. The preceding question justifies the choice of directions. Use SolidViewer to show the three perpendicular segments from U.

- **dp4Q2c** — Use I to fix the sign of the offset. Use SolidViewer to show the three perpendicular segments from U.

- **dp4Q3a** — The nonzero residual at A is what excludes containment. Use SolidViewer to show the three perpendicular segments from U and the offset parallel segments TJ and UV.

- **dp4Q3b** — Use the top face as the plane z equals two. The intersection is an infinite line, even if only F lies on the face. Use SolidViewer to show the base UVW and the perpendicular height UT and the two equal displacements from U to V and from V to W.

- **dp4Q4a** — The normal to the plane serves as a direction for the perpendicular. Use SolidViewer to show the two equal displacements from U to V and from V to W.

- **dp4Q4b** — Keep K hidden until the intersection is calculated. Use SolidViewer to show the segment JT crossing the model plane at U and the offset parallel segments TJ and UV.

- **dp4Q4c** — Compare the length to the squared length and discard the negative root. Use SolidViewer to show the two equal displacements from U to V and from V to W and the right triangle TUV with perpendicular leg TU.

- **dp4Q5a** — Each zero concerns a different pair. Do not swap the opposite sides. Use SolidViewer to show the two equal displacements from U to V and from V to W and the three perpendicular segments from U.

- **dp4Q5b** — Two altitudes already prove the result. The third product is an independent check. Use SolidViewer to show the two triangular halves of UVTW and the three perpendicular segments from U.
