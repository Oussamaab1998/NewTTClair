"""Vérifie les valeurs des corrigés de BAC_ST.md (bac Sciences techniques, analyse).

Hors ligne, bibliothèque standard seulement. Lancer : python3 -I check_bac_st.py
La dernière ligne affichée est « all N checks passed » (code 0) ou un échec (code 1).
"""
import math
import sys
from fractions import Fraction as F

N = 0
FAILED = []


def check(name, cond):
    global N
    N += 1
    if not cond:
        FAILED.append(name)
        print("FAIL:", name)


def close(a, b, tol=1e-9):
    return abs(a - b) <= tol * max(1.0, abs(a), abs(b))


def deriv(fn, x, h=1e-5):
    return (fn(x + h) - fn(x - h)) / (2 * h)


def simpson(fn, a, b, n=20000):
    if n % 2:
        n += 1
    h = (b - a) / n
    s = fn(a) + fn(b)
    for i in range(1, n):
        s += (4 if i % 2 else 2) * fn(a + i * h)
    return s * h / 3


def grid(a, b, n=400):
    return [a + (b - a) * i / n for i in range(n + 1)]


# ---------------- B1 : bac ST 2022 contrôle, exercice 3 (suites) ----------------
# w_n = u_n^2 est rationnel : w_{n+1} = (3 w_n + 4) / 4, w_0 = 9/4.
w = [F(9, 4)]
for _ in range(60):
    w.append((3 * w[-1] + 4) / 4)
q = F(3, 4)
check("B1 u0 = 3/2 dans ]0,2[", 0 < F(3, 2) < 2)
check("B1 1a) 0 < u_n^2 < 4 pour n <= 60", all(0 < x < 4 for x in w))
check("B1 1a) hérédité : 0<u<2 => 1<sqrt(3u^2+4)/2<2 (grille)",
      all(1 < math.sqrt(3 * u * u + 4) / 2 < 2 for u in grid(0.01, 1.99)))
check("B1 1b) u_{n+1}^2 - u_n^2 = (4 - u_n^2)/4",
      all(w[i + 1] - w[i] == (4 - w[i]) / 4 for i in range(60)))
check("B1 1c) suite strictement croissante", all(w[i + 1] > w[i] for i in range(60)))
check("B1 1c) point fixe L = 2 : sqrt(3*4+4)/2 = 2", math.sqrt(3 * 4 + 4) / 2 == 2)
uf = 1.5
for _ in range(400):
    uf = math.sqrt(3 * uf * uf + 4) / 2
check("B1 1c) u_400 ~ 2", abs(uf - 2) < 1e-12)
v = [x - 4 for x in w]
check("B1 2a) v0 = -7/4", v[0] == F(-7, 4))
check("B1 2a) v_{n+1} = 3/4 v_n", all(v[i + 1] == q * v[i] for i in range(60)))
check("B1 2b) v_n = -7/4 (3/4)^n", all(v[n] == F(-7, 4) * q ** n for n in range(61)))
check("B1 2c) u_n^2 = 4 - 7/4 (3/4)^n", all(w[n] == 4 - F(7, 4) * q ** n for n in range(61)))
uu = [1.5]
for _ in range(30):
    uu.append(math.sqrt(3 * uu[-1] ** 2 + 4) / 2)
check("B1 2c) u_n = sqrt(4 - 7/4 (3/4)^n) (flottants)",
      all(close(uu[n], math.sqrt(4 - 1.75 * 0.75 ** n)) for n in range(31)))


def S_formula(n):
    return -7 * (1 - q ** (n + 1)) + 4 * (n + 1)


check("B1 3) S_n = -7(1-(3/4)^{n+1}) + 4(n+1)",
      all(sum(w[: n + 1]) == S_formula(n) for n in range(60)))
check("B1 3) S_n / n -> 4", abs(float(-7 * (1 - 0.75 ** 1000001) + 4 * 1000001) / 1e6 - 4) < 1e-5)

# ---------------- B2 : bac ST 2022 contrôle, exercice 4 (logarithme) ----------------
ln, e = math.log, math.e


def g(x):
    return x * x + 2 - 2 * ln(x)


def f(x):
    return x + 2 * ln(x) / x


def h(x):
    return e * ln(x) - x


pts = [0.05, 0.3, 0.7, 1.0, 1.5, 2.7, 5.0, 12.0]
check("B2 1) g'(x) = 2x - 2/x (différences finies)",
      all(close(deriv(g, x), 2 * x - 2 / x, 1e-6) for x in pts))
check("B2 1a) g' < 0 sur ]0,1[ et > 0 sur ]1,+inf[",
      all((2 * x - 2 / x < 0) for x in grid(0.01, 0.99)) and all((2 * x - 2 / x > 0) for x in grid(1.01, 50)))
