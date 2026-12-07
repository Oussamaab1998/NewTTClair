# 2ème Sciences — Tome 2, Chapitre 2 : Suites géométriques

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2005, p. 19 (activités numériques) : reconnaître qu'une suite est géométrique ; déterminer sa raison ; déterminer son terme général (premier terme et raison donnés) ; calculer des sommes de termes consécutifs ; représenter les points Aₙ(n, Uₙ) ; modéliser des situations réelles (en 1ère : pourcentages, intérêts simples et composés).
- Manuel CNP (tome 2, p. 21–31) : (Uₙ) est géométrique s'il existe un réel q tel que Uₙ₊₁ = qUₙ pour tout n ; Vₙ = V₀qⁿ, Vₙ = Vₚqⁿ⁻ᵖ, en particulier Vₙ = V₁qⁿ⁻¹ ; la somme de n termes consécutifs d'une suite géométrique de raison q ≠ 1 est S = a × (1 − qⁿ) / (1 − q), où a est le premier terme de la somme (S = na si q = 1) ; 1 + q + ... + qⁿ = (1 − qⁿ⁺¹) / (1 − q) pour q ≠ 1. Le manuel fait chercher « à la calculatrice » à partir de quel rang un terme dépasse un seuil (pas de logarithme en 2ème année).
- Outils autorisés : ceux du chapitre, le chapitre 1 (suites arithmétiques), le tome 1 (polynômes, second degré) et la 1ère année. Pas de récurrence, pas de limites, pas de logarithme. Les suites définies par Uₙ₊₁ = aUₙ + b ou par une relation homographique sont traitées avec une suite auxiliaire donnée ou guidée par l'énoncé, comme dans 6 des 9 exercices de suites des devoirs lus ; la propriété Uₙ > 2 (exercice 3) est admise. Calculatrice : autorisée (recherche d'un rang).
- Notation du manuel : suite (Uₙ), raison q.
- Toutes les valeurs sont vérifiées par `check_t2_ch02.py` (calcul exact en fractions).
- Niveaux (A5, décision D128) : exercice 1 = basic (gardé : reconnaître, q et U₀ à partir de deux termes, sommes) ; exercice 2 = devoir (nouveau, remplace l'exercice « placer son argent », histoire absente des devoirs : le « rituel » U₁, U₂, ni arithmétique ni géométrique, Vₙ = Uₙ + c géométrique, Uₙ, sommes) ; exercice 3 = hard (nouveau : relation homographique et suite auxiliaire Vₙ = (Uₙ − 2)/(Uₙ − 1)).
- Sources suivies : `docs/content/sources/2s-sc.md`, chapitre 11 ; devoirs de contrôle DC4-16, SG 543, DC5-13, DC5-14, devoirs de synthèse DS1-17, DS2-13, DS2-14, DS2-18 (identifiants de ce fichier).

---

## Exercice 1 — Reconnaître une suite géométrique, terme général, sommes

1. Dans chacun des cas suivants, dire si la suite est géométrique. Si oui, préciser son premier terme et sa raison.
   a) aₙ = 3 × 2ⁿ⁺¹, pour tout n ∈ ℕ.
   b) bₙ = 2ⁿ / 3ⁿ⁻¹, pour tout n ∈ ℕ.
   c) cₙ = n² + 1, pour tout n ∈ ℕ.
   d) d₀ = 4 et 2dₙ₊₁ + dₙ = 0, pour tout n ∈ ℕ.
2. Soit (Uₙ) une suite géométrique telle que U₃ = 54 et U₆ = 1458.
   a) Montrer que la raison q vérifie q³ = 27. Vérifier que q³ − 27 = (q − 3)(q² + 3q + 9) et en déduire q. Calculer U₀.
   b) Exprimer Uₙ en fonction de n.
   c) Les nombres 39366 et 4000 sont-ils des termes de la suite (Uₙ) ?
   d) Calculer les sommes

       S = U₀ + U₁ + ... + U₇        et        S' = U₄ + U₅ + ... + U₉

3. Soit (Vₙ) une suite géométrique telle que V₂ = 20 et V₄ = 5.
   a) Déterminer les valeurs possibles de la raison q.
   b) Pour chacune de ces valeurs, calculer V₀, V₇ et la somme V₀ + V₁ + ... + V₇.
4. a) Calculer la somme T = 3 − 6 + 12 − 24 + ... + 768, dans laquelle chaque terme est égal au précédent multiplié par −2.
   b) Déterminer les réels x tels que x, x + 6 et 4x soient, dans cet ordre, trois termes consécutifs d'une suite géométrique. Préciser à chaque fois la raison.
