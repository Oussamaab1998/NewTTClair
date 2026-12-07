# 3ème Sc. exp. — Tome 1, Chapitre 6 : Fonction dérivée

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé ; c'est l'exercice de l'app `3s-se-fonction-derivee-ex1`) ; exercice 2 = basic (raccourci en A5 : les questions de niveau devoir sur la porte ont été retirées, car aucune histoire de ce type n'est dans les devoirs) ; exercice 3 = devoir (nouveau : fonction rationnelle, tangentes parallèles) ; exercice 4 = hard (nouveau : une courbe et la courbe de sa dérivée).
- Chapitres (slots) : 3ème Maths et Sc. exp. `fonction-derivee` (exercices 1 à 4) ; l'exercice 3 sert aussi en Sc. techniques `derivabilite` et en Sc. de l'informatique `fonctions-derivees` (même programme sur ce point : dérivée d'un quotient, signe de f', tangentes).
- Sources suivies : `docs/content/sources/3s-se.md` et `3s-m.md`, chapitre fd (types : dérivées et tableau d'une rationnelle, paramètres lus sur la courbe, deux courbes f et f') ; `3s-st.md` DE et `3s-si.md` FD pour l'exercice 3.
- Programme 2006, p. 17-18 : dérivabilité sur un intervalle, fonction dérivée, dérivées des fonctions usuelles, opérations sur les fonctions dérivées, lien entre le signe de la dérivée et le sens de variation (théorème admis), extrema locaux, problèmes d'optimisation.
- Manuel CNP : (f + g)', (fg)', (1/f)', (g/f)', (fᵏ)' = k f' fᵏ⁻¹, (1/fᵏ)' = −k f' / fᵏ⁺¹, (√f)' = f' / (2√f) pour f > 0 ; dérivée de x ↦ f(αx + β) (admis) ; signe de f' et sens de variation (théorème admis, manuel p. 106 : f' ≥ 0 sur I ⟺ f croissante sur I ; f' = 0 sur I ⟺ f constante sur I). On en déduit : si f' ≥ 0 sur I et ne s'annule qu'en des points isolés, f est strictement croissante sur I (sinon f serait constante sur un intervalle [x₁, x₂] avec x₁ < x₂, et f' y serait nulle) ; de même pour f' ≤ 0 et « strictement décroissante » ; si f admet un extremum local en a, alors f'(a) = 0 ; si f' s'annule en a en changeant de signe, f admet un extremum local en a ; tableau de variation.
- Outils autorisés : chapitres 1 à 6 (continuité et théorème f(x) = k, limites, asymptotes, nombre dérivé, tangente, approximation affine). Pas d'éléments de symétrie de courbe (chapitre 7), pas de fonctions trigonométriques (chapitre 8).
- Toutes les valeurs sont vérifiées par `check_t1_ch06.py` (calcul exact en fractions ; dérivées contrôlées aussi numériquement).

---

## Exercice 1 — Calcul de dérivées, sens de variation, extrema locaux

### Partie A

1. Pour chacune des fonctions suivantes, justifier qu'elle est dérivable sur l'intervalle I indiqué et calculer sa fonction dérivée.

       a) f₁(x) = x⁴ − 2x³ + 5x − 1        I = ℝ
       b) f₂(x) = (3x − 1)⁴                 I = ℝ
       c) f₃(x) = (2x + 1) / (x − 3)        I = ]3, +∞[
       d) f₄(x) = √(x² − 2x + 5)            I = ℝ
       e) f₅(x) = x√x                       I = ]0, +∞[
       f) f₆(x) = 1 / (x² + 1)²             I = ℝ

2. a) En déduire le sens de variation de f₃ sur ]3, +∞[.
   b) Étudier le sens de variation de f₄ sur ℝ. La fonction f₄ admet-elle un minimum sur ℝ ?

### Partie B

Soit a et b deux réels et f la fonction définie sur ℝ par

    f(x) = x³ + ax² + b

On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j). On sait que f admet un extremum local en 2 et que 𝒞 passe par le point A(2, −3).

