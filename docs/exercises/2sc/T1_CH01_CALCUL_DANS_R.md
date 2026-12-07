# 2ème Sciences — Tome 1, Chapitre 1 : Calcul dans ℝ

- reviewed: false (à faire relire par un professeur de mathématiques)
- Sources (A5, D128, 2026-12-07) : `docs/content/sources/2s-sc.md`, chapitre 1 (types, niveaux et « Proposed 3 »). Niveaux : Ex1 devoir (gardé : radicaux, valeur absolue, encadrements) ; Ex2 base (nouveau, remplace « Un terrain triangulaire », histoire absente des devoirs) ; Ex3 difficile (nouveau : radicaux emboîtés et inverses, équations avec √ et |·|, nombre d'or).
- Programme sept. 2005 (2ème Sciences et Technologie de l'informatique), p. 19, activités numériques : calcul dans ℝ. Aptitudes : calculer et simplifier une expression numérique, donner une valeur approchée, un arrondi, une estimation d'une expression numérique ; résoudre des problèmes en rapport avec l'environnement (proportionnalité).
- Manuel CNP (tome 1, p. 7–16) : ensembles de nombres, proportionnalité et pourcentages, identités remarquables, comparaison de a, a², √a et 1/a, encadrements et inégalités, radicaux (pas de radical au dénominateur, simplification de √(p − q√r)), formule de Héron (activité 34), valeur absolue et distance sur une droite graduée, valeurs approchées et arrondis, écriture scientifique et ordre de grandeur. Définitions du manuel utilisées : a est une valeur approchée de b à 10ⁿ près si |b − a| ≤ 10ⁿ, par défaut si a < b, par excès si a > b ; si a × 10ⁿ est l'écriture scientifique d'un nombre, son ordre de grandeur est b × 10ⁿ, où b est l'arrondi de a à l'unité.
- Outils autorisés : ce chapitre et les acquis de 1ère année (identités remarquables, racine carrée, valeur absolue, équations du premier degré, théorème de Pythagore, aires). Pas de second degré (chapitre 2).
- Notation : sur une droite graduée, M(x) est le point d'abscisse x ; AB est une longueur.
- Toutes les valeurs sont vérifiées par `check_t1_ch01.py` (calcul exact en fractions et en nombres de la forme p + q√3 ou p + q√5).

---

## Exercice 1 — Radicaux, valeur absolue, comparaison, encadrements

1. a) Développer (√5 − 1)².
   b) En déduire une écriture simplifiée du réel A = √(6 − 2√5).
2. Écrire le réel B = 4 / (√5 − 1) sans radical au dénominateur, puis vérifier que B − A = 2.
3. a) Justifier que 2 < √5 < 3.
   b) Écrire sans le symbole de la valeur absolue le réel C = |2 − √5| − |3 − √5|.
4. Une droite Δ est munie d'un repère (O, I). On considère les points K, E et F de Δ d'abscisses respectives √5, A et B.
   a) Calculer les distances EF, KE et KF. Que représente le point K pour le segment [EF] ?
   b) Déterminer l'ensemble des points M(x) de Δ tels que |x − √5| = 1, puis l'ensemble des points M(x) de Δ tels que |x − √5| ≤ 1.
5. On pose t = √5 − 2.
   a) Montrer que 0 < t < 1 et que 1/t = √5 + 2.
   b) Ranger dans l'ordre croissant les réels t, t², √t et 1/t, en justifiant.
6. On donne l'encadrement 2.236 < √5 < 2.237.
   a) En déduire un encadrement de t et un encadrement de 1/t.
   b) En utilisant l'encadrement de t obtenu en a), en déduire un encadrement de t².
   c) Donner une valeur approchée de t² à 10⁻² près par défaut, puis l'arrondi de t² à 10⁻².

### Corrigé

**1. a)** (√5 − 1)² = (√5)² − 2√5 + 1 = 6 − 2√5.

**b)** D'après a), 6 − 2√5 = (√5 − 1)². Comme 5 > 1, √5 > 1 et le réel √5 − 1 est positif. Pour tout réel positif u, √(u²) = u, donc A = √((√5 − 1)²) = √5 − 1.

**2.** On multiplie le numérateur et le dénominateur par le conjugué √5 + 1 :

    B = 4(√5 + 1) / ((√5 − 1)(√5 + 1)) = 4(√5 + 1) / (5 − 1) = √5 + 1

Donc B − A = (√5 + 1) − (√5 − 1) = 2.

**3. a)** 4 < 5 < 9 et la racine carrée conserve l'ordre sur [0, +∞[, donc √4 < √5 < √9, soit 2 < √5 < 3.

**b)** Comme √5 > 2, on a 2 − √5 < 0, donc |2 − √5| = √5 − 2.
Comme √5 < 3, on a 3 − √5 > 0, donc |3 − √5| = 3 − √5.
C = (√5 − 2) − (3 − √5) = 2√5 − 5.

