# 3s-complexes-ex2 · Un carré dans le plan complexe

[Batch 1, exercise 3](../content/other-ai-test/batch1/README.md) · [Chapter](3se/T2_CH04_NOMBRES_COMPLEXES.md) · [Arithmetic checks](3se/check_t2_ch04.py)

## Stage 0

Shared by 3s-se.nombres-complexes, 3s-m.nombres-complexes and 3s-st.nombres-complexes. The subject is analysis. No section is set. Teacher review is pending.

The requested scope is stages 1–3. The existing cx_geometry template supports all thirteen questions. Use ComplexPlane for placement, complex lines for calculations, geometry claims for the triangle and square, checked sets for the loci and a plane equivalence chain for the Cartesian equation. The board keeps one question per printed subpart. Use the converse of Pythagoras for the right angle and half-diagonals for the circumcircle.

## Exercice 2 — Un carré dans le plan complexe, ensembles de points

Le plan complexe est muni d'un repère orthonormé direct (O, u, v). On considère les points A, B et C d'affixes respectives

    z_A = 1 + i      z_B = 3 + 2i      z_C = 3i

1. a) Placer les points A, B et C.
   b) Déterminer les affixes de vec(AB) et de vec(AC), puis vérifier que z_C − z_A = i(z_B − z_A).
2. a) En déduire que AB = AC.
   b) Calculer BC. Montrer que le triangle ABC est rectangle et isocèle en A.
3. a) Déterminer l'affixe z_D du point D tel que ABDC soit un parallélogramme.
   b) Montrer que ABDC est un carré.
   c) Déterminer l'affixe z_Ω du centre Ω de ce carré.
4. Soit E l'ensemble des points M d'affixe z tels que

       |z − 3 − 2i| = |z − 3i|

   a) Vérifier que A et D appartiennent à E.
   b) Déterminer la nature de E. En déduire que E est la droite (AD).
   c) On pose z = x + iy, avec x et y réels. Montrer que M ∈ E ⟺ y = 3x − 2.
5. Soit F l'ensemble des points M d'affixe z tels que

       |2z − 3 − 5i| = √10

   a) Montrer que F est le cercle de centre Ω et de rayon √10/2.
   b) Montrer que F passe par les points A, B, C et D.
   c) F coupe l'axe (O, v) en C et en un second point K. Déterminer l'affixe de K.

## Board and dependencies

Each row uses `cx_geometry`. A choice is quoted. The remaining entries show a line, a placement or a geometric claim. Each question ends with a short recipe and two independent practice questions.

