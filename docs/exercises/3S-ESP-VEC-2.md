# 3s-esp-vec-2 — Exercice 1 : coordonnées, base, coplanarité et droite parallèle à un plan

Batch 6, exercise 1. Version `3s-esp-vec-2-0.1.0`. Subject `analysis`. Paper number 1. Teacher review remains pending.

3ème année, tome 2 — Vecteurs de l’espace, Mathématiques, Sciences expérimentales et Sciences techniques

- Chapter: `3s-m.vecteurs-de-l-espace`
- All chapter placements — `3s-m.vecteurs-de-l-espace`, `3s-se.vecteurs-de-l-espace`, `3s-st.vecteurs-de-l-espace`
- Section — shared across the listed tracks, with the section field omitted

## Stage 0 — Paper and board plan

The [reference script](3se/check_t2_ch05.py) passed 19,043 checks across its source file. The worked solutions below agree with the reference. Use a, b and c for the coefficients in the new basis. Eliminate unknowns with component equations. In 3.a and 4.b the third component tests consistency. H lies one step from O along the given line. The hidden point W is the endpoint of w based at A.

## Exercice 1 — Coordonnées, base, coplanarité

L'espace est muni d'un repère cartésien (O, i, j, k). On considère les points

    A(1, 0, 2)      B(2, 1, 0)      C(0, 3, 1)

1. a) Déterminer les composantes de vec(AB) et de vec(AC).
   b) Montrer que les points A, B et C ne sont pas alignés.
   c) Déterminer les coordonnées du milieu I de [BC] et du centre de gravité G du triangle ABC. Vérifier que vec(AG) = (2/3)·vec(AI).
2. On considère le vecteur w(1, 0, 1).
   a) Montrer que (vec(AB), vec(AC), w) est une base de W.
   b) Déterminer les composantes du vecteur t(2, 4, −1) dans la base (vec(AB), vec(AC), w).
3. a) Soit D(4, −1, −1). Déterminer deux réels α et β tels que vec(AD) = α·vec(AB) + β·vec(AC). En déduire que les points A, B, C et D sont coplanaires.
   b) Soit m un réel et E(m, −2, 1). Déterminer m pour que le point E appartienne au plan (ABC).
4. Soit Δ la droite passant par O et de vecteur directeur w'(0, 4, −3).
   a) Montrer que Δ est parallèle au plan (ABC).
   b) La droite Δ est-elle contenue dans le plan (ABC) ? Justifier.

## Student work

