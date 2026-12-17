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

===== FILE: docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md#Exercice 1 =====
## Exercice 1 — Coordonnées, base, coplanarité

L'espace est muni d'un repère cartésien (O, i, j, k). On considère les points

    A(1, 0, 2)      B(2, 1, 0)      C(0, 3, 1)

1. a) Déterminer les composantes de vec(AB) et de vec(AC).
   b) Montrer que les points A, B et C ne sont pas alignés.
   c) Déterminer les coordonnées du milieu I de [BC] et du centre de gravité G du triangle ABC. Vérifier que vec(AG) = (2/3)·vec(AI).
2. On considère le vecteur w(1, 0, 1).
   a) Montrer que (vec(AB), vec(AC), w) est une base de W.
   b) Déterminer les composantes du vecteur t(2, 4, −1) dans la base (vec(AB), vec(AC), w).
3. a) Soit D(4, −1, −1). Déterminer deux réels α et β tels que vec(AD) = α·vec(AB) + β·vec(AC). En déduire que les points A, B, C et D sont coplanaires.
   b) Soit m un réel et E(m, −2, 1). Déterminer m pour que le point E appartienne au plan (ABC).
4. Soit Δ la droite passant par O et de vecteur directeur w'(0, 4, −3).
   a) Montrer que Δ est parallèle au plan (ABC).
   b) La droite Δ est-elle contenue dans le plan (ABC) ? Justifier.

### Corrigé

**1. a)** vec(AB)(2 − 1, 1 − 0, 0 − 2), soit vec(AB)(1, 1, −2) ; vec(AC)(0 − 1, 3 − 0, 1 − 2), soit vec(AC)(−1, 3, −1).

**b)** S'il existait un réel k tel que vec(AC) = k·vec(AB), la première composante donnerait −1 = k × 1, donc k = −1, et la deuxième 3 = k × 1 = −1 : c'est impossible.
vec(AB) est non nul et vec(AC) n'est pas colinéaire à vec(AB) : les points A, B et C ne sont pas alignés.

**c)** I((2 + 0)/2, (1 + 3)/2, (0 + 1)/2), soit I(1, 2, 1/2).
G vérifie vec(GA) + vec(GB) + vec(GC) = 0, donc vec(OG) = (1/3)(vec(OA) + vec(OB) + vec(OC)) : G((1 + 2 + 0)/3, (0 + 1 + 3)/3, (2 + 0 + 1)/3), soit G(1, 4/3, 1).
vec(AI)(0, 2, −3/2) et vec(AG)(0, 4/3, −1). Or (2/3)·vec(AI) a pour composantes (0, 4/3, −1) : vec(AG) = (2/3)·vec(AI). (On retrouve que G est sur la médiane [AI], aux deux tiers à partir de A.)

**2. a)** Soient α, β, γ trois réels tels que α·vec(AB) + β·vec(AC) + γ·w = 0. En écrivant les composantes :

    α − β + γ = 0
    α + 3β = 0
    −2α − β + γ = 0

En retranchant la troisième équation de la première : 3α = 0, donc α = 0. La deuxième donne alors β = 0, et la première γ = 0.
La seule combinaison nulle est celle dont les trois coefficients sont nuls : les vecteurs vec(AB), vec(AC) et w ne sont pas coplanaires (la famille n'est pas liée). Trois vecteurs de W qui ne forment pas une famille liée forment une base : (vec(AB), vec(AC), w) est une base de W.

**b)** On cherche les réels α, β, γ tels que t = α·vec(AB) + β·vec(AC) + γ·w :

    α − β + γ = 2
    α + 3β = 4
    −2α − β + γ = −1

En retranchant la troisième équation de la première : 3α = 3, donc α = 1. La deuxième donne 3β = 3, donc β = 1. La première donne γ = 2 − α + β = 2.
t = vec(AB) + vec(AC) + 2w : les composantes de t dans la base (vec(AB), vec(AC), w) sont (1, 1, 2).
Vérification : vec(AB) + vec(AC) + 2w a pour composantes (1 − 1 + 2, 1 + 3 + 0, −2 − 1 + 2) = (2, 4, −1).

**3. a)** vec(AD)(3, −1, −3). On cherche α et β tels que vec(AD) = α·vec(AB) + β·vec(AC) :

    α − β = 3
    α + 3β = −1
    −2α − β = −3

