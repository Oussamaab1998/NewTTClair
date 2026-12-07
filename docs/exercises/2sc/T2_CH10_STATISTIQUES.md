# 2ème Sciences — Tome 2, Chapitre 10 : Statistiques

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2005, p. 23 (activités statistiques) : séries statistiques à une variable ; paramètres de position (médiane, quartiles, moyenne, mode) ; paramètres de dispersion (étendue, variance, écart type) ; représentations graphiques d'une série statistique ou chronologique (diagrammes, histogramme, courbes) ; lire un diagramme, un histogramme ou une courbe.
- Manuel CNP (tome 2, p. 167–199) : série chronologique, courbe d'évolution, coefficient multiplicateur et indice (base 100) ; diagramme en bâtons, histogramme, polygone des effectifs, courbe des fréquences cumulées croissantes. Quartiles d'une série discrète : Q1 est la plus petite valeur xᵢ telle qu'au moins 25 % de l'effectif prennent des valeurs inférieures ou égales à Q1 (Q3 : même définition avec 75 %). Série continue (répartition supposée régulière dans chaque classe) : médiane et quartiles par interpolation linéaire, ou lus sur la courbe des fréquences cumulées croissantes aux ordonnées 0.5, 0.25 et 0.75. Écart interquartile Q3 − Q1, diagramme en boîte. Variance V = (1/n)(n₁x₁² + n₂x₂² + ... + nₚxₚ²) − x̄², écart type σ = √V ; pour une série continue, les xᵢ sont les centres des classes.
- La définition de la médiane d'une série discrète n'est pas redonnée dans le manuel de 2ème (elle est vue en 1ère) : elle est rappelée dans l'énoncé (« On rappelle que ... »). Les données sont choisies pour que la règle des rangs (N + 1)/2 ou N/2 et N/2 + 1, la règle « au moins 50 % » et, pour les quartiles, la règle des rangs E(N/4) + 1 et E(3N/4) + 1 donnent toutes les mêmes valeurs.
- Outils autorisés : ceux du chapitre et de la 1ère année (moyenne, médiane, mode, étendue, pourcentages) ; calculatrice autorisée. Pas de séries à deux variables, pas de distribution normale (programme de 3ème).
- Notation : x̄ la moyenne, V la variance, σ l'écart type, Me ou m la médiane, Q1 et Q3 les quartiles.
- Toutes les valeurs sont vérifiées par `check_t2_ch10.py` (calcul exact en fractions ; écarts types en flottants, arrondis).
- Niveaux (A5, décision D128) : exercice 1 = basic (gardé : série discrète, moyenne, écart type, quartiles) ; exercice 2 = devoir (gardé, réduit à l'ancienne partie A : classes, histogramme, polygone des fréquences cumulées, médiane et quartiles par interpolation, boîte ; l'ancienne partie B, série chronologique et indices, est retirée : aucun devoir lu n'en a) ; exercice 3 = hard (nouveau : deux séries comparées, maths et physique, deux diagrammes en boîte interprétés).
- Sources suivies : `docs/content/sources/2s-sc.md`, chapitre 19 ; devoirs DS2-18, DS3-08, DS3-10, DS3-12, DS3-13b, DS3-15a (identifiants de ce fichier). Tableaux en annexe à compléter, comme dans les devoirs de synthèse.

---

## Exercice 1 — Livres empruntés à la bibliothèque : série discrète

Le tableau donne le nombre de livres empruntés à la bibliothèque du lycée pendant le premier trimestre par 45 élèves de 2ème année.

    Nombre de livres xᵢ  |  0   1   2   3   4   5   6   7
    Effectif nᵢ          |  3   6   9  11   7   5   3   1

1. a) Préciser la population, le caractère étudié et sa nature.
   b) Représenter la série par un diagramme en bâtons.
   c) Donner le mode et l'étendue de la série.
2. a) Dresser le tableau des effectifs cumulés croissants et des fréquences cumulées croissantes (en %, arrondies à 0.01).
   b) On rappelle que, les N valeurs d'une série étant rangées dans l'ordre croissant, la médiane est la valeur de rang (N + 1)/2 si N est impair, et la demi-somme des valeurs de rangs N/2 et N/2 + 1 si N est pair. Déterminer la médiane Me de la série.
   c) Déterminer le premier quartile Q1, le troisième quartile Q3 et l'écart interquartile.
   d) Construire le diagramme en boîte de la série et l'interpréter.
