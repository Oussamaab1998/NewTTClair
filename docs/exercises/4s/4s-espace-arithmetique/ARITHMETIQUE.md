# 4ème année (Bac) — Arithmétique (Maths : divisibilité, identité de Bézout ; Info : arithmétique)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Slots (thème B16 de `docs/content/SHARING.md` : même texte de programme en Maths et en Info ; Fermat et inverse modulo n en extra Maths) :
  - Exercice 1 (basic) : `4s-si.arithmetique`, `4s-m.divisibilite` ;
  - Exercice 2 (devoir) : `4s-si.arithmetique`, `4s-m.divisibilite` ;
  - Exercice 3 (basic) : `4s-si.arithmetique`, `4s-m.identite-de-bezout` ;
  - Exercice 4 (devoir) : `4s-si.arithmetique`, `4s-m.identite-de-bezout` ;
  - Exercice 5 (devoir, extra Maths : petit théorème de Fermat, inverse modulo n) : `4s-m.divisibilite`.
  - Les exercices « hard » sont des exercices de bac : `BAC_ESPACE_ARITHMETIQUE.md` (bac Maths 2023 contrôle ex. 4 et 2024 principale ex. 4, bac Info 2025 principale ex. 2).
- Programme 2006 : 4ème Maths p. 44–51 (divisibilité dans ℤ, identité de Bézout), Sc. info p. 64–70 (arithmétique).
- Sources suivies : `docs/content/sources/4s-m.md` (blocs `divisibilite` et `identite-de-bezout`), `docs/content/sources/4s-si.md` (bloc `arithmetique` : pas de Fermat ni de théorème de l'inverse en Info ; tableaux de restes, ax + by = c, PGCD(aₙ, bₙ) ∈ {1, d}, système de deux congruences, problème d'argent ou de colis).
- Outils autorisés : division euclidienne, congruences modulo n, récurrence, PGCD et algorithme d'Euclide, théorème de Bézout, lemme de Gauss ; en Maths seulement (exercice 5) : petit théorème de Fermat, inverse modulo n.
- Notation : a ≡ b [n] ; PGCD(a, b) (en Maths on écrit aussi a ∧ b) ; ℤ × ℤ.
- Toutes les valeurs sont vérifiées par `check_arithmetique.py` (calcul en entiers ; chaque propriété « pour tout entier » est contrôlée sur un système complet de restes ou sur un long intervalle).

---

## Exercice 1 — Restes des puissances, divisibilité

1. a) Vérifier que 2³ ≡ 1 [7].
   b) En déduire, suivant les valeurs de l'entier naturel n, le reste de la division euclidienne de 2ⁿ par 7.
   c) Déterminer le reste de 2²⁰²⁶ modulo 7.
   d) Montrer que pour tout entier naturel n, 2³ⁿ⁺² + 3 est divisible par 7.
2. a) Vérifier que 9 ≡ 2 [7].
   b) Montrer que pour tout entier naturel n, 3²ⁿ⁺¹ + 2ⁿ⁺² est divisible par 7.
3. a) Recopier et compléter le tableau suivant.

   | Reste de x modulo 5 | 0 | 1 | 2 | 3 | 4 |
   |---|---|---|---|---|---|
   | Reste de x² modulo 5 | | | | | |

   b) En déduire que l'équation x² − 5y = 3 n'admet aucune solution dans ℤ × ℤ.

### Corrigé

**1. a)** 2³ = 8 = 7 + 1, donc 2³ ≡ 1 [7].

**b)** Soit n = 3k + r avec r ∈ {0, 1, 2}. Alors 2ⁿ = (2³)ᵏ × 2ʳ ≡ 1ᵏ × 2ʳ ≡ 2ʳ [7].
- si n ≡ 0 [3], 2ⁿ ≡ 1 [7] (reste 1) ;
- si n ≡ 1 [3], 2ⁿ ≡ 2 [7] (reste 2) ;
- si n ≡ 2 [3], 2ⁿ ≡ 4 [7] (reste 4).

