# 2. The exercise to build: its statement, our corrigé, its check script, its gap-map rows

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/3se/T2_CH04_NOMBRES_COMPLEXES.md (chapter header) =====
# 3ème Sc. exp. — Tome 2, Chapitre 4 : Nombres complexes

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2006, p. 20–21 : partie réelle et partie imaginaire, affixe d'un point, d'un vecteur, conjugué, somme, produit et quotient, module et argument d'un nombre complexe, d'un produit, d'un quotient ; écriture trigonométrique ; repérer un point du plan orienté par son affixe, ses coordonnées cartésiennes ou polaires.
- Manuel CNP (p. 70–87) : écriture algébrique, puissances de i, inverse, propriétés du conjugué, équation z² = α avec α réel non nul, MN = |z_N − z_M|, écriture trigonométrique, module et argument d'un produit et d'un quotient. Le manuel ne fait ni forme exponentielle, ni formule de Moivre, ni équation du second degré générale, ni racines n-ièmes : les corrigés n'en utilisent pas. Les angles des triangles ne sont pas obtenus par des arguments : l'angle droit vient de la réciproque de Pythagore.
- Outils autorisés : ce chapitre, les chapitres 1 à 3 du tome 2 (produit scalaire dans le plan, angles orientés, trigonométrie) et la géométrie analytique du plan des années précédentes.
- Notation : z̄ désigne le conjugué de z ; le plan complexe est muni d'un repère orthonormé direct (O, u, v) ; vec(AB) désigne le vecteur AB, et AB la distance de A à B (AB = |z_B − z_A|).
- Créneaux (A5, D128) : `3s-se.nombres-complexes`, et aussi `3s-m.nombres-complexes` et `3s-st.nombres-complexes` (SHARING.md T12 : SHARE ALL M/SE/ST). Aucun exercice n'utilise de rotation (absente en Sc. exp et en Sc. techniques) ni de forme exponentielle. En Sc. techniques, la forme trigonométrique r(cos θ + i sin θ) se note aussi [r ; θ].
- Niveaux (A5) : Exercices 1 et 2 « devoir » (gardés), Exercice 3 « basic » (nouveau : vrai/faux avec justification), Exercice 4 « hard » (nouveau : ensembles de points définis par z′ = (z − 2i)/(z + 1)).
- Sources suivies (`docs/content/sources/`) : 3s-st CX (« basic : vrai/faux ; hard : ensembles »), 3s-se cpx (z′ = f(z) réel ou imaginaire, ensembles |z − a| = |z − b|, 3/8 et 5/8), 3s-m cpx (z′ = f(z) réel / imaginaire 3/8, formes trigonométriques et cos(π/12) 7/8).
- Toutes les valeurs sont vérifiées par `check_t2_ch04.py` (calcul exact dans ℚ(√3) et ℚ(√3)[i], arguments et valeurs décimales en flottants avec tolérance).

---

===== FILE: docs/exercises/3se/T2_CH04_NOMBRES_COMPLEXES.md#Exercice 2 =====
## Exercice 2 — Un carré dans le plan complexe, ensembles de points

Le plan complexe est muni d'un repère orthonormé direct (O, u, v). On considère les points A, B et C d'affixes respectives

    z_A = 1 + i      z_B = 3 + 2i      z_C = 3i

1. a) Placer les points A, B et C.
   b) Déterminer les affixes de vec(AB) et de vec(AC), puis vérifier que z_C − z_A = i(z_B − z_A).
2. a) En déduire que AB = AC.
   b) Calculer BC. Montrer que le triangle ABC est rectangle et isocèle en A.
3. a) Déterminer l'affixe z_D du point D tel que ABDC soit un parallélogramme.
   b) Montrer que ABDC est un carré.
   c) Déterminer l'affixe z_Ω du centre Ω de ce carré.
4. Soit E l'ensemble des points M d'affixe z tels que

       |z − 3 − 2i| = |z − 3i|

   a) Vérifier que A et D appartiennent à E.
   b) Déterminer la nature de E. En déduire que E est la droite (AD).
   c) On pose z = x + iy, avec x et y réels. Montrer que M ∈ E ⟺ y = 3x − 2.