1. a) Calculer f'(x) en fonction de a.
   b) Montrer que a = −3 et b = 1.

   Dans la suite, f(x) = x³ − 3x² + 1.

2. Étudier le signe de f'(x) suivant les valeurs du réel x.
3. a) Calculer les limites de f en −∞ et en +∞.
   b) Dresser le tableau de variation de f.
   c) Préciser les extrema locaux de f. La fonction f admet-elle un maximum sur ℝ ? un minimum ?
4. a) Calculer f(−1), f(1) et f(3).
   b) Montrer que l'équation f(x) = 0 admet exactement trois solutions α, β et γ, et que −1 < α < 0 < β < 1 et 2 < γ < 3.
5. a) Vérifier que pour tout réel x : f(x) + 3 = (x − 2)²(x + 1) et f(x) − 1 = x²(x − 3).
   b) Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

### Corrigé — Partie A

**1. a)** f₁ est une fonction polynôme, donc elle est dérivable sur ℝ, et f₁'(x) = 4x³ − 6x² + 5.

**b)** La fonction u : x ↦ 3x − 1 est dérivable sur ℝ et u'(x) = 3. Donc f₂ = u⁴ est dérivable sur ℝ et
f₂'(x) = 4 u'(x) u(x)³ = 4 × 3 × (3x − 1)³ = 12(3x − 1)³.

**c)** f₃ est le quotient de deux fonctions polynômes, et le dénominateur x − 3 ne s'annule pas sur ]3, +∞[ : f₃ est dérivable sur I et

    f₃'(x) = [2(x − 3) − (2x + 1) × 1] / (x − 3)² = −7 / (x − 3)²

**d)** Soit u(x) = x² − 2x + 5 = (x − 1)² + 4. La fonction u est dérivable sur ℝ et u(x) ≥ 4 > 0. Donc f₄ = √u est dérivable sur ℝ et

    f₄'(x) = u'(x) / (2√(u(x))) = (2x − 2) / (2√(x² − 2x + 5)) = (x − 1) / √(x² − 2x + 5)

**e)** Les fonctions x ↦ x et x ↦ √x sont dérivables sur ]0, +∞[, donc leur produit f₅ aussi, et

    f₅'(x) = 1 × √x + x × 1/(2√x) = √x + (1/2)√x = (3/2)√x       (car x / √x = √x)

**f)** Soit u(x) = x² + 1 : u est dérivable sur ℝ et ne s'annule pas. Donc f₆ = 1/u² est dérivable sur ℝ et

    f₆'(x) = −2 u'(x) / u(x)³ = −4x / (x² + 1)³

**2. a)** Pour tout x > 3, (x − 3)² > 0, donc f₃'(x) = −7 / (x − 3)² < 0 : f₃ est strictement décroissante sur ]3, +∞[.

**b)** Le dénominateur √(x² − 2x + 5) est strictement positif, donc f₄'(x) a le signe de x − 1 :

- f₄'(x) < 0 sur ]−∞, 1[ : f₄ est strictement décroissante sur ]−∞, 1] ;
- f₄'(1) = 0 ;
- f₄'(x) > 0 sur ]1, +∞[ : f₄ est strictement croissante sur [1, +∞[.

f₄ admet donc un minimum sur ℝ, atteint en 1 : f₄(1) = √(1 − 2 + 5) = √4 = 2.
(On le retrouve directement : x² − 2x + 5 = (x − 1)² + 4 ≥ 4, donc f₄(x) ≥ 2.)

### Corrigé — Partie B

**1. a)** f est une fonction polynôme, donc dérivable sur ℝ : f'(x) = 3x² + 2ax.

**b)** f est dérivable sur ℝ et admet un extremum local en 2, donc f'(2) = 0 : 12 + 4a = 0, soit a = −3.
Le point A(2, −3) appartient à 𝒞, donc f(2) = −3 : 8 + 4a + b = −3, soit 8 − 12 + b = −3, d'où b = 1.
Réciproquement, pour a = −3 et b = 1 : f(2) = 8 − 12 + 1 = −3, et f'(x) = 3x² − 6x = 3x(x − 2) s'annule en 2 en changeant de signe (voir 2.) : f admet bien un extremum local en 2.

