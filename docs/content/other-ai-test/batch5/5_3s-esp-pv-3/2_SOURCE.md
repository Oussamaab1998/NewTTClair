# 2. The exercise to build: its statement, our corrigé, its check script, its gap-map rows

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/3s/3s-espace/PRODUIT_VECTORIEL.md (chapter header) =====
# 3ème Maths et Sc. techniques — Produit vectoriel dans l'espace

- reviewed: false (à faire relire par un professeur de mathématiques)
- Créneaux (A4, unité `3s-espace`) : SHARING.md, T15 (produit vectoriel, Maths + Technique, SHARE ALL).
  - Exercice 1 (« basic ») et Exercice 2 (« devoir ») : `3s-st.produit-vectoriel-mixte` et `3s-m.produit-scalaire-et-vectoriel-espace`.
  - Exercice 3 (« hard ») : `3s-st.produit-vectoriel-mixte` et `3s-m.droites-plans-sphere` (il utilise une équation cartésienne de plan : en Maths, ce chapitre vient après le produit vectoriel ; en Technique, les droites et plans viennent avant).
- Programme 2006 : Maths p. 13–14 (produit vectoriel : propriétés, aire, ensembles de points) ; Sc. techniques p. 26–27 (produit vectoriel, et un produit de trois vecteurs que **ces exercices ne nomment pas** : SHARING.md, correction A3 de T15 — les Maths écrivent vec(AB) ∧ vec(AC) et personne ne dit « produit mixte » dans les devoirs).
- Sources suivies (`docs/content/sources/`) : 3s-m.md « psv » (vec(AB) ∧ vec(AC) pour une équation de plan 4/4 ; aire d'un triangle, volume et distance à un plan 1/4 ; sg:395, dv:29f3a47b, dv:c5078e72, dv:efb33f38) ; 3s-st.md « PV » (QCM « GE ∧ GH = ? » dans un cube et aire du triangle EFH, S27 ; manuel BK ch. 9 : orientation, bases directes, ‖u ∧ v‖ = aire, composantes, coplanarité et équation de plan, volume). **Chapitre très mince** : une seule copie Technique (2015-16) et 4 copies Maths de 2010 à 2019 ; la question des ensembles de points (Exercice 3, 4.) vient du manuel, pas d'un devoir.
- Outils autorisés : vecteurs de l'espace, produit scalaire dans un repère orthonormé, produit vectoriel (définition, composantes dans un repère orthonormé direct, u ∧ v = 0 ⟺ u et v colinéaires, u ∧ v orthogonal à u et à v, ‖u ∧ v‖ = aire du parallélogramme construit sur u et v, bilinéarité). Vecteur normal à un plan, projeté orthogonal d'un point sur un plan. Volume d'une pyramide : (1/3) × aire de la base × hauteur. Pour l'exercice 3 seulement : équation cartésienne d'un plan et représentation paramétrique d'une droite (chapitre « droites et plans », déjà vu en Technique, vu après en Maths : d'où son créneau Maths `droites-plans-sphere`).
- Notation : vec(AB) désigne le vecteur AB et vec(AB)(1, −1, 1) ses composantes ; u ∧ v est le produit vectoriel ; u·v est le produit scalaire ; ‖u‖ est la norme. Dans un repère orthonormé direct, si u(x, y, z) et v(x', y', z'), alors u ∧ v a pour composantes (yz' − zy', zx' − xz', xy' − yx').
- Toutes les valeurs sont vérifiées par `check_produit_vectoriel.py` (calcul exact en fractions ; les racines carrées sont vérifiées sur les carrés).

---

===== FILE: docs/exercises/3s/3s-espace/PRODUIT_VECTORIEL.md#Exercice 3 =====
## Exercice 3 — Équation d'un plan, distance et ensemble de points

L'espace est muni d'un repère orthonormé direct (O, i, j, k). On considère les points

    A(1, 1, 0)      B(2, 0, 1)      C(0, 3, 1)

1. a) Calculer vec(AB) ∧ vec(AC). En déduire que A, B et C définissent un plan.
   b) Calculer l'aire du triangle ABC.
2. On pose n = vec(AB) ∧ vec(AC).
   a) Montrer qu'un point M appartient au plan (ABC) si et seulement si n·vec(AM) = 0.
   b) En déduire qu'une équation cartésienne du plan (ABC) est 3x + 2y − z − 5 = 0.
3. Soit E(2, 3, −1).
   a) Vérifier que E n'appartient pas au plan (ABC).
   b) Déterminer les coordonnées du projeté orthogonal K de E sur le plan (ABC), puis la distance EK.
   c) Calculer le volume du tétraèdre ABCE.
