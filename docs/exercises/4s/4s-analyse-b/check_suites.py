"""Checks every value and claim of SUITES.md (4s-analyse-b, Bac: suites réelles)."""
from fractions import Fraction as F
import math

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        print("FAIL: " + msg)
        raise SystemExit(1)
    ok += 1

# ---------- Exercice 1
u = [1.0]
for _ in range(60):
    u.append(math.sqrt(3 * u[-1] + 4))
check(abs(u[1] - math.sqrt(7)) < 1e-15 and abs(u[1] - 2.646) < 5e-4 and abs(u[2] - 3.455) < 5e-4, "u1, u2")
check(abs((u[1] - u[0]) - 1.646) < 5e-4 and abs((u[2] - u[1]) - 0.809) < 5e-4, "differences")
check(abs(u[1] / u[0] - 2.646) < 5e-4 and abs(u[2] / u[1] - 1.306) < 5e-4, "quotients")
for n in range(25):
    check(0 < u[n] < 4 and u[n + 1] > u[n], "0 < u_n < 4, increasing")
for x in [F(k, 7) for k in range(-7, 40)]:
    check(3 * x + 4 - x * x == (4 - x) * (x + 1), "identity (4-u)(u+1)")
check(all(l * l - 3 * l - 4 == (l - 4) * (l + 1) for l in range(-5, 8)), "l^2-3l-4 factor")
check(abs(u[60] - 4) < 1e-12, "limit 4")

# ---------- Exercice 2
v = [F(3)]
for _ in range(40):
    v.append((v[-1] + 4) / (v[-1] + 1))
check(v[1] == F(7, 4) and v[2] == F(23, 11), "u1 = 7/4, u2 = 23/11")
for n in range(40):
    un = v[n]
    check(un > 0, "u_n > 0")
    w = (un - 2) / (un + 2)
    check(w == F(1, 5) * F(-1, 3) ** n, "v_n = (1/5)(-1/3)^n")
    check(un == 2 * (1 + w) / (1 - w), "u_n = 2(1+v)/(1-v)")
    check((v[n + 1] - 2) / (v[n + 1] + 2) == -F(1, 3) * w, "ratio -1/3")
    S = sum(F(1, 5) * F(-1, 3) ** k for k in range(n + 1))
    check(S == F(3, 20) * (1 - F(-1, 3) ** (n + 1)), "S_n formula")
for x in [F(k, 5) for k in range(1, 40)]:
    check((x + 4) / (x + 1) - 2 == (2 - x) / (x + 1) and (x + 4) / (x + 1) + 2 == 3 * (x + 2) / (x + 1), "numerators")
check(abs(float(v[40]) - 2) < 1e-15, "lim u = 2")
check(3 ** 6 == 729 and 3 ** 7 == 2187, "powers of 3")
small = min(n for n in range(50) if F(1, 5) * F(1, 3) ** n < F(1, 10 ** 4))
check(small == 7, "smallest n = 7")

# ---------- Exercice 3
fact = math.factorial
a = lambda n: sum(F(1, fact(k)) for k in range(n + 1))
b = lambda n: a(n) + F(1, n * fact(n))
check([a(1), a(2), a(3)] == [2, F(5, 2), F(8, 3)], "a1..a3")
check([b(1), b(2), b(3)] == [3, F(11, 4), F(49, 18)], "b1..b3")
for n in range(1, 30):
    check(a(n + 1) - a(n) == F(1, fact(n + 1)), "a increasing")
    check(b(n + 1) - b(n) == F(-1, n * (n + 1) * fact(n + 1)), "b_{n+1} - b_n")
    check(n * (n + 1) + n - (n + 1) ** 2 == -1, "numerator = -1")
    check(a(n) < a(40) and a(40) < b(40) < b(n) if n < 30 else True, "a_n < l < b_n (l between a_40 and b_40)")
    q = n
    N = q * fact(q) * a(q)
    check(N.denominator == 1, "N integer")
check(a(4) == F(65, 24) and b(4) - a(4) == F(1, 96) > F(1, 100), "n = 4 is not enough")
check(a(5) == F(163, 60) and b(5) == F(1631, 600), "a5, b5")
check(b(5) - a(5) == F(1, 600) < F(1, 100), "amplitude < 1e-2")
check(abs(float(a(5)) - 2.7167) < 5e-5 and abs(float(b(5)) - 2.7183) < 5e-5, "decimals")
check(round(float(a(5)), 2) == 2.72 and round(float(b(5)), 2) == 2.72, "l ~ 2.72")
check(abs(float(a(25)) - math.e) < 1e-15, "limit e")

print(f"all {ok} checks passed")
