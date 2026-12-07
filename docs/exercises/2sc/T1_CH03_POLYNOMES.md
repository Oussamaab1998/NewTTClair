# 2ème Sciences — Tome 1, Chapitre 3 : Notion de polynômes

- reviewed: false (à faire relire par un professeur de mathématiques)
- Sources (A5, D128, 2026-12-07) : `docs/content/sources/2s-sc.md`, chapitre 3 (types, niveaux et « Proposed 3 »). Niveaux : Ex1 devoir (gardé) ; Ex2 base (nouveau, remplace « Un bac en tôle », histoire absente des devoirs) ; Ex3 difficile (nouveau : racines communes, domaine d'une racine carrée, valeurs entières).
- Programme sept. 2005 (2ème Sciences et Technologie de l'informatique), p. 20, activités algébriques : notion de polynômes. Aptitudes : reconnaître un zéro d'un polynôme, factoriser un polynôme connaissant un ou plusieurs de ses zéros, déterminer le signe d'une expression algébrique, résoudre des inéquations se ramenant au second degré, résoudre des problèmes d'optimisation, modéliser des situations réelles.
- Manuel CNP (tome 1, p. 37–54) : notion de fonction (ensemble de définition, image, antécédent), fonction polynôme et coefficients, polynôme nul, égalité de deux polynômes (mêmes coefficients), degré (le degré d'un produit est la somme des degrés), racine ou zéro d'un polynôme, factorisation par (x − α) quand α est une racine (méthode d'identification ; la division est présentée en « Math et culture »), un polynôme de degré n admet au plus n racines (admis), fonctions rationnelles (ensemble de définition, simplification, signe).
- Outils autorisés : ce chapitre, les chapitres 1 et 2 (trinôme : discriminant, discriminant réduit, factorisation, signe) et les acquis de 1ère année (diviseurs d'un entier).
- Notation : d°(P) est le degré du polynôme P ; || dans un tableau de signe marque une valeur interdite.
- Toutes les valeurs sont vérifiées par `check_t1_ch03.py` (calcul exact en fractions ; énumération des entiers pour l'exercice 3).

---

## Exercice 1 — Racine, factorisation, signe, fonction rationnelle

Soit a un réel et P le polynôme défini sur ℝ par

    P(x) = 2x³ + ax² − 11x + 6

1. Déterminer a pour que 3 soit une racine de P.

Dans la suite, a = −3, donc P(x) = 2x³ − 3x² − 11x + 6.

2. a) Déterminer trois réels m, n et p tels que, pour tout réel x, P(x) = (x − 3)(mx² + nx + p).
   b) Écrire P(x) comme un produit de trois binômes du premier degré, puis résoudre l'équation P(x) = 0.
3. Dresser le tableau de signe de P(x). En déduire les solutions de l'inéquation P(x) > 0.
4. Soit Q le polynôme défini par Q(x) = (x² + 1)P(x) − 2x⁵.
   a) Sans développer complètement, déterminer le degré de Q et le coefficient de son terme de plus haut degré.
   b) Calculer Q(3). Le réel 3 est-il une racine de Q ?
5. Soit f la fonction définie par f(x) = P(x) / (x² − 9).
   a) Déterminer l'ensemble de définition D de f.
   b) Montrer que pour tout x de D, f(x) = (x + 2)(2x − 1) / (x + 3).
   c) Résoudre l'inéquation f(x) ≤ 0.
   d) Déterminer les antécédents de 0 par f.

### Corrigé

**1.** P(3) = 2 × 27 + 9a − 33 + 6 = 27 + 9a.
3 est une racine de P ⟺ P(3) = 0 ⟺ 27 + 9a = 0 ⟺ a = −3.

**2. a)** Pour tout réel x : (x − 3)(mx² + nx + p) = mx³ + (n − 3m)x² + (p − 3n)x − 3p.
Deux polynômes sont égaux si et seulement si leurs coefficients de même degré sont égaux :

    m = 2 ;   n − 3m = −3 ;   p − 3n = −11 ;   −3p = 6

On obtient m = 2, n = 3, p = −2 (et −3p = 6 est bien vérifié). Donc P(x) = (x − 3)(2x² + 3x − 2).

**b)** Pour 2x² + 3x − 2 : Δ = 9 + 16 = 25, donc les racines sont (−3 − 5)/4 = −2 et (−3 + 5)/4 = 1/2.
2x² + 3x − 2 = 2(x + 2)(x − 1/2) = (x + 2)(2x − 1), d'où

    P(x) = (x − 3)(x + 2)(2x − 1)

Un produit est nul si et seulement si l'un des facteurs est nul : S = {−2 ; 1/2 ; 3}. (P est de degré 3, il n'a pas d'autre racine.)

