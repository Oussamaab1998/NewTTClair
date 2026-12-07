# 4ème année (Bac) — Nombres complexes et équations à coefficients complexes

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) :
  - Exercices 1 et 2 (tronc commun des quatre sections : forme algébrique, conjugué, module, racines carrées, équations) : `4s-si.nombres-complexes`, `4s-se.equations-a-coefficients-complexes`, `4s-st.equations-a-coefficients-complexes` ;
  - Exercices 3 et 4 (forme trigonométrique et exponentielle, sans formule d'Euler) : `4s-se.nombres-complexes`, `4s-st.nombres-complexes`, `4s-m.nombres-complexes` ;
  - Exercice 5 (Maths seulement : application z ↦ z′, ensembles de points, construction) : `4s-m.nombres-complexes`.
- Les exercices de bac de chaque section (niveau « hard ») sont corrigés dans `BAC_COMPLEXES.md`.
- Programme 2006 : 4ème M p. 44–51, SE p. 52–57, ST p. 58–63, SI p. 64–70 (`docs/content/SHARING.md`, topic B11, avec les corrections A3 : en Info, ni argument ni forme exponentielle ; le bac SE ouvre sur une équation du second degré avec une indication).
- Sources suivies (`docs/content/sources/`) : `4s-si.md` § nombres-complexes (Δ = (a+bi)² donné ; triangle rectangle et isocèle par (z_A − z_B)·conj(z_A − z_C) ∈ iℝ* et les modules ; équation du troisième degré factorisée ; ensembles |z − a| = |z − b| ; cercle de diamètre) ; `4s-se.md` et `4s-st.md` § CPX/EQC (formes exponentielles, losange OACB avec z = a + b, cos(π/12) par deux écritures, (1 + i√3)ⁿ réel, équation avec indication, équation du 3ème degré de racine réelle 1) ; `4s-m.md` § nombres-complexes (z′ = (z − a)/(z − b), ensembles de points, construction sur une annexe).
- Outils autorisés : cours de 3ème sur les complexes (forme algébrique, module, argument pour SE/ST/M), chapitre en cours. Exercices 1 et 2 : aucun argument ni forme exponentielle (partage avec Info).
- Notation : repère orthonormé direct (O, u⃗, v⃗) ; M(z) « le point M d'affixe z » ; z̄ le conjugué ; (u⃗, OM⃗) ≡ θ [2π].
- Toutes les valeurs sont vérifiées par `check_complexes.py` (calcul exact dans ℚ(√2, √3, √6)).

---

## Exercice 1 — Équation du second degré et triangle rectangle isocèle (niveau : basic)

1) a) Vérifier que (1 + 5i)² = −24 + 10i.
   b) Résoudre dans ℂ l'équation (E) : z² − (3 + i)z + 8 − i = 0.
2) Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les points A, B et C d'affixes respectives z_A = 2 + 3i, z_B = 1 − 2i et z_C = −4 − i.
   a) Placer les points A, B et C.
   b) Calculer BA et BC.
   c) Calculer (z_C − z_B)·conj(z_A − z_B). En déduire que le triangle ABC est rectangle et isocèle en B.
3) Déterminer l'affixe du point D tel que ABCD soit un carré. Calculer OD.
4) Soit Γ l'ensemble des points M d'affixe z tels que |z − 2 − 3i| = |z − 1 + 2i|.
   a) Montrer que Γ est la médiatrice du segment [AB].
   b) Montrer qu'une équation cartésienne de Γ est x + 5y − 4 = 0.
   c) Vérifier que le centre Ω du carré ABCD appartient à Γ.

### Corrigé

**1) a)** (1 + 5i)² = 1 + 10i + 25i² = 1 + 10i − 25 = −24 + 10i.

**b)** Δ = (3 + i)² − 4(8 − i) = 9 + 6i − 1 − 32 + 4i = −24 + 10i = (1 + 5i)².
z₁ = (3 + i + 1 + 5i)/2 = (4 + 6i)/2 = 2 + 3i et z₂ = (3 + i − 1 − 5i)/2 = (2 − 4i)/2 = 1 − 2i.
S_ℂ = {2 + 3i ; 1 − 2i}.

