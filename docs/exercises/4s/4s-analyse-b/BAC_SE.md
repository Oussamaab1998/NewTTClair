# 4ème année (Bac) — Exercices du bac Sc. exp (analyse) : corrigés

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** de quatre exercices d'analyse du bac Sciences expérimentales. Les **énoncés exacts** sont transcrits dans `docs/bac/sciences-experimentales/` (lien en tête de chaque exercice) ; ils ne sont pas répétés ici.
- Slots :
  - Exercice B1 (bac SE 2022 principale, ex. 3) : `4s-se.integrales` (autre : `4s-se.suites-reelles`) ;
  - Exercice B2 (bac SE 2022 contrôle, ex. 4) : `4s-se.fonction-logarithme` ;
  - Exercice B3 (bac SE 2023 principale, ex. 4) : `4s-se.fonction-exponentielle` ;
  - Exercice B4 (bac SE 2024 contrôle, ex. 3) : `4s-se.suites-reelles`.
- Sources : `docs/content/sources/4s-se.md` (liste des sujets).
- Outils : calculatrice (ln, exp), cours sur les limites, dérivées, intégrales (intégration par parties), suites.
- Toutes les valeurs sont vérifiées par `check_bac_se.py` (fractions exactes ; dérivées comparées aux différences finies ; intégrales par la méthode de Simpson ; limites évaluées loin ; encadrements de α par changement de signe ; suites itérées).

---

## Exercice B1 — Bac Sc. exp 2022, session principale, exercice 3 (4 points)

Énoncé : `docs/bac/sciences-experimentales/2022-principale-ex3.md` (suite d'intégrales Kₙ = ∫₀¹ xⁿ/(1+x²) dx, puis Iₙ = ∫₀¹ xⁿ ln(1+x²) dx).

Chapitres vus plus tard dans l'année de cette section, utilisés ici (exercice de bac gardé en « révision », défaut ★6 de `docs/content/A4_QUESTIONS.md`) : `4s-se.fonction-logarithme` (ln(1+x²), ln 2), vu après les intégrales.

### Corrigé

**1) a)** La fonction x ↦ ½ ln(1+x²) est dérivable sur [0, 1] et sa dérivée est ½ · 2x/(1+x²) = x/(1+x²). C'est donc une primitive de x ↦ x/(1+x²).
K₁ = [½ ln(1+x²)]₀¹ = ½ ln 2 − ½ ln 1 = ½ ln 2.

**b)** Par linéarité de l'intégrale :
K_{n+2} + K_n = ∫₀¹ (x^{n+2} + xⁿ)/(1+x²) dx = ∫₀¹ xⁿ(x²+1)/(1+x²) dx = ∫₀¹ xⁿ dx = [x^{n+1}/(n+1)]₀¹ = 1/(n+1).

**c)** Avec n = 1 : K₃ + K₁ = 1/2, donc K₃ = 1/2 − ½ ln 2.

**d)** Pour x ∈ [0, 1] : xⁿ ≥ 0 et 1 + x² ≥ 1, donc 0 ≤ xⁿ/(1+x²) ≤ xⁿ.
Comme 0 ≤ 1, on intègre sur [0, 1] (positivité et croissance de l'intégrale) :
0 ≤ K_n ≤ ∫₀¹ xⁿ dx = 1/(n+1).

**e)** lim 1/(n+1) = 0 quand n → +∞. D'après d) et le théorème des gendarmes, lim K_n = 0.

**2) a)** Intégration par parties avec u(x) = ln(1+x²), u'(x) = 2x/(1+x²), v'(x) = xⁿ, v(x) = x^{n+1}/(n+1) (fonctions dérivables à dérivées continues sur [0, 1]) :
I_n = [x^{n+1} ln(1+x²)/(n+1)]₀¹ − ∫₀¹ (x^{n+1}/(n+1)) · 2x/(1+x²) dx
    = ln 2/(n+1) − (2/(n+1)) ∫₀¹ x^{n+2}/(1+x²) dx
    = ln 2/(n+1) − (2/(n+1)) K_{n+2}.

**b)** lim ln 2/(n+1) = 0 ; lim 2/(n+1) = 0 et lim K_{n+2} = 0 (1e). Donc **lim I_n = 0**.
n I_n = (n/(n+1)) ln 2 − (2n/(n+1)) K_{n+2}. Or lim n/(n+1) = 1, lim 2n/(n+1) = 2 et lim K_{n+2} = 0. Donc **lim n I_n = ln 2**.

