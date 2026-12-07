"""Checks every value used in ROTATIONS.md (3ème Mathématiques, rotations).

Points are Python complex numbers; a rotation of centre w and angle t is z -> w + e^{it}(z - w).
Several configurations are drawn at random so that the facts are checked in general, not on one figure.
Exact lengths (with a as the side) are compared in floating point.
"""
import cmath, math, random

random.seed(5)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

PI = math.pi
TOL = 1e-9
def rot(w, t): return lambda z: w + cmath.exp(1j * t) * (z - w)
def ang(u, v): return cmath.phase(v / u)          # oriented angle (u, v)
def cong(a, b):
    d = (a - b) % (2 * PI)
    return min(d, 2 * PI - d) < 1e-7
def close(a, b): return abs(a - b) < TOL
def rpt(): return complex(random.uniform(-5, 5), random.uniform(-5, 5))

# ---------- Exercice 1
for _ in range(300):
    O, A, C = rpt(), rpt(), rpt()
    if abs(((A - O) / (C - O)).imag) < 1e-3:   # A, O, C aligned: excluded
        continue
    r = rot(O, PI / 3)
    B, D = r(A), r(C)
    check(close(abs(B - O), abs(A - O)) and close(abs(B - A), abs(A - O)), "OAB equilateral")
    check(cong(ang(A - O, B - O), PI / 3) and cong(ang(C - O, D - O), PI / 3), "direct, pi/3")
    check(close(abs(D - B), abs(C - A)), "AC = BD")
    check(cong(ang(C - A, D - B), PI / 3), "(AC, BD) = pi/3")
    I, J = (A + C) / 2, (B + D) / 2
    check(close(r(I), J), "r(I) = J")
    check(close(abs(I - O), abs(J - O)) and close(abs(J - I), abs(I - O)), "OIJ equilateral")
    check(close(abs(r(A) - r(O)), abs(A - O)) and close(r(O), O), "image of the circle centre A through O: centre B through O")

# ---------- Exercice 2
for _ in range(200):
    a = random.uniform(0.5, 5)
    A = rpt(); t0 = random.uniform(-PI, PI)
    B = A + a * cmath.exp(1j * t0)
    C = A + a * cmath.exp(1j * (t0 + PI / 3))   # (AB, AC) = pi/3
    G = (A + B + C) / 3
    I, J, K = (B + C) / 2, (C + A) / 2, (A + B) / 2
    check(cong(ang(C - A, A - B), 2 * PI / 3), "(AC, BA) = 2pi/3")
    r = rot(G, 2 * PI / 3)
    check(close(r(A), B) and close(r(C), A), "r(A) = B, r(C) = A: centre G, angle 2pi/3")
    check(close(abs(G - A), abs(G - B)) and close(abs(G - A), abs(G - C)), "G on the perpendicular bisectors")
    check(close(r(B), C) and close(r(I), J) and close(r(K), I), "r(B) = C, r(I) = J, r(K) = I")
    D = 2 * I - A
    E = r(D)
    check(close(D - B, C - A) and close(abs(D - B), abs(D - C)), "ABDC parallelogram (rhombus)")
    check(close(E, 2 * J - B), "E symmetric of B about J")
    check(close(E - C, A - B), "BCEA parallelogram")
    check(close(E - D, 2 * (A - B)), "vec DE = 2 vec BA")
    check(close(abs(E - D), 2 * a), "DE = 2a")
    check(close(abs(I - A), a * math.sqrt(3) / 2) and close(abs(G - I), a * math.sqrt(3) / 6), "AI, GI")
    check(close(abs(D - G), 2 * a * math.sqrt(3) / 3), "GD = 2a sqrt3 / 3")
    check(close(abs(E - D) ** 2, 3 * abs(D - G) ** 2), "DE^2 = 3 GD^2")

# ---------- Exercice 3
for _ in range(100):
    O = rpt(); A = O + 2 * cmath.exp(1j * random.uniform(-PI, PI))
    B = 2 * O - A
    r = rot(A, PI / 3)
    O1 = r(O)
    check(close(abs(O1 - A), 2) and close(abs(O1 - O), 2), "AOO' equilateral, side 2")
    for _ in range(20):
        M = O + 2 * cmath.exp(1j * random.uniform(-PI, PI))
        if abs(M - A) < 1e-3: continue
        N = r(M)
        check(close(abs(N - A), abs(M - A)) and cong(ang(M - A, N - A), PI / 3), "N = r(M)")
        check(close(abs(N - O1), 2), "N on C'")
        T = rot(A, PI / 2)(N)
        check(close(T, rot(A, 5 * PI / 6)(M)), "T = r(A, 5pi/6)(M)")
        check(close(abs(T - rot(A, 5 * PI / 6)(O)), 2), "T on the circle centre O'' radius 2")
    B1 = r(B)
    check(close(O1, (A + B1) / 2), "O' midpoint of [AB']")
    # second intersection K of C and C': reflection of A across (OO')
    u = (O1 - O) / abs(O1 - O)
    foot = O + u * ((A - O) / u).real
    K = 2 * foot - A
    check(close(abs(K - O), 2) and close(abs(K - O1), 2) and not close(K, A), "K on both circles")
    Mk = rot(A, -PI / 3)(K)
    check(close(abs(Mk - O), 2), "M with N = K is on C")
    # symmetric of K about (AB) = line (AO)
    v = (O - A) / abs(O - A)
    footK = A + v * ((K - A) / v).real
    check(close(2 * footK - K, Mk), "M = symmetric of K about (AB)")
# the figure with A(0,0), O(2,0) used to design the exercise
A, O = 0j, 2 + 0j
check(close(rot(A, PI / 3)(O), complex(1, math.sqrt(3))), "O'(1, sqrt3)")
check(close(complex(3, math.sqrt(3)) * cmath.exp(-1j * PI / 3), complex(3, -math.sqrt(3))), "K(3, sqrt3) -> M(3, -sqrt3)")

print(f"all {ok} checks passed")
