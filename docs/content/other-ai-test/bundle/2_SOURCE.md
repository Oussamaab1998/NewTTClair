# 2. The exercise to build: its statement, our corrigé, its check script, its gap-map rows

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md (chapter header) =====
# 3ème Sc. exp. — Tome 1, Chapitre 6 : Fonction dérivée

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé ; c'est l'exercice de l'app `3s-se-fonction-derivee-ex1`) ; exercice 2 = basic (raccourci en A5 : les questions de niveau devoir sur la porte ont été retirées, car aucune histoire de ce type n'est dans les devoirs) ; exercice 3 = devoir (nouveau : fonction rationnelle, tangentes parallèles) ; exercice 4 = hard (nouveau : une courbe et la courbe de sa dérivée).
- Chapitres (slots) : 3ème Maths et Sc. exp. `fonction-derivee` (exercices 1 à 4) ; l'exercice 3 sert aussi en Sc. techniques `derivabilite` et en Sc. de l'informatique `fonctions-derivees` (même programme sur ce point : dérivée d'un quotient, signe de f', tangentes).
- Sources suivies : `docs/content/sources/3s-se.md` et `3s-m.md`, chapitre fd (types : dérivées et tableau d'une rationnelle, paramètres lus sur la courbe, deux courbes f et f') ; `3s-st.md` DE et `3s-si.md` FD pour l'exercice 3.
- Programme 2006, p. 17-18 : dérivabilité sur un intervalle, fonction dérivée, dérivées des fonctions usuelles, opérations sur les fonctions dérivées, lien entre le signe de la dérivée et le sens de variation (théorème admis), extrema locaux, problèmes d'optimisation.
- Manuel CNP : (f + g)', (fg)', (1/f)', (g/f)', (fᵏ)' = k f' fᵏ⁻¹, (1/fᵏ)' = −k f' / fᵏ⁺¹, (√f)' = f' / (2√f) pour f > 0 ; dérivée de x ↦ f(αx + β) (admis) ; signe de f' et sens de variation (théorème admis, manuel p. 106 : f' ≥ 0 sur I ⟺ f croissante sur I ; f' = 0 sur I ⟺ f constante sur I). On en déduit : si f' ≥ 0 sur I et ne s'annule qu'en des points isolés, f est strictement croissante sur I (sinon f serait constante sur un intervalle [x₁, x₂] avec x₁ < x₂, et f' y serait nulle) ; de même pour f' ≤ 0 et « strictement décroissante » ; si f admet un extremum local en a, alors f'(a) = 0 ; si f' s'annule en a en changeant de signe, f admet un extremum local en a ; tableau de variation.
- Outils autorisés : chapitres 1 à 6 (continuité et théorème f(x) = k, limites, asymptotes, nombre dérivé, tangente, approximation affine). Pas d'éléments de symétrie de courbe (chapitre 7), pas de fonctions trigonométriques (chapitre 8).
- Toutes les valeurs sont vérifiées par `check_t1_ch06.py` (calcul exact en fractions ; dérivées contrôlées aussi numériquement).

===== FILE: docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md#exercice-3 =====
## Exercice 3 — Fonction rationnelle : dérivée, tableau de variation, tangentes parallèles

Soit f la fonction définie par

    f(x) = (x² + 3) / (x − 1)

On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).

1. a) Déterminer l'ensemble de définition D_f de f.
   b) Calculer les limites de f en −∞, en +∞, à gauche en 1 et à droite en 1.
2. a) Montrer que pour tout x de D_f : f'(x) = (x − 3)(x + 1) / (x − 1)².
   b) Dresser le tableau de variation de f et préciser ses extrema locaux.
3. a) Donner une équation de la tangente T à 𝒞 au point A d'abscisse 0.
   b) Montrer que 𝒞 admet exactement un autre point B en lequel la tangente T' est parallèle à T. Donner une équation de T'.
   c) Préciser les points de 𝒞 en lesquels la tangente est parallèle à l'axe des abscisses.
4. a) Déduire du tableau de variation que pour tout réel x > 1 : f(x) ≥ 6.
   b) En déduire que pour tout réel x > 1 : x² + 3 ≥ 6(x − 1). Retrouver ce résultat directement.

