# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/1s/CH06_ACTIVITES_REPERE.md (chapter header) =====
# 1ère année — Chapitre 6 : Activités dans un repère

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = hard (gardé : carré, alignement, médiatrice, cas général) ; exercice 3 = basic (nouveau en A5 : composantes, distances, nature, quatrième sommet).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 6 ; devoirs DC3-16b, DC5-15a, DC6-13, DC6-21, DS2-16a, DS3-13, SG 394, SG 415 (identifiants de ce fichier).
- Habitudes des devoirs : « I = A*C » signifie que I est le milieu du segment [AC] (notation des devoirs de 1ère année) ; « Justifier » demande de nommer la propriété utilisée.
- Programme officiel (septembre 2005), 1ère année, p. 13, « Activités dans un repère » : repère cartésien d'une droite (abscisse d'un point, abscisse du milieu d'un segment, mesure algébrique, distance de deux points) ; repère cartésien d'un plan (coordonnées d'un point, coordonnées du milieu d'un segment, composantes d'un vecteur, distance de deux points dans un repère orthonormé) ; déterminer les coordonnées d'un point à partir d'une relation vectorielle ; reconnaître que deux vecteurs donnés par leurs composantes sont colinéaires. La représentation graphique des fonctions linéaires et affines figure aussi à la p. 13 ; elle n'est pas utilisée ici (chapitres 12 et 14).
- Manuel CNP, chapitre 6 (p. 81–100) : sur une droite munie d'un repère (O, vec(OI)), l'abscisse de M est le réel x tel que vec(OM) = x vec(OI) ; vec(AB) = (x_B − x_A) vec(OI) (le réel x_B − x_A est la mesure algébrique de vec(AB)) ; le milieu de [AB] a pour abscisse (x_A + x_B)/2 ; vec(AB) = k vec(CD) ⟺ x_B − x_A = k(x_D − x_C) ; si OI = 1, AB = |x_B − x_A|. Dans le plan muni d'un repère (O, vec(OI), vec(OJ)) : vec(OM) = x vec(OI) + y vec(OJ) ; vec(AB) a pour composantes (x_B − x_A, y_B − y_A) ; deux vecteurs sont égaux si et seulement s'ils ont les mêmes composantes ; milieu ((x_A + x_B)/2, (y_A + y_B)/2) ; vec(AB) = k vec(CD) ⟺ x_B − x_A = k(x_D − x_C) et y_B − y_A = k(y_D − y_C) ; trois points A, B, C sont alignés lorsque vec(AB) = k vec(AC) ; dans un repère orthonormé, AB = √((x_B − x_A)² + (y_B − y_A)²). En situation : choisir un repère pour résoudre un problème (alignement, droite des milieux).
- Outils autorisés : ce chapitre, les chapitres 1 à 5 (angles, Thalès, Pythagore et sa réciproque, vecteurs, translations, somme de vecteurs, vecteurs colinéaires) et les acquis du collège (parallélogramme, losange, carré, médiatrice, aire d'un triangle et d'un losange, triangle rectangle inscrit dans le cercle de diamètre son hypoténuse, calcul littéral simple, racines carrées). Pas d'équation de droite.
- Notation : vec(AB) est le vecteur AB et AB la distance ; vec(AB)(1, −2) signifie que vec(AB) a pour composantes (1, −2) ; x_A est l'abscisse du point A ; repère (O, vec(OI)) d'une droite et (O, vec(OI), vec(OJ)) du plan, comme dans le manuel ; point décimal (0.5).
- Toutes les affirmations des corrigés sont vérifiées par `check_ch06.py` (calcul exact en fractions ; énumération sur une grille de rationnels pour les questions « déterminer les points tels que … »).

---

===== FILE: docs/exercises/1s/CH06_ACTIVITES_REPERE.md#Exercice 1 =====
## Exercice 1 — Abscisses, coordonnées, composantes, distances

### Partie A

La droite Δ est munie d'un repère cartésien (O, vec(OI)) tel que OI = 1. On considère les points A, B et C de Δ définis par :

    x_A = −3,     vec(AB) = 4 vec(OI),     vec(BC) = −(3/2) vec(AB)

1. a) Calculer les abscisses x_B et x_C, puis placer les points A, B et C.
   b) Calculer les distances AB, AC et BC. Le point A appartient-il au segment [BC] ?
