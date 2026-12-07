"""Checks every value and identity used in exercises T1 ch8 (Fonctions trigonometriques, 3eme Sc. exp.)."""
from fractions import Fraction as F
import math, random

random.seed(8)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

pi = math.pi
s3 = math.sqrt(3)
def near(a, b, tol=1e-9):
    return abs(a - b) <= tol * max(1.0, abs(a), abs(b))
def numder(fn, x, h=1e-6):
    return (fn(x + h) - fn(x - h)) / (2 * h)
reals = [random.uniform(-20, 20) for _ in range(2000)]

# ---------- Ex1 A : f(x) = cos 2x + sqrt3 sin 2x = 2 cos(2x - pi/3)
f = lambda x: math.cos(2 * x) + s3 * math.sin(2 * x)
fp = lambda x: -4 * math.sin(2 * x - pi / 3)
check(near(math.cos(pi / 3), 0.5) and near(math.sin(pi / 3), s3 / 2), "cos, sin de pi/3")
check(near(math.sqrt(1 + 3), 2), "r = 2")
for x in reals:
    check(near(f(x), 2 * math.cos(2 * x - pi / 3)), "f = 2cos(2x - pi/3)")
    check(near(f(x + pi), f(x)), "periode pi")
    check(near(f(pi / 3 - x), f(x)), "axe x = pi/6")
    check(near(numder(f, x), fp(x), 1e-6), "f' = -4 sin(2x - pi/3)")
    check(-2 - 1e-12 <= f(x) <= 2 + 1e-12, "|f| <= 2")
check(near(2 * pi / 2, pi), "2pi/omega = pi")
vals = {0: 1, pi / 6: 2, pi / 3: 1, 5 * pi / 12: 0, 2 * pi / 3: -2, 11 * pi / 12: 0, pi: 1}
check(all(near(f(x), y, 1e-12) or abs(f(x) - y) < 1e-12 for x, y in vals.items()), "tableau de valeurs")
check(near(fp(0), 2 * s3) and near(fp(pi), 2 * s3), "f'(0) = f'(pi) = 2sqrt3")
check(abs(fp(pi / 6)) < 1e-12 and abs(fp(2 * pi / 3)) < 1e-12, "f' = 0 en pi/6 et 2pi/3")
N = 20000
for k in range(N + 1):
    x = pi * k / N
    if min(abs(x - pi / 6), abs(x - 2 * pi / 3)) < 1e-6:
        continue
    pos = x < pi / 6 or x > 2 * pi / 3
    check((fp(x) > 0) == pos, "signe de f' sur [0, pi]")
    if min(abs(x), abs(x - pi / 3), abs(x - pi)) > 1e-6:
        check((f(x) > 1) == (x < pi / 3), "f(x) >= 1 <=> x in [0, pi/3] U {pi}")
# solutions of f(x) = 1 : x = k pi and x = pi/3 + k pi
for kk in range(-6, 7):
    check(near(f(kk * pi), 1, 1e-9) and near(f(pi / 3 + kk * pi), 1, 1e-9), "solutions de f(x) = 1")
sols = sorted(x for kk in range(-3, 4) for x in (kk * pi, pi / 3 + kk * pi) if -1e-12 <= x <= pi + 1e-12)
check(len(sols) == 3 and abs(sols[0]) < 1e-12 and near(sols[1], pi / 3) and near(sols[2], pi), "solutions dans [0, pi]")
# f(x) = 1 has no other solution than k pi and pi/3 + k pi : fine grid of one period [0, pi]
# |f'| <= 4, so if |f(x_i) - 1| > 4 * step, f - 1 has no zero on [x_i, x_i + step].
# Near 0, pi/3, pi (within delta) f is strictly monotonic (f' != 0 there), so each zero is alone.
step = pi / 200000
delta = 0.01
check(delta < pi / 6 and pi / 3 + delta < 2 * pi / 3 and pi / 3 - delta > pi / 6 and pi - delta > 2 * pi / 3, "voisinages dans les zones de monotonie")
changes = 0
prev = None
for k in range(200001):
    x = k * step
    d = f(x) - 1
    if min(abs(x), abs(x - pi / 3), abs(x - pi)) > delta + step:
        check(abs(d) > 4 * step, "pas d'autre zero de f - 1 sur la grille")
    if prev is not None and k < 200000 and (d > 0) != (prev > 0) and k > 1:
        changes += 1
    prev = d
