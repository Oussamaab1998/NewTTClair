# 3ème Sc. exp. — Tome 1, Chapitre 9 : Suites réelles

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (nouveau en A5, remplace les deux plans d'épargne, une histoire absente des devoirs) ; exercice 3 = hard (nouveau : uₙ₊₁ = √(2 + uₙ) écrite 2 cos(π/2ⁿ⁺¹)).
- Chapitres (slots) : 3ème Maths et Sc. exp. `suites-reelles` (exercices 1 à 3) ; l'exercice 2 sert aussi en Sc. techniques `suites-reelles` (la récurrence y est enseignée dans le chapitre Suites). L'exercice affine avec sommes, commun aux quatre sections, est l'exercice 3 du chapitre 10 (il utilise des limites).
- Sources suivies : `docs/content/sources/3s-se.md` et `3s-m.md`, chapitre sui (« ni arithmétique ni géométrique », récurrence, uₙ₊₁ = uₙ + 2n + 3 ; la suite √(2 + u) écrite avec un cosinus, sg:409) ; `3s-st.md` SU.
- L'exercice 3 utilise aussi la formule cos 2a = 2 cos² a − 1 (Trigonométrie, tome 2, chapitre 3, déjà vue en DC2 dans les devoirs lus).
- Programme 2006, p. 17–19 : principe de récurrence ; suite croissante, décroissante, majorée, minorée ; suites arithmétiques et géométriques ; suites uₙ = f(n) (f polynôme ou rationnelle) ; suites récurrentes uₙ₊₁ = f(uₙ) avec f affine ou homographique, étudiées au moyen d'une suite auxiliaire géométrique ; représentation des points Aₙ(n, uₙ) et des termes d'une suite récurrente sur un axe.
- Manuel CNP : principe de récurrence (à partir d'un rang n₀) ; si f est croissante (décroissante) sur [0, +∞[, la suite uₙ = f(n) l'est aussi ; construction des termes uₙ₊₁ = f(uₙ) sur l'axe des abscisses avec la droite y = x. Les limites de suites ne sont vues qu'au chapitre 10 : les corrigés n'en utilisent pas.
- Toutes les valeurs sont vérifiées par `check_t1_ch09.py` (calcul exact en fractions).
- Outils autorisés : ceux du chapitre, les chapitres 1 à 8 (fonctions), les suites arithmétiques et géométriques des années précédentes (terme général, somme de termes consécutifs). Pas de limites de suites, pas de logarithme ; calculatrice autorisée.

---

## Exercice 1 — Variations, bornes, suite récurrente homographique

### Partie A

Soit (uₙ) la suite définie pour tout entier naturel n par

    uₙ = (3n + 1) / (n + 2)

1. a) Calculer u₀, u₁, u₂, u₃, u₄ et u₁₀.
   b) Représenter dans un repère orthonormé les points Aₙ(n, uₙ) pour 0 ≤ n ≤ 4. Sur quelle courbe se trouvent ces points ?
2. a) Montrer que pour tout entier naturel n : uₙ = 3 − 5 / (n + 2).
   b) Calculer uₙ₊₁ − uₙ et en déduire le sens de variation de la suite (uₙ).
   c) Montrer que la suite (uₙ) est bornée.
3. Déterminer le plus petit entier naturel n tel que uₙ > 2.99. Justifier que uₙ > 2.99 pour tout entier supérieur ou égal à cet entier.

### Partie B

Soit g la fonction définie sur [0, +∞[ par g(x) = (4x + 2) / (x + 3), et (vₙ) la suite définie par

    v₀ = 0    et    vₙ₊₁ = (4vₙ + 2) / (vₙ + 3)  pour tout entier naturel n

1. a) Calculer v₁, v₂ et v₃.
   b) Montrer que pour tout réel x ≥ 0 : g(x) = 4 − 10 / (x + 3). En déduire que g est strictement croissante sur [0, +∞[.
   c) Dans un repère orthonormé, on trace la courbe 𝒞 de g et la droite Δ d'équation y = x. Expliquer comment placer v₀, v₁, v₂ et v₃ sur l'axe des abscisses. Quelle conjecture peut-on faire ?
2. Montrer par récurrence que pour tout entier naturel n : 0 ≤ vₙ < 2.
3. a) Montrer que pour tout entier naturel n : vₙ₊₁ − vₙ = (2 − vₙ)(vₙ + 1) / (vₙ + 3).
   b) En déduire le sens de variation de la suite (vₙ). La suite (vₙ) est-elle bornée ?
