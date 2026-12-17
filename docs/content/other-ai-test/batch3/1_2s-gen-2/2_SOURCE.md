# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/2sc/T2_CH03_GENERALITES_FONCTIONS.md (chapter header) =====
# 2ème Sciences — Tome 2, Chapitre 3 : Généralités sur les fonctions

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2005, p. 21 (activités sur les fonctions) : ensemble de définition, image d'un réel, sens de variation ; lecture graphique de l'ensemble de définition, de la parité, du sens de variation, des extrema, des coordonnées d'un point, de la position relative de deux courbes ; problèmes d'optimisation.
- Manuel CNP (tome 2, chapitre 3, p. 32–47) : courbe représentative (M(x, y) ∈ 𝒞 ⟺ x ∈ E et y = f(x)), maximum et minimum sur un intervalle, fonction croissante / décroissante / constante sur un intervalle (définition avec a ≤ b ⟹ f(a) ≤ f(b), au sens large), fonction paire / impaire et symétrie de la courbe dans un repère orthogonal. Le manuel ne parle pas de majorant ni de minorant : les corrigés n'utilisent que maximum et minimum. « Tableau de variation » désigne simplement le tableau qui résume les variations.
- Outils autorisés : ce chapitre, les chapitres 1–2 du tome 2 (suites), le tome 1 (forme canonique, discriminant, signe d'un trinôme) et la 1ère année (Pythagore, fonctions affines, comparaison de racines carrées). Pas de limites, pas de dérivées : le sens de variation se lit sur le signe de f(a) − f(b).
- Notation : 𝒞_f est la courbe de f ; AB est une longueur.
- Toutes les valeurs sont vérifiées par `check_t2_ch03.py` (calcul exact en fractions).
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (problème du carré, raccourci aux questions 1 à 3. a) : expression, sens de variation, minimum) ; exercice 3 = hard (nouveau : courbes de f(|x|) et de |f| à partir de 𝒞_f, nombre de solutions de g(x) = m, comme dans les devoirs).
- Sources suivies : `docs/content/sources/2s-sc.md`, chapitre 12 ; devoirs DC5-08, DC6-14, DS2-14, DS2-16, DS3-13a, DS3-14 (identifiants de ce fichier).

---

===== FILE: docs/exercises/2sc/T2_CH03_GENERALITES_FONCTIONS.md#Exercice 2 =====
## Exercice 2 — Un carré dans un carré

ABCD est un carré de côté 6 cm. Pour un réel x de [0, 6], on place :

- M sur [AB] tel que AM = x ;
- N sur [BC] tel que BN = x ;
- P sur [CD] tel que CP = x ;
- Q sur [DA] tel que DQ = x.

On admet que MNPQ est un carré (pour x = 0 et x = 6, c'est le carré ABCD lui-même). On note S(x) l'aire du carré MNPQ et T(x) la somme des aires des quatre triangles AMQ, BNM, CPN et DQP, en cm².

1. a) Exprimer AQ en fonction de x, puis montrer que S(x) = 2x² − 12x + 36.
   b) Montrer que T(x) = 12x − 2x². Vérifier que S(x) + T(x) = 36 et expliquer ce résultat.
2. a) Montrer que pour tous réels a et b :

       S(a) − S(b) = 2(a − b)(a + b − 6)

   b) En déduire le sens de variation de S sur [0, 3] et sur [3, 6]. Résumer les variations de S dans un tableau.
3. a) Montrer que pour tout réel x, S(x) − 18 = 2(x − 3)². En déduire le minimum de S sur [0, 6]. Quelle est alors la position des points M, N, P et Q ? Comparer l'aire de MNPQ à celle de ABCD.

### Corrigé

**1. a)** Q appartient à [DA], donc AQ = AD − DQ = 6 − x.
Le triangle AMQ est rectangle en A (angle du carré). D'après le théorème de Pythagore :

    MQ² = AM² + AQ² = x² + (6 − x)² = x² + 36 − 12x + x² = 2x² − 12x + 36

