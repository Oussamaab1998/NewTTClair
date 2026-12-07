"""Vérifie les valeurs de BAC_ST.md (exercices B-ST1 et B-ST2, bac Sc. techniques).

Bibliothèque standard seulement. Fractions exactes quand c'est rationnel ;
contrôles numériques (tolérances) pour ln et exp.
Lancer : python3 -I docs/exercises/4s/4s-analyse-a/check_bac_st.py
"""

from fractions import Fraction as Fr
import math

N = 0


def ok(cond, label):
    global N
    if not cond:
        raise AssertionError("ÉCHEC : " + label)
    N += 1


def close(a, b, tol=1e-7):
    return abs(a - b) <= tol * max(1.0, abs(a), abs(b))


def dnum(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)


def simpson(f, a, b, n=20000):
    if n % 2:
        n += 1
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3


E = math.e
ln = math.log
PTS = [0.05, 0.2, 0.5, 0.7071, 1.0, 1.5, 2.0, E, 4.0, 10.0]

# ---------------------------------------------------------------- B-ST1
def g(x):
    return x * x + 2 - ln(x)


def gp(x):
    return 2 * x - 1 / x


def gp_fact(x):
    r = math.sqrt(2) / 2
    return 2 * (x - r) * (x + r) / x


def f1(x):
    return (x * x - 1 + ln(x)) / x


def f1p(x):
    return g(x) / (x * x)


def F1(x):
    return 0.5 * x * x - ln(x) + 0.5 * ln(x) ** 2


# A1 limites de g
ok(g(1e-12) > 25 and g(1e-100) > 200, "A1 lim g en 0+ = +inf")
ok(g(1e6) > 1e11 and g(1e8) > g(1e6), "A1 lim g en +inf = +inf")
# A2a g' et sa forme factorisée
for x in PTS:
    ok(close(dnum(g, x), gp(x), 1e-6), f"A2a g'({x}) = 2x - 1/x")
    ok(close(gp(x), gp_fact(x), 1e-12), f"A2a forme factorisée en {x}")
# 2x^2 - 1 = 2(x - r)(x + r) : (r^2 = 1/2), exact
ok(2 * Fr(1, 2) == 1, "A2a r^2 = 1/2 donc 2(x^2 - 1/2) = 2x^2 - 1")
# A2b sens de variation, minimum en r
r = math.sqrt(2) / 2
for k in range(1, 400):
    x = k / 100
    if x < r - 1e-9:
        ok(gp(x) < 0, f"A2b g' < 0 en {x}")
    elif x > r + 1e-9:
        ok(gp(x) > 0, f"A2b g' > 0 en {x}")
gmin = 2.5 + ln(2) / 2
ok(close(g(r), gmin, 1e-12), "A2b g(√2/2) = 5/2 + (ln 2)/2")
ok(close(gmin, 2.846574, 1e-6), "A2b g(√2/2) ≈ 2,85")
# A2c g > 0
ok(gmin > 0, "A2c minimum > 0")
ok(all(g(k / 1000) > 0 for k in range(1, 20000)), "A2c g > 0 (échantillonnage)")

# B1a lim f en 0+ = -inf
ok(f1(1e-6) < -1e6 and f1(1e-10) < f1(1e-6), "B1a lim f en 0+ = -inf")
# B1b lim f en +inf, asymptote y = x
ok(f1(1e6) > 1e5, "B1b lim f en +inf = +inf")
for x in [1e4, 1e6, 1e8]:
    ok(abs(f1(x) - x) < 1e-3, f"B1b f(x) - x -> 0 (x = {x:g})")
for x in PTS:
    ok(close(f1(x) - x, (ln(x) - 1) / x, 1e-9), f"B1b f(x) - x = (ln x - 1)/x en {x}")
# B1c position : signe de ln x - 1
for k in range(1, 1000):
    x = k / 100
    d = f1(x) - x
    if x < E - 1e-9:
        ok(d < 0, f"B1c C_f sous Δ en {x}")
    elif x > E + 1e-9:
        ok(d > 0, f"B1c C_f au-dessus de Δ en {x}")
ok(abs(f1(E) - E) < 1e-12, "B1c C_f coupe Δ en (e, e)")
# B2a f' = g / x^2
for x in PTS:
    ok(close(dnum(f1, x), f1p(x), 1e-6), f"B2a f'({x}) = g(x)/x^2")
