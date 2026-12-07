"""Vérifie les valeurs de BAC_SE.md (corrigés B1 à B4). Bibliothèque standard seulement.

Lancer : python3 -I docs/exercises/4s/4s-analyse-b/check_bac_se.py
"""
import math
import sys
from fractions import Fraction as Fr

N = 0
FAILS = []


def ok(cond, label):
    global N
    N += 1
    if not cond:
        FAILS.append(label)
        print("FAIL:", label)


def close(a, b, label, tol=1e-7):
    ok(abs(a - b) <= tol * max(1.0, abs(a), abs(b)), f"{label}: {a} vs {b}")


def simpson(f, a, b, n=20000):
    if n % 2:
        n += 1
    h = (b - a) / n
    s = f(a) + f(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * f(a + i * h)
    return s * h / 3


def deriv(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)


ln, exp, e = math.log, math.exp, math.e

# ---------------- B1 : bac SE 2022 principale, ex. 3 ----------------
def K(n):
    return simpson(lambda x: x ** n / (1 + x * x), 0.0, 1.0)

close(K(1), 0.5 * ln(2), "B1 1a K1 = ln2/2")
# primitive de x/(1+x^2)
for x in (0.2, 0.5, 0.9):
    close(deriv(lambda t: 0.5 * ln(1 + t * t), x), x / (1 + x * x), f"B1 1a primitive x={x}", 1e-6)
for n in range(1, 13):
    close(K(n + 2) + K(n), float(Fr(1, n + 1)), f"B1 1b K(n+2)+K(n) n={n}")
close(K(3), 0.5 - 0.5 * ln(2), "B1 1c K3 = 1/2 - ln2/2")
for n in range(1, 31):
    k = K(n)
    ok(0 <= k <= 1 / (n + 1), f"B1 1d 0<=K_n<=1/(n+1) n={n}")
ok(K(400) < 1e-2 and K(400) <= 1 / 401, "B1 1e K_n -> 0")


def I(n):
    return simpson(lambda x: x ** n * ln(1 + x * x), 0.0, 1.0)

for n in range(1, 11):
    close(I(n), ln(2) / (n + 1) - 2 / (n + 1) * K(n + 2), f"B1 2a formule I_n n={n}")
ok(abs(I(2000)) < 1e-3, "B1 2b lim I_n = 0")
for n in (1000, 4000):
    close(n * I(n), ln(2), f"B1 2b n I_n -> ln2 (n={n})", 2e-3)

# ---------------- B2 : bac SE 2022 contrôle, ex. 4 ----------------
f2 = lambda x: x * ln(x) - 0.5 * ln(x) ** 2
df2 = lambda x: 1 + (x - 1) * ln(x) / x
d2f2 = lambda x: (x - 1 + ln(x)) / x ** 2
g2 = lambda x: f2(x) - x + 1
ok(f2(1e-12) < -300, "B2 1a lim 0+ = -inf")
ok(f2(1e8) > 1e9, "B2 1b lim +inf = +inf")
ok(f2(1e10) / 1e10 > 20 and f2(1e12) / 1e12 > f2(1e10) / 1e10, "B2 1c f(x)/x -> +inf")
for x in (0.1, 0.5, 1.0, 2.0, 3.3, 7.0):
    close(deriv(f2, x), df2(x), f"B2 2a f' x={x}", 1e-6)
    close(deriv(df2, x), d2f2(x), f"B2 4b f'' x={x}", 1e-5)
ok(all((x - 1) * ln(x) >= 0 for x in [k / 100 for k in range(1, 2000)]), "B2 2b (x-1)lnx >= 0")
ok(all(df2(k / 100) >= 1 for k in range(1, 2000)), "B2 2c f' >= 1 > 0")
ok(f2(1) == 0 and df2(1) == 1, "B2 3 tangente y = x - 1")
ok(g2(1) == 0, "B2 4a g(1)=0")
ok(all(g2(k / 100) < 0 for k in range(1, 100)) and all(g2(k / 100) > 0 for k in range(101, 2000)), "B2 4a signe de g")
ok(d2f2(0.9) < 0 < d2f2(1.1), "B2 4b f'' change de signe en 1")
ok(g2(3.3) < 1 < g2(3.4), "B2 4c alpha dans ]3.3;3.4[")
close(g2(3.3), 0.92723, "B2 4c g(3.3)", 1e-4)
close(g2(3.4), 1.01202, "B2 4c g(3.4)", 1e-4)
# 5a f(x) = x <=> g(x) = 1 : une seule racine (g strictement croissante)
roots = [k / 1000 for k in range(1, 20000) if (f2(k / 1000) - k / 1000) * (f2((k + 1) / 1000) - (k + 1) / 1000) <= 0]
ok(len(roots) == 1 and 3.3 < roots[0] < 3.4, "B2 5a une seule intersection avec y = x")
ok(all(deriv(g2, k / 10) >= -1e-9 for k in range(1, 300)), "B2 tableau de g : croissante")
close(simpson(lambda x: x * ln(x), 1, e), (e * e + 1) / 4, "B2 7a int x lnx")
u2 = lambda x: x * ln(x) ** 2 - 2 * x * ln(x) + 2 * x
for x in (0.3, 1.0, 2.0, 5.0):
    close(deriv(u2, x), ln(x) ** 2, f"B2 7b u' = ln^2 x={x}", 1e-6)
close(u2(e) - u2(1), e - 2, "B2 7c int ln^2 = e - 2")
A2 = (e * e - 2 * e + 5) / 4
close(simpson(f2, 1, e), A2, "B2 7c aire = int_1^e f")
# aire calculée directement sous Gamma : int_1^e f(y) dy = aire de {0<=x<=f(y), 1<=y<=e}
ok(all(f2(1 + k * (e - 1) / 100) >= 0 for k in range(101)), "B2 7 f >= 0 sur [1,e]")
# aire sous Gamma entre y=1 et y=e, par x : x de 0 à f(e)=e-1/2, hauteur e - max(1, f^-1(x))
finv = lambda y: _bisect(lambda t: f2(t) - y, 1e-9, 50)

def _bisect(h, a, b):
    for _ in range(200):
        m = (a + b) / 2
        if h(a) * h(m) <= 0:
            b = m
        else:
            a = m
    return (a + b) / 2

close(_bisect(lambda t: g2(t) - 1, 3.3, 3.4), 3.39, "B2 5b alpha ~ 3,39", 2e-3)
close(A2, 1.738, "B2 7c aire ~ 1,738", 1e-3)
close(f2(e), e - 0.5, "B2 7 f(e) = e - 1/2")
close(simpson(lambda x: e - finv(x), 0, e - 0.5, 4000), A2, "B2 7 aire vue depuis Gamma", 1e-6)

# ---------------- B3 : bac SE 2023 principale, ex. 4 ----------------
f3 = lambda x: (x + 1) * exp(-x) + x
df3 = lambda x: 1 - x * exp(-x)
d2f3 = lambda x: (x - 1) * exp(-x)
ok(f3(-50) < -1e20, "B3 I1 lim -inf = -inf")
ok(f3(-50) / -50 > 1e18, "B3 I1 f(x)/x -> +inf")
ok(f3(100) > 99, "B3 I2a lim +inf = +inf")
ok(abs(f3(60) - 60) < 1e-20, "B3 I2b f(x) - x -> 0")
ok(all((f3(k / 10) - k / 10 > 0) == (k > -10) for k in range(-80, 80) if k != -10), "B3 I2c position")
ok(f3(-1) == -1, "B3 I2c point commun (-1,-1)")
for x in (-2.0, -0.5, 0.0, 1.0, 3.0):
    close(deriv(f3, x), df3(x), f"B3 f' x={x}", 1e-6)
    close(deriv(df3, x), d2f3(x), f"B3 f'' x={x}", 1e-6)
close(df3(1), 1 - 1 / e, "B3 II F(1, 1-1/e)")
ok(d2f3(1) == 0, "B3 II tangente horizontale en F")
ok(all(df3(k / 100) >= 1 - 1 / e - 1e-12 for k in range(-500, 1000)), "B3 II1a f' >= 1-1/e > 0")
ok(f3(-0.7) < 0 < f3(-0.6), "B3 II1c alpha dans ]-0.7,-0.6[")
close(f3(-0.7), -0.0959, "B3 II1c f(-0.7)", 1e-3)
close(f3(-0.6), 0.1288, "B3 II1c f(-0.6)", 1e-3)
ok(all(d2f3(k / 10) < 0 for k in range(-50, 10)) and all(d2f3(k / 10) > 0 for k in range(11, 60)), "B3 II2a signe de f''")
close(f3(1), 1 + 2 / e, "B3 II2b f(1) = 1 + 2/e")
close(f3(1), 1.74, "B3 II3d ordonnee de E ~ 1,74", 5e-3)
close(_bisect(f3, -0.7, -0.6), -0.659, "B3 II4b alpha ~ -0,66", 1e-3)
close(f3(-0.65), 0.020, "B3 f(-0.65) ~ 0.020", 1e-3)
close(f3(-0.66), -0.002, "B3 f(-0.66) ~ -0.002", 1e-3)
T3 = lambda x: (1 - 1 / e) * x + 3 / e
close(T3(1), f3(1), "B3 II3a T passe par E")
close((T3(2) - T3(1)), df3(1), "B3 II3a pente de T")
close(T3(3), 3.0, "B3 II3b G(3,3) sur T")
close((1 - 1 / e) / 1, df3(1), "B3 II3c OF directeur")
ok(f3(0) == 1 and df3(0) == 1, "B3 II4a J(0,1) sur les deux courbes")
close(simpson(lambda x: (x + 1) * exp(-x), -1, 0), e - 2, "B3 II5a integrale")
ok(all(df3(-k / 100) - f3(-k / 100) >= 0 for k in range(0, 101)), "B3 II5b Gamma au-dessus de zeta sur [-1,0]")
A3 = 4.5 - e
close(simpson(lambda x: df3(x) - f3(x), -1, 0), A3, "B3 II5b aire = 9/2 - e")
close(A3, 1.7817, "B3 II5b valeur approchee", 1e-4)

# ---------------- B4 : bac SE 2024 contrôle, ex. 3 ----------------
alpha = 1 - exp(-2)
u = [1.0]
for _ in range(80):
    x = u[-1]
    u.append((2 - x) * exp(-x) + x)
for n in range(80):
    close(u[n + 1] - 2, (1 - exp(-u[n])) * (u[n] - 2), f"B4 1a n={n}", 1e-12)
ok(all(0 < x < 2 for x in u[:40]), "B4 1b 0 < u_n < 2")
ok(all(u[n + 1] > u[n] for n in range(30)), "B4 1c croissante")
ok(all(0 < 1 - exp(-x) < alpha for x in u[:40]), "B4 2a 0 < 1-e^-u < alpha")
ok(all(abs(u[n + 1] - 2) < alpha * abs(u[n] - 2) for n in range(30)), "B4 2b")
ok(all(abs(u[n] - 2) <= alpha ** n + 1e-15 for n in range(81)), "B4 2c |u_n - 2| <= alpha^n")
ok(abs(u[80] - 2) < 1e-4, "B4 2d lim = 2")
ok(all(2 - alpha ** k <= u[k] <= 2 + alpha ** k for k in range(60)), "B4 3a")
for n in range(60):
    S = sum(u[: n + 1])
    m = (1 - alpha ** (n + 1)) / (1 - alpha)
    ok(2 * (n + 1) - m <= S + 1e-12 and S <= 2 * (n + 1) + m, f"B4 3b n={n}")
n = 5000
uu = 1.0
S = 0.0
for _ in range(n + 1):
    S += uu
    uu = (2 - uu) * exp(-uu) + uu
close(S / n, 2.0, "B4 3c S_n/n -> 2", 3e-3)
close(1 / (1 - alpha), e * e, "B4 1/(1-alpha) = e^2")

if FAILS:
    print(f"{len(FAILS)} of {N} checks FAILED")
    sys.exit(1)
print(f"all {N} checks passed")
