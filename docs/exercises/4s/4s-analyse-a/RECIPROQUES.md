# 4ème année (Bac) — Fonctions réciproques / Fonction continue et strictement monotone

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) :
  - Exercice 1 (basic) : `4s-m.fonctions-reciproques`, `4s-se.fonctions-reciproques`, `4s-st.fonction-strictement-monotone`, `4s-si.continuite` (partie IV du chapitre : fonction réciproque) ;
  - Exercice 2 (devoir) : `4s-m.fonctions-reciproques`, `4s-se.fonctions-reciproques`, `4s-st.fonction-strictement-monotone` ;
  - Exercice 3 (devoir, réciproque d'une fonction trigonométrique, Maths et Sc. exp) : `4s-m.fonctions-reciproques`, `4s-se.fonctions-reciproques`.
- Programme 2006 (`docs/content/SHARING.md`, B3 et les corrections A3) : une fonction continue et strictement monotone sur un intervalle I réalise une bijection de I sur f(I) ; courbe de f⁻¹ symétrique de celle de f par rapport à la droite y = x ; dérivabilité de f⁻¹ et (f⁻¹)′(y₀) = 1/f′(x₀) ; demi-tangente verticale quand f′(x₀) = 0. Maths et Sc. exp : réciproques de fonctions trigonométriques (en Maths notée tan⁻¹, jamais « arctan » ; schéma h = f(cos²x)). Sc. techniques et Sc. de l'informatique : théorèmes admis.
- Sources suivies (`docs/content/sources/`) : `4s-m.md` § fonctions-reciproques (bijection, formule de f⁻¹, courbes avec demi-tangentes ; schéma h = f(cos²x), k(x) + k(1/x) constante) ; `4s-se.md` § REC (bijection et f⁻¹ explicite d'une fonction √ ; f⁻¹ non dérivable en une borne) ; `4s-st.md` § MON (« f réalise une bijection de … sur J », f⁻¹ explicite et sa dérivée) ; `4s-si.md` § continuite (réciproque dans les devoirs 2018-25).
- Outils autorisés : continuité, limites, dérivabilité (chapitres précédents), chapitre en cours. Pas de ln ni d'exponentielle.
- Notation : 𝒞 et 𝒞′ les courbes de f et f⁻¹ dans un repère orthonormé (O, i⃗, j⃗) ; Δ : y = x.
- Toutes les valeurs sont vérifiées par `check_reciproques.py` (fractions exactes ; dérivées comparées aux différences finies ; contrôles numériques).

---

## Exercice 1 — Bijection, formule de f⁻¹, courbes (niveau : basic)

Soit f la fonction définie sur [0, +∞[ par f(x) = x²/(x² + 1).

1) a) Calculer lim f(x) quand x → +∞. Interpréter graphiquement.
   b) Montrer que pour tout x ≥ 0, f′(x) = 2x/(x² + 1)². Dresser le tableau de variation de f.
2) Montrer que f réalise une bijection de [0, +∞[ sur un intervalle J que l'on précisera.
3) Calculer f⁻¹(1/2) et f⁻¹(4/5).
4) Montrer que pour tout x ∈ J, f⁻¹(x) = √(x/(1 − x)).
5) a) Justifier que f⁻¹ est dérivable en 1/2 et calculer (f⁻¹)′(1/2).
   b) Donner une équation de la tangente à 𝒞′ au point d'abscisse 1/2.
6) Tracer 𝒞, 𝒞′ et leurs asymptotes dans un même repère.

### Corrigé

**1) a)** f(x) = 1/(1 + 1/x²) pour x > 0, donc lim f = 1 en +∞ : la droite y = 1 est asymptote horizontale à 𝒞.

**b)** f′(x) = [2x(x² + 1) − x² · 2x]/(x² + 1)² = 2x/(x² + 1)². f′(x) > 0 pour x > 0 et f′(0) = 0.

| x | 0 | | +∞ |
|---|---|---|---|
| f′(x) | 0 | + | |
| f | 0 | ↗ | 1 |

