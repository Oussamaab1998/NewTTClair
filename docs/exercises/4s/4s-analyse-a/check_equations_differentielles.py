"""Checks every value used in EQUATIONS_DIFFERENTIELLES.md (4ème, unit 4s-analyse-a)."""
from fractions import Fraction as F
import math

n_ok = 0


def ok(cond, label):
    global n_ok
    if not cond:
        raise SystemExit('FAIL: ' + label)
    n_ok += 1


def close(a, b, tol=1e-6):
    return abs(a - b) <= tol * max(1.0, abs(b))


def nd(f, x, h=1e-5):
    return (f(x + h) - f(x - h)) / (2 * h)


def nd2(f, x, h=1e-4):
    return (f(x + h) - 2 * f(x) + f(x - h)) / (h * h)


xs = [k / 10 for k in range(-30, 31)]

# ---------- Exercice 1
y1 = lambda x: F(2, 3) + F(1, 3) * math.exp(-3 * x)
for x in xs:
    ok(close(nd(y1, x), -3 * y1(x) + 2, 1e-6), "Ex1 y' = -3y + 2")
ok(close(y1(0), 1) and close(y1(40), 2 / 3), 'Ex1 y(0)=1, limit 2/3')
y2 = lambda x: math.cos(2 * x) + math.sin(2 * x)
for x in xs:
    ok(close(nd2(y2, x), -4 * y2(x), 1e-5), "Ex1 y'' + 4y = 0")
    ok(close(y2(x), math.sqrt(2) * math.cos(2 * x - math.pi / 4), 1e-12), 'Ex1 cos2x + sin2x = √2 cos(2x - π/4)')
ok(y2(0) == 1 and close(nd(y2, 0), 2), "Ex1 y(0)=1, y'(0)=2")
y3 = lambda x: math.cos(2 * x) - math.sin(2 * x)
ok(close(nd(y3, 0), -2), "Ex1 Q3 false: (cos2x - sin2x)'(0) = -2")
y4 = lambda x: 3 * math.cos(x / 2)
for x in xs:
    ok(close(nd2(y4, x), -y4(x) / 4, 1e-5), "Ex1 3cos(x/2) solves y'' + y/4 = 0")

# ---------- Exercice 2, part A : y' - 2y = 4x
a, b = F(-2), F(-1)
ok(a - 2 * a * 0 - 2 * b == 0 and -2 * a == 4, 'Ex2 g(x) = -2x - 1')
for x in [F(k, 7) for k in range(-20, 21)]:
    ok(a - 2 * (a * x + b) == 4 * x, "Ex2 g' - 2g = 4x")
fA = lambda x: math.exp(2 * x) - 2 * x - 1
for x in xs:
    ok(close(nd(fA, x), 2 * fA(x) + 4 * x, 1e-6), "Ex2 f' - 2f = 4x")
    ok(fA(x) >= 0, 'Ex2 f >= 0 (e^u >= 1 + u)')
ok(fA(0) == 0, 'Ex2 f(0) = 0')
# part B : y' + 2y = 3 e^{-2x}
gB = lambda x: 3 * x * math.exp(-2 * x)
fB = lambda x: (3 * x + 1) * math.exp(-2 * x)
for x in xs:
    ok(close(nd(gB, x) + 2 * gB(x), 3 * math.exp(-2 * x), 1e-6), "Ex2 g' + 2g = 3e^{-2x}")
    ok(close(nd(fB, x) + 2 * fB(x), 3 * math.exp(-2 * x), 1e-6), "Ex2 f' + 2f = 3e^{-2x}")
    ok(close(nd(fB, x), (1 - 6 * x) * math.exp(-2 * x), 1e-6), "Ex2 f'(x) = (1 - 6x)e^{-2x}")
ok(fB(0) == 1 and close(fB(1 / 6), 1.5 * math.exp(-1 / 3)), 'Ex2 f(0)=1, max f(1/6) = (3/2)e^{-1/3}')
ok(abs(fB(60)) < 1e-40, 'Ex2 lim f at +inf = 0')

# ---------- Exercice 3 : drug model
k = math.log(5 / 3)
ok(close(math.exp(-k), 0.6), 'Ex3 e^{-k} = 0.6, k = ln(5/3)')
ok(close(k, 0.5108, 1e-3), 'Ex3 k ≈ 0.511')
q = lambda t: 15 * 0.6 ** t
ok(close(q(0), 15) and close(q(1), 9) and close(q(2), 5.4), 'Ex3 q(0)=15, q(1)=9, q(2)=5.4')
t1 = math.log(15 / 2) / k
ok(close(t1, 3.944, 1e-3) and q(t1) > 0 and close(q(t1), 2), 'Ex3 q(t) = 2 at t = ln(7.5)/ln(5/3) ≈ 3.944')
ok(q(3.94) > 2 > q(3.95), 'Ex3 threshold between 3.94 and 3.95 (about 3 h 57 min)')
p = lambda t: (3 / k) * (1 - math.exp(-k * t))
for t in [j / 10 for j in range(0, 100)]:
    ok(close(nd(p, t), -k * p(t) + 3, 1e-6), "Ex3 p' = -kp + 3")
ok(p(0) == 0 and close(3 / k, 5.873, 1e-3), 'Ex3 p(0)=0, limit 3/k ≈ 5.873')
t2 = -math.log(1 - 5 * k / 3) / k
ok(close(p(t2), 5) and close(t2, 3.73, 1e-2), 'Ex3 p(t) = 5 at t ≈ 3.73')
ok(p(3.73) < 5 < p(3.74), 'Ex3 3.73 < t2 < 3.74')
# mean value of p over [0, 10] = (1/10)∫p = (3/k)(1 - (1 - e^{-10k})/(10k))
N = 20000
simpson = sum((1 if i in (0, N) else (4 if i % 2 else 2)) * p(10 * i / N) for i in range(N + 1)) * (10 / N) / 3
mean = (3 / k) * (1 - (1 - math.exp(-10 * k)) / (10 * k))
ok(close(simpson / 10, mean, 1e-9), 'Ex3 mean value closed form')
ok(close(mean, 4.73, 1e-2), 'Ex3 mean value ≈ 4.73')

print(f'all {n_ok} checks passed')