**4. a)** EF = |B − A| = 2 ; KE = |A − √5| = |−1| = 1 ; KF = |B − √5| = |1| = 1.
L'abscisse du milieu de [EF] est (A + B) / 2 = ((√5 − 1) + (√5 + 1)) / 2 = √5 : K est le milieu du segment [EF].

**b)** |x − √5| est la distance KM.

- |x − √5| = 1 ⟺ x − √5 = 1 ou x − √5 = −1 ⟺ x = √5 + 1 ou x = √5 − 1. Les points cherchés sont E et F.
- |x − √5| ≤ 1 ⟺ −1 ≤ x − √5 ≤ 1 ⟺ √5 − 1 ≤ x ≤ √5 + 1. L'ensemble cherché est le segment [EF] : ce sont les points M(x) avec x ∈ [√5 − 1, √5 + 1].

**5. a)** D'après 3. a), 2 < √5 < 3. En retranchant 2 : 0 < √5 − 2 < 1, soit 0 < t < 1.
(√5 − 2)(√5 + 2) = 5 − 4 = 1, donc 1/t = √5 + 2.

**b)**

- 0 < t < 1 : en multipliant par t > 0, on obtient t² < t.
- 0 < t < 1, donc 0 < √t < √1 = 1. En multipliant √t < 1 par √t > 0 : (√t)² < √t, soit t < √t.
- √t < 1 et 1/t = √5 + 2 > 1, donc √t < 1/t.

Conclusion : t² < t < √t < 1/t.

**6. a)** En retranchant 2 aux trois membres de 2.236 < √5 < 2.237 : 0.236 < t < 0.237.
En ajoutant 2 : 4.236 < √5 + 2 < 4.237, soit 4.236 < 1/t < 4.237.

**b)** Pour des réels positifs u et v, u < v entraîne u² < v². Donc 0.236² < t² < 0.237², soit

    0.055696 < t² < 0.056169

Remarque : à partir de t² = 9 − 4√5, on obtient seulement 0.052 < t² < 0.056 ; cet encadrement contient 0.055 et ne permet pas de trouver l'arrondi demandé en c).

**c)** On en déduit 0.05 < t² < 0.06, donc 0 < t² − 0.05 < 0.01 : 0.05 est une valeur approchée de t² à 10⁻² près par défaut.
De plus 0.055 < t² < 0.06 : t² est plus proche de 0.06 que de 0.05. L'arrondi de t² à 10⁻² est 0.06.
(Pour information, t² = 9 − 4√5 ≈ 0.0557.)

---

## Exercice 2 — Radicaux et valeur absolue (niveau de base)

1. a) Simplifier le réel A = √12 + √75 − 2√27.
   b) Écrire le réel B = 2 / (√3 − 1) sans radical au dénominateur.
   c) Calculer B − A.
2. a) Développer (√3 + 1)².
   b) En déduire que √(4 + 2√3) = B.
3. Résoudre dans ℝ :
   a) |2x − 3| = 5 ;
   b) |x + 1| ≤ 2 ;
   c) |x − 1| > 3 ;
   d) |x − 2| = |x + 4|.

### Corrigé

**1. a)** √12 = √(4 × 3) = 2√3, √75 = √(25 × 3) = 5√3 et √27 = √(9 × 3) = 3√3.
A = 2√3 + 5√3 − 6√3 = √3.

**b)** On multiplie par le conjugué √3 + 1 :

    B = 2(√3 + 1) / ((√3 − 1)(√3 + 1)) = 2(√3 + 1) / (3 − 1) = √3 + 1

**c)** B − A = (√3 + 1) − √3 = 1.

**2. a)** (√3 + 1)² = 3 + 2√3 + 1 = 4 + 2√3.

**b)** D'après a), 4 + 2√3 = (√3 + 1)² et √3 + 1 > 0, donc √(4 + 2√3) = √3 + 1 = B.

**3. a)** |2x − 3| = 5 ⟺ 2x − 3 = 5 ou 2x − 3 = −5 ⟺ x = 4 ou x = −1. S = {−1, 4}.

**b)** |x + 1| ≤ 2 ⟺ −2 ≤ x + 1 ≤ 2 ⟺ −3 ≤ x ≤ 1. S = [−3, 1].

**c)** |x − 1| > 3 ⟺ x − 1 > 3 ou x − 1 < −3 ⟺ x > 4 ou x < −2. S = ]−∞, −2[ ∪ ]4, +∞[.

**d)** |x − 2| = |x + 4| ⟺ x − 2 = x + 4 ou x − 2 = −(x + 4).
La première égalité donne −2 = 4 : impossible. La seconde donne 2x = −2, soit x = −1. S = {−1}.
(Sur une droite graduée : le point d'abscisse x est à égale distance des points d'abscisses 2 et −4, c'est le milieu, d'abscisse −1.)

---

## Exercice 3 — Radicaux emboîtés, équations, nombre d'or (niveau difficile)

On pose a = √(7 − 4√3) et b = √(7 + 4√3).

1. a) Développer (2 − √3)² et (2 + √3)². En déduire une écriture simplifiée de a et de b.
   b) Montrer que a est l'inverse de b.
   c) Calculer a + b, a² + b², puis a/b + b/a.