2. On note K le milieu du segment [BC].
   a) Calculer l'abscisse de K. Exprimer vec(KA) et vec(KB) en fonction de vec(OI), puis déterminer le réel k tel que vec(KA) = k vec(KB).
   b) Déterminer les points M de Δ tels que KM = 3. Que remarque-t-on ?

### Partie B

Le plan est muni d'un repère orthonormé (O, vec(OI), vec(OJ)). On considère les points

    P(−1, −2),   Q(3, −1),   R(4, 3)

3. Calculer les composantes des vecteurs vec(PQ) et vec(QR). Ces vecteurs sont-ils colinéaires ? Les points P, Q et R sont-ils alignés ?
4. a) Déterminer les coordonnées du point S tel que PQRS soit un parallélogramme.
   b) Calculer les coordonnées du centre Ω de ce parallélogramme.
5. a) Calculer les distances PQ, QR, PR et QS.
   b) En déduire que PQRS est un losange, et que ce n'est pas un carré.
   c) Calculer l'aire du losange PQRS.
6. Soit x un réel et T le point de coordonnées (x, 8).
   a) Déterminer x pour que les points P, R et T soient alignés.
   b) Pour cette valeur de x, montrer que R est le milieu de [PT].

### Corrigé — Partie A

**1. a)** vec(AB) = (x_B − x_A) vec(OI) = 4 vec(OI), donc x_B − x_A = 4 et x_B = −3 + 4 = 1.
vec(BC) = −(3/2) vec(AB) = −(3/2) × 4 vec(OI) = −6 vec(OI), donc x_C − x_B = −6 et x_C = 1 − 6 = −5.
Sur Δ, on place dans l'ordre C(−5), A(−3), O(0), B(1).

**b)** Comme OI = 1 : AB = |1 − (−3)| = 4, AC = |−5 − (−3)| = 2 et BC = |−5 − 1| = 6.
On a AC + AB = 2 + 4 = 6 = BC, donc A appartient au segment [BC] (son abscisse −3 est bien comprise entre −5 et 1).

**2. a)** x_K = (x_B + x_C) / 2 = (1 − 5) / 2 = −2.
vec(KA) = (x_A − x_K) vec(OI) = (−3 + 2) vec(OI) = −vec(OI) et vec(KB) = (x_B − x_K) vec(OI) = (1 + 2) vec(OI) = 3 vec(OI).
Donc vec(KA) = −(1/3) vec(KB) : k = −1/3. (Les vecteurs vec(KA) et vec(KB) sont de sens contraires : K est entre A et B.)

**b)** Soit M un point de Δ d'abscisse x. KM = |x − (−2)| = |x + 2|.
KM = 3 ⟺ x + 2 = 3 ou x + 2 = −3 ⟺ x = 1 ou x = −5.
Les points cherchés sont les points d'abscisses 1 et −5, c'est-à-dire B et C. C'était prévisible : K est le milieu de [BC] et BC = 6, donc KB = KC = 3.

### Corrigé — Partie B

**3.** vec(PQ)(3 − (−1), −1 − (−2)), soit vec(PQ)(4, 1), et vec(QR)(4 − 3, 3 − (−1)), soit vec(QR)(1, 4).
S'il existait un réel k tel que vec(PQ) = k vec(QR), on aurait 4 = k × 1 et 1 = k × 4, donc k = 4 et k = 1/4 : c'est impossible. Les vecteurs vec(PQ) et vec(QR) ne sont pas colinéaires, donc les points P, Q et R ne sont pas alignés.

**4. a)** P, Q, R ne sont pas alignés. PQRS est un parallélogramme si et seulement si vec(PS) = vec(QR). Avec S(x, y) : vec(PS)(x + 1, y + 2) et vec(QR)(1, 4), donc x + 1 = 1 et y + 2 = 4. Ainsi S(0, 2).

**b)** Ω est le milieu de la diagonale [PR] : Ω((−1 + 4)/2, (−2 + 3)/2), soit Ω(3/2, 1/2), c'est-à-dire Ω(1.5, 0.5).
Contrôle : le milieu de [QS] est ((3 + 0)/2, (−1 + 2)/2) = (1.5, 0.5).

**5. a)** Le repère est orthonormé :

    PQ = √(4² + 1²) = √17,    QR = √(1² + 4²) = √17
    PR = √(5² + 5²) = √50 = 5√2,    QS = √((0 − 3)² + (2 + 1)²) = √18 = 3√2

