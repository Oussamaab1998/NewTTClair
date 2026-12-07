# 4ème année (Bac) — Suites réelles : exercices communs et exercice Maths / Sc. exp

- reviewed: false (à faire relire par un professeur de mathématiques)
- Slots (SHARING.md, thème B9, CORE + EXTRA ; corrections A3 : suites adjacentes en Sc. exp et Maths seulement, 0 en Sc. techniques ; le bac Technique demande une récurrence « par récurrence » chaque année ; aucun algorithme ni organigramme vu en Sc. info) :
  - Exercice 1 (basic) et Exercice 2 (devoir) : tronc commun, `4s-m.suites-reelles`, `4s-se.suites-reelles`, `4s-st.suites-reelles`, `4s-si.suites-reelles` ;
  - Exercice 3 (hard) : groupe M/SE (suites adjacentes), `4s-m.suites-reelles`, `4s-se.suites-reelles`. Pour les Maths, c'est l'exercice de style bac : aucun exercice de bac Maths de 2018 à 2026 n'a les suites comme chapitre principal (elles sont toujours une partie de l'exercice d'analyse ou d'arithmétique). Pour les Sc. exp, c'est l'exercice « en plus » du groupe ; l'exercice de bac Sc. exp est le bac 2024 contrôle, exercice 3 (`BAC_SE.md`).
  - Les exercices de bac Sc. techniques et Sc. info sont dans `BAC_ST.md` et `BAC_SI.md`.
- Programme 2006 : Maths p. 44–51, Sc. exp p. 52–57, Sc. techniques p. 58–63, Sc. info p. 64–70.
- Sources suivies : `docs/content/sources/4s-m.md` (§2 `suites-reelles` : « basic = one f, bounded monotone, ℓ=f(ℓ) ; hard = adjacent … (Σ1/p!) »), `4s-se.md` (§2 SUI), `4s-st.md` (§2 SUI : borne, monotonie, limite ; v(n) et Sn), `4s-si.md` (§2 `suites-reelles` : u₁, u₂, « ni arithmétique ni géométrique », v auxiliaire, seuil).
- Outils autorisés : raisonnement par récurrence, suites arithmétiques et géométriques, suite monotone et bornée convergente, limite ℓ = f(ℓ) pour f continue, comparaison. Pas de ln ni d'exp (en Sc. info et en Sc. exp, les suites sont vues en début d'année).
- Notation : (u_n), u_{n+1}, « montrer par récurrence ».
- Toutes les valeurs sont vérifiées par `check_suites.py` (fractions exactes ; contrôle numérique pour les racines carrées).

---

## Exercice 1 — u_{n+1} = √(3u_n + 4) : récurrence, monotonie, limite

Soit (u_n) la suite définie par u₀ = 1 et, pour tout n ∈ ℕ, u_{n+1} = √(3u_n + 4).
1. Calculer u₁ et u₂. La suite (u_n) est-elle arithmétique ? géométrique ?
2. Montrer par récurrence que pour tout n ∈ ℕ, 0 < u_n < 4.
3. a) Montrer que pour tout n ∈ ℕ, u_{n+1}² − u_n² = (4 − u_n)(u_n + 1).
   b) En déduire que la suite (u_n) est strictement croissante.
4. En déduire que (u_n) est convergente et calculer sa limite.

### Corrigé

**1.** u₁ = √(3 + 4) = **√7** ≈ 2,646 ; u₂ = √(3√7 + 4) ≈ 3,455.
u₁ − u₀ ≈ 1,646 et u₂ − u₁ ≈ 0,809 : ces différences ne sont pas égales, (u_n) n'est pas arithmétique.
u₁/u₀ ≈ 2,646 et u₂/u₁ ≈ 1,306 : ces quotients ne sont pas égaux, (u_n) n'est pas géométrique.

**2.** Initialisation : u₀ = 1 et 0 < 1 < 4.
Hérédité : supposons 0 < u_n < 4 pour un entier n. Alors 4 < 3u_n + 4 < 16, et la fonction racine carrée est strictement croissante sur [0, +∞[, donc 2 < √(3u_n + 4) < 4, soit 2 < u_{n+1} < 4 et a fortiori 0 < u_{n+1} < 4.
Conclusion : pour tout n ∈ ℕ, 0 < u_n < 4.

**3. a)** u_{n+1}² − u_n² = 3u_n + 4 − u_n². Et (4 − u_n)(u_n + 1) = 4u_n + 4 − u_n² − u_n = −u_n² + 3u_n + 4. Les deux expressions sont égales.

**b)** D'après 2, 4 − u_n > 0 et u_n + 1 > 0, donc u_{n+1}² − u_n² > 0. Comme u_{n+1} et u_n sont positifs, u_{n+1}² − u_n² = (u_{n+1} − u_n)(u_{n+1} + u_n) avec u_{n+1} + u_n > 0, donc u_{n+1} − u_n > 0 : (u_n) est strictement croissante.