### Corrigé

**1. a)** f(x) existe si et seulement si x − 1 ≠ 0. Donc D_f = ℝ ∖ {1} = ]−∞, 1[ ∪ ]1, +∞[.

**b)** En −∞ et en +∞, la limite d'une fonction rationnelle est celle du quotient de ses termes de plus haut degré : x²/x = x.
La limite de f en −∞ est −∞ ; la limite de f en +∞ est +∞.
En 1 : le numérateur tend vers 1 + 3 = 4 > 0 ; le dénominateur x − 1 tend vers 0, en restant négatif à gauche de 1 et positif à droite de 1.
La limite de f à gauche en 1 est −∞ ; la limite de f à droite en 1 est +∞ (la droite d'équation x = 1 est une asymptote verticale à 𝒞).

**2. a)** f est une fonction rationnelle, donc dérivable sur D_f, et pour x ≠ 1 :

    f'(x) = [2x(x − 1) − (x² + 3) × 1] / (x − 1)² = (x² − 2x − 3) / (x − 1)²

Or (x − 3)(x + 1) = x² + x − 3x − 3 = x² − 2x − 3. Donc f'(x) = (x − 3)(x + 1) / (x − 1)².

**b)** Pour x ≠ 1, (x − 1)² > 0 : f'(x) a le signe du trinôme (x − 3)(x + 1), de racines −1 et 3 et de coefficient dominant 1 > 0. Il est positif à l'extérieur des racines et négatif entre elles.
f(−1) = (1 + 3)/(−2) = −2 et f(3) = (9 + 3)/2 = 6.

    x      | −∞          −1           1           3          +∞
    f'(x)  |       +      0     −     ||    −     0     +
    f(x)   | −∞    ↗     −2     ↘  −∞ || +∞  ↘    6     ↗    +∞

f' s'annule en −1 en changeant de signe (+ puis −) : f admet en −1 un maximum local égal à −2.
f' s'annule en 3 en changeant de signe (− puis +) : f admet en 3 un minimum local égal à 6.

**3. a)** f(0) = 3/(−1) = −3 et f'(0) = (−3)(1)/1 = −3. Donc T : y = f'(0)(x − 0) + f(0), soit y = −3x − 3.

**b)** La tangente au point d'abscisse a est parallèle à T si et seulement si f'(a) = −3. Pour a ≠ 1 :

    f'(a) = −3 ⟺ a² − 2a − 3 = −3(a − 1)² ⟺ a² − 2a − 3 = −3a² + 6a − 3 ⟺ 4a² − 8a = 0 ⟺ 4a(a − 2) = 0

donc a = 0 (le point A) ou a = 2. Le seul autre point est B(2, f(2)) avec f(2) = (4 + 3)/1 = 7.
f'(2) = (−1)(3)/1 = −3, donc T' : y = −3(x − 2) + 7, soit y = −3x + 13.

**c)** La tangente est parallèle à l'axe des abscisses si et seulement si f'(x) = 0, c'est-à-dire x = −1 ou x = 3. Les points sont (−1, −2) et (3, 6).

**4. a)** Sur ]1, +∞[, d'après le tableau, f est décroissante sur ]1, 3] et croissante sur [3, +∞[ : son minimum sur ]1, +∞[ est f(3) = 6. Donc f(x) ≥ 6 pour tout x > 1.

**b)** Pour x > 1, x − 1 > 0, donc f(x) ≥ 6 ⟺ (x² + 3)/(x − 1) ≥ 6 ⟺ x² + 3 ≥ 6(x − 1).
Directement : x² + 3 − 6(x − 1) = x² − 6x + 9 = (x − 3)² ≥ 0, avec égalité pour x = 3 seulement.

---

===== FILE: docs/exercises/3se/check_t1_ch06.py =====
"""Checks every value and identity used in exercises T1 ch6 (Fonction derivee, 3eme Sc. exp.)."""
from fractions import Fraction as F
import math, random

random.seed(6)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-60, 60), random.randint(1, 13)) for _ in range(300)]
grid = [F(k, 16) for k in range(-96, 97)]

