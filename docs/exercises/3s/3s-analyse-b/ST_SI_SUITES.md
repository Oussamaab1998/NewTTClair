# 3ème Sc. techniques et Sc. de l'informatique — Suites réelles

- reviewed: false (à faire relire par un professeur de mathématiques)
- Unité A4 : `3s-analyse-b` (décision D128). L'exercice de niveau devoir commun aux quatre sections (suite affine, suite géométrique auxiliaire, deux sommes) est l'exercice 3 de `docs/exercises/3se/T1_CH10_LIMITES_DE_SUITES.md` ; l'exercice basic de Sc. techniques peut aussi être l'exercice 2 de `docs/exercises/3se/T1_CH09_SUITES_REELLES.md` (récurrence).
- Chapitres (slots) et niveaux :
  - exercice 1 = basic : SI `suites-reelles` (sert aussi en ST `suites-reelles`) ;
  - exercice 2 = hard : SI `suites-reelles` et ST `suites-reelles`.
- Programme 2006 : Sc. techniques p. 23–27 et Sc. de l'informatique p. 28–34 (suites arithmétiques et géométriques, somme de termes consécutifs, limite d'une suite géométrique, suites uₙ₊₁ = f(uₙ) étudiées avec une suite auxiliaire géométrique).
- Sources suivies : `docs/content/sources/3s-si.md` SU (QCM, données d'une suite arithmétique et somme ; suite homographique avec suite auxiliaire) ; `docs/content/sources/3s-st.md` SU (« ni arithmétique ni géométrique », suite auxiliaire (u − 1)/(u + 2), forme explicite, limite).
- En Sc. de l'informatique, le chapitre Suites est le premier de l'année et la récurrence est enseignée plus tard (chapitre Arithmétique) : ces exercices n'utilisent ni la récurrence ni l'étude de fonctions. Quand une propriété de tous les termes est nécessaire, elle est admise dans l'énoncé.
- Notation : les devoirs de Sc. de l'informatique écrivent souvent Uₙ, Vₙ en majuscules ; on garde ici les minuscules des autres sections, sauf dans l'exercice 1 (Partie B).
- Toutes les valeurs sont vérifiées par `check_st_si_suites.py` (calcul exact en fractions).

---

## Exercice 1 — Questions courtes, suite arithmétique et suite géométrique

### Partie A

Répondre par vrai ou faux, avec justification.

1. La suite (aₙ) définie pour n ≥ 0 par aₙ = 1/(n + 1) est arithmétique.
2. Si (bₙ) est géométrique de premier terme b₀ = 3 et de raison −2, alors b₄ = 48.
3. Si (cₙ) est arithmétique avec c₅ = 7 et c₁₀ = 22, alors sa raison est 3.

### Partie B

1. (Uₙ) est une suite arithmétique de raison −3 telle que U₄ = −10.
   a) Calculer U₀ et U₂₀.
   b) Exprimer Uₙ en fonction de n.
   c) Déterminer l'entier n tel que Uₙ = −88.
   d) Calculer la somme S = U₀ + U₁ + ... + U₃₀.
2. (Wₙ) est la suite géométrique de premier terme W₀ = 2 et de raison 3.
   a) Exprimer Wₙ en fonction de n et calculer W₅.
   b) Calculer W₀ + W₁ + ... + W₅.

### Corrigé — Partie A

**1. Faux.** a₀ = 1, a₁ = 1/2, a₂ = 1/3 : a₁ − a₀ = −1/2 et a₂ − a₁ = −1/6 sont différents.

**2. Vrai.** b₄ = b₀ × (−2)⁴ = 3 × 16 = 48.

**3. Vrai.** c₁₀ = c₅ + 5r, donc 22 = 7 + 5r et r = 3.

### Corrigé — Partie B

**1. a)** U₄ = U₀ + 4 × (−3), donc U₀ = −10 + 12 = 2. U₂₀ = U₀ + 20 × (−3) = 2 − 60 = −58.

**b)** Uₙ = U₀ + n × (−3) = 2 − 3n.

**c)** 2 − 3n = −88 ⟺ 3n = 90 ⟺ n = 30.

**d)** S est la somme de 31 termes consécutifs d'une suite arithmétique : S = 31 × (U₀ + U₃₀)/2 = 31 × (2 − 88)/2 = 31 × (−43) = −1333.

**2. a)** Wₙ = W₀ × 3ⁿ = 2 × 3ⁿ ; W₅ = 2 × 243 = 486.

**b)** W₀ + ... + W₅ = W₀ × (1 − 3⁶)/(1 − 3) = 2 × (1 − 729)/(−2) = 728.

---

## Exercice 2 — Suite homographique et suite auxiliaire géométrique

Soit (uₙ) la suite définie par

    u₀ = 0    et    uₙ₊₁ = (3uₙ + 2)/(uₙ + 2)  pour tout entier naturel n

On admet que pour tout entier naturel n, uₙ ≥ 0 (en particulier uₙ + 2 ≠ 0 et uₙ + 1 ≠ 0).

