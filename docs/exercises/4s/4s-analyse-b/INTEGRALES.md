# 4ème année (Bac) — Calcul intégral : exercices communs et exercices par groupe

- reviewed: false (à faire relire par un professeur de mathématiques)
- Slots (SHARING.md, thème B6, CORE + EXTRA avec les corrections A3 : x ↦ ∫ₐ^{v(x)} f et suites d'intégrales aussi en Sc. exp et Sc. techniques ; volumes de révolution nulle part ; Sc. info : aires et intégration par parties seulement). **Ordre des chapitres (A6, ligne 21 de `docs/content/a6/FIXES.md`)** : en Maths et en Sc. exp, les intégrales viennent AVANT ln et exp ; en Sc. techniques, après exp, et les suites en dernier ; en Sc. info, après exp, et les suites en premier. Selon le défaut ★6 de `docs/content/A4_QUESTIONS.md`, les exercices basic et devoir n'utilisent que ce qui a été vu ; l'exercice « hard » peut reprendre tout chapitre de l'année, en révision.
  - Exercice 1 (basic) et Exercice 2 (devoir) : avec ln et exp, `4s-st.integrales` et `4s-si.integrales` ;
  - Exercice 5 (basic) et Exercice 6 (devoir) : sans ln ni exp (polynômes, fonctions rationnelles, √, trigonométrie), `4s-m.integrales` et `4s-se.integrales` ;
  - Exercice 3 (hard, en révision : il utilise ln et les suites) : `4s-m.integrales` et `4s-se.integrales`, en plus de leur exercice de bac (Maths : `bac2026p-ex4` dans l'application ; Sc. exp : bac 2022 principale, exercice 3, voir `BAC_SE.md`) ;
  - Exercice 4 (hard, style bac, avec une suite d'intégrales) : `4s-si.integrales` (les suites sont le premier chapitre en Sc. info) ;
  - Exercice 7 (hard, style bac, sans suite) : `4s-st.integrales` (les suites viennent après les intégrales en Sc. techniques).
  - Exercices 4 et 7 : aucun exercice de bac Technique ou Info de 2022 à 2026 n'a le calcul intégral comme chapitre principal (il est toujours une partie de l'exercice d'analyse sur ln ou exp).
- Programme 2006 : Maths p. 44–51, Sc. exp p. 52–57, Sc. techniques p. 58–63, Sc. info p. 64–70.
- Sources suivies : `docs/content/sources/4s-m.md` (§2 `integrales` : « basic = one by-parts + area ; devoir = F(x)=∫₀^{u(x)} ; hard = recurrence + lim n·I(n) »), `4s-se.md` (§2 INT), `4s-st.md` (§2 INT : « Classic: … I+J … ; Hard: A(λ) with a parameter and a limit »), `4s-si.md` (§2 `integrales` : aire, IPP sur x ln x, ∫₋ₙ⁰ x eˣ dx puis A(n), I(n) = ∫ x(ln x)ⁿ).
- Outils autorisés : primitives usuelles (dont u′e^u, u′/u, u′u), linéarité, relation de Chasles, positivité et ordre, intégration par parties, aire ; pour les exercices 3 et 6 : dérivée de x ↦ ∫ₐ^{v(x)} f(t) dt ; pour les exercices 5 et 6 : valeur moyenne, fonctions trigonométriques (pas de ln ni d'exp). Les limites de suites se font par encadrement (théorème des gendarmes), sans théorème de convergence monotone.
- Notation : « unité d'aire (u.a.) » ; I_n ; (C) courbe dans un repère orthonormé (O, i⃗, j⃗).
- Toutes les valeurs sont vérifiées par `check_integrales.py` (intégration numérique de Simpson comparée aux primitives ; fractions exactes pour les coefficients).

---

## Exercice 1 — Calculs d'intégrales, intégration par parties, aire

1. Calculer les intégrales suivantes :
   a) A = ∫₀¹ (2x + 1) e^{x² + x} dx ;
   b) B = ∫₁^e (ln x)/x dx ;
   c) C = ∫₋₁² |x| dx.
2. À l'aide d'une intégration par parties, calculer :
   a) K = ∫₀¹ x eˣ dx ;
   b) L = ∫₁^e x ln x dx.
