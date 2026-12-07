# 3ème Sc. exp. — Tome 1, Chapitre 5 : Nombre dérivé

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2006, p. 17 : dérivabilité en un point, approximation affine, tangente ou demi-tangente en un point, dérivabilité des fonctions usuelles. Notes p. 18 : le nombre dérivé en a est la limite du taux d'accroissement en a (exemple de la vitesse instantanée) ; on exploite le nombre dérivé pour déterminer la limite d'une fonction en un réel.
- Manuel CNP (p. 80–99) : f'(a) = lim(x→a) (f(x) − f(a)) / (x − a) = lim(h→0) (f(a + h) − f(a)) / h ; tangente y = f'(a)(x − a) + f(a) ; dérivable en a ⟹ continue en a ; approximation affine f(a + h) ≈ f(a) + f'(a)h ; nombres dérivés des fonctions usuelles et règles de calcul en un réel a (somme, produit, puissance, quotient ; √u admis) ; nombres dérivés à droite et à gauche f'_d(a) et f'_g(a), demi-tangentes, demi-tangente verticale ; dérivabilité sur un intervalle.
- Outils autorisés : chapitres 1 à 5. Le lien entre le signe de la dérivée et le sens de variation est vu au chapitre 6 : il n'est pas utilisé ici.
- Notation : lim(h→0) g(h), lim(h→0⁺) et lim(h→0⁻) (limites à droite et à gauche).
- Toutes les valeurs sont vérifiées par `check_t1_ch05.py` (calcul exact en fractions ; contrôle numérique pour les racines carrées).
- Fichier A4/A5 (D128, unité `3s-analyse-a`, 2026-12-07). Cases : `3s-se.nombre-derive`, `3s-m.nombre-derive` ; les exercices 3 et 4 servent aussi `3s-si.derivabilite` (programme : Maths p. 10, Sc. exp p. 17, Sc. info p. 30).
- Niveaux (A5) : Exercice 1 = devoir (exercice de l'application `3s-se-nombre-derive-ex1`) ; Exercice 2 = difficile (exercice de l'application `3s-se-nombre-derive-ex2`) ; Exercice 3 = de base (lecture graphique) ; Exercice 4 = devoir ; Exercice 5 = difficile.
- Exercice 2 : l'histoire du toboggan n'apparaît dans aucun devoir lu (sources 3s-se, nd). Il reste ici parce que l'application le joue déjà ; les exercices 3 à 5 donnent la forme des devoirs. Le garder dans l'application est une décision du propriétaire.
- Sources suivies (`docs/content/sources/3s-*.md`, chapitre nd / DE) : f′(a), f′_g(a), f′_d(a), demi-tangentes et limites du type (f(x) − f(a))/(x − a) lues sur une courbe (3s-m 7/14, 3s-se 2/7, 3s-si 4/9) ; dérivabilité au raccord d'une fonction définie par morceaux avec √(x² + c) (3s-m 9/14, 3s-se 4/7, 3s-si 6/9) ; tangente parallèle à une droite donnée (3s-m 5/14, 3s-se 3/7) ; demi-tangentes verticales de √(polynôme) et axe de symétrie (3s-m 2/14, 3s-se 1/7).
- Sc. info : pas d'approximation affine (A3) ; les exercices 3 et 4 n'en ont pas, et les nombres dérivés y sont calculés par la définition.

---

## Exercice 1 — Nombre dérivé, tangente, approximation affine, demi-tangentes

Le plan est muni d'un repère orthonormé (O, i, j).

1. Soit f la fonction définie sur ℝ \ {−1} par

       f(x) = (2x − 1) / (x + 1)

   et 𝒞_f sa courbe représentative.
   a) Montrer, en revenant à la définition, que f est dérivable en 0 et que f'(0) = 3.
   b) Donner une équation de la tangente T à 𝒞_f au point d'abscisse 0.
   c) Vérifier que pour tout réel h ≠ −1 : f(h) = −1 + 3h − 3h² / (1 + h). En déduire l'approximation affine de f(h) pour h voisin de 0, puis une valeur approchée de f(0.01) ; montrer que l'erreur commise est inférieure à 0.0003.
   d) Calculer f'(a) pour tout réel a ≠ −1. Déterminer les points de 𝒞_f en lesquels la tangente est parallèle à la droite d'équation y = 3x + 2, et donner une équation de chacune de ces tangentes.
