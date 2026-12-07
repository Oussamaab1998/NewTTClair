# 3ème Sc. exp. — Tome 2, Chapitre 3 : Trigonométrie

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2006, p. 20 : cosinus, sinus et tangente d'un réel, coordonnées polaires, cosinus et sinus d'un angle orienté, formules d'addition et de multiplication par 2, équations et inéquations cos(ax + b) = c, sin(ax + b) = c, tan x = c (et avec ≤, ≥). Note du programme : on exploite la transformation de a cos x + b sin x en r cos(x − φ).
- Manuel CNP : angles associés (−x, π − x, π + x, π/2 − x), tan x = sin x / cos x, coordonnées polaires (r, θ) avec r > 0 et θ ∈ ]−π, π], u·v = ‖u‖ ‖v‖ cos(u, v), cos(a ± b), sin(a ± b), cos 2a, sin 2a, a cos x + b sin x = r cos(x − φ), sin a = sin b ⟺ a = b + 2kπ ou a = π − b + 2kπ, cos a = cos b ⟺ a = b + 2kπ ou a = −b + 2kπ, tan a = tan b ⟺ a = b + kπ.
- Notation : vec(ΩN) est le vecteur ΩN ; ΩN·ΩN' est un produit scalaire ; k désigne un entier relatif.
- Outils autorisés : chapitres 1 à 3 du tome 2 (produit scalaire, Al-Kashi, angles orientés, trigonométrie). Pas d'étude de fonctions (pas de dérivées), pas de nombres complexes.
- Créneaux (A5, D128) : `3s-se.trigonometrie` et `3s-m.trigonometrie` pour les trois exercices. L'Exercice 1 compte aussi pour `3s-st.equations-trigonometriques` (cos(ax + b) = c, tan x = c, inéquations et r cos(x − φ) sont demandés en Sc. techniques, A3) ; l'Exercice 3 (tronc commun) compte aussi pour `3s-st.equations-trigonometriques` et `3s-si.trigonometrie`. L'Exercice 2 (coordonnées polaires, produit scalaire) est le supplément M/SE.
- Niveaux (A5) : Exercice 1 « devoir » (gardé), Exercice 2 « hard » (nouveau : il remplace « la grande roue », un problème concret qu'aucun devoir ne pose), Exercice 3 « basic » (nouveau, tronc commun). Les autres exercices partagés (formules, équations, factorisation, cos 4x = sin x, linéarisation) sont dans `docs/exercises/3s/3s-geometrie-plan/TRIGONOMETRIE.md`.
- Sources suivies (`docs/content/sources/`) : 3s-se tri (cos 3x − cos 2x et cos(2π/5) par 4t² + 2t − 1, sg:241 ; a cos x + b sin x), 3s-m tri (r cos(x − φ) 7/10, coordonnées polaires 6/10, inéquation dans ]−π, π] 4/10), 3s-si TR (mesures principales de grandes fractions 13/17, angles associés 12/17, équations dans un intervalle 9/17, tan), 3s-st ET (« résoudre dans ℝ puis dans … »).
- Toutes les valeurs sont vérifiées par `check_t2_ch03.py` (identités testées sur de nombreux angles ; chaque ensemble de solutions est contrôlé sur une grille fine d'une période).

---

## Exercice 1 — Formules d'addition et de duplication, équations et inéquations

Le plan est muni d'un repère orthonormé direct (O, i, j) ; 𝒞 est le cercle trigonométrique de centre O.

1. a) Vérifier que π/12 = π/3 − π/4, puis calculer cos(π/12) et sin(π/12).
   b) En déduire cos(5π/12), sin(5π/12) et cos(11π/12).
   c) Montrer que tan(π/12) = 2 − √3.
2. a) Montrer que pour tout réel x :

       cos 3x = 4cos³x − 3cos x

   b) En déduire que le réel cos(π/9) est une solution de l'équation 8X³ − 6X − 1 = 0.