**2)** f est continue et strictement croissante sur [0, +∞[, donc elle réalise une bijection de [0, +∞[ sur J = f([0, +∞[) = [0, 1[.

**3)** f(1) = 1/2 donc f⁻¹(1/2) = 1 ; f(2) = 4/5 donc f⁻¹(4/5) = 2.

**4)** Soit x ∈ [0, 1[ et y ≥ 0. f⁻¹(x) = y ⟺ f(y) = x ⟺ y² = x(y² + 1) ⟺ y²(1 − x) = x ⟺ y² = x/(1 − x) (car 1 − x > 0) ⟺ y = √(x/(1 − x)) (car y ≥ 0).

**5) a)** f est dérivable en 1 avec f′(1) = 2/4 = 1/2 ≠ 0, et f(1) = 1/2 : f⁻¹ est dérivable en 1/2 et (f⁻¹)′(1/2) = 1/f′(1) = 2.

**b)** f⁻¹(1/2) = 1 : la tangente est y = 2(x − 1/2) + 1, soit y = 2x.

**6)** 𝒞′ est la symétrique de 𝒞 par rapport à Δ : y = x. L'asymptote y = 1 de 𝒞 devient l'asymptote verticale x = 1 de 𝒞′ (lim f⁻¹(x) = +∞ quand x → 1⁻). En O, 𝒞 a une tangente horizontale (f′(0) = 0), donc 𝒞′ a une demi-tangente verticale en O. Points utiles : (1 ; 1/2) et (2 ; 4/5) sur 𝒞, (1/2 ; 1) et (4/5 ; 2) sur 𝒞′.

---

## Exercice 2 — Dérivabilité de f⁻¹ en une borne, courbes (niveau : devoir)

Soit f la fonction définie sur [1, +∞[ par f(x) = x − 2√x. On note 𝒞 sa courbe dans un repère orthonormé (O, i⃗, j⃗).

1) a) Calculer lim f(x) quand x → +∞.
   b) Montrer que f est dérivable sur [1, +∞[ et que f′(x) = 1 − 1/√x. Dresser le tableau de variation de f.
2) a) Montrer que f réalise une bijection de [1, +∞[ sur un intervalle J que l'on précisera.
   b) Calculer f(4). En déduire que f⁻¹ est dérivable en 0, calculer (f⁻¹)′(0) et donner une équation de la tangente à 𝒞′ au point d'abscisse 0.
3) a) Vérifier que pour tout x ≥ 1, f(x) = (√x − 1)² − 1.
   b) En déduire que pour tout x ∈ J, f⁻¹(x) = x + 2 + 2√(x + 1).
4) a) Étudier la dérivabilité de f⁻¹ à droite en −1. Interpréter graphiquement.
   b) Calculer (f⁻¹)′(x) pour x > −1 et retrouver (f⁻¹)′(0).
5) a) Étudier la position de 𝒞 par rapport à Δ : y = x.
   b) Tracer 𝒞 et 𝒞′ dans un même repère.

### Corrigé

**1) a)** f(x) = √x(√x − 2), avec √x → +∞ et √x − 2 → +∞ : lim f = +∞.

**b)** x ↦ √x est dérivable sur ]0, +∞[, donc sur [1, +∞[ ; f′(x) = 1 − 2/(2√x) = 1 − 1/√x.
Pour x > 1, √x > 1 donc f′(x) > 0 ; f′(1) = 0. f(1) = −1.

| x | 1 | | +∞ |
|---|---|---|---|
| f′(x) | 0 | + | |
| f | −1 | ↗ | +∞ |

**2) a)** f est continue et strictement croissante sur [1, +∞[ : elle réalise une bijection de [1, +∞[ sur J = [−1, +∞[.

**b)** f(4) = 4 − 4 = 0 et f′(4) = 1 − 1/2 = 1/2 ≠ 0. Donc f⁻¹ est dérivable en 0 = f(4) et (f⁻¹)′(0) = 1/f′(4) = 2.
f⁻¹(0) = 4 : tangente à 𝒞′ : y = 2x + 4.

**3) a)** (√x − 1)² − 1 = x − 2√x + 1 − 1 = x − 2√x = f(x).

**b)** Soit x ∈ [−1, +∞[ et y ≥ 1. f(y) = x ⟺ (√y − 1)² = x + 1 ⟺ √y − 1 = √(x + 1) (car √y − 1 ≥ 0) ⟺ y = (1 + √(x + 1))² = x + 2 + 2√(x + 1).
Donc f⁻¹(x) = x + 2 + 2√(x + 1).

**4) a)** f⁻¹(−1) = 1. Pour x > −1 : (f⁻¹(x) − 1)/(x + 1) = (x + 1 + 2√(x + 1))/(x + 1) = 1 + 2/√(x + 1) → +∞ quand x → −1⁺.
f⁻¹ n'est pas dérivable à droite en −1 : 𝒞′ admet au point B(−1 ; 1) une demi-tangente verticale. (C'est le symétrique de la tangente horizontale de 𝒞 au point A(1 ; −1), puisque f′(1) = 0.)

**b)** (f⁻¹)′(x) = 1 + 2/(2√(x + 1)) = 1 + 1/√(x + 1). En 0 : 1 + 1 = 2, comme en 2) b).

