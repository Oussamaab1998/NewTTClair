"""Checks every value of BAC_SI.md (our corrigés of three bac Sciences de l'informatique analysis exercises).

Offline, standard library only. Exact fractions where values are rational; ln and exp with math and tolerances;
derivatives against central finite differences; integrals by Simpson; limits by evaluating far out;
alpha by sign change and bisection; sequence claims by iterating. Run: python3 -I check_bac_si.py
"""
from fractions import Fraction as F
import math
import sys

ok = 0
failed = []


def check(cond, msg):
    global ok
    if cond:
        ok += 1
    else:
        failed.append(msg)
        print('FAIL: ' + msg)


def close(x, y, tol=1e-9):
    return abs(x - y) <= tol * max(1.0, abs(y))


def deriv(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)


def simpson(f, a, b, n=20000):
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3


def bisect(f, a, b, it=100):
    fa = f(a)
    for _ in range(it):
        m = (a + b) / 2
        fm = f(m)
        if (fm < 0) == (fa < 0):
            a, fa = m, fm
        else:
            b = m
    return (a + b) / 2


def grid(a, b, n=2000):
    return [a + (b - a) * i / n for i in range(n + 1)]


# ---------------- B1: SI 2022 principale, ex 3 — U0 = 1, U(n+1) = e^(-n) U(n), V(n) = ln U(n)
U = [1.0]
for n in range(60):
    U.append(math.exp(-n) * U[n])
check(U[1] == 1.0, 'U1 = e^0 * 1 = 1')
check(close(U[2], math.exp(-1)), 'U2 = 1/e')
check(close(U[3], math.exp(-3)), 'U3 = e^-3')
check(all(u > 0 for u in U[:40]), 'U(n) > 0 (first 40 terms)')
check(all(math.exp(-n) <= 1 for n in range(100)), 'e^-n <= 1 for n in N')
check(all(U[n + 1] <= U[n] for n in range(40)), 'U decreasing (large)')
check(U[0] == U[1] and all(U[n + 1] < U[n] for n in range(1, 40)), 'U0 = U1, then strictly decreasing')
check(all(abs((U[n + 1] - U[n]) - U[n] * (math.exp(-n) - 1)) < 1e-15 for n in range(30)), 'U(n+1) - U(n) = U(n)(e^-n - 1)')
V = [math.log(u) for u in U[:30]]
check(all(close(V[n + 1] - V[n], -n, 1e-9) for n in range(29)), 'V(n+1) - V(n) = -n')
check(all(F(-n * (n - 1), 2) == -sum(F(k) for k in range(n)) for n in range(200)), 'V(n) = -(0+1+...+(n-1)) = -n(n-1)/2 (exact)')
check(all(F(-n * (n - 1), 2) - n == F(-(n + 1) * n, 2) for n in range(200)), 'induction step -n(n-1)/2 - n = -(n+1)n/2')
check(all(close(V[n], -n * (n - 1) / 2, 1e-9) for n in range(30)), 'V(n) = -n(n-1)/2 (numeric)')
check(all(close(U[n], math.exp(-n * (n - 1) / 2), 1e-9) for n in range(30)), 'U(n) = e^(-n(n-1)/2)')
check(U[10] < 1e-19 and U[20] < 1e-80 and U[30] < U[20], 'U(n) -> 0 (U10 = e^-45, U20 = e^-190)')

# ---------------- B2: SI 2026 contrôle, ex 4 — f(x) = (ax+b) ln(x+3)
def fab(a, b):
    return lambda x: (a * x + b) * math.log(x + 3)


def dfab(a, b):
    return lambda x: a * math.log(x + 3) + (a * x + b) / (x + 3)


for (a, b) in [(1, 0), (2, -1), (-0.5, 3)]:
    check(all(close(deriv(fab(a, b), x), dfab(a, b)(x), 1e-6) for x in [-2.9, -2, -1, 0, 1.5, 7]),
          f"f'(x) = a ln(x+3) + (ax+b)/(x+3) for a={a}, b={b}")
