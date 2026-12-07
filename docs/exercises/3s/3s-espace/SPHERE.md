# 3ème Maths — Équation d'une sphère

- reviewed: false (à faire relire par un professeur de mathématiques)
- Créneau (A4, unité `3s-espace`) : `3s-m.droites-plans-sphere`, exercice « hard » propre aux Maths (SHARING.md : la sphère est OWN en Maths ; elle n'est dans aucun devoir Sc. exp.). Les exercices « basic » et « devoir » de ce créneau sont partagés et se trouvent dans `docs/exercises/3se/T2_CH07_DROITES_ET_PLANS.md` (exercices 3 et 1).
- Programme 2006, Maths p. 13–14 : équation cartésienne d'une sphère ; intersection d'une sphère et d'un plan.
- Sources suivies (`docs/content/sources/3s-m.md`, « dpl ») : la famille S_m (« pour quelles valeurs de m est-ce une sphère ? », « S_m ∩ P est un cercle : centre et rayon ») 3/4 ; deux sphères tangentes à un plan 1/4 (sg:395, dv:29f3a47b, sg:409, dv:c5078e72). **Chapitre mince** : 4 copies de devoirs de synthèse 3 (2010 à 2020).
- Outils autorisés : repère orthonormé, distance de deux points, produit scalaire, équation cartésienne d'un plan, représentation paramétrique d'une droite, sphère de centre Ω et de rayon R : ΩM = R ; position d'une sphère et d'un plan selon la distance d du centre au plan (d < R : un cercle ; d = R : un point, le plan est tangent ; d > R : vide).
- Notation : vec(AB) désigne le vecteur AB ; Ω_m, R_m désignent le centre et le rayon de S_m.
- Toutes les valeurs sont vérifiées par `check_sphere.py` (calcul exact en fractions).

---

## Exercice 1 — Une famille de sphères

L'espace est muni d'un repère orthonormé (O, i, j, k). Pour tout réel m, on note S_m l'ensemble des points M(x, y, z) tels que

    x² + y² + z² − 2(m + 1)x + 2my − 2z + 3m + 2 = 0

1. a) Montrer que M(x, y, z) ∈ S_m ⟺ (x − m − 1)² + (y + m)² + (z − 1)² = 2m² − m.
   b) Déterminer l'ensemble des réels m pour lesquels S_m est une sphère. Préciser alors son centre Ω_m et son rayon R_m.
   c) Que sont S₀ et S_{1/2} ? Et S_m lorsque 0 < m < 1/2 ?
2. Montrer que, lorsque m décrit ]−∞, 0[ ∪ ]1/2, +∞[, le centre Ω_m reste sur une droite Δ dont on donnera une représentation paramétrique. Quelle partie de Δ décrit-il ?
3. On note P le plan d'équation z = 0.
   a) Montrer que la distance de Ω_m au plan P est égale à 1.
   b) Déterminer les valeurs de m pour lesquelles S_m coupe P suivant un cercle. Préciser le centre et le rayon de ce cercle, puis les donner pour m = 2.
   c) Déterminer les valeurs de m pour lesquelles le plan P est tangent à S_m, et le point de contact dans chaque cas.
4. Déterminer m pour que la sphère S_m passe par l'origine O. Donner alors son centre et son rayon.

### Corrigé

**1. a)** On complète les carrés :

    x² − 2(m + 1)x = (x − m − 1)² − (m + 1)²
    y² + 2my = (y + m)² − m²
    z² − 2z = (z − 1)² − 1

L'équation de S_m s'écrit donc (x − m − 1)² + (y + m)² + (z − 1)² − (m + 1)² − m² − 1 + 3m + 2 = 0, et

    (m + 1)² + m² + 1 − 3m − 2 = m² + 2m + 1 + m² + 1 − 3m − 2 = 2m² − m

Donc M ∈ S_m ⟺ (x − m − 1)² + (y + m)² + (z − 1)² = 2m² − m.

