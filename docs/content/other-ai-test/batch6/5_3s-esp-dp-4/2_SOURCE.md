# 2. The exercise to build: its statement, our corrigé, its check script, its gap-map rows

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/3se/T2_CH07_DROITES_ET_PLANS.md (chapter header) =====
# 3ème Sc. exp. — Tome 2, Chapitre 7 : Équations de droites et de plans

- reviewed: false (à faire relire par un professeur de mathématiques)
- Créneaux (A4/A5, unité `3s-espace`) : les exercices 1, 3 et 4 sont **partagés** entre `3s-m.droites-plans-sphere`, `3s-se.droites-et-plans` et `3s-st.droites-et-plans-de-l-espace` (SHARING.md, T16, le tronc commun). Ils n'utilisent ni produit scalaire ni vecteur normal, car la Technique fait ce chapitre **avant** le produit scalaire. L'exercice 2 (vecteur normal, droite perpendiculaire, projeté) est pour `3s-se.droites-et-plans` et `3s-m.droites-plans-sphere` (produit scalaire déjà vu), et pour `3s-st.produit-scalaire-espace` (où la Technique a déjà vu les équations de plans).
- Niveaux (A5) : Exercice 3 = « basic » (nouveau) ; Exercice 1 = « devoir » (gardé, remanié : l'équation cartésienne s'obtient en éliminant les paramètres, le déterminant de trois vecteurs n'est plus nommé) ; Exercice 4 = « hard » partagé (nouveau : une famille de plans P_m) ; Exercice 2 = « hard » (gardé tel quel).
- Sources suivies (`docs/content/sources/`) : 3s-se.md « dpl » (droite passant par deux points, position relative de deux droites 6/7, droite ∩ plan 3/7, plan contenant une droite et un point 4/7, P ∩ Q est une droite 1/7 ; dv:c56983b1, dv:946b8959, sg:273) ; 3s-m.md « dpl » (représentation paramétrique, droite ∩ plan 3/4 ; sg:395, dv:29f3a47b, sg:409) ; 3s-st.md « DP » (droite par un point et un vecteur 4/5, intersection droite–plan 4/5, droite d'intersection de deux plans 4/5, droites non coplanaires 2/5, famille P_m 1/5 ; S27, S30, S31, S34, S40). **Chapitre mince dans les devoirs récents** : surtout des copies de 2010 à 2017 (devoirs de synthèse 2 ou 3) ; la famille P_m vient d'une seule copie Technique (S40).
- Programme 2006, p. 20–21 : équations de droites, de plans ; position relative de droites et plans. Aptitudes : représentations paramétriques et équations cartésiennes d'une droite ou d'un plan, identifier une droite ou un plan, intersection de deux plans, d'une droite et d'un plan, de deux droites.
- Manuel CNP (p. 124–139) : représentation paramétrique d'une droite (paramètre α) et d'un plan (paramètres α et β) ; équation cartésienne d'un plan par dét(vec(AM), u, v) = 0 ; droite intersection de deux plans (triplets (a, b, c) et (a', b', c') non proportionnels) ; en repère orthonormé : vecteur normal (a, b, c), droite perpendiculaire à un plan, projeté orthogonal. Le cours ne donne pas de formule de distance d'un point à un plan : la distance est calculée avec le projeté orthogonal.
- Notation : sans flèches, le vecteur AB est noté vec(AB) et ses composantes sont écrites vec(AB)(1, −1, −1) ; une lettre seule (u, v, w, n, i, j, k) désigne aussi un vecteur. AB écrit seul est une longueur. vec(AB)·vec(AC) ou u·v désigne le produit scalaire.
- Toutes les valeurs sont vérifiées par `check_t2_ch07.py` (calcul exact en fractions).
- Outils autorisés : ceux du chapitre et du chapitre 5 (vecteurs de l'espace, combinaisons linéaires) pour les exercices 1, 3 et 4 ; l'exercice 2 utilise aussi le chapitre 6 (produit scalaire dans l'espace). Pas de produit vectoriel, et le déterminant de trois vecteurs n'est nommé dans aucun exercice (SHARING.md, T13).

---

===== FILE: docs/exercises/3se/T2_CH07_DROITES_ET_PLANS.md#Exercice 2 =====
## Exercice 2 — Dans un cube : plan, droite perpendiculaire, projeté orthogonal

ABCDEFGH est un cube d'arête 2 : ABCD et EFGH sont deux faces carrées opposées, et [AE], [BF], [CG], [DH] sont des arêtes. On note I le milieu de [AB] et J le milieu de [BC].
On munit l'espace du repère (A, i, j, k), où i, j et k sont les vecteurs définis par vec(AB) = 2i, vec(AD) = 2j et vec(AE) = 2k.

1. a) Justifier que le repère (A, i, j, k) est orthonormé.
   b) Donner les coordonnées des points B, C, D, E, F, G, I et J.