check(changes == 1, "un seul changement de signe de f - 1 dans ]0, pi[ (en pi/3)")
check(f(1e-4) - 1 > 0 and f(pi - 1e-4) - 1 < 0, "f - 1 > 0 apres 0, < 0 avant pi")
for kk in range(-5, 6):
    check(near(f(kk * pi + 0.123), f(0.123)), "periode pi : les solutions se reproduisent")
# zeros 5pi/12 + k pi/2
for kk in range(-4, 5):
    check(abs(f(5 * pi / 12 + kk * pi / 2)) < 1e-9, "zeros de f")
# monotonicity on [0, pi]
for lo, hi, inc in ((0, pi / 6, True), (pi / 6, 2 * pi / 3, False), (2 * pi / 3, pi, True)):
    ps = [lo + (hi - lo) * i / 500 for i in range(501)]
    check(all((f(ps[i]) < f(ps[i + 1])) == inc for i in range(500)), "monotonie de f")
# tangent and limit
check(near(f(0), 1), "f(0) = 1")
for e in (1e-4, 1e-6, -1e-6):
    check(abs((f(e) - 1) / e - 2 * s3) < 1e-3, "limite (f(x) - 1)/x = 2sqrt3")

# ---------- Ex1 B : g(x) = tan x - x on [0, pi/2[
g = lambda x: math.tan(x) - x
for k in range(1, 400):
    x = (pi / 2) * k / 400 * 0.999
    check(near(numder(math.tan, x), 1 + math.tan(x) ** 2, 1e-5), "tan' = 1 + tan^2")
    check(near(numder(g, x), math.tan(x) ** 2, 1e-5) or abs(numder(g, x) - math.tan(x) ** 2) < 1e-8, "g' = tan^2")
    check(g(x) > 0, "tan x > x sur ]0, pi/2[")
    check(math.tan(-x) - (-x) < 0, "tan x < x sur ]-pi/2, 0[")
    check(near(math.tan(-x), -math.tan(x)), "tan impaire")
ps = [(pi / 2) * k / 1000 * 0.999 for k in range(1001)]
check(all(g(ps[i]) < g(ps[i + 1]) for i in range(1000)), "g strictement croissante")
check(g(0) == 0 and math.tan(0) == 0, "g(0) = 0")
check(g(pi / 2 - 1e-9) > 1e8, "limite +inf en pi/2")
check(near(1 + math.tan(0) ** 2, 1), "tangente y = x en O")

# ---------- Ex2 : f(x) = 2 cos(2x + pi/3) + 1
f2 = lambda x: 2 * math.cos(2 * x + pi / 3) + 1
d2 = lambda x: -4 * math.sin(2 * x + pi / 3)
for x in reals:
    check(near(f2(x + pi), f2(x)), "Ex2 periode pi")
    check(near(f2(2 * pi / 3 - x), f2(x)), "Ex2 axe x = pi/3")
    check(near(f2(-pi / 3 - x), f2(x)), "Ex2 axe x = -pi/6")
    check(near(numder(f2, x), d2(x), 1e-6), "Ex2 f'")
check(near(f2(0), 2) and near(f2(pi / 3), -1) and near(f2(5 * pi / 6), 3) and near(f2(pi), 2), "Ex2 valeurs du tableau")
check(abs(d2(pi / 3)) < 1e-12 and abs(d2(5 * pi / 6)) < 1e-12, "Ex2 f' nul en pi/3 et 5pi/6")
check(near(math.cos(2 * pi / 3), -0.5), "Ex2 cos(2pi/3) = -1/2")
check(abs(f2(pi / 6)) < 1e-12 and abs(f2(pi / 2)) < 1e-12, "Ex2 zeros pi/6 et pi/2")
for k in range(-5, 6):
    check(abs(f2(pi / 6 + k * pi)) < 1e-9 and abs(f2(-pi / 2 + k * pi)) < 1e-9, "Ex2 familles de zeros")
fine = [pi * j / 720 for j in range(0, 721)]
for x in fine:
    if min(abs(x - pi / 3), abs(x - 5 * pi / 6)) > 1e-9:
        check((d2(x) > 0) == (pi / 3 < x < 5 * pi / 6), "Ex2 signe de f'")
    if min(abs(x - pi / 6), abs(x - pi / 2)) > 1e-9:
        check((f2(x) < 0) == (pi / 6 < x < pi / 2), "Ex2 signe de f")
zeros = [x for x in fine if abs(f2(x)) < 1e-9]
check(len(zeros) == 2, "Ex2 deux zeros dans [0, pi]")

