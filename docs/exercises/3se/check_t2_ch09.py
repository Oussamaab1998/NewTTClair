"""Checks every value used in exercises T2 ch9 (Statistiques), 3eme Sc. exp.

Definitions used (manuel CNP, tome 2, ch. 9):
- moyenne  m = (1/N) sum n_i x_i ; variance V = (1/N) sum n_i x_i^2 - m^2 ; ecart-type = sqrt(V)
- valeurs rangees x_1 <= ... <= x_N : Q1 = x_(E(N/4)+1), Me = x_(E(N/2)+1), Q3 = x_(E(3N/4)+1)
  The data are chosen so that the other usual rank rules (x_ceil(pN), and for the median of an
  even series the mean of the two middle values) give the same results; this is checked below.
"""
from fractions import Fraction as F
import math

ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def expand(values, counts):
    out = []
    for v, c in zip(values, counts):
        out += [F(v)] * c
    return out

def mean(vals, cnts):
    return F(sum(F(v) * c for v, c in zip(vals, cnts)), sum(cnts))

def var(vals, cnts):
    N = sum(cnts)
    return F(sum(F(v) ** 2 * c for v, c in zip(vals, cnts)), N) - mean(vals, cnts) ** 2

def var_def(vals, cnts):
    m, N = mean(vals, cnts), sum(cnts)
    return F(sum(c * (F(v) - m) ** 2 for v, c in zip(vals, cnts)), N)

