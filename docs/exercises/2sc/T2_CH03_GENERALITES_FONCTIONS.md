# 2ème Sciences — Tome 2, Chapitre 3 : Généralités sur les fonctions

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2005, p. 21 (activités sur les fonctions) : ensemble de définition, image d'un réel, sens de variation ; lecture graphique de l'ensemble de définition, de la parité, du sens de variation, des extrema, des coordonnées d'un point, de la position relative de deux courbes ; problèmes d'optimisation.
- Manuel CNP (tome 2, chapitre 3, p. 32–47) : courbe représentative (M(x, y) ∈ 𝒞 ⟺ x ∈ E et y = f(x)), maximum et minimum sur un intervalle, fonction croissante / décroissante / constante sur un intervalle (définition avec a ≤ b ⟹ f(a) ≤ f(b), au sens large), fonction paire / impaire et symétrie de la courbe dans un repère orthogonal. Le manuel ne parle pas de majorant ni de minorant : les corrigés n'utilisent que maximum et minimum. « Tableau de variation » désigne simplement le tableau qui résume les variations.
- Outils autorisés : ce chapitre, les chapitres 1–2 du tome 2 (suites), le tome 1 (forme canonique, discriminant, signe d'un trinôme) et la 1ère année (Pythagore, fonctions affines, comparaison de racines carrées). Pas de limites, pas de dérivées : le sens de variation se lit sur le signe de f(a) − f(b).
- Notation : 𝒞_f est la courbe de f ; AB est une longueur.
- Toutes les valeurs sont vérifiées par `check_t2_ch03.py` (calcul exact en fractions).
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (problème du carré, raccourci aux questions 1 à 3. a) : expression, sens de variation, minimum) ; exercice 3 = hard (nouveau : courbes de f(|x|) et de |f| à partir de 𝒞_f, nombre de solutions de g(x) = m, comme dans les devoirs).
- Sources suivies : `docs/content/sources/2s-sc.md`, chapitre 12 ; devoirs DC5-08, DC6-14, DS2-14, DS2-16, DS3-13a, DS3-14 (identifiants de ce fichier).

---

## Exercice 1 — Image, antécédent, parité, sens de variation, extremums

Le plan est muni d'un repère orthonormé (O, i, j). Soit f la fonction définie par

    f(x) = (x² − 1) / (x² + 1)

On note 𝒞 sa courbe représentative.

1. a) Justifier que f est définie sur ℝ.
   b) Calculer f(0), f(2) et f(√3).
   c) Les points A(−2, 3/5), B(1/2, −3/5) et C(3, 9/10) appartiennent-ils à 𝒞 ?
2. Déterminer les antécédents éventuels par f de chacun des réels 0, 1/2, 1 et −1.
3. Montrer que f est paire. Que peut-on en déduire pour 𝒞 ?
4. a) Montrer que pour tout réel x :

       f(x) = 1 − 2 / (x² + 1)

   b) Montrer que pour tous réels a et b :

       f(a) − f(b) = 2(a − b)(a + b) / ((a² + 1)(b² + 1))

   c) En déduire que f est croissante sur [0, +∞[ et décroissante sur ]−∞, 0]. Résumer les variations de f dans un tableau.
5. a) Montrer que −1 est le minimum de f sur ℝ. En quel réel est-il atteint ?
   b) Montrer que f(x) < 1 pour tout réel x. La fonction f admet-elle un maximum sur ℝ ? Justifier. (On pourra raisonner par l'absurde : si f admettait un maximum en un réel a, comparer f(|a| + 1) et f(|a|) à l'aide de 4. b).)
   c) Déterminer le maximum et le minimum de f sur l'intervalle [−2, 3].
6. a) Résoudre dans ℝ l'inéquation f(x) ≤ 3/5.
   b) Interpréter graphiquement le résultat à l'aide de la droite d'équation y = 3/5.

### Corrigé

**1. a)** Pour tout réel x, x² ≥ 0 donc x² + 1 ≥ 1 > 0 : le dénominateur ne s'annule jamais. f est définie sur ℝ.

