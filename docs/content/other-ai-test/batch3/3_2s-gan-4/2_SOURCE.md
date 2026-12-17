# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/content/other-ai-test/batch3_sources/CERCLE.md (chapter header) =====
# 2ème année — Géométrie analytique

- Programme commun aux sections Sciences et Technologies de l’informatique, tome 2, chapitre 6. Exercice original de niveau devoir, en complément des exercices 1 à 3 de `docs/exercises/2sc/T2_CH06_GEOMETRIE_ANALYTIQUE.md`.
- Outils disponibles en 2ème année — milieu, distance, équation d’un cercle, équation cartésienne d’une droite, vecteurs directeurs et normaux, critère d’orthogonalité en repère orthonormé, angle inscrit dans un demi-cercle. Ne pas introduire le produit scalaire de 3ème année.
- Les coordonnées du centre, les équations, les incidences et les longueurs sont vérifiées dans `check_cercle.py`. Relecture par un professeur en attente (`reviewed: false`).

===== FILE: docs/content/other-ai-test/batch3_sources/CERCLE.md#Exercice 4 =====
## Exercice 4 — Un diamètre, une médiatrice et une tangente

Dans le plan muni d’un repère orthonormé (O, i, j), on donne les points A(−1, −3) et B(5, 5). On note I le milieu de [AB] et Γ le cercle de diamètre [AB].

1. a) Déterminer les coordonnées de I. Calculer AB et en déduire le rayon de Γ.
   b) Écrire une équation de Γ faisant apparaître son centre et son rayon, puis la développer.
2. On considère le point C(−2, 4).
   a) Montrer que C appartient à Γ. En déduire que le triangle ACB est rectangle en C.
   b) Déterminer les composantes de vec(IC), puis une équation cartésienne de la droite (IC).
   c) Montrer que (IC) est la médiatrice de [AB]. Que peut-on en déduire pour les longueurs CA et CB ?
3. On note T la tangente à Γ en C.
   a) Déterminer une équation cartésienne de T.
   b) Vérifier que E(1, 8) appartient à T. Préciser la position de E par rapport à Γ.
   c) Calculer CE. Préciser la nature du triangle ICE en justifiant la réponse.

### Corrigé

**1. a)** Le milieu I a pour coordonnées ((−1 + 5)/2, (−3 + 5)/2), soit I(2, 1). On a AB² = 6² + 8² = 100, donc AB = 10. Le rayon IA vaut AB/2 = 5.

**b)** Pour M(x, y), M ∈ Γ équivaut à IM² = 25, soit (x − 2)² + (y − 1)² = 25. En développant et en regroupant les termes, on obtient x² + y² − 4x − 2y − 20 = 0.

**2. a)** IC² = (−2 − 2)² + (4 − 1)² = 16 + 9 = 25. Ainsi IC = 5 et C ∈ Γ. Comme C est distinct de A et de B et que [AB] est un diamètre de Γ, l’angle ACB est droit.

**b)** On a vec(IC)(−4, 3). Le point M(x, y) appartient à (IC) si et seulement si −4(y − 1) − 3(x − 2) = 0. Après simplification, une équation de (IC) est 3x + 4y − 10 = 0.

**c)** On a vec(AB)(6, 8). Comme (−4) × 6 + 3 × 8 = 0, les droites (IC) et (AB) sont perpendiculaires. De plus, I est le milieu de [AB]. Ainsi (IC) est la médiatrice de [AB]. Puisque C appartient à cette droite, CA = CB.

**3. a)** La tangente en C est perpendiculaire au rayon [IC]. Elle admet donc vec(IC)(−4, 3) pour vecteur normal et passe par C(−2, 4). Son équation est −4(x + 2) + 3(y − 4) = 0, soit −4x + 3y − 20 = 0.

**b)** Pour E, −4 × 1 + 3 × 8 − 20 = 0, donc E ∈ T. On a IE² = (1 − 2)² + (8 − 1)² = 50, d’où IE = 5√2 > 5. Le point E est extérieur à Γ.

**c)** CE² = (1 + 2)² + (8 − 4)² = 25, donc CE = 5 = CI. Puisque (CE) est la tangente en C, (CE) est perpendiculaire à (IC). Le triangle ICE est rectangle et isocèle en C.

===== FILE: docs/content/other-ai-test/batch3_sources/check_cercle.py =====
"""Independent exact checks for the diameter, bisector and tangent problem."""
from fractions import Fraction


def delta(p, q):
    return q[0] - p[0], q[1] - p[1]


def squared(p, q):
    x, y = delta(p, q)
    return x*x + y*y


def on_line(p, line):
    a, b, c = line
    return a*p[0] + b*p[1] + c == 0