5. Dans cette question, (Vₙ) est la suite du 3. de raison 1/2.
   a) Dans un repère orthogonal, placer les points Aₙ(n, Vₙ) pour n = 0, 1, 2, 3, 4.
   b) Ces points sont-ils alignés ? La suite (Vₙ) est-elle arithmétique ?
   c) À l'aide de la calculatrice, déterminer le plus petit entier n tel que Vₙ < 0.01.

### Corrigé

**1. a)** Pour tout n ∈ ℕ : aₙ₊₁ = 3 × 2ⁿ⁺² = 2 × (3 × 2ⁿ⁺¹) = 2aₙ.
(aₙ) est géométrique, de premier terme a₀ = 3 × 2 = 6 et de raison 2.

**b)** Pour tout n ∈ ℕ : bₙ = 2ⁿ / 3ⁿ⁻¹ = 3 × 2ⁿ / 3ⁿ = 3 × (2/3)ⁿ, donc bₙ₊₁ = 3 × (2/3)ⁿ⁺¹ = (2/3) bₙ.
(bₙ) est géométrique, de premier terme b₀ = 3 et de raison 2/3.

**c)** c₀ = 1, c₁ = 2, c₂ = 5. Si (cₙ) était géométrique de raison q, on aurait c₁ = qc₀, donc q = 2, puis c₂ = 2c₁ = 4. Or c₂ = 5 : (cₙ) n'est pas géométrique.

**d)** Pour tout n ∈ ℕ : 2dₙ₊₁ = −dₙ, soit dₙ₊₁ = (−1/2) dₙ.
(dₙ) est géométrique, de premier terme d₀ = 4 et de raison −1/2. (d₁ = −2, d₂ = 1, d₃ = −0.5.)

**2. a)** On utilise Vₙ = Vₚqⁿ⁻ᵖ : U₆ = U₃q³, donc 1458 = 54q³ et q³ = 1458 / 54 = 27.
(q − 3)(q² + 3q + 9) = q³ + 3q² + 9q − 3q² − 9q − 27 = q³ − 27.
Donc q³ = 27 ⟺ (q − 3)(q² + 3q + 9) = 0. Le trinôme q² + 3q + 9 a pour discriminant 9 − 36 = −27 < 0 : il ne s'annule pas. Donc q = 3.
Puis U₃ = U₀q³, donc U₀ = 54 / 27 = 2.

**b)** Uₙ = U₀qⁿ = 2 × 3ⁿ pour tout n ∈ ℕ.

**c)** Uₙ = 39366 ⟺ 3ⁿ = 19683. En divisant 19683 par 3 de proche en proche : 19683 → 6561 → 2187 → 729 → 243 → 81 → 27 → 9 → 3 → 1, soit 9 divisions. Donc 19683 = 3⁹ et 39366 = U₉.
Uₙ = 4000 ⟺ 3ⁿ = 2000. Or 3ⁿ est un produit de facteurs impairs, donc impair, alors que 2000 est pair. 4000 n'est pas un terme de la suite.

**d)** S est la somme de 8 termes, de premier terme U₀ = 2 :

    S = 2 × (1 − 3⁸) / (1 − 3) = 2 × (1 − 6561) / (−2) = 6560

S' est la somme de 9 − 4 + 1 = 6 termes, de premier terme U₄ = 2 × 81 = 162 :

    S' = 162 × (1 − 3⁶) / (1 − 3) = 162 × 728 / 2 = 162 × 364 = 58968

Contrôle : S' = U₄ + ... + U₉ = (U₀ + ... + U₉) − (U₀ + ... + U₃) = (3¹⁰ − 1) − (3⁴ − 1) = 59049 − 81 = 58968.

**3. a)** V₄ = V₂q², donc 5 = 20q² et q² = 1/4. Ainsi q = 1/2 ou q = −1/2.

**b)** Dans les deux cas q² = 1/4, et V₂ = V₀q² donne V₀ = 20 / (1/4) = 80.

- Si q = 1/2 : V₇ = 80 × (1/2)⁷ = 80 / 128 = 0.625 et

      V₀ + ... + V₇ = 80 × (1 − (1/2)⁸) / (1 − 1/2) = 160 × 255/256 = 159.375

- Si q = −1/2 : V₇ = 80 × (−1/2)⁷ = −0.625 et

      V₀ + ... + V₇ = 80 × (1 − (−1/2)⁸) / (1 + 1/2) = (160/3) × 255/256 = 53.125