**3.**

    x      |   −∞            −2           1/2            3             +∞
    x + 2  |          −      0      +             +             +
    2x − 1 |          −             −      0      +             +
    x − 3  |          −             −             −      0      +
    P(x)   |          −      0      +      0      −      0      +

P(x) > 0 ⟺ x ∈ ]−2, 1/2[ ∪ ]3, +∞[.

**4. a)** (x² + 1)P(x) est le produit d'un polynôme de degré 2 et d'un polynôme de degré 3 : il est de degré 5 et son terme de plus haut degré est x² × 2x³ = 2x⁵. En retranchant 2x⁵, ce terme disparaît : Q n'est pas de degré 5.
Le terme en x⁴ de (x² + 1)P(x) vient seulement de x² × (−3x²) = −3x⁴ (car P n'a pas de terme en x⁴). Donc d°(Q) = 4 et le coefficient du terme de plus haut degré est −3.
(Développement complet, pour contrôle : Q(x) = −3x⁴ − 9x³ + 3x² − 11x + 6.)

**b)** Q(3) = (9 + 1) × P(3) − 2 × 3⁵ = 10 × 0 − 486 = −486.
Q(3) ≠ 0 : 3 n'est pas une racine de Q.

**5. a)** x² − 9 = (x − 3)(x + 3) = 0 ⟺ x = 3 ou x = −3. Donc D = ℝ \ {−3 ; 3}.

**b)** Pour x ∈ D, x − 3 ≠ 0, donc

    f(x) = (x − 3)(x + 2)(2x − 1) / ((x − 3)(x + 3)) = (x + 2)(2x − 1) / (x + 3)

**c)** On étudie le signe sur D (les valeurs −3 et 3 sont interdites) :

    x      |   −∞            −3            −2           1/2            3             +∞
    x + 2  |          −             −      0      +             +             +
    2x − 1 |          −             −             −      0      +             +
    x + 3  |          −      0      +             +             +             +
    f(x)   |          −      ||     +      0      −      0      +      ||     +

f(x) ≤ 0 ⟺ x ∈ ]−∞, −3[ ∪ [−2, 1/2].

**d)** f(x) = 0 ⟺ x ∈ D et (x + 2)(2x − 1) = 0 ⟺ x = −2 ou x = 1/2.
Les antécédents de 0 par f sont −2 et 1/2. Attention : 3 est une racine de P, mais 3 n'appartient pas à D, donc 3 n'a pas d'image par f.

---

## Exercice 2 — Racine évidente, factorisation, signe (niveau de base)

Soit P le polynôme défini sur ℝ par P(x) = x³ − 2x² − 5x + 6.

1. a) Calculer P(1). Que peut-on en déduire ?
   b) Déterminer les réels a, b et c tels que, pour tout réel x, P(x) = (x − 1)(ax² + bx + c).
2. a) Factoriser le trinôme x² − x − 6.
   b) En déduire une écriture de P(x) comme produit de trois facteurs du premier degré, puis résoudre l'équation P(x) = 0.
3. Dresser le tableau de signe de P(x), puis résoudre l'inéquation P(x) ≤ 0.

### Corrigé

**1. a)** P(1) = 1 − 2 − 5 + 6 = 0 : 1 est une racine de P, donc P(x) se factorise par (x − 1).

**b)** (x − 1)(ax² + bx + c) = ax³ + (b − a)x² + (c − b)x − c.
Par identification avec x³ − 2x² − 5x + 6 : a = 1 ; b − a = −2, donc b = −1 ; −c = 6, donc c = −6 ; contrôle : c − b = −6 + 1 = −5. ✓
Donc P(x) = (x − 1)(x² − x − 6).

**2. a)** Δ = 1 + 24 = 25, les racines sont (1 − 5)/2 = −2 et (1 + 5)/2 = 3, donc x² − x − 6 = (x + 2)(x − 3).

**b)** P(x) = (x − 1)(x + 2)(x − 3). Un produit est nul si et seulement si l'un de ses facteurs est nul : S = {−2, 1, 3}.

**3.**

| x | −∞ | | −2 | | 1 | | 3 | | +∞ |
|---|---|---|---|---|---|---|---|---|---|
| x + 2 | | − | 0 | + | | + | | + | |
| x − 1 | | − | | − | 0 | + | | + | |
| x − 3 | | − | | − | | − | 0 | + | |
| P(x) | | − | 0 | + | 0 | − | 0 | + | |

P(x) ≤ 0 ⟺ x ∈ ]−∞, −2] ∪ [1, 3].

---

## Exercice 3 — Racines communes, fonction rationnelle, domaine d'une racine carrée (niveau difficile)