2. Soit g la fonction définie sur [−3, +∞[ par g(x) = √(x + 3).
   a) Montrer que g est dérivable en 1 et calculer g'(1).
   b) En déduire, sans calculatrice, des valeurs approchées de √4.02 et de √3.96.
   c) Étudier la dérivabilité de g à droite en −3. Interpréter graphiquement.
3. En utilisant un nombre dérivé, calculer les limites suivantes.
   a) lim(x→2) (√(x + 7) − 3) / (x − 2)
   b) lim(x→0) ((2x + 1)⁴ − 1) / x
4. Soit k la fonction définie sur ℝ par k(x) = (x − 1)|x + 2|.
   a) Montrer que k est continue en −2.
   b) Calculer le nombre dérivé à droite et le nombre dérivé à gauche de k en −2.
   c) La fonction k est-elle dérivable en −2 ? Donner des équations des demi-tangentes à la courbe de k au point d'abscisse −2.

### Corrigé

**1. a)** f(0) = −1. Pour h ≠ 0 et h ≠ −1 :

    (f(h) − f(0)) / h = ((2h − 1) / (h + 1) + 1) / h = (2h − 1 + h + 1) / (h(h + 1)) = 3h / (h(h + 1)) = 3 / (h + 1)

La fonction h ↦ 3 / (h + 1) est continue en 0, donc lim(h→0) (f(h) − f(0)) / h = 3 / 1 = 3.
f est dérivable en 0 et f'(0) = 3.

**b)** T : y = f'(0)(x − 0) + f(0), soit y = 3x − 1.

**c)** Pour h ≠ −1 :

    −1 + 3h − 3h² / (1 + h) = ((−1 + 3h)(1 + h) − 3h²) / (1 + h) = (−1 + 2h + 3h² − 3h²) / (1 + h) = (2h − 1) / (1 + h) = f(h)

L'approximation affine de f au voisinage de 0 est f(h) ≈ f(0) + f'(0)h = −1 + 3h. Pour h = 0.01 : f(0.01) ≈ −1 + 0.03 = −0.97.
L'erreur commise est |f(0.01) − (−0.97)| = 3 × (0.01)² / (1 + 0.01) = 0.0003 / 1.01 < 0.0003.
(Valeur exacte : f(0.01) = −0.98 / 1.01 = −98/101 ≈ −0.970297.)

**d)** f = u / v avec u(x) = 2x − 1 et v(x) = x + 1. u et v sont dérivables en tout réel a, u'(a) = 2, v'(a) = 1, et v(a) ≠ 0 pour a ≠ −1. Donc f est dérivable en a et

    f'(a) = (u'(a) v(a) − u(a) v'(a)) / v(a)² = (2(a + 1) − (2a − 1)) / (a + 1)² = 3 / (a + 1)²

(Pour a = 0 on retrouve f'(0) = 3.)
La tangente au point d'abscisse a est parallèle à la droite y = 3x + 2 ⟺ f'(a) = 3 ⟺ (a + 1)² = 1 ⟺ a + 1 = 1 ou a + 1 = −1 ⟺ a = 0 ou a = −2.

- En a = 0 : point A(0, −1), tangente T : y = 3x − 1.
- En a = −2 : f(−2) = (−5) / (−1) = 5, point B(−2, 5), tangente y = 3(x + 2) + 5, soit y = 3x + 11.

**2. a)** g(1) = √4 = 2. Pour h ≠ 0 et h ≥ −4, avec la quantité conjuguée :

    (g(1 + h) − g(1)) / h = (√(4 + h) − 2) / h = (4 + h − 4) / (h(√(4 + h) + 2)) = 1 / (√(4 + h) + 2)

La fonction h ↦ 1 / (√(4 + h) + 2) est continue en 0, donc la limite quand h tend vers 0 vaut 1 / (2 + 2) = 1/4.
g est dérivable en 1 et g'(1) = 1/4. (On retrouve ce résultat avec la règle de √u : u(x) = x + 3 est dérivable et u(1) = 4 > 0, donc g'(1) = u'(1) / (2√(u(1))) = 1 / (2 × 2) = 1/4.)

**b)** Approximation affine : g(1 + h) ≈ g(1) + g'(1)h = 2 + h/4 pour h voisin de 0.

