"""Checks every claim in the exercises of chapter 5 (1ere annee,
somme de deux vecteurs, vecteurs colineaires).

Each figure is placed in a coordinate system inside this script. Exact
arithmetic with fractions, on hundreds of random triangles."""
from fractions import Fraction as F
import math, random

random.seed(5)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1


def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def add(P, u): return (P[0] + u[0], P[1] + u[1])
def vsum(*us): return (sum(u[0] for u in us), sum(u[1] for u in us))
def mul(k, u): return (k * u[0], k * u[1])
def det(u, v): return u[0] * v[1] - u[1] * v[0]
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def n2(u): return dot(u, u)
def d2(P, Q): return n2(vec(P, Q))
def mid(P, Q): return ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)
def aligned(P, Q, R): return det(vec(P, Q), vec(P, R)) == 0
def parallelogram(P, Q, R, S): return mid(P, R) == mid(Q, S) and not aligned(P, Q, R)
def on_segment(P, Q, M): return aligned(P, Q, M) and dot(vec(M, P), vec(M, Q)) <= 0
def rnd(): return F(random.randint(-30, 30), random.randint(1, 7))
def rpt(): return (rnd(), rnd())
ZERO = (0, 0)

# ======================= Exercice 1 : triangle ABC, I milieu de [BC], J milieu de [AC]
done = 0
while done < 300:
    A, B, C = rpt(), rpt(), rpt()
    if aligned(A, B, C):
        continue
    done += 1
    I, J = mid(B, C), mid(A, C)
    # 1. a) D : vec(AD) = vec(AB) + vec(AC) ; ABDC parallelogramme
    D = add(A, vsum(vec(A, B), vec(A, C)))
    check(parallelogram(A, B, D, C), "ABDC parallelogramme")
    check(vec(A, B) == vec(C, D) and vec(A, C) == vec(B, D), "cotes opposes de ABDC")
    # 1. b) I milieu de [AD], vec(AB) + vec(AC) = 2 vec(AI)
    check(mid(A, D) == I, "I milieu de [AD]")
    check(vec(A, D) == mul(2, vec(A, I)), "vec(AD) = 2 vec(AI)")
    check(vsum(vec(A, B), vec(A, C)) == mul(2, vec(A, I)), "vec(AB) + vec(AC) = 2 vec(AI)")
    # 2. E : vec(BE) = vec(BA) + vec(BC) ; BAEC parallelogramme
    E = add(B, vsum(vec(B, A), vec(B, C)))
    check(parallelogram(B, A, E, C), "BAEC parallelogramme")
    check(vec(C, E) == vec(B, A) and vec(C, D) == vec(A, B), "vec(CE) = vec(BA), vec(CD) = vec(AB)")
    check(vsum(vec(A, B), vec(B, A)) == ZERO, "vec(AB) + vec(BA) = 0")
    check(vsum(vec(C, D), vec(C, E)) == ZERO, "vec(CD) + vec(CE) = 0")
    check(det(vec(B, D), vec(A, C)) == 0 and det(vec(C, D), vec(A, B)) == 0, "construction de D")
    check(det(vec(A, E), vec(B, C)) == 0 and det(vec(C, E), vec(B, A)) == 0, "construction de E")
    check(mid(D, E) == C, "C milieu de [DE]")
    # 3. vec(ED) = 2 vec(AB) ; ABDE trapeze
    check(vec(E, C) == vec(A, B), "vec(EC) = vec(AB)")
    check(vsum(vec(E, C), vec(C, D)) == vec(E, D), "Chasles vec(EC) + vec(CD) = vec(ED)")
    check(vec(E, D) == mul(2, vec(A, B)), "vec(ED) = 2 vec(AB)")
    check(vsum(vec(A, B), vec(A, B)) == mul(2, vec(A, B)), "vec(AB) + vec(AB) = 2 vec(AB)")
    check(d2(E, D) == 4 * d2(A, B), "ED = 2 AB")
    check(det(vec(A, B), vec(E, D)) == 0 and not aligned(A, B, D) and not aligned(A, B, E),
          "(AB) // (ED), droites distinctes")
    check(d2(E, D) != d2(A, B), "ABDE n'est pas un parallelogramme (trapeze)")
    # 4. centre de gravite G
    G = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)
    check(aligned(B, G, J) and aligned(C, G, mid(A, B)) and aligned(A, G, I), "G sur les trois medianes")
    check(vec(A, G) == mul(F(2, 3), vec(A, I)), "vec(AG) = 2/3 vec(AI)")
    check(vec(A, G) == mul(F(1, 3), vec(A, D)), "vec(AG) = 1/3 vec(AD)")
    check(vsum(vec(I, B), vec(I, C)) == ZERO, "vec(IB) + vec(IC) = 0")
    check(vsum(vec(G, B), vec(G, C)) == mul(2, vec(G, I)), "vec(GB) + vec(GC) = 2 vec(GI)")
    Gp = add(G, mul(2, vec(G, I)))                       # symetrique de G par rapport a I
    check(mid(G, Gp) == I, "G' symetrique de G par rapport a I")
    check(d2(G, I) * 9 == d2(A, I) and d2(A, G) == d2(G, Gp) and on_segment(A, Gp, G), "AG = GG' = 2 GI, G entre A et G'")
    check(mid(A, Gp) == G, "G milieu de [AG']")
    check(vsum(vec(G, A), vec(G, B), vec(G, C)) == ZERO, "vec(GA) + vec(GB) + vec(GC) = 0")
    # 5. J milieu de [BE] ; vec(BG) = 1/3 vec(BE)
    check(mid(B, E) == J, "J milieu de [BE]")
    check(vec(B, G) == mul(F(2, 3), vec(B, J)), "vec(BG) = 2/3 vec(BJ)")
    check(vec(B, G) == mul(F(1, 3), vec(B, E)), "vec(BG) = 1/3 vec(BE)")
    check(aligned(B, G, E) and on_segment(B, E, G), "B, G, E alignes, G sur [BE]")

