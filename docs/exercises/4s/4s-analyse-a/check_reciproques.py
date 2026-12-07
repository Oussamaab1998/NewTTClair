"""Checks every value used in RECIPROQUES.md (4ème, unit 4s-analyse-a)."""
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


# ---------- Exercice 1 : f(x) = x²/(x²+1) on [0, +inf[
f1 = lambda x: x * x / (x * x + 1)
g1 = lambda y: math.sqrt(y / (1 - y))
for k in range(1, 400):
    x = k / 40
    ok(close(nd(f1, x), 2 * x / (x * x + 1) ** 2), "Ex1 f'(x) = 2x/(x²+1)²")
    ok(close(g1(f1(x)), x, 1e-9), 'Ex1 f^-1(f(x)) = x')
for k in range(0, 100):
    y = k / 100
    ok(0 <= y < 1 and close(f1(g1(y)), y, 1e-9), 'Ex1 f(f^-1(y)) = y on [0,1[')
ok(f1(F(1)) == F(1, 2) and f1(F(2)) == F(4, 5) and f1(F(0)) == 0, 'Ex1 f(1)=1/2, f(2)=4/5, f(0)=0')
ok(F(2 * 1, (1 + 1) ** 2) == F(1, 2), "Ex1 f'(1) = 1/2")
ok(close(nd(g1, 0.5), 2), "Ex1 (f^-1)'(1/2) = 2")
ok(close(f1(1e6), 1, 1e-9), 'Ex1 lim f = 1 (asymptote y=1)')
ok(g1(1 - 1e-12) > 1e5, 'Ex1 lim f^-1 at 1- = +inf (asymptote x=1)')
ok(F(2) * (0 - F(1, 2)) + 1 == 0, 'Ex1 tangent to C\' at (1/2,1): y = 2x')

# ---------- Exercice 2 : f(x) = x - 2 sqrt x on [1, +inf[
f2 = lambda x: x - 2 * math.sqrt(x)
g2 = lambda y: y + 2 + 2 * math.sqrt(y + 1)
for k in range(1, 400):
    x = 1 + k / 20
    ok(close(nd(f2, x), 1 - 1 / math.sqrt(x)), "Ex2 f'(x) = 1 - 1/sqrt x")
    ok(1 - 1 / math.sqrt(x) > 0, "Ex2 f' > 0 on ]1,+inf[")
    ok(close(g2(f2(x)), x, 1e-9), 'Ex2 f^-1(f(x)) = x')
    ok(f2(x) < x, 'Ex2 C below Δ')
    y = -1 + k / 20
    ok(close(nd(g2, y), 1 + 1 / math.sqrt(y + 1), 1e-5), "Ex2 (f^-1)'(y) = 1 + 1/sqrt(y+1)")
    ok(close(math.sqrt(x) - 1, math.sqrt(f2(x) + 1)), 'Ex2 sqrt x - 1 = sqrt(f(x)+1)')
ok(f2(1) == -1 and f2(4) == 0, 'Ex2 f(1)=-1, f(4)=0')
ok(F(1) / (1 - F(1, 2)) == 2 and close(nd(g2, 0), 2), "Ex2 (f^-1)'(0) = 2")
ok((g2(-1 + 1e-12) - 1) / 1e-12 > 1e5, 'Ex2 f^-1 not derivable at -1 (rate -> +inf)')
ok(close((g2(-1 + 1e-4) - 1) / 1e-4, 1 + 2 / math.sqrt(1e-4)), 'Ex2 rate = 1 + 2/sqrt(y+1)')
ok(g2(-1) == 1 and g2(0) == 4, 'Ex2 f^-1(-1)=1, f^-1(0)=4')
ok(f2(1e10) > 1e9, 'Ex2 lim f = +inf')

# ---------- Exercice 3 : h(x) = f(cos² x) = tan x, k = h^-1 (= tan^-1 on [0,+inf[)
f3 = lambda t: math.sqrt((1 - t) / t)
for j in range(0, 300):
    x = j * (math.pi / 2) / 300
    ok(close(f3(math.cos(x) ** 2), math.tan(x), 1e-9), 'Ex3 f(cos²x) = tan x')
k3 = math.atan
ok(k3(0) == 0 and close(k3(1), math.pi / 4) and close(k3(math.sqrt(3)), math.pi / 3) and close(k3(1 / math.sqrt(3)), math.pi / 6), 'Ex3 k values')
ok(close(k3(1e12), math.pi / 2), 'Ex3 lim k = pi/2')
for j in range(1, 400):
    x = j / 20
    ok(close(nd(k3, x), 1 / (1 + x * x)), "Ex3 k'(x) = 1/(1+x²)")
    ok(close(k3(x) + k3(1 / x), math.pi / 2, 1e-12), 'Ex3 k(x) + k(1/x) = pi/2')
    ok(0 <= k3(x) <= x, 'Ex3 0 <= k(x) <= x')
    ok(close(-1 / (x * x) / (1 + 1 / (x * x)), -1 / (1 + x * x)), "Ex3 derivative of k(1/x) = -1/(1+x²)")
ok(close(k3(1e-8) / 1e-8, 1), 'Ex3 lim k(x)/x at 0 = 1')

print(f'all {n_ok} checks passed')