**c)** 2026 = 3 × 675 + 1, donc 2026 ≡ 1 [3] et 2²⁰²⁶ ≡ 2 [7] : le reste est 2.

**d)** 2³ⁿ⁺² = (2³)ⁿ × 4 ≡ 4 [7], donc 2³ⁿ⁺² + 3 ≡ 4 + 3 = 7 ≡ 0 [7] : 7 divise 2³ⁿ⁺² + 3.

**2. a)** 9 = 7 + 2, donc 9 ≡ 2 [7].

**b)** 3²ⁿ⁺¹ = 3 × 9ⁿ ≡ 3 × 2ⁿ [7] et 2ⁿ⁺² = 4 × 2ⁿ.
Donc 3²ⁿ⁺¹ + 2ⁿ⁺² ≡ 3 × 2ⁿ + 4 × 2ⁿ = 7 × 2ⁿ ≡ 0 [7].
(On peut aussi raisonner par récurrence : si uₙ = 3²ⁿ⁺¹ + 2ⁿ⁺² est divisible par 7, alors uₙ₊₁ = 9 × 3²ⁿ⁺¹ + 2 × 2ⁿ⁺² = 2uₙ + 7 × 3²ⁿ⁺¹ est divisible par 7 ; et u₀ = 3 + 4 = 7.)

**3. a)**

| Reste de x modulo 5 | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Reste de x² modulo 5 | 0 | 1 | 4 | 4 | 1 |

**b)** Si (x, y) est solution, x² = 5y + 3, donc x² ≡ 3 [5]. D'après le tableau, le reste de x² modulo 5 est 0, 1 ou 4, jamais 3 : contradiction. L'équation n'a aucune solution dans ℤ × ℤ.

---

## Exercice 2 — PGCD dépendant de n, cycle de restes

Pour tout entier naturel n, on pose a = n + 4 et b = 2n + 3.

1. a) Calculer 2a − b. En déduire que tout diviseur commun à a et b divise 5.
   b) En déduire que PGCD(a, b) ∈ {1, 5}.
   c) Montrer que PGCD(a, b) = 5 si et seulement si n ≡ 1 [5].
   d) Application : déterminer PGCD(2030, 4055).
2. a) Déterminer, suivant les valeurs de n, le reste de 3ⁿ modulo 5.
   b) En déduire le reste de 3²⁰²⁶ modulo 5.
   c) Déterminer les entiers naturels n tels que 3ⁿ ≡ 4 [5].
   d) Montrer que pour tout entier naturel n, 3⁴ⁿ⁺² + 1 est divisible par 10.
3. Déterminer les entiers naturels n ≤ 40 tels que PGCD(n + 4, 2n + 3) = 5 et 3ⁿ ≡ 4 [5].

### Corrigé

**1. a)** 2a − b = 2n + 8 − 2n − 3 = 5. Si d divise a et b, il divise 2a − b = 5.

**b)** PGCD(a, b) est un diviseur positif commun à a et b, donc il divise 5 : PGCD(a, b) ∈ {1, 5}.

**c)** PGCD(a, b) = 5 ⟺ 5 divise a et b.
- Si 5 divise a et b, alors 5 divise a = n + 4, donc n ≡ −4 ≡ 1 [5].
- Réciproquement, si n ≡ 1 [5], alors a = n + 4 ≡ 5 ≡ 0 [5] et b = 2n + 3 ≡ 5 ≡ 0 [5] : 5 divise a et b, donc PGCD(a, b) = 5.

**d)** 2030 = 2026 + 4 et 4055 = 2 × 2026 + 3 : c'est n = 2026. 2026 = 5 × 405 + 1, donc 2026 ≡ 1 [5] et PGCD(2030, 4055) = 5.

**2. a)** 3¹ ≡ 3, 3² = 9 ≡ 4, 3³ ≡ 12 ≡ 2, 3⁴ ≡ 6 ≡ 1 [5]. Pour n = 4k + r (r ∈ {0, 1, 2, 3}), 3ⁿ = (3⁴)ᵏ × 3ʳ ≡ 3ʳ [5] :

