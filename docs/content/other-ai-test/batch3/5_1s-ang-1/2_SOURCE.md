# 2. The exercise to build: its statement, our corrigé, its check script, its engine-tested graph inputs

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/1s/CH01_ANGLES.md (chapter header) =====
# 1ère année — Chapitre 1 : Angles

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé : il a la forme des devoirs) ; exercice 2 = basic (histoire de l'horloge, gardée comme exercice de base) ; exercice 3 = hard (nouveau : chaîne sur un cercle, losange, second cercle).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 1 ; devoirs de contrôle n°1 DC1-17a, DC1-18a, DC1-18c, DC1-19a, SG 410, DC1-21a (identifiants de ce fichier).
- Habitudes des devoirs : « I = A*C » signifie que I est le milieu du segment [AC] (notation des devoirs de 1ère année) ; « Justifier » demande de nommer la propriété utilisée.
- Programme officiel (septembre 2005), 1ère année, p. 10, « Activités géométriques » : configurations de base dans le plan ; montrer que deux droites sont parallèles en utilisant la propriété des angles alternes-internes ; reconnaître certains lieux géométriques (médiatrice, bissectrice, cercle) ; construire un polygone régulier connaissant son centre et un sommet. P. 14, « Activités sur les mesures de grandeurs » : angles, temps ; mesurer des angles en utilisant l'angle inscrit et l'angle au centre associé.
- Manuel CNP, chapitre 1 (p. 9–22) : angles et figures de base (somme des angles d'un triangle, triangles isocèle et équilatéral ; l'angle extérieur d'un triangle est vu en activité) ; deux droites parallèles forment avec une sécante des angles alternes-internes égaux, des angles correspondants égaux et des angles intérieurs d'un même côté supplémentaires, avec les trois réciproques ; si un côté d'un triangle est un diamètre de son cercle circonscrit, le triangle est rectangle ; les points P tels que l'angle APB mesure 90° forment le cercle de diamètre [AB] privé de A et de B ; un angle inscrit est égal à la moitié de l'angle au centre qui intercepte le même arc ; deux angles inscrits qui interceptent le même arc sont égaux.
- Outils autorisés : ce chapitre et les acquis du collège (bissectrice, médiatrice, parallélogramme et losange, théorème de Pythagore, aire d'un secteur circulaire, rapporteur). Pas de théorème de Thalès (chapitre 2), pas de rapports trigonométriques (chapitre 3).
- Notation : « l'angle ABC » est l'angle de sommet B formé par les demi-droites [BA) et [BC) (le manuel le surmonte d'un chapeau) ; les angles sont mesurés en degrés ; AB est une longueur ; (AB) // (CD) signifie que les droites (AB) et (CD) sont parallèles ; ⟂ signifie « perpendiculaire ».
- Toutes les affirmations des corrigés sont vérifiées par `check_ch01.py` (chaque figure est construite dans un repère à partir des seules données de l'énoncé, puis les angles, longueurs, positions et parallélismes sont mesurés sur les coordonnées ; le raisonnement de l'exercice 1 est aussi testé sur 300 triangles quelconques).

---

===== FILE: docs/exercises/1s/CH01_ANGLES.md#Exercice 1 =====
## Exercice 1 — Bissectrice, angles alternes-internes et correspondants, losange

On construit un triangle ABC tel que BC = 7 cm, l'angle ABC mesure 60° et l'angle ACB mesure 40°.

1. Décrire la construction du triangle ABC, puis calculer l'angle BAC.
2. La bissectrice de l'angle ABC coupe le segment [AC] en D.
   a) Calculer les angles ABD et DBC.
   b) Calculer l'angle ADB, puis l'angle BDC. Contrôler le résultat dans le triangle BDC.
3. La parallèle à (BC) passant par D coupe le segment [AB] en E.
   a) Montrer que l'angle EDB mesure 30°. En déduire la nature du triangle EBD.
   b) Calculer les angles AED et ADE.
4. Soit F le point du segment [BC] tel que l'angle CDF mesure 80°.
   a) Montrer que les droites (DF) et (AB) sont parallèles.
   b) Montrer que le quadrilatère BEDF est un losange.
5. a) Calculer les quatre angles du losange BEDF.
   b) Calculer l'angle BDF. En déduire que la demi-droite [DB) est la bissectrice de l'angle EDF, puis montrer que (EF) ⟂ (BD).

### Corrigé

**1.** On trace un segment [BC] de longueur 7 cm. Au rapporteur, on trace la demi-droite [Bx) telle que l'angle CBx mesure 60°, puis, du même côté de la droite (BC), la demi-droite [Cy) telle que l'angle BCy mesure 40°. Comme 60° + 40° < 180°, ces deux demi-droites se coupent : leur point commun est A.
La somme des angles du triangle ABC vaut 180°, donc l'angle BAC mesure 180° − 60° − 40° = 80°.

**2. a)** [BD) est la bissectrice de l'angle ABC, donc les angles ABD et DBC sont égaux et mesurent chacun 60° / 2 = 30°.

**b)** D appartient à [AC], donc l'angle BAD est l'angle BAC (80°). Dans le triangle ABD :

    angle ADB = 180° − 80° − 30° = 70°

