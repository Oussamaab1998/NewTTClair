# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/1s/CH04_VECTEURS_TRANSLATIONS.md (chapter header) =====
# 1ère année — Chapitre 4 : Vecteurs et translations

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (nouveau en A5, remplace le problème du pont, une histoire absente des devoirs) ; exercice 3 = hard (nouveau : deux translations dans un parallélogramme, image d'un cercle, centre de gravité).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 4 ; devoirs DC3-17a, DC3-17b, SG 412, DC4-15a, DC4-16a, DC4-17b, DC5-13a, SG 384 (identifiants de ce fichier).
- Programme officiel (septembre 2005), 1ère année, p. 10–11, « Activités géométriques » : transformations du plan, dont la translation ; construire l'image d'un point par une translation ; reconnaître l'image d'une figure par une translation ; résoudre des problèmes d'alignement, de construction et de lieux géométriques. P. 14 : longueurs, périmètres.
- Manuel CNP, chapitre 4 (p. 51–68) : définition, vec(AB) = vec(CD) si et seulement si [AD] et [BC] ont le même milieu ; vec(AB) = vec(CD) ⟺ vec(AC) = vec(BD) ; si A, B et C ne sont pas alignés, vec(AB) = vec(CD) ⟺ ABDC est un parallélogramme ; si vec(AB) = vec(CD) alors AB = CD ; pour A, B, C distincts, vec(AB) = vec(BC) ⟺ B est le milieu de [AC]. Le point M' est l'image du point M par la translation de vecteur vec(AB) si vec(MM') = vec(AB) ; l'image de A est B, l'image de B est le symétrique de A par rapport à B. La translation conserve les distances ; l'image d'une droite est une droite qui lui est parallèle ; l'image d'un segment est un segment qui lui est isométrique. Admis : l'image d'un cercle est le cercle de même rayon dont le centre est l'image du centre ; un polygone et son image sont superposables (même périmètre, même aire, angles homologues égaux).
- Outils autorisés : ce chapitre, les chapitres 1 à 3 (angles, théorème de Thalès, Pythagore) et les acquis du collège (parallélogramme, symétrie centrale, inégalité triangulaire : pour tous points A, B, M, MA + MB ≥ AB, avec égalité si et seulement si M appartient au segment [AB]). Centre de gravité situé aux deux tiers de chaque médiane à partir du sommet (collège). Si vec(AB) = vec(CD), alors vec(BA) = vec(DC) (même critère du milieu commun). Pas de somme de vecteurs ni de relation de Chasles (chapitre 5), pas de coordonnées (chapitre 6) : les figures sont décrites en mots.
- Notation : vec(AB) est le vecteur AB et AB la distance ; « F est le symétrique de C par rapport à B » signifie que B est le milieu de [CF]. Unité : le centimètre. « I = A*C » signifie que I est le milieu du segment [AC] (notation des devoirs de 1ère année).
- Toutes les affirmations des corrigés sont vérifiées par `check_ch04.py` (chaque figure est placée dans un repère à l'intérieur du script ; calcul exact en fractions).

---

===== FILE: docs/exercises/1s/CH04_VECTEURS_TRANSLATIONS.md#Exercice 2 =====
## Exercice 2 — Parallélogramme et translation

ABC est un triangle. On note I = A*C et t la translation de vecteur vec(BC).

1. Construire le point D tel que vec(AD) = vec(BC). Quelle est la nature du quadrilatère ABCD ? Justifier.
2. Montrer que I = B*D.
3. Construire le point E tel que C = B*E.
   a) Montrer que vec(CE) = vec(AD).
   b) En déduire que ADEC est un parallélogramme, puis que vec(AC) = vec(DE).
4. a) Déterminer les images par t des points B, A et C.
   b) En déduire l'image du triangle ABC par t, puis justifier que DE = AC.

### Corrigé

**1.** Les points A, B et C ne sont pas alignés et vec(AD) = vec(BC) : le quadrilatère ABCD est un parallélogramme (vec(AD) = vec(BC) signifie que [AC] et [DB] ont le même milieu).

