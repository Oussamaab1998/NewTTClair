"""Checks every value, identity and solution set used in exercises T2 ch3 (3ème Sc. exp., trigonométrie).

Identities: tested on many sample angles.  Equations: each listed solution is plugged in,
and a fine grid over one period (sign changes refined by bisection) shows there is no other.
Inequations: every grid point is tested against the claimed solution set.
"""
from fractions import Fraction as F
import math, random

random.seed(3)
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
    """All roots of g in [a, b) found by sign change on a grid of n steps, refined by bisection."""
    out = []
    h = (b - a) / n
    x0, g0 = a, g(a)
    for i in range(1, n + 1):
        x1 = a + i * h
        g1 = g(x1)
        if g0 == 0:
            out.append(x0)
        elif g0 * g1 < 0:
            lo, hi = x0, x1
            for _ in range(100):
                mid = (lo + hi) / 2
                if g(lo) * g(mid) <= 0: hi = mid
                else: lo = mid
            out.append((lo + hi) / 2)
        x0, g0 = x1, g1
    return out

def same_list(found, expected, tol=1e-7):
    return len(found) == len(expected) and all(abs(f - e) < tol for f, e in zip(sorted(found), sorted(expected)))

def ineq_ok(pred, a, b, intervals, n=200000, left_open=False, right_open=False):
    """pred(x) must hold exactly on the union of closed intervals, for grid points of [a, b]."""
    ends = [e for iv in intervals for e in iv]
    for i in range(n + 1):
        x = a + (b - a) * i / n
        if (left_open and i == 0) or (right_open and i == n):
            continue
        if any(abs(x - e) < 1e-7 for e in ends):
            continue
        inside = any(lo <= x <= hi for lo, hi in intervals)
        if pred(x) != inside:
            return False
    return True

# ---------- Ex1 Q1 : pi/12 = pi/3 - pi/4
check(F(1, 3) - F(1, 4) == F(1, 12), "pi/12 = pi/3 - pi/4")
c12, s12 = (sqrt(6) + sqrt(2)) / 4, (sqrt(6) - sqrt(2)) / 4
check(near(cos(PI / 3) * cos(PI / 4) + sin(PI / 3) * sin(PI / 4), c12), "cos(pi/3 - pi/4) formula value")
check(near(sin(PI / 3) * cos(PI / 4) - cos(PI / 3) * sin(PI / 4), s12), "sin(pi/3 - pi/4) formula value")
check(near(cos(PI / 12), c12) and near(sin(PI / 12), s12), "cos, sin of pi/12")
check(near(cos(5 * PI / 12), s12) and near(sin(5 * PI / 12), c12), "cos, sin of 5pi/12")
check(near(cos(11 * PI / 12), -c12), "cos(11pi/12)")
check(near(tan(PI / 12), 2 - sqrt(3)) and near(s12 / c12, 2 - sqrt(3)), "tan(pi/12) = 2 - sqrt3")
check(near((sqrt(6) - sqrt(2)) ** 2, 8 - 4 * sqrt(3)) and (6 - 2) == 4, "(sqrt6 - sqrt2)^2 = 8 - 4sqrt3")
for x in samples:  # formulas used
    y = random.uniform(-10, 10)
    check(near(cos(x - y), cos(x) * cos(y) + sin(x) * sin(y)), "cos(a - b)")
    check(near(sin(x - y), sin(x) * cos(y) - cos(x) * sin(y)), "sin(a - b)")
    check(near(cos(PI / 2 - x), sin(x)) and near(sin(PI / 2 - x), cos(x)) and near(cos(PI - x), -cos(x)), "angles associes")
# ---------- Ex1 Q2 : cos 3x = 4cos^3 x - 3cos x
for x in samples:
    check(near(cos(3 * x), 4 * cos(x) ** 3 - 3 * cos(x)), "cos 3x")
    check(near(cos(2 * x) * cos(x) - sin(2 * x) * sin(x), (2 * cos(x) ** 2 - 1) * cos(x) - 2 * sin(x) ** 2 * cos(x)), "cos 3x steps")
