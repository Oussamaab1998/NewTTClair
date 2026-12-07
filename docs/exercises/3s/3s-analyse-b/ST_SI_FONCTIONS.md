# 3ème Sc. techniques et Sc. de l'informatique — Dérivabilité, fonctions dérivées, étude de fonctions

- reviewed: false (à faire relire par un professeur de mathématiques)
- Unité A4 : `3s-analyse-b` (décision D128). Exercices propres aux sections Sc. techniques (ST) et Sc. de l'informatique (SI) ; les exercices communs avec Maths et Sc. exp. sont dans `docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md` (exercice 3) et `docs/exercises/3se/T1_CH07_ETUDE_DE_FONCTIONS.md` (exercices 1, 3 et 4).
- Chapitres (slots) et niveaux :
  - exercice 1 = basic : ST `derivabilite`, SI `fonctions-derivees` ;
  - exercice 2 = hard : ST `derivabilite` ;
  - exercice 3 = hard : SI `fonctions-derivees` et SI `etude-fonctions-polynomes` ;
  - exercice 4 = hard : ST `etude-de-fonctions` et SI `etude-fonctions-rationnelles` (sans la question 6 en SI).
- Programme 2006 : Sc. techniques p. 23–27 (dérivabilité en un point, demi-tangentes, approximation affine, fonction dérivée, sens de variation, étude de fonctions polynômes et rationnelles, asymptotes) ; Sc. de l'informatique p. 28–34 (fonctions dérivées, étude des fonctions polynômes et rationnelles).
- Sources suivies : `docs/content/sources/3s-st.md` DE et EF (QCM sur la dérivée et la tangente ; fonction définie par morceaux avec demi-tangentes et approximation affine ; paramètres trouvés à partir d'un extremum, asymptote « déduite » d'une décomposition donnée, centre, discussion, |f|) ; `docs/content/sources/3s-si.md` FD, EP et ER (cubique dont on trouve les coefficients par un système, f″ et point d'inflexion ; rationnelle avec a et b par identification).
- Notation des devoirs de ces sections : f'g(a) et f'd(a) pour les nombres dérivés à gauche et à droite ; 𝒞 la courbe dans un repère orthonormé (O, i, j). En Sc. techniques, l'asymptote oblique est « déduite » de la forme f(x) = x + a + b/(x − 2), jamais cherchée par des limites.
- Outils autorisés : limites, continuité, dérivées des fonctions usuelles et opérations (théorèmes admis), lien entre signe de f' et sens de variation, centre et axe de symétrie. Pas de théorème des valeurs intermédiaires nommé, pas de fonctions trigonométriques.
- Toutes les valeurs sont vérifiées par `check_st_si_fonctions.py` (calcul exact en fractions ; dérivées et limites contrôlées aussi numériquement).

---

## Exercice 1 — QCM sur les dérivées et étude d'une fonction polynôme

### Partie A

Pour chaque question, une seule réponse est exacte. Indiquer laquelle, avec justification.

1. La fonction f : x ↦ √(2x + 5) est dérivable sur ]−5/2, +∞[ et f'(x) est égal à :
   a) 1/(2√(2x + 5))      b) 1/√(2x + 5)      c) 2/√(2x + 5)
2. g est une fonction dérivable en 1 telle que g(1) = 3 et g'(1) = −2. La tangente à la courbe de g au point d'abscisse 1 a pour équation :
   a) y = −2x + 5      b) y = 3x − 2      c) y = −2x + 3
3. La dérivée de h : x ↦ (x² − 1)(x + 2) est :
   a) x ↦ 2x      b) x ↦ 3x² + 4x − 1      c) x ↦ 3x² + 4x + 1
4. La dérivée de k : x ↦ (3x − 1)/(x + 2) sur ]−2, +∞[ est :
   a) x ↦ 7/(x + 2)²      b) x ↦ −7/(x + 2)²      c) x ↦ 3

### Partie B

Soit f la fonction définie sur ℝ par f(x) = 2x³ − 3x² − 12x + 1, et 𝒞 sa courbe dans un repère orthonormé.

