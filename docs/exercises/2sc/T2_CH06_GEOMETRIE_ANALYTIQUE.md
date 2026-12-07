# 2ème Sciences — Tome 2, Chapitre 6 : Géométrie analytique

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme officiel 2005, p. 24–25 (« Activités dans un repère ») : condition de colinéarité de deux vecteurs, base, équation cartésienne et équation réduite d'une droite, vecteur directeur, coefficient directeur, condition de parallélisme de deux droites, point d'intersection de deux droites sécantes ; dans un repère orthonormé : norme d'un vecteur, distance de deux points, condition d'orthogonalité de deux vecteurs et de deux droites, vecteur normal, distance d'un point à une droite, équation d'un cercle (centre et rayon, cercle passant par trois points, ensemble des points M(x, y) tels que x² + y² + ax + by + c = 0).
- Manuel CNP (tome 2, p. 92–117) : équation cartésienne ax + by + c = 0 avec (a, b) ≠ (0, 0) ; vecteur directeur u(−b, a) ; D et D' parallèles ⟺ ab' − a'b = 0 ; équation réduite y = mx + p, coefficient directeur m, vecteur directeur (1, m) ; parallèles ⟺ m = m'. En repère orthonormé : vecteur normal n(a, b), droite passant par un point et de vecteur normal donné, D ⟂ D' ⟺ aa' + bb' = 0 ⟺ mm' = −1, d(A, D) = |a xA + b yA + c| / √(a² + b²), cercle (x − a)² + (y − b)² = R², position d'une droite et d'un cercle selon d(I, D) et R, intérieur et extérieur d'un cercle. Du tome 1 (chapitre 5) : dét(u, v) = xy' − x'y, u et v colinéaires ⟺ dét(u, v) = 0, base, ‖u‖ = √(x² + y²), u et v orthogonaux ⟺ xx' + yy' = 0 dans une base orthonormée.
- Outils autorisés : ce chapitre, le tome 1 (calcul vectoriel, second degré) et la 1ère année (Pythagore, médiatrice, tangente à un cercle perpendiculaire au rayon). Pas de produit scalaire (programme de 3ème) : l'orthogonalité se teste avec xx' + yy' = 0.
- Notation : vec(AB) est le vecteur AB et vec(AB)(4, 2) ses composantes ; AB est une distance ; dét(u, v) est le déterminant des vecteurs u et v (dans le manuel il s'écrit comme un tableau à deux colonnes) ; ‖u‖ est la norme de u.
- Toutes les valeurs sont vérifiées par `check_t2_ch06.py` (calcul exact en fractions).
- Niveaux (A5, décision D128) : exercice 1 = basic (gardé : équations de droites, parallèles, perpendiculaires, distance) ; exercice 2 = devoir (gardé, l'histoire de l'antenne et des villages retirée : cercle par trois points, centre, rayon, position, tangente, Γ_k) ; exercice 3 = hard (nouveau : famille de droites Δₘ, point fixe, tangentes à un cercle selon m).
- Sources suivies : `docs/content/sources/2s-sc.md`, chapitre 15 ; devoirs DC5-13, DC6-14, DS2-13, DS2-16, SG 544, DS3-08, DS3-13b, DS3-15a (identifiants de ce fichier).

---

## Exercice 1 — Colinéarité, équations de droites, parallélisme et orthogonalité

Le plan est muni d'un repère orthonormé (O, i, j). On considère les points

    A(−2, 1),   B(2, 3),   C(4, −1)

1. a) Calculer les composantes des vecteurs vec(AB) et vec(AC), puis dét(vec(AB), vec(AC)).
   b) En déduire que (vec(AB), vec(AC)) est une base et que les points A, B et C ne sont pas alignés.
   c) Déterminer le point E de l'axe des abscisses tel que les points A, B et E soient alignés.
2. a) Déterminer une équation cartésienne de la droite (AB).
   b) Donner l'équation réduite de (AB), son coefficient directeur et un vecteur directeur.
   c) Déterminer une équation cartésienne de la droite Δ passant par C et parallèle à (AB).
3. a) Déterminer l'équation réduite de la droite (BC). Montrer que les droites (AB) et (BC) sont perpendiculaires.
   b) Calculer les distances BA et BC. Quelle est la nature du triangle ABC ?
   c) Déterminer les coordonnées du point D tel que ABCD soit un carré. Vérifier que D appartient à Δ.
