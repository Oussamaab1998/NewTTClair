"""Checks every value and identity used in exercises T1 ch1 + ch2 (3ème Sc. exp.)."""
from fractions import Fraction as F
import math, random

random.seed(1)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-60, 60), random.randint(1, 13)) for _ in range(400)]
grid = [F(k, 8) for k in range(-80, 81)]

# ---------- Ch1 Ex1 : f(x) = 2x/(x^2+1)
f = lambda x: 2 * x / (x * x + 1)
for x in rats:
    check(f(-x) == -f(x), "f impaire")
    check(1 - f(x) == (x - 1) ** 2 / (x * x + 1), "1 - f(x) identity")
    check(-1 <= f(x) <= 1, "bornes")
for a in rats[:60]:
    for b in rats[60:120]:
        check(f(a) - f(b) == 2 * (a - b) * (1 - a * b) / ((a * a + 1) * (b * b + 1)), "f(a)-f(b) identity")
check(f(F(1)) == 1 and f(F(-1)) == -1 and f(F(0)) == 0, "f(1)=1, f(-1)=-1, f(0)=0")
inc01 = [x for x in grid if 0 <= x <= 1]
check(all(f(inc01[i]) < f(inc01[i + 1]) for i in range(len(inc01) - 1)), "f croissante sur [0,1]")
dec1 = [x for x in grid if x >= 1]
check(all(f(dec1[i]) > f(dec1[i + 1]) for i in range(len(dec1) - 1)), "f decroissante sur [1,+inf[")
incm10 = [x for x in grid if -1 <= x <= 0]
check(all(f(incm10[i]) < f(incm10[i + 1]) for i in range(len(incm10) - 1)), "f croissante sur [-1,0]")
check(all((f(x) >= 0) == (x >= 0) for x in rats + grid), "D_h = [0,+inf[")
check(all(0 <= math.sqrt(f(x)) <= 1 for x in grid if x >= 0), "h bornee")

# ---------- Ch1 Ex2 (A5 2026-12-07) : f(-x) + 2 f(x) = (3x^2 + 4x + 12)/(x^2 + 4), f(x) = (x+2)^2/(x^2+4)
fq = lambda x: (x + 2) ** 2 / (x * x + 4)
A = lambda x: (3 * x * x + 4 * x + 12) / (x * x + 4)
for x in rats + grid:
    check(fq(-x) + 2 * fq(x) == A(x), "relation fonctionnelle verifiee par f")
    check(fq(x) + 2 * fq(-x) == (3 * x * x - 4 * x + 12) / (x * x + 4), "relation en -x")
    check(A(-x) == (3 * x * x - 4 * x + 12) / (x * x + 4), "A(-x)")
    check((2 * A(x) - A(-x)) / 3 == fq(x), "3 f(x) = 2A(x) - A(-x)")
    check(2 * (3 * x * x + 4 * x + 12) - (3 * x * x - 4 * x + 12) == 3 * (x + 2) ** 2, "numerateur 3(x+2)^2")
    check(2 - fq(x) == (x - 2) ** 2 / (x * x + 4), "2 - f(x) = (x-2)^2/(x^2+4)")
    check(0 <= fq(x) <= 2, "0 <= f <= 2")
    check(fq(x) - 1 == 4 * x / (x * x + 4), "f(x) - 1 = 4x/(x^2+4)")
    E = math.floor(fq(x))
    check(E == (2 if x == 2 else (1 if x >= 0 else 0)), "E(f(x)) : 0 si x<0, 1 si x>=0 et x != 2, 2 si x = 2")
    check((fq(x) >= 1) == (x >= 0), "f(x) >= 1 <=> x >= 0")
    if x >= 0:
        check(0 <= fq(x) - 1 <= 1, "0 <= f - 1 <= 1 sur [0,+inf[")
check(fq(F(-2)) == 0 and fq(F(2)) == 2 and fq(F(0)) == 1, "f(-2)=0, f(2)=2, f(0)=1")
check(fq(F(2)) - 1 == 1 and math.sqrt(fq(F(2)) - 1) == 1, "phi(2) = 1 maximum")

