# 2. The exercise to build: its statement, our corrigé, its check script, its gap-map rows

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md (chapter header) =====
# 4ème année (Bac) — Espace, arithmétique, matrices : corrigés des exercices de bac retenus

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** des exercices de bac retenus comme exercice « hard » de chaque slot. Les **énoncés exacts** sont dans `docs/bac/maths/` (Maths) et `docs/bac/<section>/` (Sc. exp, Technique, Info) ; ils ne sont pas répétés ici.
- Slots :
  - Exercice B1 (bac Maths 2019 principale, ex. 2) : `4s-m.geometrie-dans-l-espace` ;
  - Exercice B2 (bac Maths 2023 contrôle, ex. 4) : `4s-m.divisibilite` ;
  - Exercice B3 (bac Maths 2024 principale, ex. 4) : `4s-m.identite-de-bezout` ;
  - Exercice B4 (bac Sc. exp 2024 principale, ex. 4) : `4s-se.produit-scalaire-vectoriel-espace`, `4s-se.droites-plans-spheres` ;
  - Exercice B5 (bac Sc. exp 2025 principale, ex. 2) : `4s-se.droites-plans-spheres`, `4s-se.produit-scalaire-vectoriel-espace` ;
  - Exercice B6 (bac Sc. techniques 2022 principale, ex. 1) : `4s-st.produit-scalaire-vectoriel-mixte`, `4s-st.droites-et-plans-dans-l-espace` ;
  - Exercice B7 (bac Sc. techniques 2026 principale, ex. 2) : `4s-st.droites-et-plans-dans-l-espace`, `4s-st.produit-scalaire-vectoriel-mixte` ;
  - Exercice B8 (bac Sc. info 2025 principale, ex. 2) : `4s-si.arithmetique` ;
  - Exercice B9 (bac Sc. info 2025 principale, ex. 3) : `4s-si.systemes-lineaires`.
- Sources : `docs/bac/maths/README.md` (carte des chapitres) ; `docs/content/sources/4s-se.md`, `4s-st.md`, `4s-si.md`, section 5.
- Outils : ceux du chapitre (voir `ESPACE.md`, `ARITHMETIQUE.md`, `SYSTEMES_LINEAIRES.md`) ; homothéties de l'espace pour B1 (Maths) ; petit théorème de Fermat pour B2 (Maths).
- Toutes les valeurs sont vérifiées par `check_bac.py` (fractions exactes ; congruences contrôlées sur un système complet de restes ou par recherche exhaustive).

---

===== FILE: docs/bac/sciences-techniques/2026-principale-ex2.md =====
# Bac Sciences techniques 2026 · session principale · Exercice 2 (5 points)

- Source : https://www.sigmaths.net/sujetsbac/t_p_2026.pdf (6 pages ; les pages 5/6 et 6/6 sont à compléter et à rendre avec la copie, elles ne concernent pas cet exercice). Exercice 2 : page 2/6.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md` (exercice B7), vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.produit-scalaire-vectoriel-mixte` (selon `docs/content/sources/4s-st.md`) ; le contenu est surtout `4s-st.droites-et-plans-dans-l-espace` (sphères, plan tangent, intersection de deux sphères).

## Énoncé

L'espace $\xi$ est muni d'un repère orthonormé direct $(O,\vec i,\vec j,\vec k)$. On donne les points $A(3,-1,1)$, $B(2,1,-1)$ et $C(0,-1,1)$.

1) Soit S la sphère de centre A et passant par C.
   a) Montrer que le rayon de S est égal à 3.
   b) Montrer qu'une équation cartésienne de S est $x^2+y^2+z^2-6x+2y-2z+2=0$.
2) a) Vérifier que B appartient à S.
   b) Soit P le plan tangent à S en B.
   Montrer qu'une équation cartésienne de P est $x-2y+2z+2=0$.
3) Soit S′ l'ensemble des points $M(x,y,z)$ de l'espace $\xi$ vérifiant :
   $x^2+y^2+z^2+2y-2z-2=0$
   a) Montrer que S′ est la sphère de centre C et de rayon 2.
   b) Montrer que P et S′ sont tangents.
   c) Justifier que $H\left(-\frac23,\frac13,-\frac13\right)$ est le point de contact de P et S′.