- **cp2Q1a** — « À l’affixe a + ib correspond M(a, b). » → `A(1;1) B(3;2) C(0;3)` → « C est sur l’axe imaginaire positif car son abscisse est nulle. »
- **cp2Q1b** (uses cp2Q1a) — « L’affixe du vecteur AB est celle de B moins celle de A. » → `z_B-z_A=(3+2i)-(1+i)=2+i` → `z_C-z_A=3i-(1+i)=-1+2i` → `i*(z_B-z_A)=2i+i^2=-1+2i` → « On retrouve exactement l’affixe du vecteur AC. »
- **cp2Q2a** (uses cp2Q1b) — « Le module d’un produit est le produit des modules. » → `AB=sqrt(2^2+1^2)=sqrt(5)` → `AC=sqrt((-1)^2+2^2)=sqrt(5)` → « Comme |i| = 1, on obtient AC = AB. »
- **cp2Q2b** (uses cp2Q2a) — « BC est le module de la différence des deux affixes. » → `BC=abs(-3+i)=sqrt(10)` → `ABC rectangle isocèle en A` → « Par la réciproque de Pythagore, l’angle en A est droit. Les côtés AB et AC sont égaux. »
- **cp2Q3a** (uses cp2Q1b) — « Dans ABDC, les vecteurs AB et CD sont égaux. » → `z_D=3i+(2+i)=2+4i` → « Les diagonales [AD] et [BC] ont le même milieu. »
- **cp2Q3b** (uses cp2Q3a, cp2Q2b) — « Un parallélogramme possédant un angle droit est un rectangle. » → `ABDC carré` → « Le rectangle a deux côtés consécutifs égaux, donc ABDC est un carré. »
- **cp2Q3c** (uses cp2Q3a, cp2Q3b) — « Ω est le milieu de la diagonale [AD]. » → `((1+i)+(2+4i))/2=(3+5i)/2` → « On trouve la même affixe avec le milieu de [BC]. »
- **cp2Q4a** (uses cp2Q2a, cp2Q3a) — « Le triangle ABC est isocèle en A, donc AB = AC. Donc A appartient à E. » → `DB=abs(-1+2i)=sqrt(5)` → `DC=abs(2+i)=sqrt(5)` → « AB = AC et DB = DC, donc A et D appartiennent à E. »
- **cp2Q4b** (uses cp2Q4a) — « Les deux modules représentent MB et MC. » → « E est la médiatrice de [BC]. » → « A et D sont distincts et appartiennent à E. L’unique droite qui les contient est (AD). »
- **cp2Q4c** (uses cp2Q4b) — « Les modules sont positifs ou nuls. L’égalité de leurs carrés est équivalente à celle des modules. » → `abs(z-3-2i)=abs(z-3i) ⟺ (x-3)^2+(y-2)^2=x^2+(y-3)^2 ⟺ -6x+2y+4=0 ⟺ y=3x-2` → « A et D vérifient bien l’équation obtenue. »
- **cp2Q5a** (uses cp2Q3c) — « On factorise par 2 et on reconnaît l’affixe de Ω. » → `r=sqrt(10)*(1/2)=sqrt(10)/2` → « Le lieu est le cercle de centre Ω et de rayon √10/2. » → « Multiplier la distance obtenue par deux redonne le module de départ. Les deux conditions sont équivalentes. »
- **cp2Q5b** (uses cp2Q3b, cp2Q3c, cp2Q5a) — « Ω est le milieu de [AD] et de [BC]. » → `abs(1+3i)/2=sqrt(10)/2` → `abs(-3+i)/2=sqrt(10)/2` → « Les quatre distances au centre valent le rayon. F passe par chaque sommet. »
- **cp2Q5c** (uses cp2Q1a, cp2Q5a) — « Sur l’axe imaginaire, z = iy avec y réel. » → `10-3^2=1` → `z_K=i*(5-1)/2=2i` → « La valeur y = 3 correspond à C. Il reste K d’affixe 2i. »

## Verification

The exact arithmetic in the chapter checker agrees with the following results. The geometry engine evaluates the original expressions, the two loci and the geometric claims. The Cartesian line checks equivalence at each transformation.

- **1a** A(1, 1), B(3, 2) et C(0, 3). C est sur l’axe imaginaire.
- **1b** z_B − z_A = 2 + i et z_C − z_A = −1 + 2i. i(2 + i) = 2i + i² = −1 + 2i = z_C − z_A.
- **2a** AC = |i| × AB = AB car |i| = 1. AB = AC = √(4 + 1) = √5.
- **2b** BC = |−3 + i| = √10. AB² + AC² = 5 + 5 = BC². La réciproque de Pythagore donne un angle droit en A. Comme AB = AC, ABC est rectangle isocèle en A.
- **3a** Les vecteurs AB et CD sont égaux. Donc z_D = z_C + z_B − z_A = 3i + 2 + i = 2 + 4i.
- **3b** ABDC est un parallélogramme avec un angle droit en A. C’est donc un rectangle. Comme AB = AC, c’est un carré.
- **3c** Ω est le milieu de [AD]. Son affixe est (z_A + z_D)/2 = (3 + 5i)/2 = (z_B + z_C)/2.
- **4a** AB = AC = √5. DB = |−1 + 2i| = √5 et DC = |2 + i| = √5. Les deux points vérifient la condition.
- **4b** M appartient à E si et seulement si MB = MC. E est la médiatrice de [BC]. Comme elle contient les points distincts A et D, E = (AD).
- **4c** M ∈ E ⇔ (x − 3)² + (y − 2)² = x² + (y − 3)² ⇔ −6x + 2y + 4 = 0 ⇔ y = 3x − 2.
- **5a** 2z − 3 − 5i = 2(z − z_Ω). Donc M ∈ F ⇔ 2ΩM = √10 ⇔ ΩM = √10/2. F est le cercle de centre Ω et de rayon √10/2.
- **5b** ΩA = ΩD = |1 + 3i|/2 = √10/2. ΩB = ΩC = |−3 + i|/2 = √10/2. Les quatre sommets sont donc sur F.
- **5c** Sur cet axe, z = iy. Alors 9 + (2y − 5)² = 10, donc 2y − 5 = 1 ou 2y − 5 = −1. On obtient y = 3 ou y = 2. Le premier redonne C. Le second donne z_K = 2i.