**b)** Soit Ω_m(m + 1, −m, 1). Le membre de gauche est Ω_mM². S_m est une sphère si et seulement si 2m² − m > 0.
2m² − m = m(2m − 1) est un trinôme de racines 0 et 1/2, positif à l'extérieur des racines : S_m est une sphère ⟺ m ∈ ]−∞, 0[ ∪ ]1/2, +∞[.
Son centre est Ω_m(m + 1, −m, 1) et son rayon R_m = √(2m² − m).

**c)** Pour m = 0 et m = 1/2, 2m² − m = 0 : S_m est réduit à un point, son « centre » : S₀ = {(1, 0, 1)} et S_{1/2} = {(3/2, −1/2, 1)}.
Pour 0 < m < 1/2, 2m² − m < 0 : aucun point ne vérifie l'équation, S_m est vide.

**2.** Ω_m a pour coordonnées x = 1 + m, y = −m, z = 1. Lorsque m décrit ℝ, ces égalités sont une représentation paramétrique de la droite Δ passant par Ω₀(1, 0, 1) et de vecteur directeur u(1, −1, 0) :

    x = 1 + m
    y = −m          (m ∈ ℝ)
    z = 1

Pour m ∈ ]−∞, 0[ ∪ ]1/2, +∞[, Ω_m décrit la droite Δ privée des points de paramètre m ∈ [0, 1/2], c'est-à-dire Δ privée du segment [Ω₀Ω_{1/2}], avec Ω₀(1, 0, 1) et Ω_{1/2}(3/2, −1/2, 1).

**3. a)** Le vecteur k(0, 0, 1) est normal au plan P (il est orthogonal à i et à j, qui dirigent P). Le projeté orthogonal de Ω_m sur P est donc le point H_m(m + 1, −m, 0) : il est dans P et vec(H_mΩ_m)(0, 0, 1) est colinéaire à k.
La distance de Ω_m à P est d = H_mΩ_m = 1.

**b)** S_m (une sphère) coupe P suivant un cercle ⟺ d < R_m ⟺ 1 < √(2m² − m) ⟺ 2m² − m − 1 > 0 (les deux membres sont positifs).
2m² − m − 1 = (2m + 1)(m − 1), de racines −1/2 et 1. Donc S_m ∩ P est un cercle ⟺ m < −1/2 ou m > 1. (Ces valeurs vérifient bien 2m² − m > 0.)
Pour un point M(x, y, 0) de P, l'équation de S_m devient (x − m − 1)² + (y + m)² + 1 = 2m² − m, soit H_mM² = 2m² − m − 1 (avec H_m(m + 1, −m, 0)). Le cercle a donc pour centre le projeté H_m et pour rayon r = √(2m² − m − 1) = √(R_m² − d²) (Pythagore dans le triangle Ω_mH_mM, rectangle en H_m).
Pour m = 2 : centre H₂(3, −2, 0), rayon √(8 − 2 − 1) = √5.

**c)** P est tangent à S_m ⟺ d = R_m ⟺ 2m² − m = 1 ⟺ (2m + 1)(m − 1) = 0 ⟺ m = −1/2 ou m = 1. Le point de contact est le projeté H_m du centre :

- m = −1/2 : Ω(1/2, 1/2, 1), R = 1, point de contact (1/2, 1/2, 0) ;
- m = 1 : Ω(2, −1, 1), R = 1, point de contact (2, −1, 0).

**4.** O ∈ S_m ⟺ 0 + 0 + 0 − 0 + 0 − 0 + 3m + 2 = 0 ⟺ m = −2/3.
−2/3 < 0, donc S_{−2/3} est bien une sphère : centre Ω(1/3, 2/3, 1), rayon √(2 × 4/9 + 2/3) = √(14/9) = √14 / 3.
Contrôle : ΩO² = 1/9 + 4/9 + 1 = 14/9.
