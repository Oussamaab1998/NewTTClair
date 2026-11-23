# 4ème Mathématiques — Fonction exponentielle : exercice bac-m-exp-ex1

- reviewed: false (à faire relire par un professeur de mathématiques)
- Notre propre exercice, au format d'un exercice d'analyse du baccalauréat (section Mathématiques). Il ne reprend aucun sujet ni aucun corrigé publié.
- Chapitre de l'application : `4s-m.fonction-exponentielle`. Plan pour l'application (étape 0) : `docs/exercises/BAC-M-EXP-EX1.md`.
- Outils : programme de 4ème Mathématiques jusqu'à la fonction exponentielle (limite usuelle lim eˣ / x = +∞ en +∞, dérivée de eˣ, parité, asymptotes, théorème des gendarmes, théorème des valeurs intermédiaires pour une fonction continue strictement monotone). Pas de suites, pas d'intégrales, pas de paramètre.
- Toutes les valeurs et toutes les affirmations du corrigé sont vérifiées par `check_bac_m_exp_ex1.py` (`python3 -I docs/exercises/4s-m/check_bac_m_exp_ex1.py` affiche `all 122 checks passed`).
- Nombres décimaux avec une virgule (1,54), comme sur la copie du bac.

---

## Énoncé

**Exercice (6 points)**

**Partie A**

Soit g la fonction définie sur ℝ par g(x) = eˣ − x − 1.

1. a) Calculer lim_{x→−∞} g(x) et lim_{x→+∞} g(x).
   b) Dresser le tableau de variation de g.
   c) En déduire que pour tout réel x, eˣ ≥ x + 1.

**Partie B**

Soit f la fonction définie sur ℝ* par f(x) = (eˣ + 1)/(eˣ − 1) − x. On note (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

1. a) Montrer que f est impaire.
   b) Calculer lim_{x→0⁻} f(x) et lim_{x→0⁺} f(x). Interpréter graphiquement les résultats.
2. a) Vérifier que pour tout réel x ≠ 0, f(x) = 1 − x + 2/(eˣ − 1).
   b) Calculer lim_{x→+∞} f(x).
   c) À l'aide de la partie A, montrer que pour tout réel x > 0, 0 < f(x) + x − 1 ≤ 2/x.
   d) Montrer que la droite Δ : y = −x + 1 est une asymptote à (C) au voisinage de +∞, et préciser la position de (C) par rapport à Δ sur ]0, +∞[.
   e) En déduire lim_{x→−∞} f(x), puis que la droite Δ′ : y = −x − 1 est une asymptote à (C) au voisinage de −∞ ; préciser la position de (C) par rapport à Δ′ sur ]−∞, 0[.
3. a) Montrer que pour tout réel x ≠ 0, f′(x) = −(e²ˣ + 1)/(eˣ − 1)².
   b) Dresser le tableau de variation de f.
4. Montrer que l'équation f(x) = 0 admet dans ]0, +∞[ une unique solution α, et que 1,54 < α < 1,55. En déduire les solutions dans ℝ* de l'équation f(x) = 0.
5. Tracer Δ, Δ′ et (C).

---

## Corrigé

### Partie A

**1. a)** En −∞ : eˣ tend vers 0 et −x − 1 tend vers +∞. Donc :

    lim_{x→−∞} g(x) = +∞

En +∞ : eˣ tend vers +∞ et −x − 1 vers −∞, forme indéterminée « +∞ − ∞ ». Pour x > 0, on met x en facteur :

    g(x) = x (eˣ/x − 1 − 1/x)

Limite usuelle : eˣ/x tend vers +∞ en +∞ ; 1/x tend vers 0. La parenthèse tend vers +∞ et x aussi. Donc :

    lim_{x→+∞} g(x) = +∞

**b)** g est dérivable sur ℝ et g′(x) = eˣ − 1. Or eˣ − 1 > 0 ⟺ eˣ > e⁰ ⟺ x > 0. Donc g′(x) < 0 sur ]−∞, 0[, g′(0) = 0, g′(x) > 0 sur ]0, +∞[. g(0) = e⁰ − 0 − 1 = 0.

| x | −∞ | | 0 | | +∞ |
|---|---|---|---|---|---|
| g′(x) | | − | 0 | + | |
| g(x) | +∞ | ↘ | 0 | ↗ | +∞ |

**c)** D'après le tableau, g admet en 0 un minimum égal à 0. Donc pour tout réel x, g(x) ≥ 0, c'est-à-dire eˣ − x − 1 ≥ 0 :

    eˣ ≥ x + 1   (pour tout réel x, avec égalité seulement en x = 0)

### Partie B

**1. a)** ℝ* est symétrique par rapport à 0 : si x ≠ 0, alors −x ≠ 0. Pour x ≠ 0, on multiplie le numérateur et le dénominateur de la fraction par eˣ (et e⁻ˣ·eˣ = 1) :

    f(−x) = (e⁻ˣ + 1)/(e⁻ˣ − 1) + x = (1 + eˣ)/(1 − eˣ) + x = −(eˣ + 1)/(eˣ − 1) + x = −f(x)

f est impaire : (C) est symétrique par rapport à l'origine O.

**b)** En 0, eˣ + 1 tend vers 2 et eˣ − 1 tend vers 0 ; le signe de eˣ − 1 décide :

- si x < 0, eˣ < 1, donc eˣ − 1 tend vers 0 par valeurs négatives (0⁻) : (eˣ + 1)/(eˣ − 1) tend vers −∞, et −x tend vers 0. Donc lim_{x→0⁻} f(x) = −∞ ;
- si x > 0, eˣ > 1, donc eˣ − 1 tend vers 0⁺ : lim_{x→0⁺} f(x) = +∞.

