# 2ème Sciences — Tome 1, Chapitre 4 : Arithmétique

- reviewed: false (à faire relire par un professeur de mathématiques)
- Sources (A5, D128, 2026-12-07) : `docs/content/sources/2s-sc.md`, chapitre 4 (types, niveaux et « Proposed 3 »). Niveaux : Ex1 devoir (gardé) ; Ex2 base (nouveau, remplace « Codes à trois chiffres » : le dénombrement n'apparaît dans aucun des 10 devoirs lus) ; Ex3 difficile (nouveau : « d divise 17 », n⁵ − n divisible par 10, restes imposés).
- Programme 2005, p. 19 (activités numériques) : critères de divisibilité ; déterminer le reste de la division euclidienne d'un entier par 2, 3, 4, 5, 8, 9, 11, 25 et décider de sa divisibilité ; dénombrement (principe additif et arbres de choix) ; dénombrer les éléments d'un ensemble fini ; modéliser des situations faisant appel à la divisibilité et au dénombrement.
- Manuel CNP (tome 1, p. 55–66) : division euclidienne a = bq + r avec 0 ≤ r < b (existence et unicité admises) ; si n divise x et y, alors n divise px, x + y et x − y (x ≥ y) ; critères par 2 et 5 (chiffre des unités), par 4 et 25 (nombre formé par les deux derniers chiffres), par 8 (trois derniers chiffres, pour un entier ≥ 100), par 3 et 9 (somme des chiffres), par 11 (d = S₁ − S₂, où S₁ est la somme des chiffres de rang impair et S₂ celle des chiffres de rang pair, comptés de droite à gauche ; si d < 0, on remplace d par d + 11p, p étant le plus petit entier naturel tel que d + 11p ≥ 0). Chaque critère donne aussi le reste.
- Dénombrement : le manuel n'a pas de section dédiée ; seul l'exercice p. 62 (« Développer ses compétences ») utilise un arbre de choix selon les restes. Le principe additif et les arbres de choix sont des acquis de 1ère (programme p. 8) repris au programme de 2ème (p. 19) ; les devoirs de 2ème lus (docs/content/sources/2s-sc.md, chapitre 4) n'en ont aucun : il n'y a donc plus d'exercice de dénombrement ici (A5, 2026-12-07) ; l'arbre de choix sert seulement à une preuve par restes (exercice 1, question 4).
- Outils autorisés : ce chapitre et les acquis de 1ère (décomposition en facteurs premiers, PGCD, PPCM, nombres premiers entre eux, cardinal d'un ensemble fini).
- Notation : un entier écrit avec des lettres, comme 6a3b, est le nombre dont les chiffres sont, de gauche à droite, 6, a, 3 et b ; card(E) est le nombre d'éléments d'un ensemble fini E.
- Toutes les valeurs sont vérifiées par `check_t1_ch04.py` (calcul exact, et vérification exhaustive sur des milliers d'entiers).

---

## Exercice 1 — Critères de divisibilité, restes, diviseurs communs

1. a) Sans effectuer de division, dire si l'entier 7425 est divisible par 2, 3, 4, 5, 8, 9, 11 et 25.
   b) En utilisant les critères de divisibilité, déterminer le reste de la division euclidienne de

       N = 3868091

   par 2, 5, 4, 25, 8, 3, 9 et 11.
2. a) Déterminer les valeurs possibles du chiffre c pour que l'entier 4c17 ait pour reste 3 dans la division euclidienne par 9.
   b) Déterminer les couples (a ; b) de chiffres pour que l'entier 6a3b soit divisible à la fois par 4 et par 11.
3. Soit n un entier naturel. On pose

       x = n + 3     et     y = 2n + 1

   a) Montrer que tout diviseur commun de x et y divise 5. En déduire que PGCD(x, y) = 1 ou PGCD(x, y) = 5.
   b) Montrer que PGCD(x, y) = 5 si et seulement si le chiffre des unités de n est 2 ou 7.
   c) En déduire, sans décomposer en facteurs premiers, PGCD(2015, 4025) et PGCD(2029, 4053).
4. a) Soit n un entier naturel. En distinguant le cas où n est pair et le cas où n est impair, montrer que le reste de la division euclidienne de n² par 4 est 0 ou 1.
   b) Soient a et b deux entiers naturels. À l'aide d'un arbre de choix selon les restes de a² et de b² dans la division par 4, déterminer les restes possibles de la division euclidienne de a² + b² par 4.
   c) En déduire, sans calculer de carrés, que l'entier 74251 n'est pas la somme des carrés de deux entiers naturels.

### Corrigé

**1. a)** Pour 7425 :

