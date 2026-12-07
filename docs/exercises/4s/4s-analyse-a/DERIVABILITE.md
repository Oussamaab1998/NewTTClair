# 4ème année (Bac) — Dérivabilité (toutes sections)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) :
  - Exercice 1 (basic) : `4s-m.derivabilite`, `4s-se.derivabilite`, `4s-st.derivabilite`, `4s-si.derivation-primitives` ;
  - Exercice 2 (devoir) : les mêmes quatre slots ;
  - Exercice 3 (devoir, avec une fonction trigonométrique, Maths, Sc. exp et Sc. techniques) : `4s-m.derivabilite`, `4s-se.derivabilite`, `4s-st.derivabilite`.
- Programme 2006 (`docs/content/SHARING.md`, B2) : dérivabilité à droite, à gauche, demi-tangentes ; dérivée d'une composée ; sens de variation ; dérivée seconde, point d'inflexion ; inégalité des accroissements finis. Maths et Sc. exp démontrent, Sc. techniques et Sc. de l'informatique admettent. Pas de trigonométrie en Sc. de l'informatique (exercices 1 et 2 sans trigonométrie).
- Sources suivies (`docs/content/sources/`) : `4s-se.md` § DER (dérivabilité à droite d'une fonction √ et demi-tangente ; |f′| ≤ k, unique α, |f(x) − α| ≤ k|x − α| ; dérivée de f∘tan) ; `4s-st.md` § DER (dérivabilité à droite en une borne, h = f∘tan, |f′| ≤ 1/2 et point fixe) ; `4s-m.md` § derivabilite (inégalité des accroissements finis, inflexion) ; `4s-si.md` § derivation-primitives (dérivabilité en une borne avec demi-tangente, point d'inflexion par f″).
- Outils autorisés : limites et continuité (chapitre précédent), dérivées de 3ème, chapitre en cours. Exercice 2 : sans suite (les suites viennent en dernier en Sc. techniques).
- Notation : f′_d(a) nombre dérivé à droite ; 𝒞_f courbe de f dans un repère orthonormé (O, i⃗, j⃗).
- Toutes les valeurs sont vérifiées par `check_derivabilite.py` (fractions exactes ; dérivées comparées aux différences finies).

---

## Exercice 1 — Dérivabilité en une borne, demi-tangente, asymptote, position par rapport à une tangente (niveau : basic)

Soit f la fonction définie sur [2, +∞[ par f(x) = 2 + √(x² − 4), et 𝒞_f sa courbe dans un repère orthonormé (O, i⃗, j⃗).

1) a) Montrer que pour tout x > 2, (f(x) − f(2))/(x − 2) = √((x + 2)/(x − 2)).
   b) f est-elle dérivable à droite en 2 ? Interpréter graphiquement le résultat.
2) a) Justifier que f est dérivable sur ]2, +∞[ et calculer f′(x).
   b) Dresser le tableau de variation de f.
3) a) Montrer que pour tout x ≥ 2, f(x) − (x + 2) = −4 / (√(x² − 4) + x).
   b) En déduire que la droite Δ : y = x + 2 est une asymptote à 𝒞_f au voisinage de +∞, et préciser la position de 𝒞_f par rapport à Δ.
4) Donner une équation de la tangente T à 𝒞_f au point d'abscisse 5/2.
5) a) Montrer que pour tout x > 2, f″(x) = −4 / ((x² − 4)√(x² − 4)). 𝒞_f admet-elle un point d'inflexion ?
   b) Montrer que pour tout x ≥ 2, f(x) − ((5/3)x − 2/3) = −4(2x − 5)² / [3(3√(x² − 4) + 5x − 8)].
   c) En déduire la position de 𝒞_f par rapport à T.
6) Tracer Δ, T et 𝒞_f.

### Corrigé

**1) a)** f(2) = 2. Pour x > 2 : (f(x) − f(2))/(x − 2) = √(x² − 4)/(x − 2) = √((x − 2)(x + 2))/√((x − 2)²) = √((x + 2)/(x − 2)) (car x − 2 > 0).

**b)** Quand x → 2⁺, (x + 2)/(x − 2) → +∞, donc le taux tend vers +∞ : f n'est pas dérivable à droite en 2.
𝒞_f admet au point A(2 ; 2) une demi-tangente verticale (dirigée vers le haut).

**2) a)** x ↦ x² − 4 est dérivable et strictement positive sur ]2, +∞[, donc f est dérivable sur ]2, +∞[ et f′(x) = 2x / (2√(x² − 4)) = x/√(x² − 4).

**b)** f′(x) > 0 sur ]2, +∞[ ; lim f(x) = +∞ quand x → +∞.

| x | 2 | | +∞ |
|---|---|---|---|
| f′(x) | ‖ | + | |
| f | 2 | ↗ | +∞ |

**3) a)** f(x) − (x + 2) = √(x² − 4) − x = (x² − 4 − x²)/(√(x² − 4) + x) = −4/(√(x² − 4) + x).