4) a) Montrer que $M(x,y,z)\in S\cap S'$ si et seulement si $\begin{cases}x^2+y^2+z^2+2y-2z-2=0\\ 3x-2=0\end{cases}$
   b) On considère le plan $Q : 3x-2=0$.
   Montrer que la droite (AC) est perpendiculaire à Q au point $\Omega\left(\frac23,-1,1\right)$.
   c) Montrer que Q coupe S′ suivant le cercle $\Gamma$ de centre $\Omega$ et de rayon $r=\frac43\sqrt2$.
   d) Déterminer alors $S\cap S'$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | rayon de S | montrer-que | $AC=\lVert\overrightarrow{AC}\rVert$ | $3$ | valeur |
| 1b | équation de S | montrer-que | développer $(x-3)^2+(y+1)^2+(z-1)^2=9$ | — | nouvelle ligne : espace |
| 2a | $B\in S$ | vérification | $AB=3$ ou substitution | — | valeur |
| 2b | plan tangent en B | montrer-que | normal $\overrightarrow{AB}(-1,2,-2)$, point B | $x-2y+2z+2=0$ | nouvelle ligne : espace |
| 3a | centre et rayon de S′ | montrer-que | forme canonique | $C$, $2$ | nouvelle ligne : espace |
| 3b | P et S′ tangents | montrer-que | $d(C,P)=2$ | — | preuve rédigée |
| 3c | point de contact H | justification | $H\in P$ et $\overrightarrow{CH}$ colinéaire au normal | — | preuve rédigée |
| 4a | système de $S\cap S'$ | montrer-que | soustraire les deux équations | — | preuve rédigée |
| 4b | $(AC)\perp Q$ en $\Omega$ | montrer-que | $\overrightarrow{AC}$ colinéaire au normal $(1,0,0)$ ; $\Omega\in(AC)\cap Q$ | — | preuve rédigée |
| 4c | $Q\cap S'=\Gamma$ | montrer-que | $d(C,Q)=\frac23$, $r=\sqrt{4-\frac49}$ | centre $\Omega$, $r=\frac43\sqrt2$ | valeur |
| 4d | $S\cap S'$ | ensemble | 4a : $S\cap S'=S'\cap Q$ | le cercle $\Gamma$ | valeur |

Relu contre le PDF le 2026-12-07 : 1 correction (en-tête : « à compléter et à rendre »).

===== FILE: docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md#Exercice B7 =====
## Exercice B7 — Bac Sc. techniques 2026, session principale, exercice 2 (5 points)

Énoncé : `docs/bac/sciences-techniques/2026-principale-ex2.md`.

### Corrigé

**1) a)** AC(−3, 0, 0), donc le rayon est AC = 3.

**b)** S : (x − 3)² + (y + 1)² + (z − 1)² = 9 ⟺ x² + y² + z² − 6x + 2y − 2z + 9 + 1 + 1 − 9 = 0 ⟺ x² + y² + z² − 6x + 2y − 2z + 2 = 0.

**2) a)** 4 + 1 + 1 − 12 + 2 + 2 + 2 = 0 : B ∈ S (ou AB(−1, 2, −2), AB = 3).

**b)** Le plan tangent en B est perpendiculaire à (AB) en B : AB(−1, 2, −2) est normal à P, donc (1, −2, 2) aussi. P : x − 2y + 2z + d = 0 ; B ∈ P : 2 − 2 − 2 + d = 0, d = 2. P : x − 2y + 2z + 2 = 0.

**3) a)** x² + (y + 1)² + (z − 1)² = 2 + 1 + 1 = 4 : S′ est la sphère de centre C(0, −1, 1) et de rayon 2.

**b)** d(C, P) = |0 + 2 + 2 + 2| / 3 = 2 = rayon de S′ : P et S′ sont tangents.

**c)** H ∈ P : −2/3 − 2/3 − 2/3 + 2 = 0. CH(−2/3, 4/3, −4/3) = −(2/3)(1, −2, 2) est normal à P : H est le projeté de C sur P, c'est le point de contact.

**4) a)** M ∈ S ∩ S′ ⟺ les deux équations sont vérifiées ⟺ l'équation de S′ et la différence (S) − (S′) sont vérifiées. (S) − (S′) : −6x + 2 + 2 = 0, soit −6x + 4 = 0 ⟺ 3x − 2 = 0. D'où le système.

