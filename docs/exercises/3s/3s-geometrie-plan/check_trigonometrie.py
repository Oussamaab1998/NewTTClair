"""Checks every value, identity and solution set used in TRIGONOMETRIE.md (3ème, M/SE/ST/SI).

Rational values are exact (fractions); radical values are compared in floating point.
Identities are tested on many sample reals. Equations: listed solutions are plugged in and a
fine grid over the interval (sign changes refined by bisection) shows there is no other.
"""
from fractions import Fraction as F
import math, random

random.seed(11)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

PI = math.pi
cos, sin, tan, sqrt = math.cos, math.sin, math.tan, math.sqrt
def near(a, b, tol=1e-9): return abs(a - b) < tol
samples = [random.uniform(-20, 20) for _ in range(2000)] + [k * PI / 24 for k in range(-100, 101)]

def roots(g, a, b, n=200000):
    """Roots of g in [a, b]: sign changes on a grid refined by bisection, plus grid points where |g| is tiny
    (double roots, where g touches 0 without changing sign)."""
    out = []
    h = (b - a) / n
    xs = [a + i * h for i in range(n + 1)]
    gs = [g(x) for x in xs]
    for i in range(n):
        x0, x1, g0, g1 = xs[i], xs[i + 1], gs[i], gs[i + 1]
        if g0 * g1 < 0:
            lo, hi = x0, x1
            for _ in range(100):
                mid = (lo + hi) / 2
                if g(lo) * g(mid) <= 0: hi = mid
                else: lo = mid
            out.append((lo + hi) / 2)
    for i in range(1, n):
        # local minimum of |g| that is ~0 and not already found (touching root)
        if abs(gs[i]) < 1e-6 and abs(gs[i]) <= abs(gs[i - 1]) and abs(gs[i]) <= abs(gs[i + 1]):
            if all(abs(xs[i] - r) > 1e-4 for r in out):
                # refine by golden search on |g|
                lo, hi = xs[i - 1], xs[i + 1]
                for _ in range(200):
                    m1, m2 = lo + (hi - lo) / 3, hi - (hi - lo) / 3
                    if abs(g(m1)) < abs(g(m2)): hi = m2
                    else: lo = m1
                out.append((lo + hi) / 2)
    return sorted(out)

def same_list(found, expected, tol=1e-6):
    return len(found) == len(expected) and all(abs(f - e) < tol for f, e in zip(sorted(found), sorted(expected)))

def ineq_ok(pred, a, b, intervals, n=100000, right_open=False):
    ends = [e for iv in intervals for e in iv]
    for i in range(n + 1):
        x = a + (b - a) * i / n
        if right_open and i == n:
            continue
        if any(abs(x - e) < 1e-7 for e in ends):
            continue
        inside = any(lo <= x <= hi for lo, hi in intervals)
        if pred(x) != inside:
            return False
    return True

# ---------- Exercice 1 : f(x) = 2cos^2 x - sin x - 1
f = lambda x: 2 * cos(x) ** 2 - sin(x) - 1
check(near(f(0), 1) and near(f(PI / 6), 0) and near(f(PI / 2), -2), "f(0) = 1, f(pi/6) = 0, f(pi/2) = -2")
check(F(2) * F(3, 4) - F(1, 2) - 1 == 0, "f(pi/6) exact")
for x in samples:
    check(near(f(x), -2 * sin(x) ** 2 - sin(x) + 1), "f = -2 sin^2 - sin + 1")
    check(near(f(x), (1 - 2 * sin(x)) * (1 + sin(x))), "f = (1 - 2 sin)(1 + sin)")
    check(near(f(x), cos(2 * x) - sin(x)), "f = cos 2x - sin x")
sol = [PI / 6, 5 * PI / 6, 3 * PI / 2]
check(same_list(roots(f, 0, 2 * PI - 1e-9), sol), "f = 0 on [0, 2pi[ : pi/6, 5pi/6, 3pi/2")
for k in range(-4, 5):
    for base in (PI / 6, 5 * PI / 6, -PI / 2):
        check(near(f(base + 2 * k * PI), 0), "families of solutions")
