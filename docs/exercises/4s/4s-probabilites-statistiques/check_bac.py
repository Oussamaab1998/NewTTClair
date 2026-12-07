"""Checks every value of BAC_STATISTIQUES_PROBABILITES.md (our corrigés of five bac exercises, SE / ST / SI).

Statistics: exact fractions for means, variances, covariances and coefficients; r, ln and exp numerically.
Probability: exhaustive counting of the die and the draws. Run: python3 -I check_bac.py
"""
from fractions import Fraction as F
from itertools import combinations, product
import math

ok = 0


def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit('FAIL: ' + msg)
    ok += 1


def rnd(x, k):
    """Half-up rounding to k decimals, as a Fraction."""
    x = F(x)
    s = 1 if x >= 0 else -1
    q = abs(x) * 10 ** k
    n = int(q)
    if q - n >= F(1, 2):
        n += 1
    return s * F(n, 10 ** k)


def series(xs, ys):
    xs = [F(x) for x in xs]
    ys = [F(y) for y in ys]
    n = len(xs)
    mx, my = sum(xs) / n, sum(ys) / n
    vx = sum(x * x for x in xs) / n - mx * mx
    vy = sum(y * y for y in ys) / n - my * my
    cov = sum(x * y for x, y in zip(xs, ys)) / n - mx * my
    a = cov / vx
    return dict(mx=mx, my=my, vx=vx, vy=vy, cov=cov, a=a, b=my - a * mx,
                r=float(cov) / math.sqrt(float(vx) * float(vy)))


# ---------------- B1: SE 2026 contrôle ex 1
X = [1, 3, 5, 7, 9, 11, 12]
P = [93, 74, 60, 50, 41, 33, 30]
s = series(X, P)
check(s['mx'] == F(48, 7) and s['my'] == F(381, 7), 'means 48/7, 381/7')
check(rnd(s['mx'], 3) == F(6857, 1000) and rnd(s['my'], 3) == F(54429, 1000), 'means ~ 6.857, 54.429')
check(rnd(s['vx'], 3) == F(14408, 1000) and rnd(s['cov'], 3) == F(-79367, 1000), 'V(X) ~ 14.408, cov ~ -79.367')
check(rnd(s['a'], 3) == F(-5508, 1000) and rnd(s['b'], 3) == F(92201, 1000), 'a ~ -5.508, b ~ 92.201')
a, b = rnd(s['a'], 1), rnd(s['b'], 1)
check(a == F(-55, 10) and b == F(922, 10), 'Delta: P = -5.5X + 92.2')
check(a * 14 + b == F(152, 10), 'P(14) = 15.2')
check(rnd(s['a'] * 14 + s['b'], 1) == F(151, 10), 'P(14) ~ 15.1 with exact coefficients')
check(a * 17 + b == F(-13, 10) and a * 18 + b == F(-68, 10), 'model gives -1.3 at 17, -6.8 at 18')
check(a * 12 + b == F(262, 10), 'point (12 ; 26.2) on Delta')
check(rnd(-b / a, 1) == F(168, 10), 'x-intercept 16.8 (rounded coefficients)')
check(rnd(-s['b'] / s['a'], 1) == F(167, 10), 'x-intercept 16.7 (exact coefficients)')
check(all(a * x + b < 0 for x in [F(171, 10), 18, 20, 30]), 'negative for X > 17')
check([f'{math.log(p):.2f}' for p in P] == ['4.53', '4.30', '4.09', '3.91', '3.71', '3.50', '3.40'], 'Y table = ln P rounded')
Y = ['4.53', '4.30', '4.09', '3.91', '3.71', '3.50', '3.40']
t = series(X, Y)
check(rnd(t['r'], 4) == F(-9996, 10000), 'r(X,Y) ~ -0.9996')
check(rnd(t['a'], 1) == F(-1, 10) and rnd(t['b'], 2) == F(461, 100), 'given line Y = -0.1X + 4.61 consistent')
beta = math.exp(4.61)
check(rnd(beta, 2) == F(10048, 100) and round(beta) == 100, 'beta = e^4.61 ~ 100.48 -> 100')
check(rnd(100 * math.exp(-2), 1) == F(135, 10), 'P(20) ~ 13.5')

# ---------------- B2: ST 2025 contrôle ex 1
V = [10, 12, 14, 16, 18, 20]
T = ['9.4', '8.4', '7.3', '6.6', '5.6', '5.1']
s = series(V, T)
check(s['mx'] == 15 and sum(F(x) for x in T) == F(424, 10) and s['my'] == F(106, 15), 'means 15, 106/15')
check(s['vx'] == F(35, 3) and s['cov'] == F(-51, 10), 'V(V) = 35/3, cov = -5.1')
check(rnd(s['r'], 3) == F(-995, 1000), 'r ~ -0.995')
check(s['a'] == F(-153, 350) and s['b'] == F(2861, 210), 'a = -153/350, b = 2861/210')
a, b = rnd(s['a'], 2), rnd(s['b'], 2)
check(a == F(-44, 100) and b == F(1362, 100), 'T = -0.44V + 13.62')
est = a * 17 + b
check(est == F(614, 100), 'T(17) = 6.14')
check(rnd(s['a'] * 17 + s['b'], 2) == F(619, 100), 'T(17) ~ 6.19 with exact coefficients')
check(rnd((est - 6) * 60, 0) == 8, '6.14 h ~ 6 h 8 min')
U = lambda c, d: F(d - c, 10 - 5)
check(U(5, 8) == F(3, 5), 'p(T<8) = 3/5')
check(U(6, 8) == F(2, 5), 'p(6<=T<=8) = 2/5')
check(U(6, 8) / U(6, 10) == F(1, 2), 'p(T<8 / T>=6) = 1/2')

