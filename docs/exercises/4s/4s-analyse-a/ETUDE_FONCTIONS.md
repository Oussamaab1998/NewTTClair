# 4ème année (Bac) — Étude de fonctions (Sc. exp, Sc. techniques, Sc. de l'informatique)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) :
  - Exercice 1 (basic) : `4s-se.etude-de-fonctions`, `4s-st.etude-de-fonctions`, `4s-si.etude-de-fonctions` ;
  - Exercice 2 (devoir) : les mêmes trois slots.
  - (En Maths, l'étude de fonctions n'a pas de chapitre propre : elle est dans les autres chapitres d'analyse.)
- Programme 2006 (`docs/content/SHARING.md`, B4) : étude de fonctions polynômes, rationnelles et avec radical : limites, branches infinies, asymptotes, sens de variation, extremums, centre de symétrie, tangente, position relative, point d'inflexion, tracé. Les fonctions trigonométriques sont une partie propre à M/SE/ST : les deux exercices n'en ont pas (partage avec Sc. de l'informatique).
- Sources suivies (`docs/content/sources/`) : `4s-se.md` § ETU (limites et branche infinie, tableau, tangente, position par rapport à une droite, α dans un intervalle décimal, inflexion, tracé) ; `4s-st.md` § ETU (fonction √ avec deux asymptotes obliques ou horizontale, tangente, |f′| bornée) ; `4s-si.md` § etude-de-fonctions (fonction rationnelle : tableau, asymptote oblique, centre de symétrie, tracé ; fonction √ avec asymptote, position, α).
- Outils autorisés : limites et continuité, dérivabilité, fonctions réciproques (chapitres précédents). Pas de ln ni d'exponentielle (ils viennent après).
- Notation : 𝒞_f la courbe de f dans un repère orthonormé (O, i⃗, j⃗).
- Toutes les valeurs sont vérifiées par `check_etude_fonctions.py` (fractions exactes ; dérivées comparées aux différences finies).

---

## Exercice 1 — Une fonction rationnelle : asymptotes, centre de symétrie, tracé (niveau : basic)

Soit f la fonction définie sur ℝ \ {−1} par f(x) = (x² + 3)/(x + 1), et 𝒞_f sa courbe dans un repère orthonormé.

1) Calculer les limites de f en −∞, en +∞, à gauche et à droite en −1. Interpréter graphiquement les limites en −1.
2) a) Déterminer les réels a, b et c tels que pour tout x ≠ −1, f(x) = ax + b + c/(x + 1).
   b) En déduire que la droite Δ : y = x − 1 est une asymptote à 𝒞_f en −∞ et en +∞.
   c) Étudier la position relative de 𝒞_f et Δ.
3) a) Montrer que pour tout x ≠ −1, f′(x) = (x² + 2x − 3)/(x + 1)².
   b) Dresser le tableau de variation de f.
4) Montrer que le point I(−1 ; −2) est un centre de symétrie de 𝒞_f.
5) Donner une équation de la tangente T à 𝒞_f au point d'abscisse 0.
6) Tracer Δ, T et 𝒞_f.
7) Discuter graphiquement, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

### Corrigé

**1)**
- En ±∞, f(x) a la limite de x²/x = x : lim f = −∞ en −∞ et lim f = +∞ en +∞.
- En −1 : x² + 3 → 4 > 0 ; x + 1 → 0⁻ à gauche, 0⁺ à droite. Donc lim f = −∞ quand x → −1⁻ et lim f = +∞ quand x → −1⁺.
La droite x = −1 est une asymptote verticale à 𝒞_f.

**2) a)** (x − 1)(x + 1) + 4 = x² − 1 + 4 = x² + 3, donc f(x) = x − 1 + 4/(x + 1) : a = 1, b = −1, c = 4.

**b)** f(x) − (x − 1) = 4/(x + 1) → 0 en −∞ et en +∞ : Δ est asymptote à 𝒞_f en −∞ et en +∞.

**c)** f(x) − (x − 1) = 4/(x + 1) a le signe de x + 1 : 𝒞_f est au-dessous de Δ sur ]−∞, −1[ et au-dessus sur ]−1, +∞[.

**3) a)** f′(x) = [2x(x + 1) − (x² + 3)]/(x + 1)² = (x² + 2x − 3)/(x + 1)².

**b)** x² + 2x − 3 = (x − 1)(x + 3) : f′ s'annule en −3 et en 1. f(−3) = 12/(−2) = −6 et f(1) = 4/2 = 2.

| x | −∞ | | −3 | | −1 | | 1 | | +∞ |
|---|---|---|---|---|---|---|---|---|---|
| f′(x) | | + | 0 | − | ‖ | − | 0 | + | |
| f | −∞ | ↗ | −6 | ↘ | −∞ ‖ +∞ | ↘ | 2 | ↗ | +∞ |

**4)** Pour tout x ≠ −1, −2 − x ≠ −1 (le domaine est symétrique par rapport à −1) et
f(−2 − x) + f(x) = (−2 − x) − 1 + 4/(−1 − x) + x − 1 + 4/(x + 1) = −4 − 4/(x + 1) + 4/(x + 1) = −4 = 2 × (−2).
Donc I(−1 ; −2) est un centre de symétrie de 𝒞_f (c'est le point d'intersection des deux asymptotes).

**5)** f(0) = 3 et f′(0) = −3 : T : y = −3x + 3.

**6)** On trace les asymptotes x = −1 et y = x − 1, les points (−3 ; −6) et (1 ; 2) à tangente horizontale, le point (0 ; 3) avec T, puis les deux branches symétriques par rapport à I.