# ======================= Exercice 2 : Chasles et regle du parallelogramme (A5 : remplace la barque)
for _ in range(300):
    A, B, C, D, M = rpt(), rpt(), rpt(), rpt(), rpt()
    check(vsum(vec(A, B), vec(C, A), vec(B, C)) == (0, 0), "ex2 1: u = 0")
    check(vsum(vec(M, B), mul(-1, vec(M, A)), vec(B, C)) == vec(A, C), "ex2 1: v = vec(AC)")
    check(vsum(vec(A, B), mul(-1, vec(C, B)), mul(-1, vec(D, C))) == vec(A, D), "ex2 1: w = vec(AD)")
    if aligned(A, B, C):
        continue
    D = add(A, vsum(vec(A, B), vec(A, C))); E = add(A, vsum(vec(A, B), mul(-1, vec(A, C))))
    check(parallelogram(A, B, D, C), "ex2 2a: ABDC parallelogramme")
    check(vec(A, E) == vec(C, B) and not aligned(A, E, C) and parallelogram(A, E, B, C), "ex2 2b: AEBC parallelogramme")
    check(vec(B, D) == vec(A, C) and vec(B, E) == vec(C, A) and mid(D, E) == B, "ex2 2c: B = D*E")
    check(vec(E, D) == mul(2, vec(A, C)) and d2(E, D) == 4 * d2(A, C), "ex2 3: vec(ED) = 2 vec(AC), ED = 2 AC")

# ======================= Exercice 3 : 3 MA - MB - MC = 0, alignement
for _ in range(300):
    A, B, C = rpt(), rpt(), rpt()
    if aligned(A, B, C):
        continue
    I = mid(B, C)
    check(vsum(vec(A, B), vec(A, C)) == mul(2, vec(A, I)), "ex3 1a: AB + AC = 2 AI")
    check(vsum(vec(A, B), vec(A, C), vec(I, A)) == vec(A, I), "ex3 (controle): AB + AC + IA = AI")
    M = add(A, mul(-2, vec(A, I)))
    check(vsum(mul(3, vec(M, A)), mul(-1, vec(M, B)), mul(-1, vec(M, C))) == (0, 0), "ex3 2: M verifie 3MA - MB - MC = 0")
    # uniqueness: the condition is linear in M with coefficient 3 - 1 - 1 = 1, so M is the only solution
    P = rpt()
    check(vsum(mul(3, vec(P, A)), mul(-1, vec(P, B)), mul(-1, vec(P, C))) == vsum(vec(P, M), (0, 0)), "ex3 2: 3PA - PB - PC = vec(PM) pour tout P")
    check(vec(M, A) == vsum(vec(A, B), vec(A, C)), "ex3 2a: MA = AB + AC")
    check(aligned(A, I, M) and dot(vec(A, I), vec(A, M)) < 0, "ex3 2b: A, I, M alignes, A entre I et M")
    D = add(A, vsum(vec(A, B), vec(A, C)))
    check(mid(M, D) == A, "ex3 3: A = M*D")
    E = mid(A, B); Fp = add(A, mul(F(-1, 3), vec(A, C)))
    check(vec(M, E) == vsum(mul(F(3, 2), vec(A, B)), vec(A, C)), "ex3 4a: ME = 3/2 AB + AC")
    check(vec(M, Fp) == vsum(vec(A, B), mul(F(2, 3), vec(A, C))), "ex3 4a: MF = AB + 2/3 AC")
    check(vec(M, E) == mul(F(3, 2), vec(M, Fp)) and aligned(M, E, Fp), "ex3 4b: ME = 3/2 MF, M, E, F alignes")

print(f"all {ok} checks passed")
