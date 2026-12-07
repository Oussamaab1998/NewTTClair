"""Checks every value and identity used in CH11_ACTIVITES_ALGEBRIQUES.md (1ère année, Activités algébriques).
Polynomials are coefficient lists of Fractions (index = degree); identities are checked coefficient by
coefficient AND on random rationals."""
from fractions import Fraction as F
import math, random

random.seed(11)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def P(*c):  # P(c0, c1, c2, ...) = c0 + c1 x + c2 x^2 + ...
    return trim([F(v) for v in c])
def trim(c):
    c = list(c)
    while len(c) > 1 and c[-1] == 0:
        c.pop()
    return c
def add(p, q):
    n = max(len(p), len(q))
    return trim([(p[i] if i < len(p) else 0) + (q[i] if i < len(q) else 0) for i in range(n)])
def neg(p): return [-v for v in p]
def sub(p, q): return add(p, neg(q))
def mul(p, q):
    r = [F(0)] * (len(p) + len(q) - 1)
    for i, a in enumerate(p):
        for j, b in enumerate(q):
            r[i + j] += a * b
    return trim(r)
def pw(p, n):
    r = P(1)
    for _ in range(n):
        r = mul(r, p)
    return r
def sc(k, p): return trim([F(k) * v for v in p])
def ev(p, x): return sum(c * x ** i for i, c in enumerate(p))

rats = [F(random.randint(-90, 90), random.randint(1, 12)) for _ in range(300)]
def same(p, q, msg):
    check(p == q, msg + " (coefficients)")
    for x in rats:
        check(ev(p, x) == ev(q, x), msg + " (valeurs)")

X = P(0, 1)
# ================= Exercice 1 =================
E = sub(pw(P(-3, 2), 2), pw(P(1, 1), 2))       # (2x-3)^2 - (x+1)^2
same(pw(P(-3, 2), 2), P(9, -12, 4), "(2x-3)^2 = 4x^2 - 12x + 9")
same(pw(P(1, 1), 2), P(1, 2, 1), "(x+1)^2 = x^2 + 2x + 1")
same(E, P(8, -14, 3), "E = 3x^2 - 14x + 8")
same(E, mul(P(-4, 1), P(-2, 3)), "E = (x-4)(3x-2)")
same(sub(P(-3, 2), P(1, 1)), P(-4, 1), "(2x-3) - (x+1) = x - 4")
same(add(P(-3, 2), P(1, 1)), P(-2, 3), "(2x-3) + (x+1) = 3x - 2")
check(ev(E, F(0)) == 8 and ev(E, F(-1)) == 25 and ev(E, F(4)) == 0, "E(0) = 8, E(-1) = 25, E(4) = 0")
check((2 * -1 - 3) ** 2 - (-1 + 1) ** 2 == 25, "E(-1) par la forme de depart")
# E(sqrt2) = 3*2 - 14 sqrt2 + 8 = 14 - 14 sqrt2 : coefficients (rational part, sqrt2 part)
c = E
rat = c[0] + c[2] * 2          # x^2 = 2
irr = c[1]                     # x = sqrt2
check((rat, irr) == (14, -14), "E(sqrt2) = 14 - 14 sqrt2")
check(math.isclose(ev([float(v) for v in E], math.sqrt(2)), 14 - 14 * math.sqrt(2)), "E(sqrt2) float")
check(ev(E, F(2, 3)) == 0, "E(2/3) = 0")
check(3 * F(196, 9) == F(196, 3) == 14 * F(14, 3) and ev(E, F(14, 3)) == 8, "controle E(14/3) = 8")
grid = sorted(set(rats + [F(k, 6) for k in range(-60, 61)] + [F(4), F(2, 3), F(14, 3), F(0)]))
check([x for x in grid if ev(E, x) == 0] == [F(2, 3), F(4)], "E(x) = 0 seulement en 2/3 et 4 (grille)")
for x in grid:
    a_, b_ = x - 4, 3 * x - 2
    if a_ != 0 and b_ != 0:
        check(a_ * b_ != 0 and ((a_ * b_ > 0) == ((a_ > 0) == (b_ > 0))), "regle des signes : produit non nul")
