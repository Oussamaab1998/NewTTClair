"""Checks every value in T4_DERIVABILITE_SI.md (3eme Sc. info, A4 3s-analyse-a)."""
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

fr = lambda x: (x * x + 2) / (x + 1)          # x >= 0
fl = lambda x: math.sqrt(4 - 2 * x)           # x < 0
check(fr(F(0)) == 2 and fl(0) == 2, "f(0) = 2 et limite a gauche 2")
for x in rats:
    if x >= 0:
        check(fr(x) == x - 1 + 3 / (x + 1), "f(x) = x - 1 + 3/(x+1)")
        check(fr(x) - (x - 1) > 0, "au-dessus de y = x - 1")
    if x > 0:
        check((fr(x) - 2) / x == (x - 2) / (x + 1), "taux a droite = (x-2)/(x+1)")
check(F(0 - 2, 0 + 1) == -2, "f'_d(0) = -2")
for x in [-(10.0 ** -k) for k in range(2, 8)] + [-1.0, -5.0]:
    t = (fl(x) - 2) / x
    check(close(t, -2 / (fl(x) + 2), 1e-6), "taux a gauche = -2/(sqrt(4-2x)+2)")
check(-2 / (2 + 2) == -0.5, "f'_g(0) = -1/2")
for X in big:
    check(abs(fr(X) - (X - 1)) < 4 / X, "asymptote y = x - 1")
    check(fl(-X) > math.sqrt(X) and fl(-X) / X < 3 / math.sqrt(X), "lim -inf = +inf, f(x)/x -> 0")
for h in [F(1, 10 ** k) for k in range(1, 8)] + [F(-1, 10 ** k) for k in range(1, 8)]:
    check((fr(1 + h) - F(3, 2)) / h == (2 * h + 1) / (2 * (2 + h)), "taux en 1")
check(fr(F(1)) == F(3, 2) and F(1, 4) * (0 - 1) + F(3, 2) == F(5, 4), "tangente en 1 : y = x/4 + 5/4")
check(1 - F(3, 4) == F(1, 4), "f'(1) = 1/4")

print(f"all {ok} checks passed")