**4.** (u_n) est croissante et majorée par 4, donc elle converge vers un réel ℓ avec 1 ≤ ℓ ≤ 4 (car u₀ = 1 ≤ u_n < 4).
La fonction f : x ↦ √(3x + 4) est continue sur [1, 4] et u_{n+1} = f(u_n), donc ℓ = f(ℓ) : ℓ = √(3ℓ + 4), soit ℓ² − 3ℓ − 4 = 0, (ℓ − 4)(ℓ + 1) = 0, ℓ = 4 ou ℓ = −1. Comme ℓ ≥ 1 : **lim u_n = 4**.

---

## Exercice 2 — Suite homographique, suite géométrique auxiliaire, somme et seuil

Soit (u_n) la suite définie par u₀ = 3 et, pour tout n ∈ ℕ, u_{n+1} = (u_n + 4)/(u_n + 1).
1. a) Calculer u₁ et u₂.
   b) Montrer par récurrence que pour tout n ∈ ℕ, u_n > 0.
2. Pour tout n ∈ ℕ, on pose v_n = (u_n − 2)/(u_n + 2).
   a) Montrer que (v_n) est une suite géométrique de raison −1/3 ; préciser v₀.
   b) Exprimer v_n en fonction de n.
   c) Montrer que pour tout n ∈ ℕ, u_n = 2(1 + v_n)/(1 − v_n). En déduire lim u_n.
3. Pour tout n ∈ ℕ, on pose S_n = v₀ + v₁ + … + v_n.
   a) Montrer que S_n = (3/20)(1 − (−1/3)^{n+1}).
   b) Calculer lim S_n.
4. Déterminer le plus petit entier n tel que |v_n| < 10⁻⁴.

### Corrigé

**1. a)** u₁ = (3 + 4)/(3 + 1) = **7/4** ; u₂ = (7/4 + 4)/(7/4 + 1) = (23/4)/(11/4) = **23/11**.

**b)** u₀ = 3 > 0. Si u_n > 0, alors u_n + 4 > 0 et u_n + 1 > 0, donc u_{n+1} > 0. Donc u_n > 0 pour tout n.

**2. a)** u_n > 0, donc u_n + 2 ≠ 0 et v_n est bien défini.
u_{n+1} − 2 = (u_n + 4 − 2u_n − 2)/(u_n + 1) = (2 − u_n)/(u_n + 1) ;
u_{n+1} + 2 = (u_n + 4 + 2u_n + 2)/(u_n + 1) = 3(u_n + 2)/(u_n + 1).
Donc v_{n+1} = (2 − u_n)/(3(u_n + 2)) = −(1/3) · (u_n − 2)/(u_n + 2) = −(1/3) v_n.
(v_n) est géométrique de raison −1/3, de premier terme **v₀ = (3 − 2)/(3 + 2) = 1/5**.

**b)** **v_n = (1/5)(−1/3)ⁿ**.

**c)** v_n(u_n + 2) = u_n − 2 ⇔ u_n(1 − v_n) = 2 + 2v_n. Comme |v_n| ≤ 1/5, 1 − v_n ≠ 0, donc u_n = 2(1 + v_n)/(1 − v_n).
|−1/3| < 1, donc lim v_n = 0 et **lim u_n = 2(1 + 0)/(1 − 0) = 2**.

**3. a)** S_n est la somme de n + 1 termes consécutifs d'une suite géométrique de raison q = −1/3 ≠ 1 :
S_n = v₀ (1 − qⁿ⁺¹)/(1 − q) = (1/5)(1 − (−1/3)ⁿ⁺¹)/(4/3) = **(3/20)(1 − (−1/3)ⁿ⁺¹)**.

**b)** lim (−1/3)ⁿ⁺¹ = 0, donc **lim S_n = 3/20**.

