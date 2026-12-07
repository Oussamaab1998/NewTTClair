"""Checks every value of BAC_SE.md (bac Sc. exp exercises B-SE1 to B-SE4).

Standard library only. Exact Fractions where the value is rational; float checks
with tolerances for ln / exp values (limits far out, derivatives against central
finite differences, signs by dense sampling, alpha brackets by sign change,
integrals by composite Simpson against the closed form).
Run: python3 -I docs/exercises/4s/4s-analyse-a/check_bac_se.py
"""

from fractions import Fraction as Fr
from math import e, exp, log, sqrt

N = 0


def ok(cond, label):
    global N
    if not cond:
        raise AssertionError("FAILED: " + label)
    N += 1


def close(a, b, tol=1e-7):
    return abs(a - b) <= tol * max(1.0, abs(a), abs(b))


def deriv(fn, x, h=1e-5):
    return (fn(x + h) - fn(x - h)) / (2 * h)


def simpson(fn, a, b, n=2000):
    if n % 2:
        n += 1
    h = (b - a) / n
    s = fn(a) + fn(b)
    for k in range(1, n):
        s += (4 if k % 2 else 2) * fn(a + k * h)
    return s * h / 3


def grid(a, b, n=4000):
    return [a + (b - a) * k / n for k in range(1, n)]


def bisect(fn, lo, hi, n=200):
    """root of fn in [lo, hi], fn(lo) and fn(hi) of opposite signs"""
    assert (fn(lo) < 0) != (fn(hi) < 0)
    for _ in range(n):
        mid = (lo + hi) / 2
        if (fn(lo) < 0) == (fn(mid) < 0):
            lo = mid
        else:
            hi = mid
    return (lo + hi) / 2


# ---------------------------------------------------------------- B-SE1
# Bac SE 2022 principale ex 4: f(x) = -x + ln(1 + x e^x) on R
u1 = lambda x: 1 + x * exp(x)
for x in (-3.0, -1.0, 0.5):
    ok(close(deriv(u1, x), (1 + x) * exp(x), 1e-6), "SE1 A1 u'(%s)" % x)
ok(all(u1(b) < u1(a) for a, b in zip(grid(-30, -1, 500), grid(-30, -1, 500)[1:])), "SE1 A1 u decreasing on ]-inf,-1]")
ok(all(u1(b) > u1(a) for a, b in zip(grid(-1, 5, 500), grid(-1, 5, 500)[1:])), "SE1 A1 u increasing on [-1,+inf[")
ok(close(u1(-1), 1 - 1 / e) and 1 - 1 / e > 0, "SE1 A2 min u = 1 - 1/e > 0")
ok(all(u1(x) > 0 for x in grid(-40, 10)), "SE1 A2 u > 0")


def f1(x):
    return -x + log(1 + x * exp(x))


def F1b(x):  # same function (B2a), no cancellation for large x
    return log(x + exp(-x))


def f1p(x):
    return (exp(x) - 1) / (1 + x * exp(x))


def h1(x):
    return x + 2 - exp(x)


def f1pp(x):
    return h1(x) * exp(x) / (1 + x * exp(x)) ** 2


ok(f1(-50) > 49, "SE1 B1a lim -inf = +inf")
ok(abs(f1(-50) - 50) < 1e-15 * 1e6, "SE1 B1b f(x) + x -> 0 at -inf")
ok(all((f1(x) + x > 0) == (x > 0) for x in grid(-20, 20) if abs(x) > 1e-9), "SE1 B1c position vs Delta")
ok(f1(0) == 0, "SE1 B1c common point O")
for x in (-3.0, -0.5, 0.0, 0.7, 4.0):
    ok(close(f1(x), log(x + exp(-x)), 1e-12), "SE1 B2a f = ln(x + e^-x) at %s" % x)