3. Soit f la fonction définie sur ℝ par f(x) = (1 − x)eˣ, et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗) d'unité graphique 2 cm.
   a) Vérifier que f(x) ≥ 0 pour tout x ∈ [0, 1].
   b) Calculer, en cm², l'aire 𝒜 de la partie du plan limitée par (C), l'axe des abscisses et les droites d'équations x = 0 et x = 1.

### Corrigé

**1. a)** (2x + 1)e^{x²+x} = u′(x)e^{u(x)} avec u(x) = x² + x. A = [e^{x²+x}]₀¹ = e² − e⁰ = **e² − 1**.

**b)** (ln x)/x = u′(x)u(x) avec u(x) = ln x. B = [(ln x)²/2]₁^e = 1/2 − 0 = **1/2**.

**c)** Par la relation de Chasles : C = ∫₋₁⁰ (−x) dx + ∫₀² x dx = [−x²/2]₋₁⁰ + [x²/2]₀² = 1/2 + 2 = **5/2**.

**2. a)** On pose u(x) = x, v′(x) = eˣ ; u′(x) = 1, v(x) = eˣ (u et v′ continues sur [0, 1]).
K = [x eˣ]₀¹ − ∫₀¹ eˣ dx = e − (e − 1) = **1**.

**b)** On pose u(x) = ln x, v′(x) = x ; u′(x) = 1/x, v(x) = x²/2.
L = [(x²/2) ln x]₁^e − ∫₁^e (x/2) dx = e²/2 − [x²/4]₁^e = e²/2 − e²/4 + 1/4 = **(e² + 1)/4**.

**3. a)** Pour x ∈ [0, 1] : 1 − x ≥ 0 et eˣ > 0, donc f(x) ≥ 0.

**b)** f est continue et positive sur [0, 1], donc 𝒜 = ∫₀¹ f(x) dx u.a. Par linéarité : ∫₀¹ (1 − x)eˣ dx = ∫₀¹ eˣ dx − ∫₀¹ x eˣ dx = (e − 1) − K = e − 2.
Une unité d'aire vaut 2 × 2 = 4 cm², donc **𝒜 = 4(e − 2) cm² ≈ 2,87 cm²**.

---

## Exercice 2 — Deux intégrales liées, encadrement, aire avec un paramètre

**Partie A.** On considère I = ∫₀^{ln 2} eˣ/(eˣ + 1) dx et J = ∫₀^{ln 2} 1/(eˣ + 1) dx.
1. Calculer I.
2. Calculer I + J. En déduire J.
3. a) Montrer que pour tout x ∈ [0, ln 2], 1/3 ≤ 1/(eˣ + 1) ≤ 1/2.
   b) En déduire un encadrement de J, sans utiliser la question 2, et vérifier qu'il est cohérent avec la valeur trouvée.

**Partie B.** Soit f la fonction définie sur [1, +∞[ par f(x) = (ln x)/x², et (C) sa courbe dans un repère orthonormé.
1. Justifier que f(x) ≥ 0 sur [1, +∞[.
2. Pour λ > 1, on note A(λ) l'aire, en unités d'aire, de la partie du plan limitée par (C), l'axe des abscisses et les droites x = 1 et x = λ.
   a) À l'aide d'une intégration par parties, montrer que A(λ) = 1 − (1 + ln λ)/λ.
   b) Calculer A(e).
   c) Calculer lim_{λ→+∞} A(λ).

### Corrigé

**A. 1.** eˣ/(eˣ + 1) = u′/u avec u(x) = eˣ + 1 > 0. I = [ln(eˣ + 1)]₀^{ln 2} = ln 3 − ln 2 = **ln(3/2)**.

**2.** Par linéarité : I + J = ∫₀^{ln 2} (eˣ + 1)/(eˣ + 1) dx = ∫₀^{ln 2} 1 dx = **ln 2**. Donc J = ln 2 − ln(3/2) = **ln(4/3)**.

**3. a)** Pour 0 ≤ x ≤ ln 2 : 1 ≤ eˣ ≤ 2 (exp croissante), donc 2 ≤ eˣ + 1 ≤ 3 et 1/3 ≤ 1/(eˣ + 1) ≤ 1/2.

