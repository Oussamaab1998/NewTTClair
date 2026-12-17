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

===== FILE: docs/exercises/3se/T2_CH07_DROITES_ET_PLANS.md#Exercice 4 =====
## Exercice 4 — Une famille de plans contenant une même droite

L'espace est muni d'un repère cartésien (O, i, j, k). Pour tout réel m, on note P_m l'ensemble des points M(x, y, z) tels que

    (1 + m)x + (1 − m)y + mz − 2 = 0

1. Montrer que, pour tout réel m, P_m est un plan.
2. On considère les plans Q₁ : x + y − 2 = 0 et Q₂ : x − y + z = 0.
   a) Montrer que Q₁ et Q₂ sont sécants suivant une droite D, et que D admet la représentation paramétrique x = α, y = 2 − α, z = 2 − 2α (α ∈ ℝ).
   b) Montrer que, pour tout réel m, la droite D est contenue dans le plan P_m.
   c) Montrer que le plan Q₂ contient D mais n'est aucun des plans P_m.
3. Soit Δ la droite de représentation paramétrique x = 1 + β, y = β, z = 1 + β (β ∈ ℝ).
   a) Montrer que les droites D et Δ ne sont pas coplanaires.
   b) Selon les valeurs de m, déterminer l'intersection de Δ et de P_m.
4. Soit E(1, 0, 3).
   a) Vérifier que E n'appartient pas à D.
   b) Déterminer m pour que P_m passe par E. En déduire une équation cartésienne du plan contenant la droite D et le point E.

### Corrigé

**1.** L'égalité est de la forme ax + by + cz + d = 0 avec a = 1 + m, b = 1 − m et c = m. Si a = b = c = 0, on aurait 1 + m = 0 et 1 − m = 0, donc m = −1 et m = 1 : c'est impossible. Le triplet (a, b, c) n'est jamais nul : P_m est un plan pour tout réel m.

**2. a)** Les triplets (1, 1, 0) et (1, −1, 1) ne sont pas proportionnels (le troisième terme est nul dans le premier et pas dans le second, alors que le premier terme est non nul dans les deux). Donc Q₁ et Q₂ sont sécants suivant une droite D.
M(x, y, z) ∈ D ⟺ x + y − 2 = 0 et x − y + z = 0. En posant x = α : y = 2 − α, puis z = y − x = 2 − 2α. D a pour représentation paramétrique

    x = α
    y = 2 − α          (α ∈ ℝ)
    z = 2 − 2α

**b)** Le point de D de paramètre α appartient à P_m si et seulement si

    (1 + m)α + (1 − m)(2 − α) + m(2 − 2α) − 2 = 0

Or (1 + m)α + (1 − m)(2 − α) + m(2 − 2α) − 2 = α + mα + 2 − α − 2m + mα + 2m − 2mα − 2 = 0 pour tous réels α et m.
Tous les points de D sont dans P_m : la droite D est contenue dans P_m, pour tout réel m.

**c)** Par définition de D, Q₂ contient D.
L'origine O(0, 0, 0) appartient à Q₂ (0 − 0 + 0 = 0), mais pour tout réel m, (1 + m) × 0 + (1 − m) × 0 + m × 0 − 2 = −2 ≠ 0 : O n'appartient à aucun plan P_m. Donc Q₂ n'est aucun des plans P_m.
(Remarque : Q₁ est le plan P₀.)

**3. a)** D a pour vecteur directeur u(1, −1, −2) et Δ a pour vecteur directeur v(1, 1, 1). Si v = k·u, la première composante donne k = 1 et la deuxième 1 = −1 : impossible. D et Δ ne sont pas parallèles.
Cherchons un point commun : α = 1 + β, 2 − α = β, 2 − 2α = 1 + β. Les deux premières équations donnent 2 − (1 + β) = β, soit β = 1/2, puis α = 3/2. La troisième donne alors 2 − 3 = −1 d'un côté et 1 + 1/2 = 3/2 de l'autre : elle n'est pas vérifiée. D et Δ n'ont aucun point commun.
Deux droites ni parallèles ni sécantes ne sont pas coplanaires.

**b)** Le point de Δ de paramètre β appartient à P_m si et seulement si

    (1 + m)(1 + β) + (1 − m)β + m(1 + β) − 2 = 0
    ⟺ 1 + β + m + mβ + β − mβ + m + mβ − 2 = 0
    ⟺ (m + 2)β + 2m − 1 = 0

- Si m ≠ −2 : β = (1 − 2m)/(m + 2), une seule solution. Δ coupe P_m en un seul point, le point de paramètre (1 − 2m)/(m + 2).
- Si m = −2 : l'équation devient 0 × β − 5 = 0, impossible. Δ et P₋₂ n'ont aucun point commun : Δ est strictement parallèle au plan P₋₂, d'équation −x + 3y − 2z − 2 = 0.

(Le point d'intersection n'est jamais sur D, puisque D et Δ n'ont aucun point commun.)

**4. a)** Le point de D d'abscisse 1 correspond à α = 1 : c'est (1, 1, 0) ≠ E. Donc E ∉ D.

**b)** E ∈ P_m ⟺ (1 + m) × 1 + (1 − m) × 0 + m × 3 − 2 = 0 ⟺ 4m − 1 = 0 ⟺ m = 1/4.
P_{1/4} a pour équation (5/4)x + (3/4)y + (1/4)z − 2 = 0, soit 5x + 3y + z − 8 = 0. Contrôle : E : 5 + 0 + 3 − 8 = 0.
P_{1/4} contient D (question 2. b)) et E. Comme E ∉ D, il n'y a qu'un plan contenant la droite D et le point E : c'est P_{1/4}, d'équation 5x + 3y + z − 8 = 0.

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

===== FILE: docs/content/b1/3s-espace.json (rows of 3s-esp-dp-3) =====
[
 {
  "exercise": "3s-esp-dp-3",
  "q": "1",
  "type": "geo3d.parameter_family",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.contradiction",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "(1 + m, 1 − m, m) is never null: lines in m alone | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-dp-3",
  "q": "2a",
  "type": "geo3d.plane_intersection",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": " | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-dp-3",
  "q": "2b",
  "type": "geo3d.line_plane_position",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.param",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "an identity in α and m together: (1 + m)α + (1 − m)(2 − α) + m(2 − 2α) − 2 = 0 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-3",
  "q": "2c",
  "type": "geo3d.parameter_family",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.chain",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "O ∈ Q₂ but −2 ≠ 0 for every m | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-dp-3",
  "q": "3a",
  "type": "geo3d.line_line_position",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system",
   "have:line.letters",
   "have:proof.chain",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "not colinear, and the system in α, β has no solution: not coplanar | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-dp-3",
  "q": "3b",
  "type": "geo3d.line_plane_position",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.param",
   "have:proof.cases",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "(m + 2)β + 2m − 1 = 0 discussed: m ≠ −2 one point, m = −2 strictly parallel | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-dp-3",
  "q": "4a",
  "type": "geo3d.point_on_line",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-dp-3",
  "q": "4b",
  "type": "geo3d.plane_equation",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.chain",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "4m − 1 = 0, P_{1/4}: 5x + 3y + z − 8 = 0; a line and a point off it give one plane (no card) | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 }
]