3. a) Calculer le nombre moyen x̄ de livres empruntés par élève.
   b) Calculer la variance V et l'écart type σ de la série (σ arrondi à 0.01).
   c) Quel est le pourcentage des élèves dont le nombre de livres appartient à l'intervalle [x̄ − σ, x̄ + σ] ?
4. On apprend que 5 autres élèves de 2ème année, absents le jour de l'enquête, n'ont emprunté aucun livre pendant le trimestre. On les ajoute à la série, qui compte maintenant 50 élèves.
   a) Calculer la nouvelle moyenne.
   b) Déterminer la nouvelle médiane et les nouveaux quartiles.
   c) Lequel des deux paramètres, la moyenne ou la médiane, a été modifié par l'ajout de ces 5 élèves ? Expliquer pourquoi.

### Corrigé

**1. a)** La population est formée des 45 élèves interrogés. Le caractère étudié est le nombre de livres empruntés pendant le trimestre : c'est un caractère quantitatif discret.

**b)** Sur l'axe des abscisses, on place les valeurs 0, 1, ..., 7 ; au-dessus de chaque valeur xᵢ, on trace un bâton vertical de hauteur proportionnelle à l'effectif nᵢ (par exemple 1 cm pour 2 élèves) : 3, 6, 9, 11, 7, 5, 3 et 1. Le plus haut bâton est au-dessus de 3.

**c)** Le mode est 3 (effectif maximal 11). L'étendue est 7 − 0 = 7.

**2. a)**

    xᵢ                          |  0      1     2     3       4     5       6       7
    Effectifs cumulés           |  3      9    18    29      36    41      44      45
    Fréquences cumulées (%)     |  6.67  20    40    64.44   80    91.11   97.78   100

**b)** N = 45 est impair : la médiane est la valeur de rang (45 + 1)/2 = 23. D'après les effectifs cumulés, les valeurs de rangs 19 à 29 sont égales à 3. Donc Me = 3.
(Contrôle : 29 élèves, soit 64.44 %, ont emprunté au plus 3 livres, et 45 − 18 = 27 élèves, soit 60 %, en ont emprunté au moins 3.)

**c)** On utilise la définition du manuel.

- 25 % de 45 font 11.25. La fréquence cumulée vaut 20 % pour la valeur 1 (moins de 25 %) et 40 % pour la valeur 2 (au moins 25 %). Donc Q1 = 2.
- 75 % de 45 font 33.75. La fréquence cumulée vaut 64.44 % pour la valeur 3 (moins de 75 %) et 80 % pour la valeur 4 (au moins 75 %). Donc Q3 = 4.

Écart interquartile : Q3 − Q1 = 4 − 2 = 2.
(N/4 = 11.25 n'est pas entier : la règle des rangs E(N/4) + 1 = 12 et E(3N/4) + 1 = 34 donne les mêmes quartiles.)

**d)** Sur un axe gradué de 0 à 7 : un trait (moustache) de 0 (valeur minimale) à 2 ; un rectangle de 2 (Q1) à 4 (Q3), de largeur quelconque, coupé par un trait vertical en 3 (médiane) ; puis une moustache de 4 à 7 (valeur maximale).
Interprétation : 9 + 11 + 7 = 27 élèves, soit 60 %, ont emprunté entre 2 et 4 livres ; la moustache de droite est plus longue que celle de gauche : quelques élèves empruntent beaucoup plus de livres que les autres.

**3. a)**

    Σ nᵢxᵢ = 0 + 6 + 18 + 33 + 28 + 25 + 18 + 7 = 135          x̄ = 135 / 45 = 3

Un élève a emprunté en moyenne 3 livres.

**b)**

    Σ nᵢxᵢ² = 0 + 6 + 36 + 99 + 112 + 125 + 108 + 49 = 535
    V = 535 / 45 − 3² = 107/9 − 81/9 = 26/9 ≈ 2.889
    σ = √(26/9) ≈ 1.70

**c)** x̄ − σ ≈ 1.30 et x̄ + σ ≈ 4.70. Les valeurs de la série qui appartiennent à cet intervalle sont 2, 3 et 4, soit 9 + 11 + 7 = 27 élèves : 27 / 45 = 60 % des élèves.