1. Calculer les limites de f en −∞ et en +∞.
2. a) Montrer que pour tout réel x : f'(x) = 6(x − 2)(x + 1).
   b) Dresser le tableau de variation de f et préciser ses extrema locaux.
3. a) Donner une équation de la tangente T à 𝒞 au point d'abscisse 0.
   b) Préciser les points de 𝒞 en lesquels la tangente est horizontale.

### Corrigé — Partie A

**1. Réponse b).** Avec u(x) = 2x + 5 > 0 sur ]−5/2, +∞[ : (√u)' = u'/(2√u) = 2/(2√(2x + 5)) = 1/√(2x + 5).

**2. Réponse a).** La tangente a pour équation y = g'(1)(x − 1) + g(1) = −2(x − 1) + 3 = −2x + 5.

**3. Réponse b).** h'(x) = 2x(x + 2) + (x² − 1) × 1 = 2x² + 4x + x² − 1 = 3x² + 4x − 1.

**4. Réponse a).** k'(x) = [3(x + 2) − (3x − 1) × 1]/(x + 2)² = 7/(x + 2)².

### Corrigé — Partie B

**1.** La limite d'une fonction polynôme en l'infini est celle de son terme de plus haut degré 2x³ : −∞ en −∞ et +∞ en +∞.

**2. a)** f'(x) = 6x² − 6x − 12 = 6(x² − x − 2), et (x − 2)(x + 1) = x² − x − 2. Donc f'(x) = 6(x − 2)(x + 1).

**b)** f'(x) est du signe de (x − 2)(x + 1) : positif sur ]−∞, −1[ et sur ]2, +∞[, négatif sur ]−1, 2[, nul en −1 et en 2.
f(−1) = −2 − 3 + 12 + 1 = 8 et f(2) = 16 − 12 − 24 + 1 = −19.

    x      | −∞          −1           2          +∞
    f'(x)  |       +      0     −     0     +
    f(x)   | −∞    ↗      8     ↘   −19     ↗    +∞

f admet un maximum local 8 en −1 et un minimum local −19 en 2.

**3. a)** f(0) = 1 et f'(0) = −12 : T : y = −12x + 1.

**b)** La tangente est horizontale quand f'(x) = 0 : aux points (−1, 8) et (2, −19).

---

## Exercice 2 — Fonction définie par morceaux : dérivabilité, demi-tangentes, approximation affine

Soit f la fonction définie sur ℝ par

    f(x) = x² − x + 1        si x < 0
    f(x) = √(x + 1)          si x ≥ 0

On note 𝒞 sa courbe représentative dans un repère orthonormé.

1. Montrer que f est continue en 0.
2. a) Calculer lim_{x→0⁻} (f(x) − f(0))/x. Que peut-on en déduire ?
   b) Montrer que pour tout x > 0 : (f(x) − f(0))/x = 1/(√(x + 1) + 1). En déduire f'd(0).
   c) La fonction f est-elle dérivable en 0 ? Interpréter graphiquement et donner les équations des deux demi-tangentes à 𝒞 au point A(0, 1).
3. a) Calculer f'(x) pour x < 0 et pour x > 0.
   b) Calculer les limites de f en −∞ et en +∞, puis dresser le tableau de variation de f.
4. a) Donner une équation de la tangente à 𝒞 au point d'abscisse 3.
   b) En déduire l'approximation affine de f(3 + h) pour h voisin de 0, puis une valeur approchée de √4.04. Comparer avec la valeur donnée par la calculatrice.
   c) Calculer lim_{x→3} (√(x + 1) − 2)/(x − 3).

### Corrigé

**1.** f(0) = √1 = 1. À gauche : lim_{x→0⁻} (x² − x + 1) = 1. À droite : lim_{x→0⁺} √(x + 1) = 1. Les deux limites sont égales à f(0) : f est continue en 0.

**2. a)** Pour x < 0 : (f(x) − f(0))/x = (x² − x + 1 − 1)/x = x − 1, qui tend vers −1. Donc f est dérivable à gauche en 0 et f'g(0) = −1.

