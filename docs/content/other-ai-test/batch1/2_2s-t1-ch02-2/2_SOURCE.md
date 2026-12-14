# 2. The exercise to build: its statement, our corrigé, its check script, its gap-map rows

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/2sc/T1_CH02_PREMIER_SECOND_DEGRE.md (chapter header) =====
# 2ème Sciences — Tome 1, Chapitre 2 : Problèmes du premier degré et problèmes du second degré

- reviewed: false (à faire relire par un professeur de mathématiques)
- Sources (A5, D128, 2026-12-07) : `docs/content/sources/2s-sc.md`, chapitre 2 (types, niveaux et « Proposed 3 »). Niveaux : Ex1 devoir (gardé) ; Ex2 difficile (gardé : enclos, aire et forme canonique, 3/16 devoirs) ; Ex3 base (nouveau : équations, inéquation, « sans calculer Δ » et sommes x₁² + x₂², x₁³ + x₂³, système somme-produit).
- Programme sept. 2005 (2ème Sciences et Technologie de l'informatique), p. 20, activités algébriques : problèmes du premier et du second degré, équations et inéquations du second degré à une inconnue réelle. Aptitudes : reconnaître un zéro d'un trinôme, factoriser un trinôme, résoudre des équations et inéquations se ramenant au premier degré, résoudre des équations se ramenant au second degré, déterminer deux réels connaissant leur somme et leur produit, déterminer le signe d'un trinôme, résoudre des inéquations se ramenant au second degré, résoudre des problèmes d'optimisation, modéliser des situations réelles.
- Manuel CNP (tome 1, p. 17–36) : problèmes et inéquations du premier degré, forme canonique a[(x + p)² + q], discriminant Δ = b² − 4ac, discriminant réduit Δ' = b'² − ac quand b = 2b' (racines (−b' ± √Δ') / a), somme −b/a et produit c/a des racines, cas a + b + c = 0 (1 est racine, l'autre est c/a), factorisation a(x − x₁)(x − x₂), signe du trinôme (signe de a à l'extérieur des racines, signe de −a entre les racines), équations se ramenant au second degré (bicarrées, avec √x, avec des fractions), inéquations produits et quotients, maximum d'une hauteur par la forme canonique.
- Outils autorisés : ce chapitre, le chapitre 1 et les acquis de 1ère année (Pythagore, aires). Pas de polynômes de degré 3 (chapitre 3), pas d'étude de fonctions (tome 2).
- Notation : x₁ et x₂ sont les racines d'un trinôme ; || dans un tableau de signe marque une valeur interdite.
- Toutes les valeurs sont vérifiées par `check_t1_ch02.py` (calcul exact en fractions et en nombres de la forme p + q√3 ou p + q√5).

---

===== FILE: docs/exercises/2sc/T1_CH02_PREMIER_SECOND_DEGRE.md#Exercice 2 =====
## Exercice 2 — Un enclos le long d'un mur

### Partie A — Le prix du grillage

Un éleveur veut acheter du grillage. Deux fournisseurs proposent :

- fournisseur 1 : 7.5 dinars le mètre, livraison gratuite ;
- fournisseur 2 : 6 dinars le mètre, plus 54 dinars de livraison.

On note L la longueur de grillage achetée, en mètres (L > 0).

1. a) Calculer le prix payé chez chaque fournisseur pour L = 30, puis pour L = 60.
   b) Déterminer, suivant les valeurs de L, le fournisseur le plus avantageux.

### Partie B — L'enclos

L'éleveur achète 60 m de grillage. Il construit un enclos rectangulaire contre un long mur rectiligne : le côté le long du mur n'a pas besoin de grillage, les trois autres côtés sont faits avec les 60 m de grillage. On note x la longueur, en mètres, de chacun des deux côtés perpendiculaires au mur.

1. a) Montrer que le côté parallèle au mur mesure 60 − 2x, puis que x ∈ ]0, 30[.
   b) Montrer que l'aire de l'enclos, en m², est A(x) = −2x² + 60x.
2. a) Écrire A(x) sous forme canonique.
   b) En déduire l'aire maximale de l'enclos et ses dimensions dans ce cas.