**4. a)** Les termes de T sont 3 × (−2)ᵏ. Comme 768 = 3 × 256 = 3 × (−2)⁸, T contient les termes pour k = 0, 1, ..., 8 : c'est la somme de 9 termes consécutifs d'une suite géométrique de raison −2, de premier terme 3.

    T = 3 × (1 − (−2)⁹) / (1 − (−2)) = 3 × (1 + 512) / 3 = 513

**b)** Supposons que x, x + 6, 4x soient trois termes consécutifs d'une suite géométrique de raison q : x + 6 = qx et 4x = q(x + 6).
En multipliant la première égalité par x + 6 : (x + 6)² = qx(x + 6) = x × q(x + 6) = x × 4x = 4x². Donc

    (x + 6)² − (2x)² = 0  ⟺  (x + 6 − 2x)(x + 6 + 2x) = 0  ⟺  (6 − x)(3x + 6) = 0  ⟺  x = 6 ou x = −2

Réciproquement :

- pour x = 6 : les nombres sont 6, 12, 24, avec 12 = 2 × 6 et 24 = 2 × 12 ; la raison est 2 ;
- pour x = −2 : les nombres sont −2, 4, −8, avec 4 = (−2) × (−2) et −8 = (−2) × 4 ; la raison est −2.

Les réels cherchés sont 6 et −2.

**5. a)** V₀ = 80, V₁ = 40, V₂ = 20, V₃ = 10, V₄ = 5. On place A₀(0, 80), A₁(1, 40), A₂(2, 20), A₃(3, 10) et A₄(4, 5) (par exemple 2 cm pour une unité en abscisse et 1 cm pour 10 unités en ordonnée). D'un point au suivant, l'ordonnée est divisée par 2.

**b)** Le coefficient directeur de (A₀A₁) est (40 − 80) / (1 − 0) = −40, celui de (A₁A₂) est (20 − 40) / (2 − 1) = −20. Ils sont différents : A₀, A₁ et A₂ ne sont pas alignés.
Si (Vₙ) était arithmétique, tous les points Aₙ seraient sur une même droite (cours du chapitre 1). Donc (Vₙ) n'est pas arithmétique (on le voit aussi avec V₁ − V₀ = −40 ≠ V₂ − V₁ = −20).

**c)** Vₙ = 80 × (1/2)ⁿ = 80 / 2ⁿ, donc Vₙ < 0.01 ⟺ 2ⁿ > 80 / 0.01 = 8000.
À la calculatrice : 2¹² = 4096 et 2¹³ = 8192. Comme 2ⁿ⁺¹ = 2 × 2ⁿ > 2ⁿ, les puissances de 2 augmentent avec n : 2ⁿ ≤ 4096 pour n ≤ 12 et 2ⁿ ≥ 8192 pour n ≥ 13.
Le plus petit entier cherché est n = 13 (V₁₂ = 80 / 4096 ≈ 0.0195 et V₁₃ = 80 / 8192 ≈ 0.0098).

---

## Exercice 2 — Suite définie par Uₙ₊₁ = aUₙ + b

Soit (Uₙ) la suite définie par U₀ = 1 et, pour tout n ∈ ℕ,

    Uₙ₊₁ = (1/2)Uₙ + 3

1. a) Calculer U₁ et U₂.
   b) Montrer que la suite (Uₙ) n'est ni arithmétique ni géométrique.
2. Soit c un réel. Pour tout n ∈ ℕ, on pose Vₙ = Uₙ + c.
   a) Montrer que pour tout n ∈ ℕ : Vₙ₊₁ = (1/2)Vₙ + 3 + c/2.
   b) Déterminer c pour que (Vₙ) soit une suite géométrique de raison 1/2. Préciser alors V₀.
3. Dans la suite, c a la valeur trouvée au 2. b).
   a) Exprimer Vₙ, puis Uₙ, en fonction de n.
   b) Montrer que Uₙ < 6 pour tout n ∈ ℕ.
   c) À l'aide de la calculatrice, déterminer le plus petit entier n tel que 6 − Uₙ < 10⁻².
4. Pour tout n ∈ ℕ, on pose Sₙ = V₀ + V₁ + ... + Vₙ et Tₙ = U₀ + U₁ + ... + Uₙ.
   a) Montrer que Sₙ = −10 + 5 × (1/2)ⁿ.
   b) En déduire que Tₙ = 6n − 4 + 5 × (1/2)ⁿ. Vérifier pour n = 3.

### Corrigé

**1. a)** U₁ = (1/2) × 1 + 3 = 7/2 ; U₂ = (1/2) × (7/2) + 3 = 7/4 + 3 = 19/4.

