# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/4s/4s-analyse-a/ETUDE_FONCTIONS.md (chapter header) =====
# 4ème année (Bac) — Étude de fonctions (Sc. exp, Sc. techniques, Sc. de l'informatique)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) :
  - Exercice 1 (basic) : `4s-se.etude-de-fonctions`, `4s-st.etude-de-fonctions`, `4s-si.etude-de-fonctions` ;
  - Exercice 2 (devoir) : les mêmes trois slots.
  - (En Maths, l'étude de fonctions n'a pas de chapitre propre : elle est dans les autres chapitres d'analyse.)
- Programme 2006 (`docs/content/SHARING.md`, B4) : étude de fonctions polynômes, rationnelles et avec radical : limites, branches infinies, asymptotes, sens de variation, extremums, centre de symétrie, tangente, position relative, point d'inflexion, tracé. Les fonctions trigonométriques sont une partie propre à M/SE/ST : les deux exercices n'en ont pas (partage avec Sc. de l'informatique).
- Sources suivies (`docs/content/sources/`) : `4s-se.md` § ETU (limites et branche infinie, tableau, tangente, position par rapport à une droite, α dans un intervalle décimal, inflexion, tracé) ; `4s-st.md` § ETU (fonction √ avec deux asymptotes obliques ou horizontale, tangente, |f′| bornée) ; `4s-si.md` § etude-de-fonctions (fonction rationnelle : tableau, asymptote oblique, centre de symétrie, tracé ; fonction √ avec asymptote, position, α).
- Outils autorisés : limites et continuité, dérivabilité, fonctions réciproques (chapitres précédents). Pas de ln ni d'exponentielle (ils viennent après).
- Notation : 𝒞_f la courbe de f dans un repère orthonormé (O, i⃗, j⃗).
- Toutes les valeurs sont vérifiées par `check_etude_fonctions.py` (fractions exactes ; dérivées comparées aux différences finies).

---

===== FILE: docs/exercises/4s/4s-analyse-a/ETUDE_FONCTIONS.md#Exercice 1 =====
## Exercice 1 — Une fonction rationnelle : asymptotes, centre de symétrie, tracé (niveau : basic)

Soit f la fonction définie sur ℝ \ {−1} par f(x) = (x² + 3)/(x + 1), et 𝒞_f sa courbe dans un repère orthonormé.

1) Calculer les limites de f en −∞, en +∞, à gauche et à droite en −1. Interpréter graphiquement les limites en −1.
2) a) Déterminer les réels a, b et c tels que pour tout x ≠ −1, f(x) = ax + b + c/(x + 1).
   b) En déduire que la droite Δ : y = x − 1 est une asymptote à 𝒞_f en −∞ et en +∞.
   c) Étudier la position relative de 𝒞_f et Δ.
3) a) Montrer que pour tout x ≠ −1, f′(x) = (x² + 2x − 3)/(x + 1)².
   b) Dresser le tableau de variation de f.
4) Montrer que le point I(−1 ; −2) est un centre de symétrie de 𝒞_f.
5) Donner une équation de la tangente T à 𝒞_f au point d'abscisse 0.
6) Tracer Δ, T et 𝒞_f.
7) Discuter graphiquement, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

### Corrigé

**1)**
- En ±∞, f(x) a la limite de x²/x = x : lim f = −∞ en −∞ et lim f = +∞ en +∞.
- En −1 : x² + 3 → 4 > 0 ; x + 1 → 0⁻ à gauche, 0⁺ à droite. Donc lim f = −∞ quand x → −1⁻ et lim f = +∞ quand x → −1⁺.
La droite x = −1 est une asymptote verticale à 𝒞_f.

**2) a)** (x − 1)(x + 1) + 4 = x² − 1 + 4 = x² + 3, donc f(x) = x − 1 + 4/(x + 1) : a = 1, b = −1, c = 4.

**b)** f(x) − (x − 1) = 4/(x + 1) → 0 en −∞ et en +∞ : Δ est asymptote à 𝒞_f en −∞ et en +∞.

**c)** f(x) − (x − 1) = 4/(x + 1) a le signe de x + 1 : 𝒞_f est au-dessous de Δ sur ]−∞, −1[ et au-dessus sur ]−1, +∞[.

**3) a)** f′(x) = [2x(x + 1) − (x² + 3)]/(x + 1)² = (x² + 2x − 3)/(x + 1)².

**b)** x² + 2x − 3 = (x − 1)(x + 3) : f′ s'annule en −3 et en 1. f(−3) = 12/(−2) = −6 et f(1) = 4/2 = 2.