3. a) Résoudre dans ℝ l'équation cos(2x − π/3) = −√2/2. Placer sur 𝒞 les points images des solutions qui appartiennent à ]−π, π].
   b) Résoudre dans ]−π, π] l'inéquation sin(x + π/4) ≥ 1/2.
   c) Résoudre dans ]−π, π] l'équation tan x = −√3.
4. Pour tout réel x, on pose f(x) = √3 cos x − sin x.
   a) Montrer que pour tout réel x : f(x) = 2cos(x + π/6).
   b) Résoudre dans ℝ l'équation f(x) = √2. Vérifier, à l'aide du 1. a), que π/12 est une solution.
   c) Résoudre dans [0, 2π[ l'inéquation f(x) ≤ −1.

### Corrigé

**1. a)** π/3 − π/4 = 4π/12 − 3π/12 = π/12. Formules d'addition :

    cos(π/12) = cos(π/3)cos(π/4) + sin(π/3)sin(π/4) = (1/2)(√2/2) + (√3/2)(√2/2) = (√6 + √2)/4
    sin(π/12) = sin(π/3)cos(π/4) − cos(π/3)sin(π/4) = (√3/2)(√2/2) − (1/2)(√2/2) = (√6 − √2)/4

**b)** 5π/12 = π/2 − π/12, donc cos(5π/12) = sin(π/12) = (√6 − √2)/4 et sin(5π/12) = cos(π/12) = (√6 + √2)/4.
11π/12 = π − π/12, donc cos(11π/12) = −cos(π/12) = −(√6 + √2)/4.

**c)** tan(π/12) = sin(π/12) / cos(π/12) = (√6 − √2)/(√6 + √2). On multiplie numérateur et dénominateur par √6 − √2 :

    tan(π/12) = (√6 − √2)² / (6 − 2) = (6 − 2√12 + 2)/4 = (8 − 4√3)/4 = 2 − √3

**2. a)** Formule d'addition, puis formules de duplication cos 2x = 2cos²x − 1 et sin 2x = 2 sin x cos x :

    cos 3x = cos(2x + x) = cos 2x cos x − sin 2x sin x
           = (2cos²x − 1)cos x − 2 sin²x cos x
           = 2cos³x − cos x − 2(1 − cos²x)cos x
           = 4cos³x − 3cos x

**b)** Pour x = π/9 : cos(3 × π/9) = cos(π/3) = 1/2. Avec c = cos(π/9) : 4c³ − 3c = 1/2, soit 8c³ − 6c − 1 = 0.
Donc cos(π/9) est une solution de 8X³ − 6X − 1 = 0.

**3. a)** −√2/2 = cos(3π/4). Donc

    cos(2x − π/3) = cos(3π/4) ⟺ 2x − π/3 = 3π/4 + 2kπ  ou  2x − π/3 = −3π/4 + 2kπ
                              ⟺ x = 13π/24 + kπ  ou  x = −5π/24 + kπ   (k ∈ ℤ)

Dans ]−π, π] : 13π/24 (k = 0) et 13π/24 − π = −11π/24 (k = −1) ; −5π/24 (k = 0) et −5π/24 + π = 19π/24 (k = 1). Les autres valeurs de k donnent des réels hors de ]−π, π].
S = {−11π/24 ; −5π/24 ; 13π/24 ; 19π/24}.
Sur 𝒞 : quatre points. Les points associés à −11π/24 et 13π/24 sont diamétralement opposés (leurs mesures diffèrent de π), de même que ceux associés à −5π/24 et 19π/24 : les quatre points forment un rectangle inscrit dans 𝒞.

**b)** On pose X = x + π/4. Si x ∈ ]−π, π], alors X ∈ ]−3π/4, 5π/4], intervalle de longueur 2π.
Sur 𝒞, sin X ≥ 1/2 correspond à l'arc des points d'ordonnée au moins 1/2, entre les points associés à π/6 et 5π/6. Dans ]−3π/4, 5π/4], cela donne X ∈ [π/6, 5π/6].
Donc π/6 ≤ x + π/4 ≤ 5π/6 ⟺ −π/12 ≤ x ≤ 7π/12.
S = [−π/12, 7π/12].

