# 3ème Maths — Limites et continuité, comportements asymptotiques : exercices propres à la section Maths

- reviewed: false (à faire relire par un professeur de mathématiques)
- Fichier A4 (D128, unité `3s-analyse-a`, 2026-12-07). Cases : exercice 1 → `3s-m.limites-et-continuite` ; exercice 2 → `3s-m.limites-et-asymptotes`.
- Programme 2006 : Maths p. 9 (limite finie en un réel, prolongement par continuité, transformation d'écriture ; limites infinies et en l'infini, asymptotes, branches infinies).
- Pourquoi ces exercices sont propres à Maths : d'après `docs/content/sources/3s-m.md` (« Extra : Maths versus Sc. exp. ») et SHARING.md (A3), seuls les devoirs de Maths demandent des limites avec deux radicaux en un réel, x − E(x), un paramètre avec deux radicaux, une fonction √(x² + x + 1) + x étudiée aux deux bornes avec deux asymptotes différentes, et une branche parabolique. Les exercices de base et de devoir de ces cases sont partagés avec Sc. exp (fichiers `docs/exercises/3se/T1_CH03…` et `T1_CH04…`).
- Sources suivies (3s-m, chapitres lim et asy) : limites de différences de radicaux par la quantité conjuguée (9/9 DC1) ; limite à droite et à gauche avec x − E(x) ; fonction par morceaux avec un paramètre pour la continuité (6/9) ; asymptote oblique de √(x² + x + 1) + x en +∞ et horizontale en −∞, position (10/15, 5/15) ; lim f(x)/x et branche parabolique (3/15). Énoncés et nombres propres.
- Outils autorisés : exercice 1, chapitres 1 à 3 (limites finies en un réel) ; exercice 2, chapitres 1 à 4 (pas de dérivées).
- Notation : E(x) partie entière ; lim(x→a⁺), lim(x→a⁻).
- Toutes les valeurs sont vérifiées par `check_m_limites_asymptotes.py`.

---

## Exercice 1 — Deux radicaux, un paramètre, la partie entière

1. Étudier lim(x→0) (√(x + 4) − √(4 − x)) / x.
2. Soit a un réel et f la fonction définie sur [−1, +∞[ par

       f(x) = ax² + x − 2                        si −1 ≤ x ≤ 1
       f(x) = (√(x + 3) − √(2x + 2)) / (x − 1)     si x > 1

   a) Montrer que pour tout x > 1 : f(x) = −1 / (√(x + 3) + √(2x + 2)).
   b) En déduire lim(x→1⁺) f(x), puis la valeur de a pour laquelle f est continue en 1.
3. On note g la fonction définie sur ℝ par g(x) = x − E(x), et h la fonction définie sur ℝ par h(x) = g(x)(g(x) − 1).
   a) Soit n un entier. Écrire g(x) pour x ∈ [n, n + 1[ et pour x ∈ [n − 1, n[. En déduire lim(x→n⁺) g(x) et lim(x→n⁻) g(x). La fonction g est-elle continue en n ?
   b) Montrer que h est continue en tout entier n, puis que h est continue sur ℝ.
   c) Montrer que pour tout réel x : −1/4 ≤ h(x) ≤ 0. La valeur −1/4 est-elle atteinte ?

### Corrigé

**1.** Pour x ∈ [−4, 4] et x ≠ 0, avec la quantité conjuguée (√(x + 4) + √(4 − x) > 0) :

    (√(x + 4) − √(4 − x)) / x = ((x + 4) − (4 − x)) / (x(√(x + 4) + √(4 − x))) = 2 / (√(x + 4) + √(4 − x))

Cette fonction est continue en 0 ; la limite vaut 2 / (2 + 2) = 1/2.

**2. a)** Pour x > 1, avec la quantité conjuguée :

    √(x + 3) − √(2x + 2) = ((x + 3) − (2x + 2)) / (√(x + 3) + √(2x + 2)) = (1 − x) / (√(x + 3) + √(2x + 2))

d'où f(x) = (1 − x) / ((x − 1)(√(x + 3) + √(2x + 2))) = −1 / (√(x + 3) + √(2x + 2)).

**b)** La fonction x ↦ −1/(√(x + 3) + √(2x + 2)) est continue en 1 : lim(x→1⁺) f(x) = −1/(2 + 2) = −1/4.
Sur [−1, 1], f est un polynôme : lim(x→1⁻) f(x) = f(1) = a + 1 − 2 = a − 1.
f est continue en 1 ⟺ a − 1 = −1/4 ⟺ a = 3/4.