- √4.02 = g(1.02), h = 0.02 : √4.02 ≈ 2 + 0.005 = 2.005.
- √3.96 = g(0.96), h = −0.04 : √3.96 ≈ 2 − 0.01 = 1.99.

(La calculatrice donne √4.02 ≈ 2.004994 et √3.96 ≈ 1.989975.)

**c)** g(−3) = 0. Pour h > 0 :

    (g(−3 + h) − g(−3)) / h = √h / h = 1 / √h

Quand h tend vers 0 à droite, √h tend vers 0 en restant strictement positif, donc lim(h→0⁺) 1 / √h = +∞.
La limite n'est pas finie : g n'est pas dérivable à droite en −3. La courbe de g admet au point (−3, 0) une demi-tangente verticale, dirigée vers le haut (les points de la courbe ont une ordonnée positive).

**3. a)** Soit u(x) = √(x + 7). On a u(2) = 3, donc

    (√(x + 7) − 3) / (x − 2) = (u(x) − u(2)) / (x − 2)

La fonction x ↦ x + 7 est dérivable en 2 et vaut 9 > 0 en 2, donc u est dérivable en 2 et u'(2) = 1 / (2√9) = 1/6.
Par définition du nombre dérivé, la limite cherchée est u'(2) = 1/6.

**b)** Soit v(x) = (2x + 1)⁴. On a v(0) = 1, donc ((2x + 1)⁴ − 1) / x = (v(x) − v(0)) / (x − 0), qui tend vers v'(0).
v = w⁴ avec w(x) = 2x + 1, dérivable en 0, w(0) = 1 et w'(0) = 2. Donc v'(0) = 4 w'(0) w(0)³ = 4 × 2 × 1 = 8.
La limite cherchée vaut 8.

**4. a)** Les fonctions x ↦ x − 1 et x ↦ |x + 2| sont continues sur ℝ, donc leur produit k est continu sur ℝ, en particulier en −2. De plus k(−2) = (−3) × 0 = 0.

**b)** Pour h ≠ 0 : k(−2 + h) = (h − 3)|h|, donc

    (k(−2 + h) − k(−2)) / h = (h − 3)|h| / h

- Si h > 0 : |h| / h = 1, le rapport vaut h − 3, qui tend vers −3 quand h tend vers 0 à droite. Donc k est dérivable à droite en −2 et k'_d(−2) = −3.
- Si h < 0 : |h| / h = −1, le rapport vaut 3 − h, qui tend vers 3 quand h tend vers 0 à gauche. Donc k est dérivable à gauche en −2 et k'_g(−2) = 3.

**c)** k'_d(−2) ≠ k'_g(−2), donc k n'est pas dérivable en −2. La courbe admet au point (−2, 0) deux demi-tangentes (point anguleux) :

- à droite : y = −3(x + 2), soit y = −3x − 6, pour x ≥ −2 ;
- à gauche : y = 3(x + 2), soit y = 3x + 6, pour x ≤ −2.

---

## Exercice 2 — Problème : le profil d'un toboggan

Le plan est muni d'un repère orthonormé (O, i, j) ; l'unité est le mètre. Le profil d'un toboggan est la courbe 𝒞 de la fonction f définie sur [0, 4] par

    f(x) = mx + 4          si 0 ≤ x ≤ 2
    f(x) = k(x − 4)²       si 2 < x ≤ 4

où m et k sont deux réels, avec k > 0. L'enfant part du point D(0, 4) et arrive au sol au point B(4, 0).

1. Montrer que f est continue en 2 si et seulement si m = 2k − 2.
2. On suppose dans cette question que m = 2k − 2.
   a) Calculer le nombre dérivé à gauche de f en 2.
   b) Montrer que f est dérivable à droite en 2 et que f'_d(2) = −4k.
   c) Pour éviter un choc au passage de la partie droite à la partie courbe, on veut que f soit dérivable en 2. Déterminer alors k et m.
3. Dans la suite, k = 1/3 et m = −4/3.
   a) Calculer f(2) et donner une équation de la tangente à 𝒞 au point E d'abscisse 2. Que remarque-t-on ?
   b) Montrer que f est dérivable à gauche en 4 et calculer f'_g(4). Interpréter pour l'enfant.
   c) Montrer que f est dérivable sur [0, 4].
4. a) Calculer f'(a) pour tout réel a de ]2, 4[.
   b) Déterminer le point F de 𝒞 en lequel la tangente est parallèle à la droite d'équation y = −x. Donner une équation de cette tangente.