**4.** La nouvelle série a pour effectifs 8, 6, 9, 11, 7, 5, 3, 1 (N = 50) ; ses effectifs cumulés croissants sont 8, 14, 23, 34, 41, 46, 49, 50.

**a)** La somme Σ nᵢxᵢ ne change pas (on ajoute des valeurs nulles) : la nouvelle moyenne est 135 / 50 = 2.7.

**b)** N = 50 est pair : la médiane est la demi-somme des valeurs de rangs 25 et 26. Les valeurs de rangs 24 à 34 sont égales à 3, donc Me = (3 + 3)/2 = 3.
25 % de 50 font 12.5 : la fréquence cumulée vaut 16 % pour 0 et 28 % pour 1, donc Q1 = 1.
75 % de 50 font 37.5 : la fréquence cumulée vaut 68 % pour 3 et 82 % pour 4, donc Q3 = 4.
(Les rangs 25 et 26 portent la même valeur, et E(N/4) + 1 = 13, E(3N/4) + 1 = 38 donnent aussi Q1 = 1 et Q3 = 4 : toutes les règles usuelles coïncident.)

**c)** La moyenne passe de 3 à 2.7 (elle baisse de 10 %), alors que la médiane reste égale à 3.
La moyenne tient compte de toutes les valeurs : ajouter des valeurs nulles la fait baisser. La médiane ne dépend que de la valeur située au milieu de la série rangée : les 5 nouveaux élèves se placent au début, et la valeur du milieu reste 3. Seul le premier quartile baisse (de 2 à 1).

---

## Exercice 2 — Durée des trajets : série continue


