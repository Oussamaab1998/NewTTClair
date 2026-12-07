# 3ème Sc. exp. — Tome 1, Chapitre 10 : Limites de suites réelles

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = basic (raccourci en A5 : la question sur le développement décimal périodique et la question sur la définition de la convergence ont été retirées ; en A6, la suite affine de la question 4 a été remplacée par des limites de suites géométriques, pour ne pas répéter l'exercice 3) ; exercice 2 = hard (nouveau en A5, remplace « des fractions qui s'approchent de √2 », absent des devoirs : inégalité de contraction et somme Sₙ/n) ; exercice 3 = devoir (nouveau : suite récurrente affine, suite géométrique auxiliaire, limites et sommes).
- Chapitres (slots) : 3ème Maths et Sc. exp. `limites-de-suites-reelles` (exercices 1 à 3) ; l'exercice 3 sert aussi en Sc. techniques et en Sc. de l'informatique `suites-reelles` (il n'utilise ni la récurrence ni l'étude de fonctions, et la limite de qⁿ fait partie du chapitre Suites dans ces deux sections).
- Sources suivies : `docs/content/sources/3s-se.md` et `3s-m.md`, chapitre lsu (limite par la forme explicite ; |uₙ₊₁ − 2| ≤ k|uₙ − 2| puis ≤ kⁿ ; Sₙ et lim Sₙ/n) ; `3s-st.md` SU et `3s-si.md` SU pour l'exercice 3 (« ni arithmétique ni géométrique », suite auxiliaire, deux sommes).
- Programme 2006, p. 17–19 : définition d'une suite convergente et d'une suite tendant vers l'infini ; théorèmes de comparaison (démontrés à partir de la définition) ; limite d'une suite uₙ = f(n) (f polynôme ou rationnelle) ; limite d'une suite arithmétique ou géométrique ; somme de n termes d'une suite géométrique ; écriture fractionnaire d'un développement décimal illimité périodique ; limite d'une suite récurrente uₙ₊₁ = f(uₙ) (f affine ou homographique) au moyen d'une suite auxiliaire géométrique ; suites homographiques de rationnels qui convergent vers un irrationnel.
- Manuel CNP : définition avec ε et N ; unicité de la limite et opérations sur les limites (admis) ; si f(x) tend vers L quand x tend vers +∞, alors f(n) tend vers L ; (uₙ) converge vers L ⟺ (|uₙ − L|) converge vers 0 ; comparaison : 0 ≤ |uₙ| ≤ vₙ avec vₙ → 0, vₙ ≤ uₙ avec vₙ → +∞, uₙ ≤ vₙ avec vₙ → −∞ ; limite de qⁿ (q > 1 : +∞ ; |q| < 1 : 0 ; q ≤ −1 : pas de limite).
- Toutes les valeurs sont vérifiées par `check_t1_ch10.py` (calcul exact en fractions).
- Outils autorisés : ceux du chapitre et des chapitres 1 à 9 (limites de fonctions, principe de récurrence). Pas de théorème « suite monotone et bornée » (hors programme de 3ème), pas de logarithme ; calculatrice autorisée.

---

## Exercice 1 — Techniques de calcul de limites

1. Déterminer la limite de chacune des suites suivantes.
   a) uₙ = (2n² − 3n + 1) / (n² + 4), n ≥ 0.
   b) vₙ = √(n² + 3n) − n, n ≥ 1. (On pourra multiplier et diviser par l'expression conjuguée.)
2. a) Soit wₙ = (3n + 2 cos n) / (n + 1), n ≥ 0. Montrer que |wₙ − 3| ≤ 5 / (n + 1) pour tout n, puis en déduire la limite de (wₙ).
   b) Soit tₙ = 5 sin n − n², n ≥ 0. Montrer que tₙ ≤ 5 − n² pour tout n, puis en déduire la limite de (tₙ).