- Chiffre des unités 5 : 7425 est divisible par 5 ; il n'est pas divisible par 2 (5 est impair).
- Nombre formé par les deux derniers chiffres : 25. Or 25 = 4 × 6 + 1, donc 7425 n'est pas divisible par 4 ; 25 est divisible par 25, donc 7425 est divisible par 25.
- Trois derniers chiffres : 425 = 8 × 53 + 1, donc 7425 n'est pas divisible par 8.
- Somme des chiffres : 7 + 4 + 2 + 5 = 18, divisible par 3 et par 9 : 7425 est divisible par 3 et par 9.
- Critère de 11 : de droite à gauche, les chiffres de rang impair sont 5 et 4, ceux de rang pair sont 2 et 7. S₁ = 5 + 4 = 9, S₂ = 2 + 7 = 9, d = 0, divisible par 11 : 7425 est divisible par 11.

Conclusion : 7425 est divisible par 3, 5, 9, 11 et 25, mais pas par 2, 4 ni 8. (Contrôle : 7425 = 27 × 275 = 3³ × 5² × 11.)

**b)**

- Par 2 et par 5 : le chiffre des unités est 1, donc les restes sont 1 et 1.
- Par 4 et par 25 : les deux derniers chiffres forment 91 ; 91 = 4 × 22 + 3 et 91 = 25 × 3 + 16. Les restes sont 3 et 16.
- Par 8 : les trois derniers chiffres forment 091 = 91 = 8 × 11 + 3. Le reste est 3.
- Par 3 et par 9 : la somme des chiffres est 3 + 8 + 6 + 8 + 0 + 9 + 1 = 35 ; 35 = 3 × 11 + 2 et 35 = 9 × 3 + 8. Les restes sont 2 et 8.
- Par 11 : de droite à gauche, les chiffres de rang impair sont 1, 0, 6, 3 et ceux de rang pair sont 9, 8, 8. S₁ = 10, S₂ = 25, d = 10 − 25 = −15 < 0. Le plus petit entier naturel p tel que −15 + 11p ≥ 0 est p = 2 (pour p = 1 on obtient −4). Le reste est −15 + 22 = 7.

Récapitulatif :

    diviseur | 2   5   4   25   8   3   9   11
    reste    | 1   1   3   16   3   2   8   7

Contrôle : N = 11 × 351644 + 7.

**2. a)** Le reste de 4c17 par 9 est celui de la somme de ses chiffres, 4 + c + 1 + 7 = 12 + c, par 9.
Comme 0 ≤ c ≤ 9, on a 12 ≤ 12 + c ≤ 21. Les entiers de cet intervalle qui ont pour reste 3 dans la division par 9 sont 12 = 9 × 1 + 3 et 21 = 9 × 2 + 3.
Donc 12 + c = 12 ou 12 + c = 21, c'est-à-dire c = 0 ou c = 9. Les entiers cherchés sont 4017 et 4917.
Contrôle : 4017 = 9 × 446 + 3 et 4917 = 9 × 546 + 3.

**b)** Divisibilité par 4 : le nombre formé par les deux derniers chiffres, 30 + b, doit être divisible par 4. Entre 30 et 39, les multiples de 4 sont 32 et 36. Donc b = 2 ou b = 6.

Divisibilité par 11 : de droite à gauche, les chiffres de rang impair sont b et a, ceux de rang pair sont 3 et 6. S₁ = a + b, S₂ = 9 et d = a + b − 9.

- Si a + b ≥ 9 : 0 ≤ d ≤ 9 (car a + b ≤ 18). d est divisible par 11 seulement si d = 0, c'est-à-dire a + b = 9.
- Si a + b < 9 : d < 0 et −9 ≤ d ≤ −1, donc p = 1 et d + 11 = a + b + 2 est compris entre 2 et 10 : il n'est jamais divisible par 11.

Donc 6a3b est divisible par 11 si et seulement si a + b = 9.

- b = 2 donne a = 7 : l'entier 6732.
- b = 6 donne a = 3 : l'entier 6336.

Contrôle : 6732 = 4 × 1683 = 11 × 612 et 6336 = 4 × 1584 = 11 × 576.

**3. a)** Soit d un diviseur commun de x et y. Alors d divise 2x = 2n + 6 et d divise y = 2n + 1. Comme 2x ≥ y, d divise la différence 2x − y = 5.
Les diviseurs de 5 sont 1 et 5. Le plus grand diviseur commun de x et y est donc 1 ou 5 : PGCD(x, y) = 1 ou PGCD(x, y) = 5.

**b)** D'après le a), PGCD(x, y) = 5 si et seulement si 5 divise x et y.

