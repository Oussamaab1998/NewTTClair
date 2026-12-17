# 2ème année — Géométrie analytique

- Programme commun aux sections Sciences et Technologies de l’informatique, tome 2, chapitre 6. Exercice original de niveau devoir, en complément des exercices 1 à 3 de `docs/exercises/2sc/T2_CH06_GEOMETRIE_ANALYTIQUE.md`.
- Outils disponibles en 2ème année — milieu, distance, équation d’un cercle, équation cartésienne d’une droite, vecteurs directeurs et normaux, critère d’orthogonalité en repère orthonormé, angle inscrit dans un demi-cercle. Ne pas introduire le produit scalaire de 3ème année.
- Les coordonnées du centre, les équations, les incidences et les longueurs sont vérifiées dans `check_cercle.py`. Relecture par un professeur en attente (`reviewed: false`).

## Exercice 4 — Un diamètre, une médiatrice et une tangente

Dans le plan muni d’un repère orthonormé (O, i, j), on donne les points A(−1, −3) et B(5, 5). On note I le milieu de [AB] et Γ le cercle de diamètre [AB].

1. a) Déterminer les coordonnées de I. Calculer AB et en déduire le rayon de Γ.
   b) Écrire une équation de Γ faisant apparaître son centre et son rayon, puis la développer.
2. On considère le point C(−2, 4).
   a) Montrer que C appartient à Γ. En déduire que le triangle ACB est rectangle en C.
   b) Déterminer les composantes de vec(IC), puis une équation cartésienne de la droite (IC).
   c) Montrer que (IC) est la médiatrice de [AB]. Que peut-on en déduire pour les longueurs CA et CB ?
3. On note T la tangente à Γ en C.
   a) Déterminer une équation cartésienne de T.
   b) Vérifier que E(1, 8) appartient à T. Préciser la position de E par rapport à Γ.
   c) Calculer CE. Préciser la nature du triangle ICE en justifiant la réponse.

### Corrigé

**1. a)** Le milieu I a pour coordonnées ((−1 + 5)/2, (−3 + 5)/2), soit I(2, 1). On a AB² = 6² + 8² = 100, donc AB = 10. Le rayon IA vaut AB/2 = 5.

**b)** Pour M(x, y), M ∈ Γ équivaut à IM² = 25, soit (x − 2)² + (y − 1)² = 25. En développant et en regroupant les termes, on obtient x² + y² − 4x − 2y − 20 = 0.

**2. a)** IC² = (−2 − 2)² + (4 − 1)² = 16 + 9 = 25. Ainsi IC = 5 et C ∈ Γ. Comme C est distinct de A et de B et que [AB] est un diamètre de Γ, l’angle ACB est droit.

**b)** On a vec(IC)(−4, 3). Le point M(x, y) appartient à (IC) si et seulement si −4(y − 1) − 3(x − 2) = 0. Après simplification, une équation de (IC) est 3x + 4y − 10 = 0.

**c)** On a vec(AB)(6, 8). Comme (−4) × 6 + 3 × 8 = 0, les droites (IC) et (AB) sont perpendiculaires. De plus, I est le milieu de [AB]. Ainsi (IC) est la médiatrice de [AB]. Puisque C appartient à cette droite, CA = CB.

**3. a)** La tangente en C est perpendiculaire au rayon [IC]. Elle admet donc vec(IC)(−4, 3) pour vecteur normal et passe par C(−2, 4). Son équation est −4(x + 2) + 3(y − 4) = 0, soit −4x + 3y − 20 = 0.

**b)** Pour E, −4 × 1 + 3 × 8 − 20 = 0, donc E ∈ T. On a IE² = (1 − 2)² + (8 − 1)² = 50, d’où IE = 5√2 > 5. Le point E est extérieur à Γ.

**c)** CE² = (1 + 2)² + (8 − 4)² = 25, donc CE = 5 = CI. Puisque (CE) est la tangente en C, (CE) est perpendiculaire à (IC). Le triangle ICE est rectangle et isocèle en C.