**2.** f'(x) = 3x(x − 2) est un trinôme de racines 0 et 2, de coefficient dominant 3 > 0 :

- f'(x) > 0 sur ]−∞, 0[ et sur ]2, +∞[ ;
- f'(x) < 0 sur ]0, 2[ ;
- f'(0) = f'(2) = 0.

**3. a)** La limite d'une fonction polynôme en l'infini est celle de son terme de plus haut degré, ici x³ :
la limite de f en −∞ est −∞ et la limite de f en +∞ est +∞.

**b)** f(0) = 1 et f(2) = 8 − 12 + 1 = −3.

    x      | −∞          0           2          +∞
    f'(x)  |       +     0     −     0     +
    f(x)   | −∞    ↗     1     ↘    −3     ↗    +∞

**c)** f' s'annule en 0 en passant du signe + au signe − : f admet en 0 un maximum local égal à 1.
f' s'annule en 2 en passant du signe − au signe + : f admet en 2 un minimum local égal à −3.
Ces extrema ne sont pas des extrema sur ℝ : par exemple f(4) = 64 − 48 + 1 = 17 > 1 et f(−2) = −8 − 12 + 1 = −19 < −3. Comme f tend vers +∞ en +∞ et vers −∞ en −∞, f n'admet ni maximum ni minimum sur ℝ.

**4. a)** f(−1) = −1 − 3 + 1 = −3 ; f(1) = 1 − 3 + 1 = −1 ; f(3) = 27 − 27 + 1 = 1.

**b)** f est continue sur ℝ (fonction polynôme). On utilise le tableau de variation.

- Sur ]−∞, 0] : f est strictement croissante. f est continue sur [−1, 0] et 0 est compris entre f(−1) = −3 et f(0) = 1 : l'équation f(x) = 0 a une solution α dans [−1, 0], et en fait dans ]−1, 0[ (ni −1 ni 0 n'est solution). C'est la seule dans ]−∞, 0] car f y est strictement croissante.
- Sur [0, 2] : f est strictement décroissante. f est continue sur [0, 1] et 0 est compris entre f(1) = −1 et f(0) = 1 : il existe une solution β dans ]0, 1[ (ni 0 ni 1 n'est solution), et c'est la seule dans [0, 2] car f y est strictement décroissante.
- Sur [2, +∞[ : f est strictement croissante. f est continue sur [2, 3] et 0 est compris entre f(2) = −3 et f(3) = 1 : il existe une solution γ dans ]2, 3[ (ni 2 ni 3 n'est solution), et c'est la seule dans [2, +∞[ car f y est strictement croissante.

L'équation f(x) = 0 admet donc exactement trois solutions. (Pour information : α ≈ −0.532, β ≈ 0.653, γ ≈ 2.879.)

**5. a)** (x − 2)²(x + 1) = (x² − 4x + 4)(x + 1) = x³ + x² − 4x² − 4x + 4x + 4 = x³ − 3x² + 4 = f(x) + 3.
x²(x − 3) = x³ − 3x² = f(x) − 1.

**b)** f est continue et strictement monotone sur chacun des intervalles ]−∞, 0], [0, 2] et [2, +∞[. D'après le tableau, les images de ces intervalles sont ]−∞, 1], [−3, 1] et [−3, +∞[.

- Si m < −3 : m n'est atteint que sur ]−∞, 0] : une seule solution (elle est inférieure à −1, car f(−1) = −3).
- Si m = −3 : f(x) = −3 ⟺ (x − 2)²(x + 1) = 0 ⟺ x = 2 ou x = −1 : deux solutions.
- Si −3 < m < 1 : une solution dans chacun des intervalles ]−∞, 0[, ]0, 2[ et ]2, +∞[ : trois solutions.
- Si m = 1 : f(x) = 1 ⟺ x²(x − 3) = 0 ⟺ x = 0 ou x = 3 : deux solutions.
- Si m > 1 : m n'est atteint que sur [2, +∞[ : une seule solution (elle est supérieure à 3, car f(3) = 1).

Graphiquement : c'est le nombre de points d'intersection de 𝒞 avec la droite d'équation y = m.

---

## Exercice 2 — Problème d'optimisation : une porte sous une arche

Le plan est muni d'un repère orthonormé (O, i, j) (unité : 1 m). L'entrée d'un hangar a la forme d'une arche : c'est la partie de la parabole 𝒫 d'équation y = 12 − x² située au-dessus de l'axe des abscisses, qui représente le sol.
On veut placer dans cette entrée une porte rectangulaire KHMN : pour un réel x de ]0, 2√3[, on considère les points M(x, 12 − x²) et N(−x, 12 − x²) de 𝒫, et les points H(x, 0) et K(−x, 0) du sol.

1. a) Vérifier que 𝒫 coupe l'axe des abscisses aux points d'abscisses −2√3 et 2√3.
   b) Montrer que l'aire de la porte est S(x) = 24x − 2x³ et que son périmètre est p(x) = −2x² + 4x + 24.
2. a) Étudier les variations de la fonction S sur ]0, 2√3[.
   b) En déduire les dimensions de la porte d'aire maximale, et cette aire maximale.
3. Étudier les variations de la fonction p sur ]0, 2√3[. Quelles sont les dimensions de la porte de périmètre maximal ? Est-ce la même porte qu'au 2. b) ?
### Corrigé

**1. a)** 12 − x² = 0 ⟺ x² = 12 ⟺ x = −2√3 ou x = 2√3 (car √12 = 2√3).
Pour 0 < x < 2√3, on a x² < 12, donc 12 − x² > 0 : le point M est bien au-dessus du sol.