**b)** AC(−3, 0, 0) est colinéaire à (1, 0, 0), vecteur normal de Q : (AC) ⊥ Q. (AC) : y = −1, z = 1 (x quelconque) ; avec 3x − 2 = 0, x = 2/3 : (AC) coupe Q en Ω(2/3, −1, 1).

**c)** d(C, Q) = |0 − 2| / 3 = 2/3 < 2 : Q coupe S′ suivant un cercle de centre le projeté de C sur Q, c'est-à-dire Ω (car (CΩ) = (AC) ⊥ Q), et de rayon √(4 − 4/9) = √(32/9) = (4/3)√2.

**d)** D'après 4.a, S ∩ S′ = S′ ∩ Q = Γ : c'est le cercle de centre Ω(2/3, −1, 1) et de rayon (4/3)√2, contenu dans le plan Q.

---

===== FILE: docs/exercises/4s/4s-espace-arithmetique/check_bac.py =====
"""Checks every value of BAC_ESPACE_ARITHMETIQUE.md (our corrigés of nine bac exercises: Maths, SE, ST, SI).

Space: exact fractions (a square root through its square). Arithmetic: integers, every congruence claim
checked on a full set of residues or by exhaustive search. Matrices: exact fractions.
Run: python3 -I check_bac.py
"""
from fractions import Fraction as F
from math import gcd

ok = 0


def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit('FAIL: ' + msg)
    ok += 1


def sub(a, b): return tuple(F(x) - F(y) for x, y in zip(a, b))
def add(a, b): return tuple(F(x) + F(y) for x, y in zip(a, b))
def mul(k, a): return tuple(F(k) * x for x in a)
def dot(a, b): return sum(F(x) * F(y) for x, y in zip(a, b))
def cross(a, b): return (F(a[1]) * b[2] - F(a[2]) * b[1], F(a[2]) * b[0] - F(a[0]) * b[2], F(a[0]) * b[1] - F(a[1]) * b[0])
def n2(a): return dot(a, a)
def pv(pl, M): return dot(pl[:3], M) + pl[3]
def d2(pl, M): return pv(pl, M) ** 2 / n2(pl[:3])
def proj(pl, M): return sub(M, mul(pv(pl, M) / n2(pl[:3]), pl[:3]))
def colinear(a, b): return cross(a, b) == (0, 0, 0)
def sphere_val(coefs, M):
    """x^2+y^2+z^2+ax+by+cz+d at M, coefs = (a, b, c, d)"""
    return n2(M) + dot(coefs[:3], M) + coefs[3]


# ---------------- B1: Maths 2019 principale ex 2
A, B, C, D = (2, 0, 1), (-2, 0, 1), (1, 1, 1), (-4, 0, -1)
check(cross(sub(B, A), sub(C, A)) == (0, 0, -4), 'B1 AB^AC = (0,0,-4)')
P = (0, 0, 1, -1)
check(all(pv(P, X) == 0 for X in (A, B, C)), 'B1 P: z = 1')
S = (0, 0, -4, -1)
Om = (0, 0, 2)
check(sphere_val(S, Om) == -5, 'B1 value at Omega = -R^2: R^2 = 5')
check(4 + 1 == 5, 'B1 (z-2)^2 = z^2 - 4z + 4, so radius^2 = 1 + 4 = 5')
check(sphere_val(S, (1, 2, 2)) == 0 and n2(sub((1, 2, 2), Om)) == 5, 'B1 a point of S at distance sqrt5 from Omega')
check(d2(P, Om) == 1 and 5 - 1 == 4 and proj(P, Om) == (0, 0, 1), 'B1 S inter P: centre I(0,0,1), radius 2')
for lam in [F(k, 3) for k in range(-30, 31) if k != 6]:
    Ol = (0, 0, lam)
    R2 = (lam - 1) ** 2 + 4
    check(d2(P, Ol) == (lam - 1) ** 2 and R2 - d2(P, Ol) == 4 and proj(P, Ol) == (0, 0, 1), f'B1 S_lambda inter P = C (lambda={lam})')
