# 1ère année — Chapitre 9 : Activités numériques I

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (nouveau en A5 : vrai/faux avec justification, PGCD, PPCM, fraction, notation scientifique, arrondi ; il remplace l'ancienne histoire « la fête du lycée », qu'aucun devoir n'a) ; exercice 3 = hard (nouveau en A5 : chiffres inconnus 7x2y, entiers n tels que … soit un entier, puissances et PGCD).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 9 ; devoirs DC1-17a, DC1-18c, DC1-19a, DC1-21a, SG 410, DS1-20b (identifiants de ce fichier). Énoncés et nombres sont les nôtres.
- Programme sept. 2005 (1ère année secondaire), p. 8, activités numériques : décomposition en facteurs premiers, PGCD, PPCM ; nombres premiers, nombres premiers entre eux ; cardinal d'un ensemble fini (principe additif, arbre de choix) ; forme irréductible d'une fraction ; convertir une fraction en pourcentage ou en nombre décimal ; distinguer un rationnel d'un décimal ; valeur approchée, arrondi.
- Manuel CNP (partie 2, p. 133–152) : division euclidienne a = bq + r avec 0 ≤ r < b, « b divise a » si le reste est nul ; un nombre premier est un entier naturel différent de 1 qui a exactement deux diviseurs, 1 et lui-même ; décomposition en facteurs premiers et liste des diviseurs d'un entier ; PGCD et PPCM par la décomposition ; algorithme d'Euclide (admis : le PGCD est le dernier reste non nul) ; PPCM(a, b) × PGCD(a, b) = a × b ; entiers premiers entre eux (PGCD égal à 1) et fraction irréductible ; nombre décimal (de la forme a × 10ⁿ, a et n entiers relatifs) et rationnel non décimal étudié en posant la division (activité 19) ; a est une valeur approchée de b à 10ᵖ près si a − 10ᵖ ≤ b ≤ a + 10ᵖ ; règle de l'arrondi ; dénombrements par arbre de choix ; pourcentages.
- Le manuel n'énonce ni l'unicité de la décomposition, ni le critère « carré / cube » sur les exposants : l'exercice 1 les rappelle dans l'énoncé (« On admet »).
- Outils autorisés : ce chapitre et les acquis du collège (critères de divisibilité par 2, 3, 5 et 9, calcul sur les fractions, pourcentages). Pas de calcul sur les radicaux ni de règles de comparaison (chapitre 10), pas d'équations (chapitre 13).
- Notation : PGCD(a, b) et PPCM(a, b) comme dans le manuel ; × désigne le produit de deux nombres.
- Toutes les valeurs sont vérifiées par `check_ch09.py` (calcul exact en entiers et en fractions, énumération complète des chiffres et des entiers n).

---

## Exercice 1 — Décomposition en facteurs premiers, PGCD, PPCM, fractions

On admet que la décomposition d'un entier en produit de facteurs premiers est unique (à l'ordre des facteurs près), et qu'un entier n ≥ 2 est :

- le carré d'un entier si et seulement si tous les exposants de sa décomposition sont pairs ;
- le cube d'un entier si et seulement si tous ces exposants sont des multiples de 3.

1. Décomposer 756 et 1176 en produits de facteurs premiers.
2. a) En déduire PGCD(756, 1176) et PPCM(756, 1176).
   b) Vérifier que PGCD(756, 1176) × PPCM(756, 1176) = 756 × 1176.
   c) Retrouver PGCD(756, 1176) à l'aide de l'algorithme d'Euclide.
3. a) Rendre irréductible la fraction 756/1176.
   b) Calculer 5/756 + 1/1176 en prenant PPCM(756, 1176) comme dénominateur commun. Montrer que la fraction obtenue est irréductible.
4. a) Poser la division de 9 par 14 jusqu'au septième chiffre après la virgule. Que remarque-t-on sur les restes ? En déduire que 9/14 n'est pas un nombre décimal.
   b) Quel est le 100ème chiffre après la virgule dans l'écriture décimale de 9/14 ?
   c) Montrer que 0.64 et 0.65 sont deux valeurs approchées de 9/14 à 10⁻² près. Donner l'arrondi de 9/14 au millième.