**2) a)** A(2 ; 3), B(1 ; −2), C(−4 ; −1).

**b)** z_A − z_B = 1 + 5i, donc BA = |1 + 5i| = √26.
z_C − z_B = −5 + i, donc BC = |−5 + i| = √26.

**c)** (z_C − z_B)·conj(z_A − z_B) = (−5 + i)(1 − 5i) = −5 + 25i + i − 5i² = −5 + 26i + 5 = 26i.
C'est un imaginaire pur non nul. (Si z = a + ib et w = c + id sont les affixes de deux vecteurs u⃗(a ; b) et w⃗(c ; d), alors z·w̄ = (ac + bd) + i(bc − ad) et Re(z·w̄) = ac + bd = u⃗·w⃗.) Ici Re[(z_C − z_B)·conj(z_A − z_B)] = BC⃗·BA⃗ = 0, et BA⃗, BC⃗ sont non nuls : les droites (BA) et (BC) sont perpendiculaires. Avec BA = BC, le triangle ABC est rectangle et isocèle en B.

**3)** ABCD est un carré ⟺ ABCD est un parallélogramme (le triangle ABC étant rectangle isocèle en B) ⟺ BA⃗ = CD⃗ ⟺ z_D = z_A + z_C − z_B.
z_D = 2 + 3i − 4 − i − 1 + 2i = −3 + 4i. OD = |−3 + 4i| = √(9 + 16) = 5.

**4) a)** |z − 2 − 3i| = |z − z_A| = AM et |z − 1 + 2i| = |z − z_B| = BM. Donc M ∈ Γ ⟺ AM = BM ⟺ M appartient à la médiatrice de [AB].

**b)** On pose z = x + iy. AM² = BM² ⟺ (x − 2)² + (y − 3)² = (x − 1)² + (y + 2)²
⟺ −4x + 4 − 6y + 9 = −2x + 1 + 4y + 4 ⟺ −2x − 10y + 8 = 0 ⟺ x + 5y − 4 = 0.

**c)** Ω est le milieu de [AC] : z_Ω = (z_A + z_C)/2 = (−2 + 2i)/2 = −1 + i. On a −1 + 5 × 1 − 4 = 0, donc Ω ∈ Γ.
(Autre justification : ΩA = ΩB dans un carré.)

---

## Exercice 2 — Équation du troisième degré, rectangle et cercle (niveau : devoir)

On considère dans ℂ l'équation (E) : z³ − (3 + 4i)z² + (−1 + 10i)z + 3 − 6i = 0. On note P(z) le premier membre.

1) a) Vérifier que 1 est une solution de (E).
   b) Déterminer les nombres complexes a et b tels que, pour tout z de ℂ, P(z) = (z − 1)(z² + az + b).
   c) Vérifier que (2 − 2i)² = −8i, puis résoudre (E).
2) Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les points A, B et C d'affixes respectives z_A = 1, z_B = 2 + i et z_C = 3i.
   a) Calculer (z_C − z_B)·conj(z_A − z_B). En déduire la nature du triangle ABC.
   b) Déterminer l'affixe du point D tel que ABCD soit un rectangle.
   c) Calculer l'aire du rectangle ABCD.
3) Soit Γ l'ensemble des points M d'affixe z tels que |2z − 1 − 3i| = √10.
   a) Montrer que Γ est le cercle de diamètre [AC]. Préciser son centre et son rayon.
   b) Vérifier que les points B et D appartiennent à Γ.

### Corrigé

**1) a)** P(1) = 1 − (3 + 4i) + (−1 + 10i) + 3 − 6i = (1 − 3 − 1 + 3) + (−4 + 10 − 6)i = 0. Donc 1 est solution de (E).

**b)** (z − 1)(z² + az + b) = z³ + (a − 1)z² + (b − a)z − b. Par identification :
a − 1 = −3 − 4i, b − a = −1 + 10i, −b = 3 − 6i. Donc b = −3 + 6i et a = −2 − 4i (et b − a = −3 + 6i + 2 + 4i = −1 + 10i : la deuxième égalité est vérifiée).
P(z) = (z − 1)(z² − (2 + 4i)z − 3 + 6i).

