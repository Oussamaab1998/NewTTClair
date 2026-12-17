# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/2sc/T1_CH05_CALCUL_VECTORIEL.md (chapter header) =====
# 2ème Sciences — Tome 1, Chapitre 5 : Calcul vectoriel

- reviewed: false (à faire relire par un professeur de mathématiques)
- Sources (A5, D128, 2026-12-07) : `docs/content/sources/2s-sc.md`, chapitre 5 (types, niveaux et « Proposed 3 »). Niveaux : Ex1 difficile (gardé ; A6 : question 4 laissée ouverte, sans l'étape intermédiaire) ; Ex2 devoir (gardé) ; Ex3 base (nouveau : base, composantes dans une nouvelle base, quatrième sommet, paramètre m pour la colinéarité et l'orthogonalité).
- Programme 2005, p. 22 (activités géométriques) : calcul vectoriel ; calculer et simplifier une expression vectorielle ; résoudre des problèmes d'alignement ou de concours avec les règles du calcul vectoriel. p. 24 (activités dans un repère) : condition de colinéarité de deux vecteurs, norme d'un vecteur, condition d'orthogonalité de deux vecteurs.
- Manuel CNP (tome 1, p. 67–92) : somme et produit par un réel (règles), vecteurs colinéaires (l'un est le produit de l'autre par un réel), base de l'ensemble des vecteurs du plan et composantes, déterminant det(u, v) = xy' − x'y et condition analytique de colinéarité det(u, v) = 0, repère cartésien et coordonnées, base et repère orthonormés, norme ‖u‖ = √(x² + y²) et distance (base orthonormée), condition d'orthogonalité xx' + yy' = 0 (base orthonormée), vecteurs et configurations : A, B, C alignés ⟺ vec(AB) et vec(AC) colinéaires, (AB) // (CD) ⟺ vec(AB) et vec(CD) colinéaires, M ∈ (AB) ⟺ vec(AM) = x vec(AB), milieu, centre de gravité (vec(GA) + vec(GB) + vec(GC) = 0), forme vectorielle du théorème de Thalès.
- Outils autorisés : ce chapitre et les acquis de 1ère (milieu, parallélogramme, centre de gravité aux deux tiers de chaque médiane, Pythagore). Pas de produit scalaire ni d'équation cartésienne de droite (tome 2, chapitre 6) : l'appartenance d'un point à une droite se traduit par la colinéarité de deux vecteurs.
- Notation : vec(AB) est le vecteur AB et AB la distance ; u(x, y) ou vec(AB)(x, y) donne les composantes d'un vecteur ; 0 désigne aussi le vecteur nul ; det(u, v) est le déterminant de u et v dans la base du repère.
- Toutes les valeurs sont vérifiées par `check_t1_ch05.py` (calcul exact en fractions ; l'exercice 1 est contrôlé sur 300 triangles tirés au hasard).

---

===== FILE: docs/exercises/2sc/T1_CH05_CALCUL_VECTORIEL.md#Exercice 3 =====
## Exercice 3 — Base, composantes, colinéarité et orthogonalité avec un paramètre (niveau de base)

Le plan est muni d'un repère orthonormé (O, i, j). On considère les points A(1, 2), B(4, 3) et C(2, 5).

1. a) Calculer les composantes des vecteurs vec(AB) et vec(AC).
   b) Montrer que (vec(AB), vec(AC)) est une base. Que peut-on en déduire pour les points A, B et C ?
   c) Déterminer les coordonnées du point D tel que ABDC soit un parallélogramme.
2. Soit w(5, 7). Déterminer les réels x et y tels que w = x vec(AB) + y vec(AC). Quelles sont les composantes de w dans la base (vec(AB), vec(AC)) ?
3. a) Calculer AB et AC. Quelle est la nature du triangle ABC ?
   b) On note I le milieu de [BC]. Montrer que les vecteurs vec(AI) et vec(BC) sont orthogonaux.
4. Pour tout réel m, on considère les vecteurs u(m, 2) et v(3, m − 1).
   a) Déterminer les valeurs de m pour lesquelles u et v sont colinéaires.
   b) Déterminer la valeur de m pour laquelle u et v sont orthogonaux.