4. a) Calculer la distance du point C à la droite (AB). Comparer avec BC et expliquer.
   b) En déduire l'aire du carré ABCD.
5. Soit Ω le milieu du segment [AC].
   a) Calculer les coordonnées de Ω. Déterminer une équation cartésienne de la droite Δ' passant par Ω et de vecteur normal vec(AC).
   b) Montrer que les droites Δ' et (AB) sont sécantes et déterminer les coordonnées de leur point d'intersection.
   c) Vérifier que D appartient à Δ'. Que représente la droite Δ' pour le segment [AC] ? pour le carré ABCD ?

### Corrigé

**1. a)** vec(AB)(2 − (−2), 3 − 1), soit vec(AB)(4, 2), et vec(AC)(4 − (−2), −1 − 1), soit vec(AC)(6, −2).

    dét(vec(AB), vec(AC)) = 4 × (−2) − 6 × 2 = −8 − 12 = −20

**b)** dét(vec(AB), vec(AC)) ≠ 0, donc les vecteurs vec(AB) et vec(AC) ne sont pas colinéaires : (vec(AB), vec(AC)) est une base de l'ensemble des vecteurs du plan.
A, B et C sont alignés si et seulement si vec(AB) et vec(AC) sont colinéaires. Ce n'est pas le cas : A, B et C ne sont pas alignés.

**c)** Un point de l'axe des abscisses s'écrit E(x, 0), et vec(AE)(x + 2, −1).

    A, B, E alignés ⟺ dét(vec(AB), vec(AE)) = 0 ⟺ 4 × (−1) − (x + 2) × 2 = 0 ⟺ −2x − 8 = 0 ⟺ x = −4

Le point cherché est E(−4, 0).

**2. a)** Soit M(x, y) un point du plan ; vec(AM)(x + 2, y − 1).

    M ∈ (AB) ⟺ dét(vec(AM), vec(AB)) = 0 ⟺ (x + 2) × 2 − 4 × (y − 1) = 0 ⟺ 2x − 4y + 8 = 0 ⟺ x − 2y + 4 = 0

Une équation cartésienne de (AB) est x − 2y + 4 = 0. Contrôle : pour B, 2 − 6 + 4 = 0 ; pour E, −4 − 0 + 4 = 0.

**b)** x − 2y + 4 = 0 ⟺ 2y = x + 4 ⟺ y = (1/2)x + 2.
L'équation réduite de (AB) est y = (1/2)x + 2 : son coefficient directeur est 1/2 (et son ordonnée à l'origine est 2).
Un vecteur directeur est u(−b, a) = u(2, 1) (ou (1, 1/2), ou vec(AB)(4, 2), qui lui sont colinéaires).

**c)** Δ est parallèle à (AB), donc u(2, 1) est aussi un vecteur directeur de Δ. Pour M(x, y), vec(CM)(x − 4, y + 1) :

    M ∈ Δ ⟺ dét(vec(CM), u) = 0 ⟺ (x − 4) × 1 − 2 × (y + 1) = 0 ⟺ x − 2y − 6 = 0

Δ : x − 2y − 6 = 0. (Contrôle : C(4, −1) donne 4 + 2 − 6 = 0, et 1 × (−2) − 1 × (−2) = 0 confirme le parallélisme.)

**3. a)** xB ≠ xC, donc (BC) a une équation réduite y = m'x + p' avec

    m' = (yC − yB) / (xC − xB) = (−1 − 3) / (4 − 2) = −2

B appartient à (BC) : 3 = −2 × 2 + p', donc p' = 7. Ainsi (BC) : y = −2x + 7 (contrôle avec C : −8 + 7 = −1).
Le produit des coefficients directeurs vaut (1/2) × (−2) = −1 : le repère étant orthonormé, les droites (AB) et (BC) sont perpendiculaires.
(Autre méthode : (AB) a pour vecteur normal (1, −2) et (BC), d'équation 2x + y − 7 = 0, a pour vecteur normal (2, 1) ; 1 × 2 + (−2) × 1 = 0.)

**b)** vec(BA)(−4, −2) et vec(BC)(2, −4), donc

    BA = √(16 + 4) = √20 = 2√5,   BC = √(4 + 16) = √20 = 2√5

Le triangle ABC est rectangle en B (question 3. a)) et BA = BC : il est rectangle et isocèle en B.

