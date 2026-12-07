# 1ère année — Chapitre 5 : Somme de deux vecteurs - Vecteurs colinéaires

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (nouveau en A5, remplace la traversée en barque, une histoire absente des devoirs) ; exercice 3 = hard (nouveau : point défini par 3 vec(MA) − vec(MB) − vec(MC) = 0, alignement).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 5 ; devoirs DC3-16b, DC3-17a, SG 412, DC4-15a, DC4-16b, DC4-17c, DS2-16a, SG 415 (identifiants de ce fichier).
- Programme officiel (septembre 2005), 1ère année, p. 10–11, « Activités géométriques » : vecteurs, somme de deux vecteurs, opposé d'un vecteur, produit d'un vecteur par un réel ; montrer que trois points sont alignés, qu'un point est le milieu d'un segment, que deux droites sont parallèles, qu'un quadrilatère est un parallélogramme ; déterminer le centre de gravité d'un triangle. P. 14 : temps, grandeurs composées, rapports trigonométriques dans un triangle rectangle.
- Manuel CNP, chapitre 5 (p. 69–80) : relation de Chasles vec(AB) + vec(BC) = vec(AC) ; règle du parallélogramme (pour A, B, C, D non alignés, ABDC est un parallélogramme ⟺ vec(AB) + vec(AC) = vec(AD)) ; vec(AB) + vec(BA) = 0 ; I est le milieu de [AB] ⟺ vec(IA) + vec(IB) = 0 ⟺ vec(AB) = 2 vec(AI) ; produit α vec(AB) défini par l'abscisse dans le repère (A, B) ; vecteurs colinéaires, de même sens (réel positif) ou de sens contraires (réel négatif) ; si vec(CD) = α vec(AB), avec α non nul, les droites (AB) et (CD) sont parallèles et CD = |α| × AB (la valeur absolue est illisible dans l'extraction du manuel). En situation : vec(MA) + vec(MB) = 2 vec(MI), vec(GA) + vec(GB) + vec(GC) = 0, somme de deux forces.
- Outils autorisés : ce chapitre, les chapitres 1 à 4 (angles, théorème de Thalès et droite des milieux, rapports trigonométriques d'un angle aigu, Pythagore, vecteurs et translations) et les acquis du collège (parallélogramme, centre de gravité situé aux deux tiers de chaque médiane à partir du sommet). Pas de coordonnées (chapitre 6).
- Notation : vec(AB) est le vecteur AB et AB la distance ; u, v, w désignent des vecteurs ; 0 est le vecteur nul ; « I = B*C » signifie que I est le milieu du segment [BC] (notation des devoirs de 1ère année).
- Toutes les affirmations des corrigés sont vérifiées par `check_ch05.py` (chaque figure est placée dans un repère à l'intérieur du script ; calcul exact en fractions, sur des centaines de triangles tirés au hasard).

---

## Exercice 1 — Relation de Chasles, règle du parallélogramme, centre de gravité

ABC est un triangle. On note I le milieu de [BC] et J le milieu de [AC].

1. a) Construire le point D tel que vec(AD) = vec(AB) + vec(AC). Quelle est la nature du quadrilatère ABDC ?
   b) Montrer que I est le milieu de [AD]. En déduire que vec(AB) + vec(AC) = 2 vec(AI).
2. Construire le point E tel que vec(BE) = vec(BA) + vec(BC).
   a) Montrer que vec(CE) = vec(BA) et que vec(CD) = vec(AB).
   b) En déduire que vec(CD) + vec(CE) = 0, puis que C est le milieu de [DE].
3. a) Montrer que vec(ED) = 2 vec(AB).
   b) Que peut-on en déduire pour les droites (AB) et (ED) ? Comparer les distances ED et AB. Quelle est la nature du quadrilatère ABDE ?
4. On note G le centre de gravité du triangle ABC.
   a) Exprimer vec(AG) en fonction de vec(AI), puis en fonction de vec(AD).
   b) Montrer que vec(GB) + vec(GC) = 2 vec(GI).
   c) On note G' le symétrique de G par rapport à I. Montrer que G est le milieu de [AG']. En déduire que vec(GA) + vec(GB) + vec(GC) = 0.
5. a) Montrer que J est le milieu de [BE].
   b) En déduire que vec(BG) = (1/3) vec(BE). Que peut-on dire des points B, G et E ?

### Corrigé

**1. a)** Les points A, B, C ne sont pas alignés et vec(AD) = vec(AB) + vec(AC). D'après la règle du parallélogramme, ABDC est un parallélogramme.
Construction : D est le point d'intersection de la parallèle à (AC) passant par B et de la parallèle à (AB) passant par C.

**b)** Les diagonales [AD] et [BC] du parallélogramme ABDC ont le même milieu. Comme I est le milieu de [BC], I est aussi le milieu de [AD].
I milieu de [AD] équivaut à vec(AD) = 2 vec(AI). Donc vec(AB) + vec(AC) = vec(AD) = 2 vec(AI).