check("B2 1b) g(1) = 3", g(1) == 3)
check("B2 1b) g(x) >= 3 > 0 sur une grille", all(g(x) >= 3 - 1e-12 for x in grid(0.001, 60, 3000)))
check("B2 2a) lim f en 0+ = -inf", f(1e-8) < -1e8)
check("B2 2a) lim f en +inf = +inf", f(1e9) > 1e8)
check("B2 2b) f'(x) = g(x)/x^2 (différences finies)",
      all(close(deriv(f, x), g(x) / x ** 2, 1e-6) for x in pts))
check("B2 2c) f strictement croissante (grille)",
      all(f(a) < f(b) for a, b in zip(grid(0.01, 40, 2000), grid(0.01, 40, 2000)[1:])))
check("B2 2e) f(0,7) < 0 < f(0,8)", f(0.7) < 0 < f(0.8))
lo, hi = 0.7, 0.8
for _ in range(80):
    mid = (lo + hi) / 2
    lo, hi = (mid, hi) if f(mid) < 0 else (lo, mid)
alpha = lo
check("B2 2e) alpha ~ 0,7535 dans ]0,7 ; 0,8[", 0.7 < alpha < 0.8 and abs(alpha - 0.7535) < 1e-3)
check("B2 3a) f(x) - x -> 0 en +inf", abs(f(1e12) - 1e12) < 1e-9)
check("B2 3b) f(x) - x < 0 sur ]0,1[, = 0 en 1, > 0 sur ]1,+inf[",
      all(f(x) - x < 0 for x in grid(0.01, 0.99)) and f(1) - 1 == 0 and all(f(x) - x > 0 for x in grid(1.01, 50)))
check("B2 4a) f(e) = e + 2/e", close(f(e), e + 2 / e))
check("B2 4a) f'(e) = 1", close(g(e) / e ** 2, 1) and close(deriv(f, e), 1, 1e-6))
check("B2 4a) T : y = x + 2/e passe par A", close((e - e) + f(e), e + 2 / e))
check("B2 4b) f(x) - (x + 2/e) = 2/(e x) (e ln x - x) (grille)",
      all(close(f(x) - (x + 2 / e), 2 / (e * x) * h(x), 1e-9) for x in grid(0.05, 30)))
check("B2 4b) la forme imprimée 2/x (e ln x - x) est fausse (x = 2)",
      not close(f(2) - (2 + 2 / e), 2 / 2 * h(2), 1e-6))
check("B2 4b) note: at x = 3, left ~ -0,0034 and printed form ~ -0,0091", abs((f(3) - (3 + 2 / e)) + 0.0034) < 5e-5 and abs(2 / 3 * h(3) + 0.0091) < 5e-5)
check("B2 4c) h'(x) = (e - x)/x (différences finies)",
      all(close(deriv(h, x), (e - x) / x, 1e-6) for x in pts))
check("B2 4c) h(e) = 0", abs(h(e)) < 1e-15)
check("B2 4c) h(x) <= 0 (grille)", all(h(x) <= 1e-15 for x in grid(0.01, 60, 3000)))
check("B2 4d) f(x) <= x + 2/e (grille)", all(f(x) <= x + 2 / e + 1e-12 for x in grid(0.01, 60, 3000)))
check("B2 6a) primitive de 2 ln x / x : (ln x)^2 (différences finies)",
      all(close(deriv(lambda t: ln(t) ** 2, x), 2 * ln(x) / x, 1e-6) for x in pts))
ok = True
for lam in [0.1, 0.4, 0.9, 1.0, 2.0, e, 7.5]:
    a, b = min(1, lam), max(1, lam)
    I = simpson(lambda x: abs(f(x) - x), a, b) if a < b else 0.0
    ok = ok and close(I, ln(lam) ** 2, 1e-7)
check("B2 6a) I(lambda) = (ln lambda)^2 (Simpson, 7 valeurs)", ok)
check("B2 6b) I(1/lambda) = I(lambda)", all(close(ln(1 / l) ** 2, ln(l) ** 2) for l in [0.2, 3.0, 11.0]))
l1, l2 = math.exp(math.sqrt(2)), math.exp(-math.sqrt(2))
check("B2 6c) lambda = e^{sqrt2} et e^{-sqrt2} donnent I = 2",
      close(ln(l1) ** 2, 2) and close(ln(l2) ** 2, 2)
      and close(simpson(lambda x: f(x) - x, 1, l1), 2, 1e-7)
      and close(simpson(lambda x: x - f(x), l2, 1), 2, 1e-7))

check("B2 2e) f(0,7) ~ -0,32 et f(0,8) ~ 0,24", abs(f(0.7) + 0.32) < 0.005 and abs(f(0.8) - 0.24) < 0.005)
check("B2 5) points : f(0,5) ~ -2,27 ; f(2) ~ 2,69 ; f(4) ~ 4,69 ; f(6) ~ 6,60 ; A ~ (2,72 ; 3,45) ; 2/e ~ 0,74",
      abs(f(0.5) + 2.27) < 0.005 and abs(f(2) - 2.69) < 0.005 and abs(f(4) - 4.69) < 0.005
      and abs(f(6) - 6.60) < 0.005 and abs(f(e) - 3.45) < 0.005 and abs(2 / e - 0.74) < 0.005)
