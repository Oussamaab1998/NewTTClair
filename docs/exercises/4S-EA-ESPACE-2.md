# 4s-ea-espace-2 — Droite et plans, positions relatives, sphère et cercle de section

Batch 5, exercise 1. Version `4s-ea-espace-2-0.1.0`, analysis, paper number 2. This shared exercise omits the section field and remains `reviewed: false`.

The three chapter slots are `4s-m.geometrie-dans-l-espace`, `4s-se.droites-plans-spheres` and `4s-st.droites-et-plans-dans-l-espace`. The common method uses scalar products, substitution, distances and Pythagoras.

## Stage 0 — Paper and board plan

The [chapter](4s/4s-espace-arithmetique/ESPACE.md) and [exact reference script](4s/4s-espace-arithmetique/check_espace.py) agree. The board syntax follows [the space tests](../../src/method/packI3.test.ts). There are ten paper questions. Boards 2.a and 4.c each combine two calculations under the same paper label. Each substitution in 3.b has its own line. The order of the two substitutions matches the order of the planes on the paper.

## Exercice 2 — Droite, plans, positions relatives, sphère

L'espace est rapporté à un repère orthonormé direct (O, i, j, k). On considère le point A(1, −2, 0), le vecteur u(1, 1, 2), la droite Δ passant par A et de vecteur directeur u, et les plans

P : 2x − y + z − 1 = 0   et   P′ : x + y − z + 4 = 0.

1. a) Donner une représentation paramétrique de la droite Δ.
   b) Le point B(3, 0, 4) appartient-il à Δ ?
2. a) Montrer que Δ coupe le plan P en un point I dont on donnera les coordonnées.
   b) Montrer que Δ est strictement parallèle au plan P′.
   c) Calculer la distance d(A, P′).
3. a) Montrer que les plans P et P′ sont perpendiculaires.
   b) Montrer que P et P′ se coupent suivant la droite D : x = −1, y = s, z = 3 + s (s ∈ ℝ).
4. Soit S l'ensemble des points M(x, y, z) tels que x² + y² + z² − 2x + 4y − 4 = 0.
   a) Montrer que S est une sphère de centre A ; préciser son rayon.
   b) Le point B est-il à l'intérieur de S ?
   c) Montrer que S coupe P′ suivant un cercle dont on précisera le rayon et le centre K.

## Student work