### Corrigé

**1. a)** vec(AB)(4 − 1, 3 − 2) = vec(AB)(3, 1) et vec(AC)(2 − 1, 5 − 2) = vec(AC)(1, 3).

**b)** det(vec(AB), vec(AC)) = 3 × 3 − 1 × 1 = 8 ≠ 0 : les vecteurs ne sont pas colinéaires, donc (vec(AB), vec(AC)) est une base. Les points A, B et C ne sont pas alignés.

**c)** ABDC est un parallélogramme ⟺ vec(AB) = vec(CD). Avec D(x, y) : x − 2 = 3 et y − 5 = 1, donc D(5, 6).
(Contrôle : le milieu de [AD] est (3, 4), comme celui de [BC].)

**2.** w = x vec(AB) + y vec(AC) ⟺ 3x + y = 5 et x + 3y = 7.
La première donne y = 5 − 3x ; en reportant : x + 15 − 9x = 7, soit x = 1, puis y = 2.
Donc w = vec(AB) + 2 vec(AC) : ses composantes dans la base (vec(AB), vec(AC)) sont (1, 2).

**3. a)** Le repère est orthonormé : AB = √(3² + 1²) = √10 et AC = √(1² + 3²) = √10. Le triangle ABC est isocèle en A.
(Il n'est pas rectangle en A : 3 × 1 + 1 × 3 = 6 ≠ 0.)

**b)** I((4 + 2)/2, (3 + 5)/2) = I(3, 4), donc vec(AI)(2, 2) et vec(BC)(−2, 2).
2 × (−2) + 2 × 2 = 0 : vec(AI) et vec(BC) sont orthogonaux (la médiane issue de A est aussi la hauteur, ce qu'on attendait dans un triangle isocèle en A).

**4. a)** u et v colinéaires ⟺ det(u, v) = 0 ⟺ m(m − 1) − 2 × 3 = 0 ⟺ m² − m − 6 = 0.
Δ = 1 + 24 = 25 : m = (1 − 5)/2 = −2 ou m = (1 + 5)/2 = 3.
(m = 3 : u(3, 2), v(3, 2) ; m = −2 : u(−2, 2), v(3, −3) = −(3/2)u.)

**b)** La base est orthonormée : u ⟂ v ⟺ 3m + 2(m − 1) = 0 ⟺ 5m − 2 = 0 ⟺ m = 2/5.

===== FILE: docs/exercises/2sc/check_t1_ch05.py =====
"""Checks every value and claim used in exercises T1 ch5 (2ème Sciences, calcul vectoriel)."""
from fractions import Fraction as F
import random

random.seed(5)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def add(*us): return (sum(u[0] for u in us), sum(u[1] for u in us))
def mul(k, u): return (k * u[0], k * u[1])
def neg(u): return (-u[0], -u[1])
def pt(P, u): return (P[0] + u[0], P[1] + u[1])
def det(u, v): return u[0] * v[1] - u[1] * v[0]
def n2(u): return u[0] * u[0] + u[1] * u[1]
def ortho(u, v): return u[0] * v[0] + u[1] * v[1] == 0
def mid(P, Q): return ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)
def rnd(): return F(random.randint(-40, 40), random.randint(1, 9))
def rpt(): return (rnd(), rnd())
Z = (0, 0)

def coords(P, O, u, v):
    """Coordinates (x, y) of P in the repere (O, u, v): vec(OP) = x u + y v (Cramer)."""
    w = vec(O, P); d = det(u, v)
    return (det(w, v) / d, det(u, w) / d)

