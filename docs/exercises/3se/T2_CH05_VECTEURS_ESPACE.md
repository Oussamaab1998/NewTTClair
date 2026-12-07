# 3ème Sc. exp. — Tome 2, Chapitre 5 : Vecteurs de l'espace

- reviewed: false (à faire relire par un professeur de mathématiques)
- Créneaux (A4/A5, unité `3s-espace`) : les trois exercices sont **partagés** entre `3s-m.vecteurs-de-l-espace`, `3s-se.vecteurs-de-l-espace` et `3s-st.vecteurs-de-l-espace` (SHARING.md, T13 : SHARE ALL).
- Niveaux (A5) : Exercice 3 = « basic » (nouveau : vrai/faux sur un cube) ; Exercice 1 = « devoir » (gardé, remanié : le déterminant de trois vecteurs n'est plus nommé) ; Exercice 2 = « hard » (gardé, la question 6 remaniée de la même façon).
- Sources suivies (`docs/content/sources/`) : 3s-m.md « vec » (vrai/faux « coplanaires » 3/5, base et coordonnées 1/5, points d'un cube 1/5, points alignés avec deux inconnues 1/5 ; dv:c5078e72, dv:f70d95ce, dv:efb33f38, sg:395) ; 3s-se.md « vec » (une seule copie lisible, dv:c56983b1) ; 3s-st.md « VE » (S30–S34, T3/T4 : cube, base, coordonnées dans un repère (O, OA, OB, OC)). **Chapitre mince dans les devoirs récents** : aucune copie de 2018 ou après ne l'interroge seul ; les types ci-dessus viennent de copies de 2010 à 2017 et du manuel.
- Programme 2006, p. 20–21 : vecteurs de l'espace ; exploiter les opérations sur les vecteurs de l'espace ; reconnaître que trois vecteurs de l'espace forment une base.
- Manuel CNP Sc. exp. (p. 88–107) : égalité de vecteurs et parallélogramme, relation de Chasles, vecteurs colinéaires et droite D(A, u), combinaison linéaire, famille liée, plan P(A, u, v), parallélisme d'une droite et d'un plan par une famille liée, bases et repères cartésiens (pas forcément orthonormés), coordonnées, milieu. Le manuel Sc. exp. enseigne aussi le déterminant de trois vecteurs, que le manuel Technique appelle autrement : **les exercices partagés ne le nomment pas** (SHARING.md, T13) ; une base se montre par « α·u + β·v + γ·w = 0 ⟹ α = β = γ = 0 » et une coplanarité par une combinaison linéaire.
- Outils autorisés : ce chapitre et la géométrie plane des années précédentes (milieu, centre de gravité, parallélogramme). Pas de produit scalaire ni d'équation de plan.
- Notation : vec(AB) désigne le vecteur AB, et u(x, y, z) ou vec(AB)(x, y, z) donne les composantes d'un vecteur ; 0 désigne aussi le vecteur nul ; W est l'ensemble des vecteurs de l'espace. Ce chapitre ne contient aucune longueur (le repère n'est pas forcément orthonormé).
- Toutes les valeurs sont vérifiées par `check_t2_ch05.py` (calcul exact en fractions).

---

## Exercice 1 — Coordonnées, base, coplanarité

L'espace est muni d'un repère cartésien (O, i, j, k). On considère les points

    A(1, 0, 2)      B(2, 1, 0)      C(0, 3, 1)

1. a) Déterminer les composantes de vec(AB) et de vec(AC).
   b) Montrer que les points A, B et C ne sont pas alignés.
   c) Déterminer les coordonnées du milieu I de [BC] et du centre de gravité G du triangle ABC. Vérifier que vec(AG) = (2/3)·vec(AI).
2. On considère le vecteur w(1, 0, 1).
   a) Montrer que (vec(AB), vec(AC), w) est une base de W.
   b) Déterminer les composantes du vecteur t(2, 4, −1) dans la base (vec(AB), vec(AC), w).
3. a) Soit D(4, −1, −1). Déterminer deux réels α et β tels que vec(AD) = α·vec(AB) + β·vec(AC). En déduire que les points A, B, C et D sont coplanaires.
   b) Soit m un réel et E(m, −2, 1). Déterminer m pour que le point E appartienne au plan (ABC).
4. Soit Δ la droite passant par O et de vecteur directeur w'(0, 4, −3).
   a) Montrer que Δ est parallèle au plan (ABC).
   b) La droite Δ est-elle contenue dans le plan (ABC) ? Justifier.