2. a) Montrer que les points I, J et F ne sont pas alignés.
   b) Montrer que le vecteur n(2, −2, −1) est normal au plan (IJF).
   c) En déduire qu'une équation cartésienne du plan (IJF) est 2x − 2y − z − 2 = 0.
3. a) Montrer que la droite (AC) est strictement parallèle au plan (IJF).
   b) Donner une équation cartésienne du plan (EFG). Déterminer une représentation paramétrique de la droite Δ intersection des plans (IJF) et (EFG). Vérifier que Δ passe par F et qu'elle est parallèle à la droite (EG).
4. Soit δ la droite passant par B et perpendiculaire au plan (IJF).
   a) Donner une représentation paramétrique de δ.
   b) La droite δ coupe le plan (IJF) en un point K (K est le projeté orthogonal de B sur (IJF)). Calculer les coordonnées de K.
   c) Calculer la distance BK.
5. a) Calculer les produits scalaires vec(IK)·vec(JF) et vec(JK)·vec(IF).
   b) En déduire que K est l'orthocentre du triangle IJF.

### Corrigé

**1. a)** Les arêtes [AB], [AD] et [AE] du cube sont deux à deux perpendiculaires et AB = AD = AE = 2.
Donc i = (1/2)·vec(AB), j = (1/2)·vec(AD) et k = (1/2)·vec(AE) sont deux à deux orthogonaux et de norme 1 : (i, j, k) est une base orthonormée et (A, i, j, k) est un repère orthonormé.

**b)** A(0, 0, 0), B(2, 0, 0), D(0, 2, 0), E(0, 0, 2).
vec(AC) = vec(AB) + vec(AD) (face ABCD), vec(AF) = vec(AB) + vec(AE) (face ABFE), vec(AG) = vec(AB) + vec(AD) + vec(AE), d'où C(2, 2, 0), F(2, 0, 2), G(2, 2, 2).
I milieu de [AB] : I(1, 0, 0). J milieu de [BC] : J((2 + 2)/2, (0 + 2)/2, 0) = (2, 1, 0).

**2. a)** vec(IJ)(1, 1, 0) et vec(IF)(1, 0, 2). Si vec(IF) = k·vec(IJ), la première composante donne k = 1, puis la troisième donne 2 = 0 : impossible. vec(IJ) et vec(IF) ne sont pas colinéaires, donc I, J et F ne sont pas alignés.

**b)** n·vec(IJ) = 2·1 + (−2)·1 + (−1)·0 = 0 et n·vec(IF) = 2·1 + (−2)·0 + (−1)·2 = 0.
Le vecteur non nul n est orthogonal à deux vecteurs directeurs non colinéaires du plan (IJF) : n est normal à (IJF).

**c)** Le plan de vecteur normal n(2, −2, −1) a une équation de la forme 2x − 2y − z + d = 0.
I ∈ (IJF) : 2 − 0 − 0 + d = 0, donc d = −2. Une équation de (IJF) est 2x − 2y − z − 2 = 0.
Contrôle : J : 4 − 2 − 0 − 2 = 0 ; F : 4 − 0 − 2 − 2 = 0.