# exact polynomial helpers (coefficient lists, lowest degree first)
def peval(p, x):
    return sum(c * x ** i for i, c in enumerate(p))
def pder(p):
    return [i * c for i, c in enumerate(p)][1:]
def pmul(p, q):
    r = [F(0)] * (len(p) + len(q) - 1)
    for i, a in enumerate(p):
        for j, b in enumerate(q):
            r[i + j] += a * b
    return r
def ppow(p, k):
    r = [F(1)]
    for _ in range(k):
        r = pmul(r, p)
    return r
def numder(fn, x, h=1e-6):
    return (fn(x + h) - fn(x - h)) / (2 * h)
def close(a, b, tol=1e-6):
    return abs(a - b) <= tol * max(1.0, abs(a), abs(b))

# ---------- Ex1 A : derivatives
p1 = [F(-1), F(5), F(0), F(-2), F(1)]                      # x^4 - 2x^3 + 5x - 1
d1 = lambda x: 4 * x ** 3 - 6 * x ** 2 + 5
p2 = ppow([F(-1), F(3)], 4)                                 # (3x - 1)^4
d2 = lambda x: 12 * (3 * x - 1) ** 3
for x in rats:
    check(peval(pder(p1), x) == d1(x), "f1'")
    check(peval(pder(p2), x) == d2(x), "f2' = 12(3x-1)^3")
    if x != 3:
        # quotient rule: (u'v - uv')/v^2 with u = 2x+1, v = x-3
        check((2 * (x - 3) - (2 * x + 1) * 1) / (x - 3) ** 2 == F(-7) / (x - 3) ** 2, "f3' = -7/(x-3)^2")
    check(x * x - 2 * x + 5 == (x - 1) ** 2 + 4, "x^2-2x+5 = (x-1)^2+4")
    # (1/u^2)' = -2u'/u^3 with u = x^2+1
    check(-2 * (2 * x) / (x * x + 1) ** 3 == -4 * x / (x * x + 1) ** 3, "f6'")
f3 = lambda x: (2 * x + 1) / (x - 3)
f4 = lambda x: math.sqrt(x * x - 2 * x + 5)
f5 = lambda x: x * math.sqrt(x)
f6 = lambda x: 1 / (x * x + 1) ** 2
for k in range(200):
    x = random.uniform(-8, 8)
    check(close(numder(lambda t: t ** 4 - 2 * t ** 3 + 5 * t - 1, x), d1(x), 1e-5), "f1' numeric")
    check(close(numder(lambda t: (3 * t - 1) ** 4, x), d2(x), 1e-5), "f2' numeric")
    check(close(numder(f4, x), (x - 1) / f4(x)), "f4' numeric")
    check(close(numder(f6, x), -4 * x / (x * x + 1) ** 3), "f6' numeric")
    y = random.uniform(3.1, 20)
    check(close(numder(f3, y), -7 / (y - 3) ** 2), "f3' numeric")
    z = random.uniform(0.1, 20)
    check(close(numder(f5, z), 1.5 * math.sqrt(z)), "f5' = (3/2)sqrt(x) numeric")
# Q2 : f3 decreasing on ]3,+inf[, f4 min 2 at 1
g3 = [x for x in grid if x > 3]
check(all(f3(g3[i]) > f3(g3[i + 1]) for i in range(len(g3) - 1)), "f3 decroissante")
check(all(((x - 1) > 0) == (float(x - 1) / f4(float(x)) > 0) for x in grid if x != 1), "signe f4' = signe x-1")
check(f4(1.0) == 2.0 and all(f4(float(x)) >= 2 for x in grid), "min f4 = 2 en 1")