On considère les polynômes

    P(x) = x³ − 3x² − 4x + 12     et     Q(x) = x³ + x² − 4x − 4

1. a) Calculer P(x) − Q(x). En déduire que si un réel α est une racine commune de P et de Q, alors α = 2 ou α = −2.
   b) Vérifier que 2 et −2 sont des racines communes de P et de Q.
2. En déduire une factorisation de P(x) et de Q(x) en produits de trois facteurs du premier degré.
3. Soit f la fonction définie par f(x) = P(x) / Q(x).
   a) Déterminer l'ensemble de définition D de f.
   b) Montrer que pour tout x de D, f(x) = (x − 3) / (x + 1).
4. Soit g la fonction définie par g(x) = √(P(x) / Q(x)). Déterminer l'ensemble de définition de g.
5. a) Montrer que pour tout x de D, f(x) = 1 − 4/(x + 1).
   b) En déduire les entiers relatifs n de D pour lesquels f(n) est un entier.

### Corrigé

**1. a)** P(x) − Q(x) = (−3 − 1)x² + (−4 + 4)x + (12 + 4) = −4x² + 16 = −4(x² − 4).
Si α est une racine commune, P(α) − Q(α) = 0, donc −4(α² − 4) = 0, soit α² = 4 : α = 2 ou α = −2.

**b)** P(2) = 8 − 12 − 8 + 12 = 0 ; Q(2) = 8 + 4 − 8 − 4 = 0 ;
P(−2) = −8 − 12 + 8 + 12 = 0 ; Q(−2) = −8 + 4 + 8 − 4 = 0.
2 et −2 sont des racines communes de P et de Q.

**2.** P(2) = 0, donc P(x) = (x − 2)P₁(x) avec P₁ de degré 2. Par identification, (x − 2)(x² + bx + c) = x³ + (b − 2)x² + (c − 2b)x − 2c, d'où b − 2 = −3, b = −1, et −2c = 12, c = −6 (contrôle : c − 2b = −6 + 2 = −4 ✓) : P₁(x) = x² − x − 6.
P(−2) = 0 s'écrit (−2 − 2)P₁(−2) = 0, et −4 ≠ 0, donc P₁(−2) = 0 : −2 est racine de P₁. Le produit des racines de P₁ est −6, donc l'autre racine est −6/(−2) = 3 et P₁(x) = (x + 2)(x − 3).
De même Q(2) = 0 donne Q(x) = (x − 2)Q₁(x) avec Q₁(x) = x² + 3x + 2 (b − 2 = 1, −2c = −4 ; contrôle : c − 2b = 2 − 6 = −4 ✓), puis Q(−2) = 0 donne Q₁(−2) = 0 et Q₁(x) = (x + 2)(x + 1).

    P(x) = (x − 2)(x + 2)(x − 3)     et     Q(x) = (x − 2)(x + 2)(x + 1)

**3. a)** f(x) existe si et seulement si Q(x) ≠ 0, c'est-à-dire x ∉ {−2, −1, 2} : D = ℝ \ {−2, −1, 2}.

**b)** Pour x ∈ D, (x − 2)(x + 2) ≠ 0, et on simplifie : f(x) = (x − 3)/(x + 1).

**4.** g(x) existe si et seulement si x ∈ D et f(x) ≥ 0, c'est-à-dire x ∈ D et (x − 3)/(x + 1) ≥ 0.

| x | −∞ | | −1 | | 3 | | +∞ |
|---|---|---|---|---|---|---|---|
| x − 3 | | − | | − | 0 | + | |
| x + 1 | | − | 0 | + | | + | |
| (x − 3)/(x + 1) | | + | ‖ | − | 0 | + | |

(x − 3)/(x + 1) ≥ 0 ⟺ x < −1 ou x ≥ 3. En retirant −2 et 2 (qui n'est pas dans [3, +∞[) :

    D_g = ]−∞, −2[ ∪ ]−2, −1[ ∪ [3, +∞[

**5. a)** 1 − 4/(x + 1) = (x + 1 − 4)/(x + 1) = (x − 3)/(x + 1) = f(x).

**b)** Pour n entier de D, f(n) est un entier si et seulement si 4/(n + 1) est un entier, c'est-à-dire si n + 1 est un diviseur de 4 : n + 1 ∈ {−4, −2, −1, 1, 2, 4}, soit n ∈ {−5, −3, −2, 0, 1, 3}.
On retire −2, qui n'appartient pas à D : n ∈ {−5, −3, 0, 1, 3}.
(Valeurs : f(−5) = 2, f(−3) = 3, f(0) = −3, f(1) = −1, f(3) = 0.)
