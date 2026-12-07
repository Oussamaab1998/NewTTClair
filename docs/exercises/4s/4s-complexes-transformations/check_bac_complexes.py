"""Checks every value of BAC_COMPLEXES.md (our corrigés of six bac complex-number exercises), exactly in Q(sqrt2, sqrt3, sqrt6).
Questions with a parameter theta are checked for every theta = k*pi/12 (or k*pi/6) of the interval.
Run: python3 -I check_bac_complexes.py
"""
# ---- exact arithmetic: sums q1*sqrt(d1) + q2*sqrt(d2) + ... (Fractions, squarefree d) and complex numbers over them
from fractions import Fraction as Fr


def _sqfree(n):
    out, k, f = 1, 1, 2
    while f * f <= n:
        while n % (f * f) == 0:
            n //= f * f
            out *= f
        f += 1
    return out, n   # n = out^2 * rest


class S:
    """Exact real number: dict {squarefree d: Fraction} meaning sum of q*sqrt(d)."""
    def __init__(self, t=None):
        self.t = {}
        if t is None:
            return
        if isinstance(t, dict):
            for d, q in t.items():
                if q:
                    self.t[d] = self.t.get(d, 0) + Fr(q)
            self.t = {d: q for d, q in self.t.items() if q}
        else:
            q = Fr(t)
            if q:
                self.t = {1: q}

    @staticmethod
    def sqrt(n):
        n = Fr(n)
        # sqrt(p/q) = sqrt(p*q)/q
        p = n.numerator * n.denominator
        out, rest = _sqfree(p)
        return S({rest: Fr(out, n.denominator)})

    def __add__(s, o):
        if isinstance(o, C):
            return NotImplemented
        o = o if isinstance(o, S) else S(o)
        d = dict(s.t)
        for k, q in o.t.items():
            d[k] = d.get(k, 0) + q
        return S(d)
    __radd__ = __add__

    def __neg__(s):
        return S({k: -q for k, q in s.t.items()})

    def __sub__(s, o):
        if isinstance(o, C):
            return NotImplemented
        return s + (-(o if isinstance(o, S) else S(o)))

    def __rsub__(s, o):
        return S(o) - s

    def __mul__(s, o):
        if isinstance(o, C):
            return NotImplemented
        o = o if isinstance(o, S) else S(o)
        d = {}
        for a, p in s.t.items():
            for b, q in o.t.items():
                out, rest = _sqfree(a * b)
                d[rest] = d.get(rest, 0) + p * q * out
        return S(d)
    __rmul__ = __mul__

    def __truediv__(s, o):
        if isinstance(o, C):
            return NotImplemented
        o = o if isinstance(o, S) else S(o)
        return s * o.inv()

    def __rtruediv__(s, o):
        return S(o) * s.inv()

    def inv(s):
        # multiply by conjugates until rational
        num, den = S(1), s
        for _ in range(8):
            if set(den.t) <= {1}:
                return num * S(1 / den.t[1])
            d = max(k for k in den.t if k != 1)
            conj = S({k: (-q if _has(k, d) else q) for k, q in den.t.items()})
            # flip the sign of every term containing the prime factor set of d
            num, den = num * conj, den * conj
        raise ValueError('cannot invert')

    def __eq__(s, o):
        o = o if isinstance(o, S) else S(o)
        return (s - o).t == {}

    def __hash__(s):
        return hash(tuple(sorted(s.t.items())))

    def f(s):
        return sum(float(q) * d ** 0.5 for d, q in s.t.items())

    def __gt__(s, o):
        x = (s - o).f()
        assert abs(x) > 1e-9
        return x > 0

    def __lt__(s, o):
        return (o if isinstance(o, S) else S(o)) > s

    def __repr__(s):
        return ' + '.join(f'{q}*sqrt({d})' for d, q in sorted(s.t.items())) or '0'


def _primes(n):
    p, f = set(), 2
    while f * f <= n:
        while n % f == 0:
            p.add(f)
            n //= f
        f += 1
    if n > 1:
        p.add(n)
    return p


def _has(k, d):
    # term sqrt(k) changes sign under sqrt(p) -> -sqrt(p) for the largest prime p of d
    p = max(_primes(d))
    return p in _primes(k)


