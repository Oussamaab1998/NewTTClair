# 3s-esp-vec-3 — Exercice 2 : un parallélogramme dans un tétraèdre, repère (A, AB, AC, AD)

Batch 6, exercise 2. Version `3s-esp-vec-3-0.1.0`. Subject `analysis`. Paper number 2. Teacher review remains pending.

3ème année, tome 2 — Vecteurs de l’espace, Mathématiques, Sciences expérimentales et Sciences techniques

- Chapter: `3s-m.vecteurs-de-l-espace`
- All chapter placements — `3s-m.vecteurs-de-l-espace`, `3s-se.vecteurs-de-l-espace`, `3s-st.vecteurs-de-l-espace`
- Section — shared across the listed tracks, with the section field omitted

## Stage 0 — Paper and board plan

The [reference script](3se/check_t2_ch05.py) passed 19,043 checks across its source file. The worked solutions below agree with the reference. The fixed tetrahedron diagram illustrates t = 2/5. It has no role in proving a general identity. The final board alone constructs points at t = 2/3 in the engine.

### Variable points and the system

The value template expects a number or numeric triple as its final form. Each general identity is written as a difference, with an intermediate algebraic step and a zero triple at the end. The given-answer guard rejects a bare zero. The engine samples free letters and six positions of the tetrahedron. The written proof keeps the letters throughout.

- 1.a and 1.b use Chasles on the original edges with t free and no frame. The figure only illustrates the oriented paths.
- 2 subtracts the two expanded paths. Noncoplanarity of the tetrahedron and the open interval rule out a collapsed parallelogram.
- 3 checks the two divisions for free t. Both denominators are nonzero on the stated interval.
- 4.a introduces the frame based at A. Board 4.b is split across the fixed vertices, the pair M and N and the pair P and Q to respect the three-line limit.
- 5.a uses the midpoint of MP. Board 5.b subtracts t IJ from IK for free t and excludes both endpoints.
- 6.a averages the three fixed vertices. Board 6.b uses sp_values with a, b and t free to check the expansion and a final choice to match its components to MG. It does not assume that a solution exists at every t.
- 6.c first solves for t, b and a as known letters after eliminating b. A separate midpoint board builds N and P at the exceptional ratio and checks the midpoint claim in every solid position.

## Exercice 2 — Un parallélogramme dans un tétraèdre

Soit ABCD un tétraèdre et t un réel tel que 0 < t < 1. On définit les points M, N, P et Q par

    vec(AM) = t·vec(AC)      vec(BN) = t·vec(BC)      vec(BP) = t·vec(BD)      vec(AQ) = t·vec(AD)

(Ainsi M ∈ [AC], N ∈ [BC], P ∈ [BD] et Q ∈ [AD].)

### Partie A (sans repère)

1. a) Montrer que vec(MN) = (1 − t)·vec(AB) et que vec(QP) = (1 − t)·vec(AB).
   b) Montrer que vec(MQ) = t·vec(CD) et que vec(NP) = t·vec(CD).
2. En déduire que MNPQ est un parallélogramme.
3. Montrer que les droites (AB) et (CD) sont parallèles au plan (MNQ).

### Partie B (avec un repère)

4. a) Justifier que (A, vec(AB), vec(AC), vec(AD)) est un repère cartésien de l'espace. On munit désormais l'espace de ce repère.
   b) Donner les coordonnées de A, B, C et D, puis celles de M, N, P et Q en fonction de t.
5. Soit I le milieu de [AB], J le milieu de [CD] et K le centre du parallélogramme MNPQ.
   a) Calculer les coordonnées de I, J et K.
   b) Montrer que vec(IK) = t·vec(IJ). Que décrit le point K lorsque t décrit l'intervalle ]0, 1[ ?
6. Soit G le centre de gravité du triangle BCD.
   a) Calculer les coordonnées de G.
   b) Écrire le système vérifié par deux réels a et b tels que vec(MG) = a·vec(MN) + b·vec(MQ).
   c) En déduire la valeur de t pour laquelle le plan (MNQ) passe par G. Vérifier que, pour cette valeur, G est le milieu de [NP].

## Student work