**b)** PQRS est un parallélogramme qui a deux côtés consécutifs de même longueur (PQ = QR = √17) : c'est un losange.
Ses diagonales n'ont pas la même longueur (5√2 ≠ 3√2), donc ce n'est pas un rectangle, et ce n'est pas un carré.

**c)** L'aire d'un losange est le demi-produit de ses diagonales :

    aire = (PR × QS) / 2 = (5√2 × 3√2) / 2 = 30 / 2 = 15

**6. a)** vec(PR)(5, 5) et vec(PT)(x + 1, 10). P, R et T sont alignés si et seulement s'il existe un réel k tel que vec(PT) = k vec(PR), c'est-à-dire x + 1 = 5k et 10 = 5k. La deuxième égalité donne k = 2, puis x + 1 = 10, soit x = 9. T(9, 8).

**b)** Pour x = 9 : vec(PT) = 2 vec(PR), ce qui équivaut à : R est le milieu de [PT].
Contrôle par les coordonnées : ((−1 + 9)/2, (−2 + 8)/2) = (4, 3), ce sont bien les coordonnées de R.

---

===== FILE: docs/exercises/1s/check_ch06.py =====
"""Checks every claim in the exercises of chapter 6 (1ere annee, activites dans un repere).

Exact arithmetic with fractions; brute-force enumeration on grids of rationals
for the "determine the points such that ..." questions; floats only for
approximate values."""
from fractions import Fraction as F
import math, random

random.seed(6)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1


def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def add(P, u): return (P[0] + u[0], P[1] + u[1])
def mul(k, u): return (k * u[0], k * u[1])
def det(u, v): return u[0] * v[1] - u[1] * v[0]
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def n2(u): return dot(u, u)
def d2(P, Q): return n2(vec(P, Q))
def mid(P, Q): return ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)
def aligned(P, Q, R): return det(vec(P, Q), vec(P, R)) == 0
def colinear(u, v): return det(u, v) == 0
def area(*pts):
    s = 0
    for i in range(len(pts)):
        s += det(pts[i], pts[(i + 1) % len(pts)])
    return abs(s) / 2
grid1 = [F(k, 4) for k in range(-80, 81)]
def exact_len(n):
    """Exact square root of a rational perfect square (fails otherwise)."""
    n = F(n)
    a, b = math.isqrt(n.numerator), math.isqrt(n.denominator)
    if a * a != n.numerator or b * b != n.denominator:
        raise SystemExit("FAIL: not a perfect square: %s" % n)
    return F(a, b)

# ======================= Exercice 1, Partie A : droite graduee, OI = 1
xA = F(-3)
xB = xA + 4                       # vec(AB) = 4 vec(OI)
xC = xB + F(-3, 2) * (xB - xA)    # vec(BC) = -3/2 vec(AB)
check((xB, xC) == (1, -5), "xB = 1, xC = -5")
AB, AC, BC = abs(xB - xA), abs(xC - xA), abs(xC - xB)
check((AB, AC, BC) == (4, 2, 6), "AB = 4, AC = 2, BC = 6")
check(AC + AB == BC and min(xB, xC) <= xA <= max(xB, xC), "A appartient a [BC]")
xK = (xB + xC) / 2
check(xK == -2 and xK != xA, "K d'abscisse -2, A n'est pas le milieu de [BC]")
check(xA - xK == -1 and xB - xK == 3, "vec(KA) = -vec(OI), vec(KB) = 3 vec(OI)")
k = (xA - xK) / (xB - xK)
check(k == F(-1, 3) and xA - xK == k * (xB - xK), "vec(KA) = -1/3 vec(KB)")
check(xC < xA < 0 < xB and xA < xK < xB, "ordre C, A, O, B ; K entre A et B")
check([x for x in grid1 if abs(x - xK) == 3] == [xC, xB], "KM = 3 <=> M = C ou M = B")

