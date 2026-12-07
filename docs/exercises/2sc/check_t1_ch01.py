"""Checks every value and identity used in 2eme Sciences, tome 1, chapitre 1 (Calcul dans R)."""
from fractions import Fraction as F
import math, random

random.seed(1)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1


class R:
    """Exact number p + q*sqrt(d) with p, q rational and d a fixed non-square integer."""
    def __init__(self, p, q=0, d=5):
        self.p, self.q, self.d = F(p), F(q), d
    def _c(self, o):
        if isinstance(o, R):
            if o.d != self.d:
                raise ValueError("different radicands")
            return o
        return R(o, 0, self.d)
    def __add__(self, o):
        o = self._c(o); return R(self.p + o.p, self.q + o.q, self.d)
    __radd__ = __add__
    def __neg__(self):
        return R(-self.p, -self.q, self.d)
    def __sub__(self, o):
        return self + (-self._c(o))
    def __rsub__(self, o):
        return self._c(o) - self
    def __mul__(self, o):
        o = self._c(o)
        return R(self.p * o.p + self.q * o.q * self.d, self.p * o.q + self.q * o.p, self.d)
    __rmul__ = __mul__
    def inv(self):
        n = self.p * self.p - self.q * self.q * self.d
        return R(self.p / n, -self.q / n, self.d)
    def __truediv__(self, o):
        return self * self._c(o).inv()
    def __rtruediv__(self, o):
        return self._c(o) * self.inv()
    def __pow__(self, n):
        r = R(1, 0, self.d)
        for _ in range(n):
            r = r * self
        return r
    def sign(self):
        p, q, d = self.p, self.q, self.d
        sp, sq = (p > 0) - (p < 0), (q > 0) - (q < 0)
        if sq == 0:
            return sp
        if sp == 0 or sp == sq:
            return sq
        return sp if p * p > q * q * d else sq
    def __eq__(self, o):
        o = self._c(o); return self.p == o.p and self.q == o.q
    def __lt__(self, o): return (self - o).sign() < 0
    def __le__(self, o): return (self - o).sign() <= 0
    def __gt__(self, o): return (self - o).sign() > 0
    def __ge__(self, o): return (self - o).sign() >= 0
    def __abs__(self): return -self if self.sign() < 0 else self
    def __float__(self): return float(self.p) + float(self.q) * math.sqrt(self.d)
    __hash__ = None


rats = [F(random.randint(-90, 90), random.randint(1, 13)) for _ in range(300)]

# self-test of the exact sign used for every comparison below
for d in (5, 6):
    for _ in range(400):
        z = R(F(random.randint(-50, 50), random.randint(1, 9)), F(random.randint(-50, 50), random.randint(1, 9)), d)
        v = float(z.p) + float(z.q) * math.sqrt(d)
        check(z.sign() == ((v > 0) - (v < 0)), "R.sign agrees with floats")

# ---------- Ex1 : radicaux, valeur absolue, comparaison, encadrements
r5 = R(0, 1, 5)
check(r5 * r5 == 5, "sqrt5^2 = 5")
check((r5 - 1) ** 2 == R(6, -2, 5), "1a (sqrt5 - 1)^2 = 6 - 2sqrt5")
A = r5 - 1
check(A > 0 and A * A == R(6, -2, 5), "1b A = sqrt(6 - 2sqrt5) = sqrt5 - 1 (positive, right square)")
check(math.isclose(math.sqrt(6 - 2 * math.sqrt(5)), float(A)), "1b numeric")
B = 4 / (r5 - 1)
check(B == r5 + 1, "2 B = 4/(sqrt5 - 1) = sqrt5 + 1")
check((r5 - 1) * (r5 + 1) == 4, "2 conjugate product = 4")
check(B - A == 2, "2 B - A = 2")
check(4 < 5 < 9 and 2 < r5 < 3, "3a 2 < sqrt5 < 3")
check((2 - r5) < 0 and abs(2 - r5) == r5 - 2, "3b |2 - sqrt5| = sqrt5 - 2")
check((3 - r5) > 0 and abs(3 - r5) == 3 - r5, "3b |3 - sqrt5| = 3 - sqrt5")
C = abs(2 - r5) - abs(3 - r5)
check(C == R(-5, 2, 5), "3b C = 2sqrt5 - 5")
check(math.isclose(abs(2 - math.sqrt(5)) - abs(3 - math.sqrt(5)), 2 * math.sqrt(5) - 5), "3b numeric")
check(abs(B - A) == 2 and abs(A - r5) == 1 and abs(B - r5) == 1, "4a EF = 2, KE = KF = 1")
check((A + B) / 2 == r5 and A < r5 < B, "4a K milieu de [EF]")
check(abs(A - r5) == 1 and abs(B - r5) == 1, "4b E et F verifient |x - sqrt5| = 1")
grid = [F(k, 40) for k in range(-80, 321)]
for x in grid + rats:
    check((abs(x - r5) <= 1) == (A <= x <= B), "4b |x - sqrt5| <= 1 <=> x in [sqrt5 - 1, sqrt5 + 1]")