def perpendicular(u, v):
    return u[0]*v[0] + u[1]*v[1] == 0


def check():
    A, B, C, E = (-1, -3), (5, 5), (-2, 4), (1, 8)
    I = tuple(Fraction(a + b, 2) for a, b in zip(A, B))
    r2 = squared(I, A)
    assert I == (2, 1) and squared(A, B) == 100
    assert squared(I, B) == r2 == 25
    # Compare coefficients after expanding the two squares.
    assert (-2*I[0], -2*I[1], I[0]**2 + I[1]**2 - r2) == (-4, -2, -20)
    assert squared(I, C) == r2 and perpendicular(delta(C, A), delta(C, B))
    bisector = (3, 4, -10)
    assert delta(I, C) == (-4, 3) and delta(A, B) == (6, 8)
    assert all(on_line(p, bisector) for p in (I, C))
    assert perpendicular(delta(I, C), delta(A, B))
    assert squared(C, A) == squared(C, B) == 50
    tangent = (-4, 3, -20)
    assert tangent[:2] == delta(I, C)
    assert all(on_line(p, tangent) for p in (C, E))
    # Along C + t CE, the squared distance to I is 25 + 25 t².
    # The linear coefficient vanishes and the only contact is at t = 0.
    assert perpendicular(delta(I, C), delta(C, E))
    assert squared(C, E) == squared(I, C) == 25
    assert squared(I, E) == 50 > r2
    print('2s-gan-4: all eight parts checked exactly')


if __name__ == '__main__':
    check()

