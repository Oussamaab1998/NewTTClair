# 3ème Maths et 3ème Sc. de l'informatique — Arithmétique (divisibilité, nombres premiers)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (A4, D128) : `3s-m.divisibilite`, `3s-m.nombres-premiers`, `3s-si.arithmetique` (SHARING T20, avec les corrections A3).
- Programme 2006 : 3ème Maths p. 8–15 (divisibilité dans ℕ, nombres premiers) ; 3ème Sc. de l'informatique p. 28–34 (arithmétique : division euclidienne, PGCD, PPCM, Gauss, nombres premiers ; raisonnement par récurrence au début du chapitre).
- Sources suivies (`docs/content/sources/`) : 3s-m « div » (récurrence sur une puissance moins 1 divisible par 7 puis restes d'une grande puissance ; équation par Euclide et Gauss ; pgcd de deux combinaisons), 3s-m « prm » (« pour quel n … est premier », un diviseur commun divise 3), 3s-si AR (PGCD par Euclide, a + b = s et a ∧ b = d, divisibilité par récurrence, primalité, équation dans ℕ²).
- Notation : a ∧ b pour le PGCD et a ∨ b pour le PPCM, comme dans les devoirs. **Pas de congruence** (a ≡ b [n]) : on parle de restes et de divisibilité (A3).
- Outils autorisés : division euclidienne, algorithme d'Euclide, PGCD et PPCM, théorème de Gauss, raisonnement par récurrence, décomposition en facteurs premiers (Maths), test de primalité par les nombres premiers ≤ √n.
- Niveaux : Exercice 1 « basic », Exercice 2 « devoir », Exercice 3 « hard » (Maths divisibilité et Info arithmétique) ; Exercice 4 « basic », Exercice 5 « devoir », Exercice 6 « hard » (Maths nombres premiers).
- Toutes les valeurs sont vérifiées par `check_arithmetique.py` (calcul exact et recherche exhaustive).

---

## Exercice 1 — Division euclidienne, PGCD et PPCM

1. Écrire la division euclidienne de 2024 par 17.
2. a) À l'aide de l'algorithme d'Euclide, calculer 1386 ∧ 588.
   b) En déduire 1386 ∨ 588.
   c) Écrire la fraction 588/1386 sous forme irréductible.
3. Déterminer l'ensemble des diviseurs de 42. En déduire l'ensemble des diviseurs communs à 1386 et 588.
4. Soit n un entier naturel dont le reste dans la division euclidienne par 6 est 5. Déterminer le reste de la division euclidienne de n² par 6.

### Corrigé

**1.** 17 × 119 = 2023, donc 2024 = 17 × 119 + 1 avec 0 ≤ 1 < 17 : le quotient est 119 et le reste est 1.

**2. a)**

    1386 = 2 × 588 + 210
     588 = 2 × 210 + 168
     210 = 1 × 168 + 42
     168 = 4 × 42  + 0

Le dernier reste non nul est 42 : 1386 ∧ 588 = 42.

**b)** (1386 ∧ 588) × (1386 ∨ 588) = 1386 × 588, donc 1386 ∨ 588 = 1386 × 588 / 42 = 1386 × 14 = 19404.

**c)** 588 = 42 × 14 et 1386 = 42 × 33, donc 588/1386 = 14/33, et 14 ∧ 33 = 1 : la fraction 14/33 est irréductible.

**3.** 42 = 1 × 42 = 2 × 21 = 3 × 14 = 6 × 7, donc l'ensemble des diviseurs de 42 est {1, 2, 3, 6, 7, 14, 21, 42}.
Les diviseurs communs à deux entiers sont les diviseurs de leur PGCD : l'ensemble des diviseurs communs à 1386 et 588 est {1, 2, 3, 6, 7, 14, 21, 42}.

**4.** n = 6q + 5 avec q entier naturel. Alors n² = 36q² + 60q + 25 = 36q² + 60q + 24 + 1 = 6(6q² + 10q + 4) + 1, et 0 ≤ 1 < 6.
Le reste de la division de n² par 6 est 1.

---

## Exercice 2 — Récurrence et restes ; somme et PGCD

1. a) Montrer par récurrence que, pour tout entier naturel n, 2³ⁿ − 1 est divisible par 7.
   b) En déduire que, pour tout entier naturel n, 2³ⁿ⁺¹ − 2 et 2³ⁿ⁺² − 4 sont divisibles par 7.
   c) Déterminer le reste de la division euclidienne par 7 de 2³ⁿ, de 2³ⁿ⁺¹ et de 2³ⁿ⁺².
   d) Déterminer le reste de la division euclidienne de 2²⁰²⁶ par 7.
   e) Déterminer les entiers naturels n tels que 2ⁿ + 5 soit divisible par 7.