**b)** f(0) = (0 − 1) / (0 + 1) = −1 ; f(2) = (4 − 1) / (4 + 1) = 3/5 ; f(√3) = (3 − 1) / (3 + 1) = 2/4 = 1/2.

**c)** M(x, y) ∈ 𝒞 ⟺ y = f(x).

- f(−2) = (4 − 1) / (4 + 1) = 3/5 : A appartient à 𝒞.
- f(1/2) = (1/4 − 1) / (1/4 + 1) = (−3/4) / (5/4) = −3/5 : B appartient à 𝒞.
- f(3) = (9 − 1) / (9 + 1) = 8/10 = 4/5 et 4/5 ≠ 9/10 : C n'appartient pas à 𝒞.

**2.** Soit k un réel. Comme x² + 1 > 0 :

    f(x) = k ⟺ x² − 1 = k(x² + 1) ⟺ (1 − k) x² = 1 + k

- k = 0 : x² = 1 ⟺ x = −1 ou x = 1. Les antécédents de 0 sont −1 et 1.
- k = 1/2 : (1/2) x² = 3/2 ⟺ x² = 3 ⟺ x = −√3 ou x = √3. Les antécédents de 1/2 sont −√3 et √3.
- k = 1 : l'égalité devient 0 × x² = 2, ce qui est impossible. Le réel 1 n'a pas d'antécédent.
- k = −1 : 2x² = 0 ⟺ x = 0. Le seul antécédent de −1 est 0.

**3.** D_f = ℝ : pour tout réel x, −x est aussi un réel. De plus

    f(−x) = ((−x)² − 1) / ((−x)² + 1) = (x² − 1) / (x² + 1) = f(x)

f est paire. Le repère étant orthonormé (donc orthogonal), 𝒞 est symétrique par rapport à l'axe des ordonnées.

**4. a)** 1 − 2 / (x² + 1) = (x² + 1 − 2) / (x² + 1) = (x² − 1) / (x² + 1) = f(x).

**b)** D'après a) :

    f(a) − f(b) = 2/(b² + 1) − 2/(a² + 1) = 2[(a² + 1) − (b² + 1)] / ((a² + 1)(b² + 1)) = 2(a² − b²) / ((a² + 1)(b² + 1))

et a² − b² = (a − b)(a + b).

**c)** Le dénominateur (a² + 1)(b² + 1) est strictement positif, donc f(a) − f(b) a le signe de (a − b)(a + b).

- Si 0 ≤ a ≤ b : a − b ≤ 0 et a + b ≥ 0, donc f(a) − f(b) ≤ 0, soit f(a) ≤ f(b). f est croissante sur [0, +∞[.
- Si a ≤ b ≤ 0 : a − b ≤ 0 et a + b ≤ 0, donc f(a) − f(b) ≥ 0, soit f(a) ≥ f(b). f est décroissante sur ]−∞, 0].

    x     | −∞              0              +∞
    f(x)  |        ↘       −1       ↗

**5. a)** Pour tout réel x :

    f(x) − (−1) = (x² − 1 + x² + 1) / (x² + 1) = 2x² / (x² + 1) ≥ 0

donc f(x) ≥ −1 = f(0). Le minimum de f sur ℝ est −1, atteint en 0 seulement (2x² = 0 ⟺ x = 0).

**b)** D'après 4. a), 1 − f(x) = 2 / (x² + 1) > 0, donc f(x) < 1 pour tout réel x.
f n'admet pas de maximum sur ℝ. Supposons que f admette un maximum en un réel a, c'est-à-dire f(x) ≤ f(a) pour tout réel x. Posons b = |a| + 1. D'après 4. b), avec b − |a| = 1 et b + |a| = 2|a| + 1 :

    f(b) − f(|a|) = 2 × 1 × (2|a| + 1) / ((b² + 1)(|a|² + 1)) > 0

