"""Checks every value used in PRODUIT_VECTORIEL.md (3eme Maths and Sc. techniques, unit 3s-espace)."""
from fractions import Fraction as F
import math
import random

random.seed(15)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def V(*c): return tuple(F(x) for x in c)
def sub(u, v): return tuple(a - b for a, b in zip(u, v))
def add(*us): return tuple(sum(c) for c in zip(*us))
def mul(k, u): return tuple(F(k) * a for a in u)
def dot(u, v): return sum(a * b for a, b in zip(u, v))
def n2(u): return dot(u, u)
def cross(u, v):
    x, y, z = u; x1, y1, z1 = v
    return (y * z1 - z * y1, z * x1 - x * z1, x * y1 - y * x1)
def colinear(u, v): return cross(u, v) == (0, 0, 0)
def det(u, v, w): return dot(cross(u, v), w)
ZERO = (0, 0, 0)
rats = [F(random.randint(-30, 30), random.randint(1, 7)) for _ in range(150)]

# general properties used in the corriges
for _ in range(300):
    u, v, w = [tuple(random.choice(rats) for _ in range(3)) for _ in range(3)]
    k = random.choice(rats)
    check(dot(cross(u, v), u) == 0 and dot(cross(u, v), v) == 0, "u^v orthogonal a u et v")
    check(cross(u, v) == mul(-1, cross(v, u)), "antisymetrie")
    check(cross(u, add(v, mul(k, w))) == add(cross(u, v), mul(k, cross(u, w))), "bilinearite")
    check(n2(cross(u, v)) == n2(u) * n2(v) - dot(u, v) ** 2, "||u^v||^2 = aire^2 (Lagrange)")
    check(colinear(u, mul(k, u)), "colineaires => produit nul")