5. Soit F l'ensemble des points M d'affixe z tels que

       |2z − 3 − 5i| = √10

   a) Montrer que F est le cercle de centre Ω et de rayon √10/2.
   b) Montrer que F passe par les points A, B, C et D.
   c) F coupe l'axe (O, v) en C et en un second point K. Déterminer l'affixe de K.

### Corrigé

**1. a)** Dans le repère (O, u, v) : A(1, 1), B(3, 2) et C(0, 3). Le point C est sur l'axe (O, v).

**b)** vec(AB) a pour affixe z_B − z_A = 2 + i ; vec(AC) a pour affixe z_C − z_A = −1 + 2i.
i(z_B − z_A) = i(2 + i) = 2i + i² = −1 + 2i = z_C − z_A.

**2. a)** AC = |z_C − z_A| = |i(z_B − z_A)| = |i| × |z_B − z_A| = AB, car |i| = 1.
Numériquement : AB = |2 + i| = √5 = AC.

**b)** BC = |z_C − z_B| = |−3 + i| = √(9 + 1) = √10.
AB² + AC² = 5 + 5 = 10 = BC² : d'après la réciproque du théorème de Pythagore, ABC est rectangle en A. Comme de plus AB = AC, le triangle ABC est rectangle et isocèle en A.
(Autre justification : avec vec(AB)(2, 1) et vec(AC)(−1, 2), on a vec(AB)·vec(AC) = 2 × (−1) + 1 × 2 = 0.)

**3. a)** ABDC est un parallélogramme ⟺ vec(AB) = vec(CD) ⟺ z_B − z_A = z_D − z_C.
Donc z_D = z_B − z_A + z_C = 2 + i + 3i = 2 + 4i, soit D(2, 4).

**b)** ABDC est un parallélogramme qui a un angle droit en A (question 2. b) : c'est un rectangle. Ses côtés consécutifs [AB] et [AC] ont la même longueur : c'est un carré.

**c)** Ω est le milieu de la diagonale [AD] : z_Ω = (z_A + z_D)/2 = (3 + 5i)/2 = 1.5 + 2.5i.
Contrôle avec l'autre diagonale : (z_B + z_C)/2 = (3 + 2i + 3i)/2 = (3 + 5i)/2.

**4. a)**

- |z_A − 3 − 2i| = |−2 − i| = √5 et |z_A − 3i| = |1 − 2i| = √5 : A ∈ E.
- |z_D − 3 − 2i| = |−1 + 2i| = √5 et |z_D − 3i| = |2 + i| = √5 : D ∈ E.

**b)** |z − 3 − 2i| = |z − z_B| = MB et |z − 3i| = |z − z_C| = MC. Donc M ∈ E ⟺ MB = MC : E est la médiatrice du segment [BC].
C'est une droite, et elle contient les deux points distincts A et D : E = (AD). (C'est la diagonale du carré qui coupe [BC] perpendiculairement en son milieu.)

**c)** Deux réels positifs sont égaux si et seulement si leurs carrés sont égaux, donc :

    M ∈ E ⟺ |z − 3 − 2i|² = |z − 3i|²
          ⟺ (x − 3)² + (y − 2)² = x² + (y − 3)²
          ⟺ −6x + 9 − 4y + 4 = −6y + 9
          ⟺ −6x + 2y + 4 = 0
          ⟺ y = 3x − 2

Contrôle : A(1, 1) vérifie 1 = 3 × 1 − 2 et D(2, 4) vérifie 4 = 3 × 2 − 2.

**5. a)** 2z − 3 − 5i = 2(z − (3 + 5i)/2) = 2(z − z_Ω), donc |2z − 3 − 5i| = 2|z − z_Ω| = 2ΩM.
M ∈ F ⟺ 2ΩM = √10 ⟺ ΩM = √10/2 : F est le cercle de centre Ω et de rayon √10/2.

**b)** On calcule 2z − 3 − 5i pour chaque point :

- A : 2 + 2i − 3 − 5i = −1 − 3i, de module √10 ;
- B : 6 + 4i − 3 − 5i = 3 − i, de module √10 ;
- C : 6i − 3 − 5i = −3 + i, de module √10 ;
- D : 4 + 8i − 3 − 5i = 1 + 3i, de module √10.

Les quatre points appartiennent à F : F est le cercle circonscrit au carré ABDC (ce que l'on savait aussi car le centre d'un carré est à égale distance des quatre sommets).

