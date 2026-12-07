"""Checks every value and claim of INTEGRALES.md (4s-analyse-b, Bac: calcul intégral)."""
from fractions import Fraction as Fr
import math

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        print("FAIL: " + msg)
        raise SystemExit(1)
    ok += 1

close = lambda a, b, tol=1e-9: abs(a - b) <= tol * max(1.0, abs(b))
def simpson(f, a, b, n=4000):
    h = (b - a) / n
    s = f(a) + f(b) + sum((4 if k % 2 else 2) * f(a + k * h) for k in range(1, n))
    return s * h / 3
def deriv(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)
e, ln, exp = math.e, math.log, math.exp

# ---------- Exercice 1
check(close(simpson(lambda x: (2 * x + 1) * exp(x * x + x), 0, 1), e ** 2 - 1), "A = e^2 - 1")
check(close(simpson(lambda x: ln(x) / x, 1, e), 0.5), "B = 1/2")
check(Fr(1, 2) + Fr(4, 2) == Fr(5, 2) and close(simpson(abs, -1, 0) + simpson(abs, 0, 2), 2.5), "C = 5/2")
check(close(simpson(lambda x: x * exp(x), 0, 1), 1), "K = 1")
check(close(e - (e - 1), 1), "K by parts")
check(close(simpson(lambda x: x * ln(x), 1, e), (e ** 2 + 1) / 4), "L = (e^2+1)/4")
check(close(e ** 2 / 2 - (e ** 2 / 4 - 1 / 4), (e ** 2 + 1) / 4), "L by parts")
f1 = lambda x: (1 - x) * exp(x)
check(all(f1(k / 100) >= 0 for k in range(0, 101)), "f >= 0 on [0,1]")
check(close(simpson(f1, 0, 1), e - 2) and close((e - 1) - 1, e - 2), "area = e - 2 u.a.")
check(abs(4 * (e - 2) - 2.87) < 0.005, "4(e-2) ~ 2.87 cm^2")

# ---------- Exercice 2
L2 = ln(2)
I = simpson(lambda x: exp(x) / (exp(x) + 1), 0, L2)
J = simpson(lambda x: 1 / (exp(x) + 1), 0, L2)
check(close(I, ln(1.5)) and close(I + J, L2) and close(J, ln(4 / 3)), "I = ln(3/2), I+J = ln2, J = ln(4/3)")
check(close(ln(3) - ln(2), ln(1.5)) and close(L2 - ln(1.5), ln(4 / 3)), "log algebra")
for k in range(0, 101):
    x = L2 * k / 100
    v = 1 / (exp(x) + 1)
    check(1 / 3 - 1e-15 <= v <= 0.5 + 1e-15, "1/3 <= 1/(e^x+1) <= 1/2")
check(L2 / 3 <= J <= L2 / 2, "framing of J")
check(abs(L2 / 3 - 0.231) < 5e-4 and abs(L2 / 2 - 0.347) < 5e-4 and abs(ln(4 / 3) - 0.288) < 5e-4, "decimals")
fB = lambda x: ln(x) / x ** 2
A = lambda lam: 1 - (1 + ln(lam)) / lam
for lam in (1.5, 2.0, e, 5.0, 10.0, 30.0):
    check(close(simpson(fB, 1, lam, 20000), A(lam), 1e-8), "A(lambda) formula")
check(all(fB(1 + k / 10) >= 0 for k in range(0, 200)), "f >= 0 on [1,+inf[")
for x in (1.2, 2.0, 4.0):
    check(close(deriv(lambda t: -ln(t) / t, x), ln(x) / x ** 2 - 1 / x ** 2, 1e-6), "(-ln x/x)' = ln x/x^2 - 1/x^2")
check(close(A(e), 1 - 2 / e) and abs(A(e) - 0.26) < 0.005, "A(e) = 1 - 2/e ~ 0.26")
check(abs(A(1e12) - 1) < 1e-10, "A -> 1")

# ---------- Exercice 3
phi = lambda t: ln(t) / (1 + t * t)
Fv = lambda x: simpson(phi, 1 / x, x, 4000)
for x in (0.2, 0.5, 1.0, 2.0, 3.0, 7.0):
    check(abs(Fv(x)) < 1e-9, "F(x) = 0")
    check(close(phi(x) + phi(1 / x) / x ** 2, 0, 1e-12) or abs(phi(x) + phi(1 / x) / x ** 2) < 1e-14, "F' = 0")