# ---------- Ex1 : many random triangles ABC (exact rationals)
for _ in range(300):
    A, B, C = rpt(), rpt(), rpt()
    if det(vec(A, B), vec(A, C)) == 0:
        continue
    AB, AC, BC = vec(A, B), vec(A, C), vec(B, C)
    I = mid(B, C)
    G = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)   # centre de gravite (1ere)
    # Q1
    M = rpt()
    u = add(vec(M, A), neg(vec(M, B)), BC, neg(AC))
    check(u == mul(2, vec(B, A)), "u = 2 BA")
    check(add(vec(M, A), neg(vec(M, B))) == vec(B, A) and add(BC, neg(AC)) == vec(B, A), "the two halves of u")
    v = add(mul(3, AB), mul(-2, AC), mul(2, BC))
    check(v == AB, "v = AB")
    # Q2 : E and F from the claimed formulas, then the defining relations
    E = pt(A, mul(F(1, 3), AB))
    Fp = pt(A, mul(F(1, 3), AC))
    check(add(mul(2, vec(E, A)), vec(E, B)) == Z, "2EA + EB = 0")
    check(vec(C, Fp) == mul(2, vec(Fp, A)), "CF = 2FA")
    check(vec(E, Fp) == mul(F(1, 3), BC), "EF = (1/3) BC")
    check(det(vec(B, E), BC) != 0, "E not on (BC): (EF) and (BC) are distinct parallels")
    # Q3
    check(add(vec(G, A), vec(G, B), vec(G, C)) == Z, "GA + GB + GC = 0")
    check(vec(A, G) == mul(F(1, 3), add(AB, AC)), "AG = (1/3)(AB + AC)")
    check(add(vec(A, E), vec(A, Fp)) == vec(A, G), "AE + AF = AG")
    check(vec(A, E) == vec(Fp, G) and det(vec(A, E), vec(A, Fp)) != 0, "AEGF non-flat parallelogram")
    check(vec(E, G) == vec(A, Fp), "EG = AF")
    J = mid(E, Fp)
    check(J == mid(A, G), "J midpoint of [AG]")
    check(vec(A, J) == mul(F(1, 3), vec(A, I)), "AJ = (1/3) AI")
    check(vec(A, G) == mul(F(2, 3), vec(A, I)), "AG = (2/3) AI")
    # Q4
    P = pt(A, mul(2, AB))
    check(mid(A, P) == B, "P symmetric of A wrt B")
    Q = pt(A, mul(F(2, 3), AC))
    PI, PQ = vec(P, I), vec(P, Q)
    check(PI == add(mul(F(-3, 2), AB), mul(F(1, 2), AC)), "PI = -3/2 AB + 1/2 AC")
    check(PQ == add(mul(-2, AB), mul(F(2, 3), AC)), "PQ = -2 AB + 2/3 AC")
    check(PQ == mul(F(4, 3), PI), "PQ = (4/3) PI")
    check(Fp == mid(A, Q), "F midpoint of [AQ] (remark)")
    # Q5 : coordinates in (A, AB, AC)
    claimed = {"B": (1, 0), "C": (0, 1), "I": (F(1, 2), F(1, 2)), "G": (F(1, 3), F(1, 3)),
               "E": (F(1, 3), 0), "F": (0, F(1, 3)), "P": (2, 0), "Q": (0, F(2, 3))}
    real = {"B": B, "C": C, "I": I, "G": G, "E": E, "F": Fp, "P": P, "Q": Q}
    for k in claimed:
        check(coords(real[k], A, AB, AC) == claimed[k], "coordinates of " + k)
    c = {k: claimed[k] for k in claimed}
    EF_ = vec(c["E"], c["F"]); BC_ = vec(c["B"], c["C"])
    check(EF_ == (F(-1, 3), F(1, 3)) and BC_ == (-1, 1) and det(EF_, BC_) == 0, "det(EF, BC) = 0 in the repere")
    PI_ = vec(c["P"], c["I"]); PQ_ = vec(c["P"], c["Q"])
    check(PI_ == (F(-3, 2), F(1, 2)) and PQ_ == (-2, F(2, 3)), "PI, PQ components")
    check(F(-3, 2) * F(2, 3) == -1 and (-2) * F(1, 2) == -1 and det(PI_, PQ_) == 0, "det(PI, PQ) = -1 + 1 = 0")

