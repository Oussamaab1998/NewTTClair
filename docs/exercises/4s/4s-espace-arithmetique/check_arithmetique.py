"""Checks every value of ARITHMETIQUE.md (exercises 1 to 5: divisibility, congruences, Bezout, Fermat).

Integers only; every claim about all integers is checked on a full set of residues (or over a long range).
Run: python3 -I check_arithmetique.py
"""
from math import gcd

ok = 0


def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit('FAIL: ' + msg)
    ok += 1


# ---------------- Exercice 1
check(pow(2, 3, 7) == 1, 'E1 2^3 = 1 [7]')
check([pow(2, n, 7) for n in range(9)] == [1, 2, 4] * 3, 'E1 cycle 1, 2, 4 of 2^n mod 7')
check(2026 % 3 == 1 and pow(2, 2026, 7) == 2, 'E1 2^2026 = 2 [7]')
check(all((2 ** (3 * n + 2) + 3) % 7 == 0 for n in range(60)), 'E1 7 | 2^(3n+2)+3')
check(9 % 7 == 2, 'E1 9 = 2 [7]')
check(all((3 ** (2 * n + 1) + 2 ** (n + 2)) % 7 == 0 for n in range(60)), 'E1 7 | 3^(2n+1)+2^(n+2)')
check([r * r % 5 for r in range(5)] == [0, 1, 4, 4, 1], 'E1 squares mod 5: 0 1 4 4 1')
check(all((x * x - 3) % 5 != 0 for x in range(-200, 200)), 'E1 x^2 - 5y = 3 has no solution')
check(all((5 * n + 2) ** 2 % 5 == 4 for n in range(20)), 'E1 (5n+2)^2 = 4 [5]')

# ---------------- Exercice 2
for n in range(0, 500):
    a, b = n + 4, 2 * n + 3
    check(2 * a - b == 5, 'E2 2a - b = 5')
    g = gcd(a, b)
    check(g in (1, 5), 'E2 gcd in {1,5}')
    check((g == 5) == (n % 5 == 1), 'E2 gcd = 5 <=> n = 1 [5]')
check(gcd(2030, 4055) == 5 and 2026 % 5 == 1, 'E2 gcd(2030, 4055) = 5')
check([pow(3, n, 5) for n in range(8)] == [1, 3, 4, 2] * 2, 'E2 cycle 1 3 4 2 of 3^n mod 5')
check(2026 % 4 == 2 and pow(3, 2026, 5) == 4, 'E2 3^2026 = 4 [5]')
check([n for n in range(40) if pow(3, n, 5) == 4] == list(range(2, 40, 4)), 'E2 3^n = 4 [5] <=> n = 2 [4]')
check(81 % 10 == 1 and all((3 ** (4 * n + 2) + 1) % 10 == 0 for n in range(40)), 'E2 10 | 3^(4n+2)+1')
sel = [n for n in range(41) if gcd(n + 4, 2 * n + 3) == 5 and pow(3, n, 5) == 4]
check(sel == [6, 26], 'E2 n in [0,40]: 6 and 26')
check(all(n % 20 == 6 for n in sel), 'E2 n = 6 [20]')

# ---------------- Exercice 3
check(17 * 5 - 12 * 7 == 1, 'E3 17*5 - 12*7 = 1 (Euclid)')
check([17 - 12, 12 - 2 * 5, 5 - 2 * 2] == [5, 2, 1], 'E3 Euclid remainders 5, 2, 1')
check(17 * 3 - 12 * 4 == 3, 'E3 (3,4) is a solution')
check(17 * 15 - 12 * 21 == 3 and (15 - 3) % 12 == 0 and (21 - 4) == 17, 'E3 (15,21) = 3*(5,7) is a solution, k = m + 1')
sols = [(x, y) for x in range(-100, 101) for y in range(-200, 201) if 17 * x - 12 * y == 3]
check(sols == [(3 + 12 * k, 4 + 17 * k) for k in range(-8, 9) if -100 <= 3 + 12 * k <= 100 and -200 <= 4 + 17 * k <= 200],
      'E3 general solution (3+12k, 4+17k)')