5. a) Montrer que pour tout réel h de ]−1, 1] : f(3 + h) = 1/3 − (2/3)h + (1/3)h².
   b) En déduire l'approximation affine de f(3 + h) pour h voisin de 0, puis une valeur approchée de la hauteur du toboggan à l'abscisse 3.03. Quelle est l'erreur commise ?

### Corrigé

**1.** Sur [0, 2], f(x) = mx + 4 : f(2) = 2m + 4, et f est continue à gauche en 2 (restriction affine).
Sur ]2, 4], f coïncide avec la fonction polynôme x ↦ k(x − 4)², qui est continue en 2. Donc lim(x→2⁺) f(x) = k(2 − 4)² = 4k.
f est continue en 2 ⟺ lim(x→2⁺) f(x) = f(2) ⟺ 4k = 2m + 4 ⟺ m = 2k − 2.

**2. a)** Pour −2 ≤ h < 0 :

    (f(2 + h) − f(2)) / h = (m(2 + h) + 4 − 2m − 4) / h = mh / h = m

Donc f est dérivable à gauche en 2 et f'_g(2) = m.

**b)** Pour 0 < h ≤ 2 : f(2 + h) = k(h − 2)², et f(2) = 2m + 4 = 4k (car m = 2k − 2). Donc

    (f(2 + h) − f(2)) / h = k((h − 2)² − 4) / h = k(h² − 4h) / h = k(h − 4)

qui tend vers −4k quand h tend vers 0 à droite. f est dérivable à droite en 2 et f'_d(2) = −4k.

**c)** f est dérivable en 2 ⟺ f'_g(2) = f'_d(2) ⟺ m = −4k.
Avec m = 2k − 2 : 2k − 2 = −4k ⟺ 6k = 2 ⟺ k = 1/3, puis m = −4/3. On a bien k > 0.
(La condition du 1. est nécessaire : une fonction dérivable en 2 est continue en 2.)

**3. a)** f(2) = 2 × (−4/3) + 4 = 4/3 (et aussi (1/3)(2 − 4)² = 4/3). f'(2) = m = −4/3.
Tangente en E(2, 4/3) : y = −(4/3)(x − 2) + 4/3, soit y = −(4/3)x + 4.
C'est exactement la droite qui porte la partie droite du toboggan : la partie droite est tangente à la partie courbe en E, le raccord se fait sans cassure.

**b)** f(4) = 0. Pour −2 ≤ h < 0 :

    (f(4 + h) − f(4)) / h = (1/3)h² / h = h/3

qui tend vers 0 quand h tend vers 0 à gauche. f est dérivable à gauche en 4 et f'_g(4) = 0.
La courbe admet en B(4, 0) une demi-tangente horizontale (y = 0, x ≤ 4) : l'enfant arrive au sol en glissant parallèlement au sol, sans choc.

**c)**

- Sur ]0, 2[, f est affine, donc dérivable.
- Sur ]2, 4[, f(x) = (1/3)(x − 4)², fonction de la forme x ↦ (x − α)² + β multipliée par une constante : f est dérivable.
- En 0 : pour 0 < h ≤ 2, (f(h) − f(0)) / h = m = −4/3, donc f est dérivable à droite en 0.
- En 2 : f est dérivable (2. c)). En 4 : f est dérivable à gauche (3. b)).

Donc f est dérivable sur ]0, 4[, à droite en 0 et à gauche en 4 : f est dérivable sur [0, 4].

**4. a)** Pour a ∈ ]2, 4[, f(x) = (1/3)(x − 4)² au voisinage de a, donc f'(a) = (1/3) × 2(a − 4) = (2/3)(a − 4).

**b)** La tangente est parallèle à la droite y = −x ⟺ son coefficient directeur vaut −1.

- Pour tout a de ]0, 2], f'(a) = m = −4/3 ≠ −1 (f est affine sur [0, 2], et dérivable en 2 d'après le 2. c)) ; en 0, le nombre dérivé à droite f'_d(0) vaut aussi −4/3 ≠ −1 ; en 4, le nombre dérivé à gauche f'_g(4) vaut 0 ≠ −1.
- Sur ]2, 4[ : (2/3)(a − 4) = −1 ⟺ a − 4 = −3/2 ⟺ a = 2.5, qui appartient bien à ]2, 4[.

f(2.5) = (1/3)(2.5 − 4)² = 2.25 / 3 = 0.75. Le point cherché est F(2.5, 0.75).
Tangente en F : y = −(x − 2.5) + 0.75, soit y = −x + 3.25.

**5. a)** Pour −1 < h ≤ 1, 3 + h appartient à ]2, 4], donc

    f(3 + h) = (1/3)(3 + h − 4)² = (1/3)(h − 1)² = (1/3)(h² − 2h + 1) = 1/3 − (2/3)h + (1/3)h²

