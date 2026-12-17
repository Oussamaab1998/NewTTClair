# 3s-esp-dp-1 — Exercice 3 : une droite et un plan : appartenance, intersection, parallélisme

Batch 6, exercise 3. Version `3s-esp-dp-1-0.1.0`. Subject `analysis`. Paper number 3. Teacher review remains pending.

3ème année, tome 2 — Droites et plans, Mathématiques, Sciences expérimentales et Sciences techniques

- Chapter: `3s-m.droites-plans-sphere`
- All chapter placements — `3s-m.droites-plans-sphere`, `3s-se.droites-et-plans`, `3s-st.droites-et-plans-de-l-espace`
- Section — shared across the listed tracks, with the section field omitted

## Stage 0 — Paper and board plan

The [reference script](3se/check_t2_ch07.py) passed 25,110 checks across its source file. The worked solutions below agree with the reference. The frame is Cartesian. Work with substitution and components. In 1.b, compare the last coordinate even when the first two match. U and V are auxiliary points of P. H is one step from F along Δ.

## Exercice 3 — Une droite et un plan

L'espace est muni d'un repère cartésien (O, i, j, k). On considère les points A(2, −1, 0) et B(3, 1, −2), et le plan P d'équation x + y + z − 1 = 0.

1. a) Donner une représentation paramétrique de la droite (AB).
   b) Les points C(5, 5, −6) et D(0, −5, 3) appartiennent-ils à la droite (AB) ?
2. a) Vérifier que A appartient à P et que B n'appartient pas à P.
   b) Montrer que la droite (AB) coupe le plan P au seul point A.
3. Soit Δ la droite passant par F(1, 1, 2) et de vecteur directeur u(1, −1, 0). Montrer que Δ est strictement parallèle à P.
4. Déterminer une équation cartésienne du plan P' parallèle à P et passant par B.

## Student work

Each board includes a reading prompt, a plan, worked steps, a final check, a recipe and two independent practice questions. The table shows one accepted path.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1.a | dp1Q1a | `sp_equations` | `Pick (1;2;-2)` → `Write x=2+t ; y=-1+2*t ; z=-2*t` → `Pick B(3;1;-2)` |
| 1.b | dp1Q1b | `sp_values` | `Pick t=x-2` → `Write t=3` → `Write t=-2` → `Write -2*(-2)=4` → `Pick Seul C appartient à (AB).` |
| 2.a | dp1Q2a | `sp_values` | `Pick 2-1+0-1` → `Write 2-1+0-1=0` → `Write 3+1-2-1=1` → `Pick Seul A appartient à P.` |
| 2.b | dp1Q2b | `sp_values` | `Pick (2+t)+(-1+2t)-2t-1` → `Write 1+2-2=1` → `Write t=0` → `Pick (AB)∩P={A}` |
| 3 | dp1Q3 | `sp_values` | `Pick (1+t;1-t;2)` → `Write (1+t)+(1-t)+2-1=3` → `Pick Δ est strictement parallèle à P.` |
| 4 | dp1Q4 | `sp_equations` | `Pick x+y+z+d=0` → `Write x+y+z-2=0` → `Pick x+y+z-2=0` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| dp1Q1a | Le vecteur AB a pour composantes (1, 2, −2). Il est non nul. Une représentation de (AB) est x = 2 + t, y = −1 + 2t, z = −2t avec t réel. On retrouve A pour t = 0 et B pour t = 1. | the two equal displacements from U to V and from V to W |
| dp1Q1b | Pour C, t = 3 donne y = 5 et z = −6. Donc C est sur (AB). Pour D, t = −2 donne y = −5 mais z = 4 au lieu de 3. D est hors de (AB). | the two equal displacements from U to V and from V to W and the offset parallel segments TJ and UV |
| dp1Q2a | Pour A, le premier membre vaut 2 − 1 + 0 − 1 = 0. Pour B il vaut 3 + 1 − 2 − 1 = 1. Ainsi A appartient à P et B est hors de P. | the offset parallel segments TJ and UV |
| dp1Q2b | En remplaçant dans P on trouve (2 + t) + (−1 + 2t) − 2t − 1 = t. Il faut et il suffit que t = 0. Le point correspondant est A. Ainsi (AB) coupe P au seul point A. | the segment JT crossing the model plane at U and the common edge UV of the triangles UVW and UVT |
| dp1Q3 | Pour tout réel t, le point de Δ a pour coordonnées (1 + t, 1 − t, 2). Le premier membre de P devient (1 + t) + (1 − t) + 2 − 1 = 3. La condition 3 = 0 est impossible. Δ est strictement parallèle à P. | the two equal displacements from U to V and from V to W and the offset parallel segments TJ and UV |
| dp1Q4 | Le parallélisme permet de chercher une équation x + y + z + d = 0. Avec B, on obtient 3 + 1 − 2 + d = 0, soit d = −2. Le plan demandé a pour équation x + y + z − 2 = 0. | the common edge UV of the triangles UVW and UVT and the offset parallel segments TJ and UV and the three perpendicular segments from U |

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
| n6 | `fnAt(expr:2*3, 0)` | 6 |
| n19 | `fnAt(expr:x, 19)` | 19 |
| n21 | `fnAt(expr:x, 21)` | 21 |
| n23 | `fnAt(expr:x, 23)` | 23 |
| n24 | `fnAt(expr:x, 24)` | 24 |
| n31 | `fnAt(expr:x, 31)` | 31 |
| n32 | `fnAt(expr:x, 32)` | 32 |
| n33 | `fnAt(expr:x, 33)` | 33 |
| n34 | `fnAt(expr:x, 34)` | 34 |
| n36 | `fnAt(expr:x, 36)` | 36 |
| n37 | `fnAt(expr:x, 37)` | 37 |

