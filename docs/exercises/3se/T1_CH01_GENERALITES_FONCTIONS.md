# 3ème Sc. exp. — Tome 1, Chapitre 1 : Généralités sur les fonctions

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2006, p. 17 : ensemble de définition, variations, parité, restriction, majorant / minorant, fonction √f, opérations, fonctions affines par intervalles. Manuel CNP : partie entière E(x).
- Toutes les valeurs sont vérifiées par `check_t1_ch1_ch2.py` (calcul exact en fractions).
- Outils autorisés : ceux du chapitre (pas de limites, pas de dérivées).
- Fichier A4/A5 (D128, unité `3s-analyse-a`, 2026-12-07). Cases : `3s-se.generalites-sur-les-fonctions`, `3s-m.generalites-sur-les-fonctions` ; les exercices 3 et 4 servent aussi `3s-st.generalites-sur-les-fonctions` et `3s-si.generalites-sur-les-fonctions` (programme : Maths p. 8, Sc. exp p. 16, Sc. tech p. 23, Sc. info p. 28).
- Niveaux (A5) : Exercice 1 = devoir (exercice de l'application `3s-se-generalites-ex1`) ; Exercice 2 = difficile (Maths et Sc. exp) ; Exercice 3 = devoir (lecture graphique, 4 sections) ; Exercice 4 = de base (QCM d'ouverture, 4 sections).
- Sources suivies (`docs/content/sources/3s-*.md`, chapitre gen / GF) : fonctions rationnelles bornées et E(f(x)) (3s-m sg:372, sg:492 ; 3s-se sg:159) ; parité par une relation f(−x) + a·f(x) = … (3s-m, 3/9) ; lecture graphique avec « nombre de solutions de f(x) = m » (3s-se 6/10, 3s-st S13 S14, 3s-si R30 R31) ; QCM d'ouverture avec justification (3s-se 5/9, 3s-st S12 S16, 3s-si R18). L'ancien exercice 2 (fonctions affines par intervalles, partie entière) est remplacé : les fonctions affines par intervalles n'apparaissent dans aucun devoir lu.
- Pour Sc. tech et Sc. info, les exercices 3 et 4 n'utilisent que le tronc commun (ensemble de définition, parité, variations, extremums, lecture graphique), plus deux questions de l'exercice 3 vues dans les devoirs : l'ensemble de définition de 1/√(2 − f) lu sur la courbe (3s-st GF 3/10) et la courbe de |f| (lecture graphique « f(|x|) et |f| », A3, toutes sections ; non confirmé pour Sc. info, à vérifier à la relecture).

---

## Exercice 1 — Parité, majorant, minorant, sens de variation

Le plan est muni d'un repère orthonormé (O, i, j). Soit f la fonction définie sur ℝ par

    f(x) = 2x / (x² + 1)

On note 𝒞 sa courbe représentative.

1. Montrer que f est impaire. Que peut-on en déduire pour 𝒞 ?
2. a) Montrer que pour tout réel x : 1 − f(x) = (x − 1)² / (x² + 1).
   b) En déduire que f est majorée par 1 sur ℝ, puis que 1 est le maximum de f sur ℝ.
   c) En utilisant la parité de f, montrer que −1 est le minimum de f sur ℝ.
3. a) Montrer que pour tous réels a et b :

       f(a) − f(b) = 2(a − b)(1 − ab) / ((a² + 1)(b² + 1))

   b) En déduire que f est strictement croissante sur [0, 1] et strictement décroissante sur [1, +∞[.
   c) Dresser le tableau de variation de f sur ℝ.
4. Soit h la fonction définie par h(x) = √(f(x)).
   a) Déterminer l'ensemble de définition D_h de h.
   b) Montrer que h est bornée sur D_h.
   c) Donner, en justifiant, le sens de variation de h sur [0, 1].

### Corrigé

**1.** Pour tout réel x, x² + 1 > 0, donc D_f = ℝ, qui est symétrique par rapport à 0.
Pour tout réel x : f(−x) = 2(−x) / ((−x)² + 1) = −2x / (x² + 1) = −f(x).
f est impaire, donc 𝒞 est symétrique par rapport à l'origine O.

**2. a)** 1 − f(x) = (x² + 1 − 2x) / (x² + 1) = (x − 1)² / (x² + 1).

**b)** (x − 1)² ≥ 0 et x² + 1 > 0, donc 1 − f(x) ≥ 0, c'est-à-dire f(x) ≤ 1 pour tout réel x : f est majorée par 1.
De plus f(1) = 2 / 2 = 1. Le majorant 1 est atteint, donc 1 est le maximum de f sur ℝ (atteint en 1 seulement, car 1 − f(x) = 0 ⟺ x = 1).

