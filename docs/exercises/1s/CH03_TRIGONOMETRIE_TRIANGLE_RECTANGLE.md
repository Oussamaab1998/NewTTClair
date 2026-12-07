# 1ère année — Chapitre 3 : Rapports trigonométriques d'un angle aigu. Relations métriques dans un triangle rectangle

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (le toit seul : la partie « échelle », une histoire absente des devoirs, a été retirée en A5) ; exercice 3 = hard (nouveau : identités, puis la chaîne jusqu'à sin 15°, cos 15° et tan 15°).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 3 ; devoirs DC3-15a, DS1-17a, DS1-19a, DS1-20a, DS1-20b, SG 414 (identifiants de ce fichier).
- Programme officiel (septembre 2005), 1ère année, p. 14, « Activités sur les mesures de grandeurs » : mesurer des longueurs ou des angles en utilisant les rapports trigonométriques dans un triangle rectangle ou le théorème de Pythagore et sa réciproque ; calculer des longueurs et des aires ; modéliser des situations réelles. P. 10, « Activités géométriques » : configurations de base dans le plan. (La liste des contenus géométriques de la p. 10 ne nomme pas les rapports trigonométriques ; ils apparaissent à la p. 14.)
- Manuel CNP, chapitre 3 (p. 37–50) : dans un triangle ABC rectangle en A, cos ABC = AB/BC, sin ABC = AC/BC, tan ABC = AC/AB ; pour tout angle aigu a, tan a = sin a / cos a et (sin a)² + (cos a)² = 1 ; si deux angles sont complémentaires, le sinus de l'un est égal au cosinus de l'autre ; valeurs pour 30°, 45° et 60° ; calculatrice en mode degré (2ndF cos pour retrouver un angle) ; relations métriques, H étant le pied de la hauteur issue de A : AB × AC = AH × BC, AB² + AC² = BC², AH² = HB × HC, AB² = BH × BC et AC² = CH × CB ; construction d'un angle aigu connaissant son sinus, son cosinus ou sa tangente. Le tableau des valeurs remarquables est en partie illisible dans la copie du manuel (les racines carrées sont perdues) : les valeurs utilisées sont rappelées dans les énoncés (« On rappelle que … »).
- Outils autorisés : ce chapitre, les chapitres 1 et 2 (angles, théorème de Thalès) et les acquis du collège (théorème de Pythagore, aires, racines carrées). Écrire un quotient sans radical au dénominateur (en multipliant par l'expression conjuguée, vu en activités numériques II) est utilisé à l'exercice 3, avec une indication. Pas de vecteurs (chapitre 4), pas de fonctions trigonométriques, pas de formule d'Al-Kashi (elle n'est qu'un exercice du manuel). Calculatrice autorisée (mode degré).
- Notation : « l'angle ABC » est l'angle de sommet B (le manuel le surmonte d'un chapeau) ; cos ABC, sin ABC et tan ABC sont le cosinus, le sinus et la tangente de l'angle aigu ABC ; les angles sont mesurés en degrés ; AB est une longueur ; ≈ introduit une valeur approchée arrondie à 0.01 près.
- Toutes les valeurs sont vérifiées par `check_ch03.py` (figures en coordonnées, calcul exact en fractions et en nombres de la forme a + b√3 et a + b√2 + c√3 + d√6 ; les valeurs données par la calculatrice sont contrôlées en flottants, et chaque figure est aussi reconstruite à partir des angles donnés).

---

## Exercice 1 — Cosinus, sinus, tangente et relations métriques

ABC est un triangle rectangle en A et H est le pied de la hauteur issue de A (H est sur le segment [BC]). On donne AB = 9 cm et BH = 5.4 cm.

1. a) Écrire cos ABC de deux façons : en utilisant le triangle ABH, puis le triangle ABC.
   b) En déduire que BC = 15 cm, puis calculer AC.
2. a) Calculer HC, puis AH en utilisant la relation AB × AC = AH × BC.
   b) Vérifier que AH² = HB × HC.
3. a) Calculer cos ABC, sin ABC et tan ABC. Vérifier que (sin ABC)² + (cos ABC)² = 1 et que tan ABC = sin ABC / cos ABC.
   b) À l'aide de la calculatrice, donner une valeur approchée à 0.01 près de l'angle ABC. En déduire une valeur approchée de l'angle ACB.
   c) Sans calculatrice, donner sin ACB et cos ACB.
4. Expliquer comment construire, avec une règle graduée et une équerre, un angle aigu dont la tangente est égale à 0.75. Quels angles de la figure ont cette tangente ?
5. Soit D le point du segment [AC] tel que l'angle ABD mesure 30°. On rappelle que cos 30° = √3/2 et tan 30° = √3/3.
   a) Calculer les valeurs exactes de AD et de BD, puis leurs valeurs approchées à 0.01 près.
   b) Calculer la valeur exacte de l'aire du triangle BDC, puis une valeur approchée à 0.01 près.
   c) Donner une valeur approchée à 0.01 près de l'angle DBC.