fam = sorted({round((PI / 6 + 2 * k * PI / 3) % (2 * PI), 9) for k in range(3)} | {round((-PI / 2) % (2 * PI), 9)})
check(same_list(fam, sol), "cos 2x = cos(pi/2 - x) gives the same three solutions")
check(ineq_ok(lambda x: f(x) >= -1e-12, 0, 2 * PI, [(0, PI / 6), (5 * PI / 6, 2 * PI)], right_open=True), "f >= 0 on [0, pi/6] U [5pi/6, 2pi[")
check(ineq_ok(lambda x: 1 - 2 * sin(x) >= 0, 0, 2 * PI, [(0, PI / 6), (5 * PI / 6, 2 * PI)], right_open=True), "sign of 1 - 2 sin x")
check(near(1 + sin(3 * PI / 2), 0), "1 + sin x = 0 at 3pi/2")

# ---------- Exercice 2 : cos 4x = sin x
g = lambda x: cos(4 * x) - sin(x)
for k in range(-6, 7):
    check(near(g(PI / 10 + 2 * k * PI / 5), 0) and near(g(-PI / 6 + 2 * k * PI / 3), 0), "both families solve cos 4x = sin x")
check(same_list(roots(g, 0, PI), [PI / 10, PI / 2, 9 * PI / 10]), "solutions in [0, pi]: pi/10, pi/2, 9pi/10")
check(near(PI / 10 + 2 * PI / 5, PI / 2) and near(-PI / 6 + 2 * PI / 3, PI / 2), "pi/2 in both families")
s = sin(PI / 10)
check(near(cos(4 * PI / 10), s), "cos(4pi/10) = s")
for x in samples:
    check(near(cos(4 * x), 1 - 8 * sin(x) ** 2 * cos(x) ** 2), "cos 4x = 1 - 8 sin^2 cos^2")
    check(near(cos(4 * x), 8 * sin(x) ** 4 - 8 * sin(x) ** 2 + 1), "cos 4x in sin")
check(near(8 * s ** 4 - 8 * s ** 2 - s + 1, 0), "8s^4 - 8s^2 - s + 1 = 0")
# polynomial identity, exact, on many rationals
for _ in range(300):
    t = F(random.randint(-50, 50), random.randint(1, 12))
    check(8 * t ** 4 - 8 * t ** 2 - t + 1 == (t - 1) * (2 * t + 1) * (4 * t ** 2 + 2 * t - 1), "factorisation")
check(near(s, (sqrt(5) - 1) / 4), "s = (sqrt5 - 1)/4")
check(near(4 * s * s + 2 * s - 1, 0) and (-1 - sqrt(5)) / 4 < 0, "roots of 4t^2 + 2t - 1")
check(F(6) - 2 * 1 == 4 and near(((sqrt(5) - 1) / 4) ** 2, (6 - 2 * sqrt(5)) / 16), "s^2 = (6 - 2sqrt5)/16")
check(near(1 - 2 * s * s, (1 + sqrt(5)) / 4) and near(cos(PI / 5), (1 + sqrt(5)) / 4), "cos(pi/5) = (1 + sqrt5)/4")

# ---------- Exercice 3 : QCM and sin a = 3/5
for x in samples:
    check(near(sin(2 * x) * cos(3 * x) - cos(2 * x) * sin(3 * x), -sin(x)), "QCM 1: -sin x")
    check(near(cos(x + 7 * PI / 2), sin(x)), "QCM 2: sin x")
    check(near((sin(x) + cos(x)) ** 2, 1 + sin(2 * x)), "QCM 4: 1 + sin 2x")