3. a) Déterminer les dimensions de l'enclos pour que son aire soit 352 m².
   b) L'éleveur a 30 moutons et veut au moins 12 m² par mouton. Déterminer les valeurs de x possibles. On donne 2.236 < √5 < 2.237. Donner l'arrondi à 10⁻² des bornes obtenues.
4. On note d la longueur d'une diagonale de l'enclos, en mètres.
   a) Montrer que d² = 5x² − 240x + 3600.
   b) Déterminer x pour que la diagonale mesure 30 m.
   c) Montrer que d² = 5(x − 24)² + 720. En déduire la plus petite longueur possible de la diagonale et les dimensions de l'enclos correspondant.

### Corrigé — Partie A

**1. a)** Pour L mètres, le prix est 7.5L dinars chez le fournisseur 1 et 6L + 54 dinars chez le fournisseur 2.

- L = 30 : 7.5 × 30 = 225 D chez le fournisseur 1 ; 6 × 30 + 54 = 234 D chez le fournisseur 2.
- L = 60 : 7.5 × 60 = 450 D chez le fournisseur 1 ; 6 × 60 + 54 = 414 D chez le fournisseur 2.

**b)** Le fournisseur 2 est moins cher que le fournisseur 1 ⟺ 6L + 54 < 7.5L ⟺ 54 < 1.5L ⟺ L > 36.
Les deux prix sont égaux ⟺ 6L + 54 = 7.5L ⟺ L = 36 (270 D chez chacun).

- Si L < 36, le fournisseur 1 est le plus avantageux.
- Si L = 36, les deux prix sont égaux.
- Si L > 36, le fournisseur 2 est le plus avantageux. Pour 60 m, l'éleveur choisit le fournisseur 2 et paie 414 D.

### Corrigé — Partie B

**1. a)** Le grillage forme les deux côtés perpendiculaires au mur et le côté parallèle : x + x + (côté parallèle) = 60, donc le côté parallèle mesure 60 − 2x.
Les longueurs sont strictement positives : x > 0 et 60 − 2x > 0 ⟺ x < 30. Donc x ∈ ]0, 30[.

**b)** A(x) = x(60 − 2x) = −2x² + 60x.

**2. a)** A(x) = −2(x² − 30x) = −2[(x − 15)² − 225], soit

    A(x) = −2[(x − 15)² − 225] = −2(x − 15)² + 450

**b)** Pour tout x, −2(x − 15)² ≤ 0, donc A(x) ≤ 450, avec égalité si et seulement si x = 15, qui appartient à ]0, 30[.
L'aire maximale est 450 m² : les côtés perpendiculaires au mur mesurent 15 m et le côté parallèle 60 − 30 = 30 m.

**3. a)** A(x) = 352 ⟺ −2x² + 60x − 352 = 0 ⟺ x² − 30x + 176 = 0.
Ici b' = −15 et Δ' = (−15)² − 176 = 49, donc x = 15 − 7 = 8 ou x = 15 + 7 = 22. Les deux valeurs sont dans ]0, 30[.

- x = 8 : l'enclos mesure 8 m sur 60 − 16 = 44 m (8 × 44 = 352).
- x = 22 : l'enclos mesure 22 m sur 60 − 44 = 16 m (22 × 16 = 352).

**b)** Il faut A(x) ≥ 30 × 12 = 360 ⟺ −2x² + 60x − 360 ≥ 0 ⟺ x² − 30x + 180 ≤ 0.
Δ' = 225 − 180 = 45 = 9 × 5, donc les racines sont 15 − 3√5 et 15 + 3√5.
Le trinôme x² − 30x + 180 (a = 1 > 0) est négatif ou nul entre ses racines : x ∈ [15 − 3√5, 15 + 3√5].
Cet intervalle est contenu dans ]0, 30[, car 0 < 3√5 < 9 < 15 (puisque √5 < 3).
Avec 2.236 < √5 < 2.237 : 8.289 < 15 − 3√5 < 8.292 et 21.708 < 15 + 3√5 < 21.711, donc les arrondis à 10⁻² des bornes sont 8.29 et 21.71. Attention : ces arrondis ne conviennent pas eux-mêmes (A(8.29) = A(21.71) ≈ 359.95 < 360) ; au centimètre près, il faut 8.30 ≤ x ≤ 21.70.

**4. a)** Le théorème de Pythagore dans un des triangles rectangles délimités par la diagonale donne

    d² = x² + (60 − 2x)² = x² + 3600 − 240x + 4x² = 5x² − 240x + 3600

