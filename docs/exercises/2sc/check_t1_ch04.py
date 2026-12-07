"""Checks every value used in exercises T1 ch4 (2ème Sciences, arithmétique et dénombrement)."""
from itertools import permutations, combinations, product
from math import gcd

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def digits(n):
    return [int(c) for c in str(n)]

def crit_rem(n, m):
    """Remainder of n by m, computed ONLY with the textbook criterion (never n % m)."""
    s = str(n)
    if m in (2, 5):
        return int(s[-1]) % m
    if m in (4, 25):
        return int(s[-2:]) % m
    if m == 8:
        return int(s[-3:]) % m
    if m in (3, 9):
        return sum(digits(n)) % m
    if m == 11:
        r = digits(n)[::-1]
        d = sum(r[0::2]) - sum(r[1::2])
        p = 0
        while d + 11 * p < 0:
            p += 1
        return (d + 11 * p) % 11
    raise ValueError(m)

def s1_s2(n):
    r = digits(n)[::-1]
    return sum(r[0::2]), sum(r[1::2])

# the criteria themselves agree with true remainders on many integers
for n in list(range(100, 5000)) + [7425, 3868091, 74251, 918273, 123454321]:
    for m in (2, 3, 4, 5, 8, 9, 11, 25):
        check(crit_rem(n, m) == n % m, f"criterion {m} on {n}")

# ---------- Ex1 Q1 a) : 7425
n = 7425
check(int(str(n)[-1]) == 5 and int(str(n)[-2:]) == 25 and int(str(n)[-3:]) == 425, "last digits of 7425")
check(25 == 4 * 6 + 1 and 425 == 8 * 53 + 1, "25 = 4*6+1, 425 = 8*53+1")
check(sum(digits(n)) == 18, "digit sum 18")
check(s1_s2(n) == (9, 9), "S1 = S2 = 9 for 7425")
divisible = {m for m in (2, 3, 4, 5, 8, 9, 11, 25) if crit_rem(n, m) == 0}
check(divisible == {3, 5, 9, 11, 25}, "7425 divisible by 3,5,9,11,25 only")
check(n == 27 * 275 == 3 ** 3 * 5 ** 2 * 11, "7425 = 27*275 = 3^3*5^2*11")

# ---------- Ex1 Q1 b) : N = 3868091
N = 3868091
claimed = {2: 1, 5: 1, 4: 3, 25: 16, 8: 3, 3: 2, 9: 8, 11: 7}
for m, r in claimed.items():
    check(crit_rem(N, m) == r and N % m == r, f"remainder of N by {m}")
check(91 == 4 * 22 + 3 and 91 == 25 * 3 + 16 and 91 == 8 * 11 + 3, "91 divisions")
check(sum(digits(N)) == 35 and 35 == 3 * 11 + 2 and 35 == 9 * 3 + 8, "digit sum 35")
check(s1_s2(N) == (10, 25), "S1 = 10, S2 = 25")
check(-15 + 11 * 1 == -4 < 0 <= -15 + 11 * 2 == 7, "p = 2 is the smallest, -15 + 22 = 7")
check(N == 11 * 351644 + 7, "N = 11*351644 + 7")

# ---------- Ex1 Q2 a) : 4c17 has remainder 3 by 9
sol = [c for c in range(10) if int(f"4{c}17") % 9 == 3]
check(sol == [0, 9], "c in {0, 9}")
check([12 + c for c in range(10) if (12 + c) % 9 == 3] == [12, 21], "12 + c in {12, 21}")
check(4017 == 9 * 446 + 3 and 4917 == 9 * 546 + 3, "4017, 4917 controls")

# ---------- Ex1 Q2 b) : 6a3b divisible by 4 and 11
sol = [(a, b) for a in range(10) for b in range(10)
       if int(f"6{a}3{b}") % 4 == 0 and int(f"6{a}3{b}") % 11 == 0]
check(sorted(sol) == [(3, 6), (7, 2)], "(a,b) = (7,2) or (3,6)")
check([b for b in range(10) if (30 + b) % 4 == 0] == [2, 6], "b in {2, 6}")
check(all(s1_s2(int(f"6{a}3{b}")) == (a + b, 9) for a in range(10) for b in range(10)), "S1 = a+b, S2 = 9")
check([(a, b) for a in range(10) for b in range(10) if crit_rem(int(f"6{a}3{b}"), 11) == 0]
      == [(a, b) for a in range(10) for b in range(10) if a + b == 9], "11 | 6a3b <=> a+b = 9")
check(all(2 <= a + b + 2 <= 10 for a in range(10) for b in range(10) if a + b < 9), "case d < 0 gives 2..10")
check(6732 == 4 * 1683 == 11 * 612 and 6336 == 4 * 1584 == 11 * 576, "6732, 6336 controls")