Les points A, D et C sont alignés et D est entre A et C : les angles ADB et BDC sont supplémentaires, donc l'angle BDC mesure 180° − 70° = 110°.
Contrôle dans le triangle BDC : 30° + 40° + 110° = 180°. (On retrouve aussi que l'angle extérieur ADB du triangle BDC est la somme des deux autres angles : 30° + 40° = 70°.)

**3. a)** Les droites (ED) et (BC) sont parallèles et la droite (BD) les coupe. Les points E et C sont de part et d'autre de (BD) : les angles EDB et DBC sont alternes-internes, donc égaux. L'angle EDB mesure 30°.
Dans le triangle EBD, l'angle EBD est l'angle ABD (car E ∈ [AB]), qui mesure 30°. Le triangle EBD a deux angles égaux (30° en B et en D) : il est isocèle en E, donc EB = ED.

**b)** Les droites parallèles (ED) et (BC) sont coupées par la sécante (AB) : les angles AED et ABC sont correspondants, donc l'angle AED mesure 60°.
Avec la sécante (AC) : les angles ADE et ACB sont correspondants, donc l'angle ADE mesure 40°.
Contrôle dans le triangle AED : 80° + 60° + 40° = 180°.

**4. a)** Les droites (DF) et (AB) sont coupées par la sécante (AC). Les angles CDF (en D) et CAB (en A) sont correspondants : leurs côtés [DC) et [AC) sont de même sens sur la sécante, et les points F et B sont du même côté de (AC). Ces deux angles mesurent 80°, ils sont égaux. D'après la réciproque, les droites (DF) et (AB) sont parallèles.

**b)** La droite (BE) est la droite (AB), parallèle à (DF) ; la droite (ED) est parallèle à (BC), qui est la droite (BF). Le quadrilatère BEDF a ses côtés opposés parallèles : c'est un parallélogramme.
De plus EB = ED (question 3. a)) : ce parallélogramme a deux côtés consécutifs égaux, c'est un losange.

**5. a)**

- L'angle EBF est l'angle ABC : 60°.
- Les points A, E et B sont alignés, E entre A et B : l'angle BED mesure 180° − 60° = 120° (supplémentaire de l'angle AED).
- (BE) // (DF), sécante (BF) : les angles EBF et DFB sont intérieurs d'un même côté, donc supplémentaires. L'angle DFB mesure 180° − 60° = 120°.
- (ED) // (BF), sécante (DF) : les angles EDF et DFB sont intérieurs d'un même côté. L'angle EDF mesure 180° − 120° = 60°.

Contrôle : 60° + 120° + 60° + 120° = 360°. Dans le triangle DFC, l'angle DFC mesure 180° − 80° − 40° = 60°, et l'on retrouve 180° − 60° = 120° pour l'angle DFB.

**b)** (DF) // (AB), sécante (BD) : A et F sont de part et d'autre de (BD), donc les angles BDF et DBA sont alternes-internes. L'angle BDF mesure 30°.
Les angles EDB et BDF mesurent tous deux 30°, et 30° + 30° = 60° est l'angle EDF : [DB) est la bissectrice de l'angle EDF.
Enfin EB = ED et FB = FD (côtés du losange) : E et F sont équidistants de B et de D, donc ils sont sur la médiatrice de [BD]. La droite (EF) est cette médiatrice : (EF) ⟂ (BD).

---

===== FILE: docs/exercises/1s/check_ch01.py =====
"""Checks every claim in the exercises of chapter 1 (1ere annee secondaire, angles).

Each figure is built in a coordinate system from the data of the statement only
(given lengths, given angles, intersections of lines); every angle, length,
parallelism and position claimed in the corrigé is then measured on the
coordinates (floats, tolerance 1e-9)."""
import math, random

random.seed(11)
ok = 0
def check(cond, msg):
    global ok
    if not cond:
        raise SystemExit("FAIL: " + msg)
    ok += 1

EPS = 1e-9
def close(x, y, eps=EPS): return abs(x - y) < eps
def vec(P, Q): return (Q[0] - P[0], Q[1] - P[1])
def add(P, u): return (P[0] + u[0], P[1] + u[1])
def mul(k, u): return (k * u[0], k * u[1])
def dot(u, v): return u[0] * v[0] + u[1] * v[1]
def det(u, v): return u[0] * v[1] - u[1] * v[0]
def dist(P, Q): return math.hypot(Q[0] - P[0], Q[1] - P[1])
def unit(u):
    n = math.hypot(*u)
    return (u[0] / n, u[1] / n)
def rot(u, deg):
    c, s = math.cos(math.radians(deg)), math.sin(math.radians(deg))
    return (c * u[0] - s * u[1], s * u[0] + c * u[1])
def angle(P, V, Q):
    """measure in degrees of the geometric angle PVQ (vertex V)"""
    u, w = unit(vec(V, P)), unit(vec(V, Q))
    return math.degrees(math.acos(max(-1.0, min(1.0, dot(u, w)))))
def inter(P, u, Q, w):
    """intersection point of the line through P directed by u and the line through Q directed by w"""
    d = det(u, w)
    if abs(d) < 1e-12:
        return None
    s = det(vec(P, Q), w) / d
    return add(P, mul(s, u))
def strictly_on_segment(M, P, Q):
    return close(det(unit(vec(P, Q)), vec(P, M)), 0) and dot(vec(M, P), vec(M, Q)) < -EPS
def parallel(u, v): return close(det(unit(u), unit(v)), 0)
def side(P, Q, M): return det(vec(P, Q), vec(P, M))  # its sign tells on which side of (PQ) M lies


