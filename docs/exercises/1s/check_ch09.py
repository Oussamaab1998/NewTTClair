"""Checks every value used in CH09_ACTIVITES_NUMERIQUES_I.md (1ère année, Activités numériques I)."""
from fractions import Fraction as F
from itertools import product
import math

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def is_prime(n):
    return n >= 2 and all(n % p for p in range(2, int(math.isqrt(n)) + 1))

def factor(n):
    out, p = {}, 2
    while n > 1:
        while n % p == 0:
            out[p] = out.get(p, 0) + 1
            n //= p
        p += 1
    return out

def rebuild(fac):
    r = 1
    for p, e in fac.items():
        r *= p ** e
    return r

def divisors(n):
    return [d for d in range(1, n + 1) if n % d == 0]

# ================= Exercice 1 =================
a, b = 756, 1176
# 1. decompositions
check(factor(a) == {2: 2, 3: 3, 7: 1}, "756 = 2^2 * 3^3 * 7")
check(factor(b) == {2: 3, 3: 1, 7: 2}, "1176 = 2^3 * 3 * 7^2")
check(rebuild({2: 2, 3: 3, 7: 1}) == 756 and rebuild({2: 3, 3: 1, 7: 2}) == 1176, "rebuild")
check(all(is_prime(p) for p in (2, 3, 7)), "facteurs premiers")
# divisions successives affichees dans le corrige
check([756 // 2, 378 // 2, 189 // 3, 63 // 3, 21 // 3, 7 // 7] == [378, 189, 63, 21, 7, 1], "divisions de 756")
check([1176 // 2, 588 // 2, 294 // 2, 147 // 3, 49 // 7, 7 // 7] == [588, 294, 147, 49, 7, 1], "divisions de 1176")
# 2. PGCD, PPCM
g = 2 ** 2 * 3 * 7
l = 2 ** 3 * 3 ** 3 * 7 ** 2
check(g == 84 and math.gcd(a, b) == 84, "PGCD = 84")
check(l == 10584 and a * b // math.gcd(a, b) == 10584, "PPCM = 10584")
check(min(m for m in range(b, 20000, b) if m % a == 0) == 10584, "PPCM brute force (premier multiple de 1176 divisible par 756)")
check(max(d for d in divisors(a) if b % d == 0) == 84, "PGCD brute force")
check(g * l == a * b == 889056, "PGCD x PPCM = 756 x 1176 = 889056")
# Euclide
rows = []
x, y = b, a
while y:
    rows.append((x, y, x // y, x % y))
    x, y = y, x % y
check(rows == [(1176, 756, 1, 420), (756, 420, 1, 336), (420, 336, 1, 84), (336, 84, 4, 0)], "algorithme d'Euclide")
check(x == 84, "dernier reste non nul = 84")
# 3. fractions
check(F(756, 1176) == F(9, 14) and 756 // 84 == 9 and 1176 // 84 == 14 and math.gcd(9, 14) == 1, "756/1176 = 9/14 irreductible")
check(10584 // 756 == 14 and 10584 // 1176 == 9, "facteurs vers le denominateur commun")
s = F(5, 756) + F(1, 1176)
check(s == F(79, 10584) and s.numerator == 79 and s.denominator == 10584, "5/756 + 1/1176 = 79/10584 irreductible")
check(5 * 14 + 9 == 79, "70 + 9 = 79")
check(79 % 2 == 1 and 79 % 3 == 1 and 79 % 7 == 2, "79 = 2*39+1 = 3*26+1 = 7*11+2")
check(math.gcd(79, 10584) == 1, "PGCD(79, 10584) = 1")
# 4. 9/14 : division posee
r = 9
steps = []
for _ in range(7):
    q, r2 = divmod(10 * r, 14)
    steps.append((10 * r, q, r2))
    r = r2
check(steps == [(90, 6, 6), (60, 4, 4), (40, 2, 12), (120, 8, 8), (80, 5, 10), (100, 7, 2), (20, 1, 6)], "division de 9 par 14")
check(steps[0][2] == steps[-1][2] == 6, "le reste 6 reapparait")
# all remainders ever produced (simulate many steps): never 0
r, seen = 9, set()
for _ in range(500):
    r = (10 * r) % 14
    seen.add(r)
check(0 not in seen and seen == {6, 4, 12, 8, 10, 2}, "restes jamais nuls : 6, 4, 12, 8, 10, 2")
check(all((9 * 10 ** n) % 14 != 0 for n in range(0, 200)), "9/14 n'est pas N/10^n (n < 200)")
check(7 in factor(14) and 7 not in factor(9 * 10 ** 12), "7 divise 14 mais pas 9 x 10^n")
def digit(n):  # n-th digit after the decimal point of 9/14
    return (9 * 10 ** n // 14) % 10
check("".join(str(digit(n)) for n in range(1, 14)) == "6428571428571", "9/14 = 0.6428571428571...")
check(all(digit(n) == int("428571"[(n - 2) % 6]) for n in range(2, 400)), "bloc 428571 periodique a partir du 2e chiffre")
check(99 == 6 * 16 + 3 and "428571"[3 - 1] == "8" and digit(100) == 8, "100e chiffre = 8")
x = F(9, 14)
for v in (F(64, 100), F(65, 100)):
    check(v - F(1, 100) <= x <= v + F(1, 100), "valeur approchee a 10^-2 pres : %s" % v)
check(not (F(66, 100) - F(1, 100) <= x), "0.66 ne convient pas (contre-controle)")
check(F(642, 1000) <= x < F(643, 1000) and digit(4) == 8, "0.642... avec 4e chiffre 8")
check(F(6425, 10000) <= x < F(6435, 10000), "arrondi au millieme = 0.643")
# 5. carre et cube
def is_square(n):
    return math.isqrt(n) ** 2 == n
def is_cube(n):
    c = round(n ** (1 / 3))
    return any((c + t) ** 3 == n for t in (-1, 0, 1))
check(min(k for k in range(1, 1000) if is_square(756 * k)) == 21, "plus petit k : 756k carre -> 21")
check(756 * 21 == 15876 == 126 ** 2 and 126 == 2 * 3 ** 2 * 7, "756 x 21 = 126^2")
check(factor(15876) == {2: 2, 3: 4, 7: 2}, "15876 = 2^2 3^4 7^2")
check(min(k for k in range(1, 1000) if is_cube(1176 * k)) == 63, "plus petit k' : 1176k' cube -> 63")
check(1176 * 63 == 74088 == 42 ** 3 and 42 == 2 * 3 * 7 and 63 == 3 ** 2 * 7, "1176 x 63 = 42^3")
check(factor(74088) == {2: 3, 3: 3, 7: 3}, "74088 = 2^3 3^3 7^3")
# admitted criterion, tested on many integers
for n in range(2, 3000):
    fac = factor(n)
    check(is_square(n) == all(e % 2 == 0 for e in fac.values()), "critere carre")
    check(is_cube(n) == all(e % 3 == 0 for e in fac.values()), "critere cube")

# ================= Exercice 2 (basic) =================
check(91 == 7 * 13 and not is_prime(91), "91 = 7 x 13 n'est pas premier")
check(2 ** 3 * 3 * 5 == 120 == 12 * 10, "120 = 12 x 10")
check(51 == 3 * 17 and 85 == 5 * 17 and math.gcd(51, 85) == 17 and F(51, 85) == F(3, 5), "51/85 = 3/5")
check(F(7, 40) == F(175, 1000) and 40 * 25 == 1000, "7/40 = 0.175")
check(factor(180) == {2: 2, 3: 2, 5: 1} and factor(84) == {2: 2, 3: 1, 7: 1}, "180 et 84 decomposes")
check(math.gcd(180, 84) == 12 and math.lcm(180, 84) == 1260, "PGCD 12, PPCM 1260")
check(divmod(180, 84) == (2, 12) and divmod(84, 12) == (7, 0), "Euclide 180, 84")
check(F(84, 180) == F(7, 15) and math.gcd(7, 15) == 1, "84/180 = 7/15")
check(1260 == 84 * 15 == 180 * 7, "1260 = 84 x 15 = 180 x 7")
check(F(1, 84) + F(1, 180) == F(22, 1260) == F(11, 630), "1/84 + 1/180 = 11/630")
check(factor(630) == {2: 1, 3: 2, 5: 1, 7: 1} and is_prime(11) and math.gcd(11, 630) == 1, "11/630 irreductible")
check(F(36, 100000) * 5 * 10 ** 8 == F(18, 10) * 10 ** 5, "A = 1.8 x 10^5")
check(F(4500) * F(1, 10 ** 7) == F(45, 10) * F(1, 10 ** 4), "B = 4.5 x 10^-4")
r, digits = 22 % 7, []
check(22 // 7 == 3 and r == 1, "22 = 7 x 3 + 1")
steps = []
for _ in range(4):
    q, r2 = divmod(10 * r, 7)
    steps.append((10 * r, q, r2)); digits.append(q); r = r2
check(steps == [(10, 1, 3), (30, 4, 2), (20, 2, 6), (60, 8, 4)], "division de 22 par 7")
check(F(31428, 10000) < F(22, 7) < F(31429, 10000), "22/7 = 3.1428...")
check(abs(F(22, 7) - F(314, 100)) < F(5, 1000) and abs(F(22, 7) - F(3143, 1000)) < F(5, 10000), "arrondis 3.14 et 3.143")

# ================= Exercice 3 (hard) =================
sols = [(x, y) for x in range(10) for y in range(10) if (7000 + 100 * x + 20 + y) % 5 == 0 and (7000 + 100 * x + 20 + y) % 9 == 0]
check(sorted(sols) == [(0, 0), (4, 5), (9, 0)], "couples (0,0), (4,5), (9,0)")
Ns = [7020, 7920, 7425]
check(sorted(7000 + 100 * x + 20 + y for x, y in sols) == sorted(Ns), "N = 7020, 7920, 7425")
check(factor(7020) == {2: 2, 3: 3, 5: 1, 13: 1}, "7020 decompose")
check(factor(7920) == {2: 4, 3: 2, 5: 1, 11: 1}, "7920 decompose")
check(factor(7425) == {3: 3, 5: 2, 11: 1}, "7425 decompose")
check([n // 45 for n in Ns] == [156, 176, 165] and all(n % 45 == 0 for n in Ns), "divisibles par 45")
check(math.gcd(math.gcd(7020, 7920), 7425) == 45, "PGCD des trois = 45")
for n in range(1, 500):
    check(F(2 * n + 90, n) == 2 + F(90, n), "(2n+90)/n = 2 + 90/n")
okn = [n for n in range(1, 1000) if (2 * n + 90) % n == 0]
check(okn == [1, 2, 3, 5, 6, 9, 10, 15, 18, 30, 45, 90] == divisors(90), "12 diviseurs de 90")
check(factor(90) == {2: 1, 3: 2, 5: 1} and 2 * 3 * 2 == 12, "90 = 2 x 3^2 x 5")
okm = [n for n in range(0, 1000) if (3 * n + 20) % (n + 2) == 0]
check(okm == [0, 5, 12], "(3n+20)/(n+2) entier : n = 0, 5, 12")
check([(3 * n + 20) // (n + 2) for n in okm] == [10, 5, 4], "valeurs 10, 5, 4")
for n in range(0, 40):
    a = 7 * 2 ** (3 * n + 1) + 8 ** (n + 1)
    check(a == 22 * 8 ** n == 2 ** (3 * n + 1) * 11, "a = 22 x 8^n = 2^(3n+1) x 11")
    check(math.gcd(a, 1320) == (88 if n >= 1 else 22), "PGCD(a, 1320)")
check(factor(1320) == {2: 3, 3: 1, 5: 1, 11: 1}, "1320 = 2^3 x 3 x 5 x 11")
check(1320 == 22 * 60, "22 divise 1320")
a1 = 7 * 2 ** 4 + 8 ** 2
check(a1 == 176 and factor(176) == {2: 4, 11: 1}, "a = 176 pour n = 1")
check(math.lcm(176, 1320) == 2640 and 88 * 2640 == 176 * 1320 == 232320, "PPCM 2640")
check(F(176, 1320) == F(2, 15), "176/1320 = 2/15")
print(f"all {ok} checks passed")