**b)** f(3) = 1/3 et f'(3) = (2/3)(3 − 4) = −2/3. L'approximation affine est f(3 + h) ≈ 1/3 − (2/3)h pour h voisin de 0 (le terme (1/3)h² est négligeable).
Pour h = 0.03 : f(3.03) ≈ 1/3 − 0.02 ≈ 0.3133 m.
D'après le a), l'erreur commise est exactement (1/3)(0.03)² = 0.0009 / 3 = 0.0003 m, soit 0.3 mm (la valeur exacte est f(3.03) = 0.9409 / 3 ≈ 0.3136 m).

---

## Exercice 3 — Nombres dérivés lus sur une courbe

La courbe 𝒞 ci-dessous (à rendre avec la copie) est celle d'une fonction f définie et continue sur [−3, 3].

*Figure de l'annexe (pour l'enseignant ; l'expression n'est pas donnée à l'élève) : f(x) = x² + 2x − 1 sur [−3, 0] et f(x) = (x² − 2x − 2)/2 sur [0, 3]. Points marqués : A(−1, −2) et D(1, −3/2) avec une tangente horizontale ; B(0, −1) avec deux demi-tangentes, l'une de coefficient directeur 2 (à gauche, passant par (−1, −3)), l'autre de coefficient directeur −1 (à droite, passant par (1, −2)) ; C(2, −1) avec la tangente T qui passe par E(3, 0). Quadrillage d'unité 1.*

1. Par lecture graphique, donner f(−1), f(0), f(2), puis f′(−1), f′(1) et f′(2).
2. a) Donner f′_g(0) et f′_d(0).
   b) f est-elle dérivable en 0 ? Comment appelle-t-on le point B ?
3. Donner une équation de la tangente T en C, puis des deux demi-tangentes en B.
4. En déduire :
   a) lim(h→0) (f(2 + h) + 1) / h ;
   b) lim(x→−1) (f(x) + 2) / (x + 1) ;
   c) lim(x→0⁺) (f(x) + 1) / x.

### Corrigé

**1.** f(−1) = −2, f(0) = −1, f(2) = −1.
Les tangentes en A et en D sont horizontales : f′(−1) = 0 et f′(1) = 0.
La tangente T en C passe par C(2, −1) et E(3, 0) : son coefficient directeur est (0 − (−1)) / (3 − 2) = 1, donc f′(2) = 1.

**2. a)** La demi-tangente à gauche en B a pour coefficient directeur 2 : f′_g(0) = 2. La demi-tangente à droite a pour coefficient directeur −1 : f′_d(0) = −1.

**b)** f′_g(0) ≠ f′_d(0) : f n'est pas dérivable en 0. B est un point anguleux de 𝒞.

**3.** T : y = f′(2)(x − 2) + f(2) = (x − 2) − 1, soit y = x − 3.
Demi-tangente à gauche en B : y = 2x − 1, avec x ≤ 0. Demi-tangente à droite en B : y = −x − 1, avec x ≥ 0.

**4. a)** f(2) = −1, donc (f(2 + h) + 1)/h = (f(2 + h) − f(2))/h, qui tend vers f′(2) = 1.

**b)** f(−1) = −2, donc (f(x) + 2)/(x + 1) = (f(x) − f(−1))/(x − (−1)), qui tend vers f′(−1) = 0.

**c)** f(0) = −1, donc (f(x) + 1)/x = (f(x) − f(0))/(x − 0), qui tend vers f′_d(0) = −1 quand x tend vers 0 à droite.

---

## Exercice 4 — Dérivabilité au raccord

Soit f la fonction définie sur ℝ par

    f(x) = x² − 3x + 2          si x < 2
    f(x) = √(x² + 5) − 3        si x ≥ 2

On note 𝒞 sa courbe dans un repère orthonormé.

