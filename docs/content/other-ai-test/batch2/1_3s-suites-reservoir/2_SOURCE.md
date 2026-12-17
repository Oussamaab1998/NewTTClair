# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/content/other-ai-test/batch2_sources/RESERVOIR.md (chapter header) =====
# 3ème année secondaire — Suites réelles et limites

Exercice original pour le programme commun T8 de Mathématiques, Sciences expérimentales, Sciences techniques et Sciences de l’informatique. En Maths et Sc. exp., le chapitre est « Limites de suites réelles ». En Tech et Info, c’est « Suites réelles ». On utilise une suite géométrique auxiliaire, sa limite et sa somme. Aucune récurrence ni aucun logarithme ne sont nécessaires. Relecture enseignante en attente (`reviewed: false`).

===== FILE: docs/content/other-ai-test/batch2_sources/RESERVOIR.md#Exercice 4 =====
## Exercice 4 — Un réservoir alimenté chaque jour

Un réservoir contient initialement 39 litres d’eau. Chaque jour, on retire le tiers de l’eau présente, puis on ajoute 4 litres. On note uₙ le volume d’eau, en litres, après n jours. Ainsi, u₀ = 39.

1. Justifier que uₙ₊₁ = (2/3)uₙ + 4 pour tout n ∈ ℕ. Calculer u₁ et u₂.
2. On pose vₙ = uₙ − 12 pour tout n ∈ ℕ.
   a) Montrer que (vₙ) est géométrique. Préciser sa raison et son premier terme.
   b) Exprimer vₙ puis uₙ en fonction de n.
3. a) Déterminer les limites de (vₙ) et de (uₙ). Interpréter ce dernier résultat.
   b) Calculer uₙ₊₁ − uₙ en fonction de n et en déduire le sens de variation de (uₙ).
4. On pose Sₙ = v₀ + v₁ + … + vₙ. Exprimer Sₙ en fonction de n, puis calculer sa limite.
5. À partir de quel jour le volume d’eau reste-t-il strictement inférieur à 18 litres ? Justifier la réponse.

### Corrigé

**1.** Après le retrait, il reste (2/3)uₙ litres. L’ajout se fait ensuite, donc uₙ₊₁ = (2/3)uₙ + 4. On obtient u₁ = 26 + 4 = 30 et u₂ = 20 + 4 = 24.

**2.a)** vₙ₊₁ = (2/3)uₙ + 4 − 12 = (2/3)(uₙ − 12) = (2/3)vₙ. La raison est 2/3 et v₀ = 39 − 12 = 27.

**2.b)** vₙ = 27(2/3)ⁿ et uₙ = 12 + 27(2/3)ⁿ.

**3.a)** Comme 0 < 2/3 < 1, (2/3)ⁿ tend vers 0. Ainsi vₙ tend vers 0 et uₙ vers 12. Le volume se rapproche de 12 litres et reste supérieur à 12 litres à tout rang fini.

**3.b)** uₙ₊₁ − uₙ = 27(2/3)ⁿ(2/3 − 1) = −9(2/3)ⁿ < 0. La suite (uₙ) est strictement décroissante.

**4.** On additionne n + 1 termes. Sₙ = 27(1 − (2/3)ⁿ⁺¹)/(1 − 2/3) = 81(1 − (2/3)ⁿ⁺¹). Sa limite est 81.

**5.** u₃ = 20 et u₄ = 52/3. Comme 52/3 < 18 < 20 et que la suite est strictement décroissante, le quatrième jour est le premier qui convient et tous les jours suivants conviennent aussi.

===== FILE: docs/content/other-ai-test/batch2_sources/check_reservoir.py =====
"""Check the reservoir exercise by exact recurrence and geometric identities."""
from fractions import Fraction as F

q = 1 - F(1, 3)
fixed = 4 / (1 - q)
u = F(39)
v0 = u - fixed
assert 0 < q < 1 and fixed == 12 and v0 == 27
assert v0 / (1 - q) == 81
total = 0
first_below = None
for n in range(101):
    v = u - fixed
    total += v
    nxt = u - u / 3 + 4
    assert v == 27 * q**n > 0
    assert nxt - fixed == q * v
    assert nxt - u == -9 * q**n < 0
    assert total == 81 * (1 - q**(n + 1))
    assert (u < 18) == (n >= 4)
    if n < 5:
        assert u == [39, 30, 24, 20, F(52, 3)][n]
    if u < 18 and first_below is None:
        first_below = n
    u = nxt
assert first_below == 4
print('Reservoir checks passed for n = 0 through 100 with exact fractions.')

