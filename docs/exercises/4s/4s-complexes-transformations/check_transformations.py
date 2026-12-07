"""Checks every composition and value of TRANSFORMATIONS.md, with exact complex forms z -> az + b or z -> a*conj(z) + b
over Q(sqrt2, sqrt3). Run: python3 -I check_transformations.py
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
# ---------------- Exercice 1: square A=0, B=1, C=1+i, D=i
A, B, Cc, D = C(0), C(1), C(1, 1), C(0, 1)
O = (A + Cc) / 2
I, J = (A + B) / 2, (D + Cc) / 2
check(refl(A, Cc) * refl(B, D) == central(O), 'Ex1 Q1 S_O')
check(refl(A, B) * refl(D, Cc) == trans(2 * (A - D)), 'Ex1 Q2 t_2DA')
check(refl(A, B) * refl(D, Cc) != trans(A - D) and refl(A, B) * refl(D, Cc) != trans(2 * (D - A)), 'Ex1 Q2 other answers wrong')
check(refl(A, B) * refl(A, Cc) == rot(A, -6), 'Ex1 Q3 R(A,-pi/2)')
check(refl(I, J) * refl(A, D) == trans(B - A), 'Ex1 Q4 t_AB')
check(rot(O, 6) * refl(A, Cc) == refl(I, J), 'Ex1 Q5 S_(IJ)')
check(rot(O, 6) == refl(I, J) * refl(A, Cc), 'Ex1 Q5 decomposition')
sq = {A, B, Cc, D}
cands = [ID, refl(A, Cc), refl(B, D), refl(I, J), rot(O, 6), rot(O, 12), rot(O, 18), refl((A + D) / 2, (B + Cc) / 2)]
fixA = [m for m in cands if {m(p) for p in sq} == sq and m(A) == A]
check(fixA == [ID, refl(A, Cc)], 'Ex1 Q6 id and S_(AC)')

# ---------------- Exercice 2: equilateral B=0, C=2, A=1+i sqrt3
B, Cc, A = C(0), C(2), C(1, r3)
check(arg_is((Cc - A) / (B - A), 4), 'Ex2 (AB,AC) = pi/3')
G = (A + B + Cc) / 3
I, J, K = (B + Cc) / 2, (A + Cc) / 2, (A + B) / 2
tri = {A, B, Cc}
six = [ID, refl(A, I), refl(B, J), refl(Cc, K), rot(G, 8), rot(G, -8)]
for m in six:
    check({m(p) for p in tri} == tri and m(G) == G, 'Ex2 Q1 isometry preserves the triangle and G')
check(refl(Cc, K) * refl(A, I) == rot(G, 8), 'Ex2 Q1c S_(CK) o S_(AI) = R(G, 2pi/3)')
check(rot(G, 8)(A) == B and refl(Cc, K)(A) == B, 'Ex2 Q1c f(A) = B')
check(refl(B, J)(A) == Cc and rot(G, -8)(A) == Cc, 'Ex2 Q1d f(A) = C')
check(len(set((m.a, m.b, m.ind) for m in six)) == 6, 'Ex2 six distinct')
# any isometry preserving the triangle is determined by images of A, B (3*2 = 6 permutations) -> list complete
perms = {(m(A), m(B)) for m in six}
check(len(perms) == 6, 'Ex2 the six give the six permutations')
check(refl(A, I) * refl(B, Cc) == central(I), 'Ex2 Q2 S_(AI) o S_(BC) = S_I')
check(central(I)(A) not in tri and {refl(A, I)(p) for p in tri} == tri, 'Ex2 Q2 only S_(AI) keeps the triangle')
for m in (refl(A, I), central(I)):
    check(m(B) == Cc and m(Cc) == B, 'Ex2 Q2 swap B, C')
Delta = refl(Cc, Cc + i)
check(trans(Cc - B) * refl(A, I) == Delta, 'Ex2 Q3a t_BC o S_(AI) = S_Delta')
g = refl(B, Cc) * trans(Cc - B)
check(g == trans(Cc - B) * refl(B, Cc), 'Ex2 Q3b commute (reduced form)')
check(g * g == trans(2 * (Cc - B)), 'Ex2 Q3b g o g = t_2BC')

# ---------------- Exercice 3: square A=0, B=1, C=1+i, D=i
A, B, Cc, D = C(0), C(1), C(1, 1), C(0, 1)
O, I, J = (A + Cc) / 2, (A + B) / 2, (B + Cc) / 2
f = Map(i, 1)
check(f(A) == B and f(B) == Cc, 'Ex3 f(A) = B, f(B) = C')
check(f == rot(O, 6), 'Ex3 f = R(O, pi/2)')
check(f(Cc) == D and f(D) == A and f(I) == J, 'Ex3 images')
h = f * trans(B - A)
check(h.a == cis(6) and h(A) == Cc and h(D) == D and h == rot(D, 6), 'Ex3 h = R(D, pi/2)')
check(f * f == central(O), 'Ex3 f o f = S_O')

# ---------------- Exercice 4: rectangle A=0, B=2, C=2+i, D=i
A, B, Cc, D = C(0), C(2), C(2, 1), C(0, 1)
O, I, J = (A + Cc) / 2, (A + B) / 2, (D + Cc) / 2
g = Map(-1, C(2, 1), True)
check(g(A) == Cc and g(I) == J, 'Ex4 g(A) = C, g(I) = J')
check((I - A).n2() == (J - Cc).n2(), 'Ex4 AI = CJ')
check(g(B) == D, 'Ex4 g(B) = D')
check(g == central(O) * refl(A, B), 'Ex4 g = S_O o S_(AB)')
Delta = refl(O, O + 1)
check(central(O) == refl(I, J) * Delta, 'Ex4 S_O = S_(IJ) o S_Delta')
check(Delta * refl(A, B) == trans(D - A), 'Ex4 S_Delta o S_(AB) = t_AD')
check(g == refl(I, J) * trans(D - A) and g == trans(D - A) * refl(I, J), 'Ex4 glide axis (IJ), vector AD')
check(g * g == trans(2 * (D - A)), 'Ex4 g o g = t_2AD')
E = g(Cc)
check(E == 2 * D - A, 'Ex4 E symmetric of A wrt D')
for z in [C(x, y) for x in range(-2, 3) for y in range(-2, 3)]:
    check((g(z) == central(O)(z)) == (z.im == 0), 'Ex4 Q4 set = (AB)')

# ---------------- Exercice 5: A=0, B=2, C=i
A, B, Cc = C(0), C(2), C(0, 1)
S_ = Map(C(0, Fr(-1, 2)), C(0, 1))
check(S_(B) == A and S_(A) == Cc, 'Ex5 S(B) = A, S(A) = C')
check(S_.a.n2() == Fr(1, 4) and arg_is(S_.a, -6), 'Ex5 ratio 1/2, angle -pi/2')
check(arg_is((Cc - A) / (A - B), -6) and (Cc - A).n2() * 4 == (A - B).n2(), 'Ex5 (BA, AC) = -pi/2, AC/BA = 1/2')
H = C(Fr(2, 5), Fr(4, 5))
check(is_real((H - B) / (Cc - B)) and is_imag((H - A) / (Cc - B)), 'Ex5 H foot of the altitude')
check((A - H) / (B - H) == C(0, Fr(-1, 2)), 'Ex5 HA/HB = 1/2, (HB,HA) = -pi/2')
check(S_.fixed() == H and S_(H) == H, 'Ex5 centre H')
check(is_real((S_(B) - S_(A)) / (Cc - A)), 'Ex5 S((AB)) = (CA)')
check(is_real((S_(B) - S_(H)) / (A - H)), 'Ex5 S((BC)) = (HA)')
check(S_ * S_ == homo(H, Fr(-1, 4)), 'Ex5 S o S = h(H, -1/4)')
check(Cc - H == Fr(-1, 4) * (B - H), 'Ex5 HC = -1/4 HB')
check(H.re + 2 * H.im == 2, 'Ex5 H on (BC): x + 2y = 2')
# Q2a: tan(ABC) = AC/AB = 1/2 and HA/HB = 1/2
check((A - H).n2() * 4 == (B - H).n2(), 'Ex5 HA/HB = 1/2')

# ---------------- Exercice 6: square A=0, B=1, C=1+i, D=i
A, B, Cc, D = C(0), C(1), C(1, 1), C(0, 1)
O = (A + Cc) / 2
f = Map(C(Fr(1, 2), Fr(1, 2)), 0)
check(f(A) == A and f(B) == O, 'Ex6 f(A) = A, f(B) = O')
check(f.a.n2() == Fr(1, 2) and arg_is(f.a, 3), 'Ex6 ratio sqrt2/2, angle pi/4')
check(f(Cc) == D, 'Ex6 f(C) = D')
SBD = refl(B, D)
check(SBD == Map(C(0, -1), C(1, 1), True), 'Ex6 S_(BD): z\' = -i zbar + 1 + i')
g = SBD * f
check(g.ind and g.a.n2() == Fr(1, 2), 'Ex6 g indirect, ratio sqrt2/2')
check(g(A) == Cc and g(B) == O and g(Cc) == D, 'Ex6 images')
check(g == Map(-C(Fr(1, 2), Fr(1, 2)), C(1, 1), True), 'Ex6 complex form of g')
Om = 2 * D - A
check(Om == C(0, 2) and g(Om) == Om, 'Ex6 centre 2i')
check(g * g == homo(Om, Fr(1, 2)), 'Ex6 g o g = h(Omega, 1/2)')
# axis: for M on the axis, g(M) = Omega + (1/sqrt2)(M - Omega) with the same direction; the bisector of (OmegaA, OmegaC)
u1 = (A - Om)
u2 = (Cc - Om)
# direction of the bisector: unit(u1) + unit(u2); unit vectors: u1/2, u2/sqrt2
w = u1 * Fr(1, 2) + u2 * (1 / r2)
M = Om + w
check(is_real((g(M) - Om) / w) and (g(M) - Om) / w == C(1 / r2), 'Ex6 axis = bisector of (OmegaA, OmegaC)')

# Q3a/Q3c: g = h(Om, 1/sqrt2) o S_Delta = S_Delta o h with Delta = axis through Om
ax = refl(Om, M)
hh = homo(Om, 1 / r2)
check(g == hh * ax and g == ax * hh, 'Ex6 reduced form g = h o S_Delta, commuting')
Ap = ax(A)
check((Ap - Om).n2() == (A - Om).n2() and Cc - Om == (1 / r2) * (Ap - Om), 'Ex6 3c: C = h(A\'), A\' = S_Delta(A)')

print(f'all {n_ok} checks passed')