2. Déterminer tous les couples (a, b) d'entiers naturels tels que a ≤ b, a + b = 1056 et a ∧ b = 66.

### Corrigé

**1. a)** Pour n ∈ ℕ, on note P(n) : « 2³ⁿ − 1 est divisible par 7 ».
- Initialisation : 2⁰ − 1 = 0 = 7 × 0, donc P(0) est vraie.
- Hérédité : soit n ∈ ℕ tel que P(n) est vraie : 2³ⁿ − 1 = 7k avec k entier. Alors
  2³⁽ⁿ⁺¹⁾ − 1 = 8 × 2³ⁿ − 1 = 8(2³ⁿ − 1) + 7 = 8 × 7k + 7 = 7(8k + 1),
  donc 2³⁽ⁿ⁺¹⁾ − 1 est divisible par 7 : P(n + 1) est vraie.
- Conclusion : pour tout n ∈ ℕ, 2³ⁿ − 1 est divisible par 7.

**b)** 2³ⁿ⁺¹ − 2 = 2(2³ⁿ − 1) et 2³ⁿ⁺² − 4 = 4(2³ⁿ − 1) : ce sont des multiples de 2³ⁿ − 1, donc de 7.

**c)** 2³ⁿ = 7k + 1 : le reste est 1.
2³ⁿ⁺¹ = 7k′ + 2 avec 0 ≤ 2 < 7 : le reste est 2.
2³ⁿ⁺² = 7k″ + 4 avec 0 ≤ 4 < 7 : le reste est 4.

**d)** 2026 = 3 × 675 + 1, donc 2²⁰²⁶ est de la forme 2³ⁿ⁺¹ (avec n = 675) : son reste dans la division par 7 est 2.

**e)** Tout entier naturel n s'écrit 3k, 3k + 1 ou 3k + 2 (k ∈ ℕ).
- Si n = 3k : 2ⁿ + 5 = (7q + 1) + 5 = 7q + 6, non divisible par 7.
- Si n = 3k + 1 : 2ⁿ + 5 = (7q + 2) + 5 = 7(q + 1), divisible par 7.
- Si n = 3k + 2 : 2ⁿ + 5 = (7q + 4) + 5 = 7(q + 1) + 2, non divisible par 7.

2ⁿ + 5 est divisible par 7 si et seulement si n = 3k + 1 avec k ∈ ℕ (le reste de n dans la division par 3 est 1).

**2.** 66 divise a et b : a = 66a′ et b = 66b′ avec a′ ∧ b′ = 1 et a′ ≤ b′.
a + b = 1056 ⟺ 66(a′ + b′) = 1056 ⟺ a′ + b′ = 16.
a′ + b′ = 16 est pair, donc a′ et b′ ont la même parité. Ils ne sont pas tous les deux pairs (sinon 2 diviserait a′ ∧ b′ = 1) : a′ et b′ sont donc tous les deux impairs. Les couples (a′, b′) d'impairs de somme 16 avec a′ ≤ b′ sont (1, 15), (3, 13), (5, 11), (7, 9), et chacun vérifie a′ ∧ b′ = 1 (un diviseur commun divise 16 et est impair, donc vaut 1).
Les couples cherchés sont (66, 990), (198, 858), (330, 726) et (462, 594).

---

## Exercice 3 — Une équation par Gauss ; le PGCD de deux combinaisons

1. On considère l'équation (E) : 13x − 8y = 3, où x et y sont des entiers relatifs.
   a) À l'aide de l'algorithme d'Euclide, montrer que 13 et 8 sont premiers entre eux.
   b) Vérifier que le couple (7, 11) est une solution de (E).
   c) Montrer que (E) équivaut à 13(x − 7) = 8(y − 11).
   d) En déduire toutes les solutions de (E).
   e) Application : déterminer les entiers naturels N inférieurs à 500 dont le reste dans la division euclidienne par 13 est 1 et le reste dans la division euclidienne par 8 est 4.
2. Soient a et b deux entiers naturels non nuls.
   a) Vérifier que a = 2(5a + 3b) − 3(3a + 2b) et b = 5(3a + 2b) − 3(5a + 3b).
   b) En déduire que (5a + 3b) ∧ (3a + 2b) = a ∧ b.
   c) En déduire que, pour tout entier naturel n, les entiers 5n + 3 et 3n + 2 sont premiers entre eux.
   d) Calculer (5 × 84 + 3 × 60) ∧ (3 × 84 + 2 × 60).