L'aire du carré MNPQ de côté MQ est S(x) = MQ² = 2x² − 12x + 36.

**b)** De même BM = 6 − x, CN = 6 − x et DP = 6 − x. Chacun des quatre triangles est rectangle (en A, B, C, D) et a deux côtés de l'angle droit de longueurs x et 6 − x : son aire est x(6 − x)/2. Donc

    T(x) = 4 × x(6 − x)/2 = 2x(6 − x) = 12x − 2x²

S(x) + T(x) = 2x² − 12x + 36 + 12x − 2x² = 36 : le carré ABCD (d'aire 6² = 36) est exactement partagé en le carré MNPQ et les quatre triangles.

**2. a)** S(a) − S(b) = 2(a² − b²) − 12(a − b) = 2(a − b)(a + b) − 12(a − b) = 2(a − b)(a + b − 6).

**b)**

- Si 0 ≤ a ≤ b ≤ 3 : a − b ≤ 0 et a + b ≤ 6, soit a + b − 6 ≤ 0. Donc S(a) − S(b) ≥ 0, soit S(a) ≥ S(b) : S est décroissante sur [0, 3].
- Si 3 ≤ a ≤ b ≤ 6 : a − b ≤ 0 et a + b ≥ 6, soit a + b − 6 ≥ 0. Donc S(a) − S(b) ≤ 0, soit S(a) ≤ S(b) : S est croissante sur [3, 6].

Avec S(0) = 36, S(3) = 18 − 36 + 36 = 18 et S(6) = 72 − 72 + 36 = 36 :

    x     | 0               3               6
    S(x)  | 36      ↘       18      ↗       36

**3. a)** 2(x − 3)² + 18 = 2(x² − 6x + 9) + 18 = 2x² − 12x + 36 = S(x).
Donc S(x) − 18 = 2(x − 3)² ≥ 0, soit S(x) ≥ 18 = S(3), avec égalité seulement pour x = 3.
Le minimum de S sur [0, 6] est 18 cm², atteint pour x = 3. Alors AM = BN = CP = DQ = 3 : M, N, P et Q sont les milieux des côtés [AB], [BC], [CD] et [DA]. L'aire de MNPQ est 18 = 36/2 : c'est la moitié de l'aire de ABCD.

---

===== FILE: docs/exercises/2sc/check_t2_ch03.py =====
"""Checks every value and identity used in exercises T2 ch3 (2ème Sciences, généralités sur les fonctions)."""
from fractions import Fraction as F
import math, random

random.seed(3)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

rats = [F(random.randint(-60, 60), random.randint(1, 13)) for _ in range(400)]
grid = [F(k, 8) for k in range(-80, 81)]

# ---------- Ex1 : f(x) = (x^2 - 1)/(x^2 + 1)
f = lambda x: (x * x - 1) / (x * x + 1)
fsq = lambda s: (s - 1) / (s + 1)          # f(x) written with s = x^2 (for x = sqrt3)
check(f(F(0)) == -1 and f(F(2)) == F(3, 5), "f(0) = -1, f(2) = 3/5")
check(fsq(F(3)) == F(1, 2) and math.isclose(f(math.sqrt(3)), 0.5), "f(sqrt3) = 1/2")
# 1. c) points
check(f(F(-2)) == F(3, 5), "A(-2, 3/5) on C")
check(f(F(1, 2)) == F(-3, 5), "B(1/2, -3/5) on C")
check(f(F(3)) == F(4, 5) and f(F(3)) != F(9, 10), "C(3, 9/10) not on C, f(3) = 4/5")
# 2. antecedents: f(x) = k  <=>  x^2 (1 - k) = 1 + k
def antecedents_sq(k):
    if k == 1: return None                 # equation -1 = 1, impossible
    s = (1 + k) / (1 - k)
    return s if s >= 0 else None