Each board opens with a plan and ends with a recipe and two independent practice questions. The following table gives one possible set of accepted lines. In 1.b a calculation such as `3 = 1 + t` before `t = 2` also earns credit.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1.a | es2Q1a | `sp_equations` | `Pick \overrightarrow{AM}=tu` → `Write x = 1 + t ; y = -2 + t ; z = 2t` → `Pick M(1;-2;0)` |
| 1.b | es2Q1b | `sp_values` | `Pick 3=1+t` → `Write 3-1=2` → `Pick y=0, z=4` |
| 2.a | es2Q2a | `sp_values` | `Pick n=(2;-1;1)` → `Write n.u=2*1+(-1)*1+1*2=3` → `Write I(0 ; -3 ; -2)` → `Pick I est le seul point commun.` |
| 2.b | es2Q2b | `sp_values` | `Pick n′=(1;1;-1)` → `Write n'.u=1+1-2=0` → `Write 1-2-0+4=3` → `Pick La droite est strictement parallèle à P′.` |
| 2.c | es2Q2c | `sp_values` | `Pick N=√3` → `Write abs(1-2-0+4)/sqrt(1+1+1)=3/sqrt(3)=sqrt(3)` → `Pick d(A,P′)=√3` |
| 3.a | es2Q3a | `sp_values` | `Pick n·n′` → `Write n.n'=2-1-1=0` → `Pick P⊥P′` |
| 3.b | es2Q3b | `sp_values` | `Pick On garde s libre dans les deux équations.` → `Write 2*(-1)-s+3+s-1=0` → `Write -1+s-3-s+4=0` → `Pick P∩P′=D` |
| 4.a | es2Q4a | `sp_equations` | `Pick (y+2)²-4` → `Write (x-1)^2+(y+2)^2+z^2=9` → `Pick A(1;-2;0), R=3` |
| 4.b | es2Q4b | `sp_values` | `Pick AB²<R²` → `Write AB^2=2^2+2^2+4^2=24` → `Pick B est à l’extérieur de S.` |
| 4.c | es2Q4c | `sp_values` | `Pick Un cercle car la distance est inférieure au rayon.` → `Write r=sqrt(9-3)=sqrt(6)` → `Write K(0;-3;1)` → `Pick K(0;-3;1), r=√6` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| es2Q1a | M appartient à Δ si et seulement si le vecteur AM vaut t u pour un réel t. Δ a pour représentation x = 1 + t, y = −2 + t, z = 2t, pour t réel. | the two equal displacements from U to V and from V to W |
| es2Q1b | La première équation donne 3 = 1 + t, donc t = 2. Pour ce même réel, −2 + 2 = 0 et 2 × 2 = 4. Ainsi B appartient à Δ. | the two equal displacements from U to V and from V to W |
| es2Q2a | Une normale de P est n(2, −1, 1). Comme n·u = 2 − 1 + 2 = 3 ≠ 0, il existe un seul point commun. La substitution donne 3 + 3t = 0, donc t = −1. On obtient I(0, −3, −2). | the three perpendicular segments from U and the segment JT crossing the model plane at U |
| es2Q2b | Avec n′(1, 1, −1), on a n′·u = 1 + 1 − 2 = 0. La direction de Δ est parallèle à P′. En A, 1 − 2 − 0 + 4 = 3 ≠ 0. Puisque A appartient à Δ et reste hors de P′, le parallélisme est strict. | the three perpendicular segments from U and the offset parallel segments TJ and UV |
| es2Q2c | La normale n′ a pour norme √(1 + 1 + 1) = √3. d(A, P′) = \|1 − 2 − 0 + 4\| / √3 = 3/√3 = √3. | the right triangle TUV with perpendicular leg TU |
| es2Q3a | Les normales sont n(2, −1, 1) et n′(1, 1, −1). n·n′ = 2 − 1 − 1 = 0. Les normales sont orthogonales, donc les plans P et P′ sont perpendiculaires. | the common edge UV of the triangles UVW and UVT |
| es2Q3b | Les plans perpendiculaires sont sécants suivant une droite. Pour tout réel s, on obtient −2 − s + 3 + s − 1 = 0 et −1 + s − (3 + s) + 4 = 0. Chaque point de D appartient aux deux plans. Leur intersection est donc D. | the common edge UV of the triangles UVW and UVT |
| es2Q4a | x² − 2x = (x − 1)² − 1 et y² + 4y = (y + 2)² − 4. On obtient (x − 1)² + (y + 2)² + z² = 9. La sphère a pour centre A(1, −2, 0) et pour rayon 3. | the midpoint V of UW and the point T beyond W |
| es2Q4b | AB² = (3 − 1)² + (0 + 2)² + (4 − 0)² = 24. Comme 24 > 9, AB est supérieur au rayon. B est à l’extérieur de S. | the midpoint V of UW and the point T beyond W |
| es2Q4c | Puisque √3 < 3, la section est un cercle. Par Pythagore, r = √(9 − 3) = √6. Le projeté K de A sur P′ a pour coordonnées (1 + k, −2 + k, −k). La condition K ∈ P′ donne 3 + 3k = 0, soit k = −1. Le cercle a pour centre K(0, −3, 1) et pour rayon √6. | the right triangle TUV with perpendicular leg TU |

### Engine values

The space graphs declare A(1, −2, 0), B(3, 0, 4), I(0, −3, −2) and K(0, −3, 1). The vectors u, n and n′ have components (1, 1, 2), (2, −1, 1) and (1, 1, −1). The template checks the target of each expression. The following table lists every integer used by the display layer, including the practice data. Signs and radical notation stay in the formulas.

| Key | Engine call | Integer |
| --- | --- | ---: |
| n0 | `fnAt(expr:x, 0)` | 0 |
| n1 | `fnAt(expr:x, 1)` | 1 |
| n2 | `fnAt(expr:x, 2)` | 2 |
| n3 | `fnAt(expr:x, 3)` | 3 |
| n4 | `fnAt(expr:x, 4)` | 4 |
| n5 | `fnAt(expr:x, 5)` | 5 |
| n6 | `fnAt(expr:9-3, 0)` | 6 |
| n7 | `fnAt(expr:x, 7)` | 7 |
| n8 | `fnAt(expr:x, 8)` | 8 |
| n9 | `fnAt(expr:1+2^2+4, 0)` | 9 |
| n10 | `fnAt(expr:x, 10)` | 10 |
| n11 | `fnAt(expr:x, 11)` | 11 |
| n15 | `fnAt(expr:x, 15)` | 15 |
| n23 | `fnAt(expr:x, 23)` | 23 |
| n24 | `fnAt(expr:(3-1)^2+(0+2)^2+(4-0)^2, 0)` | 24 |
| n30 | `fnAt(expr:x, 30)` | 30 |