**c)** (2 − 2i)² = 4 − 8i + 4i² = −8i.
Pour z² − (2 + 4i)z − 3 + 6i = 0 : Δ = (2 + 4i)² − 4(−3 + 6i) = 4 + 16i − 16 + 12 − 24i = −8i = (2 − 2i)².
z₁ = (2 + 4i + 2 − 2i)/2 = 2 + i et z₂ = (2 + 4i − 2 + 2i)/2 = 3i.
S_ℂ = {1 ; 2 + i ; 3i}.

**2) a)** z_C − z_B = −2 + 2i et z_A − z_B = −1 − i, donc conj(z_A − z_B) = −1 + i.
(z_C − z_B)·conj(z_A − z_B) = (−2 + 2i)(−1 + i) = 2 − 2i − 2i + 2i² = −4i : imaginaire pur non nul.
Sa partie réelle est le produit scalaire BC⃗·BA⃗ (comme à l'exercice 1 : si z = a + ib et w = c + id, Re(z·w̄) = ac + bd). Donc BC⃗·BA⃗ = 0 et (BA) ⊥ (BC) : le triangle ABC est rectangle en B. (BA = √2 et BC = 2√2 : il n'est pas isocèle.)

**b)** ABC est rectangle en B, donc ABCD est un rectangle ⟺ ABCD est un parallélogramme ⟺ z_D = z_A + z_C − z_B = 1 + 3i − 2 − i = −1 + 2i.

**c)** Aire = BA × BC = √2 × 2√2 = 4.

**3) a)** |2z − 1 − 3i| = √10 ⟺ 2|z − (1 + 3i)/2| = √10 ⟺ |z − (1 + 3i)/2| = √10/2.
Γ est le cercle de centre Ω d'affixe (1 + 3i)/2 et de rayon √10/2.
Or (1 + 3i)/2 = (z_A + z_C)/2 : Ω est le milieu de [AC], et AC = |3i − 1| = √10, donc le rayon est AC/2. Γ est le cercle de diamètre [AC].

**b)** |2z_B − 1 − 3i| = |4 + 2i − 1 − 3i| = |3 − i| = √10, donc B ∈ Γ.
|2z_D − 1 − 3i| = |−2 + 4i − 1 − 3i| = |−3 + i| = √10, donc D ∈ Γ.
(C'est attendu : les angles ABC et ADC sont droits.)

---

## Exercice 3 — Formes exponentielles, triangle équilatéral et losange (niveau : basic)

Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les nombres complexes a = √3 + i et b = 2i, et les points A et B d'affixes respectives a et b.

1) Écrire a et b sous forme exponentielle.
2) a) Montrer que OA = OB.
   b) Déterminer une mesure de l'angle orienté (OA⃗, OB⃗). En déduire la nature du triangle OAB.
3) Soit C le point d'affixe c = a + b.
   a) Montrer que le quadrilatère OACB est un losange.
   b) Montrer que c = 2√3 e^(iπ/3).
   c) Construire les points A, B et C.
4) a) Montrer que a⁶ est un nombre réel que l'on calculera.
   b) Déterminer les entiers naturels n tels que aⁿ soit un nombre réel.

### Corrigé

**1)** |a| = √(3 + 1) = 2 et a = 2(√3/2 + i·1/2) = 2(cos(π/6) + i sin(π/6)), donc a = 2e^(iπ/6).
|b| = 2 et b = 2i = 2e^(iπ/2).

**2) a)** OA = |a| = 2 et OB = |b| = 2, donc OA = OB.

**b)** (OA⃗, OB⃗) ≡ arg(b) − arg(a) ≡ π/2 − π/6 ≡ π/3 [2π].
Le triangle OAB est isocèle en O et l'angle en O mesure π/3 : OAB est équilatéral.

**3) a)** c = a + b donc OC⃗ = OA⃗ + OB⃗ : OACB est un parallélogramme. Comme OA = OB, c'est un losange.

**b)** c = √3 + 3i. |c| = √(3 + 9) = √12 = 2√3 et c = 2√3(1/2 + i·√3/2) = 2√3(cos(π/3) + i sin(π/3)) = 2√3 e^(iπ/3).
(Autre lecture : dans le losange, la diagonale [OC] est la bissectrice de l'angle (OA⃗, OB⃗), d'où arg c ≡ π/6 + π/6 = π/3.)