**b)** d > 0, donc d = 30 ⟺ d² = 900 ⟺ 5x² − 240x + 2700 = 0 ⟺ x² − 48x + 540 = 0.
Δ' = (−24)² − 540 = 576 − 540 = 36, donc x = 24 − 6 = 18 ou x = 24 + 6 = 30.
x = 30 n'appartient pas à ]0, 30[ (le côté parallèle au mur serait nul). Donc x = 18 : l'enclos mesure 18 m sur 24 m (18² + 24² = 324 + 576 = 900 = 30²).

**c)** 5(x − 24)² + 720 = 5(x² − 48x + 576) + 720 = 5x² − 240x + 2880 + 720 = 5x² − 240x + 3600 = d².
Comme 5(x − 24)² ≥ 0, d² ≥ 720 pour tout x, avec égalité si et seulement si x = 24, qui appartient à ]0, 30[.
d est positif et la racine carrée conserve l'ordre sur [0, +∞[, donc d ≥ √720 = √(144 × 5) = 12√5.
La plus petite diagonale mesure 12√5 ≈ 26.83 m ; elle est obtenue pour x = 24, c'est-à-dire un enclos de 24 m sur 60 − 48 = 12 m.

---

===== FILE: docs/exercises/2sc/check_t1_ch02.py =====
"""Checks every value and identity used in 2eme Sciences, tome 1, chapitre 2 (premier et second degre)."""
from fractions import Fraction as F
import math, random

random.seed(2)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1


class R:
    """Exact number p + q*sqrt(d) with p, q rational and d a fixed non-square integer."""
    def __init__(self, p, q=0, d=5):
        self.p, self.q, self.d = F(p), F(q), d
    def _c(self, o):
        if isinstance(o, R):
            if o.d != self.d:
                raise ValueError("different radicands")
            return o
        return R(o, 0, self.d)
    def __add__(self, o):
        o = self._c(o); return R(self.p + o.p, self.q + o.q, self.d)
    __radd__ = __add__
    def __neg__(self):
        return R(-self.p, -self.q, self.d)
    def __sub__(self, o):
        return self + (-self._c(o))
    def __rsub__(self, o):
        return self._c(o) - self
    def __mul__(self, o):
        o = self._c(o)
        return R(self.p * o.p + self.q * o.q * self.d, self.p * o.q + self.q * o.p, self.d)
    __rmul__ = __mul__
    def inv(self):
        n = self.p * self.p - self.q * self.q * self.d
        return R(self.p / n, -self.q / n, self.d)
    def __truediv__(self, o):
        return self * self._c(o).inv()
    def __rtruediv__(self, o):
        return self._c(o) * self.inv()
    def __pow__(self, n):
        r = R(1, 0, self.d)
        for _ in range(n):
            r = r * self
        return r
    def sign(self):
        p, q, d = self.p, self.q, self.d
        sp, sq = (p > 0) - (p < 0), (q > 0) - (q < 0)
        if sq == 0:
            return sp
        if sp == 0 or sp == sq:
            return sq
        return sp if p * p > q * q * d else sq
    def __eq__(self, o):
        o = self._c(o); return self.p == o.p and self.q == o.q
    def __lt__(self, o): return (self - o).sign() < 0
    def __le__(self, o): return (self - o).sign() <= 0
    def __gt__(self, o): return (self - o).sign() > 0
    def __ge__(self, o): return (self - o).sign() >= 0
    def __abs__(self): return -self if self.sign() < 0 else self
    def __float__(self): return float(self.p) + float(self.q) * math.sqrt(self.d)
    __hash__ = None


rats = [F(random.randint(-90, 90), random.randint(1, 13)) for _ in range(300)]
for d in (3, 5):
    for _ in range(400):
        z = R(F(random.randint(-50, 50), random.randint(1, 9)), F(random.randint(-50, 50), random.randint(1, 9)), d)
        v = float(z.p) + float(z.q) * math.sqrt(d)
        check(z.sign() == ((v > 0) - (v < 0)), "R.sign agrees with floats")

# ---------- Ex1 : f(x) = 2x^2 - 5x - 3
f = lambda x: 2 * x * x - 5 * x - 3
grid = [F(k, 16) for k in range(-96, 97)]
for x in rats:
    check(f(x) == 2 * ((x - F(5, 4)) ** 2 - F(49, 16)), "1a forme canonique 2[(x - 5/4)^2 - 49/16]")
    check(f(x) == 2 * (x - F(5, 4)) ** 2 - F(49, 8), "1a 2(x - 5/4)^2 - 49/8")
    check(f(x) == (2 * x + 1) * (x - 3), "2b f(x) = (2x + 1)(x - 3)")
check(f(F(5, 4)) == F(-49, 8), "1b f(5/4) = -49/8")
for x in grid + rats:
    check(f(x) >= F(-49, 8) and (f(x) == F(-49, 8)) == (x == F(5, 4)), "1b minimum -49/8 atteint en 5/4 seulement")
check((-5) ** 2 - 4 * 2 * (-3) == 49, "2a discriminant 49")
check(F(5 - 7, 4) == F(-1, 2) and F(5 + 7, 4) == 3, "2a racines -1/2 et 3")
check(f(F(-1, 2)) == 0 and f(F(3)) == 0, "2a f(-1/2) = f(3) = 0")
check([x for x in grid if f(x) == 0] == [F(-1, 2), F(3)], "2a no other root on the grid")
for x in grid + rats:
    check((f(x) <= 0) == (F(-1, 2) <= x <= 3), "3a f(x) <= 0 <=> x in [-1/2, 3]")
    check((f(x) > 0) == (x < F(-1, 2) or x > 3), "3a f(x) > 0 outside the roots")
    if x != 1:
        check((f(x) / (x - 1) >= 0) == (F(-1, 2) <= x < 1 or x >= 3), "3b quotient >= 0 <=> x in [-1/2, 1[ U [3, +inf[")
g4 = lambda x: 2 * x ** 4 - 5 * x ** 2 - 3
for x in rats:
    check(g4(x) == f(x * x), "4a g4(x) = f(x^2)")
    check(g4(x) == (2 * x * x + 1) * (x * x - 3), "4a g4(x) = (2x^2 + 1)(x^2 - 3)")
r3 = R(0, 1, 3)
check(g4(r3) == 0 and g4(-r3) == 0, "4a +-sqrt3 are roots")
for P_ in range(-6, 7):
    for Q_ in range(-6, 7):
        z = R(F(P_, 2), F(Q_, 2), 3)
        check((g4(z) == 0) == (z == r3 or z == -r3), "4a in Q(sqrt3) samples, g4 vanishes only at +-sqrt3")
for x in grid + rats:
    check(2 * x * x + 1 > 0 and g4(x) != 0, "4a factor 2x^2 + 1 never zero (x^2 = -1/2 impossible), no rational root")
check(2 * 9 - 5 * 3 - 3 == 0, "4b x = 9 solution of 2x - 5sqrt(x) - 3 = 0")
for X in [F(k, 8) for k in range(0, 200)]:
    check((2 * X * X - 5 * X - 3 == 0) == (X == 3), "4b only X = sqrt(x) = 3 with X >= 0")
for x in grid + rats:
    check((g4(x) < 0) == (x * x < 3), "4c g4(x) < 0 <=> x^2 < 3")
    check((x * x < 3) == (-r3 < x < r3), "4c x^2 < 3 <=> -sqrt3 < x < sqrt3")
h = lambda x: 3 * x * x + 7 * x - 10
check(3 + 7 - 10 == 0 and h(1) == 0, "5a 1 racine (a + b + c = 0)")
check(h(F(-10, 3)) == 0 and 1 * F(-10, 3) == F(-10, 3) and 1 + F(-10, 3) == F(-7, 3), "5a autre racine -10/3, produit c/a, somme -b/a")
u, v = R(F(7, 2), F(1, 2), 5), R(F(7, 2), F(-1, 2), 5)
check(49 - 4 * 11 == 5, "5b discriminant 5")
check(u + v == 7 and u * v == 11, "5b (7 +- sqrt5)/2 have sum 7, product 11")
check(u * u - 7 * u + 11 == 0 and v * v - 7 * v + 11 == 0, "5b roots of X^2 - 7X + 11")
check(49 - 4 * 13 == -3, "5c discriminant -3 < 0")
for w in rats:
    check(w * (7 - w) == F(49, 4) - (w - F(7, 2)) ** 2 and w * (7 - w) <= F(49, 4) < 13, "5c product of two reals of sum 7 is <= 49/4 < 13")

# ---------- Ex2 Partie A : grillage
cA = lambda L: F("7.5") * L
cB = lambda L: 6 * L + 54
check(cA(30) == 225 and cB(30) == 234 and cA(60) == 450 and cB(60) == 414, "A1a prix pour 30 m et 60 m")
check(cA(36) == cB(36) == 270, "A1b prix egaux pour 36 m")
for L in [F(k, 4) for k in range(1, 481)]:
    check((cB(L) < cA(L)) == (L > 36) and (cB(L) == cA(L)) == (L == 36), "A1b B moins cher <=> L > 36")

# ---------- Ex2 Partie B : enclos x(60 - 2x)
A = lambda x: x * (60 - 2 * x)
xs = [F(k, 8) for k in range(1, 240)]  # ]0, 30[
check(all(60 - 2 * x > 0 for x in xs) and 60 - 2 * 30 == 0, "B1a x in ]0, 30[")
for x in rats:
    check(A(x) == -2 * x * x + 60 * x == -2 * (x - 15) ** 2 + 450, "B1b/B2a A(x) = -2(x - 15)^2 + 450")
check(all(A(x) <= 450 for x in xs) and A(F(15)) == 450 and [x for x in xs if A(x) == 450] == [15], "B2b max 450 en x = 15")
check(60 - 2 * 15 == 30, "B2b dimensions 15 x 30")
check(15 ** 2 - 176 == 49, "B3a discriminant reduit 49")
check([x for x in xs if A(x) == 352] == [8, 22], "B3a A(x) = 352 <=> x in {8, 22}")
check(60 - 16 == 44 and 8 * 44 == 352 and 60 - 44 == 16 and 22 * 16 == 352, "B3a dimensions 8 x 44 et 22 x 16")
check(30 * 12 == 360 and 15 ** 2 - 180 == 45 == 9 * 5, "B3b 360 m2, discriminant reduit 45")
lo, hi = R(15, -3, 5), R(15, 3, 5)
check(A(lo) == 360 and A(hi) == 360 and 0 < lo < hi < 30, "B3b bornes 15 -+ 3sqrt5 dans ]0, 30[")
for x in [F(k, 64) for k in range(1, 1920)]:
    check((A(x) >= 360) == (lo <= x <= hi), "B3b A(x) >= 360 <=> x in [15 - 3sqrt5, 15 + 3sqrt5]")
check(round(float(lo), 2) == 8.29 and round(float(hi), 2) == 21.71, "B3b valeurs approchees 8.29 et 21.71")
arr = lambda y, n: F(math.floor(y * 10 ** n + F(1, 2)), 10 ** n)
s_lo, s_hi = F("2.236"), F("2.237")
check(s_lo ** 2 < 5 < s_hi ** 2, "B3b 2.236 < sqrt5 < 2.237")
check(15 - 3 * s_hi == F("8.289") and 15 - 3 * s_lo == F("8.292") and F("8.289") < lo < F("8.292"), "B3b 8.289 < 15 - 3sqrt5 < 8.292")
check(15 + 3 * s_lo == F("21.708") and 15 + 3 * s_hi == F("21.711") and F("21.708") < hi < F("21.711"), "B3b 21.708 < 15 + 3sqrt5 < 21.711")
ss = [s_lo + F(k, 10 ** 6) for k in range(1, 1000)]
check(all(arr(15 - 3 * s, 2) == F("8.29") and arr(15 + 3 * s, 2) == F("21.71") for s in ss), "B3b the given bounds decide the roundings 8.29 and 21.71")
check(F("8.285") < lo < F("8.295") and F("21.705") < hi < F("21.715"), "B3b exact bounds round to 8.29 and 21.71")
check(A(F("8.29")) == A(F("21.71")) == F("359.9518") and A(F("8.29")) < 360 and arr(A(F("8.29")), 2) == F("359.95"), "B3b A(8.29) = A(21.71) = 359.9518 < 360")
check([k for k in range(1, 3000) if A(F(k, 100)) >= 360] == list(range(830, 2171)), "B3b au centimetre pres: 8.30 <= x <= 21.70")
d2 = lambda x: x * x + (60 - 2 * x) ** 2
for x in rats:
    check(d2(x) == 5 * x * x - 240 * x + 3600, "B4a d^2 = 5x^2 - 240x + 3600")
    check(d2(x) == 5 * (x - 24) ** 2 + 720, "B4c d^2 = 5(x - 24)^2 + 720")
check(24 ** 2 - 540 == 36 and d2(F(18)) == 900 and d2(F(30)) == 900, "B4b racines 18 et 30")
check([x for x in xs if d2(x) == 900] == [18] and 60 - 2 * 30 == 0, "B4b seule x = 18 convient")
check(60 - 36 == 24 and 18 ** 2 + 24 ** 2 == 900, "B4b enclos 18 x 24")
check(all(d2(x) >= 720 for x in xs) and [x for x in xs if d2(x) == 720] == [24], "B4c minimum 720 en x = 24")
dm = R(0, 12, 5)
check(dm > 0 and dm * dm == 720 and 60 - 48 == 12, "B4c diagonale minimale 12sqrt5, enclos 24 x 12")
check(round(float(dm), 2) == 26.83, "B4c 12sqrt5 ~ 26.83")

# ---------- Ex3 (A5) : base, equations, inequation, somme et produit
grid3 = [F(k, 6) for k in range(-60, 61)] + rats
check({x for x in grid3 if x * x - 6 * x + 5 == 0} == {1, 5} and 1 - 6 + 5 == 0, "1a roots 1, 5")
check(2 ** 2 - 4 * 3 * (-8) == 100, "1b delta = 100")
check({x for x in grid3 if 3 * x * x + 2 * x - 8 == 0} == {-2, F(4, 3)}, "1b roots -2, 4/3")
check(all(4 * x * x - 12 * x + 9 == (2 * x - 3) ** 2 for x in grid3) and 144 - 144 == 0, "1c (2x - 3)^2")
check({x for x in grid3 if 4 * x * x - 12 * x + 9 == 0} == {F(3, 2)}, "1c double root 3/2")
check(1 + 24 == 25 and {x for x in grid3 if -x * x + x + 6 == 0} == {-2, 3}, "2 roots -2, 3")
check(all((-x * x + x + 6 >= 0) == (-2 <= x <= 3) for x in grid3), "2 S = [-2, 3]")
check(3 * (-4) < 0 and 25 - 4 * 3 * (-4) == 73 > 0, "3a ac < 0, delta = 73 > 0")
x1, x2 = R(F(5, 6), F(-1, 6), 73), R(F(5, 6), F(1, 6), 73)
for r in (x1, x2):
    check(3 * r * r - 5 * r - 4 == 0, "3 x1, x2 roots of (E)")
check(x1 < 0 < x2, "3a opposite signs")
S3, P3 = x1 + x2, x1 * x2
check(S3 == F(5, 3) and P3 == F(-4, 3), "3b S = 5/3, P = -4/3")
check(1 / x1 + 1 / x2 == F(-5, 4) and F(5, 3) / F(-4, 3) == F(-5, 4), "3b 1/x1 + 1/x2 = -5/4")
check(x1 * x1 + x2 * x2 == F(49, 9) and F(25, 9) + F(8, 3) == F(49, 9), "3b x1^2 + x2^2 = 49/9")
check(x1 ** 3 + x2 ** 3 == F(305, 27) and F(125, 27) + F(20, 3) == F(305, 27), "3b x1^3 + x2^3 = 305/27")
check(25 + 56 == 81 and {x for x in grid3 if x * x - 5 * x - 14 == 0} == {-2, 7}, "4 roots -2, 7")
check(-2 + 7 == 5 and -2 * 7 == -14, "4 sum and product")

print(f"all {ok} checks passed")

===== FILE: docs/content/b1/2s-tome1.json (rows of 2s-t1-ch02-2) =====
[
 {
  "exercise": "2s-t1-ch02-2",
  "q": "A1a",
  "type": "algebra.function_value",
  "needs": [
   "have:tpl.fn_value",
   "have:line.calc",
   "have:key.calc"
  ],
  "status": "ok",
  "note": "Pack A (fn_value). Was: 7.5L and 6L + 54 at L = 30 and L = 60"
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "A1b",
  "type": "algebra.linear_inequation",
  "needs": [
   "have:tpl.fn_equiv",
   "have:line.equiv_x",
   "have:key.fx",
   "have:key.relations",
   "have:line.capital_letters",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "Pack B1 does not cover this: capital letter L. 6L + 54 < 7.5L ⇔ L > 36 in the letter L, three cases as cards | Pack B2.1 (2026-12-12): line.capital_letters built, flipped. fn_equiv variable L."
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B1a",
  "type": "algebra.modelling",
  "needs": [
   "have:generic.cards",
   "have:tpl.fn_equiv",
   "have:line.equiv_x",
   "have:key.fx",
   "have:key.relations"
  ],
  "status": "ok",
  "note": "the side 60 − 2x as a card; 60 − 2x > 0 ⇔ x < 30, with x > 0 the domain as a pick (rule 16)"
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B1b",
  "type": "algebra.rewrite",
  "needs": [
   "have:tpl.fn_rewrite",
   "have:line.expr_x",
   "have:key.fx",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "area = x(60 − 2x) as a card, then fn_rewrite to the printed −2x² + 60x"
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B2a",
  "type": "algebra.canonical_form",
  "needs": [
   "have:tpl.fn_rewrite",
   "have:line.expr_x",
   "have:key.fx"
  ],
  "status": "ok",
  "note": "Pack 0 (fn_rewrite given: false). Was: fn_rewrite down to −2(x − 15)² + 450; the form is not printed («given: false» arg)"
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B2b",
  "type": "algebra.extremum",
  "needs": [
   "have:tpl.fn_relation",
   "have:line.relation",
   "have:key.fx",
   "have:key.relations",
   "have:tpl.fn_equiv",
   "have:line.equiv_x",
   "have:tpl.fn_value",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "Pack A (fn_value). Was: A(x) ≤ 450 (fn_relation), x = 15, the other side 60 − 30 = 30 is a plain value"
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B3a",
  "type": "algebra.quadratic_equation",
  "needs": [
   "have:tpl.polynomial",
   "have:line.solution_set",
   "have:line.calc",
   "have:key.calc",
   "have:key.sets"
  ],
  "status": "ok",
  "note": "x² − 30x + 176 = 0, x = 8 or 22, both dimensions | Pack B2.2 (2026-12-12): flipped."
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B3b",
  "type": "algebra.quadratic_inequation",
  "needs": [
   "have:tpl.polynomial",
   "have:line.exact_real",
   "have:tpl.numbers",
   "have:line.equiv_x",
   "have:key.fx",
   "have:key.relations",
   "have:key.functions"
  ],
  "status": "ok",
  "note": "x ∈ [15 − 3√5, 15 + 3√5], then roundings 8.29 and 21.71 | Pack B2.2 (2026-12-12): polynomial part built; waits on need:tpl.numbers. | Pack B2-line (2026-12-12): have:tpl.numbers built."
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B4a",
  "type": "algebra.rewrite",
  "needs": [
   "have:tpl.fn_rewrite",
   "have:line.expr_x",
   "have:key.fx",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "Pythagore as a card, then fn_rewrite x² + (60 − 2x)² to the printed form; «d² =» stays on the paper"
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B4b",
  "type": "algebra.quadratic_equation",
  "needs": [
   "have:tpl.polynomial",
   "have:line.calc",
   "have:key.calc",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "x² − 48x + 540 = 0, x = 30 refused (domain), x = 18 | Pack B2.2 (2026-12-12): flipped."
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B4c.i",
  "type": "algebra.rewrite",
  "needs": [
   "have:tpl.fn_rewrite",
   "have:line.expr_x",
   "have:key.fx"
  ],
  "status": "ok",
  "note": "5(x − 24)² + 720 expanded to the printed d²"
 },
 {
  "exercise": "2s-t1-ch02-2",
  "q": "B4c.ii",
  "type": "algebra.extremum",
  "needs": [
   "have:tpl.fn_relation",
   "have:line.relation",
   "have:key.fx",
   "have:key.relations",
   "have:line.exact_real",
   "have:tpl.numbers",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "d² ≥ 720, then d ≥ √720 = 12√5 ≈ 26.83 | Pack B2-line (2026-12-12): have:tpl.numbers built."
 }
]