**b)** Par l'ordre de l'intégrale (0 ≤ ln 2) : ∫₀^{ln 2} (1/3) dx ≤ J ≤ ∫₀^{ln 2} (1/2) dx, soit **(ln 2)/3 ≤ J ≤ (ln 2)/2**, c'est-à-dire 0,231 ≤ J ≤ 0,347 environ. Cohérent : ln(4/3) ≈ 0,288.

**B. 1.** Pour x ≥ 1 : ln x ≥ 0 et x² > 0, donc f(x) ≥ 0.

**2. a)** f est continue et positive sur [1, λ], donc A(λ) = ∫₁^λ (ln x)/x² dx. On pose u(x) = ln x, v′(x) = 1/x² ; u′(x) = 1/x, v(x) = −1/x.
A(λ) = [−(ln x)/x]₁^λ + ∫₁^λ 1/x² dx = −(ln λ)/λ + [−1/x]₁^λ = −(ln λ)/λ − 1/λ + 1 = **1 − (1 + ln λ)/λ**.

**b)** A(e) = 1 − 2/e ≈ 0,26 u.a.

**c)** lim_{λ→+∞} 1/λ = 0 et lim_{λ→+∞} (ln λ)/λ = 0, donc **lim_{λ→+∞} A(λ) = 1**.

---

## Exercice 3 — Fonction définie par une intégrale, suite d'intégrales (Maths, Sc. exp ; hard, révision)

*Niveau « hard » : la partie B (encadrement 1/(2(n + 1)) ≤ I_n ≤ 1/(2n), limite de n·I_n) est la chaîne « suite d'intégrales » des sujets. En Maths et en Sc. exp, cet exercice se fait en révision, après le chapitre ln (I₀ = ln 2, ln t dans la partie A).*

**Partie A.** Pour x > 0, on pose F(x) = ∫_{1/x}^{x} (ln t)/(1 + t²) dt.
1. Justifier que F est dérivable sur ]0, +∞[.
2. Montrer que pour tout x > 0, F′(x) = 0.
3. Calculer F(1). En déduire que F est nulle sur ]0, +∞[.
4. En déduire que ∫_{1/2}^{1} (ln t)/(1 + t²) dt = −∫_{1}^{2} (ln t)/(1 + t²) dt.

**Partie B.** Pour tout entier naturel n, on pose I_n = ∫₀¹ xⁿ/(1 + x) dx.
1. Calculer I₀.
2. a) Montrer que pour tout n ∈ ℕ, I_n + I_{n+1} = 1/(n + 1).
   b) En déduire I₁ et I₂.
3. a) Montrer que pour tout n ∈ ℕ, I_n ≥ 0.
   b) Montrer que la suite (I_n) est décroissante.
4. a) Montrer que pour tout n ∈ ℕ, 0 ≤ I_n ≤ 1/(n + 1).
   b) En déduire lim_{n→+∞} I_n.
5. a) À l'aide des questions 2 et 3, montrer que pour tout n ≥ 1, 1/(2(n + 1)) ≤ I_n ≤ 1/(2n).
   b) En déduire lim_{n→+∞} n I_n.

### Corrigé

