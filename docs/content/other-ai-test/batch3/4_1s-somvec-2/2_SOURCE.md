# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/1s/CH05_SOMME_VECTEURS_COLINEAIRES.md (chapter header) =====
# 1ère année — Chapitre 5 : Somme de deux vecteurs - Vecteurs colinéaires

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (nouveau en A5, remplace la traversée en barque, une histoire absente des devoirs) ; exercice 3 = hard (nouveau : point défini par 3 vec(MA) − vec(MB) − vec(MC) = 0, alignement).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 5 ; devoirs DC3-16b, DC3-17a, SG 412, DC4-15a, DC4-16b, DC4-17c, DS2-16a, SG 415 (identifiants de ce fichier).
- Programme officiel (septembre 2005), 1ère année, p. 10–11, « Activités géométriques » : vecteurs, somme de deux vecteurs, opposé d'un vecteur, produit d'un vecteur par un réel ; montrer que trois points sont alignés, qu'un point est le milieu d'un segment, que deux droites sont parallèles, qu'un quadrilatère est un parallélogramme ; déterminer le centre de gravité d'un triangle. P. 14 : temps, grandeurs composées, rapports trigonométriques dans un triangle rectangle.
- Manuel CNP, chapitre 5 (p. 69–80) : relation de Chasles vec(AB) + vec(BC) = vec(AC) ; règle du parallélogramme (pour A, B, C, D non alignés, ABDC est un parallélogramme ⟺ vec(AB) + vec(AC) = vec(AD)) ; vec(AB) + vec(BA) = 0 ; I est le milieu de [AB] ⟺ vec(IA) + vec(IB) = 0 ⟺ vec(AB) = 2 vec(AI) ; produit α vec(AB) défini par l'abscisse dans le repère (A, B) ; vecteurs colinéaires, de même sens (réel positif) ou de sens contraires (réel négatif) ; si vec(CD) = α vec(AB), avec α non nul, les droites (AB) et (CD) sont parallèles et CD = |α| × AB (la valeur absolue est illisible dans l'extraction du manuel). En situation : vec(MA) + vec(MB) = 2 vec(MI), vec(GA) + vec(GB) + vec(GC) = 0, somme de deux forces.
- Outils autorisés : ce chapitre, les chapitres 1 à 4 (angles, théorème de Thalès et droite des milieux, rapports trigonométriques d'un angle aigu, Pythagore, vecteurs et translations) et les acquis du collège (parallélogramme, centre de gravité situé aux deux tiers de chaque médiane à partir du sommet). Pas de coordonnées (chapitre 6).
- Notation : vec(AB) est le vecteur AB et AB la distance ; u, v, w désignent des vecteurs ; 0 est le vecteur nul ; « I = B*C » signifie que I est le milieu du segment [BC] (notation des devoirs de 1ère année).
- Toutes les affirmations des corrigés sont vérifiées par `check_ch05.py` (chaque figure est placée dans un repère à l'intérieur du script ; calcul exact en fractions, sur des centaines de triangles tirés au hasard).

---

===== FILE: docs/exercises/1s/CH05_SOMME_VECTEURS_COLINEAIRES.md#Exercice 2 =====
## Exercice 2 — Relation de Chasles et règle du parallélogramme

1. A, B, C, D et M sont des points quelconques du plan. Simplifier :

       u = vec(AB) + vec(CA) + vec(BC)      v = vec(MB) − vec(MA) + vec(BC)      w = vec(AB) − vec(CB) − vec(DC)

2. ABC est un triangle. On construit les points D et E tels que

       vec(AD) = vec(AB) + vec(AC)      et      vec(AE) = vec(AB) − vec(AC)

   a) Quelle est la nature du quadrilatère ABDC ? Justifier.
   b) Montrer que vec(AE) = vec(CB). En déduire que AEBC est un parallélogramme.
   c) Montrer que vec(BD) = vec(AC) et que vec(BE) = vec(CA). En déduire que B = D*E.
3. Montrer que vec(ED) = 2 vec(AC). En déduire que les droites (ED) et (AC) sont parallèles et que ED = 2 AC.

### Corrigé

**1.** On réordonne les termes pour enchaîner la relation de Chasles :

- u = vec(AB) + vec(BC) + vec(CA) = vec(AC) + vec(CA) = vec(AA) = 0.
- −vec(MA) = vec(AM), donc v = vec(AM) + vec(MB) + vec(BC) = vec(AB) + vec(BC) = vec(AC).
- −vec(CB) = vec(BC) et −vec(DC) = vec(CD), donc w = vec(AB) + vec(BC) + vec(CD) = vec(AD).

