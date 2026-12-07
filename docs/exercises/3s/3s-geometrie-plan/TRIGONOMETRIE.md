# 3ème année — Trigonométrie : formules et équations (M, SE, ST, SI)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Créneaux : `3s-si.trigonometrie`, `3s-st.formules-trigonometriques`, `3s-st.equations-trigonometriques`, `3s-m.trigonometrie`, `3s-se.trigonometrie` (SHARING.md T11, corrigé par A3 : les Sc. techniques résolvent cos(ax + b) = c et utilisent r cos(x − φ) ; l'Info demande tan et cos 2x = c). Les créneaux de chaque exercice sont dans son titre de section « Créneaux ».
- Programme 2006 : Maths p. 8–15, Sc. exp p. 16–22, Sc. techniques p. 23–27, Sc. info p. 28–34 (cosinus, sinus et tangente d'un réel, angles associés, formules d'addition et de duplication, équations cos x = a, sin x = a, tan x = a).
- Sources suivies (`docs/content/sources/`) : 3s-si TR (« devoir : f = 2cos²x − sin x + 1, factoriser en sin x, résoudre, domaine de √f » ; « hard : sin x = (√5 − 1)/4, cos 4x = sin x »), 3s-st FT (« basic : QCM sur les formules ; devoir : f = 1 + cos 2x + √3 sin 2x, r cos(2x − φ), cos(π/12) ; hard : linéarisation de cos⁴x et somme de quatre cos⁴ »), 3s-st ET (« résoudre dans ℝ puis dans … », produit de facteurs et tableau de signes), 3s-m tri, 3s-se tri.
- Outils autorisés : angles associés, formules d'addition et de duplication, équations cos x = cos a, sin x = sin a, tan x = tan a, trinôme du second degré. Pas de produit scalaire (il vient après la trigonométrie en Sc. techniques et en Info), pas de nombres complexes, pas de dérivées.
- Ordre en Sc. techniques : les Exercices 3, 4 et 5 (formules, sans équation) comptent pour « formules trigonométriques » ; les Exercices 1 et 2 (équations) pour « équations trigonométriques ».
- Notation : k désigne un entier relatif ; « résoudre dans I » signifie donner toutes les solutions appartenant à l'intervalle I.
- Les autres exercices des créneaux : `docs/exercises/3se/T2_CH03_TRIGONOMETRIE.md` (Exercice 3 « basic » du tronc commun ; Exercice 1 « devoir » ; Exercice 2 « hard », supplément M/SE).
- Toutes les valeurs sont vérifiées par `check_trigonometrie.py`.

---

## Exercice 1 — Une équation du second degré en sin x

Créneaux : 3s-si.trigonometrie, 3s-st.equations-trigonometriques, 3s-m.trigonometrie, 3s-se.trigonometrie (niveau « devoir »).

Pour tout réel x, on pose

    f(x) = 2cos²x − sin x − 1

1. a) Calculer f(0), f(π/6) et f(π/2).
   b) Montrer que pour tout réel x : f(x) = −2 sin²x − sin x + 1.
   c) En déduire que pour tout réel x : f(x) = (1 − 2 sin x)(1 + sin x).
2. a) Résoudre dans ℝ l'équation f(x) = 0.
   b) En déduire les solutions qui appartiennent à [0, 2π[ et les placer sur le cercle trigonométrique.
3. a) Montrer que pour tout réel x : f(x) = cos 2x − sin x.
   b) En écrivant sin x = cos(π/2 − x), retrouver les solutions de l'équation f(x) = 0 dans [0, 2π[.
4. a) Dresser, sur [0, 2π[, le tableau de signes de 1 − 2 sin x, de 1 + sin x, puis de f(x).
   b) En déduire l'ensemble des réels x de [0, 2π[ pour lesquels √(f(x)) est défini.

### Corrigé

**1. a)** f(0) = 2 × 1 − 0 − 1 = 1 ; f(π/6) = 2 × 3/4 − 1/2 − 1 = 0 ; f(π/2) = 0 − 1 − 1 = −2.

