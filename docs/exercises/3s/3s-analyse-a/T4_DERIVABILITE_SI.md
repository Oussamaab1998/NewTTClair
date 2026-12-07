# 3ème Sc. info — Dérivabilité : exercice difficile

- reviewed: false (à faire relire par un professeur de mathématiques)
- Fichier A4 (D128, unité `3s-analyse-a`, 2026-12-07). Case : `3s-si.derivabilite`.
- Programme 2006 : Sc. info p. 30 (dérivabilité en un point, à droite, à gauche ; tangente, demi-tangente ; interprétation graphique).
- Les exercices de base et de devoir de cette case sont partagés avec Maths et Sc. exp : `docs/exercises/3se/T1_CH05_NOMBRE_DERIVE.md`, exercices 3 (lecture graphique) et 4 (raccord).
- Sources suivies (`docs/content/sources/3s-si.md` DE et LC) : fonction formée d'un quotient et d'une racine carrée recollés en un point, limites, continuité, dérivabilité des deux côtés, demi-tangentes (DE « difficile » ; 6/9) ; asymptote oblique avec a, b, c trouvés par identification (LC 8/15) ; f(x)/x et branche parabolique (LC 3/15, 2025-26). Énoncé et nombres propres. Pas d'approximation affine (A3).
- Outils autorisés : limites, continuité, nombre dérivé par la définition (la fonction dérivée vient au chapitre suivant).
- Toutes les valeurs sont vérifiées par `check_t4_derivabilite_si.py`.

---

## Exercice 1 — Une fonction recollée en 0

Soit f la fonction définie sur ℝ par

    f(x) = √(4 − 2x)              si x < 0
    f(x) = (x² + 2) / (x + 1)     si x ≥ 0

On note 𝒞 sa courbe dans un repère orthonormé.

1. Montrer que f est continue en 0.
2. a) Montrer que pour tout x > 0 : (f(x) − f(0)) / x = (x − 2) / (x + 1). En déduire que f est dérivable à droite en 0 et calculer f′_d(0).
   b) Montrer que pour tout x < 0 : (f(x) − f(0)) / x = −2 / (√(4 − 2x) + 2). En déduire que f est dérivable à gauche en 0 et calculer f′_g(0).
   c) f est-elle dérivable en 0 ? Interpréter graphiquement et donner des équations des demi-tangentes à 𝒞 au point d'abscisse 0.
3. a) Déterminer les réels a, b et c tels que pour tout x ≥ 0 : f(x) = ax + b + c / (x + 1).
   b) Calculer lim(x→+∞) f(x). Montrer que la droite D : y = x − 1 est une asymptote à 𝒞 au voisinage de +∞ et préciser la position de 𝒞 par rapport à D sur [0, +∞[.
4. a) Calculer lim(x→−∞) f(x) et lim(x→−∞) f(x)/x.
   b) Interpréter graphiquement.
5. a) Montrer, en revenant à la définition, que f est dérivable en 1 et que f′(1) = 1/4.
   b) Donner une équation de la tangente à 𝒞 au point d'abscisse 1.

### Corrigé

**1.** f(0) = 2/1 = 2. Pour x ≥ 0, f coïncide avec la fonction rationnelle x ↦ (x² + 2)/(x + 1), définie et continue en 0 : f est continue à droite en 0. Pour x < 0, f coïncide avec x ↦ √(4 − 2x), continue en 0 (4 − 2x > 0 au voisinage de 0) : lim(x→0⁻) f(x) = √4 = 2 = f(0).
f est continue en 0.

**2. a)** Pour x > 0 :

    (f(x) − 2) / x = ((x² + 2 − 2x − 2) / (x + 1)) / x = (x² − 2x) / (x(x + 1)) = (x − 2) / (x + 1)

qui tend vers −2/1 = −2 quand x tend vers 0. f est dérivable à droite en 0 et f′_d(0) = −2.

**b)** Pour x < 0, avec la quantité conjuguée (√(4 − 2x) + 2 > 0) :

    (√(4 − 2x) − 2) / x = (4 − 2x − 4) / (x(√(4 − 2x) + 2)) = −2 / (√(4 − 2x) + 2)

qui tend vers −2/(2 + 2) = −1/2. f est dérivable à gauche en 0 et f′_g(0) = −1/2.

**c)** f′_d(0) = −2 ≠ −1/2 = f′_g(0) : f n'est pas dérivable en 0. Le point A(0, 2) est un point anguleux de 𝒞, avec deux demi-tangentes :

- à droite : y = −2x + 2, pour x ≥ 0 ;
- à gauche : y = −x/2 + 2, pour x ≤ 0.

**3. a)** ax + b + c/(x + 1) = (ax² + (a + b)x + b + c)/(x + 1). Par identification avec x² + 2 : a = 1, a + b = 0 donc b = −1, b + c = 2 donc c = 3.
Pour tout x ≥ 0 : f(x) = x − 1 + 3/(x + 1).

**b)** lim(x→+∞) (x − 1) = +∞ et lim(x→+∞) 3/(x + 1) = 0, donc lim(x→+∞) f(x) = +∞.
f(x) − (x − 1) = 3/(x + 1), qui tend vers 0 quand x tend vers +∞ : D est une asymptote oblique à 𝒞 au voisinage de +∞.
Pour x ≥ 0, 3/(x + 1) > 0 : 𝒞 est au-dessus de D sur [0, +∞[.

**4. a)** lim(x→−∞) (4 − 2x) = +∞, donc lim(x→−∞) f(x) = +∞.
Pour x < 0 : 4 − 2x = x²(4/x² − 2/x) et √(x²) = −x, donc f(x)/x = −x√(4/x² − 2/x)/x = −√(4/x² − 2/x). Quand x tend vers −∞, 4/x² − 2/x tend vers 0, donc lim(x→−∞) f(x)/x = 0.

**b)** f(x) tend vers +∞ et f(x)/x tend vers 0 quand x tend vers −∞ : 𝒞 admet au voisinage de −∞ une branche parabolique de direction celle de l'axe des abscisses.

**5. a)** f(1) = 3/2. Pour h ≠ 0 avec 1 + h ≥ 0 :

    f(1 + h) − 3/2 = ((1 + h)² + 2)/(2 + h) − 3/2 = (2h² + 4h + 6 − 6 − 3h) / (2(2 + h)) = (2h² + h) / (2(2 + h))

donc (f(1 + h) − f(1))/h = (2h + 1)/(2(2 + h)), qui tend vers 1/4 quand h tend vers 0. f est dérivable en 1 et f′(1) = 1/4.

**b)** y = (1/4)(x − 1) + 3/2, soit y = x/4 + 5/4.
