"""Checks every value used in CH12_FONCTIONS_LINEAIRES.md (1ère année, fonctions linéaires)."""
from fractions import Fraction as F
import math, random

random.seed(12)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-200, 200), random.randint(1, 12)) for _ in range(300)]
grid = [F(k, 10) for k in range(-200, 201)]

def on_line(coef, pt):
    return pt[1] == coef * pt[0]

def collinear(p, q, r):
    return (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]) == 0

O = (F(0), F(0))

# ---------- Exercice 1
a = F(6) / F(-4)
check(a == F(-3, 2), "coefficient de f = -1.5")
f = lambda x: a * x
check(f(F(-4)) == 6, "f(-4) = 6")
check(f(F(2)) == -3, "f(2) = -3")
check(f(F(-1, 3)) == F(1, 2), "f(-1/3) = 0.5")
check(f(F(8, 10)) == F(-12, 10), "f(0.8) = -1.2")
# antecedents: claimed values map to the targets, and a != 0 gives uniqueness
check(f(F(-6)) == 9 and [x for x in grid if f(x) == 9] == [F(-6)], "antecedent de 9 = -6 (unique)")
check(f(F(3, 2)) == F(-9, 4) and [x for x in grid if f(x) == F(-9, 4)] == [F(3, 2)], "antecedent de -2.25 = 1.5")
check(F(9) / F(-3, 2) == -6 and F(-9, 4) / F(-3, 2) == F(3, 2), "divisions par le coefficient")
# property f(x + x') = f(x) + f(x') used for f(2.8)
check(F(2) + F(8, 10) == F(28, 10), "2.8 = 2 + 0.8")
check(f(F(2)) + f(F(8, 10)) == F(-42, 10), "f(2) + f(0.8) = -4.2")
check(f(F(28, 10)) == F(-42, 10), "controle -1.5 x 2.8 = -4.2")
for x in rats[:50]:
    for y in rats[50:100]:
        check(f(x + y) == f(x) + f(y), "additivite de f")
# g through B(5, 2)
c = F(2) / F(5)
check(c == F(4, 10), "coefficient de g = 0.4")
check(on_line(c, (F(5), F(2))), "B sur Delta")
check(on_line(c, (F(-75, 10), F(-3))), "C(-7.5, -3) sur Delta")
check(c * 12 == F(48, 10) and not on_line(c, (F(12), F(5))), "E(12, 5) pas sur Delta, g(12) = 4.8")
# points used for the drawing of D and Delta
for pt in [(F(1), F(-3, 2)), (F(2), F(-3)), (F(-4), F(6)), O]:
    check(on_line(a, pt), "point de D")
for pt in [(F(1), F(4, 10)), (F(5), F(2)), (F(-75, 10), F(-3)), O]:
    check(on_line(c, pt), "point de Delta")
check(a < 0, "coefficient de f negatif")
# only common point O
check([x for x in grid if f(x) == c * x] == [F(0)], "seul point commun O")
check(a - c == F(-19, 10), "-1.5x = 0.4x <=> -1.9x = 0")
# alignment O, M(-6, 9), N(4, -6)
M, N = (F(-6), F(9)), (F(4), F(-6))
check(f(M[0]) == M[1] and f(N[0]) == N[1], "M et N sur D")
check(collinear(O, M, N), "O, M, N alignes (determinant)")
# h through P(2, 5), Q(3, 7)
k = F(5) / F(2)
check(k == F(5, 2), "coefficient de h = 2.5")
P, Q = (F(2), F(5)), (F(3), F(7))
check(on_line(k, O) and on_line(k, P), "h passe par O et P")
check(k * 3 == F(15, 2) and not on_line(k, Q), "h(3) = 7.5, Q pas sur (OP)")
check(not collinear(O, P, Q), "O, P, Q non alignes (determinant)")

# ---------- Exercice 2 (basic, raccourci en A5)
f2 = lambda x: x + F(8, 100) * x
for x in rats:
    check(f2(x) == F(108, 100) * x, "f(x) = 1.08x")
check(f2(F(850)) == 918, "f(850) = 918")
check(F(432) / F(108, 100) == 400 and f2(F(400)) == 432, "four : 400 D")
rem = lambda y: y - F(25, 100) * y
h = lambda x: rem(f2(x))
for x in rats:
    check(h(x) == F(81, 100) * x, "h(x) = 0.81x")
check(F(75, 100) * F(108, 100) == F(81, 100), "0.75 x 1.08 = 0.81")
check(1 - F(81, 100) == F(19, 100), "baisse de 19 %")
check(F(81, 100) != 1 - F(17, 100), "pas 17 %")
check(f2(F(100)) == 108 and h(F(100)) == 81, "exemple 100 -> 108 -> 81")

# ---------- Exercice 3 (hard)
a3 = F(2) / F(-3)
check(a3 == F(-2, 3), "coefficient -2/3")
f3 = lambda x: a3 * x
check(f3(F(6)) == -4 and f3(F(9, 2)) == -3 != 3, "B sur Delta, C non")
ms = [m for m in grid if f3(3 * m) == 4 - m]
check(ms == [-4] and (3 * F(-4), 4 - F(-4)) == (-12, 8) and f3(F(-12)) == 8, "m = -4, M(-12, 8)")
grid3 = sorted({F(k, 3) for k in range(-300, 301)})
Ns = [x for x in grid3 if x == f3(x) + 5]
check(Ns == [3] and f3(F(3)) == -2, "N(3, -2)")
for x in rats:
    check((x + 3) * f3(x) == F(-2, 3) * x * (x + 3), "(x + 3) f(x) = -2/3 x(x + 3)")
sol = [x for x in grid3 if (x + 3) * f3(x) <= 0]
check(sol == [x for x in grid3 if x <= -3 or x >= 0], "S = ]-inf, -3] U [0, +inf[")
# g(x) = sqrt2 x : coefficient c with c sqrt2 = 2 <=> c = sqrt2 (c^2 = 2, c > 0)
s2 = math.sqrt(2)
check(abs(2 / s2 - s2) < 1e-12 and F(2) ** 2 / 2 == 2, "2/sqrt2 = sqrt2")
check(2 * 8 == 16 == 4 ** 2, "g(sqrt8) = sqrt16 = 4")
check(abs(s2 * (s2 / 2) - 1) < 1e-12, "antecedent de 1 : sqrt2/2")
check(s2 + 2 / 3 > 0, "sqrt2 + 2/3 > 0 : seul point commun O")
print(f"all {ok} checks passed")