ok(f1(100) > 4, "SE1 B2b lim +inf = +inf")
ok(F1b(1e8) / 1e8 < 1e-6 and F1b(1e12) / 1e12 < F1b(1e8) / 1e8, "SE1 B2b f/x -> 0")
for x in (-3.0, -1.0, 0.3, 2.0):
    ok(close(deriv(f1, x), f1p(x), 1e-6), "SE1 B3a f'(%s)" % x)
    ok(close(deriv(f1p, x), f1pp(x), 1e-6), "SE1 B4b f''(%s)" % x)
ok(all((f1p(x) > 0) == (x > 0) for x in grid(-20, 20) if abs(x) > 1e-9), "SE1 B3b sign of f'")
ok(h1(0) == 1, "SE1 B4 h(0) = 1")
al1 = bisect(h1, -3, 0)
be1 = bisect(h1, 0, 2)
ok(-1.85 < al1 < -1.84 and 1.14 < be1 < 1.15, "SE1 B4a alpha ~ -1.84, beta ~ 1.15")
ok(h1(-1.85) < 0 < h1(-1.84) and h1(1.15) < 0 < h1(1.14), "SE1 B4a brackets")
ok(all((h1(x) > 0) == (al1 < x < be1) for x in grid(-10, 5) if min(abs(x - al1), abs(x - be1)) > 1e-6),
   "SE1 B4c sign of h (only two zeros)")
ok(close(f1(al1), log((al1 + 1) ** 2 / (al1 + 2)), 1e-9) and close(f1(be1), log((be1 + 1) ** 2 / (be1 + 2)), 1e-9),
   "SE1 B5 f(alpha), f(beta) closed form")
ok(close(f1p(al1), 1 / (al1 + 1), 1e-9) and close(f1p(be1), 1 / (be1 + 1), 1e-9), "SE1 B5 slopes 1/(a+1)")
ok(close(f1(al1), 1.496, 1e-3) and close(f1(be1), 0.381, 1e-3), "SE1 B5 f(alpha) ~ 1.50, f(beta) ~ 0.38")
ok(close(f1p(al1), -1.188, 1e-3) and close(f1p(be1), 0.466, 1e-3), "SE1 B5 slopes ~ -1.19, 0.47")
c1 = log(1 + exp(-1))
ok(all(log(x) <= F1b(x) <= log(x) + c1 + 1e-15 for x in grid(1, 60)), "SE1 B6a ln x <= f <= ln x + ln(1+1/e)")
for lam in (2.0, 10.0, 50.0):
    Al = simpson(F1b, 1, lam)
    lo = lam * log(lam) - lam + 1
    ok(lo <= Al <= lo + (lam - 1) * c1, "SE1 B6b bounds of A_lambda at %s" % lam)
    ok(close(simpson(log, 1, lam), lo, 1e-9), "SE1 B6b int_1^lambda ln x at %s" % lam)
lam = 1e9
ok((lam * log(lam) - lam + 1) > 1e9, "SE1 B6b A_lambda -> +inf")
ok(abs((lam * log(lam) - lam + 1) / (lam * log(lam)) - 1) < 0.05
   and abs((lam * log(lam) - lam + 1 + (lam - 1) * c1) / (lam * log(lam)) - 1) < 0.05,
   "SE1 B6b A_lambda / (lambda ln lambda) -> 1")
ok(all(F1b(x) > 0 for x in grid(1, 60)), "SE1 B6 f > 0 on [1,+inf[")

# ---------------------------------------------------------------- B-SE2
# Bac SE 2026 principale ex 4: f(x) = x - 1/x + e^{x-1} on ]0,+inf[


def f2(x):
    return x - 1 / x + exp(x - 1)


def f2p(x):
    return 1 + 1 / x ** 2 + exp(x - 1)