check(antecedents_sq(F(0)) == 1 and f(F(1)) == 0 and f(F(-1)) == 0, "antecedents of 0: -1, 1")
check([x for x in grid if f(x) == 0] == [F(-1), F(1)], "f(x) = 0 only at -1 and 1 (grid)")
check(antecedents_sq(F(1, 2)) == 3 and math.isclose(f(-math.sqrt(3)), 0.5), "antecedents of 1/2: -sqrt3, sqrt3")
check(antecedents_sq(F(1)) is None and all(f(x) != 1 for x in rats + grid), "1 has no antecedent")
check(antecedents_sq(F(-1)) == 0 and [x for x in grid if f(x) == -1] == [F(0)], "antecedent of -1: 0")
# fsq strictly increasing in s >= 0, so each s >= 0 gives exactly one value (x = +-sqrt s)
sq = [F(k, 4) for k in range(0, 200)]
check(all(fsq(sq[i]) < fsq(sq[i + 1]) for i in range(len(sq) - 1)), "f(x) determined by x^2 injectively")
# 3. parity
for x in rats:
    check(f(-x) == f(x), "f paire")
# 4. a) b)
for x in rats:
    check(f(x) == 1 - F(2) / (x * x + 1), "f(x) = 1 - 2/(x^2+1)")
for a in rats[:60]:
    for b in rats[60:120]:
        check(f(a) - f(b) == 2 * (a - b) * (a + b) / ((a * a + 1) * (b * b + 1)), "f(a) - f(b) identity")
pos = [x for x in grid if x >= 0]
neg = [x for x in grid if x <= 0]
check(all(f(pos[i]) < f(pos[i + 1]) for i in range(len(pos) - 1)), "f croissante sur [0, +inf[")
check(all(f(neg[i]) > f(neg[i + 1]) for i in range(len(neg) - 1)), "f decroissante sur ]-inf, 0]")
# 5. a) minimum -1 at 0
for x in rats + grid:
    check(f(x) + 1 == 2 * x * x / (x * x + 1), "f(x) + 1 = 2x^2/(x^2+1)")
    check(f(x) >= -1 and ((f(x) == -1) == (x == 0)), "min -1 only at 0")
# 5. b) f < 1 and no maximum
for x in rats + grid:
    check(1 - f(x) == F(2) / (x * x + 1) and f(x) < 1, "f(x) < 1")
for a in rats + grid:
    b = abs(a) + 1
    check(f(b) - f(abs(a)) == 2 * (2 * abs(a) + 1) / ((b * b + 1) * (a * a + 1)), "f(|a|+1) - f(|a|) formula")
    check(f(b) > f(a), "f(|a|+1) > f(a): no maximum")
# 5. c) on [-2, 3]
sub = [F(k, 40) for k in range(-80, 121)]
vals = [f(x) for x in sub]
check(max(vals) == F(4, 5) and [x for x in sub if f(x) == F(4, 5)] == [F(3)], "max on [-2,3] = 4/5 at 3")
check(min(vals) == -1 and [x for x in sub if f(x) == -1] == [F(0)], "min on [-2,3] = -1 at 0")
check(f(F(-2)) == F(3, 5) < F(4, 5), "f(-2) = 3/5 < f(3)")
# 6. f(x) <= 3/5 <=> -2 <= x <= 2
for x in rats + grid:
    check((f(x) <= F(3, 5)) == (-2 <= x <= 2), "f(x) <= 3/5 <=> x in [-2, 2]")
    check((5 * (x * x - 1) <= 3 * (x * x + 1)) == (x * x <= 4), "5(x^2-1) <= 3(x^2+1) <=> x^2 <= 4")
check([x for x in grid if f(x) == F(3, 5)] == [F(-2), F(2)], "f(x) = 3/5 at -2 and 2")

# ---------- Ex2 : square ABCD of side 6, AM = BN = CP = DQ = x
def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def n2(u): return dot(u, u)
def shoelace(*pts):
    s = 0
    for i in range(len(pts)):
        x1, y1 = pts[i]; x2, y2 = pts[(i + 1) % len(pts)]
        s += x1 * y2 - x2 * y1
    return abs(s) / 2