# ---------- Ex2 : A(-1, 2), B(3, 4), C(5, 0), orthonormal frame
A, B, C = (F(-1), F(2)), (F(3), F(4)), (F(5), F(0))
AB, BC, AC = vec(A, B), vec(B, C), vec(A, C)
check(AB == (4, 2) and BC == (2, -4) and AC == (6, -2), "components AB, BC, AC")
check(det(AB, AC) == 4 * (-2) - 6 * 2 == -20, "det(AB, AC) = -20")
check(n2(AB) == 20 and n2(BC) == 20 and n2(AC) == 40, "AB^2 = BC^2 = 20, AC^2 = 40")
check(4 * 2 + 2 * (-4) == 0 and ortho(AB, BC), "AB orthogonal to BC")
check(n2(AB) + n2(BC) == n2(AC), "Pythagore")
check(20 == 4 * 5 and 40 == 4 * 10, "sqrt20 = 2sqrt5, sqrt40 = 2sqrt10")
D = pt(A, BC)
check(D == (1, -2), "D(1, -2)")
check(vec(A, B) == vec(D, C), "ABCD parallelogram (AB = DC)")
check(ortho(AB, BC) and n2(AB) == n2(BC), "square: right angle and equal consecutive sides")
check(ortho(vec(A, C), vec(B, D)) and n2(vec(A, C)) == n2(vec(B, D)), "square: diagonals perpendicular and equal")
Om = mid(A, C)
check(Om == (2, 1) and mid(B, D) == Om, "Omega(2, 1) midpoint of both diagonals")
check(all(n2(vec(Om, X)) == 10 for X in (A, B, C, D)), "Omega A = Omega B = Omega C = Omega D = sqrt10")
check(vec(Om, A) == (-3, 1) and vec(Om, B) == (1, 3) and vec(Om, C) == (3, -1) and vec(Om, D) == (-1, -3), "OmegaX components")
check(4 * 10 == n2(AC), "radius = AC/2")
I, J = mid(A, B), mid(B, C)
check(I == (1, 3) and J == (4, 2), "I(1, 3), J(4, 2)")
AJ, DI = vec(A, J), vec(D, I)
check(AJ == (5, 0) and DI == (0, 5), "AJ(5, 0), DI(0, 5)")
check(ortho(AJ, DI) and n2(AJ) == n2(DI) == 25, "(AJ) perp (DI), AJ = DI = 5")
check(det(DI, AC) == 0 * (-2) - 6 * 5 == -30, "det(DI, AC) = -30")
# K = A + t AC on (DI): det(DK, DI) = 5(6t - 2) is affine in t
def K_of(t): return pt(A, mul(t, AC))
def g(t): return det(vec(D, K_of(t)), DI)
for t in [F(k, 7) for k in range(-20, 21)]:
    check(K_of(t) == (-1 + 6 * t, 2 - 2 * t), "K(-1 + 6t, 2 - 2t)")
    check(vec(D, K_of(t)) == (-2 + 6 * t, 4 - 2 * t), "DK(-2 + 6t, 4 - 2t)")
    check(g(t) == 5 * (6 * t - 2), "det(DK, DI) = 5(6t - 2)")
check(g(F(1, 3)) == 0 and g(F(0)) != 0 and (g(F(1)) - g(F(0))) != 0, "unique root t = 1/3")
K = K_of(F(1, 3))
check(K == (1, F(4, 3)), "K(1, 4/3)")
check(det(vec(D, K), DI) == 0 and det(vec(A, K), AC) == 0, "K on (DI) and on (AC)")
check(D[0] == I[0] == K[0] == 1, "(DI) has constant abscissa 1")
check(vec(K, A) == (-2, F(2, 3)) and vec(K, B) == (2, F(8, 3)) and vec(K, D) == (0, F(-10, 3)), "KA, KB, KD")
check(add(vec(K, A), vec(K, B), vec(K, D)) == Z, "K centre de gravite of ABD")
check(mid(B, D) == Om and det(vec(A, Om), AC) == 0, "(AC) = (A Omega) is the median from A in ABD")
check(mid(A, B) == I, "(DI) is the median from D in ABD")
check(vec(A, K) == mul(F(2, 3), vec(A, Om)) and vec(A, K) == mul(F(1, 3), AC), "AK = 2/3 A Omega = 1/3 AC")

