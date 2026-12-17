# 2. The exercise to build: its statement, our corrigé, its check script, its gap-map rows

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md (chapter header) =====
# 3ème Sc. exp. — Tome 2, Chapitre 5 : Vecteurs de l'espace

- reviewed: false (à faire relire par un professeur de mathématiques)
- Créneaux (A4/A5, unité `3s-espace`) : les trois exercices sont **partagés** entre `3s-m.vecteurs-de-l-espace`, `3s-se.vecteurs-de-l-espace` et `3s-st.vecteurs-de-l-espace` (SHARING.md, T13 : SHARE ALL).
- Niveaux (A5) : Exercice 3 = « basic » (nouveau : vrai/faux sur un cube) ; Exercice 1 = « devoir » (gardé, remanié : le déterminant de trois vecteurs n'est plus nommé) ; Exercice 2 = « hard » (gardé, la question 6 remaniée de la même façon).
- Sources suivies (`docs/content/sources/`) : 3s-m.md « vec » (vrai/faux « coplanaires » 3/5, base et coordonnées 1/5, points d'un cube 1/5, points alignés avec deux inconnues 1/5 ; dv:c5078e72, dv:f70d95ce, dv:efb33f38, sg:395) ; 3s-se.md « vec » (une seule copie lisible, dv:c56983b1) ; 3s-st.md « VE » (S30–S34, T3/T4 : cube, base, coordonnées dans un repère (O, OA, OB, OC)). **Chapitre mince dans les devoirs récents** : aucune copie de 2018 ou après ne l'interroge seul ; les types ci-dessus viennent de copies de 2010 à 2017 et du manuel.
- Programme 2006, p. 20–21 : vecteurs de l'espace ; exploiter les opérations sur les vecteurs de l'espace ; reconnaître que trois vecteurs de l'espace forment une base.
- Manuel CNP Sc. exp. (p. 88–107) : égalité de vecteurs et parallélogramme, relation de Chasles, vecteurs colinéaires et droite D(A, u), combinaison linéaire, famille liée, plan P(A, u, v), parallélisme d'une droite et d'un plan par une famille liée, bases et repères cartésiens (pas forcément orthonormés), coordonnées, milieu. Le manuel Sc. exp. enseigne aussi le déterminant de trois vecteurs, que le manuel Technique appelle autrement : **les exercices partagés ne le nomment pas** (SHARING.md, T13) ; une base se montre par « α·u + β·v + γ·w = 0 ⟹ α = β = γ = 0 » et une coplanarité par une combinaison linéaire.
- Outils autorisés : ce chapitre et la géométrie plane des années précédentes (milieu, centre de gravité, parallélogramme). Pas de produit scalaire ni d'équation de plan.
- Notation : vec(AB) désigne le vecteur AB, et u(x, y, z) ou vec(AB)(x, y, z) donne les composantes d'un vecteur ; 0 désigne aussi le vecteur nul ; W est l'ensemble des vecteurs de l'espace. Ce chapitre ne contient aucune longueur (le repère n'est pas forcément orthonormé).
- Toutes les valeurs sont vérifiées par `check_t2_ch05.py` (calcul exact en fractions).

---

===== FILE: docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md#Exercice 2 =====
## Exercice 2 — Un parallélogramme dans un tétraèdre

Soit ABCD un tétraèdre et t un réel tel que 0 < t < 1. On définit les points M, N, P et Q par

    vec(AM) = t·vec(AC)      vec(BN) = t·vec(BC)      vec(BP) = t·vec(BD)      vec(AQ) = t·vec(AD)

(Ainsi M ∈ [AC], N ∈ [BC], P ∈ [BD] et Q ∈ [AD].)

### Partie A (sans repère)

1. a) Montrer que vec(MN) = (1 − t)·vec(AB) et que vec(QP) = (1 − t)·vec(AB).
   b) Montrer que vec(MQ) = t·vec(CD) et que vec(NP) = t·vec(CD).
2. En déduire que MNPQ est un parallélogramme.
3. Montrer que les droites (AB) et (CD) sont parallèles au plan (MNQ).

