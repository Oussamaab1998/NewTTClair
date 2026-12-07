"""Checks every value in M_LIMITES_ASYMPTOTES.md (3eme Maths, A4 3s-analyse-a)."""
from fractions import Fraction as F
import math, random

random.seed(7)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-60, 60), random.randint(1, 13)) for _ in range(300)]
grid = [F(k, 8) for k in range(-80, 81)]
close = lambda a, b, tol=1e-9: abs(a - b) <= tol * max(1.0, abs(b))
big = [10.0 ** k for k in range(3, 9)]

# ---------- Ex1 : double radical, parametre, x - E(x)
for x in [10.0 ** (-k) * s for k in range(2, 8) for s in (1, -1)]:
    v = (math.sqrt(x + 4) - math.sqrt(4 - x)) / x
    check(close(v, 2 / (math.sqrt(x + 4) + math.sqrt(4 - x)), 1e-6) and abs(v - 0.5) < 1e-2, "1) -> 1/2")
for x in [1 + 10.0 ** (-k) for k in range(2, 8)] + [2.0, 5.0]:
    v = (math.sqrt(x + 3) - math.sqrt(2 * x + 2)) / (x - 1)
    check(close(v, -1 / (math.sqrt(x + 3) + math.sqrt(2 * x + 2)), 1e-6), "2) conjugue")
check(-1 / (2 + 2) == -0.25, "limite a droite -1/4")
for a in [F(k, 4) for k in range(-12, 13)]:
    check(((a * 1 + 1 - 2) == F(-1, 4)) == (a == F(3, 4)), "a = 3/4")
g = lambda x: x - math.floor(x)
hh = lambda x: g(x) * (g(x) - 1)
for n in range(-3, 4):
    for e in [F(1, 10 ** k) for k in range(1, 7)]:
        check(g(n + e) == e and g(n - e) == 1 - e, "g a droite et a gauche de n")
        check(hh(n + e) == e * (e - 1) and hh(n - e) == (1 - e) * (-e), "h pres de n")
    check(hh(F(n)) == 0, "h(n) = 0")
for x in grid:
    n = math.floor(x)
    check(hh(x) == (x - n) * (x - n - 1), "h sur [n, n+1[")
    check(-F(1, 4) <= hh(x) <= 0, "-1/4 <= h <= 0")
check(hh(F(1, 2)) == -F(1, 4), "h(1/2) = -1/4")

# ---------- Ex2 : f(x) = sqrt(x^2 + x + 1) + x
f = lambda x: math.sqrt(x * x + x + 1) + x
for x in rats:
    check(x * x + x + 1 == (x + F(1, 2)) ** 2 + F(3, 4), "forme canonique")
for x in [float(r) for r in rats] + [1e3, -1e3, 1e6, -1e6]:
    s_ = math.sqrt(x * x + x + 1)
    check(s_ > abs(x + 0.5), "sqrt > |x + 1/2|")
    check(f(x) - (2 * x + 0.5) > 0 and f(x) + 0.5 > 0, "positions")
    if x > -50:
        check(close(f(x) - (2 * x + 0.5), 0.75 / (s_ + x + 0.5), 1e-6), "f - (2x+1/2) = (3/4)/(...)")
for X in big:
    check(abs(f(X) - (2 * X + 0.5)) < 1 / X, "asymptote y = 2x + 1/2 en +inf")
    check(abs(f(-X) + 0.5) < 1 / X, "asymptote y = -1/2 en -inf")
    x = -X
    check(close(f(x), (1 + 1 / x) / (-(math.sqrt(1 + 1 / x + 1 / x ** 2) + 1)), 1e-6), "ecriture en -inf")
    check(f(X) > X, "g(x)/x = f(x) -> +inf")
    s_ = math.sqrt(x * x + x + 1)
    gplus = x * 0.75 / (s_ - x - 0.5)      # = x (f(x) + 1/2), stable form
    check(abs(gplus + 3 / 8) < 1 / X ** 0.5, "g(x) + x/2 -> -3/8 en -inf")
for x in [-1e2, -1e3, -1e4]:
    s_ = math.sqrt(x * x + x + 1)
    check(close(f(x) + 0.5, 0.75 / (s_ - x - 0.5), 1e-6), "f + 1/2 = (3/4)/(sqrt - x - 1/2)")
check(F(3, 4) / -2 == F(-3, 8), "limite -3/8")

print(f"all {ok} checks passed")