**3. a)** vec(AC)(2, 2, 0) = 2·vec(IJ) : la droite (AC) est parallèle à la droite (IJ), qui est contenue dans (IJF). Donc (AC) est parallèle au plan (IJF). (On peut aussi vérifier que n·vec(AC) = 4 − 4 + 0 = 0.)
De plus A n'appartient pas à (IJF) : 0 − 0 − 0 − 2 = −2 ≠ 0. Donc (AC) est strictement parallèle à (IJF).

**b)** E, F et G ont la même cote 2 et ne sont pas alignés : le plan (EFG) a pour équation z = 2.
M(x, y, z) ∈ Δ ⟺ z = 2 et 2x − 2y − 2 − 2 = 0 ⟺ z = 2 et x = y + 2. En posant y = α :

    x = 2 + α
    y = α              (α ∈ ℝ)
    z = 2

Pour α = 0 on obtient (2, 0, 2) = F : Δ passe par F.
Δ a pour vecteur directeur w(1, 1, 0) et vec(EG)(2, 2, 0) = 2·w : Δ est parallèle à (EG).

**4. a)** δ passe par B(2, 0, 0) et a pour vecteur directeur le vecteur normal n(2, −2, −1) :

    x = 2 + 2α
    y = −2α            (α ∈ ℝ)
    z = −α

**b)** Le point de δ de paramètre α appartient à (IJF) ⟺ 2(2 + 2α) − 2(−2α) − (−α) − 2 = 0 ⟺ 9α + 2 = 0 ⟺ α = −2/9.
K(2 − 4/9, 4/9, 2/9), soit K(14/9, 4/9, 2/9).
Contrôle : 2·(14/9) − 2·(4/9) − 2/9 − 2 = (28 − 8 − 2 − 18)/9 = 0.

**c)** vec(BK)(−4/9, 4/9, 2/9), donc BK² = 16/81 + 16/81 + 4/81 = 36/81 = 4/9 et BK = 2/3.
(BK est la distance du point B au plan (IJF).)

**5. a)** vec(IK)(14/9 − 1, 4/9, 2/9) = (5/9, 4/9, 2/9) et vec(JF)(0, −1, 2) :
vec(IK)·vec(JF) = 0 − 4/9 + 4/9 = 0.
vec(JK)(14/9 − 2, 4/9 − 1, 2/9) = (−4/9, −5/9, 2/9) et vec(IF)(1, 0, 2) :
vec(JK)·vec(IF) = −4/9 + 0 + 4/9 = 0.

**b)** K appartient au plan (IJF) et K est distinct de I et de J.
vec(IK)·vec(JF) = 0 : la droite (IK) est perpendiculaire à (JF) et passe par I, c'est la hauteur issue de I du triangle IJF.
vec(JK)·vec(IF) = 0 : la droite (JK) est la hauteur issue de J.
K est le point commun de deux hauteurs du triangle IJF : c'est son orthocentre.
(Contrôle : vec(FK)(−4/9, 4/9, −16/9) et vec(FK)·vec(IJ) = −4/9 + 4/9 + 0 = 0, la troisième hauteur passe aussi par K.)

---

===== FILE: docs/exercises/3se/check_t2_ch07.py =====
"""Checks every value used in exercises T2 ch7 (Equations de droites et de plans, 3eme Sc. exp.)."""
from fractions import Fraction as F
import random

random.seed(7)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def sub(u, v): return tuple(a - b for a, b in zip(u, v))
def add(u, v): return tuple(a + b for a, b in zip(u, v))
def mul(k, u): return tuple(k * a for a in u)
def dot(u, v): return sum(a * b for a, b in zip(u, v))
def colinear(u, v):
    return all(u[i] * v[j] - u[j] * v[i] == 0 for i in range(3) for j in range(3))
def det(u, v, w):
    # columns u, v, w ; expansion along the first column (as in the manuel)
    a, b, c = u
    a1, b1, c1 = v
    a2, b2, c2 = w
    return a * (b1 * c2 - c1 * b2) - b * (a1 * c2 - c1 * a2) + c * (a1 * b2 - b1 * a2)