**c)** ABCD est un parallélogramme ⟺ vec(AD) = vec(BC). Avec D(x, y) : x + 2 = 2 et y − 1 = −4, donc D(0, −3).
Le parallélogramme ABCD a un angle droit en B et deux côtés consécutifs de même longueur (BA = BC) : c'est un carré.
D appartient à Δ : 0 − 2 × (−3) − 6 = 0. C'est normal : dans le carré, (DC) est parallèle à (AB) et passe par C, c'est donc la droite Δ.

**4. a)** Avec (AB) : x − 2y + 4 = 0, a = 1, b = −2, c = 4 :

    d(C, (AB)) = |4 − 2 × (−1) + 4| / √(1 + 4) = 10/√5 = 2√5

On trouve d(C, (AB)) = BC. C'est normal : (BC) est perpendiculaire à (AB) en B, donc B est le projeté orthogonal de C sur (AB), et la distance de C à (AB) est CB.

**b)** Aire du carré : BA² = (2√5)² = 20.

**5. a)** Ω((−2 + 4)/2, (1 − 1)/2), soit Ω(1, 0).
vec(AC)(6, −2) est un vecteur normal à Δ', donc Δ' a une équation de la forme 6x − 2y + c = 0. Ω ∈ Δ' : 6 − 0 + c = 0, donc c = −6.
Δ' : 6x − 2y − 6 = 0, soit 3x − y − 3 = 0.

**b)** Δ' : 3x − y − 3 = 0 et (AB) : x − 2y + 4 = 0. On calcule ab' − a'b = 3 × (−2) − 1 × (−1) = −5 ≠ 0 : les droites ne sont pas parallèles, elles sont sécantes.
De la première équation, y = 3x − 3. En remplaçant : x − 2(3x − 3) + 4 = 0, soit −5x + 10 = 0, donc x = 2 et y = 3.
Le point d'intersection est (2, 3), c'est-à-dire le point B.

**c)** Pour D(0, −3) : 3 × 0 − (−3) − 3 = 0, donc D ∈ Δ'.
Δ' passe par le milieu Ω de [AC] et elle est perpendiculaire à (AC) (son vecteur normal est vec(AC)) : c'est la médiatrice du segment [AC].
Comme B et D appartiennent à Δ', Δ' est la droite (BD) : c'est l'autre diagonale du carré. On retrouve que les diagonales d'un carré sont perpendiculaires et se coupent en leur milieu Ω.

---

## Exercice 2 — Cercle passant par trois points, position d'une droite, tangente

Le plan est muni d'un repère orthonormé (O, i, j). On considère les points

    A(−1, 5),   B(6, 4),   C(5, −3)

1. On cherche des réels a, b et c tels que A, B et C appartiennent à l'ensemble Γ des points M(x, y) vérifiant x² + y² + ax + by + c = 0.
   a) Écrire le système vérifié par a, b et c, puis le résoudre.
   b) Montrer que Γ est un cercle dont on précisera le centre Ω et le rayon R. Vérifier que ΩA = ΩB = ΩC.
2. Préciser la position des points E(−3, −1) et F(1, −3) par rapport au cercle Γ.
3. Soit D la droite d'équation x + 2y − 14 = 0.
   a) Calculer la distance d(Ω, D). En déduire la position relative de D et Γ.
   b) Déterminer les coordonnées des points d'intersection de D et de Γ, puis la longueur de la corde qu'ils déterminent. Donner la valeur exacte, puis une valeur approchée à 0.01 près.
   c) Déterminer les coordonnées du projeté orthogonal H de Ω sur D. Vérifier que H est le milieu de cette corde.
4. Soit T la tangente à Γ en A. Déterminer une équation cartésienne de T, puis vérifier que d(Ω, T) = R.
5. Pour tout réel k, on note Γ_k l'ensemble des points M(x, y) du plan tels que

       x² + y² − 4x − 2y + k = 0

   a) Déterminer l'ensemble Γ_k selon les valeurs de k.
   b) Déterminer k pour que Γ_k soit le cercle de centre Ω tangent à la droite D. Le point F est-il intérieur à ce cercle ?

### Corrigé

