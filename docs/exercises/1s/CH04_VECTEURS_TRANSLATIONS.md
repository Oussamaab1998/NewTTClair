# 1ère année — Chapitre 4 : Vecteurs et translations

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (nouveau en A5, remplace le problème du pont, une histoire absente des devoirs) ; exercice 3 = hard (nouveau : deux translations dans un parallélogramme, image d'un cercle, centre de gravité).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 4 ; devoirs DC3-17a, DC3-17b, SG 412, DC4-15a, DC4-16a, DC4-17b, DC5-13a, SG 384 (identifiants de ce fichier).
- Programme officiel (septembre 2005), 1ère année, p. 10–11, « Activités géométriques » : transformations du plan, dont la translation ; construire l'image d'un point par une translation ; reconnaître l'image d'une figure par une translation ; résoudre des problèmes d'alignement, de construction et de lieux géométriques. P. 14 : longueurs, périmètres.
- Manuel CNP, chapitre 4 (p. 51–68) : définition, vec(AB) = vec(CD) si et seulement si [AD] et [BC] ont le même milieu ; vec(AB) = vec(CD) ⟺ vec(AC) = vec(BD) ; si A, B et C ne sont pas alignés, vec(AB) = vec(CD) ⟺ ABDC est un parallélogramme ; si vec(AB) = vec(CD) alors AB = CD ; pour A, B, C distincts, vec(AB) = vec(BC) ⟺ B est le milieu de [AC]. Le point M' est l'image du point M par la translation de vecteur vec(AB) si vec(MM') = vec(AB) ; l'image de A est B, l'image de B est le symétrique de A par rapport à B. La translation conserve les distances ; l'image d'une droite est une droite qui lui est parallèle ; l'image d'un segment est un segment qui lui est isométrique. Admis : l'image d'un cercle est le cercle de même rayon dont le centre est l'image du centre ; un polygone et son image sont superposables (même périmètre, même aire, angles homologues égaux).
- Outils autorisés : ce chapitre, les chapitres 1 à 3 (angles, théorème de Thalès, Pythagore) et les acquis du collège (parallélogramme, symétrie centrale, inégalité triangulaire : pour tous points A, B, M, MA + MB ≥ AB, avec égalité si et seulement si M appartient au segment [AB]). Centre de gravité situé aux deux tiers de chaque médiane à partir du sommet (collège). Si vec(AB) = vec(CD), alors vec(BA) = vec(DC) (même critère du milieu commun). Pas de somme de vecteurs ni de relation de Chasles (chapitre 5), pas de coordonnées (chapitre 6) : les figures sont décrites en mots.
- Notation : vec(AB) est le vecteur AB et AB la distance ; « F est le symétrique de C par rapport à B » signifie que B est le milieu de [CF]. Unité : le centimètre. « I = A*C » signifie que I est le milieu du segment [AC] (notation des devoirs de 1ère année).
- Toutes les affirmations des corrigés sont vérifiées par `check_ch04.py` (chaque figure est placée dans un repère à l'intérieur du script ; calcul exact en fractions).

---

## Exercice 1 — Égalités vectorielles et images par une translation

ABC est un triangle tel que AB = 6, AC = 4 et BC = 5 (l'unité est le centimètre). On note I le milieu de [AB] et t la translation de vecteur vec(AB).

1. a) Quelle est l'image de A par t ? Construire les points D et E, images respectives de C et de B par t.
   b) Montrer que ABDC est un parallélogramme et que B est le milieu de [AE].
2. a) Montrer que vec(AC) = vec(BD) et que vec(BC) = vec(ED).
   b) En déduire la nature du quadrilatère BCDE, puis calculer son périmètre.
3. a) Quelle est l'image du triangle ABC par t ? En déduire, sans calcul, les longueurs BE, ED et BD, puis le périmètre du triangle BED.
   b) Déterminer les images par t des droites (AB), (AC) et (BC).
4. On note F le symétrique de C par rapport à B.
   a) Montrer que ACEF est un parallélogramme.
   b) En déduire que vec(BD) = vec(FE), puis que les segments [BE] et [DF] ont le même milieu.
5. On note I' l'image de I par t.
   a) Montrer que I' est le milieu de [BE]. En déduire que I' est aussi le milieu de [DF].
   b) On note (Γ) le cercle de diamètre [AB]. Déterminer son image (Γ') par t.
   c) Montrer que B appartient à (Γ) et à (Γ'), puis que B est le seul point commun à ces deux cercles.

### Corrigé

**1. a)** L'image de A par t est le point M' tel que vec(AM') = vec(AB) : c'est B.
D est le point tel que vec(CD) = vec(AB). Construction : on trace la parallèle à (AB) passant par C et on y place D tel que CD = AB = 6, du côté qui donne à vec(CD) le même sens que vec(AB).
E est le point tel que vec(BE) = vec(AB) : E est sur la droite (AB), au-delà de B, avec BE = 6. C'est le symétrique de A par rapport à B.

**b)** vec(AB) = vec(CD) et les points A, B, C ne sont pas alignés (ABC est un triangle) : d'après le cours, ABDC est un parallélogramme.
vec(AB) = vec(BE), avec A, B, E distincts : B est le milieu de [AE]. En particulier AE = 12.