---

## Exercice B2 — Bac Sc. exp 2022, session de contrôle, exercice 4 (7 points)

Énoncé : `docs/bac/sciences-experimentales/2022-controle-ex4.md` (f(x) = x ln x − ½ ln²x sur ]0, +∞[, inflexion, f⁻¹, aire).

### Corrigé

**1) a)** lim_{x→0⁺} x ln x = 0 et lim_{x→0⁺} ln x = −∞ donc lim_{x→0⁺} ln²x = +∞.
Donc lim_{x→0⁺} f(x) = 0 − ∞ = −∞.
Interprétation : la droite d'équation x = 0 (l'axe des ordonnées) est une asymptote verticale à (ζ).

**b)** Pour x > 0 : f(x) = ln x · (x − ½ ln x) = x ln x · (1 − ½ · (ln x)/x).
lim_{x→+∞} (ln x)/x = 0, donc lim (1 − ½ (ln x)/x) = 1, et lim x ln x = +∞. Donc lim_{x→+∞} f(x) = +∞.

**c)** f(x)/x = ln x − ½ · ln²x / x = ln x − ½ (ln x / √x)².
Pour x > 0, (ln x)/√x = 2 ln(√x)/√x ; on pose X = √x → +∞, et lim_{X→+∞} (ln X)/X = 0, donc lim_{x→+∞} (ln x)/√x = 0. Comme de plus lim ln x = +∞, donc lim_{x→+∞} f(x)/x = +∞.
Avec lim f(x) = +∞, la courbe (ζ) admet au voisinage de +∞ une branche parabolique de direction (O, j).

**2) a)** f est dérivable sur ]0, +∞[ et
f'(x) = (1 · ln x + x · 1/x) − ½ · 2 ln x · (1/x) = ln x + 1 − (ln x)/x = 1 + (x ln x − ln x)/x = 1 + (x − 1) ln x / x.

**b)** Si 0 < x ≤ 1 : x − 1 ≤ 0 et ln x ≤ 0, le produit est ≥ 0.
Si x ≥ 1 : x − 1 ≥ 0 et ln x ≥ 0, le produit est ≥ 0.
Donc pour tout x > 0, (x − 1) ln x ≥ 0.

**c)** D'après b), et x > 0 : f'(x) = 1 + (x−1) ln x / x ≥ 1 > 0. f est strictement croissante sur ]0, +∞[.

| x | 0 | | +∞ |
|---|---|---|---|
| f'(x) | ‖ | + | |
| f | ‖ −∞ | ↗ | +∞ |

(f(1) = 0.)

**3)** f(1) = 0 − 0 = 0 et f'(1) = 1 + 0 = 1.
(T) : y = f'(1)(x − 1) + f(1), soit **y = x − 1**.

**4) a)** g(1) = f(1) − 1 + 1 = 0.
D'après le tableau, g est strictement croissante sur ]0, +∞[ et s'annule en 1 : g(x) < 0 pour 0 < x < 1, g(x) > 0 pour x > 1 (et g(1) = 0).

**b)** g(x) = f(x) − (x − 1) : c'est la différence entre la courbe et la tangente (T). g change de signe en 1 : (ζ) est en dessous de (T) sur ]0, 1[ et au-dessus sur ]1, +∞[. La courbe traverse sa tangente au point A(1, 0) (f(1) = 0), donc A est un point d'inflexion de (ζ).
(Vérification possible : f''(x) = (x − 1 + ln x)/x², qui s'annule en 1 en changeant de signe.)

**c)** g est continue et strictement croissante sur ]0, +∞[, avec lim_{0⁺} g = −∞ et lim_{+∞} g = +∞ : g réalise une bijection de ]0, +∞[ sur ℝ. Comme 1 ∈ ℝ, l'équation g(x) = 1 admet une unique solution α.
g(3,3) ≈ 0,927 < 1 et g(3,4) ≈ 1,012 > 1, donc α ∈ ]3,3 ; 3,4[.

**5) a)** M(x, y) ∈ Δ ∩ (ζ) ⟺ y = x et f(x) = x ⟺ f(x) − x + 1 = 1 ⟺ g(x) = 1 ⟺ x = α (4c).
Donc Δ coupe (ζ) uniquement au point d'abscisse α (le point (α, α)).

**b)** Tracé : (T) passe par (1, 0) et (0, −1) ; Δ : y = x ; (ζ) a l'asymptote x = 0, passe par A(1, 0) où elle traverse (T), coupe Δ au point (α, α) avec α ≈ 3,39, puis branche parabolique verticale.

