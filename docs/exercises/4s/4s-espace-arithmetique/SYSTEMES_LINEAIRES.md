# 4ème année (Bac) Sciences de l'informatique — Systèmes d'équations linéaires (matrices)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Slots : `4s-si.systemes-lineaires` (chapitre propre à l'Info, thème OWN de `docs/content/SHARING.md`).
  - Exercice 1 (basic) ; Exercice 2 (devoir) ; l'exercice « hard » est le bac Info 2025 principale, exercice 3 (`BAC_ESPACE_ARITHMETIQUE.md`, exercice B9).
- Programme 2006 : 4ème Sc. info p. 64–70 (matrices jusqu'à l'ordre 3, déterminant, matrice inverse, écriture matricielle d'un système).
- Sources suivies : `docs/content/sources/4s-si.md`, bloc `systemes-lineaires` (déterminant 3×3 et inversibilité ; une relation du type A² + αA = βI₃ ou A × B = kI₃ donne A⁻¹ ; AX = B ⟹ X = A⁻¹B ; un paramètre dans la matrice ; un problème qui se traduit par un système, par exemple trouver a, b, c d'une fonction à partir de points de sa courbe). Correctif A3 : les matrices sont dans 5 des 7 sujets de bac récents, par exemple M² − 5M + 6I.
- Outils autorisés : produit de matrices, déterminant d'une matrice d'ordre 2 ou 3, matrice inverse, écriture matricielle AX = B. Pas de méthode de Cramer (une seule série la cite), pas de matrice associée à un graphe (partie supprimée du programme).
- Notation : I₂, I₃ matrices identité ; O matrice nulle ; A⁻¹ ; det(A).
- Toutes les valeurs sont vérifiées par `check_systemes_lineaires.py` (fractions exactes).

---

## Exercice 1 — Inverse par une relation M² − 5M + 6I₃ = O

1. On considère la matrice N = ( 3 1 ; 5 2 ) (lignes séparées par « ; »).
   a) Calculer det(N) et en déduire que N est inversible.
   b) Déterminer N⁻¹.
   c) En déduire la solution du système { 3x + y = 4 ; 5x + 2y = 7 }.
2. On considère la matrice

       M = (  0  1  1 )
           ( −3  4  1 )
           ( −3  1  4 )

   a) Calculer det(M). M est-elle inversible ?
   b) Calculer M².
   c) Vérifier que M² − 5M + 6I₃ = O.
   d) En déduire que M × (5I₃ − M) = 6I₃, puis donner M⁻¹.
   e) Exprimer M³ en fonction de M et de I₃.
3. On considère le système (S) : { y + z = 1 ; −3x + 4y + z = 4 ; −3x + y + 4z = −5 }.
   a) Écrire (S) sous la forme MX = B, en précisant X et B.
   b) Résoudre (S).

### Corrigé

**1. a)** det(N) = 3 × 2 − 1 × 5 = 1 ≠ 0, donc N est inversible.

**b)** N⁻¹ = (1/det N) × ( 2 −1 ; −5 3 ) = ( 2 −1 ; −5 3 ). (Vérification : N × N⁻¹ = ( 6 − 5  −3 + 3 ; 10 − 10  −5 + 6 ) = I₂.)

**c)** Le système s'écrit N (x ; y) = (4 ; 7), donc (x ; y) = N⁻¹ (4 ; 7) = (8 − 7 ; −20 + 21) = (1 ; 1). Solution : x = 1, y = 1.

**2. a)** En développant suivant la première ligne :
det(M) = 0 × (16 − 1) − 1 × (−12 + 3) + 1 × (−3 + 12) = 0 + 9 + 9 = 18 ≠ 0. M est inversible.

**b)**

    M² = (  −6   5   5 )
         ( −15  14   5 )
         ( −15   5  14 )

(par exemple, 1ʳᵉ ligne : 0×0 + 1×(−3) + 1×(−3) = −6 ; 0×1 + 1×4 + 1×1 = 5 ; 0×1 + 1×1 + 1×4 = 5.)

**c)** 5M = ( 0 5 5 ; −15 20 5 ; −15 5 20 ) et 6I₃ = ( 6 0 0 ; 0 6 0 ; 0 0 6 ).
M² − 5M + 6I₃ = ( −6 − 0 + 6  5 − 5  5 − 5 ; −15 + 15  14 − 20 + 6  5 − 5 ; −15 + 15  5 − 5  14 − 20 + 6 ) = O.