**b)** Pour x > 0 : (√(x + 1) − 1)/x = (√(x + 1) − 1)(√(x + 1) + 1)/[x(√(x + 1) + 1)] = (x + 1 − 1)/[x(√(x + 1) + 1)] = 1/(√(x + 1) + 1).
Quand x tend vers 0⁺, cette expression tend vers 1/(1 + 1) = 1/2. Donc f est dérivable à droite en 0 et f'd(0) = 1/2.

**c)** f'g(0) = −1 ≠ 1/2 = f'd(0) : f n'est pas dérivable en 0. La courbe admet au point A(0, 1) deux demi-tangentes de directions différentes (A est un point anguleux) :
- à gauche : y = −x + 1, avec x ≤ 0 ;
- à droite : y = (1/2)x + 1, avec x ≥ 0.

**3. a)** Pour x < 0 : f'(x) = 2x − 1. Pour x > 0 : f'(x) = 1/(2√(x + 1)).

**b)** En −∞ : f(x) = x² − x + 1 a la limite de x², donc +∞. En +∞ : x + 1 tend vers +∞, donc √(x + 1) tend vers +∞.
Pour x < 0, 2x − 1 < 0 ; pour x > 0, f'(x) > 0.

    x      | −∞                 0                 +∞
    f'(x)  |          −         ||        +
    f(x)   | +∞       ↘         1         ↗       +∞

f admet en 0 un minimum égal à 1 (sur ℝ).

**4. a)** f(3) = √4 = 2 et f'(3) = 1/(2 × 2) = 1/4. La tangente a pour équation y = (1/4)(x − 3) + 2.

**b)** Pour h voisin de 0 : f(3 + h) ≈ f(3) + f'(3)h = 2 + h/4.
√4.04 = f(3.04) ≈ 2 + 0.04/4 = 2.01. La calculatrice donne √4.04 ≈ 2.009 975 : l'erreur est d'environ 2.5 × 10⁻⁵.

**c)** Pour x ≥ 0 et x ≠ 3, (√(x + 1) − 2)/(x − 3) = (f(x) − f(3))/(x − 3). Comme f est dérivable en 3, cette expression tend vers f'(3) = 1/4.

---

## Exercice 3 — Une fonction polynôme de degré 3 définie par des conditions

On cherche une fonction f définie sur ℝ par f(x) = ax³ + bx + c (a, b, c réels), dont la courbe 𝒞 dans un repère orthonormé vérifie :
- 𝒞 coupe l'axe des ordonnées au point d'ordonnée 2 ;
- 𝒞 passe par le point B(−1, 4) ;
- 𝒞 admet une tangente horizontale au point d'abscisse 1.

1. a) Traduire ces trois conditions par trois équations d'inconnues a, b et c.
   b) Résoudre ce système et montrer que f(x) = x³ − 3x + 2.
2. a) Calculer les limites de f en −∞ et en +∞.
   b) Calculer f'(x), puis dresser le tableau de variation de f.
3. a) Calculer f''(x). Montrer que 𝒞 admet un point d'inflexion I que l'on précisera.
   b) Montrer que I est un centre de symétrie de 𝒞.
   c) Donner une équation de la tangente T à 𝒞 en I, puis étudier la position de 𝒞 par rapport à T.
4. a) Vérifier que pour tout réel x : f(x) = (x − 1)²(x + 2) et f(x) − 4 = (x + 1)²(x − 2).
   b) Discuter graphiquement, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.
   c) Tracer T et 𝒞.

### Corrigé

**1. a)** f'(x) = 3ax² + b.
- 𝒞 coupe l'axe des ordonnées au point d'ordonnée 2 : f(0) = 2, soit c = 2.
- B(−1, 4) ∈ 𝒞 : f(−1) = 4, soit −a − b + c = 4.
- Tangente horizontale en 1 : f'(1) = 0, soit 3a + b = 0.

**b)** c = 2, donc −a − b = 2, soit a + b = −2. Avec 3a + b = 0 : en soustrayant, 2a = 2, donc a = 1, puis b = −3.
Donc f(x) = x³ − 3x + 2.