### Corrigé

**1. a)** vec(AB)(2 − 1, 1 − 0, 0 − 2), soit vec(AB)(1, 1, −2) ; vec(AC)(0 − 1, 3 − 0, 1 − 2), soit vec(AC)(−1, 3, −1).

**b)** S'il existait un réel k tel que vec(AC) = k·vec(AB), la première composante donnerait −1 = k × 1, donc k = −1, et la deuxième 3 = k × 1 = −1 : c'est impossible.
vec(AB) est non nul et vec(AC) n'est pas colinéaire à vec(AB) : les points A, B et C ne sont pas alignés.

**c)** I((2 + 0)/2, (1 + 3)/2, (0 + 1)/2), soit I(1, 2, 1/2).
G vérifie vec(GA) + vec(GB) + vec(GC) = 0, donc vec(OG) = (1/3)(vec(OA) + vec(OB) + vec(OC)) : G((1 + 2 + 0)/3, (0 + 1 + 3)/3, (2 + 0 + 1)/3), soit G(1, 4/3, 1).
vec(AI)(0, 2, −3/2) et vec(AG)(0, 4/3, −1). Or (2/3)·vec(AI) a pour composantes (0, 4/3, −1) : vec(AG) = (2/3)·vec(AI). (On retrouve que G est sur la médiane [AI], aux deux tiers à partir de A.)

**2. a)** Soient α, β, γ trois réels tels que α·vec(AB) + β·vec(AC) + γ·w = 0. En écrivant les composantes :

    α − β + γ = 0
    α + 3β = 0
    −2α − β + γ = 0

En retranchant la troisième équation de la première : 3α = 0, donc α = 0. La deuxième donne alors β = 0, et la première γ = 0.
La seule combinaison nulle est celle dont les trois coefficients sont nuls : les vecteurs vec(AB), vec(AC) et w ne sont pas coplanaires (la famille n'est pas liée). Trois vecteurs de W qui ne forment pas une famille liée forment une base : (vec(AB), vec(AC), w) est une base de W.

**b)** On cherche les réels α, β, γ tels que t = α·vec(AB) + β·vec(AC) + γ·w :

    α − β + γ = 2
    α + 3β = 4
    −2α − β + γ = −1

En retranchant la troisième équation de la première : 3α = 3, donc α = 1. La deuxième donne 3β = 3, donc β = 1. La première donne γ = 2 − α + β = 2.
t = vec(AB) + vec(AC) + 2w : les composantes de t dans la base (vec(AB), vec(AC), w) sont (1, 1, 2).
Vérification : vec(AB) + vec(AC) + 2w a pour composantes (1 − 1 + 2, 1 + 3 + 0, −2 − 1 + 2) = (2, 4, −1).

**3. a)** vec(AD)(3, −1, −3). On cherche α et β tels que vec(AD) = α·vec(AB) + β·vec(AC) :

    α − β = 3
    α + 3β = −1
    −2α − β = −3

Les deux premières équations donnent 4β = −4, donc β = −1 et α = 2 ; la troisième est vérifiée : −4 + 1 = −3.
vec(AD) = 2·vec(AB) − vec(AC) : la famille (vec(AB), vec(AC), vec(AD)) est liée, donc D appartient au plan P(A, vec(AB), vec(AC)) = (ABC) : les points A, B, C et D sont coplanaires.

**b)** A, B et C ne sont pas alignés, donc E ∈ (ABC) ⟺ il existe deux réels α et β tels que vec(AE) = α·vec(AB) + β·vec(AC).
vec(AE)(m − 1, −2, −1), d'où le système

    α − β = m − 1
    α + 3β = −2
    −2α − β = −1

Les deux dernières équations ne contiennent pas m. La deuxième donne α = −2 − 3β ; dans la troisième : 4 + 6β − β = −1, donc β = −1, puis α = 1.
La première équation est alors vérifiée si et seulement si m − 1 = 1 − (−1) = 2, c'est-à-dire m = 3.
E ∈ (ABC) ⟺ m = 3. Le point cherché est E(3, −2, 1), et vec(AE) = vec(AB) − vec(AC).

