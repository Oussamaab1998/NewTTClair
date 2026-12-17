# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/2sc/T1_CH03_POLYNOMES.md (chapter header) =====
# 2ème Sciences — Tome 1, Chapitre 3 : Notion de polynômes

- reviewed: false (à faire relire par un professeur de mathématiques)
- Sources (A5, D128, 2026-12-07) : `docs/content/sources/2s-sc.md`, chapitre 3 (types, niveaux et « Proposed 3 »). Niveaux : Ex1 devoir (gardé) ; Ex2 base (nouveau, remplace « Un bac en tôle », histoire absente des devoirs) ; Ex3 difficile (nouveau : racines communes, domaine d'une racine carrée, valeurs entières).
- Programme sept. 2005 (2ème Sciences et Technologie de l'informatique), p. 20, activités algébriques : notion de polynômes. Aptitudes : reconnaître un zéro d'un polynôme, factoriser un polynôme connaissant un ou plusieurs de ses zéros, déterminer le signe d'une expression algébrique, résoudre des inéquations se ramenant au second degré, résoudre des problèmes d'optimisation, modéliser des situations réelles.
- Manuel CNP (tome 1, p. 37–54) : notion de fonction (ensemble de définition, image, antécédent), fonction polynôme et coefficients, polynôme nul, égalité de deux polynômes (mêmes coefficients), degré (le degré d'un produit est la somme des degrés), racine ou zéro d'un polynôme, factorisation par (x − α) quand α est une racine (méthode d'identification ; la division est présentée en « Math et culture »), un polynôme de degré n admet au plus n racines (admis), fonctions rationnelles (ensemble de définition, simplification, signe).
- Outils autorisés : ce chapitre, les chapitres 1 et 2 (trinôme : discriminant, discriminant réduit, factorisation, signe) et les acquis de 1ère année (diviseurs d'un entier).
- Notation : d°(P) est le degré du polynôme P ; || dans un tableau de signe marque une valeur interdite.
- Toutes les valeurs sont vérifiées par `check_t1_ch03.py` (calcul exact en fractions ; énumération des entiers pour l'exercice 3).

---

===== FILE: docs/exercises/2sc/T1_CH03_POLYNOMES.md#Exercice 1 =====
## Exercice 1 — Racine, factorisation, signe, fonction rationnelle

Soit a un réel et P le polynôme défini sur ℝ par

    P(x) = 2x³ + ax² − 11x + 6

1. Déterminer a pour que 3 soit une racine de P.

Dans la suite, a = −3, donc P(x) = 2x³ − 3x² − 11x + 6.

2. a) Déterminer trois réels m, n et p tels que, pour tout réel x, P(x) = (x − 3)(mx² + nx + p).
   b) Écrire P(x) comme un produit de trois binômes du premier degré, puis résoudre l'équation P(x) = 0.
3. Dresser le tableau de signe de P(x). En déduire les solutions de l'inéquation P(x) > 0.
4. Soit Q le polynôme défini par Q(x) = (x² + 1)P(x) − 2x⁵.
   a) Sans développer complètement, déterminer le degré de Q et le coefficient de son terme de plus haut degré.
   b) Calculer Q(3). Le réel 3 est-il une racine de Q ?
5. Soit f la fonction définie par f(x) = P(x) / (x² − 9).
   a) Déterminer l'ensemble de définition D de f.
   b) Montrer que pour tout x de D, f(x) = (x + 2)(2x − 1) / (x + 3).
   c) Résoudre l'inéquation f(x) ≤ 0.
   d) Déterminer les antécédents de 0 par f.

### Corrigé

**1.** P(3) = 2 × 27 + 9a − 33 + 6 = 27 + 9a.
3 est une racine de P ⟺ P(3) = 0 ⟺ 27 + 9a = 0 ⟺ a = −3.

**2. a)** Pour tout réel x : (x − 3)(mx² + nx + p) = mx³ + (n − 3m)x² + (p − 3n)x − 3p.
Deux polynômes sont égaux si et seulement si leurs coefficients de même degré sont égaux :

    m = 2 ;   n − 3m = −3 ;   p − 3n = −11 ;   −3p = 6

