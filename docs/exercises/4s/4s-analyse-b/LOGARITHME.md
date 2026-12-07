# 4ème année (Bac) — Fonction logarithme népérien : exercices communs aux quatre sections

- reviewed: false (à faire relire par un professeur de mathématiques)
- Slots : `4s-m.fonction-logarithme`, `4s-se.fonction-logarithme`, `4s-st.fonction-logarithme`, `4s-si.fonction-logarithme` (SHARING.md, thème B7 : SHARE ALL sur le tronc commun).
- Programme 2006 : Maths p. 44–51, Sc. exp p. 52–57, Sc. techniques p. 58–63, Sc. info p. 64–70 (fonction ln, limites usuelles, ln(u(x)), étude de fonctions).
- Sources suivies : `docs/content/sources/4s-m.md` (§2 `fonction-logarithme`), `4s-se.md` (§2 LN : « B: x − ln x », « D: … tangente, branche parabolique »), `4s-st.md` (§2 LN : g auxiliaire puis f, tangente parallèle à Δ), `4s-si.md` (§2 `fonction-logarithme` : « basic = x−2−ln x table ; devoir = aux g + f, tangente ∥ droite »).
- L'exercice « hard » de chaque section est un exercice de bac de cette section (voir `BAC_SE.md`, `BAC_ST.md`, `BAC_SI.md` ; pour les Maths, les exercices de bac déjà dans l'application).
- Outils autorisés : limites, dérivées, étude de fonctions, fonction ln et ses limites usuelles (lim ln x / x = 0 en +∞, lim x ln x = 0 en 0⁺, lim ln(1+x)/x = 1 en 0). Pas d'intégrale (en Sc. techniques et en Sc. info, le calcul intégral vient après) ; pas de trigonométrie (Sc. info).
- Notation : ln ; (C) courbe dans un repère orthonormé (O, i⃗, j⃗) ; « branche parabolique de direction … ».
- Toutes les valeurs sont vérifiées par `check_logarithme.py` (fractions exactes quand c'est possible ; contrôle numérique pour ln).

---

## Exercice 1 — Équations avec ln, étude de x − 2 ln x

1. Résoudre dans ℝ :
   a) ln(x + 1) + ln(x − 1) = ln 3 ;
   b) ln(3 − x) ≤ ln(x + 1) ;
   c) (ln x)² − ln x − 2 = 0.
2. Soit f la fonction définie sur ]0, +∞[ par f(x) = x − 2 ln x, et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
   a) Calculer lim_{x→0⁺} f(x) et interpréter graphiquement le résultat.
   b) Montrer que lim_{x→+∞} f(x) = +∞, puis calculer lim_{x→+∞} f(x)/x et lim_{x→+∞} (f(x) − x). Interpréter graphiquement.
   c) Calculer f′(x) et dresser le tableau de variation de f.
   d) En déduire que pour tout réel x > 0, 2 ln x < x.
   e) Écrire une équation de la tangente T à (C) au point d'abscisse 1.
   f) Tracer T et (C) (on donne 2 − 2 ln 2 ≈ 0,61).
   g) Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

### Corrigé

**1. a)** L'équation a un sens si x + 1 > 0 et x − 1 > 0, soit x ∈ ]1, +∞[.
Pour x > 1 : ln(x + 1) + ln(x − 1) = ln((x + 1)(x − 1)) = ln(x² − 1), donc l'équation équivaut à x² − 1 = 3, soit x² = 4, x = 2 ou x = −2. Seul 2 est dans ]1, +∞[ : **S = {2}**.

**b)** Sens si 3 − x > 0 et x + 1 > 0 : x ∈ ]−1, 3[. La fonction ln est strictement croissante sur ]0, +∞[, donc l'inéquation équivaut à 3 − x ≤ x + 1, soit x ≥ 1. **S = [1, 3[**.

**c)** Sens si x > 0. On pose X = ln x : X² − X − 2 = 0, Δ = 9, X = 2 ou X = −1. ln x = 2 ⇔ x = e² ; ln x = −1 ⇔ x = e⁻¹. **S = {e⁻¹, e²}**.

**2. a)** lim_{x→0⁺} ln x = −∞, donc lim_{x→0⁺} (−2 ln x) = +∞ et lim_{x→0⁺} f(x) = +∞. La droite d'équation x = 0 (l'axe des ordonnées) est une asymptote verticale à (C).

**b)** Pour x > 0, f(x) = x(1 − 2 ln x / x). Comme lim_{x→+∞} ln x / x = 0, lim (1 − 2 ln x / x) = 1, donc lim_{x→+∞} f(x) = +∞.
f(x)/x = 1 − 2 ln x / x → 1 ; f(x) − x = −2 ln x → −∞.
Donc (C) admet au voisinage de +∞ une branche parabolique de direction la droite d'équation y = x.