**c)** Un point de l'axe (O, v) a une affixe de la forme z = iy, avec y réel. Alors 2iy − 3 − 5i = −3 + i(2y − 5), et

    M ∈ F ⟺ 9 + (2y − 5)² = 10 ⟺ (2y − 5)² = 1 ⟺ 2y − 5 = 1 ou 2y − 5 = −1 ⟺ y = 3 ou y = 2

La valeur y = 3 donne le point C. Le second point est K(0, 2), d'affixe z_K = 2i.

---

===== FILE: docs/exercises/3se/check_t2_ch04.py =====
"""Checks every value used in exercises T2 ch4 (Nombres complexes, 3eme Sc. exp.)."""
from fractions import Fraction as F
import cmath, math, random

random.seed(4)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1


class R3:
    """Exact real number p + q*sqrt(3) with p, q rational."""
    def __init__(self, p, q=0):
        self.p, self.q = F(p), F(q)
    def __add__(self, o): o = r3(o); return R3(self.p + o.p, self.q + o.q)
    __radd__ = __add__
    def __neg__(self): return R3(-self.p, -self.q)
    def __sub__(self, o): return self + (-r3(o))
    def __rsub__(self, o): return r3(o) - self
    def __mul__(self, o):
        o = r3(o)
        return R3(self.p * o.p + 3 * self.q * o.q, self.p * o.q + self.q * o.p)
    __rmul__ = __mul__
    def inv(self):
        n = self.p * self.p - 3 * self.q * self.q
        return R3(self.p / n, -self.q / n)
    def __eq__(self, o): o = r3(o); return self.p == o.p and self.q == o.q
    def __float__(self): return float(self.p) + float(self.q) * math.sqrt(3)

def r3(x): return x if isinstance(x, R3) else R3(x)


class C:
    """Exact complex number x + iy with x, y in Q(sqrt 3)."""
    def __init__(self, x, y=0):
        self.x, self.y = r3(x), r3(y)
    def __add__(self, o): o = c(o); return C(self.x + o.x, self.y + o.y)
    __radd__ = __add__
    def __neg__(self): return C(-self.x, -self.y)
    def __sub__(self, o): return self + (-c(o))
    def __rsub__(self, o): return c(o) - self
    def __mul__(self, o):
        o = c(o)
        return C(self.x * o.x - self.y * o.y, self.x * o.y + self.y * o.x)
    __rmul__ = __mul__
    def conj(self): return C(self.x, -self.y)
    def norm2(self): return self.x * self.x + self.y * self.y   # |z|^2, exact
    def __truediv__(self, o):
        o = c(o)
        n = o.norm2().inv()
        q = self * o.conj()
        return C(q.x * n, q.y * n)
    def __pow__(self, n):
        r = C(1)
        for _ in range(n):
            r = r * self
        return r
    def __eq__(self, o): o = c(o); return self.x == o.x and self.y == o.y
    def f(self): return complex(float(self.x), float(self.y))

def c(z): return z if isinstance(z, C) else C(z)

I = C(0, 1)
S3 = R3(0, 1)                      # sqrt(3)

def same_angle(t1, t2):
    d = (t1 - t2) / (2 * math.pi)
    return math.isclose(d, round(d), abs_tol=1e-12)

def arg_is(z, theta):
    return same_angle(cmath.phase(z.f()), theta)

def modulus_is_sqrt(z, n):        # |z| = sqrt(n), checked exactly on |z|^2
    return z.norm2() == n

check(I * I == -1, "i^2 = -1")