- Si 5 divise x, alors 5 divise 2x ; or y = 2x − 5, donc 5 divise y (différence de deux multiples de 5). Ainsi : PGCD(x, y) = 5 ⟺ 5 divise x = n + 3.
- Notons u le chiffre des unités de n : n = 10q + u avec q entier naturel, donc n + 3 = 10q + (u + 3). Comme 10q est divisible par 5, n + 3 est divisible par 5 si et seulement si u + 3 l'est. Or 3 ≤ u + 3 ≤ 12, et les multiples de 5 de cet intervalle sont 5 et 10. Donc u + 3 = 5 ou u + 3 = 10, c'est-à-dire u = 2 ou u = 7.

Conclusion : PGCD(x, y) = 5 ⟺ le chiffre des unités de n est 2 ou 7.

**c)**

- 2015 = 2012 + 3 et 4025 = 2 × 2012 + 1 : c'est le cas n = 2012, dont le chiffre des unités est 2. Donc PGCD(2015, 4025) = 5.
- 2029 = 2026 + 3 et 4053 = 2 × 2026 + 1 : c'est le cas n = 2026, dont le chiffre des unités est 6. Donc PGCD(2029, 4053) = 1 : ces deux entiers sont premiers entre eux.

**4. a)**

- Si n est pair : n = 2k (k entier naturel), n² = 4k², le reste est 0.
- Si n est impair : n = 2k + 1, n² = 4k² + 4k + 1 = 4(k² + k) + 1, le reste est 1.

**b)** On écrit a² = 4q + r et b² = 4q' + r', avec r et r' dans {0, 1} d'après le a). Alors a² + b² = 4(q + q') + (r + r').
Arbre de choix (premier niveau : r, second niveau : r') :

- r = 0, r' = 0 : r + r' = 0, le reste de a² + b² est 0.
- r = 0, r' = 1 : r + r' = 1, le reste est 1.
- r = 1, r' = 0 : r + r' = 1, le reste est 1.
- r = 1, r' = 1 : r + r' = 2, le reste est 2.

Dans chaque branche r + r' < 4, c'est donc bien le reste. Les restes possibles de a² + b² par 4 sont 0, 1 et 2 : le reste n'est jamais 3.

**c)** Le nombre formé par les deux derniers chiffres de 74251 est 51 = 4 × 12 + 3 : le reste de 74251 dans la division par 4 est 3.
D'après le b), une somme de deux carrés d'entiers naturels n'a jamais 3 pour reste dans la division par 4. Donc 74251 n'est pas la somme des carrés de deux entiers naturels.

---

## Exercice 2 — Chiffres inconnus, restes, divisibilité (niveau de base)

1. Déterminer les couples (a ; b) de chiffres pour que l'entier 5a6b soit divisible à la fois par 5 et par 9.
2. Sans effectuer de division, déterminer le reste de la division euclidienne de 2347 par 9, puis par 4.
3. a) Montrer que pour tout entier naturel n, n² + 5n + 9 = (n + 2)(n + 3) + 3.
   b) En déduire les entiers naturels n pour lesquels n + 2 divise n² + 5n + 9.
4. Montrer que pour tout entier naturel n, le produit n(n + 1) est pair.

### Corrigé

**1.** 5a6b est divisible par 5 si et seulement si son chiffre des unités est 0 ou 5 : b = 0 ou b = 5.
Il est divisible par 9 si et seulement si la somme de ses chiffres 5 + a + 6 + b = 11 + a + b est divisible par 9.

- b = 0 : 11 + a est un multiple de 9 avec 0 ≤ a ≤ 9, donc 11 + a = 18 et a = 7 : l'entier 5760.
- b = 5 : 16 + a est un multiple de 9, donc 16 + a = 18 et a = 2 : l'entier 5265.

Les solutions sont (a, b) = (7, 0) et (a, b) = (2, 5).

**2.** 2 + 3 + 4 + 7 = 16 et 16 = 9 + 7 : le reste de la division de 2347 par 9 est 7.
Le reste de la division par 4 est celui du nombre formé par les deux derniers chiffres : 47 = 4 × 11 + 3, le reste est 3.

**3. a)** (n + 2)(n + 3) + 3 = n² + 5n + 6 + 3 = n² + 5n + 9.

**b)** n + 2 divise (n + 2)(n + 3). Donc n + 2 divise n² + 5n + 9 si et seulement si n + 2 divise la différence n² + 5n + 9 − (n + 2)(n + 3) = 3.
Les diviseurs de 3 sont 1 et 3, et n + 2 ≥ 2, donc n + 2 = 3, soit n = 1.
Contrôle : pour n = 1, n² + 5n + 9 = 15 = 3 × 5. Seul n = 1 convient.

**4.** Si n est pair, n(n + 1) est pair. Si n est impair, n + 1 est pair, donc n(n + 1) est pair. Dans les deux cas n(n + 1) est pair : c'est le produit de deux entiers consécutifs.

---

## Exercice 3 — Un diviseur de 17, n⁵ − n, restes imposés (niveau difficile)

