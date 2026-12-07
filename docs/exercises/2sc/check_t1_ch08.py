"""Checks every claim in exercises T1 ch8 (2eme Sciences, homotheties).

Each figure of the exercises is placed in a coordinate system inside this script;
exact arithmetic with fractions and with numbers a + b*sqrt(7) (ex1) or a + b*sqrt(3) (ex2)."""
from fractions import Fraction as F
import math, random

random.seed(8)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1


def make_field(d):
    """Exact numbers a + b*sqrt(d), a and b rational, d not a perfect square."""
    class Q:
        __slots__ = ("a", "b")
        def __init__(self, a, b=0):
            self.a, self.b = F(a), F(b)
        @staticmethod
        def c(x):
            return x if isinstance(x, Q) else Q(x)
        def __add__(s, o): o = Q.c(o); return Q(s.a + o.a, s.b + o.b)
        __radd__ = __add__
        def __sub__(s, o): o = Q.c(o); return Q(s.a - o.a, s.b - o.b)
        def __rsub__(s, o): return Q.c(o) - s
        def __neg__(s): return Q(-s.a, -s.b)
        def __mul__(s, o): o = Q.c(o); return Q(s.a * o.a + d * s.b * o.b, s.a * o.b + s.b * o.a)
        __rmul__ = __mul__
        def __truediv__(s, o):
            o = Q.c(o); n = o.a * o.a - d * o.b * o.b
            p = s * Q(o.a, -o.b)
            return Q(p.a / n, p.b / n)
        def __rtruediv__(s, o): return Q.c(o) / s
        def __eq__(s, o): o = Q.c(o); return s.a == o.a and s.b == o.b
        def __hash__(s): return hash((s.a, s.b))
        def sign(s):
            a, b = s.a, s.b
            if b == 0: return (a > 0) - (a < 0)
            if a == 0: return (b > 0) - (b < 0)
            if (a > 0) == (b > 0): return 1 if a > 0 else -1
            return (1 if a > 0 else -1) if a * a > d * b * b else (1 if b > 0 else -1)
        def __lt__(s, o): return (s - o).sign() < 0
        def __gt__(s, o): return (s - o).sign() > 0
        def __float__(s): return float(s.a) + float(s.b) * d ** 0.5
    return Q

Q3, Q7 = make_field(3), make_field(7)

def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def add(P, u): return (P[0] + u[0], P[1] + u[1])
def mul(k, u): return (k * u[0], k * u[1])
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def det(u, v): return u[0] * v[1] - u[1] * v[0]
def n2(u): return dot(u, u)
def mid(P, Q): return ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)
def sym(I, M): return (2 * I[0] - M[0], 2 * I[1] - M[1])
def hom(I, k): return lambda M: add(I, mul(k, vec(I, M)))
def aligned(P, Q, R): return det(vec(P, Q), vec(P, R)) == 0
def rnd(): return F(random.randint(-30, 30), random.randint(1, 7))
def rpt(): return (rnd(), rnd())
def area(*pts):
    s = 0
    for i in range(len(pts)):
        s = s + det(pts[i], pts[(i + 1) % len(pts)])
    return s / 2
def inter(P1, u1, P2, u2):
    """intersection of the lines (P1, u1) and (P2, u2) (Cramer)."""
    dd = det(u1, u2)
    lam = det(vec(P1, P2), u2) / dd
    return add(P1, mul(lam, u1))
def circumcentre(A, B, C):
    # 2 (B - A).X = |B|^2 - |A|^2 ; 2 (C - A).X = |C|^2 - |A|^2
    a1, b1 = 2 * (B[0] - A[0]), 2 * (B[1] - A[1]); c1 = n2(B) - n2(A)
    a2, b2 = 2 * (C[0] - A[0]), 2 * (C[1] - A[1]); c2 = n2(C) - n2(A)
    dd = a1 * b2 - a2 * b1
    return ((c1 * b2 - c2 * b1) / dd, (a1 * c2 - a2 * c1) / dd)


