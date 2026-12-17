# bac2022p-st-ex1 — Exercice 1 : plan, projeté orthogonal, volume et deux cercles d'une sphère

Batch 5, exercise 3. Version `bac2022p-st-ex1-0.1.0`. Subject `analysis`. Paper number 1. Teacher review remains pending.

Bac Sciences techniques 2022, session principale, exercice 1

- Chapter: `4s-st.produit-scalaire-vectoriel-mixte`
- All chapter placements — `4s-st.produit-scalaire-vectoriel-mixte`, `4s-st.droites-et-plans-dans-l-espace`
- Section — sciences-techniques

## Stage 0 — Paper and board plan

The [reference script](4s/4s-espace-arithmetique/check_bac.py) passed 622 checks across its source file. The worked solutions below agree with the reference. The paper keeps →N. The board uses n for this vector. First establish that H is the foot, then use it as the centre of the smaller circle. The final argument bounds the number of common points before verifying both candidates.

## Énoncé

Dans l'espace muni d'un repère orthonormé direct $(O,\vec i,\vec j,\vec k)$, on donne les points

$A(-1,-1,-1)$, $B(-2,-1,0)$, $C(1,1,-5)$ et le vecteur $\vec N\begin{pmatrix}1\\1\\1\end{pmatrix}$.

1) a) Vérifier que $\overrightarrow{AB}\wedge\overrightarrow{AC}=-2\vec N$. En déduire que A, B et C ne sont pas alignés.
   b) Soit P le plan passant par A, B et C.
   Montrer qu'une équation de P est $x+y+z+3=0$.
   c) On considère les points $E(1,0,2)$ et $H(-1,-2,0)$.
   Vérifier que $\overrightarrow{HE}=2\vec N$. En déduire que H est le projeté orthogonal de E sur le plan P.
   d) Calculer le volume du tétraèdre EABC.
2) On considère dans l'espace, l'ensemble S des points $M(x,y,z)$ tels que :
   $x^2+y^2+z^2-2x-4z-9=0$.
   a) Montrer que S est la sphère de centre E et de rayon $\sqrt{14}$.
   b) Montrer que P coupe S suivant le cercle $(\zeta_1)$ du plan P de centre H et de rayon $\sqrt2$.
   c) Vérifier que A et B appartiennent à $(\zeta_1)$.
3) On considère le plan $Q : x-5y+z-3=0$.
   a) Montrer que P et Q sont sécants suivant la droite (AB).
   b) Vérifier que $E\in Q$.
   c) En déduire que le plan Q coupe la sphère S suivant un cercle $(\zeta_2)$ dont on précisera le centre et le rayon.
   d) Montrer que $(\zeta_1)$ et $(\zeta_2)$ se coupent en A et B.

## Student work