**1. a)** On écrit que les coordonnées de chacun des points A, B, C vérifient l'équation :

    A(−1, 5) :  1 + 25 − a + 5b + c = 0    soit   −a + 5b + c = −26
    B(6, 4)  :  36 + 16 + 6a + 4b + c = 0  soit   6a + 4b + c = −52
    C(5, −3) :  25 + 9 + 5a − 3b + c = 0   soit   5a − 3b + c = −34

On élimine c en soustrayant : (2e) − (1re) donne 7a − b = −26 ; (2e) − (3e) donne a + 7b = −18.
De 7a − b = −26 on tire b = 7a + 26 ; alors a + 7(7a + 26) = −18, soit 50a = −200, donc a = −4 et b = −28 + 26 = −2.
Enfin c = −26 + a − 5b = −26 − 4 + 10 = −20. Le système a une seule solution : a = −4, b = −2, c = −20.

**b)** Γ est l'ensemble des points M(x, y) tels que x² + y² − 4x − 2y − 20 = 0. Avec les formes canoniques x² − 4x = (x − 2)² − 4 et y² − 2y = (y − 1)² − 1 :

    M(x, y) ∈ Γ ⟺ (x − 2)² + (y − 1)² = 25

Le repère est orthonormé : Γ est le cercle de centre Ω(2, 1) et de rayon R = 5.
Contrôle : vec(ΩA)(−3, 4), vec(ΩB)(4, 3), vec(ΩC)(3, −4), donc ΩA² = ΩB² = ΩC² = 9 + 16 = 25 et ΩA = ΩB = ΩC = 5.

**2.** On compare ΩM² à R² = 25.

- E(−3, −1) : ΩE² = (−5)² + (−2)² = 29 > 25. E est à l'extérieur de Γ (ΩE = √29 ≈ 5.39).
- F(1, −3) : ΩF² = (−1)² + (−4)² = 17 < 25. F est à l'intérieur de Γ (ΩF = √17 ≈ 4.12).

**3. a)** d(Ω, D) = |2 + 2 × 1 − 14| / √(1² + 2²) = 10/√5 = 2√5 ≈ 4.47.
d(Ω, D) < R = 5, donc la droite D et le cercle Γ sont sécants en deux points.

**b)** M(x, y) ∈ D ⟺ x = 14 − 2y. On remplace dans (x − 2)² + (y − 1)² = 25 :

    (12 − 2y)² + (y − 1)² = 25 ⟺ 144 − 48y + 4y² + y² − 2y + 1 − 25 = 0 ⟺ 5y² − 50y + 120 = 0 ⟺ y² − 10y + 24 = 0

Discriminant : 100 − 96 = 4, donc y = (10 − 2)/2 = 4 ou y = (10 + 2)/2 = 6.

- y = 4 donne x = 14 − 8 = 6 : c'est le point B(6, 4).
- y = 6 donne x = 14 − 12 = 2 : c'est le point G(2, 6).

La corde est le segment [BG] : BG = √((2 − 6)² + (6 − 4)²) = √20 = 2√5 ≈ 4.47.

**c)** Un vecteur normal à D est n(1, 2) ; c'est un vecteur directeur de la perpendiculaire à D passant par Ω. Pour M(x, y), vec(ΩM)(x − 2, y − 1) :

    M sur cette perpendiculaire ⟺ dét(vec(ΩM), n) = 0 ⟺ 2(x − 2) − (y − 1) = 0 ⟺ 2x − y − 3 = 0

H est l'intersection de cette droite et de D : y = 2x − 3, puis x + 2(2x − 3) − 14 = 0, soit 5x = 20. Donc x = 4, y = 5 : H(4, 5).
Contrôle : ΩH = √(2² + 4²) = √20 = 2√5 = d(Ω, D).
Le milieu de [BG] a pour coordonnées ((6 + 2)/2, (4 + 6)/2) = (4, 5) : c'est H. (Dans le triangle isocèle ΩBG, la hauteur issue de Ω est aussi la médiane.)

**4.** La tangente en A est la droite passant par A et perpendiculaire au rayon (ΩA) : vec(ΩA)(−3, 4) est un vecteur normal à T.
T a une équation de la forme −3x + 4y + c = 0 ; A ∈ T donne 3 + 20 + c = 0, donc c = −23.
T : −3x + 4y − 23 = 0, soit 3x − 4y + 23 = 0.

    d(Ω, T) = |3 × 2 − 4 × 1 + 23| / √(9 + 16) = 25/5 = 5 = R

On retrouve que T est tangente à Γ.

