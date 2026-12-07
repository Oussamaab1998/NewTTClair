"""Checks every value used in SPHERE.md (3eme Maths, unit 3s-espace)."""
from fractions import Fraction as F
import random

random.seed(16)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-30, 30), random.randint(1, 7)) for _ in range(150)]
ms = rats + [F(0), F(1, 2), F(-1, 2), F(1), F(2), F(-2, 3), F(1, 4)]
def S(m, x, y, z): return x * x + y * y + z * z - 2 * (m + 1) * x + 2 * m * y - 2 * z + 3 * m + 2
def Om(m): return (m + 1, -m, F(1))
def R2(m): return 2 * m * m - m
def d2(P, Q): return sum((a - b) ** 2 for a, b in zip(P, Q))

# 1. a) completed squares
for m in ms[:60]:
    check((m + 1) ** 2 + m * m + 1 - 3 * m - 2 == R2(m), "(m+1)^2 + m^2 + 1 - 3m - 2 = 2m^2 - m")
    for _ in range(20):
        M = tuple(random.choice(rats) for _ in range(3))
        check(S(m, *M) == d2(M, Om(m)) - R2(m), "S_m <=> Omega_m M^2 = 2m^2 - m")
# 1. b) sign of m(2m - 1)
for m in ms:
    check((R2(m) > 0) == (m < 0 or m > F(1, 2)), "sphere <=> m < 0 ou m > 1/2")
    check(R2(m) == m * (2 * m - 1), "2m^2 - m = m(2m - 1)")
# 1. c)
check(R2(F(0)) == 0 and R2(F(1, 2)) == 0 and Om(F(0)) == (1, 0, 1) and Om(F(1, 2)) == (F(3, 2), F(-1, 2), 1), "S_0, S_1/2 points")
check(all(R2(m) < 0 for m in [F(k, 100) for k in range(1, 50)]), "0 < m < 1/2 : vide")
# 2. centres on the line (1 + m, -m, 1)
for m in ms:
    c = Om(m)
    check(c == (1 + m, -m, 1) and (c[0] - 1, c[1], c[2] - 1) == (m, -m, 0), "Omega_m = Omega_0 + m u, u(1,-1,0)")
# 3. a) distance to z = 0 is 1 ; b) circle <=> 2m^2 - m - 1 > 0 ; radius^2 = 2m^2 - m - 1
for m in ms:
    c = Om(m)
    H = (c[0], c[1], F(0))
    check(d2(c, H) == 1, "distance au plan = 1")
    if R2(m) > 0:
        check((R2(m) > 1) == (m < F(-1, 2) or m > 1), "cercle <=> m < -1/2 ou m > 1")
        check(R2(m) - 1 == (2 * m + 1) * (m - 1), "2m^2 - m - 1 = (2m + 1)(m - 1)")
        # points of S_m in z = 0 : (x - m - 1)^2 + (y + m)^2 = 2m^2 - m - 1
        for _ in range(10):
            x, y = random.choice(rats), random.choice(rats)
            check(S(m, x, y, F(0)) == d2((x, y, F(0)), H) - (R2(m) - 1), "cercle de centre H_m, rayon^2 2m^2 - m - 1")
    if m < F(-1, 2) or m > 1:
        check(R2(m) > 0, "ces valeurs donnent bien une sphere")
check(Om(F(2)) == (3, -2, 1) and R2(F(2)) - 1 == 5, "m = 2 : centre (3,-2,0), rayon sqrt5")
# 3. c) tangency
for m, T in ((F(-1, 2), (F(1, 2), F(1, 2), F(0))), (F(1), (F(2), F(-1), F(0)))):
    check(R2(m) == 1 and S(m, *T) == 0, "tangent, point de contact")
    check(Om(m)[:2] == T[:2], "contact = projete du centre")
    for _ in range(50):
        x, y = random.choice(rats), random.choice(rats)
        if (x, y) != T[:2]:
            check(S(m, x, y, F(0)) > 0, "seul point commun")
check(Om(F(-1, 2)) == (F(1, 2), F(1, 2), 1) and Om(F(1)) == (2, -1, 1), "centres m = -1/2, m = 1")
# 4. through O
for m in ms:
    check(S(m, F(0), F(0), F(0)) == 3 * m + 2, "S_m(O) = 3m + 2")
m = F(-2, 3)
check(S(m, 0, 0, 0) == 0 and Om(m) == (F(1, 3), F(2, 3), 1), "m = -2/3, centre (1/3, 2/3, 1)")
check(R2(m) == F(14, 9) and 2 * F(4, 9) + F(2, 3) == F(14, 9) and d2(Om(m), (0, 0, 0)) == F(14, 9), "R = sqrt14 / 3")

print(f"all {ok} checks passed")