### Partie B (avec un repère)

4. a) Justifier que (A, vec(AB), vec(AC), vec(AD)) est un repère cartésien de l'espace. On munit désormais l'espace de ce repère.
   b) Donner les coordonnées de A, B, C et D, puis celles de M, N, P et Q en fonction de t.
5. Soit I le milieu de [AB], J le milieu de [CD] et K le centre du parallélogramme MNPQ.
   a) Calculer les coordonnées de I, J et K.
   b) Montrer que vec(IK) = t·vec(IJ). Que décrit le point K lorsque t décrit l'intervalle ]0, 1[ ?
6. Soit G le centre de gravité du triangle BCD.
   a) Calculer les coordonnées de G.
   b) Écrire le système vérifié par deux réels a et b tels que vec(MG) = a·vec(MN) + b·vec(MQ).
   c) En déduire la valeur de t pour laquelle le plan (MNQ) passe par G. Vérifier que, pour cette valeur, G est le milieu de [NP].

### Corrigé — Partie A

**1. a)** Par la relation de Chasles, et comme vec(BC) = vec(BA) + vec(AC) = −vec(AB) + vec(AC) :

    vec(MN) = vec(MA) + vec(AB) + vec(BN)
            = −t·vec(AC) + vec(AB) + t·(−vec(AB) + vec(AC))
            = (1 − t)·vec(AB)

De même, avec vec(BD) = −vec(AB) + vec(AD) :

    vec(QP) = vec(QA) + vec(AB) + vec(BP)
            = −t·vec(AD) + vec(AB) + t·(−vec(AB) + vec(AD))
            = (1 − t)·vec(AB)

**b)**

    vec(MQ) = vec(MA) + vec(AQ) = −t·vec(AC) + t·vec(AD) = t·(vec(CA) + vec(AD)) = t·vec(CD)
    vec(NP) = vec(NB) + vec(BP) = −t·vec(BC) + t·vec(BD) = t·(vec(CB) + vec(BD)) = t·vec(CD)

**2.** ABCD est un tétraèdre, donc A, B, C, D ne sont pas coplanaires et les vecteurs vec(AB) et vec(CD) ne sont pas colinéaires (sinon les droites (AB) et (CD) seraient parallèles et les quatre points seraient dans un même plan).
Comme 1 − t ≠ 0 et t ≠ 0, les vecteurs vec(MN) = (1 − t)·vec(AB) et vec(NP) = t·vec(CD) ne sont pas colinéaires : M, N et P ne sont pas alignés.
De plus vec(MN) = vec(QP) d'après le 1. a). Donc MNPQ est un parallélogramme.

**3.** M, N et Q ne sont pas alignés (vec(MN) et vec(MQ) ne sont pas colinéaires, pour la même raison qu'au 2.), donc (MNQ) est le plan P(M, vec(MN), vec(MQ)).

- vec(AB) = (1/(1 − t))·vec(MN) : la famille (vec(AB), vec(MN), vec(MQ)) est liée, donc (AB) est parallèle au plan (MNQ).
- vec(CD) = (1/t)·vec(MQ) : la famille (vec(CD), vec(MN), vec(MQ)) est liée, donc (CD) est parallèle au plan (MNQ).

Le plan (MNQ) est donc parallèle à deux arêtes opposées du tétraèdre.

### Corrigé — Partie B

**4. a)** A, B, C et D ne sont pas coplanaires, donc (vec(AB), vec(AC), vec(AD)) est une base de W, et (A, vec(AB), vec(AC), vec(AD)) est un repère cartésien de l'espace.

**b)** A(0, 0, 0), B(1, 0, 0), C(0, 1, 0) et D(0, 0, 1).

- vec(AM) = t·vec(AC), donc M(0, t, 0).
- vec(AN) = vec(AB) + vec(BN) = vec(AB) + t·(vec(AC) − vec(AB)) = (1 − t)·vec(AB) + t·vec(AC), donc N(1 − t, t, 0).
- vec(AP) = vec(AB) + vec(BP) = vec(AB) + t·(vec(AD) − vec(AB)) = (1 − t)·vec(AB) + t·vec(AD), donc P(1 − t, 0, t).
- vec(AQ) = t·vec(AD), donc Q(0, 0, t).

