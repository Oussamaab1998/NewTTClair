# 1ère année — Chapitre 11 : Activités algébriques

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (nouveau en A5 : développer, factoriser, valeur numérique ; il remplace l'ancien problème « la boîte sans couvercle », qu'aucun devoir n'a) ; exercice 3 = hard (nouveau en A5 : factoriser x⁴ − 10x² + 9 puis en déduire une divisibilité, simplifier une fraction rationnelle, a + b et ab donnés).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 11 ; devoirs DC2-20a, DC4-17b, DS1-19a, SG 384 (identifiants de ce fichier). Énoncés et nombres sont les nôtres.
- Programme sept. 2005 (1ère année secondaire), p. 9, activités algébriques : identités remarquables ; additionner, soustraire et multiplier des expressions algébriques ; calculer la valeur numérique d'une expression littérale ; développer, factoriser et simplifier des expressions en utilisant les produits remarquables ; résoudre des problèmes d'optimisation en modélisant des situations réelles.
- Manuel CNP (partie 2, p. 169–184) : expressions littérales tirées de situations (pourcentages, volumes) ; valeur numérique exacte, approchée ou arrondie ; distributivité (a + b)(c + d) = ac + ad + bc + bd ; identités remarquables (a + b)², (a − b)², a² − b² = (a − b)(a + b), (a + b)³, (a − b)³, a³ − b³ = (a − b)(a² + ab + b²), a³ + b³ = (a + b)(a² − ab + b²) ; factoriser, c'est transformer une somme ou une différence en produit ; égalité de deux expressions (on ne modifie pas une égalité en ajoutant un même terme à ses deux membres, ni en les multipliant par un même nombre non nul) ; calcul mental ; recherche des valeurs qui annulent une expression (activité 16) ; situations de mesure de grandeurs.
- La règle « un produit est nul si et seulement si l'un de ses facteurs est nul » n'est énoncée qu'au chapitre 13 : le corrigé de l'exercice 1 (question 2) la remplace par un raisonnement direct avec la règle des signes du chapitre 10. Aucune théorie du second degré n'est utilisée.
- Outils autorisés : ce chapitre, les chapitres 9 et 10 (racines carrées, règles de signe et de comparaison, arrondi) et les acquis du collège. Pas de fonctions (chapitres 12 et 14), pas d'équations ni d'inéquations comme objet d'étude (chapitre 13).
- Notation : E(x) est la valeur de l'expression E pour le réel x ; × désigne le produit de deux nombres .
- Toutes les valeurs et identités sont vérifiées par `check_ch11.py` (calcul exact en fractions, identités comparées coefficient par coefficient et sur de nombreux rationnels).

---

## Exercice 1 — Développer, factoriser, choisir la bonne forme

On considère, pour tout réel x, l'expression

    E(x) = (2x − 3)² − (x + 1)²

1. a) Développer et réduire E(x).
   b) Factoriser E(x).
2. a) En choisissant à chaque fois la forme de E(x) la mieux adaptée, calculer E(0), E(−1), E(4) et E(√2).
   b) Déterminer tous les réels x tels que E(x) = 0.
   c) Déterminer tous les réels x tels que E(x) = 8.
3. Factoriser les expressions suivantes :

       F(x) = 25x² − 10x + 1          G(x) = (x − 1)(2x + 3) − (x − 1)²
       H(x) = 8x³ − 27                K(x) = x³ + 6x² + 12x + 8

4. a) Montrer que pour tout réel x :

       (x + 1)³ − (x − 1)³ = 6x² + 2

   b) En déduire, sans calculatrice, les nombres 21³ − 19³ et 1001³ − 999³.
5. À l'aide d'identités remarquables, calculer sans calculatrice 1002², 998² et 1002 × 998.

### Corrigé

**1. a)** (2x − 3)² = 4x² − 12x + 9 et (x + 1)² = x² + 2x + 1. Donc

    E(x) = 4x² − 12x + 9 − x² − 2x − 1 = 3x² − 14x + 8

**b)** E(x) est de la forme a² − b² = (a − b)(a + b), avec a = 2x − 3 et b = x + 1 :

    E(x) = [(2x − 3) − (x + 1)] × [(2x − 3) + (x + 1)] = (x − 4)(3x − 2)