**b)** Quand x → +∞, √(x² − 4) + x → +∞, donc f(x) − (x + 2) → 0 : Δ est asymptote à 𝒞_f en +∞.
Pour x ≥ 2, −4/(√(x² − 4) + x) < 0 : 𝒞_f est au-dessous de Δ.

**4)** f(5/2) = 2 + √(25/4 − 4) = 2 + 3/2 = 7/2 et f′(5/2) = (5/2)/(3/2) = 5/3.
T : y = (5/3)(x − 5/2) + 7/2, soit y = (5/3)x − 2/3.

**5) a)** f′(x) = x/√(x² − 4) est un quotient : f″(x) = [√(x² − 4) − x · x/√(x² − 4)]/(x² − 4) = [(x² − 4) − x²]/((x² − 4)√(x² − 4)) = −4/((x² − 4)√(x² − 4)).
f″(x) < 0 sur ]2, +∞[ : f″ ne s'annule pas et ne change pas de signe, 𝒞_f n'a pas de point d'inflexion.

**b)** f(x) − ((5/3)x − 2/3) = √(x² − 4) − (5x − 8)/3. Pour x ≥ 2, 5x − 8 ≥ 2 > 0, donc 3√(x² − 4) + 5x − 8 > 0 et, avec la quantité conjuguée :
√(x² − 4) − (5x − 8)/3 = [9(x² − 4) − (5x − 8)²] / [3(3√(x² − 4) + 5x − 8)].
Or 9x² − 36 − (25x² − 80x + 64) = −16x² + 80x − 100 = −4(4x² − 20x + 25) = −4(2x − 5)². D'où le résultat.

**c)** Le numérateur −4(2x − 5)² est ≤ 0 et le dénominateur est > 0 : f(x) − ((5/3)x − 2/3) ≤ 0, avec égalité seulement pour x = 5/2. 𝒞_f est au-dessous de T et la touche seulement au point (5/2 ; 7/2).

**6)** On place A(2 ; 2) avec sa demi-tangente verticale, le point (5/2 ; 7/2) avec T, puis 𝒞_f croissante, au-dessous de Δ, qui se rapproche de Δ quand x → +∞.

---

## Exercice 2 — Inégalité des accroissements finis, unique solution, approximation (niveau : devoir)

Soit f la fonction définie sur I = [1, 2] par f(x) = 1 + 1/(1 + x).

1) a) Calculer f′(x) et montrer que pour tout x ∈ I, |f′(x)| ≤ 1/4.
   b) Montrer que f(I) ⊂ I.
2) a) Montrer que l'équation f(x) = x admet une unique solution α dans I.
   b) Montrer que α = √2.
3) Montrer que pour tout x ∈ I, |f(x) − √2| ≤ (1/4)|x − √2|.
4) On pose a = 3/2, b = f(a), c = f(b) et d = f(c).
   a) Calculer b, c et d sous forme de fractions.
   b) Montrer que |d − √2| ≤ (1/4)³ |a − √2|.
   c) Sachant que 1,4 < √2 < 1,5, en déduire que d est une valeur approchée de √2 à 2·10⁻³ près.

### Corrigé

**1) a)** f′(x) = −1/(1 + x)². Pour x ∈ [1, 2], 1 + x ≥ 2 donc (1 + x)² ≥ 4 et |f′(x)| = 1/(1 + x)² ≤ 1/4.

**b)** f′(x) < 0 : f est strictement décroissante sur I, donc f(I) = [f(2), f(1)] = [4/3, 3/2] ⊂ [1, 2].

**2) a)** Soit φ(x) = f(x) − x sur I. φ est continue et dérivable, φ′(x) = f′(x) − 1 < 0 : φ est strictement décroissante.
φ(1) = 3/2 − 1 = 1/2 > 0 et φ(2) = 4/3 − 2 = −2/3 < 0. Donc l'équation φ(x) = 0 admet une unique solution α dans I.

**b)** Pour x ∈ I : f(x) = x ⟺ 1 + x + 1 = x(1 + x) ⟺ x² = 2 ⟺ x = √2 (car x > 0). Et √2 ∈ [1, 2], donc α = √2.

**3)** f est dérivable sur I et |f′(x)| ≤ 1/4 sur I. D'après l'inégalité des accroissements finis, pour tout x ∈ I : |f(x) − f(√2)| ≤ (1/4)|x − √2|. Comme f(√2) = √2, |f(x) − √2| ≤ (1/4)|x − √2|.

