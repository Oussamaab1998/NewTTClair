"""Checks every value of CONIQUES.md (exact fractions and sqrt3). Run: python3 -I check_coniques.py"""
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


# Part A: y^2 = 4x, p = 2
p = Fr(2)
F, Dx = (p / 2, Fr(0)), -p / 2
check(F == (1, 0) and Dx == -1, 'A1 focus, directrix')
# every point (t^2, 2t) of P: distance to F equals distance to D
for t in [Fr(k, 3) for k in range(-9, 10)]:
    x, y = t * t, 2 * t
    check((x - 1) ** 2 + y ** 2 == (x - Dx) ** 2, 'A1 focus-directrix property')
A = (Fr(4), Fr(4))
check(A[1] ** 2 == 4 * A[0], 'A2a A on P')
check((A[0] - 1) ** 2 + A[1] ** 2 == 25 and A[0] - Dx == 5, 'A2b AF = 5 = d(A, D)')
# tangent x - 2y + 4 = 0: through A, and meets P in a double point (y^2 = 4x, x = 2y - 4 -> y^2 - 8y + 16 = 0)
check(A[0] - 2 * A[1] + 4 == 0, 'A3a T through A')
check((-8) ** 2 - 4 * 16 == 0, 'A3a double intersection')
check(Fr(1, 2) == 1 / Fr(2), 'A3a slope 1/sqrt4 = 1/2')
check(2 * A[0] + A[1] - 12 == 0, 'A3b normal through A')
check(2 * 1 + 1 * (-2) == 0, 'A3b direction (2;1) of T is orthogonal to direction (1;-2) of N')
K, L = (Fr(-4), Fr(0)), (Fr(6), Fr(0))
check(K[0] - 2 * K[1] + 4 == 0 and 2 * L[0] + L[1] - 12 == 0, 'A4a K, L')
check(((K[0] + L[0]) / 2, (K[1] + L[1]) / 2) == F, 'A4b F midpoint')
check(abs(K[0] - 1) == 5 and abs(L[0] - 1) == 5, 'A4b FK = FL = 5')
# area: int_0^4 2 sqrt x dx = 4/3 * 4^(3/2) = 32/3 ; check primitive derivative numerically and the value exactly
check(Fr(4, 3) * 8 == Fr(32, 3), 'A5 area 32/3')
n = 200000
approx = sum(2 * ((k + 0.5) * 4 / n) ** 0.5 for k in range(n)) * 4 / n
check(abs(approx - 32 / 3) < 1e-6, 'A5 numeric integral')

# Part B: x^2 + 4y^2 - 2x - 3 = 0  <=> (x-1)^2/4 + y^2 = 1
for (x, y) in [(Fr(0), Fr(1, 2)), (Fr(3), Fr(0)), (Fr(5, 2), Fr(1, 3))]:
    check(x * x + 4 * y * y - 2 * x - 3 == 4 * ((x - 1) ** 2 / 4 + y * y - 1), 'B1 reduced equation')
a, b = 2, 1
c = S.sqrt(a * a - b * b)
check(c == r3, 'B1 c = sqrt3')
for (x, y) in [(-1, 0), (3, 0), (1, 1), (1, -1)]:
    check(x * x + 4 * y * y - 2 * x - 3 == 0, 'B1 vertices on E')
check(c / a == r3 / 2, 'B1 e = sqrt3/2')
check(S(a * a) / c == 4 * r3 / 3, 'B1 directrices 1 +- 4sqrt3/3')
# focal property: for points of E, MF1 + MF2 = 2a, checked through MF = e * d(M, directrix)
for (x, y) in [(S(3), S(0)), (S(1), S(1)), (S(2), r3 / 2), (S(0), r3 / 2)]:
    X = x - 1
    mf2_sq = (X - c) * (X - c) + y * y
    d = S(a * a) / c - X
    check(mf2_sq == (c / a) * (c / a) * d * d, 'B1 MF2 = e * d(M, directrix)')
Bx, By = S(2), r3 / 2
check(Bx * Bx + 4 * By * By - 2 * Bx - 3 == 0, 'B2a B on E')
# tangent x + 2sqrt3 y - 5 = 0 : through B, and touches E (double root)
check(Bx + 2 * r3 * By - 5 == 0, 'B2b tangent through B')
# substitute x = 5 - 2sqrt3 y: (4 - 2sqrt3 y)^2 + 4y^2 - 4 = 0 -> 16 y^2 - 16 sqrt3 y + 12 = 0, discriminant 0
check(S(16 * 16 * 3) - 4 * 16 * 12 == 0, 'B2b double root')
check((4 - 2 * r3 * By) * (4 - 2 * r3 * By) + 4 * By * By - 4 == 0, 'B2b root is B')

print(f'all {n_ok} checks passed')