Each board includes a reading prompt, a plan, worked steps, a final check, a recipe and two independent practice questions. The table shows one accepted path.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1.a | bt2Q1a | `sp_values` | `Pick 1×2-(-1)×(-4)` → `Write vec(AB)^^vec(AC)=(-2;-2;-2)=-2*n` → `Pick A, B et C définissent un plan unique.` |
| 1.b | bt2Q1b | `sp_equations` | `Pick (1;1;1)` → `Write (x+1)+(y+1)+(z+1)=0 ⇔ x+y+z+3=0` → `Pick x+y+z+3=0` |
| 1.c | bt2Q1c | `sp_values` | `Pick HE=(2;2;2)` → `Write vec(HE)=(2;2;2)=2*n` → `Write -1-2+0+3=0` → `Pick H` |
| 1.d | bt2Q1d | `sp_values` | `Pick EH` → `Write sqrt(12)/2=sqrt(3)` → `Write sqrt(3)*2*sqrt(3)/3=2` → `Pick V=2` |
| 2.a | bt2Q2a | `sp_equations` | `Pick (z-2)²-4` → `Write x^2+y^2+z^2-2*x-4*z-9=0 ⇔ (x-1)^2+y^2+(z-2)^2=14` → `Pick E(1;0;2), R=√14` |
| 2.b | bt2Q2b | `sp_values` | `Pick r²=R²-d²` → `Write sqrt(14-(2*sqrt(3))^2)=sqrt(2)` → `Pick H, r=√2` |
| 2.c | bt2Q2c | `sp_values` | `Pick HA, HB` → `Write HA^2=0+1+1=2` → `Write HB^2=1+1+0=2` → `Pick A∈ζ₁, B∈ζ₁` |
| 3.a | bt2Q3a | `sp_values` | `Pick Seule la deuxième composante change. Aucun facteur commun ne convient.` → `Write -1+5-1-3=0` → `Write -2+5+0-3=0` → `Pick P∩Q=(AB)` |
| 3.b | bt2Q3b | `sp_values` | `Pick 0` → `Write 1-5*0+2-3=0` → `Pick E∈Q` |
| 3.c | bt2Q3c | `sp_values` | `Pick d=0` → `Write sqrt(14-0^2)=sqrt(14)` → `Pick E, r=√14` |
| 3.d | bt2Q3d | `sp_values` | `Pick S∩(AB)` → `Write EA^2=4+1+9=14` → `Write EB^2=9+1+4=14` → `Pick Au plus deux points distincts.` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| bt2Q1a | AB = (−1, 0, 1) et AC = (2, 2, −4). Leur produit vectoriel vaut (0 − 2, 2 − 4, −2 − 0) = (−2, −2, −2) = −2N. Ce vecteur est non nul, donc les points A, B et C ne sont pas alignés. | the three perpendicular segments from U and the two triangular halves of UVTW |
| bt2Q1b | Le vecteur N, colinéaire au produit vectoriel non nul, est normal à P. Pour M dans P, N·AM = 0. Ainsi (x + 1) + (y + 1) + (z + 1) = 0, soit x + y + z + 3 = 0. | the three perpendicular segments from U |
| bt2Q1c | HE = (1 + 1, 0 + 2, 2 − 0) = (2, 2, 2) = 2N. La droite (HE) est donc perpendiculaire à P. Comme −1 − 2 + 0 + 3 = 0, H appartient à P. H est le projeté orthogonal de E sur P. | the two equal displacements from U to V and from V to W and the three perpendicular segments from U and the offset parallel segments TJ and UV and the right triangle TUV with perpendicular leg TU |
| bt2Q1d | La norme de AB∧AC vaut √12, donc l’aire de ABC est √3. La hauteur EH vaut 2√3. Le volume de EABC est √3 × 2√3 / 3 = 2. | the base UVW and the perpendicular height UT and the two triangular halves of UVTW |
| bt2Q2a | On écrit x² − 2x = (x − 1)² − 1 et z² − 4z = (z − 2)² − 4. Ainsi (x − 1)² + y² + (z − 2)² = 9 + 1 + 4 = 14. S est la sphère de centre E et de rayon √14. | the midpoint V of UW and the point T beyond W |
| bt2Q2b | EH² = 12 < 14, donc P coupe S suivant un cercle de centre H, projeté de E. Son rayon est √(14 − 12) = √2. Ce cercle est ζ₁. | the right triangle TUV with perpendicular leg TU and the endpoints U and V equidistant from T |
| bt2Q2c | A et B sont dans P. Les vecteurs HA et HB ont pour composantes (0, 1, −1) et (−1, 1, 0). HA² = HB² = 2, donc A et B appartiennent à ζ₁. | the endpoints U and V equidistant from T and the two equal displacements from U to V and from V to W |
| bt2Q3a | Les normales (1, 1, 1) et (1, −5, 1) ne sont pas colinéaires. Les plans se coupent suivant une droite. Pour A et B dans Q, on obtient −1 + 5 − 1 − 3 = 0 et −2 + 5 + 0 − 3 = 0. Ces deux points distincts sont aussi dans P, donc P ∩ Q = (AB). | the common edge UV of the triangles UVW and UVT and the offset parallel segments TJ and UV |
| bt2Q3b | Pour E, le membre de gauche vaut 1 − 5 × 0 + 2 − 3 = 0. Donc E appartient à Q. | the offset parallel segments TJ and UV |
| bt2Q3c | Puisque E appartient à Q, son projeté sur Q est E et la distance est nulle. La section ζ₂ est le grand cercle de centre E et de rayon √(14 − 0) = √14. | the right triangle TUV with perpendicular leg TU and the endpoints U and V equidistant from T |
| bt2Q3d | Tout point commun aux deux cercles est sur S et sur P ∩ Q = (AB). Une droite rencontre une sphère en au plus deux points. EA² = 4 + 1 + 9 = 14 et EB² = 9 + 1 + 4 = 14. A et B appartiennent à S et aux deux plans. Ainsi ζ₁ ∩ ζ₂ = {A, B}. | the endpoints U and V equidistant from T and the two equal displacements from U to V and from V to W |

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
| n9 | `fnAt(expr:x, 9)` | 9 |
| n12 | `fnAt(expr:3*2^2, 0)` | 12 |
| n14 | `fnAt(expr:9+1+4, 0)` | 14 |
| n19 | `fnAt(expr:x, 19)` | 19 |
| n20 | `fnAt(expr:x, 20)` | 20 |
| n21 | `fnAt(expr:x, 21)` | 21 |
| n22 | `fnAt(expr:x, 22)` | 22 |
| n26 | `fnAt(expr:x, 26)` | 26 |
| n27 | `fnAt(expr:x, 27)` | 27 |
| n29 | `fnAt(expr:x, 29)` | 29 |
| n30 | `fnAt(expr:x, 30)` | 30 |
| n32 | `fnAt(expr:x, 32)` | 32 |
| n33 | `fnAt(expr:x, 33)` | 33 |
| n34 | `fnAt(expr:x, 34)` | 34 |
| n35 | `fnAt(expr:x, 35)` | 35 |
| n39 | `fnAt(expr:x, 39)` | 39 |
| n40 | `fnAt(expr:x, 40)` | 40 |
| n72 | `fnAt(expr:x, 72)` | 72 |
| n75 | `fnAt(expr:x, 75)` | 75 |
| n84 | `fnAt(expr:x, 84)` | 84 |
| n87 | `fnAt(expr:x, 87)` | 87 |
| n100 | `fnAt(expr:x, 100)` | 100 |
| n114 | `fnAt(expr:x, 114)` | 114 |
| n116 | `fnAt(expr:x, 116)` | 116 |
| n120 | `fnAt(expr:x, 120)` | 120 |
| n126 | `fnAt(expr:x, 126)` | 126 |
| n140 | `fnAt(expr:x, 140)` | 140 |
| n148 | `fnAt(expr:x, 148)` | 148 |
| n152 | `fnAt(expr:x, 152)` | 152 |
| n164 | `fnAt(expr:x, 164)` | 164 |
| n168 | `fnAt(expr:x, 168)` | 168 |
| n185 | `fnAt(expr:x, 185)` | 185 |
| n205 | `fnAt(expr:x, 205)` | 205 |
| n524 | `fnAt(expr:x, 524)` | 524 |
| n1283 | `fnAt(expr:x, 1283)` | 1283 |