check([(x, y) for x, y in sols if 0 < x < 50] == [(3, 4), (15, 21), (27, 38), (39, 55)], 'E3 four solutions with 0 < x < 50')
for k in range(-30, 30):
    x, y = 3 + 12 * k, 4 + 17 * k
    check(gcd(x, y) == (3 if k % 3 == 1 else 1), f'E3 gcd(x,y) = 3 iff k = 1 [3] (k={k})')

# ---------------- Exercice 4
check(11 * 4 - 8 * 5 == 4, 'E4 (4,5) solution of 11x - 8y = 4')
check(11 * 3 - 8 * 4 == 1, 'E4 Euclid: 11*3 - 8*4 = 1')
sols = [(x, y) for x in range(-100, 101) for y in range(-200, 201) if 11 * x - 8 * y == 4]
check(all((x - 4) % 8 == 0 and y == 5 + 11 * ((x - 4) // 8) for x, y in sols), 'E4 general solution (4+8k, 5+11k)')
check(len(sols) == len([k for k in range(-20, 20) if -100 <= 4 + 8 * k <= 100]), 'E4 every k gives a solution')
Ns = [N for N in range(0, 2000) if N % 11 == 3 and N % 8 == 7]
check(all(N % 88 == 47 for N in Ns) and Ns[:3] == [47, 135, 223], 'E4 N = 47 [88]')
check([N for N in Ns if 250 <= N <= 350] == [311], 'E4 between 250 and 350: 311')
check(311 == 11 * 28 + 3 and 311 == 8 * 38 + 7, 'E4 311 = 11*28+3 = 8*38+7')
for k in range(-40, 40):
    x, y = 4 + 8 * k, 5 + 11 * k
    g = gcd(x, y)
    check(4 % g == 0, 'E4 gcd divides 4')
    check((g == 4) == (k % 4 == 1), f'E4 gcd = 4 iff k = 1 [4] (k={k})')
check((4 + 8 * 1, 5 + 11 * 1) == (12, 16) and (4 + 8 * 5, 5 + 11 * 5) == (44, 60), 'E4 first solutions with gcd 4')

for j in range(-5, 5):
    x, y = 12 + 32 * j, 16 + 44 * j
    check(11 * x - 8 * y == 4 and gcd(x, y) == 4, 'E4 (12+32j, 16+44j) solutions with gcd 4')

# ---------------- Exercice 5 (Maths)
check(all(pow(a, 10, 11) == 1 for a in range(1, 11)), 'E5 Fermat a^10 = 1 [11]')
check(2026 == 10 * 202 + 6 and pow(2, 2026, 11) == 9, 'E5 2^2026 = 9 [11]')
check(all((n ** 11 - n) % 11 == 0 for n in range(-50, 50)), 'E5 11 | n^11 - n')
check(7 * 8 % 11 == 1, 'E5 inverse of 7 mod 11 is 8')
check([x for x in range(11) if 7 * x % 11 == 5] == [7], 'E5 7x = 5 [11] <=> x = 7 [11]')
check(8 * 5 % 11 == 7, 'E5 x = 8*5 = 40 = 7 [11]')
check(3 * 7 == 21 == 2 * 10 + 1, 'E5 21 = 2*10 + 1')
check(pow(5, 7, 11) == 3, 'E5 5^7 = 3 [11]')
check([25 % 11, 81 % 11, 9 * 3 * 5 % 11] == [3, 4, 3], 'E5 5^2 = 3, 5^4 = 9, 5^7 = 9*3*5 = 3')
check([x for x in range(11) if pow(x, 3, 11) == 5] == [3], 'E5 x^3 = 5 [11] <=> x = 3 [11]')
check(all(pow(x, 21, 11) == x % 11 for x in range(-60, 60)), 'E5 x^21 = x [11] for every x')
check(all((n ** 11 - n) % 66 == 0 for n in range(66)), 'E5 66 | n^11 - n (all residues mod 66)')
check(all((n ** 11 - n) % 2 == 0 and (n ** 11 - n) % 3 == 0 for n in range(6)), 'E5 2 and 3 divide n^11 - n')
check(all(pow(n, 2, 3) == 1 and pow(n, 10, 3) == 1 for n in (1, 2)), 'E5 n^2 = 1, n^10 = 1 [3] when 3 does not divide n')

print(f'all {ok} checks passed')