4. Soit w le vecteur w(1, 2, 1) et Γ l'ensemble des points M de l'espace tels que vec(AB) ∧ vec(AM) = w.
   a) Vérifier que vec(AB)·w = 0.
   b) Montrer que le point M₀(1, 2, −2) appartient à Γ.
   c) Montrer que M ∈ Γ ⟺ vec(AB) ∧ vec(M₀M) = 0. En déduire la nature de Γ et en donner une représentation paramétrique.
   d) Montrer que Γ est strictement parallèle au plan (ABC).

### Corrigé

**1. a)** vec(AB)(1, −1, 1) et vec(AC)(−1, 2, 1).

    vec(AB) ∧ vec(AC) = ((−1) × 1 − 1 × 2, 1 × (−1) − 1 × 1, 1 × 2 − (−1) × (−1)) = (−3, −2, 1)

Ce vecteur n'est pas nul, donc vec(AB) et vec(AC) ne sont pas colinéaires : A, B et C ne sont pas alignés et définissent un plan.

**b)** aire(ABC) = (1/2) ‖vec(AB) ∧ vec(AC)‖ = (1/2) √(9 + 4 + 1) = √14 / 2.

**2. a)** n(−3, −2, 1) est non nul et orthogonal à vec(AB) et à vec(AC).

- Si M ∈ (ABC), il existe α et β tels que vec(AM) = α·vec(AB) + β·vec(AC), donc n·vec(AM) = α × 0 + β × 0 = 0.
- Réciproquement, supposons n·vec(AM) = 0 et M ∉ (ABC). Alors vec(AB), vec(AC), vec(AM) ne sont pas coplanaires : ils forment une base, et tout vecteur, en particulier n, s'écrit a·vec(AB) + b·vec(AC) + c·vec(AM). En faisant le produit scalaire par n : ‖n‖² = a × 0 + b × 0 + c × 0 = 0, donc n = 0, ce qui est faux. Donc M ∈ (ABC).

**b)** Pour M(x, y, z), vec(AM)(x − 1, y − 1, z), et

    n·vec(AM) = −3(x − 1) − 2(y − 1) + z = −3x − 2y + z + 5

M ∈ (ABC) ⟺ −3x − 2y + z + 5 = 0 ⟺ 3x + 2y − z − 5 = 0.
Contrôle : A : 3 + 2 − 0 − 5 = 0 ; B : 6 + 0 − 1 − 5 = 0 ; C : 0 + 6 − 1 − 5 = 0.

**3. a)** 3 × 2 + 2 × 3 − (−1) − 5 = 8 ≠ 0 : E n'appartient pas au plan (ABC).

**b)** Le vecteur n'(3, 2, −1) = −n est normal au plan. La droite (EK) est perpendiculaire au plan, donc il existe un réel λ tel que vec(EK) = λn', soit K(2 + 3λ, 3 + 2λ, −1 − λ). K appartient au plan :

    3(2 + 3λ) + 2(3 + 2λ) − (−1 − λ) − 5 = 0 ⟺ 8 + 14λ = 0 ⟺ λ = −4/7

K(2 − 12/7, 3 − 8/7, −1 + 4/7), soit K(2/7, 13/7, −3/7). Contrôle : 6/7 + 26/7 + 3/7 − 35/7 = 0.
EK = |λ| × ‖n'‖ = (4/7) √14 = 4√14 / 7.

**c)** La hauteur issue de E est EK :

    V = (1/3) × aire(ABC) × EK = (1/3) × (√14 / 2) × (4√14 / 7) = (1/3) × (4 × 14) / 14 = 4/3

**4. a)** vec(AB)·w = 1 × 1 + (−1) × 2 + 1 × 1 = 0.

**b)** vec(AM₀)(0, 1, −2), et

    vec(AB) ∧ vec(AM₀) = ((−1) × (−2) − 1 × 1, 1 × 0 − 1 × (−2), 1 × 1 − (−1) × 0) = (1, 2, 1) = w

Donc M₀ ∈ Γ.

**c)** Par bilinéarité, vec(AB) ∧ vec(AM) − vec(AB) ∧ vec(AM₀) = vec(AB) ∧ (vec(AM) − vec(AM₀)) = vec(AB) ∧ vec(M₀M). Comme vec(AB) ∧ vec(AM₀) = w :

    M ∈ Γ ⟺ vec(AB) ∧ vec(AM) = w ⟺ vec(AB) ∧ vec(M₀M) = 0 ⟺ vec(M₀M) est colinéaire à vec(AB)

