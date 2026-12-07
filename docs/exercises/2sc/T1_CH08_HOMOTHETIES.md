# 2ème Sciences — Tome 1, Chapitre 8 : Homothéties

- reviewed: false (à faire relire par un professeur de mathématiques)
- Sources (A5, D128, 2026-12-07) : `docs/content/sources/2s-sc.md`, chapitre 8 (types, niveaux et « Proposed 3 »). Niveaux : Ex1 difficile (gardé) ; Ex2 base (nouveau, remplace « Deux cercles tangents », type non trouvé dans les devoirs) ; Ex3 devoir (nouveau : application M ↦ M' définie par vec(MM') = 2 vec(MA) + 3 vec(MB), lieux de points).
- Programme 2005, p. 22 (activités géométriques) : homothétie. Aptitudes : construire l'image d'un point par une homothétie, reconnaître l'image d'une figure, reconnaître qu'une application du plan est une homothétie ; résoudre des problèmes d'alignement, de concours, de construction et de lieux géométriques en utilisant les propriétés d'une homothétie.
- Manuel CNP (tome 1, chapitre 8, p. 129–147) : homothétie de centre I et de rapport k (k réel non nul) : h(I, k)(M) = M' ⟺ vec(IM') = k vec(IM) ; un point, son image et le centre sont alignés ; propriété caractéristique vec(M'N') = k vec(MN), d'où (MN) // (M'N') et M'N' = |k| MN ; l'image d'une droite est une droite qui lui est parallèle, celle d'un cercle de centre O et de rayon R est le cercle de centre h(O) et de rayon |k| R ; le périmètre d'un polygone est multiplié par |k| et son aire par k² ; une homothétie conserve l'alignement, le milieu, le barycentre, les angles, le parallélisme, l'orthogonalité et le contact ; configuration du trapèze, cercles homothétiques et tangentes communes à deux cercles (activité 27), problèmes de lieux et de construction.
- Outils autorisés : ce chapitre, les chapitres 5 à 7 (calcul vectoriel, barycentre, translations) et les acquis de 1ère année (Thalès, Pythagore, tangente perpendiculaire au rayon, angle inscrit dans un demi-cercle, cas d'égalité MA + MB = AB). Pas de rotation (chapitre 9). Les figures sont décrites en mots, sans repère.
- Notation : vec(AB) est le vecteur AB et AB la distance ; h(I, k) est l'homothétie de centre I et de rapport k ; « M₁ est le symétrique de M par rapport à A » signifie que A est le milieu de [MM₁].
- Toutes les affirmations des corrigés sont vérifiées par `check_t1_ch08.py` (chaque figure est placée dans un repère à l'intérieur du script ; calcul exact en fractions et en nombres de la forme a + b√7 ou a + b√3 ; les propriétés générales de l'exercice 1 sont testées sur 150 triangles quelconques).

---

## Exercice 1 — Image d'un triangle, centre d'une homothétie, application définie par un barycentre

Soit ABC un triangle tel que AB = 6, AC = 4 et BC = 5. On note A' le milieu de [BC]. On considère les points E et F définis par

    vec(AE) = −(1/2) vec(AB)     et     vec(AF) = −(1/2) vec(AC)

1. a) Montrer que E et F sont les images respectives de B et de C par une homothétie h dont on précisera le centre et le rapport. Construire E et F.
   b) Montrer que les droites (EF) et (BC) sont parallèles et calculer EF.
   c) Calculer le périmètre du triangle AEF. Exprimer l'aire du triangle AEF en fonction de l'aire 𝒜 du triangle ABC.
2. Soit f l'application du plan qui à tout point M associe le barycentre M' des points pondérés (A, 3) et (M, −2).
   a) Montrer que f est une homothétie dont on précisera le centre et le rapport.
   b) Déterminer f(E) et f(F).