# ---------------- B3: SI 2026 contrôle ex 3
t_ = list(range(8))
N = [2, 5, 12, 30, 100, 250, 800, 2800]
s = series(t_, N)
check(rnd(s['r'], 2) == F(73, 100), 'r(t,N) ~ 0.73')
check(s['r'] < math.sqrt(3) / 2 and rnd(math.sqrt(3) / 2, 2) == F(87, 100), 'r < sqrt3/2 ~ 0.87: weak')
check([f'{math.log(n):.2f}' for n in N] == ['0.69', '1.61', '2.48', '3.40', '4.61', '5.52', '6.68', '7.94'], 'y table = ln N rounded')
y = ['0.69', '1.61', '2.48', '3.40', '4.61', '5.52', '6.68', '7.94']
s = series(t_, y)
check(rnd(s['r'], 3) == F(998, 1000), 'R ~ 0.998')
check(s['mx'] == F(7, 2) and s['vx'] == F(21, 4), 'tbar 3.5, V(t) 5.25')
check(rnd(s['my'], 3) == F(4116, 1000) and rnd(s['cov'], 3) == F(5402, 1000), 'ybar ~ 4.116, cov ~ 5.402')
check(s['a'] == F(2881, 2800) and s['b'] == F(103, 200), 'a = 2881/2800, b = 0.515')
a, b = rnd(s['a'], 2), rnd(s['b'], 2)
check(rnd(s['a'], 3) == F(1029, 1000) and a == F(103, 100) and b == F(52, 100), 'y = 1.03t + 0.52 (0.515 half-up)')
check(rnd(math.exp(0.52), 2) == F(168, 100), 'e^0.52 ~ 1.68')
check(round(1.68 * math.exp(1.03 * 8)) == 6366, 'N(8) ~ 6366 (rounded model)')
br = s['my'] - F(103, 100) * s['mx']
check(br == F(51125, 100000) and rnd(br, 2) == F(51, 100) and rnd(math.exp(0.51), 2) == F(167, 100), 'rounded slope gives b 0.51 and 1.67')
check(round(math.exp(float(s['b']) + float(s['a']) * 8)) == 6288, 'unrounded fit gives ~6288')

# ---------------- B4: ST 2023 contrôle ex 3 (exhaustive)
box = ['R', 'R', 'N', 'N', 'N']
die = [1, 2, 2, 2]
out = []
for face in die:
    if face == 1:
        draws = [tuple(box[i] for i in c) for c in combinations(range(5), 2)]
    else:
        draws = [(box[i], box[j]) for i, j in product(range(5), repeat=2)]
    for d in draws:
        out.append((F(1, 4) / len(draws), face, d))
check(sum(p for p, _, _ in out) == 1, 'total 1')
pr = lambda f: sum(p for p, face, d in out if f(face, d))
pA = pr(lambda f, d: f == 1)
check(pA == F(1, 4) and 1 - pA == F(3, 4), 'P(A) = 1/4, P(not A) = 3/4')
same = lambda d: d[0] == d[1]
pB_A = pr(lambda f, d: f == 1 and same(d)) / pA
pB_nA = pr(lambda f, d: f == 2 and same(d)) / (1 - pA)
check(pB_A == F(2, 5) and F(math.comb(2, 2) + math.comb(3, 2), math.comb(5, 2)) == F(2, 5), 'P(B/A) = 2/5')
check(pB_nA == F(13, 25) == F(2, 5) ** 2 + F(3, 5) ** 2, 'P(B/not A) = 13/25')
pB = pr(lambda f, d: same(d))
check(pB == F(49, 100) == F(1, 10) + F(39, 100), 'P(B) = 0.49')
pAnB = pr(lambda f, d: f == 1 and not same(d))
check(pAnB == F(3, 20) and 1 - pB == F(51, 100), 'P(A inter not B) = 3/20, P(not B) = 51/100')
check(pAnB / (1 - pB) == F(5, 17), 'P(A / not B) = 5/17')

# ---------------- B5: ST 2026 contrôle ex 3
lam = 0.15
p3 = math.exp(-3 * lam)
check(rnd(p3, 3) == F(638, 1000), 'p(X>=3) = e^-0.45 ~ 0.638')
tm = math.log(2) / lam
check(rnd(tm, 3) == F(4621, 1000), 't = ln2/0.15 ~ 4.621')
check(rnd(tm * 12, 1) == F(555, 10) and int(tm * 12) == 55 and divmod(55, 12) == (4, 7), '~55.5 months -> 55 months = 4 years 7 months')
check(rnd((tm - 4) * 12, 2) == F(745, 100), '0.621 * 12 ~ 7.45')
check(abs(1 - math.exp(-lam * tm) - 0.5) < 1e-12, 'p(X<=t) = 0.5')
check(abs(math.exp(-6 * lam) / p3 - p3) < 1e-12, 'p(X>=6 / X>=3) = e^-0.45')
check(rnd(1 - p3, 4) == F(3624, 10000), '1 - e^-0.45 ~ 0.3624')
at_least = 1 - (1 - p3) ** 5
# binomial by enumeration of the 2^5 outcomes
enum = sum(math.prod(p3 if w else 1 - p3 for w in ws) for ws in product([0, 1], repeat=5) if any(ws))
check(abs(enum - at_least) < 1e-12, 'binomial at least one by enumeration')
check(rnd(at_least, 3) == F(994, 1000), 'p(Y>=1) ~ 0.994')

print(f'all {ok} checks passed')