lams = [F(k, 2) for k in range(-40, 41) if F(k, 2) != 2 and n2(sub(D, (0, 0, F(k, 2)))) == (F(k, 2) - 1) ** 2 + 4]
check(lams == [-3], 'B1 lambda0 = -3')
check((-3 - 1) ** 2 + 4 == 20 and n2(sub(D, (0, 0, -3))) == 20, 'B1 R = 2 sqrt5 = Omega0 D')
O0 = (0, 0, -3)
check(colinear(sub(O0, Om), (0, 0, 1)), 'B1 (Omega Omega0) is the z-axis')
for k, centre in ((2, (0, 0, 7)), (-2, (0, 0, F(1, 3)))):
    check(sub(O0, centre) == mul(k, sub(Om, centre)), f'B1 homothety ratio {k} centre {centre}')
check(F(20) / 5 == 4, 'B1 |k| = 2sqrt5 / sqrt5 = 2')

# ---------------- B2: Maths 2023 contrôle ex 4
check([r * r % 7 for r in range(7)] == [0, 1, 4, 2, 2, 4, 1], 'B2 squares mod 7')
Pn = lambda n, x: x * x + 2 * (n + 1) ** 3 * x + 1
for n in range(0, 70):
    sols = [x for x in range(7) if Pn(n, x) % 7 == 0]
    if (n + 1) % 7 == 0:
        check(sols == [], f'B2 no solution when n = -1 [7] (n={n})')
    else:
        check(pow(n + 1, 6, 7) == 1, 'B2 Fermat (n+1)^6 = 1')
        check(all((Pn(n, x) - (x + (n + 1) ** 3) ** 2) % 7 == 0 for x in range(7)), 'B2 square form')
        check(sols == [(-(n + 1) ** 3) % 7], f'B2 x = -(n+1)^3 [7] (n={n})')
        check(sols == ([6] if (n + 1) % 7 in (1, 2, 4) else [1]), f'B2 6 or 1 by class of n+1 (n={n})')
check(2024 % 7 == 1, 'B2 2024 = 1 [7]')
check([x for x in range(7) if Pn(2023, x) % 7 == 0] == [6], 'B2 P_2023(x) = 0 [7] <=> x = 6 [7]')