Contrôle : vec(MN)(1 − t, 0, 0) a les mêmes composantes que (1 − t)·vec(AB), comme au 1. a).

**5. a)** I(1/2, 0, 0) et J(0, 1/2, 1/2).
K est le milieu de la diagonale [MP] : K((1 − t)/2, t/2, t/2). (Le milieu de [NQ] donne bien le même point.)

**b)** vec(IK)((1 − t)/2 − 1/2, t/2, t/2), soit vec(IK)(−t/2, t/2, t/2), et vec(IJ)(−1/2, 1/2, 1/2). Donc vec(IK) = t·vec(IJ).
Les points I, J et K sont alignés, et K est le point d'abscisse t de la droite (IJ) munie du repère (I, J). Lorsque t décrit ]0, 1[, K décrit le segment [IJ] privé de ses extrémités I et J.

**6. a)** G vérifie vec(AG) = (1/3)(vec(AB) + vec(AC) + vec(AD)), donc G(1/3, 1/3, 1/3).

**b)** vec(MN)(1 − t, 0, 0), vec(MQ)(0, −t, t) et vec(MG)(1/3, 1/3 − t, 1/3). L'égalité vec(MG) = a·vec(MN) + b·vec(MQ) s'écrit

    a(1 − t) = 1/3
    −bt = 1/3 − t
    bt = 1/3

**c)** M, N et Q ne sont pas alignés, donc G ∈ (MNQ) ⟺ ce système a une solution (a, b).

- Si le système a une solution, en ajoutant les deux dernières équations on obtient 0 = 2/3 − t, donc t = 2/3.
- Réciproquement, pour t = 2/3 : la troisième équation donne b = 1/2, la deuxième est alors vérifiée (−1/3 = 1/3 − 2/3), et la première donne a × (1/3) = 1/3, soit a = 1.

Donc le plan (MNQ) passe par G si et seulement si t = 2/3 ; on a alors vec(MG) = vec(MN) + (1/2)·vec(MQ).
Pour t = 2/3 : N(1/3, 2/3, 0) et P(1/3, 0, 2/3). Le milieu de [NP] a pour coordonnées (1/3, 1/3, 1/3) : c'est G.
(Explication : N et P sont dans le plan (BCD), et pour t = 2/3, vec(BG) = (1/3)(vec(BC) + vec(BD)) = (1/2)((2/3)·vec(BC) + (2/3)·vec(BD)) = (1/2)(vec(BN) + vec(BP)).)

---

===== FILE: docs/exercises/3se/check_t2_ch05.py =====
"""Checks every value and identity used in exercises T2 ch5 (Vecteurs de l'espace, 3eme Sc. exp.)."""
from fractions import Fraction as F
import random

random.seed(5)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def V(*c): return tuple(F(x) for x in c)
def sub(u, v): return tuple(a - b for a, b in zip(u, v))
def add(*us): return tuple(sum(c) for c in zip(*us))
def mul(k, u): return tuple(F(k) * a for a in u)
def mid(P, Q): return mul(F(1, 2), add(P, Q))
def colinear(u, v):
    return all(u[i] * v[j] - u[j] * v[i] == 0 for i in range(3) for j in range(3))
def det(u, v, w):
    # columns u, v, w ; expansion along the first column (as in the manuel)
    a, b, c = u
    a1, b1, c1 = v
    a2, b2, c2 = w
    return a * (b1 * c2 - c1 * b2) - b * (a1 * c2 - c1 * a2) + c * (a1 * b2 - b1 * a2)
def terms(u, v, w):
    """The three terms of the first-column expansion, as written in the corriges."""
    a, b, c = u
    a1, b1, c1 = v
    a2, b2, c2 = w
    return (a * (b1 * c2 - c1 * b2), -b * (a1 * c2 - c1 * a2), c * (a1 * b2 - b1 * a2))
