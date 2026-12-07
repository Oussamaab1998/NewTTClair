"""Checks every value of ARITHMETIQUE.md (3eme Maths divisibilite / nombres premiers, 3eme Info arithmetique).
Exact integer arithmetic and exhaustive searches; no network."""
from math import gcd, isqrt

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def lcm(a, b): return a * b // gcd(a, b)
def is_prime(n): return n >= 2 and all(n % d for d in range(2, isqrt(n) + 1))
def divisors(n): return [d for d in range(1, n + 1) if n % d == 0]
def euclid(a, b):
    steps = []
    while b:
        steps.append((a, a // b, b, a % b))
        a, b = b, a % b
    return a, steps

# ===== Exercice 1 =====
check(divmod(2024, 17) == (119, 1) and 17 * 119 == 2023, "2024 = 17 x 119 + 1")
g, st = euclid(1386, 588)
check(st == [(1386, 2, 588, 210), (588, 2, 210, 168), (210, 1, 168, 42), (168, 4, 42, 0)] and g == 42, "Euclide 1386, 588 -> 42")
check(lcm(1386, 588) == 19404 == 1386 * 14, "ppcm 19404")
check(588 == 42 * 14 and 1386 == 42 * 33 and gcd(14, 33) == 1, "588/1386 = 14/33")
check(divisors(42) == [1, 2, 3, 6, 7, 14, 21, 42], "diviseurs de 42")
check([d for d in divisors(588) if 1386 % d == 0] == divisors(42), "diviseurs communs = diviseurs de 42")
check(all((n * n) % 6 == 1 for n in range(5, 2000, 6)), "n = 6q + 5 => n^2 reste 1")
check(all(36 * q * q + 60 * q + 25 == 6 * (6 * q * q + 10 * q + 4) + 1 == (6 * q + 5) ** 2 for q in range(100)), "identite n^2")

# ===== Exercice 2 =====
check(all((2 ** (3 * n) - 1) % 7 == 0 for n in range(200)), "7 | 2^(3n) - 1")
check(all(2 ** (3 * (n + 1)) - 1 == 8 * (2 ** (3 * n) - 1) + 7 for n in range(50)), "heredite")
check(all((2 ** (3 * n + 1) - 2) % 7 == 0 and (2 ** (3 * n + 2) - 4) % 7 == 0 for n in range(200)), "7 | 2^(3n+1)-2, 2^(3n+2)-4")
check(all([2 ** (3 * n + r) % 7 for r in range(3)] == [1, 2, 4] for n in range(200)), "restes 1, 2, 4")
check(2026 == 3 * 675 + 1 and pow(2, 2026, 7) == 2, "2^2026 reste 2")
check([n for n in range(300) if (2 ** n + 5) % 7 == 0] == [n for n in range(300) if n % 3 == 1], "7 | 2^n + 5 <=> n = 3k + 1")
pairs = [(a, 1056 - a) for a in range(0, 529) if gcd(a, 1056 - a) == 66]
check(pairs == [(66, 990), (198, 858), (330, 726), (462, 594)], "couples a + b = 1056, a ^ b = 66")
check(1056 == 66 * 16, "1056 = 66 x 16")

# ===== Exercice 3 =====
g, st = euclid(13, 8)
check(g == 1 and [s[3] for s in st] == [5, 3, 2, 1, 0], "Euclide 13, 8")
check(13 * 7 - 8 * 11 == 3, "(7, 11) solution")
sols = {(x, y) for x in range(-200, 201) for y in range(-400, 401) if 13 * x - 8 * y == 3}
check(sols == {(7 + 8 * k, 11 + 13 * k) for k in range(-25, 25) if -200 <= 7 + 8 * k <= 200 and -400 <= 11 + 13 * k <= 400}, "solutions de (E)")
N = [n for n in range(500) if n % 13 == 1 and n % 8 == 4]
check(N == [92, 196, 300, 404] == [92 + 104 * k for k in range(4)], "N = 92, 196, 300, 404")
check(92 == 13 * 7 + 1 == 8 * 11 + 4, "92")
for a in range(1, 60):
    for b in range(1, 60):
        check(2 * (5 * a + 3 * b) - 3 * (3 * a + 2 * b) == a and 5 * (3 * a + 2 * b) - 3 * (5 * a + 3 * b) == b, "combinaisons")
        check(gcd(5 * a + 3 * b, 3 * a + 2 * b) == gcd(a, b), "pgcd conserve")
check(all(gcd(5 * n + 3, 3 * n + 2) == 1 for n in range(1000)), "5n+3 et 3n+2 premiers entre eux")
check(5 * 84 + 3 * 60 == 600 and 3 * 84 + 2 * 60 == 372 and gcd(600, 372) == 12 == gcd(84, 60), "600 ^ 372 = 12")
check(euclid(84, 60)[1] == [(84, 1, 60, 24), (60, 2, 24, 12), (24, 2, 12, 0)], "Euclide 84, 60")

# ===== Exercice 4 =====
check(14 ** 2 == 196 < 221 < 225 and 221 == 13 * 17 and not is_prime(221), "221 = 13 x 17")
check(is_prime(211) and 196 < 211 < 225, "211 premier")
check([211 % d for d in (2, 3, 5, 7, 11, 13)] == [1, 1, 1, 1, 2, 3] and 211 // 7 == 30 and 211 // 11 == 19 and 211 // 13 == 16, "restes de 211")
check(360 == 2 ** 3 * 3 ** 2 * 5 and 756 == 2 ** 2 * 3 ** 3 * 7, "decompositions")
check(gcd(360, 756) == 36 == 2 ** 2 * 3 ** 2 and lcm(360, 756) == 7560 == 2 ** 3 * 3 ** 3 * 5 * 7, "pgcd 36, ppcm 7560")
check(36 * 7560 == 272160 == 360 * 756, "produit")
check(len(divisors(360)) == 24 == 4 * 3 * 2, "24 diviseurs")
k = min(k for k in range(1, 1000) if isqrt(360 * k) ** 2 == 360 * k)
check(k == 10 and 3600 == 60 ** 2, "k = 10")

# ===== Exercice 5 =====
check(all(n * n + 4 * n - 21 == (n + 7) * (n - 3) for n in range(200)), "factorisation A")
check([n for n in range(500) if is_prime(n * n + 4 * n - 21)] == [4] and 4 * 4 + 16 - 21 == 11, "A premier <=> n = 4")
for n in range(500):
    a, b = n + 2, 4 * n + 5
    check(4 * a - b == 3, "4a - b = 3")
    check(gcd(a, b) in (1, 3), "pgcd 1 ou 3")
    check((gcd(a, b) == 3) == (n % 3 == 1), "pgcd 3 <=> n = 3k + 1")
check(9 % 3 == 0 and gcd(13, 4) == 1, "exemples n = 1, n = 2")
P = [p for p in range(3, 5000) if is_prime(p)]
check(all((p * p - 1) % 8 == 0 for p in P), "8 | p^2 - 1")

# ===== Exercice 6 =====
check(all((p * p - 1) % 24 == 0 for p in P if p >= 5), "24 | p^2 - 1")
check([p * p - 1 for p in (5, 7, 11, 13)] == [24, 48, 120, 168], "exemples")
for x in range(-5, 6):
    for s_ in range(2, 8):
        check(x ** s_ - 1 == (x - 1) * sum(x ** i for i in range(s_)), "x^s - 1")
check(all((2 ** (r * s_) - 1) % (2 ** r - 1) == 0 for r in range(1, 12) for s_ in range(1, 12)), "2^r - 1 | 2^(rs) - 1")
check(all(is_prime(n) for n in range(2, 64) if is_prime(2 ** n - 1)), "2^n - 1 premier => n premier")
check(2 ** 11 - 1 == 2047 == 23 * 89 and is_prime(11) and not is_prime(2047), "2047 = 23 x 89")
check(all(n ** 4 + 4 == (n * n + 2 * n + 2) * (n * n - 2 * n + 2) for n in range(200)), "n^4 + 4")
check([n for n in range(300) if is_prime(n ** 4 + 4)] == [1], "n^4 + 4 premier <=> n = 1")

print(f"all {ok} checks passed")
