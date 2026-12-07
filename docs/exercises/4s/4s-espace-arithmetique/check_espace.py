"""Checks every value of ESPACE.md (exercises 1 to 3, space geometry, shared M / SE / ST).

Exact fractions; a square root is checked through its square. Run: python3 -I check_espace.py
"""
from fractions import Fraction as F

ok = 0


def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit('FAIL: ' + msg)
    ok += 1


def sub(a, b): return tuple(F(x) - F(y) for x, y in zip(a, b))
def add(a, b): return tuple(F(x) + F(y) for x, y in zip(a, b))
def mul(k, a): return tuple(F(k) * x for x in a)
def dot(a, b): return sum(F(x) * F(y) for x, y in zip(a, b))
def cross(a, b): return (F(a[1]) * b[2] - F(a[2]) * b[1], F(a[2]) * b[0] - F(a[0]) * b[2], F(a[0]) * b[1] - F(a[1]) * b[0])
def n2(a): return dot(a, a)
def plane_val(pl, M): return dot(pl[:3], M) + pl[3]
def dist2_plane(pl, M): return plane_val(pl, M) ** 2 / n2(pl[:3])
def proj(pl, M): return sub(M, mul(plane_val(pl, M) / n2(pl[:3]), pl[:3]))
def colinear(a, b): return cross(a, b) == (0, 0, 0)


# ---------------- Exercice 1
A, B, C, D = (1, 1, 1), (4, -1, 1), (1, 3, 0), (3, 4, 7)
AB, AC, AD = sub(B, A), sub(C, A), sub(D, A)
check(AB == (3, -2, 0) and AC == (0, 2, -1) and AD == (2, 3, 6), 'E1 AB, AC, AD')
check(dot(AB, AC) == -4, 'E1 AB.AC = -4')
check(n2(AB) == 13 and n2(AC) == 5, 'E1 AB^2 = 13, AC^2 = 5')
check(F(-4) ** 2 / (13 * 5) == F(16, 65), 'E1 cos^2 BAC = 16/65 (cos = -4/sqrt65)')
w = cross(AB, AC)
check(w == (2, 3, 6) and n2(w) == 49, 'E1 AB^AC = (2,3,6), norm 7')
check(F(1, 2) * 7 == F(7, 2), 'E1 area ABC = 7/2')
check(dot(AD, AB) == 0 and dot(AD, AC) == 0, 'E1 AD orthogonal to AB and AC')
check(AD == w and n2(AD) == 49, 'E1 AD = AB^AC, AD = 7')
check(F(1, 3) * F(7, 2) * 7 == F(49, 6), 'E1 volume ABCD = 49/6')
w2 = cross(AB, AD)
check(w2 == (-12, -18, 13) and n2(w2) == 637 == 49 * 13, 'E1 AB^AD = (-12,-18,13), norm 7 sqrt13')
check((F(1, 2) * 7) ** 2 * 13 == F(1, 4) * 637, 'E1 area ABD = 7 sqrt13 / 2 both ways')
check(not colinear(w, (1, 2, 2)) and n2(w) != 9, 'E1 numbers differ from bac SE 2024 ex 4 (normal of norm 3)')

# ---------------- Exercice 2
A2, u = (1, -2, 0), (1, 1, 2)
line = lambda t: add(A2, mul(t, u))
check(line(2) == (3, 0, 4), 'E2 B(3,0,4) on Delta for t = 2')
P2 = (2, -1, 1, -1)
check(dot(P2[:3], u) == 3, 'E2 n.u = 3 != 0: Delta cuts P')
# 2 + 2t + 2 - t + 2t - 1 = 3 + 3t
check(all(plane_val(P2, line(t)) == 3 + 3 * F(t) for t in (0, 1, 5)), 'E2 value along Delta is 3 + 3t')
check(line(-1) == (0, -3, -2) and plane_val(P2, line(-1)) == 0, 'E2 intersection I(0,-3,-2)')
Pp = (1, 1, -1, 4)
check(dot(Pp[:3], u) == 0, "E2 n'.u = 0: Delta parallel to P'")
check(plane_val(Pp, A2) == 3, "E2 A not in P' (value 3): strictly parallel")
check(dist2_plane(Pp, A2) == 3, "E2 d(A,P') = sqrt 3")
check(dot(P2[:3], Pp[:3]) == 0, "E2 P perpendicular to P'")
check(cross(P2[:3], Pp[:3]) == (0, 3, 3), "E2 n^n' = (0,3,3)")
for s in (0, 1, -2, 7):
    X = (-1, s, 3 + s)
    check(plane_val(P2, X) == 0 and plane_val(Pp, X) == 0, f"E2 (-1,s,3+s) in P and P' (s={s})")