**6) a)** f est continue et strictement croissante sur ]0, +∞[ (2c), lim_{0⁺} f = −∞ et lim_{+∞} f = +∞. Donc f réalise une bijection de ]0, +∞[ sur f(]0, +∞[) = ℝ.

**b)** (Γ) est la symétrique de (ζ) par rapport à la droite Δ : y = x. Elle passe par (0, 1), (α, α), a l'asymptote horizontale y = 0 au voisinage de −∞ et une branche parabolique de direction (O, i) au voisinage de +∞.

**7) a)** Intégration par parties avec u(x) = ln x, u'(x) = 1/x, v'(x) = x, v(x) = x²/2 :
∫₁ᵉ x ln x dx = [x²/2 · ln x]₁ᵉ − ∫₁ᵉ x/2 dx = e²/2 − [x²/4]₁ᵉ = e²/2 − (e² − 1)/4 = (e² + 1)/4.

**b)** u est dérivable sur ]0, +∞[ et
u'(x) = (ln²x + x · 2 ln x / x) − (2 ln x + 2x · 1/x) + 2 = ln²x + 2 ln x − 2 ln x − 2 + 2 = ln²x.
Donc u est une primitive de x ↦ ln²x sur ]0, +∞[.

**c)** La symétrie par rapport à Δ échange (Γ) et (ζ), les droites y = 1 et x = 1, y = e et x = e, et x = 0 et y = 0. Elle conserve les aires. Donc 𝒜 est l'aire de la partie limitée par (ζ), l'axe des abscisses et les droites x = 1 et x = e.
Sur [1, e], f est croissante et f(1) = 0, donc f(x) ≥ 0. Ainsi
𝒜 = ∫₁ᵉ f(x) dx = ∫₁ᵉ x ln x dx − ½ ∫₁ᵉ ln²x dx.
∫₁ᵉ ln²x dx = u(e) − u(1) = (e − 2e + 2e) − (0 − 0 + 2) = e − 2.
𝒜 = (e² + 1)/4 − (e − 2)/2 = (e² + 1 − 2e + 4)/4 = **(e² − 2e + 5)/4** u.a (≈ 1,738).

---

## Exercice B3 — Bac Sc. exp 2023, session principale, exercice 4 (7 points)

Énoncé : `docs/bac/sciences-experimentales/2023-principale-ex4.md` (f(x) = (x+1)e^{−x} + x sur ℝ, courbe (Γ) de f' donnée en annexe).

### Corrigé

**I) 1)** lim_{x→−∞} (x + 1) = −∞ et lim_{x→−∞} e^{−x} = +∞, donc lim (x+1)e^{−x} = −∞ ; et lim x = −∞. Donc **lim_{x→−∞} f(x) = −∞**.
Pour x ≠ 0 : f(x)/x = (1 + 1/x) e^{−x} + 1. lim (1 + 1/x) = 1 et lim e^{−x} = +∞ quand x → −∞, donc **lim_{x→−∞} f(x)/x = +∞**.
Interprétation : (ζ) admet au voisinage de −∞ une branche parabolique de direction (O, j).

**2) a)** (x + 1)e^{−x} = x e^{−x} + e^{−x}. lim_{x→+∞} x e^{−x} = 0 et lim e^{−x} = 0, donc lim (x+1)e^{−x} = 0 et **lim_{x→+∞} f(x) = +∞**.

**b)** f(x) − x = (x + 1)e^{−x} → 0 quand x → +∞ (a). Donc la droite (D) : y = x est une asymptote à (ζ) au voisinage de +∞.

**c)** f(x) − x = (x + 1)e^{−x} a le signe de x + 1 (car e^{−x} > 0) :
- sur ]−1, +∞[ : (ζ) est au-dessus de (D) ;
- sur ]−∞, −1[ : (ζ) est au-dessous de (D) ;
- (ζ) et (D) se coupent au point (−1, −1).

**II) 1) a)** Sur la figure, f' admet un minimum au point F : pour tout réel x, f'(x) ≥ 1 − 1/e. Or 1 − 1/e > 0 (car e > 1). Donc f'(x) > 0 pour tout x, et f est strictement croissante sur ℝ.
(Par le calcul : f'(x) = e^{−x} − (x+1)e^{−x} + 1 = 1 − x e^{−x}.)

**b)**