**2. a)** Limite de x³ : −∞ en −∞ et +∞ en +∞.

**b)** f'(x) = 3x² − 3 = 3(x − 1)(x + 1) : positif sur ]−∞, −1[ et ]1, +∞[, négatif sur ]−1, 1[.
f(−1) = −1 + 3 + 2 = 4 et f(1) = 1 − 3 + 2 = 0.

    x      | −∞          −1           1          +∞
    f'(x)  |       +      0     −     0     +
    f(x)   | −∞    ↗      4     ↘     0     ↗    +∞

**3. a)** f''(x) = 6x. f'' s'annule en 0 en changeant de signe (négatif pour x < 0, positif pour x > 0) : le point I(0, f(0)) = I(0, 2) est un point d'inflexion de 𝒞.

**b)** Pour tout réel x, −x ∈ ℝ et f(−x) + f(x) = (−x³ + 3x + 2) + (x³ − 3x + 2) = 4 = 2 × 2. Donc I(0, 2) est un centre de symétrie de 𝒞.

**c)** f'(0) = −3, donc T : y = −3x + 2. f(x) − (−3x + 2) = x³ : négatif pour x < 0, positif pour x > 0.
𝒞 est au-dessous de T sur ]−∞, 0[ et au-dessus de T sur ]0, +∞[ ; elle traverse T en I.

**4. a)** (x − 1)²(x + 2) = (x² − 2x + 1)(x + 2) = x³ + 2x² − 2x² − 4x + x + 2 = x³ − 3x + 2.
(x + 1)²(x − 2) = (x² + 2x + 1)(x − 2) = x³ − 2x² + 2x² − 4x + x − 2 = x³ − 3x − 2 = f(x) − 4.

**b)** Les solutions sont les abscisses des points communs à 𝒞 et à la droite y = m. D'après le tableau :
- m < 0 : une solution (dans ]−∞, −2[, car f(−2) = 0) ;
- m = 0 : f(x) = 0 ⟺ (x − 1)²(x + 2) = 0 : deux solutions, 1 et −2 ;
- 0 < m < 4 : trois solutions, une dans chacun des intervalles ]−∞, −1[, ]−1, 1[ et ]1, +∞[ ;
- m = 4 : f(x) = 4 ⟺ (x + 1)²(x − 2) = 0 : deux solutions, −1 et 2 ;
- m > 4 : une solution (dans ]2, +∞[).

**c)** On place I(0, 2), (−1, 4), (1, 0), (−2, 0), (2, 4), les tangentes horizontales et T, puis 𝒞, symétrique par rapport à I.

---

## Exercice 4 — Fonction rationnelle à paramètres : asymptotes, centre de symétrie, courbe de |f|

Soit a et b deux réels et f la fonction définie sur ℝ ∖ {2} par

    f(x) = x + a + b/(x − 2)

On note 𝒞 sa courbe dans un repère orthonormé. On sait que 𝒞 admet au point A(0, −1) une tangente parallèle à l'axe des abscisses.

1. a) Calculer f'(x) en fonction de b.
   b) Traduire les données par deux équations et en déduire que a = 1 et b = 4.

   Dans la suite, f(x) = x + 1 + 4/(x − 2).

2. a) Vérifier que pour tout x ≠ 2 : f(x) = (x² − x + 2)/(x − 2).
   b) Calculer les limites de f en −∞, en +∞, à gauche et à droite en 2.
   c) En déduire que la droite Δ : y = x + 1 est une asymptote à 𝒞 en −∞ et en +∞, et préciser l'autre asymptote.
   d) Étudier la position relative de 𝒞 et de Δ.
3. a) Montrer que pour tout x ≠ 2 : f'(x) = x(x − 4)/(x − 2)².
   b) Dresser le tableau de variation de f.
4. Montrer que le point I(2, 3) est un centre de symétrie de 𝒞.
5. a) Discuter graphiquement, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.
   b) Tracer Δ et 𝒞.