**A. 1.** La fonction φ : t ↦ (ln t)/(1 + t²) est continue sur ]0, +∞[ ; elle admet donc une primitive G sur ]0, +∞[ et F(x) = G(x) − G(1/x). Les fonctions x ↦ x et x ↦ 1/x sont dérivables sur ]0, +∞[ à valeurs dans ]0, +∞[, donc F est dérivable sur ]0, +∞[.

**2.** F′(x) = G′(x) − (−1/x²) G′(1/x) = φ(x) + (1/x²) φ(1/x).
Or φ(1/x) = ln(1/x)/(1 + 1/x²) = (−ln x) · x²/(x² + 1). Donc (1/x²) φ(1/x) = −(ln x)/(1 + x²) = −φ(x), et **F′(x) = 0**.

**3.** F(1) = ∫₁¹ φ(t) dt = 0. F′ est nulle sur l'intervalle ]0, +∞[, donc F est constante, égale à F(1) = 0.

**4.** F(2) = 0, soit ∫_{1/2}^{2} φ(t) dt = 0. Par la relation de Chasles : ∫_{1/2}^{1} φ(t) dt + ∫_{1}^{2} φ(t) dt = 0, d'où le résultat.

**B. 1.** I₀ = ∫₀¹ 1/(1 + x) dx = [ln(1 + x)]₀¹ = **ln 2**.

**2. a)** I_n + I_{n+1} = ∫₀¹ (xⁿ + xⁿ⁺¹)/(1 + x) dx = ∫₀¹ xⁿ(1 + x)/(1 + x) dx = ∫₀¹ xⁿ dx = [xⁿ⁺¹/(n + 1)]₀¹ = **1/(n + 1)**.

**b)** n = 0 : I₁ = 1 − I₀ = **1 − ln 2**. n = 1 : I₂ = 1/2 − I₁ = **ln 2 − 1/2**.

**3. a)** Pour x ∈ [0, 1], xⁿ/(1 + x) ≥ 0, et 0 ≤ 1, donc I_n ≥ 0.

**b)** I_{n+1} − I_n = ∫₀¹ xⁿ(x − 1)/(1 + x) dx. Pour x ∈ [0, 1], xⁿ ≥ 0, x − 1 ≤ 0, 1 + x > 0, donc l'intégrande est négative et I_{n+1} − I_n ≤ 0 : (I_n) est décroissante.

**4. a)** Pour x ∈ [0, 1], 1 + x ≥ 1, donc 0 ≤ xⁿ/(1 + x) ≤ xⁿ, et 0 ≤ I_n ≤ ∫₀¹ xⁿ dx = 1/(n + 1).

**b)** lim 1/(n + 1) = 0 ; par le théorème des gendarmes, **lim I_n = 0**.

**5. a)** (I_n) est décroissante, donc I_{n+1} ≤ I_n et 1/(n + 1) = I_n + I_{n+1} ≤ 2I_n : I_n ≥ 1/(2(n + 1)).
Pour n ≥ 1, I_n ≤ I_{n−1}, donc 1/n = I_{n−1} + I_n ≥ 2I_n : I_n ≤ 1/(2n).

**b)** Pour n ≥ 1 : n/(2(n + 1)) ≤ n I_n ≤ 1/2. Comme lim n/(2(n + 1)) = 1/2, par les gendarmes **lim n I_n = 1/2**.

---

## Exercice 4 — Aire A(n) et suite d'intégrales avec ln (style bac, Sc. info)

*Exercice de style bac écrit par nous : aucun exercice de bac Info de 2022 à 2026 n'a le calcul intégral comme chapitre principal. Il n'est pas donné en Sc. techniques, où les suites (partie B) viennent après les intégrales ; voir l'exercice 7.*

**Partie A.** Soit f la fonction définie sur ℝ par f(x) = x eˣ, et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
1. Étudier le signe de f(x) sur ]−∞, 0].
2. Montrer que la fonction F définie sur ℝ par F(x) = (x − 1)eˣ est une primitive de f sur ℝ.
3. Soit n un entier naturel non nul. On note A(n) l'aire, en unités d'aire, de la partie du plan limitée par (C), l'axe des abscisses et les droites d'équations x = −n et x = 0.
   a) Montrer que A(n) = 1 − (n + 1)e⁻ⁿ.
   b) Calculer lim_{n→+∞} A(n).