**2.** Les diagonales [AC] et [BD] du parallélogramme ABCD ont le même milieu. Ce milieu est I, puisque I = A*C. Donc I = B*D.

**3. a)** C = B*E, donc vec(BC) = vec(CE). Par définition de D, vec(AD) = vec(BC). Donc vec(CE) = vec(AD).

**b)** vec(AD) = vec(CE) et les points A, D, C ne sont pas alignés (D n'est pas sur (AC), car ABCD est un vrai parallélogramme) : le quadrilatère ADEC est un parallélogramme.
Dans le parallélogramme ADEC, les côtés opposés [AC] et [DE] donnent vec(AC) = vec(DE).

**4. a)**
- vec(BC) = vec(BC) : t(B) = C.
- vec(AD) = vec(BC) : t(A) = D.
- vec(CE) = vec(BC) (question 3. a)) : t(C) = E.

**b)** L'image du triangle ABC par t est le triangle DCE (image de A, de B, de C dans cet ordre).
La translation conserve les distances : l'image du segment [AC] est le segment [DE], donc DE = AC (ce que confirme aussi vec(AC) = vec(DE)).

---

===== FILE: docs/exercises/1s/check_ch04.py =====
"""Checks every claim in the exercises of chapter 4 (1ere annee, vecteurs et translations).

Each figure is placed in a coordinate system inside this script (the exercises
themselves use no coordinates). Exact arithmetic with fractions; points of the
form (x, s) stand for (x, s*sqrt(7)) when sqrt(7) is needed."""
from fractions import Fraction as F
import math, random

random.seed(4)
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
def sym(I, M): return (2 * I[0] - M[0], 2 * I[1] - M[1])  # symetrique de M par rapport a I
def aligned(P, Q, R): return det(vec(P, Q), vec(P, R)) == 0
def rnd(): return F(random.randint(-30, 30), random.randint(1, 7))
def rpt(): return (rnd(), rnd())
def same_vector(A, B, C, D):
    """Textbook definition: vec(AB) = vec(CD) iff [AD] and [BC] have the same midpoint."""
    return mid(A, D) == mid(B, C)
def parallelogram(P, Q, R, S):
    """PQRS is a (non flat) parallelogram: diagonals [PR], [QS] same midpoint, P, Q, R not aligned."""
    return mid(P, R) == mid(Q, S) and not aligned(P, Q, R)
def exact_len(n):
    """Exact square root of a rational perfect square (fails otherwise)."""
    n = F(n)
    a, b = math.isqrt(n.numerator), math.isqrt(n.denominator)
    if a * a != n.numerator or b * b != n.denominator:
        raise SystemExit("FAIL: not a perfect square: %s" % n)
    return F(a, b)
def circle_points(I, r, n=40):
    """Rational points of the circle of centre I and rational radius r."""
    pts = []
    for k in range(-n, n + 1):
        t = F(k, 7)
        pts.append((I[0] + r * (1 - t * t) / (1 + t * t), I[1] + r * 2 * t / (1 + t * t)))
    pts.append((I[0] - r, I[1]))
    return pts