**4. a)** w' = (0, 4, −3) et vec(AB) + vec(AC) a pour composantes (1 − 1, 1 + 3, −2 − 1) = (0, 4, −3) : w' = vec(AB) + vec(AC).
La famille (w', vec(AB), vec(AC)) est liée. D'après la propriété du cours, la droite Δ = D(O, w') est parallèle au plan (ABC) = P(A, vec(AB), vec(AC)).

**b)** Si Δ était contenue dans (ABC), le point O appartiendrait à (ABC), et il existerait deux réels α et β tels que vec(AO) = α·vec(AB) + β·vec(AC). Avec vec(AO)(−1, 0, −2) :

    α − β = −1
    α + 3β = 0
    −2α − β = −2

Les deux premières équations donnent 4β = 1, donc β = 1/4 et α = −3/4. Mais alors −2α − β = 3/2 − 1/4 = 5/4 ≠ −2 : le système n'a pas de solution.
Donc O n'appartient pas au plan (ABC) : Δ n'est pas contenue dans (ABC). Elle est strictement parallèle à ce plan (elle n'a aucun point commun avec lui).

---

## Exercice 2 — Un parallélogramme dans un tétraèdre

Soit ABCD un tétraèdre et t un réel tel que 0 < t < 1. On définit les points M, N, P et Q par

    vec(AM) = t·vec(AC)      vec(BN) = t·vec(BC)      vec(BP) = t·vec(BD)      vec(AQ) = t·vec(AD)

(Ainsi M ∈ [AC], N ∈ [BC], P ∈ [BD] et Q ∈ [AD].)

### Partie A (sans repère)

1. a) Montrer que vec(MN) = (1 − t)·vec(AB) et que vec(QP) = (1 − t)·vec(AB).
   b) Montrer que vec(MQ) = t·vec(CD) et que vec(NP) = t·vec(CD).
2. En déduire que MNPQ est un parallélogramme.
3. Montrer que les droites (AB) et (CD) sont parallèles au plan (MNQ).

### Partie B (avec un repère)

4. a) Justifier que (A, vec(AB), vec(AC), vec(AD)) est un repère cartésien de l'espace. On munit désormais l'espace de ce repère.
   b) Donner les coordonnées de A, B, C et D, puis celles de M, N, P et Q en fonction de t.
5. Soit I le milieu de [AB], J le milieu de [CD] et K le centre du parallélogramme MNPQ.
   a) Calculer les coordonnées de I, J et K.
   b) Montrer que vec(IK) = t·vec(IJ). Que décrit le point K lorsque t décrit l'intervalle ]0, 1[ ?
6. Soit G le centre de gravité du triangle BCD.
   a) Calculer les coordonnées de G.
   b) Écrire le système vérifié par deux réels a et b tels que vec(MG) = a·vec(MN) + b·vec(MQ).
   c) En déduire la valeur de t pour laquelle le plan (MNQ) passe par G. Vérifier que, pour cette valeur, G est le milieu de [NP].

### Corrigé — Partie A

**1. a)** Par la relation de Chasles, et comme vec(BC) = vec(BA) + vec(AC) = −vec(AB) + vec(AC) :

    vec(MN) = vec(MA) + vec(AB) + vec(BN)
            = −t·vec(AC) + vec(AB) + t·(−vec(AB) + vec(AC))
            = (1 − t)·vec(AB)

De même, avec vec(BD) = −vec(AB) + vec(AD) :

    vec(QP) = vec(QA) + vec(AB) + vec(BP)
            = −t·vec(AD) + vec(AB) + t·(−vec(AB) + vec(AD))
            = (1 − t)·vec(AB)

**b)**

    vec(MQ) = vec(MA) + vec(AQ) = −t·vec(AC) + t·vec(AD) = t·(vec(CA) + vec(AD)) = t·vec(CD)
    vec(NP) = vec(NB) + vec(BP) = −t·vec(BC) + t·vec(BD) = t·(vec(CB) + vec(BD)) = t·vec(CD)

**2.** ABCD est un tétraèdre, donc A, B, C, D ne sont pas coplanaires et les vecteurs vec(AB) et vec(CD) ne sont pas colinéaires (sinon les droites (AB) et (CD) seraient parallèles et les quatre points seraient dans un même plan).
Comme 1 − t ≠ 0 et t ≠ 0, les vecteurs vec(MN) = (1 − t)·vec(AB) et vec(NP) = t·vec(CD) ne sont pas colinéaires : M, N et P ne sont pas alignés.
De plus vec(MN) = vec(QP) d'après le 1. a). Donc MNPQ est un parallélogramme.