rats = [F(random.randint(-40, 40), random.randint(1, 9)) for _ in range(200)]

# ================= Exercice 1 (repere cartesien) =================
A, B, C = (F(1), F(1), F(0)), (F(2), F(0), F(-1)), (F(3), F(1), F(2))
AB, AC = sub(B, A), sub(C, A)
check(AB == (1, -1, -1) and AC == (2, 0, 2), "AB(1,-1,-1), AC(2,0,2)")
check(not colinear(AB, AC), "A, B, C non alignes")
lineAB = lambda a: add(A, mul(a, AB))
# 1.c L(4,-2,-3) in (AB) (alpha = 3), N(0,2,2) not in (AB)
check(lineAB(3) == (4, -2, -3), "L = point de parametre 3 de (AB)")
alphaN = F(0) - 1  # from x : 1 + alpha = 0
check(lineAB(alphaN) == (0, 2, 1) and lineAB(alphaN) != (0, 2, 2), "N n'est pas sur (AB) (z = 1, pas 2)")
# 2. plane P = (ABC): x + 2y - z - 3 = 0
P = lambda M: M[0] + 2 * M[1] - M[2] - 3
for M in (A, B, C):
    check(P(M) == 0, "A, B, C dans P")
check((1, 2, -1) != (0, 0, 0), "(a,b,c) non nul")
# determinant formula det(AM, AB, AC) = -2(x-1) - 4(y-1) + 2z = -2(x + 2y - z - 3)
for _ in range(300):
    M = (random.choice(rats), random.choice(rats), random.choice(rats))
    AM = sub(M, A)
    d = det(AM, AB, AC)
    check(d == -2 * (M[0] - 1) - 4 * (M[1] - 1) + 2 * M[2], "developpement du determinant")
    check(d == -2 * P(M), "det = -2(x + 2y - z - 3)")
check((AB[1] * AC[2] - AB[2] * AC[1], AB[0] * AC[2] - AB[2] * AC[0], AB[0] * AC[1] - AB[1] * AC[0]) == (-2, 4, 2),
      "mineurs -2, 4, 2")
# parametric representation of P
for a in rats[:40]:
    for b in rats[40:80]:
        M = add(add(A, mul(a, AB)), mul(b, AC))
        check(M == (1 + a + 2 * b, 1 - a, -a + 2 * b), "representation parametrique de P")
        check(P(M) == 0, "points parametriques dans P")
# 2.c D(4,-1,0) not in P ; P' : x + 2y - z - 2 = 0 through D
D = (F(4), F(-1), F(0))
check(P(D) == -1, "D n'appartient pas a P (valeur -1)")
check(D[0] + 2 * D[1] - D[2] - 2 == 0, "D dans P'")
for _ in range(200):
    M = (random.choice(rats), random.choice(rats), random.choice(rats))
    check(det(sub(M, D), AB, AC) == -2 * ((M[0] - 4) + 2 * (M[1] + 1) - M[2]) == -2 * (M[0] + 2 * M[1] - M[2] - 2),
          "det(DM, AB, AC) = -2(x + 2y - z - 2)")
# 3.a Delta : (1 + a, 2 - a, -1 + 2a), E(1,2,-1), u(1,-1,2)
E, u = (F(1), F(2), F(-1)), (F(1), F(-1), F(2))
Delta = lambda a: add(E, mul(a, u))
for a in rats:
    check(P(Delta(a)) == 3 - 3 * a, "substitution de Delta dans P : 3 - 3a")
K = Delta(F(1))
check(K == (2, 1, 1) and P(K) == 0, "K(2,1,1) = Delta inter P")
check(P(E) == 3, "E n'est pas dans P")
# 3.b Delta' : (a, 0, 1 + a) strictly parallel to P
Fp, v = (F(0), F(0), F(1)), (F(1), F(0), F(1))
for a in rats:
    check(P(add(Fp, mul(a, v))) == -4, "substitution de Delta' : -4 (jamais 0)")
