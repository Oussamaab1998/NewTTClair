# 4ème année (Bac) — Primitives (toutes sections)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) :
  - Exercice 1 (basic) : `4s-m.primitives`, `4s-se.primitives`, `4s-st.primitives`, `4s-si.derivation-primitives` ;
  - Exercice 2 (devoir) : les mêmes quatre slots ;
  - Exercice 3 (devoir, avec tan, Maths, Sc. exp et Sc. techniques) : `4s-m.primitives`, `4s-se.primitives`, `4s-st.primitives`.
- Programme 2006 (`docs/content/SHARING.md`, B5) : primitives des fonctions usuelles et des formes u′uⁿ, u′/u², u′/√u ; la primitive qui prend une valeur donnée en un point ; toute fonction continue sur un intervalle admet des primitives. Pas de trigonométrie en Sc. de l'informatique (exercices 1 et 2 sans trigonométrie).
- Sources suivies (`docs/content/sources/`) : `4s-m.md` § primitives (liste de primitives ; F primitive s'annulant en 0 d'une fonction sans primitive usuelle, obtenue par G(x) = F(tan²x) ; F(x) + F(1/x)) ; `4s-se.md` § PRI (primitives de formes usuelles ; F avec F(0) = 0 et son signe à partir de f ; « montrer que F est une primitive ») ; `4s-st.md` § PRI (primitive de 2x(x² + 1)³ s'annulant en −1 ; signe de F) ; `4s-si.md` § derivation-primitives (vérifier F, trouver la primitive avec F(a) = b, trouver a, b, c).
- Outils autorisés : dérivabilité, fonctions réciproques (Maths : tan⁻¹), chapitre en cours. Pas de ln ni d'exponentielle.
- Toutes les valeurs sont vérifiées par `check_primitives.py` (fractions exactes ; dérivées comparées aux différences finies).

---

## Exercice 1 — Primitives usuelles, primitive qui s'annule en un point (niveau : basic)

1) Déterminer une primitive de chacune des fonctions suivantes sur l'intervalle I indiqué :
   a) f₁(x) = 3x² − 4x + 1, I = ℝ ;
   b) f₂(x) = (2x + 1)(x² + x + 3)³, I = ℝ ;
   c) f₃(x) = 1/(x − 2)², I = ]2, +∞[ ;
   d) f₄(x) = x/√(x² + 5), I = ℝ ;
   e) f₅(x) = (x + 1)/(x² + 2x + 3)², I = ℝ ;
   f) f₆(x) = 1/√x + 2/x³, I = ]0, +∞[.
2) Déterminer la primitive F de f₂ sur ℝ qui s'annule en −1.
3) Soit g la fonction définie sur ]−1/2, +∞[ par g(x) = 3x/√(2x + 1).
   a) Montrer que la fonction G définie par G(x) = (x − 1)√(2x + 1) est une primitive de g sur ]−1/2, +∞[.
   b) En déduire la primitive de g qui s'annule en 0.

### Corrigé

**1)**
a) F₁(x) = x³ − 2x² + x.
b) f₂ = u′u³ avec u(x) = x² + x + 3 : F₂(x) = (x² + x + 3)⁴/4.
c) f₃ = u′/u² avec u(x) = x − 2 : F₃(x) = −1/(x − 2).
d) x² + 5 > 0 et f₄ = u′/(2√u) avec u(x) = x² + 5 : F₄(x) = √(x² + 5).
e) u(x) = x² + 2x + 3 = (x + 1)² + 2 > 0, u′(x) = 2(x + 1) : f₅ = (1/2)u′/u², F₅(x) = −1/(2(x² + 2x + 3)).
f) F₆(x) = 2√x − 1/x² (car (2√x)′ = 1/√x et (−1/x²)′ = 2/x³).

**2)** Les primitives de f₂ sur ℝ sont x ↦ (x² + x + 3)⁴/4 + k, k ∈ ℝ. En −1 : ((1 − 1 + 3)⁴)/4 + k = 81/4 + k = 0, donc k = −81/4.
F(x) = [(x² + x + 3)⁴ − 81]/4.

**3) a)** G est dérivable sur ]−1/2, +∞[ (2x + 1 > 0) et
G′(x) = √(2x + 1) + (x − 1) · 2/(2√(2x + 1)) = [(2x + 1) + (x − 1)]/√(2x + 1) = 3x/√(2x + 1) = g(x).

**b)** G(0) = −1. La primitive de g qui s'annule en 0 est x ↦ G(x) + 1 = (x − 1)√(2x + 1) + 1.

---

## Exercice 2 — Trouver une primitive de la forme (ax² + bx + c)√(x + 1), signe d'une primitive (niveau : devoir)

Soit f la fonction définie sur ]−1, +∞[ par f(x) = x²/√(x + 1).

1) Soit F la fonction définie sur ]−1, +∞[ par F(x) = (ax² + bx + c)√(x + 1), où a, b et c sont des réels.
   a) Montrer que pour tout x > −1, F′(x) = [5ax² + (4a + 3b)x + 2b + c] / (2√(x + 1)).
   b) Déterminer a, b et c pour que F soit une primitive de f sur ]−1, +∞[.
2) Soit H la primitive de f sur ]−1, +∞[ qui s'annule en 0.
   a) Exprimer H(x) en fonction de x.
   b) Sans calculer H(x), déterminer le sens de variation de H, puis le signe de H(x) suivant les valeurs de x.