1. a) Calculer u₁, u₂ et u₃.
   b) Montrer que la suite (uₙ) n'est ni arithmétique ni géométrique.
2. Pour tout entier naturel n, on pose vₙ = (uₙ − 2)/(uₙ + 1).
   a) Montrer que pour tout entier naturel n : uₙ₊₁ − 2 = (uₙ − 2)/(uₙ + 2) et uₙ₊₁ + 1 = 4(uₙ + 1)/(uₙ + 2).
   b) En déduire que (vₙ) est une suite géométrique dont on précisera la raison et le premier terme.
   c) Exprimer vₙ en fonction de n.
3. a) Montrer que pour tout entier naturel n : vₙ ≠ 1 et uₙ = (2 + vₙ)/(1 − vₙ).
   b) En déduire que pour tout entier naturel n : uₙ = 2 − 6(1/4)ⁿ/(1 + 2(1/4)ⁿ).
   c) Calculer la limite de (uₙ).
4. a) Montrer que pour tout entier naturel n : uₙ < 2.
   b) Vérifier que uₙ = −1 + 3/(1 + 2(1/4)ⁿ). En déduire que la suite (uₙ) est croissante.
5. On pose Sₙ = v₀ + v₁ + ... + vₙ. Exprimer Sₙ en fonction de n et calculer sa limite.

### Corrigé

**1. a)** u₁ = 2/2 = 1 ; u₂ = 5/3 ; u₃ = (5 + 2)/(5/3 + 2) = 7/(11/3) = 21/11.

**b)** u₁ − u₀ = 1 et u₂ − u₁ = 2/3 : pas arithmétique. u₀ = 0 et u₁ = 1 ≠ 0 : s'il existait q avec u₁ = q u₀, on aurait u₁ = 0 ; donc la suite n'est pas géométrique.

**2. a)** uₙ₊₁ − 2 = (3uₙ + 2 − 2uₙ − 4)/(uₙ + 2) = (uₙ − 2)/(uₙ + 2).
uₙ₊₁ + 1 = (3uₙ + 2 + uₙ + 2)/(uₙ + 2) = (4uₙ + 4)/(uₙ + 2) = 4(uₙ + 1)/(uₙ + 2).

**b)** vₙ₊₁ = (uₙ₊₁ − 2)/(uₙ₊₁ + 1) = [(uₙ − 2)/(uₙ + 2)] × [(uₙ + 2)/(4(uₙ + 1))] = (1/4) × (uₙ − 2)/(uₙ + 1) = (1/4)vₙ.
(vₙ) est géométrique de raison 1/4 et de premier terme v₀ = (0 − 2)/(0 + 1) = −2.

**c)** vₙ = −2 × (1/4)ⁿ.

**3. a)** vₙ < 0, donc vₙ ≠ 1. De vₙ(uₙ + 1) = uₙ − 2 on tire uₙ(vₙ − 1) = −2 − vₙ, d'où uₙ = (2 + vₙ)/(1 − vₙ).

**b)** Avec vₙ = −2(1/4)ⁿ : uₙ = (2 − 2(1/4)ⁿ)/(1 + 2(1/4)ⁿ), et
uₙ − 2 = [2 − 2(1/4)ⁿ − 2 − 4(1/4)ⁿ]/(1 + 2(1/4)ⁿ) = −6(1/4)ⁿ/(1 + 2(1/4)ⁿ).

**c)** 0 < 1/4 < 1, donc (1/4)ⁿ tend vers 0 : 6(1/4)ⁿ/(1 + 2(1/4)ⁿ) tend vers 0/1 = 0, et lim uₙ = 2.

**4. a)** −6(1/4)ⁿ < 0 et 1 + 2(1/4)ⁿ > 0, donc uₙ − 2 < 0 : uₙ < 2.

**b)** −1 + 3/(1 + 2(1/4)ⁿ) = (−1 − 2(1/4)ⁿ + 3)/(1 + 2(1/4)ⁿ) = (2 − 2(1/4)ⁿ)/(1 + 2(1/4)ⁿ) = uₙ.
Quand n augmente, (1/4)ⁿ diminue, donc 1 + 2(1/4)ⁿ diminue (en restant positif) et 3/(1 + 2(1/4)ⁿ) augmente. Précisément, (1/4)ⁿ⁺¹ < (1/4)ⁿ donne 0 < 1 + 2(1/4)ⁿ⁺¹ < 1 + 2(1/4)ⁿ, puis 3/(1 + 2(1/4)ⁿ⁺¹) > 3/(1 + 2(1/4)ⁿ), soit uₙ₊₁ > uₙ. La suite (uₙ) est (strictement) croissante.

**5.** Sₙ = v₀ × (1 − (1/4)ⁿ⁺¹)/(1 − 1/4) = −2 × (4/3)(1 − (1/4)ⁿ⁺¹) = −(8/3)(1 − (1/4)ⁿ⁺¹).
Comme (1/4)ⁿ⁺¹ tend vers 0, lim Sₙ = −8/3.