===== FILE: docs/content/other-ai-test/batch3_sources/routes.js (rows of 2s-gan-4) =====
[
 {
  "q": "1a",
  "focus": "Find the midpoint of the diameter and distinguish diameter from radius.",
  "plan": [
   "idea",
   "coords",
   "coords2",
   "coords3",
   "conclude"
  ],
  "graph": {
   "template": "repere_values",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       -1,
       -3
      ]
     },
     {
      "id": "B",
      "at": [
       5,
       5
      ]
     },
     {
      "id": "I",
      "mid": [
       "A",
       "B"
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "I"
    ],
    "values": [
     {
      "ref": "I",
      "goal": "(2;1)"
     },
     {
      "ref": "AB",
      "goal": "10"
     },
     {
      "ref": "IA",
      "goal": "5"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "I(2;1)"
   ],
   [
    "coords2",
    "AB=sqrt(6^2+8^2)=10"
   ],
   [
    "coords3",
    "IA=AB/2=5"
   ]
  ],
  "incorrect": "I(4;2)"
 },
 {
  "q": "1b",
  "focus": "Use the centre and squared radius, then expand.",
  "plan": [
   "idea",
   "equation",
   "equation2",
   "conclude"
  ],
  "graph": {
   "template": "repere_equations",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       -1,
       -3
      ]
     },
     {
      "id": "B",
      "at": [
       5,
       5
      ]
     },
     {
      "id": "I",
      "mid": [
       "A",
       "B"
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "I"
    ],
    "equations": [
     {
      "equation": "(x-2)^2+(y-1)^2=25",
      "form": "centre"
     },
     {
      "equation": "x^2+y^2-4x-2y-20=0",
      "form": "expanded"
     }
    ]
   }
  },
  "examples": [
   [
    "equation",
    "(x-2)^2+(y-1)^2=25"
   ],
   [
    "equation2",
    "x^2+y^2-4x-2y-20=0"
   ]
  ],
  "incorrect": "(x-2)^2+(y-1)^2=5"
 },
 {
  "q": "2a",
  "focus": "Test circle membership and use the angle on a diameter.",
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
       -1,
       -3
      ]
     },
     {
      "id": "B",
      "at": [
       5,
       5
      ]
     },
     {
      "id": "I",
      "mid": [
       "A",
       "B"
      ]
     },
     {
      "id": "C",
      "at": [
       -2,
       4
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "I",
     "C"
    ],
    "values": [
     {
      "ref": "IC",
      "goal": "5"
     }
    ],
    "claims": [
     {
      "claim": "ACB rectangle en C"
     }
    ],
    "reasons": [
     {
      "card": "gl.cercle-diametre",
      "bind": {
       "A": "A",
       "B": "B",
       "M": "C",
       "O": "I"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "IC=sqrt((-4)^2+3^2)=5"
   ],
   [
    "claim",
    "ACB rectangle en C"
   ]
  ],
  "incorrect": "IC=25"
 },
 {
  "q": "2b",
  "focus": "Find a Cartesian equation for (IC) from a direction and one point.",
  "plan": [
   "idea",
   "coords",
   "equation",
   "conclude"
  ],
  "graph": {
   "template": "repere_equations",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       -1,
       -3
      ]
     },
     {
      "id": "B",
      "at": [
       5,
       5
      ]
     },
     {
      "id": "I",
      "mid": [
       "A",
       "B"
      ]
     },
     {
      "id": "C",
      "at": [
       -2,
       4
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "I",
     "C"
    ],
    "values": [
     {
      "ref": "vec(IC)",
      "goal": "(-4;3)"
     }
    ],
    "equations": [
     {
      "equation": "3x+4y-10=0",
      "form": "cartesian"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "vec(IC)=(-4;3)"
   ],
   [
    "equation",
    "3x+4y-10=0"
   ]
  ],
  "incorrect": "vec(IC)=(4;-3)"
 },
 {
  "q": "2c",
  "focus": "Check the orthogonality criterion in coordinates. Deduce the perpendicular bisector and CA = CB.",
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
       -1,
       -3
      ]
     },
     {
      "id": "B",
      "at": [
       5,
       5
      ]
     },
     {
      "id": "I",
      "mid": [
       "A",
       "B"
      ]
     },
     {
      "id": "C",
      "at": [
       -2,
       4
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "I",
     "C"
    ],
    "values": [
     {
      "ref": "vec(AB)",
      "goal": "(6;8)"
     }
    ],
    "claims": [
     {
      "claim": "(IC) ⟂ (AB)"
     }
    ],
    "reasons": [
     {
      "card": "gl.mediatrice-equidistant",
      "bind": {
       "A": "A",
       "B": "B",
       "M": "C",
       "N": "I"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "vec(AB)=(6;8)"
   ],
   [
    "claim",
    "(IC) ⟂ (AB)"
   ]
  ],
  "incorrect": "vec(AB)=(-6;-8)"
 },
 {
  "q": "3a",
  "focus": "Use IC as a normal and impose passage through C.",
  "plan": [
   "idea",
   "equation",
   "conclude"
  ],
  "graph": {
   "template": "repere_equations",
   "args": {
    "figure": [
     {
      "id": "A",
      "at": [
       -1,
       -3
      ]
     },
     {
      "id": "B",
      "at": [
       5,
       5
      ]
     },
     {
      "id": "I",
      "mid": [
       "A",
       "B"
      ]
     },
     {
      "id": "C",
      "at": [
       -2,
       4
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "I",
     "C"
    ],
    "equations": [
     {
      "equation": "-4x+3y-20=0",
      "form": "cartesian"
     }
    ]
   }
  },
  "examples": [
   [
    "equation",
    "-4x+3y-20=0"
   ]
  ],
  "incorrect": "3x+4y-10=0"
 },
 {
  "q": "3b",
  "focus": "Check E on the tangent, then compare IE with the radius.",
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
       -1,
       -3
      ]
     },
     {
      "id": "B",
      "at": [
       5,
       5
      ]
     },
     {
      "id": "I",
      "mid": [
       "A",
       "B"
      ]
     },
     {
      "id": "C",
      "at": [
       -2,
       4
      ]
     },
     {
      "id": "E",
      "at": [
       1,
       8
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "I",
     "C",
     "E"
    ],
    "values": [
     {
      "ref": "-4*x_E+3*y_E-20",
      "goal": "0",
      "given": true,
      "nameless": true
     },
     {
      "ref": "IE",
      "goal": "5sqrt(2)"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "-4*1+3*8-20=0"
   ],
   [
    "coords2",
    "IE=sqrt(1+49)=5sqrt(2)"
   ]
  ],
  "incorrect": "-4*1+3*8-20=8"
 },
 {
  "q": "3c",
  "focus": "Check CE directly. Use IC perpendicular to CE and compare both lengths.",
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
       -1,
       -3
      ]
     },
     {
      "id": "B",
      "at": [
       5,
       5
      ]
     },
     {
      "id": "I",
      "mid": [
       "A",
       "B"
      ]
     },
     {
      "id": "C",
      "at": [
       -2,
       4
      ]
     },
     {
      "id": "E",
      "at": [
       1,
       8
      ]
     }
    ],
    "points": [
     "A",
     "B",
     "I",
     "C",
     "E"
    ],
    "values": [
     {
      "ref": "CE",
      "goal": "5"
     }
    ],
    "claims": [
     {
      "claim": "ICE rectangle isocèle en C"
     }
    ]
   }
  },
  "examples": [
   [
    "coords",
    "CE=sqrt(3^2+4^2)=5"
   ],
   [
    "claim",
    "ICE rectangle isocèle en C"
   ]
  ],
  "incorrect": "CE=25"
 }
]

