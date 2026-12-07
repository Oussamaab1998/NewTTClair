"""Checks every value in T3_CONTINUITE_ST_SI.md (3eme Sc. tech + Sc. info, A4 3s-analyse-a)."""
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

# ---------- Ex1 : QCM
for x in rats + grid:
    if x != 1:
        check((x * x - 1) / (x - 1) == x + 1, "(x^2-1)/(x-1) = x + 1")
    if x > 0:
        check(x + abs(x) / x == x + 1, "g = x + 1 a droite")
    if x < 0:
        check(x + abs(x) / x == x - 1, "g = x - 1 a gauche")
check(1 + 1 == 2 and 0 + 1 == 1 and 0 - 1 == -1, "limites : 2 ; 1 et -1")
check(1 * 1 + 1 == 2 and 3 * 1 - 1 == 2, "k(1) = 2 = lim a droite")

# ---------- Ex2 : f(x) = x^3 - 3x + m (x <= 1), (sqrt(x+3) - 2)/(x - 1) (x > 1)
for x in [1 + 10.0 ** (-k) for k in range(2, 8)] + [2.0, 6.0, 1e3, 1e6]:
    v = (math.sqrt(x + 3) - 2) / (x - 1)
    check(close(v, 1 / (math.sqrt(x + 3) + 2), 1e-6), "conjugue")
    check(0 < v < 0.25, "0 < f(x) < 1/4 pour x > 1")
check(F(1, math.isqrt(4) + 2) == F(1, 4), "limite a droite 1/4")
for m in [F(k, 4) for k in range(-20, 21)]:
    check(((1 - 3 + m) == F(1, 4)) == (m == F(9, 4)), "m = 9/4")
m = F(9, 4)
f = lambda x: x ** 3 - 3 * x + m
check(f(F(-3)) == F(-63, 4) and f(F(-1)) == F(17, 4) and f(F(1)) == F(1, 4), "f(-3), f(-1), f(1)")
check(f(F(-2)) == F(1, 4) and f(F(-5, 2)) == F(-47, 8), "f(-2) = 1/4, f(-5/2) = -47/8")
for a in rats[:80]:
    for b in rats[80:160]:
        check(f(b) - f(a) == (b - a) * (a * a + a * b + b * b - 3), "f(b) - f(a) = (b-a)(a^2+ab+b^2-3)")
        if a < b <= -1:
            check(a * a + a * b + b * b > 3, "> 3 sur ]-inf,-1]")
        if -1 <= a < b <= 1:
            check(a * a + a * b + b * b < 3, "< 3 sur [-1,1]")
xs = [F(k, 64) for k in range(-64 * 4, 65)]
check(all(f(x) > 0 for x in xs if -1 <= x <= 1), "f > 0 sur [-1,1]")
lo, hi = -2.5, -2.0
for _ in range(60):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if mid ** 3 - 3 * mid + 2.25 < 0 else (lo, mid)
check(f(F(-21, 10)) == F(-711, 1000) and -2.1 < lo < -2 and abs(lo ** 3 - 3 * lo + 2.25) < 1e-9, "alpha in ]-2.5,-2[")
check(sum(1 for i in range(len(xs) - 1) if f(xs[i]) * f(xs[i + 1]) < 0 or f(xs[i]) == 0) == 1, "un seul zero sur [-4,1]")

print(f"alpha = {lo:.6f}")
print(f"all {ok} checks passed")