3. Soit g l'homothétie de rapport 1/2 qui transforme B en F. On note Ω son centre.
   a) Montrer que Ω est le symétrique de B par rapport à F. Construire Ω.
   b) Montrer que g(C) = E. En déduire que les droites (BF) et (CE) sont sécantes en Ω.
   c) On note A'' le milieu de [EF]. Montrer que g(A') = A'' et que h(A') = A''. En déduire que Ω appartient à la médiane (AA') du triangle ABC.
   d) Montrer que vec(AΩ) = −2 vec(AA'). Retrouver ainsi le résultat du c) et vérifier que Ω = f(A').
4. On note 𝒞 le cercle circonscrit au triangle ABC, O son centre et R son rayon.
   a) Montrer que l'image 𝒞' de 𝒞 par h est le cercle circonscrit au triangle AEF. Préciser son centre O' et son rayon.
   b) Montrer que les points O, A et O' sont alignés et calculer OO' en fonction de R. En déduire que les cercles 𝒞 et 𝒞' sont tangents en A.

### Corrigé

**1. a)** Par définition de l'homothétie, vec(AE) = −(1/2) vec(AB) signifie que E est l'image de B par l'homothétie h de centre A et de rapport −1/2 ; de même F = h(C).
Construction : E est sur la droite (AB), du côté de A opposé à B, avec AE = AB/2 = 3 ; F est sur la droite (AC), du côté de A opposé à C, avec AF = AC/2 = 2.

**b)** h(B) = E et h(C) = F, donc d'après la propriété caractéristique :

    vec(EF) = −(1/2) vec(BC)

Les vecteurs vec(EF) et vec(BC) sont colinéaires : (EF) // (BC). De plus EF = |−1/2| × BC = 5/2 = 2.5.

**c)** AE + AF + EF = 3 + 2 + 2.5 = 7.5. C'est bien la moitié du périmètre de ABC (6 + 4 + 5 = 15), car h multiplie les longueurs par |−1/2| = 1/2.
L'aire est multipliée par (−1/2)² = 1/4 : l'aire du triangle AEF est 𝒜/4.

**2. a)** 3 + (−2) = 1 ≠ 0, donc le barycentre M' existe pour tout point M, et

    vec(AM') = (−2) / (3 + (−2)) × vec(AM) = −2 vec(AM)

(pour M = A on obtient M' = A). f est donc l'homothétie de centre A et de rapport −2.

**b)** vec(AE) = −(1/2) vec(AB) donne vec(AB) = −2 vec(AE) : f(E) = B. De même vec(AC) = −2 vec(AF) : f(F) = C.

**3. a)** g(B) = F signifie vec(ΩF) = (1/2) vec(ΩB), soit vec(ΩB) = 2 vec(ΩF). Avec vec(ΩB) = vec(ΩF) + vec(FB), on obtient vec(FB) = vec(ΩF) : F est le milieu de [ΩB], c'est-à-dire que Ω est le symétrique de B par rapport à F. (Autrement dit, Ω est le barycentre de (B, −1) et (F, 2).)
Construction : sur la demi-droite [BF), au-delà de F, on reporte FΩ = BF.

**b)** Soit C₁ = g(C). Comme g(B) = F, la propriété caractéristique donne vec(FC₁) = (1/2) vec(BC). D'autre part

    vec(FE) = vec(FA) + vec(AE) = (1/2) vec(AC) − (1/2) vec(AB) = (1/2) vec(BC)

Donc vec(FC₁) = vec(FE), C₁ = E : g(C) = E.
Un point, son image et le centre sont alignés : Ω appartient à (BF) (car g(B) = F) et à (CE) (car g(C) = E). Ces deux droites sont distinctes : sinon B, C et E seraient alignés, E serait sur (BC) et sur (AB), donc E = B, ce qui est faux. Les droites (BF) et (CE) sont donc sécantes en Ω.