# ================= Exercice 1 =================
# 1. z1 = (2 - 3i)(1 + 2i) = 8 + i ; z2 = (3 + i)/(1 - 2i) = (1 + 7i)/5 ; z3 = i^2026 = -1
z1 = C(2, -3) * C(1, 2)
z2 = C(3, 1) / C(1, -2)
check(z1 == C(8, 1), "z1 = 8 + i")
check(z2 == C(F(1, 5), F(7, 5)), "z2 = 1/5 + 7/5 i")
check(z2 * C(1, -2) == C(3, 1), "z2 * (1 - 2i) = 3 + i")
check(C(3, 1) * C(1, 2) == C(1, 7) and C(1, -2).norm2() == 5, "(3 + i)(1 + 2i) = 1 + 7i, |1 - 2i|^2 = 5")
check(2026 % 4 == 2 and I ** 2026 == -1, "i^2026 = -1")
check(I ** 4 == 1, "i^4 = 1")
check(z1.conj() == C(8, -1) and modulus_is_sqrt(z1, 65), "conj z1 = 8 - i, |z1| = sqrt(65)")
check(z2.conj() == C(F(1, 5), F(-7, 5)) and modulus_is_sqrt(z2, 2), "conj z2 = (1 - 7i)/5, |z2| = sqrt(2)")
check(F(1 + 49, 25) == 2, "|z2|^2 = 50/25 = 2")
check(C(3, 1).norm2() == 10 and C(1, -2).norm2() == 5 and F(10, 5) == 2, "|3 + i| / |1 - 2i| = sqrt(10)/sqrt(5) = sqrt(2)")
check(z1.norm2() == (z1 * z1.conj()).x and (z1 * z1.conj()).y == 0, "z1 * conj z1 = |z1|^2 = 65")

# 2. a) z^2 = -9 <=> z = 3i or z = -3i
for s in (C(0, 3), C(0, -3)):
    check(s * s == -9, "(+-3i)^2 = -9")
check((C(0, 3) - C(0, -3)) == C(0, 6), "two distinct solutions")
# no other Gaussian-integer solution in a box (sanity)
sols = [(x, y) for x in range(-6, 7) for y in range(-6, 7) if C(x, y) * C(x, y) == -9]
check(sols == [(0, -3), (0, 3)], "only +-3i in the box")
# 2. b) 2z - i conj(z) = 1 + 4i  <=>  (2x - y) + i(2y - x) = 1 + 4i  <=> z = 2 + 3i
rats = [F(random.randint(-30, 30), random.randint(1, 7)) for _ in range(60)]
for x in rats[:30]:
    for y in rats[30:]:
        z = C(x, y)
        lhs = 2 * z - I * z.conj()
        check(lhs == C(2 * x - y, 2 * y - x), "2z - i zbar = (2x - y) + i(2y - x)")
check(2 * C(2, 3) - I * C(2, 3).conj() == C(1, 4), "z = 2 + 3i is a solution")
check(I * C(2, -3) == C(3, 2) and C(4, 6) - C(3, 2) == C(1, 4), "verification : 4 + 6i - (2i + 3) = 1 + 4i")
# linear system 2x - y = 1, -x + 2y = 4 has determinant 3 != 0 -> unique
check(2 * 2 - (-1) * (-1) == 3, "systeme a solution unique")
check(2 * 2 - 3 == 1 and -2 + 2 * 3 == 4, "x = 2, y = 3")