Each board includes a reading prompt, a plan, worked steps, a final check, a recipe and two independent practice questions. The table shows one accepted path.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1.a | ev2Q1a | `sp_values` | `Pick B-A` → `Write vec(AB)=(1;1;-2)` → `Write vec(AC)=(-1;3;-1)` → `Pick AC` |
| 1.b | ev2Q1b | `sp_values` | `Pick -1=k×1` → `Write k=-1` → `Write 3-(-1)*1=4` → `Pick A, B et C ne sont pas alignés.` |
| 1.c | ev2Q1c | `sp_values` | `Pick (B+C)/2, (A+B+C)/3` → `Write I(1;2;1/2)` → `Write G(1;4/3;1)` → `Write vec(AG)=2/3*vec(AI)=(0;4/3;-1)` → `Pick AG=(2/3)AI` |
| 2.a | ev2Q2a | `sp_values` | `Pick a-b+c=0` → `Write a=0` → `Write b=0` → `Write c=0` → `Pick La famille est une base.` |
| 2.b | ev2Q2b | `sp_values` | `Pick 3a=3` → `Write a=1` → `Write b=1` → `Write c=2` → `Pick (1;1;2)` |
| 3.a | ev2Q3a | `sp_values` | `Pick a-b=3, a+3b=-1` → `Write b=-1` → `Write a=2` → `Write -2*2-(-1)=-3` → `Pick D∈(ABC)` |
| 3.b | ev2Q3b | `sp_values` | `Pick a+3b=-2, -2a-b=-1` → `Write b=-1` → `Write a=1` → `Write m=3` → `Pick AE=AB-AC` |
| 4.a | ev2Q4a | `sp_values` | `Pick AB+AC` → `Write vec(AB)+vec(AC)=(0;4;-3)` → `Pick Δ∥(ABC)` |
| 4.b | ev2Q4b | `sp_values` | `Pick a-b=-1, a+3b=0` → `Write b=1/4` → `Write a=-3/4` → `Write -2*(-3/4)-1/4=5/4` → `Pick Δ est strictement parallèle à (ABC).` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| ev2Q1a | En retranchant les coordonnées de A à celles de B, on obtient AB = (2 − 1, 1 − 0, 0 − 2) = (1, 1, −2). De même AC = (0 − 1, 3 − 0, 1 − 2) = (−1, 3, −1). | the two equal displacements from U to V and from V to W |
| ev2Q1b | Si AC = k AB, la première composante impose k = −1. La deuxième donnerait 3 = −1, ce qui est impossible. Comme AB est non nul, A, B et C ne sont pas alignés. | the three perpendicular segments from U |
| ev2Q1c | Le milieu de [BC] est I(1, 2, 1/2). La moyenne des trois sommets donne G(1, 4/3, 1). On a AI = (0, 2, −3/2) et AG = (0, 4/3, −1) = (2/3)AI. | the median UJ and the two-thirds point T and the two equal displacements from U to V and from V to W |
| ev2Q2a | Si a AB + b AC + c w = 0, les composantes donnent a − b + c = 0, a + 3b = 0 et −2a − b + c = 0. La première moins la dernière donne 3a = 0. D’où a = 0, puis b = 0 et c = 0. Ces trois vecteurs sont indépendants et forment une base de W. | the base UVW and the perpendicular height UT |
| ev2Q2b | On résout a − b + c = 2, a + 3b = 4 et −2a − b + c = −1. La différence des lignes extrêmes donne 3a = 3. Puis 3b = 3 et c = 2. Ainsi t = AB + AC + 2w, donc ses composantes dans la nouvelle base sont (1, 1, 2). | the base UVW and the perpendicular height UT |
| ev2Q3a | Avec a = α et b = β, on obtient a − b = 3 et a + 3b = −1. Donc 4b = −4, b = −1 et a = 2. La troisième composante vaut −4 + 1 = −3. Ainsi AD = 2AB − AC et A, B, C, D sont coplanaires. | the common edge UV of the triangles UVW and UVT and the base UVW and the perpendicular height UT |
| ev2Q3b | Il faut et il suffit que AE = a AB + b AC. De a + 3b = −2 et −2a − b = −1 on tire 4 + 5b = −1, soit b = −1 puis a = 1. La première composante impose m − 1 = 2. Ainsi m = 3 et AE = AB − AC. | the base UVW and the perpendicular height UT and the common edge UV of the triangles UVW and UVT |
| ev2Q4a | AB + AC = (1 − 1, 1 + 3, −2 − 1) = (0, 4, −3) = w′. Le directeur de Δ est une combinaison de deux directions du plan, donc Δ est parallèle à (ABC). | the common edge UV of the triangles UVW and UVT |
| ev2Q4b | Les deux premières composantes de AO imposent a − b = −1 et a + 3b = 0, soit b = 1/4 et a = −3/4. Or −2a − b = 5/4 ≠ −2. Le point O est hors de (ABC). La droite Δ lui est strictement parallèle. | the common edge UV of the triangles UVW and UVT and the base UVW and the perpendicular height UT and the offset parallel segments TJ and UV |

### Engine values

The following calls supply the integers in the paper, examples and practice statements. Input data use the identity function. The graphs check the expressions against their targets. Signs, division and radical notation remain in the formula.