def ex1(A, B, C, generic=True):
    E = add(A, mul(F(-1, 2), vec(A, B)))
    Fp = add(A, mul(F(-1, 2), vec(A, C)))
    h = hom(A, F(-1, 2))
    check(h(B) == E and h(C) == Fp, "1a: E = h(B), F = h(C), h = h(A, -1/2)")
    check(aligned(A, B, E) and dot(vec(A, E), vec(A, B)) < 0, "1a: E sur la demi-droite opposee a [AB)")
    check(4 * n2(vec(A, E)) == n2(vec(A, B)) and 4 * n2(vec(A, Fp)) == n2(vec(A, C)), "1a: AE = AB/2, AF = AC/2")
    check(vec(E, Fp) == mul(F(-1, 2), vec(B, C)), "1b: vec(EF) = -(1/2) vec(BC)")
    check(det(vec(E, Fp), vec(B, C)) == 0 and 4 * n2(vec(E, Fp)) == n2(vec(B, C)), "1b: (EF) // (BC), EF = BC/2")
    check(area(A, E, Fp) * 4 == area(A, B, C), "1c: aire(AEF) = aire(ABC)/4")
    # 2. f(M) = barycentre de (A, 3) et (M, -2)
    f = hom(A, F(-2))
    for _ in range(3):
        M = rpt()
        Mp = f(M)
        bary = add(mul(3, vec(Mp, A)), mul(-2, vec(Mp, M)))
        check(bary == (0, 0), "2a: 3 vec(M'A) - 2 vec(M'M) = 0 pour M' = h(A,-2)(M)")
    check(f(A) == A, "2a: f(A) = A")
    check(f(E) == B and f(Fp) == C, "2b: f(E) = B, f(F) = C")
    # 3. g homothetie de rapport 1/2 qui envoie B sur F
    Om = sym(Fp, B)
    g = hom(Om, F(1, 2))
    check(g(B) == Fp, "3a: Omega = symetrique de B par rapport a F convient")
    check(mul(2, vec(Om, Fp)) == vec(Om, B), "3a: vec(Omega F) = (1/2) vec(Omega B)")
    check(add(mul(2, vec(Om, Fp)), mul(-1, vec(Om, B))) == (0, 0), "3a: Omega barycentre de (F,2), (B,-1)")
    check(mid(Om, B) == Fp, "3a: F milieu de [Omega B]")
    check(vec(Fp, E) == mul(F(1, 2), vec(B, C)), "3b: vec(FE) = (1/2) vec(BC)")
    check(g(C) == E, "3b: g(C) = E")
    X = inter(B, vec(B, Fp), C, vec(C, E))
    check(X == Om, "3b: (BF) et (CE) secantes en Omega")
    check(not aligned(B, C, E), "3b: (BF) et (CE) distinctes")
    Ap = mid(B, C)
    App = mid(E, Fp)
    check(g(Ap) == App and h(Ap) == App, "3c: g(A') = A'' et h(A') = A''")
    check(not (Ap == App) and aligned(Om, Ap, App) and aligned(A, Ap, App), "3c: Omega, A, A', A'' alignes")
    check(aligned(A, Ap, Om), "3c: Omega sur la mediane (AA')")
    check(vec(A, Om) == mul(-2, vec(A, Ap)), "3d: vec(A Omega) = -2 vec(AA')")
    check(f(Ap) == Om, "3d: Omega = f(A')")
    check(sym(E, C) == Om, "3: Omega est aussi le symetrique de C par rapport a E")
    # 4. cercles circonscrits
    O = circumcentre(A, B, C)
    R2 = n2(vec(O, A))
    check(n2(vec(O, B)) == R2 and n2(vec(O, C)) == R2, "4: O centre du cercle circonscrit")
    Op = h(O)
    check(n2(vec(Op, A)) * 4 == R2 and n2(vec(Op, E)) * 4 == R2 and n2(vec(Op, Fp)) * 4 == R2,
          "4a: h(O) equidistant de A, E, F a la distance R/2")
    check(circumcentre(A, E, Fp) == Op, "4a: h(O) est le centre du cercle circonscrit a AEF")
    check(aligned(O, A, Op) and dot(vec(A, O), vec(A, Op)) < 0, "4b: O, A, O' alignes, A entre O et O'")
    check(n2(vec(O, Op)) * 4 == 9 * R2, "4b: OO' = 3R/2 = R + R/2")
    # common points: they satisfy n2(X - O) - R^2 = n2(X - O') - R^2/4, a line L (normal vec(OO'))
    rad = lambda X: n2(vec(O, X)) - R2 - (n2(vec(Op, X)) - R2 / 4)
    nrm = vec(O, Op); w = (-nrm[1], nrm[0])
    check(rad(A) == 0, "4b: A est sur la droite L des points communs possibles")
    for _ in range(3):
        s = rnd()
        X = add(A, mul(s, w))
        check(rad(X) == 0, "4b: L est la perpendiculaire a (OO') en A")
        check(n2(vec(O, X)) - R2 == s * s * n2(w), "4b: sur L, OX^2 = R^2 + s^2 |w|^2")
        check((n2(vec(O, X)) == R2) == (s == 0), "4b: A est le seul point commun aux deux cercles")
    check(dot(vec(A, O), w) == 0 and dot(vec(A, Op), w) == 0, "4b: L perpendiculaire aux rayons [OA] et [O'A] : tangente commune")
    # random points of C go to points of C'
    return E, Fp


done = 0
while done < 150:
    A, B, C = rpt(), rpt(), rpt()
    if det(vec(A, B), vec(A, C)) == 0:
        continue
    done += 1
    ex1(A, B, C)