def det_first_row(u, v, w):   # same value by Sarrus, as an independent check of det()
    a, b, c = u; a1, b1, c1 = v; a2, b2, c2 = w
    return a * b1 * c2 + a1 * b2 * c + a2 * b * c1 - c * b1 * a2 - c1 * b2 * a - c2 * b * a1
def solve3(cols, rhs):
    """Cramer's rule: x such that x0*cols[0] + x1*cols[1] + x2*cols[2] = rhs."""
    d = det(*cols)
    out = []
    for i in range(3):
        cs = list(cols)
        cs[i] = rhs
        out.append(det(*cs) / d)
    return tuple(out)

rats = [F(random.randint(-40, 40), random.randint(1, 9)) for _ in range(200)]
for _ in range(300):
    u, v, w = [tuple(random.choice(rats) for _ in range(3)) for _ in range(3)]
    check(det(u, v, w) == det_first_row(u, v, w), "det : premiere colonne = Sarrus")

# ================= Exercice 1 =================
O = V(0, 0, 0)
A, B, C = V(1, 0, 2), V(2, 1, 0), V(0, 3, 1)
AB, AC = sub(B, A), sub(C, A)
check(AB == V(1, 1, -2) and AC == V(-1, 3, -1), "AB(1,1,-2), AC(-1,3,-1)")
check(not colinear(AB, AC), "A, B, C non alignes")
check(AC[0] / AB[0] == -1 and AB[1] * (-1) != AC[1], "k = -1 from x, contradiction on y")
I = mid(B, C)
G = mul(F(1, 3), add(A, B, C))
check(I == (1, 2, F(1, 2)) and G == (1, F(4, 3), 1), "I(1, 2, 1/2), G(1, 4/3, 1)")
check(sub(I, A) == (0, 2, F(-3, 2)) and sub(G, A) == (0, F(4, 3), -1), "AI, AG")
check(sub(G, A) == mul(F(2, 3), sub(I, A)), "AG = (2/3) AI")
# 2. w(1, 0, 1)
w = V(1, 0, 1)
check(det(AB, AC, w) == 9, "det(AB, AC, w) = 9")
check(terms(AB, AC, w) == (3, 0, 6), "termes ecrits 3 - 0 + 6")
check(1 * (3 * 1 - (-1) * 0) - 1 * ((-1) * 1 - (-1) * 1) + (-2) * ((-1) * 0 - 3 * 1) == 9, "developpement ecrit")
t = V(2, 4, -1)
check(solve3((AB, AC, w), t) == (1, 1, 2), "t = AB + AC + 2w")
check(add(AB, AC, mul(2, w)) == t, "verification t")
# system: a - b + c = 2 ; a + 3b = 4 ; -2a - b + c = -1 ; eq1 - eq3 : 3a = 3
check((1 - 1 + 2, 1 + 3 * 1, -2 - 1 + 2) == (2, 4, -1) and 2 - (-1) == 3, "systeme du 2. b)")
# 3. a) D(4, -1, -1)
D = V(4, -1, -1)
AD = sub(D, A)
check(AD == V(3, -1, -3), "AD(3,-1,-3)")
check(det(AB, AC, AD) == 0, "A, B, C, D coplanaires")
check(terms(AB, AC, AD) == (-10, -6, 16), "termes ecrits -10 - 6 + 16")
check(add(mul(2, AB), mul(-1, AC)) == AD, "AD = 2AB - AC")
check((1 * (3 * (-3) - (-1) * (-1)), -1 * ((-1) * (-3) - (-1) * 3), (-2) * ((-1) * (-1) - 3 * 3)) == (-10, -6, 16), "termes du developpement de det(AB, AC, AD)")
# 3. b) E(m, -2, 1) : det = 5m - 15
for m in rats + [F(3)]:
    E = (m, F(-2), F(1))
    d = det(AB, AC, sub(E, A))
    check(d == 5 * m - 15, "det(AB, AC, AE) = 5m - 15")
    check(terms(AB, AC, sub(E, A)) == (-5, -m, -10 + 6 * m), "termes ecrits -5, -m, -10 + 6m")
    check((d == 0) == (m == 3), "E dans (ABC) <=> m = 3")