**b)** U₁ − U₀ = 5/2 et U₂ − U₁ = 19/4 − 14/4 = 5/4 : ces différences ne sont pas égales, (Uₙ) n'est pas arithmétique.
U₁ / U₀ = 7/2 et U₂ / U₁ = (19/4) × (2/7) = 19/14 : ces quotients ne sont pas égaux, (Uₙ) n'est pas géométrique.

**2. a)** Pour tout n ∈ ℕ, Uₙ = Vₙ − c, donc

    Vₙ₊₁ = Uₙ₊₁ + c = (1/2)Uₙ + 3 + c = (1/2)(Vₙ − c) + 3 + c = (1/2)Vₙ + 3 + c/2

**b)** Si 3 + c/2 = 0, c'est-à-dire c = −6, alors Vₙ₊₁ = (1/2)Vₙ pour tout n : (Vₙ) est géométrique de raison 1/2.
Réciproquement, si Vₙ₊₁ = (1/2)Vₙ pour tout n, alors d'après a), 3 + c/2 = 0, donc c = −6.
On prend c = −6 ; alors V₀ = U₀ − 6 = −5.

**3. a)** Vₙ = V₀ × (1/2)ⁿ = −5 × (1/2)ⁿ, donc Uₙ = Vₙ + 6 = 6 − 5 × (1/2)ⁿ pour tout n ∈ ℕ.
(Contrôle : U₂ = 6 − 5/4 = 19/4.)

**b)** Pour tout n, 5 × (1/2)ⁿ > 0, donc Uₙ = 6 − 5 × (1/2)ⁿ < 6.

**c)** 6 − Uₙ = 5 × (1/2)ⁿ = 5 / 2ⁿ, donc 6 − Uₙ < 10⁻² ⟺ 2ⁿ > 500.
À la calculatrice : 2⁸ = 256 et 2⁹ = 512 ; les puissances de 2 augmentent avec n. Le plus petit entier cherché est n = 9 (6 − U₈ = 5/256 ≈ 0.0195 et 6 − U₉ = 5/512 ≈ 0.0098).

**4. a)** Sₙ est la somme des n + 1 premiers termes de la suite géométrique (Vₙ), de premier terme −5 et de raison 1/2 ≠ 1 :

    Sₙ = −5 × (1 − (1/2)ⁿ⁺¹) / (1 − 1/2) = −10 × (1 − (1/2)ⁿ⁺¹) = −10 + 10 × (1/2)ⁿ⁺¹ = −10 + 5 × (1/2)ⁿ

**b)** Uₖ = Vₖ + 6 pour tout k, donc, en ajoutant les n + 1 égalités pour k = 0, ..., n :

    Tₙ = Sₙ + 6(n + 1) = −10 + 5 × (1/2)ⁿ + 6n + 6 = 6n − 4 + 5 × (1/2)ⁿ

Pour n = 3 : T₃ = 1 + 7/2 + 19/4 + 43/8 = (8 + 28 + 38 + 43)/8 = 117/8, et 6 × 3 − 4 + 5/8 = 14 + 5/8 = 117/8 (avec U₃ = (1/2)(19/4) + 3 = 43/8).

---

## Exercice 3 — Relation homographique et suite auxiliaire

Soit (Uₙ) la suite définie par U₀ = 3 et, pour tout n ∈ ℕ,

    Uₙ₊₁ = (4Uₙ − 2) / (Uₙ + 1)

On admet que Uₙ > 2 pour tout n ∈ ℕ (en particulier Uₙ + 1 ≠ 0 et Uₙ − 1 ≠ 0).

1. a) Calculer U₁ et U₂.
   b) Montrer que la suite (Uₙ) n'est ni arithmétique ni géométrique.
2. Pour tout n ∈ ℕ, on pose Vₙ = (Uₙ − 2) / (Uₙ − 1).
   a) Montrer que pour tout n ∈ ℕ : Uₙ₊₁ − 2 = 2(Uₙ − 2)/(Uₙ + 1) et Uₙ₊₁ − 1 = 3(Uₙ − 1)/(Uₙ + 1).
   b) En déduire que (Vₙ) est une suite géométrique dont on précisera la raison et le premier terme.
   c) Exprimer Vₙ en fonction de n et vérifier que 0 < Vₙ ≤ 1/2.
3. a) Montrer que pour tout n ∈ ℕ : Uₙ = (2 − Vₙ) / (1 − Vₙ).
   b) En déduire que Uₙ = (4 × 3ⁿ − 2ⁿ) / (2 × 3ⁿ − 2ⁿ). Vérifier pour n = 0, 1 et 2.