check(P(Fp) == -4, "F n'est pas dans P")
# 4. Q : 2x - y + z - 1 = 0 ; P inter Q = line (1 + a, 1 - 3a, -5a)
Q = lambda M: 2 * M[0] - M[1] + M[2] - 1
check(not colinear((1, 2, -1), (2, -1, 1)) and 2 == 2 * 1 and -1 != 2 * 2, "(1,2,-1) et (2,-1,1) non proportionnels")
check(Q(A) == 0, "A dans Q")
inter = lambda a: (1 + a, 1 - 3 * a, -5 * a)
for a in rats:
    M = inter(a)
    check(P(M) == 0 and Q(M) == 0, "droite d'intersection dans P et Q")
    check(M[0] + 2 * M[1] - M[2] + 2 * M[0] - M[1] + M[2] == 4 and 3 * M[0] + M[1] == 4, "somme : 3x + y = 4")
# every common point is on the line : for x = 1 + a, y and z are forced
for a in rats[:50]:
    x = 1 + a
    y = 4 - 3 * x
    z = x + 2 * y - 3
    check((x, y, z) == inter(a), "la droite est toute l'intersection")
# 5. (AB) and Delta : not coplanar
check(not colinear(AB, u), "AB et u non colineaires")
AE = sub(E, A)
check(AE == (0, 1, -1), "AE(0,1,-1)")
check(det(AB, u, AE) == -3, "det(AB, u, AE) = -3 non nul")
check((u[1] * AE[2] - AE[1] * u[2], u[0] * AE[2] - AE[0] * u[2], u[0] * AE[1] - AE[0] * u[1]) == (-1, -1, 1), "mineurs -1, -1, 1")
# K is not on (AB): x = 2 -> alpha = 1 -> point B = (2,0,-1) != K
check(lineAB(F(1)) == B and B != K, "K n'est pas sur (AB)")
# system x : 1 + a = 1 + b, y : 1 - a = 2 - b ; written as (coef a, coef b, left const, right const)
ex_, ey_ = (AB[0], -u[0], A[0], E[0]), (AB[1], -u[1], A[1], E[1])
s = tuple(p + q for p, q in zip(ex_, ey_))
check(s[0] == 0 and s[1] == 0 and (s[2], s[3]) == (2, 3), "x + y : a et b disparaissent, 2 = 3 impossible")
for a in rats[:60]:
    for b in rats[60:120]:
        check(lineAB(a) != Delta(b), "aucun point commun (echantillon)")

# ================= Exercice 2 (cube d'arete 2, repere orthonorme) =================
A2 = (F(0), F(0), F(0))
Bc, Cc, Dc = (F(2), F(0), F(0)), (F(2), F(2), F(0)), (F(0), F(2), F(0))
Ec, Fc, Gc, Hc = (F(0), F(0), F(2)), (F(2), F(0), F(2)), (F(2), F(2), F(2)), (F(0), F(2), F(2))
cube = [A2, Bc, Cc, Dc, Ec, Fc, Gc, Hc]
dist2 = lambda X, Y: dot(sub(X, Y), sub(X, Y))
# cube check: edges of length 2 and right angles at A
for X, Y in [(A2, Bc), (Bc, Cc), (Cc, Dc), (Dc, A2), (Ec, Fc), (Fc, Gc), (Gc, Hc), (Hc, Ec),
             (A2, Ec), (Bc, Fc), (Cc, Gc), (Dc, Hc)]:
    check(dist2(X, Y) == 4, "aretes de longueur 2")