# ======================= Exercice 1 =======================
def ex1_figure(beta, gamma, a_cdf=None, BC=7.0):
    """Triangle with BC given, angle ABC = beta, angle ACB = gamma; D, E, F built as in the statement."""
    B, C = (0.0, 0.0), (BC, 0.0)
    A = inter(B, rot((1.0, 0.0), beta), C, rot((-1.0, 0.0), -gamma))   # rays [Bx) and [Cy), same side of (BC)
    bis = add(unit(vec(B, A)), unit(vec(B, C)))                         # direction of the bisector of ABC
    D = inter(B, bis, A, vec(A, C))
    E = inter(D, vec(B, C), A, vec(A, B))                               # parallel to (BC) through D
    if a_cdf is None:
        a_cdf = angle(B, A, C)
    cands = []
    for sgn in (1, -1):                                                 # the two rays [Dz) with angle CDz = a_cdf
        P = inter(D, rot(vec(D, C), sgn * a_cdf), B, vec(B, C))
        if P is not None and strictly_on_segment(P, B, C) and dot(vec(D, P), rot(vec(D, C), sgn * a_cdf)) > 0:
            cands.append(P)
    return A, B, C, D, E, cands

A, B, C, D, E, cands = ex1_figure(60.0, 40.0, 80.0)
check(A[1] > 0 and close(dist(B, C), 7), "1: triangle construit, BC = 7")
check(close(angle(A, B, C), 60) and close(angle(A, C, B), 40), "1: angles donnes 60 et 40")
check(close(angle(B, A, C), 80), "1: angle BAC = 80")
check(strictly_on_segment(D, A, C), "2: D sur le segment [AC]")
check(close(angle(A, B, D), 30) and close(angle(D, B, C), 30), "2a: ABD = DBC = 30")
check(close(angle(B, A, D), 80), "2b: angle BAD = angle BAC")
check(close(angle(A, D, B), 70), "2b: ADB = 70")
check(close(angle(B, D, C), 110), "2b: BDC = 110")
check(close(angle(D, B, C) + angle(B, C, D) + angle(B, D, C), 180), "2b: controle 30 + 40 + 110 = 180")
check(close(angle(A, D, B), angle(D, B, C) + angle(D, C, B)), "2b: angle exterieur ADB = DBC + DCB")
check(strictly_on_segment(E, A, B), "3: E sur le segment [AB]")
check(parallel(vec(E, D), vec(B, C)), "3: (ED) // (BC)")
check(side(B, D, E) * side(B, D, C) < 0, "3a: E et C de part et d'autre de (BD) : angles alternes-internes")
check(close(angle(E, D, B), 30), "3a: EDB = 30")
check(close(angle(E, B, D), 30), "3a: EBD = 30")
check(close(dist(E, B), dist(E, D)) and not close(dist(E, B), dist(B, D)), "3a: EBD isocele en E (non equilateral)")
check(close(angle(A, E, D), 60) and close(angle(A, D, E), 40), "3b: AED = 60, ADE = 40")
check(close(angle(E, A, D) + angle(A, E, D) + angle(A, D, E), 180), "3b: controle 80 + 60 + 40 = 180")
check(len(cands) == 1, "4: un seul point F de [BC] tel que CDF = 80")
F = cands[0]
check(close(angle(C, D, F), 80) and not close(dist(F, B), 0), "4: CDF = 80, F distinct de B")
check(side(A, C, F) * side(A, C, B) > 0 and dot(vec(D, C), vec(A, C)) > 0,
      "4a: CDF et CAB en position de correspondants (F et B du meme cote de (AC), [DC) et [AC) de meme sens)")
check(close(angle(C, A, B), angle(C, D, F)), "4a: CDF = CAB")
check(parallel(vec(D, F), vec(A, B)), "4a: (DF) // (AB)")
check(close(vec(B, E)[0], vec(F, D)[0]) and close(vec(B, E)[1], vec(F, D)[1]), "4b: BEDF parallelogramme")
sides = [dist(B, E), dist(E, D), dist(D, F), dist(F, B)]
check(all(close(s, sides[0]) for s in sides), "4b: BEDF losange (quatre cotes egaux)")
check(close(angle(E, B, F), 60) and close(angle(B, E, D), 120), "5a: EBF = 60, BED = 120")
check(close(angle(E, D, F), 60) and close(angle(D, F, B), 120), "5a: EDF = 60, DFB = 120")
check(close(angle(E, B, F) + angle(D, F, B), 180), "5a: EBF et DFB interieurs d'un meme cote supplementaires")
check(close(angle(E, D, F) + angle(D, F, B), 180), "5a: EDF et DFB supplementaires")
check(close(angle(D, F, C), 60), "5a: controle DFC = 60 dans le triangle DFC")
check(close(angle(E, B, F) + angle(B, E, D) + angle(E, D, F) + angle(D, F, B), 360), "5a: somme 360")
check(side(B, D, A) * side(B, D, F) < 0, "5b: A et F de part et d'autre de (BD) : alternes-internes")
check(close(angle(B, D, F), 30) and close(angle(D, B, A), 30), "5b: BDF = DBA = 30")
check(close(angle(E, D, B), angle(B, D, F)), "5b: [DB) bissectrice de EDF")
check(close(dot(unit(vec(E, F)), unit(vec(B, D))), 0), "5b: (EF) perpendiculaire a (BD)")
check(close(dist(F, B), dist(F, D)), "5b: E et F sur la mediatrice de [BD]")