4. On pose Sₙ = V₀ + V₁ + ... + Vₙ. Calculer Sₙ en fonction de n et montrer que Sₙ < 3/2.
5. a) Montrer que Uₙ − 2 = Vₙ / (1 − Vₙ).
   b) À l'aide de la calculatrice, déterminer le plus petit entier n tel que Uₙ − 2 < 10⁻².

### Corrigé

**1. a)** U₁ = (12 − 2)/(3 + 1) = 10/4 = 5/2 ; U₂ = (10 − 2)/(5/2 + 1) = 8 × (2/7) = 16/7.

**b)** U₁ − U₀ = −1/2 et U₂ − U₁ = 32/14 − 35/14 = −3/14 : différences différentes, (Uₙ) n'est pas arithmétique.
U₁ / U₀ = 5/6 et U₂ / U₁ = (16/7) × (2/5) = 32/35 : quotients différents, (Uₙ) n'est pas géométrique.

**2. a)** Pour tout n ∈ ℕ (Uₙ + 1 ≠ 0) :

    Uₙ₊₁ − 2 = (4Uₙ − 2 − 2Uₙ − 2)/(Uₙ + 1) = (2Uₙ − 4)/(Uₙ + 1) = 2(Uₙ − 2)/(Uₙ + 1)
    Uₙ₊₁ − 1 = (4Uₙ − 2 − Uₙ − 1)/(Uₙ + 1) = (3Uₙ − 3)/(Uₙ + 1) = 3(Uₙ − 1)/(Uₙ + 1)

**b)** En divisant (Uₙ₊₁ − 1 ≠ 0 et Uₙ − 1 ≠ 0) :

    Vₙ₊₁ = (Uₙ₊₁ − 2)/(Uₙ₊₁ − 1) = [2(Uₙ − 2)/(Uₙ + 1)] × [(Uₙ + 1)/(3(Uₙ − 1))] = (2/3) × (Uₙ − 2)/(Uₙ − 1) = (2/3)Vₙ

(Vₙ) est géométrique de raison 2/3 et de premier terme V₀ = (3 − 2)/(3 − 1) = 1/2.

**c)** Vₙ = (1/2) × (2/3)ⁿ. Comme 0 < (2/3)ⁿ ≤ 1 (produit de n facteurs compris entre 0 et 1), on a 0 < Vₙ ≤ 1/2.

**3. a)** Vₙ(Uₙ − 1) = Uₙ − 2 ⟺ VₙUₙ − Vₙ = Uₙ − 2 ⟺ Uₙ(1 − Vₙ) = 2 − Vₙ. Comme Vₙ ≤ 1/2, 1 − Vₙ ≠ 0 et

    Uₙ = (2 − Vₙ)/(1 − Vₙ)

**b)** Avec Vₙ = 2ⁿ/(2 × 3ⁿ), on multiplie le numérateur et le dénominateur par 2 × 3ⁿ :

    Uₙ = (2 − 2ⁿ/(2 × 3ⁿ)) / (1 − 2ⁿ/(2 × 3ⁿ)) = (4 × 3ⁿ − 2ⁿ)/(2 × 3ⁿ − 2ⁿ)

n = 0 : (4 − 1)/(2 − 1) = 3 = U₀ ; n = 1 : (12 − 2)/(6 − 2) = 5/2 = U₁ ; n = 2 : (36 − 4)/(18 − 4) = 32/14 = 16/7 = U₂.

**4.** Somme de n + 1 termes d'une suite géométrique de raison 2/3 ≠ 1 :

    Sₙ = (1/2) × (1 − (2/3)ⁿ⁺¹)/(1 − 2/3) = (3/2)(1 − (2/3)ⁿ⁺¹)

Comme (2/3)ⁿ⁺¹ > 0, Sₙ < 3/2.

**5. a)** Uₙ − 2 = (2 − Vₙ)/(1 − Vₙ) − 2 = (2 − Vₙ − 2 + 2Vₙ)/(1 − Vₙ) = Vₙ/(1 − Vₙ).

**b)** À la calculatrice : U₉ − 2 = V₉/(1 − V₉) ≈ 0.0132 et U₁₀ − 2 = V₁₀/(1 − V₁₀) ≈ 0.0087. De plus Vₙ/(1 − Vₙ) diminue quand n augmente (Vₙ diminue, donc le numérateur diminue et le dénominateur augmente).
Le plus petit entier cherché est n = 10.