check("B2 6c) e^{sqrt2} ~ 4,11 et e^{-sqrt2} ~ 0,24", abs(l1 - 4.11) < 0.005 and abs(l2 - 0.24) < 0.005)

# ---------------- B3 : bac ST 2025 contrôle, exercice 4 (exponentielle) ----------------
exp = math.exp


def f3(x):
    return exp(2 * x) - exp(x) - x


pts3 = [-5.0, -1.0, -0.3, 0.0, 0.4, 1.0, 2.5]
check("B3 1a) lim f en -inf = +inf", f3(-1e6) > 1e5)
check("B3 1b) f(x) - (-x) -> 0 en -inf", abs(f3(-40) + (-40)) < 1e-12 and abs(exp(-80) - exp(-40)) < 1e-17)
check("B3 1c) f(x) + x = e^x (e^x - 1)", all(close(f3(x) + x, exp(x) * (exp(x) - 1), 1e-9) for x in pts3))
check("B3 1c) f + x < 0 si x<0, = 0 en 0, > 0 si x>0",
      all(f3(x) + x < 0 for x in grid(-20, -0.01)) and f3(0) == 0 and all(f3(x) + x > 0 for x in grid(0.01, 5)))
check("B3 2) lim f en +inf = +inf", f3(20) > 1e17)
check("B3 2) lim f(x)/x en +inf = +inf", f3(20) / 20 > 1e15 and f3(30) / 30 > f3(20) / 20)
check("B3 3a) f'(x) = (e^x - 1)(2 e^x + 1) (différences finies)",
      all(close(deriv(f3, x), (exp(x) - 1) * (2 * exp(x) + 1), 1e-6) for x in pts3))
check("B3 3a) 2e^{2x} - e^x - 1 = (e^x - 1)(2e^x + 1)",
      all(close(2 * exp(2 * x) - exp(x) - 1, (exp(x) - 1) * (2 * exp(x) + 1)) for x in pts3))
check("B3 3b) f(0) = 0", f3(0) == 0)
check("B3 3b) f' < 0 sur ]-inf,0[ et > 0 sur ]0,+inf[",
      all((exp(x) - 1) * (2 * exp(x) + 1) < 0 for x in grid(-20, -0.01))
      and all((exp(x) - 1) * (2 * exp(x) + 1) > 0 for x in grid(0.01, 5)))
check("B3 3c) f(x) >= 0 (grille)", all(f3(x) >= 0 for x in grid(-30, 5, 3500)))
check("B3 4) valeurs du tracé : f(-2) ~ 1,88 ; f(1) ~ 3,67 ; f(-1) ~ 0,77 ; f(0,5) ~ 0,57",
      abs(f3(-2) - 1.88) < 0.005 and abs(f3(1) - 3.67) < 0.01 and abs(f3(-1) - 0.77) < 0.01 and abs(f3(0.5) - 0.57) < 0.01)
check("B3 5a) primitive de e^x - e^{2x} : e^x - e^{2x}/2 (différences finies)",
      all(close(deriv(lambda t: exp(t) - exp(2 * t) / 2, x), exp(x) - exp(2 * x), 1e-6) for x in pts3))
ok = True
for lam in [-0.2, -1.0, -2.5, -6.0]:
    A = simpson(lambda x: -x - f3(x), lam, 0)
    ok = ok and close(A, 0.5 * (exp(lam) - 1) ** 2, 1e-7)
check("B3 5a) A_lambda = (e^lambda - 1)^2 / 2 (Simpson, 4 valeurs)", ok)
check("B3 5b) lim A_lambda = 1/2", abs(0.5 * (exp(-60) - 1) ** 2 - 0.5) < 1e-12)
ok_inc = ok_b = ok_c = ok_inf = True
for a0 in [0.05, 0.3, 1.0]:
    u = a0
    fa = f3(a0)
    for n in range(10000):
        if u > 1e3:
            break
        ok_c = ok_c and u >= a0 + n * fa - 1e-12
        nxt = u + f3(u)
        ok_inc = ok_inc and nxt >= u
        ok_b = ok_b and nxt >= u + fa - 1e-12
        u = nxt
    ok_inf = ok_inf and u > 1e3
check("B3 6a) (u_n) croissante (3 valeurs de alpha)", ok_inc)
check("B3 6b) u_{n+1} >= u_n + f(alpha)", ok_b)
check("B3 6c) u_n >= alpha + n f(alpha)", ok_c)
check("B3 6d) u_n dépasse 1000 : u_n -> +inf ; f(alpha) > 0", ok_inf and all(f3(a) > 0 for a in [1e-3, 0.05, 0.3, 1.0]))

if FAILED:
    print(f"{len(FAILED)} of {N} checks FAILED")
    sys.exit(1)
print(f"all {N} checks passed")
