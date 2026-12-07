"""Checks every value used in ETUDE_FONCTIONS.md (4ème, unit 4s-analyse-a)."""
from fractions import Fraction as F
import math

n_ok = 0


def ok(cond, label):
    global n_ok
    if not cond:
        raise SystemExit('FAIL: ' + label)
    n_ok += 1


def close(a, b, tol=1e-7):
    return abs(a - b) <= tol * max(1.0, abs(b))


def nd(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)


grid = [F(k, 16) for k in range(-200, 201)]

# ---------- Exercice 1 : f(x) = (x² + 3)/(x + 1)
f1 = lambda x: (x * x + 3) / (x + 1)
for x in grid:
    if x != -1:
        ok(f1(x) == x - 1 + 4 / (x + 1), 'Ex1 f = x - 1 + 4/(x+1)')
        d = (2 * x * (x + 1) - (x * x + 3)) / (x + 1) ** 2
        ok(d == (x * x + 2 * x - 3) / (x + 1) ** 2, "Ex1 f'(x) = (x²+2x-3)/(x+1)²")
        ok(f1(-2 - x) + f1(x) == -4, 'Ex1 centre I(-1,-2): f(-2-x) + f(x) = -4')
        ok((f1(x) - (x - 1) > 0) == (x > -1), 'Ex1 C above Δ iff x > -1')
        ok(f1(x) != 0, 'Ex1 f never 0')
ok(f1(F(1)) == 2 and f1(F(-3)) == -6 and f1(F(0)) == 3, 'Ex1 f(1)=2, f(-3)=-6, f(0)=3')
ok((0 + 0 - 3) / F(1) == -3, "Ex1 f'(0) = -3, T: y = -3x + 3")


def n_sol(m):
    # f(x) = m <=> x² - m x + 3 - m = 0 (x != -1; x = -1 gives 4 = 0, impossible)
    disc = m * m - 4 * (3 - m)
    return 0 if disc < 0 else (1 if disc == 0 else 2)


for m, want in [(-10, 2), (-6, 1), (-5, 0), (0, 0), (1, 0), (2, 1), (3, 2), (20, 2)]:
    ok(n_sol(F(m)) == want, f'Ex1 f(x)={m}: {want} solutions')
ok(f1(-1 + F(1, 10 ** 8)) > 10 ** 7 and f1(-1 - F(1, 10 ** 8)) < -10 ** 7, 'Ex1 limits at -1+ (+inf), -1- (-inf)')

# ---------- Exercice 2 : f(x) = x + sqrt(x² + 2x + 2)
f2 = lambda x: x + math.sqrt(x * x + 2 * x + 2)
d2 = lambda x: 1 + (x + 1) / math.sqrt(x * x + 2 * x + 2)
dd2 = lambda x: 1 / ((x + 1) ** 2 + 1) ** 1.5
for k in range(-400, 401):
    x = k / 20
    ok(close(nd(f2, x), d2(x), 1e-6), "Ex2 f'(x)")
    ok(close(nd(d2, x), dd2(x), 1e-5), "Ex2 f''(x) = 1/((x+1)²+1)^(3/2)")
    ok(0 < d2(x) < 2, "Ex2 0 < f' < 2")
    ok(f2(x) - (2 * x + 1) > 0, 'Ex2 C above y = 2x+1')
    ok(close(f2(x) - (x + 1), math.sqrt((x + 1) ** 2 + 1) - 1, 1e-9), 'Ex2 f - T = sqrt((x+1)²+1) - 1')
    ok(f2(x) >= x + 1 - 1e-12, 'Ex2 C above its tangent y = x + 1')
    ok(f2(x) > -1, 'Ex2 f > -1')
    ok(close(math.sqrt((x + 1) ** 2 + 1) - (x + 1), 1 / (math.sqrt((x + 1) ** 2 + 1) + x + 1)), 'Ex2 conjugate at +inf')
for k in range(-400, 0):
    x = k / 20
    ok(close(f2(x), (2 * x + 2) / (math.sqrt(x * x + 2 * x + 2) - x)), 'Ex2 f = (2x+2)/(sqrt A - x)')
ok(close(f2(-1e7), -1, 1e-5), 'Ex2 lim at -inf = -1')
ok(abs(f2(1e7) - (2e7 + 1)) < 1e-6, 'Ex2 f(x) - (2x+1) -> 0 at +inf')
ok(f2(-1) == 0 and d2(-1) == 1 and close(f2(0), math.sqrt(2)), "Ex2 f(-1)=0, f'(-1)=1, f(0)=√2")
phi = lambda x: f2(x) - 3 * x
ok(phi(1) > 0 > phi(1.5), 'Ex2 φ(1) > 0 > φ(1.5)')
ok(all(phi(k / 100) > phi((k + 1) / 100) for k in range(-500, 500)), 'Ex2 φ strictly decreasing')
a = (1 + math.sqrt(7)) / 3
ok(close(f2(a), 3 * a, 1e-12) and 1 < a < 1.5, 'Ex2 α = (1+√7)/3')
ok(3 * a * a - 2 * a - 2 < 1e-12, 'Ex2 3α² - 2α - 2 = 0')

print(f'all {n_ok} checks passed')