Les deux premières équations donnent 4β = −4, donc β = −1 et α = 2 ; la troisième est vérifiée : −4 + 1 = −3.
vec(AD) = 2·vec(AB) − vec(AC) : la famille (vec(AB), vec(AC), vec(AD)) est liée, donc D appartient au plan P(A, vec(AB), vec(AC)) = (ABC) : les points A, B, C et D sont coplanaires.

**b)** A, B et C ne sont pas alignés, donc E ∈ (ABC) ⟺ il existe deux réels α et β tels que vec(AE) = α·vec(AB) + β·vec(AC).
vec(AE)(m − 1, −2, −1), d'où le système

    α − β = m − 1
    α + 3β = −2
    −2α − β = −1

Les deux dernières équations ne contiennent pas m. La deuxième donne α = −2 − 3β ; dans la troisième : 4 + 6β − β = −1, donc β = −1, puis α = 1.
La première équation est alors vérifiée si et seulement si m − 1 = 1 − (−1) = 2, c'est-à-dire m = 3.
E ∈ (ABC) ⟺ m = 3. Le point cherché est E(3, −2, 1), et vec(AE) = vec(AB) − vec(AC).

**4. a)** w' = (0, 4, −3) et vec(AB) + vec(AC) a pour composantes (1 − 1, 1 + 3, −2 − 1) = (0, 4, −3) : w' = vec(AB) + vec(AC).
La famille (w', vec(AB), vec(AC)) est liée. D'après la propriété du cours, la droite Δ = D(O, w') est parallèle au plan (ABC) = P(A, vec(AB), vec(AC)).

**b)** Si Δ était contenue dans (ABC), le point O appartiendrait à (ABC), et il existerait deux réels α et β tels que vec(AO) = α·vec(AB) + β·vec(AC). Avec vec(AO)(−1, 0, −2) :

    α − β = −1
    α + 3β = 0
    −2α − β = −2

Les deux premières équations donnent 4β = 1, donc β = 1/4 et α = −3/4. Mais alors −2α − β = 3/2 − 1/4 = 5/4 ≠ −2 : le système n'a pas de solution.
Donc O n'appartient pas au plan (ABC) : Δ n'est pas contenue dans (ABC). Elle est strictement parallèle à ce plan (elle n'a aucun point commun avec lui).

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

===== FILE: docs/content/b1/3s-espace.json (rows of 3s-esp-vec-2) =====
[
 {
  "exercise": "3s-esp-vec-2",
  "q": "1a",
  "type": "geo3d.vector_components",
  "needs": [
   "have:engine.space",
   "have:tpl.space"
  ],
  "status": "ok",
  "note": "Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-vec-2",
  "q": "1b",
  "type": "geo3d.alignment",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "AC = k·AB impossible from two components; sp.alignement fits | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-vec-2",
  "q": "1c",
  "type": "geo3d.point_coordinates",
  "needs": [
   "have:engine.space",
   "have:tpl.space"
  ],
  "status": "ok",
  "note": "midpoint and centre de gravité (OG = (OA + OB + OC)/3), then AG = (2/3)AI | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-vec-2",
  "q": "2a",
  "type": "geo3d.basis",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system",
   "have:proof.chain"
  ],
  "status": "ok",
  "note": "the only null combination is trivial: a 3×3 homogeneous system; no basis / famille liée card | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-vec-2",
  "q": "2b",
  "type": "geo3d.components_in_basis",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system"
  ],
  "status": "ok",
  "note": "components (1, 1, 2) of t in a non-canonical basis: a 3×3 system | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-vec-2",
  "q": "3a",
  "type": "geo3d.coplanar",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system",
   "have:proof.chain"
  ],
  "status": "ok",
  "note": "AD = 2AB − AC from an overdetermined system (3 equations, 2 unknowns), then coplanar | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-vec-2",
  "q": "3b",
  "type": "geo3d.parameter_condition",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "m appears in AE(m − 1, −2, −1): system, then m = 3 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-vec-2",
  "q": "4a",
  "type": "geo3d.line_plane_position",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain"
  ],
  "status": "ok",
  "note": "w′ = AB + AC: famille liée, so Δ is parallel to (ABC); no card for this criterion | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-vec-2",
  "q": "4b",
  "type": "geo3d.line_plane_position",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.system",
   "have:proof.contradiction"
  ],
  "status": "ok",
  "note": "O ∉ (ABC) because the system has no solution: strictly parallel | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 }
]