On a relevé la durée t (en minutes) du trajet domicile–lycée de 80 élèves d'un lycée. On suppose que, dans chaque classe, les durées sont réparties de façon régulière.

    Durée t (min)  |  [0, 10[   [10, 20[   [20, 30[   [30, 40[   [40, 50[
    Effectif       |      4         20         32         16          8

1. a) Représenter la série par un histogramme.
   b) Déterminer la classe modale.
   c) Quel est le pourcentage des élèves dont le trajet dure au moins 30 minutes ?
2. En utilisant les centres des classes, calculer la durée moyenne x̄, la variance V et l'écart type σ (σ arrondi à 0.01).
3. a) Dresser le tableau des effectifs cumulés croissants et des fréquences cumulées croissantes.
   b) Tracer le polygone des fréquences cumulées croissantes.
   c) Déterminer, par interpolation linéaire, la médiane m, le premier quartile Q1 et le troisième quartile Q3. Vérifier ces valeurs sur le graphique du b).
   d) Construire le diagramme en boîte de la série (on prendra 0 et 50 comme valeurs extrêmes).
4. Estimer le nombre d'élèves dont le trajet dure moins de 15 minutes.

### Corrigé

**1. a)** Les classes ont toutes la même amplitude 10 : on trace, au-dessus de chaque classe, un rectangle de hauteur proportionnelle à l'effectif (par exemple 1 cm pour 4 élèves) : 4, 20, 32, 16 et 8.

**b)** La classe modale est [20, 30[ (effectif maximal 32).

**c)** 16 + 8 = 24 élèves ont un trajet d'au moins 30 minutes, soit 24 / 80 = 30 %.

**2.** Les centres des classes sont 5, 15, 25, 35 et 45.

    Σ nᵢxᵢ = 4 × 5 + 20 × 15 + 32 × 25 + 16 × 35 + 8 × 45 = 20 + 300 + 800 + 560 + 360 = 2040
    x̄ = 2040 / 80 = 25.5 min

    Σ nᵢxᵢ² = 4 × 25 + 20 × 225 + 32 × 625 + 16 × 1225 + 8 × 2025
            = 100 + 4500 + 20000 + 19600 + 16200 = 60400
    V = 60400 / 80 − 25.5² = 755 − 650.25 = 104.75
    σ = √104.75 ≈ 10.23 min

**3. a)**

    Durée t (min)                 |  [0, 10[   [10, 20[   [20, 30[   [30, 40[   [40, 50[
    Effectifs cumulés croissants  |      4         24         56         72         80
    Fréquences cumulées (%)       |      5         30         70         90        100

**b)** On place les points d'abscisse la borne supérieure de chaque classe et d'ordonnée la fréquence cumulée correspondante, ainsi que le point de départ (0, 0) : (0, 0), (10, 0.05), (20, 0.30), (30, 0.70), (40, 0.90) et (50, 1). On les relie par des segments.

**c)** Médiane : la moitié de l'effectif est 40. Il y a 24 élèves avant 20 minutes et 56 avant 30 minutes, donc m ∈ [20, 30[. Par interpolation linéaire :

    (m − 20) / (30 − 20) = (40 − 24) / (56 − 24)   donc   m = 20 + 10 × 16/32 = 25 min

Premier quartile : 25 % de l'effectif est 20, entre 4 (à 10 min) et 24 (à 20 min) :

    Q1 = 10 + 10 × (20 − 4) / (24 − 4) = 10 + 10 × 16/20 = 18 min

Troisième quartile : 75 % de l'effectif est 60, entre 56 (à 30 min) et 72 (à 40 min) :

    Q3 = 30 + 10 × (60 − 56) / (72 − 56) = 30 + 10 × 4/16 = 32.5 min

Sur le polygone du b), les points d'ordonnées 0.25, 0.5 et 0.75 ont pour abscisses 18, 25 et 32.5 : on retrouve Q1, m et Q3 (l'interpolation linéaire revient à lire sur ce polygone).
Écart interquartile : 32.5 − 18 = 14.5 min.

**d)** Sur un axe gradué de 0 à 50 : une moustache de 0 à 18, un rectangle de 18 (Q1) à 32.5 (Q3) coupé par un trait vertical en 25 (médiane), puis une moustache de 32.5 à 50.
La moitié environ des élèves ont un trajet compris entre 18 et 32.5 minutes. La moyenne 25.5 est très proche de la médiane 25.

**4.** 4 élèves ont un trajet de moins de 10 minutes. Les 20 élèves de la classe [10, 20[ sont supposés répartis régulièrement : environ la moitié d'entre eux, soit 10, ont un trajet de moins de 15 minutes.
Estimation : 4 + 10 = 14 élèves, soit 17.5 % des élèves.

---

## Exercice 3 — Deux séries comparées : mathématiques et physique

Le tableau donne les notes (sur 20) obtenues par les 40 élèves d'une classe de 2ème année au devoir de synthèse de mathématiques (série X) et au devoir de synthèse de physique (série Y).

    Note              |  4   6   8   10   12   14   16   18
    Effectif (maths)  |  2   5   6    6    7    5    6    3
    Effectif (physique)| 0   1   5   12   14    6    2    0

1. a) Calculer la moyenne x̄ de la série X et la moyenne ȳ de la série Y.
   b) Calculer la variance et l'écart type de chacune des deux séries (écarts types arrondis à 0.01).
   c) Que peut-on dire des deux séries d'après ces résultats ?
2. a) Dresser, pour chaque série, le tableau des effectifs cumulés croissants.
   b) On rappelle que, N étant pair, la médiane est la demi-somme des valeurs de rangs N/2 et N/2 + 1, et que Q1 (resp. Q3) est la plus petite valeur dont l'effectif cumulé atteint au moins 25 % (resp. 75 %) de l'effectif. Déterminer la médiane, le premier quartile et le troisième quartile de chaque série, puis les écarts interquartiles.
   c) Construire, sur un même graphique, les diagrammes en boîte des deux séries (les extrémités des moustaches sont la plus petite et la plus grande note de la série).
   d) Comparer les deux séries à l'aide de ces diagrammes.
3. Un élève a obtenu 14 en mathématiques et 14 en physique. Calculer, dans chaque matière, le pourcentage des élèves qui ont une note strictement inférieure à 14. Dans quelle matière cet élève est-il le mieux placé par rapport à sa classe ?
4. Le professeur de physique décide d'ajouter 1 point à la note de chaque élève. Sans refaire tous les calculs, donner la nouvelle moyenne, le nouvel écart type, la nouvelle médiane et les nouveaux quartiles de la série des notes de physique. Justifier pour la moyenne et l'écart type.

### Corrigé