5. a) Déterminer le plus petit entier naturel non nul k tel que 756 × k soit le carré d'un entier. Préciser cet entier.
   b) Déterminer le plus petit entier naturel non nul k' tel que 1176 × k' soit le cube d'un entier. Préciser cet entier.

### Corrigé

**1.** On divise successivement par les nombres premiers 2, 3, 7 :

    756 | 2          1176 | 2
    378 | 2           588 | 2
    189 | 3           294 | 2
     63 | 3           147 | 3
     21 | 3            49 | 7
      7 | 7             7 | 7
      1                 1

Donc 756 = 2² × 3³ × 7 et 1176 = 2³ × 3 × 7².

**2. a)** Le PGCD est le produit des facteurs premiers communs, chacun avec son plus petit exposant :
PGCD(756, 1176) = 2² × 3 × 7 = 84.
Le PPCM est le produit de tous les facteurs premiers qui apparaissent, chacun avec son plus grand exposant :
PPCM(756, 1176) = 2³ × 3³ × 7² = 8 × 27 × 49 = 10584.

**b)** 84 × 10584 = 889056 et 756 × 1176 = 889056 : l'égalité est vérifiée.

**c)**

    1176 = 1 × 756 + 420
     756 = 1 × 420 + 336
     420 = 1 × 336 + 84
     336 = 4 × 84 + 0

Le dernier reste non nul est 84, donc PGCD(756, 1176) = 84.

**3. a)** 756 = 84 × 9 et 1176 = 84 × 14, donc 756/1176 = 9/14.
9 = 3² et 14 = 2 × 7 n'ont aucun facteur premier commun : PGCD(9, 14) = 1 et 9/14 est irréductible.

**b)** 10584 = 756 × 14 = 1176 × 9. Donc

    5/756 + 1/1176 = (5 × 14)/10584 + (1 × 9)/10584 = 70/10584 + 9/10584 = 79/10584

10584 = 2³ × 3³ × 7². Si 79 et 10584 avaient un diviseur commun d > 1, un facteur premier de d diviserait 10584, donc serait 2, 3 ou 7, et il diviserait aussi 79. Or 79 = 2 × 39 + 1 = 3 × 26 + 1 = 7 × 11 + 2 : 79 n'est divisible ni par 2, ni par 3, ni par 7.
Donc PGCD(79, 10584) = 1 et 79/10584 est irréductible.

**4. a)** À chaque étape, on multiplie le reste par 10 et on le divise par 14 :

    90  = 14 × 6 + 6       1er chiffre : 6
    60  = 14 × 4 + 4       2e chiffre  : 4
    40  = 14 × 2 + 12      3e chiffre  : 2
    120 = 14 × 8 + 8       4e chiffre  : 8
    80  = 14 × 5 + 10      5e chiffre  : 5
    100 = 14 × 7 + 2       6e chiffre  : 7
    20  = 14 × 1 + 6       7e chiffre  : 1

Après le 7e chiffre, on retrouve le reste 6, obtenu après le 1er chiffre. Chaque étape ne dépend que du reste précédent ; comme le reste 6 réapparaît, les restes 6, 4, 12, 8, 10, 2 reviennent indéfiniment dans le même ordre, et aucun n'est nul. Les calculs des étapes 2 à 7 vont donc se répéter indéfiniment, et la division ne s'arrête jamais :

    9/14 = 0.6428571428571…     (le bloc 428571 se répète)

Un nombre décimal n'a qu'un nombre fini de chiffres après la virgule : 9/14 n'est donc pas un nombre décimal. C'est un rationnel non décimal.
(Autre justification : si 9/14 = N/10ⁿ avec N et n entiers naturels, alors 9 × 10ⁿ = 14 × N serait divisible par 7 ; or 9 × 10ⁿ = 2ⁿ × 3² × 5ⁿ n'a pas le facteur premier 7, ce qui contredit l'unicité de la décomposition.)