3. Déterminer la limite de la suite définie par sₙ = (4ⁿ + 3ⁿ) / (2 × 4ⁿ − 1), n ≥ 0.
4. Déterminer la limite de chacune des suites suivantes, définies pour n ≥ 0 :
   a) aₙ = (5/4)ⁿ      b) bₙ = 3 + 2 × (−0.9)ⁿ      c) cₙ = (2ⁿ − 5ⁿ)/3ⁿ

### Corrigé

**1. a)** uₙ = h(n) avec h(x) = (2x² − 3x + 1) / (x² + 4). En +∞, une fonction rationnelle a la même limite que le quotient de ses termes de plus haut degré : 2x² / x² = 2. Donc h(x) tend vers 2 quand x tend vers +∞, et lim uₙ = 2.
(Autre rédaction : pour n ≥ 1, uₙ = (2 − 3/n + 1/n²) / (1 + 4/n²), et 1/n, 1/n² tendent vers 0.)

**b)** Pour n ≥ 1 :

    vₙ = (n² + 3n − n²) / (√(n² + 3n) + n) = 3n / (n √(1 + 3/n) + n) = 3 / (√(1 + 3/n) + 1)

Pour x > 0, posons h(x) = 3 / (√(1 + 3/x) + 1). On a vₙ = h(n). Quand x tend vers +∞, 1 + 3/x tend vers 1, donc √(1 + 3/x) tend vers 1 (limites de fonctions, chapitre 4), et lim(x→+∞) h(x) = 3 / (1 + 1) = 3/2. Donc lim vₙ = 3/2.

**2. a)** wₙ − 3 = (3n + 2 cos n − 3n − 3) / (n + 1) = (2 cos n − 3) / (n + 1).
Comme −1 ≤ cos n ≤ 1, on a −5 ≤ 2 cos n − 3 ≤ −1, donc |2 cos n − 3| ≤ 5 et 0 ≤ |wₙ − 3| ≤ 5 / (n + 1).
La suite (5 / (n + 1)) tend vers 0, donc, par comparaison, |wₙ − 3| tend vers 0 : lim wₙ = 3.

**b)** sin n ≤ 1, donc 5 sin n ≤ 5 et tₙ ≤ 5 − n².
lim (5 − n²) = −∞. Par comparaison (tₙ ≤ 5 − n² et 5 − n² tend vers −∞), lim tₙ = −∞.

**3.** En divisant le numérateur et le dénominateur par 4ⁿ :

    sₙ = (1 + (3/4)ⁿ) / (2 − (1/4)ⁿ)

Comme 0 < 3/4 < 1 et 0 < 1/4 < 1, (3/4)ⁿ et (1/4)ⁿ tendent vers 0. Donc lim sₙ = 1/2.

**4. a)** 5/4 > 1, donc lim (5/4)ⁿ = +∞.

**b)** |−0.9| < 1, donc (−0.9)ⁿ tend vers 0 et lim bₙ = 3.

**c)** cₙ = (2/3)ⁿ − (5/3)ⁿ. Comme 0 < 2/3 < 1, (2/3)ⁿ tend vers 0 ; comme 5/3 > 1, (5/3)ⁿ tend vers +∞. Donc lim cₙ = −∞.

---


## Exercice 2 — Une inégalité de contraction et la limite de Sₙ/n

Soit f la fonction définie sur [0, +∞[ par f(x) = (x + 6)/(x + 2), et (uₙ) la suite définie par

    u₀ = 1    et    uₙ₊₁ = (uₙ + 6)/(uₙ + 2)  pour tout entier naturel n

1. a) Calculer u₁ et u₂.
   b) Vérifier que pour tout x ≥ 0 : f(x) = 1 + 4/(x + 2). En déduire que f est décroissante sur [0, +∞[ et que f([1, 3]) ⊂ [1, 3].
   c) Montrer par récurrence que pour tout entier naturel n : 1 ≤ uₙ ≤ 3.
   d) La suite (uₙ) est-elle monotone ?