### Corrigé

**1. a)** Le triangle ABH est rectangle en H et, comme H ∈ [BC], l'angle ABH est l'angle ABC. Dans ABH, le côté adjacent à l'angle B est BH et l'hypoténuse est AB :

    cos ABC = BH/AB

Dans le triangle ABC rectangle en A, l'hypoténuse est BC :

    cos ABC = AB/BC

**b)** On en déduit BH/AB = AB/BC, donc BC = AB²/BH = 81/5.4 = 15 cm. (C'est la relation AB² = BH × BC.)
D'après le théorème de Pythagore dans ABC : AC² = BC² − AB² = 225 − 81 = 144, donc AC = 12 cm.

**2. a)** H est sur [BC] : HC = BC − BH = 15 − 5.4 = 9.6 cm.
AB × AC = AH × BC donne AH = (9 × 12)/15 = 108/15 = 7.2 cm.

**b)** AH² = 7.2² = 51.84 et HB × HC = 5.4 × 9.6 = 51.84 : on a bien AH² = HB × HC.
(Contrôle dans le triangle ABH rectangle en H : AB² − BH² = 81 − 29.16 = 51.84.)

**3. a)**

    cos ABC = AB/BC = 9/15 = 0.6     sin ABC = AC/BC = 12/15 = 0.8     tan ABC = AC/AB = 12/9 = 4/3

(sin ABC)² + (cos ABC)² = 0.64 + 0.36 = 1, et sin ABC / cos ABC = 0.8/0.6 = 8/6 = 4/3 = tan ABC.

**b)** En mode degré, on tape 2ndF cos 0.6 et la calculatrice affiche 53.1301… : l'angle ABC mesure environ 53.13°.
Le triangle ABC est rectangle en A, donc les angles ABC et ACB sont complémentaires : l'angle ACB mesure environ 90° − 53.13° = 36.87°.

**c)** Les angles ABC et ACB sont complémentaires, donc le sinus de l'un est égal au cosinus de l'autre :

    sin ACB = cos ABC = 0.6     cos ACB = sin ABC = 0.8

(On le vérifie directement : sin ACB = AB/BC = 9/15 et cos ACB = AC/BC = 12/15.)

**4.** On écrit 0.75 = 3/4. On trace un segment [IJ] de longueur 4 cm ; avec l'équerre, on trace la perpendiculaire à (IJ) en J, et on y place le point K tel que JK = 3 cm.
Le triangle IJK est rectangle en J, donc tan JIK = JK/IJ = 3/4 = 0.75 : l'angle JIK convient.
Dans la figure de l'exercice, tan ACB = AB/AC = 9/12 = 0.75 : l'angle ACB (environ 36.87°) a cette tangente.
Dans le triangle ABH rectangle en H, tan BAH = BH/AH = 5.4/7.2 = 0.75 : l'angle BAH (égal à l'angle ACB, car tous deux sont complémentaires de l'angle ABC) a aussi cette tangente.
Ce sont les deux seuls angles de la figure dont la tangente vaut 0.75.

**5. a)** D est sur [AC], donc le triangle ABD est rectangle en A.

- tan ABD = AD/AB, donc AD = 9 × tan 30° = 9 × √3/3 = 3√3 ≈ 5.20 cm.
- cos ABD = AB/BD, donc BD = 9 / (√3/2) = 18/√3 = 6√3 ≈ 10.39 cm.

Contrôle (Pythagore) : AB² + AD² = 81 + 27 = 108 = (6√3)². On a bien 3√3 < 12, donc D est sur le segment [AC].

**b)** DC = AC − AD = 12 − 3√3. La droite (BA) est perpendiculaire à (AC), qui porte [DC] : BA est la hauteur du triangle BDC relative au côté [DC]. Donc

    aire(BDC) = (1/2) × DC × AB = (1/2) × (12 − 3√3) × 9 = 54 − (27/2)√3 ≈ 30.62 cm²

Contrôle : aire(ABC) − aire(ABD) = 54 − (1/2) × 9 × 3√3 = 54 − 13.5√3.

**c)** D est sur [AC], donc la demi-droite [BD) est à l'intérieur de l'angle ABC :

    angle DBC = angle ABC − angle ABD ≈ 53.13° − 30° = 23.13°

---

## Exercice 2 — Le toit d'une maison (triangle 30°–60°)