**d)** M² − 5M = −6I₃, donc 5M − M² = 6I₃, soit M × (5I₃ − M) = 6I₃ et M × [⅙(5I₃ − M)] = I₃.

    M⁻¹ = ⅙ (5I₃ − M) = ⅙ ( 5 −1 −1 )
                           ( 3  1 −1 )
                           ( 3 −1  1 )

**e)** M² = 5M − 6I₃, donc M³ = M × M² = 5M² − 6M = 5(5M − 6I₃) − 6M = 19M − 30I₃.

**3. a)** (S) ⟺ MX = B avec X = (x ; y ; z) et B = (1 ; 4 ; −5).

**b)** M est inversible, donc X = M⁻¹B = ⅙ (5 − 4 + 5 ; 3 + 4 + 5 ; 3 − 4 − 5) = ⅙ (6 ; 12 ; −6) = (1 ; 2 ; −1).
La solution de (S) est (x, y, z) = (1, 2, −1). (Vérification : 2 − 1 = 1 ; −3 + 8 − 1 = 4 ; −3 + 2 − 4 = −5.)

---

## Exercice 2 — Matrice à paramètre, puis une parabole par trois points

Pour tout réel α, on considère la matrice

    A_α = ( 1  1  1 )
          ( 4  2  1 )
          ( α  3  1 )

1. a) Montrer que det(A_α) = 7 − α.
   b) Pour quelles valeurs de α la matrice A_α est-elle inversible ?
2. Dans la suite, α = 9 et on note A = A₉. Soit

       B = (  1  −2   1 )
           ( −5   8  −3 )
           (  6  −6   2 )

   a) Calculer A × B.
   b) En déduire que A est inversible et déterminer A⁻¹.
3. Dans un repère du plan, on considère la courbe 𝒞 d'une fonction f définie sur ℝ par f(x) = ax² + bx + c, où a, b et c sont des réels. On sait que 𝒞 passe par les points E(1, 2), F(2, 3) et G(3, 6).
   a) Montrer que (a, b, c) est solution du système (S) : { a + b + c = 2 ; 4a + 2b + c = 3 ; 9a + 3b + c = 6 }.
   b) Écrire (S) sous forme matricielle et résoudre (S).
   c) En déduire l'expression de f(x), puis calculer f(4).

### Corrigé

**1. a)** En développant suivant la première ligne :
det(A_α) = 1 × (2 × 1 − 1 × 3) − 1 × (4 × 1 − 1 × α) + 1 × (4 × 3 − 2 × α) = −1 − 4 + α + 12 − 2α = 7 − α.

**b)** A_α est inversible ⟺ det(A_α) ≠ 0 ⟺ α ≠ 7.

**2. a)** Par exemple, 1ʳᵉ ligne de A × B : 1 − 5 + 6 = 2 ; −2 + 8 − 6 = 0 ; 1 − 3 + 2 = 0. On trouve

    A × B = ( 2 0 0 )
            ( 0 2 0 ) = 2I₃
            ( 0 0 2 )

**b)** A × (½B) = I₃ (et det(A) = 7 − 9 = −2 ≠ 0), donc A est inversible et

    A⁻¹ = ½ B = (  1/2  −1    1/2 )
                ( −5/2   4   −3/2 )
                (  3    −3    1   )

**3. a)** E ∈ 𝒞 ⟺ f(1) = 2 ⟺ a + b + c = 2 ; F ∈ 𝒞 ⟺ f(2) = 3 ⟺ 4a + 2b + c = 3 ; G ∈ 𝒞 ⟺ f(3) = 6 ⟺ 9a + 3b + c = 6.

**b)** (S) ⟺ A × (a ; b ; c) = (2 ; 3 ; 6), avec A = A₉ (lignes (1, 1, 1), (4, 2, 1), (9, 3, 1)).
(a ; b ; c) = A⁻¹ (2 ; 3 ; 6) = ½ (2 − 6 + 6 ; −10 + 24 − 18 ; 12 − 18 + 12) = ½ (2 ; −4 ; 6) = (1 ; −2 ; 3).

**c)** f(x) = x² − 2x + 3, et f(4) = 16 − 8 + 3 = 11.