# ---------- Ex3 (A5) : base, A(1,2), B(4,3), C(2,5)
A, B, C = (1, 2), (4, 3), (2, 5)
AB, AC = vec(A, B), vec(A, C)
check(AB == (3, 1) and AC == (1, 3), "1a components")
check(det(AB, AC) == 8, "1b det = 8, base")
D = pt(C, AB)
check(D == (5, 6) and vec(A, B) == vec(C, D) and mid(A, D) == mid(B, C) == (3, 4), "1c D(5, 6)")
check(coords(pt(A, (5, 7)), A, AB, AC) == (1, 2) and add(AB, mul(2, AC)) == (5, 7), "2 w = AB + 2AC")
check(n2(AB) == 10 == n2(AC), "3a AB = AC = sqrt10")
check(AB[0] * AC[0] + AB[1] * AC[1] == 6, "3a not right in A")
I = mid(B, C)
check(I == (3, 4) and vec(A, I) == (2, 2) and vec(B, C) == (-2, 2) and ortho(vec(A, I), vec(B, C)), "3b AI orthogonal to BC")
ms = [F(k, 10) for k in range(-100, 101)]
check([m for m in ms if det((m, 2), (3, m - 1)) == 0] == [-2, 3], "4a m = -2 or 3")
check(all(det((m, 2), (3, m - 1)) == m * m - m - 6 for m in ms), "4a det = m^2 - m - 6")
check(mul(F(-3, 2), (-2, 2)) == (3, -3), "4a m = -2: v = -3/2 u")
check([m for m in ms if ortho((m, 2), (3, m - 1))] == [F(2, 5)], "4b m = 2/5")

print(f"all {ok} checks passed")