**c)** A est sur le cercle de centre O et de rayon 2, avec (u⃗, OA⃗) ≡ π/6 ; B est sur l'axe des ordonnées, OB = 2 ; C est le quatrième sommet du parallélogramme OACB.

**4) a)** a⁶ = 2⁶ e^(i6π/6) = 64 e^(iπ) = −64 : c'est un réel.

**b)** aⁿ = 2ⁿ e^(inπ/6). aⁿ est réel ⟺ nπ/6 ≡ 0 [π] ⟺ nπ/6 = kπ (k ∈ ℤ) ⟺ n = 6k. Les entiers naturels cherchés sont les multiples de 6.

---

## Exercice 4 — Un carré et la valeur exacte de cos(π/12) (niveau : devoir)

Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les points A et B d'affixes respectives a = 1 + i√3 et b = √3 − i.

1) Écrire a et b sous forme exponentielle.
2) a) Vérifier que b = −i·a.
   b) En déduire la nature du triangle OAB.
3) Soit C le point d'affixe c = a + b.
   a) Montrer que OACB est un carré.
   b) Écrire c sous forme algébrique, puis montrer que c = 2√2 e^(iπ/12).
   c) En déduire les valeurs exactes de cos(π/12) et de sin(π/12).
   d) En déduire les valeurs exactes de cos(7π/12) et de sin(7π/12).
4) Montrer que c⁶ est un imaginaire pur que l'on calculera.
5) Déterminer l'ensemble E des points M d'affixe z tels que |z − a| = |z − b|.

### Corrigé

**1)** |a| = √(1 + 3) = 2 et a = 2(1/2 + i√3/2) = 2e^(iπ/3).
|b| = 2 et b = 2(√3/2 − i/2) = 2e^(−iπ/6).

**2) a)** −i·a = −i − i²√3 = √3 − i = b.

**b)** OB = |b| = |−i|·|a| = OA, et (OA⃗, OB⃗) ≡ arg(b/a) ≡ arg(−i) ≡ −π/2 [2π].
Le triangle OAB est rectangle et isocèle en O.

**3) a)** OC⃗ = OA⃗ + OB⃗ : OACB est un parallélogramme ; il a un angle droit en O et OA = OB : c'est un carré.

**b)** c = (1 + √3) + i(√3 − 1).
Dans le carré OACB, OC = OA√2 = 2√2 et la diagonale [OC] est la bissectrice de l'angle (OB⃗, OA⃗), donc (u⃗, OC⃗) ≡ (u⃗, OB⃗) + π/4 ≡ −π/6 + π/4 ≡ π/12 [2π].
Donc c = 2√2 e^(iπ/12).
(Vérification du module : |c|² = (1 + √3)² + (√3 − 1)² = 4 + 2√3 + 4 − 2√3 = 8.)

**c)** On identifie : 2√2 cos(π/12) = 1 + √3 et 2√2 sin(π/12) = √3 − 1.
cos(π/12) = (1 + √3)/(2√2) = (√2 + √6)/4 et sin(π/12) = (√3 − 1)/(2√2) = (√6 − √2)/4.

**d)** 7π/12 = π/2 + π/12. cos(7π/12) = −sin(π/12) = (√2 − √6)/4 et sin(7π/12) = cos(π/12) = (√2 + √6)/4.

**4)** c⁶ = (2√2)⁶ e^(i6π/12) = 512 e^(iπ/2) = 512i : c'est un imaginaire pur.

**5)** |z − a| = AM et |z − b| = BM, donc E est la médiatrice de [AB]. Dans le carré OACB, les diagonales [OC] et [AB] sont perpendiculaires et ont le même milieu : la médiatrice de [AB] est la droite (OC). E = (OC).

---

## Exercice 5 — Application z ↦ z′, ensembles de points et construction (niveau : devoir, Maths)

Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les points A, B et C d'affixes respectives −1, −1 + 2i et 1.
À tout point M d'affixe z, distinct de A, on associe le point M′ d'affixe z′ = (z + 1 − 2i)/(z + 1).

