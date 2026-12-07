"""Checks every value of PROBABILITES.md (4ème, probabilités sur un ensemble fini, exercises 1 and 2).

Exact fractions; exercise 2 is also counted exhaustively over (die face, pair of balls). Run: python3 -I check_probabilites.py
"""
from fractions import Fraction as F
from itertools import combinations, product
import math

ok = 0


def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit('FAIL: ' + msg)
    ok += 1


def rnd(x, k):
    """Half-up rounding of a Fraction (or float) to k decimals, returned as a Fraction."""
    x = F(x)
    s = 1 if x >= 0 else -1
    q = abs(x) * 10 ** k
    n = int(q)
    if q - n >= F(1, 2):
        n += 1
    return s * F(n, 10 ** k)


# ---------------- Exercise 1: two production lines
pA, pB = F(7, 10), F(3, 10)
dA, dB = F(4, 100), F(6, 100)
check(pA + pB == 1, 'p(A) + p(B) = 1')
check(1 - dA == F(96, 100) and 1 - dB == F(94, 100), 'complements 0.96, 0.94')
pAD, pBD = pA * dA, pB * dB
check(pAD == F(28, 1000), 'p(A inter D) = 0.028')
check(pBD == F(18, 1000), 'p(B inter D) = 0.018')
pD = pAD + pBD
check(pD == F(46, 1000), 'p(D) = 0.046')
pB_D = pBD / pD
check(pB_D == F(18, 46) == F(9, 23), 'p(B/D) = 9/23')
check(rnd(pB_D, 3) == F(391, 1000), 'p(B/D) ~ 0.391')
check(pA * pD == F(322, 10000) and pA * pD != pAD, 'A, D not independent: 0.0322 vs 0.028')
check(dA != pD, 'p(D/A) != p(D)')
pnD = 1 - pD
pAnD = pA * (1 - dA)
check(pnD == F(954, 1000) and pAnD == F(672, 1000), 'p(not D) = 0.954, p(A inter not D) = 0.672')
check(pAnD / pnD == F(112, 159), 'p(A/not D) = 112/159')
check(rnd(F(112, 159), 3) == F(704, 1000), 'p(A/not D) ~ 0.704')
# population model: 1000 parts
partsA, partsB = 700, 300
check(partsA * 4 // 100 == 28 and partsB * 6 // 100 == 18, '1000-part model: 28 + 18 defective')

# ---------------- Exercise 2: die + two urns, exhaustive
U1 = ['R'] * 3 + ['N'] * 2
U2 = ['R'] * 2 + ['N'] * 3
outcomes = []  # (probability, urn index, pair)
for face in range(1, 7):
    urn = U1 if face <= 2 else U2
    pairs = list(combinations(range(5), 2))
    check(len(pairs) == math.comb(5, 2) == 10, 'C(5,2) = 10')
    for pr in pairs:
        outcomes.append((F(1, 6) / len(pairs), 1 if face <= 2 else 2, tuple(urn[i] for i in pr)))
check(sum(p for p, _, _ in outcomes) == 1, 'total probability 1')


def P(pred):
    return sum(p for p, u, c in outcomes if pred(u, c))


E = lambda u, c: u == 1
R = lambda u, c: c == ('R', 'R')
M = lambda u, c: c[0] == c[1]
pE = P(E)
check(pE == F(1, 3) and 1 - pE == F(2, 3), 'p(E) = 1/3, p(not E) = 2/3')
pR_E = P(lambda u, c: E(u, c) and R(u, c)) / pE
pR_nE = P(lambda u, c: not E(u, c) and R(u, c)) / (1 - pE)
check(pR_E == F(3, 10) and F(math.comb(3, 2), math.comb(5, 2)) == F(3, 10), 'p(R/E) = 3/10')
check(pR_nE == F(1, 10) and F(math.comb(2, 2), math.comb(5, 2)) == F(1, 10), 'p(R/not E) = 1/10')
check(1 - pR_E == F(7, 10) and 1 - pR_nE == F(9, 10), 'tree complements 7/10, 9/10')
pR = P(R)
check(pR == F(1, 3) * F(3, 10) + F(2, 3) * F(1, 10) == F(5, 30) == F(1, 6), 'p(R) = 1/6')
pE_R = P(lambda u, c: E(u, c) and R(u, c)) / pR
check(pE_R == F(1, 10) / F(1, 6) == F(3, 5), 'p(E/R) = 3/5')
pM_E = P(lambda u, c: E(u, c) and M(u, c)) / pE
pM_nE = P(lambda u, c: not E(u, c) and M(u, c)) / (1 - pE)
check(pM_E == F(2, 5) and F(math.comb(3, 2) + math.comb(2, 2), 10) == F(2, 5), 'p(M/E) = 4/10 = 2/5')
check(pM_nE == F(2, 5) and F(math.comb(2, 2) + math.comb(3, 2), 10) == F(2, 5), 'p(M/not E) = 2/5')
pM = P(M)
check(pM == F(2, 5), 'p(M) = 2/5')
pEM = P(lambda u, c: E(u, c) and M(u, c))
check(pEM == F(2, 15) == pE * pM, 'E and M independent: 2/15')
check(pEM / pM == F(1, 3), 'vrai: p(E/M) = 1/3')


def p_n(n):
    return 1 - F(5, 6) ** n


# exhaustive check of p_2 over two independent parts
p2 = sum(p1 * q1 for (p1, _, c1), (q1, _, c2) in product(outcomes, outcomes)
         if c1 == ('R', 'R') or c2 == ('R', 'R'))
check(p2 == p_n(2) == F(11, 36), 'p_2 = 1 - (5/6)^2 by enumeration')
check(abs(math.log(0.1) / math.log(5 / 6) - 12.63) < 0.005, 'ln(0.1)/ln(5/6) ~ 12.63')
nmin = next(n for n in range(1, 100) if p_n(n) >= F(9, 10))
check(nmin == 13, 'smallest n with p_n >= 0.9 is 13')
check(rnd(F(5, 6) ** 12, 3) == F(112, 1000) and rnd(F(5, 6) ** 13, 3) == F(93, 1000), '(5/6)^12 ~ 0.112, (5/6)^13 ~ 0.093')

print(f'all {ok} checks passed')