class C:
    """Exact complex number re + i*im with re, im of type S."""
    def __init__(s, re=0, im=0):
        s.re = re if isinstance(re, S) else S(re)
        s.im = im if isinstance(im, S) else S(im)

    def __add__(s, o):
        o = cx(o)
        return C(s.re + o.re, s.im + o.im)
    __radd__ = __add__

    def __neg__(s):
        return C(-s.re, -s.im)

    def __sub__(s, o):
        return s + (-cx(o))

    def __rsub__(s, o):
        return cx(o) - s

    def __mul__(s, o):
        o = cx(o)
        return C(s.re * o.re - s.im * o.im, s.re * o.im + s.im * o.re)
    __rmul__ = __mul__

    def conj(s):
        return C(s.re, -s.im)

    def n2(s):          # |z|^2, exact
        return s.re * s.re + s.im * s.im

    def __truediv__(s, o):
        o = cx(o)
        q = o.n2()
        p = s * o.conj()
        return C(p.re / q, p.im / q)

    def __rtruediv__(s, o):
        return cx(o) / s

    def __pow__(s, n):
        r = C(1)
        for _ in range(n):
            r = r * s
        return r

    def __eq__(s, o):
        o = cx(o)
        return s.re == o.re and s.im == o.im

    def __hash__(s):
        return hash((s.re, s.im))

    def c(s):
        return complex(s.re.f(), s.im.f())

    def __repr__(s):
        return f'({s.re}) + i({s.im})'


def cx(o):
    return o if isinstance(o, C) else C(o)


I_ = C(0, 1)
r2, r3, r6 = S.sqrt(2), S.sqrt(3), S.sqrt(6)


def cis(k, n=12):
    """exact e^{i k pi / 12} (n = 12 only)."""
    assert n == 12
    k %= 24
    base = {0: (S(1), S(0)), 1: ((r6 + r2) / 4, (r6 - r2) / 4), 2: (r3 / 2, S(Fr(1, 2))),
            3: (r2 / 2, r2 / 2), 4: (S(Fr(1, 2)), r3 / 2), 5: ((r6 - r2) / 4, (r6 + r2) / 4)}
    q, rr = divmod(k, 6)
    c, s_ = base[rr]
    z = C(c, s_)
    for _ in range(q):
        z = z * I_
    return z


def is_real(z):
    return z.im == 0


def is_imag(z):
    return z.re == 0


def arg_is(z, k):
    """arg z = k*pi/12 [2pi]: z / cis(k) is a positive real."""
    w = z * cis(-k)
    return w.im == 0 and w.re > 0


n_ok = 0


def check(cond, msg):
    global n_ok
    if not cond:
        raise SystemExit('FAIL: ' + msg)
    n_ok += 1


i = I_


def roots2(a, b, c, droot):
    check(droot * droot == b * b - 4 * a * c, 'delta square root')
    return {(-b + droot) / (2 * a), (-b - droot) / (2 * a)}


# ---------------- B1: SE 2026 principale ex 3
check(C(r3, -1) ** 2 == C(2, -2 * r3), 'B1 (sqrt3-i)^2')
rts = roots2(C(1), -C(3 * r3, 1), C(6, 2 * r3), C(r3, -1))
check(rts == {C(2 * r3), C(r3, 1)}, 'B1 roots')
a, b, c, d = C(r3, 1), C(0, 2), C(2 * r3), (1 + r3) * C(1, 1)
check((b + c) / 2 == a, 'B1 A midpoint of [BC]')
check(a == 2 * cis(2), 'B1 a = 2e^(i pi/6)')
check(d - a == C(1, r3) and (d - a).n2() == 4, 'B1 D on zeta')
check(b - c == 2 * i * (d - a), 'B1 b - c = 2i(d - a)')
check(d - a == 2 * cis(4) and (d.im > a.im), 'B1 D above A')
# 4a: z zbar = a zbar + abar z for points of zeta; 4b: r = 4cos(theta - pi/6)
for k in range(24):
    z = a + 2 * cis(k)
    check(z * z.conj() == a * z.conj() + a.conj() * z, 'B1 4a')
    if z != 0:
        # r^2 = 16 cos^2: check r = 4cos(theta - pi/6) via z = 4cos(theta-pi/6) e^(i theta): z = 2 e^(i pi/6)(1 + e^(i(2theta - pi/3)))... direct:
        # z * e^{-i pi/6} has real part = r cos(theta - pi/6) = r^2/4  (as r = 4 cos)
        w = z * cis(-2)
        check(4 * w.re == z.n2(), 'B1 4b (4 r cos(theta-pi/6) = r^2)')