1. Montrer que f est continue en 2.
2. a) Montrer que pour tout x > 2 : (f(x) − f(2)) / (x − 2) = (x + 2) / (√(x² + 5) + 3).
   b) En déduire que f est dérivable à droite en 2 et calculer f′_d(2).
   c) Étudier la dérivabilité de f à gauche en 2.
   d) f est-elle dérivable en 2 ? Interpréter graphiquement et donner des équations des demi-tangentes à 𝒞 au point d'abscisse 2.
3. a) Soit a < 2. Montrer, en revenant à la définition, que f est dérivable en a et que f′(a) = 2a − 3.
   b) Déterminer le point de 𝒞 d'abscisse strictement inférieure à 2 en lequel la tangente est parallèle à la droite d'équation y = −x + 5. Donner une équation de cette tangente.
4. Déduire du 2. la limite lim(x→2⁺) (√(x² + 5) − 3) / (x² − 4).

### Corrigé

**1.** f(2) = √9 − 3 = 0. Pour x < 2, f coïncide avec la fonction polynôme x ↦ x² − 3x + 2, continue en 2 : lim(x→2⁻) f(x) = 4 − 6 + 2 = 0 = f(2). Sur [2, +∞[, f(x) = √(x² + 5) − 3 avec x² + 5 > 0 : f est continue à droite en 2.
Donc f est continue en 2.

**2. a)** Pour x > 2, avec la quantité conjuguée (√(x² + 5) + 3 > 0) :

    (f(x) − f(2)) / (x − 2) = (√(x² + 5) − 3) / (x − 2) = (x² + 5 − 9) / ((x − 2)(√(x² + 5) + 3)) = (x − 2)(x + 2) / ((x − 2)(√(x² + 5) + 3)) = (x + 2) / (√(x² + 5) + 3)

**b)** La fonction x ↦ (x + 2) / (√(x² + 5) + 3) est continue en 2 ; la limite vaut 4 / (3 + 3) = 2/3. f est dérivable à droite en 2 et f′_d(2) = 2/3.

**c)** Pour x < 2 : (f(x) − f(2)) / (x − 2) = (x² − 3x + 2) / (x − 2) = (x − 1)(x − 2) / (x − 2) = x − 1, qui tend vers 1 quand x tend vers 2. f est dérivable à gauche en 2 et f′_g(2) = 1.

**d)** f′_g(2) = 1 ≠ 2/3 = f′_d(2) : f n'est pas dérivable en 2. Le point (2, 0) est un point anguleux de 𝒞, avec deux demi-tangentes :

- à gauche : y = 1·(x − 2) + 0, soit y = x − 2, pour x ≤ 2 ;
- à droite : y = (2/3)(x − 2), soit y = (2/3)x − 4/3, pour x ≥ 2.

**3. a)** Soit a < 2 et h ≠ 0 assez petit pour que a + h < 2. Alors

    (f(a + h) − f(a)) / h = ((a + h)² − 3(a + h) + 2 − a² + 3a − 2) / h = (2ah + h² − 3h) / h = 2a − 3 + h

qui tend vers 2a − 3 quand h tend vers 0. f est dérivable en a et f′(a) = 2a − 3.

**b)** La tangente est parallèle à la droite y = −x + 5 ⟺ f′(a) = −1 ⟺ 2a − 3 = −1 ⟺ a = 1, qui est bien < 2.
f(1) = 1 − 3 + 2 = 0 : le point est (1, 0) et la tangente a pour équation y = −(x − 1), soit y = −x + 1.

**4.** Pour x > 2 : (√(x² + 5) − 3) / (x² − 4) = [(√(x² + 5) − 3) / (x − 2)] × 1/(x + 2). Le crochet tend vers f′_d(2) = 2/3 et 1/(x + 2) tend vers 1/4. La limite vaut (2/3) × (1/4) = 1/6.

---

## Exercice 5 — Demi-tangentes verticales, axe de symétrie et tangente parallèle

Soit f la fonction définie par f(x) = √(x² − 2x − 8), et 𝒞 sa courbe dans un repère orthonormé.

1. Déterminer l'ensemble de définition D_f de f.
2. Montrer que la droite d'équation x = 1 est un axe de symétrie de 𝒞.
3. a) Étudier la dérivabilité de f à droite en 4. Interpréter graphiquement.
   b) En déduire, sans calcul, la dérivabilité de f à gauche en −2 et l'interprétation graphique.
