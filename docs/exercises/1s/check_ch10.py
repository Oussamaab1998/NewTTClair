"""Checks every value used in CH10_ACTIVITES_NUMERIQUES_II.md (1ère année, Activités numériques II).
Numbers p + q*sqrt(d) are handled exactly with Fractions; signs are decided exactly."""
from fractions import Fraction as F
import math, random

random.seed(10)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

class Q:
    """p + q*sqrt(d), d a non-square positive integer."""
    def __init__(self, p, q, d):
        self.p, self.q, self.d = F(p), F(q), d
    def _c(self, o):
        return o if isinstance(o, Q) else Q(o, 0, self.d)
    def __add__(self, o): o = self._c(o); return Q(self.p + o.p, self.q + o.q, self.d)
    __radd__ = __add__
    def __sub__(self, o): o = self._c(o); return Q(self.p - o.p, self.q - o.q, self.d)
    def __rsub__(self, o): return self._c(o) - self
    def __neg__(self): return Q(-self.p, -self.q, self.d)
    def __mul__(self, o):
        o = self._c(o)
        return Q(self.p * o.p + self.q * o.q * self.d, self.p * o.q + self.q * o.p, self.d)
    __rmul__ = __mul__
    def __truediv__(self, o):
        o = self._c(o)
        n = o.p * o.p - o.q * o.q * self.d
        return self * Q(o.p / n, -o.q / n, self.d)
    def __rtruediv__(self, o): return self._c(o) / self
    def __eq__(self, o): o = self._c(o); return self.p == o.p and self.q == o.q
    def sign(self):
        p, q, d = self.p, self.q, self.d
        if p == 0 and q == 0: return 0
        if p >= 0 and q >= 0: return 1
        if p <= 0 and q <= 0: return -1
        if p > 0: return 1 if p * p > q * q * d else -1
        return 1 if q * q * d > p * p else -1
    def __lt__(self, o): return (self - o).sign() < 0
    def __gt__(self, o): return (self - o).sign() > 0
    def __le__(self, o): return (self - o).sign() <= 0
    def __ge__(self, o): return (self - o).sign() >= 0
    def __abs__(self): return self if self.sign() >= 0 else -self
    def f(self): return float(self.p) + float(self.q) * math.sqrt(self.d)

r3 = Q(0, 1, 3)
r2 = Q(0, 1, 2)
check(r3 * r3 == 3 and r2 * r2 == 2, "sqrt3^2 = 3, sqrt2^2 = 2")