Or f(|a|) = f(a) (si a < 0, c'est la parité). Donc f(b) > f(a) : c'est absurde. La valeur 1 n'est jamais atteinte et f n'a pas de maximum.

**c)** Sur [−2, 0], f est décroissante : pour −2 ≤ x ≤ 0, f(0) ≤ f(x) ≤ f(−2), soit −1 ≤ f(x) ≤ 3/5.
Sur [0, 3], f est croissante : pour 0 ≤ x ≤ 3, f(0) ≤ f(x) ≤ f(3), soit −1 ≤ f(x) ≤ 4/5.
Comme 3/5 < 4/5, on a −1 ≤ f(x) ≤ 4/5 pour tout x de [−2, 3], avec f(0) = −1 et f(3) = 4/5.
Sur [−2, 3], le minimum de f est −1 (atteint en 0) et le maximum est 4/5 (atteint en 3).

**6. a)** Comme x² + 1 > 0, on peut multiplier les deux membres par 5(x² + 1) sans changer le sens :

    f(x) ≤ 3/5 ⟺ 5(x² − 1) ≤ 3(x² + 1) ⟺ 2x² ≤ 8 ⟺ x² ≤ 4 ⟺ −2 ≤ x ≤ 2

S = [−2, 2].

**b)** La droite d'équation y = 3/5 coupe 𝒞 aux points A(−2, 3/5) et A'(2, 3/5) (A' est le symétrique de A par rapport à l'axe des ordonnées). Les points de 𝒞 situés sur ou sous cette droite sont exactement ceux dont l'abscisse appartient à [−2, 2].

---

## Exercice 2 — Un carré dans un carré

ABCD est un carré de côté 6 cm. Pour un réel x de [0, 6], on place :

- M sur [AB] tel que AM = x ;
- N sur [BC] tel que BN = x ;
- P sur [CD] tel que CP = x ;
- Q sur [DA] tel que DQ = x.

On admet que MNPQ est un carré (pour x = 0 et x = 6, c'est le carré ABCD lui-même). On note S(x) l'aire du carré MNPQ et T(x) la somme des aires des quatre triangles AMQ, BNM, CPN et DQP, en cm².

1. a) Exprimer AQ en fonction de x, puis montrer que S(x) = 2x² − 12x + 36.
   b) Montrer que T(x) = 12x − 2x². Vérifier que S(x) + T(x) = 36 et expliquer ce résultat.
2. a) Montrer que pour tous réels a et b :

       S(a) − S(b) = 2(a − b)(a + b − 6)

   b) En déduire le sens de variation de S sur [0, 3] et sur [3, 6]. Résumer les variations de S dans un tableau.
3. a) Montrer que pour tout réel x, S(x) − 18 = 2(x − 3)². En déduire le minimum de S sur [0, 6]. Quelle est alors la position des points M, N, P et Q ? Comparer l'aire de MNPQ à celle de ABCD.

### Corrigé

**1. a)** Q appartient à [DA], donc AQ = AD − DQ = 6 − x.
Le triangle AMQ est rectangle en A (angle du carré). D'après le théorème de Pythagore :

    MQ² = AM² + AQ² = x² + (6 − x)² = x² + 36 − 12x + x² = 2x² − 12x + 36

L'aire du carré MNPQ de côté MQ est S(x) = MQ² = 2x² − 12x + 36.

**b)** De même BM = 6 − x, CN = 6 − x et DP = 6 − x. Chacun des quatre triangles est rectangle (en A, B, C, D) et a deux côtés de l'angle droit de longueurs x et 6 − x : son aire est x(6 − x)/2. Donc

    T(x) = 4 × x(6 − x)/2 = 2x(6 − x) = 12x − 2x²

S(x) + T(x) = 2x² − 12x + 36 + 12x − 2x² = 36 : le carré ABCD (d'aire 6² = 36) est exactement partagé en le carré MNPQ et les quatre triangles.

**2. a)** S(a) − S(b) = 2(a² − b²) − 12(a − b) = 2(a − b)(a + b) − 12(a − b) = 2(a − b)(a + b − 6).

**b)**

