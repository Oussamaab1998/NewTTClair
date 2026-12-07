# 4ème année (Bac) — Fonction exponentielle : exercices communs aux quatre sections

- reviewed: false (à faire relire par un professeur de mathématiques)
- Slots : `4s-m.fonction-exponentielle`, `4s-se.fonction-exponentielle`, `4s-st.fonction-exponentielle`, `4s-si.fonction-exponentielle` (SHARING.md, thème B8 : SHARE ALL sur le tronc commun ; aˣ et xʳ ne sont demandés dans aucun devoir lu, ils ne sont pas utilisés).
- Programme 2006 : Maths p. 44–51, Sc. exp p. 52–57, Sc. techniques p. 58–63, Sc. info p. 64–70 (fonction exp, limites usuelles, e^{u(x)}, étude de fonctions).
- Sources suivies : `docs/content/sources/4s-m.md` (§2 `fonction-exponentielle`), `4s-se.md` (§2 EXP : « B: x + e^(−x) », « D: … asymptote, inflexion par f″ »), `4s-st.md` (§2 EXP), `4s-si.md` (§2 `fonction-exponentielle` : « basic = xe⁻ˣ+x table ; devoir = aux g + asymptote »).
- L'exercice « hard » de chaque section est un exercice de bac de cette section (voir `BAC_SE.md`, `BAC_ST.md`, `BAC_SI.md` ; pour les Maths, les exercices de bac déjà dans l'application).
- Outils autorisés : limites, dérivées, étude de fonctions, ln, exp et leurs limites usuelles (lim eˣ/x = +∞ en +∞, lim x eˣ = 0 en −∞). Pas d'intégrale ; pas de trigonométrie.
- Notation : eˣ ; (C) courbe dans un repère orthonormé (O, i⃗, j⃗).
- Toutes les valeurs sont vérifiées par `check_exponentielle.py` (contrôle numérique pour exp et ln).

---

## Exercice 1 — Équations avec exp, étude de x − 1 + 2e⁻ˣ

1. Résoudre dans ℝ :
   a) e^{2x} − 3eˣ + 2 = 0 ;
   b) eˣ ≤ 3e⁻ˣ.
2. Soit f la fonction définie sur ℝ par f(x) = x − 1 + 2e⁻ˣ, et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
   a) Calculer lim_{x→+∞} f(x), puis montrer que la droite Δ : y = x − 1 est une asymptote à (C) au voisinage de +∞. Préciser la position de (C) par rapport à Δ.
   b) Vérifier que pour tout réel x, f(x) = e⁻ˣ(2 + (x − 1)eˣ). En déduire lim_{x→−∞} f(x).
   c) Calculer lim_{x→−∞} f(x)/x et interpréter graphiquement.
   d) Calculer f′(x) et dresser le tableau de variation de f.
   e) En déduire que pour tout réel x, x − 1 + 2e⁻ˣ ≥ ln 2.
   f) Écrire une équation de la tangente T à (C) au point d'abscisse 0.
   g) Tracer Δ, T et (C) (on donne ln 2 ≈ 0,69).

### Corrigé

**1. a)** On pose X = eˣ > 0 : X² − 3X + 2 = 0, soit (X − 1)(X − 2) = 0, X = 1 ou X = 2. eˣ = 1 ⇔ x = 0 ; eˣ = 2 ⇔ x = ln 2. **S = {0, ln 2}**.

**b)** En multipliant par eˣ > 0 : e^{2x} ≤ 3 ⇔ 2x ≤ ln 3 (ln strictement croissante) ⇔ x ≤ (ln 3)/2. **S = ]−∞, (ln 3)/2]**.

**2. a)** lim_{x→+∞} e⁻ˣ = 0, donc lim_{x→+∞} f(x) = +∞.
f(x) − (x − 1) = 2e⁻ˣ → 0 quand x → +∞ : Δ est asymptote à (C) au voisinage de +∞. Comme 2e⁻ˣ > 0, (C) est au-dessus de Δ sur ℝ.

**b)** e⁻ˣ(2 + (x − 1)eˣ) = 2e⁻ˣ + (x − 1) = f(x).
Quand x → −∞ : e⁻ˣ → +∞ et (x − 1)eˣ = x eˣ − eˣ → 0 − 0 = 0, donc 2 + (x − 1)eˣ → 2 et **lim_{x→−∞} f(x) = +∞**.

**c)** Pour x ≠ 0, f(x)/x = 1 − 1/x + 2e⁻ˣ/x. On pose t = −x : quand x → −∞, t → +∞ et 2e⁻ˣ/x = −2eᵗ/t. Comme lim_{t→+∞} eᵗ/t = +∞, 2e⁻ˣ/x → −∞ ; de plus 1/x → 0. Donc **lim_{x→−∞} f(x)/x = −∞**. (C) admet au voisinage de −∞ une branche parabolique de direction l'axe des ordonnées (O, j⃗).

**d)** f′(x) = 1 − 2e⁻ˣ = e⁻ˣ(eˣ − 2). f′(x) a le signe de eˣ − 2 : négatif si x < ln 2, nul en ln 2, positif si x > ln 2.
f(ln 2) = ln 2 − 1 + 2e^{−ln 2} = ln 2 − 1 + 1 = ln 2.

| x | −∞ | | ln 2 | | +∞ |
|---|---|---|---|---|---|
| f′(x) | | − | 0 | + | |
| f(x) | +∞ | ↘ | ln 2 | ↗ | +∞ |