**b)** Le 1er chiffre après la virgule est 6. À partir du 2e chiffre, le bloc 428571 de 6 chiffres se répète : les chiffres de rang 2 à 7 forment le 1er bloc, ceux de rang 8 à 13 le 2e bloc, etc.
Le chiffre de rang 100 est le 99e chiffre après le 6 initial. Or 99 = 6 × 16 + 3 : après 16 blocs complets (rangs 2 à 97), le chiffre de rang 100 est le 3e chiffre du bloc 428571.
Le 100ème chiffre après la virgule est 8.

**c)** D'après le a), 0.642 < 9/14 < 0.643.

- 0.64 − 0.01 = 0.63 et 0.64 + 0.01 = 0.65 ; on a 0.63 ≤ 9/14 ≤ 0.65 : 0.64 est une valeur approchée de 9/14 à 10⁻² près.
- 0.65 − 0.01 = 0.64 et 0.65 + 0.01 = 0.66 ; on a 0.64 ≤ 9/14 ≤ 0.66 : 0.65 est aussi une valeur approchée de 9/14 à 10⁻² près.

Une valeur approchée à 10⁻² près n'est donc pas unique.
Arrondi au millième : on garde 0.642 ; le chiffre suivant (4e chiffre) est 8, qui n'est pas 0, 1, 2, 3 ou 4, donc on ajoute 1 au chiffre des millièmes. L'arrondi de 9/14 au millième est 0.643.

**5. a)** 756 × k = 2² × 3³ × 7 × k. Pour que ce soit un carré, tous les exposants doivent être pairs.

- L'exposant de 3 dans 756 × k est 3 plus l'exposant de 3 dans k : il est pair seulement si k contient au moins un facteur 3.
- L'exposant de 7 dans 756 × k est 1 plus l'exposant de 7 dans k : il est pair seulement si k contient au moins un facteur 7.

Donc k est un multiple de 3 × 7 = 21, et k ≥ 21.
Pour k = 21 : 756 × 21 = 2² × 3⁴ × 7², tous les exposants sont pairs, et 756 × 21 = (2 × 3² × 7)² = 126² = 15876.
Le plus petit k est 21, et 756 × 21 = 126².

**b)** 1176 × k' = 2³ × 3 × 7² × k'. Pour que ce soit un cube, tous les exposants doivent être des multiples de 3.

- L'exposant de 2 vaut déjà 3 si k' n'a pas de facteur 2.
- L'exposant de 3 est 1 plus l'exposant de 3 dans k' : il faut au moins deux facteurs 3 dans k'.
- L'exposant de 7 est 2 plus l'exposant de 7 dans k' : il faut au moins un facteur 7 dans k'.

Donc k' est un multiple de 3² × 7 = 63, et k' ≥ 63.
Pour k' = 63 : 1176 × 63 = 2³ × 3³ × 7³ = (2 × 3 × 7)³ = 42³ = 74088.
Le plus petit k' est 63, et 1176 × 63 = 42³.

---

## Exercice 2 — Vrai ou faux, PGCD et PPCM, notation scientifique, arrondi

1. Répondre par « vrai » ou « faux » en justifiant la réponse.
   a) 91 est un nombre premier.
   b) 2³ × 3 × 5 est un multiple de 12.
   c) La fraction 51/85 est irréductible.
   d) 7/40 est un nombre décimal.
2. a) Décomposer 180 et 84 en produits de facteurs premiers.
   b) En déduire PGCD(180, 84) et PPCM(180, 84).
   c) Retrouver PGCD(180, 84) à l'aide de l'algorithme d'Euclide.
   d) Rendre irréductible la fraction 84/180, puis calculer 1/84 + 1/180 et donner le résultat sous forme irréductible.
3. a) Donner la notation scientifique des nombres A = 0.00036 × 5 × 10⁸ et B = 4500 × 10⁻⁷.
   b) Poser la division de 22 par 7 jusqu'au quatrième chiffre après la virgule. Donner l'arrondi de 22/7 au centième, puis au millième.

### Corrigé

**1. a)** Faux : 91 = 7 × 13, donc 91 a d'autres diviseurs que 1 et lui-même (7 et 13).