Each board includes a reading prompt, a plan, worked steps, a final check, a recipe and two independent practice questions. The table shows one accepted path.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1.a | ev3Q1a | `sp_values` | `Pick MA+AB+BN` → `Write -t*vec(AC)+vec(AB)+t*vec(BC)-((1-t)*vec(AB))=-t*vec(AC)+t*vec(AB)+t*vec(BC)=(0;0;0)` → `Write -t*vec(AD)+vec(AB)+t*vec(BD)-((1-t)*vec(AB))=-t*vec(AD)+t*vec(AB)+t*vec(BD)=(0;0;0)` → `Pick MN=QP` |
| 1.b | ev3Q1b | `sp_values` | `Pick MA+AQ` → `Write -t*vec(AC)+t*vec(AD)-(t*vec(CD))=t*(vec(AD)-vec(AC)-vec(CD))=(0;0;0)` → `Write -t*vec(BC)+t*vec(BD)-(t*vec(CD))=t*(vec(BD)-vec(BC)-vec(CD))=(0;0;0)` → `Pick MQ=NP` |
| 2 | ev3Q2 | `sp_values` | `Pick Deux arêtes opposées non parallèles.` → `Write -t*vec(AC)+vec(AB)+t*vec(BC)-(-t*vec(AD)+vec(AB)+t*vec(BD))=t*(vec(AD)-vec(AC)+vec(BC)-vec(BD))=(0;0;0)` → `Pick MNPQ est un parallélogramme.` |
| 3 | ev3Q3 | `sp_values` | `Pick AB=MN/(1-t)` → `Write (1-t)*vec(AB)/(1-t)-(vec(AB))=((1-t)/(1-t)-1)*vec(AB)=(0;0;0)` → `Write t*vec(CD)/t-(vec(CD))=(t/t-1)*vec(CD)=(0;0;0)` → `Pick (AB)∥(MNQ), (CD)∥(MNQ)` |
| 4.a | ev3Q4a | `sp_values` | `Pick Les quatre sommets ne sont pas coplanaires.` → `Write A(0;0;0)` → `Pick C’est un repère cartésien.` |
| 4.b (1) | ev3Q4b1 | `sp_values` | `Pick (0;0;0)` → `Write B(1;0;0)` → `Write C(0;1;0)` → `Write D(0;0;1)` → `Pick z_A=z_B=z_C=0` |
| 4.b (2) | ev3Q4b2 | `sp_values` | `Pick AB+t BC` → `Write t*vec(AC)-((0;t;0))=t*(0;1;0)-((0;t;0))=(0;0;0)` → `Write vec(AB)+t*vec(BC)-((1-t;t;0))=(1;0;0)+t*(-1;1;0)-((1-t;t;0))=(0;0;0)` → `Pick M(0;t;0), N(1-t;t;0)` |
| 4.b (3) | ev3Q4b3 | `sp_values` | `Pick AB+t BD` → `Write vec(AB)+t*vec(BD)-((1-t;0;t))=(1;0;0)+t*(-1;0;1)-((1-t;0;t))=(0;0;0)` → `Write t*vec(AD)-((0;0;t))=t*(0;0;1)-((0;0;t))=(0;0;0)` → `Pick P(1-t;0;t), Q(0;0;t)` |
| 5.a | ev3Q5a | `sp_values` | `Pick K=(M+P)/2` → `Write I(1/2;0;0)` → `Write J(0;1/2;1/2)` → `Write (t*vec(AC)+vec(AB)+t*vec(BD))/2-(((1-t)/2;t/2;t/2))=((0;t;0)+(1-t;0;t))/2-(((1-t)/2;t/2;t/2))=(0;0;0)` → `Pick ((1-t)/2;t/2;t/2)` |
| 5.b | ev3Q5b | `sp_values` | `Pick (-1/2;1/2;1/2)` → `Write ((1-t)/2;t/2;t/2)-vec(AI)-(t*vec(IJ))=(-t/2;t/2;t/2)-t*vec(IJ)=(0;0;0)` → `Pick K∈]IJ[` |
| 6.a | ev3Q6a | `sp_values` | `Pick (AB+AC+AD)/3` → `Write G(1/3;1/3;1/3)` → `Pick x_G+y_G+z_G=1` |
| 6.b | ev3Q6b | `sp_values` | `Pick (1/3;1/3-t;1/3)` → `Write a*(1-t)*vec(AB)+b*t*vec(CD)-((a*(1-t);-b*t;b*t))=a*(1-t;0;0)+b*(0;-t;t)-(a*(1-t);-b*t;b*t)=(0;0;0)` → `Pick a(1-t)=1/3, -bt=1/3-t, bt=1/3` |
| 6.c (1) | ev3Q6c1 | `sp_values` | `Pick 0=2/3-t` → `Write t=2/3` → `Write b=1/2` → `Write a=1` → `Pick MG=MN+MQ/2` |
| 6.c (2) | ev3Q6c2 | `sp_values` | `Pick (N+P)/2` → `Write N(1/3;2/3;0)` → `Write P(1/3;0;2/3)` → `Write (vec(AN)+vec(AP))/2=(1/3;1/3;1/3)` → `Pick G est le milieu de NP.` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| ev3Q1a | Par Chasles, MN = −t AC + AB + t BC. Comme BC = AC − AB, les termes en AC se compensent et MN = (1 − t)AB. De même QP = −t AD + AB + t BD. En remplaçant BD par AD − AB, on obtient QP = (1 − t)AB. | the two equal displacements from U to V and from V to W |
| ev3Q1b | En passant par A, on obtient MQ = −t AC + t AD = t(AD − AC) = t CD. En passant par B, on trouve NP = −t BC + t BD = t(BD − BC) = t CD. | the two equal displacements from U to V and from V to W |
| ev3Q2 | AB et CD ne sont pas colinéaires car les quatre sommets du tétraèdre ne sont pas coplanaires. Les facteurs t et 1 − t sont non nuls. Ainsi M, N et P ne sont pas alignés. Comme MN = QP, le quadrilatère MNPQ est un parallélogramme. | the opposite edges UV and WT of the tetrahedron and the two equal displacements from U to V and from V to W |
| ev3Q3 | Les directions MN et MQ sont indépendantes et définissent le plan (MNQ). Comme 0 < t < 1, on peut écrire AB = MN/(1 − t) et CD = MQ/t. Les droites (AB) et (CD) sont donc parallèles à (MNQ). | the two equal displacements from U to V and from V to W and the common edge UV of the triangles UVW and UVT |
| ev3Q4a | Les quatre sommets du tétraèdre ne sont pas coplanaires. Les trois vecteurs AB, AC et AD sont donc indépendants et forment une base. En prenant A pour origine, on obtient le repère cartésien (A, AB, AC, AD). | the base UVW and the perpendicular height UT |
| ev3Q4b1 | A est l’origine. Les trois arêtes issues de A sont les vecteurs de base dans l’ordre indiqué. Ainsi A(0, 0, 0), B(1, 0, 0), C(0, 1, 0), D(0, 0, 1). | the base UVW and the perpendicular height UT |
| ev3Q4b2 | AM = t AC donne M(0, t, 0). Pour N, on utilise AN = AB + t BC et BC = (−1, 1, 0). Ainsi N(1 − t, t, 0). Les deux points restent dans la face ABC. | the two equal displacements from U to V and from V to W and the base UVW and the perpendicular height UT |
| ev3Q4b3 | AP = AB + t BD et BD = (−1, 0, 1), donc P(1 − t, 0, t). Comme AQ = t AD, on a Q(0, 0, t). Les ordonnées sont nulles dans la face ABD. | the two equal displacements from U to V and from V to W and the base UVW and the perpendicular height UT |
| ev3Q5a | Les milieux donnent I(1/2, 0, 0) et J(0, 1/2, 1/2). Le centre K est le milieu de la diagonale [MP]. En faisant la moyenne de M et P, on trouve K((1 − t)/2, t/2, t/2). | the median UJ and the two-thirds point T and the two equal displacements from U to V and from V to W |
| ev3Q5b | La différence K − I donne IK = (−t/2, t/2, t/2) = t IJ. Comme t parcourt ]0, 1[, K décrit exactement le segment ouvert ]IJ[. Les extrémités sont exclues. | the two equal displacements from U to V and from V to W |
| ev3Q6a | La relation 3AG = AB + AC + AD donne trois composantes identiques pour AG. Le centre de gravité est G(1/3, 1/3, 1/3). | the median UJ and the two-thirds point T |
| ev3Q6b | On a MG = (1/3, 1/3 − t, 1/3), MN = (1 − t, 0, 0) et MQ = (0, −t, t). Donc a MN + b MQ = (a(1 − t), −bt, bt). L’égalité demandée équivaut au système a(1 − t) = 1/3, −bt = 1/3 − t et bt = 1/3. | the two equal displacements from U to V and from V to W and the common edge UV of the triangles UVW and UVT and the base UVW and the perpendicular height UT |
| ev3Q6c1 | En ajoutant les deux dernières équations, on trouve 0 = 2/3 − t, donc t = 2/3. Réciproquement, pour cette valeur, la troisième ligne donne b = 1/2 et la première a = 1. La deuxième est bien vérifiée car −1/3 = 1/3 − 2/3. Ainsi G appartient au plan (MNQ) si et seulement si t = 2/3. | the base UVW and the perpendicular height UT and the common edge UV of the triangles UVW and UVT |
| ev3Q6c2 | Pour t = 2/3, N(1/3, 2/3, 0) et P(1/3, 0, 2/3). Leur milieu a pour coordonnées (1/3, 1/3, 1/3). C’est donc G. | the median UJ and the two-thirds point T and the base UVW and the perpendicular height UT |

### Engine values

The following calls supply the integers in the paper, examples and practice statements. Input data use the identity function. The graphs check the expressions against their targets. Signs, division and radical notation remain in the formula.

| Key | Engine call | Integer |
| --- | --- | ---: |
| n0 | `fnAt(expr:x, 0)` | 0 |
| n1 | `fnAt(expr:x, 1)` | 1 |
| n2 | `fnAt(expr:x, 2)` | 2 |
| n3 | `fnAt(expr:x, 3)` | 3 |
| n4 | `fnAt(expr:x, 4)` | 4 |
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
| n28 | `fnAt(expr:x, 28)` | 28 |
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
| n39 | `fnAt(expr:x, 39)` | 39 |
| n40 | `fnAt(expr:x, 40)` | 40 |
| n41 | `fnAt(expr:x, 41)` | 41 |
| n42 | `fnAt(expr:x, 42)` | 42 |
| n43 | `fnAt(expr:x, 43)` | 43 |
| n44 | `fnAt(expr:x, 44)` | 44 |

### Board computations

| Question | Engine expressions and targets |
| --- | --- |
| ev3Q1a | `-t*vec(AC)+vec(AB)+t*vec(BC)-((1-t)*vec(AB)) → (0;0;0)` · `-t*vec(AD)+vec(AB)+t*vec(BD)-((1-t)*vec(AB)) → (0;0;0)` |
| ev3Q1b | `-t*vec(AC)+t*vec(AD)-(t*vec(CD)) → (0;0;0)` · `-t*vec(BC)+t*vec(BD)-(t*vec(CD)) → (0;0;0)` |
| ev3Q2 | `-t*vec(AC)+vec(AB)+t*vec(BC)-(-t*vec(AD)+vec(AB)+t*vec(BD)) → (0;0;0)` |
| ev3Q3 | `(1-t)*vec(AB)/(1-t)-(vec(AB)) → (0;0;0)` · `t*vec(CD)/t-(vec(CD)) → (0;0;0)` |
| ev3Q4a | `A → (0;0;0)` |
| ev3Q4b1 | `B → (1;0;0)` · `C → (0;1;0)` · `D → (0;0;1)` |
| ev3Q4b2 | `t*vec(AC)-((0;t;0)) → (0;0;0)` · `vec(AB)+t*vec(BC)-((1-t;t;0)) → (0;0;0)` |
| ev3Q4b3 | `vec(AB)+t*vec(BD)-((1-t;0;t)) → (0;0;0)` · `t*vec(AD)-((0;0;t)) → (0;0;0)` |
| ev3Q5a | `I → (1/2;0;0)` · `J → (0;1/2;1/2)` · `(t*vec(AC)+vec(AB)+t*vec(BD))/2-(((1-t)/2;t/2;t/2)) → (0;0;0)` |
| ev3Q5b | `((1-t)/2;t/2;t/2)-vec(AI)-(t*vec(IJ)) → (0;0;0)` |
| ev3Q6a | `G → (1/3;1/3;1/3)` |
| ev3Q6b | `a*(1-t)*vec(AB)+b*t*vec(CD)-((a*(1-t);-b*t;b*t)) → (0;0;0)` |
| ev3Q6c1 | `t → 2/3` · `b → 1/2` · `a → 1` |
| ev3Q6c2 | `N → (1/3;2/3;0)` · `P → (1/3;0;2/3)` · `(vec(AN)+vec(AP))/2 → (1/3;1/3;1/3)` |

## Teaching decisions and engine boundaries

SolidViewer shows the solid when given, the named points and the relevant segments. The explanatory models use their own points and remain read-only. The actual board permits point selection. The equations and the written solution describe the planes and intersections.

The space engine evaluates expressions and supported geometric claims. Where the claim grammar cannot parse a sentence, the board uses a multiple-choice conclusion backed by the calculation and separate mathematical tests. No new component or deferred question is needed.

## Review

The play suite checks wrong answers, recovery, the help path and both practice variants. The content suite checks models, prepared questions, misconception links and reference calculations. Registration in the shared catalogue, a simulator run and a teacher’s reading remain separate.

## Tutor notes

- **ev3Q1a** — Keep t free. Derive both formulas with oriented paths, without assigning coordinates to the moving points. Use SolidViewer to show the two equal displacements from U to V and from V to W.

- **ev3Q1b** — For MQ go through A. For NP go through B. Keep the subtraction order identical. Use SolidViewer to show the two equal displacements from U to V and from V to W.

- **ev3Q2** — Equality alone could allow a flat quadrilateral. Exclude both endpoints using the open interval. Use SolidViewer to show the opposite edges UV and WT of the tetrahedron and the two equal displacements from U to V and from V to W.

- **ev3Q3** — Each cancellation needs its own nonzero factor. A common parallel plane does not make the edges parallel to each other. Use SolidViewer to show the two equal displacements from U to V and from V to W and the common edge UV of the triangles UVW and UVT.

- **ev3Q4a** — No assumption of equal edges or right angles is needed. Use SolidViewer to show the base UVW and the perpendicular height UT.

- **ev3Q4b1** — The picture is oblique. Read the basis coefficients, not the lengths of its drawn edges. Use SolidViewer to show the base UVW and the perpendicular height UT.

- **ev3Q4b2** — Use the origin A even when the definition starts from B. Both residuals are tested with a free parameter. Use SolidViewer to show the two equal displacements from U to V and from V to W and the base UVW and the perpendicular height UT.

- **ev3Q4b3** — Replace the AC axis by AD. The middle coordinate vanishes. Use SolidViewer to show the two equal displacements from U to V and from V to W and the base UVW and the perpendicular height UT.

- **ev3Q5a** — Use a diagonal. The other diagonal gives a useful check. Use SolidViewer to show the median UJ and the two-thirds point T and the two equal displacements from U to V and from V to W.

- **ev3Q5b** — Let t tend to each endpoint without ever reaching either one. Use SolidViewer to show the two equal displacements from U to V and from V to W.

- **ev3Q6a** — Average only the three vertices B, C and D. Use SolidViewer to show the median UJ and the two-thirds point T.

- **ev3Q6b** — This is a translation, not a request for a generic solution. Verify the vector expansion for three free letters, then match all three equations. Use SolidViewer to show the two equal displacements from U to V and from V to W and the common edge UV of the triangles UVW and UVT and the base UVW and the perpendicular height UT.

- **ev3Q6c1** — Cancellation proves necessity. Substitute back into every row to prove sufficiency. Use SolidViewer to show the base UVW and the perpendicular height UT and the common edge UV of the triangles UVW and UVT.

- **ev3Q6c2** — Only here are the moving points constructed at a fixed ratio in the graph. The midpoint claim is checked in all positions of the tetrahedron. Use SolidViewer to show the median UJ and the two-thirds point T and the base UVW and the perpendicular height UT.