**4) a)** b = f(3/2) = 1 + 2/5 = 7/5 ; c = f(7/5) = 1 + 5/12 = 17/12 ; d = f(17/12) = 1 + 12/29 = 41/29.

**b)** a, b, c sont dans I (car f(I) ⊂ I). En appliquant 3) trois fois :
|b − √2| ≤ (1/4)|a − √2| ; |c − √2| ≤ (1/4)|b − √2| ≤ (1/4)²|a − √2| ; |d − √2| ≤ (1/4)|c − √2| ≤ (1/4)³|a − √2|.

**c)** 1,4 < √2 < 1,5 donne 0 < 3/2 − √2 < 0,1, donc |d − √2| ≤ 0,1/64 < 0,002. d = 41/29 ≈ 1,41379 est une valeur approchée de √2 à 2·10⁻³ près.

---

## Exercice 3 — Dérivée d'une composée avec tan, point d'inflexion (niveau : devoir ; Maths, Sc. exp, Sc. techniques)

Soit f la fonction définie sur ℝ par f(x) = x / √(1 + x²), et 𝒞_f sa courbe dans un repère orthonormé.

1) a) Calculer lim f en −∞ et en +∞. Interpréter graphiquement.
   b) Montrer que pour tout réel x, f′(x) = 1/((1 + x²)√(1 + x²)). Dresser le tableau de variation de f.
2) a) Montrer que pour tout réel x, f″(x) = −3x/((1 + x²)²√(1 + x²)).
   b) Montrer que O est un point d'inflexion de 𝒞_f et que la tangente en O a pour équation y = x.
   c) Étudier la position de 𝒞_f par rapport à cette tangente.
3) Soit g la fonction définie sur ]−π/2, π/2[ par g(x) = f(tan x).
   a) Justifier que g est dérivable sur ]−π/2, π/2[ et montrer que g′(x) = cos x.
   b) En déduire que pour tout x ∈ ]−π/2, π/2[, g(x) = sin x.
   c) Retrouver ce résultat directement, en utilisant 1 + tan²x = 1/cos²x.

### Corrigé

**1) a)** Pour x > 0 : f(x) = x/(x√(1/x² + 1)) = 1/√(1/x² + 1) → 1 ; pour x < 0 : √(1 + x²) = −x√(1/x² + 1), donc f(x) = −1/√(1/x² + 1) → −1.
Les droites y = 1 (en +∞) et y = −1 (en −∞) sont asymptotes horizontales à 𝒞_f.

**b)** f′(x) = [√(1 + x²) − x · x/√(1 + x²)]/(1 + x²) = [(1 + x²) − x²]/((1 + x²)√(1 + x²)) = 1/((1 + x²)√(1 + x²)) > 0.
f est strictement croissante sur ℝ, de −1 à 1 (limites, non atteintes).

**2) a)** f′ = 1/u avec u(x) = (1 + x²)√(1 + x²) > 0.
u′(x) = 2x√(1 + x²) + (1 + x²) · x/√(1 + x²) = 2x√(1 + x²) + x√(1 + x²) = 3x√(1 + x²).
Donc f″(x) = −u′(x)/u(x)² = −3x√(1 + x²)/(1 + x²)³ = −3x/((1 + x²)²√(1 + x²)).

**b)** f″(x) a le signe de −x : f″ s'annule en 0 en changeant de signe, donc O(0 ; f(0)) = O est un point d'inflexion de 𝒞_f. f′(0) = 1, la tangente en O est y = x.

**c)** f(x) − x = x(1/√(1 + x²) − 1). Pour x ≠ 0, √(1 + x²) > 1, donc 1/√(1 + x²) − 1 < 0 : f(x) − x a le signe de −x.
𝒞_f est au-dessus de la tangente sur ]−∞, 0[ et au-dessous sur ]0, +∞[ (elle la traverse en O).

**3) a)** tan est dérivable sur ]−π/2, π/2[ et f est dérivable sur ℝ, donc g = f∘tan est dérivable et
g′(x) = tan′(x) · f′(tan x) = (1 + tan²x) / ((1 + tan²x)√(1 + tan²x)) = 1/√(1 + tan²x) = 1/√(1/cos²x) = |cos x| = cos x (car cos x > 0 sur ]−π/2, π/2[).

**b)** g′ = sin′ sur l'intervalle ]−π/2, π/2[, donc g − sin est constante ; en 0, g(0) = f(0) = 0 = sin 0. Donc g(x) = sin x.

**c)** g(x) = tan x/√(1 + tan²x) = tan x/√(1/cos²x) = tan x · |cos x| = tan x · cos x = sin x.