# ================= Exercice 1 =================
# 1. a) A = 2^5 * 3^-2 * 6^3 / (4^3 * 3)
A = F(2) ** 5 * F(3) ** -2 * F(6) ** 3 / (F(4) ** 3 * 3)
check(A == 4, "A = 4")
check(F(6) ** 3 == F(2) ** 3 * F(3) ** 3 and F(4) ** 3 == F(2) ** 6, "6^3 = 2^3 3^3, 4^3 = 2^6")
check(F(2) ** 5 * F(3) ** -2 * F(2) ** 3 * F(3) ** 3 == F(2) ** 8 * 3, "numerateur = 2^8 x 3")
# 1. b) B = 0.00045 x 2.4 x 10^7 / (0.6 x 10^-2)
num = F("0.00045") * F("2.4") * 10 ** 7
den = F("0.6") * F(1, 100)
check(num == F("10.8") * 10 ** 3 == F("1.08") * 10 ** 4, "numerateur = 1.08 x 10^4")
check(den == 6 * F(1, 1000), "denominateur = 6 x 10^-3")
B = num / den
check(B == F("1.8") * 10 ** 6 and F("1.08") / 6 == F("0.18"), "B = 1.8 x 10^6")
check(round(1.8) == 2, "ordre de grandeur 2 x 10^6")
# 2. a) C = sqrt75 - 2 sqrt12 + sqrt27
check(5 ** 2 * 3 == 75 and 2 ** 2 * 3 == 12 and 3 ** 2 * 3 == 27, "75 = 25x3, 12 = 4x3, 27 = 9x3")
C = 5 * r3 - 2 * (2 * r3) + 3 * r3
check(C == Q(0, 4, 3), "C = 4 sqrt3")
check(math.isclose(math.sqrt(75) - 2 * math.sqrt(12) + math.sqrt(27), 4 * math.sqrt(3)), "C float")
# 2. b)
check((r3 - 1) * (r3 + 1) == 2, "(sqrt3 - 1)(sqrt3 + 1) = 2")
check(2 / (r3 - 1) == r3 + 1, "2/(sqrt3 - 1) = sqrt3 + 1")
# 2. c) 2 sqrt3 vs 3 sqrt2 : squares 12 and 18
check((2 * r3) * (2 * r3) == 12 and (3 * r2) * (3 * r2) == 18, "(2sqrt3)^2 = 12, (3sqrt2)^2 = 18")
check(2 * math.sqrt(3) < 3 * math.sqrt(2), "2 sqrt3 < 3 sqrt2")
# 3. a = sqrt3 - 1
a = r3 - 1
check(Q(1, 0, 3) < r3 < Q(2, 0, 3), "1 < sqrt3 < 2")
check(a > 0 and a < 1, "0 < a < 1")
a2 = a * a
check(a2 == Q(4, -2, 3), "a^2 = 4 - 2 sqrt3")
check(a2 < a, "a^2 < a")
check(a - a2 == a * (1 - a), "a - a^2 = a(1 - a)")
check(F(25) < 27 and Q(0, 3, 3) > 5, "5 < 3 sqrt3 (25 < 27)")
check((a - a2) == Q(-5, 3, 3), "a - a^2 = 3 sqrt3 - 5")
sa = math.sqrt(a.f())
inv = 1 / a
check(inv == (r3 + 1) / 2, "1/a = (sqrt3 + 1)/2")
check(inv > 1, "1/a > 1")
check(a2.f() < a.f() < sa < 1 < inv.f(), "a^2 < a < sqrt a < 1 < 1/a")
check(a.f() + 1e-3 < sa and sa + 1e-3 < 1, "marges float suffisantes")
# 4. F = |sqrt3 - 2| + |1 - sqrt3|
check((r3 - 2).sign() < 0 and (1 - r3).sign() < 0, "signes des deux quantites")
check(abs(r3 - 2) == 2 - r3 and abs(1 - r3) == r3 - 1, "valeurs absolues")
check(abs(r3 - 2) + abs(1 - r3) == 1, "F = 1")
# 5. encadrements avec 1.732 < sqrt3 < 1.733
lo, hi = F("1.732"), F("1.733")
check(lo * lo < 3 < hi * hi, "1.732^2 < 3 < 1.733^2")
check(lo * lo == F("2.999824") and hi * hi == F("3.003289"), "carres de 1.732 et 1.733")
check(F("0.732") < a and a < F("0.733"), "0.732 < a < 0.733")
check(-2 * hi == F("-3.466") and -2 * lo == F("-3.464"), "-3.466 < -2 sqrt3 < -3.464")
check(4 - 2 * hi == F("0.534") and 4 - 2 * lo == F("0.536"), "bornes 0.534 et 0.536")
check(F("0.534") < a2 and a2 < F("0.536"), "0.534 < a^2 < 0.536")
check((lo + 1) / 2 == F("1.366") and (hi + 1) / 2 == F("1.3665"), "bornes de 1/a")
check(F("1.366") < inv and inv < F("1.3665"), "1.366 < 1/a < 1.3665")
check(F("1.365") <= inv <= F("1.367"), "1.366 valeur approchee de 1/a a 10^-3 pres")
check(F("1.365") <= inv and inv < F("1.375"), "arrondi au centieme 1.37")
check(round(inv.f(), 2) == 1.37, "arrondi float 1.37")
# 6. -1 <= 2x - 3 <= 1/2
grid = [F(k, 40) for k in range(-200, 201)]
for x in grid:
    check((-1 <= 2 * x - 3 <= F(1, 2)) == (1 <= x <= F(7, 4)), "-1 <= 2x-3 <= 1/2 <=> x in [1, 7/4]")
inside = [x for x in grid if 1 <= x <= F(7, 4)]
check(min(5 - 2 * x for x in inside) == F(3, 2) and max(5 - 2 * x for x in inside) == 3, "5 - 2x in [3/2, 3]")
check(all(F(3, 2) <= 5 - 2 * x <= 3 for x in inside), "encadrement 5 - 2x")
check(all(abs(x - 2) == 2 - x for x in inside), "|x - 2| = 2 - x")
check(min(abs(x - 2) for x in inside) == F(1, 4) and max(abs(x - 2) for x in inside) == 1, "|x - 2| in [1/4, 1]")