2. a) Montrer que pour tout entier naturel n : uₙ₊₁ − 2 = −(uₙ − 2)/(uₙ + 2).
   b) En déduire que pour tout entier naturel n : |uₙ₊₁ − 2| ≤ (1/3)|uₙ − 2|.
   c) Montrer par récurrence que pour tout entier naturel n : |uₙ − 2| ≤ (1/3)ⁿ.
   d) En déduire que la suite (uₙ) converge et donner sa limite.
   e) Déterminer un entier N tel que, pour tout n ≥ N, |uₙ − 2| < 10⁻⁴.
3. Pour tout entier n ≥ 1, on pose Sₙ = u₀ + u₁ + ... + uₙ₋₁.
   a) Montrer que pour tout n ≥ 1 : |Sₙ − 2n| ≤ 1 + 1/3 + ... + (1/3)ⁿ⁻¹, puis que |Sₙ − 2n| < 3/2.
   b) En déduire la limite de Sₙ/n.

### Corrigé

**1. a)** u₁ = (1 + 6)/(1 + 2) = 7/3 ; u₂ = (7/3 + 6)/(7/3 + 2) = (25/3)/(13/3) = 25/13.

**b)** 1 + 4/(x + 2) = (x + 2 + 4)/(x + 2) = (x + 6)/(x + 2) = f(x).
Si 0 ≤ a < b, alors a + 2 < b + 2, donc 4/(a + 2) > 4/(b + 2) et f(a) > f(b) : f est (strictement) décroissante sur [0, +∞[.
Pour x ∈ [1, 3] : f(3) ≤ f(x) ≤ f(1), avec f(3) = 9/5 et f(1) = 7/3. Or [9/5, 7/3] ⊂ [1, 3]. Donc f([1, 3]) ⊂ [1, 3].

**c)** u₀ = 1 ∈ [1, 3]. Si uₙ ∈ [1, 3], alors uₙ₊₁ = f(uₙ) ∈ [1, 3] d'après b). Donc 1 ≤ uₙ ≤ 3 pour tout n.

**d)** u₀ = 1 < u₁ = 7/3 et u₂ = 25/13 < u₁ : la suite n'est ni croissante ni décroissante.

**2. a)** uₙ₊₁ − 2 = (uₙ + 6 − 2uₙ − 4)/(uₙ + 2) = (2 − uₙ)/(uₙ + 2) = −(uₙ − 2)/(uₙ + 2).

**b)** D'après 1. c), uₙ + 2 ≥ 3, donc 1/(uₙ + 2) ≤ 1/3 et |uₙ₊₁ − 2| = |uₙ − 2|/(uₙ + 2) ≤ (1/3)|uₙ − 2|.

**c)** |u₀ − 2| = 1 = (1/3)⁰. Si |uₙ − 2| ≤ (1/3)ⁿ, alors |uₙ₊₁ − 2| ≤ (1/3)|uₙ − 2| ≤ (1/3)ⁿ⁺¹. Donc |uₙ − 2| ≤ (1/3)ⁿ pour tout n.

**d)** 0 < 1/3 < 1, donc (1/3)ⁿ tend vers 0. Comme 0 ≤ |uₙ − 2| ≤ (1/3)ⁿ, par comparaison |uₙ − 2| tend vers 0 : la suite (uₙ) converge vers 2.

**e)** Il suffit que (1/3)ⁿ < 10⁻⁴, c'est-à-dire 3ⁿ > 10 000. Or 3⁸ = 6561 et 3⁹ = 19 683, et (3ⁿ) est croissante : N = 9 convient.
(La question demande un entier N, pas le plus petit : tout N tel que la majoration le garantisse est accepté. En calculant les termes, on trouve que l'inégalité |uₙ − 2| < 10⁻⁴ est en fait vraie dès n = 7 ; tout N ≥ 7 est donc correct si l'élève le justifie.)

**3. a)** Sₙ − 2n = (u₀ − 2) + (u₁ − 2) + ... + (uₙ₋₁ − 2). Par l'inégalité triangulaire et 2. c) :

    |Sₙ − 2n| ≤ |u₀ − 2| + ... + |uₙ₋₁ − 2| ≤ 1 + 1/3 + ... + (1/3)ⁿ⁻¹ = (1 − (1/3)ⁿ)/(1 − 1/3) = (3/2)(1 − (1/3)ⁿ) < 3/2