c9 = cos(PI / 9)
check(near(8 * c9 ** 3 - 6 * c9 - 1, 0), "cos(pi/9) root of 8X^3 - 6X - 1")
# ---------- Ex1 Q3 a : cos(2x - pi/3) = -sqrt2/2
check(near(cos(3 * PI / 4), -sqrt(2) / 2), "-sqrt2/2 = cos(3pi/4)")
check(F(1, 3) + F(3, 4) == F(13, 12) and F(1, 3) - F(3, 4) == F(-5, 12), "2x = 13pi/12 or -5pi/12")
g = lambda x: cos(2 * x - PI / 3) + sqrt(2) / 2
for k in range(-6, 7):
    for base in (13 * PI / 24, -5 * PI / 24):
        check(near(g(base + k * PI), 0), "listed solutions work")
check(same_list(roots(g, 0, PI), [13 * PI / 24, 19 * PI / 24]), "no other solution on one period [0, pi)")
sol = roots(g, -PI, PI)
check(same_list(sol, [-11 * PI / 24, -5 * PI / 24, 13 * PI / 24, 19 * PI / 24]), "solutions in ]-pi, pi]")
check(near(13 * PI / 24 - (-11 * PI / 24), PI) and near(19 * PI / 24 - (-5 * PI / 24), PI), "two pairs of opposite points")
# ---------- Ex1 Q3 b : sin(x + pi/4) >= 1/2 on ]-pi, pi]
check(F(1, 6) - F(1, 4) == F(-1, 12) and F(5, 6) - F(1, 4) == F(7, 12), "bounds -pi/12, 7pi/12")
check(near(sin(-PI / 12 + PI / 4), 0.5) and near(sin(7 * PI / 12 + PI / 4), 0.5), "equality at bounds")
check(ineq_ok(lambda x: sin(x + PI / 4) >= 0.5, -PI, PI, [(-PI / 12, 7 * PI / 12)], left_open=True), "S = [-pi/12, 7pi/12]")
# ---------- Ex1 Q3 c : tan x = -sqrt3 on ]-pi, pi]
for x in (-PI / 3, 2 * PI / 3):
    check(near(tan(x), -sqrt(3)) and abs(cos(x)) > 0.1, "tan solutions")
gt = lambda x: sin(x) + sqrt(3) * cos(x)  # = 0 <=> tan x = -sqrt3 (cos x != 0 there)
check(same_list(roots(gt, -PI, PI), [-PI / 3, 2 * PI / 3]), "only -pi/3 and 2pi/3 in ]-pi, pi]")
check(near(abs(cos(PI / 2)), 0, 1e-15) and near(gt(PI / 2), 1) and near(gt(-PI / 2), -1), "x = +-pi/2 not solutions")
# ---------- Ex1 Q4 : f(x) = sqrt3 cos x - sin x = 2cos(x + pi/6)
f = lambda x: sqrt(3) * cos(x) - sin(x)
for x in samples:
    check(near(f(x), 2 * cos(x + PI / 6)), "f = 2cos(x + pi/6)")
check(near(f(PI / 12), sqrt(2)) and near(sqrt(3) * c12 - s12, sqrt(2)), "f(pi/12) = sqrt2")
check(near(sqrt(3) * sqrt(6), 3 * sqrt(2)) and near(sqrt(3) * sqrt(2), sqrt(6)), "radicals in f(pi/12)")
check(F(1, 4) - F(1, 6) == F(1, 12) and F(-1, 4) - F(1, 6) == F(-5, 12), "x = pi/12 or -5pi/12")
for k in range(-5, 6):
    check(near(f(PI / 12 + 2 * k * PI), sqrt(2)) and near(f(-5 * PI / 12 + 2 * k * PI), sqrt(2)), "listed solutions of f = sqrt2")
check(same_list(roots(lambda x: f(x) - sqrt(2), 0, 2 * PI), [PI / 12, 2 * PI - 5 * PI / 12]), "no other solution on [0, 2pi)")
check(F(2, 3) - F(1, 6) == F(1, 2) and F(4, 3) - F(1, 6) == F(7, 6), "bounds pi/2, 7pi/6")
check(ineq_ok(lambda x: f(x) <= -1, 0, 2 * PI, [(PI / 2, 7 * PI / 6)], right_open=True), "f(x) <= -1 on [0, 2pi[ : [pi/2, 7pi/6]")
check(near(f(PI / 2), -1) and near(f(7 * PI / 6), -1), "equality at bounds")

