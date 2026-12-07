"""Checks every claim in the exercises of chapter 4 (1ere annee, vecteurs et translations).

Each figure is placed in a coordinate system inside this script (the exercises
themselves use no coordinates). Exact arithmetic with fractions; points of the
form (x, s) stand for (x, s*sqrt(7)) when sqrt(7) is needed."""
from fractions import Fraction as F
import math, random

random.seed(4)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1


def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def add(P, u): return (P[0] + u[0], P[1] + u[1])
def mul(k, u): return (k * u[0], k * u[1])
def det(u, v): return u[0] * v[1] - u[1] * v[0]
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def n2(u): return dot(u, u)
def d2(P, Q): return n2(vec(P, Q))
def mid(P, Q): return ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)
def sym(I, M): return (2 * I[0] - M[0], 2 * I[1] - M[1])  # symetrique de M par rapport a I
def aligned(P, Q, R): return det(vec(P, Q), vec(P, R)) == 0
def rnd(): return F(random.randint(-30, 30), random.randint(1, 7))
def rpt(): return (rnd(), rnd())
def same_vector(A, B, C, D):
    """Textbook definition: vec(AB) = vec(CD) iff [AD] and [BC] have the same midpoint."""
    return mid(A, D) == mid(B, C)
def parallelogram(P, Q, R, S):
    """PQRS is a (non flat) parallelogram: diagonals [PR], [QS] same midpoint, P, Q, R not aligned."""
    return mid(P, R) == mid(Q, S) and not aligned(P, Q, R)
def exact_len(n):
    """Exact square root of a rational perfect square (fails otherwise)."""
    n = F(n)
    a, b = math.isqrt(n.numerator), math.isqrt(n.denominator)
    if a * a != n.numerator or b * b != n.denominator:
        raise SystemExit("FAIL: not a perfect square: %s" % n)
    return F(a, b)
def circle_points(I, r, n=40):
    """Rational points of the circle of centre I and rational radius r."""
    pts = []
    for k in range(-n, n + 1):
        t = F(k, 7)
        pts.append((I[0] + r * (1 - t * t) / (1 + t * t), I[1] + r * 2 * t / (1 + t * t)))
    pts.append((I[0] - r, I[1]))
    return pts