| x | −∞ | | −3 | | −1 | | 1 | | +∞ |
|---|---|---|---|---|---|---|---|---|---|
| f′(x) | | + | 0 | − | ‖ | − | 0 | + | |
| f | −∞ | ↗ | −6 | ↘ | −∞ ‖ +∞ | ↘ | 2 | ↗ | +∞ |

**4)** Pour tout x ≠ −1, −2 − x ≠ −1 (le domaine est symétrique par rapport à −1) et
f(−2 − x) + f(x) = (−2 − x) − 1 + 4/(−1 − x) + x − 1 + 4/(x + 1) = −4 − 4/(x + 1) + 4/(x + 1) = −4 = 2 × (−2).
Donc I(−1 ; −2) est un centre de symétrie de 𝒞_f (c'est le point d'intersection des deux asymptotes).

**5)** f(0) = 3 et f′(0) = −3 : T : y = −3x + 3.

**6)** On trace les asymptotes x = −1 et y = x − 1, les points (−3 ; −6) et (1 ; 2) à tangente horizontale, le point (0 ; 3) avec T, puis les deux branches symétriques par rapport à I.

**7)** D'après le tableau de variation :
- m < −6 : deux solutions ;
- m = −6 : une solution (x = −3) ;
- −6 < m < 2 : aucune solution ;
- m = 2 : une solution (x = 1) ;
- m > 2 : deux solutions.

---

===== FILE: docs/exercises/4s/4s-analyse-a/check_etude_fonctions.py =====
"""Checks every value used in ETUDE_FONCTIONS.md (4ème, unit 4s-analyse-a)."""
from fractions import Fraction as F
import math

n_ok = 0


def ok(cond, label):
    global n_ok
    if not cond:
        raise SystemExit('FAIL: ' + label)
    n_ok += 1


def close(a, b, tol=1e-7):
    return abs(a - b) <= tol * max(1.0, abs(b))


def nd(f, x, h=1e-6):
    return (f(x + h) - f(x - h)) / (2 * h)


grid = [F(k, 16) for k in range(-200, 201)]

# ---------- Exercice 1 : f(x) = (x² + 3)/(x + 1)
f1 = lambda x: (x * x + 3) / (x + 1)
for x in grid:
    if x != -1:
        ok(f1(x) == x - 1 + 4 / (x + 1), 'Ex1 f = x - 1 + 4/(x+1)')
        d = (2 * x * (x + 1) - (x * x + 3)) / (x + 1) ** 2
        ok(d == (x * x + 2 * x - 3) / (x + 1) ** 2, "Ex1 f'(x) = (x²+2x-3)/(x+1)²")
        ok(f1(-2 - x) + f1(x) == -4, 'Ex1 centre I(-1,-2): f(-2-x) + f(x) = -4')
        ok((f1(x) - (x - 1) > 0) == (x > -1), 'Ex1 C above Δ iff x > -1')
        ok(f1(x) != 0, 'Ex1 f never 0')
ok(f1(F(1)) == 2 and f1(F(-3)) == -6 and f1(F(0)) == 3, 'Ex1 f(1)=2, f(-3)=-6, f(0)=3')
ok((0 + 0 - 3) / F(1) == -3, "Ex1 f'(0) = -3, T: y = -3x + 3")


def n_sol(m):
    # f(x) = m <=> x² - m x + 3 - m = 0 (x != -1; x = -1 gives 4 = 0, impossible)
    disc = m * m - 4 * (3 - m)
    return 0 if disc < 0 else (1 if disc == 0 else 2)


for m, want in [(-10, 2), (-6, 1), (-5, 0), (0, 0), (1, 0), (2, 1), (3, 2), (20, 2)]:
    ok(n_sol(F(m)) == want, f'Ex1 f(x)={m}: {want} solutions')
ok(f1(-1 + F(1, 10 ** 8)) > 10 ** 7 and f1(-1 - F(1, 10 ** 8)) < -10 ** 7, 'Ex1 limits at -1+ (+inf), -1- (-inf)')

# ---------- Exercice 2 : f(x) = x + sqrt(x² + 2x + 2)
f2 = lambda x: x + math.sqrt(x * x + 2 * x + 2)
d2 = lambda x: 1 + (x + 1) / math.sqrt(x * x + 2 * x + 2)
dd2 = lambda x: 1 / ((x + 1) ** 2 + 1) ** 1.5
for k in range(-400, 401):
    x = k / 20
    ok(close(nd(f2, x), d2(x), 1e-6), "Ex2 f'(x)")
    ok(close(nd(d2, x), dd2(x), 1e-5), "Ex2 f''(x) = 1/((x+1)²+1)^(3/2)")
    ok(0 < d2(x) < 2, "Ex2 0 < f' < 2")
    ok(f2(x) - (2 * x + 1) > 0, 'Ex2 C above y = 2x+1')
    ok(close(f2(x) - (x + 1), math.sqrt((x + 1) ** 2 + 1) - 1, 1e-9), 'Ex2 f - T = sqrt((x+1)²+1) - 1')
    ok(f2(x) >= x + 1 - 1e-12, 'Ex2 C above its tangent y = x + 1')
    ok(f2(x) > -1, 'Ex2 f > -1')
    ok(close(math.sqrt((x + 1) ** 2 + 1) - (x + 1), 1 / (math.sqrt((x + 1) ** 2 + 1) + x + 1)), 'Ex2 conjugate at +inf')