same(sub(E, P(8)), mul(X, P(-14, 3)), "E - 8 = x(3x - 14)")
check([x for x in grid if ev(E, x) == 8] == [F(0), F(14, 3)], "E(x) = 8 seulement en 0 et 14/3 (grille)")
# 3. factorisations
same(P(1, -10, 25), pw(P(-1, 5), 2), "25x^2 - 10x + 1 = (5x - 1)^2")
G = sub(mul(P(-1, 1), P(3, 2)), pw(P(-1, 1), 2))
same(G, mul(P(-1, 1), P(4, 1)), "(x-1)(2x+3) - (x-1)^2 = (x-1)(x+4)")
same(sub(P(3, 2), P(-1, 1)), P(4, 1), "(2x+3) - (x-1) = x + 4")
same(P(-27, 0, 0, 8), mul(P(-3, 2), P(9, 6, 4)), "8x^3 - 27 = (2x-3)(4x^2+6x+9)")
same(P(8, 12, 6, 1), pw(P(2, 1), 3), "x^3 + 6x^2 + 12x + 8 = (x+2)^3")
check(3 * 2 ** 2 == 12 and 3 * 2 == 6 and 2 ** 3 == 8, "3 x^2 x 2 = 6x^2, 3 x 2^2 = 12x, 2^3 = 8")
# a^3 - b^3 and (a+b)^3 identities on random pairs
for a in rats[:40]:
    for b in rats[40:80]:
        check(a ** 3 - b ** 3 == (a - b) * (a * a + a * b + b * b), "a^3 - b^3")
        check((a + b) ** 3 == a ** 3 + 3 * a * a * b + 3 * a * b * b + b ** 3, "(a+b)^3")
        check((a - b) ** 3 == a ** 3 - 3 * a * a * b + 3 * a * b * b - b ** 3, "(a-b)^3")
# 4.
same(pw(P(1, 1), 3), P(1, 3, 3, 1), "(x+1)^3")
same(pw(P(-1, 1), 3), P(-1, 3, -3, 1), "(x-1)^3")
same(sub(pw(P(1, 1), 3), pw(P(-1, 1), 3)), P(2, 0, 6), "(x+1)^3 - (x-1)^3 = 6x^2 + 2")
check(21 ** 3 - 19 ** 3 == 2402 == 6 * 20 ** 2 + 2 and 21 ** 3 == 9261 and 19 ** 3 == 6859, "21^3 - 19^3 = 2402")
check(1001 ** 3 - 999 ** 3 == 6000002 == 6 * 1000 ** 2 + 2, "1001^3 - 999^3 = 6 000 002")
# 5.
check(1002 ** 2 == 1004004 == 1000 ** 2 + 2 * 1000 * 2 + 4, "1002^2")
check(998 ** 2 == 996004 == 1000 ** 2 - 2 * 1000 * 2 + 4, "998^2")
check(1002 * 998 == 999996 == 1000 ** 2 - 4, "1002 x 998")

