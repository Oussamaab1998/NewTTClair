"""Checks every value and identity of ST_SI_FONCTIONS.md (3eme Sc. techniques / Sc. informatique, unit 3s-analyse-b)."""
from fractions import Fraction as F
import math, random

random.seed(31)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-80, 80), random.randint(1, 13)) for _ in range(400)]
grid = [F(k, 16) for k in range(-160, 161)]
def numder(fn, x, h=1e-6):
    return (fn(x + h) - fn(x - h)) / (2 * h)
def close(a, b, tol=1e-5):
    return abs(a - b) <= tol * max(1.0, abs(a), abs(b))
def count_roots(fn, m, lo, hi, steps=1200):
    xs = [lo + (hi - lo) * F(k, steps) for k in range(steps + 1)]
    vals = [fn(x) - m for x in xs]
    return sum(1 for v in vals if v == 0) + sum(1 for i in range(steps) if vals[i] * vals[i + 1] < 0)

# ---------- Ex1 A : QCM
for x in [float(t) for t in rats if t > F(-5, 2)]:
    check(close(numder(lambda t: math.sqrt(2 * t + 5), x), 1 / math.sqrt(2 * x + 5)), "Ex1 (sqrt(2x+5))'")
for x in rats + grid:
    check(-2 * (x - 1) + 3 == -2 * x + 5, "Ex1 tangente y = -2x + 5")
    check(2 * x * (x + 2) + (x * x - 1) == 3 * x * x + 4 * x - 1, "Ex1 derivee du produit")
    check(close(numder(lambda t: (t * t - 1) * (t + 2), float(x)), float(3 * x * x + 4 * x - 1)), "Ex1 produit numerique")
    if x > -2:
        check((3 * (x + 2) - (3 * x - 1)) == 7, "Ex1 numerateur 7")
        check(close(numder(lambda t: (3 * t - 1) / (t + 2), float(x)), float(F(7) / (x + 2) ** 2), 1e-4) or x + 2 < F(1, 4), "Ex1 quotient numerique")
# ---------- Ex1 B : f = 2x^3 - 3x^2 - 12x + 1
f1 = lambda x: 2 * x ** 3 - 3 * x ** 2 - 12 * x + 1
d1 = lambda x: 6 * x * x - 6 * x - 12
for x in rats + grid:
    check(d1(x) == 6 * (x - 2) * (x + 1), "Ex1 f' factorisee")
    check(close(numder(lambda t: 2 * t ** 3 - 3 * t * t - 12 * t + 1, float(x)), float(d1(x))), "Ex1 f' numerique")
    if x not in (-1, 2):
        check((d1(x) > 0) == (x < -1 or x > 2), "Ex1 signe de f'")
check(f1(F(-1)) == 8 and f1(F(2)) == -19 and f1(F(0)) == 1 and d1(F(0)) == -12, "Ex1 valeurs")

# ---------- Ex2 : piecewise f
def f2(x):
    return x * x - x + 1 if x < 0 else math.sqrt(x + 1)
check(f2(0) == 1 and 0 * 0 - 0 + 1 == 1, "Ex2 continuite en 0")
for x in [F(-k, 1000) for k in range(1, 200)]:
    check((x * x - x + 1 - 1) / x == x - 1, "Ex2 taux a gauche = x - 1")
for k in range(1, 200):
    x = k / 1000
    check(close((math.sqrt(x + 1) - 1) / x, 1 / (math.sqrt(x + 1) + 1), 1e-9), "Ex2 taux a droite (conjugue)")
check(abs((math.sqrt(1e-8 + 1) - 1) / 1e-8 - 0.5) < 1e-6 and abs((f2(-1e-8) - 1) / -1e-8 + 1) < 1e-6, "Ex2 f'd(0) = 1/2, f'g(0) = -1")
for x in [t / 7 for t in range(-50, 0)]:
    check(close(numder(f2, x), 2 * x - 1), "Ex2 f' a gauche")
    check(2 * x - 1 < 0, "Ex2 f' < 0 sur ]-inf,0[")
for x in [t / 7 for t in range(1, 80)]:
    check(close(numder(f2, x), 1 / (2 * math.sqrt(x + 1))), "Ex2 f' a droite")