4. Pour tout entier naturel n, on pose wₙ = (vₙ − 2) / (vₙ + 1).
   a) Montrer que (wₙ) est une suite géométrique dont on précisera la raison et le premier terme.
   b) Exprimer wₙ, puis vₙ, en fonction de n.
   c) Vérifier le résultat pour n = 3.

### Corrigé — Partie A

**1. a)** u₀ = 1/2, u₁ = 4/3, u₂ = 7/4, u₃ = 10/5 = 2, u₄ = 13/6, u₁₀ = 31/12.

**b)** Points (valeurs approchées) : A₀(0, 0.5), A₁(1, 1.33), A₂(2, 1.75), A₃(3, 2), A₄(4, 2.17).
On a uₙ = f(n) avec f(x) = (3x + 1) / (x + 2). Les points Aₙ sont sur la courbe de f, qui est une hyperbole (d'après le 2. a), f(x) = 3 − 5 / (x + 2) : centre Ω(−2, 3), asymptotes x = −2 et y = 3).
Sur le dessin, les points montent et restent sous la droite d'équation y = 3 : on conjecture que (uₙ) est croissante et majorée par 3.

**2. a)** 3 − 5 / (n + 2) = (3(n + 2) − 5) / (n + 2) = (3n + 1) / (n + 2) = uₙ.

**b)** uₙ₊₁ − uₙ = [3 − 5 / (n + 3)] − [3 − 5 / (n + 2)] = 5 / (n + 2) − 5 / (n + 3) = 5 / ((n + 2)(n + 3)).
Ce nombre est strictement positif, donc uₙ₊₁ > uₙ pour tout n : la suite (uₙ) est strictement croissante.

**c)** La suite est croissante, donc uₙ ≥ u₀ = 1/2 pour tout n : elle est minorée par 1/2.
Comme 5 / (n + 2) > 0, on a uₙ < 3 pour tout n : elle est majorée par 3.
Ainsi 1/2 ≤ uₙ < 3 pour tout entier naturel n : la suite (uₙ) est bornée.

**3.** Pour tout entier naturel n (avec n + 2 > 0) :

    uₙ > 2.99  ⟺  5 / (n + 2) < 0.01  ⟺  n + 2 > 500  ⟺  n > 498

Le plus petit entier qui convient est n = 499. (On a u₄₉₈ = 3 − 5/500 = 2.99 exactement, qui n'est pas strictement supérieur à 2.99.)
L'équivalence est valable pour tout n, donc uₙ > 2.99 pour tout n ≥ 499 (c'est aussi une conséquence de la croissance de la suite).

### Corrigé — Partie B

**1. a)** v₁ = g(0) = 2/3.
v₂ = g(2/3) = (8/3 + 2) / (2/3 + 3) = (14/3) / (11/3) = 14/11.
v₃ = g(14/11) = (56/11 + 22/11) / (14/11 + 33/11) = 78/47.
(v₁ ≈ 0.67, v₂ ≈ 1.27, v₃ ≈ 1.66.)