# ================= Exercice 2 (basic) =================
same(pw(P(-3, 1), 2), P(9, -6, 1), "A = x^2 - 6x + 9")
same(mul(P(1, 2), P(-1, 2)), P(-1, 0, 4), "B = 4x^2 - 1")
same(pw(P(2, 1), 3), P(8, 12, 6, 1), "C = (x + 2)^3")
same(P(-16, 0, 9), mul(P(-4, 3), P(4, 3)), "D = (3x - 4)(3x + 4)")
same(P(25, 10, 1), pw(P(5, 1), 2), "E = (x + 5)^2")
same(add(mul(P(1, 1), P(-2, 1)), sc(3, P(1, 1))), pw(P(1, 1), 2), "F = (x + 1)^2")
same(P(-27, 0, 0, 1), mul(P(-3, 1), P(9, 3, 1)), "G = (x - 3)(x^2 + 3x + 9)")
H = sub(pw(P(-2, 1), 2), P(9))
same(H, mul(P(-5, 1), P(1, 1)), "H = (x - 5)(x + 1)")
same(H, P(-5, -4, 1), "H = x^2 - 4x - 5")
check(ev(H, F(0)) == -5 and ev(H, F(-1)) == 0, "H(0) = -5, H(-1) = 0")
# H(sqrt2) = (rational part, sqrt2 part): x^2 = 2, x = sqrt2
check((2 - 5, -4) == (-3, -4), "H(sqrt2) = -3 - 4 sqrt2")
check(abs((math.sqrt(2) - 2) ** 2 - 9 - (-3 - 4 * math.sqrt(2))) < 1e-12, "H(sqrt2) numerique")

# ================= Exercice 3 (hard) =================
Pp = P(9, 0, -10, 0, 1)
same(sub(pw(P(-5, 0, 1), 2), P(16)), Pp, "P = (x^2 - 5)^2 - 16")
same(mul(mul(P(-3, 1), P(-1, 1)), mul(P(1, 1), P(3, 1))), Pp, "P = (x-3)(x-1)(x+1)(x+3)")
N = 2027 ** 4 - 10 * 2027 ** 2 + 9
check(N == 2024 * 2026 * 2028 * 2030 and N % 2024 == 0, "N = 2024 x 2026 x 2028 x 2030")
same(P(-8, 0, 0, 1), mul(P(-2, 1), P(4, 2, 1)), "x^3 - 8")
same(P(-4, 0, 1), mul(P(-2, 1), P(2, 1)), "x^2 - 4")
for x in rats:
    if x not in (2, -2):
        check(ev(P(-8, 0, 0, 1), x) / ev(P(-4, 0, 1), x) == (x * x + 2 * x + 4) / (x + 2), "F simplifie")
# F(sqrt3) in the form p + q sqrt3: numerator 7 + 2 sqrt3, denominator 2 + sqrt3
def m3(u, v): return (u[0] * v[0] + 3 * u[1] * v[1], u[0] * v[1] + u[1] * v[0])
check(m3((2, 1), (2, -1)) == (1, 0), "(2 + sqrt3)(2 - sqrt3) = 1")
Fs = m3((7, 2), (2, -1))
check(Fs == (8, -3), "F(sqrt3) = 8 - 3 sqrt3")
check(m3(Fs, (2, 1)) == (7, 2), "(8 - 3 sqrt3)(2 + sqrt3) = 7 + 2 sqrt3")
s3 = math.sqrt(3)
check(abs((s3 ** 3 - 8) / (3 - 4) - (8 - 3 * s3)) < 1e-12, "F(sqrt3) numerique")
for _ in range(300):
    u, v = random.choice(rats), random.choice(rats)
    check(u * u + v * v == (u + v) ** 2 - 2 * u * v and (u - v) ** 2 == u * u + v * v - 2 * u * v, "a^2 + b^2, (a - b)^2")
    check(u ** 3 + v ** 3 == (u + v) ** 3 - 3 * u * v * (u + v) == (u + v) * (u * u - u * v + v * v), "a^3 + b^3")
s, p = 5, 3
check(s * s - 2 * p == 19 and 19 - 2 * p == 13 and s ** 3 - 3 * p * s == 80 and s * (19 - p) == 80, "19, 13, 80")
# such a and b exist: a, b = (5 +- sqrt13)/2
ra, rb = (5 + math.sqrt(13)) / 2, (5 - math.sqrt(13)) / 2
check(abs(ra + rb - 5) < 1e-12 and abs(ra * rb - 3) < 1e-12 and abs(ra ** 3 + rb ** 3 - 80) < 1e-9, "a, b existent")
print(f"all {ok} checks passed")