### Corrigé

**1. a)** 13 = 1 × 8 + 5 ; 8 = 1 × 5 + 3 ; 5 = 1 × 3 + 2 ; 3 = 1 × 2 + 1 ; 2 = 2 × 1 + 0. Le dernier reste non nul est 1 : 13 ∧ 8 = 1.

**b)** 13 × 7 − 8 × 11 = 91 − 88 = 3 : (7, 11) est une solution de (E).

**c)** Comme 13 × 7 − 8 × 11 = 3 : 13x − 8y = 3 ⟺ 13x − 8y = 13 × 7 − 8 × 11 ⟺ 13(x − 7) = 8(y − 11).

**d)** Soit (x, y) une solution. 8 divise 13(x − 7) et 8 ∧ 13 = 1, donc, d'après le théorème de Gauss, 8 divise x − 7 : x − 7 = 8k avec k ∈ ℤ. Alors 13 × 8k = 8(y − 11), donc y − 11 = 13k.
Réciproquement, pour k ∈ ℤ, x = 7 + 8k et y = 11 + 13k donnent 13x − 8y = 91 + 104k − 88 − 104k = 3.
Les solutions de (E) sont les couples (7 + 8k, 11 + 13k), k ∈ ℤ.

**e)** N = 13x + 1 = 8y + 4 avec x et y entiers naturels (les quotients), donc 13x − 8y = 3 : (x, y) = (7 + 8k, 11 + 13k), et x ≥ 0, y ≥ 0 imposent k ≥ 0.
Donc N = 13(7 + 8k) + 1 = 92 + 104k, k ∈ ℕ. N < 500 ⟺ 104k < 408 ⟺ k ≤ 3.
Les entiers cherchés sont 92, 196, 300 et 404.
(Contrôle : 92 = 13 × 7 + 1 = 8 × 11 + 4. Réciproquement, chacun de ces N a bien les restes 1 et 4, car 1 < 13 et 4 < 8.)

**2. a)** 2(5a + 3b) − 3(3a + 2b) = 10a + 6b − 9a − 6b = a et 5(3a + 2b) − 3(5a + 3b) = 15a + 10b − 15a − 9b = b.

**b)** Soit d = (5a + 3b) ∧ (3a + 2b) et d′ = a ∧ b.
- d divise 5a + 3b et 3a + 2b, donc d divise 2(5a + 3b) − 3(3a + 2b) = a et 5(3a + 2b) − 3(5a + 3b) = b : d divise a ∧ b = d′.
- d′ divise a et b, donc d′ divise 5a + 3b et 3a + 2b : d′ divise d.

d et d′ sont des entiers naturels qui se divisent mutuellement, donc d = d′.

**c)** Avec a = n et b = 1 (pour n ≥ 1) : (5n + 3) ∧ (3n + 2) = n ∧ 1 = 1. Pour n = 0 : 3 ∧ 2 = 1. Donc 5n + 3 et 3n + 2 sont premiers entre eux pour tout n ∈ ℕ.

**d)** D'après b) : (5 × 84 + 3 × 60) ∧ (3 × 84 + 2 × 60) = 84 ∧ 60 = 12 (84 = 1 × 60 + 24 ; 60 = 2 × 24 + 12 ; 24 = 2 × 12 + 0).
(Contrôle : 600 ∧ 372 = 12.)

---

## Exercice 4 — Reconnaître un nombre premier, décomposer

1. a) Le nombre 221 est-il premier ? Justifier.
   b) Le nombre 211 est-il premier ? Justifier.
2. a) Décomposer 360 et 756 en produit de facteurs premiers.
   b) En déduire 360 ∧ 756 et 360 ∨ 756. Vérifier que (360 ∧ 756) × (360 ∨ 756) = 360 × 756.
3. a) Combien l'entier 360 a-t-il de diviseurs ?
   b) Déterminer le plus petit entier naturel non nul k tel que 360k soit le carré d'un entier.

### Corrigé

**1. a)** 14² = 196 < 221 < 225 = 15² : si 221 n'est pas premier, il a un diviseur premier inférieur ou égal à 14, donc parmi 2, 3, 5, 7, 11, 13. Or 221 = 13 × 17 : 221 n'est pas premier.

