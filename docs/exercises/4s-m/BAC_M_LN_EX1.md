# 4ème Mathématiques — Fonction logarithme népérien : exercice bac-m-ln-ex1

- reviewed: false (à faire relire par un professeur de mathématiques)
- Notre propre exercice, au format d'un exercice d'analyse du baccalauréat (section Mathématiques). Il ne reprend aucun sujet ni aucun corrigé publié.
- Chapitre de l'application : `4s-m.fonction-logarithme`. Plan pour l'application (étape 0) : `docs/exercises/BAC-M-LN-EX1.md`.
- Outils : programme de 4ème Mathématiques jusqu'à la fonction logarithme népérien (limites usuelles lim ln x / x = 0 en +∞ et lim ln x / (x − 1) = 1 en 1, dérivée de ln, théorème des valeurs intermédiaires pour une fonction continue strictement monotone). Pas de suites, pas d'intégrales, pas de paramètre.
- Toutes les valeurs et toutes les affirmations du corrigé sont vérifiées par `check_bac_m_ln_ex1.py` (`python3 -I docs/exercises/4s-m/check_bac_m_ln_ex1.py` affiche `all 142 checks passed`).
- Nombres décimaux avec une virgule (0,47), comme sur la copie du bac.

---

## Énoncé

**Exercice (6,5 points)**

**Partie A**

Soit φ la fonction définie sur ]0, +∞[ par φ(x) = ln x − x + 1.

1. a) Calculer lim_{x→0⁺} φ(x) et lim_{x→+∞} φ(x).
   b) Montrer que lim_{x→1} φ(x)/(x − 1) = 0. Interpréter graphiquement ce résultat.
   c) Calculer φ′(x) pour tout x > 0, puis dresser le tableau de variation de φ.
   d) En déduire que pour tout réel x > 0, ln x ≤ x − 1.
2. Montrer que pour tout réel x > 0, x² − ln x > 0.

**Partie B**

Soit f la fonction définie sur ]0, +∞[ par f(x) = x − 1 + (1 + ln x)/x. On note (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

1. a) Calculer lim_{x→0⁺} f(x). Interpréter graphiquement le résultat.
   b) Calculer lim_{x→+∞} f(x), puis montrer que la droite Δ : y = x − 1 est une asymptote à (C) au voisinage de +∞.
   c) Étudier la position relative de (C) et Δ.
2. a) Montrer que pour tout réel x > 0, f′(x) = (x² − ln x)/x².
   b) Dresser le tableau de variation de f.
3. Montrer que l'équation f(x) = 0 admet dans ]0, +∞[ une unique solution α, et que 0,47 < α < 0,48.
4. a) Montrer que la tangente T à (C) au point A d'abscisse 1 est parallèle à Δ, et que T a pour équation y = x.
   b) Vérifier que pour tout réel x > 0, f(x) − x = φ(x)/x. En déduire la position relative de (C) et T.
5. Tracer Δ, T et (C).

---

## Corrigé

### Partie A

**1. a)** Quand x tend vers 0 par valeurs positives, ln x tend vers −∞ et −x + 1 tend vers 1. La somme tend donc vers −∞ :

    lim_{x→0⁺} φ(x) = −∞

En +∞, ln x tend vers +∞ et −x + 1 vers −∞ : on a une forme indéterminée « +∞ − ∞ ». On met x en facteur (x > 0) :

    φ(x) = x (ln x / x − 1 + 1/x)

On sait que ln x / x tend vers 0 en +∞, et 1/x aussi. La parenthèse tend vers −1, et x tend vers +∞. Donc :

    lim_{x→+∞} φ(x) = −∞

**b)** En x = 1, le quotient φ(x)/(x − 1) donne « 0/0 » (φ(1) = ln 1 − 1 + 1 = 0). Pour x ≠ 1, on sépare le quotient :

    φ(x)/(x − 1) = (ln x − (x − 1))/(x − 1) = ln x/(x − 1) − 1

Limite usuelle : ln x/(x − 1) tend vers 1 quand x tend vers 1. Donc :

    lim_{x→1} φ(x)/(x − 1) = 1 − 1 = 0

Interprétation : comme φ(1) = 0, φ(x)/(x − 1) est le taux de variation (φ(x) − φ(1))/(x − 1). Sa limite est finie et vaut 0 : φ est dérivable en 1 et φ′(1) = 0. La courbe de φ admet au point de coordonnées (1, 0) une tangente horizontale (parallèle à l'axe des abscisses).

**c)** φ est dérivable sur ]0, +∞[ et

    φ′(x) = 1/x − 1 = (1 − x)/x

Comme x > 0, φ′(x) a le signe de 1 − x : φ′(x) > 0 sur ]0, 1[, φ′(1) = 0, φ′(x) < 0 sur ]1, +∞[.

| x | 0 | | 1 | | +∞ |
|---|---|---|---|---|---|
| φ′(x) | | + | 0 | − | |
| φ(x) | −∞ | ↗ | 0 | ↘ | −∞ |

**d)** D'après le tableau, φ admet en 1 un maximum égal à φ(1) = 0. Donc pour tout x > 0, φ(x) ≤ 0, c'est-à-dire ln x − x + 1 ≤ 0 :

    ln x ≤ x − 1   (pour tout x > 0, avec égalité seulement en x = 1)