ok(f2(1e-6) < -1e5, "SE2 A1a lim 0+ = -inf")
ok(f2(50) > 1e20 and f2(50) / 50 > 1e18, "SE2 A1b lim +inf, f/x -> +inf")
for x in (0.3, 1.0, 2.5):
    ok(close(deriv(f2, x), f2p(x), 1e-6), "SE2 A2a f'(%s)" % x)
ok(all(f2p(x) > 0 for x in grid(1e-3, 20)), "SE2 A2a f' > 0")
ok(f2(1) == 1, "SE2 f(1) = 1")
ok(f2(0.6) < 0 < f2(0.7), "SE2 A3b alpha in ]0.6, 0.7[")
al2 = bisect(f2, 0.6, 0.7)
ok(close(al2, 0.6968, 1e-3), "SE2 alpha ~ 0.697")
ok(all((f2(x) - x > 0) == (x > 1) for x in grid(1e-3, 10) if abs(x - 1) > 1e-9), "SE2 A3c sign table of f(x) - x")
A2 = 1.5 - al2 ** 2 / 2 + log(al2) - exp(al2 - 1)
ok(all(f2(x) >= -1e-12 for x in grid(al2, 1)), "SE2 A4a f >= 0 on [alpha,1]")
ok(close(simpson(f2, al2, 1), A2, 1e-9), "SE2 A4a area formula")
Pr = lambda x: x * x / 2 - log(x) + exp(x - 1)
for x in (0.5, 1.0, 2.0):
    ok(close(deriv(Pr, x), f2(x), 1e-6), "SE2 A4a primitive at %s" % x)
ok(close(A2, 0.1575, 1e-3), "SE2 A4a area ~ 0.16")


def f2inv(y):
    return bisect(lambda x: f2(x) - y, 1e-6, 5)


ok(close(f2inv(0), al2, 1e-9) and close(f2inv(1), 1, 1e-9), "SE2 A4b f^-1(0) = alpha, f^-1(1) = 1")
I2 = simpson(f2inv, 0, 1, 200)
ok(close(I2, 1 - A2, 1e-8), "SE2 A4b int_0^1 f^-1 = 1 - A")
ok(close(1 - A2, -0.5 + al2 ** 2 / 2 - log(al2) + exp(al2 - 1), 1e-12), "SE2 A4b expression with alpha")
# B
g2 = lambda x: x - f2(x) / 6
ok(all(1 / x ** 2 + exp(x - 1) <= 5 + 1e-12 for x in grid(0.5, 1)) and close(1 / 0.25 + exp(-0.5), 4.6065, 1e-3),
   "SE2 B1a 1/x^2 + e^{x-1} <= 5")
ok(all(close(deriv(g2, x), (5 - 1 / x ** 2 - exp(x - 1)) / 6, 1e-6) for x in (0.5, 0.75, 1.0)), "SE2 B1b g' formula")
ok(all(g2(b) > g2(a) for a, b in zip(grid(0.5, 1, 500), grid(0.5, 1, 500)[1:])), "SE2 B1b g increasing")
ok(close(g2(al2), al2, 1e-12) and g2(1) == 1 - 1 / 6, "SE2 B2a g(alpha) = alpha, g(1) = 5/6")
ok(Fr(1) - Fr(1, 6) == Fr(5, 6), "SE2 B2a 5/6 exact")
un = 1.0
for n in range(200):
    ok(al2 - 1e-12 <= un <= 1, "SE2 B2a alpha <= u_%d <= 1" % n)
    nxt = g2(un)
    ok(nxt <= un, "SE2 B2b u_%d decreasing" % n)
    un = nxt
ok(close(un, al2, 1e-9), "SE2 B2c limit alpha")

# ---------------------------------------------------------------- B-SE3
# Bac SE 2023 controle ex 4: f(x) = x - ln(x+2) on ]-2,+inf[


def f3c(x):
    return x - log(x + 2)