t = r5 - 2
check(0 < t < 1, "5a 0 < t < 1")
check(t * (r5 + 2) == 1 and 1 / t == r5 + 2, "5a 1/t = sqrt5 + 2")
check(t * t == R(9, -4, 5), "t^2 = 9 - 4sqrt5")
check(t * t < t, "5b t^2 < t")
check(t < 1 and 1 / t > 1, "5b sqrt t < 1 (t < 1) and 1/t > 1")
tf = float(t)
check(tf * tf < tf < math.sqrt(tf) < 1 < 1 / tf, "5b order t^2 < t < sqrt t < 1/t (numeric)")
lo, hi = F("2.236"), F("2.237")
check(lo * lo < 5 < hi * hi and lo < r5 < hi, "6 2.236 < sqrt5 < 2.237")
check(lo - 2 == F("0.236") and hi - 2 == F("0.237") and F("0.236") < t < F("0.237"), "6a encadrement de t")
check(lo + 2 == F("4.236") and hi + 2 == F("4.237") and F("4.236") < 1 / t < F("4.237"), "6a encadrement de 1/t")
check(F("0.236") ** 2 == F("0.055696") and F("0.237") ** 2 == F("0.056169"), "6b carres des bornes")
check(F("0.055696") < t * t < F("0.056169"), "6b encadrement de t^2")
check(F("0.05") < F("0.055696") and F("0.056169") < F("0.06"), "6c 0.05 < t^2 < 0.06")
check(0 < t * t - F("0.05") < F("0.01"), "6c 0.05 valeur approchee a 1e-2 par defaut")
check(F("0.055") < F("0.055696") and abs(t * t - F("0.06")) < F("0.005") < abs(t * t - F("0.05")), "6c arrondi 0.06")
check(round(float(t * t), 2) == 0.06 and round(float(t * t), 4) == 0.0557, "6c numeric t^2 ~ 0.0557")
# 6b remarque: from t^2 = 9 - 4sqrt5 the given bounds only yield ]0.052, 0.056[, which does not decide the rounding
arr = lambda y, n: F(math.floor(y * 10 ** n + F(1, 2)), 10 ** n)
check(9 - 4 * hi == F("0.052") and 9 - 4 * lo == F("0.056") and F("0.052") < t * t < F("0.056"), "6b remarque 0.052 < 9 - 4sqrt5 < 0.056")
ss = [lo + F(k, 10 ** 6) for k in range(1, 1000)]  # values s with 2.236 < s < 2.237
check(all(arr((s - 2) ** 2, 2) == F("0.06") for s in ss), "6c every s in ]2.236, 2.237[ gives (s - 2)^2 rounding to 0.06: first encadrement decides")
check({arr(9 - 4 * s, 2) for s in ss} == {F("0.05"), F("0.06")}, "6b remarque 9 - 4s rounds to 0.05 or 0.06: second encadrement does not decide")