**b)** cos²x = 1 − sin²x, donc f(x) = 2 − 2 sin²x − sin x − 1 = −2 sin²x − sin x + 1.

**c)** (1 − 2 sin x)(1 + sin x) = 1 + sin x − 2 sin x − 2 sin²x = −2 sin²x − sin x + 1 = f(x).

**2. a)** f(x) = 0 ⟺ 1 − 2 sin x = 0 ou 1 + sin x = 0 ⟺ sin x = 1/2 ou sin x = −1.

- sin x = 1/2 = sin(π/6) ⟺ x = π/6 + 2kπ ou x = π − π/6 + 2kπ = 5π/6 + 2kπ ;
- sin x = −1 ⟺ x = −π/2 + 2kπ.

S = {π/6 + 2kπ, 5π/6 + 2kπ, −π/2 + 2kπ ; k ∈ ℤ}.

**b)** Dans [0, 2π[ : x = π/6, x = 5π/6 et x = 3π/2 (−π/2 + 2π). Sur le cercle : les deux points d'ordonnée 1/2 (à 30° et 150°) et le point le plus bas (0, −1).

**3. a)** cos 2x = 2cos²x − 1, donc f(x) = (2cos²x − 1) − sin x = cos 2x − sin x.

**b)** f(x) = 0 ⟺ cos 2x = cos(π/2 − x) ⟺ 2x = π/2 − x + 2kπ ou 2x = −(π/2 − x) + 2kπ ⟺ x = π/6 + 2kπ/3 ou x = −π/2 + 2kπ.
Dans [0, 2π[ : la première famille donne π/6 (k = 0), 5π/6 (k = 1) et 3π/2 (k = 2) ; la seconde donne 3π/2. On retrouve π/6, 5π/6 et 3π/2.

**4. a)**

- 1 + sin x ≥ 0 pour tout x, et 1 + sin x = 0 seulement pour x = 3π/2 dans [0, 2π[.
- 1 − 2 sin x ≥ 0 ⟺ sin x ≤ 1/2. Sur le cercle trigonométrique, les points d'ordonnée inférieure ou égale à 1/2 correspondent, dans [0, 2π[, à x ∈ [0, π/6] ∪ [5π/6, 2π[.

| x | 0 |  | π/6 |  | 5π/6 |  | 3π/2 |  | 2π |
|---|---|---|---|---|---|---|---|---|---|
| 1 − 2 sin x | | + | 0 | − | 0 | + | | + | |
| 1 + sin x | | + | | + | | + | 0 | + | |
| f(x) | | + | 0 | − | 0 | + | 0 | + | |

**b)** √(f(x)) est défini ⟺ f(x) ≥ 0 ⟺ x ∈ [0, π/6] ∪ [5π/6, 2π[ (le réel 3π/2, où f s'annule, est dans cet ensemble).

---

## Exercice 2 — cos 4x = sin x et la valeur exacte de sin(π/10)

Créneaux : 3s-si.trigonometrie, 3s-st.equations-trigonometriques, 3s-m.trigonometrie, 3s-se.trigonometrie (niveau « hard »).

1. a) Résoudre dans ℝ l'équation cos 4x = sin x (on pourra écrire sin x = cos(π/2 − x)).
   b) En déduire les solutions qui appartiennent à [0, π].
2. On pose s = sin(π/10).
   a) Justifier que cos(4π/10) = s.
   b) Montrer que pour tout réel x : cos 4x = 1 − 8 sin²x cos²x, puis cos 4x = 8 sin⁴x − 8 sin²x + 1.
   c) En déduire que 8s⁴ − 8s² − s + 1 = 0.
3. a) Vérifier que pour tout réel t : 8t⁴ − 8t² − t + 1 = (t − 1)(2t + 1)(4t² + 2t − 1).
   b) En déduire que s = (√5 − 1)/4.
   c) En déduire la valeur exacte de cos(π/5).

### Corrigé

**1. a)** cos a = cos b ⟺ a = b + 2kπ ou a = −b + 2kπ. Avec sin x = cos(π/2 − x) :

    cos 4x = cos(π/2 − x) ⟺ 4x = π/2 − x + 2kπ  ou  4x = −π/2 + x + 2kπ
                          ⟺ x = π/10 + 2kπ/5  ou  x = −π/6 + 2kπ/3   (k ∈ ℤ)

