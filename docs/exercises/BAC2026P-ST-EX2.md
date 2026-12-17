# bac2026p-st-ex2 — Exercice 2 : plan tangent, sphères tangentes et intersection de deux sphères

Batch 5, exercise 4. Version `bac2026p-st-ex2-0.1.0`. Subject `analysis`. Paper number 2. Teacher review remains pending.

Bac Sciences techniques 2026, session principale, exercice 2

- Chapter: `4s-st.droites-et-plans-dans-l-espace`
- All chapter placements — `4s-st.droites-et-plans-dans-l-espace`, `4s-st.produit-scalaire-vectoriel-mixte`
- Section — sciences-techniques

## Stage 0 — Paper and board plan

The [reference script](4s/4s-espace-arithmetique/check_bac.py) passed 622 checks across its source file. The worked solutions below agree with the reference. Use W on the board for the printed Ω. The two tangencies have distinct contact points. The difference of the equations must be paired with the equation of S′. Check the circular section from both centres. This exercise needs no cross product.

## Énoncé

L'espace $\xi$ est muni d'un repère orthonormé direct $(O,\vec i,\vec j,\vec k)$. On donne les points $A(3,-1,1)$, $B(2,1,-1)$ et $C(0,-1,1)$.

1) Soit S la sphère de centre A et passant par C.
   a) Montrer que le rayon de S est égal à 3.
   b) Montrer qu'une équation cartésienne de S est $x^2+y^2+z^2-6x+2y-2z+2=0$.
2) a) Vérifier que B appartient à S.
   b) Soit P le plan tangent à S en B.
   Montrer qu'une équation cartésienne de P est $x-2y+2z+2=0$.
3) Soit S′ l'ensemble des points $M(x,y,z)$ de l'espace $\xi$ vérifiant :
   $x^2+y^2+z^2+2y-2z-2=0$
   a) Montrer que S′ est la sphère de centre C et de rayon 2.
   b) Montrer que P et S′ sont tangents.
   c) Justifier que $H\left(-\frac23,\frac13,-\frac13\right)$ est le point de contact de P et S′.
4) a) Montrer que $M(x,y,z)\in S\cap S'$ si et seulement si $\begin{cases}x^2+y^2+z^2+2y-2z-2=0\\ 3x-2=0\end{cases}$
   b) On considère le plan $Q : 3x-2=0$.
   Montrer que la droite (AC) est perpendiculaire à Q au point $\Omega\left(\frac23,-1,1\right)$.
   c) Montrer que Q coupe S′ suivant le cercle $\Gamma$ de centre $\Omega$ et de rayon $r=\frac43\sqrt2$.
   d) Déterminer alors $S\cap S'$.

## Student work