A, B, C, D = (F(0), F(0)), (F(6), F(0)), (F(6), F(6)), (F(0), F(6))
S = lambda x: 2 * x * x - 12 * x + 36
T = lambda x: 12 * x - 2 * x * x
xs = [F(k, 8) for k in range(0, 49)]
for x in xs:
    M, N, P, Q = (x, F(0)), (F(6), x), (6 - x, F(6)), (F(0), 6 - x)
    check(n2(vec(A, M)) == x * x and n2(vec(B, N)) == x * x and n2(vec(C, P)) == x * x and n2(vec(D, Q)) == x * x,
          "AM = BN = CP = DQ = x")
    check(n2(vec(A, Q)) == (6 - x) ** 2, "AQ = 6 - x")
    side2 = n2(vec(M, N))
    check(side2 == n2(vec(N, P)) == n2(vec(P, Q)) == n2(vec(Q, M)), "MNPQ four equal sides")
    check(dot(vec(M, N), vec(M, Q)) == 0, "MNPQ right angle at M (it is a square)")
    check(n2(vec(M, Q)) == x * x + (6 - x) ** 2 == S(x), "S(x) = MQ^2 = 2x^2 - 12x + 36")
    check(shoelace(M, N, P, Q) == S(x), "area of MNPQ = S(x)")
    tri = shoelace(A, M, Q) + shoelace(B, N, M) + shoelace(C, P, N) + shoelace(D, Q, P)
    check(n2(vec(B, M)) == n2(vec(C, N)) == n2(vec(D, P)) == (6 - x) ** 2, "BM = CN = DP = 6 - x")
    for t in ((A, M, Q), (B, N, M), (C, P, N), (D, Q, P)):
        check(shoelace(*t) == x * (6 - x) / 2, "each triangle has area x(6-x)/2")
    check(tri == T(x) and S(x) + T(x) == 36, "T(x) = 12x - 2x^2 = 36 - S(x)")
for a in rats[:60]:
    for b in rats[60:120]:
        check(S(a) - S(b) == 2 * (a - b) * (a + b - 6), "S(a) - S(b) identity")
left = [x for x in xs if x <= 3]; right = [x for x in xs if x >= 3]
check(all(S(left[i]) > S(left[i + 1]) for i in range(len(left) - 1)), "S decroissante sur [0,3]")
check(all(S(right[i]) < S(right[i + 1]) for i in range(len(right) - 1)), "S croissante sur [3,6]")
for x in rats + xs:
    check(S(x) - 18 == 2 * (x - 3) ** 2, "S(x) - 18 = 2(x-3)^2")
check(min(S(x) for x in xs) == 18 and [x for x in xs if S(x) == 18] == [F(3)], "min S = 18 at 3")
check(2 * S(F(3)) == shoelace(A, B, C, D), "S(3) = half of the area of ABCD")

# ---------- Ex3 : f(x) = x^2 - 4x + 3, g(x) = f(|x|), h(x) = |f(x)|
f3 = lambda x: x * x - 4 * x + 3
g3 = lambda x: x * x - 4 * abs(x) + 3
h3 = lambda x: abs(f3(x))
grid = [F(k, 16) for k in range(-160, 161)]
for x in rats + grid:
    check(f3(x) == (x - 2) ** 2 - 1 and f3(x) == (x - 1) * (x - 3), "f(x) = (x-2)^2 - 1 = (x-1)(x-3)")
    check(g3(-x) == g3(x), "g paire")
    if x >= 0:
        check(g3(x) == f3(x), "g = f sur [0, +inf[")
    check(h3(x) == (f3(x) if (x <= 1 or x >= 3) else -f3(x)), "h = f ou -f")
for a_ in rats[:50]:
    for b_ in rats[50:100]:
        check(f3(a_) - f3(b_) == (a_ - b_) * (a_ + b_ - 4), "f(a) - f(b)")