# 3. a = 1 + i sqrt3, b = 1 + i
a = C(1, S3)
b = C(1, 1)
check(a.norm2() == 4 and b.norm2() == 2, "|a| = 2, |b| = sqrt2")
check(arg_is(a, math.pi / 3) and arg_is(b, math.pi / 4), "arg a = pi/3, arg b = pi/4")
check(a == C(2 * R3(F(1, 2)), 2 * R3(0, F(1, 2))), "a = 2(cos pi/3 + i sin pi/3) with cos = 1/2, sin = sqrt3/2")
check(math.isclose(math.cos(math.pi / 3), 0.5) and math.isclose(math.sin(math.pi / 3), math.sqrt(3) / 2), "cos, sin pi/3")
check(math.isclose(math.cos(math.pi / 4), math.sqrt(2) / 2) and math.isclose(math.sin(math.pi / 4), math.sqrt(2) / 2), "cos, sin pi/4")
ab = a * b
check(ab.norm2() == 8, "|ab| = 2 sqrt2 (|ab|^2 = 8)")
check(arg_is(ab, 7 * math.pi / 12), "arg(ab) = pi/3 + pi/4 = 7pi/12")
check(math.isclose(math.pi / 3 + math.pi / 4, 7 * math.pi / 12), "pi/3 + pi/4 = 7pi/12")
q = a / b
check(q.norm2() == 2 and arg_is(q, math.pi / 12), "|a/b| = sqrt2, arg(a/b) = pi/12")
check(q == C(R3(F(1, 2), F(1, 2)), R3(F(-1, 2), F(1, 2))), "a/b = ((1 + sqrt3) + i(sqrt3 - 1))/2")
a2 = a * a
check(a2 == C(-2, 2 * S3) and a2.norm2() == 16 and arg_is(a2, 2 * math.pi / 3), "a^2 = -2 + 2i sqrt3, |a^2| = 4, arg 2pi/3")
a3 = a2 * a
check(a3 == -8, "a^3 = -8")
check(arg_is(a3, math.pi) and a3.norm2() == 64, "arg(a^3) = 2pi/3 + pi/3 = pi, |a^3| = 8")
check(math.isclose(8 * math.cos(math.pi), -8) and abs(8 * math.sin(math.pi)) < 1e-12, "8(cos pi + i sin pi) = -8")
# 3. c) ab = (1 - sqrt3) + i(1 + sqrt3) ; cos(7pi/12) = (1 - sqrt3)/(2 sqrt2) = (sqrt2 - sqrt6)/4
check(ab == C(R3(1, -1), R3(1, 1)), "ab = (1 - sqrt3) + i(1 + sqrt3)")
cos2 = R3(1, -1) * R3(1, -1) * R3(F(1, 8))      # cos^2 = (1 - sqrt3)^2 / 8
sin2 = R3(1, 1) * R3(1, 1) * R3(F(1, 8))
check(cos2 == R3(F(1, 2), F(-1, 4)) and sin2 == R3(F(1, 2), F(1, 4)), "cos^2 = (2 - sqrt3)/4, sin^2 = (2 + sqrt3)/4")
check(cos2 + sin2 == 1, "cos^2 + sin^2 = 1")
s2, s6 = math.sqrt(2), math.sqrt(6)
check(math.isclose(((s2 - s6) / 4) ** 2, float(cos2)) and math.isclose(((s2 + s6) / 4) ** 2, float(sin2)), "(sqrt2 -+ sqrt6)/4 squared")
check(math.isclose(math.cos(7 * math.pi / 12), (s2 - s6) / 4), "cos(7pi/12) = (sqrt2 - sqrt6)/4")
check(math.isclose(math.sin(7 * math.pi / 12), (s2 + s6) / 4), "sin(7pi/12) = (sqrt2 + sqrt6)/4")
check(math.isclose((1 - math.sqrt(3)) / (2 * s2), (s2 - s6) / 4), "(1 - sqrt3)/(2 sqrt2) = (sqrt2 - sqrt6)/4")
check(math.isclose(math.cos(7 * math.pi / 12), -0.2588, abs_tol=5e-5) and math.isclose(math.sin(7 * math.pi / 12), 0.9659, abs_tol=5e-5), "decimal values")
check(math.cos(7 * math.pi / 12) < 0 < math.sin(7 * math.pi / 12), "7pi/12 in ]pi/2, pi[ : cos < 0 < sin")

# 4. Delta = {M(z), z != 0 : arg z = pi/3 [2pi]} = half-line [OA) minus O ; Gamma = circle |z| = 2 ; Gamma n Delta = {A}
for r in (F(1, 3), F(1), F(2), F(7, 2)):
    z = C(R3(r / 2), R3(0, r / 2))         # r(cos pi/3 + i sin pi/3)
    check(arg_is(z, math.pi / 3), "points r(cos pi/3 + i sin pi/3) are in Delta")
    check((z.norm2() == 4) == (r == 2), "on Gamma only for r = 2")
check(C(R3(1), R3(0, 1)) == a, "r = 2 gives A")
check(not arg_is(C(-1, -S3), math.pi / 3), "-a (other side of O) is not in Delta")