# the reasoning of the exercise holds in any triangle (F defined by angle CDF = angle BAC)
done = 0
while done < 300:
    beta = random.uniform(15, 130)
    gamma = random.uniform(10, 170 - beta)
    A, B, C, D, E, cands = ex1_figure(beta, gamma)
    done += 1
    check(strictly_on_segment(D, A, C) and strictly_on_segment(E, A, B), "gen: D sur [AC], E sur [AB]")
    check(close(dist(E, B), dist(E, D)), "gen: EB = ED")
    check(close(angle(A, D, B), 180 - angle(B, A, C) - beta / 2), "gen: ADB = 180 - A - B/2")
    check(len(cands) == 1, "gen: F unique sur [BC]")
    F = cands[0]
    check(parallel(vec(D, F), vec(A, B)), "gen: (DF) // (AB)")
    sides = [dist(B, E), dist(E, D), dist(D, F), dist(F, B)]
    check(all(close(s, sides[0]) for s in sides), "gen: BEDF losange")
    check(close(dot(unit(vec(E, F)), unit(vec(B, D))), 0), "gen: (EF) perpendiculaire a (BD)")


# ======================= Exercice 2 : le cadran =======================
R = 10.0
O = (0.0, 0.0)
H = {k: (R * math.cos(math.radians(90 - 30 * k)), R * math.sin(math.radians(90 - 30 * k))) for k in range(1, 13)}
check(close(H[12][0], 0) and close(H[12][1], 10) and close(H[3][0], 10) and close(H[3][1], 0),
      "H12 en haut, H3 a droite (sens des aiguilles d'une montre)")
# 1.
for k in range(1, 13):
    check(close(angle(H[k], O, H[k % 12 + 1]), 30), "1a: angle au centre entre deux graduations = 30")
check(close(12 * 30, 360), "1a: 12 x 30 = 360")
check(close(angle(H[12], O, H[4]), 120), "1b: H12 O H4 = 120")
check(close(angle(H[12], O, H[2]), 60), "1c: H12 O H2 = 60")
check(close(angle(O, H[12], H[2]), 60) and close(angle(O, H[2], H[12]), 60), "1c: angles a la base 60")
check(close(dist(H[12], H[2]), 10) and close(dist(O, H[12]), 10) and close(dist(O, H[2]), 10),
      "1c: O H12 H2 equilateral, H12H2 = 10")
# 2.
check(side(H[12], H[4], H[8]) * side(H[12], H[4], H[2]) < 0, "2a: H8 n'est pas sur l'arc H12 H1 H2 H3 H4")
check(side(H[12], H[4], H[10]) * side(H[12], H[4], H[2]) < 0, "2b: H10 non plus")
check(close(angle(H[12], H[8], H[4]), 60), "2a: H12 H8 H4 = 60")
check(close(angle(H[12], H[8], H[4]), angle(H[12], O, H[4]) / 2), "2a: angle inscrit = moitie de l'angle au centre")
check(close(angle(H[12], H[10], H[4]), 60), "2b: H12 H10 H4 = 60")
check(close(angle(H[4], O, H[8]), 120) and close(angle(H[4], H[12], H[8]), 60), "2c: H4 O H8 = 120, H4 H12 H8 = 60")
check(close(angle(H[12], H[4], H[8]), 60), "2c: troisieme angle 60")
check(close(dist(H[12], H[4]), dist(H[4], H[8])) and close(dist(H[4], H[8]), dist(H[8], H[12])),
      "2c: triangle H12 H4 H8 equilateral")
# 3.
check(close(H[12][0] + H[6][0], 0) and close(H[12][1] + H[6][1], 0) and close(dist(H[12], H[6]), 20),
      "3a: [H12 H6] diametre (O milieu), longueur 20")
check(close(angle(H[12], O, H[6]), 180), "3a: H12 O H6 = 6 x 30 = 180")
check(close(angle(H[12], H[4], H[6]), 90), "3a: triangle H12 H4 H6 rectangle en H4")
check(close(angle(H[4], O, H[6]), 60) and close(dist(H[4], H[6]), 10), "3b: H4 O H6 = 60, H4H6 = 10")
check(close(dist(H[12], H[4]) ** 2, 400 - 100) and close(dist(H[12], H[4]), 10 * math.sqrt(3)),
      "3b: H12H4^2 = 300, H12H4 = 10 sqrt 3")
check(round(10 * math.sqrt(3), 2) == 17.32, "3b: 10 sqrt 3 ~ 17.32")
check(close(dist(H[12], H[8]), 10 * math.sqrt(3)), "3b: c'est aussi le cote H12H8")
for _ in range(200):
    t = random.uniform(0, 360)
    M = (R * math.cos(math.radians(t)), R * math.sin(math.radians(t)))
    if dist(M, H[12]) < 1e-3 or dist(M, H[6]) < 1e-3:
        continue
    check(close(angle(H[12], M, H[6]), 90, 1e-7), "3c: point du cercle -> angle droit")
    r = random.choice([random.uniform(0.5, 9.5), random.uniform(10.5, 30)])
    P = (r * math.cos(math.radians(t)), r * math.sin(math.radians(t)))
    if abs(P[0]) < 1e-3:
        continue  # P on the line (H12 H6): angle 0 or 180
    a = angle(H[12], P, H[6])
    check((a > 90) if r < 10 else (a < 90), "3c: hors du cercle l'angle n'est pas droit")
# 4.
check(close(angle(H[7], O, H[11]), 120) and close(angle(H[1], O, H[5]), 120), "4a: angles au centre 120")
check(side(H[1], H[11], H[7]) * side(H[1], H[11], H[9]) > 0 and side(H[7], H[5], H[1]) * side(H[7], H[5], H[3]) > 0,
      "4a: arcs interceptes H11 H10 H9 H8 H7 et H5 H4 H3 H2 H1")
