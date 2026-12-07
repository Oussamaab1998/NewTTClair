# 3ème Sc. exp. — Tome 2, Chapitre 9 : Statistiques

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2006, p. 22 : séries statistiques à un caractère (paramètres de position et de dispersion) ; séries statistiques à deux caractères : tableau à deux entrées, distributions marginales, fréquences marginales, paramètres de position et de dispersion des distributions marginales, nuage de points, point moyen.
- Manuel CNP (tome 2, p. 158–174) : médiane et quartiles définis par les rangs des valeurs rangées dans l'ordre croissant, écart interquartile, diagramme en boîte ; moyenne, variance V = (1/N) Σ nᵢxᵢ² − x̄², écart-type σ = √V ; effet d'une transformation y = ax + b ; distribution normale (environ 68 %, 95 % et 99 % des valeurs dans [x̄ − σ, x̄ + σ], [x̄ − 2σ, x̄ + 2σ], [x̄ − 3σ, x̄ + 3σ]) ; écart à la moyenne en unités d'écart-type ; écart-type relatif σ / x̄ ; ajustement affine par la droite (G₁G₂) des points moyens de deux parties du nuage.
- Toutes les valeurs sont vérifiées par `check_t2_ch09.py` (calcul exact en fractions ; écarts-types en flottants, arrondis).
- Outils autorisés : ceux du chapitre ; calculatrice autorisée. Pas de covariance ni de droite des moindres carrés (hors programme de 3ème).
- Niveaux (A5, D128) : Exercice 1 « basic », Exercice 2 « devoir », Exercice 3 « hard ». Les devoirs réels de 3ème Sc. exp. ne posent que des séries à deux caractères (nuage, point moyen, G₁ et G₂, estimation) : l'ancien Exercice 1 (une seule variable : quartiles, diagramme en boîte, distribution normale) a été remplacé le 2026-12-07 ; seul l'Exercice 1 garde une question à un caractère (moyenne et écart-type). L'Exercice 2 a perdu ses questions de quartiles et d'écart-type relatif.
- Chapitres (A4, SHARING T19) : les Exercices 1 et 3 servent aussi en 3ème Sc. techniques (`3s-st.statistiques`) ; la Partie B seule de l'Exercice 2 sert aussi en 3ème Sc. techniques et en 3ème Maths (`3s-m.statistiques`, chapitre estompé : 1 exercice). La Partie A (tableau à deux entrées, distributions marginales) est pour la Sc. exp. seulement : les sources ST et Maths n'ont que des séries de couples (xᵢ, yᵢ) (A6, 2026-12-07).
- Sources suivies (`docs/content/sources/`) : 3s-se « sta » (nuage, G, deux groupes G₁ G₂, droite, estimation ; un tableau sur dix ans), 3s-st SS (moyenne et σ d'une série ; G et une droite ; droite de Mayer et date où un seuil est atteint), 3s-m « sta » (sources anciennes : nuage, G, G₁ G₂).

---

## Exercice 1 — La croissance d'une plante

Un élève a mesuré chaque semaine la hauteur d'une plante. Le tableau donne la hauteur y (en cm) à la fin de la semaine numéro x.

    x (semaine)   |  1    2    3    4    5    6
    y (cm)        | 14   17   23   26   29   35

1. Représenter le nuage de points de la série (x, y) dans un repère orthogonal (1 cm pour une semaine en abscisses ; 1 cm pour 5 cm de hauteur en ordonnées).
2. Calculer la moyenne x̄ et l'écart-type σₓ de la série x (σₓ arrondi à 0.01).
3. Calculer les coordonnées du point moyen G du nuage.
4. On admet que la droite D d'équation y = 4x + b, qui passe par G, est un bon ajustement du nuage.
   a) Déterminer b.
   b) Estimer la hauteur de la plante à la fin de la 8ème semaine.
   c) Selon cet ajustement, à la fin de quelle semaine la plante atteindra-t-elle 50 cm ?

### Corrigé

**1.** On place les six points M₁(1, 14), M₂(2, 17), M₃(3, 23), M₄(4, 26), M₅(5, 29), M₆(6, 35). Ils sont presque alignés sur une droite « montante » : la plante grandit régulièrement.

**2.** x̄ = (1 + 2 + 3 + 4 + 5 + 6) / 6 = 21 / 6 = 3.5.
V = (1² + 2² + 3² + 4² + 5² + 6²) / 6 − x̄² = 91 / 6 − 12.25 = 35/12 ≈ 2.917.
σₓ = √V ≈ 1.71.

