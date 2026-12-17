# 2. The exercise to build: its statement, our corrigé, its check script, its gap-map rows

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/4s/4s-espace-arithmetique/ESPACE.md (chapter header) =====
# 4ème année (Bac) — Géométrie dans l'espace (Maths, Sc. exp, Technique) : exercices communs

- reviewed: false (à faire relire par un professeur de mathématiques)
- Slots (thème B12 de `docs/content/SHARING.md`, exercices communs) :
  - Exercice 1 (basic) : `4s-m.geometrie-dans-l-espace`, `4s-se.produit-scalaire-vectoriel-espace`, `4s-st.produit-scalaire-vectoriel-mixte` ;
  - Exercice 2 (basic) : `4s-m.geometrie-dans-l-espace`, `4s-se.droites-plans-spheres`, `4s-st.droites-et-plans-dans-l-espace` ;
  - Exercice 3 (devoir) : les cinq slots ci-dessus.
  - Les exercices « hard » sont des exercices de bac de chaque section : `BAC_ESPACE_ARITHMETIQUE.md`.
- Programme 2006 : 4ème Maths p. 44–51 (géométrie dans l'espace), Sc. exp p. 52–57, Sc. techniques p. 58–63 (même texte en Sc. exp et en Technique).
- Sources suivies : `docs/content/sources/4s-m.md` (bloc `geometrie-dans-l-espace`), `4s-se.md` (bloc « PSV and DPS »), `4s-st.md` (bloc « DPE and PSM »). Les correctifs A3 de `SHARING.md` sont appliqués : **aucun « produit mixte » ni « déterminant »** ; le volume d'un tétraèdre est calculé comme le tiers de l'aire d'une base par la hauteur (distance à un plan).
- Outils autorisés : l'exercice 1 n'utilise que le produit scalaire et le produit vectoriel (chapitre `4s-se.produit-scalaire-vectoriel-espace`, sans équation de plan ni de sphère) ; les exercices 2 et 3 utilisent aussi : produit scalaire, produit vectoriel (AB∧AC, aire d'un triangle ½‖AB∧AC‖), équation cartésienne d'un plan, représentation paramétrique d'une droite, distance d'un point à un plan, équation d'une sphère, intersection plan-sphère. Pas de transformation de l'espace (les homothéties sont un extra Maths, dans l'exercice de bac Maths).
- Notation : repère orthonormé direct (O, i, j, k) ; u∧v ; d(M, P) ; ‖u‖.
- Toutes les valeurs sont vérifiées par `check_espace.py` (fractions exactes ; une racine carrée est contrôlée par son carré).

---

===== FILE: docs/exercises/4s/4s-espace-arithmetique/ESPACE.md#Exercice 2 =====
## Exercice 2 — Droite, plans, positions relatives, sphère

L'espace est rapporté à un repère orthonormé direct (O, i, j, k). On considère le point A(1, −2, 0), le vecteur u(1, 1, 2), la droite Δ passant par A et de vecteur directeur u, et les plans

P : 2x − y + z − 1 = 0   et   P′ : x + y − z + 4 = 0.

1. a) Donner une représentation paramétrique de la droite Δ.
   b) Le point B(3, 0, 4) appartient-il à Δ ?
2. a) Montrer que Δ coupe le plan P en un point I dont on donnera les coordonnées.
   b) Montrer que Δ est strictement parallèle au plan P′.
   c) Calculer la distance d(A, P′).
3. a) Montrer que les plans P et P′ sont perpendiculaires.
   b) Montrer que P et P′ se coupent suivant la droite D : x = −1, y = s, z = 3 + s (s ∈ ℝ).
4. Soit S l'ensemble des points M(x, y, z) tels que x² + y² + z² − 2x + 4y − 4 = 0.
   a) Montrer que S est une sphère de centre A ; préciser son rayon.
   b) Le point B est-il à l'intérieur de S ?
   c) Montrer que S coupe P′ suivant un cercle dont on précisera le rayon et le centre K.

### Corrigé

**1. a)** M(x, y, z) ∈ Δ ⟺ AM = t·u (t ∈ ℝ) ⟺ x = 1 + t, y = −2 + t, z = 2t (t ∈ ℝ).