**b)** Première famille dans [0, π] : π/10 (k = 0), π/10 + 2π/5 = π/2 (k = 1), π/10 + 4π/5 = 9π/10 (k = 2) ; k = 3 donne 13π/10 > π.
Seconde famille : −π/6 + 2π/3 = π/2 (k = 1) ; k = 0 donne −π/6 < 0 et k = 2 donne 7π/6 > π.
Les solutions dans [0, π] sont π/10, π/2 et 9π/10.

**2. a)** π/10 est solution de cos 4x = sin x, donc cos(4π/10) = sin(π/10) = s. (Directement : 4π/10 = π/2 − π/10.)

**b)** cos 4x = cos(2 × 2x) = 1 − 2 sin²2x et sin 2x = 2 sin x cos x, donc cos 4x = 1 − 2 × 4 sin²x cos²x = 1 − 8 sin²x cos²x.
Avec cos²x = 1 − sin²x : cos 4x = 1 − 8 sin²x + 8 sin⁴x.

**c)** Pour x = π/10 : cos(4π/10) = 8s⁴ − 8s² + 1 et cos(4π/10) = s, donc 8s⁴ − 8s² + 1 = s, soit 8s⁴ − 8s² − s + 1 = 0.

**3. a)** (t − 1)(2t + 1) = 2t² − t − 1, puis

    (2t² − t − 1)(4t² + 2t − 1) = 8t⁴ + 4t³ − 2t² − 4t³ − 2t² + t − 4t² − 2t + 1 = 8t⁴ − 8t² − t + 1

**b)** D'après 2. c) et 3. a), s = 1 ou s = −1/2 ou 4s² + 2s − 1 = 0.
Comme 0 < π/10 < π/2, on a 0 < s < 1 : s ≠ 1 et s ≠ −1/2. Donc 4s² + 2s − 1 = 0. Δ = 4 + 16 = 20, les racines sont (−1 − √5)/4 < 0 et (−1 + √5)/4 > 0. Comme s > 0 : s = (√5 − 1)/4.

**c)** cos(π/5) = cos(2 × π/10) = 1 − 2s² = 1 − 2 × (6 − 2√5)/16 = 1 − (3 − √5)/4 = (1 + √5)/4.

---

## Exercice 3 — QCM et formules

Créneaux : 3s-st.formules-trigonometriques, 3s-si.trigonometrie (niveau « basic »).

### Partie A — QCM

Pour chaque question, une seule des trois réponses est exacte. Indiquer laquelle, en justifiant.

1. Pour tout réel x, sin 2x cos 3x − cos 2x sin 3x est égal à :
   a) sin 5x      b) −sin x      c) sin x
2. Pour tout réel x, cos(x + 7π/2) est égal à :
   a) sin x      b) −sin x      c) cos x
3. cos²(π/8) − sin²(π/8) est égal à :
   a) √2/2      b) 1      c) 1/2
4. Pour tout réel x, (sin x + cos x)² est égal à :
   a) 1      b) 1 + sin 2x      c) 1 + cos 2x

### Partie B

a est un réel de ]π/2, π[ tel que sin a = 3/5.

1. Calculer cos a et tan a.
2. Calculer sin 2a, cos 2a et tan 2a.
3. Calculer cos(a + π/3) et sin(a − π/4).

### Corrigé

**Partie A**

1. **b).** sin p cos q − cos p sin q = sin(p − q), donc l'expression vaut sin(2x − 3x) = sin(−x) = −sin x.
2. **a).** cos(x + 7π/2) = cos(x + 3π/2 + 2π) = cos(x + 3π/2) = cos x cos(3π/2) − sin x sin(3π/2) = 0 − sin x × (−1) = sin x.
3. **a).** cos²a − sin²a = cos 2a, donc l'expression vaut cos(π/4) = √2/2.
4. **b).** (sin x + cos x)² = sin²x + 2 sin x cos x + cos²x = 1 + sin 2x.

**Partie B**