**2. a)** On a vec(AB) = vec(CD). D'après la propriété « vec(AB) = vec(CD) ⟺ vec(AC) = vec(BD) », on obtient vec(AC) = vec(BD).
De même, vec(BE) = vec(AB) = vec(CD), donc vec(BE) = vec(CD). La même propriété, appliquée aux points B, E, C, D, donne vec(BC) = vec(ED).

**b)** vec(BC) = vec(ED) et les points B, C, E ne sont pas alignés (E est sur (AB), C n'y est pas) : BCDE est un parallélogramme.
Ses côtés opposés ont la même longueur : BC = ED = 5 et CD = BE = 6. Son périmètre est 2 × (5 + 6) = 22 cm.

**3. a)** Les images de A, B et C par t sont B, E et D : l'image du triangle ABC est le triangle BED.
La translation conserve les distances : BE = AB = 6, ED = BC = 5 et BD = AC = 4.
Le périmètre du triangle BED est 6 + 5 + 4 = 15 cm, le même que celui du triangle ABC.

**b)** L'image d'une droite est une droite qui lui est parallèle ; il suffit de connaître les images de deux de ses points.

- (AB) : les images de A et B sont B et E, qui sont sur (AB). L'image de (AB) est la droite (AB) elle-même.
- (AC) : les images de A et C sont B et D. L'image de (AC) est la droite (BD), parallèle à (AC).
- (BC) : les images de B et C sont E et D. L'image de (BC) est la droite (ED), parallèle à (BC).

**4. a)** B est le milieu de [AE] (question 1. b)) et le milieu de [CF] (définition de F). Les diagonales [AE] et [CF] du quadrilatère ACEF ont donc le même milieu. Comme C n'est pas sur la droite (AE) = (AB), ACEF est un parallélogramme (non aplati).

**b)** ACEF est un parallélogramme, donc vec(AC) = vec(FE). Avec vec(AC) = vec(BD) (question 2. a)), on obtient vec(BD) = vec(FE).
Par définition, vec(BD) = vec(FE) signifie que les segments [BE] et [DF] ont le même milieu.

**5. a)** t transforme A en B et B en E : l'image du segment [AB] est le segment [BE]. Comme I appartient à [AB], son image I' appartient à [BE].
La translation conserve les distances : BI' = AI = 3 (images de A et de I) et I'E = IB = 3 (images de I et de B). I' est le point de [BE] situé à égale distance de B et de E : c'est le milieu de [BE].
D'après la question 4. b), [BE] et [DF] ont le même milieu : I' est aussi le milieu de [DF].

**b)** (Γ) est le cercle de centre I et de rayon AB/2 = 3. Son image (Γ') est le cercle de même rayon 3, de centre l'image de I, c'est-à-dire I'.
Comme I' est le milieu de [BE] et BE = 6, (Γ') est le cercle de diamètre [BE].

**c)** IB = 3, donc B ∈ (Γ) ; I'B = 3, donc B ∈ (Γ').
De plus vec(II') = vec(AB) (définition de I'), donc II' = AB = 6.
Soit M un point commun aux deux cercles : MI = 3 et MI' = 3, donc MI + MI' = 6 = II'. D'après l'inégalité triangulaire, M appartient au segment [II'], et IM = 3 = II'/2 : M est le milieu de [II'].
Or B vérifie IB + BI' = 3 + 3 = 6 = II', donc B appartient à [II'] et en est le milieu. Ainsi M = B : B est le seul point commun à (Γ) et (Γ'). (On dit que les deux cercles sont tangents en B.)

---

## Exercice 2 — Parallélogramme et translation

ABC est un triangle. On note I = A*C et t la translation de vecteur vec(BC).

1. Construire le point D tel que vec(AD) = vec(BC). Quelle est la nature du quadrilatère ABCD ? Justifier.
2. Montrer que I = B*D.
3. Construire le point E tel que C = B*E.
   a) Montrer que vec(CE) = vec(AD).
   b) En déduire que ADEC est un parallélogramme, puis que vec(AC) = vec(DE).
4. a) Déterminer les images par t des points B, A et C.
   b) En déduire l'image du triangle ABC par t, puis justifier que DE = AC.

### Corrigé

**1.** Les points A, B et C ne sont pas alignés et vec(AD) = vec(BC) : le quadrilatère ABCD est un parallélogramme (vec(AD) = vec(BC) signifie que [AC] et [DB] ont le même milieu).

**2.** Les diagonales [AC] et [BD] du parallélogramme ABCD ont le même milieu. Ce milieu est I, puisque I = A*C. Donc I = B*D.

**3. a)** C = B*E, donc vec(BC) = vec(CE). Par définition de D, vec(AD) = vec(BC). Donc vec(CE) = vec(AD).