**b)** x = 3 donne t = 2 ; alors y = −2 + 2 = 0 et z = 4 : les trois équations sont vérifiées avec t = 2, donc B ∈ Δ.

**2. a)** n(2, −1, 1) est normal à P. n·u = 2 − 1 + 2 = 3 ≠ 0, donc Δ n'est pas parallèle à P : elle le coupe en un point.
On remplace : 2(1 + t) − (−2 + t) + 2t − 1 = 3 + 3t = 0 ⟺ t = −1. I(0, −3, −2).

**b)** n′(1, 1, −1) est normal à P′. n′·u = 1 + 1 − 2 = 0 : u est orthogonal à n′, donc Δ est parallèle à P′.
A ∈ Δ et 1 − 2 − 0 + 4 = 3 ≠ 0, donc A ∉ P′ : Δ est strictement parallèle à P′.

**c)** d(A, P′) = |1 − 2 − 0 + 4| / √(1 + 1 + 1) = 3/√3 = √3.

**3. a)** n·n′ = 2 − 1 − 1 = 0 : les vecteurs normaux sont orthogonaux, donc P ⊥ P′.

**b)** n et n′ ne sont pas colinéaires, donc P et P′ sont sécants suivant une droite. Pour tout réel s, le point (−1, s, 3 + s) vérifie :
P : −2 − s + 3 + s − 1 = 0 ; P′ : −1 + s − 3 − s + 4 = 0.
La droite D est donc contenue dans P et dans P′ : c'est leur droite d'intersection. (Son vecteur directeur (0, 1, 1) est colinéaire à n∧n′ = (0, 3, 3).)

**4. a)** x² − 2x + y² + 4y + z² − 4 = 0 ⟺ (x − 1)² − 1 + (y + 2)² − 4 + z² − 4 = 0 ⟺ (x − 1)² + (y + 2)² + z² = 9.
S est la sphère de centre A(1, −2, 0) et de rayon 3.

**b)** AB² = 2² + 2² + 4² = 24 > 9, donc AB = 2√6 > 3 : B est à l'extérieur de S.

**c)** d(A, P′) = √3 < 3 : P′ coupe S suivant un cercle de rayon r = √(9 − 3) = √6.
Son centre K est le projeté orthogonal de A sur P′ : K = A + k·n′ avec K ∈ P′ : (1 + k) + (−2 + k) − (−k) + 4 = 3 + 3k = 0, k = −1. K(0, −3, 1).

---

===== FILE: docs/exercises/4s/4s-espace-arithmetique/check_espace.py =====
"""Checks every value of ESPACE.md (exercises 1 to 3, space geometry, shared M / SE / ST).

Exact fractions; a square root is checked through its square. Run: python3 -I check_espace.py
"""
from fractions import Fraction as F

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
def plane_val(pl, M): return dot(pl[:3], M) + pl[3]
def dist2_plane(pl, M): return plane_val(pl, M) ** 2 / n2(pl[:3])
def proj(pl, M): return sub(M, mul(plane_val(pl, M) / n2(pl[:3]), pl[:3]))
def colinear(a, b): return cross(a, b) == (0, 0, 0)


# ---------------- Exercice 1
A, B, C, D = (1, 1, 1), (4, -1, 1), (1, 3, 0), (3, 4, 7)
AB, AC, AD = sub(B, A), sub(C, A), sub(D, A)
check(AB == (3, -2, 0) and AC == (0, 2, -1) and AD == (2, 3, 6), 'E1 AB, AC, AD')
check(dot(AB, AC) == -4, 'E1 AB.AC = -4')
check(n2(AB) == 13 and n2(AC) == 5, 'E1 AB^2 = 13, AC^2 = 5')
check(F(-4) ** 2 / (13 * 5) == F(16, 65), 'E1 cos^2 BAC = 16/65 (cos = -4/sqrt65)')
w = cross(AB, AC)
check(w == (2, 3, 6) and n2(w) == 49, 'E1 AB^AC = (2,3,6), norm 7')
check(F(1, 2) * 7 == F(7, 2), 'E1 area ABC = 7/2')
check(dot(AD, AB) == 0 and dot(AD, AC) == 0, 'E1 AD orthogonal to AB and AC')
check(AD == w and n2(AD) == 49, 'E1 AD = AB^AC, AD = 7')
check(F(1, 3) * F(7, 2) * 7 == F(49, 6), 'E1 volume ABCD = 49/6')
w2 = cross(AB, AD)
check(w2 == (-12, -18, 13) and n2(w2) == 637 == 49 * 13, 'E1 AB^AD = (-12,-18,13), norm 7 sqrt13')
check((F(1, 2) * 7) ** 2 * 13 == F(1, 4) * 637, 'E1 area ABD = 7 sqrt13 / 2 both ways')
check(not colinear(w, (1, 2, 2)) and n2(w) != 9, 'E1 numbers differ from bac SE 2024 ex 4 (normal of norm 3)')