(Graphiquement : la courbe de ln est au-dessous de sa tangente au point d'abscisse 1, la droite y = x − 1.)

**2.** Soit x > 0. D'après 1. d), ln x ≤ x − 1, donc −ln x ≥ −x + 1. On ajoute x² aux deux membres :

    x² − ln x ≥ x² − x + 1

Or x² − x + 1 = (x − 1/2)² + 3/4 ≥ 3/4 > 0. Donc x² − ln x > 0 pour tout x > 0.

### Partie B

**1. a)** On écrit (1 + ln x)/x = (1 + ln x) × (1/x). Quand x tend vers 0⁺ : 1 + ln x tend vers −∞ et 1/x tend vers +∞, donc le produit tend vers −∞. De plus x − 1 tend vers −1. Donc :

    lim_{x→0⁺} f(x) = −∞

Interprétation : la droite d'équation x = 0 (l'axe des ordonnées) est une asymptote verticale à (C).

**b)** Pour x > 0, f(x) = x − 1 + 1/x + ln x / x. En +∞ : x − 1 tend vers +∞, 1/x vers 0 et ln x / x vers 0. Donc :

    lim_{x→+∞} f(x) = +∞

Ensuite f(x) − (x − 1) = 1/x + ln x / x, qui tend vers 0 + 0 = 0 en +∞ :

    lim_{x→+∞} (f(x) − (x − 1)) = 0

La droite Δ : y = x − 1 est donc une asymptote (oblique) à (C) au voisinage de +∞.

**c)** Pour x > 0, f(x) − (x − 1) = (1 + ln x)/x a le signe de 1 + ln x, puisque x > 0. Or

    1 + ln x > 0 ⟺ ln x > −1 ⟺ x > e⁻¹ = 1/e

- sur ]0, 1/e[ : f(x) − (x − 1) < 0, (C) est au-dessous de Δ ;
- sur ]1/e, +∞[ : f(x) − (x − 1) > 0, (C) est au-dessus de Δ ;
- en x = 1/e : (C) et Δ se coupent au point B(1/e, 1/e − 1).

**2. a)** f est dérivable sur ]0, +∞[. La dérivée de x − 1 est 1. Pour le quotient (1 + ln x)/x, on prend u(x) = 1 + ln x, u′(x) = 1/x, v(x) = x, v′(x) = 1 :

    f′(x) = 1 + (u′v − uv′)/v² = 1 + ((1/x)·x − (1 + ln x)·1)/x²
          = 1 + (1 − 1 − ln x)/x² = 1 − ln x / x² = (x² − ln x)/x²

**b)** D'après A. 2., x² − ln x > 0, et x² > 0 : f′(x) > 0 sur ]0, +∞[. f est strictement croissante sur ]0, +∞[.

| x | 0 | | +∞ |
|---|---|---|---|
| f′(x) | | + | |
| f(x) | −∞ | ↗ | +∞ |

**3.** f est continue et strictement croissante sur ]0, +∞[, donc elle réalise une bijection de ]0, +∞[ sur ]lim_{0⁺} f, lim_{+∞} f[ = ]−∞, +∞[ = ℝ. Comme 0 ∈ ℝ, l'équation f(x) = 0 a une solution unique α dans ]0, +∞[.

À la calculatrice : f(0,47) ≈ −0,0088 < 0 et f(0,48) ≈ 0,0342 > 0. Ainsi f(0,47) < f(α) < f(0,48), et comme f est strictement croissante :

    0,47 < α < 0,48

(α ≈ 0,4720.)

**4. a)** f′(1) = (1² − ln 1)/1² = 1 : c'est le coefficient directeur de Δ, donc T est parallèle à Δ. De plus f(1) = 1 − 1 + (1 + ln 1)/1 = 1, donc A(1, 1). Une équation de T est :

    y = f′(1)(x − 1) + f(1) = (x − 1) + 1 = x

**b)** Pour x > 0 :

    f(x) − x = −1 + (1 + ln x)/x = (−x + 1 + ln x)/x = (ln x − x + 1)/x = φ(x)/x

D'après A. 1. d), φ(x) ≤ 0, avec égalité seulement en x = 1, et x > 0. Donc f(x) − x ≤ 0 : (C) est au-dessous de T sur ]0, +∞[, et A(1, 1) est leur seul point commun.

**5.** Éléments pour le tracé : asymptote verticale x = 0 ; asymptote Δ : y = x − 1 en +∞, (C) au-dessous de Δ avant B(1/e, 1/e − 1) ≈ (0,37 ; −0,63) et au-dessus après ; tangente T : y = x en A(1, 1), (C) toujours au-dessous de T ; (C) coupe l'axe des abscisses en α ≈ 0,47 ; quelques valeurs : f(1/2) = −1/2 + 2(1 − ln 2) ≈ 0,11 ; f(2) = 1 + (1 + ln 2)/2 ≈ 1,85 ; f(e) = e − 1 + 2/e ≈ 2,45.