**b)** 14² = 196 < 211 < 225 = 15². On teste 2, 3, 5, 7, 11, 13 : 211 est impair ; la somme de ses chiffres est 4, donc 3 ne le divise pas ; il ne se termine ni par 0 ni par 5 ; 211 = 7 × 30 + 1 ; 211 = 11 × 19 + 2 ; 211 = 13 × 16 + 3. Aucun nombre premier ≤ 14 ne divise 211 : 211 est premier.

**2. a)** 360 = 2 × 180 = 2² × 90 = 2³ × 45 = 2³ × 3² × 5.
756 = 2 × 378 = 2² × 189 = 2² × 3³ × 7.

**b)** Le PGCD est le produit des facteurs premiers communs, chacun avec le plus petit exposant : 360 ∧ 756 = 2² × 3² = 36.
Le PPCM est le produit de tous les facteurs premiers, chacun avec le plus grand exposant : 360 ∨ 756 = 2³ × 3³ × 5 × 7 = 7560.
36 × 7560 = 272160 et 360 × 756 = 272160.

**3. a)** Un diviseur de 360 = 2³ × 3² × 5 s'écrit 2ᵅ × 3ᵝ × 5ᵞ avec α ∈ {0, 1, 2, 3}, β ∈ {0, 1, 2} et γ ∈ {0, 1}, et deux choix différents donnent deux diviseurs différents. Il y a 4 × 3 × 2 = 24 diviseurs.

**b)** Un entier est un carré si et seulement si tous les exposants de sa décomposition sont pairs. 360k = 2³ × 3² × 5 × k : il faut au moins un facteur 2 et un facteur 5 de plus. Le plus petit k est 2 × 5 = 10 : 360 × 10 = 3600 = 60².

---

## Exercice 5 — Pour quels n ? Diviseurs communs

1. Soit n un entier naturel et A = n² + 4n − 21.
   a) Factoriser A.
   b) Déterminer les entiers naturels n pour lesquels A est un nombre premier.
2. Soit n un entier naturel. On pose a = n + 2 et b = 4n + 5.
   a) Montrer que tout diviseur commun à a et b divise 3.
   b) En déduire que a ∧ b = 1 ou a ∧ b = 3.
   c) Montrer que a ∧ b = 3 si et seulement si le reste de n dans la division par 3 est 1.
   d) Pour quelles valeurs de n la fraction (4n + 5)/(n + 2) est-elle irréductible ?
3. Soit p un nombre premier, p ≥ 3. Montrer que p² − 1 est divisible par 8.

### Corrigé

**1. a)** A = n² + 4n − 21 = (n + 7)(n − 3) (car 7 × (−3) = −21 et 7 − 3 = 4).

**b)** Un nombre premier est un entier supérieur ou égal à 2.
- Si n ≤ 3 : n − 3 ≤ 0 et n + 7 > 0, donc A ≤ 0 : A n'est pas premier.
- Si n ≥ 4 : A = (n + 7)(n − 3) avec n + 7 ≥ 11. Les seuls diviseurs d'un nombre premier sont 1 et lui-même ; comme n + 7 ≠ 1, A est premier seulement si n − 3 = 1, c'est-à-dire n = 4. Alors A = 11 × 1 = 11, qui est premier.

A est premier si et seulement si n = 4.

**2. a)** Soit d un diviseur commun à a et b. Il divise 4a − b = 4n + 8 − 4n − 5 = 3.

**b)** a ∧ b est un diviseur commun à a et b, donc il divise 3 : a ∧ b = 1 ou a ∧ b = 3.

**c)** Si a ∧ b = 3, alors 3 divise a et b. Réciproquement, si 3 divise a et b, 3 est un diviseur commun, donc il divise a ∧ b ; comme a ∧ b vaut 1 ou 3 (question b), a ∧ b = 3. Ainsi a ∧ b = 3 ⟺ 3 divise a et 3 divise b.
Or b = 4a − 3 : si 3 divise a, alors 3 divise b. Donc a ∧ b = 3 ⟺ 3 divise a = n + 2.
- Si n = 3k : n + 2 = 3k + 2, non divisible par 3.
- Si n = 3k + 1 : n + 2 = 3(k + 1), divisible par 3.
- Si n = 3k + 2 : n + 2 = 3(k + 1) + 1, non divisible par 3.

Donc a ∧ b = 3 si et seulement si n = 3k + 1, k ∈ ℕ.

**d)** La fraction b/a est irréductible ⟺ a ∧ b = 1 ⟺ le reste de n dans la division par 3 est 0 ou 2.
(Exemples : n = 1 donne 9/3, non irréductible ; n = 2 donne 13/4, irréductible.)

