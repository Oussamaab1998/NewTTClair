"""Checks every value of INFO_LOGIQUE_NUMERATION_SYSTEMES.md (3eme Sc. info). Exact arithmetic; no network."""
from fractions import Fraction as F
from itertools import product

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

# ===== Exercice 1 =====
xs = [F(k, 4) for k in range(-40, 41)] + [F(-3), F(3), F(-4)]
check(any(x * x == 9 and x != 3 for x in xs) and all(x * x == 9 for x in xs if x == 3), "x^2 = 9 <= x = 3, contre-exemple -3")
check(all((x * (x - 2) == 0) == (x in (0, 2)) for x in xs), "x(x-2) = 0 <=> x = 0 ou 2")
check(all(x * x > 9 for x in xs if x > 3) and (-4) ** 2 > 9, "x > 3 => x^2 > 9, contre-exemple -4")
check(all((abs(x) < 1) == (x * x < 1) for x in xs), "|x| < 1 <=> x^2 < 1")
imp = lambda a, b: (not a) or b
rows = []
for p, q in product([True, False], repeat=2):
    rows.append((imp(p, q), imp(not q, not p), (not p) or q))
check(rows == [(True,) * 3, (False,) * 3, (True,) * 3, (True,) * 3], "table de verite")
check(all((n * n) % 2 == 1 for n in range(1, 500, 2)) and all(n % 2 == 0 for n in range(500) if n * n % 2 == 0), "n^2 pair => n pair")

# ===== Exercice 2 =====
check(bin(2026)[2:] == "11111101010", "2026 en base 2")
steps, n = [], 2026
while n:
    steps.append(n % 2); n //= 2
check(steps == [0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1], "restes successifs")
check(1024 + 512 + 256 + 128 + 64 + 32 + 8 + 2 == 2026, "controle binaire")
check(oct(2026)[2:] == "3752" and 3 * 512 + 7 * 64 + 5 * 8 + 2 == 2026, "2026 = (3752)_8")
check(hex(2026)[2:].upper() == "7EA" and 7 * 256 + 14 * 16 + 10 == 2026, "2026 = (7EA)_16")
check(int("2B7", 16) == 695 == 512 + 176 + 7 and bin(695)[2:] == "1010110111", "(2B7)_16 = 695 = (1010110111)_2")
check(int("101101", 2) == 45 and int("11011", 2) == 27 and bin(72)[2:] == "1001000", "45 + 27 = 72 = (1001000)_2")
check(bin(int("101", 2) * int("11", 2))[2:] == "1111" and int("101", 2) + int("1010", 2) == 15, "101 x 11 = 1111")
sol = [a for a in range(6, 200) if (2 * a + 3) * 4 == a * a + 2 * a + 5]
check(sol == [7] and int("23", 7) == 17 and int("125", 7) == 68 == 17 * 4, "base a = 7")
check(all(a * a - 6 * a - 7 == (a - 7) * (a + 1) for a in range(50)), "factorisation")

# ===== Exercice 3 =====
det = lambda a, b, a2, b2: a * b2 - a2 * b
check(det(2, -1, -4, 2) == 0 and det(1, 3, 2, -1) == -7 and det(3, -6, -1, 2) == 0, "determinants S1, S2, S3")
grid = [(F(x, 2), F(y, 2)) for x in range(-40, 41) for y in range(-40, 41)]
check(not any(2 * x - y == 3 and -4 * x + 2 * y == 1 for x, y in grid), "S1 sans solution (sur la grille)")
check(all(-2 * (2 * x - y) == -4 * x + 2 * y for x, y in grid), "S1 : -2 x L1")
check([(x, y) for x, y in grid if x + 3 * y == 5 and 2 * x - y == 3] == [(2, 1)], "S2 : (2, 1)")
check(all((3 * x - 6 * y == 9) == (-x + 2 * y == -3) for x, y in grid), "S3 : equations equivalentes")
check(all(3 * (2 * y + 3) - 6 * y == 9 for _, y in grid), "S3 : (2y + 3, y)")
check([(a, 45 - a) for a in range(46) if 6 * a + 4 * (45 - a) == 228] == [(24, 21)], "billets 24 et 21")

# ===== Exercice 4 =====
D, Dx, Dy = det(3, 2, 5, -4), 7 * -4 - 19 * 2, 3 * 19 - 5 * 7
check((D, Dx, Dy) == (-22, -66, 22) and (F(Dx, D), F(Dy, D)) == (3, -1), "S : (3, -1)")
check(3 * 3 + 2 * -1 == 7 and 5 * 3 - 4 * -1 == 19, "controle S")
T = [[1, 1, 1, 6], [2, -1, 1, 3], [1, 2, -1, 2]]
L2 = [b - 2 * a for a, b in zip(T[0], T[1])]
L3 = [b - a for a, b in zip(T[0], T[2])]
check(L2 == [0, -3, -1, -9] and L3 == [0, 1, -2, -4], "pivot etape 1")
L3b = [3 * b + a for a, b in zip(L2, L3)]
check(L3b == [0, 0, -7, -21], "pivot etape 2")
check(all(sum(c * v for c, v in zip(r[:3], (1, 2, 3))) == r[3] for r in T), "T : (1, 2, 3)")
# unicity: determinant 3x3 non nul
d3 = (1 * (-1 * -1 - 1 * 2) - 1 * (2 * -1 - 1 * 1) + 1 * (2 * 2 - (-1) * 1))
check(d3 != 0, "T a une seule solution")
for u in (1, -1):
    v, w = 2, F(1, 3)
    check(u * u + v + 1 / w == 6 and 2 * u * u - v + 1 / w == 3 and u * u + 2 * v - 1 / w == 2, "systeme deduit")

# ===== Exercice 5 =====
for m in [F(k, 3) for k in range(-12, 13)]:
    Dm = m * m - 1
    if Dm != 0:
        x = y = 2 / (m + 1)
        check(m * x + y == 2 and x + m * y == 2, "solution 2/(m+1)")
        check(det(m, 1, 1, m) == Dm and 2 * m - 2 == 2 * (m - 1), "D, Dx, Dy")
check(all(F(x) + (2 - F(x)) == 2 for x in range(-10, 11)), "m = 1 : infinite")
check(not any(-x + y == 2 and x - y == 2 for x, y in grid), "m = -1 : aucune solution")
A = [[1, 1, 2, 55], [2, 3, 4, 125], [3, 2, 4, 130]]
sols = [(c, p, v) for c in range(80) for p in range(80) for v in range(80)
        if all(r[0] * c + r[1] * p + r[2] * v == r[3] for r in A)]
check(sols == [(20, 15, 10)], "atelier : 20, 15, 10")
check([b - 2 * a for a, b in zip(A[0], A[1])] == [0, 1, 0, 15] and [b - 3 * a for a, b in zip(A[0], A[2])] == [0, -1, -2, -35], "pivot atelier")
check(2 * 20 + 3 * 15 + 4 * 10 == 125 and 20 + 15 + 20 == 55 and 3 * 20 + 2 * 15 + 4 * 10 == 130, "controles atelier")
check(20 * 25 + 15 * 40 + 10 * 70 == 1800, "recette 1800")

print(f"all {ok} checks passed")