class R5:
    """Exact number a + b*sqrt5, a and b rational."""
    def __init__(self, a, b=0): self.a, self.b = F(a), F(b)
    def __add__(s, o): o = r5(o); return R5(s.a + o.a, s.b + o.b)
    __radd__ = __add__
    def __neg__(s): return R5(-s.a, -s.b)
    def __sub__(s, o): return s + (-r5(o))
    def __rsub__(s, o): return r5(o) - s
    def __mul__(s, o): o = r5(o); return R5(s.a * o.a + 5 * s.b * o.b, s.a * o.b + s.b * o.a)
    __rmul__ = __mul__
    def inv(s):
        n = s.a * s.a - 5 * s.b * s.b
        return R5(s.a / n, -s.b / n)
    def __truediv__(s, o): return s * r5(o).inv()
    def __eq__(s, o): o = r5(o); return s.a == o.a and s.b == o.b
    __hash__ = None
    def __float__(s): return float(s.a) + float(s.b) * sqrt(5)
def r5(x): return x if isinstance(x, R5) else R5(x)

# ---------- Ex2 Q1 : sin 3x = 3 sin x - 4 sin^3 x ; sin3x - sin2x = sin x (4cos^2 x - 2cos x - 1)
for x in samples:
    check(near(sin(3 * x), 3 * sin(x) - 4 * sin(x) ** 3), "sin 3x")
    check(near(sin(3 * x), sin(x) * (4 * cos(x) ** 2 - 1)), "sin 3x = sin x (4cos^2 x - 1)")
    check(near(sin(3 * x) - sin(2 * x), sin(x) * (4 * cos(x) ** 2 - 2 * cos(x) - 1)), "factorisation")
# ---------- Ex2 Q2 : sin 3x = sin 2x  <=>  x = 2k pi  or  x = pi/5 + 2k pi/5
h = lambda x: sin(3 * x) - sin(2 * x)
expected = sorted(set([0.0] + [PI / 5 + 2 * k * PI / 5 for k in range(5)]))
expected = [e for e in expected if e < 2 * PI - 1e-9]
check(same_list(roots(h, -1e-9, 2 * PI - 1e-6), expected), "solutions on one period [0, 2pi): 0, pi/5, 3pi/5, pi, 7pi/5, 9pi/5")
check(near(PI / 5 + 2 * 2 * PI / 5, PI), "pi belongs to the second family (k = 2)")
c5 = R5(F(1, 4), F(1, 4))  # cos(pi/5)
check(near(float(c5), cos(PI / 5)), "cos(pi/5) = (1 + sqrt5)/4")
check(4 * c5 * c5 - 2 * c5 - 1 == 0, "4t^2 - 2t - 1 = 0 at cos(pi/5)")
check(4 * R5(F(1, 4), F(-1, 4)) * R5(F(1, 4), F(-1, 4)) - 2 * R5(F(1, 4), F(-1, 4)) - 1 == 0, "other root (1 - sqrt5)/4")
check(float(R5(F(1, 4), F(-1, 4))) < 0, "(1 - sqrt5)/4 < 0")
check(c5 * c5 == R5(F(3, 8), F(1, 8)), "cos^2(pi/5) = (3 + sqrt5)/8")
c25 = 2 * c5 * c5 - 1
check(c25 == R5(F(-1, 4), F(1, 4)) and near(float(c25), cos(2 * PI / 5)), "cos(2pi/5) = (sqrt5 - 1)/4")
check(near(float(-c25), cos(3 * PI / 5)) and near(float(-c5), cos(4 * PI / 5)), "cos(3pi/5), cos(4pi/5)")
# ---------- Ex2 Q3
q = lambda x: 4 * cos(x) ** 2 - 2 * cos(x) - 1 <= 0
check(ineq_ok(q, -PI, PI, [(-3 * PI / 5, -PI / 5), (PI / 5, 3 * PI / 5)], left_open=True), "S = [-3pi/5, -pi/5] U [pi/5, 3pi/5]")
check(ineq_ok(lambda x: sin(3 * x) <= sin(2 * x) + 1e-12, 1e-9, PI - 1e-9, [(PI / 5, 3 * PI / 5)]), "sin3x <= sin2x on ]0, pi[ : [pi/5, 3pi/5]")
check(near(h(0), 0) and near(h(PI), 0), "x = 0 and x = pi: equality")
# ---------- Ex2 Q4 : regular pentagon
A0 = (1.0, 0.0)
Ak = [(cos(2 * k * PI / 5), sin(2 * k * PI / 5)) for k in range(5)]
check(near(Ak[1][0], float(c25)), "A1 = ((sqrt5 - 1)/4, sin 2pi/5)")
d01 = R5(2) - 2 * c25
check(d01 == R5(F(5, 2), F(-1, 2)), "A0A1^2 = (5 - sqrt5)/2")
check(near((Ak[1][0] - 1) ** 2 + Ak[1][1] ** 2, float(d01)), "A0A1^2 numerically")
d02 = R5(2) + 2 * c5
check(d02 == R5(F(5, 2), F(1, 2)), "A0A2^2 = (5 + sqrt5)/2")
check(near((Ak[2][0] - 1) ** 2 + Ak[2][1] ** 2, float(d02)), "A0A2^2 numerically")
ratio2 = d02 / d01
check(ratio2 == R5(F(3, 2), F(1, 2)), "(A0A2/A0A1)^2 = (3 + sqrt5)/2")
phi = R5(F(1, 2), F(1, 2))
check(phi * phi == ratio2 and near(sqrt(float(d02) / float(d01)), float(phi)), "ratio = golden number")
check((R5(5, 1) * R5(5, 1)) == R5(30, 10) and R5(5, 1) * R5(5, -1) == 20, "(5 + sqrt5)^2 = 30 + 10 sqrt5, (5+sqrt5)(5-sqrt5) = 20")