**c)** f est dérivable sur ]0, +∞[ et f′(x) = 1 − 2/x = (x − 2)/x. Pour x > 0, f′(x) a le signe de x − 2 :

| x | 0 | | 2 | | +∞ |
|---|---|---|---|---|---|
| f′(x) | ‖ | − | 0 | + | |
| f(x) | ‖ +∞ | ↘ | 2 − 2 ln 2 | ↗ | +∞ |

**d)** f admet un minimum en 2 égal à 2 − 2 ln 2 = 2(1 − ln 2) > 0 car ln 2 < ln e = 1. Donc pour tout x > 0, f(x) ≥ 2 − 2 ln 2 > 0, c'est-à-dire x − 2 ln x > 0 : **2 ln x < x**.

**e)** f(1) = 1 et f′(1) = −1. T : y = f′(1)(x − 1) + f(1) = −(x − 1) + 1, soit **T : y = −x + 2**.

**f)** Tracé : asymptote verticale x = 0 ; minimum au point (2 ; 0,61) ; T passe par (1 ; 1) et (2 ; 0) ; branche parabolique de direction y = x.

**g)** D'après le tableau de variation (f continue et strictement monotone sur chacun des intervalles ]0, 2] et [2, +∞[) :
- si m < 2 − 2 ln 2 : aucune solution ;
- si m = 2 − 2 ln 2 : une seule solution, x = 2 ;
- si m > 2 − 2 ln 2 : deux solutions, l'une dans ]0, 2[, l'autre dans ]2, +∞[.

---

## Exercice 2 — Fonction auxiliaire, asymptote oblique, tangente parallèle

**Partie A.** Soit g la fonction définie sur ]0, +∞[ par g(x) = x² − 1 + ln x.
1. Dresser le tableau de variation de g (on ne demande pas les limites).
2. Calculer g(1), puis en déduire le signe de g(x) sur ]0, +∞[.

**Partie B.** Soit f la fonction définie sur ]0, +∞[ par f(x) = x − 1 − (ln x)/x, et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
1. a) Calculer lim_{x→0⁺} f(x) et interpréter graphiquement.
   b) Calculer lim_{x→+∞} f(x).
   c) Montrer que la droite Δ : y = x − 1 est une asymptote à (C) au voisinage de +∞.
   d) Étudier la position relative de (C) et Δ.
2. a) Montrer que pour tout x > 0, f′(x) = g(x)/x².
   b) Dresser le tableau de variation de f.
   c) En déduire que pour tout réel x > 0, ln x ≤ x² − x.
3. a) Montrer que (C) admet une seule tangente T parallèle à Δ, au point d'abscisse e.
   b) Écrire une équation de T.
4. Tracer Δ, T et (C).

### Corrigé

**A. 1.** g est dérivable sur ]0, +∞[ et g′(x) = 2x + 1/x > 0 : g est strictement croissante sur ]0, +∞[.

**2.** g(1) = 1 − 1 + ln 1 = 0. Comme g est strictement croissante : g(x) < 0 sur ]0, 1[, g(1) = 0, g(x) > 0 sur ]1, +∞[.

**B. 1. a)** lim_{x→0⁺} ln x = −∞ et lim_{x→0⁺} 1/x = +∞, donc lim_{x→0⁺} (ln x)/x = −∞ et lim_{x→0⁺} f(x) = 0 − 1 + ∞ = +∞. La droite x = 0 est une asymptote verticale à (C).

**b)** lim_{x→+∞} (ln x)/x = 0 et lim_{x→+∞} (x − 1) = +∞, donc lim_{x→+∞} f(x) = +∞.

**c)** f(x) − (x − 1) = −(ln x)/x → 0 quand x → +∞ : Δ est asymptote à (C) au voisinage de +∞.

**d)** Le signe de f(x) − (x − 1) = −(ln x)/x est celui de −ln x (car x > 0) :
- sur ]0, 1[ : ln x < 0, (C) est au-dessus de Δ ;
- en x = 1 : (C) et Δ se coupent au point (1 ; 0) ;
- sur ]1, +∞[ : ln x > 0, (C) est au-dessous de Δ.

**2. a)** ((ln x)/x)′ = ((1/x)·x − ln x)/x² = (1 − ln x)/x². Donc f′(x) = 1 − (1 − ln x)/x² = (x² − 1 + ln x)/x² = g(x)/x².

**b)** f′(x) a le signe de g(x) :

| x | 0 | | 1 | | +∞ |
|---|---|---|---|---|---|
| f′(x) | ‖ | − | 0 | + | |
| f(x) | ‖ +∞ | ↘ | 0 | ↗ | +∞ |

**c)** f admet un minimum égal à f(1) = 0, donc pour tout x > 0, f(x) ≥ 0 : x − 1 ≥ (ln x)/x, et en multipliant par x > 0 : **ln x ≤ x² − x**.

**3. a)** T est parallèle à Δ si et seulement si f′(x) = 1, soit g(x) = x², soit x² − 1 + ln x = x², soit ln x = 1, soit x = e. Il y a donc une seule tangente parallèle à Δ, au point d'abscisse e.

**b)** f(e) = e − 1 − 1/e et f′(e) = 1. T : y = (x − e) + e − 1 − 1/e, soit **T : y = x − 1 − 1/e**.

**4.** Tracé : asymptote verticale x = 0, asymptote Δ, minimum (1 ; 0) où (C) coupe Δ, T parallèle à Δ et au-dessous (−1/e ≈ −0,37), point de contact (e ; ≈ 1,35).