**3.** M, N et Q ne sont pas alignés (vec(MN) et vec(MQ) ne sont pas colinéaires, pour la même raison qu'au 2.), donc (MNQ) est le plan P(M, vec(MN), vec(MQ)).

- vec(AB) = (1/(1 − t))·vec(MN) : la famille (vec(AB), vec(MN), vec(MQ)) est liée, donc (AB) est parallèle au plan (MNQ).
- vec(CD) = (1/t)·vec(MQ) : la famille (vec(CD), vec(MN), vec(MQ)) est liée, donc (CD) est parallèle au plan (MNQ).

Le plan (MNQ) est donc parallèle à deux arêtes opposées du tétraèdre.

### Corrigé — Partie B

**4. a)** A, B, C et D ne sont pas coplanaires, donc (vec(AB), vec(AC), vec(AD)) est une base de W, et (A, vec(AB), vec(AC), vec(AD)) est un repère cartésien de l'espace.

**b)** A(0, 0, 0), B(1, 0, 0), C(0, 1, 0) et D(0, 0, 1).

- vec(AM) = t·vec(AC), donc M(0, t, 0).
- vec(AN) = vec(AB) + vec(BN) = vec(AB) + t·(vec(AC) − vec(AB)) = (1 − t)·vec(AB) + t·vec(AC), donc N(1 − t, t, 0).
- vec(AP) = vec(AB) + vec(BP) = vec(AB) + t·(vec(AD) − vec(AB)) = (1 − t)·vec(AB) + t·vec(AD), donc P(1 − t, 0, t).
- vec(AQ) = t·vec(AD), donc Q(0, 0, t).

Contrôle : vec(MN)(1 − t, 0, 0) a les mêmes composantes que (1 − t)·vec(AB), comme au 1. a).

**5. a)** I(1/2, 0, 0) et J(0, 1/2, 1/2).
K est le milieu de la diagonale [MP] : K((1 − t)/2, t/2, t/2). (Le milieu de [NQ] donne bien le même point.)

**b)** vec(IK)((1 − t)/2 − 1/2, t/2, t/2), soit vec(IK)(−t/2, t/2, t/2), et vec(IJ)(−1/2, 1/2, 1/2). Donc vec(IK) = t·vec(IJ).
Les points I, J et K sont alignés, et K est le point d'abscisse t de la droite (IJ) munie du repère (I, J). Lorsque t décrit ]0, 1[, K décrit le segment [IJ] privé de ses extrémités I et J.

**6. a)** G vérifie vec(AG) = (1/3)(vec(AB) + vec(AC) + vec(AD)), donc G(1/3, 1/3, 1/3).

**b)** vec(MN)(1 − t, 0, 0), vec(MQ)(0, −t, t) et vec(MG)(1/3, 1/3 − t, 1/3). L'égalité vec(MG) = a·vec(MN) + b·vec(MQ) s'écrit

    a(1 − t) = 1/3
    −bt = 1/3 − t
    bt = 1/3

**c)** M, N et Q ne sont pas alignés, donc G ∈ (MNQ) ⟺ ce système a une solution (a, b).

- Si le système a une solution, en ajoutant les deux dernières équations on obtient 0 = 2/3 − t, donc t = 2/3.
- Réciproquement, pour t = 2/3 : la troisième équation donne b = 1/2, la deuxième est alors vérifiée (−1/3 = 1/3 − 2/3), et la première donne a × (1/3) = 1/3, soit a = 1.

Donc le plan (MNQ) passe par G si et seulement si t = 2/3 ; on a alors vec(MG) = vec(MN) + (1/2)·vec(MQ).
Pour t = 2/3 : N(1/3, 2/3, 0) et P(1/3, 0, 2/3). Le milieu de [NP] a pour coordonnées (1/3, 1/3, 1/3) : c'est G.
(Explication : N et P sont dans le plan (BCD), et pour t = 2/3, vec(BG) = (1/3)(vec(BC) + vec(BD)) = (1/2)((2/3)·vec(BC) + (2/3)·vec(BD)) = (1/2)(vec(BN) + vec(BP)).)

---

## Exercice 3 — Vrai ou faux dans un cube

ABCDEFGH est un cube : ABCD et EFGH sont deux faces opposées et [AE], [BF], [CG], [DH] sont des arêtes. On admet que (vec(AB), vec(AD), vec(AE)) est une base de W.

1. Pour chacune des affirmations suivantes, répondre par vrai ou faux **en justifiant**.
   a) vec(AB) + vec(AD) + vec(AE) = vec(AG).
   b) vec(DF) = vec(AB) − vec(AD) + vec(AE).
   c) Les points A, C, G et E sont coplanaires.
   d) Les points A, B, C et F sont coplanaires.
   e) Le milieu O de [AG] est aussi le milieu de [DF].