# ======================= Exercice 1 : triangle ABC, t = translation de vecteur vec(AB)
done = 0
while done < 200:
    A, B, C = rpt(), rpt(), rpt()
    if aligned(A, B, C):
        continue
    done += 1
    u = vec(A, B)
    t = lambda M: add(M, u)
    I = mid(A, B)
    # 1. a) t(A) = B ; D = t(C), E = t(B)
    check(t(A) == B, "t(A) = B")
    D, E = t(C), t(B)
    # 1. b) ABDC parallelogramme ; B milieu de [AE]
    check(vec(C, D) == vec(A, B) and same_vector(A, B, C, D), "vec(CD) = vec(AB)")
    check(parallelogram(A, B, D, C), "ABDC parallelogramme")
    check(mid(A, E) == B, "B milieu de [AE]")
    # 2. a) vec(AC) = vec(BD) ; vec(BC) = vec(ED)   b) BCDE parallelogramme
    check(vec(A, C) == vec(B, D) and same_vector(A, C, B, D), "vec(AC) = vec(BD)")
    check(vec(B, E) == vec(C, D), "vec(BE) = vec(CD)")
    check(vec(B, C) == vec(E, D) and same_vector(B, C, E, D), "vec(BC) = vec(ED)")
    check(parallelogram(B, C, D, E), "BCDE parallelogramme")
    check(not aligned(B, C, E), "B, C, E non alignes")
    # 3. a) image du triangle ABC : BED, longueurs conservees
    check((t(A), t(B), t(C)) == (B, E, D), "t(ABC) = BED")
    check(d2(B, D) == d2(A, C) and d2(D, E) == d2(B, C) and d2(B, E) == d2(A, B), "BD = AC, DE = BC, BE = AB")
    # 3. b) images des droites (AB), (AC), (BC)
    for _ in range(5):
        k = rnd()
        M = add(A, mul(k, vec(A, B)))       # point de (AB)
        check(aligned(A, B, t(M)), "t((AB)) = (AB)")
        M = add(A, mul(k, vec(A, C)))       # point de (AC)
        check(aligned(B, D, t(M)), "t((AC)) = (BD)")
        M = add(B, mul(k, vec(B, C)))       # point de (BC)
        check(aligned(E, D, t(M)), "t((BC)) = (ED)")
    check(det(vec(A, C), vec(B, D)) == 0 and not aligned(A, C, B), "(BD) parallele a (AC), distincte")
    check(det(vec(B, C), vec(E, D)) == 0 and not aligned(B, C, E), "(ED) parallele a (BC), distincte")
    # 4. F symetrique de C par rapport a B
    Fp = sym(B, C)
    check(mid(C, Fp) == B, "B milieu de [CF]")
    check(parallelogram(A, C, E, Fp), "ACEF parallelogramme (diagonales [AE], [CF] de meme milieu B)")
    check(vec(A, C) == vec(Fp, E), "vec(AC) = vec(FE)")
    check(vec(B, D) == vec(Fp, E), "vec(BD) = vec(FE)")
    check(mid(B, E) == mid(D, Fp), "[BE] et [DF] ont le meme milieu")
    # 5. a) I' = t(I) milieu de [BE] et de [DF]
    Ip = t(I)
    check(Ip == mid(B, E) and Ip == mid(D, Fp), "I' milieu de [BE] et de [DF]")
    check(d2(B, Ip) == d2(A, I) and d2(Ip, E) == d2(I, B), "BI' = AI et I'E = IB")
    # 5. b) image du cercle de diametre [AB] : centre I', meme rayon ; seul point commun B
    r2 = d2(A, B) / 4
    check(d2(I, Ip) == d2(A, B), "II' = AB = 2r")
    check(d2(Ip, B) == r2 and d2(I, B) == r2 and d2(Ip, E) == r2, "B sur les deux cercles, E sur le cercle image")
    check(mid(I, Ip) == B, "B milieu de [II']")

# cercle : points rationnels, avec AB rationnel (A, B choisis sur une droite horizontale)
for _ in range(30):
    A = rpt(); B = (A[0] + abs(rnd()) + 1, A[1])
    u = vec(A, B); I = mid(A, B); Ip = add(I, u); r = (B[0] - A[0]) / 2
    pts = circle_points(I, r)
    for M in pts:
        check(d2(I, M) == r * r, "point sur (Gamma)")
        check(d2(Ip, add(M, u)) == r * r, "image sur (Gamma')")
        check((d2(Ip, M) == r * r) == (M == B), "seul point commun : B")