**b)** La largeur de la porte est KH = x − (−x) = 2x et sa hauteur est HM = 12 − x². Donc

    S(x) = 2x(12 − x²) = 24x − 2x³
    p(x) = 2(2x + 12 − x²) = −2x² + 4x + 24

**2. a)** S est une fonction polynôme, donc dérivable, et

    S'(x) = 24 − 6x² = 6(4 − x²) = 6(2 − x)(2 + x)

Sur ]0, 2√3[, 2 + x > 0, donc S'(x) a le signe de 2 − x (et 2 < 2√3 car √3 > 1) :
S'(x) > 0 sur ]0, 2[, S'(2) = 0, S'(x) < 0 sur ]2, 2√3[.
S est continue en 0 et en 2√3, donc S(x) tend vers S(0) = 0 quand x tend vers 0, et vers S(2√3) = 2 × 2√3 × (12 − 12) = 0 quand x tend vers 2√3. De plus S(2) = 48 − 16 = 32.

    x      | 0            2            2√3
    S'(x)  |       +      0      −
    S(x)   | 0     ↗      32     ↘      0

**b)** Le maximum de S sur ]0, 2√3[ est 32, atteint pour x = 2. La porte a alors pour largeur 2x = 4 m et pour hauteur 12 − 4 = 8 m. Son aire est 32 m².

**3.** p'(x) = −4x + 4 = 4(1 − x) : p'(x) > 0 sur ]0, 1[, p'(1) = 0, p'(x) < 0 sur ]1, 2√3[.
p(1) = −2 + 4 + 24 = 26 ; aux bornes, p(x) tend vers p(0) = 24 et vers p(2√3) = −24 + 8√3 + 24 = 8√3 (≈ 13.86).

    x      | 0            1            2√3
    p'(x)  |       +      0      −
    p(x)   | 24    ↗      26     ↘     8√3

La porte de périmètre maximal correspond à x = 1 : largeur 2 m, hauteur 11 m, périmètre 26 m.
Ce n'est pas la porte d'aire maximale : celle-ci (x = 2) a pour périmètre p(2) = −8 + 8 + 24 = 24 m.

---

## Exercice 3 — Fonction rationnelle : dérivée, tableau de variation, tangentes parallèles

Soit f la fonction définie par

    f(x) = (x² + 3) / (x − 1)

On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).