# ======================= Exercice 1 : triangle ABC, t = translation de vecteur vec(AB)
done = 0
while done < 200:
    A, B, C = rpt(), rpt(), rpt()
    if aligned(A, B, C):
        continue
    done += 1
    u = vec(A, B)
    t = lambda M: add(M, u)
    I = mid(A, B)
    # 1. a) t(A) = B ; D = t(C), E = t(B)
    check(t(A) == B, "t(A) = B")
    D, E = t(C), t(B)
    # 1. b) ABDC parallelogramme ; B milieu de [AE]
    check(vec(C, D) == vec(A, B) and same_vector(A, B, C, D), "vec(CD) = vec(AB)")
    check(parallelogram(A, B, D, C), "ABDC parallelogramme")
    check(mid(A, E) == B, "B milieu de [AE]")
    # 2. a) vec(AC) = vec(BD) ; vec(BC) = vec(ED)   b) BCDE parallelogramme
    check(vec(A, C) == vec(B, D) and same_vector(A, C, B, D), "vec(AC) = vec(BD)")
    check(vec(B, E) == vec(C, D), "vec(BE) = vec(CD)")
    check(vec(B, C) == vec(E, D) and same_vector(B, C, E, D), "vec(BC) = vec(ED)")
    check(parallelogram(B, C, D, E), "BCDE parallelogramme")
    check(not aligned(B, C, E), "B, C, E non alignes")
    # 3. a) image du triangle ABC : BED, longueurs conservees
    check((t(A), t(B), t(C)) == (B, E, D), "t(ABC) = BED")
    check(d2(B, D) == d2(A, C) and d2(D, E) == d2(B, C) and d2(B, E) == d2(A, B), "BD = AC, DE = BC, BE = AB")
    # 3. b) images des droites (AB), (AC), (BC)
    for _ in range(5):
        k = rnd()
        M = add(A, mul(k, vec(A, B)))       # point de (AB)
        check(aligned(A, B, t(M)), "t((AB)) = (AB)")
        M = add(A, mul(k, vec(A, C)))       # point de (AC)
        check(aligned(B, D, t(M)), "t((AC)) = (BD)")
        M = add(B, mul(k, vec(B, C)))       # point de (BC)
        check(aligned(E, D, t(M)), "t((BC)) = (ED)")
    check(det(vec(A, C), vec(B, D)) == 0 and not aligned(A, C, B), "(BD) parallele a (AC), distincte")
    check(det(vec(B, C), vec(E, D)) == 0 and not aligned(B, C, E), "(ED) parallele a (BC), distincte")
    # 4. F symetrique de C par rapport a B
    Fp = sym(B, C)
    check(mid(C, Fp) == B, "B milieu de [CF]")
    check(parallelogram(A, C, E, Fp), "ACEF parallelogramme (diagonales [AE], [CF] de meme milieu B)")
    check(vec(A, C) == vec(Fp, E), "vec(AC) = vec(FE)")
    check(vec(B, D) == vec(Fp, E), "vec(BD) = vec(FE)")
    check(mid(B, E) == mid(D, Fp), "[BE] et [DF] ont le meme milieu")
    # 5. a) I' = t(I) milieu de [BE] et de [DF]
    Ip = t(I)
    check(Ip == mid(B, E) and Ip == mid(D, Fp), "I' milieu de [BE] et de [DF]")
    check(d2(B, Ip) == d2(A, I) and d2(Ip, E) == d2(I, B), "BI' = AI et I'E = IB")
    # 5. b) image du cercle de diametre [AB] : centre I', meme rayon ; seul point commun B
    r2 = d2(A, B) / 4
    check(d2(I, Ip) == d2(A, B), "II' = AB = 2r")
    check(d2(Ip, B) == r2 and d2(I, B) == r2 and d2(Ip, E) == r2, "B sur les deux cercles, E sur le cercle image")
    check(mid(I, Ip) == B, "B milieu de [II']")

# cercle : points rationnels, avec AB rationnel (A, B choisis sur une droite horizontale)
for _ in range(30):
    A = rpt(); B = (A[0] + abs(rnd()) + 1, A[1])
    u = vec(A, B); I = mid(A, B); Ip = add(I, u); r = (B[0] - A[0]) / 2
    pts = circle_points(I, r)
    for M in pts:
        check(d2(I, M) == r * r, "point sur (Gamma)")
        check(d2(Ip, add(M, u)) == r * r, "image sur (Gamma')")
        check((d2(Ip, M) == r * r) == (M == B), "seul point commun : B")

# Donnees numeriques : AB = 6, AC = 4, BC = 5. A(0,0), B(6,0), C(9/4, 5 sqrt7 / 4).
# Point (x, s) represente (x, s*sqrt(7)).
def d2s(P, Q): return (Q[0] - P[0]) ** 2 + 7 * (Q[1] - P[1]) ** 2
A, B, C = (F(0), F(0)), (F(6), F(0)), (F(9, 4), F(5, 4))
check(d2s(A, B) == 36 and d2s(A, C) == 16 and d2s(B, C) == 25, "AB = 6, AC = 4, BC = 5")
check(C[1] != 0, "ABC non aplati")
u = vec(A, B)
D, E, I = add(C, u), add(B, u), mid(A, B)
Fp = sym(B, C); Ip = add(I, u)
check(d2s(B, D) == 16 and d2s(D, E) == 25 and d2s(B, E) == 36, "BD = 4, DE = 5, BE = 6")
lens = lambda *pts: sum(exact_len(d2s(pts[i], pts[(i + 1) % len(pts)])) for i in range(len(pts)))
check(lens(B, E, D) == 15 and lens(B, E, D) == lens(A, B, C), "perimetre BED = 15 = perimetre ABC")
check(d2s(C, D) == 36 and lens(B, C, D, E) == 22, "BCDE : BC = 5, CD = 6, perimetre 22")
check(d2s(A, I) == 9 and d2s(Ip, B) == 9 and d2s(I, Ip) == 36, "rayon 3, II' = 6")
check(d2s(A, E) == 144, "AE = 12")