Interprétation : la droite d'équation x = 0 (l'axe des ordonnées) est une asymptote verticale à (C).

**2. a)** Pour x ≠ 0, on écrit eˣ + 1 = (eˣ − 1) + 2 :

    (eˣ + 1)/(eˣ − 1) = ((eˣ − 1) + 2)/(eˣ − 1) = 1 + 2/(eˣ − 1)

donc f(x) = 1 − x + 2/(eˣ − 1).

**b)** En +∞ : eˣ − 1 tend vers +∞, donc 2/(eˣ − 1) tend vers 0, et 1 − x tend vers −∞. Donc :

    lim_{x→+∞} f(x) = −∞

**c)** Soit x > 0. D'après A. 1. c), eˣ ≥ x + 1, donc eˣ − 1 ≥ x > 0. Deux nombres strictement positifs rangés dans cet ordre ont leurs inverses rangés dans l'ordre contraire :

    0 < 1/(eˣ − 1) ≤ 1/x,   donc   0 < 2/(eˣ − 1) ≤ 2/x

Or, d'après 2. a), 2/(eˣ − 1) = f(x) − (1 − x) = f(x) + x − 1. Donc 0 < f(x) + x − 1 ≤ 2/x.

**d)** On a 0 < f(x) − (−x + 1) ≤ 2/x pour x > 0, et 2/x tend vers 0 en +∞. Par le théorème des gendarmes :

    lim_{x→+∞} (f(x) − (−x + 1)) = 0

(Directement : f(x) − (−x + 1) = 2/(eˣ − 1), qui tend vers 0 en +∞.) La droite Δ : y = −x + 1 est donc une asymptote (oblique) à (C) au voisinage de +∞. Comme f(x) − (−x + 1) > 0 sur ]0, +∞[, (C) est au-dessus de Δ sur ]0, +∞[.

**e)** f est impaire : lim_{x→−∞} f(x) = −lim_{t→+∞} f(t) = +∞.

Le symétrique de Δ : y = −x + 1 par rapport à O est la droite d'équation −y = x + 1, soit Δ′ : y = −x − 1. Comme (C) est symétrique par rapport à O, Δ′ est asymptote à (C) au voisinage de −∞. On le vérifie : pour x < 0,

    f(x) − (−x − 1) = 2 + 2/(eˣ − 1) = 2eˣ/(eˣ − 1)

et quand x tend vers −∞, eˣ tend vers 0 et eˣ − 1 vers −1 : la limite vaut 0/(−1) = 0.

Position : pour x < 0, 2eˣ > 0 et eˣ − 1 < 0, donc f(x) − (−x − 1) < 0 : (C) est au-dessous de Δ′ sur ]−∞, 0[ (c'est le symétrique de « au-dessus de Δ » sur ]0, +∞[).

**3. a)** f est dérivable sur ℝ*. Pour (eˣ + 1)/(eˣ − 1), u = eˣ + 1, v = eˣ − 1, u′ = v′ = eˣ :

    ((eˣ + 1)/(eˣ − 1))′ = (eˣ(eˣ − 1) − (eˣ + 1)eˣ)/(eˣ − 1)² = −2eˣ/(eˣ − 1)²

et la dérivée de −x est −1. Donc :

    f′(x) = −2eˣ/(eˣ − 1)² − 1 = −(2eˣ + (eˣ − 1)²)/(eˣ − 1)² = −(e²ˣ + 1)/(eˣ − 1)²

**b)** e²ˣ + 1 > 0 et (eˣ − 1)² > 0 pour x ≠ 0 : f′(x) < 0 sur ℝ*. f est strictement décroissante sur ]−∞, 0[ et sur ]0, +∞[ (mais pas sur ℝ* tout entier : f(−1) ≈ −1,16 < f(1) ≈ 1,16).

| x | −∞ | | 0 | | +∞ |
|---|---|---|---|---|---|
| f′(x) | | − | ‖ | − | |
| f(x) | +∞ | ↘ | −∞ ‖ +∞ | ↘ | −∞ |

**4.** Sur l'intervalle ]0, +∞[, f est continue et strictement décroissante ; elle réalise une bijection de ]0, +∞[ sur ]lim_{+∞} f, lim_{0⁺} f[ = ]−∞, +∞[ = ℝ. Comme 0 ∈ ℝ, l'équation f(x) = 0 a une solution unique α dans ]0, +∞[.

À la calculatrice : f(1,54) ≈ 0,0058 > 0 et f(1,55) ≈ −0,0111 < 0. Ainsi f(1,55) < f(α) < f(1,54), et comme f est strictement décroissante :

    1,54 < α < 1,55

(α ≈ 1,5434.)

f étant impaire, f(−α) = −f(α) = 0. Sur ]−∞, 0[, f est aussi continue et strictement décroissante, donc −α y est la seule solution. Les solutions dans ℝ* de f(x) = 0 sont −α et α.

**5.** Éléments pour le tracé : (C) symétrique par rapport à O ; asymptote verticale x = 0 ; asymptotes obliques Δ : y = −x + 1 en +∞ ((C) au-dessus) et Δ′ : y = −x − 1 en −∞ ((C) au-dessous) ; (C) coupe l'axe des abscisses en α ≈ 1,54 et −α ≈ −1,54 ; quelques valeurs : f(ln 2) = 3 − ln 2 ≈ 2,31 (avec f′(ln 2) = −5), f(1) = (e + 1)/(e − 1) − 1 ≈ 1,16, f(ln 3) = 2 − ln 3 ≈ 0,90.