1. a) Déterminer l'ensemble de définition D_f de f.
   b) Calculer les limites de f en −∞, en +∞, à gauche en 1 et à droite en 1.
2. a) Montrer que pour tout x de D_f : f'(x) = (x − 3)(x + 1) / (x − 1)².
   b) Dresser le tableau de variation de f et préciser ses extrema locaux.
3. a) Donner une équation de la tangente T à 𝒞 au point A d'abscisse 0.
   b) Montrer que 𝒞 admet exactement un autre point B en lequel la tangente T' est parallèle à T. Donner une équation de T'.
   c) Préciser les points de 𝒞 en lesquels la tangente est parallèle à l'axe des abscisses.
4. a) Déduire du tableau de variation que pour tout réel x > 1 : f(x) ≥ 6.
   b) En déduire que pour tout réel x > 1 : x² + 3 ≥ 6(x − 1). Retrouver ce résultat directement.

### Corrigé

**1. a)** f(x) existe si et seulement si x − 1 ≠ 0. Donc D_f = ℝ ∖ {1} = ]−∞, 1[ ∪ ]1, +∞[.

**b)** En −∞ et en +∞, la limite d'une fonction rationnelle est celle du quotient de ses termes de plus haut degré : x²/x = x.
La limite de f en −∞ est −∞ ; la limite de f en +∞ est +∞.
En 1 : le numérateur tend vers 1 + 3 = 4 > 0 ; le dénominateur x − 1 tend vers 0, en restant négatif à gauche de 1 et positif à droite de 1.
La limite de f à gauche en 1 est −∞ ; la limite de f à droite en 1 est +∞ (la droite d'équation x = 1 est une asymptote verticale à 𝒞).

**2. a)** f est une fonction rationnelle, donc dérivable sur D_f, et pour x ≠ 1 :

    f'(x) = [2x(x − 1) − (x² + 3) × 1] / (x − 1)² = (x² − 2x − 3) / (x − 1)²

Or (x − 3)(x + 1) = x² + x − 3x − 3 = x² − 2x − 3. Donc f'(x) = (x − 3)(x + 1) / (x − 1)².

**b)** Pour x ≠ 1, (x − 1)² > 0 : f'(x) a le signe du trinôme (x − 3)(x + 1), de racines −1 et 3 et de coefficient dominant 1 > 0. Il est positif à l'extérieur des racines et négatif entre elles.
f(−1) = (1 + 3)/(−2) = −2 et f(3) = (9 + 3)/2 = 6.

    x      | −∞          −1           1           3          +∞
    f'(x)  |       +      0     −     ||    −     0     +
    f(x)   | −∞    ↗     −2     ↘  −∞ || +∞  ↘    6     ↗    +∞

f' s'annule en −1 en changeant de signe (+ puis −) : f admet en −1 un maximum local égal à −2.
f' s'annule en 3 en changeant de signe (− puis +) : f admet en 3 un minimum local égal à 6.

**3. a)** f(0) = 3/(−1) = −3 et f'(0) = (−3)(1)/1 = −3. Donc T : y = f'(0)(x − 0) + f(0), soit y = −3x − 3.

**b)** La tangente au point d'abscisse a est parallèle à T si et seulement si f'(a) = −3. Pour a ≠ 1 :

    f'(a) = −3 ⟺ a² − 2a − 3 = −3(a − 1)² ⟺ a² − 2a − 3 = −3a² + 6a − 3 ⟺ 4a² − 8a = 0 ⟺ 4a(a − 2) = 0

donc a = 0 (le point A) ou a = 2. Le seul autre point est B(2, f(2)) avec f(2) = (4 + 3)/1 = 7.
f'(2) = (−1)(3)/1 = −3, donc T' : y = −3(x − 2) + 7, soit y = −3x + 13.