**c)** −√3 = tan(−π/3). tan x = tan(−π/3) ⟺ x = −π/3 + kπ (k ∈ ℤ). Ces réels vérifient bien cos x ≠ 0.
Dans ]−π, π] : x = −π/3 (k = 0) et x = 2π/3 (k = 1).
S = {−π/3 ; 2π/3}.

**4. a)** cos(π/6) = √3/2 et sin(π/6) = 1/2, donc

    2cos(x + π/6) = 2(cos x cos(π/6) − sin x sin(π/6)) = √3 cos x − sin x = f(x)

**b)** f(x) = √2 ⟺ cos(x + π/6) = √2/2 = cos(π/4)

    ⟺ x + π/6 = π/4 + 2kπ  ou  x + π/6 = −π/4 + 2kπ
    ⟺ x = π/12 + 2kπ  ou  x = −5π/12 + 2kπ   (k ∈ ℤ)

Vérification avec le 1. a) :

    f(π/12) = √3 (√6 + √2)/4 − (√6 − √2)/4 = (3√2 + √6 − √6 + √2)/4 = 4√2/4 = √2

**c)** f(x) ≤ −1 ⟺ cos(x + π/6) ≤ −1/2. On pose X = x + π/6 : si x ∈ [0, 2π[, alors X ∈ [π/6, 13π/6[.
Sur 𝒞, cos X ≤ −1/2 correspond à l'arc des points d'abscisse au plus −1/2, entre les points associés à 2π/3 et 4π/3. Dans [π/6, 13π/6[, cela donne X ∈ [2π/3, 4π/3].
Donc 2π/3 ≤ x + π/6 ≤ 4π/3 ⟺ π/2 ≤ x ≤ 7π/6.
S = [π/2, 7π/6].

---

## Exercice 2 — sin 3x = sin 2x, cos(π/5) et le pentagone régulier

1. a) Montrer que pour tout réel x :

       sin 3x = 3 sin x − 4 sin³x

   b) En déduire que pour tout réel x :

       sin 3x − sin 2x = sin x (4cos²x − 2cos x − 1)

2. a) Résoudre dans ℝ l'équation sin 3x = sin 2x.
   b) Vérifier que π/5 en est une solution. En déduire que cos(π/5) est une solution de l'équation 4t² − 2t − 1 = 0.
   c) En déduire que cos(π/5) = (1 + √5)/4.
   d) Calculer cos(2π/5), puis cos(3π/5) et cos(4π/5).
3. a) Résoudre dans ]−π, π] l'inéquation 4cos²x − 2cos x − 1 ≤ 0.
   b) En déduire l'ensemble des réels x de [0, π] tels que sin 3x ≤ sin 2x.
4. Le plan est muni d'un repère orthonormé direct (O, i, j). Pour k ∈ {0, 1, 2, 3, 4}, on note A_k le point de coordonnées polaires (1, 2kπ/5).
   a) Donner les coordonnées cartésiennes de A₀ et de A₁.
   b) Calculer le produit scalaire OA₀·OA₁, puis montrer que A₀A₁² = (5 − √5)/2.
   c) Calculer de même A₀A₂².
   d) Montrer que A₀A₂ / A₀A₁ = (1 + √5)/2.

### Corrigé

**1. a)** sin 3x = sin(2x + x) = sin 2x cos x + cos 2x sin x = 2 sin x cos²x + (1 − 2 sin²x) sin x.
Avec cos²x = 1 − sin²x : sin 3x = 2 sin x − 2 sin³x + sin x − 2 sin³x = 3 sin x − 4 sin³x.

**b)** sin 3x = sin x (3 − 4 sin²x) = sin x (3 − 4 + 4cos²x) = sin x (4cos²x − 1), et sin 2x = 2 sin x cos x. Donc

    sin 3x − sin 2x = sin x (4cos²x − 1 − 2cos x) = sin x (4cos²x − 2cos x − 1)

