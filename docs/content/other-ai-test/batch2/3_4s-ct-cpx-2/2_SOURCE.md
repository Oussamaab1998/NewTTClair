# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/4s/4s-complexes-transformations/COMPLEXES.md (chapter header) =====
# 4ème année (Bac) — Nombres complexes et équations à coefficients complexes

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) :
  - Exercices 1 et 2 (tronc commun des quatre sections : forme algébrique, conjugué, module, racines carrées, équations) : `4s-si.nombres-complexes`, `4s-se.equations-a-coefficients-complexes`, `4s-st.equations-a-coefficients-complexes` ;
  - Exercices 3 et 4 (forme trigonométrique et exponentielle, sans formule d'Euler) : `4s-se.nombres-complexes`, `4s-st.nombres-complexes`, `4s-m.nombres-complexes` ;
  - Exercice 5 (Maths seulement : application z ↦ z′, ensembles de points, construction) : `4s-m.nombres-complexes`.
- Les exercices de bac de chaque section (niveau « hard ») sont corrigés dans `BAC_COMPLEXES.md`.
- Programme 2006 : 4ème M p. 44–51, SE p. 52–57, ST p. 58–63, SI p. 64–70 (`docs/content/SHARING.md`, topic B11, avec les corrections A3 : en Info, ni argument ni forme exponentielle ; le bac SE ouvre sur une équation du second degré avec une indication).
- Sources suivies (`docs/content/sources/`) : `4s-si.md` § nombres-complexes (Δ = (a+bi)² donné ; triangle rectangle et isocèle par (z_A − z_B)·conj(z_A − z_C) ∈ iℝ* et les modules ; équation du troisième degré factorisée ; ensembles |z − a| = |z − b| ; cercle de diamètre) ; `4s-se.md` et `4s-st.md` § CPX/EQC (formes exponentielles, losange OACB avec z = a + b, cos(π/12) par deux écritures, (1 + i√3)ⁿ réel, équation avec indication, équation du 3ème degré de racine réelle 1) ; `4s-m.md` § nombres-complexes (z′ = (z − a)/(z − b), ensembles de points, construction sur une annexe).
- Outils autorisés : cours de 3ème sur les complexes (forme algébrique, module, argument pour SE/ST/M), chapitre en cours. Exercices 1 et 2 : aucun argument ni forme exponentielle (partage avec Info).
- Notation : repère orthonormé direct (O, u⃗, v⃗) ; M(z) « le point M d'affixe z » ; z̄ le conjugué ; (u⃗, OM⃗) ≡ θ [2π].
- Toutes les valeurs sont vérifiées par `check_complexes.py` (calcul exact dans ℚ(√2, √3, √6)).

---

===== FILE: docs/exercises/4s/4s-complexes-transformations/COMPLEXES.md#Exercice 2 =====
## Exercice 2 — Équation du troisième degré, rectangle et cercle (niveau : devoir)

On considère dans ℂ l'équation (E) : z³ − (3 + 4i)z² + (−1 + 10i)z + 3 − 6i = 0. On note P(z) le premier membre.

1) a) Vérifier que 1 est une solution de (E).
   b) Déterminer les nombres complexes a et b tels que, pour tout z de ℂ, P(z) = (z − 1)(z² + az + b).
   c) Vérifier que (2 − 2i)² = −8i, puis résoudre (E).
2) Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les points A, B et C d'affixes respectives z_A = 1, z_B = 2 + i et z_C = 3i.
   a) Calculer (z_C − z_B)·conj(z_A − z_B). En déduire la nature du triangle ABC.
   b) Déterminer l'affixe du point D tel que ABCD soit un rectangle.
   c) Calculer l'aire du rectangle ABCD.
3) Soit Γ l'ensemble des points M d'affixe z tels que |2z − 1 − 3i| = √10.
   a) Montrer que Γ est le cercle de diamètre [AC]. Préciser son centre et son rayon.
   b) Vérifier que les points B et D appartiennent à Γ.

### Corrigé

**1) a)** P(1) = 1 − (3 + 4i) + (−1 + 10i) + 3 − 6i = (1 − 3 − 1 + 3) + (−4 + 10 − 6)i = 0. Donc 1 est solution de (E).