**5. a)** x² + y² − 4x − 2y + k = 0 ⟺ (x − 2)² + (y − 1)² = 5 − k.

- Si k < 5 : 5 − k > 0 et Γ_k est le cercle de centre Ω(2, 1) et de rayon √(5 − k).
- Si k = 5 : (x − 2)² + (y − 1)² = 0 ⟺ x = 2 et y = 1, donc Γ_5 = {Ω}.
- Si k > 5 : une somme de carrés ne peut pas être strictement négative, donc Γ_k = ∅.

**b)** Γ_k est un cercle de centre Ω tangent à D si et seulement si k < 5 et son rayon est égal à d(Ω, D) = 2√5 :

    √(5 − k) = 2√5 ⟺ 5 − k = 20 ⟺ k = −15

Γ₋₁₅ est le cercle de centre Ω et de rayon 2√5 ≈ 4.47 ; il touche D au seul point H(4, 5) (contrôle : 16 + 25 − 16 − 10 − 15 = 0).
ΩF² = 17 < 20, donc ΩF < 2√5 : F est intérieur à ce cercle.

---

## Exercice 3 — Une famille de droites et un cercle

Le plan est muni d'un repère orthonormé (O, i, j). Pour tout réel m, on note Δₘ l'ensemble des points M(x, y) tels que

    mx + (m − 1)y − 4m + 1 = 0

On note 𝒞 l'ensemble des points M(x, y) tels que x² + y² − 2x − 4y + 4 = 0.

1. a) Montrer que pour tout réel m, Δₘ est une droite. Donner un vecteur directeur uₘ de Δₘ.
   b) Montrer que toutes les droites Δₘ passent par un même point A dont on donnera les coordonnées.
   c) Déterminer m pour que Δₘ soit parallèle à l'axe des abscisses, puis pour qu'elle soit parallèle à l'axe des ordonnées. Donner alors son équation.
   d) Soit D la droite d'équation x − y = 0. Déterminer m pour que Δₘ soit parallèle à D. Existe-t-il un réel m tel que Δₘ soit perpendiculaire à D ? En déduire que la droite d'équation x + y − 4 = 0 passe par A mais n'est aucune des droites Δₘ.
2. a) Montrer que 𝒞 est un cercle dont on précisera le centre I et le rayon R.
   b) Préciser la position du point A par rapport à 𝒞.
   c) Déterminer m pour que Δₘ passe par I. Quelle est alors la longueur de la corde découpée par Δₘ sur 𝒞 ?
3. a) Montrer que pour tout réel m, 2m² − 2m + 1 > 0, puis que

       d(I, Δₘ) = |m + 1| / √(2m² − 2m + 1)

   b) Discuter, suivant les valeurs de m, la position relative de Δₘ et 𝒞.
   c) En déduire les équations des deux tangentes à 𝒞 passant par A, et les coordonnées de leurs points de contact T₁ et T₂.
   d) Calculer AT₁ et AT₂. Vérifier que IA² = R² + AT₁².

### Corrigé

**1. a)** L'équation est de la forme ax + by + c = 0 avec a = m et b = m − 1. On ne peut pas avoir à la fois m = 0 et m − 1 = 0, donc (a, b) ≠ (0, 0) : Δₘ est une droite.
Un vecteur directeur est uₘ(−b, a) = uₘ(1 − m, m).

**b)** Pour tout réel m, l'équation s'écrit m(x + y − 4) + (1 − y) = 0.
Si x + y − 4 = 0 et 1 − y = 0, c'est-à-dire y = 1 et x = 3, l'égalité est vraie pour tout m. Le point A(3, 1) appartient donc à toutes les droites Δₘ.
(Contrôle : 3m + (m − 1) − 4m + 1 = 0.)

**c)** Δₘ est parallèle à l'axe des abscisses ⟺ le coefficient de x est nul ⟺ m = 0. Δ₀ : −y + 1 = 0, soit y = 1.
Δₘ est parallèle à l'axe des ordonnées ⟺ le coefficient de y est nul ⟺ m = 1. Δ₁ : x − 3 = 0, soit x = 3.