| n modulo 4 | 0 | 1 | 2 | 3 |
|---|---|---|---|---|
| reste de 3ⁿ modulo 5 | 1 | 3 | 4 | 2 |

**b)** 2026 = 4 × 506 + 2, donc 3²⁰²⁶ ≡ 3² ≡ 4 [5] : le reste est 4.

**c)** D'après le tableau, 3ⁿ ≡ 4 [5] ⟺ n ≡ 2 [4] ⟺ n = 4k + 2, k ∈ ℕ.

**d)** 3⁴ = 81 ≡ 1 [10], donc 3⁴ⁿ⁺² = 81ⁿ × 9 ≡ 9 [10] et 3⁴ⁿ⁺² + 1 ≡ 10 ≡ 0 [10].

**3.** Il faut n ≡ 1 [5] (question 1.c) et n ≡ 2 [4] (question 2.c).
Les n ≤ 40 tels que n ≡ 2 [4] sont 2, 6, 10, 14, 18, 22, 26, 30, 34, 38 ; parmi eux, ceux qui sont ≡ 1 [5] sont 6 et 26.
Les entiers cherchés sont n = 6 et n = 26 (ce sont les n ≡ 6 [20]).

---

## Exercice 3 — Équation 17x − 12y = 3

1. a) À l'aide de l'algorithme d'Euclide, montrer que PGCD(17, 12) = 1 et trouver deux entiers u et v tels que 17u − 12v = 1.
   b) On considère dans ℤ × ℤ l'équation (E) : 17x − 12y = 3. En déduire une solution particulière de (E).
   c) Résoudre dans ℤ × ℤ l'équation (E), et vérifier que (3, 4) est une solution de (E).
2. Déterminer les solutions (x, y) de (E) telles que 0 < x < 50.
3. Soit (x, y) une solution de (E).
   a) Montrer que PGCD(x, y) divise 3.
   b) Déterminer les solutions de (E) telles que x et y soient premiers entre eux.

### Corrigé

**1. a)** 17 = 12 × 1 + 5 ; 12 = 5 × 2 + 2 ; 5 = 2 × 2 + 1 ; 2 = 1 × 2 + 0. Le dernier reste non nul est 1 : PGCD(17, 12) = 1.
En remontant : 1 = 5 − 2 × 2 = 5 − 2 × (12 − 2 × 5) = 5 × 5 − 2 × 12 = 5 × (17 − 12) − 2 × 12 = 5 × 17 − 7 × 12.
u = 5 et v = 7 conviennent : 17 × 5 − 12 × 7 = 85 − 84 = 1.

**b)** En multipliant 17 × 5 − 12 × 7 = 1 par 3 : 17 × 15 − 12 × 21 = 3. (15, 21) est une solution particulière de (E).

**c)** Si (x, y) est solution : 17x − 12y = 17 × 15 − 12 × 21, donc 17(x − 15) = 12(y − 21).
12 divise 17(x − 15) et PGCD(12, 17) = 1, donc, d'après le lemme de Gauss, 12 divise x − 15 : x = 15 + 12m, m ∈ ℤ.
Alors 17 × 12m = 12(y − 21), donc y = 21 + 17m.
Réciproquement, 17(15 + 12m) − 12(21 + 17m) = 255 − 252 = 3.
Les solutions de (E) sont les couples (15 + 12m, 21 + 17m), m ∈ ℤ. En posant k = m + 1, on les écrit aussi (3 + 12k, 4 + 17k), k ∈ ℤ ; on utilise cette forme dans la suite.
Pour k = 0 : (3, 4) est solution (17 × 3 − 12 × 4 = 51 − 48 = 3).

**2.** 0 < 3 + 12k < 50 ⟺ −3/12 < k < 47/12 ⟺ k ∈ {0, 1, 2, 3}.
Les solutions sont (3, 4), (15, 21), (27, 38), (39, 55).

**3. a)** Soit d = PGCD(x, y). d divise x et y, donc d divise 17x − 12y = 3.