check(sub(Cc, Bc) == sub(Dc, A2) and sub(Gc, Fc) == sub(Dc, A2) and sub(Fc, Bc) == sub(Ec, A2), "ABCD carre, faces")
I = mul(F(1, 2), add(A2, Bc))
J = mul(F(1, 2), add(Bc, Cc))
check(I == (1, 0, 0) and J == (2, 1, 0), "I(1,0,0), J(2,1,0)")
IJ, IF = sub(J, I), sub(Fc, I)
check(IJ == (1, 1, 0) and IF == (1, 0, 2), "IJ(1,1,0), IF(1,0,2)")
check(not colinear(IJ, IF), "I, J, F non alignes")
n = (F(2), F(-2), F(-1))
check(dot(n, IJ) == 0 and dot(n, IF) == 0, "n normal a (IJF)")
Pl = lambda M: 2 * M[0] - 2 * M[1] - M[2] - 2
for M in (I, J, Fc):
    check(Pl(M) == 0, "I, J, F dans 2x - 2y - z - 2 = 0")
check(2 * I[0] - 2 * I[1] - I[2] == 2, "d = -2")
# 3.a (AC) strictly parallel to (IJF)
AC2 = sub(Cc, A2)
check(AC2 == mul(2, IJ) and dot(n, AC2) == 0, "AC = 2 IJ, n.AC = 0")
check(Pl(A2) == -2, "A pas dans (IJF)")
# 3.b plane (EFG) : z = 2 ; intersection line through F with direction (1,1,0)
for M in (Ec, Fc, Gc, Hc):
    check(M[2] == 2, "E, F, G, H dans z = 2")
check(not colinear(sub(Fc, Ec), sub(Gc, Ec)), "E, F, G non alignes")
Lambda = lambda a: (2 + a, a, F(2))
for a in rats:
    M = Lambda(a)
    check(Pl(M) == 0 and M[2] == 2, "Delta dans (IJF) et (EFG)")
check(Lambda(F(0)) == Fc, "Delta passe par F")
check(colinear((1, 1, 0), sub(Gc, Ec)), "Delta parallele a (EG)")
# every common point : z = 2 and 2x - 2y - 4 = 0 -> x = y + 2
for y in rats[:40]:
    check(Pl((y + 2, y, F(2))) == 0, "x = y + 2")
# 4. line D through B perpendicular to (IJF), K = projete orthogonal de B
Dl = lambda a: add(Bc, mul(a, n))
for a in rats:
    check(Pl(Dl(a)) == 9 * a + 2, "substitution : 9a + 2")
aK = F(-2, 9)
K2 = Dl(aK)
check(K2 == (F(14, 9), F(4, 9), F(2, 9)), "K(14/9, 4/9, 2/9)")
check(Pl(K2) == 0, "K dans (IJF)")
BK = sub(K2, Bc)
check(BK == (F(-4, 9), F(4, 9), F(2, 9)), "BK(-4/9, 4/9, 2/9)")
check(dot(BK, BK) == F(4, 9), "BK^2 = 4/9 donc BK = 2/3")
check(dot(n, n) == 9, "||n|| = 3")
check(colinear(BK, n) and dot(BK, IJ) == 0 and dot(BK, IF) == 0, "(BK) orthogonale au plan")
# BK is the smallest distance from B to a point of the plane (sample points of the plane)
for a in rats[:30]:
    for b in rats[30:60]:
        M = add(add(I, mul(a, IJ)), mul(b, IF))
        check(dist2(Bc, M) >= F(4, 9), "BK minimal")
# 5. K orthocentre of IJF
IK, JK, FK = sub(K2, I), sub(K2, J), sub(K2, Fc)
JF = sub(Fc, J)
check(IK == (F(5, 9), F(4, 9), F(2, 9)) and JF == (0, -1, 2), "IK(5/9,4/9,2/9), JF(0,-1,2)")
check(dot(IK, JF) == 0, "IK . JF = 0")
check(JK == (F(-4, 9), F(-5, 9), F(2, 9)), "JK(-4/9,-5/9,2/9)")
check(dot(JK, IF) == 0, "JK . IF = 0")
check(FK == (F(-4, 9), F(4, 9), F(-16, 9)) and dot(FK, IJ) == 0, "FK(-4/9,4/9,-16/9), FK . IJ = 0 (troisieme hauteur)")
check(K2 not in (I, J, Fc), "K distinct de I, J, F")