| x | −∞ | | +∞ |
|---|---|---|---|
| f'(x) | | + | |
| f | −∞ | ↗ | +∞ |

**c)** f est continue et strictement croissante sur ℝ, lim_{−∞} f = −∞, lim_{+∞} f = +∞ : f réalise une bijection de ℝ sur ℝ. Comme 0 ∈ ℝ, l'équation f(x) = 0 admet une unique solution α.
f(−0,7) = 0,3 e^{0,7} − 0,7 ≈ −0,096 < 0 et f(−0,6) = 0,4 e^{0,6} − 0,6 ≈ 0,129 > 0, donc α ∈ ]−0,7 ; −0,6[.

**2) a)** f'' est la dérivée de f'. (Γ) a une tangente horizontale en F d'abscisse 1, donc **f''(1) = 0**.
Sur le graphique, f' est strictement décroissante sur ]−∞, 1] et strictement croissante sur [1, +∞[ : **f''(x) < 0 sur ]−∞, 1[ et f''(x) > 0 sur ]1, +∞[**.
(Par le calcul : f''(x) = (x − 1)e^{−x}.)

**b)** f'' s'annule en 1 en changeant de signe, donc le point E(1, f(1)) est un point d'inflexion de (ζ). f(1) = 2e^{−1} + 1 = 1 + 2/e, donc E(1, 1 + 2/e).

**3) a)** f'(1) = 1 − 1/e (ordonnée de F) et f(1) = 1 + 2/e.
(T) : y = f'(1)(x − 1) + f(1) = (1 − 1/e)(x − 1) + 1 + 2/e = (1 − 1/e)x − 1 + 1/e + 1 + 2/e = **(1 − 1/e)x + 3/e**.

**b)** Pour x = 3 : (1 − 1/e) · 3 + 3/e = 3 − 3/e + 3/e = 3. Donc G(3, 3) ∈ (T).

**c)** (T) a pour coefficient directeur 1 − 1/e, donc le vecteur u(1, 1 − 1/e) est un vecteur directeur de (T). Or OF a pour composantes (1, 1 − 1/e) = u. Donc OF est un vecteur directeur de (T).

**d)** On trace la droite passant par G(3, 3) et parallèle à (OF) : c'est (T). E est le point de (T) d'abscisse 1 (ordonnée 1 + 2/e ≈ 1,74).

**4) a)** f(0) = (0 + 1)e⁰ + 0 = 1 et f'(0) = 1 − 0 · e⁰ = 1. Donc J(0, 1) ∈ (ζ) et J(0, 1) ∈ (Γ).

**b)** Tracé de (ζ) : branche parabolique verticale vers le bas à gauche, passe par (−1, −1) (sur (D)), coupe l'axe des abscisses en α ≈ −0,66 (f(−0,65) ≈ 0,020 > 0 et f(−0,66) ≈ −0,002 < 0), passe par J(0, 1), point d'inflexion E (tangente (T)), puis se rapproche de (D) par au-dessus quand x → +∞.

**5) a)** Intégration par parties avec u(x) = x + 1, u'(x) = 1, v'(x) = e^{−x}, v(x) = −e^{−x} :
∫₋₁⁰ (x+1)e^{−x} dx = [−(x+1)e^{−x}]₋₁⁰ + ∫₋₁⁰ e^{−x} dx = (−1 − 0) + [−e^{−x}]₋₁⁰ = −1 + (−1 + e) = **e − 2**.

**b)** Position de (Γ) et (ζ) sur [−1, 0] : soit h(x) = f'(x) − f(x) = 1 − x − (2x + 1)e^{−x}.
h'(x) = −1 − 2e^{−x} + (2x + 1)e^{−x} = −1 + (2x − 1)e^{−x} < 0 sur [−1, 0] (car 2x − 1 < 0). h est décroissante et h(0) = 1 − 1 = 0, donc h(x) ≥ 0 sur [−1, 0] : (Γ) est au-dessus de (ζ). (C'est aussi ce que montre le graphique.)
𝒜 = ∫₋₁⁰ (f'(x) − f(x)) dx = [f(x)]₋₁⁰ − ∫₋₁⁰ (x+1)e^{−x} dx − ∫₋₁⁰ x dx
  = (f(0) − f(−1)) − (e − 2) − [x²/2]₋₁⁰
  = (1 − (−1)) − e + 2 − (0 − 1/2)
  = **9/2 − e** u.a (≈ 1,78).

---

## Exercice B4 — Bac Sc. exp 2024, session de contrôle, exercice 3 (4.5 points)

Énoncé : `docs/bac/sciences-experimentales/2024-controle-ex3.md` (u₀ = 1, u_{n+1} = (2 − uₙ)e^{−uₙ} + uₙ, α = 1 − e^{−2}).

Chapitres vus plus tard dans l'année de cette section, utilisés ici (exercice de bac gardé en « révision », défaut ★6 de `docs/content/A4_QUESTIONS.md`) : `4s-se.fonction-exponentielle` (e^{−u}, e^{−2}), et `continuite-et-limites`, `derivabilite` pour l'étude de la fonction ; les suites sont le 2ᵉ chapitre.

### Corrigé

**1) a)** u_{n+1} − 2 = (2 − u_n)e^{−u_n} + u_n − 2 = −(u_n − 2)e^{−u_n} + (u_n − 2) = (u_n − 2)(1 − e^{−u_n}).