# ================= Exercice 2 =================
zA, zB, zC = C(1, 1), C(3, 2), C(0, 3)
check(zB - zA == C(2, 1) and zC - zA == C(-1, 2), "affixes des vecteurs AB et AC")
check(zC - zA == I * (zB - zA), "zC - zA = i(zB - zA)")
check((zB - zA).norm2() == 5 and (zC - zA).norm2() == 5, "AB = AC = sqrt5")
check((zC - zB) == C(-3, 1) and (zC - zB).norm2() == 10, "BC = sqrt10")
check((zB - zA).norm2() + (zC - zA).norm2() == (zC - zB).norm2(), "AB^2 + AC^2 = BC^2")
# plane scalar product check of the right angle: (2,1).(-1,2) = 0
check(2 * (-1) + 1 * 2 == 0, "AB.AC = 0")
zD = zB - zA + zC
check(zD == C(2, 4), "zD = 2 + 4i")
check(zD - zC == zB - zA and zD - zB == zC - zA, "ABDC parallelogramme (AB = CD, AC = BD en vecteurs)")
check((zD - zB).norm2() == 5 and (zD - zC).norm2() == 5, "BD = CD = sqrt5")
zO = (zA + zD) / 2
check(zO == C(F(3, 2), F(5, 2)) and zO == (zB + zC) / 2, "centre Omega = (3 + 5i)/2, milieu de [AD] et [BC]")
check((zD - zA).norm2() == 10, "AD = sqrt10 = BC (diagonales egales)")
# E : |z - zB| = |z - zC| <=> -6x + 2y + 4 = 0 <=> y = 3x - 2
for x in rats[:30]:
    for y in rats[30:]:
        z = C(x, y)
        diff = (z - zB).norm2() - (z - zC).norm2()
        check(diff == R3(-6 * x + 2 * y + 4), "|z - zB|^2 - |z - zC|^2 = -6x + 2y + 4")
        check((diff == 0) == (y == 3 * x - 2), "E : y = 3x - 2")
check(zA - zB == C(-2, -1) and zA - zC == C(1, -2) and zD - zB == C(-1, 2) and zD - zC == C(2, 1), "differences du 4. a)")
for P in (zA, zD):
    check((P - zB).norm2() == (P - zC).norm2(), "A et D dans E")
    check(P.y == 3 * P.x - 2, "A(1,1), D(2,4) sur y = 3x - 2")
check(not ((zB - zB).norm2() == (zB - zC).norm2()), "B pas dans E")
# F : |2z - 3 - 5i| = sqrt10 <=> |z - zO| = sqrt10/2
check([2 * P - C(3, 5) for P in (zA, zB, zC, zD)] == [C(-1, -3), C(3, -1), C(-3, 1), C(1, 3)], "valeurs de 2z - 3 - 5i au 5. b)")
check(zA - zO == C(F(-1, 2), F(-3, 2)), "zA - zOmega = (-1 - 3i)/2")
for P in (zA, zB, zC, zD):
    check((2 * P - C(3, 5)).norm2() == 10, "A, B, C, D dans F")
    check((P - zO).norm2() == F(10, 4), "Omega A = ... = sqrt10/2")
for x in rats[:20]:
    for y in rats[20:40]:
        z = C(x, y)
        check((2 * z - C(3, 5)).norm2() == 4 * (z - zO).norm2(), "|2z - 3 - 5i| = 2|z - zO|")
# F n axe (O, v) : z = iy, 9 + (2y - 5)^2 = 10 <=> y = 3 or y = 2
for y in rats + [F(2), F(3)]:
    z = C(0, y)
    on = (2 * z - C(3, 5)).norm2() == 10
    check(on == (y in (2, 3)), "F coupe (O, v) en 3i (C) et 2i (K)")
    check((2 * z - C(3, 5)).norm2() == R3(9 + (2 * y - 5) ** 2), "|2iy - 3 - 5i|^2 = 9 + (2y - 5)^2")
check(C(0, 3) == zC, "y = 3 donne C")

# ---------- Ex3 and Ex4 : exact complex numbers with rational parts (Python complex for arguments)
class Q:
    def __init__(s, x, y=0): s.x, s.y = F(x), F(y)
    def __add__(s, o): o = q(o); return Q(s.x + o.x, s.y + o.y)
    __radd__ = __add__
    def __neg__(s): return Q(-s.x, -s.y)
    def __sub__(s, o): return s + (-q(o))
    def __rsub__(s, o): return q(o) - s
    def __mul__(s, o): o = q(o); return Q(s.x * o.x - s.y * o.y, s.x * o.y + s.y * o.x)
    __rmul__ = __mul__
    def conj(s): return Q(s.x, -s.y)
    def n2(s): return s.x * s.x + s.y * s.y
    def __truediv__(s, o):
        o = q(o); n = o.n2(); t = s * o.conj(); return Q(t.x / n, t.y / n)
    def __rtruediv__(s, o): return q(o) / s
    def __eq__(s, o): o = q(o); return s.x == o.x and s.y == o.y
    __hash__ = None