**3.** ȳ = (14 + 17 + 23 + 26 + 29 + 35) / 6 = 144 / 6 = 24. Donc G(3.5, 24).

**4. a)** G ∈ D : 24 = 4 × 3.5 + b = 14 + b, donc b = 10. D : y = 4x + 10.

**b)** Pour x = 8 : y = 4 × 8 + 10 = 42. Estimation : environ 42 cm.

**c)** 4x + 10 = 50 ⟺ x = 10. Selon cet ajustement, la plante atteindra 50 cm à la fin de la 10ème semaine.

---

## Exercice 2 — Sport et endurance : séries à deux caractères

### Partie A (Sc. exp. seulement)

On a interrogé les 50 élèves de 3ème année d'un lycée. Pour chaque élève, on a relevé X, le nombre d'heures de sport pratiquées par semaine en dehors des cours, et Y, le palier atteint à un test d'endurance (course navette). Le tableau donne les effectifs.

    Y \ X  |  0    2    4    6
    3      |  5    3    1    0
    5      |  3    7    4    1
    7      |  1    4    7    3
    9      |  0    1    4    6

(Par exemple, 7 élèves pratiquent 4 heures de sport par semaine et ont atteint le palier 7.)

1. a) Donner la distribution marginale de X et celle de Y (effectifs et fréquences marginales en %).
   b) Combien d'élèves pratiquent au moins 4 heures de sport par semaine ? Combien atteignent au moins le palier 7 ?
2. Calculer la moyenne et l'écart-type de chacune des deux distributions marginales (écarts-types arrondis à 0.01).
3. a) Le nuage de points de (X, Y) est formé des points M(x, y) du tableau, chacun étant affecté de son effectif. Déterminer les coordonnées du point moyen G.
   b) Quel pourcentage des 50 élèves pratique au moins 4 heures de sport et atteint au moins le palier 7 ? Quel pourcentage pratique au plus 2 heures et atteint au moins le palier 7 ? Commenter.

### Partie B (Sc. exp. ; seule, elle sert aussi en Sc. techniques et en Maths)

L'entraîneur du club d'athlétisme du lycée a relevé, pour 8 élèves du club, le nombre x d'heures d'entraînement par semaine et la distance y (en mètres) parcourue en 12 minutes (test de Cooper).

    Élève   |  1     2     3     4     5     6     7     8
    x (h)   |  5     2     7     1     3     8     2     6
    y (m)   | 2400  2000  2600  1850  2150  2740  2100  2520

1. Représenter le nuage de points de la série (x, y) dans un repère orthogonal (en abscisses 1 cm pour 1 h ; en ordonnées 1 cm pour 100 m, en commençant à 1800 m). Calculer les coordonnées du point moyen G.
2. On range les élèves suivant les valeurs croissantes de x et on partage le nuage en deux parties de 4 points : les 4 points d'abscisses les plus petites, puis les 4 autres.
   a) Calculer les coordonnées des points moyens G₁ et G₂ de ces deux parties.
   b) Déterminer une équation de la droite (G₁G₂) et vérifier qu'elle passe par G.
3. On prend la droite (G₁G₂) comme ajustement affine du nuage.
   a) Estimer la distance parcourue par un élève qui s'entraîne 4.5 heures par semaine.
   b) Selon cet ajustement, combien d'heures d'entraînement par semaine faudrait-il pour parcourir 2500 m ?

### Corrigé — Partie A

**1. a)** La distribution marginale de X s'obtient en additionnant chaque colonne, celle de Y en additionnant chaque ligne.

    xᵢ               |  0    2    4    6   | total
    effectif         |  9   15   16   10   |  50
    fréquence (%)    | 18   30   32   20   | 100

    yᵢ               |  3    5    7    9   | total
    effectif         |  9   15   15   11   |  50
    fréquence (%)    | 18   30   30   22   | 100

**b)** Au moins 4 heures : 16 + 10 = 26 élèves. Au moins le palier 7 : 15 + 11 = 26 élèves.

**2.** Distribution de X :

    Σ nᵢxᵢ = 0 + 30 + 64 + 60 = 154            x̄ = 154 / 50 = 3.08
    Σ nᵢxᵢ² = 0 + 60 + 256 + 360 = 676          V(X) = 676 / 50 − 3.08² = 13.52 − 9.4864 = 4.0336
    σ_X = √4.0336 ≈ 2.01

