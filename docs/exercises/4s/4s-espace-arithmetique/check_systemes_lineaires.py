"""Checks every value of SYSTEMES_LINEAIRES.md (exercises 1 and 2, 4s-si.systemes-lineaires).

Exact fractions for every matrix product, determinant, inverse and solution. Run: python3 -I check_systemes_lineaires.py
"""
from fractions import Fraction as F

ok = 0


def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit('FAIL: ' + msg)
    ok += 1


def mm(A, B):
    return [[sum(F(A[i][k]) * B[k][j] for k in range(len(B))) for j in range(len(B[0]))] for i in range(len(A))]


def lin(*terms):
    """sum of k * M for (k, M) pairs"""
    n = len(terms[0][1])
    return [[sum(F(k) * M[i][j] for k, M in terms) for j in range(n)] for i in range(n)]


def det3(A):
    a, b, c = A[0]; d, e, f = A[1]; g, h, i = A[2]
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)


I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
O3 = [[0] * 3 for _ in range(3)]
col = lambda *v: [[F(x)] for x in v]

# ---------------- Exercice 1
N = [[3, 1], [5, 2]]
check(3 * 2 - 1 * 5 == 1, 'E1 det N = 1')
Ninv = [[2, -1], [-5, 3]]
check(mm(N, Ninv) == [[1, 0], [0, 1]] and mm(Ninv, N) == [[1, 0], [0, 1]], 'E1 N^-1')
check(mm(Ninv, col(4, 7)) == col(1, 1), 'E1 3x+y=4, 5x+2y=7 -> (1,1)')

M = [[0, 1, 1], [-3, 4, 1], [-3, 1, 4]]
check(det3(M) == 18, 'E1 det M = 18')
M2 = mm(M, M)
check(M2 == [[-6, 5, 5], [-15, 14, 5], [-15, 5, 14]], 'E1 M^2')
check(lin((1, M2), (-5, M), (6, I3)) == O3, 'E1 M^2 - 5M + 6I = O')
Minv = [[F(x, 6) for x in r] for r in [[5, -1, -1], [3, 1, -1], [3, -1, 1]]]
check(lin((5, I3), (-1, M)) == [[5, -1, -1], [3, 1, -1], [3, -1, 1]], 'E1 5I - M')
check(mm(M, Minv) == I3 and mm(Minv, M) == I3, 'E1 M^-1 = (5I - M)/6')
check(mm(Minv, col(1, 4, -5)) == col(1, 2, -1), 'E1 solution (1, 2, -1)')
check(mm(M, col(1, 2, -1)) == col(1, 4, -5), 'E1 M (1,2,-1) = (1,4,-5)')
M3 = mm(M2, M)
check(M3 == lin((19, M), (-30, I3)), 'E1 M^3 = 19M - 30I')

# ---------------- Exercice 2
def A(al):
    return [[1, 1, 1], [4, 2, 1], [al, 3, 1]]


for al in range(-20, 21):
    check(det3(A(al)) == 7 - al, f'E2 det A_alpha = 7 - alpha (alpha={al})')
A9 = A(9)
B = [[1, -2, 1], [-5, 8, -3], [6, -6, 2]]
check(mm(A9, B) == lin((2, I3)), 'E2 A x B = 2 I3')
Ainv = [[F(x, 2) for x in r] for r in B]
check(mm(A9, Ainv) == I3 and mm(Ainv, A9) == I3, 'E2 A^-1 = B/2')
check(mm(Ainv, col(2, 3, 6)) == col(1, -2, 3), 'E2 (a,b,c) = (1,-2,3)')
f = lambda x: x * x - 2 * x + 3
check([f(1), f(2), f(3)] == [2, 3, 6], 'E2 parabola through (1,2), (2,3), (3,6)')
check(f(4) == 11 and f(0) == 3, 'E2 f(4) = 11, f(0) = 3')
check(min(f(F(k, 10)) for k in range(-50, 50)) == 2 and f(1) == 2, 'E2 vertex (1, 2)')

print(f'all {ok} checks passed')