# Donnees numeriques : AB = 6, AC = 4, BC = 5. A(0,0), B(6,0), C(9/4, 5 sqrt7 / 4).
# Point (x, s) represente (x, s*sqrt(7)).
def d2s(P, Q): return (Q[0] - P[0]) ** 2 + 7 * (Q[1] - P[1]) ** 2
A, B, C = (F(0), F(0)), (F(6), F(0)), (F(9, 4), F(5, 4))
check(d2s(A, B) == 36 and d2s(A, C) == 16 and d2s(B, C) == 25, "AB = 6, AC = 4, BC = 5")
check(C[1] != 0, "ABC non aplati")
u = vec(A, B)
D, E, I = add(C, u), add(B, u), mid(A, B)
Fp = sym(B, C); Ip = add(I, u)
check(d2s(B, D) == 16 and d2s(D, E) == 25 and d2s(B, E) == 36, "BD = 4, DE = 5, BE = 6")
lens = lambda *pts: sum(exact_len(d2s(pts[i], pts[(i + 1) % len(pts)])) for i in range(len(pts)))
check(lens(B, E, D) == 15 and lens(B, E, D) == lens(A, B, C), "perimetre BED = 15 = perimetre ABC")
check(d2s(C, D) == 36 and lens(B, C, D, E) == 22, "BCDE : BC = 5, CD = 6, perimetre 22")
check(d2s(A, I) == 9 and d2s(Ip, B) == 9 and d2s(I, Ip) == 36, "rayon 3, II' = 6")
check(d2s(A, E) == 144, "AE = 12")

# ======================= Exercice 2 : parallelogramme et translation (A5 : remplace le probleme du pont)
def tr(u, M): return add(M, u)
for _ in range(300):
    A, B, C = rpt(), rpt(), rpt()
    if aligned(A, B, C):
        continue
    I = mid(A, C)
    D = add(A, vec(B, C))
    check(parallelogram(A, B, C, D) and same_vector(A, D, B, C), "ex2 1: ABCD parallelogramme")
    check(mid(B, D) == I, "ex2 2: I = B*D")
    E = add(C, vec(B, C))
    check(mid(B, E) == C and vec(C, E) == vec(A, D), "ex2 3a: C = B*E, vec(CE) = vec(AD)")
    check(not aligned(A, D, C) and parallelogram(A, D, E, C) and vec(A, C) == vec(D, E), "ex2 3b: ADEC parallelogramme, vec(AC) = vec(DE)")
    u = vec(B, C)
    check(tr(u, B) == C and tr(u, A) == D and tr(u, C) == E, "ex2 4a: t(B) = C, t(A) = D, t(C) = E")
    check(d2(D, E) == d2(A, C) and d2(D, C) == d2(A, B) and d2(C, E) == d2(B, C), "ex2 4b: DCE image de ABC, DE = AC")

# ======================= Exercice 3 : deux translations dans un parallelogramme
for _ in range(300):
    A, B, D = rpt(), rpt(), rpt()
    if aligned(A, B, D):
        continue
    C = add(B, vec(A, D)); O = mid(A, C)
    check(parallelogram(A, B, C, D) and O == mid(B, D), "ex3: ABCD parallelogramme de centre O")
    E = tr(vec(A, B), B); Fp = tr(vec(A, D), D)
    check(mid(A, E) == B and mid(A, Fp) == D, "ex3 1b: B = A*E, D = A*F")
    check(vec(B, E) == vec(D, C) and not aligned(B, E, D) and parallelogram(B, E, C, D), "ex3 2a: BECD parallelogramme")
    check(vec(D, Fp) == vec(B, C) and not aligned(D, Fp, B) and parallelogram(D, Fp, C, B), "ex3 2b: DFCB parallelogramme")
    check(vec(E, C) == vec(B, D) == vec(C, Fp) and mid(E, Fp) == C, "ex3 2c: vec(EC) = vec(CF), C = E*F")
    check(d2(O, C) == d2(O, A), "ex3 3a: C sur (Gamma)")
    O1 = tr(vec(A, B), O)
    check(tr(vec(A, B), A) == B and d2(O1, B) == d2(O, A), "ex3 3b: B sur (Gamma')")
    check(tr(vec(A, B), D) == C and tr(vec(A, B), B) == E and O1 == mid(E, C), "ex3 3c: O' = E*C")
    G = ((A[0] + E[0] + Fp[0]) / 3, (A[1] + E[1] + Fp[1]) / 3)
    check(aligned(A, C, G) and vec(A, G) == mul(F(2, 3), vec(A, C)), "ex3 4a: G sur [AC], AG = 2/3 AC")
    check(vec(C, G) == mul(F(2, 3), vec(C, O)), "ex3 4b: CG = 2/3 CO")
    check(G == ((B[0] + C[0] + D[0]) / 3, (B[1] + C[1] + D[1]) / 3), "ex3 4c: G centre de gravite de BCD")

