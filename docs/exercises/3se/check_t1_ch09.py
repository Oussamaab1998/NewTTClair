"""Checks every value and identity used in exercises T1 ch9 (Suites reelles), 3eme Sc. exp."""
from fractions import Fraction as F
import random

random.seed(9)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def r3(x):
    """round a Fraction to 3 decimals (half up), returned as a Fraction"""
    return F(int(x * 1000 + F(1, 2) if x >= 0 else x * 1000 - F(1, 2)), 1000)

rats = [F(random.randint(-60, 60), random.randint(1, 13)) for _ in range(400)]

# ---------- Ex1 Partie A : u(n) = (3n+1)/(n+2)
u = lambda n: F(3 * n + 1, n + 2)
check([u(n) for n in range(5)] == [F(1, 2), F(4, 3), F(7, 4), F(2), F(13, 6)], "u0..u4")
check(u(10) == F(31, 12), "u10 = 31/12")
check([round(float(u(n)), 2) for n in (1, 4, 10)] == [1.33, 2.17, 2.58], "valeurs decimales u1, u4, u10")
f = lambda x: (3 * x + 1) / (x + 2)
for x in rats:
    if x != -2:
        check(f(x) == 3 - 5 / (x + 2), "f(x) = 3 - 5/(x+2)")
for n in range(3000):
    check(u(n) == 3 - F(5, n + 2), "u(n) = 3 - 5/(n+2)")
    check(u(n + 1) - u(n) == F(5, (n + 2) * (n + 3)), "u(n+1) - u(n)")
    check(F(1, 2) <= u(n) < 3, "1/2 <= u(n) < 3")
check(u(498) == F(299, 100), "u498 = 2.99 exactement")
first = next(n for n in range(3000) if u(n) > F(299, 100))
check(first == 499, "premier rang avec u(n) > 2.99 : 499")
check(all(u(n) > F(299, 100) for n in range(499, 3000)), "u(n) > 2.99 pour n >= 499")

# ---------- Ex1 Partie B : v(n+1) = (4v(n)+2)/(v(n)+3), v0 = 0
g = lambda x: (4 * x + 2) / (x + 3)
for x in rats:
    if x != -3:
        check(g(x) == 4 - F(10) / (x + 3), "g(x) = 4 - 10/(x+3)")
        check(g(x) - x == (2 - x) * (x + 1) / (x + 3), "g(x) - x factorise")
        check(g(x) - 2 == 2 * (x - 2) / (x + 3), "g(x) - 2")
        check(g(x) + 1 == 5 * (x + 1) / (x + 3), "g(x) + 1")
check(g(F(0)) == F(2, 3) and g(F(2)) == 2, "g(0) = 2/3, g(2) = 2")
check([x for x in range(-10, 11) if x != -3 and g(F(x)) == x] == [-1, 2], "points fixes de g : -1 et 2")
grid = [F(k, 10) for k in range(0, 101)]
check(all(g(grid[i]) < g(grid[i + 1]) for i in range(len(grid) - 1)), "g strictement croissante sur [0, 10]")
v = [F(0)]
for _ in range(40):
    v.append(g(v[-1]))
check(v[1:4] == [F(2, 3), F(14, 11), F(78, 47)], "v1, v2, v3")
check([round(float(x), 2) for x in v[1:4]] == [0.67, 1.27, 1.66], "v1..v3 decimales")
q = F(2, 5)
w = [(x - 2) / (x + 1) for x in v]
check(w[0] == -2, "w0 = -2")
for n in range(40):
    check(0 <= v[n] < 2, "0 <= v(n) < 2")
    check(v[n + 1] > v[n], "v strictement croissante")
    check(v[n + 1] - v[n] == (2 - v[n]) * (v[n] + 1) / (v[n] + 3), "v(n+1) - v(n)")
    check(w[n + 1] == q * w[n], "w geometrique de raison 2/5")
    check(w[n] == -2 * q ** n, "w(n) = -2 (2/5)^n")
    check(v[n] == (2 + w[n]) / (1 - w[n]), "v = (2 + w)/(1 - w)")
    check(v[n] == (2 - 2 * q ** n) / (1 + 2 * q ** n), "v(n) en fonction de n")
check((2 - 2 * F(64, 1000)) / (1 + 2 * F(64, 1000)) == F(78, 47), "controle v3 avec 0.4^3 = 0.064")

# ---------- Ex2 : u0 = 1, u(n+1) = u(n) + 2n + 3
import math
us = [F(1)]
for n in range(200):
    us.append(us[-1] + 2 * n + 3)
check(us[1:4] == [4, 9, 16], "Ex2 u1, u2, u3")
check(us[1] - us[0] != us[2] - us[1] and F(us[1], us[0]) != F(us[2], us[1]), "Ex2 ni arithmetique ni geometrique")
for n in range(200):
    check(us[n] == (n + 1) ** 2, "Ex2 u(n) = (n+1)^2")
    check(us[n + 1] - us[n] == 2 * n + 3 > 0, "Ex2 croissante")
    check((n + 1) ** 2 + 2 * n + 3 == (n + 2) ** 2, "Ex2 heredite")
    if n >= 1:
        check(sum(2 * k + 3 for k in range(n)) == n * (n + 2) == us[n] - 1, "Ex2 somme arithmetique")
check(45 ** 2 == 2025 and 46 ** 2 == 2116 and us[44] == 2025 and us[45] == 2116, "Ex2 rang 45")
check(min(n for n in range(200) if us[n] > 2026) == 45, "Ex2 plus petit n")
# ---------- Ex3 : u0 = 0, u(n+1) = sqrt(2 + u(n))
w = [0.0]
for n in range(20):
    w.append(math.sqrt(2 + w[-1]))
for n in range(20):
    check(0 <= w[n] < 2 and w[n + 1] > w[n], "Ex3 bornes et croissance")
    check(abs(w[n + 1] ** 2 - w[n] ** 2 - (2 - w[n]) * (1 + w[n])) < 1e-12, "Ex3 identite")
    check(abs(w[n] - 2 * math.cos(math.pi / 2 ** (n + 1))) < 1e-12, "Ex3 u(n) = 2cos(pi/2^(n+1))")
    check(abs((2 - w[n]) - 4 * math.sin(math.pi / 2 ** (n + 2)) ** 2) < 1e-12, "Ex3 2 - u(n) = 4 sin^2")
for t in [k * math.pi / 50 for k in range(51)]:
    check(abs(2 + 2 * math.cos(t) - 4 * math.cos(t / 2) ** 2) < 1e-12 and math.cos(t / 2) >= -1e-15, "Ex3 2+2cos = 4cos^2")
check(abs(w[1] - math.sqrt(2)) < 1e-15 and abs(w[2] - math.sqrt(2 + math.sqrt(2))) < 1e-15, "Ex3 u1, u2")
check(abs(math.cos(math.pi / 8) - math.sqrt(2 + math.sqrt(2)) / 2) < 1e-15, "Ex3 cos(pi/8)")
check(abs(math.cos(math.pi / 16) - math.sqrt(2 + math.sqrt(2 + math.sqrt(2))) / 2) < 1e-15, "Ex3 cos(pi/16)")

print(f"all {ok} checks passed")