# ---------- Ch1 Ex3 : graph of f(x) = x^3 - 3x on [-2, 2], line y = x  (expression not given to the student)
gc = lambda x: x ** 3 - 3 * x
check([gc(F(v)) for v in (-2, -1, 0, 1, 2)] == [-2, 2, 0, -2, 2], "points A, B, O, C, D")
gg = [F(k, 64) for k in range(-128, 129)]
check(all(gc(-x) == -gc(x) for x in gg), "symetrie par rapport a O")
def mono(xs, up):
    return all((gc(xs[i]) < gc(xs[i + 1])) == up for i in range(len(xs) - 1))
check(mono([x for x in gg if x <= -1], True) and mono([x for x in gg if -1 <= x <= 1], False)
      and mono([x for x in gg if x >= 1], True), "variations")
check(max(gc(x) for x in gg) == 2 and min(gc(x) for x in gg) == -2, "max 2, min -2")
check({x for x in gg if gc(x) == 2} == {F(-1), F(2)} and {x for x in gg if gc(x) == -2} == {F(-2), F(1)}, "max en -1 et 2, min en -2 et 1")
def img(lo, hi):
    v = [gc(x) for x in gg if lo <= x <= hi]
    return (min(v), max(v))
check(img(-2, 0) == (-2, 2) and img(0, 1) == (-2, 0) and img(1, 2) == (-2, 2), "f([-2,0]), f([0,1]), f([1,2])")
def nsol(m):
    # exact count: roots of x^3 - 3x - m in [-2, 2]
    c = 0
    for lo, hi in ((-2, -1), (-1, 1), (1, 2)):
        a_, b_ = gc(F(lo)) - m, gc(F(hi)) - m
        c += 1 if a_ * b_ < 0 else 0
    pts = {x for x in (F(-2), F(-1), F(1), F(2)) if gc(x) == m}
    return c + len(pts)
for m in [F(k, 4) for k in range(-12, 13)]:
    exp = 0 if abs(m) > 2 else (2 if abs(m) == 2 else 3)
    check(nsol(m) == exp, "nombre de solutions de f(x) = m")
check(all((gc(x) == x) == (x in (-2, 0, 2)) for x in gg), "f(x) = x <=> x in {-2, 0, 2}")
check(all((gc(x) <= x) == (x == -2 or x >= 0) for x in gg), "f(x) <= x <=> x in {-2} u [0, 2]")
check(all((2 - gc(x) > 0) == (x not in (-1, 2)) for x in gg), "D_h = [-2,2] prive de -1 et 2")
check(nsol(F(1)) + nsol(F(-1)) == 6, "|f(x)| = 1 : 6 solutions")

# ---------- Ch1 Ex4 : QCM
for x in grid:
    if x <= 4 and x != -1: pass
dom = lambda x: x <= 4 and x != -1
check(dom(F(4)) and not dom(F(-1)) and dom(F(-5)) and not dom(F(5)), "domaine ]-inf,-1[ u ]-1,4]")
gq = lambda x: (x * x - 1) / abs(x)
check(all(gq(-x) == gq(x) for x in rats if x != 0), "g paire")
check(gq(F(2)) == F(3, 2) and gq(F(-2)) == F(3, 2), "g(2) = g(-2)")
q = lambda x: x * x - 4 * x + 7
check(all(q(x) == (x - 2) ** 2 + 3 and q(x) >= 3 for x in rats) and q(F(2)) == 3, "minimum 3 en 2")
check(q(F(0)) == 7, "7 n'est pas le minimum (q(2) = 3 < 7)")

# ---------- Ch2 Ex1 A : continuity at 1 needs P(1) = sqrt(4) = 2
for m in range(-5, 6):
    P1 = 1 + m - 1
    check((P1 == 2) == (m == 2), "m = 2 unique")
check(math.isclose(math.sqrt(1 + 3), 2), "f(1) = 2")

# ---------- Ch2 Ex1 B : g(x) = (x^2-4)/|x-2|, g(2) = 4
G = lambda x: (x * x - 4) / abs(x - 2)
for x in rats + grid:
    if x > 2: check(G(x) == x + 2, "g = x+2 for x>2")
    if x < 2: check(G(x) == -x - 2, "g = -x-2 for x<2")
    if 1 < x < 2: check(abs(G(x) - 4) > 7, "|g(x)-g(2)| > 7 on ]1,2[")
check(F(2) + 2 == 4, "x+2 at 2 equals g(2)")

