# 4ème année (Bac) — Équations différentielles (Maths, Sc. exp)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) :
  - Exercice 1 (basic) : `4s-m.equations-differentielles`, `4s-se.equations-differentielles` ;
  - Exercice 2 (devoir) : `4s-m.equations-differentielles`, `4s-se.equations-differentielles` (chapitre « faded » en Sc. exp : 1 exercice de niveau devoir suffit) ;
  - Exercice 3 (hard, de style bac) : `4s-m.equations-differentielles`. **bac_exception** : aucun sujet de bac Maths de 2018 à 2026 n'a d'exercice d'équations différentielles (`docs/bac/maths/README.md`) ; il n'y en a pas non plus au bac Sc. exp de 2022 à 2026.
- Programme 2006 (`docs/content/SHARING.md`, B10) : y′ = ay + b ; y″ + ω²y = 0. Correction A3 : en Maths, seul le premier ordre est vraiment résolu dans les devoirs ; le second ordre n'apparaît qu'en vérification ou en vrai/faux (c'est ce que fait l'exercice 1).
- Sources suivies (`docs/content/sources/`) : `4s-m.md` § equations-differentielles (y′ + ay = g avec solution particulière donnée, « f solution ⟺ f − g solution de E₀ », modélisation, V/F sur y″ + ω²y = 0) ; `4s-se.md` § DIF (y′ + 3y = 2 par un point ; E avec solution particulière ; décroissance d'un médicament, a à partir de « 40 % éliminé en 1 h », seuil).
- Outils autorisés : fonctions exponentielle et logarithme, chapitre en cours ; intégrales pour la valeur moyenne (exercice 3, partie B, question 3).
- Toutes les valeurs sont vérifiées par `check_equations_differentielles.py` (fractions exactes ; dérivées comparées aux différences finies ; valeurs numériques).

---

## Exercice 1 — y′ = ay + b et vrai ou faux sur y″ + ω²y = 0 (niveau : basic)

1) On considère l'équation différentielle (E₁) : y′ + 3y = 2.
   a) Résoudre (E₁).
   b) Déterminer la solution f de (E₁) telle que f(0) = 1.
   c) Calculer lim f(x) quand x → +∞.
2) Répondre par vrai ou faux en justifiant.
   a) La fonction x ↦ cos 2x + sin 2x est la solution de l'équation y″ + 4y = 0 qui vérifie y(0) = 1 et y′(0) = 2.
   b) La fonction x ↦ cos 2x − sin 2x est la solution de l'équation y″ + 4y = 0 qui vérifie y(0) = 1 et y′(0) = 2.
   c) La fonction x ↦ 3 cos(x/2) est une solution de l'équation 4y″ + y = 0.
   d) Pour tout réel x, cos 2x + sin 2x = √2 cos(2x − π/4).

### Corrigé

**1) a)** (E₁) s'écrit y′ = −3y + 2. Les solutions sont les fonctions x ↦ k e^(−3x) + 2/3, k ∈ ℝ (car −b/a = 2/3 avec a = −3, b = 2).

**b)** f(0) = k + 2/3 = 1 donne k = 1/3 : f(x) = (1/3)e^(−3x) + 2/3.

**c)** e^(−3x) → 0 quand x → +∞, donc lim f(x) = 2/3.

**2) a) Vrai.** Soit y(x) = cos 2x + sin 2x : y′(x) = −2 sin 2x + 2 cos 2x, y″(x) = −4 cos 2x − 4 sin 2x = −4y(x), donc y″ + 4y = 0. y(0) = 1 et y′(0) = 2. Comme la solution de y″ + 4y = 0 avec des conditions y(0), y′(0) données est unique, c'est bien celle-là.

**b) Faux.** Pour y(x) = cos 2x − sin 2x, y′(x) = −2 sin 2x − 2 cos 2x et y′(0) = −2 ≠ 2.

**c) Vrai.** y(x) = 3 cos(x/2) : y″(x) = −(3/4) cos(x/2), donc 4y″ + y = −3 cos(x/2) + 3 cos(x/2) = 0.