**c)** Soit x un réel. Comme −x est réel, f(−x) ≤ 1, soit −f(x) ≤ 1, donc f(x) ≥ −1.
f est minorée par −1 et f(−1) = −1 : −1 est le minimum de f sur ℝ.
Conclusion : pour tout réel x, −1 ≤ f(x) ≤ 1 ; f est bornée sur ℝ.

**3. a)** f(a) − f(b) = [2a(b² + 1) − 2b(a² + 1)] / ((a² + 1)(b² + 1)).
Numérateur : 2ab² − 2a²b + 2a − 2b = 2ab(b − a) + 2(a − b) = 2(a − b)(1 − ab).

**b)** Le dénominateur (a² + 1)(b² + 1) est strictement positif.

- Si 0 ≤ a < b ≤ 1 : a − b < 0, et 0 ≤ ab ≤ a < 1 donc 1 − ab > 0. Ainsi f(a) − f(b) < 0, soit f(a) < f(b) : f est strictement croissante sur [0, 1].
- Si 1 ≤ a < b : a − b < 0, et ab > 1 donc 1 − ab < 0. Ainsi f(a) − f(b) > 0, soit f(a) > f(b) : f est strictement décroissante sur [1, +∞[.

**c)** f est impaire : elle a le même sens de variation sur un intervalle et sur son symétrique par rapport à 0. Elle est donc strictement croissante sur [−1, 0] et strictement décroissante sur ]−∞, −1].

    x     | −∞          −1           0           1          +∞
    f(x)  |      ↘      −1     ↗     0     ↗     1     ↘

**4. a)** h(x) existe ⟺ f(x) ≥ 0 ⟺ 2x / (x² + 1) ≥ 0 ⟺ x ≥ 0 (car x² + 1 > 0).
D_h = [0, +∞[.

**b)** Pour x ≥ 0 : 0 ≤ f(x) ≤ 1, donc 0 ≤ √(f(x)) ≤ 1. h est minorée par 0 et majorée par 1 : h est bornée sur D_h.
(On a même h(0) = 0 et h(1) = 1 : ce sont le minimum et le maximum de h.)

**c)** Si 0 ≤ a < b ≤ 1 : f est strictement croissante sur [0, 1], donc 0 ≤ f(a) < f(b). La fonction racine carrée est strictement croissante sur [0, +∞[, donc √(f(a)) < √(f(b)).
h est strictement croissante sur [0, 1].

---

## Exercice 2 — Une relation fonctionnelle, bornes et partie entière

Soit f une fonction définie sur ℝ telle que, pour tout réel x :

    f(−x) + 2f(x) = (3x² + 4x + 12) / (x² + 4)

On note E la fonction partie entière.

1. a) Montrer que pour tout réel x : f(x) + 2f(−x) = (3x² − 4x + 12) / (x² + 4).
   b) En déduire que pour tout réel x : f(x) = (x + 2)² / (x² + 4).
2. a) Montrer que pour tout réel x : 2 − f(x) = (x − 2)² / (x² + 4).
   b) En déduire que f est bornée sur ℝ. Déterminer le minimum et le maximum de f sur ℝ et préciser en quels réels ils sont atteints.
3. a) Montrer que pour tout réel x : f(x) − 1 = 4x / (x² + 4).
   b) Déterminer, suivant les valeurs du réel x, la valeur de E(f(x)).
   c) Soit k la fonction définie par k(x) = 1 / E(f(x)). Déterminer son ensemble de définition D_k et calculer k(x) pour x ∈ D_k.
4. Soit φ la fonction définie par φ(x) = √(f(x) − 1).
   a) Déterminer l'ensemble de définition de φ.
   b) Montrer que φ est bornée sur son ensemble de définition, et que 1 est son maximum.

### Corrigé

**1. a)** La relation est vraie pour tout réel ; appliquons-la au réel −x :

    f(x) + 2f(−x) = (3(−x)² + 4(−x) + 12) / ((−x)² + 4) = (3x² − 4x + 12) / (x² + 4)

**b)** Notons A(x) = (3x² + 4x + 12) / (x² + 4). On a f(−x) + 2f(x) = A(x) (1) et f(x) + 2f(−x) = A(−x) (2).
On calcule 2 × (1) − (2) : 4f(x) − f(x) = 2A(x) − A(−x), soit

    3f(x) = (2(3x² + 4x + 12) − (3x² − 4x + 12)) / (x² + 4) = (3x² + 12x + 12) / (x² + 4) = 3(x + 2)² / (x² + 4)