# ---------------- B3: Maths 2024 principale ex 4
check(5 * 26 - 53 * 2 == 24, 'B3 (26,2) solution')
sols = [(u, v) for u in range(-200, 201) for v in range(-30, 31) if 5 * u - 53 * v == 24]
check(all((u - 26) % 53 == 0 and v == 2 + 5 * ((u - 26) // 53) for u, v in sols) and len(sols) >= 7, 'B3 (26+53k, 2+5k)')
check(sorted({(x * x - x) % 5 for x in range(5)}) == [0, 1, 2], 'B3 x^2 - x mod 5 in {0,1,2}')
check([x for x in range(5) if (x * x - x) % 5 == 1] == [3], 'B3 x^2 - x = 1 [5] <=> x = 3 [5]')
check(all(((x - 27) ** 2 - (x * x - x - 13)) % 53 == 0 for x in range(53)), 'B3 (x-27)^2 = x^2 - x - 13 [53]')
check(-54 % 53 == 52 and 729 % 53 == 40 and (-13) % 53 == 40, 'B3 -54 = -1, 729 = -13 [53]')
check([x for x in range(53) if (x * x - x - 13) % 53 == 0] == [27], 'B3 x^2 - x = 13 [53] <=> x = 27 [53]')
check(3 + 5 * 26 == 133 and 27 + 53 * 2 == 133, 'B3 x = 3 + 5*26 = 27 + 53*2 = 133')
check([x for x in range(265) if (x * x - x) % 5 == 1 and (x * x - x) % 53 == 13] == [133], 'B3 (S) <=> x = 133 [265]')
check(66 % 5 == 1 and 66 % 53 == 13, 'B3 66 = 1 [5], 66 = 13 [53]')
check([x for x in range(265) if (x * x - x - 66) % 265 == 0] == [133], 'B3 x^2 - x - 66 = 0 [265] <=> x = 133')

# ---------------- B4: SE 2024 principale ex 4
A, B, C, I = (-2, -1, 0), (1, 3, 1), (0, 1, 1), (1, 0, -2)
n = cross(sub(B, A), sub(C, A))
check(n == (2, -1, -2), 'B4 AB^AC = (2,-1,-2)')
P = (2, -1, -2, 3)
check(all(pv(P, X) == 0 for X in (A, B, C)), 'B4 P: 2x - y - 2z + 3 = 0')
check(pv(P, I) == 9 and d2(P, I) == 9, 'B4 I not in P, d(I,P) = 3')
check(n2(n) == 9 and F(1, 3) * F(3, 2) * 3 == F(3, 2), 'B4 area 3/2, V = 3/2')
H = (-1, 1, 0)
check(pv(P, H) == 0 and sub(H, I) == (-2, 1, 2) and colinear(sub(H, I), n) and proj(P, I) == H, 'B4 H contact point')
check(add(I, mul(-1, n)) == H and n2(sub(H, I)) == 9, 'B4 (IH): I + t n, H for t = -1, IH = 3')
AC = sub(C, A)
check(AC == (2, 2, 1) and n2(AC) == 9, 'B4 AC = 3')
AH = sub(H, A)
K = add(A, mul(dot(AH, AC) / n2(AC), AC))
check(AH == (1, 2, 0) and dot(AH, AC) == 6 and F(6, 3) == 2, 'B4 AK = AH.AC / AC = 2')
check(n2(sub(K, A)) == 4 and n2(AH) - 4 == 1 and n2(sub(H, K)) == 1 and dot(sub(H, K), AC) == 0, 'B4 r^2 = AH^2 - AK^2 = 1, K projection of H')
check(cross(sub(H, A), AC) == (2, -1, -2) and n2(cross(sub(H, A), AC)) / n2(AC) == 1, 'B4 d(H,(AC)) = 1')
line = lambda t: (1 - 2 * F(t), F(t), -2 + 2 * F(t))
check(line(1) == H and line(2) == (-3, 2, 2) and all(pv(P, line(t)) == 9 - 9 * F(t) for t in range(-3, 4)), 'B4 (IH) x=1-2t, y=t, z=-2+2t; d(M,P) = 3|1-t|')
M = add(I, mul(-2, n))
check(M == (-3, 2, 2) and d2(P, M) == 9 and M != I, 'B4 M(-3,2,2), d(M,P) = 3')
check(proj(P, M) == H and 10 - 9 == 1, 'B4 both spheres radius sqrt10 cut P along zeta')

# ---------------- B5: SE 2025 principale ex 2
A, B, C, D = (1, 1, 3), (-3, 1, 1), (3, -2, 1), (3, 5, -1)
w = cross(sub(B, A), sub(C, A))
check(w == (-6, -12, 12) and w == mul(-6, (1, 2, -2)), 'B5 AB^AC = (-6,-12,12) = -6(1,2,-2)')
P, Q = (1, 2, -2, 3), (1, 2, -2, -15)
check(all(pv(P, X) == 0 for X in (A, B, C)), 'B5 P: x + 2y - 2z + 3 = 0')
check(pv(P, D) == 18 and pv(Q, D) == 0, 'B5 D not in P, D in Q')
Sc = (-4, -6, -2, 5)
I = (2, 3, 1)
check(4 + 9 + 1 - 5 == 9, 'B5 radius^2 = 4 + 9 + 1 - 5 = 9')
check(sphere_val(Sc, A) == 0 and sphere_val(Sc, D) == 0, 'B5 A and D on S')
check(d2(P, I) == 9 and proj(P, I) == A and d2(Q, I) == 9 and proj(Q, I) == D, 'B5 S tangent to P at A, to Q at D')
for t in [F(k, 4) for k in range(5, 60)]:
    J = (2 + t, 3 + 2 * t, 1 - 2 * t)
    check(colinear(sub(J, A), sub(D, A)), 'B5 A, D, J aligned')
    check(pv(P, J) == 9 * t + 9 and pv(Q, J) == 9 * t - 9, 'B5 values 9t+9, 9t-9')
    check(d2(P, J) == (3 * t + 3) ** 2 and d2(Q, J) == (3 * t - 3) ** 2, 'B5 d(J,P) = 3t+3, d(J,Q) = 3t-3')
    check((3 * t + 3) ** 2 - (3 * t - 3) ** 2 == 36 * t and proj(Q, J) == D, 'B5 r = 6 sqrt t, centre D')
check(sub(J, A) == mul((1 + t), (1, 2, -2)) and sub(D, A) == (2, 4, -4), 'B5 AJ = (1+t) n, AD = 2n')

# ---------------- B6: ST 2022 principale ex 1
A, B, C, N = (-1, -1, -1), (-2, -1, 0), (1, 1, -5), (1, 1, 1)
check(cross(sub(B, A), sub(C, A)) == mul(-2, N), 'B6 AB^AC = -2N')
P = (1, 1, 1, 3)
check(all(pv(P, X) == 0 for X in (A, B, C)), 'B6 P: x + y + z + 3 = 0')
E, H = (1, 0, 2), (-1, -2, 0)
check(sub(E, H) == mul(2, N) and pv(P, H) == 0 and proj(P, E) == H, 'B6 HE = 2N, H projection of E')
check(n2(mul(-2, N)) == 12 and n2(sub(E, H)) == 12, 'B6 ||AB^AC|| = 2sqrt3, EH = 2sqrt3')
check(F(1, 3) * F(1, 2) * 12 == 2, 'B6 V = 1/3 * sqrt3 * 2sqrt3 = 2')
S = (-2, 0, -4, -9)
check(1 + 4 + 9 == 14 and sphere_val(S, (1 + 0, 0, 2 + 0)) == -14, 'B6 S: centre E, radius sqrt14')
check(d2(P, E) == 12 and 14 - 12 == 2, 'B6 circle zeta1 radius sqrt2, centre H')
check(pv(P, A) == 0 and n2(sub(A, H)) == 2 and pv(P, B) == 0 and n2(sub(B, H)) == 2, 'B6 A, B on zeta1')
Q = (1, -5, 1, -3)
check(pv(Q, A) == 0 and pv(Q, B) == 0 and not colinear(P[:3], Q[:3]), 'B6 P and Q cut along (AB)')
check(pv(Q, E) == 0, 'B6 E in Q: zeta2 centre E radius sqrt14')
check(sphere_val(S, A) == 0 and sphere_val(S, B) == 0, 'B6 A, B on S')
check(n2(sub(A, E)) == 14 and n2(sub(B, E)) == 14, 'B6 EA = EB = sqrt14')

# ---------------- B7: ST 2026 principale ex 2
A, B, C = (3, -1, 1), (2, 1, -1), (0, -1, 1)
check(n2(sub(C, A)) == 9, 'B7 radius 3')
S = (-6, 2, -2, 2)
check(9 + 1 + 1 - 9 == 2 and sphere_val(S, C) == 0, 'B7 S equation')
check(sphere_val(S, B) == 0 and n2(sub(B, A)) == 9, 'B7 B on S')
P = (1, -2, 2, 2)
check(colinear(sub(B, A), P[:3]) and pv(P, B) == 0, 'B7 tangent plane at B')
Sp = (0, 2, -2, -2)
check(1 + 1 + 2 == 4 and sphere_val(Sp, (0, -1, 3)) == 0, "B7 S': centre C radius 2")
check(d2(P, C) == 4, "B7 d(C,P) = 2: P tangent to S'")
H = (F(-2, 3), F(1, 3), F(-1, 3))
check(proj(P, C) == H and pv(P, H) == 0, 'B7 contact point H')
check([S[i] - Sp[i] for i in range(4)] == [-6, 0, 0, 4], "B7 S - S' = -6x + 4, i.e. 3x - 2 = 0")
Q = (3, 0, 0, -2)
Om = (F(2, 3), -1, 1)
check(colinear(sub(C, A), Q[:3]) and pv(Q, Om) == 0 and colinear(sub(Om, A), sub(C, A)), "B7 (AC) perp Q at Omega")
check(d2(Q, C) == F(4, 9) and 4 - F(4, 9) == F(32, 9) and (F(4, 3)) ** 2 * 2 == F(32, 9), 'B7 r = 4/3 sqrt2')
check(proj(Q, C) == Om, 'B7 centre Omega')

# ---------------- B8: SI 2025 principale ex 2
check(314 + 2025 == 2339 and all(2339 % p for p in range(2, 49)), 'B8 2339 prime, 314 + 2025 = 2339')
check(gcd(314, 2025) == 1, 'B8 gcd(314, 2025) = 1')
check(2025 == 6 * 314 + 141, 'B8 2025 = 141 [314]')
check(141 * 49 == 6909 and 6909 == 22 * 314 + 1, 'B8 141*49 = 6909 = 1 [314]')
check([x for x in range(314) if 2025 * x % 314 == 1] == [49], 'B8 x = 49 [314]')
check(2025 * 49 - 314 * 316 == 1, 'B8 (49, 316) solution')
for k in range(-5, 6):
    check(2025 * (49 + 314 * k) - 314 * (316 + 2025 * k) == 1, 'B8 (49+314k, 316+2025k)')

# ---------------- B9: SI 2025 principale ex 3
def mm(X, Y):
    return [[sum(F(X[i][k]) * Y[k][j] for k in range(len(Y))) for j in range(len(Y[0]))] for i in range(len(X))]


def det3(X):
    a, b, c = X[0]; d, e, f = X[1]; g, h, i = X[2]
    return a * (e * i - f * h) - b * (d * i - f * g) + c * (d * h - e * g)


Am = [[4, 7, -6], [1, 3, -2], [-3, -6, 5]]
Bm = [[3, 1, 4], [1, 2, 2], [3, 3, 5]]
I3 = [[1, 0, 0], [0, 1, 0], [0, 0, 1]]
check(det3(Am) == 1, 'B9 det A = 1')
check(4 * (15 - 12) - 7 * (5 - 6) + (-6) * (-6 + 9) == 1, 'B9 det A expansion 12 + 7 - 18')
check(mm(Am, Bm) == I3 and mm(Bm, Am) == I3, 'B9 A x B = I3, A^-1 = B')
Y = [[F('40.6')], [F('29.2')], [F('60.2')]]
X = mm(Am, Y)
check(X == [[F('5.6')], [F('7.8')], [F(4)]], 'B9 solution (5.6, 7.8, 4)')
check(mm(Bm, X) == Y, 'B9 B X = Y')
check([2 * F('5.6') + 4 * F('7.8') + 4 * 4] == [F('58.4')], 'B9 E2 row: 2x + 4y + 4z = 58.4')

print(f'all {ok} checks passed')

===== FILE: docs/content/b1/4s-espace-arithmetique.json (rows of 4s-ea-bac-st-2026p-2) =====
[
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "1a",
  "type": "geo3d.length",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.calc",
   "have:key.calc"
  ],
  "status": "ok",
  "note": "AC = 3 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "1b",
  "type": "geo3d.sphere_equation",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "expanded to x² + y² + z² − 6x + 2y − 2z + 2 = 0 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "2a",
  "type": "geo3d.point_on_sphere",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.calc",
   "have:key.calc"
  ],
  "status": "ok",
  "note": "B substituted (or AB = 3) | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "2b",
  "type": "geo3d.tangent_plane",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "AB normal, B ∈ P: x − 2y + 2z + 2 = 0 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "3a",
  "type": "geo3d.sphere_center_radius",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "centre C, radius 2 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "3b",
  "type": "geo3d.sphere_plane_position",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.calc",
   "have:key.calc",
   "have:proof.chain",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "d(C, P) = 2 = R | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "3c",
  "type": "geo3d.contact_point",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "H ∈ P and CH colinear with the normal | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "4a",
  "type": "geo3d.sphere_sphere_intersection",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.equiv",
   "have:proof.reasons",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "subtracting the two equations gives 3x − 2 = 0 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "4b",
  "type": "geo3d.line_orthogonal_plane",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.chain",
   "have:proof.reasons",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "AC colinear with (1, 0, 0); (AC) meets Q at Ω(2/3, −1, 1) | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "4c",
  "type": "geo3d.sphere_plane_circle",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.exact_real",
   "have:proof.chain",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "d(C, Q) = 2/3, r = √(4 − 4/9) = (4/3)√2, centre Ω | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-bac-st-2026p-2",
  "q": "4d",
  "type": "geo3d.sphere_sphere_intersection",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:generic.inputs",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "S ∩ S′ = S′ ∩ Q = Γ from 4a and 4c | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 }
]