check(d == (r2 + r6) * cis(3), 'B1 d = (sqrt2+sqrt6) e^(i pi/4)')
check(4 * C(cis(1).re) == C(r2 + r6), 'B1 4cos(pi/12) = sqrt2 + sqrt6')
h = (r2 + r6) * cis(1)
check((h - a).n2() == 4 and h.n2() == d.n2() and h != d, 'B1 H: arg pi/12, on zeta and on circle(O, OD)')
# the only two points of zeta with |z| = |d| are D and H
cands = [(r2 + r6) * cis(k) for k in range(24)]
check([z for z in cands if (z - a).n2() == 4] in ([d, h], [h, d]), 'B1 exactly D and H among k pi/12')

# ---------------- B2: SE 2023 principale ex 2
check(C(1, -3 * r3) ** 2 + 32 == C(6, -6 * r3) and C(3, -r3) ** 2 == C(6, -6 * r3), 'B2 delta')
rts = roots2(C(1), C(1, -3 * r3), C(-8), C(3, -r3))
a = C(1, r3)
check(rts == {a, C(-2, 2 * r3)}, 'B2 roots')
check(a == 2 * cis(4) and 1 / a == Fr(1, 2) * cis(-4) and a * a == 4 * cis(8) and a * a == C(-2, 2 * r3), 'B2 forms')
check(1 / a == C(Fr(1, 4), -r3 / 4), 'B2 B(1/4, -sqrt3/4)')
for bb in [Fr(1, 2), Fr(-3), Fr(2), r3, Fr(-1, 5)]:
    z = C(1, bb)
    check(z * z - z == z * C(0, bb) and is_imag((z * z - z) / z) and (z * z - z) != 0, 'B2 (MN) perp (OM)')
    check((z * z).im == 2 * z.im, 'B2 Im(z^2) = 2 Im z')
    P, Pp = 1 / z, z.conj()
    check(P == Pp / z.n2(), 'B2 1/z = zbar/|z|^2')
    check(P != C(1), 'B2 P != I')
    check((P - Fr(1, 2)).n2() == Fr(1, 4), 'B2 P on circle of diameter [OI]')
    check((2 - z).n2() == z.n2(), 'B2 |2 - z| = |z|')

# ---------------- B3: ST 2025 controle ex 2   (theta in ]0, pi[, theta = j pi/6 so theta/2 = j pi/12)
for j in range(1, 6):
    th = 2 * j          # theta = th * pi/12
    e = cis(-th)
    check((C(1) + e - 1) ** 2 == e * e and (C(1) - e - 1) ** 2 == e * e, 'B3 roots')
    for z in (C(1) + e, C(1) - e):
        check(z * z - 2 * z + 1 - cis(-2 * th) == 0, 'B3 roots satisfy (E_theta)')
    zM, zN = C(1) + e, C(1) - e
    check((zM + zN) / 2 == C(1) and (zM - 1).n2() == 1 and (zN - 1).n2() == 1, 'B3 A midpoint, AM = AN = 1')
    check(zM != 0 and zN != 0 and is_imag(zM / zN), 'B3 OMN right at O')
    zMp = C(1, r3) * zM
    check(zMp.n2() == 4 * zM.n2() and (zMp - zM).n2() == 3 * zM.n2(), 'B3 OM\' = 2OM, MM\' = sqrt3 OM')
    check(zM.n2() + (zMp - zM).n2() == zMp.n2(), 'B3 Pythagore')
    cos_half = cis(j).re
    check(zM == 2 * cos_half * cis(-j), 'B3 zM = 2cos(theta/2) e^(-i theta/2)')
    check(cos_half > 0, 'B3 cos(theta/2) > 0')
    area2 = zM.n2() * (zMp - zM).n2() / 4     # (1/2 OM MM')^2
    A_formula = 2 * r3 * cos_half * cos_half
    check(area2 == A_formula * A_formula, 'B3 area = 2sqrt3 cos^2(theta/2)')
    check((A_formula == r3 / 2) == (th == 8), 'B3 area = sqrt3/2 iff theta = 2pi/3')

# ---------------- B4: ST 2023 principale ex 1
E = lambda z: z * z - 2 * C(1, 1) * z - C(0, 4)
for z in [C(0), C(1, 2), C(Fr(1, 3), -1)]:
    check(E(z) == (z - C(1, 1)) ** 2 - C(0, 6), 'B4 (E) <=> [z-(1+i)]^2 = 6i')
