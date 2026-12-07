# 3ème Sc. exp. — Tome 1, Chapitre 2 : Continuité

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2006, p. 17 : continuité en un réel, opérations sur les fonctions continues, continuité sur un intervalle, image d'un intervalle par une fonction continue, résolution d'équations f(x) = k (théorème admis), dichotomie.
- Manuel CNP : définition avec β et α, continuité à droite / à gauche, continuité de |f| et de √f. Les limites ne sont vues qu'au chapitre 3 : les corrigés n'en utilisent pas.
- Toutes les valeurs sont vérifiées par `check_t1_ch1_ch2.py` (calcul exact en fractions).
- Fichier A4/A5 (D128, unité `3s-analyse-a`, 2026-12-07). Cases : `3s-se.continuite`, `3s-m.continuite` (programme : Maths p. 9, Sc. exp p. 17).
- Niveaux (A5) : Exercice 1 = de base (exercice de l'application `3s-se-continuite-ex1`) ; Exercice 2 = devoir ; Exercice 3 = difficile.
- Sources suivies (`docs/content/sources/3s-m.md` et `3s-se.md`, chapitre cont) : lecture graphique (continuité en un point, f(I), nombre de solutions de f(x) = m : 3s-m 8/11, 3s-se 4/6) ; « f(x) = k admet une solution » sur un polynôme (3s-m 8/11, 3s-se 2/6) ; une équation du type α = 1/(α² + c) dans ]0, 1[ et un théorème des valeurs intermédiaires « abstrait » (3s-m sg:492, 2/11). La dichotomie n'apparaît dans aucun devoir lu : la question correspondante de l'exercice 2 est retirée (A5) ; l'encadrement de l'exercice 3 se fait sans tableau de dichotomie.

---

## Exercice 1 — Continuité en un réel, à droite et à gauche

### Partie A

Soit m un réel et f la fonction définie sur ℝ par

    f(x) = x² + mx − 1     si x < 1
    f(x) = √(x + 3)        si x ≥ 1

1. Montrer que f est continue à droite en 1.
2. Déterminer la valeur de m pour laquelle f est continue en 1.
3. Dans cette question, m = 2. Montrer que f est continue sur ℝ.

### Partie B

Soit g la fonction définie sur ℝ par

    g(x) = (x² − 4) / |x − 2|     si x ≠ 2
    g(2) = 4

1. Montrer que g(x) = x + 2 pour tout x > 2, et g(x) = −x − 2 pour tout x < 2.
2. Montrer que g est continue à droite en 2.
3. a) Montrer que pour tout x de ]1, 2[ : |g(x) − g(2)| > 7.
   b) En déduire que g n'est pas continue à gauche en 2. La fonction g est-elle continue en 2 ?
4. Représenter g dans un repère orthonormé.

### Corrigé — Partie A

**1.** La fonction u : x ↦ x + 3 est affine, donc continue, et elle est positive sur [1, +∞[ (u(x) ≥ 4). Donc la fonction x ↦ √(x + 3) est continue sur [1, +∞[.
Comme f(x) = √(x + 3) pour tout x ≥ 1, f est continue à droite en 1, et f(1) = √4 = 2.

**2.** Soit P la fonction polynôme P(x) = x² + mx − 1. Elle est continue en 1 et f(x) = P(x) pour tout x < 1.

- Si P(1) = f(1), alors f coïncide avec P sur ]−∞, 1] : f est continue à gauche en 1.
- Si P(1) ≠ f(1), alors pour x < 1 proche de 1, |f(x) − f(1)| = |P(x) − f(1)| reste proche de |P(1) − f(1)| ≠ 0. On ne peut pas le rendre aussi petit que l'on veut : f n'est pas continue à gauche en 1.

Or P(1) = 1 + m − 1 = m et f(1) = 2. Donc f est continue à gauche en 1 ⟺ m = 2.
f est continue en 1 ⟺ f est continue à droite et à gauche en 1 ⟺ m = 2 (la continuité à droite est acquise par le 1.).

**3.** Pour m = 2 :

- Sur ]−∞, 1[, f(x) = x² + 2x − 1 : f est un polynôme sur cet intervalle, donc continue.
- Sur ]1, +∞[, f(x) = √(x + 3) avec x + 3 > 0 et x ↦ x + 3 continue : f est continue.
- En 1, f est continue d'après le 2.

Donc f est continue sur ℝ.

### Corrigé — Partie B

**1.** Pour x ≠ 2 : x² − 4 = (x − 2)(x + 2).

- Si x > 2 : |x − 2| = x − 2, donc g(x) = (x − 2)(x + 2) / (x − 2) = x + 2.
- Si x < 2 : |x − 2| = −(x − 2), donc g(x) = −(x + 2) = −x − 2.

**2.** Pour x > 2, g(x) = x + 2, et pour x = 2, 2 + 2 = 4 = g(2). Donc g(x) = x + 2 pour tout x de [2, +∞[.
La restriction de g à [2, +∞[ est affine, donc continue : g est continue à droite en 2.

**3. a)** Pour 1 < x < 2 : g(x) − g(2) = −x − 2 − 4 = −(x + 6), donc |g(x) − g(2)| = x + 6 > 1 + 6 = 7.

**b)** Prenons β = 1. Quel que soit α > 0, le réel x = 2 − (1/2)·min(α, 1) vérifie 0 ≤ 2 − x < α et x ∈ ]1, 2[. Donc |g(x) − g(2)| > 7 > β.
Ainsi on ne peut pas rendre |g(x) − g(2)| plus petit que 1 en prenant x proche de 2 à gauche : g n'est pas continue à gauche en 2.
Une fonction continue en 2 doit être continue à droite et à gauche en 2 : g n'est donc pas continue en 2.

**4.** Pour x ≥ 2 : demi-droite d'équation y = x + 2, partant du point (2, 4) (inclus).
Pour x < 2 : demi-droite d'équation y = −x − 2, qui s'arrête au point (2, −4) (exclu).
La courbe « saute » de −4 à 4 en x = 2 : on ne peut pas la tracer sans lever le crayon.

---

## Exercice 2 — Image d'un intervalle, équation f(x) = k

Soit f la fonction définie sur ℝ par

    f(x) = x³ + x − 1

1. Justifier que f est continue sur ℝ.
2. Montrer que f est strictement croissante sur ℝ.
3. a) Calculer f(0) et f(1).
   b) Montrer que l'équation f(x) = 0 admet une unique solution α dans ℝ et que 0 < α < 1.
4. Déterminer le signe de f(x) suivant les valeurs du réel x.
5. a) Déterminer f([0, 1]) et f([−1, 2]).
   b) En déduire que l'équation x³ + x = 5 admet une unique solution β dans ℝ et que 1 < β < 2.