ok(f3c(-2 + 1e-12) > 25, "SE3 I1a lim -2+ = +inf")
ok(f3c(1e6) > 1e5 and close(f3c(1e12) / 1e12, 1, 1e-10), "SE3 I1b lim +inf, f/x -> 1")
ok(f3c(1e6) - 1e6 < -13 and f3c(1e12) - 1e12 < f3c(1e6) - 1e6, "SE3 I1c f(x) - x -> -inf")
for x in (-1.5, -1.0, 0.0, 3.0):
    ok(close(deriv(f3c, x), (x + 1) / (x + 2), 1e-6), "SE3 I2a f'(%s)" % x)
ok(f3c(-1) == -1, "SE3 I2b min f(-1) = -1")
ok(all(f3c(x) >= -1 for x in grid(-1.999, 20)), "SE3 I2b f >= -1")
al3 = bisect(f3c, -1.999999, -1)
be3 = bisect(f3c, 1.1, 1.2)
ok(f3c(1.1) < 0 < f3c(1.2) and al3 < -1, "SE3 I2c beta in ]1.1,1.2[, alpha < -1")
ok(close(f3c(1.1), -0.0314, 1e-3) and close(f3c(1.2), 0.0368, 1e-3), "SE3 I2c values")
ok(close(al3, al1, 1e-9) and close(be3, be1, 1e-9), "SE3 same alpha, beta as h(x) = x + 2 - e^x")
ok(all((f3c(x) - x > 0) == (x < -1) for x in grid(-1.999, 10) if abs(x + 1) > 1e-9), "SE3 I3a position")
ok(all(f3c(x) <= x for x in grid(-1, be3)), "SE3 I4 Delta above C_f on [-1,beta]")
A3 = simpson(lambda x: log(x + 2), -1, be3)
ok(close(A3, (be3 + 2) * log(be3 + 2) - be3 - 1, 1e-9), "SE3 I4 closed form")
ok(close(A3, be3 ** 2 + be3 - 1, 1e-9), "SE3 I4 A = beta^2 + beta - 1")
ok(close(A3, 1.460, 1e-3), "SE3 I4 A ~ 1.46")
Q = lambda x: (x + 2) * log(x + 2) - (x + 2)
ok(all(close(deriv(Q, x), log(x + 2), 1e-6) for x in (-1.0, 0.0, 1.0)), "SE3 I4 primitive of ln(x+2)")
u = 0.0
uk = [u]
for n in range(400):
    u = f3c(u)
    uk.append(u)
ok(all(v >= -1 for v in uk), "SE3 II1a u_n >= -1")
ok(all(b <= a for a, b in zip(uk, uk[1:])), "SE3 II1b decreasing")
ok(close(uk[-1], -1, 1e-6), "SE3 II1c limit -1")
for k in range(20):
    ok(close(log(2 + uk[k]), uk[k] - uk[k + 1], 1e-12), "SE3 II2a k=%d" % k)
    vn = 1.0
    for j in range(k + 1):
        vn *= 2 + uk[j]
    ok(close(log(vn), -uk[k + 1], 1e-9), "SE3 II2b ln v_%d = -u_%d" % (k, k + 1))
vn = 1.0
for j in range(400):
    vn *= 2 + uk[j]
ok(close(vn, e, 1e-5), "SE3 II2c v_n -> e")

# ---------------------------------------------------------------- B-SE4
# Bac SE 2025 principale ex 4: f(x) = (x-1) e^x / x^2, F(x) = e^x / x on ]0, +inf[


def f3(x):
    return (x - 1) * exp(x) / x ** 2


def f3p(x):
    return ((x - 1) ** 2 + 1) * exp(x) / x ** 3


def F3(x):
    return exp(x) / x