# ======================= Exercice 1, Partie B : repere orthonorme
P, Q, R = (F(-1), F(-2)), (F(3), F(-1)), (F(4), F(3))
check(vec(P, Q) == (4, 1) and vec(Q, R) == (1, 4), "composantes de vec(PQ), vec(QR)")
check(not colinear(vec(P, Q), vec(Q, R)) and not aligned(P, Q, R), "non colineaires, P, Q, R non alignes")
# S tel que PQRS parallelogramme
S = add(R, vec(Q, P))
check(S == (0, 2) and vec(P, Q) == vec(S, R) and vec(P, S) == vec(Q, R), "S(0, 2), vec(PQ) = vec(SR)")
Om = mid(P, R)
check(Om == (F(3, 2), F(1, 2)) and Om == mid(Q, S), "centre (3/2, 1/2), milieu des deux diagonales")
check(d2(P, Q) == 17 and d2(Q, R) == 17 and d2(R, S) == 17 and d2(S, P) == 17, "quatre cotes de longueur sqrt(17)")
check(d2(P, R) == 50 and d2(Q, S) == 18, "PR = 5 sqrt2, QS = 3 sqrt2")
check(d2(P, R) != d2(Q, S), "diagonales de longueurs differentes : pas un carre")
check(dot(vec(P, Q), vec(Q, R)) != 0, "angle PQR non droit (controle)")
check(exact_len(d2(P, R) * d2(Q, S)) / 2 == 15 and area(P, Q, R, S) == 15, "aire du losange = PR x QS / 2 = 15")
# T(x, 8) aligne avec P et R
sols = [x for x in grid1 if aligned(P, R, (x, F(8)))]
check(sols == [9], "T(x, 8) aligne avec P, R <=> x = 9")
T = (F(9), F(8))
check(vec(P, T) == (10, 10) and vec(P, T) == mul(2, vec(P, R)), "vec(PT) = 2 vec(PR)")
check(mid(P, T) == R, "R milieu de [PT]")

# ======================= Exercice 2 : carre ABCD de cote 4
A, B, C, D = (F(0), F(0)), (F(4), F(0)), (F(4), F(4)), (F(0), F(4))
check(d2(A, B) == d2(B, C) == d2(C, D) == d2(D, A) == 16 and dot(vec(A, B), vec(A, D)) == 0, "carre de cote 4")
E = mid(B, C)
Fp = add(C, mul(F(1, 4), vec(C, D)))                # F sur [CD], CF = 1
check(E == (4, 2) and Fp == (3, 4) and d2(C, Fp) == 1 and d2(D, Fp) == 9, "E(4, 2), F(3, 4), CF = 1, DF = 3")
check((d2(A, E), d2(E, Fp), d2(A, Fp)) == (20, 5, 25), "AE^2 = 20, EF^2 = 5, AF^2 = 25")
check(d2(A, E) + d2(E, Fp) == d2(A, Fp) and dot(vec(E, A), vec(E, Fp)) == 0, "AEF rectangle en E")
check(exact_len(d2(A, E) * d2(E, Fp)) / 2 == 5 and area(A, E, Fp) == 5, "aire AE x EF / 2 = 5")
tri = lambda P1, P2, P3: exact_len(d2(P1, P2)) * exact_len(d2(P2, P3)) / 2     # triangle rectangle en P2
check((tri(A, B, E), tri(E, C, Fp), tri(Fp, D, A)) == (4, 1, 6), "aires ABE = 4, ECF = 1, FDA = 6 (cotes de l'angle droit)")
check(d2(A, B) - tri(A, B, E) - tri(E, C, Fp) - tri(Fp, D, A) == 5 == area(A, E, Fp), "aire par difference : 16 - 4 - 1 - 6 = 5")
G = add(D, mul(2, vec(D, C)))
check(G == (8, 4) and aligned(D, C, G), "G(8, 4) sur (DC)")
check(mid(D, G) == C, "G symetrique de D par rapport a C")
check((area(A, B, E), area(E, C, Fp), area(Fp, D, A)) == (4, 1, 6), "aires ABE = 4, ECF = 1, FDA = 6")
check(vec(A, G) == mul(2, vec(A, E)) and aligned(A, E, G) and mid(A, G) == E, "A, E, G alignes, E milieu de [AG]")
check(d2(Fp, G) == 25 and d2(Fp, A) == 25, "FG = FA = 5")
check(d2(E, A) == d2(E, G) and Fp != E, "E et F sur la mediatrice de [AG]")
check(dot(vec(E, Fp), vec(A, G)) == 0, "(EF) perpendiculaire a (AG) (controle)")
# points de la mediatrice de [AG] : ceux de la droite (EF)
for x in grid1:
    for y in (F(-2), F(0), F(5, 2), F(4), F(7)):
        M = (x, y)
        check((d2(M, A) == d2(M, G)) == aligned(E, Fp, M), "mediatrice de [AG] = (EF)")