**b)** Vrai : 2³ × 3 × 5 = 120 = 12 × 10.

**c)** Faux : 51 = 3 × 17 et 85 = 5 × 17, donc 17 divise le numérateur et le dénominateur. 51/85 = 3/5.

**d)** Vrai : 7/40 = (7 × 25)/(40 × 25) = 175/1000 = 0.175, qui s'écrit avec un nombre fini de chiffres après la virgule.

**2. a)**

    180 | 2          84 | 2
     90 | 2          42 | 2
     45 | 3          21 | 3
     15 | 3           7 | 7
      5 | 5           1
      1

180 = 2² × 3² × 5 et 84 = 2² × 3 × 7.

**b)** PGCD(180, 84) = 2² × 3 = 12 (facteurs communs, plus petit exposant).
PPCM(180, 84) = 2² × 3² × 5 × 7 = 1260 (tous les facteurs, plus grand exposant).

**c)**

    180 = 2 × 84 + 12
     84 = 7 × 12 + 0

Le dernier reste non nul est 12 : PGCD(180, 84) = 12.

**d)** 84 = 12 × 7 et 180 = 12 × 15, donc 84/180 = 7/15 ; 7 et 15 = 3 × 5 n'ont aucun facteur premier commun, la fraction 7/15 est irréductible.
On prend PPCM(84, 180) = 1260 comme dénominateur commun : 1260 = 84 × 15 = 180 × 7.

    1/84 + 1/180 = 15/1260 + 7/1260 = 22/1260 = 11/630

630 = 2 × 3² × 5 × 7 et 11 est un nombre premier qui ne figure pas dans cette décomposition : 11/630 est irréductible.

**3. a)** A = 3.6 × 10⁻⁴ × 5 × 10⁸ = 18 × 10⁴ = 1.8 × 10⁵.
B = 4.5 × 10³ × 10⁻⁷ = 4.5 × 10⁻⁴.

**b)**

    22 = 7 × 3 + 1        partie entière : 3
    10 = 7 × 1 + 3        1er chiffre : 1
    30 = 7 × 4 + 2        2e chiffre  : 4
    20 = 7 × 2 + 6        3e chiffre  : 2
    60 = 7 × 8 + 4        4e chiffre  : 8

22/7 = 3.1428…
Au centième : on garde 3.14 ; le chiffre suivant est 2 (0, 1, 2, 3 ou 4) : l'arrondi est 3.14.
Au millième : on garde 3.142 ; le chiffre suivant est 8 : on ajoute 1 au chiffre des millièmes, l'arrondi est 3.143.

---

## Exercice 3 — Chiffres inconnus, entiers n tels que …, puissances et PGCD

1. On considère le nombre N de quatre chiffres qui s'écrit 7x2y, où x est le chiffre des centaines et y celui des unités.
   a) Déterminer tous les couples de chiffres (x, y) pour lesquels N est divisible par 5 et par 9.
   b) Décomposer en produits de facteurs premiers chacun des nombres N obtenus. Vérifier qu'ils sont tous divisibles par 45, puis calculer le PGCD de ces nombres.
2. a) Soit n un entier naturel non nul. Montrer que (2n + 90)/n = 2 + 90/n. En déduire tous les entiers naturels non nuls n tels que (2n + 90)/n soit un entier.
   b) Déterminer tous les entiers naturels n tels que (3n + 20)/(n + 2) soit un entier.
3. Pour tout entier naturel n, on pose a = 7 × 2³ⁿ⁺¹ + 8ⁿ⁺¹.
   a) Montrer que a = 22 × 8ⁿ. En déduire que a = 2³ⁿ⁺¹ × 11.
   b) Décomposer 1320 en produit de facteurs premiers. Montrer que, pour tout entier n ≥ 1, PGCD(a, 1320) = 88. Que vaut ce PGCD pour n = 0 ?
   c) Dans le cas n = 1, calculer a, PPCM(a, 1320), et rendre irréductible la fraction a/1320.

### Corrigé