**1.** cos²a = 1 − sin²a = 1 − 9/25 = 16/25. Comme a ∈ ]π/2, π[, cos a < 0, donc cos a = −4/5. tan a = sin a / cos a = (3/5)/(−4/5) = −3/4.

**2.** sin 2a = 2 sin a cos a = 2 × (3/5) × (−4/5) = −24/25.
cos 2a = 1 − 2 sin²a = 1 − 18/25 = 7/25.
tan 2a = sin 2a / cos 2a = (−24/25)/(7/25) = −24/7.

**3.** cos(a + π/3) = cos a cos(π/3) − sin a sin(π/3) = (−4/5)(1/2) − (3/5)(√3/2) = −(4 + 3√3)/10.
sin(a − π/4) = sin a cos(π/4) − cos a sin(π/4) = (√2/2)(3/5 + 4/5) = 7√2/10.

---

## Exercice 4 — 1 + cos 2x + √3 sin 2x et la valeur exacte de cos(π/12)

Créneaux : 3s-st.formules-trigonometriques, 3s-si.trigonometrie, 3s-m.trigonometrie, 3s-se.trigonometrie (niveau « devoir »).

Pour tout réel x, on pose

    f(x) = 1 + cos 2x + √3 sin 2x

1. Calculer f(0), f(π/6) et f(π/4).
2. a) Montrer que pour tout réel x : f(x) = 1 + 2cos(2x − π/3).
   b) En déduire que pour tout réel x : −1 ≤ f(x) ≤ 3. Vérifier que f(π/6) = 3 et que f(2π/3) = −1.
3. a) Montrer que pour tout réel x : f(x) = 2cos x (cos x + √3 sin x).
   b) Montrer que pour tout réel x : cos x + √3 sin x = 2cos(x − π/3). En déduire que f(x) = 4cos x cos(x − π/3).
4. a) Calculer f(π/12) de deux façons, à l'aide du 2. a) puis du 3. b).
   b) En déduire que cos(π/12) = (√6 + √2)/4.
   c) Retrouver ce résultat en écrivant π/12 = π/3 − π/4.

### Corrigé

**1.** f(0) = 1 + 1 + 0 = 2 ; f(π/6) = 1 + cos(π/3) + √3 sin(π/3) = 1 + 1/2 + 3/2 = 3 ; f(π/4) = 1 + cos(π/2) + √3 sin(π/2) = 1 + √3.

**2. a)** cos 2x + √3 sin 2x = 2((1/2) cos 2x + (√3/2) sin 2x) = 2(cos 2x cos(π/3) + sin 2x sin(π/3)) = 2cos(2x − π/3). Donc f(x) = 1 + 2cos(2x − π/3).

**b)** −1 ≤ cos(2x − π/3) ≤ 1, donc −2 ≤ 2cos(2x − π/3) ≤ 2 et −1 ≤ f(x) ≤ 3.
f(π/6) = 1 + 2cos(0) = 3 (on retrouve le 1.) et f(2π/3) = 1 + 2cos(4π/3 − π/3) = 1 + 2cos(π) = −1 : les bornes −1 et 3 sont atteintes.

**3. a)** 1 + cos 2x = 2cos²x et sin 2x = 2 sin x cos x, donc f(x) = 2cos²x + 2√3 sin x cos x = 2cos x (cos x + √3 sin x).

**b)** cos x + √3 sin x = 2((1/2) cos x + (√3/2) sin x) = 2(cos x cos(π/3) + sin x sin(π/3)) = 2cos(x − π/3). Donc f(x) = 2cos x × 2cos(x − π/3) = 4cos x cos(x − π/3).

**4. a)** D'après le 2. a) : f(π/12) = 1 + 2cos(π/6 − π/3) = 1 + 2cos(−π/6) = 1 + 2 × √3/2 = 1 + √3.
D'après le 3. b) : f(π/12) = 4cos(π/12) cos(π/12 − π/3) = 4cos(π/12) cos(−π/4) = 4 × (√2/2) cos(π/12) = 2√2 cos(π/12).