**2.** Les points B, A, C ne sont pas alignés et vec(BE) = vec(BA) + vec(BC) : d'après la règle du parallélogramme, BAEC est un parallélogramme. (E est le point d'intersection de la parallèle à (BC) passant par A et de la parallèle à (BA) passant par C.)

**a)** Dans le parallélogramme BAEC, les côtés [BA] et [CE] sont opposés : vec(CE) = vec(BA).
Dans le parallélogramme ABDC, les côtés [AB] et [CD] sont opposés : vec(CD) = vec(AB).

**b)** D'après la relation de Chasles :

    vec(CD) + vec(CE) = vec(AB) + vec(BA) = vec(AA) = 0

Or vec(CD) + vec(CE) = 0 équivaut à : C est le milieu de [DE].

**3. a)** Le vecteur vec(EC) est l'opposé de vec(CE) = vec(BA), donc vec(EC) = vec(AB). D'après la relation de Chasles :

    vec(ED) = vec(EC) + vec(CD) = vec(AB) + vec(AB) = 2 vec(AB)

**b)** vec(ED) = 2 vec(AB) : les vecteurs vec(ED) et vec(AB) sont colinéaires et de même sens (2 > 0). Donc les droites (AB) et (ED) sont parallèles, et ED = 2 × AB.
Ces deux droites sont distinctes (sinon D serait sur (AB), et vec(BD) = vec(AC) serait porté par (AB), ce qui est faux). Le quadrilatère ABDE a deux côtés opposés [AB] et [DE] parallèles et de longueurs différentes : c'est un trapèze de bases [AB] et [DE] (ce n'est pas un parallélogramme).

**4. a)** Le centre de gravité G est sur la médiane [AI], aux deux tiers à partir de A : vec(AG) = (2/3) vec(AI).
Comme vec(AI) = (1/2) vec(AD) (question 1. b)), le point G est sur [AD] avec AG = (2/3) × (1/2) × AD = (1/3) × AD, donc vec(AG) = (1/3) vec(AD).

**b)** D'après la relation de Chasles, vec(GB) = vec(GI) + vec(IB) et vec(GC) = vec(GI) + vec(IC). Donc

    vec(GB) + vec(GC) = vec(GI) + vec(GI) + vec(IB) + vec(IC) = 2 vec(GI) + 0 = 2 vec(GI)

car I est le milieu de [BC], donc vec(IB) + vec(IC) = 0.

**c)** I est le milieu de [GG'], donc vec(GG') = 2 vec(GI) = vec(GB) + vec(GC) (question 4. b)).
Sur la médiane [AI] : AG = (2/3) AI et GI = (1/3) AI, donc GG' = 2 GI = (2/3) AI = AG. Les points A et G' sont sur la droite (AI), de part et d'autre de G (G' est au-delà de I). Donc G est le milieu de [AG'], c'est-à-dire vec(GA) + vec(GG') = 0.
Finalement :

    vec(GA) + vec(GB) + vec(GC) = vec(GA) + vec(GG') = 0

**5. a)** BAEC est un parallélogramme : ses diagonales [BE] et [AC] ont le même milieu. Comme J est le milieu de [AC], J est aussi le milieu de [BE].

**b)** G est sur la médiane [BJ], aux deux tiers à partir de B : BG = (2/3) BJ. Comme J est le milieu de [BE], BJ = (1/2) BE, donc G est sur [BE] avec BG = (2/3) × (1/2) × BE = (1/3) BE. Ainsi vec(BG) = (1/3) vec(BE).
Les vecteurs vec(BG) et vec(BE) sont colinéaires : les points B, G et E sont alignés (G est sur le segment [BE], au tiers à partir de B).

---

## Exercice 2 — Relation de Chasles et règle du parallélogramme

1. A, B, C, D et M sont des points quelconques du plan. Simplifier :

       u = vec(AB) + vec(CA) + vec(BC)      v = vec(MB) − vec(MA) + vec(BC)      w = vec(AB) − vec(CB) − vec(DC)

2. ABC est un triangle. On construit les points D et E tels que

       vec(AD) = vec(AB) + vec(AC)      et      vec(AE) = vec(AB) − vec(AC)

   a) Quelle est la nature du quadrilatère ABDC ? Justifier.
   b) Montrer que vec(AE) = vec(CB). En déduire que AEBC est un parallélogramme.
   c) Montrer que vec(BD) = vec(AC) et que vec(BE) = vec(CA). En déduire que B = D*E.
3. Montrer que vec(ED) = 2 vec(AC). En déduire que les droites (ED) et (AC) sont parallèles et que ED = 2 AC.

### Corrigé

**1.** On réordonne les termes pour enchaîner la relation de Chasles :