**3. a)** Si x ∈ [n, n + 1[, E(x) = n et g(x) = x − n ; si x ∈ [n − 1, n[, E(x) = n − 1 et g(x) = x − n + 1.
Donc lim(x→n⁺) g(x) = n − n = 0 = g(n) et lim(x→n⁻) g(x) = n − n + 1 = 1 ≠ g(n). g est continue à droite en n, mais pas à gauche : g n'est pas continue en n.

**b)** h(n) = 0 × (0 − 1) = 0.
À droite : pour x ∈ [n, n + 1[, h(x) = (x − n)(x − n − 1), polynôme continu en n : lim(x→n⁺) h(x) = 0 × (−1) = 0.
À gauche : pour x ∈ [n − 1, n[, h(x) = (x − n + 1)(x − n), polynôme : lim(x→n⁻) h(x) = 1 × 0 = 0.
Les deux limites valent h(n) : h est continue en n. Sur chaque intervalle ]n, n + 1[, h est un polynôme, donc continue. h est continue sur ℝ.

**c)** On a 0 ≤ g(x) < 1. Posons t = g(x) : h(x) = t(t − 1) = (t − 1/2)² − 1/4 ≥ −1/4 ; et t ≥ 0, t − 1 < 0, donc t(t − 1) ≤ 0.
Ainsi −1/4 ≤ h(x) ≤ 0. La valeur −1/4 est atteinte lorsque g(x) = 1/2, par exemple h(1/2) = (1/2)(−1/2) = −1/4.

---

## Exercice 2 — √(x² + x + 1) + x aux deux bornes

Soit f la fonction définie par f(x) = √(x² + x + 1) + x, et 𝒞 sa courbe dans un repère orthonormé.

1. Montrer que pour tout réel x : x² + x + 1 = (x + 1/2)² + 3/4. En déduire que f est définie sur ℝ et que √(x² + x + 1) > |x + 1/2|.
2. a) Calculer lim(x→+∞) f(x).
   b) Montrer que pour tout réel x : f(x) − (2x + 1/2) = (3/4) / (√(x² + x + 1) + x + 1/2).
   c) En déduire que la droite Δ : y = 2x + 1/2 est une asymptote à 𝒞 au voisinage de +∞, et que 𝒞 est au-dessus de Δ sur ℝ.
3. a) Montrer que pour tout x < 0 : f(x) = (1 + 1/x) / (−√(1 + 1/x + 1/x²) − 1).
   b) En déduire lim(x→−∞) f(x) et l'asymptote correspondante.
   c) Montrer que pour tout réel x : f(x) + 1/2 > 0. Interpréter.
4. Soit g la fonction définie sur ℝ par g(x) = x·f(x).
   a) Calculer lim(x→+∞) g(x)/x. Interpréter graphiquement.
   b) Montrer que pour tout réel x : g(x) + x/2 = x·(3/4) / (√(x² + x + 1) − x − 1/2).
   c) En déduire que lim(x→−∞) (g(x) + x/2) = −3/8, puis que la courbe de g admet une asymptote oblique au voisinage de −∞ dont on donnera une équation.

### Corrigé