6. (Sc. techniques seulement : la courbe de |f| n'est pas au programme de Sc. de l'informatique.) Soit g la fonction définie sur ℝ ∖ {2} par g(x) = |f(x)|, et 𝒞' sa courbe.
   a) Étudier le signe de f(x) (on pourra utiliser 2. a)).
   b) En déduire comment construire 𝒞' à partir de 𝒞, et tracer 𝒞'.

### Corrigé

**1. a)** f'(x) = 1 − b/(x − 2)².

**b)** A ∈ 𝒞 : f(0) = −1, soit a − b/2 = −1. Tangente horizontale en 0 : f'(0) = 0, soit 1 − b/4 = 0. Donc b = 4, puis a = −1 + 2 = 1.

**2. a)** x + 1 + 4/(x − 2) = [(x + 1)(x − 2) + 4]/(x − 2) = (x² − x − 2 + 4)/(x − 2) = (x² − x + 2)/(x − 2).

**b)** En −∞ et en +∞, 4/(x − 2) tend vers 0 et x + 1 tend vers −∞ (resp. +∞) : la limite de f est −∞ en −∞ et +∞ en +∞.
À gauche en 2, x − 2 tend vers 0 en restant négatif : 4/(x − 2) tend vers −∞ et f(x) tend vers −∞. À droite en 2, f(x) tend vers +∞.

**c)** f(x) − (x + 1) = 4/(x − 2) tend vers 0 en −∞ et en +∞ : Δ : y = x + 1 est asymptote à 𝒞 en −∞ et en +∞. La droite d'équation x = 2 est asymptote verticale à 𝒞.

**d)** f(x) − (x + 1) = 4/(x − 2) est du signe de x − 2 : 𝒞 est au-dessous de Δ sur ]−∞, 2[ et au-dessus de Δ sur ]2, +∞[.

**3. a)** f'(x) = 1 − 4/(x − 2)² = [(x − 2)² − 4]/(x − 2)² = (x² − 4x)/(x − 2)² = x(x − 4)/(x − 2)².

**b)** f'(x) a le signe de x(x − 4) : positif sur ]−∞, 0[ et ]4, +∞[, négatif sur ]0, 2[ et ]2, 4[.
f(0) = −1 et f(4) = 4 + 1 + 2 = 7.

    x      | −∞          0            2            4          +∞
    f'(x)  |       +     0      −     ||     −     0     +
    f(x)   | −∞    ↗    −1      ↘  −∞ || +∞  ↘     7     ↗    +∞

f admet en 0 un maximum local −1 et en 4 un minimum local 7.

**4.** Pour x ≠ 2, 4 − x ≠ 2 et f(4 − x) = 4 − x + 1 + 4/(2 − x) = 5 − x − 4/(x − 2). Donc f(4 − x) + f(x) = 6 = 2 × 3 : I(2, 3) est un centre de symétrie de 𝒞 (c'est le point d'intersection des deux asymptotes).

**5. a)** Les solutions sont les abscisses des points communs à 𝒞 et à la droite y = m. D'après le tableau :
- m < −1 : deux solutions (une dans ]−∞, 0[, une dans ]0, 2[) ;
- m = −1 : une solution, x = 0 ;
- −1 < m < 7 : aucune solution ;
- m = 7 : une solution, x = 4 ;
- m > 7 : deux solutions (une dans ]2, 4[, une dans ]4, +∞[).

**b)** On trace les asymptotes x = 2 et Δ, on place A(0, −1), (4, 7), I(2, 3), (1, −2), (3, 8), puis les deux branches, symétriques par rapport à I.

**6. a)** x² − x + 2 = (x − 1/2)² + 7/4 > 0, donc f(x) a le signe de x − 2 : f(x) < 0 sur ]−∞, 2[ et f(x) > 0 sur ]2, +∞[.

**b)** Sur ]2, +∞[, g(x) = f(x) : 𝒞' coïncide avec 𝒞. Sur ]−∞, 2[, g(x) = −f(x) : 𝒞' est la symétrique de 𝒞 par rapport à l'axe des abscisses. On garde donc la branche de droite de 𝒞 et on remplace la branche de gauche par sa symétrique par rapport à (O, i) (elle passe par (0, 1) et admet la droite y = −x − 1 comme asymptote en −∞).