On obtient m = 2, n = 3, p = −2 (et −3p = 6 est bien vérifié). Donc P(x) = (x − 3)(2x² + 3x − 2).

**b)** Pour 2x² + 3x − 2 : Δ = 9 + 16 = 25, donc les racines sont (−3 − 5)/4 = −2 et (−3 + 5)/4 = 1/2.
2x² + 3x − 2 = 2(x + 2)(x − 1/2) = (x + 2)(2x − 1), d'où

    P(x) = (x − 3)(x + 2)(2x − 1)

Un produit est nul si et seulement si l'un des facteurs est nul : S = {−2 ; 1/2 ; 3}. (P est de degré 3, il n'a pas d'autre racine.)

**3.**

    x      |   −∞            −2           1/2            3             +∞
    x + 2  |          −      0      +             +             +
    2x − 1 |          −             −      0      +             +
    x − 3  |          −             −             −      0      +
    P(x)   |          −      0      +      0      −      0      +

P(x) > 0 ⟺ x ∈ ]−2, 1/2[ ∪ ]3, +∞[.

**4. a)** (x² + 1)P(x) est le produit d'un polynôme de degré 2 et d'un polynôme de degré 3 : il est de degré 5 et son terme de plus haut degré est x² × 2x³ = 2x⁵. En retranchant 2x⁵, ce terme disparaît : Q n'est pas de degré 5.
Le terme en x⁴ de (x² + 1)P(x) vient seulement de x² × (−3x²) = −3x⁴ (car P n'a pas de terme en x⁴). Donc d°(Q) = 4 et le coefficient du terme de plus haut degré est −3.
(Développement complet, pour contrôle : Q(x) = −3x⁴ − 9x³ + 3x² − 11x + 6.)

**b)** Q(3) = (9 + 1) × P(3) − 2 × 3⁵ = 10 × 0 − 486 = −486.
Q(3) ≠ 0 : 3 n'est pas une racine de Q.

**5. a)** x² − 9 = (x − 3)(x + 3) = 0 ⟺ x = 3 ou x = −3. Donc D = ℝ \ {−3 ; 3}.

**b)** Pour x ∈ D, x − 3 ≠ 0, donc

    f(x) = (x − 3)(x + 2)(2x − 1) / ((x − 3)(x + 3)) = (x + 2)(2x − 1) / (x + 3)

**c)** On étudie le signe sur D (les valeurs −3 et 3 sont interdites) :

    x      |   −∞            −3            −2           1/2            3             +∞
    x + 2  |          −             −      0      +             +             +
    2x − 1 |          −             −             −      0      +             +
    x + 3  |          −      0      +             +             +             +
    f(x)   |          −      ||     +      0      −      0      +      ||     +

f(x) ≤ 0 ⟺ x ∈ ]−∞, −3[ ∪ [−2, 1/2].

**d)** f(x) = 0 ⟺ x ∈ D et (x + 2)(2x − 1) = 0 ⟺ x = −2 ou x = 1/2.
Les antécédents de 0 par f sont −2 et 1/2. Attention : 3 est une racine de P, mais 3 n'appartient pas à D, donc 3 n'a pas d'image par f.

---

===== FILE: docs/exercises/2sc/check_t1_ch03.py =====
"""Checks every value and identity used in 2eme Sciences, tome 1, chapitre 3 (Notion de polynomes)."""
from fractions import Fraction as F
import math, random

random.seed(3)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1


# polynomials as coefficient lists, constant term first
def trim(a):
    a = [F(c) for c in a]
    while a and a[-1] == 0:
        a.pop()
    return a
def pmul(a, b):
    r = [F(0)] * (len(a) + len(b) - 1)
    for i, x in enumerate(a):
        for j, y in enumerate(b):
            r[i + j] += F(x) * F(y)
    return trim(r)