**c)** La tangente est parallèle à l'axe des abscisses si et seulement si f'(x) = 0, c'est-à-dire x = −1 ou x = 3. Les points sont (−1, −2) et (3, 6).

**4. a)** Sur ]1, +∞[, d'après le tableau, f est décroissante sur ]1, 3] et croissante sur [3, +∞[ : son minimum sur ]1, +∞[ est f(3) = 6. Donc f(x) ≥ 6 pour tout x > 1.

**b)** Pour x > 1, x − 1 > 0, donc f(x) ≥ 6 ⟺ (x² + 3)/(x − 1) ≥ 6 ⟺ x² + 3 ≥ 6(x − 1).
Directement : x² + 3 − 6(x − 1) = x² − 6x + 9 = (x − 3)² ≥ 0, avec égalité pour x = 3 seulement.

---

## Exercice 4 — Une courbe et la courbe de sa dérivée

On considère la fonction f définie sur ℝ par

    f(x) = (ax + b) / (x² + 1)

où a et b sont deux réels. Sur la figure de l'annexe, on a tracé dans un repère orthonormé deux courbes 𝒞₁ et 𝒞₂ : l'une est la courbe de f, l'autre la courbe de sa fonction dérivée f'. On lit sur la figure :

- 𝒞₁ passe par le point A(0, −3) ; elle admet une tangente horizontale aux points d'abscisses −1/2 et 2, qui sont les points (−1/2, −4) et (2, 1) ; l'axe des abscisses est asymptote à 𝒞₁ en −∞ et en +∞ ;
- 𝒞₂ passe par le point (0, 4) et coupe l'axe des abscisses exactement aux points d'abscisses −1/2 et 2 ; l'axe des abscisses est aussi asymptote à 𝒞₂ en −∞ et en +∞.

1. Laquelle des deux courbes est celle de f ? Justifier.
2. a) Lire f(0) et f'(0).
   b) Montrer que pour tout réel x : f'(x) = (−ax² − 2bx + a) / (x² + 1)².
   c) En déduire que a = 4 et b = −3. Vérifier que f(2) = 1.

   Dans la suite, f(x) = (4x − 3)/(x² + 1).

3. a) Montrer que pour tout réel x : f'(x) = −2(2x + 1)(x − 2) / (x² + 1)².
   b) Dresser le tableau de variation de f (avec les limites en −∞ et en +∞).
4. a) Vérifier que pour tout réel x : f(x) − 1 = −(x − 2)² / (x² + 1) et f(x) + 4 = (2x + 1)² / (x² + 1).
   b) En déduire que f admet sur ℝ un maximum et un minimum, que l'on précisera.
5. Soit T la tangente à la courbe de f au point A.
   a) Donner une équation de T.
   b) Montrer que pour tout réel x : f(x) − (4x − 3) = −x²(4x − 3) / (x² + 1).
   c) Étudier la position relative de la courbe de f et de T.
6. Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

### Corrigé

**1.** Si 𝒞₂ était la courbe de f, on aurait f(−1/2) = f(2) = 0, donc a × (−1/2) + b = 0 et 2a + b = 0. En soustrayant : (5/2)a = 0, donc a = 0 puis b = 0, et f serait la fonction nulle ; sa courbe serait l'axe des abscisses, ce qui contredit le point (0, 4) de 𝒞₂.
Donc 𝒞₁ est la courbe de f et 𝒞₂ celle de f'. C'est cohérent avec la figure : f'(x) = 0 exactement là où 𝒞₁ a une tangente horizontale (abscisses −1/2 et 2), c'est-à-dire là où 𝒞₂ coupe l'axe des abscisses.

**2. a)** A(0, −3) ∈ 𝒞₁ donne f(0) = −3 ; le point (0, 4) ∈ 𝒞₂ donne f'(0) = 4.

**b)** f est une fonction rationnelle dont le dénominateur x² + 1 ne s'annule pas : elle est dérivable sur ℝ et

    f'(x) = [a(x² + 1) − (ax + b) × 2x] / (x² + 1)² = (ax² + a − 2ax² − 2bx) / (x² + 1)² = (−ax² − 2bx + a) / (x² + 1)²