### Corrigé

**1.** f est une fonction polynôme, donc elle est continue sur ℝ.

**2.** Soit a < b deux réels. On a a³ < b³, car b³ − a³ = (b − a)(a² + ab + b²) = (b − a)[(a + b/2)² + 3b²/4], où b − a > 0 et le crochet est strictement positif (il ne s'annule que si a = b = 0). On a aussi a − 1 < b − 1. En additionnant : a³ + a − 1 < b³ + b − 1, soit f(a) < f(b).
f est strictement croissante sur ℝ (somme de deux fonctions strictement croissantes).

**3. a)** f(0) = −1 et f(1) = 1 + 1 − 1 = 1.

**b)** Existence : f est continue sur [0, 1] et 0 est compris entre f(0) = −1 et f(1) = 1. D'après le théorème admis, l'équation f(x) = 0 possède au moins une solution α dans [0, 1]. Comme f(0) ≠ 0 et f(1) ≠ 0, on a 0 < α < 1.
Unicité : f est strictement croissante sur ℝ. Si x < α alors f(x) < f(α) = 0, et si x > α alors f(x) > 0. Donc α est la seule solution dans ℝ. (Pour information, α ≈ 0.6823.)

**4.** f est strictement croissante et f(α) = 0, donc :

- f(x) < 0 pour x < α ;
- f(α) = 0 ;
- f(x) > 0 pour x > α.

**5. a)** f est continue sur [0, 1], donc f([0, 1]) est un intervalle. Pour 0 ≤ x ≤ 1, f(0) ≤ f(x) ≤ f(1) car f est croissante. Cet intervalle contient f(0) = −1 et f(1) = 1 et il est contenu dans [−1, 1], donc f([0, 1]) = [−1, 1].
De même, f(−1) = −1 − 1 − 1 = −3 et f(2) = 8 + 2 − 1 = 9, donc f([−1, 2]) = [−3, 9].

**b)** x³ + x = 5 ⟺ x³ + x − 1 = 4 ⟺ f(x) = 4.
f est continue sur [1, 2] et 4 est compris entre f(1) = 1 et f(2) = 9 : l'équation possède au moins une solution β dans [1, 2]. Comme f(1) ≠ 4 et f(2) ≠ 4, on a 1 < β < 2.
f est strictement croissante sur ℝ, donc cette solution est unique. (Pour information, β ≈ 1.516.)

---

## Exercice 3 — Lecture graphique, équation α = 2 / (α² + 4), valeurs intermédiaires

### Partie A — Lecture graphique

La courbe 𝒞 ci-dessous (à rendre avec la copie) est celle d'une fonction f définie sur [−3, 4].

*Figure de l'annexe (pour l'enseignant ; l'expression n'est pas donnée à l'élève) : sur [−3, 1[, arc de parabole x ↦ x² − 1, du point (−3, 8) (plein) au point (1, 0) (creux), passant par (0, −1) ; sur [1, 4], segment x ↦ x − 3 du point (1, −2) (plein) au point (4, 1) (plein). Quadrillage d'unité 1.*

1. f est-elle continue en 0 ? en 1 ? Justifier graphiquement.
2. Déterminer f([−3, 0]) et f([1, 4]).
3. Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m dans [−3, 4].

### Partie B — Une équation

Soit h la fonction définie sur ℝ par h(x) = x³ + 4x − 2.

1. Montrer que h est strictement croissante sur ℝ.
2. a) Calculer h(0), h(1/2) et h(1).
   b) Montrer que l'équation h(x) = 0 admet une unique solution α dans ℝ, et que 0 < α < 1/2.