- Si 0 ≤ a ≤ b ≤ 3 : a − b ≤ 0 et a + b ≤ 6, soit a + b − 6 ≤ 0. Donc S(a) − S(b) ≥ 0, soit S(a) ≥ S(b) : S est décroissante sur [0, 3].
- Si 3 ≤ a ≤ b ≤ 6 : a − b ≤ 0 et a + b ≥ 6, soit a + b − 6 ≥ 0. Donc S(a) − S(b) ≤ 0, soit S(a) ≤ S(b) : S est croissante sur [3, 6].

Avec S(0) = 36, S(3) = 18 − 36 + 36 = 18 et S(6) = 72 − 72 + 36 = 36 :

    x     | 0               3               6
    S(x)  | 36      ↘       18      ↗       36

**3. a)** 2(x − 3)² + 18 = 2(x² − 6x + 9) + 18 = 2x² − 12x + 36 = S(x).
Donc S(x) − 18 = 2(x − 3)² ≥ 0, soit S(x) ≥ 18 = S(3), avec égalité seulement pour x = 3.
Le minimum de S sur [0, 6] est 18 cm², atteint pour x = 3. Alors AM = BN = CP = DQ = 3 : M, N, P et Q sont les milieux des côtés [AB], [BC], [CD] et [DA]. L'aire de MNPQ est 18 = 36/2 : c'est la moitié de l'aire de ABCD.

---

## Exercice 3 — Courbes de f(|x|) et de |f(x)|

Le plan est muni d'un repère orthonormé (O, i, j). Soit f la fonction définie sur ℝ par

    f(x) = x² − 4x + 3

et 𝒞_f sa courbe représentative.

1. a) Vérifier que pour tout réel x, f(x) = (x − 2)² − 1.
   b) Montrer que pour tous réels a et b : f(a) − f(b) = (a − b)(a + b − 4). En déduire le sens de variation de f sur ]−∞, 2] et sur [2, +∞[, puis dresser son tableau de variation.
   c) Résoudre dans ℝ les équations f(x) = 0 et f(x) = 3. Tracer 𝒞_f.
2. Soit g la fonction définie sur ℝ par g(x) = x² − 4|x| + 3, et 𝒞_g sa courbe.
   a) Montrer que g est paire.
   b) Vérifier que g(x) = f(x) pour tout x ≥ 0. Expliquer comment construire 𝒞_g à partir de 𝒞_f, puis tracer 𝒞_g.
   c) Dresser le tableau de variation de g sur ℝ.
   d) Discuter, suivant les valeurs du réel m, le nombre de solutions dans ℝ de l'équation g(x) = m.
3. Soit h la fonction définie sur ℝ par h(x) = |f(x)|, et 𝒞_h sa courbe.
   a) Étudier le signe de f(x). En déduire h(x) en fonction de f(x) suivant les valeurs de x, puis expliquer comment construire 𝒞_h à partir de 𝒞_f.
   b) Dresser le tableau de variation de h sur ℝ.
   c) Résoudre dans ℝ l'équation h(x) = 1.
   d) Discuter, suivant les valeurs du réel m, le nombre de solutions dans ℝ de l'équation h(x) = m.
   e) La fonction h est-elle paire ? Justifier.

### Corrigé

**1. a)** (x − 2)² − 1 = x² − 4x + 4 − 1 = x² − 4x + 3 = f(x).

**b)** f(a) − f(b) = (a² − b²) − 4(a − b) = (a − b)(a + b) − 4(a − b) = (a − b)(a + b − 4).

