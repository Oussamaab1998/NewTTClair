"""Checks every claim of BAC_TRANSFORMATIONS.md (our corrigés of bac Maths 2019 C Ex1, 2025 C Ex3, 2025 P Ex1)
on the figure of each exercise, in exact complex coordinates over Q(sqrt3). Run: python3 -I check_bac_transformations.py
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


# ---- plane maps
class Map:
    def __init__(s, a, b, ind=False):
        s.a, s.b, s.ind = cx(a), cx(b), ind

    def __call__(s, z):
        z = cx(z)
        return s.a * (z.conj() if s.ind else z) + s.b

    def __mul__(s, o):            # s o o  (o first)
        a = s.a * (o.a.conj() if s.ind else o.a)
        b = s.a * (o.b.conj() if s.ind else o.b) + s.b
        return Map(a, b, s.ind != o.ind)

    def __eq__(s, o):
        return s.ind == o.ind and s.a == o.a and s.b == o.b

    def fixed(s):
        assert not s.ind and s.a != 1
        return s.b / (1 - s.a)


def refl(P, Q):
    P, Q = cx(P), cx(Q)
    d = Q - P
    a = d * d / d.n2()
    return Map(a, P - a * P.conj(), True)


def rot(O, k):            # angle k*pi/12
    O = cx(O)
    return Map(cis(k), O - cis(k) * O)


def trans(u):
    return Map(1, u)


def homo(O, r):
    O = cx(O)
    return Map(r, O - r * O)


def central(O):
    return homo(O, -1)


ID = Map(1, 0)
n_ok = 0


def check(cond, msg):
    global n_ok
    if not cond:
        raise SystemExit('FAIL: ' + msg)
    n_ok += 1


i = I_


def inter(P1, P2, Q1, Q2):
    """intersection of lines (P1P2), (Q1Q2) (not parallel)."""
    d1, d2 = P2 - P1, Q2 - Q1
    # P1 + t d1 = Q1 + s d2 ; cross products
    cross = lambda u, v: u.re * v.im - u.im * v.re
    den = cross(d1, d2)
    assert den != 0
    t = cross(Q1 - P1, d2) / den
    return P1 + C(t) * d1


def collinear(P, Q, R):
    return is_real((R - P) / (Q - P))


# ---------------- B7: 2019 C Ex1; ABC right at A, two shapes of triangle
for (A, B, Cc) in [(C(0), C(2), C(0, 1)), (C(0), C(1), C(0, 3)), (C(1, 1), C(1, 3), C(-2, 1))]:
    K = (A + B) / 2
    Delta = refl(K, K + (Cc - A))           # mediatrix of [AB] (parallel to (AC))
    check(trans(Cc - B) * Delta == trans(Cc - A) * refl(A, Cc), 'B7 Q1 true')
    check(trans(A - B) * Delta == refl(A, Cc), 'B7 Q1 t_BA o S_Delta = S_(AC)')
    check(refl(A, B) * homo(A, 2) * refl(A, Cc) == homo(A, -2), 'B7 Q2 true')
    for f in (ID, refl(A, B)):
        finv = f            # both are involutions
        m = finv * Delta * f
        check(m == Delta, 'B7 Q3 gives S_Delta (a reflection): false')

# ---------------- B8: 2025 C Ex3, A = 0, B = i, C = -1
A, B, Cc = C(0), C(0, 1), C(-1)
check(arg_is((Cc - A) / (B - A), 6), 'B8 (AB, AC) = pi/2')
D = 2 * B - A
E = B + cis(-4) * (D - B)                  # (BE, BD) = pi/3, triangle BED direct
check(arg_is((D - B) / (E - B), 4) and (E - B).n2() == (D - B).n2() == (D - E).n2(), 'B8 BED equilateral direct')
check((Cc - A).n2() == (D - E).n2(), 'B8 AC = ED')
check(arg_is((D - E) / (Cc - A), -2), 'B8 angle (AC, ED) = -pi/6')
fa = cis(-2)
f = Map(fa, E - fa * A)                    # rotation angle -pi/6 with f(A) = E
check(f(A) == E and f(Cc) == D, 'B8 f(A) = E, f(C) = D')
I = (A + E) / 2
F = inter(B, I, A, Cc)
check(is_imag((E - D) / (A - E) * C(1)) or is_imag((D - E) * (A - E).conj()), 'B8 AED right at E')
check((F - A).n2() == (F - E).n2() == (E - A).n2(), 'B8 AEF equilateral')
check(F.re > 0 and Cc.re < 0 and F.im == 0, 'B8 F on the half-line opposite to [AC)')
check((D - A).n2() == 4 * (Cc - A).n2(), 'B8 tan(ACD) = AD/AC = 2')
check(not is_real((E - A) / (D - Cc)), 'B8 (AE) not parallel to (CD)')
L = 2 * F - A
check((E - F).n2() == (A - F).n2(), 'B8 E on zeta (FE = FA = FL)')
# O on ray [IF) and on zeta: O = F + rho * (F - I) with |O - F|^2 = |A - F|^2
u = F - I
# |rho u|^2 = |A-F|^2 -> rho^2 = n2(A-F)/n2(u); here rho is rational times sqrt: compute rho^2 and check a candidate
rho2 = (A - F).n2() / u.n2()
check(rho2 == Fr(4, 3), 'B8 rho^2 = 4/3')
rho = 2 / r3
O = F + C(rho) * u
check((O - F).n2() == (A - F).n2() and rho > 0, 'B8 O on zeta, beyond F on [IF)')
check(f(O) == O, 'B8 O is the centre of f')
check((O - A).n2() == (O - E).n2() and arg_is((E - O) / (A - O), -2), 'B8 OA = OE, (OA, OE) = -pi/6')
g = f * refl(A, Cc)
check(g(A) == E and g(Cc) == D, 'B8 g(A) = E, g(C) = D')
J = (Cc + D) / 2
check(g.ind and g * g != ID, 'B8 g antidisplacement, not a reflection')
gg = g * g
check(gg.a == 1 and gg.b != 0, 'B8 g o g translation (glide)')
check(collinear(I, J, g(I)) and collinear(I, J, g(J)), 'B8 axis (IJ) invariant')
check(g == trans((gg.b) / 2) * refl(I, J), 'B8 g = t_u o S_(IJ)')
check(is_real((gg.b) / (J - I)), 'B8 vector parallel to (IJ)')
H = inter(I, J, A, Cc)
K = inter(I, J, E, D)
check(g(H) == K, 'B8 g(H) = K')
check(f(H) == K and (O - H).n2() == (O - K).n2(), 'B8 OH = OK')

# ---------------- B9: 2025 P Ex1, A = 0, D = 2i, B = sqrt3 + i
A, D, B = C(0), C(0, 2), C(r3, 1)
Cc = B + D - A
O = (A + Cc) / 2
check((B - A).n2() == (D - A).n2() == (B - D).n2(), 'B9 ABD equilateral (rhombus)')
check(arg_is((B - D) / (A - D), 4), 'B9 (DA, DB) = pi/3')
E = A + cis(6) * (O - A)                    # AOE right isosceles at A, direct
check((E - A).n2() == (O - A).n2() and is_imag((E - A) / (O - A)), 'B9 AOE right isosceles at A')
check(E.re < 0, 'B9 E on the left')
I = inter(A, D, O, E)
fa = (A - Cc) / (D - B)
f = Map(fa, Cc - fa * B)
check(f(B) == Cc and f(D) == A, 'B9 f')
check(f(O) == O, 'B9 f(O) = O')
check(fa == C(0, r3), 'B9 angle pi/2, ratio sqrt3')
check(f * f == homo(O, -3), 'B9 f o f = h(O, -3)')
F = f(A)
check(F == 2 * B - D, 'B9 F symmetric of D wrt B')
g = refl(A, F) * f
check(g.ind and g.a.n2() == 3, 'B9 g indirect ratio sqrt3')
check(g(D) == A and g(A) == F, 'B9 g(D) = A, g(A) = F')
Om = 2 * D - B
check(g(Om) == Om and g * g == homo(Om, 3), 'B9 centre Omega = S_D(B), g o g = h(Omega, 3)')
# 4a: (OI) bisector of (O Omega, OA): angles of OI with both equal
w1, w2, wi = Om - O, A - O, I - O
check(is_real((wi * wi) / (w1 * w2)) and ((wi * wi) / (w1 * w2)).re > 0, 'B9 (OI) internal bisector of (O Omega, OA)')
check((Om - D).n2() == (A - D).n2(), 'B9 D Omega A isosceles at D')
w1, w2, wi = O - A, Om - A, I - A
check(is_real((wi * wi) / (w1 * w2)) and ((wi * wi) / (w1 * w2)).re > 0, 'B9 (AI) internal bisector of (AO, A Omega)')
# axis of g = (Omega I): a point M on it satisfies g(M) - Om = sqrt3 (M - Om)
M = I
check(g(M) - Om == r3 * (M - Om), 'B9 axis (Omega I)')
J = inter(Om, I, A, F)
check(g(I) == J and f(I) == J, 'B9 g(I) = J = f(I)')
check(is_imag((J - O) / (I - O)) and is_imag((J - A) / (I - A)), 'B9 right angles at O and A')
check(len({O, A, I, J}) == 4, 'B9 four distinct points')
ctr = (I + J) / 2
check((O - ctr).n2() == (A - ctr).n2() == (I - ctr).n2(), 'B9 O, I, A, J cocyclic')

print(f'all {n_ok} checks passed')