**1. a)** N est divisible par 5 si et seulement si son chiffre des unités est 0 ou 5 : y = 0 ou y = 5.
N est divisible par 9 si et seulement si la somme de ses chiffres 7 + x + 2 + y = 9 + x + y est un multiple de 9, c'est-à-dire si x + y est un multiple de 9. Comme x et y sont des chiffres, 0 ≤ x + y ≤ 18.

- Si y = 0 : x + 0 est un multiple de 9, donc x = 0 ou x = 9.
- Si y = 5 : x + 5 est un multiple de 9 et 5 ≤ x + 5 ≤ 14, donc x + 5 = 9, soit x = 4.

Les couples sont (0, 0), (9, 0) et (4, 5) : N = 7020, N = 7920 ou N = 7425.

**b)**

    7020 = 2² × 3³ × 5 × 13
    7920 = 2⁴ × 3² × 5 × 11
    7425 = 3³ × 5² × 11

Chaque décomposition contient au moins 3² et 5, donc chaque nombre est divisible par 3² × 5 = 45 (7020 = 45 × 156, 7920 = 45 × 176, 7425 = 45 × 165).
Facteurs premiers communs aux trois nombres : 3 (plus petit exposant 2) et 5 (plus petit exposant 1) ; 2 manque dans 7425, 11 manque dans 7020 et 13 n'apparaît que dans 7020. Le PGCD des trois nombres est 3² × 5 = 45.

**2. a)** (2n + 90)/n = 2n/n + 90/n = 2 + 90/n.
Si 90/n est un entier, 2 + 90/n est un entier. Réciproquement, si 2 + 90/n = k avec k entier, alors 90/n = k − 2 est un entier. Donc (2n + 90)/n est un entier si et seulement si n divise 90.
90 = 2 × 3² × 5 : ses diviseurs sont les nombres 2ᵃ × 3ᵇ × 5ᶜ avec a ∈ {0, 1}, b ∈ {0, 1, 2}, c ∈ {0, 1}, soit 2 × 3 × 2 = 12 diviseurs :

    n ∈ {1, 2, 3, 5, 6, 9, 10, 15, 18, 30, 45, 90}

**b)** 3n + 20 = 3(n + 2) + 14, donc (3n + 20)/(n + 2) = 3 + 14/(n + 2).
Comme au a), c'est un entier si et seulement si n + 2 divise 14. Les diviseurs de 14 sont 1, 2, 7 et 14 ; comme n ≥ 0, n + 2 ≥ 2, donc n + 2 ∈ {2, 7, 14}, soit n ∈ {0, 5, 12}.
Contrôle : 20/2 = 10, 35/7 = 5 et 56/14 = 4.

**3. a)** 2³ⁿ⁺¹ = 2 × 2³ⁿ = 2 × (2³)ⁿ = 2 × 8ⁿ et 8ⁿ⁺¹ = 8 × 8ⁿ. Donc

    a = 7 × 2 × 8ⁿ + 8 × 8ⁿ = 14 × 8ⁿ + 8 × 8ⁿ = 22 × 8ⁿ

Puis a = 2 × 11 × 2³ⁿ = 2³ⁿ⁺¹ × 11.

**b)** 1320 = 2³ × 3 × 5 × 11.
Les facteurs premiers communs à a = 2³ⁿ⁺¹ × 11 et à 1320 sont 2 et 11. Si n ≥ 1, alors 3n + 1 ≥ 4 > 3 : le plus petit exposant de 2 est 3. Le plus petit exposant de 11 est 1. Donc PGCD(a, 1320) = 2³ × 11 = 88.
Pour n = 0 : a = 2 × 11 = 22, qui divise 1320 (1320 = 22 × 60), donc PGCD(22, 1320) = 22.

**c)** Pour n = 1 : a = 22 × 8 = 176 = 2⁴ × 11.
PPCM(176, 1320) = 2⁴ × 3 × 5 × 11 = 2640. (Contrôle : PGCD × PPCM = 88 × 2640 = 232320 = 176 × 1320.)
176/1320 = (88 × 2)/(88 × 15) = 2/15.
