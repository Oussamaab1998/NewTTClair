"""Checks every value used in DERIVABILITE.md (4ème, unit 4s-analyse-a)."""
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


# ---------- Exercice 1 : f(x) = 2 + sqrt(x² - 4) on [2, +inf[
f1 = lambda x: 2 + math.sqrt(x * x - 4)
d1 = lambda x: x / math.sqrt(x * x - 4)
dd1 = lambda x: -4 / (x * x - 4) ** 1.5
for k in range(1, 400):
    x = 2 + k / 20
    ok(close(nd(f1, x), d1(x), 1e-5), "Ex1 f'(x) = x/sqrt(x²-4)")
    ok(close(nd(d1, x), dd1(x), 1e-4), "Ex1 f''(x) = -4/(x²-4)^(3/2)")
    ok(d1(x) > 0 and dd1(x) < 0, "Ex1 f' > 0, f'' < 0")
    ok(close(math.sqrt(x * x - 4) / (x - 2), math.sqrt((x + 2) / (x - 2))), 'Ex1 rate = sqrt((x+2)/(x-2))')
    ok(f1(x) - (x + 2) < 0 and close(math.sqrt(x * x - 4) - x, -4 / (math.sqrt(x * x - 4) + x)), 'Ex1 f - (x+2) = -4/(sqrt+x) < 0')
ok((f1(2 + 1e-12) - 2) / 1e-12 > 1e5, 'Ex1 right rate at 2 -> +inf')
ok(f1(2.5) == 3.5 and close(d1(2.5), 5 / 3), "Ex1 f(5/2) = 7/2, f'(5/2) = 5/3")
ok(F(5, 3) * (0 - F(5, 2)) + F(7, 2) == F(-2, 3), 'Ex1 T: y = 5x/3 - 2/3')
ok(abs(f1(1e8) - (1e8 + 2)) < 1e-6, 'Ex1 f(x) - (x+2) -> 0')
for k in range(0, 400):
    x = 2 + k / 20
    r = math.sqrt(x * x - 4)
    ok(close(f1(x) - (5 * x / 3 - 2 / 3), -4 * (2 * x - 5) ** 2 / (3 * (3 * r + 5 * x - 8)), 1e-9), 'Ex1 f - T = -4(2x-5)²/(3(3√(x²-4)+5x-8))')
    ok(3 * r + 5 * x - 8 > 0, 'Ex1 denominator > 0')
    if x > 2:
        ok(close(dd1(x), -4 / ((x * x - 4) * r)), "Ex1 f'' in √ form")
for x in [F(k, 7) for k in range(-30, 31)]:
    ok(9 * (x * x - 4) - (5 * x - 8) ** 2 == -4 * (2 * x - 5) ** 2, 'Ex1 9(x²-4) - (5x-8)² = -4(2x-5)²')
for k in range(1, 300):
    x = 2 + k / 15
    ok(f1(x) <= 5 * x / 3 - 2 / 3 + 1e-12, 'Ex1 C below its tangent T (concave)')

# ---------- Exercice 2 : f(x) = 1 + 1/(1+x) on [1,2]
f2 = lambda x: 1 + 1 / (1 + x)
grid = [1 + F(k, 400) for k in range(401)]
ok(all(abs(-1 / (1 + x) ** 2) <= F(1, 4) for x in grid), "Ex2 |f'| <= 1/4 on [1,2]")
ok(f2(F(1)) == F(3, 2) and f2(F(2)) == F(4, 3), 'Ex2 f(1)=3/2, f(2)=4/3, f(I) = [4/3,3/2]')
phi = lambda x: f2(x) - x
ok(phi(F(1)) == F(1, 2) and phi(F(2)) == F(-2, 3), 'Ex2 phi(1)=1/2, phi(2)=-2/3')
ok(all(phi(grid[i]) > phi(grid[i + 1]) for i in range(400)), 'Ex2 phi strictly decreasing')
r2 = math.sqrt(2)
ok(close(f2(r2), r2, 1e-12), 'Ex2 α = sqrt 2')
ok(all((f2(x) - x) * (1 + x) == 2 - x * x for x in grid), 'Ex2 f(x) = x <=> x² = 2')
for x in grid:
    ok(abs(f2(float(x)) - r2) <= abs(float(x) - r2) / 4 + 1e-15, 'Ex2 |f(x)-√2| <= |x-√2|/4')
u = [F(3, 2)]
for _ in range(3):
    u.append(f2(u[-1]))
ok(u == [F(3, 2), F(7, 5), F(17, 12), F(41, 29)], 'Ex2 iterates 3/2, 7/5, 17/12, 41/29')
ok(abs(41 / 29 - r2) <= abs(1.5 - r2) / 64, 'Ex2 |41/29 - √2| <= |3/2-√2|/64')
ok(abs(1.5 - r2) < 0.1 and 0.1 / 64 < 0.002, 'Ex2 bound < 0.002')
ok(all(F(4, 3) <= f2(x) <= F(3, 2) for x in grid), 'Ex2 f(I) in I')

# ---------- Exercice 3 : f(x) = x/sqrt(1+x²), g(x) = f(tan x) = sin x
f3 = lambda x: x / math.sqrt(1 + x * x)
for k in range(-300, 301):
    x = k / 30
    ok(close(nd(f3, x), (1 + x * x) ** -1.5, 1e-6), "Ex3 f'(x) = (1+x²)^(-3/2)")
    ok(close(nd(lambda t: (1 + t * t) ** -1.5, x), -3 * x * (1 + x * x) ** -2.5, 1e-5), "Ex3 f''(x) = -3x(1+x²)^(-5/2)")
    ok((f3(x) - x) * x <= 1e-15, 'Ex3 C above y=x for x<0, below for x>0')
    w = math.sqrt(1 + x * x)
    ok(close(nd(f3, x), 1 / ((1 + x * x) * w), 1e-6), "Ex3 f' = 1/((1+x²)√(1+x²))")
    ok(close(nd(lambda t: (1 + t * t) * math.sqrt(1 + t * t), x), 3 * x * w, 1e-6), "Ex3 u' = 3x√(1+x²)")
    ok(close(-3 * x / ((1 + x * x) ** 3) * w, -3 * x / ((1 + x * x) ** 2 * w), 1e-12), "Ex3 f'' in √ form")
for k in range(-149, 150):
    t = k * math.pi / 300
    ok(close(f3(math.tan(t)), math.sin(t), 1e-9), 'Ex3 f(tan x) = sin x')
    ok(close((1 + math.tan(t) ** 2) ** -1.5 * (1 + math.tan(t) ** 2), math.cos(t), 1e-9), "Ex3 g'(x) = cos x")
ok(abs(f3(1e9) - 1) < 1e-9 and abs(f3(-1e9) + 1) < 1e-9, 'Ex3 limits ±1')

print(f'all {n_ok} checks passed')
