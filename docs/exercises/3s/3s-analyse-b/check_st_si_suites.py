"""Checks every value and identity of ST_SI_SUITES.md (3eme Sc. techniques / Sc. informatique, unit 3s-analyse-b)."""
from fractions import Fraction as F

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

# ---------- Ex1 A
a = [F(1, n + 1) for n in range(3)]
check(a[1] - a[0] == F(-1, 2) and a[2] - a[1] == F(-1, 6), "Ex1 a(n) pas arithmetique")
check(3 * (-2) ** 4 == 48, "Ex1 b4 = 48")
check((22 - 7) / F(5) == 3, "Ex1 raison 3")
# ---------- Ex1 B
U = lambda n: 2 - 3 * n
check(U(4) == -10 and U(0) == 2 and U(20) == -58, "Ex1 U0, U20")
check(U(30) == -88 and [n for n in range(200) if U(n) == -88] == [30], "Ex1 n = 30")
check(sum(U(n) for n in range(31)) == -1333 == 31 * (2 - 88) // 2, "Ex1 somme -1333")
W = lambda n: 2 * 3 ** n
check(W(5) == 486 and sum(W(n) for n in range(6)) == 728 == 2 * (1 - 3 ** 6) // (1 - 3), "Ex1 W5 et somme 728")

# ---------- Ex2 : u0 = 0, u(n+1) = (3u + 2)/(u + 2)
u = [F(0)]
for _ in range(60):
    u.append((3 * u[-1] + 2) / (u[-1] + 2))
check(u[1] == 1 and u[2] == F(5, 3) and u[3] == F(21, 11), "Ex2 u1, u2, u3")
check(u[1] - u[0] != u[2] - u[1], "Ex2 pas arithmetique")
q = F(1, 4)
v = [(t - 2) / (t + 1) for t in u]
check(v[0] == -2, "Ex2 v0 = -2")
S = F(0)
for n in range(60):
    t = u[n]
    check(t >= 0, "Ex2 u(n) >= 0 (admis, verifie)")
    check(u[n + 1] - 2 == (t - 2) / (t + 2) and u[n + 1] + 1 == 4 * (t + 1) / (t + 2), "Ex2 identites")
    check(v[n + 1] == q * v[n] and v[n] == -2 * q ** n, "Ex2 v geometrique")
    check(v[n] != 1 and t == (2 + v[n]) / (1 - v[n]), "Ex2 u = (2+v)/(1-v)")
    check(t - 2 == -6 * q ** n / (1 + 2 * q ** n) and t < 2, "Ex2 u - 2 < 0")
    check(t == -1 + 3 / (1 + 2 * q ** n) and u[n + 1] > t, "Ex2 forme et croissance")
    S += v[n]
    check(S == -F(8, 3) * (1 - q ** (n + 1)), "Ex2 S(n)")
check(abs(u[60] - 2) < F(1, 10 ** 30) and abs(S + F(8, 3)) < F(1, 10 ** 30), "Ex2 limites 2 et -8/3")

print(f"all {ok} checks passed")