1) Montrer que, pour tout point M distinct de A, |z′| = BM/AM. En déduire l'ensemble E₁ des points M tels que |z′| = 1.
2) On pose z = x + iy, avec x et y réels.
   a) Montrer que z′ = [(x + 1)² + y² − 2y − 2i(x + 1)] / [(x + 1)² + y²].
   b) En déduire l'ensemble E₂ des points M tels que z′ soit réel.
   c) Déterminer l'ensemble E₃ des points M tels que z′ soit imaginaire pur non nul.
3) a) Montrer que, pour tout z ≠ −1, (z′ − 1)(z + 1) = −2i.
   b) En déduire que AM × CM′ = 2 et que (u⃗, AM⃗) + (u⃗, CM′⃗) ≡ −π/2 [2π].
4) Soit Γ le cercle de centre A et de rayon 1, et R le point d'affixe −1 + i.
   a) Montrer que si M appartient à Γ, alors M′ appartient à un cercle Γ′ que l'on précisera.
   b) Vérifier que R ∈ Γ et déterminer son image R′.
   c) Un point M de Γ est placé sur une figure. Expliquer comment construire M′.

### Corrigé

**1)** z′ = (z − (−1 + 2i))/(z − (−1)), donc |z′| = |z − z_B|/|z − z_A| = BM/AM.
|z′| = 1 ⟺ BM = AM (M ≠ A). E₁ est la médiatrice de [AB], c'est-à-dire la droite d'équation y = 1 (A(−1 ; 0), B(−1 ; 2)).

**2) a)** z + 1 = (x + 1) + iy et z + 1 − 2i = (x + 1) + i(y − 2). En multipliant par le conjugué du dénominateur :
z′ = [(x + 1) + i(y − 2)][(x + 1) − iy] / [(x + 1)² + y²].
Le numérateur vaut (x + 1)² − iy(x + 1) + i(y − 2)(x + 1) + y(y − 2) = (x + 1)² + y² − 2y − 2i(x + 1).

**b)** z′ réel ⟺ −2(x + 1) = 0 ⟺ x = −1. E₂ est la droite (AB) privée du point A.

**c)** z′ imaginaire pur non nul ⟺ (x + 1)² + y² − 2y = 0 et x ≠ −1 ⟺ (x + 1)² + (y − 1)² = 1 et x ≠ −1.
E₃ est le cercle de centre le point d'affixe −1 + i et de rayon 1 (le cercle de diamètre [AB]), privé des points A et B.

**3) a)** z′ − 1 = (z + 1 − 2i − z − 1)/(z + 1) = −2i/(z + 1), donc (z′ − 1)(z + 1) = −2i.

**b)** En passant aux modules : |z′ − 1|·|z + 1| = |−2i| = 2, soit CM′ × AM = 2.
En passant aux arguments (z ≠ −1 et z′ ≠ 1) : arg(z′ − 1) + arg(z + 1) ≡ arg(−2i) ≡ −π/2 [2π], soit (u⃗, CM′⃗) + (u⃗, AM⃗) ≡ −π/2 [2π].

**4) a)** M ∈ Γ ⟺ AM = 1. Alors CM′ = 2/AM = 2 : M′ appartient au cercle Γ′ de centre C et de rayon 2.

**b)** |z_R + 1| = |i| = 1 : R ∈ Γ. z_R′ = (−1 + i + 1 − 2i)/(−1 + i + 1) = −i/i = −1. Donc R′ = A.
(Contrôle : CA = 2, A est bien sur Γ′ ; et (u⃗, AR⃗) = π/2, (u⃗, CA⃗) = π, π/2 + π ≡ −π/2 [2π].)

**c)** On trace Γ′. On note θ une mesure de (u⃗, AM⃗) ; M′ est le point de Γ′ tel que (u⃗, CM′⃗) ≡ −π/2 − θ [2π]. Comme −π/2 − θ = 2 × (−π/4) − θ, la direction de [CM′) est la symétrique de la direction de [AM) par rapport à la droite de direction −π/4 : on trace par C la demi-droite parallèle à [AM) et de même sens, on prend sa symétrique par rapport à la droite passant par C et d'angle −π/4 avec u⃗, et M′ est son point d'intersection avec Γ′.