**b)** Donc PGCD(x, y) ∈ {1, 3}. Avec x = 3 + 12k et y = 4 + 17k : x = 3(1 + 4k) est toujours divisible par 3.
3 divise y ⟺ 4 + 17k ≡ 0 [3] ⟺ 1 + 2k ≡ 0 [3] ⟺ 2k ≡ 2 [3] ⟺ k ≡ 1 [3] (car 2 × 2 ≡ 1 [3]).
Donc x et y sont premiers entre eux ⟺ k ≢ 1 [3] : ce sont les couples (3 + 12k, 4 + 17k) avec k ≡ 0 [3] ou k ≡ 2 [3].

---

## Exercice 4 — Colis et système de congruences

1. On considère dans ℤ × ℤ l'équation (E) : 11x − 8y = 4.
   a) Vérifier que (4, 5) est une solution de (E).
   b) Résoudre dans ℤ × ℤ l'équation (E).
   c) Soit (x, y) une solution de (E). Montrer que PGCD(x, y) divise 4, puis déterminer les solutions de (E) telles que PGCD(x, y) = 4.
2. Soit N un entier tel que N ≡ 3 [11] et N ≡ 7 [8].
   a) Montrer qu'il existe un couple (x, y) solution de (E) tel que N = 11x + 3.
   b) En déduire que N ≡ 47 [88].
   c) Réciproquement, vérifier que tout entier N ≡ 47 [88] vérifie N ≡ 3 [11] et N ≡ 7 [8].
3. Une association prépare des colis avec des cahiers. Si elle met 11 cahiers par colis, il reste 3 cahiers ; si elle en met 8 par colis, il reste 7 cahiers. Elle a entre 250 et 350 cahiers.
   Combien de cahiers a-t-elle ?

### Corrigé

**1. a)** 11 × 4 − 8 × 5 = 44 − 40 = 4.

**b)** 11x − 8y = 11 × 4 − 8 × 5 ⟺ 11(x − 4) = 8(y − 5). 8 divise 11(x − 4) et PGCD(8, 11) = 1, donc (Gauss) 8 divise x − 4 : x = 4 + 8k, k ∈ ℤ ; puis 11 × 8k = 8(y − 5), y = 5 + 11k.
Réciproquement, 11(4 + 8k) − 8(5 + 11k) = 44 − 40 = 4. S = {(4 + 8k, 5 + 11k), k ∈ ℤ}.

**c)** d = PGCD(x, y) divise x et y, donc divise 11x − 8y = 4.
Avec x = 4 + 8k = 4(1 + 2k), 4 divise toujours x. 4 divise y ⟺ 5 + 11k ≡ 0 [4] ⟺ 1 + 3k ≡ 0 [4] ⟺ 3k ≡ 3 [4] ⟺ k ≡ 1 [4] (car 3 × 3 ≡ 1 [4]).
Si k ≡ 1 [4], 4 divise x et y et PGCD(x, y) divise 4, donc PGCD(x, y) = 4. Sinon 4 ne divise pas y et PGCD(x, y) ≠ 4.
Les solutions avec PGCD(x, y) = 4 : k = 1 + 4j, soit (12 + 32j, 16 + 44j), j ∈ ℤ.

**2. a)** N ≡ 3 [11] : il existe x ∈ ℤ tel que N = 11x + 3. N ≡ 7 [8] : il existe y ∈ ℤ tel que N = 8y + 7.
Alors 11x + 3 = 8y + 7, c'est-à-dire 11x − 8y = 4 : (x, y) est solution de (E).

**b)** D'après 1.b), x = 4 + 8k, donc N = 11(4 + 8k) + 3 = 47 + 88k : N ≡ 47 [88].

**c)** Si N = 47 + 88k : N = 11 × (4 + 8k) + 3 ≡ 3 [11] et N = 8 × (5 + 11k) + 7 ≡ 7 [8].

**3.** Le nombre N de cahiers vérifie N ≡ 3 [11] et N ≡ 7 [8], donc N = 47 + 88k. Les valeurs positives sont 47, 135, 223, 311, 399, … ; la seule entre 250 et 350 est 311.
L'association a 311 cahiers. (Vérification : 311 = 11 × 28 + 3 = 8 × 38 + 7.)