- u = vec(AB) + vec(BC) + vec(CA) = vec(AC) + vec(CA) = vec(AA) = 0.
- −vec(MA) = vec(AM), donc v = vec(AM) + vec(MB) + vec(BC) = vec(AB) + vec(BC) = vec(AC).
- −vec(CB) = vec(BC) et −vec(DC) = vec(CD), donc w = vec(AB) + vec(BC) + vec(CD) = vec(AD).

**2. a)** A, B, C ne sont pas alignés et vec(AB) + vec(AC) = vec(AD) : d'après la règle du parallélogramme, ABDC est un parallélogramme.

**b)** vec(AE) = vec(AB) − vec(AC) = vec(AB) + vec(CA) = vec(CA) + vec(AB) = vec(CB).
vec(AE) = vec(CB) et A, E, C ne sont pas alignés (sinon vec(CB) serait colinéaire à vec(AC), et A, B, C seraient alignés) : le quadrilatère AEBC est un parallélogramme.

**c)** ABDC est un parallélogramme : vec(BD) = vec(AC).
AEBC est un parallélogramme : vec(EB) = vec(AC), donc vec(BE) = vec(CA).
Ainsi vec(BD) + vec(BE) = vec(AC) + vec(CA) = 0 : B est le milieu de [DE], B = D*E.

**3.** D'après la relation de Chasles et la question 2. c) :

    vec(ED) = vec(EB) + vec(BD) = vec(AC) + vec(AC) = 2 vec(AC)

Les vecteurs vec(ED) et vec(AC) sont colinéaires (avec le réel 2, non nul) : les droites (ED) et (AC) sont parallèles, et ED = 2 × AC.

---

## Exercice 3 — Un point défini par une égalité vectorielle, alignement

ABC est un triangle. On note I = B*C.

1. Montrer que vec(AB) + vec(AC) = 2 vec(AI).
2. Soit M le point tel que 3 vec(MA) − vec(MB) − vec(MC) = 0.
   a) En utilisant la relation de Chasles, montrer que vec(MA) = vec(AB) + vec(AC).
   b) En déduire que vec(AM) = −2 vec(AI). Construire M. Que peut-on dire des points A, I et M ?
3. Soit D le point tel que vec(AD) = vec(AB) + vec(AC). Montrer que A = M*D.
4. Soit E = A*B et F le point tel que vec(AF) = −(1/3) vec(AC).
   a) Exprimer vec(ME) et vec(MF) en fonction de vec(AB) et de vec(AC).
   b) En déduire que vec(ME) = (3/2) vec(MF), puis que les points M, E et F sont alignés.

### Corrigé

**1.** D'après la relation de Chasles :

    vec(AB) + vec(AC) = vec(AI) + vec(IB) + vec(AI) + vec(IC) = 2 vec(AI) + (vec(IB) + vec(IC))

I est le milieu de [BC], donc vec(IB) + vec(IC) = 0. Ainsi vec(AB) + vec(AC) = 2 vec(AI).

**2. a)** On écrit vec(MB) = vec(MA) + vec(AB) et vec(MC) = vec(MA) + vec(AC) :

    3 vec(MA) − vec(MB) − vec(MC) = 3 vec(MA) − vec(MA) − vec(AB) − vec(MA) − vec(AC) = vec(MA) − vec(AB) − vec(AC)

L'égalité de l'énoncé s'écrit donc vec(MA) − vec(AB) − vec(AC) = 0, c'est-à-dire vec(MA) = vec(AB) + vec(AC).

**b)** D'après 1., vec(MA) = 2 vec(AI), donc vec(AM) = −vec(MA) = −2 vec(AI).
Construction : on place M sur la droite (AI), du côté opposé à I par rapport à A, à la distance AM = 2 AI.
Les vecteurs vec(AM) et vec(AI) sont colinéaires : les points A, I et M sont alignés (A est entre I et M).

**3.** vec(AD) = vec(AB) + vec(AC) = vec(MA) (question 2. a)). Donc vec(MA) = vec(AD) : A est le milieu de [MD], A = M*D.

**4. a)** E = A*B, donc vec(AE) = (1/2) vec(AB). D'après la relation de Chasles et 2. a) :

    vec(ME) = vec(MA) + vec(AE) = vec(AB) + vec(AC) + (1/2) vec(AB) = (3/2) vec(AB) + vec(AC)
    vec(MF) = vec(MA) + vec(AF) = vec(AB) + vec(AC) − (1/3) vec(AC) = vec(AB) + (2/3) vec(AC)

**b)** (3/2) vec(MF) = (3/2) vec(AB) + (3/2) × (2/3) vec(AC) = (3/2) vec(AB) + vec(AC) = vec(ME).
Les vecteurs vec(ME) et vec(MF) sont colinéaires et ont le point M en commun : les points M, E et F sont alignés.