E3 = V(3, -2, 1)
check(solve3((AB, AC, V(1, 0, 0)), sub(E3, A))[2] == 0, "E(3,-2,1) : AE combinaison de AB, AC")
ab = solve3((AB, AC, V(0, 0, 1)), sub(E3, A))
check(ab[2] == 0 and add(mul(ab[0], AB), mul(ab[1], AC)) == sub(E3, A), "AE = a AB + b AC")
# 4. w'(0, 4, -3) ; O not in (ABC)
w2 = V(0, 4, -3)
check(det(AB, AC, w2) == 0 and add(AB, AC) == w2, "w' = AB + AC, famille liee")
check(terms(AB, AC, w2) == (-5, -3, 8), "termes ecrits -5 - 3 + 8")
AO = sub(O, A)
check(AO == V(-1, 0, -2) and det(AB, AC, AO) == -13, "det(AB, AC, AO) = -13")
check(terms(AB, AC, AO) == (-6, -1, -6), "termes ecrits -6 - 1 - 6")
check(((-6), -1, -6) == (1 * (3 * (-2) - (-1) * 0), -1 * ((-1) * (-2) - (-1) * (-1)), (-2) * ((-1) * 0 - 3 * (-1))), "termes de det(AB, AC, AO)")
# no point of Delta lies in (ABC): det(AB, AC, AO + s w') = -13 for all s
for s in rats[:50]:
    check(det(AB, AC, add(AO, mul(s, w2))) == -13, "Delta strictement parallele")