# B2b f strictement croissante
ok(all(f1p(k / 100) > 0 for k in range(1, 2000)), "B2b f' > 0")
ok(f1(1) == 0, "B2b f(1) = 0")
# B3 bijection : f prend toute valeur y (exemples)
def finv(y):
    lo, hi = 1e-300, 1.0
    assert f1(lo) < y
    while f1(hi) < y:
        hi *= 2
    for _ in range(1100):
        if hi - lo < 1e-15 * hi:
            break
        m = (lo + hi) / 2
        if f1(m) < y:
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


for y in [-50.0, -3.0, -1.0, 0.0, 1.0, E, 7.0, 100.0]:
    x = finv(y)
    ok(abs(f1(x) - y) < 1e-8, f"B3 f(x) = {y} a une solution")
ok(abs(finv(0.0) - 1) < 1e-12, "B4 f^-1(0) = 1 : C_f^-1 passe par (0, 1)")
ok(abs(finv(E) - E) < 1e-10, "B4 f^-1(e) = e")
ok(close(f1p(E), (E * E + 1) / (E * E), 1e-12), "B4 f'(e) = (e^2 + 1)/e^2")
ok(close(f1p(1), 3.0, 1e-12), "B4 f'(1) = 3")
# B5a F' = f
for x in PTS:
    ok(close(dnum(F1, x), f1(x), 1e-6), f"B5a F'({x}) = f({x})")
ok(close(F1(1), 0.5), "B5b F(1) = 1/2")
ok(close(F1(E), E * E / 2 - 0.5), "B5b F(e) = e^2/2 - 1/2")
S = E * E / 2 - 1
ok(close(F1(E) - F1(1), S), "B5b S = e^2/2 - 1")
ok(close(simpson(f1, 1, E), S, 1e-9), "B5b S par Simpson")
ok(close(S, 2.694528, 1e-6), "B5b S ≈ 2,69")
ok(all(f1(1 + k * (E - 1) / 1000) >= -1e-15 for k in range(1001)), "B5b f >= 0 sur [1, e]")
# B5c aire = ∫0^e f^-1 - S = e^2 - 2S = 2
ok(close(E * E - 2 * S, 2.0, 1e-12), "B5c e^2 - 2S = 2")
I_inv = simpson(lambda y: finv(y), 0.0, E, 2000)
ok(abs(I_inv - S - 2.0) < 1e-6, "B5c ∫0^e f^-1 - S = 2 (Simpson)")
ok(abs((E * E / 2 - S) - 1.0) < 1e-12, "B5c chaque moitié (entre Δ et une courbe) vaut 1")
# f^-1 >= x >= f sur ]0, e] : la région est bien entre les deux courbes
ok(all(finv(k * E / 200) >= k * E / 200 - 1e-12 for k in range(201)), "B5c C_f^-1 au-dessus de Δ sur [0, e]")

# ---------------------------------------------------------------- B-ST2
def f2(x):
    return 0.0 if x == 0 else x + x * ln(x) ** 2


def f2p(x):
    return (1 + ln(x)) ** 2


def f2pp(x):
    return 2 * (1 + ln(x)) / x


# 1 limites
ok(f2(1e6) > 1e6 and f2(1e9) > f2(1e6), "1 lim f en +inf = +inf")
ok(f2(1e6) / 1e6 > 150 and f2(1e12) / 1e12 > f2(1e6) / 1e6, "1 lim f(x)/x = +inf")
for x in PTS:
    ok(close(f2(x) / x, 1 + ln(x) ** 2, 1e-12), f"1 f(x)/x = 1 + ln^2 x en {x}")
# 2a écriture
for x in PTS:
    ok(close(f2(x), x + (math.sqrt(x) * ln(x)) ** 2, 1e-12), f"2a f(x) = x + (√x ln x)^2 en {x}")
# 2b continuité : √x ln x -> 0
for x in [1e-6, 1e-10, 1e-20]:
    ok(abs(math.sqrt(x) * ln(x)) < 0.03, f"2b √x ln x petit en {x:g}")
    ok(close(math.sqrt(x) * ln(x), 2 * math.sqrt(x) * ln(math.sqrt(x)), 1e-12), f"2b √x ln x = 2t ln t, t = √x ({x:g})")
ok(f2(1e-20) < 1e-15 and f2(1e-10) < 1e-6 and f2(1e-20) < f2(1e-10), "2b lim f en 0+ = 0 = f(0)")
# 3 taux d'accroissement en 0 -> +inf
for x in [1e-4, 1e-8, 1e-16]:
    ok(close((f2(x) - f2(0)) / x, 1 + ln(x) ** 2, 1e-12), f"3 (f(x) - f(0))/x = 1 + ln^2 x ({x:g})")