4. Soit a > 4. Justifier que f est dérivable en a et que f′(a) = (a − 1) / √(a² − 2a − 8).
5. a) Montrer que pour tout a > 4 : f′(a) = 5/4 ⟺ a² − 2a − 24 = 0 et a > 1.
   b) En déduire qu'il existe un unique point M₀ de 𝒞 d'abscisse supérieure à 4 en lequel la tangente est parallèle à la droite d'équation y = (5/4)x. Donner ses coordonnées et une équation de cette tangente.
6. a) Calculer lim(x→6) (√(x² − 2x − 8) − 4) / (x − 6).
   b) Donner une valeur approchée de √(6.02² − 2 × 6.02 − 8) à l'aide de l'approximation affine de f en 6.

### Corrigé

**1.** x² − 2x − 8 = (x − 4)(x + 2). f(x) existe ⟺ (x − 4)(x + 2) ≥ 0 ⟺ x ≤ −2 ou x ≥ 4. D_f = ]−∞, −2] ∪ [4, +∞[.

**2.** Pour tout x de D_f, 2 − x appartient à D_f (si x ≤ −2 alors 2 − x ≥ 4 ; si x ≥ 4 alors 2 − x ≤ −2), et

    (2 − x)² − 2(2 − x) − 8 = 4 − 4x + x² − 4 + 2x − 8 = x² − 2x − 8

donc f(2 − x) = f(x). Le symétrique du point M(x, f(x)) par rapport à la droite x = 1 est M′(2 − x, f(x)) = (2 − x, f(2 − x)), qui est sur 𝒞 : la droite x = 1 est un axe de symétrie de 𝒞.

**3. a)** f(4) = 0. Pour h > 0 : f(4 + h) = √((4 + h − 4)(4 + h + 2)) = √(h(h + 6)), donc

    (f(4 + h) − f(4)) / h = √(h(h + 6)) / h = √((h + 6) / h)

Quand h tend vers 0 à droite, (h + 6)/h tend vers +∞, donc le taux tend vers +∞. f n'est pas dérivable à droite en 4 ; 𝒞 admet au point (4, 0) une demi-tangente verticale (dirigée vers le haut).

**b)** Par la symétrie d'axe x = 1, le point (4, 0) a pour symétrique (−2, 0) et la courbe à droite de 4 a pour symétrique la courbe à gauche de −2. Donc f n'est pas dérivable à gauche en −2, et 𝒞 admet au point (−2, 0) une demi-tangente verticale. (Par le calcul : pour h < 0, (f(−2 + h) − f(−2))/h = −√((h − 6)/h), qui tend vers −∞.)

**4.** Pour a > 4, la fonction u : x ↦ x² − 2x − 8 est dérivable en a, u′(a) = 2a − 2 et u(a) > 0. Donc f = √u est dérivable en a et

    f′(a) = u′(a) / (2√(u(a))) = (2a − 2) / (2√(a² − 2a − 8)) = (a − 1) / √(a² − 2a − 8)

**5. a)** Pour a > 4 : f′(a) = 5/4 ⟺ 4(a − 1) = 5√(a² − 2a − 8). Les deux membres sont positifs (a − 1 > 0), donc cela équivaut à 16(a − 1)² = 25(a² − 2a − 8), soit 16a² − 32a + 16 = 25a² − 50a − 200, soit 9a² − 18a − 216 = 0, c'est-à-dire a² − 2a − 24 = 0 (et a > 1 est vrai).

**b)** a² − 2a − 24 = (a − 6)(a + 4) : a = 6 ou a = −4. Seul a = 6 est supérieur à 4. Le point est unique : f(6) = √(36 − 12 − 8) = √16 = 4, donc M₀(6, 4).
Tangente en M₀ : y = (5/4)(x − 6) + 4, soit y = (5/4)x − 7/2.
(Remarque : en a = −4, symétrique de 6 par rapport à 1, la tangente a pour coefficient directeur −5/4.)

**6. a)** f(6) = 4, donc (√(x² − 2x − 8) − 4)/(x − 6) = (f(x) − f(6))/(x − 6), qui tend vers f′(6) = 5/4.

**b)** f(6 + h) ≈ f(6) + f′(6)h = 4 + (5/4)h pour h voisin de 0. Avec h = 0.02 : f(6.02) ≈ 4 + 0.025 = 4.025. (La calculatrice donne f(6.02) ≈ 4.02497.)