**b)** (z − 1)(z² + az + b) = z³ + (a − 1)z² + (b − a)z − b. Par identification :
a − 1 = −3 − 4i, b − a = −1 + 10i, −b = 3 − 6i. Donc b = −3 + 6i et a = −2 − 4i (et b − a = −3 + 6i + 2 + 4i = −1 + 10i : la deuxième égalité est vérifiée).
P(z) = (z − 1)(z² − (2 + 4i)z − 3 + 6i).

**c)** (2 − 2i)² = 4 − 8i + 4i² = −8i.
Pour z² − (2 + 4i)z − 3 + 6i = 0 : Δ = (2 + 4i)² − 4(−3 + 6i) = 4 + 16i − 16 + 12 − 24i = −8i = (2 − 2i)².
z₁ = (2 + 4i + 2 − 2i)/2 = 2 + i et z₂ = (2 + 4i − 2 + 2i)/2 = 3i.
S_ℂ = {1 ; 2 + i ; 3i}.

**2) a)** z_C − z_B = −2 + 2i et z_A − z_B = −1 − i, donc conj(z_A − z_B) = −1 + i.
(z_C − z_B)·conj(z_A − z_B) = (−2 + 2i)(−1 + i) = 2 − 2i − 2i + 2i² = −4i : imaginaire pur non nul.
Sa partie réelle est le produit scalaire BC⃗·BA⃗ (comme à l'exercice 1 : si z = a + ib et w = c + id, Re(z·w̄) = ac + bd). Donc BC⃗·BA⃗ = 0 et (BA) ⊥ (BC) : le triangle ABC est rectangle en B. (BA = √2 et BC = 2√2 : il n'est pas isocèle.)

**b)** ABC est rectangle en B, donc ABCD est un rectangle ⟺ ABCD est un parallélogramme ⟺ z_D = z_A + z_C − z_B = 1 + 3i − 2 − i = −1 + 2i.

**c)** Aire = BA × BC = √2 × 2√2 = 4.

**3) a)** |2z − 1 − 3i| = √10 ⟺ 2|z − (1 + 3i)/2| = √10 ⟺ |z − (1 + 3i)/2| = √10/2.
Γ est le cercle de centre Ω d'affixe (1 + 3i)/2 et de rayon √10/2.
Or (1 + 3i)/2 = (z_A + z_C)/2 : Ω est le milieu de [AC], et AC = |3i − 1| = √10, donc le rayon est AC/2. Γ est le cercle de diamètre [AC].

