# 4ème année (Bac) — Géométrie dans l'espace (Maths, Sc. exp, Technique) : exercices communs

- reviewed: false (à faire relire par un professeur de mathématiques)
- Slots (thème B12 de `docs/content/SHARING.md`, exercices communs) :
  - Exercice 1 (basic) : `4s-m.geometrie-dans-l-espace`, `4s-se.produit-scalaire-vectoriel-espace`, `4s-st.produit-scalaire-vectoriel-mixte` ;
  - Exercice 2 (basic) : `4s-m.geometrie-dans-l-espace`, `4s-se.droites-plans-spheres`, `4s-st.droites-et-plans-dans-l-espace` ;
  - Exercice 3 (devoir) : les cinq slots ci-dessus.
  - Les exercices « hard » sont des exercices de bac de chaque section : `BAC_ESPACE_ARITHMETIQUE.md`.
- Programme 2006 : 4ème Maths p. 44–51 (géométrie dans l'espace), Sc. exp p. 52–57, Sc. techniques p. 58–63 (même texte en Sc. exp et en Technique).
- Sources suivies : `docs/content/sources/4s-m.md` (bloc `geometrie-dans-l-espace`), `4s-se.md` (bloc « PSV and DPS »), `4s-st.md` (bloc « DPE and PSM »). Les correctifs A3 de `SHARING.md` sont appliqués : **aucun « produit mixte » ni « déterminant »** ; le volume d'un tétraèdre est calculé comme le tiers de l'aire d'une base par la hauteur (distance à un plan).
- Outils autorisés : l'exercice 1 n'utilise que le produit scalaire et le produit vectoriel (chapitre `4s-se.produit-scalaire-vectoriel-espace`, sans équation de plan ni de sphère) ; les exercices 2 et 3 utilisent aussi : produit scalaire, produit vectoriel (AB∧AC, aire d'un triangle ½‖AB∧AC‖), équation cartésienne d'un plan, représentation paramétrique d'une droite, distance d'un point à un plan, équation d'une sphère, intersection plan-sphère. Pas de transformation de l'espace (les homothéties sont un extra Maths, dans l'exercice de bac Maths).
- Notation : repère orthonormé direct (O, i, j, k) ; u∧v ; d(M, P) ; ‖u‖.
- Toutes les valeurs sont vérifiées par `check_espace.py` (fractions exactes ; une racine carrée est contrôlée par son carré).

---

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

### Corrigé

**1. a)** AB(3, −2, 0) et AC(0, 2, −1). AB·AC = 3×0 + (−2)×2 + 0×(−1) = −4 ≠ 0 : le triangle ABC n'est pas rectangle en A.
AB = √(9 + 4) = √13 et AC = √(4 + 1) = √5, donc cos(BAC) = AB·AC / (AB × AC) = −4/√65.

**b)** AB∧AC = ((−2)(−1) − 0×2 ; 0×0 − 3×(−1) ; 3×2 − (−2)×0) = (2, 3, 6).
AB∧AC ≠ 0, donc AB et AC ne sont pas colinéaires : A, B et C ne sont pas alignés.

**c)** ‖AB∧AC‖ = √(4 + 9 + 36) = √49 = 7. L'aire du triangle ABC est ½‖AB∧AC‖ = 7/2.

**2. a)** AD(2, 3, 6). AD·AB = 6 − 6 + 0 = 0 et AD·AC = 0 + 6 − 6 = 0.
AD est orthogonal aux deux vecteurs non colinéaires AB et AC du plan (ABC), donc la droite (AD) est orthogonale au plan (ABC).

**b)** AD(2, 3, 6) et AB∧AC = (2, 3, 6) : AD = AB∧AC.

**c)** AD = ‖AD‖ = 7. Comme (AD) ⊥ (ABC) et A ∈ (ABC), AD est la hauteur issue de D du tétraèdre ABCD.
V = ⅓ × aire(ABC) × AD = ⅓ × 7/2 × 7 = 49/6 (unité de volume).

**3. a)** AB∧AD = ((−2)×6 − 0×3 ; 0×2 − 3×6 ; 3×3 − (−2)×2) = (−12, −18, 13).
‖AB∧AD‖ = √(144 + 324 + 169) = √637 = 7√13. Aire(ABD) = ½ × 7√13 = 7√13/2.

**b)** D'après 2.a), AD·AB = 0 : le triangle ABD est rectangle en A, donc aire(ABD) = ½ × AB × AD = ½ × √13 × 7 = 7√13/2. On retrouve le même résultat.

---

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

### Corrigé

**1. a)** M(x, y, z) ∈ Δ ⟺ AM = t·u (t ∈ ℝ) ⟺ x = 1 + t, y = −2 + t, z = 2t (t ∈ ℝ).

**b)** x = 3 donne t = 2 ; alors y = −2 + 2 = 0 et z = 4 : les trois équations sont vérifiées avec t = 2, donc B ∈ Δ.

**2. a)** n(2, −1, 1) est normal à P. n·u = 2 − 1 + 2 = 3 ≠ 0, donc Δ n'est pas parallèle à P : elle le coupe en un point.
On remplace : 2(1 + t) − (−2 + t) + 2t − 1 = 3 + 3t = 0 ⟺ t = −1. I(0, −3, −2).

