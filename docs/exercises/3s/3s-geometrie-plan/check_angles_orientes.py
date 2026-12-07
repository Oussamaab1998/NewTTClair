"""Checks every value used in ANGLES_ORIENTES.md (3ème, angles orientés, tronc commun M/SE/ST).

Oriented angles are computed in an orthonormal direct frame with atan2 and compared
modulo 2*pi; claimed principal measures are exact fractions of pi in ]-1, 1].
"""
from fractions import Fraction as F
import math

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

TOL = 1e-9
PI = math.pi
def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def cross(u, v): return u[0] * v[1] - u[1] * v[0]
def norm(u): return math.hypot(u[0], u[1])
def ang(u, v): return math.atan2(cross(u, v), dot(u, v))
def cong(a, b, mod=2 * PI):
    d = (a - b) % mod
    return min(d, mod - d) < TOL
def principal(fr):
    m = math.ceil((fr - 1) / 2)
    return fr - 2 * m
def angle_is(u, v, fr, msg):
    check(-1 < fr <= 1, "claimed value is principal: " + msg)
    check(cong(ang(u, v), float(fr) * PI), msg)
def pt(t): return (math.cos(t), math.sin(t))
def close(a, b): return abs(a - b) < TOL
def same(P, Q): return close(P[0], Q[0]) and close(P[1], Q[1])

# ---------- Exercice 1 : A(0,0), B(sqrt3, 0), C(0, 1)  (AB.AC right angle, angle B = pi/6)
s3 = math.sqrt(3)
A, B, C = (0.0, 0.0), (s3, 0.0), (0.0, 1.0)
angle_is(vec(A, B), vec(A, C), F(1, 2), "(AB, AC) = pi/2")
angle_is(vec(B, C), vec(B, A), F(1, 6), "(BC, BA) = pi/6")
check(F(1) - F(1, 2) - F(1, 6) == F(1, 3), "pi - pi/2 - pi/6 = pi/3")
angle_is(vec(C, A), vec(C, B), F(1, 3), "(CA, CB) = pi/3")
angle_is(vec(A, C), vec(B, C), F(1, 3), "(AC, BC) = pi/3")
angle_is(vec(C, B), vec(A, B), F(1, 6), "(CB, AB) = pi/6")
# D : ACD equilateral, (CA, CD) = -pi/3
t = math.atan2(*reversed(vec(C, A))) - PI / 3
D = (C[0] + math.cos(t), C[1] + math.sin(t))
check(close(norm(vec(A, D)), 1) and close(norm(vec(C, D)), 1), "ACD equilateral (side 1)")
angle_is(vec(C, A), vec(C, D), F(-1, 3), "(CA, CD) = -pi/3")
angle_is(vec(C, B), vec(C, D), F(-2, 3), "(CB, CD) = -2pi/3")
angle_is(vec(A, D), vec(A, C), F(-1, 3), "(AD, AC) = -pi/3")
angle_is(vec(D, C), vec(D, A), F(-1, 3), "(DC, DA) = -pi/3")
angle_is(vec(A, C), vec(A, D), F(1, 3), "(AC, AD) = pi/3")
angle_is(vec(A, B), vec(A, D), F(5, 6), "(AB, AD) = 5pi/6")
check(principal(F(4, 3)) == F(-2, 3), "4pi/3 principal is -2pi/3")
check(cong(ang(vec(A, C), vec(C, B)), 4 * PI / 3), "(AC, CB) = 4pi/3")
angle_is(vec(A, D), vec(C, B), F(1), "(AD, CB) = pi")
check(close(cross(vec(A, D), vec(B, C)), 0), "(AD) // (BC)")
I = ((B[0] + C[0]) / 2, (B[1] + C[1]) / 2)
check(close(norm(vec(I, A)), norm(vec(I, B))) and close(norm(vec(I, A)), norm(vec(I, C))), "IA = IB = IC")
check(close(norm(vec(I, A)), 1) and close(norm(vec(I, C)), 1) and close(norm(vec(A, C)), 1), "AIC equilateral")
angle_is(vec(C, A), vec(C, I), F(1, 3), "(CA, CI) = pi/3")
angle_is(vec(I, C), vec(I, A), F(1, 3), "(IC, IA) = pi/3")
angle_is(vec(I, A), vec(I, C), F(-1, 3), "(IA, IC) = -pi/3")
angle_is(vec(A, I), vec(A, C), F(1, 3), "(AI, AC) = pi/3")
angle_is(vec(A, C), vec(D, C), F(-1, 3), "(AC, DC) = -pi/3")
check(cong(ang(vec(A, I), vec(D, C)), 0), "(AI, DC) = 0")
check(same(vec(A, I), vec(D, C)), "vec AI = vec DC")
check(close(norm(vec(A, I)), norm(vec(A, D))), "AI = AD: AICD rhombus")

