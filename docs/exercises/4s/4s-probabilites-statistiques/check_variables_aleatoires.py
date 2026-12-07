"""Checks every value of VARIABLES_ALEATOIRES.md (4ème, variables aléatoires, exercises 3 and 4).

Exact fractions and exhaustive counting; values with ln and exp are checked numerically and through their rounding.
Run: python3 -I check_variables_aleatoires.py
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
    """Half-up rounding to k decimals, as a Fraction."""
    x = F(x)
    s = 1 if x >= 0 else -1
    q = abs(x) * 10 ** k
    n = int(q)
    if q - n >= F(1, 2):
        n += 1
    return s * F(n, 10 ** k)


# ---------------- Exercise 3: game gain X
urn = ['B'] * 4 + ['R'] * 2
pairs = list(combinations(range(6), 2))
check(len(pairs) == 15 == math.comb(6, 2), 'C(6,2) = 15')
law = {}
for pr in pairs:
    reds = sum(urn[i] == 'R' for i in pr)
    x = 5 * reds - 3
    law[x] = law.get(x, 0) + F(1, 15)
check(sorted(law) == [-3, 2, 7], 'X takes -3, 2, 7')
check(law[-3] == F(6, 15) == F(2, 5) and law[2] == F(8, 15) and law[7] == F(1, 15), 'law 6/15, 8/15, 1/15')
check(F(math.comb(4, 2), 15) == law[-3] and F(2 * 4, 15) == law[2] and F(math.comb(2, 2), 15) == law[7], 'law by combinations')
check(sum(law.values()) == 1, 'sum of law = 1')
E = sum(x * p for x, p in law.items())
check(E == F(5, 15) == F(1, 3) and E > 0, 'E(X) = 1/3 > 0')
check(-3 * 6 + 2 * 8 + 7 * 1 == 5, 'numerator -18 + 16 + 7 = 5')
E2 = sum(x * x * p for x, p in law.items())
check(E2 == 9 and 54 + 32 + 49 == 135, 'E(X^2) = 135/15 = 9')
V = E2 - E ** 2
check(V == F(80, 9), 'V(X) = 80/9')
check(abs(math.sqrt(80 / 9) - 4 * math.sqrt(5) / 3) < 1e-12, 'sigma = 4 sqrt5 / 3')
check(rnd(math.sqrt(80 / 9), 3) == F(2981, 1000), 'sigma ~ 2.981')
# uniform on [0, 6]
U = lambda c, d: F(d - c, 6)
check(U(3, 5) == F(1, 3), 'p(3<=T<=5) = 1/3')
check(U(4, 6) == F(1, 3), 'p(T>4) = 1/3')
check(U(3, 5) / U(3, 6) == F(2, 3), 'p(T<=5 / T>=3) = 2/3')

# ---------------- Exercise 4 part A: binomial B(10, 0.05)
p = F(5, 100)
q = 1 - p
b = lambda n, k: math.comb(n, k) * p ** k * q ** (n - k)
check(sum(b(10, k) for k in range(11)) == 1, 'binomial sums to 1')
# exhaustive check of the binomial law for 10 independent Bernoulli trials
counts = {}
for w in product([0, 1], repeat=10):
    k = sum(w)
    counts[k] = counts.get(k, 0) + p ** k * q ** (10 - k)
check(all(counts[k] == b(10, k) for k in range(11)), 'binomial law by enumeration of 2^10 outcomes')
check(b(10, 0) == q ** 10 and rnd(q ** 10, 3) == F(599, 1000), 'p(X=0) ~ 0.599')
check(rnd(1 - q ** 10, 3) == F(401, 1000), 'p(X>=1) ~ 0.401')
check(math.comb(10, 2) == 45 and b(10, 2) == 45 * F(25, 10000) * q ** 8, 'p(X=2) = 45 * 0.0025 * 0.95^8')
check(rnd(b(10, 2), 3) == F(75, 1000), 'p(X=2) ~ 0.075')
EX = sum(k * b(10, k) for k in range(11))
VX = sum(k * k * b(10, k) for k in range(11)) - EX ** 2
check(EX == F(1, 2) == 10 * p, 'E(X) = 0.5')
check(VX == F(475, 1000) == 10 * p * q, 'V(X) = 0.475')
check(abs(math.log(0.05) / math.log(0.95) - 58.40) < 0.005, 'ln 0.05 / ln 0.95 ~ 58.40')
nmin = next(n for n in range(1, 500) if 1 - q ** n >= F(95, 100))
check(nmin == 59, 'smallest n = 59')
check(rnd(q ** 58, 4) == F(510, 10000) and rnd(q ** 59, 4) == F(485, 10000), '0.95^58 ~ 0.0510, 0.95^59 ~ 0.0485')

# ---------------- Exercise 4 part B: exponential law, p(D > 2) = 0.8
lam = -0.5 * math.log(0.8)
check(abs(math.exp(-2 * lam) - 0.8) < 1e-12, 'e^(-2 lambda) = 0.8')
check(rnd(lam, 3) == F(112, 1000), 'lambda ~ 0.112')
check(abs(math.log(1.25) - (-math.log(0.8))) < 1e-12, '-ln 0.8 = ln 1.25')
check(abs((1 - math.exp(-4 * lam)) - 0.36) < 1e-12 and 1 - F(8, 10) ** 2 == F(36, 100), 'p(D<=4) = 0.36')
check(abs(math.exp(-5 * lam) / math.exp(-3 * lam) - 0.8) < 1e-12, 'p(D>5 / D>3) = 0.8')
t = math.log(2) / lam
check(abs(t - 2 * math.log(2) / math.log(1.25)) < 1e-12, 't = 2 ln2 / ln 1.25')
check(rnd(t, 3) == F(6213, 1000), 't ~ 6.213 years')
months = t * 12
check(rnd(months, 1) == F(746, 10) and round(months) == 75 and divmod(75, 12) == (6, 3), '~74.6 months -> 75 months = 6 years 3 months')
check(abs(1 - math.exp(-lam * t) - 0.5) < 1e-12, 'p(D<=t) = 0.5')
check(round(math.log(2) / 0.112 * 12) == 74, 'rounded lambda 0.112 would give 74 months: statement asks for exact lambda')
check(F(8, 10) ** 3 == F(512, 1000), 'three components: 0.8^3 = 0.512')

print(f'all {ok} checks passed')