# ================= Exercice 2 (basic) =================
check(F(2) ** 3 * F(4) ** -2 * 8 / F(2) ** -1 == 8, "A = 8")
check(F(12, 10000) * 5 * 10 ** 5 == 600 and F(600) / (3 * F(1, 100)) == 2 * 10 ** 4, "B = 2 x 10^4")
check(Q(0, 1, 2) * Q(0, 1, 2) == 2, "sqrt2^2")
s50, s8, s18 = Q(0, 5, 2), Q(0, 2, 2), Q(0, 3, 2)
check(s50 * s50 == 50 and s8 * s8 == 8 and s18 * s18 == 18 and s50.sign() > 0 and s8.sign() > 0 and s18.sign() > 0, "sqrt50, sqrt8, sqrt18")
check(s50 - 3 * s8 + s18 == Q(0, 2, 2), "C = 2 sqrt2")
check((r2 + 1) * (r2 - 1) == 1 and 3 / (r2 + 1) == 3 * r2 - 3, "D = 3 sqrt2 - 3")
r5 = Q(0, 1, 5)
check(Q(0, 3, 5) * Q(0, 3, 5) == 45 and Q(0, 5, 2) * Q(0, 5, 2) == 50, "45 et 50")
check(3 * Q(0, 1, 5).f() < 5 * r2.f() and (Q(0, 3, 5) * Q(0, 3, 5)) == 45 < 50, "3 sqrt5 < 5 sqrt2")
check(abs(r2 - 2) + abs(3 - 2 * r2) == 5 - 3 * r2 and (3 - 2 * r2).sign() > 0 and (r2 - 2).sign() < 0, "E = 5 - 3 sqrt2")
grid = [F(k, 4) for k in range(-40, 41)]
check([x for x in grid if abs(x - 1) <= 3] == [x for x in grid if -2 <= x <= 4], "|x - 1| <= 3 <=> x dans [-2, 4]")
vals = [2 * x + 1 for x in grid if -2 <= x <= 4]
check(min(vals) == -3 and max(vals) == 9, "-3 <= 2x + 1 <= 9")

# ================= Exercice 3 (hard) =================
a, b = r5 + 2, r5 - 2
check(a * b == 1, "ab = 1")
def qpow(z, n):
    r = Q(1, 0, 5)
    for _ in range(n):
        r = r * z
    return r
A = qpow(a, 2026) * qpow(b, 2025)
check(A == a, "A = a = sqrt5 + 2")
Bv = 1 / (qpow(a, 6) * qpow(b, 5))
check(Bv == b, "B = b = sqrt5 - 2")
check(a + b == Q(0, 2, 5) and a * a + b * b == 18 and a * a == Q(9, 4, 5) and b * b == Q(9, -4, 5), "a + b, a^2 + b^2")
check(1 / a + 1 / b == Q(0, 2, 5), "1/a + 1/b = 2 sqrt5")
check(a > 4 and a < 5 and b > 0 and b < F(1, 4), "4 < a < 5, 0 < b < 1/4")
lo, hi = F(2236, 1000), F(2237, 1000)
check(Q(lo, 0, 5) < r5 and r5 < Q(hi, 0, 5), "2.236 < sqrt5 < 2.237")
check((lo - 2, hi - 2) == (F(236, 1000), F(237, 1000)), "0.236 < b < 0.237")
check((9 + 4 * lo, 9 + 4 * hi) == (F(17944, 1000), F(17948, 1000)), "17.944 < a^2 < 17.948")
check(Q(F(17944, 1000), 0, 5) < a * a and a * a < Q(F(17948, 1000), 0, 5), "a^2 dans l'encadrement")
pos = [F(random.randint(1, 300), random.randint(1, 20)) for _ in range(150)]
for x in pos[:75]:
    for y in pos[75:]:
        check(x / y + y / x - 2 == (x - y) ** 2 / (x * y), "x/y + y/x - 2 = (x - y)^2/(xy)")
        check((x + y) * (1 / x + 1 / y) == 2 + x / y + y / x, "(x + y)(1/x + 1/y)")
        check(1 / x + 1 / y >= 4 / (x + y), "1/x + 1/y >= 4/(x + y)")
        check((1 / x + 1 / y == 4 / (x + y)) == (x == y), "egalite <=> x = y")
check(a / b + b / a == 18 and a / b == a * a, "a/b + b/a = 18")
print(f"all {ok} checks passed")