**Partie B.** Pour tout entier naturel n, on pose I_n = ∫₁^e x (ln x)ⁿ dx.
1. Calculer I₀.
2. a) À l'aide d'une intégration par parties, montrer que pour tout n ∈ ℕ, I_{n+1} = e²/2 − ((n + 1)/2) I_n.
   b) En déduire I₁ et I₂.
3. a) Montrer que pour tout n ∈ ℕ, I_n ≥ 0.
   b) Montrer que la suite (I_n) est décroissante.
4. a) À l'aide de 2. a) et 3. a), montrer que pour tout n ∈ ℕ, I_n ≤ e²/(n + 1).
   b) En déduire lim_{n→+∞} I_n.
   c) Montrer que lim_{n→+∞} n I_n = e².

### Corrigé

**A. 1.** Pour x ≤ 0 : x ≤ 0 et eˣ > 0, donc f(x) ≤ 0 (nul seulement en 0).

**2.** F est dérivable sur ℝ et F′(x) = eˣ + (x − 1)eˣ = x eˣ = f(x).

**3. a)** f est continue et négative sur [−n, 0], donc A(n) = ∫₋ₙ⁰ (−f(x)) dx = −[F(x)]₋ₙ⁰ = −(F(0) − F(−n)) = −(−1 − (−n − 1)e⁻ⁿ) = **1 − (n + 1)e⁻ⁿ**.

**b)** (n + 1)e⁻ⁿ = n e⁻ⁿ + e⁻ⁿ = n/eⁿ + e⁻ⁿ → 0 (car lim eⁿ/n = +∞). Donc **lim A(n) = 1**.

**B. 1.** I₀ = ∫₁^e x dx = [x²/2]₁^e = **(e² − 1)/2**.

**2. a)** On pose u(x) = (ln x)ⁿ⁺¹, v′(x) = x ; u′(x) = (n + 1)(ln x)ⁿ/x, v(x) = x²/2.
I_{n+1} = [(x²/2)(ln x)ⁿ⁺¹]₁^e − ∫₁^e (x²/2)(n + 1)(ln x)ⁿ/x dx = e²/2 − ((n + 1)/2) ∫₁^e x(ln x)ⁿ dx = **e²/2 − ((n + 1)/2) I_n**.

**b)** I₁ = e²/2 − (1/2)I₀ = e²/2 − (e² − 1)/4 = **(e² + 1)/4**. I₂ = e²/2 − I₁ = **(e² − 1)/4**.

**3. a)** Pour x ∈ [1, e], x > 0 et ln x ≥ 0, donc x(ln x)ⁿ ≥ 0 et I_n ≥ 0.

**b)** I_{n+1} − I_n = ∫₁^e x(ln x)ⁿ(ln x − 1) dx. Pour x ∈ [1, e] : 0 ≤ ln x ≤ 1, donc ln x − 1 ≤ 0 et l'intégrande est négative : I_{n+1} ≤ I_n, (I_n) est décroissante.

**4. a)** D'après 2. a), ((n + 1)/2) I_n = e²/2 − I_{n+1} ≤ e²/2 car I_{n+1} ≥ 0. Donc I_n ≤ e²/(n + 1).

**b)** 0 ≤ I_n ≤ e²/(n + 1) et lim e²/(n + 1) = 0 : par les gendarmes, **lim I_n = 0**.

**c)** D'après 2. a), (n + 1) I_n = e² − 2I_{n+1}. Comme lim I_{n+1} = 0, lim (n + 1) I_n = e². Enfin n I_n = (n + 1) I_n − I_n, donc **lim n I_n = e² − 0 = e²**.

---

## Exercice 5 — Calculs d'intégrales sans ln ni exp, parties, aire, valeur moyenne (Maths, Sc. exp)

