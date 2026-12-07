"""Checks every value and identity used in exercises T2 ch3 (2ème Sciences, généralités sur les fonctions)."""
from fractions import Fraction as F
import math, random

random.seed(3)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-60, 60), random.randint(1, 13)) for _ in range(400)]
grid = [F(k, 8) for k in range(-80, 81)]

# ---------- Ex1 : f(x) = (x^2 - 1)/(x^2 + 1)
f = lambda x: (x * x - 1) / (x * x + 1)
fsq = lambda s: (s - 1) / (s + 1)          # f(x) written with s = x^2 (for x = sqrt3)
check(f(F(0)) == -1 and f(F(2)) == F(3, 5), "f(0) = -1, f(2) = 3/5")
check(fsq(F(3)) == F(1, 2) and math.isclose(f(math.sqrt(3)), 0.5), "f(sqrt3) = 1/2")
# 1. c) points
check(f(F(-2)) == F(3, 5), "A(-2, 3/5) on C")
check(f(F(1, 2)) == F(-3, 5), "B(1/2, -3/5) on C")
check(f(F(3)) == F(4, 5) and f(F(3)) != F(9, 10), "C(3, 9/10) not on C, f(3) = 4/5")
# 2. antecedents: f(x) = k  <=>  x^2 (1 - k) = 1 + k
def antecedents_sq(k):
    if k == 1: return None                 # equation -1 = 1, impossible
    s = (1 + k) / (1 - k)
    return s if s >= 0 else None
check(antecedents_sq(F(0)) == 1 and f(F(1)) == 0 and f(F(-1)) == 0, "antecedents of 0: -1, 1")
check([x for x in grid if f(x) == 0] == [F(-1), F(1)], "f(x) = 0 only at -1 and 1 (grid)")
check(antecedents_sq(F(1, 2)) == 3 and math.isclose(f(-math.sqrt(3)), 0.5), "antecedents of 1/2: -sqrt3, sqrt3")
check(antecedents_sq(F(1)) is None and all(f(x) != 1 for x in rats + grid), "1 has no antecedent")
check(antecedents_sq(F(-1)) == 0 and [x for x in grid if f(x) == -1] == [F(0)], "antecedent of -1: 0")
# fsq strictly increasing in s >= 0, so each s >= 0 gives exactly one value (x = +-sqrt s)
sq = [F(k, 4) for k in range(0, 200)]
check(all(fsq(sq[i]) < fsq(sq[i + 1]) for i in range(len(sq) - 1)), "f(x) determined by x^2 injectively")
# 3. parity
for x in rats:
    check(f(-x) == f(x), "f paire")
# 4. a) b)
for x in rats:
    check(f(x) == 1 - F(2) / (x * x + 1), "f(x) = 1 - 2/(x^2+1)")
for a in rats[:60]:
    for b in rats[60:120]:
        check(f(a) - f(b) == 2 * (a - b) * (a + b) / ((a * a + 1) * (b * b + 1)), "f(a) - f(b) identity")
pos = [x for x in grid if x >= 0]
neg = [x for x in grid if x <= 0]
check(all(f(pos[i]) < f(pos[i + 1]) for i in range(len(pos) - 1)), "f croissante sur [0, +inf[")
check(all(f(neg[i]) > f(neg[i + 1]) for i in range(len(neg) - 1)), "f decroissante sur ]-inf, 0]")
# 5. a) minimum -1 at 0
for x in rats + grid:
    check(f(x) + 1 == 2 * x * x / (x * x + 1), "f(x) + 1 = 2x^2/(x^2+1)")
    check(f(x) >= -1 and ((f(x) == -1) == (x == 0)), "min -1 only at 0")
# 5. b) f < 1 and no maximum
for x in rats + grid:
    check(1 - f(x) == F(2) / (x * x + 1) and f(x) < 1, "f(x) < 1")
for a in rats + grid:
    b = abs(a) + 1
    check(f(b) - f(abs(a)) == 2 * (2 * abs(a) + 1) / ((b * b + 1) * (a * a + 1)), "f(|a|+1) - f(|a|) formula")
    check(f(b) > f(a), "f(|a|+1) > f(a): no maximum")