Distribution de Y :

    Σ nᵢyᵢ = 27 + 75 + 105 + 99 = 306           ȳ = 306 / 50 = 6.12
    Σ nᵢyᵢ² = 81 + 375 + 735 + 891 = 2082       V(Y) = 2082 / 50 − 6.12² = 41.64 − 37.4544 = 4.1856
    σ_Y = √4.1856 ≈ 2.05

**3. a)** Le point moyen a pour coordonnées les moyennes des distributions marginales : G(3.08, 6.12).
(On obtient la même chose en faisant la moyenne des 50 couples du tableau.)

**b)** Au moins 4 heures et au moins le palier 7 : 7 + 3 + 4 + 6 = 20 élèves, soit 40 %.
Au plus 2 heures et au moins le palier 7 : 1 + 4 + 0 + 1 = 6 élèves, soit 12 %.
Commentaire : sur les 26 élèves qui atteignent au moins le palier 7, 20 pratiquent au moins 4 heures de sport. Les grands effectifs sont situés près de la diagonale du tableau : dans ce lycée, plus de sport va de pair avec une meilleure endurance. (Ce tableau ne prouve pas à lui seul une relation de cause à effet.)

### Corrigé — Partie B

**1.** Le nuage est formé des 8 points M₁(5, 2400), M₂(2, 2000), M₃(7, 2600), M₄(1, 1850), M₅(3, 2150), M₆(8, 2740), M₇(2, 2100), M₈(6, 2520). Les points sont presque alignés le long d'une droite « montante » : plus d'entraînement va de pair avec une plus grande distance.

    x̄ = (5 + 2 + 7 + 1 + 3 + 8 + 2 + 6) / 8 = 34 / 8 = 4.25
    ȳ = (2400 + 2000 + 2600 + 1850 + 2150 + 2740 + 2100 + 2520) / 8 = 18360 / 8 = 2295

G(4.25, 2295).

**2. a)** Rangés suivant x croissant : (1, 1850), (2, 2000), (2, 2100), (3, 2150) pour la première partie et (5, 2400), (6, 2520), (7, 2600), (8, 2740) pour la seconde.

    G₁ : x = (1 + 2 + 2 + 3) / 4 = 2        y = (1850 + 2000 + 2100 + 2150) / 4 = 8100 / 4 = 2025
    G₂ : x = (5 + 6 + 7 + 8) / 4 = 6.5      y = (2400 + 2520 + 2600 + 2740) / 4 = 10260 / 4 = 2565

G₁(2, 2025) et G₂(6.5, 2565).

**b)** Coefficient directeur : (2565 − 2025) / (6.5 − 2) = 540 / 4.5 = 120.
La droite a une équation de la forme y = 120x + p, avec 2025 = 120 × 2 + p, donc p = 1785.

    (G₁G₂) : y = 120x + 1785

Pour x = 4.25 : 120 × 4.25 + 1785 = 510 + 1785 = 2295 = ȳ. Donc G appartient à (G₁G₂). (Les deux parties ayant le même effectif, G est même le milieu de [G₁G₂].)

**3. a)** Pour x = 4.5 : y = 120 × 4.5 + 1785 = 540 + 1785 = 2325. Estimation : environ 2325 m.

**b)** 120x + 1785 = 2500 ⟺ x = 715 / 120 ≈ 5.96. Il faudrait environ 6 heures d'entraînement par semaine.
(Ces estimations restent dans le domaine observé, de 1 h à 8 h ; loin de ce domaine, l'ajustement affine n'a plus de sens.)

---

## Exercice 3 — Consommation d'eau d'une commune : droite de Mayer et seuil

Le tableau donne la consommation annuelle d'eau y (en milliers de m³) d'une commune de 2015 à 2024. On note x le rang de l'année (x = 1 pour 2015, …, x = 10 pour 2024).

    Année   | 2015  2016  2017  2018  2019  2020  2021  2022  2023  2024
    x       |   1     2     3     4     5     6     7     8     9    10
    y       |  52    55    57    61    62    66    69    70    74    77

1. a) Représenter le nuage de points de la série (x, y) (1 cm pour une année ; 1 cm pour 5 milliers de m³, en commençant à 50).
   b) Calculer les coordonnées du point moyen G du nuage.
