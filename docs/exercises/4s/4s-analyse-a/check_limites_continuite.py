"""Checks every value used in LIMITES_CONTINUITE.md (4ème, unit 4s-analyse-a)."""
from fractions import Fraction as F
import math

n_ok = 0


def ok(cond, label):
    global n_ok
    if not cond:
        raise SystemExit('FAIL: ' + label)
    n_ok += 1


def close(a, b, tol=1e-9):
    return abs(a - b) <= tol * max(1.0, abs(b))


grid = [F(k, 16) for k in range(-200, 201)]

# ---------- Exercice 1 : f(x) = x - 1 + 1/(x - 1) (the curve given in the annexe)
f1 = lambda x: x - 1 + 1 / (x - 1)
for x in grid:
    if x != 1:
        ok(f1(x) == (x * x - 2 * x + 2) / (x - 1), 'Ex1 f = (x²-2x+2)/(x-1)')
        ok(f1(x) - (x - 1) == 1 / (x - 1), 'Ex1 f - (x-1) = 1/(x-1)')
ok(f1(F(0)) == -2 and f1(F(2)) == 2 and f1(F(3)) == F(5, 2), 'Ex1 A(0,-2), B(2,2), f(3)=5/2')
d1 = lambda x: 1 - 1 / (x - 1) ** 2
ok(d1(F(0)) == 0 and d1(F(2)) == 0, 'Ex1 extrema at 0 and 2')
ok(all(d1(x) > 0 for x in grid if x < 0 or x > 2), 'Ex1 f increasing on ]-inf,0] and [2,+inf[')
ok(all(d1(x) < 0 for x in grid if 0 < x < 2 and x != 1), 'Ex1 f decreasing on [0,1[ and ]1,2]')
ok(f1(F(10 ** 9)) / F(10 ** 9) - 1 < F(1, 10 ** 8), 'Ex1 f(x)/x -> 1')
ok(f1(1 + F(1, 10 ** 9)) > 10 ** 8 and f1(1 - F(1, 10 ** 9)) < -10 ** 8, 'Ex1 limits at 1+ (+inf) and 1- (-inf)')
ok(all(f1(x) <= F(5, 2) and f1(x) >= 2 for x in grid if 2 <= x <= 3), 'Ex1 f([2,3]) = [2,5/2]')
# number of solutions of f(x) = m, counted with the exact roots of x² - (2+m)x + (2+m) = 0 (x != 1)


def n_sol(m):
    # f(x) = m  <=>  x² - 2x + 2 = m(x - 1)  <=>  x² - (2+m)x + (2+m) = 0
    disc = (2 + m) ** 2 - 4 * (2 + m)
    if disc < 0:
        return 0
    if disc == 0:
        return 1
    return 2


for m, want in [(-5, 2), (-2, 1), (-1, 0), (0, 0), (1, 0), (F(3, 2), 0), (2, 1), (3, 2), (10, 2)]:
    ok(n_sol(F(m)) == want, f'Ex1 number of solutions of f(x)={m} is {want}')
ok(n_sol(F(1)) == 0, 'Ex1 f(x)=1 has no solution, so D(f∘f) = R\\{1}')
ok(n_sol(F(0)) == 0, 'Ex1 f(x)=0 has no solution, so h = 1/f is defined on R\\{1}')
ok(abs(1 / f1(1 + F(1, 10 ** 6))) < F(1, 10 ** 5), 'Ex1 lim 1/f at 1 = 0 (prolongement h(1)=0)')
ok(f1(1 / F(10 ** 9)) + 2 < F(1, 10 ** 8), 'Ex1 lim f(1/x) at +inf = f(0) = -2')
ok(f1(1 + F(1, 10 ** 6)) > 10 ** 5 and f1(f1(1 + F(1, 10 ** 6))) > 10 ** 5, 'Ex1 lim f(f(x)) at 1+ = +inf')

# ---------- Exercice 2 : f(x) = x + 1 + sqrt(x²+1) (x <= 0), (x³+2)/(x²+1) (x > 0)


def f2(x):
    x = float(x)
    return x + 1 + math.sqrt(x * x + 1) if x <= 0 else (x ** 3 + 2) / (x * x + 1)


ok(close(f2(-1e8), 1, 1e-6), 'Ex2 lim at -inf = 1')
ok(close(-1e4 + math.sqrt(1e8 + 1), 1 / (math.sqrt(1e8 + 1) + 1e4)), 'Ex2 conjugate form x + sqrt(x²+1) = 1/(sqrt(x²+1) - x)')
q = lambda x: (x ** 3 + 2) / (x * x + 1)
for x in grid:
    if x > 0:
        ok(q(x) - x == (2 - x) / (x * x + 1), 'Ex2 f(x) - x = (2-x)/(x²+1)')
        d = (3 * x * x * (x * x + 1) - 2 * x * (x ** 3 + 2)) / (x * x + 1) ** 2
        ok(d == x * (x - 1) * (x * x + x + 4) / (x * x + 1) ** 2, "Ex2 f'(x) factorised")