- Si a ≤ b ≤ 2 : a − b ≤ 0 et a + b − 4 ≤ 0, donc f(a) − f(b) ≥ 0 : f est décroissante sur ]−∞, 2].
- Si 2 ≤ a ≤ b : a − b ≤ 0 et a + b − 4 ≥ 0, donc f(a) − f(b) ≤ 0 : f est croissante sur [2, +∞[.

f(2) = −1 :

    x     | −∞              2               +∞
    f(x)  |         ↘       −1      ↗

**c)** f(x) = 0 ⟺ (x − 2)² = 1 ⟺ x − 2 = 1 ou x − 2 = −1 ⟺ x = 3 ou x = 1.
f(x) = 3 ⟺ x² − 4x = 0 ⟺ x(x − 4) = 0 ⟺ x = 0 ou x = 4.
𝒞_f est la parabole de sommet S(2, −1), qui coupe l'axe des abscisses en (1, 0) et (3, 0) et passe par (0, 3) et (4, 3).

**2. a)** Pour tout réel x, −x ∈ ℝ et |−x| = |x|, donc g(−x) = (−x)² − 4|−x| + 3 = x² − 4|x| + 3 = g(x) : g est paire.

**b)** Si x ≥ 0, |x| = x, donc g(x) = x² − 4x + 3 = f(x).
Construction : on garde la partie de 𝒞_f située dans le demi-plan x ≥ 0, puis on la complète par sa symétrique par rapport à l'axe des ordonnées (g est paire, 𝒞_g est symétrique par rapport à cet axe).

**c)** Sur [0, 2], g = f est décroissante ; sur [2, +∞[, g = f est croissante. Par symétrie (g paire), g est croissante sur [−2, 0] et décroissante sur ]−∞, −2]. g(0) = 3 et g(−2) = g(2) = −1 :

    x     | −∞         −2           0           2          +∞
    g(x)  |      ↘     −1     ↗     3     ↘     −1    ↗

**d)** Les solutions de g(x) = m sont les abscisses des points d'intersection de 𝒞_g avec la droite d'équation y = m. D'après le tableau (et f(x) = m ⟺ (x − 2)² = 1 + m) :

- si m < −1 : aucune solution ;
- si m = −1 : deux solutions, −2 et 2 ;
- si −1 < m < 3 : quatre solutions (deux dans ]0, +∞[ et leurs opposées) ;
- si m = 3 : trois solutions, −4, 0 et 4 ;
- si m > 3 : deux solutions (une positive, 2 + √(1 + m), et son opposée).

**3. a)** f(x) = (x − 1)(x − 3) est un trinôme de racines 1 et 3, du signe de son coefficient 1 > 0 à l'extérieur des racines : f(x) ≥ 0 si x ∈ ]−∞, 1] ∪ [3, +∞[, et f(x) ≤ 0 si x ∈ [1, 3]. Donc

- h(x) = f(x) si x ∈ ]−∞, 1] ∪ [3, +∞[ ;
- h(x) = −f(x) si x ∈ [1, 3].

Construction : on garde les parties de 𝒞_f situées au-dessus de l'axe des abscisses, et on remplace la partie située en dessous (pour x ∈ [1, 3]) par sa symétrique par rapport à l'axe des abscisses.

**b)** Sur ]−∞, 1], h = f est décroissante ; sur [1, 2], h = −f est croissante (f y est décroissante) ; sur [2, 3], h = −f est décroissante ; sur [3, +∞[, h = f est croissante. h(1) = h(3) = 0 et h(2) = 1 :

    x     | −∞          1           2           3          +∞
    h(x)  |       ↘     0     ↗     1     ↘     0     ↗

**c)** h(x) = 1 ⟺ f(x) = 1 ou f(x) = −1.
f(x) = 1 ⟺ (x − 2)² = 2 ⟺ x = 2 − √2 ou x = 2 + √2.
f(x) = −1 ⟺ (x − 2)² = 0 ⟺ x = 2.
L'ensemble des solutions est {2 − √2, 2, 2 + √2}.

**d)** Lecture du tableau (intersection de 𝒞_h avec la droite y = m) :

- si m < 0 : aucune solution ;
- si m = 0 : deux solutions, 1 et 3 ;
- si 0 < m < 1 : quatre solutions ;
- si m = 1 : trois solutions (question c)) ;
- si m > 1 : deux solutions.

**e)** h(−1) = |1 + 4 + 3| = 8 et h(1) = 0 : h(−1) ≠ h(1), donc h n'est pas paire.
