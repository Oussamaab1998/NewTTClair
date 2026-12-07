"""Checks every value and claim of LOGARITHME.md (4s-analyse-b, Bac: fonction logarithme)."""
from fractions import Fraction as F
import math

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        print("FAIL: " + msg)
        raise SystemExit(1)
    ok += 1

close = lambda a, b, tol=1e-7: abs(a - b) <= tol * max(1.0, abs(b))
def deriv(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)
grid = [k / 50 for k in range(1, 1000)]   # 0.02 .. 19.98

# ---------- Exercice 1
# 1a) x^2 - 1 = 3 on ]1,+inf[
roots = [x for x in (2, -2) if x * x - 1 == 3]
check(roots == [2, -2], "x^2-1=3 gives +-2")
check([x for x in roots if x > 1] == [2], "S = {2}")
check(close(math.log(3) + math.log(1), math.log(3)), "x=2: ln3 + ln1 = ln3")
# 1b) on ]-1,3[, 3-x <= x+1 <=> x >= 1
for k in range(-99, 300):
    x = k / 100
    if -1 < x < 3:
        check((math.log(3 - x) <= math.log(x + 1) + 1e-15) == (x >= 1), "ln(3-x) <= ln(x+1) iff x >= 1")
# 1c) X^2 - X - 2 = 0
check(all(X * X - X - 2 == 0 for X in (2, -1)) and 1 + 8 == 9, "roots 2, -1, delta 9")
for x in (math.e ** 2, math.exp(-1)):
    check(close(math.log(x) ** 2 - math.log(x) - 2, 0), "(ln x)^2 - ln x - 2 = 0")

# 2) f(x) = x - 2 ln x
f = lambda x: x - 2 * math.log(x)
check(f(1e-12) > 50, "f -> +inf at 0+")
check(f(1e8) > 1e7, "f -> +inf at +inf")
check(abs(f(1e12) / 1e12 - 1) < 1e-9, "f(x)/x -> 1")
check(f(1e12) - 1e12 < -50, "f(x) - x -> -inf")
for x in grid:
    check(close(deriv(f, x), (x - 2) / x, 1e-5), "f'(x) = (x-2)/x")
    check(f(x) >= f(2) - 1e-12, "min at 2")
    check(2 * math.log(x) < x, "2 ln x < x")
check(close(f(2), 2 - 2 * math.log(2)) and 2 - 2 * math.log(2) > 0, "f(2) = 2 - 2ln2 > 0")
check(abs((2 - 2 * math.log(2)) - 0.61) < 0.005, "2 - 2ln2 ~ 0.61")
check(f(1) == 1 and close(deriv(f, 1), -1, 1e-5), "f(1) = 1, f'(1) = -1")
check(all(-(x - 1) + 1 == -x + 2 for x in range(-5, 6)), "T: y = -x + 2")
check(-2 + 2 == 0, "T passes through (2, 0)")
# g) number of solutions of f(x) = m
def nsol(m):
    xs = [k / 1000 for k in range(1, 40000)]
    vals = [f(x) - m for x in xs]
    return sum(1 for a, b in zip(vals, vals[1:]) if a == 0 or a * b < 0)
check(nsol(0.5) == 0, "m < 0.61: no solution")
check(nsol(1) == 2 and nsol(3) == 2, "m > 0.61: two solutions")

# ---------- Exercice 2
g = lambda x: x * x - 1 + math.log(x)
fB = lambda x: x - 1 - math.log(x) / x
for x in grid:
    check(close(deriv(g, x), 2 * x + 1 / x, 1e-5) and 2 * x + 1 / x > 0, "g' = 2x + 1/x > 0")
    if x != 1:
        check((g(x) < 0) == (x < 1), "sign of g")
    check(close(deriv(fB, x), g(x) / x ** 2, 1e-5), "f' = g/x^2")
    check(fB(x) >= -1e-12, "f >= 0")
    check(math.log(x) <= x * x - x + 1e-12, "ln x <= x^2 - x")
    d = fB(x) - (x - 1)
    if abs(x - 1) > 1e-9:
        check((d > 0) == (x < 1), "position of C and Delta")
check(g(1) == 0 and fB(1) == 0, "g(1) = 0, f(1) = 0")
check(fB(1e-9) > 1e8, "f -> +inf at 0+")
check(abs(fB(1e10) - (1e10 - 1)) < 1e-8, "f - (x-1) -> 0")
# derivative of ln x / x
q = lambda x: math.log(x) / x
for x in grid[::10]:
    check(close(deriv(q, x), (1 - math.log(x)) / x ** 2, 1e-5), "(ln x / x)' = (1 - ln x)/x^2")
# tangent parallel to Delta: f'(x) = 1 <=> ln x = 1
xs = [k / 1000 for k in range(100, 20000)]
vals = [g(x) - x * x for x in xs]          # = ln x - 1
cross = [x for x, a, b in zip(xs, vals, vals[1:]) if a * b <= 0]
check(len(cross) == 1 and abs(cross[0] - math.e) < 0.002, "only x = e")
e = math.e
check(close(fB(e), e - 1 - 1 / e) and close(deriv(fB, e), 1, 1e-5), "f(e), f'(e) = 1")
for x in (0.0, 1.0, 3.0):
    check(close((x - e) + fB(e), x - 1 - 1 / e), "T: y = x - 1 - 1/e")
check(abs(fB(e) - 1.35) < 0.005 and abs(-1 / e + 0.37) < 0.005, "plot values")

print(f"all {ok} checks passed")