**2. a)** A, B, C ne sont pas alignés et vec(AB) + vec(AC) = vec(AD) : d'après la règle du parallélogramme, ABDC est un parallélogramme.

**b)** vec(AE) = vec(AB) − vec(AC) = vec(AB) + vec(CA) = vec(CA) + vec(AB) = vec(CB).
vec(AE) = vec(CB) et A, E, C ne sont pas alignés (sinon vec(CB) serait colinéaire à vec(AC), et A, B, C seraient alignés) : le quadrilatère AEBC est un parallélogramme.

**c)** ABDC est un parallélogramme : vec(BD) = vec(AC).
AEBC est un parallélogramme : vec(EB) = vec(AC), donc vec(BE) = vec(CA).
Ainsi vec(BD) + vec(BE) = vec(AC) + vec(CA) = 0 : B est le milieu de [DE], B = D*E.

**3.** D'après la relation de Chasles et la question 2. c) :

    vec(ED) = vec(EB) + vec(BD) = vec(AC) + vec(AC) = 2 vec(AC)

Les vecteurs vec(ED) et vec(AC) sont colinéaires (avec le réel 2, non nul) : les droites (ED) et (AC) sont parallèles, et ED = 2 × AC.

---

===== FILE: docs/exercises/1s/check_ch05.py =====
"""Checks every claim in the exercises of chapter 5 (1ere annee,
somme de deux vecteurs, vecteurs colineaires).

Each figure is placed in a coordinate system inside this script. Exact
arithmetic with fractions, on hundreds of random triangles."""
from fractions import Fraction as F
import math, random

random.seed(5)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1