===== FILE: docs/content/other-ai-test/batch3_sources/routes.js (rows of 2s-t1-ch05-3) =====
[
 {
  "q": "1a",
  "focus": "Subtract the coordinates of A in both vectors.",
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
      "id": "A",
      "at": [
       1,
       2
      ]
     },
     {
      "id": "B",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "C",
      "at": [
       2,
       5
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "C"
    ],
    "values": [
     {
      "ref": "vec(AB)",
      "goal": "(3;1)"
     },
     {
      "ref": "vec(AC)",
      "goal": "(1;3)"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "vec(AB)=(4-1;3-2)=(3;1)"
   ],
   [
    "coords2",
    "vec(AC)=(2-1;5-2)=(1;3)"
   ]
  ],
  "incorrect": "vec(AB)=(-3;-1)"
 },
 {
  "q": "1b",
  "focus": "Conclude that the vectors form a basis and the points are not collinear.",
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
      "id": "A",
      "at": [
       1,
       2
      ]
     },
     {
      "id": "B",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "C",
      "at": [
       2,
       5
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "C"
    ],
    "values": [
     {
      "ref": "det(vec(AB),vec(AC))",
      "goal": "8"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "det(vec(AB),vec(AC))=3*3-1*1=8"
   ]
  ],
  "incorrect": "det(vec(AB),vec(AC))=10"
 },
 {
  "q": "1c",
  "focus": "Use CD = AB as vectors. Keep D hidden until the answer.",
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
      "id": "A",
      "at": [
       1,
       2
      ]
     },
     {
      "id": "B",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "C",
      "at": [
       2,
       5
      ]
     },
     {
      "id": "D",
      "translate": {
       "of": "C",
       "by": [
        "A",
        "B"
       ]
      }
     }
    ],
    "points": [
     "A",
     "B",
     "C",
     "D"
    ],
    "values": [
     {
      "ref": "D",
      "goal": "(5;6)"
     }
    ],
    "claims": [
     {
      "claim": "ABDC parallélogramme"
     }
    ],
    "reasons": [
     {
      "card": "gl.vecteurs-egaux-parallelogramme",
      "bind": {
       "A": "A",
       "B": "B",
       "C": "D",
       "D": "C"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "D(5;6)"
   ],
   [
    "claim",
    "ABDC parallélogramme"
   ]
  ],
  "incorrect": "D(4;4)"
 },
 {
  "q": "2",
  "focus": "Select the two component equations. Solve and read the coefficients in the new basis.",
  "plan": [
   "method",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "sys_solve",
   "args": {
    "equations": [
     "3x+y=5",
     "x+3y=7"
    ],
    "expect": [
     "1",
     "2"
    ]
   }
  },
  "examples": [
   [
    "solve",
    "S={(1;2)}"
   ]
  ],
  "incorrect": "S={(2;1)}"
 },
 {
  "q": "3a",
  "focus": "Compare the lengths at the common vertex.",
  "plan": [
   "idea",
   "coords",
   "coords2",
   "claim",
   "conclude"
  ],
  "graph": {
   "template": "repere_values",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       1,
       2
      ]
     },
     {
      "id": "B",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "C",
      "at": [
       2,
       5
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "C"
    ],
    "values": [
     {
      "ref": "AB",
      "goal": "sqrt(10)"
     },
     {
      "ref": "AC",
      "goal": "sqrt(10)"
     }
    ],
    "claims": [
     {
      "claim": "ABC isocèle en A"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "AB=sqrt(3^2+1^2)=sqrt(10)"
   ],
   [
    "coords2",
    "AC=sqrt(1^2+3^2)=sqrt(10)"
   ],
   [
    "claim",
    "ABC isocèle en A"
   ]
  ],
  "incorrect": "AB=10"
 },
 {
  "q": "3b",
  "focus": "Check 2(−2) + 2(2) = 0 using coordinates in the orthonormal frame.",
  "plan": [
   "idea",
   "coords",
   "coords2",
   "coords3",
   "claim"
  ],
  "graph": {
   "template": "repere_values",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       1,
       2
      ]
     },
     {
      "id": "B",
      "at": [
       4,
       3
      ]
     },
     {
      "id": "C",
      "at": [
       2,
       5
      ]
     },
     {
      "id": "I",
      "mid": [
       "B",
       "C"
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "C",
     "I"
    ],
    "values": [
     {
      "ref": "I",
      "goal": "(3;4)"
     },
     {
      "ref": "vec(AI)",
      "goal": "(2;2)"
     },
     {
      "ref": "vec(BC)",
      "goal": "(-2;2)"
     }
    ],
    "claims": [
     {
      "claim": "(AI) ⟂ (BC)"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "I(3;4)"
   ],
   [
    "coords2",
    "vec(AI)=(2;2)"
   ],
   [
    "coords3",
    "vec(BC)=(-2;2)"
   ],
   [
    "claim",
    "(AI) ⟂ (BC)"
   ]
  ],
  "incorrect": "I(6;8)"
 },
 {
  "q": "4a",
  "focus": "Use the determinant for collinearity. Retain both roots.",
  "plan": [
   "rewrite",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "fn_equiv",
   "args": {
    "variable": "m",
    "start": "m(m-1)-2*3=0",
    "goals": [
     "S={-2;3}"
    ],
    "set": true,
    "on": {
     "from": "-inf",
     "to": "inf",
     "fromOpen": true,
     "toOpen": true
    }
   }
  },
  "examples": [
   [
    "solve",
    "m^2-m-6=0⇔(m-3)(m+2)=0⇔S={-2;3}"
   ]
  ],
  "incorrect": "S={3}"
 },
 {
  "q": "4b",
  "focus": "Use the coordinate condition for orthogonality and verify the fraction.",
  "plan": [
   "rewrite",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "fn_equiv",
   "args": {
    "variable": "m",
    "start": "3m+2(m-1)=0",
    "goals": [
     "m=2/5"
    ],
    "on": {
     "from": "-inf",
     "to": "inf",
     "fromOpen": true,
     "toOpen": true
    }
   }
  },
  "examples": [
   [
    "solve",
    "3m+2(m-1)=0⇔5m-2=0⇔m=2/5"
   ]
  ],
  "incorrect": "m=-2/5"
 }
]