**d) Vrai.** √2 cos(2x − π/4) = √2 [cos 2x cos(π/4) + sin 2x sin(π/4)] = √2 · (√2/2)(cos 2x + sin 2x) = cos 2x + sin 2x.

---

## Exercice 2 — Solution particulière donnée, puis toutes les solutions (niveau : devoir)

**Partie A.** On considère l'équation différentielle (E) : y′ − 2y = 4x.

1) Déterminer les réels a et b tels que la fonction g définie par g(x) = ax + b soit une solution de (E).
2) Montrer qu'une fonction φ dérivable sur ℝ est solution de (E) si et seulement si φ − g est solution de l'équation (E₀) : y′ − 2y = 0.
3) En déduire les solutions de (E), puis la solution f de (E) telle que f(0) = 0.
4) Montrer que pour tout réel x, f(x) ≥ 0.

**Partie B.** On considère l'équation différentielle (F) : y′ + 2y = 3e^(−2x).

1) Vérifier que la fonction h définie par h(x) = 3x e^(−2x) est une solution de (F).
2) Résoudre (F) et déterminer la solution u de (F) telle que u(0) = 1.
3) Étudier les variations de u sur [0, +∞[ et calculer lim u(x) quand x → +∞.

### Corrigé

**Partie A.**

**1)** g′(x) = a, donc g′(x) − 2g(x) = a − 2ax − 2b = −2ax + (a − 2b). On veut −2ax + (a − 2b) = 4x pour tout x : −2a = 4 et a − 2b = 0, soit a = −2 et b = −1. g(x) = −2x − 1.

**2)** Comme g′ − 2g = 4x : φ′ − 2φ = 4x ⟺ φ′ − 2φ = g′ − 2g ⟺ (φ − g)′ − 2(φ − g) = 0 ⟺ φ − g est solution de (E₀).

**3)** Les solutions de (E₀) sont x ↦ k e^(2x), k ∈ ℝ. Donc les solutions de (E) sont φ(x) = k e^(2x) − 2x − 1, k ∈ ℝ.
f(0) = k − 1 = 0 donne k = 1 : f(x) = e^(2x) − 2x − 1.

**4)** f′(x) = 2e^(2x) − 2 = 2(e^(2x) − 1), du signe de x : f est décroissante sur ]−∞, 0] et croissante sur [0, +∞[. Son minimum est f(0) = 0, donc f(x) ≥ 0 pour tout x.
(Autrement : e^u ≥ 1 + u pour tout réel u, avec u = 2x.)

**Partie B.**

**1)** h′(x) = 3e^(−2x) − 6x e^(−2x), donc h′(x) + 2h(x) = 3e^(−2x) − 6x e^(−2x) + 6x e^(−2x) = 3e^(−2x).

**2)** Comme en partie A : y est solution de (F) ⟺ y − h est solution de y′ + 2y = 0 ⟺ y − h = k e^(−2x).
Les solutions de (F) sont y(x) = (3x + k) e^(−2x), k ∈ ℝ. u(0) = k = 1 : u(x) = (3x + 1) e^(−2x).

**3)** u′(x) = 3e^(−2x) − 2(3x + 1)e^(−2x) = (1 − 6x)e^(−2x), du signe de 1 − 6x.
u est croissante sur [0, 1/6] et décroissante sur [1/6, +∞[ ; u(0) = 1, maximum u(1/6) = (3/2)e^(−1/3) ≈ 1,075.
u(x) = 3x e^(−2x) + e^(−2x) = (3/2)(2x)e^(−2x) + e^(−2x), et lim X e^(−X) = 0 quand X → +∞ : lim u(x) = 0 quand x → +∞.

---

## Exercice 3 — Un médicament dans le sang (niveau : hard, de style bac ; Maths)

On s'intéresse à la quantité de médicament, en milligrammes (mg), présente dans le sang d'un patient en fonction du temps t, en heures.

**Partie A — Injection unique.** À l'instant t = 0, on injecte 15 mg de médicament. On admet que la quantité q(t) présente à l'instant t est une fonction dérivable sur [0, +∞[ qui vérifie q′ = −kq, où k est un réel strictement positif, et q(0) = 15.

1) Exprimer q(t) en fonction de k et de t.
2) Au bout d'une heure, 40 % du médicament injecté a été éliminé. Montrer que k = ln(5/3).
3) a) Vérifier que q(t) = 15 × 0,6ᵗ.
   b) Déterminer à partir de quel instant la quantité de médicament devient inférieure à 2 mg. On donnera le résultat en heures et minutes (minutes arrondies par excès).