def positions(data):
    """all usual rank rules; returns (Q1, Me, Q3) after checking that they agree"""
    N = len(data)
    x = lambda k: data[k - 1]  # 1-based rank
    q1 = {x(N // 4 + 1), x(math.ceil(F(N, 4)))}
    q3 = {x(3 * N // 4 + 1), x(math.ceil(F(3 * N, 4)))}
    me = {x(N // 2 + 1), x(math.ceil(F(N, 2)))}
    if N % 2 == 0:
        me.add((x(N // 2) + x(N // 2 + 1)) / 2)
    check(len(q1) == 1 and len(me) == 1 and len(q3) == 1, "les definitions usuelles coincident")
    return q1.pop(), me.pop(), q3.pop()

r2 = lambda t: round(float(t), 2)

# ================= Exercice 1 : croissance d'une plante =================
x1 = [1, 2, 3, 4, 5, 6]
y1 = [14, 17, 23, 26, 29, 35]
one = [1] * 6
check(mean(x1, one) == F(7, 2) and sum(v * v for v in x1) == 91, "x moyen 3.5, somme des carres 91")
check(var(x1, one) == F(35, 12) == var_def(x1, one), "V(x) = 35/12")
check(round(math.sqrt(F(35, 12)), 2) == 1.71, "sigma_x ~ 1.71")
check(sum(y1) == 144 and mean(y1, one) == 24, "y moyen 24")
b1 = 24 - 4 * F(7, 2)
check(b1 == 10, "b = 10")
check(4 * 8 + b1 == 42 and (50 - b1) / 4 == 10, "estimations 42 cm et semaine 10")

# ================= Exercice 2 Partie A : tableau a deux entrees (50 eleves) =================
xs = [0, 2, 4, 6]          # heures de sport par semaine
ys = [3, 5, 7, 9]          # palier atteint
T = [[5, 3, 1, 0],         # ligne y = 3 ; colonnes x = 0, 2, 4, 6
     [3, 7, 4, 1],         # y = 5
     [1, 4, 7, 3],         # y = 7
     [0, 1, 4, 6]]         # y = 9
nx = [sum(T[i][j] for i in range(4)) for j in range(4)]
ny = [sum(T[i]) for i in range(4)]
NT = sum(nx)
check(NT == 50 and sum(ny) == 50, "N = 50")
check(nx == [9, 15, 16, 10] and ny == [9, 15, 15, 11], "effectifs marginaux")
check([F(100 * c, NT) for c in nx] == [18, 30, 32, 20], "frequences marginales de X (%)")
check([F(100 * c, NT) for c in ny] == [18, 30, 30, 22], "frequences marginales de Y (%)")
mx, my = mean(xs, nx), mean(ys, ny)
check(sum(c * v for v, c in zip(xs, nx)) == 154 and sum(c * v * v for v, c in zip(xs, nx)) == 676, "sommes X")
check(sum(c * v for v, c in zip(ys, ny)) == 306 and sum(c * v * v for v, c in zip(ys, ny)) == 2082, "sommes Y")
check(mx == F(308, 100) and my == F(612, 100), "moyennes 3.08 et 6.12")
vx, vy = var(xs, nx), var(ys, ny)
check(vx == F(40336, 10000) and vy == F(41856, 10000), "variances 4.0336 et 4.1856")
check(vx == var_def(xs, nx) and vy == var_def(ys, ny), "variances (deux formules)")
sx, sy = math.sqrt(vx), math.sqrt(vy)
check(round(sx, 2) == 2.01 and round(sy, 2) == 2.05, "ecarts-types 2.01 et 2.05")
check(round(sx, 3) == 2.008 and round(sy, 3) == 2.046, "ecarts-types 2.008 et 2.046")
check(round(100 * sx / float(mx)) == 65 and round(100 * sy / float(my)) == 33, "ecarts-types relatifs 65 % et 33 %")
check(round(100 * 2.01 / 3.08) == 65 and round(100 * 2.05 / 6.12) == 33, "memes arrondis avec sigma a 0.01")
check(13.52 == 676 / 50 and F(308, 100) ** 2 == F(94864, 10000), "13.52 et 3.08^2 = 9.4864")
check(F(2082, 50) == F(4164, 100) and F(612, 100) ** 2 == F(374544, 10000), "41.64 et 6.12^2 = 37.4544")
cumy = [sum(ny[:i + 1]) for i in range(4)]
check(cumy == [9, 24, 39, 50], "effectifs cumules de Y")
dYm = expand(ys, ny)
check(dYm[24] == dYm[25] == 7, "25e et 26e valeurs egales a 7")
check(positions(dYm) == (5, 7, 7), "Y : Q1 = 5, Me = 7, Q3 = 7")
check((NT // 4 + 1, NT // 2 + 1, 3 * NT // 4 + 1) == (13, 26, 38), "rangs 13, 26, 38")
# point moyen : meme resultat a partir du tableau
gx = F(sum(T[i][j] * xs[j] for i in range(4) for j in range(4)), NT)
gy = F(sum(T[i][j] * ys[i] for i in range(4) for j in range(4)), NT)
check((gx, gy) == (mx, my), "point moyen G(3.08, 6.12)")
both = sum(T[i][j] for i in range(4) for j in range(4) if xs[j] >= 4 and ys[i] >= 7)
low = sum(T[i][j] for i in range(4) for j in range(4) if xs[j] <= 2 and ys[i] >= 7)
check((both, low) == (20, 6), "20 et 6 eleves")
check((F(100 * both, NT), F(100 * low, NT)) == (40, 12), "40 % et 12 %")
check(nx[2] + nx[3] == 26 and nx[0] + nx[1] == 24, "26 eleves >= 4 h, 24 eleves <= 2 h")
check(ny[2] + ny[3] == 26, "26 eleves au palier >= 7")

# ================= Exercice 2 Partie B : ajustement affine (8 eleves) =================
pts = {1: (5, 2400), 2: (2, 2000), 3: (7, 2600), 4: (1, 1850),
       5: (3, 2150), 6: (8, 2740), 7: (2, 2100), 8: (6, 2520)}
check(sum(p[0] for p in pts.values()) == 34 and sum(p[1] for p in pts.values()) == 18360, "sommes 34 et 18360")
P = sorted(pts.values())
xs2 = [F(p[0]) for p in P]
ys2 = [F(p[1]) for p in P]
G = (sum(xs2) / 8, sum(ys2) / 8)
check(G == (F(17, 4), 2295), "G(4.25, 2295)")
G1 = (sum(xs2[:4]) / 4, sum(ys2[:4]) / 4)
G2 = (sum(xs2[4:]) / 4, sum(ys2[4:]) / 4)
check(xs2[:4] == [1, 2, 2, 3] and xs2[4:] == [5, 6, 7, 8], "partage du nuage")
check(G1 == (2, 2025) and G2 == (F(13, 2), 2565), "G1(2, 2025), G2(6.5, 2565)")
slope = (G2[1] - G1[1]) / (G2[0] - G1[0])
icpt = G1[1] - slope * G1[0]
check(slope == 120 and icpt == 1785, "y = 120 x + 1785")
check(slope * G[0] + icpt == G[1], "G sur (G1G2)")
check(G == ((G1[0] + G2[0]) / 2, (G1[1] + G2[1]) / 2), "G milieu de [G1G2] (parties de meme effectif)")
check(slope * F(9, 2) + icpt == 2325, "estimation pour 4.5 h : 2325 m")
xe = (2500 - icpt) / slope
check(xe == F(143, 24) and round(float(xe), 2) == 5.96, "2500 m <=> x ~ 5.96 h")


# ================= Exercice 3 : consommation d'eau (Mayer) =================
x3 = list(range(1, 11))
y3 = [52, 55, 57, 61, 62, 66, 69, 70, 74, 77]
check(sum(x3) == 55 and sum(y3) == 643, "sommes 55 et 643")
G3 = (F(sum(x3), 10), F(sum(y3), 10))
check(G3 == (F(11, 2), F(643, 10)), "G(5.5, 64.3)")
g1 = (F(sum(x3[:5]), 5), F(sum(y3[:5]), 5))
g2 = (F(sum(x3[5:]), 5), F(sum(y3[5:]), 5))
check(sum(y3[:5]) == 287 and sum(y3[5:]) == 356, "sommes 287 et 356")
check(g1 == (3, F(574, 10)) and g2 == (8, F(712, 10)), "G1(3, 57.4), G2(8, 71.2)")
a3 = (g2[1] - g1[1]) / (g2[0] - g1[0])
b3 = g1[1] - a3 * g1[0]
check(a3 == F(276, 100) and b3 == F(4912, 100), "y = 2.76 x + 49.12")
check(a3 * G3[0] + b3 == G3[1] and a3 * F(11, 2) == F(1518, 100), "G sur la droite (15.18 + 49.12)")
fit = [a3 * x + b3 for x in x3]
check(fit[:5] == [F(5188, 100), F(5464, 100), F(5740, 100), F(6016, 100), F(6292, 100)], "valeurs ajustees 1..5")
e = [y - f for y, f in zip(y3, fit)]
check(e[:5] == [F(12, 100), F(36, 100), F(-40, 100), F(84, 100), F(-92, 100)], "ecarts 1..5")
check(e[5:] == [F(32, 100), F(56, 100), F(-120, 100), F(4, 100), F(28, 100)], "ecarts 6..10")
check(sum(e[:5]) == 0 and sum(e[5:]) == 0, "sommes des ecarts nulles")
far = max(range(10), key=lambda i: abs(e[i]))
check(x3[far] == 8 and 2014 + 8 == 2022 and abs(e[far]) == F(12, 10), "ecart maximal en 2022")
check(a3 * 12 + b3 == F(8224, 100) and a3 * 12 == F(3312, 100), "estimation 2026 : 82.24")
check((90 - b3) == F(4088, 100) and round(float((90 - b3) / a3), 2) == 14.81, "x > 14.81")
first = min(x for x in range(1, 100) if a3 * x + b3 > 90)
check(first == 15 and 2014 + first == 2029, "a partir de 2029")
check(a3 * 14 + b3 == F(8776, 100) and a3 * 15 + b3 == F(9052, 100), "87.76 et 90.52")

print(f"all {ok} checks passed")