# 5. c) on [-2, 3]
sub = [F(k, 40) for k in range(-80, 121)]
vals = [f(x) for x in sub]
check(max(vals) == F(4, 5) and [x for x in sub if f(x) == F(4, 5)] == [F(3)], "max on [-2,3] = 4/5 at 3")
check(min(vals) == -1 and [x for x in sub if f(x) == -1] == [F(0)], "min on [-2,3] = -1 at 0")
check(f(F(-2)) == F(3, 5) < F(4, 5), "f(-2) = 3/5 < f(3)")
# 6. f(x) <= 3/5 <=> -2 <= x <= 2
for x in rats + grid:
    check((f(x) <= F(3, 5)) == (-2 <= x <= 2), "f(x) <= 3/5 <=> x in [-2, 2]")
    check((5 * (x * x - 1) <= 3 * (x * x + 1)) == (x * x <= 4), "5(x^2-1) <= 3(x^2+1) <=> x^2 <= 4")
check([x for x in grid if f(x) == F(3, 5)] == [F(-2), F(2)], "f(x) = 3/5 at -2 and 2")

# ---------- Ex2 : square ABCD of side 6, AM = BN = CP = DQ = x
def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def n2(u): return dot(u, u)
def shoelace(*pts):
    s = 0
    for i in range(len(pts)):
        x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2
A, B, C, D = (F(0), F(0)), (F(6), F(0)), (F(6), F(6)), (F(0), F(6))
S = lambda x: 2 * x * x - 12 * x + 36
T = lambda x: 12 * x - 2 * x * x
xs = [F(k, 8) for k in range(0, 49)]
for x in xs:
    M, N, P, Q = (x, F(0)), (F(6), x), (6 - x, F(6)), (F(0), 6 - x)
    check(n2(vec(A, M)) == x * x and n2(vec(B, N)) == x * x and n2(vec(C, P)) == x * x and n2(vec(D, Q)) == x * x,
          "AM = BN = CP = DQ = x")
    check(n2(vec(A, Q)) == (6 - x) ** 2, "AQ = 6 - x")
    side2 = n2(vec(M, N))
    check(side2 == n2(vec(N, P)) == n2(vec(P, Q)) == n2(vec(Q, M)), "MNPQ four equal sides")
    check(dot(vec(M, N), vec(M, Q)) == 0, "MNPQ right angle at M (it is a square)")
    check(n2(vec(M, Q)) == x * x + (6 - x) ** 2 == S(x), "S(x) = MQ^2 = 2x^2 - 12x + 36")
    check(shoelace(M, N, P, Q) == S(x), "area of MNPQ = S(x)")
    tri = shoelace(A, M, Q) + shoelace(B, N, M) + shoelace(C, P, N) + shoelace(D, Q, P)
    check(n2(vec(B, M)) == n2(vec(C, N)) == n2(vec(D, P)) == (6 - x) ** 2, "BM = CN = DP = 6 - x")
    for t in ((A, M, Q), (B, N, M), (C, P, N), (D, Q, P)):
        check(shoelace(*t) == x * (6 - x) / 2, "each triangle has area x(6-x)/2")
    check(tri == T(x) and S(x) + T(x) == 36, "T(x) = 12x - 2x^2 = 36 - S(x)")
for a in rats[:60]:
    for b in rats[60:120]:
        check(S(a) - S(b) == 2 * (a - b) * (a + b - 6), "S(a) - S(b) identity")
left = [x for x in xs if x <= 3]; right = [x for x in xs if x >= 3]
check(all(S(left[i]) > S(left[i + 1]) for i in range(len(left) - 1)), "S decroissante sur [0,3]")
check(all(S(right[i]) < S(right[i + 1]) for i in range(len(right) - 1)), "S croissante sur [3,6]")
for x in rats + xs:
    check(S(x) - 18 == 2 * (x - 3) ** 2, "S(x) - 18 = 2(x-3)^2")
check(min(S(x) for x in xs) == 18 and [x for x in xs if S(x) == 18] == [F(3)], "min S = 18 at 3")
check(2 * S(F(3)) == shoelace(A, B, C, D), "S(3) = half of the area of ABCD")