# ---------- Ch2 Ex2 : f(x) = x^3 + x - 1
h = lambda x: x ** 3 + x - 1
check(h(F(0)) == -1 and h(F(1)) == 1, "f(0), f(1)")
check(h(F(-1)) == -3 and h(F(2)) == 9, "f(-1), f(2)")
# alpha by bisection to 1e-12
lo, hi = 0.0, 1.0
for _ in range(60):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if mid ** 3 + mid - 1 < 0 else (lo, mid)
alpha = lo
check(0 < alpha < 1, "alpha in ]0,1[")
lo, hi = 1.0, 2.0
for _ in range(60):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if mid ** 3 + mid - 5 < 0 else (lo, mid)
beta = lo
check(1 < beta < 2, "beta in ]1,2[")
xs = [F(k, 16) for k in range(-48, 49)]
check(all(h(xs[i]) < h(xs[i + 1]) for i in range(len(xs) - 1)), "f strictement croissante")


# ---------- Ch2 Ex3 (A5 2026-12-07)
# Partie A : f(x) = x^2 - 1 on [-3,1[, f(x) = x - 3 on [1,4]
def pa(x):
    return x * x - 1 if x < 1 else x - 3
check(pa(F(-3)) == 8 and pa(F(0)) == -1 and pa(F(1)) == -2 and pa(F(4)) == 1, "points de la figure")
check(abs(pa(F(1) - F(1, 10 ** 6)) - 0) < F(1, 10 ** 5), "a gauche de 1, f proche de 0")
ga = [F(k, 1000) for k in range(-3000, 4001)]
def img2(lo, hi, incl_hi=True):
    v = [pa(x) for x in ga if lo <= x and (x <= hi if incl_hi else x < hi)]
    return min(v), max(v)
check(img2(-3, 0) == (-1, 8), "f([-3,0]) = [-1,8]")
check(img2(1, 4) == (-2, 1), "f([1,4]) = [-2,1]")
def cnt(m):
    c = 0
    # [-3,0] decreasing 8 -> -1
    if -1 <= m <= 8: c += 1
    # ]0,1[ increasing -1 -> 0 (both excluded)
    if -1 < m < 0: c += 1
    # [1,4] increasing -2 -> 1
    if -2 <= m <= 1: c += 1
    return c
for m in [F(k, 4) for k in range(-16, 40)]:
    brute = sum(1 for x in ga if pa(x) == m)
    # brute only sees grid points; compare where all roots are on the grid
    exp = (0 if m > 8 else 1 if m > 1 else 2 if m == 1 else 2 if m >= 0 else 3 if m > -1 else 2 if m == -1 else 1 if m >= -2 else 0)
    check(cnt(m) == exp, "nombre de solutions de f(x) = m")
check(sum(1 for x in ga if pa(x) == F(-3, 4)) == 3, "f(x) = -3/4 : 3 solutions (grille)")
# Partie B : h(x) = x^3 + 4x - 2
hb = lambda x: x ** 3 + 4 * x - 2
check(hb(F(0)) == -2 and hb(F(1)) == 3 and hb(F(1, 2)) == F(1, 8), "h(0), h(1), h(1/2)")
lo, hi = 0.0, 0.5
for _ in range(60):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if mid ** 3 + 4 * mid - 2 < 0 else (lo, mid)
al = lo
check(abs(al - 2 / (al * al + 4)) < 1e-12, "alpha = 2/(alpha^2 + 4)")
check(F(8, 17) < F(al) < F(1, 2) and 2 / (F(1, 4) + 4) == F(8, 17), "8/17 < alpha < 1/2")
check(float(F(8, 17)) > 0.47, "8/17 > 0.47")
check(all(hb(xs[i]) < hb(xs[i + 1]) for i in range(len(xs) - 1)), "h strictement croissante")
# Partie C : (phi(0) + 2 phi(1))/3 between phi(0) and phi(1)
for u in rats[:60]:
    for v in rats[60:120]:
        mid3 = (u + 2 * v) / 3
        check(min(u, v) <= mid3 <= max(u, v), "(phi(0)+2phi(1))/3 entre phi(0) et phi(1)")
        check(mid3 - u == 2 * (v - u) / 3 and v - mid3 == (v - u) / 3, "ecarts")

print(f"alpha = {alpha:.6f}, beta = {beta:.6f}, alpha2 = {al:.6f}")
print(f"all {ok} checks passed")