# ================= Exercice 2 =================
# Coordinates in the repere (A, AB, AC, AD)
A0, B0, C0, D0 = V(0, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
check(det(B0, C0, D0) == 1, "(AB, AC, AD) base")
def pts(t, A, B, C, D):
    M = add(A, mul(t, sub(C, A)))
    N = add(B, mul(t, sub(C, B)))
    P = add(B, mul(t, sub(D, B)))
    Q = add(A, mul(t, sub(D, A)))
    return M, N, P, Q
ts = [F(k, 97) for k in range(1, 97)] + [F(2, 3), F(1, 2), F(1, 3)]
# a random genuine tetrahedron too (vector identities do not depend on the repere)
while True:
    T = [tuple(F(random.randint(-9, 9)) for _ in range(3)) for _ in range(4)]
    if det(sub(T[1], T[0]), sub(T[2], T[0]), sub(T[3], T[0])) != 0:
        break
for (Aa, Bb, Cc, Dd) in ((A0, B0, C0, D0), tuple(T)):
    ABv, CDv = sub(Bb, Aa), sub(Dd, Cc)
    check(not colinear(ABv, CDv), "AB et CD non colineaires")
    for t in ts:
        M, N, P, Q = pts(t, Aa, Bb, Cc, Dd)
        MN, QP, MQ, NP = sub(N, M), sub(P, Q), sub(Q, M), sub(P, N)
        check(MN == mul(1 - t, ABv), "MN = (1 - t) AB")
        check(QP == mul(1 - t, ABv), "QP = (1 - t) AB")
        check(MQ == mul(t, CDv) and NP == mul(t, CDv), "MQ = NP = t CD")
        check(not colinear(MN, MQ) and not colinear(MN, NP), "M, N, Q et M, N, P non alignes")
        check(mid(M, P) == mid(N, Q), "MNPQ parallelogramme (diagonales de meme milieu)")
        check(det(ABv, MN, MQ) == 0 and det(CDv, MN, MQ) == 0, "(AB), (CD) paralleles au plan (MNQ)")
        check(det(sub(Aa, M), MN, MQ) != 0, "A n'est pas dans (MNQ) (parallelisme strict)")
# coordinates as functions of t
for t in ts:
    M, N, P, Q = pts(t, A0, B0, C0, D0)
    check(M == (0, t, 0) and N == (1 - t, t, 0) and P == (1 - t, 0, t) and Q == (0, 0, t), "coordonnees de M, N, P, Q")
    Ip, Jp = mid(A0, B0), mid(C0, D0)
    check(Ip == (F(1, 2), 0, 0) and Jp == (0, F(1, 2), F(1, 2)), "I(1/2,0,0), J(0,1/2,1/2)")
    K = mid(M, P)
    check(K == ((1 - t) / 2, t / 2, t / 2) and K == mid(N, Q), "K((1-t)/2, t/2, t/2)")
    check(sub(K, Ip) == mul(t, sub(Jp, Ip)), "IK = t IJ")
    Gc = mul(F(1, 3), add(B0, C0, D0))
    check(Gc == (F(1, 3), F(1, 3), F(1, 3)), "G(1/3,1/3,1/3)")
    MG = sub(Gc, M)
    check(sub(N, M) == (1 - t, 0, 0) and sub(Q, M) == (0, -t, t) and MG == (F(1, 3), F(1, 3) - t, F(1, 3)), "MN, MQ, MG")
    d = det(sub(N, M), sub(Q, M), MG)
    check(d == t * (1 - t) * (t - F(2, 3)), "det(MN, MQ, MG) = t(1 - t)(t - 2/3)")
    check((-t) * F(1, 3) - t * (F(1, 3) - t) == t * (t - F(2, 3)), "mineur = t(t - 2/3)")
    check(terms(sub(N, M), sub(Q, M), MG) == ((1 - t) * t * (t - F(2, 3)), 0, 0), "termes ecrits (1 - t)(...) - 0 + 0")
    check((d == 0) == (t == F(2, 3)), "G dans (MNQ) <=> t = 2/3")
M, N, P, Q = pts(F(2, 3), A0, B0, C0, D0)
check(N == (F(1, 3), F(2, 3), 0) and P == (F(1, 3), 0, F(2, 3)), "N, P pour t = 2/3")
check(mid(N, P) == (F(1, 3), F(1, 3), F(1, 3)), "G milieu de [NP] pour t = 2/3")
G0 = mul(F(1, 3), add(B0, C0, D0))
BG, BC0, BD0, BN, BP = sub(G0, B0), sub(C0, B0), sub(D0, B0), sub(N, B0), sub(P, B0)
check(BN == mul(F(2, 3), BC0) and BP == mul(F(2, 3), BD0), "BN = (2/3) BC, BP = (2/3) BD pour t = 2/3")
check(BG == mul(F(1, 3), add(BC0, BD0)), "BG = (1/3)(BC + BD)")
check(BG == mul(F(1, 2), add(mul(F(2, 3), BC0), mul(F(2, 3), BD0))) and BG == mul(F(1, 2), add(BN, BP)), "BG = (1/2)(BN + BP)")
check(sub(mul(F(1, 3), add(B0, C0, D0)), M) == add(sub(N, M), mul(F(1, 2), sub(Q, M))), "MG = MN + (1/2) MQ pour t = 2/3")

# ================= Exercice 1 : systems written in the reshaped corrige (no determinant named) =================
def combos(u, v, target):
    """All (a, b) with a u + b v = target (u, v not colinear): solve on two coordinates, check the third."""
    for i in range(3):
        for j in range(i + 1, 3):
            d = u[i] * v[j] - u[j] * v[i]
            if d != 0:
                a = (target[i] * v[j] - target[j] * v[i]) / d
                b = (u[i] * target[j] - u[j] * target[i]) / d
                return [(a, b)] if add(mul(a, u), mul(b, v)) == target else []
    raise SystemExit("FAIL: colinear")
# 2. a) a AB + b AC + c w = 0 : eq1 - eq3 gives 3a = 0
for a in rats[:30]:
    for b in rats[30:45]:
        for c in rats[45:50]:
            lhs = add(mul(a, AB), mul(b, AC), mul(c, w))
            check(lhs[0] - lhs[2] == 3 * a, "eq1 - eq3 = 3 alpha")
            check(lhs[1] == a + 3 * b, "eq2 : alpha + 3 beta")
            if lhs == (0, 0, 0):
                check(a == b == c == 0, "famille libre")
check(det(AB, AC, w) != 0, "base (controle par le determinant, non ecrit)")
# 3. a) AD = 2 AB - AC, from the first two equations 4 beta = -4
check(combos(AB, AC, AD) == [(2, -1)], "AD = 2AB - AC")
check((-1 - 3) == 4 * (-1) and -2 * 2 - (-1) == -3, "4 beta = -4 ; troisieme equation -4 + 1 = -3")
# 3. b) eq2, eq3 give beta = -1, alpha = 1 ; then m - 1 = 2
a_, b_ = solve3((V(1, -2, 0), V(3, -1, 0), V(0, 0, 1)), V(-2, -1, 0))[:2]
check((a_, b_) == (1, -1), "alpha = 1, beta = -1 (equations 2 et 3)")
check(4 + 6 * b_ - b_ == -1 and a_ == -2 - 3 * b_, "4 + 6 beta - beta = -1")
for m in rats + [F(3)]:
    sol = combos(AB, AC, sub((m, F(-2), F(1)), A))
    check((len(sol) == 1) == (m == 3), "E dans (ABC) <=> m = 3 (systeme)")
check(combos(AB, AC, sub(E3, A)) == [(1, -1)], "AE = AB - AC")
# 4. b) O : beta = 1/4, alpha = -3/4, third equation 5/4 != -2
ab2 = solve3((V(1, 1, 0), V(-1, 3, 0), V(0, 0, 1)), V(-1, 0, 0))
check(ab2[:2] == (F(-3, 4), F(1, 4)), "alpha = -3/4, beta = 1/4")
check(-2 * F(-3, 4) - F(1, 4) == F(5, 4) and combos(AB, AC, AO) == [], "5/4 != -2 : O hors du plan")

# ================= Exercice 2, question 6 : the system a(1-t) = 1/3, -bt = 1/3 - t, bt = 1/3 =================
for t in ts:
    M, N, P, Q = pts(t, A0, B0, C0, D0)
    G6 = mul(F(1, 3), add(B0, C0, D0))
    MN, MQ, MG = sub(N, M), sub(Q, M), sub(G6, M)
    for a in rats[:10]:
        for b in rats[10:20]:
            comb = add(mul(a, MN), mul(b, MQ))
            check(comb == (a * (1 - t), -b * t, b * t), "systeme du 6. b)")
    sol = combos(MN, MQ, MG)
    check((len(sol) == 1) == (t == F(2, 3)), "G dans (MNQ) <=> t = 2/3 (systeme)")
    check(F(1, 3) - t + F(1, 3) == F(2, 3) - t, "somme des deux dernieres equations")
check(combos(*[sub(X, pts(F(2, 3), A0, B0, C0, D0)[0]) for X in pts(F(2, 3), A0, B0, C0, D0)[1:4:2]],
             sub(mul(F(1, 3), add(B0, C0, D0)), pts(F(2, 3), A0, B0, C0, D0)[0])) == [(1, F(1, 2))], "a = 1, b = 1/2")

# ================= Exercice 3 : cube, repere (A, AB, AD, AE) =================
cA, cB, cD, cE = V(0, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
cC, cF, cG, cH = add(cB, cD), add(cB, cE), add(cB, cD, cE), add(cD, cE)
check(cC == (1, 1, 0) and cF == (1, 0, 1) and cG == (1, 1, 1) and cH == (0, 1, 1), "C, F, G, H")
# cube structure : faces are parallelograms
check(sub(cC, cB) == sub(cD, cA) and sub(cG, cC) == sub(cE, cA) and sub(cF, cB) == sub(cE, cA)
      and sub(cH, cD) == sub(cE, cA) and sub(cG, cF) == sub(cD, cA), "aretes paralleles")
# a) AB + AD + AE = AG
check(add(sub(cB, cA), sub(cD, cA), sub(cE, cA)) == sub(cG, cA), "a) vrai")
# b) DF = AB - AD + AE
check(sub(cF, cD) == add(sub(cB, cA), mul(-1, sub(cD, cA)), sub(cE, cA)), "b) vrai")
# c) A, C, G, E coplanar
check(det(sub(cC, cA), sub(cG, cA), sub(cE, cA)) == 0 and sub(cE, cA) == sub(cG, cC), "c) vrai, AE = CG")
check(not colinear(sub(cC, cA), sub(cE, cA)), "A, C, E non alignes")
# d) A, B, C, F not coplanar
check(det(sub(cB, cA), sub(cC, cA), sub(cF, cA)) != 0 and combos(sub(cB, cA), sub(cC, cA), sub(cF, cA)) == [], "d) faux")
# e) midpoint of [AG] = midpoint of [DF]
cO = mid(cA, cG)
check(cO == (F(1, 2), F(1, 2), F(1, 2)) and mid(cD, cF) == cO, "e) vrai, O(1/2,1/2,1/2)")
# 3. K, J ; AEJK parallelogram
cK, cJ = mid(cB, cC), mid(cF, cG)
check(cK == (1, F(1, 2), 0) and cJ == (1, F(1, 2), 1), "K(1,1/2,0), J(1,1/2,1)")
check(sub(cJ, cK) == sub(cE, cA) and not colinear(sub(cK, cA), sub(cE, cA)), "AEJK parallelogramme")
check(mid(cA, cJ) == mid(cE, cK), "diagonales de meme milieu (controle)")
# 4. A, O, M(a,1,b) aligned <=> a = b = 1
for a in rats[:40] + [F(1)]:
    for b in rats[40:60] + [F(1)]:
        Mab = (a, F(1), b)
        check(colinear(sub(Mab, cA), sub(cO, cA)) == (a == 1 and b == 1), "alignes <=> a = b = 1")
check((F(1), F(1), F(1)) == cG, "M = G")

print(f"all {ok} checks passed")

===== FILE: docs/content/b1/3s-espace.json (rows of 3s-esp-vec-3) =====
[
 {
  "exercise": "3s-esp-vec-3",
  "q": "1a",
  "type": "geo3d.vector_relation",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.chain",
   "have:comp.SolidViewer",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "Chasles with no coordinates and a real t: engine needs a hidden random tetrahedron and t sampled; the solid is drawn once here | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "1b",
  "type": "geo3d.vector_relation",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.chain",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "same Chasles work for MQ = t·CD and NP = t·CD | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "2",
  "type": "geo3d.figure_nature",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain"
  ],
  "status": "ok",
  "note": "tetrahedron so AB, CD not colinear; MN = QP and M, N, P not aligned: parallelogram | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "3",
  "type": "geo3d.line_plane_position",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.chain",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "AB = (1/(1 − t))MN: famille liée, so (AB) // (MNQ); same for (CD) | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "4a",
  "type": "geo3d.basis",
  "needs": [
   "have:engine.space",
   "have:proof.chain"
  ],
  "status": "ok",
  "note": "tetrahedron: A, B, C, D not coplanar, so (AB, AC, AD) is a basis | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "4b",
  "type": "geo3d.point_coordinates",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "M(0, t, 0), N(1 − t, t, 0)…: coordinates in t | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "5a",
  "type": "geo3d.point_coordinates",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "K((1 − t)/2, t/2, t/2) | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "5b",
  "type": "geo3d.locus",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:generic.cards",
   "have:comp.SolidViewer",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "IK = t·IJ in t, then the set described by K (segment ]IJ[ without its ends) is a card; t moved on the solid shows it | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "6a",
  "type": "geo3d.point_coordinates",
  "needs": [
   "have:engine.space",
   "have:tpl.space"
  ],
  "status": "ok",
  "note": "Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "6b",
  "type": "geo3d.vector_system",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system",
   "have:line.param",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "a system in the unknowns a, b with the parameter t on the same lines | Pack B2.1 (2026-12-11): line.system kept, the judge has no a parameter t yet. | Pack B2.1 (2026-12-12): parameter t built (sys_solve param); waits on the space pieces. | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-vec-3",
  "q": "6c",
  "type": "geo3d.parameter_condition",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system",
   "have:line.param",
   "have:proof.chain",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "necessary then sufficient: t = 2/3, then G is the midpoint of [NP] | Pack B2.1 (2026-12-11): line.system kept, the judge has no a parameter t yet. | Pack B2.1 (2026-12-12): parameter t built (sys_solve param); waits on the space pieces. | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 }
]

