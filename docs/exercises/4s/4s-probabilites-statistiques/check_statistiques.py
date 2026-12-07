"""Checks every value of STATISTIQUES.md (4ème, statistiques, exercises 5 and 6).

Means, variances, covariances and regression coefficients as exact fractions; r, ln and exp numerically.
Run: python3 -I check_statistiques.py
"""
from fractions import Fraction as F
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


# ---------------- Exercise 5
xs, ys = [1, 2, 3, 4, 5, 6], [12, 15, 17, 21, 24, 27]
s = series(xs, ys)
check(s['mx'] == F(7, 2) and sum(ys) == 116 and s['my'] == F(58, 3), 'G(3.5 ; 58/3)')
check(rnd(s['my'], 2) == F(1933, 100), 'ybar ~ 19.33')
check(sum(x * x for x in xs) == 91 and s['vx'] == F(91, 6) - F(49, 4) == F(35, 12), 'V(x) = 35/12')
check(sum(y * y for y in ys) == 2404 and s['vy'] == F(242, 9), 'V(y) = 242/9')
check(sum(x * y for x, y in zip(xs, ys)) == 459 and s['cov'] == F(53, 6), 'cov = 53/6')
check(rnd(s['vx'], 3) == F(2917, 1000) and rnd(s['vy'], 3) == F(26889, 1000) and rnd(s['cov'], 3) == F(8833, 1000), 'rounded V(x), V(y), cov')
check(rnd(s['r'], 3) == F(997, 1000) and s['r'] >= 0.87, 'r ~ 0.997 >= 0.87')
check(s['a'] == F(106, 35) and s['b'] == F(131, 15), 'a = 106/35, b = 131/15')
a, b = rnd(s['a'], 2), rnd(s['b'], 2)
check(a == F(303, 100) and b == F(873, 100), 'D: y = 3.03x + 8.73')
check(a * 8 + b == F(3297, 100), 'estimate 2026: 32.97')
check((40 - b) == F(3127, 100) and rnd((40 - b) / a, 2) == F(1032, 100), 'threshold x > 10.32')
xmin = next(x for x in range(1, 100) if a * x + b > 40)
check(xmin == 11 and 2018 + xmin == 2029, 'first year above 40: rank 11 = 2029')
check(2018 + 8 == 2026, '2026 has rank 8')
G1 = (F(1 + 2 + 3, 3), F(12 + 15 + 17, 3))
G2 = (F(4 + 5 + 6, 3), F(21 + 24 + 27, 3))
check(G1 == (2, F(44, 3)) and G2 == (5, 24), 'G1(2 ; 44/3), G2(5 ; 24)')
m = (G2[1] - G1[1]) / (G2[0] - G1[0])
p = G2[1] - m * G2[0]
check(m == F(28, 9) and p == F(76, 9), '(G1G2): y = 28/9 x + 76/9')
check(G1[1] == m * G1[0] + p, 'G1 on the line')
check(rnd(m, 2) == F(311, 100) and rnd(p, 2) == F(844, 100), 'approx y = 3.11x + 8.44')
check(m * F(7, 2) + p == F(174, 9) == s['my'], 'G on (G1G2)')
check(m * 8 + p == F(300, 9) == F(100, 3) and rnd(F(100, 3), 2) == F(3333, 100), 'Mayer estimate 2026: 100/3 ~ 33.33')

# ---------------- Exercise 6 part A
xs = [0, 1, 2, 3, 4, 5]
ys = ['2.4', '3.7', '5.5', '8.3', '12.6', '19.1']
s = series(xs, ys)
check(s['mx'] == F(5, 2) and sum(F(y) for y in ys) == F(516, 10) and s['my'] == F(43, 5), 'xbar 2.5, ybar 8.6')
check(s['vx'] == F(35, 12) and s['cov'] == F(113, 12) and rnd(s['cov'], 3) == F(9417, 1000), 'V(x) = 35/12, cov = 113/12')
check(rnd(s['r'], 3) == F(959, 1000), 'r ~ 0.959')
check(s['a'] == F(113, 35) and s['b'] == F(37, 70), 'a = 113/35, b = 37/70')
a, b = rnd(s['a'], 2), rnd(s['b'], 2)
check(a == F(323, 100) and b == F(53, 100), 'y = 3.23x + 0.53')
check(a * 7 + b == F(2314, 100), 'affine estimate 2026: 23.14')
# part B
check([f'{math.log(float(y)):.2f}' for y in ys] == ['0.88', '1.31', '1.70', '2.12', '2.53', '2.95'], 'z table = ln y rounded')
zs = ['0.88', '1.31', '1.70', '2.12', '2.53', '2.95']
t = series(xs, zs)
check(sum(F(z) for z in zs) == F(1149, 100) and t['my'] == F(1915, 1000), 'zbar = 1.915')
check(t['cov'] == F(12025, 10000), 'cov(x,z) = 1.2025')
check(rnd(t['r'], 4) == F(9999, 10000), "r' ~ 0.9999 from the table")
zexact = series(xs, [math.log(float(y)) for y in ys])
check(rnd(zexact['r'], 4) == 1, 'from exact ln y, r rounds to 1.0000: statement says « à partir du tableau »')
check(t['a'] == F(1443, 3500) and t['b'] == F(619, 700), "a' = 1443/3500, b' = 619/700")
check(rnd(t['a'], 3) == F(412, 1000) and rnd(t['b'], 3) == F(884, 1000), "a' ~ 0.412, b' ~ 0.884")
a2, b2 = rnd(t['a'], 2), rnd(t['b'], 2)
check(a2 == F(41, 100) and b2 == F(88, 100), 'z = 0.41x + 0.88')
k = rnd(math.exp(0.88), 2)
check(k == F(241, 100), 'k = e^0.88 ~ 2.41')
check(rnd(math.exp(2.87), 3) == F(17637, 1000), 'e^2.87 ~ 17.637')
est = 2.41 * math.exp(0.41 * 7)
check(rnd(est, 1) == F(425, 10), 'exponential estimate 2026 ~ 42.5')
xs_ = math.log(60 / 2.41) / 0.41
check(rnd(xs_, 2) == F(784, 100), 'threshold x > 7.84')
xmin = next(x for x in range(0, 100) if 2.41 * math.exp(0.41 * x) > 60)
check(xmin == 8 and 2019 + xmin == 2027, 'first year above 60: rank 8 = 2027')
inc = [F(ys[i + 1]) - F(ys[i]) for i in range(5)]
check(inc == [F(13, 10), F(18, 10), F(28, 10), F(43, 10), F(65, 10)], 'increments 1.3, 1.8, 2.8, 4.3, 6.5')
check(t['r'] > s['r'], "r' closer to 1 than r")

print(f'all {ok} checks passed')