Γ est la droite passant par M₀ et de vecteur directeur vec(AB)(1, −1, 1) :

    x = 1 + t
    y = 2 − t          (t ∈ ℝ)
    z = −2 + t

(La question a) était nécessaire : un vecteur de la forme vec(AB) ∧ vec(AM) est toujours orthogonal à vec(AB) ; si w ne l'était pas, Γ serait vide.)

**d)** Le point de Γ de paramètre t est dans le plan (ABC) si et seulement si 3(1 + t) + 2(2 − t) − (−2 + t) − 5 = 0, soit 4 = 0 : impossible. Γ et le plan (ABC) n'ont aucun point commun : Γ est strictement parallèle au plan (ABC). (Γ est d'ailleurs parallèle à la droite (AB), contenue dans ce plan.)

===== FILE: docs/exercises/3s/3s-espace/check_produit_vectoriel.py =====
"""Checks every value used in PRODUIT_VECTORIEL.md (3eme Maths and Sc. techniques, unit 3s-espace)."""
from fractions import Fraction as F
import math
import random

random.seed(15)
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
def dot(u, v): return sum(a * b for a, b in zip(u, v))
def n2(u): return dot(u, u)
def cross(u, v):
    x, y, z = u; x1, y1, z1 = v
    return (y * z1 - z * y1, z * x1 - x * z1, x * y1 - y * x1)
def colinear(u, v): return cross(u, v) == (0, 0, 0)
def det(u, v, w): return dot(cross(u, v), w)
ZERO = (0, 0, 0)
rats = [F(random.randint(-30, 30), random.randint(1, 7)) for _ in range(150)]

# general properties used in the corriges
for _ in range(300):
    u, v, w = [tuple(random.choice(rats) for _ in range(3)) for _ in range(3)]
    k = random.choice(rats)
    check(dot(cross(u, v), u) == 0 and dot(cross(u, v), v) == 0, "u^v orthogonal a u et v")
    check(cross(u, v) == mul(-1, cross(v, u)), "antisymetrie")
    check(cross(u, add(v, mul(k, w))) == add(cross(u, v), mul(k, cross(u, w))), "bilinearite")
    check(n2(cross(u, v)) == n2(u) * n2(v) - dot(u, v) ** 2, "||u^v||^2 = aire^2 (Lagrange)")
    check(colinear(u, mul(k, u)), "colineaires => produit nul")

# ================= Exercice 1 : cube d'arete 1 =================
A, B, D, E = V(0, 0, 0), V(1, 0, 0), V(0, 1, 0), V(0, 0, 1)
C, Fp, G, H = add(B, D), add(B, E), add(B, D, E), add(D, E)
i, j, k = B, D, E
check(cross(i, j) == k and cross(j, k) == i and cross(k, i) == j, "base orthonormee directe")
check(cross(sub(B, A), sub(D, A)) == sub(E, A), "1. a) AB^AD = AE")
check(cross(sub(B, A), sub(E, A)) == sub(A, D) == (0, -1, 0), "1. b) AB^AE = DA")
check(sub(E, A) != sub(A, D) and sub(H, A) != sub(A, D), "1. b) les autres reponses sont fausses")
ABG = cross(sub(B, A), sub(G, A))
check(sub(G, A) == (1, 1, 1) and ABG == (0, -1, 1) and n2(ABG) == 2, "1. c) ||AB^AG|| = sqrt2")
check(sub(G, A) == add(sub(B, A), sub(H, A)) and cross(sub(B, A), sub(H, A)) == ABG, "AB^AG = AB^AH")
check(sub(G, H) == sub(B, A) and dot(sub(B, A), sub(H, A)) == 0 and n2(sub(H, A)) == 2, "ABGH rectangle 1 x sqrt2")
check(sub(G, E) == sub(C, A) and cross(sub(C, A), sub(G, E)) == ZERO, "1. d) AC^EG = 0")
check(C == (1, 1, 0) and E == (0, 0, 1) and Fp == (1, 0, 1) and H == (0, 1, 1), "2. a) coordonnees")
AF, AH = sub(Fp, A), sub(H, A)
nAFH = cross(AF, AH)
check(nAFH == (-1, -1, 1), "2. b) AF^AH = (-1,-1,1)")
check(n2(nAFH) == 3, "2. c) aire = sqrt3 / 2")
check(n2(AF) == n2(AH) == n2(sub(H, Fp)) == 2 and sub(H, Fp) == (-1, 1, 0), "AFH equilateral de cote sqrt2")
check(math.isclose(0.5 * math.sqrt(2) * math.sqrt(6) / 2, math.sqrt(3) / 2) and math.isclose(math.sqrt(12) / 4, math.sqrt(3) / 2), "(1/2) sqrt2 sqrt6/2 = sqrt3/2")
check(sub(E, C) == nAFH and dot(sub(E, C), AF) == 0 and dot(sub(E, C), AH) == 0, "2. d) CE = AF^AH, normal a (AFH)")