2. On partage le nuage en deux parties : les points d'abscisses 1 à 5, puis les points d'abscisses 6 à 10.
   a) Calculer les coordonnées des points moyens G₁ et G₂ de ces deux parties.
   b) Montrer qu'une équation de la droite (G₁G₂) est y = 2.76x + 49.12, puis vérifier que G appartient à (G₁G₂).
   c) Interpréter le coefficient 2.76 dans le contexte.
3. Pour chaque année, on appelle écart le nombre e = y − (2.76x + 49.12).
   a) Calculer les écarts des cinq premières années et vérifier que leur somme est nulle.
   b) Expliquer, sans calcul, pourquoi la somme des écarts des cinq dernières années est aussi nulle.
   c) Quelle est l'année où la consommation observée est la plus éloignée de la droite ?
4. On prend (G₁G₂) comme ajustement affine du nuage.
   a) Estimer la consommation de la commune en 2026.
   b) Les réserves de la commune permettent de fournir au plus 90 milliers de m³ par an. Si la tendance se poursuit, à partir de quelle année la consommation dépassera-t-elle ce seuil ?

### Corrigé

**1. a)** On place les dix points (1, 52), (2, 55), …, (10, 77). Ils sont presque alignés : la consommation augmente régulièrement.

**b)** x̄ = (1 + 2 + … + 10) / 10 = 55 / 10 = 5.5.
ȳ = (52 + 55 + 57 + 61 + 62 + 66 + 69 + 70 + 74 + 77) / 10 = 643 / 10 = 64.3.
G(5.5, 64.3).

**2. a)** G₁ : x = (1 + 2 + 3 + 4 + 5) / 5 = 3 et y = (52 + 55 + 57 + 61 + 62) / 5 = 287 / 5 = 57.4, donc G₁(3, 57.4).
G₂ : x = (6 + 7 + 8 + 9 + 10) / 5 = 8 et y = (66 + 69 + 70 + 74 + 77) / 5 = 356 / 5 = 71.2, donc G₂(8, 71.2).

**b)** Coefficient directeur de (G₁G₂) : (71.2 − 57.4) / (8 − 3) = 13.8 / 5 = 2.76.
Une équation est y = 2.76x + p avec 57.4 = 2.76 × 3 + p = 8.28 + p, donc p = 49.12 : (G₁G₂) : y = 2.76x + 49.12.
Pour x = 5.5 : 2.76 × 5.5 + 49.12 = 15.18 + 49.12 = 64.3 = ȳ, donc G ∈ (G₁G₂).

**c)** Quand x augmente de 1, y augmente de 2.76 : selon cet ajustement, la consommation augmente d'environ 2.76 milliers de m³ (2760 m³) chaque année.

**3. a)**

    x               |   1       2       3       4       5
    2.76x + 49.12   | 51.88   54.64   57.40   60.16   62.92
    y               |  52      55      57      61      62
    e               |  0.12    0.36   −0.40    0.84   −0.92

Somme : 0.12 + 0.36 − 0.40 + 0.84 − 0.92 = 0.

**b)** La somme des cinq écarts est Σy − 2.76 Σx − 5 × 49.12 = 5 × (ȳ₁ − 2.76 x̄₁ − 49.12), où (x̄₁, ȳ₁) sont les coordonnées du point moyen de la partie. Pour la deuxième partie, ce point moyen est G₂, qui appartient à la droite : ȳ₂ − 2.76 x̄₂ − 49.12 = 0. Donc la somme des écarts des cinq dernières années est nulle (c'est la même raison qu'en a), avec G₁).

**c)** Écarts des cinq dernières années (x = 6 à 10) : 0.32 ; 0.56 ; −1.20 ; 0.04 ; 0.28 (leur somme est bien nulle).
Le plus grand écart en valeur absolue est 1.20, pour x = 8 : c'est l'année 2022 (consommation plus faible que la tendance).

**4. a)** 2026 correspond à x = 12 : y = 2.76 × 12 + 49.12 = 33.12 + 49.12 = 82.24. Estimation : environ 82.24 milliers de m³.

**b)** 2.76x + 49.12 > 90 ⟺ 2.76x > 40.88 ⟺ x > 40.88 / 2.76 ≈ 14.81.
Le premier rang entier qui convient est x = 15, c'est-à-dire l'année 2014 + 15 = 2029. Si la tendance se poursuit, la consommation dépassera 90 milliers de m³ à partir de 2029.
(Pour x = 14, en 2028 : 2.76 × 14 + 49.12 = 87.76 ≤ 90 ; pour x = 15 : 90.52 > 90.)