**2. a)** sin a = sin b ⟺ a = b + 2kπ ou a = π − b + 2kπ (k ∈ ℤ). Donc

    sin 3x = sin 2x ⟺ 3x = 2x + 2kπ  ou  3x = π − 2x + 2kπ ⟺ x = 2kπ  ou  x = π/5 + 2kπ/5   (k ∈ ℤ)

**b)** π/5 s'obtient avec k = 0 dans la seconde famille : sin(3π/5) = sin(2π/5). D'après le 1. b) :

    0 = sin(3π/5) − sin(2π/5) = sin(π/5) (4cos²(π/5) − 2cos(π/5) − 1)

Comme 0 < π/5 < π, sin(π/5) ≠ 0, donc 4cos²(π/5) − 2cos(π/5) − 1 = 0 : cos(π/5) est solution de 4t² − 2t − 1 = 0.

**c)** Δ = 4 + 16 = 20 = (2√5)², les solutions sont t = (2 ± 2√5)/8 = (1 ± √5)/4. Comme 0 < π/5 < π/2, cos(π/5) > 0 ; or (1 − √5)/4 < 0. Donc cos(π/5) = (1 + √5)/4.

**d)** cos²(π/5) = (1 + 2√5 + 5)/16 = (3 + √5)/8, donc cos(2π/5) = 2cos²(π/5) − 1 = (3 + √5)/4 − 1 = (√5 − 1)/4.
cos(3π/5) = cos(π − 2π/5) = −cos(2π/5) = (1 − √5)/4 et cos(4π/5) = cos(π − π/5) = −cos(π/5) = −(1 + √5)/4.

**3. a)** Le trinôme 4t² − 2t − 1 a pour racines (1 − √5)/4 et (1 + √5)/4 (question 2. c)) ; il est négatif ou nul entre ses racines. Avec t = cos x :

    4cos²x − 2cos x − 1 ≤ 0 ⟺ (1 − √5)/4 ≤ cos x ≤ (1 + √5)/4 ⟺ cos(3π/5) ≤ cos x ≤ cos(π/5)

Sur [0, π], la fonction cosinus est strictement décroissante : la condition s'écrit π/5 ≤ x ≤ 3π/5. Sur [−π, 0], cos(−x) = cos x donne −3π/5 ≤ x ≤ −π/5. Donc

    S = [−3π/5, −π/5] ∪ [π/5, 3π/5]

**b)** Pour x ∈ [0, π], sin x ≥ 0 et, d'après le 1. b), sin 3x − sin 2x = sin x (4cos²x − 2cos x − 1).

- Pour x = 0 et x = π : sin x = 0, donc sin 3x = sin 2x : 0 et π conviennent.
- Pour x ∈ ]0, π[ : sin x > 0, donc sin 3x ≤ sin 2x ⟺ 4cos²x − 2cos x − 1 ≤ 0 ⟺ x ∈ [π/5, 3π/5] (question 3. a)).

L'ensemble cherché est {0} ∪ [π/5, 3π/5] ∪ {π}.

**4. a)** Un point de coordonnées polaires (r, θ) a pour coordonnées cartésiennes (r cos θ, r sin θ). Donc A₀(1, 0) et A₁(cos(2π/5), sin(2π/5)) = ((√5 − 1)/4, sin(2π/5)).

**b)** OA₀·OA₁ = OA₀ × OA₁ × cos(vec(OA₀), vec(OA₁)) = 1 × 1 × cos(2π/5) = (√5 − 1)/4. Par Al-Kashi :

    A₀A₁² = OA₀² + OA₁² − 2 OA₀·OA₁ = 2 − (√5 − 1)/2 = (5 − √5)/2

**c)** (vec(OA₀), vec(OA₂)) ≡ 4π/5 [2π], donc OA₀·OA₂ = cos(4π/5) = −(1 + √5)/4 et

    A₀A₂² = 2 + (1 + √5)/2 = (5 + √5)/2