**1.** (x + 1/2)² + 3/4 = x² + x + 1/4 + 3/4 = x² + x + 1. Donc x² + x + 1 ≥ 3/4 > 0 : f est définie sur ℝ.
De plus x² + x + 1 > (x + 1/2)² = |x + 1/2|², et la fonction racine carrée est strictement croissante sur [0, +∞[ : √(x² + x + 1) > |x + 1/2|.

**2. a)** lim(x→+∞) (x² + x + 1) = +∞, donc lim(x→+∞) √(x² + x + 1) = +∞, et lim(x→+∞) f(x) = +∞ (somme de deux limites +∞).

**b)** f(x) − (2x + 1/2) = √(x² + x + 1) − (x + 1/2). D'après le 1., √(x² + x + 1) + x + 1/2 > |x + 1/2| + x + 1/2 ≥ 0, donc ce dénominateur n'est pas nul et

    √(x² + x + 1) − (x + 1/2) = (x² + x + 1 − (x + 1/2)²) / (√(x² + x + 1) + x + 1/2) = (3/4) / (√(x² + x + 1) + x + 1/2)

**c)** Le dénominateur tend vers +∞ quand x tend vers +∞, donc lim(x→+∞) (f(x) − (2x + 1/2)) = 0 : Δ est une asymptote oblique à 𝒞 au voisinage de +∞.
Pour tout réel x, le dénominateur est strictement positif (b), donc f(x) − (2x + 1/2) > 0 : 𝒞 est au-dessus de Δ sur ℝ.

**3. a)** Pour x < 0, √(x² + x + 1) − x > 0 et

    f(x) = (x² + x + 1 − x²) / (√(x² + x + 1) − x) = (x + 1) / (√(x² + x + 1) − x)

Comme x < 0 : √(x² + x + 1) = √(x²(1 + 1/x + 1/x²)) = |x|√(1 + 1/x + 1/x²) = −x√(1 + 1/x + 1/x²). En divisant numérateur et dénominateur par x :

    f(x) = (1 + 1/x) / (−√(1 + 1/x + 1/x²) − 1)

**b)** Quand x tend vers −∞, 1/x et 1/x² tendent vers 0, donc f(x) tend vers 1 / (−1 − 1) = −1/2. La droite y = −1/2 est une asymptote horizontale à 𝒞 au voisinage de −∞.

**c)** f(x) + 1/2 = √(x² + x + 1) + (x + 1/2) > |x + 1/2| + (x + 1/2) ≥ 0 (1.). Donc 𝒞 est au-dessus de la droite y = −1/2 sur ℝ (en particulier au voisinage de −∞).

**4. a)** Pour x ≠ 0, g(x)/x = f(x), donc lim(x→+∞) g(x)/x = +∞. Comme lim(x→+∞) g(x) = +∞ (produit de deux limites +∞), la courbe de g admet au voisinage de +∞ une branche parabolique de direction celle de l'axe des ordonnées.

**b)** g(x) + x/2 = x(f(x) + 1/2) = x(√(x² + x + 1) + x + 1/2). Le nombre √(x² + x + 1) − x − 1/2 est strictement positif (1.), et

    √(x² + x + 1) + (x + 1/2) = (x² + x + 1 − (x + 1/2)²) / (√(x² + x + 1) − (x + 1/2)) = (3/4) / (√(x² + x + 1) − x − 1/2)

d'où g(x) + x/2 = x·(3/4) / (√(x² + x + 1) − x − 1/2).

**c)** Pour x < 0, on divise numérateur et dénominateur par x (et √(x² + x + 1) = −x√(1 + 1/x + 1/x²)) :

    g(x) + x/2 = (3/4) / (−√(1 + 1/x + 1/x²) − 1 − 1/(2x))

Quand x tend vers −∞, le dénominateur tend vers −2 : lim(x→−∞) (g(x) + x/2) = −3/8.
Donc g(x) − (−x/2 − 3/8) tend vers 0 : la droite d'équation y = −x/2 − 3/8 est une asymptote oblique à la courbe de g au voisinage de −∞.