**c)** Une homothétie conserve le milieu. A' est le milieu de [BC], donc g(A') est le milieu de [g(B)g(C)] = [FE] : g(A') = A''. De même h(A') est le milieu de [h(B)h(C)] = [EF] : h(A') = A''.
g(A') = A'' donne Ω, A', A'' alignés ; h(A') = A'' donne A, A', A'' alignés. Or A' ≠ A'' (le seul point invariant par h est A, et A' ≠ A). Les points Ω et A sont donc tous deux sur la droite (A'A''), qui est la droite (AA') : Ω appartient à la médiane (AA').

**d)** D'après le a), vec(BΩ) = 2 vec(BF). Donc

    vec(AΩ) = vec(AB) + 2 vec(BF) = vec(AB) + 2 vec(AF) − 2 vec(AB) = 2 vec(AF) − vec(AB) = −vec(AC) − vec(AB)

Comme A' est le milieu de [BC], vec(AB) + vec(AC) = 2 vec(AA'). Ainsi vec(AΩ) = −2 vec(AA') : les vecteurs vec(AΩ) et vec(AA') sont colinéaires, ce qui redonne Ω ∈ (AA'). Enfin, d'après le 2. a), le point M' = f(A') vérifie vec(AM') = −2 vec(AA') : Ω = f(A').

**4. a)** L'image de 𝒞 par h est le cercle 𝒞' de centre O' = h(O) et de rayon |−1/2| × R = R/2. Il passe par h(A) = A, h(B) = E et h(C) = F. Les points A, E et F ne sont pas alignés, et il existe un seul cercle passant par trois points non alignés : 𝒞' est le cercle circonscrit au triangle AEF.
Son centre O' vérifie vec(AO') = −(1/2) vec(AO) et son rayon est R/2.

**b)** vec(AO') = −(1/2) vec(AO) : les points O, A et O' sont alignés et les vecteurs vec(AO) et vec(AO') sont de sens contraires, donc A est entre O et O'. Avec AO = R et AO' = R/2 :

    OO' = OA + AO' = R + R/2 = 3R/2

Si N est un point commun à 𝒞 et 𝒞', alors ON + NO' = R + R/2 = OO', donc N appartient au segment [OO'] avec ON = R : N = A. Le point A est le seul point commun aux deux cercles, et la perpendiculaire à (OO') en A, perpendiculaire en A aux rayons [OA] et [O'A], est tangente aux deux cercles : 𝒞 et 𝒞' sont tangents en A.
Autre méthode : la tangente T à 𝒞 en A a pour image par h une droite parallèle à T passant par h(A) = A, c'est-à-dire T elle-même ; comme h conserve le contact, T est tangente à 𝒞' en A. Les deux cercles ont la même tangente en A.

---

## Exercice 2 — Rapport d'une homothétie, images d'un triangle (niveau de base)

Soit ABC un triangle. On note I le milieu de [BC] et D le point tel que vec(AD) = (3/2) vec(AB).

1. a) Montrer que D est l'image de B par une homothétie h de centre A dont on précisera le rapport.
   b) Construire le point E = h(C). Montrer que les droites (DE) et (BC) sont parallèles et que DE = (3/2) BC.
2. a) Déterminer l'image de la droite (BC) par h.
   b) On note J = h(I). Montrer que J est le milieu de [DE] et que les points A, I et J sont alignés.
3. Soit h' l'homothétie de centre I qui transforme B en C. Déterminer son rapport. Que représente h' ?
4. Exprimer l'aire du triangle ADE en fonction de l'aire 𝒜 du triangle ABC.

### Corrigé

**1. a)** vec(AD) = (3/2) vec(AB) : D est l'image de B par l'homothétie h de centre A et de rapport 3/2.

**b)** E = h(C) est le point tel que vec(AE) = (3/2) vec(AC). Par la propriété caractéristique, vec(DE) = (3/2) vec(BC) : les vecteurs sont colinéaires, donc (DE) ∥ (BC), et DE = (3/2) BC.

**2. a)** L'image de la droite (BC) est la droite passant par h(B) = D et h(C) = E : c'est la droite (DE), parallèle à (BC).

**b)** Une homothétie conserve le milieu : I est le milieu de [BC], donc J = h(I) est le milieu de [DE].
Un point, son image et le centre sont alignés : A, I et J = h(I) sont alignés.