**d)** (A₀A₂ / A₀A₁)² = (5 + √5)/(5 − √5) = (5 + √5)²/(25 − 5) = (30 + 10√5)/20 = (3 + √5)/2.
Or ((1 + √5)/2)² = (6 + 2√5)/4 = (3 + √5)/2. Les deux nombres A₀A₂ / A₀A₁ et (1 + √5)/2 sont positifs et ont le même carré, donc A₀A₂ / A₀A₁ = (1 + √5)/2 (le « nombre d'or »).

---

## Exercice 3 — Mesures principales, angles associés, équations simples

Le plan est muni d'un repère orthonormé direct (O, i, j) ; 𝒞 est le cercle trigonométrique.

1. Déterminer la mesure principale de chacun des réels suivants, puis placer sur 𝒞 les points qui leur sont associés :

       47π/6      −22π/3      1001π/4

2. Simplifier, pour tout réel x (et, pour B, pour tout x tel que cos x ≠ 0) :

       A(x) = cos(π − x) + sin(π/2 + x) + cos(3π + x) − sin(5π/2 − x)
       B(x) = sin(−x) + sin(π − x) + tan(π + x) × cos x

3. a) Montrer que cos(7π/12) = −cos(5π/12) et cos(11π/12) = −cos(π/12).
   b) Montrer que cos(5π/12) = sin(π/12).
   c) En déduire la valeur de S = cos²(π/12) + cos²(5π/12) + cos²(7π/12) + cos²(11π/12).
4. Résoudre :
   a) 2cos x + 1 = 0, dans [0, 2π[ ;
   b) 2 sin x − √3 = 0, dans ]−π, π] ;
   c) tan x = −1, dans ]−π, π] ;
   d) 2cos 2x = √2, dans ℝ, puis dans [0, π].

### Corrigé

**1.**

- 47π/6 = −π/6 + 8π (47 = −1 + 48) : mesure principale −π/6 ;
- −22π/3 = 2π/3 − 8π (−22 = 2 − 24) : mesure principale 2π/3 ;
- 1001π/4 = π/4 + 250π (1001 = 1 + 1000, et 250π = 125 × 2π) : mesure principale π/4.

Sur 𝒞 : les points associés sont à −30°, 120° et 45° (dans le sens direct à partir de i).

**2.** Angles associés : cos(π − x) = −cos x ; sin(π/2 + x) = cos x ; cos(3π + x) = cos(π + x) = −cos x ; sin(5π/2 − x) = sin(π/2 − x) = cos x. Donc

    A(x) = −cos x + cos x − cos x − cos x = −2cos x

sin(−x) = −sin x ; sin(π − x) = sin x ; tan(π + x) = tan x, et tan x × cos x = sin x. Donc

    B(x) = −sin x + sin x + sin x = sin x

**3. a)** 7π/12 = π − 5π/12, donc cos(7π/12) = −cos(5π/12) ; 11π/12 = π − π/12, donc cos(11π/12) = −cos(π/12).

**b)** 5π/12 = π/2 − π/12, donc cos(5π/12) = sin(π/12).

**c)** D'après le a), cos²(7π/12) = cos²(5π/12) et cos²(11π/12) = cos²(π/12). Donc

    S = 2(cos²(π/12) + cos²(5π/12)) = 2(cos²(π/12) + sin²(π/12)) = 2 × 1 = 2

**4. a)** cos x = −1/2 = cos(2π/3) ⟺ x = 2π/3 + 2kπ ou x = −2π/3 + 2kπ. Dans [0, 2π[ : x = 2π/3 ou x = 4π/3.

**b)** sin x = √3/2 = sin(π/3) ⟺ x = π/3 + 2kπ ou x = 2π/3 + 2kπ. Dans ]−π, π] : x = π/3 ou x = 2π/3.

**c)** tan x = −1 = tan(−π/4) ⟺ x = −π/4 + kπ. Dans ]−π, π] : x = −π/4 ou x = 3π/4.

**d)** cos 2x = √2/2 = cos(π/4) ⟺ 2x = π/4 + 2kπ ou 2x = −π/4 + 2kπ ⟺ x = π/8 + kπ ou x = −π/8 + kπ (k ∈ ℤ).
Dans [0, π] : x = π/8 (k = 0) ou x = 7π/8 (−π/8 + π).