**e)** ln 2 est le minimum de f sur ℝ, donc pour tout x, f(x) ≥ ln 2.

**f)** f(0) = −1 + 2 = 1 et f′(0) = 1 − 2 = −1. **T : y = −x + 1**.

**g)** Tracé : minimum (ln 2 ; ln 2) ≈ (0,69 ; 0,69) ; T passe par (0 ; 1) et (1 ; 0) ; (C) au-dessus de Δ ; branche parabolique verticale vers −∞.

---

## Exercice 2 — Fonction auxiliaire, asymptote, point d'inflexion, f(x) = 1

**Partie A.** Soit g la fonction définie sur ℝ par g(x) = eˣ + x − 1.
1. Étudier le sens de variation de g.
2. Calculer g(0) et en déduire le signe de g(x) suivant les valeurs de x.

**Partie B.** Soit f la fonction définie sur ℝ par f(x) = x(1 − e⁻ˣ), et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
1. a) Calculer lim_{x→+∞} f(x) et montrer que la droite Δ : y = x est une asymptote à (C) au voisinage de +∞.
   b) Étudier la position relative de (C) et Δ.
   c) Calculer lim_{x→−∞} f(x) et lim_{x→−∞} f(x)/x. Interpréter graphiquement.
2. a) Montrer que pour tout réel x, f′(x) = e⁻ˣ g(x).
   b) Dresser le tableau de variation de f.
3. a) Calculer f″(x) et montrer que (C) admet un point d'inflexion I dont on précisera les coordonnées.
   b) Écrire une équation de la tangente T à (C) en I.
4. a) Montrer que l'équation f(x) = 1 admet exactement deux solutions α et β dans ℝ, avec β < 0 < α.
   b) Vérifier que 1,3 < α < 1,4 et −0,9 < β < −0,8.
5. Tracer Δ, T et (C).

### Corrigé

**A. 1.** g′(x) = eˣ + 1 > 0 : g est strictement croissante sur ℝ.

**2.** g(0) = 1 + 0 − 1 = 0. Donc g(x) < 0 si x < 0, g(0) = 0, g(x) > 0 si x > 0.

**B. 1. a)** lim_{x→+∞} e⁻ˣ = 0, donc 1 − e⁻ˣ → 1 et lim_{x→+∞} f(x) = +∞.
f(x) − x = −x e⁻ˣ = −x/eˣ → 0 quand x → +∞ (car lim eˣ/x = +∞) : Δ : y = x est asymptote à (C) au voisinage de +∞.

**b)** f(x) − x = −x e⁻ˣ a le signe de −x : (C) est au-dessus de Δ sur ]−∞, 0[, au-dessous sur ]0, +∞[, et (C) coupe Δ en O.

**c)** Quand x → −∞ : e⁻ˣ → +∞, donc 1 − e⁻ˣ → −∞ et f(x) = x(1 − e⁻ˣ) → (−∞)(−∞) = **+∞**.
f(x)/x = 1 − e⁻ˣ → **−∞** : (C) admet au voisinage de −∞ une branche parabolique de direction (O, j⃗).

**2. a)** f(x) = x − x e⁻ˣ ; (x e⁻ˣ)′ = e⁻ˣ − x e⁻ˣ. Donc f′(x) = 1 − e⁻ˣ + x e⁻ˣ = e⁻ˣ(eˣ − 1 + x) = e⁻ˣ g(x).

**b)** f′(x) a le signe de g(x) ; f(0) = 0.

| x | −∞ | | 0 | | +∞ |
|---|---|---|---|---|---|
| f′(x) | | − | 0 | + | |
| f(x) | +∞ | ↘ | 0 | ↗ | +∞ |

**3. a)** f′(x) = 1 + (x − 1)e⁻ˣ, donc f″(x) = e⁻ˣ − (x − 1)e⁻ˣ = (2 − x)e⁻ˣ.
f″ s'annule en 2 en changeant de signe (positive avant 2, négative après) : I(2 ; 2 − 2e⁻²) est un point d'inflexion de (C).

**b)** f′(2) = 1 + e⁻². T : y = (1 + e⁻²)(x − 2) + 2 − 2e⁻², soit **T : y = (1 + e⁻²)x − 4e⁻²**.

**4. a)** Sur ]0, +∞[, f est continue et strictement croissante, f(]0, +∞[) = ]0, +∞[ qui contient 1 : l'équation f(x) = 1 admet une unique solution α dans ]0, +∞[.
Sur ]−∞, 0[, f est continue et strictement décroissante, f(]−∞, 0[) = ]0, +∞[ qui contient 1 : une unique solution β dans ]−∞, 0[.
f(0) = 0 ≠ 1. L'équation a donc exactement deux solutions, β < 0 < α.

**b)** f(1,3) ≈ 0,946 < 1 et f(1,4) ≈ 1,055 > 1, f croissante sur ]0, +∞[ : 1,3 < α < 1,4.
f(−0,8) ≈ 0,980 < 1 et f(−0,9) ≈ 1,314 > 1, f décroissante sur ]−∞, 0[ : −0,9 < β < −0,8.

**5.** Tracé : minimum en O, tangente horizontale en O ; asymptote Δ : y = x vers +∞, (C) au-dessous ; I(2 ; ≈ 1,73) ; T de pente ≈ 1,14 ; branche parabolique verticale vers −∞.