**3.** p est premier et p ≥ 3, donc p est impair : p = 2k + 1 avec k ∈ ℕ. Alors p² − 1 = 4k² + 4k = 4k(k + 1).
k et k + 1 sont deux entiers consécutifs, donc l'un d'eux est pair : k(k + 1) = 2m. Donc p² − 1 = 8m est divisible par 8.

---

## Exercice 6 — Nombres premiers : 24, Mersenne et n⁴ + 4

1. Soit p un nombre premier, p ≥ 5.
   a) Montrer que p² − 1 est divisible par 3. (On pourra écrire p = 3k + 1 ou p = 3k + 2.)
   b) Montrer que p² − 1 est divisible par 8 (on pourra écrire p = 2k + 1), puis qu'il est divisible par 24.
2. a) Soient x un réel et s un entier, s ≥ 2. Vérifier que xˢ − 1 = (x − 1)(xˢ⁻¹ + xˢ⁻² + … + x + 1).
   b) Soient r et s deux entiers naturels non nuls. En déduire que 2ʳ − 1 divise 2ʳˢ − 1.
   c) Soit n un entier, n ≥ 2. Montrer que si 2ⁿ − 1 est premier, alors n est premier.
   d) Montrer que 2¹¹ − 1 n'est pas premier. La réciproque de c) est-elle vraie ?
3. a) Vérifier que, pour tout entier naturel n, n⁴ + 4 = (n² + 2n + 2)(n² − 2n + 2).
   b) Déterminer les entiers naturels n pour lesquels n⁴ + 4 est premier.

### Corrigé

**1. a)** p est premier et p ≥ 5, donc 3 ne divise pas p : p = 3k + 1 ou p = 3k + 2 avec k ∈ ℕ.
- Si p = 3k + 1 : p − 1 = 3k, donc p² − 1 = (p − 1)(p + 1) est divisible par 3.
- Si p = 3k + 2 : p + 1 = 3(k + 1), donc p² − 1 est divisible par 3.

**b)** p est premier et p ≥ 5, donc p est impair : p = 2k + 1 et p² − 1 = 4k(k + 1). Parmi les deux entiers consécutifs k et k + 1, l'un est pair, donc k(k + 1) = 2m et p² − 1 = 8m. 3 divise 8m et 3 ∧ 8 = 1, donc 3 divise m (Gauss) : m = 3m′ et p² − 1 = 24m′.
(Exemples : 5² − 1 = 24, 7² − 1 = 48, 11² − 1 = 120, 13² − 1 = 168.)

**2. a)** On développe : (x − 1)(xˢ⁻¹ + … + x + 1) = (xˢ + xˢ⁻¹ + … + x) − (xˢ⁻¹ + … + x + 1) = xˢ − 1 (les autres termes s'éliminent).

**b)** Si s = 1, c'est évident. Si s ≥ 2, avec x = 2ʳ : 2ʳˢ − 1 = (2ʳ)ˢ − 1 = (2ʳ − 1)((2ʳ)ˢ⁻¹ + … + 2ʳ + 1), et le second facteur est un entier. Donc 2ʳ − 1 divise 2ʳˢ − 1.

**c)** On raisonne par contraposée : supposons que n ≥ 2 n'est pas premier. Alors n = rs avec 2 ≤ r < n et 2 ≤ s < n. D'après b), 2ʳ − 1 divise 2ⁿ − 1, et 3 ≤ 2ʳ − 1 < 2ⁿ − 1. Donc 2ⁿ − 1 a un diviseur autre que 1 et lui-même : il n'est pas premier.
Par contraposée : si 2ⁿ − 1 est premier, alors n est premier.

**d)** 2¹¹ − 1 = 2047 = 23 × 89 : il n'est pas premier, alors que 11 est premier. La réciproque de c) est fausse.

**3. a)** (n² + 2n + 2)(n² − 2n + 2) = (n² + 2)² − (2n)² = n⁴ + 4n² + 4 − 4n² = n⁴ + 4.

**b)** n² + 2n + 2 ≥ 2 et n² − 2n + 2 = (n − 1)² + 1 ≥ 1.
- Si n = 0 : n⁴ + 4 = 4, non premier.
- Si n = 1 : n⁴ + 4 = 5, premier.
- Si n ≥ 2 : n² − 2n + 2 = (n − 1)² + 1 ≥ 2 et n² + 2n + 2 ≥ 10, donc n⁴ + 4 est le produit de deux entiers supérieurs ou égaux à 2 : il n'est pas premier.

n⁴ + 4 est premier si et seulement si n = 1.