2. Résoudre dans ℝ :
   a) √(x² − 4x + 4) = 3 ;
   b) |x − 1| + |x − 3| = 4 ;
   c) (2x − 1) / (x + 3) ≤ 1.
3. On pose φ = (1 + √5) / 2 (le nombre d'or).
   a) Montrer que φ² = φ + 1.
   b) En déduire que 1/φ = φ − 1, puis écrire 1/φ sans radical au dénominateur.
   c) Écrire φ³ et φ⁴ sous la forme pφ + q, avec p et q entiers. En déduire φ⁴ sous la forme (m + n√5) / 2.
   d) Montrer que 1/φ² = 2 − φ, puis que 1/φ + 1/φ² = 1.
4. a) Montrer que pour tous réels x > 0 et y > 0, x/y + y/x ≥ 2. Dans quel cas a-t-on l'égalité ?
   b) Calculer φ + 1/φ, puis vérifier le résultat de a) en prenant x = φ et y = 1.

### Corrigé

**1. a)** (2 − √3)² = 4 − 4√3 + 3 = 7 − 4√3 et (2 + √3)² = 7 + 4√3.
Comme 3 < 4, √3 < 2 et 2 − √3 > 0 ; de même 2 + √3 > 0. Donc a = √((2 − √3)²) = 2 − √3 et b = 2 + √3.

**b)** ab = (2 − √3)(2 + √3) = 4 − 3 = 1, donc a = 1/b : a est l'inverse de b.

**c)** a + b = 4 ; a² + b² = (7 − 4√3) + (7 + 4√3) = 14 ;
a/b + b/a = (a² + b²) / (ab) = 14 / 1 = 14.

**2. a)** x² − 4x + 4 = (x − 2)², donc √(x² − 4x + 4) = |x − 2|.
|x − 2| = 3 ⟺ x − 2 = 3 ou x − 2 = −3 ⟺ x = 5 ou x = −1. S = {−1, 5}.

**b)** On enlève les valeurs absolues suivant la position de x par rapport à 1 et 3.

| x | x ≤ 1 | 1 ≤ x ≤ 3 | x ≥ 3 |
|---|---|---|---|
| \|x − 1\| | 1 − x | x − 1 | x − 1 |
| \|x − 3\| | 3 − x | 3 − x | x − 3 |
| somme | 4 − 2x | 2 | 2x − 4 |

- Si x ≤ 1 : 4 − 2x = 4 ⟺ x = 0, qui convient (0 ≤ 1).
- Si 1 ≤ x ≤ 3 : la somme vaut 2 ≠ 4 : pas de solution.
- Si x ≥ 3 : 2x − 4 = 4 ⟺ x = 4, qui convient (4 ≥ 3).

S = {0, 4}.

**c)** Valeur interdite : x = −3. Pour x ≠ −3 :

    (2x − 1)/(x + 3) − 1 = (2x − 1 − x − 3)/(x + 3) = (x − 4)/(x + 3)

L'inéquation équivaut à (x − 4)/(x + 3) ≤ 0.

| x | −∞ | | −3 | | 4 | | +∞ |
|---|---|---|---|---|---|---|---|
| x − 4 | | − | | − | 0 | + | |
| x + 3 | | − | 0 | + | | + | |
| quotient | | + | ‖ | − | 0 | + | |

S = ]−3, 4].

**3. a)** φ² = (1 + 2√5 + 5)/4 = (6 + 2√5)/4 = (3 + √5)/2 et φ + 1 = (1 + √5)/2 + 2/2 = (3 + √5)/2. Donc φ² = φ + 1.

**b)** φ² − φ = 1, soit φ(φ − 1) = 1. Comme φ ≠ 0, 1/φ = φ − 1 = (1 + √5)/2 − 1 = (√5 − 1)/2.

**c)** φ³ = φ × φ² = φ(φ + 1) = φ² + φ = (φ + 1) + φ = 2φ + 1.
φ⁴ = φ × φ³ = 2φ² + φ = 2(φ + 1) + φ = 3φ + 2.
Donc φ⁴ = 3(1 + √5)/2 + 2 = (3 + 3√5 + 4)/2 = (7 + 3√5)/2.

**d)** 1/φ² = (1/φ)² = (φ − 1)² = φ² − 2φ + 1 = (φ + 1) − 2φ + 1 = 2 − φ.
1/φ + 1/φ² = (φ − 1) + (2 − φ) = 1.

**4. a)** Pour x > 0 et y > 0 :

    x/y + y/x − 2 = (x² + y² − 2xy)/(xy) = (x − y)²/(xy)

Un carré est positif et xy > 0, donc x/y + y/x − 2 ≥ 0, soit x/y + y/x ≥ 2. L'égalité a lieu si et seulement si (x − y)² = 0, c'est-à-dire x = y.

**b)** φ + 1/φ = φ + (φ − 1) = 2φ − 1 = (1 + √5) − 1 = √5.
Avec x = φ et y = 1 (φ ≠ 1), a) donne √5 > 2 : c'est vrai, car 5 > 4.