def q(z): return z if isinstance(z, Q) else Q(z)
I_ = Q(0, 1)
# Ex3 A
check((Q(2, -1) / Q(1, 1)).conj() == Q(F(1, 2), F(3, 2)), "VF1 vrai")
check((Q(3, 4) * Q(1, -1)).n2() == 50 and math.isclose(math.sqrt(50), 5 * math.sqrt(2)), "VF2 vrai: |.| = 5 sqrt2")
zz = complex(-1, math.sqrt(3))
check(math.isclose(abs(zz), 2) and math.isclose(cmath.phase(zz), 2 * math.pi / 3), "VF3 faux: arg = 2pi/3")
for _ in range(100):
    z = Q(F(random.randint(-30, 30), 7), F(random.randint(-30, 30), 5))
    check((z + z.conj()).y == 0, "VF4 vrai")
pw = Q(1)
for _ in range(2027): pw = pw * I_
check(pw == Q(0, -1) and 2027 % 4 == 3, "VF5 faux: i^2027 = -i")
# Ex3 B
a, b = complex(math.sqrt(3), 1), complex(1, -1)
check(math.isclose(abs(a), 2) and math.isclose(cmath.phase(a), math.pi / 6), "a: 2, pi/6")
check(math.isclose(abs(b), math.sqrt(2)) and math.isclose(cmath.phase(b), -math.pi / 4), "b: sqrt2, -pi/4")
check(math.isclose(abs(a * b), 2 * math.sqrt(2)) and math.isclose(cmath.phase(a * b), -math.pi / 12), "ab: 2sqrt2, -pi/12")
check(math.isclose(abs(a / b), math.sqrt(2)) and math.isclose(cmath.phase(a / b), 5 * math.pi / 12), "a/b: sqrt2, 5pi/12")
check(cmath.isclose(a * a, complex(2, 2 * math.sqrt(3))) and cmath.isclose(4 * cmath.exp(1j * math.pi / 3), a * a), "a^2 = 2 + 2sqrt3 i")
# Ex4
zA, zB = Q(-1), Q(0, 2)
def zp(z): return (z - zB) / (z + 1)
check(zp(I_) == Q(F(-1, 2), F(-1, 2)), "z = i -> -1/2 - i/2")
check(zp(zB) == 0, "z = 2i -> 0")
for _ in range(400):
    x, y = F(random.randint(-40, 40), random.randint(1, 6)), F(random.randint(-40, 40), random.randint(1, 6))
    if (x, y) == (-1, 0): continue
    D = (x + 1) ** 2 + y ** 2
    w = zp(Q(x, y))
    check(w == Q((x * x + y * y + x - 2 * y) / D, (y - 2 * x - 2) / D), "algebraic form of z'")
    check((w.y == 0) == (y == 2 * x + 2), "E1: y = 2x + 2")
    check((w.x == 0) == ((x + F(1, 2)) ** 2 + (y - 1) ** 2 == F(5, 4)), "E2: circle")
    check((w.n2() == 1) == (2 * x + 4 * y - 3 == 0), "E3: 2x + 4y - 3 = 0")
    check((w.n2() == 1) == ((Q(x, y) - zA).n2() == (Q(x, y) - zB).n2()), "|z'| = 1 <=> MA = MB")
check(F(0) == 2 * 0 + 2 - 2 and 2 == 2 * 0 + 2 and 0 == 2 * (-1) + 2, "A and B on y = 2x + 2")
W = (zA + zB) / 2
check(W == Q(F(-1, 2), 1) and (zB - zA).n2() == 5 and F(5, 4) == F(5, 4), "centre = midpoint of [AB], r^2 = AB^2/4 = 5/4")
check(F(-1, 2) ** 2 + (0 - 1) ** 2 == F(5, 4), "A on the circle (excluded)")
P, Qp = Q(F(-3, 2), F(3, 2)), Q(F(1, 2), F(1, 2))
check(3 * I_ / Q(1, -1) == P and I_ / Q(1, 1) == Qp, "solutions of z' = i and z' = -i")
check(zp(P) == I_ and zp(Qp) == Q(0, -1), "z'(P) = i, z'(Q) = -i")
for M in (P, Qp):
    check(M.x ** 2 + M.y ** 2 + M.x - 2 * M.y == 0 and 2 * M.x + 4 * M.y - 3 == 0, "P, Q on E2 and E3")