# conditions: f(0) = b ln 3 = 0 -> b = 0 ; f'(-2) = -2a + b = -2 -> a = 1 ; f(-2) = 0 (point of T)
b_ = 0
a_ = F(-2 - b_, -2)
check(a_ == 1 and b_ == 0, 'system b ln3 = 0, -2a + b = -2 gives a = 1, b = 0')
f = fab(1, 0)
df = dfab(1, 0)
check(f(0) == 0 and f(-2) == 0, 'f(0) = 0 and f(-2) = 0')
check(close(df(-2), -2), "f'(-2) = -2")
check(close(df(-2) * (5 - (-2)) + f(-2), -2 * 5 - 4), 'tangent at -2: y = -2x - 4')
check(f(1e6) > 1e6 and f(1e12) > f(1e6), 'lim f = +inf at +inf')
check(f(1e6) / 1e6 > 13 and f(1e12) / 1e12 > 27, 'f(x)/x = ln(x+3) -> +inf')
check(all(close(f(x) / x, math.log(x + 3)) for x in [1, 10, 1000]), 'f(x)/x = ln(x+3)')
check(f(-3 + 1e-8) > 18 and f(-3 + 1e-15) > f(-3 + 1e-8), 'lim f = +inf at -3+ (vertical asymptote x = -3)')
check(close(df(0), math.log(3)), "f'(0) = ln 3 ~ 1.10 (Gamma cuts (Oy))")
check(df(-2) < 0 and df(-1) > 0, "f' changes sign on [-2, -1]")
check(all(deriv(df, x) > 0 for x in grid(-2.99, 10, 500)), "f' increasing (Gamma rises)")
check(all(close(deriv(df, x), (x + 6) / (x + 3) ** 2, 1e-5) for x in [-2.5, -1, 0, 3]), "f''(x) = (x+6)/(x+3)^2 > 0")
alpha = bisect(df, -2, -1)
check(abs(df(alpha)) < 1e-12, "f'(alpha) = 0")
check(-1.2 < alpha < -1.1 and round(alpha, 2) == -1.15, 'alpha ~ -1.15')
check(all(df(x) < 0 for x in grid(-2.999, alpha - 1e-6, 1000)), "f' < 0 on ]-3, alpha[")
check(all(df(x) > 0 for x in grid(alpha + 1e-6, 20, 1000)), "f' > 0 on ]alpha, +inf[")
fa = f(alpha)
check(close(fa, -alpha ** 2 / (alpha + 3), 1e-9), 'f(alpha) = -alpha^2/(alpha+3)')
check(round(fa, 2) == -0.71, 'f(alpha) ~ -0.71 (point B)')
check(all(f(x) >= fa for x in grid(-2.999, 20, 4000)), 'f(alpha) is the minimum')
check(all(f(x) <= 0 for x in grid(-2, 0, 1000)), 'f <= 0 on [-2, 0]')
check(all(f(x) >= -2 * x - 4 - 1e-12 for x in grid(-2.999, 10, 2000)), 'C above T (f convex)')
I_f = simpson(f, -2, 0)
I_q = simpson(lambda x: x * x / (x + 3), -2, 0)
check(close(I_f, -0.5 * I_q, 1e-9), 'IPP: int f = -1/2 int x^2/(x+3)')
check(all(close(x * x / (x + 3), x - 3 + 9 / (x + 3)) for x in [-2.5, -1, 0, 4, 9]), 'x^2/(x+3) = x - 3 + 9/(x+3)')
check(all((F(x) - 3) * (F(x) + 3) + 9 == F(x) ** 2 for x in range(-10, 11)), '(x-3)(x+3) + 9 = x^2 (exact)')
G = lambda x: x * x / 2 - 3 * x + 9 * math.log(x + 3)
check(close(G(0) - G(-2), 9 * math.log(3) - 8) and close(I_q, 9 * math.log(3) - 8, 1e-9), 'int x^2/(x+3) = 9 ln3 - 8')
Fp = lambda x: x * x / 2 * math.log(x + 3)
check(close(Fp(0) - Fp(-2), 0), '[x^2/2 ln(x+3)] from -2 to 0 = 0')
check(close(I_f, 4 - 4.5 * math.log(3), 1e-9), 'int f = 4 - 9/2 ln 3')
A = 4.5 * math.log(3) - 4
check(close(-I_f, A, 1e-9) and round(A, 3) == 0.944, 'A = 9/2 ln3 - 4 ~ 0.944')

# ---------------- B3: SI 2023 principale, ex 4 — g = e^(2x) - 2x, f = 1/2 e^(2x) - x^2 + 1/2
g = lambda x: math.exp(2 * x) - 2 * x
dg = lambda x: 2 * math.exp(2 * x) - 2
f = lambda x: 0.5 * math.exp(2 * x) - x * x + 0.5
check(all(close(deriv(g, x), dg(x), 1e-6) for x in [-3, -1, 0, 0.5, 2]), "g'(x) = 2e^(2x) - 2")
check(dg(0) == 0 and all(dg(x) < 0 for x in grid(-10, -1e-6, 500)) and all(dg(x) > 0 for x in grid(1e-6, 5, 500)),
      "g' < 0 on ]-inf,0[, > 0 on ]0,+inf[")