3. a) Montrer que α = 2 / (α² + 4).
   b) En déduire que 8/17 < α < 1/2, puis donner une valeur approchée de α à 0.03 près.
4. Déterminer le signe de h(x) suivant les valeurs de x, puis l'ensemble de définition de la fonction k : x ↦ √(h(x)). Justifier que k est continue sur cet ensemble.

### Partie C — Valeurs intermédiaires

Soit φ une fonction continue sur [0, 1]. Montrer qu'il existe un réel c de [0, 1] tel que

    φ(c) = (φ(0) + 2φ(1)) / 3

### Corrigé — Partie A

**1.** Au voisinage de 0, la courbe est tracée d'un seul trait et passe par (0, −1) : f est continue en 0.
En 1, f(1) = −2 (point plein), mais pour x < 1 proche de 1, f(x) est proche de 0 (point creux (1, 0)) : la courbe « saute » de 0 à −2. f n'est pas continue à gauche en 1, donc pas continue en 1. (Elle est continue à droite en 1.)

**2.** Sur [−3, 0], f décroît de 8 à −1 : f([−3, 0]) = [−1, 8]. Sur [1, 4], f croît de −2 à 1 : f([1, 4]) = [−2, 1].

**3.** On compte les points communs à 𝒞 et à la droite d'équation y = m. Sur [−3, 0], f prend une fois chaque valeur de [−1, 8] ; sur ]0, 1[, elle prend une fois chaque valeur de ]−1, 0[ ; sur [1, 4], elle prend une fois chaque valeur de [−2, 1].

- m > 8 : aucune solution ; m = 8 : une solution (x = −3).
- 1 < m < 8 : une solution (dans ]−3, 0[).
- m = 1 : deux solutions (une dans ]−3, 0[ et x = 4).
- 0 ≤ m < 1 : deux solutions (une dans ]−3, 0[, une dans [1, 4]).
- −1 < m < 0 : trois solutions (une dans ]−3, 0[, une dans ]0, 1[, une dans ]1, 4[).
- m = −1 : deux solutions (x = 0 et x = 2).
- −2 ≤ m < −1 : une solution (dans [1, 4]).
- m < −2 : aucune solution.

### Corrigé — Partie B

**1.** Soit a < b deux réels. b³ − a³ = (b − a)(a² + ab + b²) = (b − a)[(a + b/2)² + 3b²/4] > 0, car b − a > 0 et le crochet ne s'annule que si b = 0 et a = −b/2 = 0, ce qui est exclu (a < b). Donc a³ < b³ ; et 4a − 2 < 4b − 2. En additionnant : h(a) < h(b). h est strictement croissante sur ℝ.

**2. a)** h(0) = −2 ; h(1/2) = 1/8 + 2 − 2 = 1/8 ; h(1) = 1 + 4 − 2 = 3.

**b)** h est une fonction polynôme, donc continue sur [0, 1/2], et 0 est compris entre h(0) = −2 et h(1/2) = 1/8 : l'équation h(x) = 0 admet au moins une solution α dans [0, 1/2], et α ≠ 0, α ≠ 1/2 car h(0) ≠ 0 et h(1/2) ≠ 0. Comme h est strictement croissante sur ℝ, cette solution est unique dans ℝ. Donc 0 < α < 1/2.

**3. a)** h(α) = 0 ⟺ α³ + 4α = 2 ⟺ α(α² + 4) = 2 ⟺ α = 2 / (α² + 4) (car α² + 4 > 0).

**b)** 0 < α < 1/2, donc 0 < α² < 1/4 et 4 < α² + 4 < 17/4. La fonction inverse est décroissante sur ]0, +∞[, donc 4/17 < 1 / (α² + 4) < 1/4, puis 8/17 < 2 / (α² + 4) < 1/2, c'est-à-dire 8/17 < α < 1/2.
8/17 ≈ 0.4706 et 1/2 = 0.5 : l'amplitude de l'encadrement est 1/2 − 8/17 = 1/34 < 0.03. Une valeur approchée de α à 0.03 près est 0.47 (ou 0.5). (Pour information, α ≈ 0.4735.)

**4.** h est strictement croissante et h(α) = 0, donc h(x) < 0 pour x < α, h(α) = 0 et h(x) > 0 pour x > α.
k(x) existe ⟺ h(x) ≥ 0 ⟺ x ≥ α : D_k = [α, +∞[.
h est continue et positive sur [α, +∞[, donc k = √h est continue sur [α, +∞[.

### Corrigé — Partie C

Posons y = (φ(0) + 2φ(1)) / 3. On a y − φ(0) = 2(φ(1) − φ(0)) / 3 et φ(1) − y = (φ(1) − φ(0)) / 3 : ces deux nombres ont le même signe que φ(1) − φ(0). Donc y est compris entre φ(0) et φ(1).
φ est continue sur [0, 1] et y est compris entre φ(0) et φ(1) : d'après le théorème admis (image d'un intervalle par une fonction continue), l'équation φ(x) = y admet au moins une solution c dans [0, 1].