def psub(a, b):
    n = max(len(a), len(b))
    a, b = list(a) + [0] * (n - len(a)), list(b) + [0] * (n - len(b))
    return trim([F(x) - F(y) for x, y in zip(a, b)])
def ev(a, x):
    r = 0
    for c in reversed(a):
        r = r * x + c
    return r


class R:
    """Exact number p + q*sqrt(d) with p, q rational and d a fixed non-square integer."""
    def __init__(self, p, q=0, d=65):
        self.p, self.q, self.d = F(p), F(q), d
    def _c(self, o):
        if isinstance(o, R):
            if o.d != self.d:
                raise ValueError("different radicands")
            return o
        return R(o, 0, self.d)
    def __add__(self, o):
        o = self._c(o); return R(self.p + o.p, self.q + o.q, self.d)
    __radd__ = __add__
    def __neg__(self):
        return R(-self.p, -self.q, self.d)
    def __sub__(self, o):
        return self + (-self._c(o))
    def __rsub__(self, o):
        return self._c(o) - self
    def __mul__(self, o):
        o = self._c(o)
        return R(self.p * o.p + self.q * o.q * self.d, self.p * o.q + self.q * o.p, self.d)
    __rmul__ = __mul__
    def sign(self):
        p, q, d = self.p, self.q, self.d
        sp, sq = (p > 0) - (p < 0), (q > 0) - (q < 0)
        if sq == 0:
            return sp
        if sp == 0 or sp == sq:
            return sq
        return sp if p * p > q * q * d else sq
    def __eq__(self, o):
        o = self._c(o); return self.p == o.p and self.q == o.q
    def __lt__(self, o): return (self - o).sign() < 0
    def __le__(self, o): return (self - o).sign() <= 0
    def __gt__(self, o): return (self - o).sign() > 0
    def __ge__(self, o): return (self - o).sign() >= 0
    def __float__(self): return float(self.p) + float(self.q) * math.sqrt(self.d)
    __hash__ = None


rats = [F(random.randint(-90, 90), random.randint(1, 13)) for _ in range(300)]
for _ in range(400):
    z = R(F(random.randint(-50, 50), random.randint(1, 9)), F(random.randint(-50, 50), random.randint(1, 9)))
    v = float(z.p) + float(z.q) * math.sqrt(65)
    check(z.sign() == ((v > 0) - (v < 0)), "R.sign agrees with floats")
for _ in range(50):
    a, b = [F(random.randint(-9, 9)) for _ in range(4)], [F(random.randint(-9, 9)) for _ in range(3)]
    x = random.choice(rats)
    check(ev(pmul(a, b), x) == ev(a, x) * ev(b, x), "pmul self-test")

# ---------- Ex1 : P(x) = 2x^3 + a x^2 - 11x + 6
for a in range(-30, 31):
    Pa = [6, -11, a, 2]
    check(ev(Pa, 3) == 27 + 9 * a, "1 P(3) = 27 + 9a")
    check((ev(Pa, 3) == 0) == (a == -3), "1 3 racine <=> a = -3")
P = trim([6, -11, -3, 2])
m = 2
n = -3 + 3 * m
p = -11 + 3 * n
check((m, n, p) == (2, 3, -2) and -3 * p == 6, "2a identification m = 2, n = 3, p = -2 (consistent)")
check(pmul([-3, 1], [p, n, m]) == P, "2a P(x) = (x - 3)(2x^2 + 3x - 2)")
check(3 ** 2 - 4 * 2 * (-2) == 25 and F(-3 - 5, 4) == -2 and F(-3 + 5, 4) == F(1, 2), "2b racines du trinome -2 et 1/2")
check(pmul([2, 1], [-1, 2]) == trim([-2, 3, 2]), "2b 2x^2 + 3x - 2 = (x + 2)(2x - 1)")
check(pmul(pmul([-3, 1], [2, 1]), [-1, 2]) == P, "2b P(x) = (x - 3)(x + 2)(2x - 1)")
grid = [F(k, 4) for k in range(-40, 41)]
check([x for x in grid if ev(P, x) == 0] == [-2, F(1, 2), 3], "2b S = {-2, 1/2, 3}")
for x in grid + rats:
    check((ev(P, x) > 0) == (-2 < x < F(1, 2) or x > 3), "3 P(x) > 0 <=> x in ]-2, 1/2[ U ]3, +inf[")
    check((ev(P, x) < 0) == (x < -2 or F(1, 2) < x < 3), "3 P(x) < 0 on ]-inf, -2[ U ]1/2, 3[")