# ================= Exercice 2 =================
A, B, C, D = V(1, 0, 2), V(2, 1, 0), V(0, 1, 3), V(2, 3, 4)
AB, AC, AD = sub(B, A), sub(C, A), sub(D, A)
check(AB == (1, 1, -2) and AC == (-1, 1, 1), "AB, AC")
n = cross(AB, AC)
check(n == (3, 1, 2), "n = (3, 1, 2)")
check((1 * 1 - (-2) * 1, (-2) * (-1) - 1 * 1, 1 * 1 - 1 * (-1)) == (3, 1, 2), "calcul ecrit de n")
check(n != ZERO and n2(n) == 14, "A, B, C non alignes ; ||n|| = sqrt14 ; aire = sqrt14 / 2")
check(n2(AC) == 3, "AC = sqrt3")
d2 = (2 * F(1, 2)) ** 2 * n2(n) / n2(AC)     # d = 2 aire / AC, squared
check(d2 == F(14, 3) and F(42, 9) == d2, "d = sqrt14 / sqrt3 = sqrt42 / 3")
# distance B to (AC) by projection, as an independent check
tB = dot(sub(B, A), AC) / n2(AC)
check(n2(sub(B, add(A, mul(tB, AC)))) == d2, "distance de B a (AC) (projection)")
check(dot(n, AB) == 0 and dot(n, AC) == 0, "n orthogonal a AB et AC")
check((3 + 1 - 4, -3 + 1 + 2) == (0, 0), "calculs ecrits 3 + 1 - 4, -3 + 1 + 2")
check(AD == (1, 3, 2) and dot(n, AD) == 10, "n.AD = 10")
for a in rats[:30]:
    for b in rats[30:60]:
        check(dot(n, add(mul(a, AB), mul(b, AC))) == 0, "n.(a AB + b AC) = 0")
for lam in rats + [F(-5, 7)]:
    check(dot(add(AD, mul(lam, n)), n) == 10 + 14 * lam, "AH.n = 10 + 14 lambda")
lam = F(-5, 7)
Hh = add(D, mul(lam, n))
check(mul(lam, n) == (F(-15, 7), F(-5, 7), F(-10, 7)) and Hh == (F(-1, 7), F(16, 7), F(18, 7)), "H(-1/7, 16/7, 18/7)")
check(dot(sub(Hh, A), n) == 0 and det(AB, AC, sub(Hh, A)) == 0, "H dans (ABC)")
DH2 = n2(sub(Hh, D))
check(DH2 == F(25, 49) * 14 and DH2 == F(100, 14) and F(25 * 14, 49) == F(50, 7), "DH = 5 sqrt14 / 7 = 10 / sqrt14")
check(math.isclose(5 * math.sqrt(14) / 7, 10 / math.sqrt(14)), "5 sqrt14 / 7 = 10 / sqrt14")
Vol2 = F(1, 9) * (n2(n) / 4) * DH2
check(Vol2 == F(25, 9) and abs(det(AB, AC, AD)) / 6 == F(5, 3), "V = 5/3")

# ================= Exercice 3 =================
A, B, C = V(1, 1, 0), V(2, 0, 1), V(0, 3, 1)
AB, AC = sub(B, A), sub(C, A)
check(AB == (1, -1, 1) and AC == (-1, 2, 1), "AB, AC")
n = cross(AB, AC)
check(n == (-3, -2, 1) and ((-1) * 1 - 1 * 2, 1 * (-1) - 1 * 1, 1 * 2 - (-1) * (-1)) == (-3, -2, 1), "AB^AC = (-3,-2,1)")
check(n2(n) == 14, "aire = sqrt14 / 2")
Pl = lambda M: 3 * M[0] + 2 * M[1] - M[2] - 5
for _ in range(300):
    M = tuple(random.choice(rats) for _ in range(3))
    check(dot(n, sub(M, A)) == -3 * (M[0] - 1) - 2 * (M[1] - 1) + M[2] == -Pl(M), "n.AM = -(3x + 2y - z - 5)")
    check((dot(n, sub(M, A)) == 0) == (det(AB, AC, sub(M, A)) == 0), "n.AM = 0 <=> M dans (ABC)")
for M in (A, B, C):
    check(Pl(M) == 0, "A, B, C dans le plan")