Contrôle : (x − 4)(3x − 2) = 3x² − 2x − 12x + 8 = 3x² − 14x + 8.

**2. a)**

- E(0) : avec la forme développée, E(0) = 8.
- E(−1) : avec la forme de départ, E(−1) = (−5)² − 0² = 25.
- E(4) : avec la forme factorisée, E(4) = 0 × 10 = 0.
- E(√2) : avec la forme développée, E(√2) = 3 × 2 − 14√2 + 8 = 14 − 14√2.

**b)** On utilise la forme factorisée E(x) = (x − 4)(3x − 2).

- Si x = 4, le facteur x − 4 est nul, donc E(4) = 0. Si x = 2/3, alors 3x − 2 = 2 − 2 = 0, donc E(2/3) = 0.
- Si x ≠ 4 et x ≠ 2/3 : x − 4 ≠ 0, et 3x − 2 ≠ 0 (car 3x − 2 = 0 donnerait 3x = 2, soit x = 2/3). Le produit de deux réels non nuls est strictement positif s'ils sont de même signe et strictement négatif sinon : il n'est pas nul. Donc E(x) ≠ 0.

Les réels x tels que E(x) = 0 sont 4 et 2/3.

**c)** On ne modifie pas une égalité en retranchant 8 à ses deux membres :

    E(x) = 8  ⟺  3x² − 14x + 8 − 8 = 0  ⟺  3x² − 14x = 0  ⟺  x(3x − 14) = 0

Comme au b), le produit x(3x − 14) est nul si x = 0 ou si 3x − 14 = 0, c'est-à-dire x = 14/3, et il n'est pas nul dans les autres cas.
Les réels x tels que E(x) = 8 sont 0 et 14/3. (Contrôle : E(14/3) = 3 × 196/9 − 14 × 14/3 + 8 = 196/3 − 196/3 + 8 = 8.)

**3.**

- F(x) = (5x)² − 2 × 5x × 1 + 1² = (5x − 1)².
- G(x) = (x − 1)[(2x + 3) − (x − 1)] = (x − 1)(x + 4) (facteur commun x − 1).
- H(x) = (2x)³ − 3³ = (2x − 3)[(2x)² + 2x × 3 + 3²] = (2x − 3)(4x² + 6x + 9).
- K(x) = x³ + 3 × x² × 2 + 3 × x × 2² + 2³ = (x + 2)³.

**4. a)** (x + 1)³ = x³ + 3x² + 3x + 1 et (x − 1)³ = x³ − 3x² + 3x − 1. Donc

    (x + 1)³ − (x − 1)³ = x³ + 3x² + 3x + 1 − x³ + 3x² − 3x + 1 = 6x² + 2

**b)** Pour x = 20 : 21³ − 19³ = 6 × 400 + 2 = 2402.
Pour x = 1000 : 1001³ − 999³ = 6 × 1 000 000 + 2 = 6 000 002.

**5.**

- 1002² = (1000 + 2)² = 1 000 000 + 4000 + 4 = 1 004 004.
- 998² = (1000 − 2)² = 1 000 000 − 4000 + 4 = 996 004.
- 1002 × 998 = (1000 + 2)(1000 − 2) = 1 000 000 − 4 = 999 996.

---

## Exercice 2 — Développer, factoriser, calculer une valeur

1. Développer et réduire :

       A = (x − 3)²          B = (2x + 1)(2x − 1)          C = (x + 2)³

2. Factoriser :

       D = 9x² − 16          E = x² + 10x + 25          F = (x + 1)(x − 2) + 3(x + 1)          G = x³ − 27

3. On considère, pour tout réel x, H(x) = (x − 2)² − 9.
   a) Factoriser H(x).
   b) Développer et réduire H(x).
   c) En choisissant la forme la mieux adaptée, calculer H(0), H(−1) et H(√2).

### Corrigé

**1.**

- A = x² − 2 × x × 3 + 3² = x² − 6x + 9.
- B = (2x)² − 1² = 4x² − 1.
- C = x³ + 3 × x² × 2 + 3 × x × 2² + 2³ = x³ + 6x² + 12x + 8.

**2.**