Q = psub(pmul([1, 0, 1], P), [0, 0, 0, 0, 0, 2])
check(Q == trim([6, -11, 3, -9, -3]), "4a Q(x) = -3x^4 - 9x^3 + 3x^2 - 11x + 6")
check(len(Q) - 1 == 4 and Q[-1] == -3, "4a degre 4, coefficient -3")
check(len(pmul([1, 0, 1], P)) - 1 == 5 and pmul([1, 0, 1], P)[-1] == 2, "4a (x^2 + 1)P(x) has degree 5, leading 2")
for x in rats:
    check((x * x + 1) * ev(P, x) - 2 * x ** 5 == -3 * x ** 4 - 9 * x ** 3 + 3 * x * x - 11 * x + 6, "4a Q identity at random x")
check(ev(Q, 3) == -486 and 10 * ev(P, 3) - 2 * 3 ** 5 == -486, "4b Q(3) = -486")
fD = [x for x in grid + rats if x * x != 9]
check(3 * 3 - 9 == 0 and (-3) * (-3) - 9 == 0, "5a x^2 - 9 = 0 <=> x = +-3")
for x in fD:
    fx = ev(P, x) / (x * x - 9)
    check(fx == (x + 2) * (2 * x - 1) / (x + 3), "5b f(x) = (x + 2)(2x - 1)/(x + 3)")
    check((fx <= 0) == (x < -3 or -2 <= x <= F(1, 2)), "5c f(x) <= 0 <=> x in ]-inf, -3[ U [-2, 1/2]")
check(sorted(set(x for x in fD if ev(P, x) == 0)) == [-2, F(1, 2)], "5d antecedents de 0 : -2 et 1/2")
check(ev(P, 3) == 0 and 3 * 3 - 9 == 0, "5d 3 is a root of P but not in D")

# ---------- Ex2 (A5) : base, P(x) = x^3 - 2x^2 - 5x + 6
P2 = [6, -5, -2, 1]
grid = [F(k, 4) for k in range(-40, 41)] + [F(random.randint(-90, 90), random.randint(1, 13)) for _ in range(200)]
check(ev(P2, 1) == 0, "1a P(1) = 0")
check(pmul([-1, 1], [-6, -1, 1]) == trim(P2), "1b P = (x - 1)(x^2 - x - 6)")
check(pmul([2, 1], [-3, 1]) == trim([-6, -1, 1]), "2a x^2 - x - 6 = (x + 2)(x - 3)")
check(pmul(pmul([-1, 1], [2, 1]), [-3, 1]) == trim(P2), "2b P = (x - 1)(x + 2)(x - 3)")
check({x for x in grid if ev(P2, x) == 0} == {-2, 1, 3}, "2b roots")
check(all((ev(P2, x) <= 0) == (x <= -2 or 1 <= x <= 3) for x in grid), "3 P <= 0 on ]-inf, -2] U [1, 3]")

