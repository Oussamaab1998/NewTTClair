"""Checks every value and claim of EXPONENTIELLE.md (4s-analyse-b, Bac: fonction exponentielle)."""
import math

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        print("FAIL: " + msg)
        raise SystemExit(1)
    ok += 1

close = lambda a, b, tol=1e-7: abs(a - b) <= tol * max(1.0, abs(b))
def deriv(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)
grid = [k / 40 for k in range(-400, 401)]   # -10 .. 10

# ---------- Exercice 1
# 1a) X^2 - 3X + 2 = (X-1)(X-2)
check(all(X * X - 3 * X + 2 == (X - 1) * (X - 2) for X in range(-5, 6)), "factorisation")
for x in (0.0, math.log(2)):
    check(close(math.exp(2 * x) - 3 * math.exp(x) + 2, 0), "roots 0, ln 2")
# 1b) e^x <= 3 e^-x  <=> x <= ln3/2
for x in grid:
    check((math.exp(x) <= 3 * math.exp(-x)) == (x <= math.log(3) / 2), "e^x <= 3e^-x iff x <= ln3/2")
f = lambda x: x - 1 + 2 * math.exp(-x)
for x in grid:
    check(f(x) - (x - 1) > 0, "C above Delta")
    check(close(f(x), math.exp(-x) * (2 + (x - 1) * math.exp(x))), "factored form")
    check(close(deriv(f, x), 1 - 2 * math.exp(-x), 1e-5), "f' = 1 - 2e^-x")
    check(f(x) >= math.log(2) - 1e-12, "f >= ln 2")
    if abs(x - math.log(2)) > 1e-3:
        check((deriv(f, x) > 0) == (x > math.log(2)), "sign of f'")
check(f(-40) > 1e15 and f(40) > 38, "limits +inf")
check(f(-40) / -40 < -1e15, "f(x)/x -> -inf at -inf")
check(abs(f(50) - 49) < 1e-15 * 1e6, "f - (x-1) -> 0")
check(close(f(math.log(2)), math.log(2)), "f(ln2) = ln2")
check(f(0) == 1 and close(deriv(f, 0), -1, 1e-6), "f(0)=1, f'(0)=-1")
check(all(-(x - 0) + 1 == -x + 1 for x in range(-3, 4)), "T: y = -x + 1")
check(abs(math.log(2) - 0.69) < 0.005, "ln2 ~ 0.69")

# ---------- Exercice 2
g = lambda x: math.exp(x) + x - 1
fB = lambda x: x * (1 - math.exp(-x))
for x in grid:
    check(close(deriv(g, x), math.exp(x) + 1, 1e-5), "g' = e^x + 1")
    if x != 0:
        check((g(x) > 0) == (x > 0), "sign of g")
    check(close(deriv(fB, x), math.exp(-x) * g(x), 1e-4), "f' = e^-x g")
    check(close(deriv(fB, x), 1 + (x - 1) * math.exp(-x), 1e-4), "f' = 1 + (x-1)e^-x")
    d2 = (fB(x + 1e-4) - 2 * fB(x) + fB(x - 1e-4)) / 1e-8
    check(abs(d2 - (2 - x) * math.exp(-x)) < 1e-3 * max(1, math.exp(-x)), "f'' = (2-x)e^-x")
    if x != 0:
        check((fB(x) - x > 0) == (x < 0), "position C / Delta")
    check(fB(x) >= 0, "f >= 0, min at 0")
check(g(0) == 0 and fB(0) == 0, "g(0) = 0, f(0) = 0")
check(abs(fB(60) - 60) < 1e-20 * 1e10, "f - x -> 0 at +inf")
check(fB(-40) > 1e15 and fB(-40) / -40 < -1e15, "limits at -inf")
I = (2, 2 - 2 * math.exp(-2))
check(close(fB(2), I[1]), "I(2, 2 - 2e^-2)")
s = 1 + math.exp(-2)
check(close(deriv(fB, 2), s, 1e-6), "f'(2) = 1 + e^-2")
for x in (-1.0, 0.0, 3.0):
    check(close(s * (x - 2) + I[1], s * x - 4 * math.exp(-2)), "T: y = (1+e^-2)x - 4e^-2")
check(abs(I[1] - 1.73) < 0.005 and abs(s - 1.14) < 0.005, "plot values")
# 4) f(x) = 1 has exactly two solutions
xs = [k / 1000 for k in range(-10000, 10001)]
vals = [fB(x) - 1 for x in xs]
roots = [x for x, a, b in zip(xs, vals, vals[1:]) if a * b <= 0]
check(len(roots) == 2, "exactly two solutions")
check(fB(1.3) < 1 < fB(1.4) and abs(fB(1.3) - 0.946) < 5e-4 and abs(fB(1.4) - 1.055) < 5e-4, "1.3 < alpha < 1.4")
check(fB(-0.8) < 1 < fB(-0.9) and abs(fB(-0.8) - 0.980) < 5e-4 and abs(fB(-0.9) - 1.314) < 5e-4, "-0.9 < beta < -0.8")

print(f"all {ok} checks passed")