# ---------- Ex1 B : f(x) = x^3 + a x^2 + b
# f'(2) = 12 + 4a = 0 and f(2) = 8 + 4a + b = -3
a = F(-12, 4)
b = F(-3) - 8 - 4 * a
check((a, b) == (F(-3), F(1)), "a = -3, b = 1")
f = lambda x: x ** 3 - 3 * x ** 2 + 1
fp = lambda x: 3 * x ** 2 - 6 * x
for x in rats + grid:
    check(peval(pder([F(1), F(0), F(-3), F(1)]), x) == fp(x), "f'")
    check(fp(x) == 3 * x * (x - 2), "f' = 3x(x-2)")
    check((fp(x) > 0) == (x < 0 or x > 2), "signe de f'")
    check(f(x) + 3 == (x - 2) ** 2 * (x + 1), "f + 3 factorisation")
    check(f(x) - 1 == x ** 2 * (x - 3), "f - 1 factorisation")
check(f(F(2)) == -3 and f(F(0)) == 1, "f(2) = -3, f(0) = 1")
check([f(F(v)) for v in (-1, 1, 3, 4, -2)] == [-3, -1, 1, 17, -19], "f(-1), f(1), f(3), f(4), f(-2)")
check(fp(F(1)) < 0 and fp(F(3)) > 0, "f' change de signe en 2")
# monotonicity on the three intervals
for lo, hi, inc in ((-6, 0, True), (0, 2, False), (2, 6, True)):
    pts = [x for x in grid if lo <= x <= hi]
    check(all((f(pts[i]) < f(pts[i + 1])) == inc for i in range(len(pts) - 1)), "monotonie de f")
# roots by bisection
def bis(fn, lo, hi, n=80):
    flo = fn(lo)
    for _ in range(n):
        mid = (lo + hi) / 2
        if (fn(mid) < 0) == (flo < 0):
            lo = mid
        else:
            hi = mid
    return lo
ff = lambda x: x ** 3 - 3 * x ** 2 + 1
al, be, ga = bis(ff, -1.0, 0.0), bis(ff, 0.0, 1.0), bis(ff, 2.0, 3.0)
check(-1 < al < 0 < be < 1 and 2 < ga < 3, "encadrements alpha, beta, gamma")
check((round(al, 3), round(be, 3), round(ga, 3)) == (-0.532, 0.653, 2.879), "valeurs approchees des racines")
check(all(abs(ff(r)) < 1e-12 for r in (al, be, ga)), "ce sont des racines")
# number of solutions of f(x) = m : cubic discriminant of x^3 - 3x^2 + (1 - m)
def disc(m):
    A, B, C, D = 1, -3, 0, 1 - m
    return 18 * A * B * C * D - 4 * B ** 3 * D + B ** 2 * C ** 2 - 4 * A * C ** 3 - 27 * A ** 2 * D ** 2
def nsol_claimed(m):
    if m < -3 or m > 1: return 1
    if m == -3 or m == 1: return 2
    return 3
for m in [F(k, 4) for k in range(-40, 30)]:
    d = disc(m)
    check(d == 27 * (1 - m) * (3 + m), "discriminant = 27(1-m)(3+m)")
    real = 3 if d > 0 else (2 if d == 0 else 1)   # d = 0 here: double root, never triple
    check(real == nsol_claimed(m), "nombre de solutions de f(x) = m")
check(sorted(x for x in grid if f(x) == -3) == [F(-1), F(2)], "f(x) = -3 <=> x in {-1, 2}")
check(sorted(x for x in grid if f(x) == 1) == [F(0), F(3)], "f(x) = 1 <=> x in {0, 3}")
check(f(F(-1)) == -3 and f(F(3)) == 1, "solution < -1 si m < -3, > 3 si m > 1")

# ---------- Ex2 : S(x) = 2x(12 - x^2), p(x) = 2(2x + 12 - x^2)
S = lambda x: 24 * x - 2 * x ** 3
p = lambda x: -2 * x ** 2 + 4 * x + 24
r3 = 2 * math.sqrt(3)
check(math.isclose(12 - r3 ** 2, 0, abs_tol=1e-12) and math.isclose(math.sqrt(12), r3), "racines +-2sqrt3")
for x in rats + grid:
    check(2 * x * (12 - x * x) == S(x), "S(x)")
    check(2 * (2 * x + 12 - x * x) == p(x), "p(x)")
    check(peval(pder([F(0), F(24), F(0), F(-2)]), x) == 24 - 6 * x * x == 6 * (2 - x) * (2 + x), "S'")
    check(32 - S(x) == 2 * (x - 2) ** 2 * (x + 4), "32 - S = 2(x-2)^2(x+4)")
    check(x ** 3 - 12 * x + 11 == (x - 1) * (x * x + x - 11), "factorisation S = 22")
    check(peval(pder([F(24), F(4), F(-2)]), x) == 4 * (1 - x), "p'")