def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def add(P, u): return (P[0] + u[0], P[1] + u[1])
def vsum(*us): return (sum(u[0] for u in us), sum(u[1] for u in us))
def mul(k, u): return (k * u[0], k * u[1])
def det(u, v): return u[0] * v[1] - u[1] * v[0]
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def n2(u): return dot(u, u)
def d2(P, Q): return n2(vec(P, Q))
def mid(P, Q): return ((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)
def aligned(P, Q, R): return det(vec(P, Q), vec(P, R)) == 0
def parallelogram(P, Q, R, S): return mid(P, R) == mid(Q, S) and not aligned(P, Q, R)
def on_segment(P, Q, M): return aligned(P, Q, M) and dot(vec(M, P), vec(M, Q)) <= 0
def rnd(): return F(random.randint(-30, 30), random.randint(1, 7))
def rpt(): return (rnd(), rnd())
ZERO = (0, 0)

# ======================= Exercice 1 : triangle ABC, I milieu de [BC], J milieu de [AC]
done = 0
while done < 300:
    A, B, C = rpt(), rpt(), rpt()
    if aligned(A, B, C):
        continue
    done += 1
    I, J = mid(B, C), mid(A, C)
    # 1. a) D : vec(AD) = vec(AB) + vec(AC) ; ABDC parallelogramme
    D = add(A, vsum(vec(A, B), vec(A, C)))
    check(parallelogram(A, B, D, C), "ABDC parallelogramme")
    check(vec(A, B) == vec(C, D) and vec(A, C) == vec(B, D), "cotes opposes de ABDC")
    # 1. b) I milieu de [AD], vec(AB) + vec(AC) = 2 vec(AI)
    check(mid(A, D) == I, "I milieu de [AD]")
    check(vec(A, D) == mul(2, vec(A, I)), "vec(AD) = 2 vec(AI)")
    check(vsum(vec(A, B), vec(A, C)) == mul(2, vec(A, I)), "vec(AB) + vec(AC) = 2 vec(AI)")
    # 2. E : vec(BE) = vec(BA) + vec(BC) ; BAEC parallelogramme
    E = add(B, vsum(vec(B, A), vec(B, C)))
    check(parallelogram(B, A, E, C), "BAEC parallelogramme")
    check(vec(C, E) == vec(B, A) and vec(C, D) == vec(A, B), "vec(CE) = vec(BA), vec(CD) = vec(AB)")
    check(vsum(vec(A, B), vec(B, A)) == ZERO, "vec(AB) + vec(BA) = 0")
    check(vsum(vec(C, D), vec(C, E)) == ZERO, "vec(CD) + vec(CE) = 0")
    check(det(vec(B, D), vec(A, C)) == 0 and det(vec(C, D), vec(A, B)) == 0, "construction de D")
    check(det(vec(A, E), vec(B, C)) == 0 and det(vec(C, E), vec(B, A)) == 0, "construction de E")
    check(mid(D, E) == C, "C milieu de [DE]")
    # 3. vec(ED) = 2 vec(AB) ; ABDE trapeze
    check(vec(E, C) == vec(A, B), "vec(EC) = vec(AB)")
    check(vsum(vec(E, C), vec(C, D)) == vec(E, D), "Chasles vec(EC) + vec(CD) = vec(ED)")
    check(vec(E, D) == mul(2, vec(A, B)), "vec(ED) = 2 vec(AB)")
    check(vsum(vec(A, B), vec(A, B)) == mul(2, vec(A, B)), "vec(AB) + vec(AB) = 2 vec(AB)")
    check(d2(E, D) == 4 * d2(A, B), "ED = 2 AB")
    check(det(vec(A, B), vec(E, D)) == 0 and not aligned(A, B, D) and not aligned(A, B, E),
          "(AB) // (ED), droites distinctes")
    check(d2(E, D) != d2(A, B), "ABDE n'est pas un parallelogramme (trapeze)")
    # 4. centre de gravite G
    G = ((A[0] + B[0] + C[0]) / 3, (A[1] + B[1] + C[1]) / 3)
    check(aligned(B, G, J) and aligned(C, G, mid(A, B)) and aligned(A, G, I), "G sur les trois medianes")
    check(vec(A, G) == mul(F(2, 3), vec(A, I)), "vec(AG) = 2/3 vec(AI)")
    check(vec(A, G) == mul(F(1, 3), vec(A, D)), "vec(AG) = 1/3 vec(AD)")
    check(vsum(vec(I, B), vec(I, C)) == ZERO, "vec(IB) + vec(IC) = 0")
    check(vsum(vec(G, B), vec(G, C)) == mul(2, vec(G, I)), "vec(GB) + vec(GC) = 2 vec(GI)")
    Gp = add(G, mul(2, vec(G, I)))                       # symetrique de G par rapport a I
    check(mid(G, Gp) == I, "G' symetrique de G par rapport a I")
    check(d2(G, I) * 9 == d2(A, I) and d2(A, G) == d2(G, Gp) and on_segment(A, Gp, G), "AG = GG' = 2 GI, G entre A et G'")
    check(mid(A, Gp) == G, "G milieu de [AG']")
    check(vsum(vec(G, A), vec(G, B), vec(G, C)) == ZERO, "vec(GA) + vec(GB) + vec(GC) = 0")
    # 5. J milieu de [BE] ; vec(BG) = 1/3 vec(BE)
    check(mid(B, E) == J, "J milieu de [BE]")
    check(vec(B, G) == mul(F(2, 3), vec(B, J)), "vec(BG) = 2/3 vec(BJ)")
    check(vec(B, G) == mul(F(1, 3), vec(B, E)), "vec(BG) = 1/3 vec(BE)")
    check(aligned(B, G, E) and on_segment(B, E, G), "B, G, E alignes, G sur [BE]")

# ======================= Exercice 2 : Chasles et regle du parallelogramme (A5 : remplace la barque)
for _ in range(300):
    A, B, C, D, M = rpt(), rpt(), rpt(), rpt(), rpt()
    check(vsum(vec(A, B), vec(C, A), vec(B, C)) == (0, 0), "ex2 1: u = 0")
    check(vsum(vec(M, B), mul(-1, vec(M, A)), vec(B, C)) == vec(A, C), "ex2 1: v = vec(AC)")
    check(vsum(vec(A, B), mul(-1, vec(C, B)), mul(-1, vec(D, C))) == vec(A, D), "ex2 1: w = vec(AD)")
    if aligned(A, B, C):
        continue
    D = add(A, vsum(vec(A, B), vec(A, C))); E = add(A, vsum(vec(A, B), mul(-1, vec(A, C))))
    check(parallelogram(A, B, D, C), "ex2 2a: ABDC parallelogramme")
    check(vec(A, E) == vec(C, B) and not aligned(A, E, C) and parallelogram(A, E, B, C), "ex2 2b: AEBC parallelogramme")
    check(vec(B, D) == vec(A, C) and vec(B, E) == vec(C, A) and mid(D, E) == B, "ex2 2c: B = D*E")
    check(vec(E, D) == mul(2, vec(A, C)) and d2(E, D) == 4 * d2(A, C), "ex2 3: vec(ED) = 2 vec(AC), ED = 2 AC")

# ======================= Exercice 3 : 3 MA - MB - MC = 0, alignement
for _ in range(300):
    A, B, C = rpt(), rpt(), rpt()
    if aligned(A, B, C):
        continue
    I = mid(B, C)
    check(vsum(vec(A, B), vec(A, C)) == mul(2, vec(A, I)), "ex3 1a: AB + AC = 2 AI")
    check(vsum(vec(A, B), vec(A, C), vec(I, A)) == vec(A, I), "ex3 (controle): AB + AC + IA = AI")
    M = add(A, mul(-2, vec(A, I)))
    check(vsum(mul(3, vec(M, A)), mul(-1, vec(M, B)), mul(-1, vec(M, C))) == (0, 0), "ex3 2: M verifie 3MA - MB - MC = 0")
    # uniqueness: the condition is linear in M with coefficient 3 - 1 - 1 = 1, so M is the only solution
    P = rpt()
    check(vsum(mul(3, vec(P, A)), mul(-1, vec(P, B)), mul(-1, vec(P, C))) == vsum(vec(P, M), (0, 0)), "ex3 2: 3PA - PB - PC = vec(PM) pour tout P")
    check(vec(M, A) == vsum(vec(A, B), vec(A, C)), "ex3 2a: MA = AB + AC")
    check(aligned(A, I, M) and dot(vec(A, I), vec(A, M)) < 0, "ex3 2b: A, I, M alignes, A entre I et M")
    D = add(A, vsum(vec(A, B), vec(A, C)))
    check(mid(M, D) == A, "ex3 3: A = M*D")
    E = mid(A, B); Fp = add(A, mul(F(-1, 3), vec(A, C)))
    check(vec(M, E) == vsum(mul(F(3, 2), vec(A, B)), vec(A, C)), "ex3 4a: ME = 3/2 AB + AC")
    check(vec(M, Fp) == vsum(vec(A, B), mul(F(2, 3), vec(A, C))), "ex3 4a: MF = AB + 2/3 AC")
    check(vec(M, E) == mul(F(3, 2), vec(M, Fp)) and aligned(M, E, Fp), "ex3 4b: ME = 3/2 MF, M, E, F alignes")

print(f"all {ok} checks passed")

===== FILE: docs/content/other-ai-test/batch3_sources/routes.js (rows of 1s-somvec-2) =====
[
 {
  "q": "1",
  "focus": "Reorder the terms into a closed path.",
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
       0,
       0
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       5,
       1
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       1,
       4
      ],
      "free": true
     },
     {
      "id": "D",
      "at": [
       7,
       3
      ],
      "free": true
     },
     {
      "id": "M",
      "at": [
       -2,
       1
      ],
      "free": true
     }
    ],
    "vectors": [
     {
      "ref": "vec(AB)+vec(CA)+vec(BC)",
      "goal": "vec(0)",
      "given": true
     }
    ]
   }
  },
  "examples": [
   [
    "vector",
    "vec(AB)+vec(CA)+vec(BC)=vec(AB)+vec(BC)+vec(CA)=vec(AC)+vec(CA)=vec(0)"
   ]
  ],
  "incorrect": "vec(AB)+vec(CA)+vec(BC)=vec(AC)"
 },
 {
  "q": "1",
  "focus": "Reverse each subtracted arrow before chaining.",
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
       0,
       0
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       5,
       1
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       1,
       4
      ],
      "free": true
     },
     {
      "id": "D",
      "at": [
       7,
       3
      ],
      "free": true
     },
     {
      "id": "M",
      "at": [
       -2,
       1
      ],
      "free": true
     }
    ],
    "vectors": [
     {
      "ref": "vec(MB)-vec(MA)+vec(BC)",
      "goal": "vec(AC)",
      "given": true
     },
     {
      "ref": "vec(AB)-vec(CB)-vec(DC)",
      "goal": "vec(AD)",
      "given": true
     }
    ]
   }
  },
  "examples": [
   [
    "vector",
    "vec(MB)-vec(MA)+vec(BC)=vec(AM)+vec(MB)+vec(BC)=vec(AB)+vec(BC)=vec(AC)"
   ],
   [
    "vector2",
    "vec(AB)-vec(CB)-vec(DC)=vec(AB)+vec(BC)+vec(CD)=vec(AC)+vec(CD)=vec(AD)"
   ]
  ],
  "incorrect": "vec(MB)-vec(MA)+vec(BC)=vec(CA)"
 },
 {
  "q": "2a",
  "focus": "Read the sum as the diagonal from A. Preserve the vertex order.",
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
       0,
       0
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       5,
       1
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       1,
       4
      ],
      "free": true
     },
     {
      "id": "D",
      "translate": {
       "of": "B",
       "by": [
        "A",
        "C"
       ]
      }
     }
    ],
    "claims": [
     {
      "claim": "ABDC parallélogramme"
     }
    ],
    "reasons": [
     {
      "card": "gl.regle-parallelogramme",
      "bind": {
       "A": "A",
       "B": "B",
       "C": "C",
       "D": "D"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "claim",
    "ABDC parallélogramme"
   ]
  ],
  "incorrect": "ABCD parallélogramme"
 },
 {
  "q": "2b",
  "focus": "Reverse AC, then use equal opposite vectors.",
  "plan": [
   "idea",
   "vector",
   "claim",
   "conclude"
  ],
  "graph": {
   "template": "vec_claim",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       5,
       1
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       1,
       4
      ],
      "free": true
     },
     {
      "id": "D",
      "translate": {
       "of": "B",
       "by": [
        "A",
        "C"
       ]
      }
     },
     {
      "id": "E",
      "translate": {
       "of": "B",
       "by": [
        "C",
        "A"
       ]
      }
     }
    ],
    "vectors": [
     {
      "ref": "vec(AE)",
      "goal": "vec(CB)",
      "given": true
     }
    ],
    "claims": [
     {
      "claim": "AEBC parallélogramme"
     }
    ],
    "reasons": [
     {
      "card": "gl.vecteurs-egaux-parallelogramme",
      "bind": {
       "A": "A",
       "B": "E",
       "C": "B",
       "D": "C"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "vector",
    "vec(AE)=vec(AB)-vec(AC)=vec(CA)+vec(AB)=vec(CB)"
   ],
   [
    "claim",
    "AEBC parallélogramme"
   ]
  ],
  "incorrect": "vec(AE)=vec(BC)"
 },
 {
  "q": "2c",
  "focus": "Compare opposite displacements with the same origin B.",
  "plan": [
   "idea",
   "vector",
   "vector2",
   "claim",
   "conclude"
  ],
  "graph": {
   "template": "vec_claim",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       5,
       1
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       1,
       4
      ],
      "free": true
     },
     {
      "id": "D",
      "translate": {
       "of": "B",
       "by": [
        "A",
        "C"
       ]
      }
     },
     {
      "id": "E",
      "translate": {
       "of": "B",
       "by": [
        "C",
        "A"
       ]
      }
     }
    ],
    "vectors": [
     {
      "ref": "vec(BD)",
      "goal": "vec(AC)",
      "given": true
     },
     {
      "ref": "vec(BE)",
      "goal": "vec(CA)",
      "given": true
     }
    ],
    "claims": [
     {
      "claim": "B = D*E"
     }
    ],
    "reasons": [
     {
      "card": "gl.milieu-vecteurs",
      "bind": {
       "A": "D",
       "B": "E",
       "I": "B"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "vector",
    "vec(BD)=vec(BA)+vec(AD)=vec(BA)+vec(AB)+vec(AC)=vec(AC)"
   ],
   [
    "vector2",
    "vec(BE)=vec(BA)+vec(AE)=vec(BA)+vec(AB)-vec(AC)=vec(CA)"
   ],
   [
    "claim",
    "B = D*E"
   ]
  ],
  "incorrect": "vec(BD)=vec(CA)"
 },
 {
  "q": "3",
  "focus": "Pass through B and distinguish vector equality from length.",
  "plan": [
   "idea",
   "vector",
   "claim",
   "claim2",
   "conclude"
  ],
  "graph": {
   "template": "vec_claim",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       0,
       0
      ],
      "free": true
     },
     {
      "id": "B",
      "at": [
       5,
       1
      ],
      "free": true
     },
     {
      "id": "C",
      "at": [
       1,
       4
      ],
      "free": true
     },
     {
      "id": "D",
      "translate": {
       "of": "B",
       "by": [
        "A",
        "C"
       ]
      }
     },
     {
      "id": "E",
      "translate": {
       "of": "B",
       "by": [
        "C",
        "A"
       ]
      }
     }
    ],
    "vectors": [
     {
      "ref": "vec(ED)",
      "goal": "2vec(AC)",
      "given": true
     }
    ],
    "claims": [
     {
      "claim": "(ED) // (AC)"
     },
     {
      "claim": "ED=2*AC"
     }
    ],
    "reasons": [
     {
      "card": "gl.colineaires-paralleles",
      "bind": {
       "A": "E",
       "B": "D",
       "C": "A",
       "D": "C"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "vector",
    "vec(ED)=vec(EB)+vec(BD)=vec(AC)+vec(AC)=2vec(AC)"
   ],
   [
    "claim",
    "(ED) // (AC)"
   ],
   [
    "claim2",
    "ED=2*AC"
   ]
  ],
  "incorrect": "vec(ED)=2vec(CA)"
 }
]