**b)** Pour n ≥ 1 : |Sₙ/n − 2| = |Sₙ − 2n|/n < 3/(2n). Comme 3/(2n) tend vers 0, par comparaison Sₙ/n tend vers 2.

---

## Exercice 3 — Suite récurrente affine, suite géométrique auxiliaire et sommes

Soit (uₙ) la suite définie par

    u₀ = 1    et    uₙ₊₁ = (1/2)uₙ + 3  pour tout entier naturel n

1. a) Calculer u₁ et u₂.
   b) Montrer que la suite (uₙ) n'est ni arithmétique ni géométrique.
2. Pour tout entier naturel n, on pose vₙ = uₙ − 6.
   a) Montrer que (vₙ) est une suite géométrique dont on précisera la raison et le premier terme.
   b) Exprimer vₙ puis uₙ en fonction de n.
   c) En déduire les limites des suites (vₙ) et (uₙ).
3. Montrer que pour tout entier naturel n : uₙ₊₁ − uₙ = 5 × (1/2)ⁿ⁺¹. En déduire le sens de variation de (uₙ).
4. Pour tout entier naturel n, on pose Sₙ = v₀ + v₁ + ... + vₙ et S'ₙ = u₀ + u₁ + ... + uₙ.
   a) Exprimer Sₙ en fonction de n et calculer sa limite.
   b) En déduire S'ₙ en fonction de n, puis la limite de S'ₙ.
5. Déterminer le plus petit entier naturel n tel que uₙ > 5.99.

### Corrigé

**1. a)** u₁ = 1/2 + 3 = 7/2 ; u₂ = 7/4 + 3 = 19/4.

**b)** u₁ − u₀ = 5/2 et u₂ − u₁ = 5/4 : pas arithmétique. u₁/u₀ = 7/2 et u₂/u₁ = (19/4)/(7/2) = 19/14 : pas géométrique.

**2. a)** vₙ₊₁ = uₙ₊₁ − 6 = (1/2)uₙ − 3 = (1/2)(uₙ − 6) = (1/2)vₙ. (vₙ) est géométrique de raison 1/2 et de premier terme v₀ = 1 − 6 = −5.

**b)** vₙ = −5 × (1/2)ⁿ et uₙ = vₙ + 6 = 6 − 5 × (1/2)ⁿ.

**c)** 0 < 1/2 < 1, donc (1/2)ⁿ tend vers 0 : lim vₙ = 0 et lim uₙ = 6.

**3.** uₙ₊₁ − uₙ = −5(1/2)ⁿ⁺¹ + 5(1/2)ⁿ = 5(1/2)ⁿ(1 − 1/2) = 5 × (1/2)ⁿ⁺¹ > 0 : la suite (uₙ) est strictement croissante.

**4. a)** Sₙ est la somme des n + 1 premiers termes de la suite géométrique (vₙ) :

    Sₙ = v₀ × (1 − (1/2)ⁿ⁺¹)/(1 − 1/2) = −10(1 − (1/2)ⁿ⁺¹)

Comme (1/2)ⁿ⁺¹ tend vers 0, lim Sₙ = −10.

**b)** uₖ = vₖ + 6 pour tout k, donc S'ₙ = Sₙ + 6(n + 1) = 6n − 4 + 10 × (1/2)ⁿ⁺¹.
6n − 4 tend vers +∞ et 10 × (1/2)ⁿ⁺¹ tend vers 0, donc lim S'ₙ = +∞.

**5.** uₙ > 5.99 ⟺ 5 × (1/2)ⁿ < 0.01 ⟺ 2ⁿ > 500. Or 2⁸ = 256 et 2⁹ = 512, et (2ⁿ) est croissante : le plus petit entier est n = 9 (u₈ ≈ 5.980 et u₉ ≈ 5.990 2).