**Partie B — Perfusion.** On injecte maintenant le médicament de façon continue, à raison de 3 mg par heure, à partir de t = 0 (le sang ne contient pas de médicament à t = 0). On admet que la quantité p(t) vérifie : p′ = −kp + 3, avec k = ln(5/3), et p(0) = 0.

1) Résoudre l'équation différentielle y′ = −ky + 3 et en déduire que p(t) = (3/k)(1 − e^(−kt)).
2) a) Étudier le sens de variation de p sur [0, +∞[ et calculer lim p(t) quand t → +∞. Donner une valeur approchée à 10⁻² de cette limite et l'interpréter.
   b) Le médicament est efficace quand la quantité présente dans le sang dépasse 5 mg. Déterminer, à la minute près, l'instant à partir duquel le médicament est efficace.
3) a) Calculer ∫₀¹⁰ p(t) dt.
   b) En déduire la valeur moyenne de p sur [0, 10] ; en donner une valeur approchée à 10⁻² près.

### Corrigé

**Partie A.**

**1)** Les solutions de y′ = −ky sont t ↦ C e^(−kt). q(0) = C = 15 : q(t) = 15 e^(−kt).

**2)** 40 % éliminé en 1 h : il reste 60 %, soit q(1) = 0,6 × 15 = 9. Donc 15 e^(−k) = 9, e^(−k) = 3/5, −k = ln(3/5) et k = ln(5/3) ≈ 0,511.

**3) a)** e^(−kt) = (e^(−k))ᵗ = 0,6ᵗ, donc q(t) = 15 × 0,6ᵗ.

**b)** q(t) < 2 ⟺ 0,6ᵗ < 2/15 ⟺ t ln 0,6 < ln(2/15) ⟺ t > ln(2/15)/ln(0,6) (on divise par ln 0,6 < 0) ⟺ t > ln(7,5)/ln(5/3) ≈ 3,944.
0,944 h ≈ 56,6 min : la quantité devient inférieure à 2 mg à partir de 3 h 57 min environ.

**Partie B.**

**1)** Les solutions de y′ = −ky + 3 sont t ↦ C e^(−kt) + 3/k. p(0) = C + 3/k = 0 donne C = −3/k : p(t) = (3/k)(1 − e^(−kt)).

**2) a)** p′(t) = (3/k) · k e^(−kt) = 3e^(−kt) > 0 : p est strictement croissante sur [0, +∞[.
e^(−kt) → 0 quand t → +∞, donc lim p(t) = 3/k = 3/ln(5/3) ≈ 5,87.
Avec la perfusion, la quantité de médicament dans le sang augmente et se stabilise vers 5,87 mg environ (sans jamais l'atteindre).

**b)** p(t) ≥ 5 ⟺ 1 − e^(−kt) ≥ 5k/3 ⟺ e^(−kt) ≤ 1 − 5k/3 (et 1 − 5k/3 ≈ 0,149 > 0) ⟺ t ≥ −ln(1 − 5k/3)/k ≈ 3,732.
0,732 h ≈ 43,9 min : le médicament est efficace à partir de 3 h 44 min environ.

**3) a)** Une primitive de p est P(t) = (3/k)(t + e^(−kt)/k). Donc
∫₀¹⁰ p(t) dt = P(10) − P(0) = (3/k)(10 + (e^(−10k) − 1)/k) = (3/k)(10 − (1 − e^(−10k))/k).

**b)** La valeur moyenne est μ = (1/10)∫₀¹⁰ p(t) dt = (3/k)(1 − (1 − e^(−10k))/(10k)) ≈ 4,73 mg (avec e^(−10k) = 0,6¹⁰ ≈ 0,006).