# ---------- Ex3 (A5) : difficile, P = x^3 - 3x^2 - 4x + 12, Q = x^3 + x^2 - 4x - 4
P3, Q3 = [12, -4, -3, 1], [-4, -4, 1, 1]
check(psub(P3, Q3) == trim([16, 0, -4]), "1a P - Q = -4x^2 + 16")
check(all(ev(P3, a) == 0 for a in (2, -2)) and all(ev(Q3, a) == 0 for a in (2, -2)), "1b 2 and -2 common roots")
check({x for x in grid if ev(P3, x) == 0 and ev(Q3, x) == 0} == {2, -2}, "1 common roots exactly 2, -2")
check(pmul([-4, 0, 1], [-3, 1]) == trim(P3) and pmul([-4, 0, 1], [1, 1]) == trim(Q3), "2 factorisations")
check({x for x in grid if ev(Q3, x) == 0} == {-2, -1, 2}, "3a D = R minus {-2, -1, 2}")
D3 = [x for x in grid if x not in (-2, -1, 2)]
check(all(ev(P3, x) / ev(Q3, x) == (x - 3) / (x + 1) for x in D3), "3b simplification")
check(all((ev(P3, x) / ev(Q3, x) >= 0) == (x < -1 or x >= 3) for x in D3), "4 f >= 0 <=> x < -1 or x >= 3 (on D)")
dom_g = lambda x: x not in (-2, -1, 2) and ev(P3, x) / ev(Q3, x) >= 0
check(all(dom_g(x) == ((x < -1 and x != -2) or x >= 3) for x in grid), "4 D_g")
check(all(1 - F(4) / (x + 1) == (x - 3) / (x + 1) for x in D3), "5a f = 1 - 4/(x + 1)")
ints = [n for n in range(-60, 61) if n not in (-2, -1, 2)]
good = [n for n in ints if (F(ev(P3, n)) / ev(Q3, n)).denominator == 1]
check(good == [-5, -3, 0, 1, 3], "5b integers n with f(n) integer")
check([F(n - 3, n + 1) for n in good] == [2, 3, -3, -1, 0], "5b values")

# ---------- A6 row 14 : Ex3 Q2 step by step, P = (x - 2)P1, Q = (x - 2)Q1
P1, Q1 = [-6, -1, 1], [2, 3, 1]
check(pmul([-2, 1], P1) == trim(P3) and pmul([-2, 1], Q1) == trim(Q3), "A6 P = (x - 2)P1, Q = (x - 2)Q1")
check(ev(P1, -2) == 0 and ev(Q1, -2) == 0, "A6 P1(-2) = 0, Q1(-2) = 0")
check(pmul([2, 1], [-3, 1]) == trim(P1) and pmul([2, 1], [1, 1]) == trim(Q1), "A6 P1 = (x + 2)(x - 3), Q1 = (x + 2)(x + 1)")

print(f"all {ok} checks passed")