**b)** |2z_B − 1 − 3i| = |4 + 2i − 1 − 3i| = |3 − i| = √10, donc B ∈ Γ.
|2z_D − 1 − 3i| = |−2 + 4i − 1 − 3i| = |−3 + i| = √10, donc D ∈ Γ.
(C'est attendu : les angles ABC et ADC sont droits.)

---

===== FILE: docs/exercises/4s/4s-complexes-transformations/check_complexes.py =====
"""Checks every value of COMPLEXES.md (4s-complexes-transformations), exactly in Q(sqrt2, sqrt3, sqrt6).
Run: python3 -I check_complexes.py
"""
# ---- exact arithmetic: sums q1*sqrt(d1) + q2*sqrt(d2) + ... (Fractions, squarefree d) and complex numbers over them
from fractions import Fraction as Fr


def _sqfree(n):
    out, k, f = 1, 1, 2
    while f * f <= n:
        while n % (f * f) == 0:
            n //= f * f
            out *= f
        f += 1
    return out, n   # n = out^2 * rest


class S:
    """Exact real number: dict {squarefree d: Fraction} meaning sum of q*sqrt(d)."""
    def __init__(self, t=None):
        self.t = {}
        if t is None:
            return
        if isinstance(t, dict):
            for d, q in t.items():
                if q:
                    self.t[d] = self.t.get(d, 0) + Fr(q)
            self.t = {d: q for d, q in self.t.items() if q}
        else:
            q = Fr(t)
            if q:
                self.t = {1: q}

    @staticmethod
    def sqrt(n):
        n = Fr(n)
        # sqrt(p/q) = sqrt(p*q)/q
        p = n.numerator * n.denominator
        out, rest = _sqfree(p)
        return S({rest: Fr(out, n.denominator)})

    def __add__(s, o):
        if isinstance(o, C):
            return NotImplemented
        o = o if isinstance(o, S) else S(o)
        d = dict(s.t)
        for k, q in o.t.items():
            d[k] = d.get(k, 0) + q
        return S(d)
    __radd__ = __add__

    def __neg__(s):
        return S({k: -q for k, q in s.t.items()})

    def __sub__(s, o):
        if isinstance(o, C):
            return NotImplemented
        return s + (-(o if isinstance(o, S) else S(o)))

    def __rsub__(s, o):
        return S(o) - s

    def __mul__(s, o):
        if isinstance(o, C):
            return NotImplemented
        o = o if isinstance(o, S) else S(o)
        d = {}
        for a, p in s.t.items():
            for b, q in o.t.items():
                out, rest = _sqfree(a * b)
                d[rest] = d.get(rest, 0) + p * q * out
        return S(d)
    __rmul__ = __mul__

    def __truediv__(s, o):
        if isinstance(o, C):
            return NotImplemented
        o = o if isinstance(o, S) else S(o)
        return s * o.inv()

    def __rtruediv__(s, o):
        return S(o) * s.inv()

    def inv(s):
        # multiply by conjugates until rational
        num, den = S(1), s
        for _ in range(8):
            if set(den.t) <= {1}:
                return num * S(1 / den.t[1])
            d = max(k for k in den.t if k != 1)
            conj = S({k: (-q if _has(k, d) else q) for k, q in den.t.items()})
            # flip the sign of every term containing the prime factor set of d
            num, den = num * conj, den * conj
        raise ValueError('cannot invert')

    def __eq__(s, o):
        o = o if isinstance(o, S) else S(o)
        return (s - o).t == {}

    def __hash__(s):
        return hash(tuple(sorted(s.t.items())))

    def f(s):
        return sum(float(q) * d ** 0.5 for d, q in s.t.items())

    def __gt__(s, o):
        x = (s - o).f()
        assert abs(x) > 1e-9
        return x > 0

    def __lt__(s, o):
        return (o if isinstance(o, S) else S(o)) > s

    def __repr__(s):
        return ' + '.join(f'{q}*sqrt({d})' for d, q in sorted(s.t.items())) or '0'


def _primes(n):
    p, f = set(), 2
    while f * f <= n:
        while n % f == 0:
            p.add(f)
            n //= f
        f += 1
    if n > 1:
        p.add(n)
    return p


def _has(k, d):
    # term sqrt(k) changes sign under sqrt(p) -> -sqrt(p) for the largest prime p of d
    p = max(_primes(d))
    return p in _primes(k)


class C:
    """Exact complex number re + i*im with re, im of type S."""
    def __init__(s, re=0, im=0):
        s.re = re if isinstance(re, S) else S(re)
        s.im = im if isinstance(im, S) else S(im)

    def __add__(s, o):
        o = cx(o)
        return C(s.re + o.re, s.im + o.im)
    __radd__ = __add__

    def __neg__(s):
        return C(-s.re, -s.im)

    def __sub__(s, o):
        return s + (-cx(o))

    def __rsub__(s, o):
        return cx(o) - s

    def __mul__(s, o):
        o = cx(o)
        return C(s.re * o.re - s.im * o.im, s.re * o.im + s.im * o.re)
    __rmul__ = __mul__

    def conj(s):
        return C(s.re, -s.im)

    def n2(s):          # |z|^2, exact
        return s.re * s.re + s.im * s.im

    def __truediv__(s, o):
        o = cx(o)
        q = o.n2()
        p = s * o.conj()
        return C(p.re / q, p.im / q)

    def __rtruediv__(s, o):
        return cx(o) / s

    def __pow__(s, n):
        r = C(1)
        for _ in range(n):
            r = r * s
        return r

    def __eq__(s, o):
        o = cx(o)
        return s.re == o.re and s.im == o.im

    def __hash__(s):
        return hash((s.re, s.im))

    def c(s):
        return complex(s.re.f(), s.im.f())

    def __repr__(s):
        return f'({s.re}) + i({s.im})'


def cx(o):
    return o if isinstance(o, C) else C(o)


I_ = C(0, 1)
r2, r3, r6 = S.sqrt(2), S.sqrt(3), S.sqrt(6)


def cis(k, n=12):
    """exact e^{i k pi / 12} (n = 12 only)."""
    assert n == 12
    k %= 24
    base = {0: (S(1), S(0)), 1: ((r6 + r2) / 4, (r6 - r2) / 4), 2: (r3 / 2, S(Fr(1, 2))),
            3: (r2 / 2, r2 / 2), 4: (S(Fr(1, 2)), r3 / 2), 5: ((r6 - r2) / 4, (r6 + r2) / 4)}
    q, rr = divmod(k, 6)
    c, s_ = base[rr]
    z = C(c, s_)
    for _ in range(q):
        z = z * I_
    return z


def is_real(z):
    return z.im == 0


def is_imag(z):
    return z.re == 0


def arg_is(z, k):
    """arg z = k*pi/12 [2pi]: z / cis(k) is a positive real."""
    w = z * cis(-k)
    return w.im == 0 and w.re > 0


def ok_count():
    pass

n_ok = 0


def check(cond, msg):
    global n_ok
    if not cond:
        raise SystemExit('FAIL: ' + msg)
    n_ok += 1


def quad_roots(b, c, delta_root):
    """roots of z^2 + b z + c given a square root of the discriminant (checked)."""
    d = b * b - 4 * c
    check(delta_root * delta_root == d, f'delta root {delta_root}')
    return ((-b + delta_root) / 2, (-b - delta_root) / 2)


i = I_
# ---------------- Exercice 1
check(C(1, 5) ** 2 == C(-24, 10), 'Ex1 (1+5i)^2')
b, c = -(C(3, 1)), C(8, -1)
check(b * b - 4 * c == C(-24, 10), 'Ex1 delta')
roots = set(quad_roots(b, c, C(1, 5)))
check(roots == {C(2, 3), C(1, -2)}, 'Ex1 roots')
for z in roots:
    check(z * z + b * z + c == 0, 'Ex1 root satisfies (E)')
A, B, Cc = C(2, 3), C(1, -2), C(-4, -1)
check((A - B).n2() == 26 and (Cc - B).n2() == 26, 'Ex1 BA = BC = sqrt26')
p = (Cc - B) * (A - B).conj()
check(p == C(0, 26), 'Ex1 product 26i')
D = A + Cc - B
check(D == C(-3, 4) and D.n2() == 25, 'Ex1 D = -3+4i, OD = 5')
check((D - A) == (Cc - B), 'Ex1 ABCD parallelogram (AD = BC)')
# Gamma: x + 5y - 4 = 0 is AM^2 = BM^2
for (x, y) in [(Fr(0), Fr(4, 5)), (Fr(4), Fr(0)), (Fr(-1), Fr(1)), (Fr(9), Fr(-1))]:
    M = C(x, y)
    check(((M - A).n2() == (M - B).n2()) == (x + 5 * y - 4 == 0), 'Ex1 Gamma equation')
Om = (A + Cc) / 2
check(Om == C(-1, 1) and (Om - A).n2() == (Om - B).n2(), 'Ex1 centre on Gamma')

# ---------------- Exercice 2
P = lambda z: z ** 3 - C(3, 4) * z ** 2 + C(-1, 10) * z + C(3, -6)
check(P(C(1)) == 0, 'Ex2 P(1) = 0')
a_, b_ = C(-2, -4), C(-3, 6)
for z in [C(0), C(1, 1), C(2, -3), C(Fr(1, 2), 7)]:
    check(P(z) == (z - 1) * (z * z + a_ * z + b_), 'Ex2 factorisation')
check(C(2, -2) ** 2 == C(0, -8), 'Ex2 (2-2i)^2')
check(a_ * a_ - 4 * b_ == C(0, -8), 'Ex2 delta = -8i')
roots = set(quad_roots(a_, b_, C(2, -2)))
check(roots == {C(2, 1), C(0, 3)}, 'Ex2 roots 2+i, 3i')
for z in roots | {C(1)}:
    check(P(z) == 0, 'Ex2 solution of (E)')
A, B, Cc = C(1), C(2, 1), C(0, 3)
check((Cc - B) * (A - B).conj() == C(0, -4), 'Ex2 product -4i')
check((A - B).n2() == 2 and (Cc - B).n2() == 8, 'Ex2 BA = sqrt2, BC = 2sqrt2')
D = A + Cc - B
check(D == C(-1, 2), 'Ex2 D')
check((A - B).n2() * (Cc - B).n2() == 16, 'Ex2 area 4 (area^2 = 16)')
Om = (A + Cc) / 2
check(Om == C(Fr(1, 2), Fr(3, 2)) and (Cc - A).n2() == 10, 'Ex2 centre, AC = sqrt10')
for M in (B, D, A, Cc):
    check((2 * M - C(1, 3)).n2() == 10, 'Ex2 point on Gamma')
check((2 * B - C(1, 3)) == C(3, -1) and (2 * D - C(1, 3)) == C(-3, 1), 'Ex2 3-i and -3+i')

# ---------------- Exercice 3
a = C(r3, 1)
b = C(0, 2)
check(a == 2 * cis(2) and b == 2 * cis(6), 'Ex3 exponential forms 2e^(i pi/6), 2e^(i pi/2)')
check(arg_is(b / a, 4), 'Ex3 (OA,OB) = pi/3')
check((b - a).n2() == 4, 'Ex3 AB = 2 (equilateral)')
c = a + b
check(c == C(r3, 3) and c.n2() == 12, 'Ex3 c = sqrt3+3i, |c| = 2sqrt3')
check(c == 2 * r3 * cis(4), 'Ex3 c = 2sqrt3 e^(i pi/3)')
check((c - a).n2() == 4 and (c - b).n2() == 4, 'Ex3 rhombus sides')
check(a ** 6 == C(-64), 'Ex3 a^6 = -64')
real_n = [n for n in range(0, 40) if is_real(a ** n)]
check(real_n == list(range(0, 40, 6)), 'Ex3 a^n real iff 6 | n')

# ---------------- Exercice 4
a = C(1, r3)
b = C(r3, -1)
check(a == 2 * cis(4) and b == 2 * cis(-2), 'Ex4 exponential forms')
check(-i * a == b, 'Ex4 b = -i a')
c = a + b
check(c == C(1 + r3, r3 - 1), 'Ex4 c algebraic')
check(c.n2() == 8, 'Ex4 |c| = 2sqrt2')
check(c == 2 * r2 * cis(1), 'Ex4 c = 2sqrt2 e^(i pi/12)')
cos12, sin12 = (r2 + r6) / 4, (r6 - r2) / 4
check((1 + r3) / (2 * r2) == cos12 and (r3 - 1) / (2 * r2) == sin12, 'Ex4 cos, sin pi/12')
check(cis(1) == C(cos12, sin12), 'Ex4 cis table')
check(cis(7) == C((r2 - r6) / 4, (r2 + r6) / 4), 'Ex4 cos, sin 7pi/12')
check(c ** 6 == C(0, 512), 'Ex4 c^6 = 512i')
# mediatrix of [AB] is (OC): O and C equidistant from A and B, O != C
check(a.n2() == b.n2() and (c - a).n2() == (c - b).n2(), 'Ex4 E = (OC)')

# ---------------- Exercice 5
A, B, Cp = C(-1), C(-1, 2), C(1)
f = lambda z: (z - B) / (z - A)
samples = [C(x, y) for x in range(-3, 3) for y in range(-2, 4) if C(x, y) != A] + [C(Fr(1, 3), Fr(-2, 7))]
for z in samples:
    zp = f(z)
    check(zp.n2() * (z - A).n2() == (z - B).n2(), 'Ex5 |z\'| = BM/AM')
    x, y = z.re, z.im
    den = (x + 1) * (x + 1) + y * y
    check(zp == C(((x + 1) * (x + 1) + y * y - 2 * y) / den, (-2 * (x + 1)) / den), 'Ex5 algebraic form')
    check(((zp.n2()) == 1) == (y == 1), 'Ex5 E1: y = 1')
    check(is_real(zp) == (x == -1), 'Ex5 E2')
    on_circle = (x + 1) * (x + 1) + (y - 1) * (y - 1) == 1
    check((is_imag(zp) and zp != 0) == (on_circle and x != -1), 'Ex5 E3')
    check((zp - 1) * (z + 1) == C(0, -2), 'Ex5 (z\'-1)(z+1) = -2i')
    check((zp - Cp).n2() * (z - A).n2() == 4, 'Ex5 AM.CM\' = 2')
    # angles: (z'-1)(z+1) has argument -pi/2
    check(arg_is((zp - 1) * (z + 1), -6), 'Ex5 angle sum -pi/2')
for k in range(24):
    M = A + cis(k)
    check((f(M) - Cp).n2() == 4, 'Ex5 M on Gamma -> M\' on Gamma\'')
    # construction: direction of CM' is -pi/2 - theta
    check(arg_is(f(M) - Cp, -6 - k), 'Ex5 construction angle')
E = C(-1, 1)
check((E - A).n2() == 1 and f(E) == A, 'Ex5 R on Gamma, R\' = A')

print(f'all {n_ok} checks passed')

===== FILE: docs/content/other-ai-test/batch2_sources/routes.js (rows of 4s-ct-cpx-2) =====
[
 {
  "q": "1a",
  "graph": {
   "template": "cx_lines",
   "args": {
    "steps": [
     {
      "ref": "1-(3+4i)+(-1+10i)+3-6i",
      "goals": [
       "0"
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "1-(3+4i)+(-1+10i)+3-6i=0"
   ]
  ]
 },
 {
  "q": "1b",
  "graph": {
   "template": "cx_lines",
   "args": {
    "steps": [
     {
      "ref": "1-(3+4i)",
      "goals": [
       "-2-4i"
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "1-(3+4i)=-2-4i"
   ]
  ]
 },
 {
  "q": "1b",
  "graph": {
   "template": "cx_lines",
   "args": {
    "steps": [
     {
      "ref": "-(3-6i)",
      "goals": [
       "-3+6i"
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "-(3-6i)=-3+6i"
   ]
  ]
 },
 {
  "q": "1b",
  "graph": {
   "template": "cx_lines",
   "args": {
    "steps": [
     {
      "ref": "(-3+6i)-(-2-4i)",
      "goals": [
       "-1+10i"
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "(-3+6i)-(-2-4i)=-1+10i"
   ]
  ]
 },
 {
  "q": "1b",
  "graph": {
   "template": "cx_lines",
   "args": {
    "steps": [
     {
      "ref": "z^3-(3+4i)z^2+(-1+10i)z+3-6i",
      "goals": [
       "(z-1)*(z^2-(2+4i)z-3+6i)"
      ],
      "letters": [
       {
        "name": "z",
        "kind": "complex"
       }
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "z^3-(3+4i)z^2+(-1+10i)z+3-6i=(z-1)*(z^2-(2+4i)z-3+6i)"
   ]
  ]
 },
 {
  "q": "1c",
  "graph": {
   "template": "cx_lines",
   "args": {
    "steps": [
     {
      "ref": "(2-2i)^2",
      "goals": [
       "-8i"
      ],
      "given": true
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "(2-2i)^2=4-8i+4i^2=-8i"
   ]
  ]
 },
 {
  "q": "1c",
  "graph": {
   "template": "cx_equation",
   "args": {
    "equation": "z^2-(2+4i)z-3+6i=0",
    "letter": "z",
    "coefficients": [
     "1",
     "-(2+4i)",
     "-3+6i"
    ],
    "deltaGoal": "-8i",
    "sqrtGoal": "2-2i",
    "solutions": [
     "2+i",
     "3i"
    ],
    "road": "formula"
   }
  },
  "examples": [
   [
    "delta",
    "Δ=(2+4i)^2-4*(-3+6i)=-8i"
   ],
   [
    "sqrt",
    "δ=2-2i"
   ],
   [
    "roots",
    "S={2+i;3i}"
   ]
  ]
 },
 {
  "q": "1c",
  "graph": {
   "template": "cx_equation",
   "args": {
    "equation": "z^3-(3+4i)z^2+(-1+10i)z+3-6i=0",
    "solutions": [
     "1",
     "2+i",
     "3i"
    ],
    "road": "chain"
   }
  },
  "examples": [
   [
    "solve",
    "S={1;2+i;3i}"
   ]
  ]
 },
 {
  "q": "2a",
  "graph": {
   "template": "cx_geometry",
   "args": {
    "points": {
     "A": "1",
     "B": "2+i",
     "C": "3i",
     "D": "-1+2i"
    },
    "steps": [
     {
      "ref": "(z_C-z_B)*conj(z_A-z_B)",
      "form": "imaginary",
      "goals": [
       "-4i"
      ]
     }
    ],
    "claims": [
     {
      "claim": "ABC rectangle en B"
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "(z_C-z_B)*conj(z_A-z_B)=-4i"
   ],
   [
    "claim",
    "ABC rectangle en B"
   ]
  ]
 },
 {
  "q": "2b",
  "graph": {
   "template": "cx_geometry",
   "args": {
    "points": {
     "A": "1",
     "B": "2+i",
     "C": "3i",
     "D": "-1+2i"
    },
    "steps": [
     {
      "ref": "z_A+z_C-z_B",
      "goals": [
       "-1+2i"
      ]
     }
    ],
    "claims": [
     {
      "claim": "ABCD rectangle"
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "z_A+z_C-z_B=-1+2i"
   ],
   [
    "claim",
    "ABCD rectangle"
   ]
  ]
 },
 {
  "q": "2c",
  "graph": {
   "template": "cx_lines",
   "args": {
    "steps": [
     {
      "ref": "abs(-1-i)*abs(-2+2i)",
      "goals": [
       "4"
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "abs(-1-i)*abs(-2+2i)=4"
   ]
  ]
 },
 {
  "q": "3a",
  "graph": {
   "template": "cx_geometry",
   "args": {
    "points": {
     "A": "1",
     "B": "2+i",
     "C": "3i",
     "D": "-1+2i"
    },
    "steps": [
     {
      "ref": "(z_A+z_C)/2",
      "goals": [
       "(1+3i)/2"
      ]
     },
     {
      "ref": "abs(z_C-z_A)/2",
      "goals": [
       "sqrt(10)/2"
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "(z_A+z_C)/2=(1+3i)/2"
   ],
   [
    "step2",
    "abs(z_C-z_A)/2=sqrt(10)/2"
   ]
  ]
 },
 {
  "q": "3a",
  "graph": {
   "template": "cx_geometry",
   "args": {
    "points": {
     "A": "1",
     "B": "2+i",
     "C": "3i",
     "D": "-1+2i"
    },
    "sets": [
     {
      "condition": "abs(2z-1-3i)=sqrt(10)",
      "cards": [
       {
        "text": "diamètre [AC]",
        "set": {
         "diameter": [
          "A",
          "C"
         ]
        },
        "truth": true
       },
       {
        "text": "diamètre [AB]",
        "set": {
         "diameter": [
          "A",
          "B"
         ]
        },
        "truth": false
       },
       {
        "text": "droite (AC)",
        "set": {
         "line": [
          "A",
          "C"
         ]
        },
        "truth": false
       }
      ]
     }
    ]
   }
  }
 },
 {
  "q": "3b",
  "graph": {
   "template": "cx_geometry",
   "args": {
    "points": {
     "A": "1",
     "B": "2+i",
     "C": "3i",
     "D": "-1+2i"
    },
    "steps": [
     {
      "ref": "abs(2*z_B-1-3i)",
      "goals": [
       "sqrt(10)"
      ]
     },
     {
      "ref": "abs(2*z_D-1-3i)",
      "goals": [
       "sqrt(10)"
      ]
     }
    ]
   }
  },
  "examples": [
   [
    "step1",
    "abs(2*z_B-1-3i)=sqrt(10)"
   ],
   [
    "step2",
    "abs(2*z_D-1-3i)=sqrt(10)"
   ]
  ]
 }
]