3) En déduire une primitive sur ]−1, +∞[ de la fonction k définie par k(x) = (x² − 2)/√(x + 1).

### Corrigé

**1) a)** F′(x) = (2ax + b)√(x + 1) + (ax² + bx + c)/(2√(x + 1))
= [2(2ax + b)(x + 1) + ax² + bx + c]/(2√(x + 1))
= [4ax² + 4ax + 2bx + 2b + ax² + bx + c]/(2√(x + 1))
= [5ax² + (4a + 3b)x + 2b + c]/(2√(x + 1)).

**b)** F est une primitive de f ⟺ F′(x) = x²/√(x + 1) = 2x²/(2√(x + 1)) pour tout x > −1 ⟺ 5ax² + (4a + 3b)x + 2b + c = 2x² pour tout x > −1.
Par identification : 5a = 2, 4a + 3b = 0, 2b + c = 0, d'où a = 2/5, b = −8/15, c = 16/15.
F(x) = (2/15)(3x² − 4x + 8)√(x + 1).

**2) a)** F(0) = 16/15, donc H(x) = F(x) − 16/15 = (2/15)(3x² − 4x + 8)√(x + 1) − 16/15.

**b)** H′(x) = f(x) = x²/√(x + 1) ≥ 0, nul seulement en 0 : H est strictement croissante sur ]−1, +∞[. Comme H(0) = 0 :
H(x) < 0 sur ]−1, 0[, H(0) = 0 et H(x) > 0 sur ]0, +∞[.

**3)** k(x) = f(x) − 2/√(x + 1). Une primitive de 2/√(x + 1) = 2 · 1/√(x + 1) est 4√(x + 1).
Une primitive de k est donc x ↦ F(x) − 4√(x + 1) = (2/15)(3x² − 4x + 8)√(x + 1) − 4√(x + 1).

---

## Exercice 3 — Une primitive obtenue par G(x) = F(tan²x) (niveau : devoir ; Maths, Sc. exp, Sc. techniques)

Soit f la fonction définie sur ]0, +∞[ par f(x) = 1/(√x (1 + x)). On admet que f admet des primitives sur ]0, +∞[ et on note F la primitive de f qui s'annule en 1.

1) Justifier que F est strictement croissante sur ]0, +∞[.
2) Soit G la fonction définie sur ]0, π/2[ par G(x) = F(tan²x).
   a) Montrer que G est dérivable sur ]0, π/2[ et que G′(x) = 2.
   b) En déduire que pour tout x ∈ ]0, π/2[, G(x) = 2x − π/2.
3) a) Calculer F(3) et F(1/3).
   b) Calculer lim F(x) quand x → +∞.
4) a) Montrer que pour tout x ∈ ]0, π/2[, tan²(π/2 − x) = 1/tan²x.
   b) En déduire que pour tout t > 0, F(t) + F(1/t) = 0.
5) (Maths) Exprimer F(x) à l'aide de la fonction tan⁻¹.

### Corrigé

**1)** F′(x) = f(x) > 0 sur ]0, +∞[ : F est strictement croissante.

**2) a)** x ↦ tan²x est dérivable sur ]0, π/2[ à valeurs dans ]0, +∞[ et F est dérivable sur ]0, +∞[, donc G est dérivable et
G′(x) = 2 tan x (1 + tan²x) · f(tan²x) = 2 tan x (1 + tan²x) / (√(tan²x)(1 + tan²x)) = 2 tan x/|tan x| = 2 (car tan x > 0).

**b)** G′(x) = 2 sur l'intervalle ]0, π/2[, donc G(x) = 2x + k. En π/4 : G(π/4) = F(tan²(π/4)) = F(1) = 0, donc π/2 + k = 0 et k = −π/2.
G(x) = 2x − π/2.

**3) a)** 3 = tan²(π/3), donc F(3) = G(π/3) = 2π/3 − π/2 = π/6.
1/3 = tan²(π/6), donc F(1/3) = G(π/6) = π/3 − π/2 = −π/6.

**b)** x ↦ tan²x est continue et strictement croissante sur ]0, π/2[, de limite +∞ en π/2⁻ : c'est une bijection de ]0, π/2[ sur ]0, +∞[. Pour t > 0, soit x ∈ ]0, π/2[ tel que tan²x = t ; quand t → +∞, x → π/2⁻. Ainsi F(t) = G(x) = 2x − π/2 → π − π/2 = π/2.
lim F(x) = π/2 quand x → +∞.

**4) a)** tan(π/2 − x) = sin(π/2 − x)/cos(π/2 − x) = cos x/sin x = 1/tan x, d'où tan²(π/2 − x) = 1/tan²x.

**b)** Soit t > 0 et x ∈ ]0, π/2[ tel que tan²x = t (x existe car x ↦ tan²x est une bijection de ]0, π/2[ sur ]0, +∞[). Alors π/2 − x ∈ ]0, π/2[ et 1/t = tan²(π/2 − x).
F(t) + F(1/t) = G(x) + G(π/2 − x) = (2x − π/2) + (π − 2x − π/2) = 0.

**5)** Pour t > 0, x = tan⁻¹(√t) vérifie tan²x = t, donc F(t) = 2 tan⁻¹(√t) − π/2.