**b)** 4 − 10 / (x + 3) = (4x + 12 − 10) / (x + 3) = (4x + 2) / (x + 3) = g(x).
Si 0 ≤ a < b, alors 0 < a + 3 < b + 3, donc 10 / (a + 3) > 10 / (b + 3), puis 4 − 10 / (a + 3) < 4 − 10 / (b + 3), soit g(a) < g(b).
g est strictement croissante sur [0, +∞[.

**c)** On place v₀ = 0 sur l'axe des abscisses. Le point de 𝒞 d'abscisse v₀ a pour ordonnée g(v₀) = v₁ : on lit v₁ sur l'axe des ordonnées.
Pour ramener v₁ sur l'axe des abscisses, on utilise Δ : le point de Δ d'ordonnée v₁ a pour abscisse v₁.
On recommence : trait vertical jusqu'à 𝒞, trait horizontal jusqu'à Δ, trait vertical jusqu'à l'axe des abscisses. On obtient v₂, puis v₃. Le tracé forme un « escalier » entre 𝒞 et Δ.
𝒞 et Δ se coupent au point I(2, 2), car g(2) = 10/5 = 2.
Conjecture : la suite (vₙ) est croissante, ses termes restent inférieurs à 2 et se rapprochent de 2.

**2.** Notons Pₙ la propriété « 0 ≤ vₙ < 2 ».

- P₀ est vraie : v₀ = 0.
- Supposons Pₙ vraie. Alors vₙ ≥ 0, donc vₙ + 3 ≠ 0 et vₙ₊₁ = g(vₙ) existe. Comme g est strictement croissante sur [0, +∞[ et 0 ≤ vₙ < 2 : g(0) ≤ g(vₙ) < g(2), soit 2/3 ≤ vₙ₊₁ < 2. Donc Pₙ₊₁ est vraie.

D'après le principe de récurrence, 0 ≤ vₙ < 2 pour tout entier naturel n.

**3. a)** vₙ₊₁ − vₙ = (4vₙ + 2) / (vₙ + 3) − vₙ = (4vₙ + 2 − vₙ² − 3vₙ) / (vₙ + 3) = (−vₙ² + vₙ + 2) / (vₙ + 3).
Or (2 − vₙ)(vₙ + 1) = 2vₙ + 2 − vₙ² − vₙ = −vₙ² + vₙ + 2. D'où l'égalité.

**b)** D'après le 2., 0 ≤ vₙ < 2, donc 2 − vₙ > 0, vₙ + 1 > 0 et vₙ + 3 > 0. Ainsi vₙ₊₁ − vₙ > 0 : la suite (vₙ) est strictement croissante.
Elle est minorée par v₀ = 0 et majorée par 2 : elle est bornée.

**4. a)** Comme vₙ ≥ 0, vₙ + 1 > 0 et wₙ est bien défini. On calcule :

    vₙ₊₁ − 2 = (4vₙ + 2 − 2vₙ − 6) / (vₙ + 3) = 2(vₙ − 2) / (vₙ + 3)
    vₙ₊₁ + 1 = (4vₙ + 2 + vₙ + 3) / (vₙ + 3) = 5(vₙ + 1) / (vₙ + 3)

Donc wₙ₊₁ = 2(vₙ − 2) / (5(vₙ + 1)) = (2/5) wₙ.
(wₙ) est une suite géométrique de raison 2/5 et de premier terme w₀ = (0 − 2) / (0 + 1) = −2.

**b)** wₙ = −2 × (2/5)ⁿ = −2 × 0.4ⁿ.
De wₙ(vₙ + 1) = vₙ − 2, on tire vₙ(1 − wₙ) = 2 + wₙ. Comme wₙ < 0, 1 − wₙ ≠ 0, donc

    vₙ = (2 + wₙ) / (1 − wₙ) = (2 − 2 × 0.4ⁿ) / (1 + 2 × 0.4ⁿ)

**c)** Pour n = 3 : 0.4³ = 0.064, donc v₃ = (2 − 0.128) / (1 + 0.128) = 1.872 / 1.128 = 78/47. On retrouve la valeur du 1. a).

---

## Exercice 2 — Une suite définie par uₙ₊₁ = uₙ + 2n + 3

Soit (uₙ) la suite définie par

    u₀ = 1    et    uₙ₊₁ = uₙ + 2n + 3  pour tout entier naturel n

1. a) Calculer u₁, u₂ et u₃.
   b) Montrer que la suite (uₙ) n'est ni arithmétique ni géométrique.