**b)** Récurrence. Pour n = 0 : u₀ = 1 et 0 < 1 < 2.
Supposons 0 < u_n < 2 pour un entier n.
- u_n > 0 donc e^{−u_n} < 1, et 1 − e^{−u_n} > 0 ; u_n − 2 < 0. D'après a), u_{n+1} − 2 < 0, donc u_{n+1} < 2.
- u_{n+1} − u_n = (2 − u_n)e^{−u_n} > 0 (car 2 − u_n > 0 et e^{−u_n} > 0), donc u_{n+1} > u_n > 0.
Ainsi 0 < u_{n+1} < 2. Conclusion : pour tout n ∈ ℕ, 0 < u_n < 2.

**c)** u_{n+1} − u_n = (2 − u_n)e^{−u_n} > 0 car u_n < 2. La suite (u_n) est croissante. Elle est croissante et majorée par 2, donc elle est convergente.

**2) a)** 0 < u_n < 2 et x ↦ e^{−x} est strictement décroissante, donc e^{−2} < e^{−u_n} < e⁰ = 1.
D'où 0 < 1 − e^{−u_n} < 1 − e^{−2} = α.

**b)** D'après 1a) : |u_{n+1} − 2| = |1 − e^{−u_n}| · |u_n − 2| = (1 − e^{−u_n}) |u_n − 2|.
Comme |u_n − 2| > 0 (u_n < 2) et 1 − e^{−u_n} < α (2a) : |u_{n+1} − 2| < α |u_n − 2|.

**c)** Récurrence. Pour n = 0 : |u₀ − 2| = 1 = α⁰, donc |u₀ − 2| ≤ α⁰.
Supposons |u_n − 2| ≤ α^n. Alors, d'après b) et α > 0 : |u_{n+1} − 2| < α|u_n − 2| ≤ α · α^n = α^{n+1}.
Conclusion : pour tout n ∈ ℕ, |u_n − 2| ≤ α^n.

**d)** 0 < α = 1 − e^{−2} < 1, donc lim α^n = 0. Comme 0 ≤ |u_n − 2| ≤ α^n, lim |u_n − 2| = 0 : **lim u_n = 2**.

**3) a)** Pour tout k ∈ ℕ, |u_k − 2| ≤ α^k (2c), c'est-à-dire −α^k ≤ u_k − 2 ≤ α^k, soit 2 − α^k ≤ u_k ≤ 2 + α^k.

**b)** On additionne ces inégalités pour k = 0, 1, …, n :
Σ_{k=0}^{n} (2 − α^k) ≤ S_n ≤ Σ_{k=0}^{n} (2 + α^k).
Σ_{k=0}^{n} 2 = 2(n + 1) et, comme α ≠ 1, Σ_{k=0}^{n} α^k = (1 − α^{n+1})/(1 − α) (somme géométrique de raison α).
Donc 2(n + 1) − (1 − α^{n+1})/(1 − α) ≤ S_n ≤ 2(n + 1) + (1 − α^{n+1})/(1 − α).

**c)** Pour n ≥ 1, on divise par n > 0 :
2(n+1)/n − (1 − α^{n+1})/(n(1 − α)) ≤ S_n/n ≤ 2(n+1)/n + (1 − α^{n+1})/(n(1 − α)).
lim 2(n+1)/n = 2 ; lim α^{n+1} = 0 donc lim (1 − α^{n+1})/(1 − α) = 1/(1 − α) = e², et lim (1/n) · e² = 0.
Les deux bornes tendent vers 2 ; par les gendarmes, **lim S_n/n = 2**.