check(close(angle(H[11], H[1], H[7]), 60), "4a: H11 H1 H7 = 60")
check(close(angle(H[5], H[7], H[1]), 60), "4a: H5 H7 H1 = 60")
check(close(H[1][0] + H[7][0], 0) and close(H[1][1] + H[7][1], 0), "4b: [H1 H7] diametre")
s8 = side(H[1], H[7], H[8])
check(all(side(H[1], H[7], H[k]) * s8 > 0 for k in (8, 9, 10, 11, 12)) and all(side(H[1], H[7], H[k]) * s8 < 0 for k in (2, 3, 4, 5)),
      "4b: H8..H12 d'un cote de (H1H7), H2..H5 de l'autre")
check(side(H[1], H[7], H[11]) * side(H[1], H[7], H[5]) < 0, "4b: H11 et H5 de part et d'autre : alternes-internes")
check(parallel(vec(H[1], H[11]), vec(H[5], H[7])), "4b: (H1H11) // (H5H7)")
# 5. simulation of the two hands (t = minutes after 12 h)
def hand_angles(t):
    hour = (t * 360 / (12 * 60)) % 360     # one turn in 12 h
    minute = (t * 360 / 60) % 360          # one turn in 60 min
    return hour, minute
def between_hands(t):
    h, m = hand_angles(t)
    d = abs(h - m) % 360
    return min(d, 360 - d)
def hand_point(a, r=R):  # point of the dial at angle a measured clockwise from [O H12)
    return (r * math.cos(math.radians(90 - a)), r * math.sin(math.radians(90 - a)))
h4, m4 = hand_angles(4 * 60)
check(close(dist(hand_point(h4), H[4]), 0) and close(dist(hand_point(m4), H[12]), 0), "1b: a 4 h, aiguilles vers H4 et H12")
check(close(between_hands(4 * 60), 120), "1b: angle 120 a 4 h")
check(close(hand_angles(61)[0] - hand_angles(1)[0], 30), "5b: l'aiguille des heures tourne de 30 par heure")
check(close(hand_angles(1)[1] - hand_angles(0)[1], 6), "5a: l'aiguille des minutes tourne de 6 par minute")
swept = (hand_angles(4 * 60 + 20)[1] - hand_angles(4 * 60)[1]) % 360
check(close(swept, 120), "5a: balayage de 120 entre 4 h et 4 h 20")
check(close(dist(hand_point(hand_angles(260)[1]), H[4]), 0), "5a: a 4 h 20 l'aiguille des minutes est vers H4")
area = math.pi * 9 ** 2 * swept / 360
check(close(area, 27 * math.pi) and round(area, 2) == 84.82, "5a: aire = 27 pi ~ 84.82")
check(close(hand_angles(260)[0], 130), "5b: aiguille des heures a 130 a 4 h 20")
check(close(between_hands(260), 10), "5b: angle entre les aiguilles a 4 h 20 = 10")

# ======================= Exercice 3 : cercle, angles inscrits, losange =======================
def line_circle(P, w, O, r):
    """the point P + t w (t != 0) of the circle (O, r), P being on the circle"""
    t = -2 * dot(vec(O, P), w) / dot(w, w)
    return add(P, mul(t, w))
def on_circle(M, O, r): return close(dist(O, M), r)
O = (0.0, 0.0); A3, B3 = (-4.0, 0.0), (4.0, 0.0)
C3 = line_circle(B3, rot(vec(B3, A3), -60), O, 4)
check(on_circle(C3, O, 4) and C3[1] > 0 and close(angle(A3, B3, C3), 60), "ex3: C sur (C), angle ABC = 60")
check(close(angle(A3, C3, B3), 90) and close(angle(B3, A3, C3), 30), "ex3 1a: rectangle en C, BAC = 30")
check(close(dist(O, B3), dist(B3, C3)) and close(dist(B3, C3), 4) and close(angle(B3, O, C3), 60), "ex3 1b: OBC equilateral, BC = 4")
check(close(angle(A3, O, C3), 120), "ex3 1b: AOC = 120")
I3 = ((A3[0] + C3[0]) / 2, (A3[1] + C3[1]) / 2)
check(close(dot(vec(O, I3), vec(A3, C3)), 0) and close(dist(O, A3), dist(O, C3)), "ex3 2a: (OI) mediatrice de [AC]")
check(parallel(vec(O, I3), vec(B3, C3)), "ex3 2b: (OI) // (BC)")
check(side(A3, B3, I3) * side(A3, B3, C3) > 0 and close(angle(A3, O, I3), 60), "ex3 2c: I, C meme cote de (AB) ; AOI = 60")
D3 = add(O, mul(4, unit(vec(O, I3))))
check(on_circle(D3, O, 4) and dot(vec(O, D3), vec(O, I3)) > 0, "ex3 3: D sur [OI) et sur (C)")
check(close(dist(A3, D3), 4) and close(dist(O, D3), 4) and close(dist(C3, D3), 4), "ex3 3a: OAD et OCD equilateraux")
check(close(angle(D3, O, C3), 60) and close(angle(A3, O, D3) + angle(D3, O, C3), angle(A3, O, C3)), "ex3 3a: DOC = 60, D dans l'angle AOC")
check(close(dist(O, A3), dist(A3, D3)) and close(dist(A3, D3), dist(D3, C3)) and close(dist(D3, C3), dist(C3, O)), "ex3 3b: losange OADC")
check(close(angle(A3, B3, D3), 30) and close(angle(D3, B3, C3), 30), "ex3 4a: ABD = DBC = 30, bissectrice")
check(close(angle(A3, C3, D3), 30), "ex3 4b: ACD = 30 (angle inscrit)")
check(close(angle(O, C3, A3), 30) and close(angle(O, C3, D3), 60) and close(angle(O, C3, A3) + angle(A3, C3, D3), angle(O, C3, D3)),
      "ex3 4b: OCA = 30, OCD = 60, A dans l'angle OCD")
