"""Checks every value and identity used in exercises T1 ch10 (Limites de suites reelles), 3eme Sc. exp."""
from fractions import Fraction as F
import math, random

random.seed(10)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-60, 60), random.randint(1, 13)) for _ in range(400)]

class R2:
    """exact numbers a + b*sqrt(2) with a, b rational"""
    def __init__(self, a, b=0):
        self.a, self.b = F(a), F(b)
    def __add__(s, o): o = o if isinstance(o, R2) else R2(o); return R2(s.a + o.a, s.b + o.b)
    __radd__ = __add__
    def __neg__(s): return R2(-s.a, -s.b)
    def __sub__(s, o): return s + (-(o if isinstance(o, R2) else R2(o)))
    def __rsub__(s, o): return R2(o) - s
    def __mul__(s, o):
        o = o if isinstance(o, R2) else R2(o)
        return R2(s.a * o.a + 2 * s.b * o.b, s.a * o.b + s.b * o.a)
    __rmul__ = __mul__
    def inv(s):
        n = s.a * s.a - 2 * s.b * s.b
        return R2(s.a / n, -s.b / n)
    def __truediv__(s, o): return s * (o if isinstance(o, R2) else R2(o)).inv()
    def __rtruediv__(s, o): return R2(o) * s.inv()
    def __pow__(s, k):
        r = R2(1)
        for _ in range(k): r = r * s
        return r
    def __eq__(s, o): o = o if isinstance(o, R2) else R2(o); return s.a == o.a and s.b == o.b
    def sign(s):
        a, b = s.a, s.b
        if b == 0: return (a > 0) - (a < 0)
        if a == 0: return (b > 0) - (b < 0)
        if (a > 0) == (b > 0): return 1 if a > 0 else -1
        if a > 0: return 1 if a * a > 2 * b * b else -1
        return 1 if 2 * b * b > a * a else -1
    def __abs__(s): return s if s.sign() >= 0 else -s
    def __lt__(s, o): return (s - o).sign() < 0
    def __gt__(s, o): return (s - o).sign() > 0
    def __float__(s): return float(s.a) + float(s.b) * math.sqrt(2)

S2 = R2(0, 1)
check(S2 * S2 == 2, "sqrt2^2 = 2")

# ================= Exercice 1 =================
# 1. a) u(n) = (2n^2 - 3n + 1)/(n^2 + 4) -> 2
u = lambda n: F(2 * n * n - 3 * n + 1, n * n + 4)
for n in range(1, 3000):
    check(u(n) == (2 - F(3, n) + F(1, n * n)) / (1 + F(4, n * n)), "u(n) apres division par n^2")
    check(u(n) - 2 == F(-3 * n - 7, n * n + 4), "u(n) - 2")
check(abs(u(10 ** 6) - 2) < F(1, 10 ** 5), "u(n) proche de 2")
# 1. b) v(n) = sqrt(n^2 + 3n) - n -> 3/2
for n in list(range(1, 2000)) + [10 ** 6, 10 ** 9]:
    a = math.sqrt(n * n + 3 * n) - n
    b = 3 * n / (math.sqrt(n * n + 3 * n) + n)
    c = 3 / (math.sqrt(1 + 3 / n) + 1)
    check(math.isclose(b, c, rel_tol=1e-12) and (n > 10 ** 5 or math.isclose(a, b, rel_tol=1e-9)), "v(n) : expression conjuguee")
    check(c < 1.5, "v(n) < 3/2")
check(abs(3 / (math.sqrt(1 + 3 / 10 ** 9) + 1) - 1.5) < 1e-8, "v(n) proche de 3/2")
# 2. a) w(n) = (3n + 2cos n)/(n+1) -> 3 ; 2. b) t(n) = 5 sin n - n^2 -> -inf
for n in range(0, 100000):
    w = (3 * n + 2 * math.cos(n)) / (n + 1)
    check(math.isclose(w - 3, (2 * math.cos(n) - 3) / (n + 1), abs_tol=1e-12), "w(n) - 3")
    check(abs(w - 3) <= 5 / (n + 1) + 1e-15, "|w(n) - 3| <= 5/(n+1)")
    check(5 * math.sin(n) - n * n <= 5 - n * n, "t(n) <= 5 - n^2")
check(all(1 <= abs(2 * math.cos(n) - 3) <= 5 for n in range(10000)), "1 <= |2cos n - 3| <= 5")
# 3. s(n) = (4^n + 3^n)/(2*4^n - 1) -> 1/2
s = lambda n: F(4 ** n + 3 ** n, 2 * 4 ** n - 1)
for n in range(0, 300):
    check(s(n) == (1 + F(3, 4) ** n) / (2 - F(1, 4) ** n), "s(n) divise par 4^n")