check((P + Qp) / 2 == W, "P and Q diametrically opposite")
check(2 * W.x + 4 * W.y - 3 == 0, "mediatrice passes through the centre")

print(f"all {ok} checks passed; cos(7pi/12) = {math.cos(7 * math.pi / 12):.4f}, sin(7pi/12) = {math.sin(7 * math.pi / 12):.4f}")

===== FILE: docs/content/b1/3s-geometrie-plan.json (rows of 3s-gp-cx-2) =====
[
 {
  "exercise": "3s-gp-cx-2",
  "q": "1a",
  "type": "drawing.place_points",
  "needs": [
   "have:engine.complex",
   "have:comp.ComplexPlane"
  ],
  "status": "ok",
  "note": "place A, B, C from their affixes"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "1b",
  "type": "complex.vector_affix",
  "needs": [
   "have:engine.complex",
   "have:line.complex",
   "have:tpl.complex_geometry"
  ],
  "status": "ok",
  "note": "z_C − z_A = i(z_B − z_A)"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "2a",
  "type": "complex.modulus",
  "needs": [
   "have:engine.complex",
   "have:line.complex",
   "have:tpl.complex_geometry",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "AC = |i| × AB"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "2b",
  "type": "complex.triangle_nature",
  "needs": [
   "have:engine.complex",
   "have:line.complex",
   "have:tpl.complex_geometry",
   "have:line.exact_real",
   "have:proof.chain",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "BC = √10, réciproque de Pythagore: rectangle isocèle en A"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "3a",
  "type": "complex.vector_affix",
  "needs": [
   "have:engine.complex",
   "have:line.complex",
   "have:tpl.complex_geometry"
  ],
  "status": "ok",
  "note": "z_D = 2 + 4i from vec(AB) = vec(CD)"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "3b",
  "type": "complex.figure_nature",
  "needs": [
   "have:engine.complex",
   "have:tpl.complex_geometry",
   "have:proof.chain",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "parallelogram with a right angle and equal sides: carré"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "3c",
  "type": "complex.vector_affix",
  "needs": [
   "have:engine.complex",
   "have:line.complex",
   "have:tpl.complex_geometry"
  ],
  "status": "ok",
  "note": "z_Ω = (3 + 5i)/2"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "4a",
  "type": "complex.point_on_set",
  "needs": [
   "have:engine.complex",
   "have:line.complex",
   "have:tpl.complex_geometry",
   "have:line.exact_real"
  ],
  "status": "ok",
  "note": "both moduli √5 at A and at D"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "4b",
  "type": "complex.locus",
  "needs": [
   "have:engine.complex",
   "have:tpl.complex_geometry",
   "have:generic.cards",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "MB = MC: médiatrice of [BC] = (AD)"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "4c",
  "type": "complex.locus",
  "needs": [
   "have:engine.complex",
   "have:tpl.complex_geometry",
   "have:line.letters",
   "have:proof.equiv",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "M ∈ E ⟺ y = 3x − 2: a ⇔ chain in x and y"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "5a",
  "type": "complex.locus",
  "needs": [
   "have:engine.complex",
   "have:line.complex",
   "have:tpl.complex_geometry",
   "have:line.exact_real",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "|2z − 3 − 5i| = 2ΩM: circle of centre Ω, radius √10/2"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "5b",
  "type": "complex.point_on_set",
  "needs": [
   "have:engine.complex",
   "have:line.complex",
   "have:tpl.complex_geometry",
   "have:line.exact_real"
  ],
  "status": "ok",
  "note": "four moduli equal to √10"
 },
 {
  "exercise": "3s-gp-cx-2",
  "q": "5c",
  "type": "complex.intersection",
  "needs": [
   "have:engine.complex",
   "have:tpl.complex_geometry",
   "have:line.letters",
   "have:line.solution_set",
   "have:key.letters",
   "have:key.sets"
  ],
  "status": "ok",
  "note": "z = iy: (2y − 5)² = 1, y = 3 or y = 2, K = 2i"
 }
]