===== FILE: docs/content/other-ai-test/batch4_sources/routes.js (rows of 2s-t1-ch03-1) =====
[
 {
  "q": "1",
  "focus": "Use P(3) = 0 before fixing the parameter. Reduce to 9a + 27 = 0.",
  "plan": [
   "rewrite",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "fn_equiv",
   "args": {
    "start": "2*3^3+9a-11*3+6=0",
    "goals": [
     "a=-3"
    ],
    "variable": "a"
   }
  },
  "examples": [
   [
    "solve",
    "a=-3"
   ]
  ],
  "incorrect": "a=3",
  "wrongExamples": [
   [
    "solve",
    "a=3"
   ]
  ]
 },
 {
  "q": "2a",
  "focus": "Check the root by substitution, then match coefficients in descending order. Finish by identifying the three requested numbers.",
  "plan": [
   "method",
   "check",
   "factor",
   "conclude"
  ],
  "graph": {
   "template": "poly_divide",
   "args": {
    "expr": "2x^3-3x^2-11x+6",
    "root": "3",
    "quotient": "2x^2+3x-2",
    "name": "g"
   }
  },
  "examples": [
   [
    "check",
    "54-27-33+6=0"
   ],
   [
    "factor",
    "(x-3)(2x^2+3x-2)"
   ]
  ],
  "incorrect": "54-27-33+6=1",
  "wrongExamples": [
   [
    "check",
    "54-27-33+6=1"
   ],
   [
    "factor",
    "(x-3)(2x^2-3x-2)"
   ]
  ]
 },
 {
  "q": "2b",
  "focus": "Use the quotient from 2.a. Check the factor 2 in the leading term and keep x − 3.",
  "plan": [
   "idea",
   "rewrite",
   "conclude"
  ],
  "graph": {
   "template": "poly_rewrite",
   "args": {
    "expr": "2x^3-3x^2-11x+6",
    "to": "factored",
    "goals": [
     "(x-3)(x+2)(2x-1)"
    ]
   }
  },
  "examples": [
   [
    "rewrite",
    "2x^3-3x^2-11x+6=(x-3)(x+2)(2x-1)"
   ]
  ],
  "incorrect": "2x^3-3x^2-11x+6=(x-3)(x-2)(2x+1)",
  "wrongExamples": [
   [
    "rewrite",
    "2x^3-3x^2-11x+6=(x-3)(x-2)(2x+1)"
   ]
  ]
 },
 {
  "q": "2b",
  "focus": "Solve each linear equation, including 2x − 1 = 0.",
  "plan": [
   "rewrite",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "fn_equiv",
   "args": {
    "start": "(x-3)(x+2)(2x-1)=0",
    "goals": [
     "S={-2;1/2;3}"
    ],
    "set": true
   }
  },
  "examples": [
   [
    "solve",
    "S={-2;1/2;3}"
   ]
  ],
  "incorrect": "S={-2;2;3}",
  "wrongExamples": [
   [
    "solve",
    "S={-2;2;3}"
   ]
  ]
 },
 {
  "q": "3",
  "focus": "Check the leading sign and remove every root for a strict inequality.",
  "plan": [
   "values",
   "table",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "poly_sign",
   "args": {
    "factors": [
     {
      "expr": "x+2"
     },
     {
      "expr": "2x-1"
     },
     {
      "expr": "x-3"
     }
    ],
    "start": "2x^3-3x^2-11x+6>0",
    "goals": [
     "S=]-2;1/2[∪]3;+∞["
    ]
   }
  },
  "examples": [
   [
    "table",
    "tableau x: -2;1/2;3 | r1: - 0 + . + . + | r2: - . - 0 + . + | r3: - . - . - 0 + | p: - 0 + 0 - 0 +"
   ],
   [
    "solve",
    "S=]-2;1/2[∪]3;+∞["
   ]
  ],
  "incorrect": "tableau x: -2;1/2;3 | r1: + 0 + . + . + | r2: - . - 0 + . + | r3: - . - . - 0 + | p: - 0 + 0 - 0 +",
  "wrongExamples": [
   [
    "table",
    "tableau x: -2;1/2;3 | r1: + 0 + . + . + | r2: - . - 0 + . + | r3: - . - . - 0 + | p: - 0 + 0 - 0 +"
   ],
   [
    "solve",
    "S=[-2;1/2]∪[3;+∞["
   ]
  ]
 },
 {
  "q": "4a",
  "focus": "Isolate only terms of degree at least four. Explain why all remaining contributions have degree at most three. Give degree and leading coefficient separately.",
  "plan": [
   "idea",
   "rewrite",
   "conclude"
  ],
  "graph": {
   "template": "fn_rewrite",
   "args": {
    "ref": "x^2*(2x^3-3x^2)-2x^5",
    "target": "-3x^4",
    "given": true
   }
  },
  "examples": [
   [
    "rewrite",
    "x^2*(2x^3-3x^2)-2x^5=2x^5-3x^4-2x^5=-3x^4"
   ]
  ],
  "incorrect": "x^2*(2x^3-3x^2)-2x^5=-3x^2",
  "wrongExamples": [
   [
    "rewrite",
    "x^2*(2x^3-3x^2)-2x^5=-3x^2"
   ]
  ]
 },
 {
  "q": "4b",
  "focus": "Reuse P(3) = 0 and decide whether 3 is also a root of Q.",
  "plan": [
   "idea",
   "compute",
   "conclude"
  ],
  "graph": {
   "template": "num_exact",
   "args": {
    "ref": "(3^2+1)*0-2*3^5",
    "target": "-486"
   }
  },
  "examples": [
   [
    "compute",
    "(3^2+1)*0-2*3^5=-486"
   ]
  ],
  "incorrect": "(3^2+1)*0-2*3^5=0",
  "wrongExamples": [
   [
    "compute",
    "(3^2+1)*0-2*3^5=0"
   ]
  ]
 },
 {
  "q": "5a",
  "focus": "Find both forbidden values, then select the complement in ℝ as the domain of f.",
  "plan": [
   "rewrite",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "fn_equiv",
   "args": {
    "start": "x^2-9=0",
    "goals": [
     "S={-3;3}"
    ],
    "set": true
   }
  },
  "examples": [
   [
    "solve",
    "S={-3;3}"
   ]
  ],
  "incorrect": "S={3}",
  "wrongExamples": [
   [
    "solve",
    "S={3}"
   ]
  ]
 },
 {
  "q": "5b",
  "focus": "Factor the denominator first. Require both original exclusions before and after cancelling x − 3.",
  "plan": [
   "idea",
   "rewrite",
   "conclude"
  ],
  "graph": {
   "template": "fn_rewrite",
   "args": {
    "ref": "(x-3)(x+2)(2x-1)/(x^2-9)",
    "target": "(x+2)(2x-1)/(x+3)",
    "given": true
   }
  },
  "examples": [
   [
    "rewrite",
    "(x-3)(x+2)(2x-1)/(x^2-9)=(x+2)(2x-1)/(x+3)"
   ]
  ],
  "incorrect": "(x-3)(x+2)(2x-1)/(x^2-9)=(x+2)(2x-1)/(x-3)",
  "wrongExamples": [
   [
    "rewrite",
    "(x-3)(x+2)(2x-1)/(x^2-9)=(x+2)(2x-1)/(x-3)"
   ]
  ]
 },
 {
  "q": "5c",
  "focus": "Use the reduced expression on D. Mark −3 forbidden. Intersect with D explicitly, checking that 3 is already outside the selected intervals.",
  "plan": [
   "values",
   "table",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "poly_sign",
   "args": {
    "factors": [
     {
      "expr": "x+2"
     },
     {
      "expr": "2x-1"
     },
     {
      "expr": "x+3",
      "den": true
     }
    ],
    "start": "(x+2)(2x-1)/(x+3)<=0",
    "goals": [
     "S=]-∞;-3[∪[-2;1/2]"
    ],
    "exclude": [
     -3,
     3
    ]
   }
  },
  "examples": [
   [
    "table",
    "tableau x: -3;-2;1/2 | r1: - . - 0 + . + | r2: - . - . - 0 + | r3: - 0 + . + . + | p: - ‖ + 0 - 0 +"
   ],
   [
    "solve",
    "S=]-∞;-3[∪[-2;1/2]"
   ]
  ],
  "incorrect": "tableau x: -3;-2;1/2 | r1: + . - 0 + . + | r2: - . - . - 0 + | r3: - 0 + . + . + | p: - ‖ + 0 - 0 +",
  "wrongExamples": [
   [
    "table",
    "tableau x: -3;-2;1/2 | r1: + . - 0 + . + | r2: - . - . - 0 + | r3: - 0 + . + . + | p: - ‖ + 0 - 0 +"
   ],
   [
    "solve",
    "S=]-∞;-3]∪[-2;1/2]"
   ]
  ]
 },
 {
  "q": "5d",
  "focus": "Find the numerator roots on the original domain. Explain why 3 must be removed.",
  "plan": [
   "rewrite",
   "solve",
   "conclude"
  ],
  "graph": {
   "template": "fn_equiv",
   "args": {
    "start": "(x+2)(2x-1)/(x+3)=0",
    "goals": [
     "S={-2;1/2}"
    ],
    "set": true,
    "exclude": [
     -3,
     3
    ]
   }
  },
  "examples": [
   [
    "solve",
    "S={-2;1/2}"
   ]
  ],
  "incorrect": "S={-2;1/2;3}",
  "wrongExamples": [
   [
    "solve",
    "S={-2;1/2;3}"
   ]
  ]
 }
]