check(g(0) == 1, 'g(0) = 1 minimum')
check(all(g(x) >= 1 for x in grid(-10, 5, 3000)), 'g(x) >= 1 > 0')
check(f(-1e3) < -1e5 and f(-1e6) < f(-1e3), 'lim f = -inf at -inf')
check(f(-1e3) / -1e3 > 900 and f(-1e6) / -1e6 > 9e5, 'f(x)/x -> +inf at -inf')
check(all(close(f(x), x * x * (0.5 * (math.exp(x) / x) ** 2 - 1) + 0.5, 1e-9) for x in [-3, -0.5, 0.7, 4]),
      'f(x) = x^2[1/2 (e^x/x)^2 - 1] + 1/2 for x != 0')
check(f(20) > 1e16 and f(30) > f(20), 'lim f = +inf at +inf')
check(f(20) / 20 > 1e15, 'f(x)/x -> +inf at +inf')
check(all(close(deriv(f, x), g(x), 1e-6) for x in [-3, -1, 0, 0.5, 2]), "f'(x) = g(x)")
check(all(f(b) > f(a) for a, b in zip(grid(-5, 3, 800), grid(-5, 3, 800)[1:])), 'f strictly increasing')
check(close(f(-0.8), 0.5 * math.exp(-1.6) - 0.14) and f(-0.8) < 0 and round(f(-0.8), 3) == -0.039, 'f(-0.8) ~ -0.039 < 0')
check(close(f(-0.7), 0.5 * math.exp(-1.4) + 0.01) and f(-0.7) > 0 and round(f(-0.7), 3) == 0.133, 'f(-0.7) ~ 0.133 > 0')
al = bisect(f, -0.8, -0.7)
check(abs(f(al)) < 1e-12 and -0.8 < al < -0.7, 'alpha in ]-0.8, -0.7[')
check(sum(1 for a, b in zip(grid(-10, 5, 3000), grid(-10, 5, 3000)[1:]) if f(a) * f(b) < 0) == 1, 'a single sign change')
d2 = lambda x: 2 * math.exp(2 * x) - 2
check(all(close(deriv(lambda t: deriv(f, t, 1e-4), x, 1e-4), d2(x), 1e-4) for x in [-1, 0.3, 1]), "f''(x) = g'(x)")
check(d2(-0.1) < 0 and d2(0) == 0 and d2(0.1) > 0, "f'' vanishes and changes sign at 0")
check(round(al, 2) == -0.78, 'alpha ~ -0.78 (plot)')
check(round(f(-1), 2) == -0.43 and round(f(0.5), 2) == 1.61 and round(f(1), 2) == 3.19, 'plot points f(-1), f(0.5), f(1)')
check(f(0) == 1, 'f(0) = 1: I(0, 1)')
check(g(0) == 1, "f'(0) = 1: T: y = x + 1")
check(all(f(x) <= x + 1 + 1e-12 for x in grid(-5, 0, 500)) and all(f(x) >= x + 1 - 1e-12 for x in grid(0, 3, 500)),
      'C crosses T at I (below on left, above on right)')
check(all(f(x) > 0 for x in grid(0, 1, 500)), 'f > 0 on [0, 1]')
Fprim = lambda x: math.exp(2 * x) / 4 - x ** 3 / 3 + x / 2
check(all(close(deriv(Fprim, x), f(x), 1e-6) for x in [0, 0.4, 1]), 'F = e^(2x)/4 - x^3/3 + x/2 is a primitive')
A3 = math.exp(2) / 4 - 1 / 12
check(F(-1, 3) + F(1, 2) - F(1, 4) == F(-1, 12), '-1/3 + 1/2 - 1/4 = -1/12 (exact)')
check(close(simpson(f, 0, 1), A3, 1e-10) and close(Fprim(1) - Fprim(0), A3), 'A = e^2/4 - 1/12')
check(round(A3, 3) == 1.764, 'A ~ 1.764 u.a.')

if failed:
    print(f'{len(failed)} of {ok + len(failed)} checks failed')
    sys.exit(1)
print(f'all {ok} checks passed')