print(f"all {ok} checks passed")

===== FILE: docs/content/other-ai-test/batch4_sources/routes.js (rows of 1s-transl-2) =====
[
 {
  "q": "1",
  "focus": "Guide the construction on paper. Copy the direction, sense and length of BC from A. Use the given vector equality and non-alignment to identify the quadrilateral.",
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
      "id": "A",
      "at": [
       6,
       4
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       2,
       0
      ],
      "free": true
     },
     {
      "id": "I",
      "mid": [
       "A",
       "C"
      ]
     },
     {
      "id": "D",
      "translate": {
       "of": "A",
       "by": [
        "B",
        "C"
       ]
      }
     }
    ],
    "claims": [
     {
      "claim": "ABCD parallélogramme"
     }
    ],
    "reasons": [
     {
      "card": "gl.vecteurs-egaux-parallelogramme",
      "bind": {
       "A": "A",
       "B": "D",
       "C": "C",
       "D": "B"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "claim",
    "ABCD parallélogramme"
   ]
  ],
  "incorrect": "ABDC parallélogramme",
  "wrongExamples": [
   [
    "claim",
    "ABDC parallélogramme"
   ]
  ]
 },
 {
  "q": "2",
  "focus": "Use the common midpoint of the diagonals. Identify I on AC first.",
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
      "id": "A",
      "at": [
       6,
       4
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       2,
       0
      ],
      "free": true
     },
     {
      "id": "I",
      "mid": [
       "A",
       "C"
      ]
     },
     {
      "id": "D",
      "translate": {
       "of": "A",
       "by": [
        "B",
        "C"
       ]
      }
     }
    ],
    "claims": [
     {
      "claim": "I = B*D"
     }
    ],
    "reasons": []
   }
  },
  "examples": [
   [
    "claim",
    "I = B*D"
   ]
  ],
  "incorrect": "I = A*B",
  "wrongExamples": [
   [
    "claim",
    "I = A*B"
   ]
  ]
 },
 {
  "q": "3",
  "focus": "Continue beyond C by one more BC. C must be the midpoint of BE.",
  "plan": [
   "look",
   "place1",
   "conclude"
  ],
  "graph": {
   "template": "geo_place",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       6,
       4
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       2,
       0
      ],
      "free": true
     },
     {
      "id": "I",
      "mid": [
       "A",
       "C"
      ]
     },
     {
      "id": "D",
      "translate": {
       "of": "A",
       "by": [
        "B",
        "C"
       ]
      }
     },
     {
      "id": "E",
      "translate": {
       "of": "C",
       "by": [
        "B",
        "C"
       ]
      },
      "hidden": true
     }
    ],
    "objects": [
     {
      "polygon": [
       "A",
       "B",
       "C",
       "D"
      ]
     },
     {
      "line": [
       "B",
       "C"
      ]
     }
    ],
    "place": [
     {
      "points": [
       {
        "id": "E",
        "on": {
         "line": [
          "B",
          "C"
         ]
        }
       }
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "place1",
    "E[(BC)]24/12"
   ]
  ],
  "incorrect": "E[(BC)]6/12",
  "wrongExamples": [
   [
    "place1",
    "E[(BC)]6/12"
   ]
  ]
 },
 {
  "q": "3a",
  "focus": "Use C as midpoint of BE before reusing the construction of D.",
  "plan": [
   "idea",
   "vector",
   "conclude"
  ],
  "graph": {
   "template": "vec_lines",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       6,
       4
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       2,
       0
      ],
      "free": true
     },
     {
      "id": "I",
      "mid": [
       "A",
       "C"
      ]
     },
     {
      "id": "D",
      "translate": {
       "of": "A",
       "by": [
        "B",
        "C"
       ]
      }
     },
     {
      "id": "E",
      "translate": {
       "of": "C",
       "by": [
        "B",
        "C"
       ]
      }
     }
    ],
    "vectors": [
     {
      "ref": "vec(CE)",
      "goal": "vec(AD)",
      "given": true
     }
    ],
    "reasons": []
   }
  },
  "examples": [
   [
    "vector",
    "vec(CE)=vec(BC)=vec(AD)"
   ]
  ],
  "incorrect": "vec(CE)=vec(DA)",
  "wrongExamples": [
   [
    "vector",
    "vec(CE)=vec(DA)"
   ]
  ]
 },
 {
  "q": "3b",
  "focus": "First select ADEC in cyclic order and justify it by AD = CE as vectors. Then identify the matching directed sides.",
  "plan": [
   "idea",
   "vector",
   "conclude"
  ],
  "graph": {
   "template": "vec_lines",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       6,
       4
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       2,
       0
      ],
      "free": true
     },
     {
      "id": "I",
      "mid": [
       "A",
       "C"
      ]
     },
     {
      "id": "D",
      "translate": {
       "of": "A",
       "by": [
        "B",
        "C"
       ]
      }
     },
     {
      "id": "E",
      "translate": {
       "of": "C",
       "by": [
        "B",
        "C"
       ]
      }
     }
    ],
    "vectors": [
     {
      "ref": "vec(AC)",
      "goal": "vec(DE)",
      "given": false
     }
    ],
    "reasons": [
     {
      "card": "gl.vecteurs-egaux-parallelogramme",
      "bind": {
       "A": "A",
       "B": "D",
       "C": "E",
       "D": "C"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "vector",
    "vec(AC)=vec(DE)"
   ]
  ],
  "incorrect": "vec(AC)=vec(ED)",
  "wrongExamples": [
   [
    "vector",
    "vec(AC)=vec(ED)"
   ]
  ]
 },
 {
  "q": "4a",
  "focus": "Select C as the image of B first. Verify A maps to D and C maps to E. Give the three images in the order asked.",
  "plan": [
   "idea",
   "vector",
   "vector2",
   "conclude"
  ],
  "graph": {
   "template": "vec_lines",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       6,
       4
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       2,
       0
      ],
      "free": true
     },
     {
      "id": "I",
      "mid": [
       "A",
       "C"
      ]
     },
     {
      "id": "D",
      "translate": {
       "of": "A",
       "by": [
        "B",
        "C"
       ]
      }
     },
     {
      "id": "E",
      "translate": {
       "of": "C",
       "by": [
        "B",
        "C"
       ]
      }
     }
    ],
    "vectors": [
     {
      "ref": "vec(AD)",
      "goal": "vec(BC)",
      "given": false
     },
     {
      "ref": "vec(CE)",
      "goal": "vec(BC)",
      "given": false
     }
    ],
    "reasons": []
   }
  },
  "examples": [
   [
    "vector",
    "vec(AD)=vec(BC)"
   ],
   [
    "vector2",
    "vec(CE)=vec(BC)"
   ]
  ],
  "incorrect": "vec(AD)=vec(CB)",
  "wrongExamples": [
   [
    "vector",
    "vec(AD)=vec(CB)"
   ],
   [
    "vector2",
    "vec(CE)=vec(CB)"
   ]
  ]
 },
 {
  "q": "4b",
  "focus": "Track A, B, C in that order to get triangle DCE. Apply preservation of distances to AC and its image.",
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
      "id": "A",
      "at": [
       6,
       4
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       2,
       0
      ],
      "free": true
     },
     {
      "id": "I",
      "mid": [
       "A",
       "C"
      ]
     },
     {
      "id": "D",
      "translate": {
       "of": "A",
       "by": [
        "B",
        "C"
       ]
      }
     },
     {
      "id": "E",
      "translate": {
       "of": "C",
       "by": [
        "B",
        "C"
       ]
      }
     }
    ],
    "claims": [
     {
      "claim": "DE = AC"
     }
    ],
    "reasons": []
   }
  },
  "examples": [
   [
    "claim",
    "DE = AC"
   ]
  ],
  "incorrect": "DE = BC",
  "wrongExamples": [
   [
    "claim",
    "DE = BC"
   ]
  ]
 }
]