===== FILE: docs/content/other-ai-test/batch2_sources/routes.js (rows of 3s-suites-reservoir) =====
[
 {
  "q": "1",
  "graph": {
   "template": "seq_terms",
   "args": {
    "sequences": {
     "u": {
      "u0": "39",
      "f": "2x/3+4"
     },
     "v": {
      "of": "x-12"
     },
     "S": {
      "sum": "v"
     }
    },
    "ask": [
     1,
     2
    ]
   }
  },
  "examples": [
   [
    "term1",
    "u(1)=2*39/3+4=30"
   ],
   [
    "term2",
    "u(2)=2*30/3+4=24"
   ]
  ]
 },
 {
  "q": "2a",
  "graph": {
   "template": "seq_basic",
   "args": {
    "sequences": {
     "u": {
      "u0": "39",
      "f": "2x/3+4"
     },
     "v": {
      "of": "x-12"
     },
     "S": {
      "sum": "v"
     }
    },
    "name": "v",
    "nature": "geometric",
    "ratio": "2/3",
    "ask": [
     "relation",
     "first"
    ]
   }
  },
  "examples": [
   [
    "relation",
    "v(n+1)=u(n+1)-12=2u(n)/3-8=(2/3)(u(n)-12)=(2/3)v(n)"
   ],
   [
    "first",
    "v(0)=39-12=27"
   ]
  ]
 },
 {
  "q": "2b",
  "graph": {
   "template": "seq_lines",
   "args": {
    "sequences": {
     "u": {
      "u0": "39",
      "f": "2x/3+4"
     },
     "v": {
      "of": "x-12"
     },
     "S": {
      "sum": "v"
     }
    },
    "cards": [
     "step1",
     "step2",
     "step3"
    ],
    "steps": [
     {
      "kind": "line",
      "ref": "v(n)",
      "mode": "terms",
      "goals": [
       "27(2/3)^n"
      ],
      "finals": [
       []
      ],
      "card": "step1"
     },
     {
      "kind": "line",
      "ref": "u(n)",
      "mode": "terms",
      "goals": [
       "12+27(2/3)^n"
      ],
      "finals": [
       []
      ],
      "card": "step2"
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "v(n)=27(2/3)^n"
   ],
   [
    "step2",
    "u(n)=12+27(2/3)^n"
   ]
  ]
 },
 {
  "q": "3a",
  "graph": {
   "template": "seq_lines",
   "args": {
    "sequences": {
     "u": {
      "u0": "39",
      "f": "2x/3+4"
     },
     "v": {
      "of": "x-12"
     },
     "S": {
      "sum": "v"
     }
    },
    "cards": [
     "step1",
     "step2",
     "step3"
    ],
    "steps": [
     {
      "kind": "limit",
      "target": "v(n)",
      "value": "0",
      "card": "step1"
     },
     {
      "kind": "limit",
      "target": "u(n)",
      "value": "12",
      "card": "step2"
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "lim(n→+∞)v(n)=0"
   ],
   [
    "step2",
    "lim(n→+∞)u(n)=12"
   ]
  ]
 },
 {
  "q": "3b",
  "graph": {
   "template": "seq_lines",
   "args": {
    "sequences": {
     "u": {
      "u0": "39",
      "f": "2x/3+4"
     },
     "v": {
      "of": "x-12"
     },
     "S": {
      "sum": "v"
     }
    },
    "cards": [
     "step1",
     "step2",
     "step3"
    ],
    "steps": [
     {
      "kind": "line",
      "ref": "u(n+1)-u(n)",
      "mode": "terms",
      "goals": [
       "-9(2/3)^n"
      ],
      "finals": [
       []
      ],
      "card": "step1"
     },
     {
      "kind": "claim",
      "claim": "u(n+1)-u(n)<0",
      "base": "u",
      "on": {
       "from": 12,
       "to": 39,
       "fromOpen": true
      },
      "card": "step2"
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "u(n+1)-u(n)=-9(2/3)^n"
   ],
   [
    "step2",
    "u(n+1)-u(n)<0"
   ]
  ]
 },
 {
  "q": "4",
  "graph": {
   "template": "seq_lines",
   "args": {
    "sequences": {
     "u": {
      "u0": "39",
      "f": "2x/3+4"
     },
     "v": {
      "of": "x-12"
     },
     "S": {
      "sum": "v"
     }
    },
    "cards": [
     "step1",
     "step2",
     "step3"
    ],
    "steps": [
     {
      "kind": "line",
      "ref": "S(n)",
      "mode": "terms",
      "goals": [
       "81(1-(2/3)^(n+1))"
      ],
      "finals": [
       []
      ],
      "card": "step1"
     },
     {
      "kind": "limit",
      "target": "(2/3)^(n+1)",
      "value": "0",
      "card": "step2"
     },
     {
      "kind": "limit",
      "target": "S(n)",
      "value": "81",
      "card": "step3"
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "S(n)=81(1-(2/3)^(n+1))"
   ],
   [
    "step2",
    "lim(n→+∞)(2/3)^(n+1)=0"
   ],
   [
    "step3",
    "lim(n→+∞)S(n)=81"
   ]
  ]
 },
 {
  "q": "5",
  "graph": {
   "template": "seq_terms",
   "args": {
    "sequences": {
     "u": {
      "u0": "39",
      "f": "2x/3+4"
     },
     "v": {
      "of": "x-12"
     },
     "S": {
      "sum": "v"
     }
    },
    "ask": [
     3,
     4
    ]
   }
  },
  "examples": [
   [
    "term1",
    "u(3)=2*24/3+4=20"
   ],
   [
    "term2",
    "u(4)=2*20/3+4=52/3"
   ]
  ]
 }
]