# ---------- Exercice 2 : points of the unit circle
th = {'A': F(88, 15), 'B': F(-52, 15), 'C': F(21, 5), 'D': F(35, 3), 'E': F(-79, 15)}
pr = {'A': F(-2, 15), 'B': F(8, 15), 'C': F(1, 5), 'D': F(-1, 3), 'E': F(11, 15)}
mult = {'A': 6, 'B': -4, 'C': 4, 'D': 12, 'E': -6}
for k in th:
    check(principal(th[k]) == pr[k], f"principal of {k}")
    check(th[k] - pr[k] == mult[k], f"{k}: multiple of 2pi")
P = {k: pt(float(v) * PI) for k, v in th.items()}
O = (0.0, 0.0)
def OV(k): return vec(O, P[k])
angle_is(OV('A'), OV('C'), F(1, 3), "(OA, OC) = pi/3")
angle_is(OV('C'), OV('B'), F(1, 3), "(OC, OB) = pi/3")
for X, Y in (('O', 'A'), ('A', 'C'), ('C', 'B'), ('B', 'O')):
    p1 = O if X == 'O' else P[X]
    p2 = O if Y == 'O' else P[Y]
    check(close(norm(vec(p1, p2)), 1), f"{X}{Y} = 1: rhombus")
check(close(dot(OV('C'), vec(P['A'], P['B'])), 0), "(OC) perp (AB)")
angle_is(OV('D'), OV('C'), F(8, 15), "(OD, OC) = 8pi/15")
angle_is(OV('C'), OV('E'), F(8, 15), "(OC, OE) = 8pi/15")
Mde = ((P['D'][0] + P['E'][0]) / 2, (P['D'][1] + P['E'][1]) / 2)
check(close(cross(OV('C'), Mde), 0) and close(dot(OV('C'), vec(P['D'], P['E'])), 0), "(OC) perpendicular bisector of [DE]")
check(close(cross(vec(P['A'], P['B']), vec(P['D'], P['E'])), 0), "(AB) // (DE)")
angle_is(OV('A'), OV('D'), F(-1, 5), "(OA, OD) = -pi/5")
angle_is(OV('B'), OV('E'), F(1, 5), "(OB, OE) = pi/5")
check(close(norm(vec(P['A'], P['D'])), norm(vec(P['B'], P['E']))), "AD = BE")
# convex order D, A, B, E on the circle (increasing principal measures)
check(sorted(pr, key=lambda k: pr[k]) == ['D', 'A', 'C', 'B', 'E'], "order on the circle: D, A, C, B, E")
# symmetry about (OC) swaps A, B and D, E
def refl(Pt, u):
    k = 2 * dot(Pt, u) / dot(u, u)
    return (k * u[0] - Pt[0], k * u[1] - Pt[1])
check(same(refl(P['A'], OV('C')), P['B']) and same(refl(P['D'], OV('C')), P['E']), "(OC) axis of symmetry of ABED")

print(f"all {ok} checks passed")