inner = [x for x in grid if 0 < x < r3]
check(all((24 - 6 * x * x > 0) == (x < 2) for x in inner if x != 2), "signe de S'")
check(all(S(x) <= 32 for x in inner) and S(F(2)) == 32, "max S = 32 en 2")
check(2 < r3 and S(F(0)) == 0 and math.isclose(24 * r3 - 2 * r3 ** 3, 0, abs_tol=1e-12), "S aux bornes")
check((2 * 2, 12 - 2 ** 2) == (4, 8), "dimensions 4 x 8")
check(p(F(1)) == 26 and p(F(0)) == 24 and p(F(2)) == 24, "p(1)=26, p(0)=24, p(2)=24")
check(math.isclose(p(r3), 8 * math.sqrt(3)) and round(8 * math.sqrt(3), 2) == 13.86, "p(2sqrt3) = 8sqrt3")
check(all(p(x) <= 26 for x in inner), "max p = 26")
# Ex2 Q3 : sign of p' and variations of p on a grid of ]0, 2sqrt3[
fine = [F(k, 64) for k in range(1, 222)]                      # 221/64 = 3.453... < 2sqrt3
check(fine[-1] < r3 and all(0 < x < r3 for x in fine), "grille dans ]0, 2sqrt3[")
for x in fine:
    check((4 * (1 - x) > 0) == (x < 1) and (4 * (1 - x) < 0) == (x > 1), "signe de p'")
up = [x for x in fine if x <= 1]
down = [x for x in fine if x >= 1]
check(all(p(up[i]) < p(up[i + 1]) for i in range(len(up) - 1)), "p strictement croissante sur ]0, 1]")
check(all(p(down[i]) > p(down[i + 1]) for i in range(len(down) - 1)), "p strictement decroissante sur [1, 2sqrt3[")
check(all(p(x) > 8 * math.sqrt(3) for x in fine) and all(p(x) > 24 for x in up), "p entre ses valeurs aux bornes")
check((2 * 1, 12 - 1) == (2, 11), "dimensions 2 x 11")
# ---------- Ex3 : f(x) = (x^2 + 3)/(x - 1)
f3 = lambda x: (x * x + 3) / (x - 1)
d3 = lambda x: (x - 3) * (x + 1) / (x - 1) ** 2
for x in rats + grid:
    if x == 1:
        continue
    check((2 * x * (x - 1) - (x * x + 3)) == x * x - 2 * x - 3 == (x - 3) * (x + 1), "Ex3 numerateur de f'")
    check(close(numder(lambda t: (t * t + 3) / (t - 1), float(x)), float(d3(x)), 1e-4) or abs(x - 1) < F(1, 4), "Ex3 f' numerique")
    if x > 1:
        check(f3(x) >= 6 and (x * x + 3 - 6 * (x - 1) == (x - 3) ** 2), "Ex3 f >= 6 sur ]1,+inf[")
check(f3(F(-1)) == -2 and f3(F(3)) == 6 and f3(F(0)) == -3 and d3(F(0)) == -3, "Ex3 f(-1), f(3), f(0), f'(0)")
check(f3(F(2)) == 7 and d3(F(2)) == -3, "Ex3 B(2,7), pente -3")
# f'(a) = -3 <=> 4a(a-2) = 0
for a in rats + grid:
    if a != 1:
        check((d3(a) == -3) == (a in (0, 2)), "Ex3 f'(a) = -3 seulement en 0 et 2")
        check((a * a - 2 * a - 3 + 3 * (a - 1) ** 2) == 4 * a * (a - 2), "Ex3 4a(a-2)")