check((r3 * C(1, 1)) ** 2 == C(0, 6), 'B4 [sqrt3(1+i)]^2 = 6i')
zB, zC = (1 + r3) * C(1, 1), (1 - r3) * C(1, 1)
check(E(zB) == 0 and E(zC) == 0, 'B4 roots of (E)')
Ep = lambda z: z ** 3 - C(2, 4) * z * z - 4 * z - 8
check(Ep(C(0, 2)) == 0, 'B4 2i root of (E\')')
for z in [C(0), C(1, 2), C(Fr(1, 3), -1), C(5)]:
    check(Ep(z) == (z - C(0, 2)) * E(z), 'B4 factorisation')
zA, zD = C(0, 2), C(2)
check((zB - zA).n2() == 8 and (zC - zA).n2() == 8 and (zD - zA).n2() == 8, 'B4 AB = AC = AD = 2sqrt2')
check(arg_is(zB, 3) and arg_is(zC, 15), 'B4 arguments pi/4, 5pi/4')
check((zA + zD) / 2 == (zB + zC) / 2 == C(1, 1), 'B4 same midpoint')
check((zB - zC).n2() == 24, 'B4 BC = 2sqrt6')
check((zD - zA).n2() * (zB - zC).n2() == 4 * 48, 'B4 area = 4sqrt3 (AD*BC/2)^2 = 48')

# ---------------- B5: SI 2025 principale ex 1
check(C(3, -3) ** 2 == C(0, -18), 'B5 (3-3i)^2')
rts = roots2(C(1), -5 * C(1, 1), C(0, 17), C(3, -3))
check(rts == {C(4, 1), C(1, 4)}, 'B5 roots')
zA, zB, zC, zH = C(0, 1), C(1, 4), C(4, 1), C(1, 2)
check(zB.re == zH.re and zA.im == zC.im, 'B5 (BH): x = 1, (AC): y = 1')
zJ = C(1, 1)
check((zH - zA) * (zC - zB).conj() == C(0, 6), 'B5 product 6i')
check(is_imag((zH - zB) * (zC - zA).conj()), 'B5 (BH) perp (AC)')
S_ = (zC - zA).n2() * (zJ - zB).n2()      # (AC*BJ)^2 = 144 -> S = 6
check(S_ == 144, 'B5 S = 6')
check((zB - zA).n2() == 10, 'B5 AB = sqrt10')
CK2 = Fr(144, 10)                          # CK = 2S/AB = 12/sqrt10
check(CK2 == Fr(36, 25) * 10, 'B5 CK = (6/5) sqrt10')
check(zH - zC == C(-3, 1) and (zH - zC).n2() == 10, 'B5 CH = sqrt10')
zK = zC + Fr(6, 5) * (zH - zC)
check(zK == C(Fr(2, 5), Fr(11, 5)), 'B5 zK')
check(is_real((zK - zA) / (zB - zA)), 'B5 K on (AB)')
check(is_imag((zK - zC) * (zB - zA).conj()), 'B5 (CK) perp (AB)')
check((zK - zC).n2() == CK2, 'B5 CK value')

# ---------------- B6: Maths 2024 principale ex 1
a2, b2, c2 = C(2 * r3), -C(7, -r3), C(2 * r3, -2)
P = lambda z: a2 * z * z + b2 * z + c2
z1 = C(2 / r3)
check(P(z1) == 0, 'B6 2/sqrt3 root')
z2 = c2 / a2 / z1
check(z2 == cis(-2) and P(z2) == 0, 'B6 other root e^(-i pi/6)')
for k in range(-11, 12, 2):          # theta = k pi/12, odd k so theta/2 = k pi/24 is not needed; use even below
    pass
for j in range(-5, 6):
    if j == 0:
        continue
    th = 2 * j                         # theta = j pi/6 in ]-pi, pi[ \ {0}
    zP, zQ = cis(th), cis(th - 2)
    zM, zN = (2 / r3) * cis(th), C(2 / r3)
    check(is_real((zM - zQ) / (zQ) * C(0, 1)) or is_imag((zM - zQ) / zQ), 'B6 (QM) perp (OQ): M on tangent at Q')
    check(is_real(zM / zP) and (zM / zP).re > 0, 'B6 M on [OP)')
    check(zM != zN, 'B6 M != N')
    s_half = cis(j).im
    check(zM - zN == (4 / r3) * s_half * cis(j + 6), 'B6 3a')
    check(zM - zQ == (1 / r3) * cis(th + 4), 'B6 3b')
    right = is_imag((zQ - zM) / (zN - zM))
    check(right == (th == -8), 'B6 3c right at M iff theta = -2pi/3')

print(f'all {n_ok} checks passed')