# ======================= Exercice 2 : parallelogramme et translation (A5 : remplace le probleme du pont)
def tr(u, M): return add(M, u)
for _ in range(300):
    A, B, C = rpt(), rpt(), rpt()
    if aligned(A, B, C):
        continue
    I = mid(A, C)
    D = add(A, vec(B, C))
    check(parallelogram(A, B, C, D) and same_vector(A, D, B, C), "ex2 1: ABCD parallelogramme")
    check(mid(B, D) == I, "ex2 2: I = B*D")
    E = add(C, vec(B, C))
    check(mid(B, E) == C and vec(C, E) == vec(A, D), "ex2 3a: C = B*E, vec(CE) = vec(AD)")
    check(not aligned(A, D, C) and parallelogram(A, D, E, C) and vec(A, C) == vec(D, E), "ex2 3b: ADEC parallelogramme, vec(AC) = vec(DE)")
    u = vec(B, C)
    check(tr(u, B) == C and tr(u, A) == D and tr(u, C) == E, "ex2 4a: t(B) = C, t(A) = D, t(C) = E")
    check(d2(D, E) == d2(A, C) and d2(D, C) == d2(A, B) and d2(C, E) == d2(B, C), "ex2 4b: DCE image de ABC, DE = AC")

# ======================= Exercice 3 : deux translations dans un parallelogramme
for _ in range(300):
    A, B, D = rpt(), rpt(), rpt()
    if aligned(A, B, D):
        continue
    C = add(B, vec(A, D)); O = mid(A, C)
    check(parallelogram(A, B, C, D) and O == mid(B, D), "ex3: ABCD parallelogramme de centre O")
    E = tr(vec(A, B), B); Fp = tr(vec(A, D), D)
    check(mid(A, E) == B and mid(A, Fp) == D, "ex3 1b: B = A*E, D = A*F")
    check(vec(B, E) == vec(D, C) and not aligned(B, E, D) and parallelogram(B, E, C, D), "ex3 2a: BECD parallelogramme")
    check(vec(D, Fp) == vec(B, C) and not aligned(D, Fp, B) and parallelogram(D, Fp, C, B), "ex3 2b: DFCB parallelogramme")
    check(vec(E, C) == vec(B, D) == vec(C, Fp) and mid(E, Fp) == C, "ex3 2c: vec(EC) = vec(CF), C = E*F")
    check(d2(O, C) == d2(O, A), "ex3 3a: C sur (Gamma)")
    O1 = tr(vec(A, B), O)
    check(tr(vec(A, B), A) == B and d2(O1, B) == d2(O, A), "ex3 3b: B sur (Gamma')")
    check(tr(vec(A, B), D) == C and tr(vec(A, B), B) == E and O1 == mid(E, C), "ex3 3c: O' = E*C")
    G = ((A[0] + E[0] + Fp[0]) / 3, (A[1] + E[1] + Fp[1]) / 3)
    check(aligned(A, C, G) and vec(A, G) == mul(F(2, 3), vec(A, C)), "ex3 4a: G sur [AC], AG = 2/3 AC")
    check(vec(C, G) == mul(F(2, 3), vec(C, O)), "ex3 4b: CG = 2/3 CO")
    check(G == ((B[0] + C[0] + D[0]) / 3, (B[1] + C[1] + D[1]) / 3), "ex3 4c: G centre de gravite de BCD")

print(f"all {ok} checks passed")