### Board computations

| Question | Engine expressions and targets |
| --- | --- |
| bt2Q1a | `vec(AB)^^vec(AC) → -2*n` |
| bt2Q1b | `plane → x+y+z+3=0` |
| bt2Q1c | `vec(HE) → 2*n` · `-1-2+0+3 → 0` |
| bt2Q1d | `norm(vec(AB)^^vec(AC))/2 → sqrt(3)` · `norm(vec(AB)^^vec(AC))*HE/6 → 2` |
| bt2Q2a | `sphere_centre → (x-1)^2+y^2+(z-2)^2=14` |
| bt2Q2b | `sqrt(14-EH^2) → sqrt(2)` |
| bt2Q2c | `HA^2 → 2` · `HB^2 → 2` |
| bt2Q3a | `-1+5-1-3 → 0` · `-2+5+0-3 → 0` |
| bt2Q3b | `1-5*0+2-3 → 0` |
| bt2Q3c | `sqrt(14-0^2) → sqrt(14)` |
| bt2Q3d | `EA^2 → 14` · `EB^2 → 14` |

## Teaching decisions and engine boundaries

Use SolidViewer for points and segments only. The explanatory models use their own points and remain read-only. The actual board permits point selection. The equations and the written solution describe the planes and any curved surfaces or sections.

The space engine evaluates expressions and supported geometric claims. Where the claim grammar cannot parse a sentence, the board uses a multiple-choice conclusion backed by the calculation and separate mathematical tests. No new component or deferred question is needed.

## Review

The play suite checks wrong answers, recovery, the help path and both practice variants. The content suite checks models, prepared questions, misconception links and reference calculations. Registration in the shared catalogue, a simulator run and a teacher’s reading remain separate.

## Tutor notes

- **bt2Q1a** — The direct frame fixes the order. A nonzero multiple of N proves non-alignment. Use SolidViewer to show the three perpendicular segments from U and the two triangular halves of UVTW.

- **bt2Q1b** — Ask for the point-normal equation before the printed form. Use SolidViewer to show the three perpendicular segments from U.

- **bt2Q1c** — Require both the perpendicular and its endpoint in the plane. Use SolidViewer to show the two equal displacements from U to V and from V to W and the three perpendicular segments from U and the offset parallel segments TJ and UV and the right triangle TUV with perpendicular leg TU.

- **bt2Q1d** — H can lie outside the base triangle. Its distance from E is still the altitude. Use SolidViewer to show the base UVW and the perpendicular height UT and the two triangular halves of UVTW.

- **bt2Q2a** — Read y as a square centred at zero. Keep the two compensation terms. Use SolidViewer to show the midpoint V of UW and the point T beyond W.

- **bt2Q2b** — The projected centre belongs to P. The sphere centre does not. Use SolidViewer to show the right triangle TUV with perpendicular leg TU and the endpoints U and V equidistant from T.

- **bt2Q2c** — Equal lengths alone would describe a sphere. Recall that A and B already lie in P. Use SolidViewer to show the endpoints U and V equidistant from T and the two equal displacements from U to V and from V to W.

- **bt2Q3a** — Two shared points identify the line once coincident planes have been excluded. Use SolidViewer to show the common edge UV of the triangles UVW and UVT and the offset parallel segments TJ and UV.

- **bt2Q3b** — A zero coordinate cancels its whole term, including the coefficient. Use SolidViewer to show the offset parallel segments TJ and UV.

- **bt2Q3c** — The centre projects to itself in this plane. Contrast with the earlier section in P. Use SolidViewer to show the right triangle TUV with perpendicular leg TU and the endpoints U and V equidistant from T.

- **bt2Q3d** — Separate necessity from sufficiency. The line bounds the number of points and the two distances attain that bound. Use SolidViewer to show the endpoints U and V equidistant from T and the two equal displacements from U to V and from V to W.