**b)** n′(1, 1, −1) est normal à P′. n′·u = 1 + 1 − 2 = 0 : u est orthogonal à n′, donc Δ est parallèle à P′.
A ∈ Δ et 1 − 2 − 0 + 4 = 3 ≠ 0, donc A ∉ P′ : Δ est strictement parallèle à P′.

**c)** d(A, P′) = |1 − 2 − 0 + 4| / √(1 + 1 + 1) = 3/√3 = √3.

**3. a)** n·n′ = 2 − 1 − 1 = 0 : les vecteurs normaux sont orthogonaux, donc P ⊥ P′.

**b)** n et n′ ne sont pas colinéaires, donc P et P′ sont sécants suivant une droite. Pour tout réel s, le point (−1, s, 3 + s) vérifie :
P : −2 − s + 3 + s − 1 = 0 ; P′ : −1 + s − 3 − s + 4 = 0.
La droite D est donc contenue dans P et dans P′ : c'est leur droite d'intersection. (Son vecteur directeur (0, 1, 1) est colinéaire à n∧n′ = (0, 3, 3).)

**4. a)** x² − 2x + y² + 4y + z² − 4 = 0 ⟺ (x − 1)² − 1 + (y + 2)² − 4 + z² − 4 = 0 ⟺ (x − 1)² + (y + 2)² + z² = 9.
S est la sphère de centre A(1, −2, 0) et de rayon 3.

**b)** AB² = 2² + 2² + 4² = 24 > 9, donc AB = 2√6 > 3 : B est à l'extérieur de S.

**c)** d(A, P′) = √3 < 3 : P′ coupe S suivant un cercle de rayon r = √(9 − 3) = √6.
Son centre K est le projeté orthogonal de A sur P′ : K = A + k·n′ avec K ∈ P′ : (1 + k) + (−2 + k) − (−k) + 4 = 3 + 3k = 0, k = −1. K(0, −3, 1).

---

## Exercice 3 — Sphère, cercle de section, plan tangent, volume

L'espace est rapporté à un repère orthonormé direct (O, i, j, k). On considère les points Ω(1, −1, 2), E(3, 1, 3), A(1, 0, 1), B(0, 2, 1) et le plan P : 2x + y − 2z = 0.

1. Soit S la sphère de centre Ω passant par E.
   a) Montrer que le rayon de S est 3 et qu'une équation cartésienne de S est x² + y² + z² − 2x + 2y − 4z − 3 = 0.
   b) Déterminer une équation cartésienne du plan T tangent à S en E.
2. a) Calculer d(Ω, P).
   b) Montrer que P coupe S suivant un cercle 𝒞 dont on précisera le rayon et le centre H.
3. a) Calculer OA∧OB. En déduire que P est le plan (OAB).
   b) Calculer l'aire du triangle OAB.
   c) En déduire le volume du tétraèdre ΩOAB.
4. Pour tout réel m, on note P_m le plan d'équation 2x + y − 2z + m = 0.
   Déterminer les valeurs de m pour lesquelles P_m est tangent à S, et préciser dans chaque cas le point de contact.

### Corrigé

**1. a)** ΩE(2, 2, 1), ΩE = √(4 + 4 + 1) = 3. S : (x − 1)² + (y + 1)² + (z − 2)² = 9 ⟺ x² + y² + z² − 2x + 2y − 4z + 1 + 1 + 4 − 9 = 0 ⟺ x² + y² + z² − 2x + 2y − 4z − 3 = 0.

**b)** Le plan tangent en E est perpendiculaire à (ΩE) en E : ΩE(2, 2, 1) est normal à T.
T : 2x + 2y + z + d = 0 et E ∈ T : 6 + 2 + 3 + d = 0, d = −11. T : 2x + 2y + z − 11 = 0.

**2. a)** d(Ω, P) = |2 − 1 − 4| / √(4 + 1 + 4) = 3/3 = 1.

**b)** d(Ω, P) = 1 < 3 : P coupe S suivant un cercle de rayon r = √(3² − 1²) = √8 = 2√2.
Son centre H est le projeté orthogonal de Ω sur P : H = Ω + k·n avec n(2, 1, −2) et H ∈ P :
2(1 + 2k) + (−1 + k) − 2(2 − 2k) = −3 + 9k = 0, k = 1/3. H(5/3, −2/3, 4/3).

**3. a)** OA(1, 0, 1), OB(0, 2, 1). OA∧OB = (0×1 − 1×2 ; 1×0 − 1×1 ; 1×2 − 0×0) = (−2, −1, 2).
OA∧OB ≠ 0 : O, A, B ne sont pas alignés. OA∧OB = −n est normal à P, et O ∈ P (0 = 0), A ∈ P (2 + 0 − 2 = 0), B ∈ P (0 + 2 − 2 = 0). Donc P = (OAB).

**b)** ‖OA∧OB‖ = √(4 + 1 + 4) = 3 ; aire(OAB) = ½ × 3 = 3/2.

**c)** La hauteur issue de Ω est d(Ω, P) = 1. V = ⅓ × 3/2 × 1 = 1/2.

**4.** P_m est tangent à S ⟺ d(Ω, P_m) = 3 ⟺ |2 − 1 − 4 + m| / 3 = 3 ⟺ |m − 3| = 9 ⟺ m = 12 ou m = −6.
Le point de contact est le projeté orthogonal de Ω sur P_m : Ω + k·n avec 9k + (m − 3) = 0.
- m = 12 : k = −1, point de contact (−1, −2, 4) ;
- m = −6 : k = 1, point de contact (3, 0, 0).