**3.** I est le milieu de [BC], donc vec(IC) = −vec(IB) : h' est l'homothétie de centre I et de rapport −1, c'est-à-dire la symétrie centrale de centre I.

**4.** Une homothétie de rapport k multiplie les aires par k². Le triangle ADE est l'image de ABC par h, donc son aire est (3/2)² 𝒜 = (9/4) 𝒜.

---

## Exercice 3 — Application définie par une relation vectorielle, lieux géométriques (niveau devoir)

Soit [AB] un segment de longueur 4 et O son milieu. On note G le barycentre des points pondérés (A, 2) et (B, 3).

1. a) Calculer AG et construire G.
   b) Montrer que pour tout point M du plan, 2 vec(MA) + 3 vec(MB) = 5 vec(MG).
2. Soit f l'application du plan qui à tout point M associe le point M' tel que

       vec(MM') = 2 vec(MA) + 3 vec(MB)

   a) Montrer que vec(GM') = −4 vec(GM). En déduire que f est une homothétie dont on précisera le centre et le rapport.
   b) Construire A' = f(A) et B' = f(B). Calculer AA', BB' et A'B'.
3. Soit 𝒞 le cercle de centre A et de rayon 1. Déterminer l'ensemble des points M' lorsque M décrit 𝒞.
4. Soit Γ le cercle de diamètre [AB]. À tout point M de Γ, on associe le point N tel que vec(AN) = 3 vec(AM).
   a) Montrer que N est l'image de M par une homothétie dont on précisera le centre et le rapport.
   b) En déduire l'ensemble des points N lorsque M décrit Γ. Préciser son centre et son rayon.

### Corrigé

**1. a)** 2 + 3 = 5 ≠ 0 et vec(AG) = (3/5) vec(AB), donc AG = (3/5) × 4 = 12/5 : G est sur [AB], à 12/5 de A.

**b)** Par la relation de Chasles, 2 vec(MA) + 3 vec(MB) = 5 vec(MG) + (2 vec(GA) + 3 vec(GB)) = 5 vec(MG), car 2 vec(GA) + 3 vec(GB) = 0.

**2. a)** vec(MM') = 5 vec(MG), donc vec(GM') = vec(GM) + vec(MM') = vec(GM) + 5 vec(MG) = vec(GM) − 5 vec(GM) = −4 vec(GM).
Ainsi f(M) = M' ⟺ vec(GM') = −4 vec(GM) : f est l'homothétie de centre G et de rapport −4.

**b)** vec(GA') = −4 vec(GA) et vec(GB') = −4 vec(GB).
Sur la droite (AB), on prend l'abscisse 0 pour A et 4 pour B ; G a pour abscisse 12/5.
A' : 12/5 − 4(0 − 12/5) = 12/5 + 48/5 = 12 ; B' : 12/5 − 4(4 − 12/5) = 12/5 − 32/5 = −4.
Donc A' est sur la demi-droite [AB), au-delà de B, avec AA' = 12, et B' est sur la demi-droite opposée à [AB), avec BB' = 8.
A'B' = |−4| × AB = 16 (contrôle : 12 − (−4) = 16).

**3.** L'image d'un cercle de centre A et de rayon 1 par une homothétie de rapport −4 est le cercle de centre f(A) = A' et de rayon |−4| × 1 = 4. Quand M décrit 𝒞, M' décrit le cercle de centre A' et de rayon 4.

**4. a)** vec(AN) = 3 vec(AM) : N est l'image de M par l'homothétie de centre A et de rapport 3.

**b)** Γ a pour centre O et pour rayon 2. Son image par h(A, 3) est le cercle de centre O' et de rayon 3 × 2 = 6, où vec(AO') = 3 vec(AO) = (3/2) vec(AB) : O' est sur [AB), avec AO' = 6. Quand M décrit Γ, N décrit ce cercle (il passe par A, image de A, et par le point B₁ tel que vec(AB₁) = 3 vec(AB)).