La coupe verticale du toit d'une maison est un triangle ABC : la poutre horizontale [BC] mesure 8 m, et les deux pans du toit [AB] et [AC] font avec la poutre des angles ABC = 30° et ACB = 60°. Un poteau vertical [AH] soutient le faîte A ; son pied H est sur la poutre [BC] et (AH) ⟂ (BC).
On rappelle que sin 30° = 1/2, cos 30° = √3/2, sin 60° = √3/2 et cos 60° = 1/2.

1. a) Montrer que le triangle ABC est rectangle en A.
   b) Calculer les longueurs exactes AB et AC des deux pans du toit. Donner une valeur approchée de AB à 0.01 près.
2. a) Calculer la hauteur AH du poteau de deux façons : avec sin ACB, puis avec la relation AB × AC = AH × BC. En donner une valeur approchée à 0.01 près.
   b) Calculer BH et CH à l'aide des relations AB² = BH × BC et AC² = CH × CB. Vérifier que AH² = HB × HC.
3. a) Calculer les angles BAH et HAC.
   b) Calculer cos BAH dans le triangle ABH et sin HAC dans le triangle AHC. Retrouver ainsi cos 60° et sin 30°.
4. La maison a une profondeur de 10 m : le pan [AB] du toit est un rectangle de longueur 10 m et de largeur AB. On veut le couvrir de panneaux solaires. Calculer l'aire de ce pan (valeur exacte, puis valeur approchée à 0.01 près).

### Corrigé

**1. a)** La somme des angles du triangle ABC vaut 180°, donc l'angle BAC mesure 180° − 30° − 60° = 90° : ABC est rectangle en A.

**b)** Dans le triangle ABC rectangle en A, l'hypoténuse est [BC] :

- cos ABC = AB/BC, donc AB = 8 × cos 30° = 8 × √3/2 = 4√3 ≈ 6.93 m ;
- cos ACB = AC/BC, donc AC = 8 × cos 60° = 8 × 1/2 = 4 m.

Contrôle (Pythagore) : AB² + AC² = 48 + 16 = 64 = BC².

**2. a)** Le triangle AHC est rectangle en H et l'angle ACH est l'angle ACB : sin ACB = AH/AC, donc AH = 4 × sin 60° = 4 × √3/2 = 2√3.
Avec la relation métrique : AH = (AB × AC)/BC = (4√3 × 4)/8 = 2√3. On trouve AH = 2√3 ≈ 3.46 m.

**b)** AB² = BH × BC donne BH = 48/8 = 6 m, et AC² = CH × CB donne CH = 16/8 = 2 m. (Contrôle : BH + HC = 8 = BC.)
AH² = (2√3)² = 12 et HB × HC = 6 × 2 = 12 : on a bien AH² = HB × HC.

**3. a)** Le triangle ABH est rectangle en H, donc les angles BAH et ABH sont complémentaires : l'angle BAH mesure 90° − 30° = 60°.
H est entre B et C, donc [AH) est à l'intérieur de l'angle BAC : l'angle HAC mesure 90° − 60° = 30°.

**b)** Le triangle ABH est rectangle en H ; pour l'angle BAH, le côté adjacent est AH et l'hypoténuse est AB :

    cos BAH = AH/AB = 2√3 / (4√3) = 1/2

Comme l'angle BAH mesure 60°, on retrouve cos 60° = 1/2.
Le triangle AHC est rectangle en H ; pour l'angle HAC, le côté opposé est HC et l'hypoténuse est AC :

    sin HAC = HC/AC = 2/4 = 1/2

Comme l'angle HAC mesure 30°, on retrouve sin 30° = 1/2.

**4.** Aire du pan [AB] : AB × 10 = 4√3 × 10 = 40√3 ≈ 69.28 m².

---

## Exercice 3 — Identités, puis valeurs exactes de cos 15°, sin 15° et tan 15°

On rappelle que sin 30° = 1/2, cos 30° = √3/2 et tan 30° = √3/3.

### Partie A

Dans cette partie, x désigne un angle aigu.

1. Montrer que 1 + (tan x)² = 1/(cos x)².
2. Montrer que (sin x + cos x)² + (sin x − cos x)² = 2.
3. On donne cos x = 2√2/3. Calculer sin x et tan x, puis vérifier la relation du 1. pour cet angle.

### Partie B

ABC est un triangle rectangle en A tel que AC = 2 cm et l'angle ABC mesure 30°.

4. Calculer BC et AB (valeurs exactes).
5. Soit D le point de la demi-droite [AB) tel que B ∈ [AD] et BD = BC.
   a) Calculer l'angle DBC, puis montrer que l'angle BDC mesure 15°.
   b) Calculer AD. En déduire que tan 15° = 2 − √3. (On pourra multiplier le numérateur et le dénominateur par 2 − √3.)
   c) Montrer que CD² = 32 + 16√3. Développer (√6 + √2)², puis en déduire que CD = 2(√6 + √2).
   d) En déduire que sin 15° = (√6 − √2)/4 et cos 15° = (√6 + √2)/4. (On pourra multiplier le numérateur et le dénominateur par √6 − √2.)