1. Calculer les intégrales suivantes :
   a) A = ∫₀² (3x² − 2x + 1) dx ;
   b) B = ∫₀¹ 2x/(x² + 1)² dx ;
   c) C = ∫₀⁴ √(2x + 1) dx ;
   d) D = ∫₀^{π/2} sin x cos²x dx.
2. À l'aide d'une intégration par parties, calculer :
   a) K = ∫₀^{π/2} x cos x dx ;
   b) L = ∫₀^{π} x sin x dx.
3. Dans un repère orthonormé (O, i⃗, j⃗) d'unité graphique 2 cm, on considère la parabole 𝒫 : y = −x² + 3x et la droite D : y = x.
   a) Déterminer les abscisses des points d'intersection de 𝒫 et D, et préciser la position de 𝒫 par rapport à D entre ces points.
   b) Calculer, en cm², l'aire 𝒜 de la partie du plan limitée par 𝒫 et D.
4. Calculer la valeur moyenne de la fonction sinus sur [0, π].

### Corrigé

**1. a)** A = [x³ − x² + x]₀² = 8 − 4 + 2 = **6**.

**b)** 2x/(x² + 1)² = u′/u² avec u(x) = x² + 1, de primitive −1/u. B = [−1/(x² + 1)]₀¹ = −1/2 + 1 = **1/2**.

**c)** √(2x + 1) = ½ · u′ · u^{1/2} avec u(x) = 2x + 1 > 0 sur [0, 4], de primitive ½ · (2/3) u^{3/2} = (1/3)(2x + 1)^{3/2}. C = (1/3)(9^{3/2} − 1^{3/2}) = (27 − 1)/3 = **26/3**.

**d)** sin x cos²x = −u′u² avec u(x) = cos x, de primitive −cos³x/3. D = [−cos³x/3]₀^{π/2} = 0 + 1/3 = **1/3**.

**2. a)** u(x) = x, v′(x) = cos x ; u′(x) = 1, v(x) = sin x.
K = [x sin x]₀^{π/2} − ∫₀^{π/2} sin x dx = π/2 − [−cos x]₀^{π/2} = π/2 − (0 + 1) = **π/2 − 1**.

**b)** u(x) = x, v′(x) = sin x ; u′(x) = 1, v(x) = −cos x.
L = [−x cos x]₀^{π} + ∫₀^{π} cos x dx = π + [sin x]₀^{π} = **π**.

**3. a)** −x² + 3x = x ⇔ x(2 − x) = 0 ⇔ x = 0 ou x = 2. Pour x ∈ [0, 2], (−x² + 3x) − x = x(2 − x) ≥ 0 : 𝒫 est au-dessus de D.

**b)** 𝒜 = ∫₀² (−x² + 2x) dx u.a. = [−x³/3 + x²]₀² = −8/3 + 4 = 4/3 u.a. Une unité d'aire vaut 4 cm², donc **𝒜 = 16/3 cm² ≈ 5,33 cm²**.

**4.** μ = (1/(π − 0)) ∫₀^{π} sin x dx = (1/π)[−cos x]₀^{π} = **2/π**.

---

## Exercice 6 — I et J trigonométriques, fonction définie par une intégrale (Maths, Sc. exp)

**Partie A.** On pose I = ∫₀^{π/2} cos²x dx et J = ∫₀^{π/2} sin²x dx.
1. Calculer I + J.
2. Calculer I − J.
3. En déduire I et J.

**Partie B.** Pour tout réel x, on pose F(x) = ∫₀^{x} 1/(1 + t²) dt.
1. Justifier que F est dérivable sur ℝ et calculer F′(x). En déduire le sens de variation de F.
2. Soit φ la fonction définie sur ℝ par φ(x) = F(x) + F(−x). Calculer φ′(x) et φ(0). En déduire que F est impaire.
3. Soit G la fonction définie sur ]−π/2, π/2[ par G(x) = F(tan x).
   a) Montrer que G est dérivable sur ]−π/2, π/2[ et que G′(x) = 1.
   b) En déduire que pour tout x ∈ ]−π/2, π/2[, G(x) = x.
   c) En déduire F(1) et F(√3).