Each board includes a reading prompt, a plan, worked steps, a final check, a recipe and two independent practice questions. The table shows one accepted path.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1.a | bt6Q1a | `sp_values` | `Pick AC=(-3;0;0)` → `Write AC=sqrt((-3)^2+0+0)=3` → `Pick R=3` |
| 1.b | bt6Q1b | `sp_equations` | `Pick (y+1)²` → `Write (x-3)^2+(y+1)^2+(z-1)^2=9 ⇔ x^2+y^2+z^2-6*x+2*y-2*z+2=0` → `Pick 2` |
| 2.a | bt6Q2a | `sp_values` | `Pick AB=(-1;2;-2)` → `Write AB^2=1+4+4=9` → `Pick B∈S` |
| 2.b | bt6Q2b | `sp_equations` | `Pick AB` → `Write (x-2)-2*(y-1)+2*(z+1)=0 ⇔ x-2*y+2*z+2=0` → `Pick x-2y+2z+2=0` |
| 3.a | bt6Q3a | `sp_equations` | `Pick (y+1)²-1` → `Write x^2+y^2+z^2+2*y-2*z-2=0 ⇔ x^2+(y+1)^2+(z-1)^2=4` → `Pick C(0;-1;1), R=2` |
| 3.b | bt6Q3b | `sp_values` | `Pick √9` → `Write (0+2+2+2)/sqrt(1+4+4)=2` → `Pick Le plan est tangent à S′.` |
| 3.c | bt6Q3c | `sp_values` | `Pick H∈P` → `Write -2/3-2/3-2/3+2=0` → `Write vec(CH)=(-2/3;4/3;-4/3)` → `Pick CH=(-2/3)n` |
| 4.a | bt6Q4a | `sp_equations` | `Pick 2-(-2)=4` → `Write (x^2+y^2+z^2-6*x+2*y-2*z+2)-(x^2+y^2+z^2+2*y-2*z-2)=0 ⇔ -6*x+4=0 ⇔ 3*x-2=0` → `Pick M∈S′, M∈Q` |
| 4.b | bt6Q4b | `sp_values` | `Pick (3;0;0)` → `Write 3*(2/3)-2=0` → `Write vec(CW)=(2/3;0;0)` → `Pick (AC)⊥Q` |
| 4.c | bt6Q4c | `sp_values` | `Pick r²=R²-d²` → `Write CW=sqrt(4/9)=2/3` → `Write sqrt(4-(2/3)^2)=4*sqrt(2)/3` → `Pick Ω, r=4√2/3` |
| 4.d | bt6Q4d | `sp_values` | `Pick S′∩Q` → `Write sqrt(9-(7/3)^2)=4*sqrt(2)/3` → `Pick S∩S′=Γ` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| bt6Q1a | AC = (0 − 3, −1 + 1, 1 − 1) = (−3, 0, 0). Le rayon de S est AC = √(9 + 0 + 0) = 3. | the two equal displacements from U to V and from V to W and the right triangle TUV with perpendicular leg TU |
| bt6Q1b | La condition AM² = 9 s’écrit (x − 3)² + (y + 1)² + (z − 1)² = 9. Comme 9 + 1 + 1 − 9 = 2, on obtient x² + y² + z² − 6x + 2y − 2z + 2 = 0. | the midpoint V of UW and the point T beyond W |
| bt6Q2a | AB = (−1, 2, −2), donc AB² = 1 + 4 + 4 = 9. On a AB² = R², donc B appartient à S. | the two equal displacements from U to V and from V to W and the midpoint V of UW and the point T beyond W |
| bt6Q2b | Le plan tangent en B a pour normale AB, donc aussi n = −AB = (1, −2, 2). Le point B donne (x − 2) − 2(y − 1) + 2(z + 1) = 0, soit x − 2y + 2z + 2 = 0. | the foot U and the two longer segments from T and the three perpendicular segments from U |
| bt6Q3a | Complétons y² + 2y = (y + 1)² − 1 et z² − 2z = (z − 1)² − 1. Alors x² + (y + 1)² + (z − 1)² = 2 + 1 + 1 = 4. S′ a pour centre C(0, −1, 1) et pour rayon 2. | the midpoint V of UW and the point T beyond W |
| bt6Q3b | La normale (1, −2, 2) a pour norme 3. La distance de C à P vaut \|0 + 2 + 2 + 2\| / 3 = 2. Elle est égale au rayon de S′. Le plan P est donc tangent à S′. | the right triangle TUV with perpendicular leg TU and the foot U and the two longer segments from T |
| bt6Q3c | On trouve −2/3 − 2/3 − 2/3 + 2 = 0, donc H appartient à P. De plus CH = (−2/3, 4/3, −4/3) = (−2/3)n. H est le projeté orthogonal de C sur P. La distance CH vaut 2, donc H est le point de contact avec S′. | the right triangle TUV with perpendicular leg TU and the offset parallel segments TJ and UV and the two equal displacements from U to V and from V to W and the three perpendicular segments from U |
| bt6Q4a | Si M vérifie les deux équations, leur différence vaut −6x + 2 − (−2) = −6x + 4 = 0, soit 3x − 2 = 0. Inversement, en ajoutant cette différence nulle à l’équation de S′, on retrouve celle de S. Ainsi M appartient aux deux sphères si et seulement si x² + y² + z² + 2y − 2z − 2 = 0 et 3x − 2 = 0. | the common edge UV of the triangles UVW and UVT |
| bt6Q4b | AC = (−3, 0, 0) est colinéaire à une normale de Q. Sur (AC), on a y = −1 et z = 1. L’équation de Q impose x = 2/3. Le point commun est Ω(2/3, −1, 1) et (AC) est perpendiculaire à Q en Ω. | the three perpendicular segments from U and the offset parallel segments TJ and UV and the two equal displacements from U to V and from V to W |
| bt6Q4c | Comme (AC) est perpendiculaire à Q en Ω, la distance de C à Q vaut CΩ = 2/3 < 2. La section est un cercle de centre Ω. Son rayon est √(4 − 4/9) = √(32/9) = 4√2/3. Il s’agit de Γ. | the right triangle TUV with perpendicular leg TU and the endpoints U and V equidistant from T |
| bt6Q4d | Par l’équivalence de 4.a et la section de 4.c, S ∩ S′ = S′ ∩ Q = Γ. On retrouve le rayon avec AΩ = 7/3 et √(9 − 49/9) = 4√2/3. C’est le cercle du plan Q de centre Ω(2/3, −1, 1) et de rayon 4√2/3. | the common edge UV of the triangles UVW and UVT and the right triangle TUV with perpendicular leg TU and the endpoints U and V equidistant from T |