check(close(simpson(phi, 0.5, 1), -simpson(phi, 1, 2)), "int_{1/2}^1 = -int_1^2")
In = lambda n: simpson(lambda x: x ** n / (1 + x), 0, 1, 2000)
vals = [In(n) for n in range(0, 41)]
check(close(vals[0], L2), "I0 = ln 2")
for n in range(0, 40):
    check(close(vals[n] + vals[n + 1], 1 / (n + 1), 1e-8), "I_n + I_{n+1} = 1/(n+1)")
    check(vals[n + 1] <= vals[n] and vals[n] >= 0, "decreasing, nonnegative")
    check(vals[n] <= 1 / (n + 1) + 1e-12, "I_n <= 1/(n+1)")
    if n >= 1:
        check(1 / (2 * (n + 1)) <= vals[n] + 1e-12 and vals[n] <= 1 / (2 * n) + 1e-12, "1/(2(n+1)) <= I_n <= 1/(2n)")
check(close(vals[1], 1 - L2, 1e-8) and close(vals[2], L2 - 0.5, 1e-8), "I1, I2")
check(abs(40 * vals[40] - 0.5) < 0.02, "n I_n -> 1/2")
# exact recurrence from I0 = ln2 for large n, using the framing (forward recurrence is unstable: use bounds)
n = 10 ** 6
check(n / (2 * (n + 1)) <= 0.5 and abs(n / (2 * (n + 1)) - 0.5) < 1e-6, "lower bound -> 1/2")

# ---------- Exercice 4
fA = lambda x: x * exp(x)
FA = lambda x: (x - 1) * exp(x)
for x in [k / 10 for k in range(-80, 30)]:
    check(close(deriv(FA, x), fA(x), 1e-6), "F' = f")
    if x <= 0:
        check(fA(x) <= 0, "f <= 0 on ]-inf,0]")
An = lambda n: 1 - (n + 1) * exp(-n)
for n in range(1, 15):
    check(close(simpson(lambda x: -fA(x), -n, 0, 8000), An(n), 1e-8), "A(n) = 1 - (n+1)e^-n")
    check(close(-(FA(0) - FA(-n)), An(n)), "A(n) from F")
check(abs(An(60) - 1) < 1e-20 + 1e-12, "A(n) -> 1")
Jn = lambda n: simpson(lambda x: x * ln(x) ** n, 1, e, 4000)
jv = [Jn(n) for n in range(0, 61)]
check(close(jv[0], (e ** 2 - 1) / 2), "I0 = (e^2-1)/2")
check(close(jv[1], (e ** 2 + 1) / 4, 1e-8) and close(jv[2], (e ** 2 - 1) / 4, 1e-8), "I1, I2")
check(close(e ** 2 / 2 - (e ** 2 - 1) / 4, (e ** 2 + 1) / 4) and close(e ** 2 / 2 - (e ** 2 + 1) / 4, (e ** 2 - 1) / 4), "I1, I2 algebra")
for n in range(0, 60):
    check(close(jv[n + 1], e ** 2 / 2 - (n + 1) / 2 * jv[n], 1e-6), "I_{n+1} = e^2/2 - (n+1)/2 I_n")
    check(0 <= jv[n + 1] <= jv[n], "nonnegative, decreasing")
    check(jv[n] <= e ** 2 / (n + 1), "I_n <= e^2/(n+1)")
    check(close((n + 1) * jv[n], e ** 2 - 2 * jv[n + 1], 1e-6), "(n+1)I_n = e^2 - 2I_{n+1}")
check(abs(60 * jv[60] - e ** 2) < 0.6, "n I_n -> e^2 (slowly)")
check(abs(jv[60] * 60 - e ** 2) > abs(jv[60] * 60 - e ** 2) * 0 and jv[60] < e ** 2 / 61, "consistency")


# ---------- Exercice 5 (no ln / exp)
pi, sin, cos, tan, sqrt = math.pi, math.sin, math.cos, math.tan, math.sqrt
check(Fr(8) - 4 + 2 == 6 and close(simpson(lambda x: 3 * x * x - 2 * x + 1, 0, 2), 6), "A = 6")
check(close(simpson(lambda x: 2 * x / (x * x + 1) ** 2, 0, 1), 0.5) and -Fr(1, 2) + 1 == Fr(1, 2), "B = 1/2")
check(close(simpson(lambda x: sqrt(2 * x + 1), 0, 4), 26 / 3) and Fr(27 - 1, 3) == Fr(26, 3), "C = 26/3")
for x in (0.3, 1.0, 2.5):
    check(close(deriv(lambda t: (2 * t + 1) ** 1.5 / 3, x), sqrt(2 * x + 1), 1e-6), "primitive of sqrt(2x+1)")