# ---------- Ex2 (A5) : radicaux et valeur absolue, base
r3 = R(0, 1, 3)
check(r3 * r3 == 3, "sqrt3^2 = 3")
check(2 * r3 * 2 * r3 == 12 and 5 * r3 * 5 * r3 == 75 and 3 * r3 * 3 * r3 == 27, "1a sqrt12 = 2sqrt3, sqrt75 = 5sqrt3, sqrt27 = 3sqrt3")
A2 = 2 * r3 + 5 * r3 - 2 * (3 * r3)
check(A2 == r3, "1a A = sqrt3")
check(math.isclose(math.sqrt(12) + math.sqrt(75) - 2 * math.sqrt(27), math.sqrt(3)), "1a numeric")
B2 = 2 / (r3 - 1)
check(B2 == r3 + 1, "1b B = sqrt3 + 1")
check(B2 - A2 == 1, "1c B - A = 1")
check((r3 + 1) ** 2 == R(4, 2, 3) and r3 + 1 > 0, "2 (sqrt3 + 1)^2 = 4 + 2sqrt3, positive")
check(math.isclose(math.sqrt(4 + 2 * math.sqrt(3)), float(B2)), "2b numeric")
grid = [F(k, 8) for k in range(-80, 81)] + rats
check({x for x in grid if abs(2 * x - 3) == 5} == {4, -1}, "3a |2x - 3| = 5")
check(all((abs(x + 1) <= 2) == (-3 <= x <= 1) for x in grid), "3b |x + 1| <= 2 <=> [-3, 1]")
check(all((abs(x - 1) > 3) == (x < -2 or x > 4) for x in grid), "3c |x - 1| > 3")
check({x for x in grid if abs(x - 2) == abs(x + 4)} == {-1}, "3d |x - 2| = |x + 4| <=> x = -1")

# ---------- Ex3 (A5) : radicaux emboites, equations, nombre d'or
a3, b3 = 2 - r3, 2 + r3
check((2 - r3) ** 2 == R(7, -4, 3) and (2 + r3) ** 2 == R(7, 4, 3), "1a squares")
check(a3 > 0 and b3 > 0, "1a 2 - sqrt3 > 0")
check(math.isclose(math.sqrt(7 - 4 * math.sqrt(3)), float(a3)) and math.isclose(math.sqrt(7 + 4 * math.sqrt(3)), float(b3)), "1a numeric")
check(a3 * b3 == 1, "1b ab = 1")
check(a3 + b3 == 4 and a3 * a3 + b3 * b3 == 14 and a3 / b3 + b3 / a3 == 14, "1c a + b = 4, a^2 + b^2 = 14, a/b + b/a = 14")
check(all(x * x - 4 * x + 4 == (x - 2) ** 2 for x in grid), "2a x^2 - 4x + 4 = (x - 2)^2")
check({x for x in grid if abs(x - 2) == 3} == {-1, 5}, "2a solutions -1, 5")
check({x for x in grid if abs(x - 1) + abs(x - 3) == 4} == {0, 4}, "2b solutions 0, 4")
check(all(abs(x - 1) + abs(x - 3) == (4 - 2 * x if x <= 1 else (2 if x <= 3 else 2 * x - 4)) for x in grid), "2b table")
check(all(((2 * x - 1) / (x + 3) <= 1) == (-3 < x <= 4) for x in grid if x != -3), "2c S = ]-3, 4]")
check(all((2 * x - 1) / (x + 3) - 1 == (x - 4) / (x + 3) for x in grid if x != -3), "2c reduction")
phi = R(F(1, 2), F(1, 2), 5)
check(phi * phi == R(F(3, 2), F(1, 2), 5) and phi * phi == phi + 1, "3a phi^2 = phi + 1")
check(1 / phi == phi - 1 and phi - 1 == R(F(-1, 2), F(1, 2), 5), "3b 1/phi = phi - 1 = (sqrt5 - 1)/2")
check(phi ** 3 == 2 * phi + 1 and phi ** 4 == 3 * phi + 2, "3c phi^3 = 2phi + 1, phi^4 = 3phi + 2")
check(phi ** 4 == R(F(7, 2), F(3, 2), 5), "3c phi^4 = (7 + 3sqrt5)/2")
check(1 / (phi * phi) == 2 - phi and 1 / phi + 1 / (phi * phi) == 1, "3d 1/phi^2 = 2 - phi, sum = 1")
pos = [x for x in rats if x > 0]
for x in pos[:40]:
    for y in pos[:40]:
        check(x / y + y / x - 2 == (x - y) ** 2 / (x * y) and x / y + y / x >= 2, "4a x/y + y/x >= 2")
        check((x / y + y / x == 2) == (x == y), "4a equality iff x = y")
check(phi + 1 / phi == R(0, 1, 5) and R(0, 1, 5) > 2, "4b phi + 1/phi = sqrt5 > 2")

print(f"all {ok} checks passed")