**5) a)** f(x) − x = −2√x < 0 pour x ≥ 1 : 𝒞 est au-dessous de Δ (et 𝒞′, sa symétrique, au-dessus).

**b)** 𝒞 : de A(1 ; −1) (tangente horizontale), passe par (4 ; 0) avec la pente 1/2, puis croît vers +∞ au-dessous de Δ. 𝒞′ : symétrique par rapport à Δ, de B(−1 ; 1) (demi-tangente verticale), par (0 ; 4) avec la pente 2.

---

## Exercice 3 — Une réciproque trigonométrique : h = f(cos²x) (niveau : devoir ; Maths et Sc. exp)

Soit f la fonction définie sur ]0, 1] par f(t) = √((1 − t)/t).

1) Montrer que pour tout x ∈ [0, π/2[, f(cos²x) = tan x.
2) Soit h la fonction définie sur [0, π/2[ par h(x) = f(cos²x).
   Montrer que h réalise une bijection de [0, π/2[ sur [0, +∞[. On note k sa fonction réciproque.
3) a) Calculer k(0), k(1), k(√3) et k(1/√3).
   b) Calculer lim k(x) quand x → +∞.
4) a) Montrer que k est dérivable sur [0, +∞[ et que k′(x) = 1/(1 + x²).
   b) En déduire lim k(x)/x quand x → 0⁺.
5) Soit φ la fonction définie sur ]0, +∞[ par φ(x) = k(x) + k(1/x).
   a) Montrer que φ est dérivable et que φ′(x) = 0.
   b) En déduire que pour tout x > 0, k(x) + k(1/x) = π/2.
6) Montrer que pour tout x ≥ 0, 0 ≤ k(x) ≤ x.

### Corrigé

**1)** Pour x ∈ [0, π/2[, cos x > 0 donc cos²x ∈ ]0, 1] et (1 − cos²x)/cos²x = sin²x/cos²x = tan²x.
Donc f(cos²x) = √(tan²x) = |tan x| = tan x (car tan x ≥ 0 sur [0, π/2[).

**2)** h(x) = tan x sur [0, π/2[. h est continue et dérivable, h′(x) = 1 + tan²x > 0 : h est strictement croissante. h(0) = 0 et lim h(x) = +∞ quand x → (π/2)⁻.
h réalise une bijection de [0, π/2[ sur [0, +∞[.

**3) a)** tan 0 = 0, tan(π/4) = 1, tan(π/3) = √3, tan(π/6) = 1/√3, donc k(0) = 0, k(1) = π/4, k(√3) = π/3, k(1/√3) = π/6.

**b)** k est continue et strictement croissante sur [0, +∞[ (comme h), à valeurs dans [0, π/2[.
Comme lim h(t) = +∞ quand t → (π/2)⁻, la courbe de h admet l'asymptote verticale t = π/2 ; par symétrie par rapport à la droite y = x, la courbe de k admet l'asymptote horizontale y = π/2 au voisinage de +∞. Donc lim k(x) = π/2 quand x → +∞.

**4) a)** h est dérivable sur [0, π/2[ et h′(x) = 1 + tan²x ≠ 0, donc k est dérivable sur [0, +∞[ et, pour y = h(x) :
k′(y) = 1/h′(k(y)) = 1/(1 + tan²(k(y))) = 1/(1 + y²).

**b)** k(0) = 0, donc k(x)/x = (k(x) − k(0))/(x − 0) → k′(0) = 1 quand x → 0⁺.

**5) a)** x ↦ 1/x est dérivable sur ]0, +∞[ à valeurs dans ]0, +∞[ et k est dérivable : φ est dérivable et
φ′(x) = 1/(1 + x²) + (−1/x²) · 1/(1 + 1/x²) = 1/(1 + x²) − 1/(x² + 1) = 0.

**b)** φ′ = 0 sur l'intervalle ]0, +∞[, donc φ est constante : φ(x) = φ(1) = 2k(1) = π/2.

**6)** Soit ψ(x) = x − k(x) sur [0, +∞[ : ψ′(x) = 1 − 1/(1 + x²) = x²/(1 + x²) ≥ 0, donc ψ est croissante et ψ(x) ≥ ψ(0) = 0, soit k(x) ≤ x.
k est croissante et k(0) = 0, donc k(x) ≥ 0. Finalement 0 ≤ k(x) ≤ x.