| Key | Engine call | Integer |
| --- | --- | ---: |
| n0 | `fnAt(expr:x, 0)` | 0 |
| n1 | `fnAt(expr:x, 1)` | 1 |
| n2 | `fnAt(expr:x, 2)` | 2 |
| n3 | `fnAt(expr:x, 3)` | 3 |
| n4 | `fnAt(expr:x, 4)` | 4 |
| n5 | `fnAt(expr:6-1, 0)` | 5 |
| n17 | `fnAt(expr:x, 17)` | 17 |
| n18 | `fnAt(expr:x, 18)` | 18 |
| n19 | `fnAt(expr:x, 19)` | 19 |
| n20 | `fnAt(expr:x, 20)` | 20 |
| n21 | `fnAt(expr:x, 21)` | 21 |
| n22 | `fnAt(expr:x, 22)` | 22 |
| n23 | `fnAt(expr:x, 23)` | 23 |
| n24 | `fnAt(expr:x, 24)` | 24 |
| n25 | `fnAt(expr:x, 25)` | 25 |
| n26 | `fnAt(expr:x, 26)` | 26 |
| n27 | `fnAt(expr:x, 27)` | 27 |
| n29 | `fnAt(expr:x, 29)` | 29 |
| n30 | `fnAt(expr:x, 30)` | 30 |
| n31 | `fnAt(expr:x, 31)` | 31 |
| n32 | `fnAt(expr:x, 32)` | 32 |
| n33 | `fnAt(expr:x, 33)` | 33 |
| n34 | `fnAt(expr:x, 34)` | 34 |
| n35 | `fnAt(expr:x, 35)` | 35 |
| n36 | `fnAt(expr:x, 36)` | 36 |
| n37 | `fnAt(expr:x, 37)` | 37 |
| n38 | `fnAt(expr:x, 38)` | 38 |
| n54 | `fnAt(expr:x, 54)` | 54 |
| n62 | `fnAt(expr:x, 62)` | 62 |

### Board computations

| Question | Engine expressions and targets |
| --- | --- |
| ev2Q1a | `vec(AB) → (1;1;-2)` · `vec(AC) → (-1;3;-1)` |
| ev2Q1b | `k → -1` · `3-(-1)*1 → 4` |
| ev2Q1c | `I → (1;2;1/2)` · `G → (1;4/3;1)` · `vec(AG) → (0;4/3;-1)` |
| ev2Q2a | `a → 0` · `b → 0` · `c → 0` |
| ev2Q2b | `a → 1` · `b → 1` · `c → 2` |
| ev2Q3a | `b → -1` · `a → 2` · `-2*2-(-1) → -3` |
| ev2Q3b | `b → -1` · `a → 1` · `m → 3` |
| ev2Q4a | `vec(AB)+vec(AC) → (0;4;-3)` |
| ev2Q4b | `b → 1/4` · `a → -3/4` · `-2*(-3/4)-1/4 → 5/4` |

## Teaching decisions and engine boundaries

SolidViewer shows the solid when given, the named points and the relevant segments. The explanatory models use their own points and remain read-only. The actual board permits point selection. The equations and the written solution describe the planes and intersections.

The space engine evaluates expressions and supported geometric claims. Where the claim grammar cannot parse a sentence, the board uses a multiple-choice conclusion backed by the calculation and separate mathematical tests. No new component or deferred question is needed.

## Review

The play suite checks wrong answers, recovery, the help path and both practice variants. The content suite checks models, prepared questions, misconception links and reference calculations. Registration in the shared catalogue, a simulator run and a teacher’s reading remain separate.

## Tutor notes

- **ev2Q1a** — Start both arrows at A. Check the order by composing AB with BC. Use SolidViewer to show the two equal displacements from U to V and from V to W.

- **ev2Q1b** — The first coordinate supplies a candidate only. The second disproves it. Use SolidViewer to show the three perpendicular segments from U.

- **ev2Q1c** — Use the midpoint of BC and the average of all three vertices. The fraction is measured from A. Use SolidViewer to show the median UJ and the two-thirds point T and the two equal displacements from U to V and from V to W.

- **ev2Q2a** — Use the homogeneous system. W in the hidden geometry is the endpoint of the translate of w from A. Use SolidViewer to show the base UVW and the perpendicular height UT.

- **ev2Q2b** — Rebuild the original vector from the new coefficients. Distinguish its coordinates in the two bases. Use SolidViewer to show the base UVW and the perpendicular height UT.

- **ev2Q3a** — Use a and b for the printed Greek letters. The third row is essential for membership. Use SolidViewer to show the common edge UV of the triangles UVW and UVT and the base UVW and the perpendicular height UT.

- **ev2Q3b** — Eliminate the two coefficients before using the abscissa. Use SolidViewer to show the base UVW and the perpendicular height UT and the common edge UV of the triangles UVW and UVT.

- **ev2Q4a** — H is the point reached from O after one step along the given direction. Leave inclusion to the next board. Use SolidViewer to show the common edge UV of the triangles UVW and UVT.

- **ev2Q4b** — A parallel direction alone cannot decide inclusion. Use the incompatible third coordinate. Use SolidViewer to show the common edge UV of the triangles UVW and UVT and the base UVW and the perpendicular height UT and the offset parallel segments TJ and UV.