# the numerical triangle AB = 6, AC = 4, BC = 5 : A(0,0), B(6,0), C(9/4, 5sqrt7/4)
x = F(36 - 25 + 16, 12)
check(x == F(9, 4) and 16 - x * x == F(175, 16), "C : x = 9/4, y^2 = 175/16")
A, B, C = (Q7(0), Q7(0)), (Q7(6), Q7(0)), (Q7(F(9, 4)), Q7(0, F(5, 4)))
check(n2(vec(A, B)) == 36 and n2(vec(A, C)) == 16 and n2(vec(B, C)) == 25, "AB = 6, AC = 4, BC = 5")
E, Fp = ex1(A, B, C)
check(n2(vec(A, E)) == 9 and n2(vec(A, Fp)) == 4 and n2(vec(E, Fp)) == F(25, 4), "AE = 3, AF = 2, EF = 5/2")
def rsqrt(q):  # exact square root of a rational square, given as a + 0*sqrt7
    q = Q7.c(q); assert q.b == 0
    r = F(math.isqrt(q.a.numerator), math.isqrt(q.a.denominator))
    assert r * r == q.a
    return r
pAEF = rsqrt(n2(vec(A, E))) + rsqrt(n2(vec(A, Fp))) + rsqrt(n2(vec(E, Fp)))
pABC = rsqrt(n2(vec(A, B))) + rsqrt(n2(vec(A, C))) + rsqrt(n2(vec(B, C)))
check(pAEF == F(15, 2) and pABC == 15 and 2 * pAEF == pABC, "1c: perimetre de AEF = 7.5, moitie de 15")
O = circumcentre(A, B, C)
R2 = n2(vec(O, A))
check(R2 == F(64, 7), "info: R^2 = 64/7 pour ce triangle")

# ---------- Ex2 (A5) : base, D = h(A, 3/2)(B)
for _ in range(150):
    A, B, C = rpt(), rpt(), rpt()
    if det(vec(A, B), vec(A, C)) == 0:
        continue
    h = hom(A, F(3, 2))
    D, E, I = h(B), h(C), mid(B, C)
    check(vec(A, D) == mul(F(3, 2), vec(A, B)), "1a D = h(B)")
    check(vec(D, E) == mul(F(3, 2), vec(B, C)) and 4 * n2(vec(D, E)) == 9 * n2(vec(B, C)), "1b DE = 3/2 BC, parallel")
    for s in (F(-1), F(1, 3), F(2)):
        P = add(B, mul(s, vec(B, C)))
        check(aligned(D, E, h(P)), "2a h((BC)) = (DE)")
    J = h(I)
    check(J == mid(D, E) and aligned(A, I, J), "2b J midpoint of [DE], A, I, J aligned")
    check(hom(I, -1)(B) == C and sym(I, B) == C, "3 h' = h(I, -1)")
    check(area(A, D, E) == F(9, 4) * area(A, B, C), "4 aire ADE = 9/4 aire ABC")

# ---------- Ex3 (A5) : devoir, AB = 4, G = bary{(A,2),(B,3)}, f : MM' = 2MA + 3MB
A, B = (F(0), F(0)), (F(4), F(0))
O = mid(A, B)
G = add(A, mul(F(3, 5), vec(A, B)))
check(add(mul(2, vec(G, A)), mul(3, vec(G, B))) == (0, 0) and G == (F(12, 5), 0), "1a AG = 12/5")
def f_ex3(M):
    return add(M, add(mul(2, vec(M, A)), mul(3, vec(M, B))))
for _ in range(300):
    M = rpt()
    check(add(mul(2, vec(M, A)), mul(3, vec(M, B))) == mul(5, vec(M, G)), "1b reduction")
    check(vec(G, f_ex3(M)) == mul(-4, vec(G, M)) and f_ex3(M) == hom(G, -4)(M), "2a f = h(G, -4)")
A1, B1 = f_ex3(A), f_ex3(B)
check(A1 == (12, 0) and B1 == (-4, 0), "2b A'(12), B'(-4)")
check(n2(vec(A, A1)) == 144 and n2(vec(B, B1)) == 64 and n2(vec(A1, B1)) == 256, "2b AA' = 12, BB' = 8, A'B' = 16")
pts_c = [(F(3, 5), F(4, 5)), (F(-1), F(0)), (F(0), F(1)), (F(-5, 13), F(12, 13)), (F(8, 17), F(-15, 17))]
for p in pts_c:
    M = add(A, p)
    check(n2(vec(A, M)) == 1 and n2(vec(A1, f_ex3(M))) == 16, "3 image of C(A, 1) is circle (A', 4)")
O1 = add(A, mul(3, vec(A, O)))
check(O1 == (6, 0) and n2(vec(A, O1)) == 36, "4b centre O', AO' = 6")
for p in pts_c:
    M = add(O, mul(2, p))
    check(n2(vec(O, M)) == 4, "M on Gamma")
    N = add(A, mul(3, vec(A, M)))
    check(N == hom(A, 3)(M) and n2(vec(O1, N)) == 36, "4 N on circle (O', 6)")
check(n2(vec(O1, A)) == 36 and n2(vec(O1, add(A, mul(3, vec(A, B))))) == 36, "4b passes through A and B1")

print(f"all {ok} checks passed")