# ---------- Ex3 Q1
def principal(fr):
    m = math.ceil((fr - 1) / 2)
    return fr - 2 * m
check(principal(F(47, 6)) == F(-1, 6) and F(47, 6) + F(1, 6) == 8, "47pi/6 -> -pi/6")
check(principal(F(-22, 3)) == F(2, 3) and F(-22, 3) - F(2, 3) == -8, "-22pi/3 -> 2pi/3")
check(principal(F(1001, 4)) == F(1, 4) and F(1001, 4) - F(1, 4) == 250, "1001pi/4 -> pi/4")
# ---------- Ex3 Q2
for x in samples:
    A_ = cos(PI - x) + sin(PI / 2 + x) + cos(3 * PI + x) - sin(5 * PI / 2 - x)
    check(near(A_, -2 * cos(x), 1e-8), "A(x) = -2cos x")
    if abs(cos(x)) > 1e-3:
        B_ = sin(-x) + sin(PI - x) + tan(PI + x) * cos(x)
        check(near(B_, sin(x), 1e-8), "B(x) = sin x")
# ---------- Ex3 Q3
check(near(cos(7 * PI / 12), -cos(5 * PI / 12)) and near(cos(11 * PI / 12), -cos(PI / 12)), "associated angles")
check(near(cos(5 * PI / 12), sin(PI / 12)), "cos 5pi/12 = sin pi/12")
check(near(sum(cos(k * PI / 12) ** 2 for k in (1, 5, 7, 11)), 2), "S = 2")
# ---------- Ex3 Q4
check(same_list(roots(lambda x: 2 * cos(x) + 1, 0, 2 * PI), [2 * PI / 3, 4 * PI / 3]), "2cos x + 1 = 0 on [0, 2pi[")
check(same_list(roots(lambda x: 2 * sin(x) - sqrt(3), -PI, PI), [PI / 3, 2 * PI / 3]), "2 sin x = sqrt3 on ]-pi, pi]")
check(same_list(roots(lambda x: sin(x) + cos(x), -PI, PI), [-PI / 4, 3 * PI / 4]), "tan x = -1 <=> sin x + cos x = 0 (cos x != 0)")
check(near(tan(-PI / 4), -1) and near(tan(3 * PI / 4), -1), "tan values")
check(same_list(roots(lambda x: 2 * cos(2 * x) - sqrt(2), 0, PI + 1e-9), [PI / 8, 7 * PI / 8]), "2cos 2x = sqrt2 on [0, pi]")
for k in range(-5, 6):
    check(near(2 * cos(2 * (PI / 8 + k * PI)), sqrt(2)) and near(2 * cos(2 * (-PI / 8 + k * PI)), sqrt(2)), "families pi/8 + k pi, -pi/8 + k pi")

print(f"all {ok} checks passed")