check(f2(3) == 2 and close(1 / (2 * math.sqrt(4)), 0.25), "Ex2 f(3) = 2, f'(3) = 1/4")
check(2 + F(4, 100) / 4 == F(201, 100), "Ex2 approximation 2.01")
check(round(math.sqrt(4.04), 6) == 2.009975 and abs(2.01 - math.sqrt(4.04) - 2.5e-5) < 1e-6, "Ex2 erreur 2.5e-5")
check(abs((math.sqrt(3 + 1e-7 + 1) - 2) / 1e-7 - 0.25) < 1e-6, "Ex2 limite 1/4")
check(all(f2(t / 10) >= 1 for t in range(-100, 100)), "Ex2 minimum 1")

# ---------- Ex3 : f = a x^3 + b x + c
a, c = F(1), F(2)
b = -3 * a
check(c == 2 and -a - b + c == 4 and 3 * a + b == 0 and (a, b) == (1, -3), "Ex3 systeme")
f3 = lambda x: x ** 3 - 3 * x + 2
for x in rats + grid:
    check(3 * x * x - 3 == 3 * (x - 1) * (x + 1), "Ex3 f'")
    check(close(numder(lambda t: t ** 3 - 3 * t + 2, float(x)), float(3 * x * x - 3)), "Ex3 f' numerique")
    check(f3(-x) + f3(x) == 4, "Ex3 centre I(0,2)")
    check(f3(x) - (-3 * x + 2) == x ** 3, "Ex3 f - T = x^3")
    check(f3(x) == (x - 1) ** 2 * (x + 2) and f3(x) - 4 == (x + 1) ** 2 * (x - 2), "Ex3 factorisations")
check(f3(F(0)) == 2 and f3(F(-1)) == 4 and f3(F(1)) == 0 and f3(F(-2)) == 0 and f3(F(2)) == 4, "Ex3 valeurs")
for m, want in [(F(-3), 1), (F(0), 2), (F(1), 3), (F(39, 10), 3), (F(4), 2), (F(9), 1)]:
    check(count_roots(f3, m, F(-6), F(6)) == want, f"Ex3 nombre de solutions m = {m}")

# ---------- Ex4 : f = x + a + b/(x - 2)
b4 = F(4); a4 = -1 + b4 / 2
check(1 - b4 / 4 == 0 and a4 - b4 / 2 == -1 and a4 == 1, "Ex4 a = 1, b = 4")
f4 = lambda x: x + 1 + 4 / (x - 2)
for x in rats + grid:
    if x == 2:
        continue
    check(f4(x) == (x * x - x + 2) / (x - 2), "Ex4 forme quotient")
    check(1 - 4 / (x - 2) ** 2 == x * (x - 4) / (x - 2) ** 2, "Ex4 f'")
    check(f4(4 - x) + f4(x) == 6, "Ex4 centre I(2,3)")
    check((f4(x) > x + 1) == (x > 2), "Ex4 position / Delta")
    check((f4(x) > 0) == (x > 2) and x * x - x + 2 == (x - F(1, 2)) ** 2 + F(7, 4), "Ex4 signe de f")
    if x not in (0, 4):
        check((x * (x - 4) > 0) == (x < 0 or x > 4), "Ex4 signe de f'")
check(f4(F(0)) == -1 and f4(F(4)) == 7 and f4(F(1)) == -2 and f4(F(3)) == 8, "Ex4 valeurs")
for x in [F(-k, 7) for k in range(1, 100)]:
    check(-f4(x) - (-x - 1) == -4 / (x - 2), "Ex4 asymptote de |f| en -inf : y = -x - 1")
check(-f4(F(0)) == 1, "Ex4 |f| passe par (0,1)")
def nsol4(m):
    # f(x) = m <=> x^2 - (1 + m)x + 2 + 2m = 0, x != 2
    D = (1 + m) ** 2 - 4 * (2 + 2 * m)
    return 0 if D < 0 else (1 if D == 0 else 2)
for m in [F(k, 4) for k in range(-40, 60)]:
    want = 2 if (m < -1 or m > 7) else (1 if m in (-1, 7) else 0)
    check(nsol4(m) == want, f"Ex4 nombre de solutions m = {m}")
    check(2 * 2 - (1 + m) * 2 + 2 + 2 * m != 0, "Ex4 2 n'est jamais solution")

print(f"all {ok} checks passed")