ok((f2(1e-16) - 0) / 1e-16 > 1000, "3 taux -> +inf : demi-tangente verticale")
# 4a dérivée
for x in PTS:
    ok(close(dnum(f2, x, 1e-6), f2p(x), 1e-6), f"4a f'({x}) = (1 + ln x)^2")
    ok(close(1 + 2 * ln(x) + ln(x) ** 2, f2p(x), 1e-12), f"4a 1 + 2 ln x + ln^2 x = (1 + ln x)^2 en {x}")
# 4b f' >= 0, nulle seulement en 1/e ; f croissante
ok(abs(f2p(1 / E)) < 1e-24, "4b f'(1/e) = 0")
ok(all(f2p(k / 1000) > 0 for k in range(1, 5000) if abs(k / 1000 - 1 / E) > 1e-3), "4b f' > 0 ailleurs")
xs = [k / 1000 for k in range(0, 5000)]
ok(all(f2(xs[i]) < f2(xs[i + 1]) for i in range(len(xs) - 1)), "4b f strictement croissante (échantillon)")
# 5 inflexion en I(1/e, 2/e)
ok(close(f2(1 / E), 2 / E, 1e-12), "5 f(1/e) = 2/e")
for x in PTS:
    ok(close(dnum(f2p, x, 1e-6), f2pp(x), 1e-6), f"5 f''({x}) = 2(1 + ln x)/x")
ok(all(f2pp(k / 1000) < 0 for k in range(1, 367)), "5 f'' < 0 avant 1/e")
ok(all(f2pp(k / 1000) > 0 for k in range(369, 5000)), "5 f'' > 0 après 1/e")
ok(close(2 / E, 0.735759, 1e-6) and close(1 / E, 0.367879, 1e-6), "5 I ≈ (0,37 ; 0,74)")
# 6a tangente en 1
ok(f2(1) == 1 and f2p(1) == 1, "6a f(1) = 1, f'(1) = 1 donc T : y = x")
# 6b position : f(x) - x = x ln^2 x >= 0
ok(all(f2(k / 100) - k / 100 >= 0 for k in range(0, 1000)), "6b C_f au-dessus de T")
ok(all(f2(k / 100) - k / 100 > 0 for k in range(1, 1000) if k != 100), "6b strictement sauf en 0 et 1")
ok(close(f2(E), 2 * E, 1e-12), "7 f(e) = 2e")
# 8a
for x in PTS:
    ok(close(2 * f2(x), x * f2p(x) + f2(x) - 2 * x * ln(x), 1e-12), f"8a 2f = xf' + f - 2x ln x en {x}")


def J(l):
    return 0.5 * l * l - l * l * ln(l) - 0.5


def A_closed(l):
    return (f2(1) - l * f2(l) - J(l)) / 2


for l in [0.01, 0.1, 1 / E, 0.5, 0.9]:
    ok(close(simpson(lambda x: 2 * x * ln(x), l, 1), J(l), 1e-9), f"8c J({l:.3f}) par Simpson")
    ok(close(dnum(lambda t: t * t * ln(t), l), 2 * l * ln(l) + l, 1e-6), f"8c (x^2 ln x)' = 2x ln x + x en {l:.3f}")
    A_num = simpson(f2, l, 1)
    ok(close(A_num, A_closed(l), 1e-9), f"8b 2A(λ) = f(1) - λf(λ) - J, λ = {l:.3f}")
    explicit = 0.75 - 0.75 * l * l + 0.5 * l * l * ln(l) - 0.5 * l * l * ln(l) ** 2
    ok(close(A_closed(l), explicit, 1e-12), f"8d forme développée de A(λ), λ = {l:.3f}")
# 8d limite 3/4
ok(Fr(1) - 0 - Fr(-1, 2) == Fr(3, 2) and Fr(3, 2) / 2 == Fr(3, 4), "8d 2A -> 1 + 1/2 = 3/2, A -> 3/4")
for l in [1e-4, 1e-8, 1e-12]:
    ok(abs(A_closed(l) - 0.75) < 1e-6, f"8d A({l:g}) proche de 3/4")
ok(abs(simpson(f2, 0.0, 1.0, 200000) - 0.75) < 1e-5, "8d ∫0^1 f ≈ 3/4 (Simpson)")
for l in [1e-4, 1e-8]:
    ok(abs(l * f2(l)) < 1e-6 and abs(l * l * ln(l)) < 1e-6, f"8d λf(λ) et λ^2 ln λ -> 0 ({l:g})")

print(f"all {N} checks passed")