Donc f(x) = (x + 2)² / (x² + 4) pour tout réel x.

**2. a)** 2 − f(x) = (2x² + 8 − x² − 4x − 4) / (x² + 4) = (x² − 4x + 4) / (x² + 4) = (x − 2)² / (x² + 4).

**b)** Pour tout réel x : (x + 2)² ≥ 0 et x² + 4 > 0, donc f(x) ≥ 0 ; d'après le a), 2 − f(x) ≥ 0, donc f(x) ≤ 2.
Ainsi 0 ≤ f(x) ≤ 2 : f est bornée sur ℝ.
f(−2) = 0 / 8 = 0 et f(2) = 16 / 8 = 2. Les bornes 0 et 2 sont atteintes : le minimum de f est 0, atteint en −2 seulement (f(x) = 0 ⟺ x = −2), et le maximum est 2, atteint en 2 seulement (2 − f(x) = 0 ⟺ x = 2).

**3. a)** f(x) − 1 = ((x + 2)² − (x² + 4)) / (x² + 4) = (x² + 4x + 4 − x² − 4) / (x² + 4) = 4x / (x² + 4).

**b)** On sait que 0 ≤ f(x) ≤ 2.

- Si x < 0 : 4x / (x² + 4) < 0, donc f(x) < 1. Comme f(x) ≥ 0 : 0 ≤ f(x) < 1, donc E(f(x)) = 0.
- Si x ≥ 0 et x ≠ 2 : f(x) − 1 ≥ 0, donc f(x) ≥ 1 ; et f(x) < 2 (le maximum 2 n'est atteint qu'en 2). Donc 1 ≤ f(x) < 2 et E(f(x)) = 1.
- Si x = 2 : f(2) = 2, donc E(f(2)) = 2.

**c)** k(x) existe ⟺ E(f(x)) ≠ 0 ⟺ x ≥ 0. Donc D_k = [0, +∞[.
Pour x ∈ [0, +∞[ et x ≠ 2 : k(x) = 1/1 = 1 ; et k(2) = 1/2.

**4. a)** φ(x) existe ⟺ f(x) − 1 ≥ 0 ⟺ 4x / (x² + 4) ≥ 0 ⟺ x ≥ 0 (car x² + 4 > 0). D_φ = [0, +∞[.

**b)** Pour x ≥ 0 : 0 ≤ f(x) − 1 ≤ 2 − 1 = 1, et la fonction racine carrée est croissante sur [0, +∞[, donc 0 ≤ φ(x) ≤ 1 : φ est bornée sur D_φ.
φ(2) = √(2 − 1) = 1 : le majorant 1 est atteint, c'est le maximum de φ. (Et φ(0) = 0 est son minimum.)

---

## Exercice 3 — Lecture graphique

La courbe 𝒞_f ci-dessous (à rendre avec la copie) est celle d'une fonction f définie sur [−2, 2] ; la droite Δ est celle d'équation y = x.

*Figure de l'annexe (pour l'enseignant ; l'expression n'est pas donnée à l'élève) : courbe de x ↦ x³ − 3x sur [−2, 2], avec les points marqués A(−2, −2), B(−1, 2), O(0, 0), C(1, −2), D(2, 2) ; les tangentes horizontales en B et en C sont tracées ; la droite Δ : y = x coupe 𝒞_f en A, O et D. Quadrillage d'unité 1, graduations de −3 à 3 sur les deux axes.*

Répondre aux questions par lecture graphique.

1. a) Donner l'ensemble de définition de f.
   b) Donner f(−1), f(1) et f(2). Quels sont les antécédents de 2 par f ?
2. La courbe 𝒞_f semble symétrique par rapport à l'origine O. Que peut-on conjecturer pour f ?
3. Dresser le tableau de variation de f. Donner le maximum et le minimum de f sur [−2, 2] et les réels en lesquels ils sont atteints.
4. Déterminer f([−2, 0]), f([0, 1]) et f([1, 2]).
5. Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m dans [−2, 2].
6. a) Résoudre l'équation f(x) = x.
   b) Résoudre l'inéquation f(x) ≤ x.
7. Soit h la fonction définie par h(x) = 1 / √(2 − f(x)). Déterminer son ensemble de définition.
8. a) Expliquer comment obtenir la courbe de la fonction |f| à partir de 𝒞_f, et la tracer sur l'annexe.
   b) En déduire le nombre de solutions de l'équation |f(x)| = 1.

### Corrigé

**1. a)** La courbe est tracée pour x allant de −2 à 2 : D_f = [−2, 2].