check(all(-3 * x + 13 == d3(F(2)) * (x - 2) + 7 for x in grid), "Ex3 T' : y = -3x + 13")
check(all(-3 * x - 3 == d3(F(0)) * x + f3(F(0)) for x in grid), "Ex3 T : y = -3x - 3")
left = [x for x in grid if x < 1]
check(all(f3(x) <= -2 for x in left), "Ex3 max local -2 sur ]-inf,1[")
check(f3(F(1) - F(1, 10 ** 6)) < -10 ** 5 and f3(F(1) + F(1, 10 ** 6)) > 10 ** 5, "Ex3 limites en 1")
check(f3(F(-10 ** 6)) < -10 ** 5 and f3(F(10 ** 6)) > 10 ** 5, "Ex3 limites a l'infini")
for x in grid:
    if x != 1 and x not in (-1, 3):
        s = d3(x)
        check((s > 0) == (x < -1 or x > 3), "Ex3 signe de f'")

# ---------- Ex4 : f(x) = (ax + b)/(x^2 + 1), a = 4, b = -3
def f4g(a, b):
    return lambda x: (a * x + b) / (x * x + 1)
def d4g(a, b):
    return lambda x: (-a * x * x - 2 * b * x + a) / (x * x + 1) ** 2
for a, b in [(F(4), F(-3)), (F(2), F(5)), (F(-1), F(7, 3))]:
    for x in rats[:60]:
        check(close(numder(lambda t: (float(a) * t + float(b)) / (t * t + 1), float(x)), float(d4g(a, b)(x))), "Ex4 formule de f' generale")
# Q1 : if (ax+b) vanishes at -1/2 and 2 then a = b = 0
check(F(2) - F(-1, 2) == F(5, 2), "Ex4 Q1 : (5/2) a = 0")
f4, d4 = f4g(F(4), F(-3)), d4g(F(4), F(-3))
check(f4(F(0)) == -3 and d4(F(0)) == 4, "Ex4 f(0) = b = -3, f'(0) = a = 4")
check(f4(F(2)) == 1 and f4(F(-1, 2)) == -4, "Ex4 f(2) = 1, f(-1/2) = -4")
check(d4(F(2)) == 0 and d4(F(-1, 2)) == 0, "Ex4 f' nul en -1/2 et 2")
for x in rats + grid:
    check(-4 * x * x + 6 * x + 4 == -2 * (2 * x + 1) * (x - 2), "Ex4 -2(2x+1)(x-2)")
    check(d4(x) == -2 * (2 * x + 1) * (x - 2) / (x * x + 1) ** 2, "Ex4 f' factorisee")
    check(f4(x) - 1 == -(x - 2) ** 2 / (x * x + 1), "Ex4 f - 1")
    check(f4(x) + 4 == (2 * x + 1) ** 2 / (x * x + 1), "Ex4 f + 4")
    check(f4(x) - (4 * x - 3) == -x * x * (4 * x - 3) / (x * x + 1), "Ex4 f - T")
    check(-4 <= f4(x) <= 1, "Ex4 -4 <= f <= 1")
    if x not in (0, F(3, 4)):
        check((f4(x) > 4 * x - 3) == (x < F(3, 4)), "Ex4 position par rapport a T")
    if x not in (F(-1, 2), 2):
        check((d4(x) > 0) == (F(-1, 2) < x < 2), "Ex4 signe de f'")
check(f4(F(3, 4)) == 0 and all(f4(x) != 0 for x in grid if x != F(3, 4)), "Ex4 f(x) = 0 <=> x = 3/4")
check(abs(f4(F(10 ** 6))) < F(1, 10 ** 5) and abs(f4(F(-10 ** 6))) < F(1, 10 ** 5), "Ex4 limite 0 a l'infini")
check(f4(F(-10 ** 6)) < 0 and f4(F(10 ** 6)) > 0, "Ex4 signe aux bornes : 0- en -inf, 0+ en +inf")
# number of solutions of f(x) = m : (x^2+1) m = ax + b  <=>  m x^2 - 4x + (m + 3) = 0
def nsol(m):
    if m == 0:
        return 1
    D = 16 - 4 * m * (m + 3)
    return 0 if D < 0 else (1 if D == 0 else 2)