1. Soit n un entier naturel. On pose a = 3n + 5 et b = 5n + 14.
   a) Montrer que tout diviseur commun de a et de b divise 17. En déduire les valeurs possibles de PGCD(a, b).
   b) Montrer que PGCD(a, b) = 17 si et seulement si n = 17k + 4, avec k entier naturel.
   c) Calculer PGCD(a, b) pour n = 4 et pour n = 5.
2. Soit n un entier naturel.
   a) Vérifier que n⁵ − n = (n − 1)n(n + 1)(n² + 1).
   b) Montrer que n⁵ − n est divisible par 2.
   c) En distinguant les restes possibles de n dans la division euclidienne par 5, montrer que n⁵ − n est divisible par 5.
   d) En déduire que n⁵ − n est divisible par 10. Que peut-on dire du chiffre des unités de n⁵ et de celui de n ?
3. On cherche les entiers naturels n dont les restes dans les divisions euclidiennes par 3, par 4 et par 5 sont respectivement 2, 3 et 4.
   a) Montrer que n est solution si et seulement si n + 1 est divisible par 3, par 4 et par 5.
   b) En déduire que les solutions sont les entiers n = 60k − 1, avec k entier naturel non nul. Quelle est la plus petite solution ?
   c) Donner les solutions comprises entre 100 et 300.

### Corrigé

**1. a)** Si d divise a et b, alors d divise 5a − 3b = 15n + 25 − 15n − 42 = −17, donc d divise 17. Comme 17 est premier, PGCD(a, b) = 1 ou PGCD(a, b) = 17.

**b)** PGCD(a, b) = 17 ⟺ 17 divise a et 17 divise b.
Si 17 divise a = 3n + 5, alors 17 divise 6a = 18n + 30 = 17(n + 2) + (n − 4), donc 17 divise n − 4 = 6a − 17(n + 2). Comme n est un entier naturel, n − 4 ≥ −4 ; or aucun multiple de 17 n'est compris entre −4 et −1 : n − 4 est donc un multiple positif ou nul de 17, n − 4 = 17k avec k entier naturel, soit n = 17k + 4.
Réciproquement, si n = 17k + 4 : a = 51k + 17 = 17(3k + 1) et b = 85k + 34 = 17(5k + 2), donc 17 divise a et b et PGCD(a, b) = 17.

**c)** n = 4 : a = 17, b = 34, PGCD = 17. n = 5 : a = 20, b = 39 ; 5 ≠ 17k + 4, donc PGCD = 1 (en effet 20 = 2² × 5 et 39 = 3 × 13).

**2. a)** n⁵ − n = n(n⁴ − 1) = n(n² − 1)(n² + 1) = (n − 1)n(n + 1)(n² + 1).

**b)** n(n + 1) est le produit de deux entiers consécutifs, donc il est pair ; il divise n⁵ − n, donc n⁵ − n est pair.

**c)** On note r le reste de n dans la division par 5 : n = 5q + r.

- r = 0 : 5 divise n.
- r = 1 : n − 1 = 5q, 5 divise n − 1.
- r = 4 : n + 1 = 5q + 5, 5 divise n + 1.
- r = 2 : n² + 1 = 25q² + 20q + 5 = 5(5q² + 4q + 1).
- r = 3 : n² + 1 = 25q² + 30q + 10 = 5(5q² + 6q + 2).

Dans tous les cas un des facteurs est divisible par 5, donc 5 divise n⁵ − n.

**d)** n⁵ − n est divisible par 2 et par 5, qui sont premiers entre eux, donc par 10. Ainsi n⁵ − n se termine par 0 : n⁵ et n ont le même chiffre des unités.

**3. a)** Si n = 3q + 2, alors n + 1 = 3(q + 1). De même n = 4q' + 3 donne n + 1 = 4(q' + 1), et n = 5q'' + 4 donne n + 1 = 5(q'' + 1).
Réciproquement, si n + 1 = 3m avec m ≥ 1, alors n = 3(m − 1) + 2 et 0 ≤ 2 < 3 : le reste de n par 3 est 2 ; de même par 4 et par 5.

**b)** n + 1 est un multiple commun de 3, 4 et 5, donc un multiple de PPCM(3, 4, 5) = 60 (car 3, 4 et 5 sont premiers entre eux deux à deux). Comme n + 1 ≥ 1 : n + 1 = 60k avec k ≥ 1, soit n = 60k − 1. La plus petite solution est 59 (59 = 3 × 19 + 2 = 4 × 14 + 3 = 5 × 11 + 4).

**c)** 100 ≤ 60k − 1 ≤ 300 ⟺ 101 ≤ 60k ≤ 301 ⟺ k ∈ {2, 3, 4, 5} : n ∈ {119, 179, 239, 299}.