# ---------------- Exercice 2
A2, u = (1, -2, 0), (1, 1, 2)
line = lambda t: add(A2, mul(t, u))
check(line(2) == (3, 0, 4), 'E2 B(3,0,4) on Delta for t = 2')
P2 = (2, -1, 1, -1)
check(dot(P2[:3], u) == 3, 'E2 n.u = 3 != 0: Delta cuts P')
# 2 + 2t + 2 - t + 2t - 1 = 3 + 3t
check(all(plane_val(P2, line(t)) == 3 + 3 * F(t) for t in (0, 1, 5)), 'E2 value along Delta is 3 + 3t')
check(line(-1) == (0, -3, -2) and plane_val(P2, line(-1)) == 0, 'E2 intersection I(0,-3,-2)')
Pp = (1, 1, -1, 4)
check(dot(Pp[:3], u) == 0, "E2 n'.u = 0: Delta parallel to P'")
check(plane_val(Pp, A2) == 3, "E2 A not in P' (value 3): strictly parallel")
check(dist2_plane(Pp, A2) == 3, "E2 d(A,P') = sqrt 3")
check(dot(P2[:3], Pp[:3]) == 0, "E2 P perpendicular to P'")
check(cross(P2[:3], Pp[:3]) == (0, 3, 3), "E2 n^n' = (0,3,3)")
for s in (0, 1, -2, 7):
    X = (-1, s, 3 + s)
    check(plane_val(P2, X) == 0 and plane_val(Pp, X) == 0, f"E2 (-1,s,3+s) in P and P' (s={s})")
# sphere x^2+y^2+z^2-2x+4y-4 = 0 <=> (x-1)^2+(y+2)^2+z^2 = 9
check(1 + 4 + 4 == 9, 'E2 radius^2 = 1 + 4 + 4 = 9')
check(n2(sub((3, 0, 4), A2)) == 24, 'E2 AB^2 = 24 > 9: B outside S')
check(9 - dist2_plane(Pp, A2) == 6, "E2 radius of S inter P' = sqrt 6")
K = proj(Pp, A2)
check(K == (0, -3, 1), "E2 centre K(0,-3,1)")
check(plane_val(Pp, K) == 0 and colinear(sub(K, A2), Pp[:3]), "E2 K in P', AK normal")