ok(q(F(2)) == 2, 'Ex2 C cuts Δ at (2,2)')
ok(q(F(10 ** 6)) - 10 ** 6 < F(1, 10 ** 5), 'Ex2 f(x) - x -> 0 at +inf')
ok(close(f2(1e-9), 2, 1e-6) and f2(0) == 2, 'Ex2 continuity at 0, f(0)=2')
ok(all(1 + float(x) / math.sqrt(float(x) ** 2 + 1) > 0 for x in grid if x < 0), "Ex2 f' > 0 on ]-inf,0[")
ok(q(F(1)) == F(3, 2), 'Ex2 f(1) = 3/2')
ok(f2(F(-3, 4)) == 1.5, 'Ex2 f(-3/4) = 3/2')
ok(q(F(5, 2)) == F(141, 58) and q(F(5, 2)) < F(5, 2), 'Ex2 f(2.5) = 141/58 < 5/2')
ok(q(F(11, 4)) == F(1459, 548) and q(F(11, 4)) > F(5, 2), 'Ex2 f(2.75) = 1459/548 > 5/2')
ok(all(f2(x) <= 2 for x in grid if x <= 1), 'Ex2 f <= 2 on ]-inf,1], so f(x)=5/2 has no solution there')
# number of solutions of f(x) = m (dense sampling, counting sign changes of f - m)


def count(m):
    xs = [-60 + k * 0.0005 for k in range(240001)]
    c, prev = 0, f2(xs[0]) - m
    for x in xs[1:]:
        v = f2(x) - m
        if v == 0 or (prev != 0 and (v > 0) != (prev > 0)):
            c += 1
        prev = v
    return c


for m, want in [(0.5, 0), (1.2, 1), (1.75, 3), (3, 1)]:
    ok(count(m) == want, f'Ex2 f(x)={m} has {want} solutions')
ok(f2(0) == 2 and q(F(2)) == 2, 'Ex2 f(x)=2 has exactly the solutions 0 and 2')
ok(f2(-0.75) == 1.5 and q(F(1)) == F(3, 2), 'Ex2 f(x)=3/2 has exactly the solutions -3/4 and 1')

# ---------- Exercice 3 : f(x) = x + x² sin(1/x) (x < 0), sqrt(x+4) - 2 (x >= 0)


def f3(x):
    return x + x * x * math.sin(1 / x) if x < 0 else math.sqrt(x + 4) - 2


for k in range(1, 400):
    x = -k / 50
    ok(x - x * x <= f3(x) <= x + x * x, 'Ex3 x - x² <= f(x) <= x + x²')
ok(abs(f3(-1e-6)) < 2e-6, 'Ex3 lim at 0- = 0 = f(0)')
ok(close(f3(-1e7) / -1e7, 2, 1e-6), 'Ex3 lim f(x)/x at -inf = 2')
ok(f3(1e12) / 1e12 < 1e-5 and f3(1e12) > 1e5, 'Ex3 lim f = +inf and f(x)/x -> 0 at +inf')
ok(close((math.sqrt(4 + 1e-8) - 2) / 1e-8, 0.25, 1e-6), 'Ex3 lim f(x)/x at 0+ = 1/4')
ok(close(f3(-1e-8) / -1e-8, 1, 1e-6), 'Ex3 lim f(x)/x at 0- = 1')
h3 = lambda x: f3(x) - math.cos(x)
ok(h3(0) == -1 and h3(math.pi / 2) > 0, 'Ex3 h(0) = -1 < 0 < h(pi/2)')
ok(all(h3(k * math.pi / 2000) < h3((k + 1) * math.pi / 2000) for k in range(1000)), 'Ex3 h strictly increasing on [0,pi/2]')
ok(h3(1.25) < 0 < h3(1.5), 'Ex3 1.25 < α < 1.5')
ok(f3(0) == 0 and f3(1e12) > 1e5 and all(f3(k / 10) < f3((k + 1) / 10) for k in range(0, 1000)), 'Ex3 f([0,+inf[) = [0,+inf[')
phi = lambda x: f3(x * x)
ok(close(phi(1e7) / 1e7, 1, 1e-6), 'Ex3 lim φ(x)/x = 1')
ok(close(phi(1e7) - 1e7, -2, 1e-6), 'Ex3 lim φ(x) - x = -2')
for k in range(1, 200):
    x = k / 10
    ok(close(math.sqrt(x * x + 4) - x, 4 / (math.sqrt(x * x + 4) + x), 1e-12), 'Ex3 conjugate √(x²+4) - x')
ok(all(abs(f1(F(10 ** j)) / 10 ** j - (1 - F(1, 10 ** j) + (f1(F(10 ** j)) - (10 ** j - 1)) / 10 ** j)) == 0 for j in range(1, 8)), 'Ex1 f(x)/x decomposition')

print(f'all {n_ok} checks passed')