**b)** vec(AD) = vec(CE) et les points A, D, C ne sont pas alignés (D n'est pas sur (AC), car ABCD est un vrai parallélogramme) : le quadrilatère ADEC est un parallélogramme.
Dans le parallélogramme ADEC, les côtés opposés [AC] et [DE] donnent vec(AC) = vec(DE).

**4. a)**
- vec(BC) = vec(BC) : t(B) = C.
- vec(AD) = vec(BC) : t(A) = D.
- vec(CE) = vec(BC) (question 3. a)) : t(C) = E.

**b)** L'image du triangle ABC par t est le triangle DCE (image de A, de B, de C dans cet ordre).
La translation conserve les distances : l'image du segment [AC] est le segment [DE], donc DE = AC (ce que confirme aussi vec(AC) = vec(DE)).

---

## Exercice 3 — Deux translations dans un parallélogramme

ABCD est un parallélogramme de centre O. On note t₁ la translation de vecteur vec(AB) et t₂ la translation de vecteur vec(AD).

1. a) Construire les points E = t₁(B) et F = t₂(D).
   b) Montrer que B = A*E et que D = A*F.
2. a) Montrer que vec(BE) = vec(DC). En déduire que BECD est un parallélogramme.
   b) Montrer de même que DFCB est un parallélogramme.
   c) En déduire que vec(EC) = vec(CF), puis que C = E*F.
3. Soit (Γ) le cercle de centre O passant par A.
   a) Justifier que C appartient à (Γ).
   b) On note (Γ') l'image de (Γ) par t₁ et O' = t₁(O). Préciser le centre et le rayon de (Γ'). Montrer que B appartient à (Γ').
   c) Montrer que O' = E*C.
4. Soit G le centre de gravité du triangle AEF.
   a) Justifier que G appartient au segment [AC] et que AG = (2/3) AC.
   b) Montrer que CG = (2/3) CO.
   c) En déduire que G est aussi le centre de gravité du triangle BCD.

### Corrigé

**1. a)** E est le point tel que vec(BE) = vec(AB) ; F est le point tel que vec(DF) = vec(AD).

**b)** vec(AB) = vec(BE) et A, B, E sont distincts : B est le milieu de [AE], B = A*E.
De même vec(AD) = vec(DF) : D = A*F.

**2. a)** vec(BE) = vec(AB) (définition de E) et vec(AB) = vec(DC) (ABCD est un parallélogramme). Donc vec(BE) = vec(DC).
Les points B, E, D ne sont pas alignés (D n'est pas sur la droite (AB), qui contient B et E) : le quadrilatère BECD est un parallélogramme.

**b)** vec(DF) = vec(AD) (définition de F) et vec(AD) = vec(BC). Donc vec(DF) = vec(BC), et D, F, B ne sont pas alignés : DFCB est un parallélogramme.

**c)** Dans le parallélogramme BECD : vec(EC) = vec(BD). Dans le parallélogramme DFCB : vec(FC) = vec(DB), donc, en échangeant les extrémités des deux vecteurs, vec(CF) = vec(BD).
Ainsi vec(EC) = vec(CF), et E, C, F sont distincts : C est le milieu de [EF], C = E*F.

**3. a)** O est le centre du parallélogramme ABCD, donc O est le milieu de la diagonale [AC] : OC = OA. Le point C appartient à (Γ).

**b)** L'image d'un cercle par une translation est le cercle de même rayon dont le centre est l'image du centre : (Γ') est le cercle de centre O' et de rayon OA.
A appartient à (Γ), donc son image t₁(A) appartient à (Γ'). Or vec(AB) = vec(AB) : t₁(A) = B. Donc B ∈ (Γ').

**c)** t₁(B) = E et t₁(D) = C (car vec(DC) = vec(AB)). L'image du segment [BD] est donc le segment [EC], et O' = t₁(O) appartient à [EC] puisque O ∈ [BD].
La translation conserve les distances : EO' = BO et O'C = OD. Comme O est le milieu de [BD], BO = OD, donc EO' = O'C : O' est le milieu de [EC], O' = E*C.

**4. a)** C = E*F (question 2. c)), donc [AC] est la médiane du triangle AEF issue de A. Le centre de gravité est situé sur chaque médiane, aux deux tiers à partir du sommet : G ∈ [AC] et AG = (2/3) AC.

**b)** G ∈ [AC], donc CG = AC − AG = (1/3) AC. Et O est le milieu de [AC], donc CO = (1/2) AC, c'est-à-dire AC = 2 CO. Ainsi CG = (1/3) × 2 CO = (2/3) CO.

**c)** O est le milieu de [BD], donc [CO] est la médiane du triangle BCD issue de C. Comme AG = (2/3) AC > (1/2) AC = AO, le point G est entre O et C : il est sur la médiane [CO], avec CG = (2/3) CO. C'est le centre de gravité du triangle BCD.
Les triangles AEF et BCD ont donc le même centre de gravité.