Mm = mid(A, Fp)
check(Mm == (F(3, 2), 2), "M(3/2, 2)")
check(d2(Mm, A) == d2(Mm, E) == d2(Mm, Fp) == F(25, 4) and exact_len(d2(Mm, A)) == F(5, 2), "MA = ME = MF = 5/2")
check(exact_len(d2(Mm, A)) == exact_len(d2(A, Fp)) / 2, "rayon = AF / 2 (cercle de diametre [AF])")
check(d2(Mm, B) == F(41, 4) and d2(Mm, B) != F(25, 4), "MB = sqrt(41)/2, B pas sur le cercle")
check(round(math.sqrt(d2(Mm, B)), 1) == 3.2 and math.isclose(math.sqrt(d2(Mm, B)), math.sqrt(41) / 2), "MB = sqrt(41)/2 ~ 3.2")
# cas general : carre de cote a
for _ in range(300):
    a = F(random.randint(1, 60), random.randint(1, 9))
    A2, B2, C2, D2 = (F(0), F(0)), (a, F(0)), (a, a), (F(0), a)
    E2 = mid(B2, C2)
    F2 = add(C2, mul(F(1, 4), vec(C2, D2)))
    check(E2 == (a, a / 2) and F2 == (3 * a / 4, a) and d2(C2, F2) == (a / 4) ** 2, "coordonnees E, F (cote a)")
    check(d2(A2, E2) == 5 * a * a / 4 and d2(E2, F2) == 5 * a * a / 16 and d2(A2, F2) == 25 * a * a / 16, "AE^2, EF^2, AF^2 (cote a)")
    check(d2(A2, E2) + d2(E2, F2) == d2(A2, F2), "AEF rectangle en E pour tout a")
    check((d2(A2, E2) + d2(E2, F2)) / (a * a) == F(20, 16) + F(5, 16) == d2(A2, F2) / (a * a), "20a^2/16 + 5a^2/16 = 25a^2/16")

# ======================= Exercice 3 : composantes, distances, nature (A5)
A, B, C = (F(-2), F(1)), (F(2), F(3)), (F(4), F(-1))
check(vec(A, B) == (4, 2) and vec(B, C) == (2, -4) and vec(A, C) == (6, -2), "ex3 2: composantes")
check(d2(A, B) == 20 == d2(B, C) and d2(A, C) == 40, "ex3 3: AB^2 = BC^2 = 20, AC^2 = 40")
check(20 == 4 * 5 and 40 == 4 * 10, "ex3 3: 2 sqrt5 et 2 sqrt10")
check(d2(A, B) + d2(B, C) == d2(A, C) and dot(vec(B, A), vec(B, C)) == 0, "ex3 4: rectangle en B")
K = mid(A, C)
check(K == (1, 0), "ex3 5: K(1, 0)")
D = add(A, vec(B, C))
check(D == (0, -3) and vec(A, D) == vec(B, C), "ex3 6a: D(0, -3)")
check(mid(B, D) == K, "ex3 6b: K = B*D")
check(d2(A, B) == d2(B, C) == d2(C, D) == d2(D, A) and d2(A, C) == d2(B, D), "ex3 6b: ABCD carre (cotes egaux, diagonales egales)")

print(f"all {ok} checks passed")