# the four points on (C) in the order B, C, D, A: B and C are not on the arc AD
def polar(M): return math.degrees(math.atan2(M[1], M[0])) % 360
check(polar(B3) < polar(C3) < polar(D3) < polar(A3), "ex3 4: ordre B, C, D, A sur le cercle (B et C hors de l'arc AD)")
check(on_circle(A3, D3, 4) and on_circle(C3, D3, 4) and on_circle(O, D3, 4), "ex3 5a: A, C, O sur (C')")
E3 = (2 * D3[0] - O[0], 2 * D3[1] - O[1])
check(on_circle(E3, D3, 4) and close(det(vec(O, D3), vec(O, E3)), 0), "ex3 5: E sur (C') et sur (OD)")
check(close(angle(O, A3, E3), 90) and close(dot(vec(A3, E3), vec(A3, B3)), 0), "ex3 5b: OAE rectangle en A, (AE) perp (AB)")
check(close(angle(A3, D3, C3), 120) and close(angle(A3, E3, C3), 60), "ex3 5c: ADC = 120, AEC = 60")
check(side(A3, C3, O) * side(A3, C3, E3) < 0, "ex3 5c: O et E de part et d'autre de (AC) (E hors de l'arc AC qui contient O)")
check(close(dist(E3, A3), dist(E3, C3)) and close(dist(A3, C3), dist(A3, E3)), "ex3 5d: ACE equilateral")
check(close(dist(A3, E3) ** 2, 48) and close(dist(A3, C3) ** 2, 48) and close(dist(A3, E3), 4 * math.sqrt(3)), "ex3 5d: AE = AC = 4 sqrt 3")


print(f"all {ok} checks passed")