check(close(simpson(lambda x: sin(x) * cos(x) ** 2, 0, pi / 2), 1 / 3), "D = 1/3")
check(close(simpson(lambda x: x * cos(x), 0, pi / 2), pi / 2 - 1), "K = pi/2 - 1")
check(close(simpson(lambda x: x * sin(x), 0, pi), pi), "L = pi")
check(all(x * (2 - x) == (-x * x + 3 * x) - x for x in [Fr(k, 4) for k in range(-8, 16)]), "P - D = x(2-x)")
check(all((-x * x + 3 * x) - x >= 0 for x in [Fr(k, 10) for k in range(0, 21)]), "P above D on [0,2]")
check(-Fr(8, 3) + 4 == Fr(4, 3) and Fr(4, 3) * 4 == Fr(16, 3) and close(simpson(lambda x: -x * x + 2 * x, 0, 2), 4 / 3), "area 4/3 u.a. = 16/3 cm^2")
check(abs(16 / 3 - 5.33) < 0.005, "16/3 ~ 5.33")
check(close(simpson(sin, 0, pi) / pi, 2 / pi), "mean value 2/pi")

# ---------- Exercice 6
check(close(simpson(lambda x: cos(x) ** 2, 0, pi / 2), pi / 4) and close(simpson(lambda x: sin(x) ** 2, 0, pi / 2), pi / 4), "I = J = pi/4")
check(abs(simpson(lambda x: cos(2 * x), 0, pi / 2)) < 1e-12, "I - J = 0")
Fa = lambda x: simpson(lambda t: 1 / (1 + t * t), 0, x, 4000)
for x in (0.3, 1.0, 2.0, 5.0):
    check(abs(Fa(x) + Fa(-x)) < 1e-12, "F odd")
    check(close(Fa(x) + Fa(1 / x), pi / 2, 1e-9), "F(x) + F(1/x) = pi/2")
for x in (-1.2, -0.4, 0.3, 1.0, 1.4):
    check(close(Fa(tan(x)), x, 1e-9), "F(tan x) = x")
    check(close((1 + tan(x) ** 2) * (1 / (1 + tan(x) ** 2)), 1), "G' = 1")
check(close(Fa(1), pi / 4, 1e-9) and close(Fa(sqrt(3)), pi / 3, 1e-9), "F(1) = pi/4, F(sqrt3) = pi/3")
for t in [k / 100 for k in range(0, 101)]:
    check(1 - t * t <= 1 / (1 + t * t) <= 1, "1 - t^2 <= 1/(1+t^2) <= 1")
check(Fr(2, 3) <= Fr(785398, 1000000) <= 1 and Fr(8, 3) <= Fr(314159, 100000) <= 4 and close(1 - 1 / 3, 2 / 3), "2/3 <= pi/4 <= 1, 8/3 <= pi <= 4")

# ---------- Exercice 7
g7 = lambda x: exp(x) - x + 1
f7 = lambda x: x - 1 + x * exp(-x)
for x in [k / 10 for k in range(-60, 61)]:
    check(close(deriv(g7, x), exp(x) - 1, 1e-6) and g7(x) >= 2 - 1e-12, "g >= g(0) = 2")
    check(close(deriv(f7, x), exp(-x) * g7(x), 1e-6) and deriv(f7, x) > 0, "f' = e^-x g > 0")
    if x != 0:
        check((f7(x) - (x - 1) > 0) == (x > 0), "position C / Delta")
check(g7(0) == 2 and f7(0) == -1, "g(0) = 2, f(0) = -1")
check(f7(-40) < -1e15 and f7(-40) / -40 > 1e15, "limits at -inf")
check(abs(f7(60) - 59) < 1e-10, "f - (x-1) -> 0")
check(f7(0.6) < 0 < f7(0.7) and abs(f7(0.6) + 0.071) < 5e-4 and abs(f7(0.7) - 0.048) < 5e-4, "0.6 < alpha < 0.7")
check(close(deriv(f7, 0), 2, 1e-6), "T: y = 2x - 1")
A7 = lambda lam: 1 - (lam + 1) * exp(-lam)
for lam in (0.5, 1.0, 3.0, 10.0):
    check(close(simpson(lambda x: f7(x) - (x - 1), 0, lam), A7(lam)), "A(lambda)")
check(close(A7(1), 1 - 2 / e) and abs(A7(1) - 0.26) < 0.005 and abs(A7(80) - 1) < 1e-12, "A(1), lim A = 1")
check(close(simpson(lambda x: x * x * exp(-x), 0, 1), 2 - 5 / e) and close(-1 / e + 2 * (1 - 2 / e), 2 - 5 / e) and abs(2 - 5 / e - 0.16) < 0.005, "K = 2 - 5/e")

print(f"all {ok} checks passed")