### Engine values

The following calls supply the integers in the paper, examples and practice statements. Input data use the identity function. The graphs check the expressions against their targets. Signs, division and radical notation remain in the formula.

| Key | Engine call | Integer |
| --- | --- | ---: |
| n0 | `fnAt(expr:x, 0)` | 0 |
| n1 | `fnAt(expr:x, 1)` | 1 |
| n2 | `fnAt(expr:x, 2)` | 2 |
| n3 | `fnAt(expr:x, 3)` | 3 |
| n4 | `fnAt(expr:x, 4)` | 4 |
| n6 | `fnAt(expr:x, 6)` | 6 |
| n7 | `fnAt(expr:x, 7)` | 7 |
| n9 | `fnAt(expr:3^2, 0)` | 9 |
| n11 | `fnAt(expr:9+1+1, 0)` | 11 |
| n13 | `fnAt(expr:x, 13)` | 13 |
| n23 | `fnAt(expr:x, 23)` | 23 |
| n26 | `fnAt(expr:x, 26)` | 26 |
| n28 | `fnAt(expr:x, 28)` | 28 |
| n32 | `fnAt(expr:4*9-4, 0)` | 32 |
| n36 | `fnAt(expr:x, 36)` | 36 |
| n39 | `fnAt(expr:x, 39)` | 39 |
| n41 | `fnAt(expr:x, 41)` | 41 |
| n49 | `fnAt(expr:7^2, 0)` | 49 |
| n54 | `fnAt(expr:x, 54)` | 54 |
| n60 | `fnAt(expr:x, 60)` | 60 |
| n61 | `fnAt(expr:x, 61)` | 61 |
| n66 | `fnAt(expr:x, 66)` | 66 |
| n80 | `fnAt(expr:x, 80)` | 80 |
| n87 | `fnAt(expr:x, 87)` | 87 |
| n88 | `fnAt(expr:x, 88)` | 88 |
| n90 | `fnAt(expr:x, 90)` | 90 |
| n99 | `fnAt(expr:x, 99)` | 99 |
| n105 | `fnAt(expr:x, 105)` | 105 |
| n125 | `fnAt(expr:x, 125)` | 125 |
| n132 | `fnAt(expr:x, 132)` | 132 |
| n140 | `fnAt(expr:x, 140)` | 140 |
| n145 | `fnAt(expr:x, 145)` | 145 |
| n150 | `fnAt(expr:x, 150)` | 150 |
| n167 | `fnAt(expr:x, 167)` | 167 |
| n168 | `fnAt(expr:x, 168)` | 168 |
| n172 | `fnAt(expr:x, 172)` | 172 |
| n190 | `fnAt(expr:x, 190)` | 190 |
| n210 | `fnAt(expr:x, 210)` | 210 |
| n215 | `fnAt(expr:x, 215)` | 215 |
| n441 | `fnAt(expr:x, 441)` | 441 |
| n571 | `fnAt(expr:x, 571)` | 571 |
| n1156 | `fnAt(expr:x, 1156)` | 1156 |
| n1356 | `fnAt(expr:x, 1356)` | 1356 |