---

## Exercice 5 — Petit théorème de Fermat, inverse modulo 11 (Maths)

1. a) Justifier que pour tout entier a non divisible par 11, a¹⁰ ≡ 1 [11].
   b) Déterminer le reste de 2²⁰²⁶ modulo 11.
   c) Montrer que pour tout entier n, n¹¹ − n est divisible par 11.
2. a) Vérifier que 7 × 8 ≡ 1 [11]. Que représente 8 pour 7 modulo 11 ?
   b) En déduire les solutions dans ℤ de l'équation 7x ≡ 5 [11].
3. On considère dans ℤ l'équation (F) : x³ ≡ 5 [11].
   a) Soit x une solution de (F). Montrer que 11 ne divise pas x, puis que x²¹ ≡ x [11].
   b) Vérifier que 5⁷ ≡ 3 [11].
   c) En déduire que si x est solution de (F), alors x ≡ 3 [11].
   d) Résoudre (F).
4. Montrer que pour tout entier n, n¹¹ − n est divisible par 66.

### Corrigé

**1. a)** 11 est premier et 11 ne divise pas a : d'après le petit théorème de Fermat, a¹¹⁻¹ = a¹⁰ ≡ 1 [11].

**b)** 2026 = 10 × 202 + 6, donc 2²⁰²⁶ = (2¹⁰)²⁰² × 2⁶ ≡ 2⁶ = 64 ≡ 9 [11] (64 = 55 + 9). Le reste est 9.

**c)** Si 11 divise n, alors 11 divise n¹¹ − n = n(n¹⁰ − 1). Sinon, n¹⁰ ≡ 1 [11] et n¹¹ − n = n(n¹⁰ − 1) ≡ 0 [11]. Dans tous les cas 11 divise n¹¹ − n.

**2. a)** 7 × 8 = 56 = 55 + 1 ≡ 1 [11] : 8 est un inverse de 7 modulo 11.

**b)** 7x ≡ 5 [11] ⟹ 8 × 7x ≡ 8 × 5 [11] ⟹ x ≡ 40 ≡ 7 [11].
Réciproquement, si x ≡ 7 [11], 7x ≡ 49 ≡ 5 [11]. Les solutions sont x = 7 + 11k, k ∈ ℤ.

**3. a)** Si 11 divisait x, on aurait x³ ≡ 0 [11], et non 5. Donc 11 ne divise pas x et x¹⁰ ≡ 1 [11] (Fermat).
x²¹ = x × (x¹⁰)² ≡ x [11].

**b)** 5² = 25 ≡ 3 ; 5⁴ ≡ 3² = 9 ; 5⁷ = 5⁴ × 5² × 5 ≡ 9 × 3 × 5 = 135 = 11 × 12 + 3 ≡ 3 [11].

**c)** x²¹ = (x³)⁷ ≡ 5⁷ ≡ 3 [11], et x²¹ ≡ x [11] (question a). Donc x ≡ 3 [11].

**d)** Réciproquement, si x ≡ 3 [11], x³ ≡ 27 ≡ 5 [11]. Les solutions de (F) sont x = 3 + 11k, k ∈ ℤ.

**4.** 66 = 2 × 3 × 11, avec 2, 3 et 11 premiers entre eux deux à deux. Il suffit que 2, 3 et 11 divisent n¹¹ − n.
- 11 divise n¹¹ − n (question 1.c).
- n¹¹ et n ont la même parité, donc 2 divise n¹¹ − n.
- n¹¹ − n = n(n¹⁰ − 1). Si 3 divise n, 3 divise n¹¹ − n. Sinon, 3 est premier et ne divise pas n, donc n² ≡ 1 [3] (Fermat : n³⁻¹ ≡ 1), puis n¹⁰ = (n²)⁵ ≡ 1 [3] et 3 divise n(n¹⁰ − 1). Dans les deux cas 3 divise n¹¹ − n.

Donc 66 divise n¹¹ − n.