**4.** |v_n| = (1/5)(1/3)ⁿ < 10⁻⁴ ⇔ 3ⁿ > 2000. Or 3⁶ = 729 < 2000 et 3⁷ = 2187 > 2000, et n ↦ 3ⁿ est croissante : le plus petit entier est **n = 7**.

---

## Exercice 3 — Deux suites adjacentes et un nombre irrationnel (Maths, Sc. exp)

*Pour les Maths : exercice de style bac écrit par nous (aucun exercice de bac Maths de 2018 à 2026 n'a les suites comme chapitre principal).*

Pour tout entier n ≥ 1, on pose
a_n = 1 + 1/1! + 1/2! + … + 1/n! = Σ_{k=0}^{n} 1/k!   et   b_n = a_n + 1/(n · n!).

1. Calculer a₁, a₂, a₃, b₁, b₂, b₃ (fractions).
2. a) Montrer que la suite (a_n) est strictement croissante.
   b) Montrer que pour tout n ≥ 1, b_{n+1} − b_n = −1/(n(n + 1)(n + 1)!). En déduire que (b_n) est strictement décroissante.
   c) Montrer que les suites (a_n) et (b_n) sont adjacentes. On note ℓ leur limite commune.
3. a) Justifier que pour tout n ≥ 1, a_n < ℓ < b_n.
   b) En déduire un encadrement de ℓ d'amplitude inférieure à 10⁻² (on prendra n = 5), puis donner une valeur approchée de ℓ.
4. On suppose que ℓ est un nombre rationnel : ℓ = p/q avec p et q entiers naturels non nuls.
   a) Montrer que q · q! · a_q est un entier, que l'on note N.
   b) À l'aide de 3. a) avec n = q, montrer que N < p · q! < N + 1.
   c) Conclure.

### Corrigé

**1.** a₁ = 1 + 1 = 2 ; a₂ = 2 + 1/2 = 5/2 ; a₃ = 5/2 + 1/6 = 8/3.
b₁ = 2 + 1/(1 · 1) = 3 ; b₂ = 5/2 + 1/(2 · 2) = 11/4 ; b₃ = 8/3 + 1/(3 · 6) = 49/18.

**2. a)** a_{n+1} − a_n = 1/(n + 1)! > 0 : (a_n) est strictement croissante.

**b)** b_{n+1} − b_n = a_{n+1} − a_n + 1/((n + 1)(n + 1)!) − 1/(n · n!)
= 1/(n + 1)! + 1/((n + 1)(n + 1)!) − (n + 1)/(n · (n + 1)!).
Au dénominateur commun n(n + 1)(n + 1)! : le numérateur vaut n(n + 1) + n − (n + 1)² = n² + 2n − n² − 2n − 1 = −1.
Donc b_{n+1} − b_n = −1/(n(n + 1)(n + 1)!) < 0 : (b_n) est strictement décroissante.

**c)** (a_n) est croissante, (b_n) est décroissante et b_n − a_n = 1/(n · n!) → 0 quand n → +∞ (car n · n! ≥ n). Les deux suites sont adjacentes ; elles convergent vers une même limite ℓ.

**3. a)** (a_n) est strictement croissante de limite ℓ, donc a_n < a_{n+1} ≤ ℓ ; (b_n) est strictement décroissante de limite ℓ, donc ℓ ≤ b_{n+1} < b_n. Ainsi a_n < ℓ < b_n.

**b)** a₄ = 8/3 + 1/24 = 65/24, a₅ = 65/24 + 1/120 = 163/60 ≈ 2,7167 et b₅ = 163/60 + 1/(5 · 120) = 1631/600 ≈ 2,7183. Amplitude : 1/600 < 10⁻² (avec n = 4, l'amplitude 1/96 serait trop grande). Donc **163/60 < ℓ < 1631/600**, et ℓ ≈ 2,72 à 10⁻² près.

**4. a)** q! · a_q = Σ_{k=0}^{q} q!/k!, et chaque q!/k! (k ≤ q) est un entier ; donc N = q · q! · a_q est un entier.

**b)** a_q < p/q < a_q + 1/(q · q!). En multipliant par q · q! > 0 : q · q! · a_q < p · q! < q · q! · a_q + 1, soit N < p · q! < N + 1.

**c)** p · q! est un entier strictement compris entre les deux entiers consécutifs N et N + 1 : c'est impossible. Donc **ℓ est irrationnel**. (On montrera plus tard que ℓ = e.)