===== FILE: docs/content/other-ai-test/batch4_sources/routes.js (rows of 1s-repere-1) =====
[
 {
  "q": "1a.i",
  "focus": "Use directed displacements. Multiply by AB in units of OI before adding the displacement to the abscissa of B.",
  "plan": [
   "idea",
   "compute",
   "compute2",
   "conclude"
  ],
  "graph": {
   "template": "num_power",
   "args": {
    "ref": "-3+4",
    "target": "1",
    "more": [
     {
      "ref": "1-3/2*4",
      "target": "-5"
     }
    ]
   }
  },
  "examples": [
   [
    "compute",
    "-3+4=1"
   ],
   [
    "compute2",
    "1-3/2*4=-5"
   ]
  ],
  "incorrect": "-3+4=-7",
  "wrongExamples": [
   [
    "compute",
    "-3+4=-7"
   ],
   [
    "compute2",
    "1-3/2*4=7"
   ]
  ]
 },
 {
  "q": "1a.ii",
  "focus": "Use the graduated line. B falls on I. Identify the left-to-right order.",
  "plan": [
   "look",
   "place1",
   "conclude"
  ],
  "graph": {
   "template": "curve_draw",
   "args": {
    "axis": {
     "from": -6,
     "to": 2,
     "step": 1
    },
    "place": [
     {
      "objects": [
       {
        "kind": "point",
        "id": "A",
        "x": -3
       },
       {
        "kind": "point",
        "id": "B",
        "x": 1
       },
       {
        "kind": "point",
        "id": "C",
        "x": -5
       }
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "place1",
    "A(-3) B(1) C(-5)"
   ]
  ],
  "incorrect": "A(-3) B(1) C(-4)",
  "wrongExamples": [
   [
    "place1",
    "A(-3) B(1) C(-4)"
   ]
  ]
 },
 {
  "q": "1b",
  "focus": "Use larger minus smaller for each distance. Check AB + AC = BC before deciding whether A lies on the segment.",
  "plan": [
   "idea",
   "compute",
   "compute2",
   "compute3",
   "conclude"
  ],
  "graph": {
   "template": "num_power",
   "args": {
    "ref": "1-(-3)",
    "target": "4",
    "more": [
     {
      "ref": "-3-(-5)",
      "target": "2"
     },
     {
      "ref": "1-(-5)",
      "target": "6"
     }
    ]
   }
  },
  "examples": [
   [
    "compute",
    "1-(-3)=4"
   ],
   [
    "compute2",
    "-3-(-5)=2"
   ],
   [
    "compute3",
    "1-(-5)=6"
   ]
  ],
  "incorrect": "1-(-3)=-4",
  "wrongExamples": [
   [
    "compute",
    "1-(-3)=-4"
   ],
   [
    "compute2",
    "-3-(-5)=-2"
   ],
   [
    "compute3",
    "1-(-5)=-6"
   ]
  ]
 },
 {
  "q": "2a",
  "focus": "Find K, then the signed coefficients of KA and KB along OI. Keep their opposite signs.",
  "plan": [
   "idea",
   "compute",
   "compute2",
   "compute3",
   "conclude"
  ],
  "graph": {
   "template": "num_power",
   "args": {
    "ref": "(1-5)/2",
    "target": "-2",
    "more": [
     {
      "ref": "-3-(-2)",
      "target": "-1"
     },
     {
      "ref": "1-(-2)",
      "target": "3"
     }
    ]
   }
  },
  "examples": [
   [
    "compute",
    "(1-5)/2=-2"
   ],
   [
    "compute2",
    "-3-(-2)=-1"
   ],
   [
    "compute3",
    "1-(-2)=3"
   ]
  ],
  "incorrect": "(1-5)/2=-4",
  "wrongExamples": [
   [
    "compute",
    "(1-5)/2=-4"
   ],
   [
    "compute2",
    "-3-(-2)=1"
   ],
   [
    "compute3",
    "1-(-2)=-3"
   ]
  ]
 },
 {
  "q": "2a",
  "focus": "Read −1 = 3k from the last two coefficients. Check the sign and the order of the ratio.",
  "plan": [
   "rewrite",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "fn_equiv",
   "args": {
    "start": "3k=-1",
    "goals": [
     "k=-1/3"
    ],
    "variable": "k"
   }
  },
  "examples": [
   [
    "solve",
    "k=-1/3"
   ]
  ],
  "incorrect": "k=-3",
  "wrongExamples": [
   [
    "solve",
    "k=-3"
   ]
  ]
 },
 {
  "q": "2b",
  "focus": "Read both directions from K. Identify the two solutions as C and B.",
  "plan": [
   "rewrite",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "fn_equiv",
   "args": {
    "start": "abs(x+2)=3",
    "goals": [
     "S={-5;1}"
    ],
    "set": true
   }
  },
  "examples": [
   [
    "solve",
    "S={-5;1}"
   ]
  ],
  "incorrect": "S={1}",
  "wrongExamples": [
   [
    "solve",
    "S={1}"
   ]
  ]
 },
 {
  "q": "3",
  "focus": "Start a new figure. Compare both scale factors from PQ to QR, 1/4 and 4. Conclude non-collinearity and non-alignment.",
  "plan": [
   "idea",
   "coords",
   "coords2",
   "conclude"
  ],
  "graph": {
   "template": "repere_values",
   "args": {
    "figure": [
     {
      "id": "P",
      "at": [
       -1,
       -2
      ]
     },
     {
      "id": "Q",
      "at": [
       3,
       -1
      ]
     },
     {
      "id": "R",
      "at": [
       4,
       3
      ]
     }
    ],
    "points": [
     "P",
     "Q",
     "R"
    ],
    "values": [
     {
      "ref": "vec(PQ)",
      "goal": "(4;1)"
     },
     {
      "ref": "vec(QR)",
      "goal": "(1;4)"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "vec(PQ)=(3-(-1);-1-(-2))=(4;1)"
   ],
   [
    "coords2",
    "vec(QR)=(4-3;3-(-1))=(1;4)"
   ]
  ],
  "incorrect": "vec(PQ)=(-4;-1)",
  "wrongExamples": [
   [
    "coords",
    "vec(PQ)=(-4;-1)"
   ],
   [
    "coords2",
    "vec(QR)=(-1;-4)"
   ]
  ]
 },
 {
  "q": "4a",
  "focus": "Use PS = QR as vectors. Require x + 1 = 1 and y + 2 = 4 before giving S.",
  "plan": [
   "idea",
   "coords",
   "conclude"
  ],
  "graph": {
   "template": "repere_values",
   "args": {
    "figure": [
     {
      "id": "P",
      "at": [
       -1,
       -2
      ]
     },
     {
      "id": "Q",
      "at": [
       3,
       -1
      ]
     },
     {
      "id": "R",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "S",
      "at": [
       0,
       2
      ]
     }
    ],
    "points": [
     "P",
     "Q",
     "R",
     "S"
    ],
    "values": [
     {
      "ref": "S",
      "goal": "(0;2)"
     }
    ],
    "unknown": "S"
   }
  },
  "examples": [
   [
    "coords",
    "S=(-1+1;-2+4)=(0;2)"
   ]
  ],
  "incorrect": "S=(2;0)",
  "wrongExamples": [
   [
    "coords",
    "S=(2;0)"
   ]
  ]
 },
 {
  "q": "4b",
  "focus": "Call Ω H on the board. Take the midpoint of PR and cross-check with QS.",
  "plan": [
   "idea",
   "coords",
   "conclude"
  ],
  "graph": {
   "template": "repere_values",
   "args": {
    "figure": [
     {
      "id": "P",
      "at": [
       -1,
       -2
      ]
     },
     {
      "id": "Q",
      "at": [
       3,
       -1
      ]
     },
     {
      "id": "R",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "S",
      "at": [
       0,
       2
      ]
     },
     {
      "id": "H",
      "at": [
       1.5,
       0.5
      ]
     }
    ],
    "points": [
     "P",
     "Q",
     "R",
     "S",
     "H"
    ],
    "values": [
     {
      "ref": "H",
      "goal": "(3/2;1/2)"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "H=((-1+4)/2;(-2+3)/2)=(3/2;1/2)"
   ]
  ],
  "incorrect": "H=(3;1)",
  "wrongExamples": [
   [
    "coords",
    "H=(3;1)"
   ]
  ]
 },
 {
  "q": "5a",
  "focus": "Use the two component pairs separately. Keep the name of each side on its own line.",
  "plan": [
   "idea",
   "coords",
   "coords2",
   "conclude"
  ],
  "graph": {
   "template": "repere_values",
   "args": {
    "figure": [
     {
      "id": "P",
      "at": [
       -1,
       -2
      ]
     },
     {
      "id": "Q",
      "at": [
       3,
       -1
      ]
     },
     {
      "id": "R",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "S",
      "at": [
       0,
       2
      ]
     }
    ],
    "points": [
     "P",
     "Q",
     "R",
     "S"
    ],
    "values": [
     {
      "ref": "PQ",
      "goal": "sqrt(17)"
     },
     {
      "ref": "QR",
      "goal": "sqrt(17)"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "PQ=sqrt(4^2+1^2)=sqrt(17)"
   ],
   [
    "coords2",
    "QR=sqrt(1^2+4^2)=sqrt(17)"
   ]
  ],
  "incorrect": "PQ=sqrt(15)",
  "wrongExamples": [
   [
    "coords",
    "PQ=sqrt(15)"
   ],
   [
    "coords2",
    "QR=17"
   ]
  ]
 },
 {
  "q": "5a",
  "focus": "Compute the two diagonal lengths in exact form. Compare them.",
  "plan": [
   "idea",
   "coords",
   "coords2",
   "conclude"
  ],
  "graph": {
   "template": "repere_values",
   "args": {
    "figure": [
     {
      "id": "P",
      "at": [
       -1,
       -2
      ]
     },
     {
      "id": "Q",
      "at": [
       3,
       -1
      ]
     },
     {
      "id": "R",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "S",
      "at": [
       0,
       2
      ]
     }
    ],
    "points": [
     "P",
     "Q",
     "R",
     "S"
    ],
    "values": [
     {
      "ref": "PR",
      "goal": "5sqrt(2)"
     },
     {
      "ref": "QS",
      "goal": "3sqrt(2)"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "PR=sqrt(5^2+5^2)=5sqrt(2)"
   ],
   [
    "coords2",
    "QS=sqrt((-3)^2+3^2)=3sqrt(2)"
   ]
  ],
  "incorrect": "PR=10",
  "wrongExamples": [
   [
    "coords",
    "PR=10"
   ],
   [
    "coords2",
    "QS=6"
   ]
  ]
 },
 {
  "q": "5b",
  "focus": "Use adjacent equal sides in a parallelogram. Rule out the square by the unequal diagonals.",
  "plan": [
   "idea",
   "claim",
   "conclude"
  ],
  "graph": {
   "template": "geo_claims",
   "args": {
    "figure": [
     {
      "id": "P",
      "at": [
       -1,
       -2
      ]
     },
     {
      "id": "Q",
      "at": [
       3,
       -1
      ]
     },
     {
      "id": "R",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "S",
      "at": [
       0,
       2
      ]
     }
    ],
    "claims": [
     {
      "claim": "PQRS losange"
     }
    ],
    "reasons": [
     {
      "card": "gl.losange",
      "bind": {
       "A": "P",
       "B": "Q",
       "C": "R",
       "D": "S"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "claim",
    "PQRS losange"
   ]
  ],
  "incorrect": "PQRS carré",
  "wrongExamples": [
   [
    "claim",
    "PQRS carré"
   ]
  ]
 },
 {
  "q": "5c",
  "focus": "Use half the product of the diagonals. Give square units.",
  "plan": [
   "idea",
   "compute",
   "conclude"
  ],
  "graph": {
   "template": "num_exact",
   "args": {
    "ref": "5sqrt(2)*3sqrt(2)/2",
    "target": "15"
   }
  },
  "examples": [
   [
    "compute",
    "5sqrt(2)*3sqrt(2)/2=15"
   ]
  ],
  "incorrect": "5sqrt(2)*3sqrt(2)/2=30",
  "wrongExamples": [
   [
    "compute",
    "5sqrt(2)*3sqrt(2)/2=30"
   ]
  ]
 },
 {
  "q": "6a",
  "focus": "Compare PT = (x+1,10) with PR = (5,5). Require k = 2 from the second component before solving the first.",
  "plan": [
   "rewrite",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "fn_equiv",
   "args": {
    "start": "x+1=10",
    "goals": [
     "x=9"
    ]
   }
  },
  "examples": [
   [
    "solve",
    "x=9"
   ]
  ],
  "incorrect": "x=11",
  "wrongExamples": [
   [
    "solve",
    "x=11"
   ]
  ]
 },
 {
  "q": "6b",
  "focus": "Check both coordinates of the midpoint of PT and identify it with R.",
  "plan": [
   "idea",
   "coords",
   "claim",
   "conclude"
  ],
  "graph": {
   "template": "repere_values",
   "args": {
    "figure": [
     {
      "id": "P",
      "at": [
       -1,
       -2
      ]
     },
     {
      "id": "Q",
      "at": [
       3,
       -1
      ]
     },
     {
      "id": "R",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "T",
      "at": [
       9,
       8
      ]
     }
    ],
    "points": [
     "P",
     "Q",
     "R",
     "T"
    ],
    "values": [
     {
      "ref": "R",
      "goal": "(4;3)"
     }
    ],
    "claims": [
     {
      "claim": "R = P*T"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "R=((-1+9)/2;(-2+8)/2)=(4;3)"
   ],
   [
    "claim",
    "R = P*T"
   ]
  ],
  "incorrect": "R=(8;6)",
  "wrongExamples": [
   [
    "coords",
    "R=(8;6)"
   ],
   [
    "claim",
    "T = P*R"
   ]
  ]
 }
]