def mono(fn, lo, hi, inc):
    pts = [x for x in grid if lo <= x <= hi]
    return all((fn(pts[i]) < fn(pts[i + 1])) == inc and fn(pts[i]) != fn(pts[i + 1]) for i in range(len(pts) - 1))
check(mono(f3, -10, 2, False) and mono(f3, 2, 10, True) and f3(F(2)) == -1, "variations de f")
check([x for x in grid if f3(x) == 0] == [1, 3] and [x for x in grid if f3(x) == 3] == [0, 4], "f = 0, f = 3")
check(mono(g3, -10, -2, False) and mono(g3, -2, 0, True) and mono(g3, 0, 2, False) and mono(g3, 2, 10, True), "variations de g")
check(g3(F(0)) == 3 and g3(F(2)) == g3(F(-2)) == -1, "g(0) = 3, g(+-2) = -1")
check(mono(h3, -10, 1, False) and mono(h3, 1, 2, True) and mono(h3, 2, 3, False) and mono(h3, 3, 10, True), "variations de h")
check(h3(F(1)) == h3(F(3)) == 0 and h3(F(2)) == 1, "h(1) = h(3) = 0, h(2) = 1")

def roots_quadratic_shift(m):
    """real roots of (x - 2)^2 = 1 + m, as floats (exact when 1 + m is 0)"""
    d = 1 + m
    if d < 0: return []
    if d == 0: return [2.0]
    s = math.sqrt(d)
    return [2 - s, 2 + s]
def n_g(m):
    pos = [r for r in roots_quadratic_shift(m) if r >= 0]     # g = f on x >= 0
    if m == 3:
        pos = [0.0, 4.0]                                      # exact roots of x^2 - 4x = 0
    return len({round(v, 9) for r in pos for v in (r, -r)})
def n_h(m):
    if m < 0: return 0
    sols = set(round(r, 9) for r in roots_quadratic_shift(m)) | set(round(r, 9) for r in roots_quadratic_shift(-m))
    return len(sols)
expect_g = lambda m: 0 if m < -1 else 2 if m == -1 else 4 if m < 3 else 3 if m == 3 else 2
expect_h = lambda m: 0 if m < 0 else 2 if m == 0 else 4 if m < 1 else 3 if m == 1 else 2
ms = [F(k, 8) for k in range(-40, 81)]
for m in ms:
    check(n_g(m) == expect_g(m), f"nombre de solutions de g(x) = {m}")
    check(n_h(m) == expect_h(m), f"nombre de solutions de h(x) = {m}")
check(g3(F(-4)) == g3(F(0)) == g3(F(4)) == 3, "g(x) = 3 : -4, 0, 4")
r1, r2 = 2 - math.sqrt(2), 2 + math.sqrt(2)
check(abs(h3(r1) - 1) < 1e-12 and abs(h3(r2) - 1) < 1e-12 and h3(F(2)) == 1, "h(x) = 1 : 2 - sqrt2, 2, 2 + sqrt2")
check(h3(F(-1)) == 8 and h3(F(1)) == 0, "h non paire")

print(f"all {ok} checks passed")