# ---------- Ex3 : periods ; g(x) = 3 sin 2x
for x in reals:
    check(near(math.sin(3 * (x + 2 * pi / 3)), math.sin(3 * x)), "Ex3 periode f1")
    check(near(math.cos(-2 * (x + pi) + pi / 3), math.cos(-2 * x + pi / 3)), "Ex3 periode f2")
    check(near(math.cos(pi * (x + 4) / 2), math.cos(pi * x / 2)), "Ex3 periode f3")
    g = lambda t: 3 * math.sin(2 * t)
    check(near(g(-x), -g(x)) and near(g(x + pi), g(x)), "Ex3 g impaire, periode pi")
    check(near(numder(g, x), 6 * math.cos(2 * x), 1e-6), "Ex3 g'")
check(abs(3 * math.sin(0)) < 1e-15 and near(3 * math.sin(pi / 2), 3) and abs(3 * math.sin(pi)) < 1e-12, "Ex3 valeurs")
check(near(2 * pi / abs(-2), pi) and near(2 * pi / (pi / 2), 4), "Ex3 periodes")
for x in fine[:361]:
    if abs(x - pi / 4) > 1e-9 and x <= pi / 2 + 1e-12:
        check((6 * math.cos(2 * x) > 0) == (x < pi / 4), "Ex3 signe de g'")

# ---------- Ex4 : f(x) = sin^2 x + cos x
f4 = lambda x: math.sin(x) ** 2 + math.cos(x)
d4 = lambda x: math.sin(x) * (2 * math.cos(x) - 1)
for x in reals:
    check(near(f4(-x), f4(x)) and near(f4(x + 2 * pi), f4(x)), "Ex4 paire, 2pi-periodique")
    check(near(numder(f4, x), d4(x), 1e-6), "Ex4 f'")
    check(near(f4(x) - 1, math.cos(x) * (1 - math.cos(x))), "Ex4 f - 1")
    check(near(2 * math.sin(x) * math.cos(x) - math.sin(x), d4(x)), "Ex4 forme factorisee")
check(near(f4(0), 1) and near(f4(pi / 3), 1.25) and near(f4(pi), -1) and near(f4(pi / 2), 1), "Ex4 valeurs")
check(F(3, 4) + F(1, 2) == F(5, 4), "Ex4 f(pi/3) = 5/4 exact")
for x in fine:
    if 1e-9 < x < pi - 1e-9 and abs(x - pi / 3) > 1e-9:
        check((d4(x) > 0) == (x < pi / 3), "Ex4 signe de f'")
    if x > 1e-9 and abs(x - pi / 2) > 1e-9:
        check((f4(x) - 1 > 0) == (x < pi / 2), "Ex4 signe de f - 1")
check(abs(d4(0)) < 1e-15 and near(d4(pi / 2), -1), "Ex4 f'(0) = 0, f'(pi/2) = -1")
for h in (1e-4, -1e-4):
    check(abs((f4(h) - 1) / h) < 1e-3 and near((f4(pi / 2 + h) - 1) / h, -1, 1e-3), "Ex4 limites numeriques")
# number of solutions of f(x) = m in [0, pi]
xs = [pi * j / 20000 for j in range(20001)]
vals = [f4(x) for x in xs]
def nsol(m):
    n = sum(1 for v in vals if abs(v - m) < 1e-12)
    n += sum(1 for i in range(len(vals) - 1) if (vals[i] - m) * (vals[i + 1] - m) < 0)
    return n
for m, want in [(-2, 0), (-1, 1), (-0.5, 1), (0.99, 1), (1, 2), (1.1, 2), (1.24, 2), (1.3, 0)]:
    check(nsol(m) == want, f"Ex4 nombre de solutions pour m = {m}")
check(near(max(vals), 1.25, 1e-6), "Ex4 maximum 5/4")

# Ex4 Q6 : g(x) = (f(x) - 1)/sin x on ]0, pi[
for x in fine:
    if 1e-6 < x < pi - 1e-6:
        g6 = (f4(x) - 1) / math.sin(x)
        check(near(g6, math.cos(x) * math.sin(x) / (1 + math.cos(x)), 1e-7), "Ex4 g = cos x sin x/(1 + cos x)")
        check(near(math.sin(x) / (1 + math.cos(x)), (1 - math.cos(x)) / math.sin(x), 1e-7), "Ex4 sin/(1+cos) = (1-cos)/sin")
check(abs((f4(1e-7) - 1) / math.sin(1e-7)) < 1e-6, "Ex4 lim g en 0+ = 0")
check((f4(pi - 1e-6) - 1) / math.sin(pi - 1e-6) < -1e5, "Ex4 lim g en pi- = -inf")
print(f"all {ok} checks passed")