**c)** f(0) = b, donc b = −3. f'(0) = a/1 = a, donc a = 4.
Vérification : f(2) = (8 − 3)/(4 + 1) = 5/5 = 1, ce qui est bien l'ordonnée lue du point (2, 1).

**3. a)** Avec a = 4 et b = −3 : −ax² − 2bx + a = −4x² + 6x + 4 = −2(2x² − 3x − 2).
Or (2x + 1)(x − 2) = 2x² − 4x + x − 2 = 2x² − 3x − 2. Donc f'(x) = −2(2x + 1)(x − 2) / (x² + 1)².

**b)** (x² + 1)² > 0, donc f'(x) a le signe de −2(2x + 1)(x − 2) : c'est l'opposé d'un trinôme de racines −1/2 et 2 de coefficient dominant 2 > 0. Donc f'(x) < 0 pour x < −1/2 ou x > 2, et f'(x) > 0 pour −1/2 < x < 2.
f(−1/2) = (−2 − 3)/(1/4 + 1) = (−5)/(5/4) = −4 et f(2) = 1.
En −∞ et en +∞, f(x) a la limite de 4x/x² = 4/x : la limite est 0.

    x      | −∞          −1/2           2           +∞
    f'(x)  |       −       0      +     0     −
    f(x)   | 0     ↘      −4      ↗     1     ↘     0

**4. a)** f(x) − 1 = (4x − 3 − x² − 1)/(x² + 1) = −(x² − 4x + 4)/(x² + 1) = −(x − 2)²/(x² + 1).
f(x) + 4 = (4x − 3 + 4x² + 4)/(x² + 1) = (4x² + 4x + 1)/(x² + 1) = (2x + 1)²/(x² + 1).

**b)** Pour tout réel x : f(x) − 1 ≤ 0, avec égalité pour x = 2 seulement ; et f(x) + 4 ≥ 0, avec égalité pour x = −1/2 seulement.
Donc f admet sur ℝ un maximum égal à 1, atteint en 2, et un minimum égal à −4, atteint en −1/2.

**5. a)** T : y = f'(0)(x − 0) + f(0), soit y = 4x − 3.

**b)** f(x) − (4x − 3) = (4x − 3)/(x² + 1) − (4x − 3) = (4x − 3) × [1 − (x² + 1)]/(x² + 1) = −x²(4x − 3)/(x² + 1).

**c)** x² ≥ 0 et x² + 1 > 0, donc f(x) − (4x − 3) a le signe de −(4x − 3) pour x ≠ 0 :

- pour x < 3/4 et x ≠ 0 : f(x) − (4x − 3) > 0, la courbe de f est au-dessus de T ;
- pour x > 3/4 : f(x) − (4x − 3) < 0, la courbe de f est au-dessous de T ;
- la courbe et T se coupent aux points d'abscisses 0 (le point A) et 3/4 (le point (3/4, 0)).

**6.** Les solutions de f(x) = m sont les abscisses des points d'intersection de la courbe de f et de la droite d'équation y = m. f est continue ; d'après le tableau de variation, f prend sur ]−∞, −1/2] les valeurs de [−4, 0[, sur [−1/2, 2] celles de [−4, 1] et sur [2, +∞[ celles de ]0, 1], en étant strictement monotone sur chacun de ces intervalles. De plus f(x) = 0 ⟺ x = 3/4.

- m < −4 ou m > 1 : aucune solution (−4 est le minimum et 1 le maximum).
- m = −4 : une seule solution, x = −1/2.
- −4 < m < 0 : deux solutions, une dans ]−∞, −1/2[ et une dans ]−1/2, 3/4[.
- m = 0 : une seule solution, x = 3/4.
- 0 < m < 1 : deux solutions, une dans ]3/4, 2[ et une dans ]2, +∞[.
- m = 1 : une seule solution, x = 2.