### Board computations

| Question | Engine expressions and targets |
| --- | --- |
| dp1Q1a | `x=2+t ; y=-1+2*t ; z=-2*t` |
| dp1Q1b | `t → 3` · `t → -2` · `-2*(-2) → 4` |
| dp1Q2a | `2-1+0-1 → 0` · `3+1-2-1 → 1` |
| dp1Q2b | `1+2-2 → 1` · `t → 0` |
| dp1Q3 | `(1+t)+(1-t)+2-1 → 3` |
| dp1Q4 | `plane → x+y+z-2=0` |

## Teaching decisions and engine boundaries

SolidViewer shows the solid when given, the named points and the relevant segments. The explanatory models use their own points and remain read-only. The actual board permits point selection. The equations and the written solution describe the planes and intersections.

The space engine evaluates expressions and supported geometric claims. Where the claim grammar cannot parse a sentence, the board uses a multiple-choice conclusion backed by the calculation and separate mathematical tests. No new component or deferred question is needed.

## Review

The play suite checks wrong answers, recovery, the help path and both practice variants. The content suite checks models, prepared questions, misconception links and reference calculations. Registration in the shared catalogue, a simulator run and a teacher’s reading remain separate.

## Tutor notes

- **dp1Q1a** — A change of parameter is allowed. Use both defining points as a check. Use SolidViewer to show the two equal displacements from U to V and from V to W.

- **dp1Q1b** — The two points have independent parameters. The last coordinate alone rules out D. Use SolidViewer to show the two equal displacements from U to V and from V to W and the offset parallel segments TJ and UV.

- **dp1Q2a** — U and V are auxiliary points in P. The equation is the membership test. Use SolidViewer to show the offset parallel segments TJ and UV.

- **dp1Q2b** — The nonzero coefficient proves uniqueness. Use SolidViewer to show the segment JT crossing the model plane at U and the common edge UV of the triangles UVW and UVT.

- **dp1Q3** — H corresponds to one step from F. The symbolic residual covers the whole line. Use SolidViewer to show the two equal displacements from U to V and from V to W and the offset parallel segments TJ and UV.

- **dp1Q4** — Accept any nonzero multiple. Keep the coefficients of the variables without invoking a metric. Use SolidViewer to show the common edge UV of the triangles UVW and UVT and the offset parallel segments TJ and UV and the three perpendicular segments from U.