# ================= Exercice 1 : cube d'arete 1 =================
A, B, D, E = V(0, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
C, Fp, G, H = add(B, D), add(B, E), add(B, D, E), add(D, E)
i, j, k = B, D, E
check(cross(i, j) == k and cross(j, k) == i and cross(k, i) == j, "base orthonormee directe")
check(cross(sub(B, A), sub(D, A)) == sub(E, A), "1. a) AB^AD = AE")
check(cross(sub(B, A), sub(E, A)) == sub(A, D) == (0, -1, 0), "1. b) AB^AE = DA")
check(sub(E, A) != sub(A, D) and sub(H, A) != sub(A, D), "1. b) les autres reponses sont fausses")
ABG = cross(sub(B, A), sub(G, A))
check(sub(G, A) == (1, 1, 1) and ABG == (0, -1, 1) and n2(ABG) == 2, "1. c) ||AB^AG|| = sqrt2")
check(sub(G, A) == add(sub(B, A), sub(H, A)) and cross(sub(B, A), sub(H, A)) == ABG, "AB^AG = AB^AH")
check(sub(G, H) == sub(B, A) and dot(sub(B, A), sub(H, A)) == 0 and n2(sub(H, A)) == 2, "ABGH rectangle 1 x sqrt2")
check(sub(G, E) == sub(C, A) and cross(sub(C, A), sub(G, E)) == ZERO, "1. d) AC^EG = 0")
check(C == (1, 1, 0) and E == (0, 0, 1) and Fp == (1, 0, 1) and H == (0, 1, 1), "2. a) coordonnees")
AF, AH = sub(Fp, A), sub(H, A)
nAFH = cross(AF, AH)
check(nAFH == (-1, -1, 1), "2. b) AF^AH = (-1,-1,1)")
check(n2(nAFH) == 3, "2. c) aire = sqrt3 / 2")
check(n2(AF) == n2(AH) == n2(sub(H, Fp)) == 2 and sub(H, Fp) == (-1, 1, 0), "AFH equilateral de cote sqrt2")
check(math.isclose(0.5 * math.sqrt(2) * math.sqrt(6) / 2, math.sqrt(3) / 2) and math.isclose(math.sqrt(12) / 4, math.sqrt(3) / 2), "(1/2) sqrt2 sqrt6/2 = sqrt3/2")
check(sub(E, C) == nAFH and dot(sub(E, C), AF) == 0 and dot(sub(E, C), AH) == 0, "2. d) CE = AF^AH, normal a (AFH)")

# ================= Exercice 2 =================
A, B, C, D = V(1, 0, 2), V(2, 1, 0), V(0, 1, 3), V(2, 3, 4)
AB, AC, AD = sub(B, A), sub(C, A), sub(D, A)
check(AB == (1, 1, -2) and AC == (-1, 1, 1), "AB, AC")
n = cross(AB, AC)
check(n == (3, 1, 2), "n = (3, 1, 2)")
check((1 * 1 - (-2) * 1, (-2) * (-1) - 1 * 1, 1 * 1 - 1 * (-1)) == (3, 1, 2), "calcul ecrit de n")
check(n != ZERO and n2(n) == 14, "A, B, C non alignes ; ||n|| = sqrt14 ; aire = sqrt14 / 2")
check(n2(AC) == 3, "AC = sqrt3")
d2 = (2 * F(1, 2)) ** 2 * n2(n) / n2(AC)     # d = 2 aire / AC, squared
check(d2 == F(14, 3) and F(42, 9) == d2, "d = sqrt14 / sqrt3 = sqrt42 / 3")
# distance B to (AC) by projection, as an independent check
tB = dot(sub(B, A), AC) / n2(AC)
check(n2(sub(B, add(A, mul(tB, AC)))) == d2, "distance de B a (AC) (projection)")
check(dot(n, AB) == 0 and dot(n, AC) == 0, "n orthogonal a AB et AC")
check((3 + 1 - 4, -3 + 1 + 2) == (0, 0), "calculs ecrits 3 + 1 - 4, -3 + 1 + 2")
check(AD == (1, 3, 2) and dot(n, AD) == 10, "n.AD = 10")
for a in rats[:30]:
    for b in rats[30:60]:
        check(dot(n, add(mul(a, AB), mul(b, AC))) == 0, "n.(a AB + b AC) = 0")
for lam in rats + [F(-5, 7)]:
    check(dot(add(AD, mul(lam, n)), n) == 10 + 14 * lam, "AH.n = 10 + 14 lambda")
lam = F(-5, 7)
Hh = add(D, mul(lam, n))
check(mul(lam, n) == (F(-15, 7), F(-5, 7), F(-10, 7)) and Hh == (F(-1, 7), F(16, 7), F(18, 7)), "H(-1/7, 16/7, 18/7)")
check(dot(sub(Hh, A), n) == 0 and det(AB, AC, sub(Hh, A)) == 0, "H dans (ABC)")
DH2 = n2(sub(Hh, D))
check(DH2 == F(25, 49) * 14 and DH2 == F(100, 14) and F(25 * 14, 49) == F(50, 7), "DH = 5 sqrt14 / 7 = 10 / sqrt14")
check(math.isclose(5 * math.sqrt(14) / 7, 10 / math.sqrt(14)), "5 sqrt14 / 7 = 10 / sqrt14")
Vol2 = F(1, 9) * (n2(n) / 4) * DH2
check(Vol2 == F(25, 9) and abs(det(AB, AC, AD)) / 6 == F(5, 3), "V = 5/3")

# ================= Exercice 3 =================
A, B, C = V(1, 1, 0), V(2, 0, 1), V(0, 3, 1)
AB, AC = sub(B, A), sub(C, A)
check(AB == (1, -1, 1) and AC == (-1, 2, 1), "AB, AC")
n = cross(AB, AC)
check(n == (-3, -2, 1) and ((-1) * 1 - 1 * 2, 1 * (-1) - 1 * 1, 1 * 2 - (-1) * (-1)) == (-3, -2, 1), "AB^AC = (-3,-2,1)")
check(n2(n) == 14, "aire = sqrt14 / 2")
Pl = lambda M: 3 * M[0] + 2 * M[1] - M[2] - 5
for _ in range(300):
    M = tuple(random.choice(rats) for _ in range(3))
    check(dot(n, sub(M, A)) == -3 * (M[0] - 1) - 2 * (M[1] - 1) + M[2] == -Pl(M), "n.AM = -(3x + 2y - z - 5)")
    check((dot(n, sub(M, A)) == 0) == (det(AB, AC, sub(M, A)) == 0), "n.AM = 0 <=> M dans (ABC)")
for M in (A, B, C):
    check(Pl(M) == 0, "A, B, C dans le plan")
E3 = V(2, 3, -1)
check(Pl(E3) == 8, "E : 8")
n1 = (3, 2, -1)
for lam in rats + [F(-4, 7)]:
    check(Pl(add(E3, mul(lam, n1))) == 8 + 14 * lam, "8 + 14 lambda")
K = add(E3, mul(F(-4, 7), n1))
check(K == (F(2, 7), F(13, 7), F(-3, 7)) and Pl(K) == 0, "K(2/7, 13/7, -3/7)")
check(F(6, 7) + F(26, 7) + F(3, 7) - 5 == 0, "controle ecrit")
EK2 = n2(sub(K, E3))
check(EK2 == F(16, 49) * 14, "EK = 4 sqrt14 / 7")
check(F(1, 9) * F(14, 4) * EK2 == F(16, 9) and abs(det(AB, AC, sub(E3, A))) / 6 == F(4, 3), "V = 4/3")
w = V(1, 2, 1)
check(dot(AB, w) == 0, "AB.w = 0")
M0 = V(1, 2, -2)
check(sub(M0, A) == (0, 1, -2) and cross(AB, sub(M0, A)) == w, "M0 dans Gamma")
check(((-1) * (-2) - 1 * 1, 1 * 0 - 1 * (-2), 1 * 1 - (-1) * 0) == (1, 2, 1), "calcul ecrit AB^AM0")
for t in rats:
    M = (1 + t, 2 - t, -2 + t)
    check(cross(AB, sub(M, A)) == w, "points de la droite dans Gamma")
    check(Pl(M) == 4, "3(1+t) + 2(2-t) - (-2+t) - 5 = 4 : jamais dans le plan")
# a random point is in Gamma iff M0M colinear to AB
for _ in range(400):
    M = tuple(random.choice(rats) for _ in range(3))
    check((cross(AB, sub(M, A)) == w) == colinear(AB, sub(M, M0)), "Gamma = droite (M0, AB)")
# a w not orthogonal to AB gives an empty set: AB^AM is always orthogonal to AB
for _ in range(100):
    M = tuple(random.choice(rats) for _ in range(3))
    check(dot(cross(AB, sub(M, A)), AB) == 0, "AB^AM orthogonal a AB")

print(f"all {ok} checks passed")