# ---------- Ex3 : f(x) = x^2 - 4x + 3, g(x) = f(|x|), h(x) = |f(x)|
f3 = lambda x: x * x - 4 * x + 3
g3 = lambda x: x * x - 4 * abs(x) + 3
h3 = lambda x: abs(f3(x))
grid = [F(k, 16) for k in range(-160, 161)]
for x in rats + grid:
    check(f3(x) == (x - 2) ** 2 - 1 and f3(x) == (x - 1) * (x - 3), "f(x) = (x-2)^2 - 1 = (x-1)(x-3)")
    check(g3(-x) == g3(x), "g paire")
    if x >= 0:
        check(g3(x) == f3(x), "g = f sur [0, +inf[")
    check(h3(x) == (f3(x) if (x <= 1 or x >= 3) else -f3(x)), "h = f ou -f")
for a_ in rats[:50]:
    for b_ in rats[50:100]:
        check(f3(a_) - f3(b_) == (a_ - b_) * (a_ + b_ - 4), "f(a) - f(b)")
def mono(fn, lo, hi, inc):
    pts = [x for x in grid if lo <= x <= hi]
    return all((fn(pts[i]) < fn(pts[i + 1])) == inc and fn(pts[i]) != fn(pts[i + 1]) for i in range(len(pts) - 1))
check(mono(f3, -10, 2, False) and mono(f3, 2, 10, True) and f3(F(2)) == -1, "variations de f")
check([x for x in grid if f3(x) == 0] == [1, 3] and [x for x in grid if f3(x) == 3] == [0, 4], "f = 0, f = 3")
check(mono(g3, -10, -2, False) and mono(g3, -2, 0, True) and mono(g3, 0, 2, False) and mono(g3, 2, 10, True), "variations de g")
check(g3(F(0)) == 3 and g3(F(2)) == g3(F(-2)) == -1, "g(0) = 3, g(+-2) = -1")
check(mono(h3, -10, 1, False) and mono(h3, 1, 2, True) and mono(h3, 2, 3, False) and mono(h3, 3, 10, True), "variations de h")
check(h3(F(1)) == h3(F(3)) == 0 and h3(F(2)) == 1, "h(1) = h(3) = 0, h(2) = 1")

def roots_quadratic_shift(m):
    """real roots of (x - 2)^2 = 1 + m, as floats (exact when 1 + m is 0)"""
    d = 1 + m
    if d < 0: return []
    if d == 0: return [2.0]
    s = math.sqrt(d)
    return [2 - s, 2 + s]
def n_g(m):
    pos = [r for r in roots_quadratic_shift(m) if r >= 0]     # g = f on x >= 0
    if m == 3:
        pos = [0.0, 4.0]                                      # exact roots of x^2 - 4x = 0
    return len({round(v, 9) for r in pos for v in (r, -r)})
def n_h(m):
    if m < 0: return 0
    sols = set(round(r, 9) for r in roots_quadratic_shift(m)) | set(round(r, 9) for r in roots_quadratic_shift(-m))
    return len(sols)
expect_g = lambda m: 0 if m < -1 else 2 if m == -1 else 4 if m < 3 else 3 if m == 3 else 2
expect_h = lambda m: 0 if m < 0 else 2 if m == 0 else 4 if m < 1 else 3 if m == 1 else 2
ms = [F(k, 8) for k in range(-40, 81)]
for m in ms:
    check(n_g(m) == expect_g(m), f"nombre de solutions de g(x) = {m}")
    check(n_h(m) == expect_h(m), f"nombre de solutions de h(x) = {m}")
check(g3(F(-4)) == g3(F(0)) == g3(F(4)) == 3, "g(x) = 3 : -4, 0, 4")
r1, r2 = 2 - math.sqrt(2), 2 + math.sqrt(2)
check(abs(h3(r1) - 1) < 1e-12 and abs(h3(r2) - 1) < 1e-12 and h3(F(2)) == 1, "h(x) = 1 : 2 - sqrt2, 2, 2 + sqrt2")
check(h3(F(-1)) == 8 and h3(F(1)) == 0, "h non paire")

print(f"all {ok} checks passed")