# ================= Exercice 1 : reshaped 2. b) (elimination of the parameters) =================
for a in rats[:40]:
    for b in rats[40:80]:
        x, y, z = 1 + a + 2 * b, 1 - a, -a + 2 * b
        check(1 - y == a and x - z == 1 + 2 * a == 3 - 2 * y, "alpha = 1 - y, x - z = 3 - 2y")
for _ in range(300):
    y, z = random.choice(rats), random.choice(rats)
    x = 3 - 2 * y + z
    a = 1 - y; b = (z + a) / 2
    check((1 + a + 2 * b, 1 - a, -a + 2 * b) == (x, y, z), "reciproque : M dans P")
check(4 + 2 * (-1) - 0 - 2 == 0, "d = -2 pour P'")

# ================= Exercice 3 (basic) =================
A3, B3 = (F(2), F(-1), F(0)), (F(3), F(1), F(-2))
AB3 = sub(B3, A3)
check(AB3 == (1, 2, -2), "AB(1,2,-2)")
L3 = lambda a: add(A3, mul(a, AB3))
check(L3(F(3)) == (5, 5, -6), "C = point de parametre 3")
check(L3(F(-2)) == (0, -5, 4), "D : alpha = -2 donne z = 4, pas 3")
P3 = lambda M: M[0] + M[1] + M[2] - 1
check(P3(A3) == 0 and P3(B3) == 1, "A dans P, B pas dans P (valeur 1)")
for a in rats:
    check(P3(L3(a)) == a, "substitution : alpha")
Fp3, u3 = (F(1), F(1), F(2)), (F(1), F(-1), F(0))
for b in rats:
    check(P3(add(Fp3, mul(b, u3))) == 3, "1 + b + 1 - b + 2 - 1 = 3 (jamais 0)")
check(B3[0] + B3[1] + B3[2] - 2 == 0 and 3 + 1 - 2 == 2, "P' : x + y + z - 2 = 0 passe par B")

# ================= Exercice 4 (hard) : P_m =================
Pm = lambda m, M: (1 + m) * M[0] + (1 - m) * M[1] + m * M[2] - 2
ms = rats + [F(-2), F(1, 4), F(0), F(1), F(-1)]
for m in ms:
    check((1 + m, 1 - m, m) != (0, 0, 0), "triplet non nul")
Dl4 = lambda a: (a, 2 - a, 2 - 2 * a)
for a in rats[:60]:
    M = Dl4(a)
    check(M[0] + M[1] - 2 == 0 and M[0] - M[1] + M[2] == 0, "D = Q1 inter Q2")
    for m in ms[:60]:
        check(Pm(m, M) == 0, "D contenue dans P_m")
# every point of Q1 inter Q2 is on D
for x in rats[:60]:
    y = 2 - x; z = y - x
    check((x, y, z) == Dl4(x), "parametrage complet de D")
check(not colinear((1, 1, 0), (1, -1, 1)), "Q1, Q2 secants")
# Q2 is not a P_m : (1+m, 1-m, m, -2) never proportional to (1, -1, 1, 0)
for m in ms:
    trip = (1 + m, 1 - m, m)
    check(not (colinear(trip, (1, -1, 1)) and F(-2) == 0), "Q2 n'est pas un P_m")
check(all(Pm(F(0), M) == M[0] + M[1] - 2 for M in [(F(1), F(2), F(3)), (F(-1), F(5), F(7))]), "P_0 = Q1")
# 3. a) D and Delta not coplanar
u4, v4 = (F(1), F(-1), F(-2)), (F(1), F(1), F(1))
check(not colinear(u4, v4), "u, v non colineaires")
Dt4 = lambda b: (1 + b, b, 1 + b)
check(Dl4(F(3, 2))[:2] == Dt4(F(1, 2))[:2] and Dl4(F(3, 2))[2] == -1 and Dt4(F(1, 2))[2] == F(3, 2), "beta = 1/2, alpha = 3/2, z : -1 != 3/2")
check(det(u4, v4, sub(Dt4(F(0)), Dl4(F(0)))) != 0, "non coplanaires (controle par le determinant, non ecrit)")
# 3. b) substitution (m + 2) beta + 2m - 1
for m in ms:
    for b in rats[:40]:
        check(Pm(m, Dt4(b)) == (m + 2) * b + 2 * m - 1, "(m + 2) beta + 2m - 1")
    if m != -2:
        b0 = (1 - 2 * m) / (m + 2)
        check(Pm(m, Dt4(b0)) == 0, "point d'intersection")
        X = Dt4(b0)
        check(not (X[0] + X[1] - 2 == 0 and X[0] - X[1] + X[2] == 0), "jamais sur D")