### Board computations

| Question | Engine expressions and targets |
| --- | --- |
| bt6Q1a | `AC → 3` |
| bt6Q1b | `sphere_expanded → x^2+y^2+z^2-6*x+2*y-2*z+2=0` |
| bt6Q2a | `AB^2 → 9` |
| bt6Q2b | `plane → x-2*y+2*z+2=0` |
| bt6Q3a | `sphere_centre → x^2+(y+1)^2+(z-1)^2=4` |
| bt6Q3b | `(0+2+2+2)/norm(n) → 2` |
| bt6Q3c | `-2/3-2/3-2/3+2 → 0` · `vec(CH) → (-2/3;4/3;-4/3)` |
| bt6Q4a | `plane → 3*x-2=0` |
| bt6Q4b | `3*(2/3)-2 → 0` · `vec(CW) → (2/3;0;0)` |
| bt6Q4c | `CW → 2/3` · `sqrt(4-CW^2) → 4*sqrt(2)/3` |
| bt6Q4d | `sqrt(9-AW^2) → 4*sqrt(2)/3` |

## Teaching decisions and engine boundaries

Use SolidViewer for points and segments only. The explanatory models use their own points and remain read-only. The actual board permits point selection. The equations and the written solution describe the planes and any curved surfaces or sections.

The space engine evaluates expressions and supported geometric claims. Where the claim grammar cannot parse a sentence, the board uses a multiple-choice conclusion backed by the calculation and separate mathematical tests. No new component or deferred question is needed.

## Review

The play suite checks wrong answers, recovery, the help path and both practice variants. The content suite checks models, prepared questions, misconception links and reference calculations. Registration in the shared catalogue, a simulator run and a teacher’s reading remain separate.

## Tutor notes

- **bt6Q1a** — Opposite coordinates describe the reverse displacement. A radius is a nonnegative length. Use SolidViewer to show the two equal displacements from U to V and from V to W and the right triangle TUV with perpendicular leg TU.

- **bt6Q1b** — The three constant squares contribute eleven before moving the squared radius. Use SolidViewer to show the midpoint V of UW and the point T beyond W.

- **bt6Q2a** — Use A as the centre. Compare squares on both sides. Use SolidViewer to show the two equal displacements from U to V and from V to W and the midpoint V of UW and the point T beyond W.

- **bt6Q2b** — Reversing the normal is legal when all three signs change. Anchor the plane at B. Use SolidViewer to show the foot U and the two longer segments from T and the three perpendicular segments from U.

- **bt6Q3a** — There is no linear x term. The second centre lies in the plane x equals zero. Use SolidViewer to show the midpoint V of UW and the point T beyond W.

- **bt6Q3b** — The offset enters the numerator only. Equality gives a single point of contact. Use SolidViewer to show the right triangle TUV with perpendicular leg TU and the foot U and the two longer segments from T.

- **bt6Q3c** — B is the contact for S. H plays that role for the other sphere. Use SolidViewer to show the right triangle TUV with perpendicular leg TU and the offset parallel segments TJ and UV and the two equal displacements from U to V and from V to W and the three perpendicular segments from U.

- **bt6Q4a** — Require the reverse implication. A difference alone defines a whole plane. Use SolidViewer to show the common edge UV of the triangles UVW and UVT.

- **bt6Q4b** — W denotes the printed omega. Check the fixed y and z as well as the plane equation. Use SolidViewer to show the three perpendicular segments from U and the offset parallel segments TJ and UV and the two equal displacements from U to V and from V to W.

- **bt6Q4c** — The numerator under the square root is thirty-two. The denominator nine also has to be rooted. Use SolidViewer to show the right triangle TUV with perpendicular leg TU and the endpoints U and V equidistant from T.

- **bt6Q4d** — Conclude directly from the equivalence. The second centre gives an independent radius check. Use SolidViewer to show the common edge UV of the triangles UVW and UVT and the right triangle TUV with perpendicular leg TU and the endpoints U and V equidistant from T.