4. Pour x > 0, on pose H(x) = F(x) + F(1/x). Montrer que H est constante sur ]0, +∞[ et donner sa valeur.
5. a) Montrer que pour tout t ∈ [0, 1], 1 − t² ≤ 1/(1 + t²) ≤ 1.
   b) En déduire un encadrement de F(1), puis que 8/3 ≤ π ≤ 4.

### Corrigé

**A. 1.** I + J = ∫₀^{π/2} (cos²x + sin²x) dx = ∫₀^{π/2} 1 dx = **π/2**.

**2.** I − J = ∫₀^{π/2} (cos²x − sin²x) dx = ∫₀^{π/2} cos 2x dx = [sin 2x / 2]₀^{π/2} = **0**.

**3.** I = J et I + J = π/2, donc **I = J = π/4**.

**B. 1.** t ↦ 1/(1 + t²) est continue sur ℝ, donc F est la primitive de cette fonction qui s'annule en 0 : F est dérivable sur ℝ et **F′(x) = 1/(1 + x²)** > 0. F est strictement croissante sur ℝ.

**2.** φ′(x) = F′(x) − F′(−x) = 1/(1 + x²) − 1/(1 + x²) = 0, donc φ est constante sur ℝ, égale à φ(0) = 2F(0) = 0. Donc F(−x) = −F(x) pour tout x : F est impaire.

**3. a)** tan est dérivable sur ]−π/2, π/2[ et F est dérivable sur ℝ, donc G est dérivable et G′(x) = (1 + tan²x) · F′(tan x) = (1 + tan²x) · 1/(1 + tan²x) = **1**.

**b)** G′ = 1 sur l'intervalle ]−π/2, π/2[, donc G(x) = x + c ; G(0) = F(0) = 0, donc c = 0 et G(x) = x.

**c)** tan(π/4) = 1, donc F(1) = G(π/4) = **π/4**. tan(π/3) = √3, donc F(√3) = G(π/3) = **π/3**.

**4.** H est dérivable sur ]0, +∞[ et H′(x) = 1/(1 + x²) + (−1/x²) · 1/(1 + 1/x²) = 1/(1 + x²) − 1/(x² + 1) = 0. H est constante, égale à H(1) = 2F(1) = **π/2**.

**5. a)** 1/(1 + t²) ≤ 1 car 1 + t² ≥ 1. Et (1 − t²)(1 + t²) = 1 − t⁴ ≤ 1, donc 1 − t² ≤ 1/(1 + t²).

**b)** Par l'ordre de l'intégrale sur [0, 1] : ∫₀¹ (1 − t²) dt ≤ F(1) ≤ ∫₀¹ 1 dt, soit **2/3 ≤ F(1) ≤ 1**. Comme F(1) = π/4 : 2/3 ≤ π/4 ≤ 1, donc **8/3 ≤ π ≤ 4**.

---

## Exercice 7 — Aire entre une courbe et son asymptote, A(λ) et sa limite (style bac, Sc. techniques)

*Exercice de style bac écrit par nous : aucun exercice de bac Technique de 2022 à 2026 n'a le calcul intégral comme chapitre principal. Il n'utilise pas de suite (les suites viennent après les intégrales en Sc. techniques).*

**Partie A.** Soit g la fonction définie sur ℝ par g(x) = eˣ − x + 1.
1. Étudier les variations de g.
2. En déduire que pour tout réel x, g(x) > 0.

**Partie B.** Soit f la fonction définie sur ℝ par f(x) = x − 1 + x e⁻ˣ, et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
1. a) Calculer lim_{x→−∞} f(x) et lim_{x→−∞} f(x)/x. Interpréter graphiquement.
   b) Calculer lim_{x→+∞} f(x) et montrer que la droite Δ : y = x − 1 est une asymptote à (C) au voisinage de +∞.
   c) Étudier la position relative de (C) et Δ.