The warm-up checks the point of affix −4 + 6i, the square of i, the modulus of 5 − 12i and the midpoint formula. Warm-up, help and map formulas are read directly by the renderer. The main exercise uses the following countExpr inputs for numbered references.

| Key | Expression | Value |
|---|---|---|
| n0 | 1-1 | 0 |
| n1 | 1 | 1 |
| n2 | 2 | 2 |
| n3 | 3 | 3 |
| n4 | 2^2 | 4 |
| n5 | 2^2+1 | 5 |
| n6 | 6 | 6 |
| n7 | 7 | 7 |
| n8 | 8 | 8 |
| n9 | 3^2 | 9 |
| n10 | 3^2+1 | 10 |
| n12 | 12 | 12 |
| n32 | 32 | 32 |

## Practice and help

[The focused tests](../../src/content/help/3s-complexes-ex2.test.ts) check the two solutions for each of the thirteen questions with the independent practice reviewer. The first vector practice uses a single chain for the verification so equal values earn credit on the intended line. The two half-diagonals have distinct labels for the same reason.

The help diagrams use read-only ComplexPlane examples with their own coordinates. The registry treats ComplexPlane as a task in mistake pictures, so the diagrams appear in the help tabs. The app now offers all 13 questions with hybrid tutor notes in the Maths, Sciences expérimentales and Sciences techniques tracks. The [automated play tests](../../src/hybrid/conductor/3s-complexes-ex2.play.test.ts) complete all 13 questions and 26 practices. Device checks remain pending.

## Tutor notes

- **cp2Q1a** — Use ComplexPlane with the vertical projection of P. Read the horizontal coordinate first, then the signed coefficient of i. C has no horizontal displacement.
- **cp2Q1b** — Use ComplexPlane with the horizontal and vertical displacements from P to Q. Subtract the start in parentheses. Multiplying the first displacement by i exchanges the coordinates and negates the new real coordinate.
- **cp2Q2a** — Use ComplexPlane with two equal segments from O. A factor of modulus one preserves length, even when it changes direction.
- **cp2Q2b** — Use ComplexPlane with triangle PQR. The longest side faces the right angle. First compare squared lengths, then use the two equal sides to classify ABC.
- **cp2Q3a** — Use ComplexPlane with PQSR in cyclic order. Compare the two horizontal sides in the same direction. Start the second displacement at C to recover D.
- **cp2Q3b** — Use ComplexPlane with perpendicular neighbouring sides at P. A right angle makes the parallelogram a rectangle. Equal neighbouring lengths then give a square.
- **cp2Q3c** — Use ComplexPlane with the diagonals crossing at H. Read opposite vertices in the order ABDC. Average both coordinates, then check with the other diagonal.
- **cp2Q4a** — Use ComplexPlane with equal segments from P towards Q and R. Substitute one test point into both distances. Reuse the comparison at A, then calculate both distances from D.
- **cp2Q4b** — Use ComplexPlane with the line through P and S bisecting QR. Equal distances can vary along this line. Two distinct points from the previous question name it.
- **cp2Q4c** — Use ComplexPlane with the perpendicular bisector of QR. Square the nonnegative lengths, cancel the common quadratic terms and isolate y. Test both known points for a sign error.
- **cp2Q5a** — Use ComplexPlane with a radius from H. Pull the coefficient out of the entire complex expression. Divide the prescribed length by that same positive factor.
- **cp2Q5b** — Use ComplexPlane with both diagonals inside the circle centred at H. Each half-diagonal accounts for two vertices. Compare each length with the radius.
- **cp2Q5c** — Use ComplexPlane with two intersections on the vertical axis. The real coordinate vanishes. Isolate the square, solve both signs, identify C, then convert the remaining ordinate to an affix.