6. a) Vérifier la relation du 1. pour x = 15°.
   b) En déduire sin 75° et cos 75°.
   c) Donner des valeurs approchées à 0.01 près de sin 15° et de tan 15°, et les contrôler à la calculatrice.

### Corrigé

**1.** tan x = sin x / cos x, donc

    1 + (tan x)² = 1 + (sin x)²/(cos x)² = ((cos x)² + (sin x)²)/(cos x)² = 1/(cos x)²

car (sin x)² + (cos x)² = 1.

**2.** On développe avec les identités remarquables :

    (sin x + cos x)² + (sin x − cos x)² = (sin x)² + 2 sin x cos x + (cos x)² + (sin x)² − 2 sin x cos x + (cos x)²
                                        = 2((sin x)² + (cos x)²) = 2

**3.** (sin x)² = 1 − (cos x)² = 1 − 8/9 = 1/9. L'angle x est aigu, donc sin x > 0 : sin x = 1/3.

    tan x = sin x / cos x = (1/3) / (2√2/3) = 1/(2√2) = √2/4

Vérification : 1 + (tan x)² = 1 + 2/16 = 9/8, et 1/(cos x)² = 1/(8/9) = 9/8.

**4.** Dans le triangle ABC rectangle en A, sin ABC = AC/BC, donc BC = AC / sin 30° = 2 / (1/2) = 4 cm.
tan ABC = AC/AB, donc AB = AC / tan 30° = 2 / (√3/3) = 6/√3 = 2√3 cm. (Contrôle par Pythagore : AB² = 16 − 4 = 12.)

**5. a)** Les points A, B et D sont alignés et B est entre A et D : les angles ABC et CBD sont supplémentaires. L'angle DBC mesure 180° − 30° = 150°.
BD = BC : le triangle BCD est isocèle en B, ses angles à la base sont égaux. L'angle BDC mesure (180° − 150°)/2 = 15°.

**b)** AD = AB + BD = 2√3 + 4 cm.
D est sur la droite (AB) et (AC) ⟂ (AB) : le triangle ADC est rectangle en A. Son angle ADC est l'angle BDC (B ∈ [DA]), il mesure 15°. Donc

    tan 15° = AC/AD = 2/(4 + 2√3) = 1/(2 + √3) = (2 − √3)/((2 + √3)(2 − √3)) = (2 − √3)/(4 − 3) = 2 − √3

**c)** D'après le théorème de Pythagore dans le triangle ADC rectangle en A :

    CD² = AC² + AD² = 4 + (4 + 2√3)² = 4 + 16 + 16√3 + 12 = 32 + 16√3

D'autre part (√6 + √2)² = 6 + 2√12 + 2 = 8 + 4√3, donc (2(√6 + √2))² = 4(8 + 4√3) = 32 + 16√3 = CD².
CD et 2(√6 + √2) sont positifs et ont le même carré : CD = 2(√6 + √2) cm.

**d)** Dans le triangle ADC rectangle en A :

    sin 15° = AC/CD = 2/(2(√6 + √2)) = 1/(√6 + √2) = (√6 − √2)/((√6)² − (√2)²) = (√6 − √2)/4

    cos 15° = AD/CD = (4 + 2√3)/(2(√6 + √2)) = (2 + √3)(√6 − √2)/4 = (2√6 − 2√2 + 3√2 − √6)/4 = (√6 + √2)/4

(on a utilisé √3 × √6 = √18 = 3√2 et √3 × √2 = √6).

**6. a)** 1 + (tan 15°)² = 1 + (2 − √3)² = 1 + 4 − 4√3 + 3 = 8 − 4√3.
(cos 15°)² = (8 + 4√3)/16 = (2 + √3)/4, donc 1/(cos 15°)² = 4/(2 + √3) = 4(2 − √3)/((2 + √3)(2 − √3)) = 8 − 4√3. La relation est vérifiée.

**b)** Les angles de 75° et de 15° sont complémentaires (75° + 15° = 90°) : le sinus de l'un est le cosinus de l'autre.

    sin 75° = cos 15° = (√6 + √2)/4      cos 75° = sin 15° = (√6 − √2)/4

**c)** sin 15° = (√6 − √2)/4 ≈ 0.26 et tan 15° = 2 − √3 ≈ 0.27. La calculatrice (mode degré) donne sin 15° ≈ 0.2588 et tan 15° ≈ 0.2679 : mêmes arrondis.