**1. a)** x̄ = (4 × 2 + 6 × 5 + 8 × 6 + 10 × 6 + 12 × 7 + 14 × 5 + 16 × 6 + 18 × 3)/40 = (8 + 30 + 48 + 60 + 84 + 70 + 96 + 54)/40 = 450/40 = 11.25.
ȳ = (6 × 1 + 8 × 5 + 10 × 12 + 12 × 14 + 14 × 6 + 16 × 2)/40 = (6 + 40 + 120 + 168 + 84 + 32)/40 = 450/40 = 11.25.

**b)** Série X : Σ nᵢxᵢ² = 32 + 180 + 384 + 600 + 1008 + 980 + 1536 + 972 = 5692.

    V(X) = 5692/40 − 11.25² = 142.3 − 126.5625 = 15.7375,   σ(X) = √15.7375 ≈ 3.97

Série Y : Σ nᵢyᵢ² = 36 + 320 + 1200 + 2016 + 1176 + 512 = 5260.

    V(Y) = 5260/40 − 11.25² = 131.5 − 126.5625 = 4.9375,   σ(Y) = √4.9375 ≈ 2.22

**c)** Les deux séries ont la même moyenne, 11.25. L'écart type de la série X est presque le double de celui de la série Y : les notes de mathématiques sont beaucoup plus dispersées autour de la moyenne que celles de physique.

**2. a)**

    Note                      |  4   6   8   10   12   14   16   18
    Effectifs cumulés (maths) |  2   7  13   19   26   31   37   40
    Effectifs cumulés (phys.) |  0   1   6   18   32   38   40   40

**b)** N = 40 : la médiane est la demi-somme des notes de rangs 20 et 21 ; Q1 est la plus petite note dont l'effectif cumulé atteint 40/4 = 10 ; Q3 est la plus petite note dont l'effectif cumulé atteint 30.

- Série X : les rangs 20 et 21 correspondent à la note 12 (19 < 20 et 26 ≥ 21), donc Me = 12. Q1 = 8 (7 < 10 ≤ 13). Q3 = 14 (26 < 30 ≤ 31). Écart interquartile : 14 − 8 = 6.
- Série Y : les rangs 20 et 21 correspondent à la note 12 (18 < 20 et 32 ≥ 21), donc Me = 12. Q1 = 10 (6 < 10 ≤ 18). Q3 = 12 (18 < 30 ≤ 32). Écart interquartile : 12 − 10 = 2.

**c)** Sur un axe gradué de 0 à 20 :

- série X : moustache de 4 à 8, boîte de 8 à 14 avec la médiane en 12, moustache de 14 à 18 ;
- série Y : moustache de 6 à 10, boîte de 10 à 12 avec la médiane en 12 (la médiane est confondue avec Q3), moustache de 12 à 16.

**d)** Les deux séries ont la même médiane (12) et la même moyenne. Mais la boîte de la série X est trois fois plus longue (écart interquartile 6 contre 2) et ses moustaches vont de 4 à 18 contre 6 à 16 : en mathématiques, les notes sont très étalées (au moins un quart des élèves a au plus 8, au moins un quart a au moins 14) ; en physique, au moins la moitié des élèves a une note comprise entre 10 et 12. La classe est plus homogène en physique.

**3.** Mathématiques : 26 élèves ont moins de 14 (effectif cumulé de la note 12), soit 26/40 = 65 %.
Physique : 32 élèves ont moins de 14, soit 32/40 = 80 %.
Avec la même note 14, l'élève dépasse 80 % de la classe en physique et seulement 65 % en mathématiques : il est mieux placé en physique.

**4.** Chaque note yᵢ devient yᵢ + 1.

- Moyenne : (Σ nᵢ(yᵢ + 1))/40 = ȳ + 40/40 = ȳ + 1 = 12.25.
- Variance : (1/40)Σ nᵢ(yᵢ + 1)² − (ȳ + 1)² = (1/40)Σ nᵢyᵢ² + 2ȳ + 1 − ȳ² − 2ȳ − 1 = (1/40)Σ nᵢyᵢ² − ȳ² = V(Y) : la variance et l'écart type ne changent pas, σ ≈ 2.22.
- L'ordre des notes ne change pas et chaque note augmente de 1 : Me = 13, Q1 = 11, Q3 = 13.