- D = (3x)² − 4² = (3x − 4)(3x + 4).
- E = x² + 2 × x × 5 + 5² = (x + 5)².
- F = (x + 1)[(x − 2) + 3] = (x + 1)(x + 1) = (x + 1)² (facteur commun x + 1).
- G = x³ − 3³ = (x − 3)(x² + 3x + 9).

**3. a)** H(x) = (x − 2)² − 3² = [(x − 2) − 3][(x − 2) + 3] = (x − 5)(x + 1).

**b)** H(x) = x² − 4x + 4 − 9 = x² − 4x − 5. (Contrôle : (x − 5)(x + 1) = x² + x − 5x − 5 = x² − 4x − 5.)

**c)**

- H(0) : forme développée, H(0) = −5.
- H(−1) : forme factorisée, H(−1) = (−6) × 0 = 0.
- H(√2) : forme développée, H(√2) = 2 − 4√2 − 5 = −3 − 4√2.

---

## Exercice 3 — Factoriser pour calculer, simplifier, diviser

1. On considère, pour tout réel x, P(x) = x⁴ − 10x² + 9.
   a) Montrer que P(x) = (x² − 5)² − 16.
   b) En déduire une factorisation de P(x) en un produit de quatre facteurs du premier degré.
   c) Sans calculatrice, montrer que le nombre N = 2027⁴ − 10 × 2027² + 9 est divisible par 2024, et écrire N comme un produit de quatre entiers.
2. a) Factoriser x³ − 8 et x² − 4.
   b) Pour tout réel x différent de 2 et de −2, on pose F(x) = (x³ − 8)/(x² − 4). Montrer que F(x) = (x² + 2x + 4)/(x + 2).
   c) Calculer F(√3) et l'écrire sans radical au dénominateur.
3. a et b sont deux réels tels que a + b = 5 et ab = 3.
   a) Calculer a² + b² et (a − b)².
   b) Développer (a + b)³ et en déduire a³ + b³.
   c) Retrouver a³ + b³ à l'aide de l'identité a³ + b³ = (a + b)(a² − ab + b²).

### Corrigé

**1. a)** (x² − 5)² − 16 = x⁴ − 10x² + 25 − 16 = x⁴ − 10x² + 9 = P(x).

**b)** P(x) = (x² − 5)² − 4² = (x² − 5 − 4)(x² − 5 + 4) = (x² − 9)(x² − 1).
Puis x² − 9 = (x − 3)(x + 3) et x² − 1 = (x − 1)(x + 1), donc

    P(x) = (x − 3)(x − 1)(x + 1)(x + 3)

**c)** N = P(2027) = (2027 − 3)(2027 − 1)(2027 + 1)(2027 + 3) = 2024 × 2026 × 2028 × 2030.
N = 2024 × (2026 × 2028 × 2030), où 2026 × 2028 × 2030 est un entier : N est divisible par 2024.

**2. a)** x³ − 8 = x³ − 2³ = (x − 2)(x² + 2x + 4) et x² − 4 = (x − 2)(x + 2).

**b)** Pour x ≠ 2 et x ≠ −2, x − 2 ≠ 0 et x + 2 ≠ 0. On simplifie par x − 2 :

    F(x) = (x − 2)(x² + 2x + 4) / ((x − 2)(x + 2)) = (x² + 2x + 4)/(x + 2)

**c)** √3 est différent de 2 et de −2. F(√3) = (3 + 2√3 + 4)/(√3 + 2) = (7 + 2√3)/(2 + √3).
(2 + √3)(2 − √3) = 4 − 3 = 1. On multiplie le numérateur et le dénominateur par 2 − √3 :

    F(√3) = (7 + 2√3)(2 − √3) / 1 = 14 − 7√3 + 4√3 − 6 = 8 − 3√3

**3. a)** a² + b² = (a + b)² − 2ab = 25 − 6 = 19.
(a − b)² = a² + b² − 2ab = 19 − 6 = 13.

**b)** (a + b)³ = a³ + 3a²b + 3ab² + b³ = a³ + b³ + 3ab(a + b). Donc

    a³ + b³ = (a + b)³ − 3ab(a + b) = 125 − 3 × 3 × 5 = 125 − 45 = 80

**c)** a² − ab + b² = 19 − 3 = 16, donc a³ + b³ = 5 × 16 = 80 : on retrouve le résultat.