# sphere x^2+y^2+z^2-2x+4y-4 = 0 <=> (x-1)^2+(y+2)^2+z^2 = 9
check(1 + 4 + 4 == 9, 'E2 radius^2 = 1 + 4 + 4 = 9')
check(n2(sub((3, 0, 4), A2)) == 24, 'E2 AB^2 = 24 > 9: B outside S')
check(9 - dist2_plane(Pp, A2) == 6, "E2 radius of S inter P' = sqrt 6")
K = proj(Pp, A2)
check(K == (0, -3, 1), "E2 centre K(0,-3,1)")
check(plane_val(Pp, K) == 0 and colinear(sub(K, A2), Pp[:3]), "E2 K in P', AK normal")

# ---------------- Exercice 3
O, Om, E = (0, 0, 0), (1, -1, 2), (3, 1, 3)
check(n2(sub(E, Om)) == 9, 'E3 Omega E = 3')
check(1 + 1 + 4 - 9 == -3, 'E3 constant -3 in the sphere equation')
x, y, z = E
check(x * x + y * y + z * z - 2 * x + 2 * y - 4 * z - 3 == 0, 'E3 E on S (equation)')
T = (2, 2, 1, -11)
check(sub(E, Om) == (2, 2, 1) and plane_val(T, E) == 0, 'E3 tangent plane at E: 2x+2y+z-11 = 0')
P3 = (2, 1, -2, 0)
check(plane_val(P3, Om) == -3 and dist2_plane(P3, Om) == 1, 'E3 d(Omega,P) = 1')
check(9 - 1 == 8, 'E3 r^2 = 8, r = 2 sqrt 2')
H = proj(P3, Om)
check(H == (F(5, 3), F(-2, 3), F(4, 3)), 'E3 centre H(5/3,-2/3,4/3)')
check(plane_val(P3, H) == 0, 'E3 H in P')
A3, B3 = (1, 0, 1), (0, 2, 1)
w3 = cross(sub(A3, O), sub(B3, O))
check(w3 == (-2, -1, 2), 'E3 OA^OB = (-2,-1,2)')
check(w3 == mul(-1, P3[:3]), 'E3 OA^OB = -n, normal to P')
check(all(plane_val(P3, X) == 0 for X in (O, A3, B3)), 'E3 O, A, B in P')
check(n2(w3) == 9, 'E3 ||OA^OB|| = 3, area OAB = 3/2')
check(F(1, 3) * F(3, 2) * 1 == F(1, 2), 'E3 volume Omega OAB = 1/2')
# P_m tangent: |m - 3| / 3 = 3
ms = [m for m in range(-50, 51) if (F(2 * 1 + (-1) - 2 * 2 + m) ** 2) / 9 == 9]
check(ms == [-6, 12], 'E3 P_m tangent for m = -6 or m = 12')
for m in ms:
    Pm = (2, 1, -2, m)
    Kc = proj(Pm, Om)
    check(n2(sub(Kc, Om)) == 9, f'E3 contact point at distance 3 (m={m})')
check(proj((2, 1, -2, 12), Om) == (-1, -2, 4) and proj((2, 1, -2, -6), Om) == (3, 0, 0), 'E3 contact points')

print(f'all {ok} checks passed')