2. Étudier le sens de variation de la suite (uₙ).
3. a) Quelle conjecture peut-on faire sur l'expression de uₙ en fonction de n ?
   b) Démontrer cette conjecture par récurrence.
4. Pour tout entier naturel n, on pose vₙ = uₙ₊₁ − uₙ.
   a) Montrer que (vₙ) est une suite arithmétique dont on précisera la raison et le premier terme.
   b) Calculer, pour n ≥ 1, la somme v₀ + v₁ + ... + vₙ₋₁ de deux façons, et retrouver l'expression de uₙ.
5. Déterminer le plus petit entier naturel n tel que uₙ > 2026.

### Corrigé

**1. a)** u₁ = u₀ + 0 + 3 = 4 ; u₂ = u₁ + 2 + 3 = 9 ; u₃ = u₂ + 4 + 3 = 16.

**b)** u₁ − u₀ = 3 et u₂ − u₁ = 5 : ces différences ne sont pas égales, donc (uₙ) n'est pas arithmétique.
u₁/u₀ = 4 et u₂/u₁ = 9/4 : ces quotients ne sont pas égaux, donc (uₙ) n'est pas géométrique.

**2.** Pour tout entier naturel n, uₙ₊₁ − uₙ = 2n + 3 > 0 : la suite (uₙ) est strictement croissante.

**3. a)** u₀ = 1 = 1², u₁ = 4 = 2², u₂ = 9 = 3², u₃ = 16 = 4² : on conjecture que uₙ = (n + 1)² pour tout entier naturel n.

**b)** Notons P(n) : « uₙ = (n + 1)² ».
- Initialisation : u₀ = 1 = (0 + 1)², donc P(0) est vraie.
- Hérédité : soit n un entier naturel tel que P(n) est vraie, c'est-à-dire uₙ = (n + 1)². Alors
  uₙ₊₁ = (n + 1)² + 2n + 3 = n² + 2n + 1 + 2n + 3 = n² + 4n + 4 = (n + 2)², donc P(n + 1) est vraie.
- Conclusion : pour tout entier naturel n, uₙ = (n + 1)².

**4. a)** vₙ = uₙ₊₁ − uₙ = 2n + 3. Pour tout n, vₙ₊₁ − vₙ = 2(n + 1) + 3 − (2n + 3) = 2 : (vₙ) est arithmétique de raison 2 et de premier terme v₀ = 3.

**b)** Première façon : v₀ + v₁ + ... + vₙ₋₁ = (u₁ − u₀) + (u₂ − u₁) + ... + (uₙ − uₙ₋₁) = uₙ − u₀ = uₙ − 1.
Deuxième façon : c'est la somme de n termes consécutifs d'une suite arithmétique, égale à n × (premier terme + dernier terme)/2 = n(3 + 2n + 1)/2 = n(n + 2).
Donc uₙ = 1 + n(n + 2) = n² + 2n + 1 = (n + 1)². (Cette égalité est aussi vraie pour n = 0.)

**5.** uₙ > 2026 ⟺ (n + 1)² > 2026. Or 45² = 2025 et 46² = 2116. Comme n + 1 > 0, (n + 1)² > 2026 ⟺ n + 1 ≥ 46 ⟺ n ≥ 45.
Le plus petit entier cherché est n = 45 (u₄₄ = 2025 et u₄₅ = 2116).

---

## Exercice 3 — La suite uₙ₊₁ = √(2 + uₙ) et les cosinus de π/2ⁿ

Soit (uₙ) la suite définie par

    u₀ = 0    et    uₙ₊₁ = √(2 + uₙ)  pour tout entier naturel n

1. a) Calculer u₁ et u₂ (valeurs exactes).
   b) Montrer par récurrence que pour tout entier naturel n, uₙ est bien défini et 0 ≤ uₙ < 2.
2. a) Montrer que pour tout entier naturel n : uₙ₊₁² − uₙ² = (2 − uₙ)(1 + uₙ).
   b) En déduire que la suite (uₙ) est strictement croissante.