2. On munit l'espace du repère (A, vec(AB), vec(AD), vec(AE)). Donner les coordonnées des points B, C, D, E, F, G, H et O.
3. Soit K le milieu de [BC] et J le milieu de [FG].
   a) Donner les coordonnées de K et de J.
   b) Montrer que AEJK est un parallélogramme.
4. Soit a et b deux réels et M(a, 1, b). Déterminer a et b pour que les points A, O et M soient alignés. Quel est le point M obtenu ?

### Corrigé

**1. a) Vrai.** Dans le cube, vec(BC) = vec(AD) (ABCD est un carré) et vec(CG) = vec(AE) ([AE] et [CG] sont deux arêtes parallèles, de même longueur et de même sens). Par la relation de Chasles :
vec(AG) = vec(AB) + vec(BC) + vec(CG) = vec(AB) + vec(AD) + vec(AE).

**b) Vrai.** vec(DF) = vec(DA) + vec(AF), et vec(AF) = vec(AB) + vec(BF) = vec(AB) + vec(AE) (face ABFE). Donc vec(DF) = −vec(AD) + vec(AB) + vec(AE).

**c) Vrai.** vec(AE) = vec(CG) (deux arêtes parallèles de même sens) : ACGE est un parallélogramme, donc ses quatre sommets sont dans un même plan. (A, C, E ne sont pas alignés, sinon E serait dans le plan de la face ABCD.)

**d) Faux.** vec(AF) = vec(AB) + vec(AE) (vu au b)). Si A, B, C, F étaient coplanaires, comme A, B, C ne sont pas alignés, il existerait deux réels α et β tels que vec(AF) = α·vec(AB) + β·vec(AC). Or vec(AC) = vec(AB) + vec(AD), donc on aurait

    vec(AB) + 0·vec(AD) + 1·vec(AE) = (α + β)·vec(AB) + β·vec(AD) + 0·vec(AE)

Dans la base (vec(AB), vec(AD), vec(AE)), les composantes d'un vecteur sont uniques : la comparaison des composantes suivant vec(AE) donne 1 = 0, ce qui est impossible. Les points A, B, C, F ne sont pas coplanaires.

**e) Vrai.** Soit O le milieu de [AG] : vec(AO) = (1/2)·vec(AG) = (1/2)(vec(AB) + vec(AD) + vec(AE)).
Soit O' le milieu de [DF] : vec(AO') = (1/2)(vec(AD) + vec(AF)) = (1/2)(vec(AD) + vec(AB) + vec(AE)).
Donc vec(AO') = vec(AO) et O' = O.

**2.** B(1, 0, 0), D(0, 1, 0), E(0, 0, 1) ; vec(AC) = vec(AB) + vec(AD) donne C(1, 1, 0) ; vec(AF) = vec(AB) + vec(AE) donne F(1, 0, 1) ; vec(AG) = vec(AB) + vec(AD) + vec(AE) donne G(1, 1, 1) ; vec(AH) = vec(AD) + vec(AE) donne H(0, 1, 1).
O milieu de [AG] : O(1/2, 1/2, 1/2).

**3. a)** K((1 + 1)/2, (0 + 1)/2, (0 + 0)/2), soit K(1, 1/2, 0) ; J((1 + 1)/2, (0 + 1)/2, (1 + 1)/2), soit J(1, 1/2, 1).

**b)** vec(AE)(0, 0, 1) et vec(KJ)(1 − 1, 1/2 − 1/2, 1 − 0) = (0, 0, 1) : vec(AE) = vec(KJ).
De plus vec(AK)(1, 1/2, 0) n'est pas colinéaire à vec(AE)(0, 0, 1) (sa première composante n'est pas nulle) : A, E, K ne sont pas alignés. Donc AEJK est un parallélogramme.

**4.** vec(AO)(1/2, 1/2, 1/2) est non nul et vec(AM)(a, 1, b). A, O, M sont alignés ⟺ il existe un réel k tel que vec(AM) = k·vec(AO) ⟺ a = k/2, 1 = k/2, b = k/2.
La deuxième égalité donne k = 2, puis a = 1 et b = 1. Le point obtenu est M(1, 1, 1) : c'est le sommet G (la droite (AO) est la diagonale (AG) du cube).
