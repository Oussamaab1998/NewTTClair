"""Checks every value used in PRIMITIVES.md (4ème, unit 4s-analyse-a)."""
from fractions import Fraction as F
import math

n_ok = 0


def ok(cond, label):
    global n_ok
    if not cond:
        raise SystemExit('FAIL: ' + label)
    n_ok += 1


def close(a, b, tol=1e-6):
    return abs(a - b) <= tol * max(1.0, abs(b))


def nd(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)


# ---------- Exercice 1 : list of primitives
pairs = [
    ('f1', lambda x: 3 * x * x - 4 * x + 1, lambda x: x ** 3 - 2 * x * x + x, [k / 10 for k in range(-50, 51)]),
    ('f2', lambda x: (2 * x + 1) * (x * x + x + 3) ** 3, lambda x: (x * x + x + 3) ** 4 / 4, [k / 10 for k in range(-30, 31)]),
    ('f3', lambda x: 1 / (x - 2) ** 2, lambda x: -1 / (x - 2), [2 + k / 10 for k in range(1, 60)]),
    ('f4', lambda x: x / math.sqrt(x * x + 5), lambda x: math.sqrt(x * x + 5), [k / 10 for k in range(-50, 51)]),
    ('f5', lambda x: (x + 1) / (x * x + 2 * x + 3) ** 2, lambda x: -1 / (2 * (x * x + 2 * x + 3)), [k / 10 for k in range(-50, 51)]),
    ('f6', lambda x: 1 / math.sqrt(x) + 2 / x ** 3, lambda x: 2 * math.sqrt(x) - 1 / x ** 2, [k / 10 for k in range(1, 60)]),
]
for name, f, Fp, xs in pairs:
    for x in xs:
        ok(close(nd(Fp, x), f(x), 1e-5), f'Ex1 primitive of {name}')
ok(((-1) ** 2 + (-1) + 3) ** 4 == 81, 'Ex1 F(-1) = 0 gives constant -81/4')
G = lambda x: (x - 1) * math.sqrt(2 * x + 1)
for k in range(-4, 60):
    x = k / 10
    ok(close(nd(G, x), 3 * x / math.sqrt(2 * x + 1), 1e-5), "Ex1 G' = 3x/sqrt(2x+1)")
ok(G(0) == -1, 'Ex1 G(0) = -1, primitive vanishing at 0 is G + 1')
for x in [F(k, 7) for k in range(-6, 40)]:
    ok(2 * x + 1 + x - 1 == 3 * x, 'Ex1 (2x+1) + (x-1) = 3x')

# ---------- Exercice 2 : F(x) = (a x² + b x + c) sqrt(x+1), primitive of x²/sqrt(x+1)
a, b, c = F(2, 5), F(-8, 15), F(16, 15)
ok(5 * a == 1 * 2 and 4 * a + 3 * b == 0 and 2 * b + c == 0, 'Ex2 system 5a=2, 4a+3b=0, 2b+c=0')
ok((a, b, c) == (F(2, 15) * 3, F(2, 15) * -4, F(2, 15) * 8), 'Ex2 F = (2/15)(3x²-4x+8)sqrt(x+1)')
Fp = lambda x: (2 / 15) * (3 * x * x - 4 * x + 8) * math.sqrt(x + 1)
for k in range(-9, 60):
    x = k / 10
    ok(close(nd(Fp, x), x * x / math.sqrt(x + 1), 1e-5), "Ex2 F' = x²/sqrt(x+1)")
    # numerator identity: 2(2ax+b)(x+1) + ax²+bx+c = 5a x² + (4a+3b) x + 2b + c
xs = [F(k, 9) for k in range(-8, 50)]
for x in xs:
    ok(2 * (2 * a * x + b) * (x + 1) + a * x * x + b * x + c == 2 * x * x, 'Ex2 numerator = 2x²')
ok(c == F(16, 15), 'Ex2 F(0) = 16/15')
H = lambda x: Fp(x) - 16 / 15
ok(all((H(k / 10) < 0) == (k < 0) for k in range(-9, 60) if k != 0) and abs(H(0)) < 1e-12, 'Ex2 sign of H')
K = lambda x: Fp(x) - 4 * math.sqrt(x + 1)
for k in range(-9, 60):
    x = k / 10
    ok(close(nd(K, x), (x * x - 2) / math.sqrt(x + 1), 1e-5), 'Ex2 K primitive of (x²-2)/sqrt(x+1)')

# ---------- Exercice 3 : f(x) = 1/(sqrt x (1+x)), F primitive vanishing at 1, G(x) = F(tan² x) = 2x - pi/2
Fe = lambda x: 2 * math.atan(math.sqrt(x)) - math.pi / 2  # closed form (Maths), used only to check
for k in range(1, 200):
    x = k / 20
    ok(close(nd(Fe, x), 1 / (math.sqrt(x) * (1 + x)), 1e-5), 'Ex3 closed form is a primitive')
ok(abs(Fe(1)) < 1e-15, 'Ex3 F(1) = 0')
for k in range(1, 100):
    t = k * (math.pi / 2) / 100
    tt = math.tan(t)
    ok(close(2 * tt * (1 + tt * tt) / (tt * (1 + tt * tt)), 2), "Ex3 G'(x) = 2")
    ok(close(Fe(tt * tt), 2 * t - math.pi / 2, 1e-9), 'Ex3 G(x) = 2x - pi/2')
ok(close(Fe(3), math.pi / 6) and close(Fe(1 / 3), -math.pi / 6), 'Ex3 F(3) = pi/6, F(1/3) = -pi/6')
ok(close(Fe(1e14), math.pi / 2, 1e-6), 'Ex3 lim F = pi/2')
for k in range(1, 200):
    x = k / 20
    ok(abs(Fe(x) + Fe(1 / x)) < 1e-12, 'Ex3 F(x) + F(1/x) = 0')

print(f'all {n_ok} checks passed')