check(all(Pm(F(-2), Dt4(b)) == -5 for b in rats), "m = -2 : -5 = 0 impossible")
check(all(Pm(F(-2), M) == -M[0] + 3 * M[1] - 2 * M[2] - 2 for M in [(F(1), F(2), F(3)), (F(4), F(-1), F(0))]), "P_-2 : -x + 3y - 2z - 2")
# 4. E(1,0,3)
E4 = (F(1), F(0), F(3))
check(Dl4(F(1)) == (1, 1, 0) and Dl4(F(1)) != E4, "E pas sur D")
for m in ms:
    check(Pm(m, E4) == 4 * m - 1, "4m - 1")
check(5 * E4[0] + 3 * E4[1] + E4[2] - 8 == 0, "E dans 5x + 3y + z - 8 = 0")
for M in [(F(1), F(2), F(3)), (F(-2), F(7), F(1, 3))]:
    check(4 * Pm(F(1, 4), M) == 5 * M[0] + 3 * M[1] + M[2] - 8, "P_1/4 : 5x + 3y + z - 8 = 0")

print(f"all {ok} checks passed")

===== FILE: docs/content/b1/3s-espace.json (rows of 3s-esp-dp-4) =====
[
 {
  "exercise": "3s-esp-dp-4",
  "q": "1a",
  "type": "geo3d.basis",
  "needs": [
   "have:engine.space",
   "have:proof.chain",
   "have:comp.SolidViewer"
  ],
  "status": "ok",
  "note": "edges of the cube pairwise perpendicular and of length 2: orthonormal frame | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "1b",
  "type": "geo3d.point_coordinates",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:comp.SolidViewer"
  ],
  "status": "ok",
  "note": "vertices and midpoints read off the cube of edge 2 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "2a",
  "type": "geo3d.alignment",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "2b",
  "type": "geo3d.normal_vector",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain"
  ],
  "status": "ok",
  "note": " | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "2c",
  "type": "geo3d.plane_equation",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:line.calc",
   "have:key.calc",
   "have:proof.reasons",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "the form 2x − 2y − z + d = 0 (sp.vecteur-normal), then d = −2 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "3a",
  "type": "geo3d.line_plane_position",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain"
  ],
  "status": "ok",
  "note": "AC = 2·IJ, and A ∉ (IJF): strictly parallel | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "3b",
  "type": "geo3d.plane_intersection",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system",
   "have:line.letters",
   "have:proof.reasons",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "(EFG): z = 2, then Δ = (IJF) ∩ (EFG), through F and parallel to (EG) | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "4a",
  "type": "geo3d.parametric_line",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.reasons",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "the normal n as direction vector | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "4b",
  "type": "geo3d.projection",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "9α + 2 = 0, K(14/9, 4/9, 2/9) | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "4c",
  "type": "geo3d.distance",
  "needs": [
   "have:engine.space",
   "have:tpl.space"
  ],
  "status": "ok",
  "note": "BK² = 4/9, BK = 2/3 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "5a",
  "type": "geo3d.scalar_product",
  "needs": [
   "have:engine.space",
   "have:tpl.space"
  ],
  "status": "ok",
  "note": "Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-4",
  "q": "5b",
  "type": "geo3d.special_point",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain"
  ],
  "status": "ok",
  "note": "two heights of IJF meet at K: orthocentre (no card for a height in space) | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 }
]