# ---------------- Exercice 3
O, Om, E = (0, 0, 0), (1, -1, 2), (3, 1, 3)
check(n2(sub(E, Om)) == 9, 'E3 Omega E = 3')
check(1 + 1 + 4 - 9 == -3, 'E3 constant -3 in the sphere equation')
x, y, z = E
check(x * x + y * y + z * z - 2 * x + 2 * y - 4 * z - 3 == 0, 'E3 E on S (equation)')
T = (2, 2, 1, -11)
check(sub(E, Om) == (2, 2, 1) and plane_val(T, E) == 0, 'E3 tangent plane at E: 2x+2y+z-11 = 0')
P3 = (2, 1, -2, 0)
check(plane_val(P3, Om) == -3 and dist2_plane(P3, Om) == 1, 'E3 d(Omega,P) = 1')
check(9 - 1 == 8, 'E3 r^2 = 8, r = 2 sqrt 2')
H = proj(P3, Om)
check(H == (F(5, 3), F(-2, 3), F(4, 3)), 'E3 centre H(5/3,-2/3,4/3)')
check(plane_val(P3, H) == 0, 'E3 H in P')
A3, B3 = (1, 0, 1), (0, 2, 1)
w3 = cross(sub(A3, O), sub(B3, O))
check(w3 == (-2, -1, 2), 'E3 OA^OB = (-2,-1,2)')
check(w3 == mul(-1, P3[:3]), 'E3 OA^OB = -n, normal to P')
check(all(plane_val(P3, X) == 0 for X in (O, A3, B3)), 'E3 O, A, B in P')
check(n2(w3) == 9, 'E3 ||OA^OB|| = 3, area OAB = 3/2')
check(F(1, 3) * F(3, 2) * 1 == F(1, 2), 'E3 volume Omega OAB = 1/2')
# P_m tangent: |m - 3| / 3 = 3
ms = [m for m in range(-50, 51) if (F(2 * 1 + (-1) - 2 * 2 + m) ** 2) / 9 == 9]
check(ms == [-6, 12], 'E3 P_m tangent for m = -6 or m = 12')
for m in ms:
    Pm = (2, 1, -2, m)
    Kc = proj(Pm, Om)
    check(n2(sub(Kc, Om)) == 9, f'E3 contact point at distance 3 (m={m})')
check(proj((2, 1, -2, 12), Om) == (-1, -2, 4) and proj((2, 1, -2, -6), Om) == (3, 0, 0), 'E3 contact points')

print(f'all {ok} checks passed')

===== FILE: docs/content/b1/4s-espace-arithmetique.json (rows of 4s-ea-espace-2) =====
[
 {
  "exercise": "4s-ea-espace-2",
  "q": "1a",
  "type": "geo3d.parametric_line",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "x = 1 + t, y = −2 + t, z = 2t: lines in x, y, z and t | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-espace-2",
  "q": "1b",
  "type": "geo3d.point_on_line",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:generic.cards",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "t = 2 from x, then y and z checked | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-espace-2",
  "q": "2a",
  "type": "geo3d.line_plane_intersection",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:generic.cards",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "n·u = 3 ≠ 0, then 3 + 3t = 0 in t, I(0, −3, −2) | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-espace-2",
  "q": "2b",
  "type": "geo3d.line_plane_parallel",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "n′·u = 0 and A ∉ P′: strictement parallèle | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-espace-2",
  "q": "2c",
  "type": "geo3d.distance_point_plane",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.exact_real"
  ],
  "status": "ok",
  "note": "d(A, P′) = 3/√3 = √3 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-espace-2",
  "q": "3a",
  "type": "geo3d.planes_perpendicular",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:proof.chain",
   "have:proof.reasons"
  ],
  "status": "ok",
  "note": "n·n′ = 0 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-espace-2",
  "q": "3b",
  "type": "geo3d.planes_intersection_line",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:proof.chain",
   "have:proof.reasons",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "normals not colinear; (−1, s, 3 + s) checked in both equations for every s (lines in s) | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-espace-2",
  "q": "4a",
  "type": "geo3d.sphere_center_radius",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "completing the squares in x, y, z to (x − 1)² + (y + 2)² + z² = 9 | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-espace-2",
  "q": "4b",
  "type": "geo3d.point_vs_sphere",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.calc",
   "have:key.calc",
   "have:generic.cards"
  ],
  "status": "ok",
  "note": "AB² = 24 > 9 compared as squares: B outside | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 },
 {
  "exercise": "4s-ea-espace-2",
  "q": "4c",
  "type": "geo3d.sphere_plane_circle",
  "needs": [
   "have:engine.space",
   "have:tpl.space",
   "have:line.letters",
   "have:line.exact_real",
   "have:generic.inputs",
   "have:key.letters"
  ],
  "status": "ok",
  "note": "d = √3 < 3, r = √6, K = A + k·n′ with 3 + 3k = 0, K(0, −3, 1) | Pack I (2026-12-17): engine.space + tpl.space (sp_values / sp_equations / sp_claims) + SolidViewer"
 }
]