**d)** v(1, 1) est un vecteur directeur de D.
Δₘ ∥ D ⟺ dét(uₘ, v) = 0 ⟺ (1 − m) × 1 − m × 1 = 0 ⟺ 1 − 2m = 0 ⟺ m = 1/2. Alors Δ_{1/2} : (1/2)x − (1/2)y − 1 = 0, soit x − y − 2 = 0.
Δₘ ⟂ D ⟺ uₘ et v sont orthogonaux ⟺ (1 − m) × 1 + m × 1 = 0 ⟺ 1 = 0 : impossible. Aucune droite Δₘ n'est perpendiculaire à D.
La droite d'équation x + y − 4 = 0 passe par A (3 + 1 − 4 = 0) ; elle a pour vecteur directeur w(−1, 1), et (−1) × 1 + 1 × 1 = 0 : elle est perpendiculaire à D. Ce n'est donc aucune des droites Δₘ.

**2. a)** x² − 2x = (x − 1)² − 1 et y² − 4y = (y − 2)² − 4, donc

    M(x, y) ∈ 𝒞 ⟺ (x − 1)² + (y − 2)² − 1 − 4 + 4 = 0 ⟺ (x − 1)² + (y − 2)² = 1

𝒞 est le cercle de centre I(1, 2) et de rayon R = 1.

**b)** IA² = (3 − 1)² + (1 − 2)² = 5 > 1 = R² : A est à l'extérieur de 𝒞.

**c)** I ∈ Δₘ ⟺ m × 1 + (m − 1) × 2 − 4m + 1 = 0 ⟺ −m − 1 = 0 ⟺ m = −1.
Δ₋₁ : −x − 2y + 5 = 0, soit x + 2y − 5 = 0. Elle passe par le centre : la corde est un diamètre, de longueur 2R = 2.

**3. a)** 2m² − 2m + 1 = m² + (m − 1)², somme de deux carrés qui ne sont pas nuls en même temps : elle est strictement positive.

    d(I, Δₘ) = |m × 1 + (m − 1) × 2 − 4m + 1| / √(m² + (m − 1)²) = |−m − 1| / √(2m² − 2m + 1) = |m + 1| / √(2m² − 2m + 1)

**b)** Les deux membres étant positifs :

    d(I, Δₘ) < 1 ⟺ (m + 1)² < 2m² − 2m + 1 ⟺ 0 < m² − 4m ⟺ m(m − 4) > 0

De même d(I, Δₘ) = 1 ⟺ m(m − 4) = 0, et d(I, Δₘ) > 1 ⟺ m(m − 4) < 0. Donc :

- si m < 0 ou m > 4 : Δₘ et 𝒞 sont sécants (deux points communs) ;
- si m = 0 ou m = 4 : Δₘ est tangente à 𝒞 ;
- si 0 < m < 4 : Δₘ et 𝒞 n'ont aucun point commun.

**c)** Une tangente à 𝒞 passant par A est une droite passant par A ; ce n'est pas la droite x + y − 4 = 0, qui n'est pas tangente à 𝒞 : elle est à la distance |1 + 2 − 4|/√2 = √2/2 < 1 de I. On vérifie que toute autre droite passant par A est une Δₘ : une droite passant par A et de vecteur directeur (p, q) avec p + q ≠ 0 est Δₘ pour m = q/(p + q), puisque uₘ(1 − m, m) est alors colinéaire à (p, q).
Les tangentes passant par A sont donc Δ₀ et Δ₄ :

    Δ₀ : y = 1          Δ₄ : 4x + 3y − 15 = 0

Point de contact T₁ de Δ₀ : le projeté orthogonal de I(1, 2) sur la droite y = 1, soit T₁(1, 1).
Point de contact T₂ de Δ₄ : la perpendiculaire à Δ₄ passant par I a pour vecteur directeur n(4, 3) ; ses points sont (1 + 4t, 2 + 3t). On remplace : 4(1 + 4t) + 3(2 + 3t) − 15 = 0 ⟺ 25t − 5 = 0 ⟺ t = 1/5. Donc T₂(9/5, 13/5).
(Contrôles : (1 − 1)² + (1 − 2)² = 1 et (4/5)² + (3/5)² = 1 : T₁ et T₂ sont sur 𝒞.)

**d)** AT₁ = √((3 − 1)² + 0²) = 2 et AT₂ = √((3 − 9/5)² + (1 − 13/5)²) = √(36/25 + 64/25) = √4 = 2.
R² + AT₁² = 1 + 4 = 5 = IA² : le triangle IT₁A est rectangle en T₁ (la tangente est perpendiculaire au rayon).