===== FILE: docs/content/other-ai-test/batch3_sources/routes.js (rows of 1s-ang-1) =====
[
 {
  "q": "1.i",
  "focus": "Choose the base and the two rays on the same side. Check that the sum is below 180 degrees.",
  "plan": [
   "idea",
   "compute",
   "conclude"
  ],
  "graph": {
   "template": "geo_values",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     }
    ],
    "ref": "ang(ABC)+ang(ACB)",
    "target": "100"
   }
  },
  "examples": [
   [
    "compute",
    "ang(ABC)+ang(ACB)=60+40=100"
   ]
  ],
  "incorrect": "ang(ABC)+ang(ACB)=80"
 },
 {
  "q": "1.ii",
  "focus": "Complete the angle sum of ABC.",
  "plan": [
   "idea",
   "compute",
   "conclude"
  ],
  "graph": {
   "template": "geo_values",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     }
    ],
    "values": [
     {
      "ref": "ang(BAC)",
      "target": "80"
     }
    ],
    "reasons": [
     {
      "card": "gl.somme-angles",
      "bind": {
       "A": "A",
       "B": "B",
       "C": "C"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "compute",
    "ang(BAC)=180-100=80"
   ]
  ],
  "incorrect": "ang(BAC)=100"
 },
 {
  "q": "2a",
  "focus": "Use the bisector at B.",
  "plan": [
   "idea",
   "compute",
   "compute2",
   "conclude"
  ],
  "graph": {
   "template": "geo_values",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     },
     {
      "id": "W",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 30
      }
     },
     {
      "id": "D",
      "inter": [
       [
        "B",
        "W"
       ],
       [
        "A",
        "C"
       ]
      ]
     }
    ],
    "values": [
     {
      "ref": "ang(ABD)",
      "target": "30"
     },
     {
      "ref": "ang(DBC)",
      "target": "30"
     }
    ],
    "reasons": [
     {
      "card": "gl.bissectrice",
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
    "compute",
    "ang(ABD)=60/2=30"
   ],
   [
    "compute2",
    "ang(DBC)=60/2=30"
   ]
  ],
  "incorrect": "ang(ABD)=60"
 },
 {
  "q": "2b",
  "focus": "Use the straight angle at D and check 110 + 30 + 40.",
  "plan": [
   "idea",
   "compute",
   "compute2",
   "conclude"
  ],
  "graph": {
   "template": "geo_values",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     },
     {
      "id": "W",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 30
      }
     },
     {
      "id": "D",
      "inter": [
       [
        "B",
        "W"
       ],
       [
        "A",
        "C"
       ]
      ]
     }
    ],
    "values": [
     {
      "ref": "ang(ADB)",
      "target": "70"
     },
     {
      "ref": "ang(BDC)",
      "target": "110"
     }
    ],
    "reasons": [
     {
      "card": "gl.somme-angles",
      "bind": {
       "A": "A",
       "B": "B",
       "C": "D"
      }
     },
     {
      "card": "gl.angles-supplementaires",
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
    "compute",
    "ang(ADB)=180-80-30=70"
   ],
   [
    "compute2",
    "ang(BDC)=180-70=110"
   ]
  ],
  "incorrect": "ang(ADB)=110"
 },
 {
  "q": "3a",
  "focus": "Use alternate interior angles, then compare the base angles.",
  "plan": [
   "idea",
   "compute",
   "claim",
   "conclude"
  ],
  "graph": {
   "template": "geo_claims",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     },
     {
      "id": "W",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 30
      }
     },
     {
      "id": "D",
      "inter": [
       [
        "B",
        "W"
       ],
       [
        "A",
        "C"
       ]
      ]
     },
     {
      "id": "E",
      "parallel": {
       "through": "D",
       "to": [
        "B",
        "C"
       ]
      },
      "meets": [
       "A",
       "B"
      ]
     }
    ],
    "values": [
     {
      "ref": "ang(EDB)",
      "target": "30"
     }
    ],
    "claims": [
     {
      "claim": "EBD isocèle en E"
     }
    ],
    "reasons": [
     {
      "card": "gl.alternes-internes",
      "bind": {
       "A": "E",
       "B": "D",
       "C": "B",
       "D": "C"
      }
     },
     {
      "card": "gl.deux-angles-isocele",
      "bind": {
       "A": "E",
       "B": "B",
       "C": "D"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "compute",
    "ang(EDB)=ang(DBC)=30"
   ],
   [
    "claim",
    "EBD isocèle en E"
   ]
  ],
  "incorrect": "ang(EDB)=60"
 },
 {
  "q": "3b",
  "focus": "Use the two transversals separately.",
  "plan": [
   "idea",
   "compute",
   "compute2",
   "conclude"
  ],
  "graph": {
   "template": "geo_values",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     },
     {
      "id": "W",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 30
      }
     },
     {
      "id": "D",
      "inter": [
       [
        "B",
        "W"
       ],
       [
        "A",
        "C"
       ]
      ]
     },
     {
      "id": "E",
      "parallel": {
       "through": "D",
       "to": [
        "B",
        "C"
       ]
      },
      "meets": [
       "A",
       "B"
      ]
     }
    ],
    "values": [
     {
      "ref": "ang(AED)",
      "target": "60"
     },
     {
      "ref": "ang(ADE)",
      "target": "40"
     }
    ],
    "reasons": [
     {
      "card": "gl.correspondants",
      "bind": {
       "P": "A",
       "B": "E",
       "A": "D",
       "C": "B",
       "D": "C"
      }
     },
     {
      "card": "gl.correspondants",
      "bind": {
       "P": "A",
       "B": "D",
       "A": "E",
       "C": "C",
       "D": "B"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "compute",
    "ang(AED)=ang(ABC)=60"
   ],
   [
    "compute2",
    "ang(ADE)=ang(ACB)=40"
   ]
  ],
  "incorrect": "ang(AED)=120"
 },
 {
  "q": "4a",
  "focus": "Compare CDF and CAB and apply the converse for corresponding angles.",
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
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     },
     {
      "id": "W",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 30
      }
     },
     {
      "id": "D",
      "inter": [
       [
        "B",
        "W"
       ],
       [
        "A",
        "C"
       ]
      ]
     },
     {
      "id": "E",
      "parallel": {
       "through": "D",
       "to": [
        "B",
        "C"
       ]
      },
      "meets": [
       "A",
       "B"
      ]
     },
     {
      "id": "X",
      "hidden": true,
      "rotate": {
       "of": "C",
       "about": "D",
       "deg": -80
      }
     },
     {
      "id": "F",
      "inter": [
       [
        "D",
        "X"
       ],
       [
        "B",
        "C"
       ]
      ]
     }
    ],
    "claims": [
     {
      "claim": "(DF) // (AB)"
     }
    ],
    "reasons": [
     {
      "card": "gl.correspondants-reciproque",
      "bind": {
       "P": "C",
       "B": "D",
       "A": "F",
       "C": "A",
       "D": "B"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "claim",
    "(DF) // (AB)"
   ]
  ],
  "incorrect": "(DF) // (BC)"
 },
 {
  "q": "4b",
  "focus": "Use opposite parallels first and then EB = ED from 3.a.",
  "plan": [
   "idea",
   "claim",
   "claim2",
   "conclude"
  ],
  "graph": {
   "template": "geo_claims",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     },
     {
      "id": "W",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 30
      }
     },
     {
      "id": "D",
      "inter": [
       [
        "B",
        "W"
       ],
       [
        "A",
        "C"
       ]
      ]
     },
     {
      "id": "E",
      "parallel": {
       "through": "D",
       "to": [
        "B",
        "C"
       ]
      },
      "meets": [
       "A",
       "B"
      ]
     },
     {
      "id": "X",
      "hidden": true,
      "rotate": {
       "of": "C",
       "about": "D",
       "deg": -80
      }
     },
     {
      "id": "F",
      "inter": [
       [
        "D",
        "X"
       ],
       [
        "B",
        "C"
       ]
      ]
     }
    ],
    "claims": [
     {
      "claim": "BEDF parallélogramme"
     },
     {
      "claim": "BEDF losange"
     }
    ],
    "reasons": [
     {
      "card": "gl.parallelogramme-cotes",
      "bind": {
       "A": "B",
       "B": "E",
       "C": "D",
       "D": "F"
      }
     },
     {
      "card": "gl.losange",
      "bind": {
       "A": "B",
       "B": "E",
       "C": "D",
       "D": "F"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "claim",
    "BEDF parallélogramme"
   ],
   [
    "claim2",
    "BEDF losange"
   ]
  ],
  "incorrect": "BEDF rectangle"
 },
 {
  "q": "5a",
  "focus": "Start at B. Distinguish the supplementary angles at E.",
  "plan": [
   "idea",
   "compute",
   "compute2",
   "conclude"
  ],
  "graph": {
   "template": "geo_values",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     },
     {
      "id": "W",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 30
      }
     },
     {
      "id": "D",
      "inter": [
       [
        "B",
        "W"
       ],
       [
        "A",
        "C"
       ]
      ]
     },
     {
      "id": "E",
      "parallel": {
       "through": "D",
       "to": [
        "B",
        "C"
       ]
      },
      "meets": [
       "A",
       "B"
      ]
     },
     {
      "id": "X",
      "hidden": true,
      "rotate": {
       "of": "C",
       "about": "D",
       "deg": -80
      }
     },
     {
      "id": "F",
      "inter": [
       [
        "D",
        "X"
       ],
       [
        "B",
        "C"
       ]
      ]
     }
    ],
    "values": [
     {
      "ref": "ang(EBF)",
      "target": "60"
     },
     {
      "ref": "ang(BED)",
      "target": "120"
     }
    ],
    "reasons": [
     {
      "card": "gl.angles-supplementaires",
      "bind": {
       "A": "A",
       "B": "E",
       "C": "B",
       "D": "D"
      }
     },
     {
      "card": "gl.parallelogramme-proprietes",
      "bind": {
       "A": "B",
       "B": "E",
       "C": "D",
       "D": "F"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "compute",
    "ang(EBF)=ang(ABC)=60"
   ],
   [
    "compute2",
    "ang(BED)=180-60=120"
   ]
  ],
  "incorrect": "ang(EBF)=120"
 },
 {
  "q": "5a",
  "focus": "Use opposite angles and check the four angles total 360 degrees.",
  "plan": [
   "idea",
   "compute",
   "compute2",
   "conclude"
  ],
  "graph": {
   "template": "geo_values",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     },
     {
      "id": "W",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 30
      }
     },
     {
      "id": "D",
      "inter": [
       [
        "B",
        "W"
       ],
       [
        "A",
        "C"
       ]
      ]
     },
     {
      "id": "E",
      "parallel": {
       "through": "D",
       "to": [
        "B",
        "C"
       ]
      },
      "meets": [
       "A",
       "B"
      ]
     },
     {
      "id": "X",
      "hidden": true,
      "rotate": {
       "of": "C",
       "about": "D",
       "deg": -80
      }
     },
     {
      "id": "F",
      "inter": [
       [
        "D",
        "X"
       ],
       [
        "B",
        "C"
       ]
      ]
     }
    ],
    "values": [
     {
      "ref": "ang(EDF)",
      "target": "60"
     },
     {
      "ref": "ang(DFB)",
      "target": "120"
     }
    ],
    "reasons": [
     {
      "card": "gl.angles-supplementaires",
      "bind": {
       "A": "A",
       "B": "E",
       "C": "B",
       "D": "D"
      }
     },
     {
      "card": "gl.parallelogramme-proprietes",
      "bind": {
       "A": "B",
       "B": "E",
       "C": "D",
       "D": "F"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "compute",
    "ang(EDF)=ang(EBF)=60"
   ],
   [
    "compute2",
    "ang(DFB)=ang(BED)=120"
   ]
  ],
  "incorrect": "ang(EDF)=120"
 },
 {
  "q": "5b",
  "focus": "Compare the two halves at D. Use EB = ED and FB = FD to identify the perpendicular bisector of BD.",
  "plan": [
   "idea",
   "compute",
   "claim",
   "claim2",
   "conclude"
  ],
  "graph": {
   "template": "geo_claims",
   "args": {
    "figure": [
     {
      "id": "B",
      "at": [
       0,
       0
      ]
     },
     {
      "id": "C",
      "at": [
       7,
       0
      ]
     },
     {
      "id": "U",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 60
      }
     },
     {
      "id": "V",
      "hidden": true,
      "polar": {
       "centre": "C",
       "r": 1,
       "deg": 140
      }
     },
     {
      "id": "A",
      "inter": [
       [
        "B",
        "U"
       ],
       [
        "C",
        "V"
       ]
      ]
     },
     {
      "id": "W",
      "hidden": true,
      "polar": {
       "centre": "B",
       "r": 1,
       "deg": 30
      }
     },
     {
      "id": "D",
      "inter": [
       [
        "B",
        "W"
       ],
       [
        "A",
        "C"
       ]
      ]
     },
     {
      "id": "E",
      "parallel": {
       "through": "D",
       "to": [
        "B",
        "C"
       ]
      },
      "meets": [
       "A",
       "B"
      ]
     },
     {
      "id": "X",
      "hidden": true,
      "rotate": {
       "of": "C",
       "about": "D",
       "deg": -80
      }
     },
     {
      "id": "F",
      "inter": [
       [
        "D",
        "X"
       ],
       [
        "B",
        "C"
       ]
      ]
     }
    ],
    "values": [
     {
      "ref": "ang(BDF)",
      "target": "30"
     }
    ],
    "claims": [
     {
      "claim": "[DB) bissectrice de EDF^"
     },
     {
      "claim": "(EF) ⟂ (BD)"
     }
    ],
    "reasons": [
     {
      "card": "gl.alternes-internes",
      "bind": {
       "A": "A",
       "B": "B",
       "C": "D",
       "D": "F"
      }
     },
     {
      "card": "gl.bissectrice-reciproque",
      "bind": {
       "A": "E",
       "B": "D",
       "C": "F",
       "D": "B"
      }
     },
     {
      "card": "gl.mediatrice-deux-points",
      "bind": {
       "A": "B",
       "B": "D",
       "M": "E",
       "N": "F"
      }
     }
    ]
   }
  },
  "examples": [
   [
    "compute",
    "ang(BDF)=ang(ABD)=30"
   ],
   [
    "claim",
    "[DB) bissectrice de EDF^"
   ],
   [
    "claim2",
    "(EF) ⟂ (BD)"
   ]
  ],
  "incorrect": "ang(BDF)=60"
 }
]