# ---------- Ex1 Q3 : x = n + 3, y = 2n + 1
for n in range(0, 3000):
    x, y = n + 3, 2 * n + 1
    check(2 * x - y == 5 and 2 * x >= y, "2x - y = 5")
    g = gcd(x, y)
    check(g in (1, 5), "gcd in {1,5}")
    check((g == 5) == (n % 10 in (2, 7)), "gcd = 5 <=> last digit 2 or 7")
    check((x % 5 == 0) == ((n % 10 + 3) in (5, 10)), "5 | n+3 <=> u+3 in {5,10}")
check(2012 + 3 == 2015 and 2 * 2012 + 1 == 4025 and gcd(2015, 4025) == 5, "PGCD(2015, 4025) = 5")
check(2026 + 3 == 2029 and 2 * 2026 + 1 == 4053 and gcd(2029, 4053) == 1, "PGCD(2029, 4053) = 1")

# ---------- Ex1 Q4 : squares modulo 4
for k in range(0, 2000):
    check((2 * k) ** 2 == 4 * k * k, "even square")
    check((2 * k + 1) ** 2 == 4 * (k * k + k) + 1, "odd square")
check({n * n % 4 for n in range(5000)} == {0, 1}, "n^2 mod 4 in {0,1}")
tree = {(r, s): (r + s) % 4 for r in (0, 1) for s in (0, 1)}
check(tree == {(0, 0): 0, (0, 1): 1, (1, 0): 1, (1, 1): 2}, "tree of a^2 + b^2 mod 4")
check({(a * a + b * b) % 4 for a in range(300) for b in range(300)} == {0, 1, 2}, "a^2+b^2 mod 4 in {0,1,2}")
check(int(str(74251)[-2:]) == 51 and 51 == 4 * 12 + 3 and 74251 % 4 == 3, "74251 has remainder 3 by 4")
squares = {a * a for a in range(0, 273)}
check(272 ** 2 < 74251 < 273 ** 2, "a <= 272")
check(not any(74251 - s in squares for s in squares), "74251 is not a sum of two squares (brute force)")

# ---------- Ex2 (A5) : base
sol = [(a, b) for a in range(10) for b in range(10) if (5000 + 100 * a + 60 + b) % 5 == 0 and (5000 + 100 * a + 60 + b) % 9 == 0]
check(sol == [(2, 5), (7, 0)], "1 (a, b) = (7, 0), (2, 5)")
check(5760 % 45 == 0 and 5265 % 45 == 0 and 5 + 7 + 6 == 18 and 5 + 2 + 6 + 5 == 18, "1 5760 and 5265")
check(2347 % 9 == 7 and 2 + 3 + 4 + 7 == 16 and 2347 % 4 == 3 and 47 % 4 == 3, "2 remainders 7 and 3")
check(all(n * n + 5 * n + 9 == (n + 2) * (n + 3) + 3 for n in range(500)), "3a identity")
check([n for n in range(2000) if (n * n + 5 * n + 9) % (n + 2) == 0] == [1], "3b only n = 1")
check(all(n * (n + 1) % 2 == 0 for n in range(2000)), "4 n(n + 1) even")

# ---------- Ex3 (A5) : difficile
for n in range(3000):
    a, b = 3 * n + 5, 5 * n + 14
    check(5 * a - 3 * b == -17, "1a 5a - 3b = -17")
    g = gcd(a, b)
    check(g in (1, 17), "1a gcd in {1, 17}")
    check((g == 17) == (n % 17 == 4), "1b gcd = 17 <=> n = 17k + 4")
check(gcd(17, 34) == 17 and gcd(20, 39) == 1, "1c n = 4 and n = 5")
for n in range(3000):
    check(n ** 5 - n == (n - 1) * n * (n + 1) * (n * n + 1), "2a factorisation")
    check((n ** 5 - n) % 10 == 0 and (n ** 5) % 10 == n % 10, "2d 10 | n^5 - n, same units digit")
for r in range(5):
    fac = [(r - 1) % 5, r % 5, (r + 1) % 5, (r * r + 1) % 5]
    check(0 in fac, "2c a factor divisible by 5 for remainder %d" % r)
check([(r, (r * r + 1) % 5) for r in (2, 3)] == [(2, 0), (3, 0)], "2c r = 2, 3 : n^2 + 1")
sols = [n for n in range(1000) if n % 3 == 2 and n % 4 == 3 and n % 5 == 4]
check(sols == [60 * k - 1 for k in range(1, 17)], "3b n = 60k - 1")
check(sols[0] == 59 and 59 == 3 * 19 + 2 == 4 * 14 + 3 == 5 * 11 + 4, "3b smallest 59")
check([n for n in sols if 100 <= n <= 300] == [119, 179, 239, 299], "3c between 100 and 300")

# ---------- A6 row 14 : Ex3 Q1b, n - 4 >= -4 and no multiple of 17 in [-4, -1]
check(all(m % 17 != 0 for m in range(-4, 0)), "A6 no multiple of 17 between -4 and -1")
check(all((3 * n + 5) % 17 != 0 or (n - 4) % 17 == 0 and n >= 4 for n in range(3000)), "A6 17 | a => n = 17k + 4, k >= 0")

print(f"all {ok} checks passed")