3. On rappelle que pour tout réel a : cos 2a = 2 cos² a − 1.
   a) Montrer que pour tout réel θ de [0, π] : 2 + 2 cos θ = 4 cos²(θ/2), puis que √(2 + 2 cos θ) = 2 cos(θ/2).
   b) Montrer par récurrence que pour tout entier naturel n : uₙ = 2 cos(π/2ⁿ⁺¹).
   c) En déduire les valeurs exactes de cos(π/8) et de cos(π/16).
4. a) Montrer que pour tout entier naturel n : 2 − uₙ = 4 sin²(π/2ⁿ⁺²).
   b) Retrouver ainsi que uₙ < 2 pour tout n.

### Corrigé

**1. a)** u₁ = √(2 + 0) = √2 ; u₂ = √(2 + √2).

**b)** Notons P(n) : « uₙ est défini et 0 ≤ uₙ < 2 ».
- P(0) est vraie : u₀ = 0.
- Si P(n) est vraie, alors 2 + uₙ ≥ 2 > 0, donc uₙ₊₁ = √(2 + uₙ) est défini et uₙ₊₁ ≥ 0. De plus 2 + uₙ < 4, et la fonction racine carrée est strictement croissante sur [0, +∞[, donc uₙ₊₁ < √4 = 2. P(n + 1) est vraie.
- Donc pour tout n : 0 ≤ uₙ < 2.

**2. a)** uₙ₊₁² − uₙ² = 2 + uₙ − uₙ² et (2 − uₙ)(1 + uₙ) = 2 + 2uₙ − uₙ − uₙ² = 2 + uₙ − uₙ².

**b)** D'après 1. b), 2 − uₙ > 0 et 1 + uₙ > 0, donc uₙ₊₁² − uₙ² > 0, c'est-à-dire (uₙ₊₁ − uₙ)(uₙ₊₁ + uₙ) > 0.
Comme uₙ₊₁ + uₙ ≥ uₙ₊₁ = √(2 + uₙ) > 0, on obtient uₙ₊₁ − uₙ > 0 : la suite est strictement croissante.

**3. a)** Avec a = θ/2 : cos θ = 2 cos²(θ/2) − 1, donc 2 + 2 cos θ = 4 cos²(θ/2).
Pour θ ∈ [0, π], θ/2 ∈ [0, π/2], donc cos(θ/2) ≥ 0 et √(4 cos²(θ/2)) = 2 |cos(θ/2)| = 2 cos(θ/2).

**b)** Notons Q(n) : « uₙ = 2 cos(π/2ⁿ⁺¹) ».
- Q(0) : 2 cos(π/2) = 0 = u₀.
- Si Q(n) est vraie, posons θ = π/2ⁿ⁺¹ ∈ [0, π]. Alors uₙ₊₁ = √(2 + 2 cos θ) = 2 cos(θ/2) = 2 cos(π/2ⁿ⁺²) : Q(n + 1) est vraie.
- Donc uₙ = 2 cos(π/2ⁿ⁺¹) pour tout entier naturel n.

**c)** u₂ = 2 cos(π/8), donc cos(π/8) = √(2 + √2)/2.
u₃ = √(2 + u₂) = √(2 + √(2 + √2)) = 2 cos(π/16), donc cos(π/16) = √(2 + √(2 + √2))/2.

**4. a)** D'après le rappel, cos 2a = 2 cos² a − 1 = 2(1 − sin² a) − 1 = 1 − 2 sin² a, donc 1 − cos 2a = 2 sin² a. Avec a = π/2ⁿ⁺² :
2 − uₙ = 2 − 2 cos(π/2ⁿ⁺¹) = 2(1 − cos(2 × π/2ⁿ⁺²)) = 4 sin²(π/2ⁿ⁺²).

**b)** Pour tout n, 0 < π/2ⁿ⁺² ≤ π/4, donc sin(π/2ⁿ⁺²) > 0 et 2 − uₙ > 0 : uₙ < 2.