check(abs(s(300) - F(1, 2)) < F(1, 10 ** 30), "s(n) proche de 1/2")
check(s(0) == 2 and s(1) == F(7, 7), "s0 = 2, s1 = 1")
# 4. geometric limits
check(F(5, 4) > 1 and F(5, 4) ** 200 > 10 ** 15, "(5/4)^n -> +inf")
check(abs(3 + 2 * F(-9, 10) ** 400 - 3) < F(1, 10 ** 15), "b(n) -> 3")
for n in range(0, 200):
    check(F(2 ** n - 5 ** n, 3 ** n) == F(2, 3) ** n - F(5, 3) ** n, "c(n) = (2/3)^n - (5/3)^n")
check(F(2 ** 200 - 5 ** 200, 3 ** 200) < -10 ** 15, "c(n) -> -inf")

# ================= Exercice 2 : u0 = 1, u(n+1) = (u(n)+6)/(u(n)+2) =================
f = lambda t: (t + 6) / (t + 2)
for t in rats:
    if t >= 0:
        check(f(t) == 1 + 4 / (t + 2), "f = 1 + 4/(x+2)")
for a in [F(k, 50) for k in range(0, 200)]:
    b = a + F(1, 50)
    check(f(a) > f(b), "f decroissante")
check(f(F(3)) == F(9, 5) and f(F(1)) == F(7, 3) and 1 <= F(9, 5) and F(7, 3) <= 3, "f([1,3]) = [9/5, 7/3]")
u = [F(1)]
for _ in range(60):
    u.append(f(u[-1]))
check(u[1] == F(7, 3) and u[2] == F(25, 13), "u1, u2")
check(u[0] < u[1] and u[2] < u[1], "pas monotone")
partial = F(0)
for n in range(60):
    check(1 <= u[n] <= 3, "1 <= u(n) <= 3")
    check(u[n + 1] - 2 == -(u[n] - 2) / (u[n] + 2), "u(n+1) - 2")
    check(abs(u[n + 1] - 2) <= abs(u[n] - 2) / 3, "contraction 1/3")
    check(abs(u[n] - 2) <= F(1, 3) ** n, "|u(n) - 2| <= (1/3)^n")
    partial += u[n]
    m = n + 1
    check(abs(partial - 2 * m) <= sum(F(1, 3) ** k for k in range(m)) == F(3, 2) * (1 - F(1, 3) ** m), "|S(n) - 2n| <= somme")
    check(abs(partial - 2 * m) < F(3, 2), "|S(n) - 2n| < 3/2")
check(3 ** 8 == 6561 and 3 ** 9 == 19683 and F(1, 3) ** 9 < F(1, 10 ** 4) < F(1, 3) ** 8, "N = 9")
check(all(abs(u[n] - 2) < F(1, 10 ** 4) for n in range(9, 61)), "|u(n) - 2| < 1e-4 pour n >= 9")
check(min(n for n in range(61) if all(abs(u[k] - 2) < F(1, 10 ** 4) for k in range(n, 61))) == 7, "plus petit N reel = 7")

# ================= Exercice 3 : u0 = 1, u(n+1) = u(n)/2 + 3 =================
w = [F(1)]
for _ in range(80):
    w.append(w[-1] / 2 + 3)
check(w[1] == F(7, 2) and w[2] == F(19, 4), "Ex3 u1, u2")
check(w[1] - w[0] != w[2] - w[1] and w[1] / w[0] != w[2] / w[1] and w[2] / w[1] == F(19, 14), "Ex3 ni arith ni geom")
v = [t - 6 for t in w]
check(v[0] == -5, "Ex3 v0 = -5")
Ssum, Spsum = F(0), F(0)
for n in range(80):
    check(v[n + 1] == v[n] / 2, "Ex3 v geometrique 1/2")
    check(v[n] == -5 * F(1, 2) ** n and w[n] == 6 - 5 * F(1, 2) ** n, "Ex3 formes explicites")
    check(w[n + 1] - w[n] == 5 * F(1, 2) ** (n + 1) > 0, "Ex3 croissante")
    Ssum += v[n]
    Spsum += w[n]
    check(Ssum == -10 * (1 - F(1, 2) ** (n + 1)), "Ex3 S(n)")
    check(Spsum == 6 * n - 4 + 10 * F(1, 2) ** (n + 1) == Ssum + 6 * (n + 1), "Ex3 S'(n)")
    check((w[n] > F(599, 100)) == (n >= 9), "Ex3 u(n) > 5.99 <=> n >= 9")
check(2 ** 8 == 256 and 2 ** 9 == 512, "Ex3 2^8, 2^9")
check(round(float(w[8]), 3) == 5.980 and round(float(w[9]), 4) == 5.9902, "Ex3 u8, u9 approches")

print(f"all {ok} checks passed")