check(near(cos(PI / 8) ** 2 - sin(PI / 8) ** 2, sqrt(2) / 2), "QCM 3: sqrt2/2")
check(not near(cos(0.7 + 7 * PI / 2), -sin(0.7)) and not near(cos(0.7 + 7 * PI / 2), cos(0.7)), "QCM 2: b) and c) wrong")
sa, ca = F(3, 5), F(-4, 5)
check(sa * sa + ca * ca == 1 and ca < 0, "cos a = -4/5")
a = PI - math.asin(3 / 5)
check(PI / 2 < a < PI and near(sin(a), 0.6) and near(cos(a), -0.8), "a in ]pi/2, pi[")
check(sa / ca == F(-3, 4) and near(tan(a), -0.75), "tan a = -3/4")
check(2 * sa * ca == F(-24, 25) and near(sin(2 * a), -24 / 25), "sin 2a = -24/25")
check(1 - 2 * sa * sa == F(7, 25) and near(cos(2 * a), 7 / 25), "cos 2a = 7/25")
check((2 * sa * ca) / (1 - 2 * sa * sa) == F(-24, 7) and near(tan(2 * a), -24 / 7), "tan 2a = -24/7")
check(near(cos(a + PI / 3), -(4 + 3 * sqrt(3)) / 10), "cos(a + pi/3)")
check(near(sin(a - PI / 4), 7 * sqrt(2) / 10), "sin(a - pi/4)")

# ---------- Exercice 4 : f(x) = 1 + cos 2x + sqrt3 sin 2x
f4 = lambda x: 1 + cos(2 * x) + sqrt(3) * sin(2 * x)
check(near(f4(0), 2) and near(f4(PI / 6), 3) and near(f4(PI / 4), 1 + sqrt(3)), "f(0), f(pi/6), f(pi/4)")
for x in samples:
    check(near(f4(x), 1 + 2 * cos(2 * x - PI / 3)), "f = 1 + 2cos(2x - pi/3)")
    check(near(f4(x), 2 * cos(x) * (cos(x) + sqrt(3) * sin(x))), "f = 2cos x (cos x + sqrt3 sin x)")
    check(near(cos(x) + sqrt(3) * sin(x), 2 * cos(x - PI / 3)), "cos x + sqrt3 sin x = 2cos(x - pi/3)")
    check(near(f4(x), 4 * cos(x) * cos(x - PI / 3)), "f = 4 cos x cos(x - pi/3)")
    check(-1 - 1e-9 <= f4(x) <= 3 + 1e-9, "-1 <= f <= 3")
check(near(f4(2 * PI / 3), -1), "f(2pi/3) = -1")
check(near(f4(PI / 12), 1 + sqrt(3)) and near(2 * sqrt(2) * cos(PI / 12), 1 + sqrt(3)), "f(pi/12) two ways")
check(near((1 + sqrt(3)) / (2 * sqrt(2)), (sqrt(6) + sqrt(2)) / 4) and near(cos(PI / 12), (sqrt(6) + sqrt(2)) / 4), "cos(pi/12)")

# ---------- Exercice 5 : linearisation
for x in samples:
    check(near(cos(x) ** 4, 3 / 8 + cos(2 * x) / 2 + cos(4 * x) / 8), "cos^4")
    check(near(sin(x) ** 4, 3 / 8 - cos(2 * x) / 2 + cos(4 * x) / 8), "sin^4")
    check(near(cos(x) ** 4 + sin(x) ** 4, 3 / 4 + cos(4 * x) / 4), "cos^4 + sin^4")
    check(near(cos(x) ** 4 - sin(x) ** 4, cos(2 * x)), "cos^4 - sin^4")
    check(0.5 - 1e-12 <= cos(x) ** 4 + sin(x) ** 4 <= 1 + 1e-12, "1/2 <= cos^4 + sin^4 <= 1")
check(F(1, 4) + F(1, 8) + F(1, 8) == F(1, 2) and F(1, 4) * F(3, 2) == F(3, 8), "constant 3/8: (1 + 1/2)/4")
check(near(cos(PI / 8) ** 2, (2 + sqrt(2)) / 4), "cos^2(pi/8)")
check(near(cos(PI / 8) ** 4, (3 + 2 * sqrt(2)) / 8) and near((2 + sqrt(2)) ** 2, 6 + 4 * sqrt(2)), "cos^4(pi/8)")
check(near(cos(3 * PI / 8), sin(PI / 8)) and near(cos(5 * PI / 8), -sin(PI / 8)) and near(cos(7 * PI / 8), -cos(PI / 8)), "associated angles")
check(near(sum(cos(k * PI / 8) ** 4 for k in (1, 3, 5, 7)), 1.5), "S = 3/2")

print(f"all {ok} checks passed")