**b)** 2√2 cos(π/12) = 1 + √3, donc cos(π/12) = (1 + √3)/(2√2) = (√2 + √6)/4 (on multiplie haut et bas par √2).

**c)** cos(π/12) = cos(π/3 − π/4) = cos(π/3) cos(π/4) + sin(π/3) sin(π/4) = (1/2)(√2/2) + (√3/2)(√2/2) = (√2 + √6)/4.

---

## Exercice 5 — Linéarisation de cos⁴x et sin⁴x

Créneaux : 3s-st.formules-trigonometriques, 3s-si.trigonometrie, 3s-m.trigonometrie, 3s-se.trigonometrie (niveau « hard »).

1. a) Montrer que pour tout réel x :

       cos⁴x = 3/8 + (1/2) cos 2x + (1/8) cos 4x

   b) Montrer de même que pour tout réel x : sin⁴x = 3/8 − (1/2) cos 2x + (1/8) cos 4x.
   c) En déduire que pour tout réel x : cos⁴x + sin⁴x = 3/4 + (1/4) cos 4x et cos⁴x − sin⁴x = cos 2x.
   d) Vérifier directement la seconde égalité en factorisant cos⁴x − sin⁴x.
2. a) Calculer cos²(π/8), puis cos⁴(π/8). Vérifier le résultat à l'aide du 1. a).
   b) Montrer que cos(3π/8) = sin(π/8), cos(5π/8) = −sin(π/8) et cos(7π/8) = −cos(π/8).
   c) En déduire la valeur de S = cos⁴(π/8) + cos⁴(3π/8) + cos⁴(5π/8) + cos⁴(7π/8).
3. Montrer que pour tout réel x : 1/2 ≤ cos⁴x + sin⁴x ≤ 1.

### Corrigé

**1. a)** cos²x = (1 + cos 2x)/2, donc

    cos⁴x = (1 + cos 2x)²/4 = (1 + 2cos 2x + cos²2x)/4

et cos²2x = (1 + cos 4x)/2. Donc cos⁴x = (1 + 2cos 2x + 1/2 + (1/2) cos 4x)/4 = 3/8 + (1/2) cos 2x + (1/8) cos 4x.

**b)** sin²x = (1 − cos 2x)/2, donc sin⁴x = (1 − 2cos 2x + cos²2x)/4 = (3/2 − 2cos 2x + (1/2) cos 4x)/4 = 3/8 − (1/2) cos 2x + (1/8) cos 4x.

**c)** En additionnant : cos⁴x + sin⁴x = 3/4 + (1/4) cos 4x. En soustrayant : cos⁴x − sin⁴x = cos 2x.

**d)** cos⁴x − sin⁴x = (cos²x − sin²x)(cos²x + sin²x) = cos 2x × 1 = cos 2x.

**2. a)** cos²(π/8) = (1 + cos(π/4))/2 = (1 + √2/2)/2 = (2 + √2)/4. Donc cos⁴(π/8) = (2 + √2)²/16 = (6 + 4√2)/16 = (3 + 2√2)/8.
Avec le 1. a) : cos⁴(π/8) = 3/8 + (1/2) cos(π/4) + (1/8) cos(π/2) = 3/8 + √2/4 + 0 = (3 + 2√2)/8.

**b)** 3π/8 = π/2 − π/8, donc cos(3π/8) = sin(π/8). 5π/8 = π/2 + π/8, donc cos(5π/8) = −sin(π/8). 7π/8 = π − π/8, donc cos(7π/8) = −cos(π/8).

**c)** Les puissances quatrièmes effacent les signes : S = 2(cos⁴(π/8) + sin⁴(π/8)). D'après le 1. c) avec x = π/8 :

    cos⁴(π/8) + sin⁴(π/8) = 3/4 + (1/4) cos(π/2) = 3/4

donc S = 3/2.

**3.** cos⁴x + sin⁴x = 3/4 + (1/4) cos 4x et −1 ≤ cos 4x ≤ 1, donc 3/4 − 1/4 ≤ cos⁴x + sin⁴x ≤ 3/4 + 1/4, soit 1/2 ≤ cos⁴x + sin⁴x ≤ 1.