for k in range(-400, 0):
    x = k / 20
    ok(close(f2(x), (2 * x + 2) / (math.sqrt(x * x + 2 * x + 2) - x)), 'Ex2 f = (2x+2)/(sqrt A - x)')
ok(close(f2(-1e7), -1, 1e-5), 'Ex2 lim at -inf = -1')
ok(abs(f2(1e7) - (2e7 + 1)) < 1e-6, 'Ex2 f(x) - (2x+1) -> 0 at +inf')
ok(f2(-1) == 0 and d2(-1) == 1 and close(f2(0), math.sqrt(2)), "Ex2 f(-1)=0, f'(-1)=1, f(0)=√2")
phi = lambda x: f2(x) - 3 * x
ok(phi(1) > 0 > phi(1.5), 'Ex2 φ(1) > 0 > φ(1.5)')
ok(all(phi(k / 100) > phi((k + 1) / 100) for k in range(-500, 500)), 'Ex2 φ strictly decreasing')
a = (1 + math.sqrt(7)) / 3
ok(close(f2(a), 3 * a, 1e-12) and 1 < a < 1.5, 'Ex2 α = (1+√7)/3')
ok(3 * a * a - 2 * a - 2 < 1e-12, 'Ex2 3α² - 2α - 2 = 0')

print(f'all {n_ok} checks passed')