for m in [F(k, 8) for k in range(-60, 30)]:
    want = 0 if (m < -4 or m > 1) else (1 if m in (-4, 0, 1) else 2)
    check(nsol(m) == want, f"Ex4 nombre de solutions pour m = {m}")

print(f"all {ok} checks passed")

===== FILE: docs/content/b1/3s-analyse-b.json (rows of 3sab-fd-3) =====
[
 {
  "exercise": "3sab-fd-3",
  "q": "1a",
  "type": "algebra.domain",
  "needs": [
   "have:tpl.fn_equiv",
   "have:line.equiv_x",
   "have:key.relations",
   "have:key.fx",
   "have:key.functions",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "x - 1 = 0 <=> x = 1, D_f picked (as 3s-se-etude-fonctions-ex1 Q1a)"
 },
 {
  "exercise": "3sab-fd-3",
  "q": "1b",
  "type": "analysis.limit_at_point",
  "needs": [
   "have:tpl.fn_limit_lines",
   "have:line.limit",
   "have:key.limit",
   "have:key.fx",
   "have:key.functions",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "four lim lines: -inf, +inf, 1-, 1+"
 },
 {
  "exercise": "3sab-fd-3",
  "q": "2a",
  "type": "analysis.derivative",
  "needs": [
   "have:tpl.fn_derivative",
   "have:line.expr_x",
   "have:key.fx",
   "have:key.functions"
  ],
  "status": "ok"
 },
 {
  "exercise": "3sab-fd-3",
  "q": "2b",
  "type": "analysis.variation_table",
  "needs": [
   "have:tpl.fn_variation",
   "have:generic.cards",
   "have:line.real_value",
   "have:key.reals"
  ],
  "status": "ok",
  "note": "Pack 0 (fn_variation top2). Was: two local extrema (f(-1) = -2, f(3) = 6): fn_variation computes one top value; the other is only in the table card (or a second fn_variation step)"
 },
 {
  "exercise": "3sab-fd-3",
  "q": "3a",
  "type": "analysis.tangent_equation",
  "needs": [
   "have:tpl.fn_tangent",
   "have:line.real_value",
   "have:line.expr_x",
   "have:key.fx",
   "have:key.functions",
   "have:key.reals"
  ],
  "status": "ok"
 },
 {
  "exercise": "3sab-fd-3",
  "q": "3b",
  "type": "analysis.tangent_parallel",
  "needs": [
   "have:tpl.fn_equiv",
   "have:line.equiv_x",
   "have:key.relations",
   "have:key.fx",
   "have:key.functions",
   "have:tpl.fn_tangent",
   "have:line.real_value",
   "have:line.expr_x",
   "have:key.reals",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "f'(x) = -3 <=> 4x(x - 2) = 0 by fn_equiv (as ef1 Q5a), x = 2 picked, then fn_tangent at 2 (f(2) = 7)"
 },
 {
  "exercise": "3sab-fd-3",
  "q": "3c",
  "type": "analysis.horizontal_tangents",
  "needs": [
   "have:generic.cards",
   "have:generic.inputs"
  ],
  "status": "ok",
  "note": "f'(x) = 0 at -1 and 3 from the factored form of 2a; the points from the table"
 },
 {
  "exercise": "3sab-fd-3",
  "q": "4a",
  "type": "analysis.inequality_for_all_x",
  "needs": [
   "have:tpl.fn_relation",
   "have:line.relation",
   "have:key.relations",
   "have:key.fx",
   "have:key.functions",
   "have:generic.inputs"
  ],
  "status": "ok",
  "note": "f(x) >= 6 on ]1,+inf["
 },
 {
  "exercise": "3sab-fd-3",
  "q": "4b",
  "type": "analysis.inequality_for_all_x",
  "needs": [
   "have:tpl.fn_relation",
   "have:line.relation",
   "have:key.relations",
   "have:key.fx",
   "have:key.functions",
   "have:generic.inputs"
  ],
  "status": "ok",
  "note": "x^2 + 3 - 6(x - 1) >= 0 rewritten (x - 3)^2 >= 0"
 }
]