E3 = V(2, 3, -1)
check(Pl(E3) == 8, "E : 8")
n1 = (3, 2, -1)
for lam in rats + [F(-4, 7)]:
    check(Pl(add(E3, mul(lam, n1))) == 8 + 14 * lam, "8 + 14 lambda")
K = add(E3, mul(F(-4, 7), n1))
check(K == (F(2, 7), F(13, 7), F(-3, 7)) and Pl(K) == 0, "K(2/7, 13/7, -3/7)")
check(F(6, 7) + F(26, 7) + F(3, 7) - 5 == 0, "controle ecrit")
EK2 = n2(sub(K, E3))
check(EK2 == F(16, 49) * 14, "EK = 4 sqrt14 / 7")
check(F(1, 9) * F(14, 4) * EK2 == F(16, 9) and abs(det(AB, AC, sub(E3, A))) / 6 == F(4, 3), "V = 4/3")
w = V(1, 2, 1)
check(dot(AB, w) == 0, "AB.w = 0")
M0 = V(1, 2, -2)
check(sub(M0, A) == (0, 1, -2) and cross(AB, sub(M0, A)) == w, "M0 dans Gamma")
check(((-1) * (-2) - 1 * 1, 1 * 0 - 1 * (-2), 1 * 1 - (-1) * 0) == (1, 2, 1), "calcul ecrit AB^AM0")
for t in rats:
    M = (1 + t, 2 - t, -2 + t)
    check(cross(AB, sub(M, A)) == w, "points de la droite dans Gamma")
    check(Pl(M) == 4, "3(1+t) + 2(2-t) - (-2+t) - 5 = 4 : jamais dans le plan")
# a random point is in Gamma iff M0M colinear to AB
for _ in range(400):
    M = tuple(random.choice(rats) for _ in range(3))
    check((cross(AB, sub(M, A)) == w) == colinear(AB, sub(M, M0)), "Gamma = droite (M0, AB)")
# a w not orthogonal to AB gives an empty set: AB^AM is always orthogonal to AB
for _ in range(100):
    M = tuple(random.choice(rats) for _ in range(3))
    check(dot(cross(AB, sub(M, A)), AB) == 0, "AB^AM orthogonal a AB")

print(f"all {ok} checks passed")

===== FILE: docs/content/b1/3s-espace.json (rows of 3s-esp-pv-3) =====
[
 {
  "exercise": "3s-esp-pv-3",
  "q": "1a",
  "type": "geo3d.cross_product",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.reasons",
   "have:comp.SolidViewer"
  ],
  "status": "ok",
  "note": "nonzero product: A, B, C define a plane (sp.plan-trois-points); the tetrahedron ABCE is drawn once here | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "1b",
  "type": "geo3d.area",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.exact_real"
  ],
  "status": "ok",
  "note": "√14/2 | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "2a",
  "type": "proof.equivalence",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain",
   "have:proof.contradiction"
  ],
  "status": "ok",
  "note": "direct sense by a combination, converse by the absurd with a basis (AB, AC, AM): no card for either | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "2b",
  "type": "geo3d.plane_equation",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.equiv",
   "have:proof.reasons",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "n·AM = 0 written in x, y, z down to 3x + 2y − z − 5 = 0 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "3a",
  "type": "geo3d.plane_membership",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.calc",
   "have:key.calc"
  ],
  "status": "ok",
  "note": "Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "3b",
  "type": "geo3d.distance",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:line.exact_real",
   "have:proof.chain",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "K on the normal through E: 8 + 14λ = 0, K(2/7, 13/7, −3/7), EK = 4√14/7 | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "3c",
  "type": "geo3d.volume",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.exact_real"
  ],
  "status": "ok",
  "note": "4/3 | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "4a",
  "type": "geo3d.scalar_product",
  "needs": [
   "have:engine.space",
   "have:tpl.space"
  ],
  "status": "ok",
  "note": "Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "4b",
  "type": "geo3d.cross_product",
  "needs": [
   "have:engine.space",
   "have:tpl.space"
  ],
  "status": "ok",
  "note": "Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "4c",
  "type": "geo3d.locus",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.equiv",
   "have:generic.cards",
   "have:proof.reasons",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "bilinearity: M ∈ Γ ⇔ AB ∧ M₀M = 0, so Γ is a line (card), then its parametric representation in t | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 },
 {
  "exercise": "3s-esp-pv-3",
  "q": "4d",
  "type": "geo3d.line_plane_position",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.chain",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "substitution gives 4 = 0: no common point, strictly parallel | Owner 2026-12-17 (pack I): the «car …» step is a claim line or a «vrai ou faux» pick on the solid, no reason card"
 }
]

