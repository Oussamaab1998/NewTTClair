"""Checks every value used in CH14_FONCTIONS_AFFINES.md (1ère année, fonctions affines)."""
from fractions import Fraction as F
import random

random.seed(14)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-300, 300), random.randint(1, 15)) for _ in range(400)]
grid = sorted({F(k, d) for d in (1, 2, 3, 5, 10) for k in range(-20 * d, 20 * d + 1)})

def affine_through(p, q):
    a = (q[1] - p[1]) / (q[0] - p[0])
    b = p[1] - a * p[0]
    return a, b

# ---------- Exercice 1
a, b = affine_through((F(-2), F(7)), (F(4), F(-2)))
check(a == F(-3, 2) and b == 4, "f(x) = -1.5x + 4")
f = lambda x: a * x + b
check(f(F(-2)) == 7 and f(F(4)) == -2, "f(-2) = 7, f(4) = -2")
check(F(-9, 6) == F(-3, 2) and -F(3, 2) * F(-2) == 3, "calcul de a et 3 + b = 7")
check(f(F(6)) == -5 and f(F(1, 3)) == F(7, 2), "f(6) = -5, f(1/3) = 3.5")
check([x for x in grid if f(x) == 10] == [F(-4)], "antecedent de 10 = -4 (unique)")
check([x for x in grid if f(x) == 0] == [F(8, 3)], "antecedent de 0 = 8/3 (unique)")
check(F(4) / F(3, 2) == F(8, 3), "4/1.5 = 8/3")
check(f(F(103)) - f(F(100)) == F(-9, 2), "f(103) - f(100) = -4.5")
for x in rats[:40]:
    for y in rats[40:80]:
        if x != y:
            check((f(x) - f(y)) / (x - y) == a, "taux d'accroissement = a")
c, d = affine_through((F(-2), F(-9)), (F(4), F(6)))
check(c == F(5, 2) and d == -4, "g(x) = 2.5x - 4")
g = lambda x: c * x + d
check(g(F(-2)) == -9 and g(F(4)) == 6, "Delta passe par A et B")
# axes
check(f(F(0)) == 4 and f(F(8, 3)) == 0, "D : (0, 4) et (8/3, 0)")
check(g(F(0)) == -4 and g(F(8, 5)) == 0 and F(4) / F(5, 2) == F(8, 5), "Delta : (0, -4) et (1.6, 0)")
# points for drawing
check(f(F(2)) == 1 and f(F(-2)) == 7 and f(F(4)) == -2, "points de D")
check(g(F(2)) == 1, "Delta passe par (2, 1)")
check(f(F(2)) - f(F(0)) == -3 and g(F(2)) - g(F(0)) == 5, "x augmente de 2 : -3 et +5")
# intersection
check([x for x in grid if f(x) == g(x)] == [F(2)], "E : seule abscisse 2")
check((f(F(2)), g(F(2))) == (1, 1), "E(2, 1)")
for x in grid + rats:
    check((f(x) <= g(x)) == (x >= 2), "f(x) <= g(x) <=> x >= 2")
    check((f(x) > g(x)) == (x < 2), "D au-dessus de Delta a gauche de E")
# h
hc, hd = affine_through((F(0), F(3)), (F(2), F(8)))
check(hc == F(5, 2) and hd == 3, "h(x) = 2.5x + 3")
h = lambda x: hc * x + hd
for x in rats:
    check(h(x) - g(x) == 7, "h - g constante non nulle : pas de solution")
check(hc == c and hd != d, "meme coefficient, ordonnees a l'origine differentes")

# ---------- Exercice 2 (basic)
a2, b2 = affine_through((F(1), F(3)), (F(3), F(-1)))
check((a2, b2) == (-2, 5), "f(x) = -2x + 5")
f2 = lambda x: a2 * x + b2
check(f2(F(-2)) == 9, "f(-2) = 9")
check([x for x in grid if f2(x) == 0] == [F(5, 2)] and [x for x in grid if f2(x) == 7] == [-1], "antecedents 5/2 et -1")
check(f2(F(4)) == -3 and f2(F(-1)) == 7 != 6, "M sur D, N non")
g2 = lambda x: x - 1
check([x for x in grid if f2(x) == g2(x)] == [2] and g2(F(2)) == 1, "E(2, 1)")
check([x for x in grid if f2(x) >= g2(x)] == [x for x in grid if x <= 2], "f >= g <=> x <= 2")
check(g2(F(1)) == 0 and g2(F(3)) == 2 and g2(F(0)) == -1, "points de Delta")

# ---------- Exercice 3 (hard)
f3 = lambda x: 2 * x - 4
g3 = lambda x: -x + 5
check([x for x in grid if f3(x) == 0] == [2] and [x for x in grid if g3(x) == 0] == [5], "A(2, 0), R(5, 0)")
check([x for x in grid if f3(x) == g3(x)] == [3] and f3(F(3)) == 2, "H(3, 2)")
Ax, Rx, Hx, Hy = F(2), F(5), F(3), F(2)
area = abs((Rx - Ax) * (Hy - 0) - (Hx - Ax) * (0 - 0)) / 2
check(area == 3 and (Rx - Ax) * Hy / 2 == 3, "aire AHR = 3")
check([x for x in grid if f3(x) >= g3(x)] == [x for x in grid if x >= 3], "f >= g <=> x >= 3")
for m in rats:
    check(f3(m + 1) == 2 * m - 2 != 2 * m, "N jamais sur D")
    check(2 * (m + 1) - 2 == 2 * m, "N sur y = 2x - 2")
h = lambda m, x: (m - 2) * x + 3 * m - 1
check([m for m in grid if 3 * m - 1 == 0] == [F(1, 3)] and all(h(F(1, 3), x) == F(-5, 3) * x for x in rats), "m = 1/3 lineaire")
check(all(h(F(2), x) == 5 for x in rats), "m = 2 constante 5")
for m in rats:
    check(h(m, F(-3)) == 5, "toutes les D_m passent par E(-3, 5)")
check(all(h(F(4), x) == 2 * x + 11 for x in rats) and h(F(4), F(-3)) == 5, "m = 4 : 2x + 11")
check([m for m in grid if h(m, F(3)) == 2] == [F(3, 2)], "m = 3/2")
check(all(h(F(3, 2), x) == F(-1, 2) * x + F(7, 2) for x in rats), "h = -x/2 + 7/2")
print(f"all {ok} checks passed")