2. a) Montrer que pour tout réel x, f′(x) = e⁻ˣ g(x).
   b) Dresser le tableau de variation de f.
3. Montrer que l'équation f(x) = 0 admet une unique solution α dans ℝ, et que 0,6 < α < 0,7.
4. Écrire une équation de la tangente T à (C) au point d'abscisse 0.

**Partie C.** Soit λ un réel strictement positif.
1. À l'aide d'une intégration par parties, calculer ∫₀^{λ} x e⁻ˣ dx.
2. On note A(λ) l'aire, en unités d'aire, de la partie du plan limitée par (C), la droite Δ et les droites d'équations x = 0 et x = λ.
   a) Montrer que A(λ) = 1 − (λ + 1)e^{−λ}.
   b) Calculer A(1) et lim_{λ→+∞} A(λ).
3. À l'aide de deux intégrations par parties, calculer K = ∫₀¹ x² e⁻ˣ dx.

### Corrigé

**A. 1.** g′(x) = eˣ − 1 : négative sur ]−∞, 0[, nulle en 0, positive sur ]0, +∞[. g est décroissante sur ]−∞, 0] et croissante sur [0, +∞[, de minimum g(0) = 2.

**2.** Pour tout x, g(x) ≥ g(0) = 2 > 0.

**B. 1. a)** Quand x → −∞ : e⁻ˣ → +∞, donc x e⁻ˣ → −∞ et **lim f(x) = −∞**.
f(x)/x = 1 − 1/x + e⁻ˣ → **+∞** : (C) admet une branche parabolique de direction (O, j⃗) au voisinage de −∞.

**b)** x e⁻ˣ = x/eˣ → 0 quand x → +∞ (car lim eˣ/x = +∞), donc **lim f(x) = +∞**, et f(x) − (x − 1) = x e⁻ˣ → 0 : Δ est asymptote à (C) au voisinage de +∞.

**c)** f(x) − (x − 1) = x e⁻ˣ a le signe de x : (C) est au-dessous de Δ sur ]−∞, 0[, au-dessus sur ]0, +∞[, et ils se coupent au point (0 ; −1).

**2. a)** f′(x) = 1 + e⁻ˣ − x e⁻ˣ = e⁻ˣ(eˣ + 1 − x) = e⁻ˣ g(x).

**b)** f′(x) > 0 : f est strictement croissante sur ℝ, de −∞ à +∞.

**3.** f est continue et strictement croissante sur ℝ, f(ℝ) = ℝ qui contient 0 : l'équation f(x) = 0 a une unique solution α. f(0,6) ≈ −0,071 < 0 et f(0,7) ≈ 0,048 > 0, donc 0,6 < α < 0,7.

**4.** f(0) = −1 et f′(0) = g(0) = 2. **T : y = 2x − 1**.

**C. 1.** u(x) = x, v′(x) = e⁻ˣ ; u′(x) = 1, v(x) = −e⁻ˣ.
∫₀^{λ} x e⁻ˣ dx = [−x e⁻ˣ]₀^{λ} + ∫₀^{λ} e⁻ˣ dx = −λe^{−λ} + [−e⁻ˣ]₀^{λ} = −λe^{−λ} − e^{−λ} + 1 = **1 − (λ + 1)e^{−λ}**.

**2. a)** Sur [0, λ], (C) est au-dessus de Δ (B. 1. c), donc A(λ) = ∫₀^{λ} (f(x) − (x − 1)) dx = ∫₀^{λ} x e⁻ˣ dx = 1 − (λ + 1)e^{−λ}.

**b)** A(1) = **1 − 2/e** ≈ 0,26 u.a. (λ + 1)e^{−λ} = λ/e^{λ} + e^{−λ} → 0, donc **lim A(λ) = 1**.

**3.** u(x) = x², v′(x) = e⁻ˣ : K = [−x² e⁻ˣ]₀¹ + 2∫₀¹ x e⁻ˣ dx = −1/e + 2(1 − 2/e) = **2 − 5/e** ≈ 0,16.