**b)** B(−1, 2), C(1, −2) et D(2, 2) sont sur 𝒞_f : f(−1) = 2, f(1) = −2, f(2) = 2.
Les points de 𝒞_f d'ordonnée 2 sont B et D : les antécédents de 2 sont −1 et 2.

**2.** D_f = [−2, 2] est symétrique par rapport à 0 et 𝒞_f semble symétrique par rapport à O : on conjecture que f est impaire (f(−x) = −f(x)).

**3.**

    x     | −2          −1           1           2
    f(x)  | −2    ↗      2     ↘    −2     ↗     2

Le maximum de f est 2, atteint en −1 et en 2 ; le minimum est −2, atteint en −2 et en 1.

**4.** Sur [−2, −1], f croît de −2 à 2 ; sur [−1, 0], elle décroît de 2 à 0. Donc f([−2, 0]) = [−2, 2].
Sur [0, 1], f décroît de f(0) = 0 à f(1) = −2 : f([0, 1]) = [−2, 0].
Sur [1, 2], f croît de −2 à 2 : f([1, 2]) = [−2, 2].

**5.** Les solutions de f(x) = m sont les abscisses des points d'intersection de 𝒞_f avec la droite horizontale d'équation y = m.

- Si m < −2 ou m > 2 : aucune solution.
- Si m = 2 : deux solutions (−1 et 2) ; si m = −2 : deux solutions (−2 et 1).
- Si −2 < m < 2 : trois solutions, une dans chacun des intervalles ]−2, −1[, ]−1, 1[ et ]1, 2[.

**6. a)** Les solutions sont les abscisses des points communs à 𝒞_f et Δ : S = {−2 ; 0 ; 2}.

**b)** f(x) ≤ x quand 𝒞_f est sur ou sous Δ. 𝒞_f est au-dessus de Δ sur ]−2, 0[ et au-dessous sur ]0, 2[ : S = {−2} ∪ [0, 2].

**7.** h(x) existe ⟺ 2 − f(x) > 0 ⟺ f(x) < 2. Comme f(x) ≤ 2 sur [−2, 2] et f(x) = 2 seulement en −1 et 2 : D_h = [−2, −1[ ∪ ]−1, 2[.

**8. a)** |f(x)| = f(x) quand f(x) ≥ 0, et |f(x)| = −f(x) quand f(x) < 0. On garde les parties de 𝒞_f situées au-dessus de l'axe des abscisses, et on remplace les parties situées au-dessous par leurs symétriques par rapport à l'axe des abscisses.

**b)** |f(x)| = 1 ⟺ f(x) = 1 ou f(x) = −1. D'après le 5., chacune de ces équations a trois solutions (car −2 < 1 < 2 et −2 < −1 < 2), et elles n'ont pas de solution commune. L'équation |f(x)| = 1 a donc six solutions.

---

## Exercice 4 — QCM avec justification

Pour chaque question, une seule des trois réponses est exacte. Indiquer laquelle, en justifiant.

1. L'ensemble de définition de la fonction f : x ↦ √(4 − x) / (x + 1) est :
   a) ]−∞, 4]   b) ]−∞, −1[ ∪ ]−1, 4]   c) [4, +∞[
2. La fonction g définie sur ℝ* par g(x) = (x² − 1) / |x| est :
   a) paire   b) impaire   c) ni paire ni impaire
3. La fonction q définie sur ℝ par q(x) = x² − 4x + 7 admet pour minimum :
   a) 7   b) 3   c) −4
4. f est une fonction strictement décroissante sur ℝ telle que f(3) = 0. Alors :
   a) f(x) ≥ 0 pour tout x ≤ 3   b) f(x) ≥ 0 pour tout x ≥ 3   c) f(2) < f(4)

### Corrigé

**1. Réponse b).** f(x) existe ⟺ 4 − x ≥ 0 et x + 1 ≠ 0 ⟺ x ≤ 4 et x ≠ −1. D_f = ]−∞, −1[ ∪ ]−1, 4].

**2. Réponse a).** ℝ* est symétrique par rapport à 0 et, pour tout x ≠ 0 : g(−x) = ((−x)² − 1) / |−x| = (x² − 1) / |x| = g(x). g est paire.

**3. Réponse b).** Pour tout réel x : q(x) = (x − 2)² + 3 ≥ 3, et q(2) = 3. Le minimum de q est 3, atteint en 2. (7 = q(0) n'est pas le minimum, puisque q(2) < 7 ; −4 n'est pas une valeur prise par q.)

**4. Réponse a).** Si x ≤ 3, alors f(x) ≥ f(3) = 0 car f est décroissante. (b est faux : pour x > 3, f(x) < f(3) = 0. c est faux : 2 < 4 donne f(2) > f(4).)
