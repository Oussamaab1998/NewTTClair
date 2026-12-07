"""Checks every value in BAC_SI.md (B-SI1: bac SI 2025 principale ex 4; B-SI2: bac SI 2022 principale ex 4).

Standard library only. Run: python3 -I docs/exercises/4s/4s-analyse-a/check_bac_si.py
"""
from fractions import Fraction as F
import math

N = 0


def ok(cond, label):
    global N
    if not cond:
        raise AssertionError("FAILED: " + label)
    N += 1


def close(a, b, tol=1e-6):
    return abs(a - b) <= tol * max(1.0, abs(b))


def deriv(fn, x, h=1e-6):
    return (fn(x + h) - fn(x - h)) / (2 * h)


def simpson(fn, a, b, n=2000):
    h = (b - a) / n
    s = fn(a) + fn(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * fn(a + i * h)
    return s * h / 3


def grid(a, b, n=4000):
    return [a + (b - a) * i / n for i in range(n + 1)]


def bisect(fn, lo, hi):
    flo = fn(lo)
    for _ in range(200):
        m = (lo + hi) / 2
        if (fn(m) < 0) == (flo < 0):
            lo = m
        else:
            hi = m
    return (lo + hi) / 2


ln, exp = math.log, math.exp

# ---------------- B-SI1 (2025 principale ex 4) ----------------
g = lambda x: 1 + 1 / x - x - ln(x)
gp = lambda x: -1 / x ** 2 - 1 - 1 / x
f = lambda x: (x + ln(x)) * exp(-x)
fp = lambda x: exp(-x) * g(x)

# 1a) limits of g
ok(g(1e-8) > 1e7 and g(1e-12) > g(1e-8), "SI1 lim g at 0+ = +inf")
ok(g(1e6) < -1e5 and g(1e9) < g(1e6), "SI1 lim g at +inf = -inf")
# 1b) g' < 0
for x in grid(0.05, 10, 400):
    ok(close(deriv(g, x), gp(x), 1e-5), f"SI1 g'({x:.3f})")
    ok(gp(x) < 0, f"SI1 g'<0 at {x:.3f}")
# 1c) alpha
ok(round(g(1.3), 3) == 0.207 and round(g(1.4), 3) == -0.022, "SI1 g(1.3)~0.207, g(1.4)~-0.022")
ok(g(1.3) > 0 > g(1.4), "SI1 sign change on [1.3,1.4]")
alpha = bisect(g, 1.3, 1.4)
ok(abs(g(alpha)) < 1e-12 and round(alpha, 2) == 1.39, "SI1 alpha ~ 1.39")
# 1d) sign of g
xs = grid(0.001, 20)
ok(all(g(x) > 0 for x in xs if x < alpha - 1e-9), "SI1 g>0 before alpha")
ok(all(g(x) < 0 for x in xs if x > alpha + 1e-9), "SI1 g<0 after alpha")
# 2a) lim f at 0+ = -inf
ok(f(1e-8) < -15 and f(1e-100) < f(1e-8), "SI1 lim f at 0+ = -inf")
# 2b) identity
for x in grid(0.05, 20, 400):
    ok(close(f(x), (1 + ln(x) / x) / (exp(x) / x), 1e-10), f"SI1 identity 2b at {x:.3f}")
# 2c) lim f at +inf = 0 (and f>0 for large x)
ok(0 < f(50) < 1e-19 and 0 < f(200) < f(50), "SI1 lim f at +inf = 0+")
ok(abs(ln(1e8) / 1e8) < 1e-6 and exp(50) / 50 > 1e19, "SI1 lnx/x->0, e^x/x->+inf")
# 3a) f' = e^{-x} g
for x in grid(0.05, 10, 400):
    ok(close(deriv(f, x), fp(x), 1e-5), f"SI1 f'=e^-x g at {x:.3f}")
# 3b) variations, max f(alpha)
ok(all(f(x) <= f(alpha) + 1e-15 for x in xs), "SI1 f(alpha) is the maximum")
ok(round(f(alpha), 2) == 0.43, "SI1 f(alpha) ~ 0.43")
ok(all(f(xs[i]) < f(xs[i + 1]) for i in range(len(xs) - 1) if xs[i + 1] < alpha), "SI1 f increasing on ]0,alpha]")
ok(all(f(xs[i]) > f(xs[i + 1]) for i in range(len(xs) - 1) if xs[i] > alpha), "SI1 f decreasing on [alpha,+inf[")
# 4a) f(alpha) > 0 because alpha > 1
ok(alpha > 1 and ln(alpha) > 0 and f(alpha) > 0, "SI1 f(alpha)>0")
# 4b) beta unique
beta = bisect(f, 0.1, 1)
ok(abs(f(beta)) < 1e-12 and 0 < beta < alpha, "SI1 beta in ]0,alpha[")
ok(round(beta, 3) == 0.567, "SI1 beta ~ 0.567")
ok(all(f(x) > 0 for x in grid(alpha, 60)), "SI1 f>0 on [alpha,+inf[")
ok(sum(1 for i in range(len(xs) - 1) if f(xs[i]) * f(xs[i + 1]) <= 0) == 1, "SI1 single zero")
# 4c) ln beta = -beta ; 4d) f'(beta) = 1+beta
ok(close(ln(beta), -beta, 1e-12), "SI1 ln(beta) = -beta")
ok(close(exp(-beta), beta, 1e-12), "SI1 e^-beta = beta")
ok(close(fp(beta), 1 + beta, 1e-12), "SI1 f'(beta) = 1+beta")
ok(close(deriv(f, beta), 1 + beta, 1e-6), "SI1 f'(beta) numeric")
ok(round(1 + beta, 2) == 1.57, "SI1 slope ~ 1.57")
# 5) T: y = (1+beta)(x-beta); C below T (check sample) ; plotting values
T = lambda x: (1 + beta) * (x - beta)
ok(round(T(0), 2) == -0.89, "SI1 T(0) ~ -0.89")
for x, v in [(0.2, -1.15), (1, 0.37), (2, 0.36), (3, 0.2), (4, 0.1)]:
    ok(round(f(x), 2) == v, f"SI1 f({x}) ~ {v}")

# ---------------- B-SI2 (2022 principale ex 4) ----------------
g2 = lambda x: 2 * exp(x) - 1
g2p = lambda x: 2 * exp(x)
f2 = lambda x: 2 * exp(x) * (exp(x) - 1)
f2p = lambda x: 2 * exp(x) * g2(x)
L2 = ln(2)
# 1) g(-ln2) = 0 ; sign
ok(close(g2(-L2), 0, 1e-12), "SI2 g(-ln2)=0")
ok(F(2) * F(1, 2) - 1 == 0, "SI2 2*1/2-1 = 0 exact")
ys = grid(-10, 5)
ok(all(g2(x) < 0 for x in ys if x < -L2 - 1e-9) and all(g2(x) > 0 for x in ys if x > -L2 + 1e-9), "SI2 sign of g")
# 2a) lim -inf = 0
ok(abs(f2(-40)) < 1e-16 and f2(-40) < 0, "SI2 lim f at -inf = 0 (from below)")
# 2b) lim +inf
ok(f2(20) > 1e17 and f2(30) > f2(20), "SI2 lim f at +inf = +inf")
ok(f2(30) / 30 > 1e24 and f2(40) / 40 > f2(30) / 30, "SI2 lim f/x at +inf = +inf")
for x in grid(1, 10, 50):
    ok(close(f2(x) / x, 2 * (exp(x) / x) * (exp(x) - 1), 1e-12), f"SI2 f/x form at {x:.2f}")
# 3a) f' = 2 e^x g
for x in grid(-6, 3, 300):
    ok(close(deriv(f2, x), f2p(x), 1e-5), f"SI2 f'=2e^x g at {x:.3f}")
# 3b) f(-ln2) = -1/2 ; minimum
ok(F(2) * F(1, 2) * (F(1, 2) - 1) == F(-1, 2), "SI2 f(-ln2) = -1/2 exact")
ok(close(f2(-L2), -0.5, 1e-12), "SI2 f(-ln2) numeric")
ok(all(f2(x) >= -0.5 - 1e-12 for x in ys), "SI2 min -1/2")
# 4a) f - g identity and intersections
for x in grid(-6, 3, 300):
    ok(close(f2(x) - g2(x), 2 * ((exp(x) - 1) ** 2 - 0.5), 1e-9), f"SI2 f-g identity at {x:.3f}")
s2 = math.sqrt(2)
xA, xB = ln((2 - s2) / 2), ln((2 + s2) / 2)
ok((2 - s2) / 2 > 0 and close(exp(xA), 1 - s2 / 2, 1e-12), "SI2 e^xA = 1 - sqrt2/2 > 0")
ok(close(f2(xA), g2(xA), 1e-12) and close(g2(xA), 1 - s2, 1e-12), "SI2 A on both curves, y=1-sqrt2")
ok(close(f2(xB), g2(xB), 1e-12) and close(g2(xB), 1 + s2, 1e-12), "SI2 B on both curves, y=1+sqrt2")
ok(round(xA, 2) == -1.23 and round(xB, 2) == 0.53, "SI2 xA ~ -1.23, xB ~ 0.53")
ok(round(1 - s2, 2) == -0.41 and round(1 + s2, 2) == 2.41, "SI2 yA, yB")
d = lambda x: f2(x) - g2(x)
ok(sum(1 for i in range(len(ys) - 1) if d(ys[i]) * d(ys[i + 1]) < 0) == 2, "SI2 exactly two crossings")
# 4b) f(0) = 0 ; sign
ok(f2(0) == 0, "SI2 f(0)=0")
ok(all(f2(x) < 0 for x in ys if x < -1e-9) and all(f2(x) > 0 for x in ys if x > 1e-9), "SI2 sign of f")
# 4c) plotting values
for x, v in [(-2, -0.23), (-1, -0.47), (0.5, 2.14), (0.7, 4.08)]:
    ok(round(f2(x), 2) == v, f"SI2 f({x}) ~ {v}")
# 5a) f = (f' - g')/2
for x in grid(-6, 3, 300):
    ok(close(f2(x), 0.5 * (f2p(x) - g2p(x)), 1e-10), f"SI2 f = (f'-g')/2 at {x:.3f}")
H = lambda x: 0.5 * (f2(x) - g2(x))  # a primitive of f
for x in grid(-4, 2, 100):
    ok(close(deriv(H, x), f2(x), 1e-5), f"SI2 primitive at {x:.3f}")
# 5b) I = 1/4
ok(all(f2(x) <= 1e-15 for x in grid(-L2, 0)), "SI2 f<=0 on [-ln2,0]")
ok((F(0) - 1) - (F(-1, 2) - 0) == F(-1, 2), "SI2 [f-g] bracket = -1/2 exact")
I = -(H(0) - H(-L2))
ok(close(I, 0.25, 1e-12), "SI2 I = 1/4")
ok(close(-simpson(f2, -L2, 0), 0.25, 1e-10), "SI2 I by Simpson")
# 5c) I_alpha formula
for a in [-1, -1.5, -2, -3, -6, xA]:
    Ia = -simpson(f2, a, -L2)
    ok(close(Ia, 0.5 * (f2(a) - g2(a)) + 0.25, 1e-9), f"SI2 I_alpha formula at {a:.3f}")
    ok(all(f2(x) < 0 for x in grid(a, -L2, 200)), f"SI2 f<0 on [alpha,-ln2] for {a:.3f}")
# 5d) I_alpha = I iff alpha = xA (xB rejected)
ok(xA < -L2 and not (xB < -L2), "SI2 only xA satisfies alpha < -ln2")
ok(close(-simpson(f2, xA, -L2), 0.25, 1e-10), "SI2 I_{xA} = 1/4")
ok(all(abs(0.5 * (f2(a) - g2(a))) > 1e-6 for a in grid(-10, -L2 - 1e-3) if abs(a - xA) > 1e-3), "SI2 no other alpha")

print(f"all {N} checks passed")
