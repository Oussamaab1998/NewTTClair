"""Checks every value in T1_GENERALITES_ST_SI.md (3eme Sc. tech + Sc. info, A4 3s-analyse-a)."""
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

f = lambda x: x * abs(x) - 6 * x
for x in rats + grid:
    check(f(-x) == -f(x), "f impaire")
    if x >= 0:
        check(f(x) == x * x - 6 * x and f(x) == (x - 3) ** 2 - 9 and f(x) >= -9, "f(x) = (x-3)^2 - 9 >= -9")
    if x >= 6:
        check(f(x) >= x - 6, "f(x) >= x - 6 pour x >= 6")
for a in rats[:80]:
    for b in rats[80:160]:
        if a >= 0 and b >= 0 and a != b:
            check((f(b) - f(a)) / (b - a) == a + b - 6, "taux = a + b - 6")
xs = [F(k, 16) for k in range(-160, 161)]
def mono(lo, hi, up):
    v = [x for x in xs if lo <= x <= hi]
    return all((f(v[i]) < f(v[i + 1])) == up for i in range(len(v) - 1))
check(mono(-10, -3, True) and mono(-3, 3, False) and mono(3, 10, True), "variations")
check(f(F(3)) == -9 and f(F(-3)) == 9, "f(3) = -9, f(-3) = 9")
check([x for x in xs if f(x) == 0] == [-6, 0, 6], "zeros -6, 0, 6")
check(f(F(16)) == 160 and f(F(16)) > 100, "f non majoree (exemple)")
r = 3 + 3 * math.sqrt(2)
check(abs(r * r - 6 * r - 9) < 1e-9 and r > 3, "f(x) = 9 a droite : x = 3 + 3 sqrt 2")
def nsol(m):
    # roots of f(x) = m on R : x <= 0 part : -x^2 - 6x = m, x >= 0 : x^2 - 6x = m
    c = set()
    for s_ in (1, -1):
        # x >= 0 : x^2 - 6x - m = 0
        d = 36 + 4 * m
        if d >= 0:
            x = (6 + s_ * math.sqrt(d)) / 2
            if x >= 0: c.add(round(x, 9))
        # x <= 0 : x^2 + 6x + m = 0
        d2 = 36 - 4 * m
        if d2 >= 0:
            x = (-6 + s_ * math.sqrt(d2)) / 2
            if x <= 0: c.add(round(x, 9))
    return len(c)
for m in [k / 2 for k in range(-30, 31)]:
    exp = 1 if abs(m) > 9 else (2 if abs(m) == 9 else 3)
    check(nsol(m) == exp, f"nombre de solutions de f(x) = {m}")

print(f"all {ok} checks passed")