ok(f3(1e-4) < -1e7 and f3(1e-6) < f3(1e-4), "SE4 I1a lim 0+ = -inf")
ok(f3(60) > 1e20, "SE4 I1b lim +inf = +inf")
ok(f3(60) / 60 > 1e20 and f3(80) / 80 > f3(60) / 60, "SE4 I1b f/x -> +inf")
for x in (0.3, 1.0, 2.0, 4.0):
    ok(close(deriv(f3, x), f3p(x), 1e-6), "SE4 I2a f'(%s)" % x)
    ok(close(deriv(F3, x), f3(x), 1e-6), "SE4 I3b F'(%s) = f" % x)
ok(all(f3p(x) > 0 for x in grid(1e-3, 30)), "SE4 I2b f' > 0")
ok(f3(1) == 0, "SE4 f(1) = 0")
ok(all(close(f3(x) - F3(x), -exp(x) / x ** 2, 1e-9) and f3(x) < F3(x) for x in grid(1e-2, 30)),
   "SE4 I3a f - F = -e^x/x^2 < 0")
# II 1a
ok(close(f3(2), F3(2) / 2) and close(f3(2), e * e / 4), "SE4 II1a f(2) = F(2)/2 = e^2/4")
ok(close(f3(0.5), -F3(0.5)) and close(f3(0.5), -2 * sqrt(e)), "SE4 II1a f(1/2) = -F(1/2) = -2 sqrt e")
ok(close(F3(1), e), "SE4 F(1) = e")
# II 2
alpha3 = 1.4  # any alpha > 1 (figure: about 1.4)
for a in (1.4, 2.0, 3.0):
    ok(close(simpson(f3, 1, a), F3(a) - e, 1e-9), "SE4 II2b A(alpha) at %s" % a)
for t in (0.2, 0.5, 0.9):
    ok(all(f3(x) <= 0 for x in grid(t, 1, 200)), "SE4 II2c f <= 0 on [t,1] at %s" % t)
    ok(close(simpson(lambda x: -f3(x), t, 1), F3(t) - e, 1e-9), "SE4 II2c A(t) at %s" % t)
# II 2d: t0 in ]0,1[ with F(t0) = F(alpha)
lo, hi = 1e-6, 1.0
for _ in range(100):
    mid = (lo + hi) / 2
    if F3(mid) > F3(alpha3):
        lo = mid
    else:
        hi = mid
t0 = lo
ok(0 < t0 < 1 and close(F3(t0), F3(alpha3), 1e-9), "SE4 II2d t0 exists")
ok(close(simpson(lambda x: -f3(x), t0, 1), simpson(f3, 1, alpha3), 1e-7), "SE4 II2d A(t0) = A(alpha)")
# II 3
ok(all(F3(b) < F3(a) for a, b in zip(grid(1e-3, 1, 500), grid(1e-3, 1, 500)[1:])), "SE4 II3a F decreasing on ]0,1]")
for n in range(1, 60):
    un = simpson(F3, 1 / (n + 1), 1 / n, 200)
    lower = exp(1 / n) / (n + 1)
    upper = exp(1 / (n + 1)) / n
    ok(lower <= un <= upper, "SE4 II3b bounds n=%d" % n)
    # exact bound pieces: length of the interval and F at its ends
    ok(Fr(1, n) - Fr(1, n + 1) == Fr(1, n * (n + 1)), "SE4 II3b length n=%d" % n)
    ok(close(F3(1 / n) / (n * (n + 1)), lower) and close(F3(1 / (n + 1)) / (n * (n + 1)), upper),
       "SE4 II3b F(1/n), F(1/(n+1)) n=%d" % n)
n = 10 ** 6
ok(exp(1 / (n + 1)) / n < 1e-5, "SE4 II3c u_n -> 0")
ok(close(n * exp(1 / n) / (n + 1), 1, 1e-5) and close(exp(1 / (n + 1)), 1, 1e-5), "SE4 II3c n u_n -> 1")
ok(abs(1000 * simpson(F3, 1 / 1001, 1 / 1000, 200) - 1) < 2e-3, "SE4 II3c n u_n near 1 at n=1000")

print("all %d checks passed" % N)