**7)** D'après le tableau de variation :
- m < −6 : deux solutions ;
- m = −6 : une solution (x = −3) ;
- −6 < m < 2 : aucune solution ;
- m = 2 : une solution (x = 1) ;
- m > 2 : deux solutions.

---

## Exercice 2 — Une fonction avec radical : asymptotes, tangente et position, unique solution (niveau : devoir)

Soit f la fonction définie sur ℝ par f(x) = x + √(x² + 2x + 2), et 𝒞_f sa courbe dans un repère orthonormé.

1) a) Vérifier que pour tout réel x, x² + 2x + 2 = (x + 1)² + 1 > 0.
   b) Montrer que lim f(x) = −1 quand x → −∞. Interpréter graphiquement.
   c) Montrer que la droite D : y = 2x + 1 est une asymptote à 𝒞_f au voisinage de +∞ et que 𝒞_f est au-dessus de D.
2) a) Montrer que pour tout réel x, f′(x) = 1 + (x + 1)/√((x + 1)² + 1), et que 0 < f′(x) < 2.
   b) Dresser le tableau de variation de f. En déduire que f réalise une bijection de ℝ sur un intervalle que l'on précisera.
3) a) Calculer f(−1) et donner une équation de la tangente T à 𝒞_f au point A d'abscisse −1.
   b) Montrer que pour tout réel x, f(x) − (x + 1) = √((x + 1)² + 1) − 1. En déduire la position de 𝒞_f par rapport à T.
4) a) Montrer que l'équation f(x) = 3x admet une unique solution α dans ℝ et que 1 < α < 1,5.
   b) Montrer que α est solution de l'équation 3x² − 2x − 2 = 0. En déduire la valeur exacte de α.
5) Tracer D, T et 𝒞_f.

### Corrigé

**1) a)** (x + 1)² + 1 = x² + 2x + 1 + 1 = x² + 2x + 2 ≥ 1 > 0. f est donc définie sur ℝ.

**b)** On pose A = x² + 2x + 2. Avec la quantité conjuguée : (x + √A)(√A − x) = A − x² = 2x + 2, donc f(x) = (2x + 2)/(√A − x) (et √A − x > 0 pour x < 0).
Pour x < 0 : √A = √(x²(1 + 2/x + 2/x²)) = −x√(1 + 2/x + 2/x²), d'où, en divisant numérateur et dénominateur par x :
f(x) = (2 + 2/x)/(−√(1 + 2/x + 2/x²) − 1) → 2/(−2) = −1 quand x → −∞.
La droite y = −1 est une asymptote horizontale à 𝒞_f au voisinage de −∞.

**c)** f(x) − (2x + 1) = √((x + 1)² + 1) − (x + 1) = 1/(√((x + 1)² + 1) + (x + 1)) (quantité conjuguée).
Quand x → +∞, le dénominateur → +∞, donc f(x) − (2x + 1) → 0 : D est asymptote à 𝒞_f en +∞.
Pour tout réel x, √((x + 1)² + 1) > √((x + 1)²) = |x + 1| ≥ x + 1, donc f(x) − (2x + 1) > 0 : 𝒞_f est au-dessus de D.

**2) a)** f′(x) = 1 + (2x + 2)/(2√(x² + 2x + 2)) = 1 + (x + 1)/√((x + 1)² + 1).
Comme |x + 1| < √((x + 1)² + 1), on a −1 < (x + 1)/√((x + 1)² + 1) < 1, donc 0 < f′(x) < 2.

**b)** f′ > 0 : f est strictement croissante sur ℝ ; lim f = −1 en −∞, lim f = +∞ en +∞ (car f(x) ≥ 2x + 1).

| x | −∞ | | +∞ |
|---|---|---|---|
| f′(x) | | + | |
| f | −1 | ↗ | +∞ |

f est continue et strictement croissante sur ℝ : elle réalise une bijection de ℝ sur ]−1, +∞[.

**3) a)** f(−1) = −1 + √1 = 0 et f′(−1) = 1 + 0 = 1 : T : y = x + 1.

**b)** f(x) − (x + 1) = x + √((x + 1)² + 1) − x − 1 = √((x + 1)² + 1) − 1.
Or (x + 1)² + 1 ≥ 1, donc √((x + 1)² + 1) ≥ 1, avec égalité seulement pour x = −1. Ainsi f(x) − (x + 1) ≥ 0 : 𝒞_f est au-dessus de T et la touche seulement en A(−1 ; 0).

**4) a)** Soit φ(x) = f(x) − 3x. φ est continue et dérivable sur ℝ, φ′(x) = f′(x) − 3 < 2 − 3 < 0 : φ est strictement décroissante.
- φ(x) = √((x + 1)² + 1) − 2x.
- φ(1) = √5 − 2 ≈ 0,236 > 0 et φ(1,5) = √7,25 − 3 ≈ −0,307 < 0.
φ est continue et strictement décroissante sur [1 ; 1,5] avec φ(1)·φ(1,5) < 0 : l'équation φ(x) = 0 a une unique solution α dans ]1 ; 1,5[ ; et comme φ est strictement décroissante sur ℝ, c'est la seule solution dans ℝ.

**b)** f(α) = 3α ⟺ √(α² + 2α + 2) = 2α. Comme α > 0, on peut élever au carré : α² + 2α + 2 = 4α², soit 3α² − 2α − 2 = 0.
Les racines sont (1 − √7)/3 < 0 et (1 + √7)/3 > 0 ; α > 0 donc α = (1 + √7)/3 ≈ 1,215.

**5)** On trace l'asymptote horizontale y = −1 (en −∞), l'asymptote D : y = 2x + 1 (en +∞), le point A(−1 ; 0) avec T, le point (0 ; √2), puis 𝒞_f croissante, au-dessus de T et de D.