===== FILE: docs/content/other-ai-test/batch3_sources/routes.js (rows of 2s-gen-2) =====
[
 {
  "q": "1a",
  "focus": "Choose AQ = 6 − x and apply Pythagoras to MQ before expanding.",
  "plan": [
   "idea",
   "rewrite",
   "conclude"
  ],
  "graph": {
   "template": "fn_rewrite",
   "args": {
    "ref": "x^2+(6-x)^2",
    "target": "2x^2-12x+36",
    "given": true
   }
  },
  "examples": [
   [
    "rewrite",
    "x^2+(6-x)^2=x^2+36-12x+x^2=2x^2-12x+36"
   ]
  ],
  "incorrect": "x^2+(6-x)^2=2x^2+36"
 },
 {
  "q": "1b",
  "focus": "Identify one triangle, then count all four.",
  "plan": [
   "idea",
   "rewrite",
   "conclude"
  ],
  "graph": {
   "template": "fn_rewrite",
   "args": {
    "ref": "4*x*(6-x)/2",
    "target": "12x-2x^2",
    "given": true
   }
  },
  "examples": [
   [
    "rewrite",
    "4*x*(6-x)/2=2x(6-x)=12x-2x^2"
   ]
  ],
  "incorrect": "4*x*(6-x)/2=24x-4x^2"
 },
 {
  "q": "1b",
  "focus": "Explain why the sum stays constant using the partition.",
  "plan": [
   "idea",
   "rewrite",
   "conclude"
  ],
  "graph": {
   "template": "fn_rewrite",
   "args": {
    "ref": "(2x^2-12x+36)+(12x-2x^2)",
    "target": "36",
    "given": true
   }
  },
  "examples": [
   [
    "rewrite",
    "(2x^2-12x+36)+(12x-2x^2)=36"
   ]
  ],
  "incorrect": "(2x^2-12x+36)+(12x-2x^2)=18"
 },
 {
  "q": "2a",
  "focus": "Use f for S on the keypad. Factor the difference of two squares.",
  "plan": [
   "idea",
   "compute",
   "conclude"
  ],
  "graph": {
   "template": "letter_lines",
   "args": {
    "letters": [
     "a",
     "b"
    ],
    "names": {
     "f": "2x^2-12x+36"
    },
    "ref": "f(a)-f(b)",
    "target": "2(a-b)(a+b-6)"
   }
  },
  "examples": [
   [
    "compute",
    "2(a^2-b^2)-12(a-b)=2(a-b)(a+b-6)"
   ]
  ],
  "incorrect": "2(a-b)(a+b+6)"
 },
 {
  "q": "2b",
  "focus": "For a ≤ b, check the sign of each factor. Select the table with heights 36, 18, 36.",
  "plan": [
   "sign",
   "sign2",
   "conclude"
  ],
  "graph": {
   "template": "fn_variation_def",
   "args": {
    "expr": "2x^2-12x+36",
    "pieces": [
     {
      "on": {
       "from": 0,
       "to": 3,
       "fromOpen": false,
       "toOpen": false
      },
      "direction": "decreasing"
     },
     {
      "on": {
       "from": 3,
       "to": 6,
       "fromOpen": false,
       "toOpen": false
      },
      "direction": "increasing"
     }
    ]
   }
  },
  "examples": [
   [
    "sign",
    "f(a)-f(b)>=0"
   ],
   [
    "sign2",
    "f(a)-f(b)<=0"
   ]
  ],
  "incorrect": "f(a)-f(b)<=0"
 },
 {
  "q": "3a",
  "focus": "Use equality at x = 3 to prove the minimum and identify the four midpoints.",
  "plan": [
   "rewrite",
   "compare",
   "conclude"
  ],
  "graph": {
   "template": "fn_relation",
   "args": {
    "name": "f",
    "expr": "2x^2-12x+36",
    "lhs": "f(x)-18",
    "rel": ">=",
    "rhs": "0",
    "on": {
     "from": 0,
     "to": 6,
     "fromOpen": false,
     "toOpen": false
    },
    "rewriteGoals": [
     "2(x-3)^2"
    ]
   }
  },
  "examples": [
   [
    "rewrite",
    "2x^2-12x+36-18=2(x-3)^2"
   ],
   [
    "compare",
    "2(x-3)^2>=0"
   ]
  ],
  "incorrect": "2x^2-12x+36-18=2(x+3)^2"
 },
 {
  "q": "3a",
  "focus": "Compare the minimum area with the area of ABCD.",
  "plan": [
   "idea",
   "compute",
   "conclude"
  ],
  "graph": {
   "template": "num_exact",
   "args": {
    "ref": "18/36",
    "target": "1/2"
   }
  },
  "examples": [
   [
    "compute",
    "18/36=1/2"
   ]
  ],
  "incorrect": "18/36=2"
 }
]