===== FILE: docs/content/other-ai-test/batch2_sources/routes.js (rows of 4s-aa-etu-1) =====
[
 {
  "q": "1",
  "graph": {
   "template": "fn_limit_lines",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "name": "f",
    "at": "-inf",
    "value": "-inf",
    "goals": [
     "x*(1+3/x^2)/(1+1/x)"
    ]
   }
  },
  "examples": [
   [
    "rewrite",
    "lim(x→-∞)f(x)=lim(x→-∞)x*(1+3/x^2)/(1+1/x)"
   ],
   [
    "limit",
    "lim(x→-∞)x*(1+3/x^2)/(1+1/x)=-∞"
   ]
  ]
 },
 {
  "q": "1",
  "graph": {
   "template": "fn_limit_lines",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "name": "f",
    "at": "+inf",
    "value": "+inf",
    "goals": [
     "x*(1+3/x^2)/(1+1/x)"
    ]
   }
  },
  "examples": [
   [
    "rewrite",
    "lim(x→+∞)f(x)=lim(x→+∞)x*(1+3/x^2)/(1+1/x)"
   ],
   [
    "limit",
    "lim(x→+∞)x*(1+3/x^2)/(1+1/x)=+∞"
   ]
  ]
 },
 {
  "q": "1",
  "graph": {
   "template": "fn_limit_lines",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "name": "f",
    "at": -1,
    "side": "left",
    "value": "-inf"
   }
  },
  "examples": [
   [
    "limit",
    "lim(x→-1⁻)f(x)=-∞"
   ]
  ]
 },
 {
  "q": "1",
  "graph": {
   "template": "fn_limit_lines",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "name": "f",
    "at": -1,
    "side": "right",
    "value": "+inf"
   }
  },
  "examples": [
   [
    "limit",
    "lim(x→-1⁺)f(x)=+∞"
   ]
  ]
 },
 {
  "q": "2a",
  "graph": {
   "template": "fn_rewrite",
   "args": {
    "ref": "x^2+3",
    "target": "(x-1)(x+1)+4",
    "given": false
   }
  },
  "examples": [
   [
    "rewrite",
    "x^2+3=x^2-1+4=(x-1)(x+1)+4"
   ]
  ]
 },
 {
  "q": "2a",
  "graph": {
   "template": "fn_rewrite",
   "args": {
    "ref": "(x^2+3)/(x+1)",
    "name": "f",
    "target": "x-1+4/(x+1)",
    "given": false,
    "exclude": [
     -1
    ]
   }
  },
  "examples": [
   [
    "rewrite",
    "(x^2+3)/(x+1)=x-1+4/(x+1)"
   ]
  ]
 },
 {
  "q": "2b",
  "graph": {
   "template": "fn_limit_lines",
   "args": {
    "expr": "4/(x+1)",
    "at": "-inf",
    "value": "0"
   }
  },
  "examples": [
   [
    "limit",
    "lim(x→-∞)4/(x+1)=0"
   ]
  ]
 },
 {
  "q": "2b",
  "graph": {
   "template": "fn_limit_lines",
   "args": {
    "expr": "4/(x+1)",
    "at": "+inf",
    "value": "0"
   }
  },
  "examples": [
   [
    "limit",
    "lim(x→+∞)4/(x+1)=0"
   ]
  ]
 },
 {
  "q": "2c",
  "graph": {
   "template": "fn_relation",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "name": "f",
    "lhs": "f(x)-(x-1)",
    "rel": "<",
    "rhs": "0",
    "on": {
     "from": "-inf",
     "to": -1,
     "closed": [
      false,
      false
     ]
    },
    "rewriteGoals": [
     "4/(x+1)"
    ]
   }
  },
  "examples": [
   [
    "rewrite",
    "(x^2+3)/(x+1)-(x-1)=4/(x+1)"
   ],
   [
    "compare",
    "4/(x+1)<0"
   ]
  ]
 },
 {
  "q": "2c",
  "graph": {
   "template": "fn_relation",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "name": "f",
    "lhs": "f(x)-(x-1)",
    "rel": ">",
    "rhs": "0",
    "on": {
     "from": -1,
     "to": "+inf",
     "closed": [
      false,
      false
     ]
    },
    "rewriteGoals": [
     "4/(x+1)"
    ]
   }
  },
  "examples": [
   [
    "rewrite",
    "(x^2+3)/(x+1)-(x-1)=4/(x+1)"
   ],
   [
    "compare",
    "4/(x+1)>0"
   ]
  ]
 },
 {
  "q": "3a",
  "graph": {
   "template": "fn_derivative",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "exclude": [
     -1
    ],
    "inner": "2x",
    "innerOf": "x^2+3",
    "target": "(x^2+2x-3)/(x+1)^2",
    "given": true,
    "goals": [
     "(2x(x+1)-(x^2+3))/(x+1)^2"
    ]
   }
  },
  "examples": [
   [
    "inner",
    "2x"
   ],
   [
    "derive",
    "(2x(x+1)-(x^2+3))/(x+1)^2=(2x^2+2x-x^2-3)/(x+1)^2=(x^2+2x-3)/(x+1)^2"
   ]
  ]
 },
 {
  "q": "3b",
  "graph": {
   "template": "fn_variation",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "at": -3,
    "top": [
     -6,
     1
    ],
    "at2": 1,
    "top2": [
     2,
     1
    ]
   }
  },
  "examples": [
   [
    "top",
    "-6"
   ],
   [
    "top2",
    "2"
   ]
  ]
 },
 {
  "q": "4",
  "graph": {
   "template": "fn_rewrite",
   "args": {
    "ref": "((-2-x)^2+3)/(-1-x)+(x^2+3)/(x+1)",
    "target": "-4",
    "given": false,
    "exclude": [
     -1
    ]
   }
  },
  "examples": [
   [
    "rewrite",
    "((-2-x)^2+3)/(-1-x)+(x^2+3)/(x+1)=-4"
   ]
  ]
 },
 {
  "q": "5",
  "graph": {
   "template": "fn_tangent",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "name": "f",
    "at": 0,
    "deriv": "(x^2+2x-3)/(x+1)^2",
    "exclude": [
     -1
    ],
    "target": "-3x+3",
    "valueExact": "3"
   }
  },
  "examples": [
   [
    "slope",
    "-3"
   ],
   [
    "value",
    "3"
   ],
   [
    "line",
    "-3(x-0)+3=-3x+3"
   ]
  ]
 },
 {
  "q": "6",
  "graph": {
   "template": "fn_sketch",
   "args": {
    "expr": "(x^2+3)/(x+1)"
   }
  }
 },
 {
  "q": "7",
  "graph": {
   "template": "curve_read",
   "args": {
    "expr": "(x^2+3)/(x+1)",
    "reads": [
     {
      "kind": "count",
      "on": [
       {
        "from": "-inf",
        "to": -1,
        "closed": [
         false,
         false
        ]
       },
       {
        "from": -1,
        "to": "+inf",
        "closed": [
         false,
         false
        ]
       }
      ],
      "cases": [
       {
        "below": -6,
        "count": 2
       },
       {
        "at": -6,
        "count": 1
       },
       {
        "between": [
         -6,
         2
        ],
        "count": 0
       },
       {
        "at": 2,
        "count": 1
       },
       {
        "above": 2,
        "count": 2
       }
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "read1",
    "2"
   ],
   [
    "read2",
    "1"
   ],
   [
    "read3",
    "0"
   ],
   [
    "read4",
    "1"
   ],
   [
    "read5",
    "2"
   ]
  ]
 }
]