| Paper | Computation | Result |
| --- | --- | --- |
| 1 | `A + t u`, `x_B − x_A` | The line has coordinates (1 + t, −2 + t, 2t). For t = 2 all three coordinates equal those of B. |
| 2.a | `n.u` and `linePlane` | The coefficient of t is 3. The constant is 3, so t = −1 and I = (0, −3, −2). |
| 2.b | `n'.u` and `x_A + y_A − z_A + 4` | The product is zero and the residual is 3. The line misses P′. |
| 2.c | `abs(x_A+y_A-z_A+4)/sqrt(3)` and `distToPlane` | 3/√3 = √3. The named error `mut.sp_no_root` catches a bare 3. |
| 3 | `n.n'` then two identities with `free: ["s"]` | The product is zero. The point (−1, 0, 3) lies on both planes and (0, 1, 1) is orthogonal to both normals. |
| 4.a | `sp_equations` with `sphere_centre` | The compensations give 4 + 1 + 4 = 9 and R = 3. |
| 4.b | `AB^2` | 4 + 4 + 16 = 24 > 9. |
| 4.c | `sqrt(9-3)` and `footOnPlane` | √3 < 3 gives a circle. Its radius is √6. Moving by −n′ sends A to K = (0, −3, 1). |

## Teaching decisions and engine boundaries

- The main figure shows the relevant named points and segments. A plane, a sphere and a section circle are described by their equations and in words. Help uses smaller models with separate point names. The point K represents the foot of the perpendicular.
- For the geometric claims the engine can name, C(−1, 0, 3) and D(−1, 1, 4) are hidden witnesses on the common line. The triples ICD and KCD define the two planes. The hidden label D denotes a point only inside the checker. On the paper D denotes the common line.
- The claim reader normalizes the symbol ∉ to ∈. The membership board uses positive incidence and an alignment test. Arithmetic comparisons, the sphere classification and the projection are independently covered by the exercise tests. The shared reader has been left unchanged.
- The statement of 3.b keeps s free. Expanding the minus sign in the second substitution shows the calculation and avoids handing the engine its reference expression unchanged.
- The class skill is `space-geometry`. The principal mistakes are swapping the starting point and the direction, dropping a sign, treating parallelism as inclusion, forgetting the normal’s length and confusing a length with its square.
- No new template or component is required. All ten questions are available. No « Bientôt » entries are needed.

## Review

The [play suite](../../src/hybrid/conductor/4s-ea-espace-2.play.test.ts) supplies the draft to the real conductor for the duration of the tests. The [content suite](../../src/content/help/4s-ea-espace-2.test.ts) verifies the displayed conclusions, space geometry and help figures. Registration and simulator review are separate. A Tunisian teacher should review the Derja wording for normal vectors, strict parallelism and a circular section.

## Tutor notes

- **es2Q1a** — A direction fixes the increments. Setting the parameter to zero must recover A. Use SolidViewer to show the two equal displacements from U to V and from V to W.

- **es2Q1b** — One parameter must satisfy all three coordinates. Verify y and z after solving for t. Use SolidViewer to show the two equal displacements from U to V and from V to W.

- **es2Q2a** — The dot product is the coefficient of t after substitution. Its nonzero value gives one intersection. Use SolidViewer to show the three perpendicular segments from U and the segment JT crossing the model plane at U.

- **es2Q2b** — A zero dot product leaves two cases. Test A to rule out inclusion. Use SolidViewer to show the three perpendicular segments from U and the offset parallel segments TJ and UV.

- **es2Q2c** — Measure the perpendicular segment. Dividing by the length of the normal makes the answer independent of the scale of the equation. Use SolidViewer to show the right triangle TUV with perpendicular leg TU.

- **es2Q3a** — The angle between the planes is determined by the directions of their normals. Use SolidViewer to show the common edge UV of the triangles UVW and UVT.

- **es2Q3b** — Use the same arbitrary parameter in both equations. Two distinct perpendicular planes share exactly one line. Use SolidViewer to show the common edge UV of the triangles UVW and UVT.

- **es2Q4a** — Complete the squares and compensate on both sides. Read the centre with opposite signs and take the positive square root of the constant. Use SolidViewer to show the midpoint V of UW and the point T beyond W.

- **es2Q4b** — Compare squared quantities. Equality would place B on the surface. Use SolidViewer to show the midpoint V of UW and the point T beyond W.

- **es2Q4c** — The centre projects along the normal. The sphere radius is the hypotenuse in the right triangle that gives the section radius. Use SolidViewer to show the right triangle TUV with perpendicular leg TU.
