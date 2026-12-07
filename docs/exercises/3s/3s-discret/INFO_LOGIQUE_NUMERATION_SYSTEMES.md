# 3ème Sc. de l'informatique — Logique, systèmes de numération, systèmes linéaires

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (A4, D128, chapitres propres à la section Sc. de l'informatique) : `3s-si.logique` (estompé : 1 exercice, Exercice 1), `3s-si.systemes-de-numeration` (estompé : 1 exercice, Exercice 2), `3s-si.systemes-lineaires` (Exercices 3, 4, 5).
- Programme 2006 : 3ème Sc. de l'informatique p. 28–34 (logique : propositions, tables de vérité, négation, contraposée ; systèmes de numération : bases 2, 8, 16 ; systèmes linéaires : 2×2 à 3×3, substitution, déterminants, pivot de Gauss).
- Sources suivies (`docs/content/sources/3s-si.md`) : LO (négation d'une phrase, compléter avec ⇒, ⇐, ⇔ et un contre-exemple ; tables de vérité et contraposée d'après le manuel), NU (aucun devoir ; le manuel : conversions binaire, octal, hexadécimal, addition dans une base, trouver une base), SL (nombre de solutions, « méthode des déterminants », « méthode du pivot de Gauss », « matrice complète », système à paramètre, problème de fabrication 3×3, système « déduit » par un changement d'inconnues).
- Notation : x₂ ou « (…)₂ » pour l'écriture en base 2, (…)₁₆ en base 16 ; A, B, C, D, E, F pour 10 à 15. Pour un système 2×2 { ax + by = c ; a′x + b′y = c′ }, D = ab′ − a′b, Dₓ = cb′ − c′b, D_y = ac′ − a′c.
- Niveaux : Exercice 1 « devoir », Exercice 2 « devoir », Exercice 3 « basic », Exercice 4 « devoir », Exercice 5 « hard ».
- Toutes les valeurs sont vérifiées par `check_info_logique_numeration_systemes.py`.

---

## Exercice 1 — Négations, implications, contraposée

1. Écrire la négation de chacune des propositions suivantes, puis dire laquelle, de la proposition ou de sa négation, est vraie.
   P₁ : « Tous les élèves de la classe ont un ordinateur. » (On sait qu'un élève de la classe n'en a pas.)
   P₂ : « Il existe un réel x tel que x² + 1 = 0. »
2. Dans chaque cas, x désigne un réel. Compléter par ⇒, ⇐ ou ⇔ et justifier ; lorsque ce n'est pas ⇔, donner un contre-exemple pour l'implication fausse.
   a) x² = 9 … x = 3
   b) x(x − 2) = 0 … (x = 0 ou x = 2)
   c) x > 3 … x² > 9
   d) |x| < 1 … x² < 1
3. Soient p et q deux propositions.
   a) Dresser la table de vérité de p ⇒ q, de (non q) ⇒ (non p) et de (non p) ou q.
   b) Que peut-on en conclure ?
4. Soit n un entier naturel. En utilisant la contraposée, montrer que si n² est pair, alors n est pair.

### Corrigé

**1.** Non P₁ : « Au moins un élève de la classe n'a pas d'ordinateur. » Comme un élève n'en a pas, non P₁ est vraie (et P₁ est fausse).
Non P₂ : « Pour tout réel x, x² + 1 ≠ 0. » Pour tout réel x, x² ≥ 0, donc x² + 1 ≥ 1 > 0 : non P₂ est vraie (P₂ est fausse).

**2. a)** x = 3 ⇒ x² = 9, mais x² = 9 n'entraîne pas x = 3 : pour x = −3, x² = 9 et x ≠ 3. On écrit : x² = 9 ⇐ x = 3.

**b)** Un produit est nul si et seulement si l'un de ses facteurs est nul : x(x − 2) = 0 ⇔ (x = 0 ou x = 2).

**c)** Si x > 3, alors x > 0 et, la fonction carré étant croissante sur [0, +∞[, x² > 9 : x > 3 ⇒ x² > 9.
La réciproque est fausse : pour x = −4, x² = 16 > 9 mais x < 3.

**d)** |x| < 1 ⇔ |x|² < 1 (car |x| ≥ 0 et la fonction carré est strictement croissante sur [0, +∞[) ⇔ x² < 1. Donc |x| < 1 ⇔ x² < 1.

**3. a)** (V : vrai ; F : faux.)

    p | q | p ⇒ q | non q | non p | (non q) ⇒ (non p) | (non p) ou q
    V | V |   V   |   F   |   F   |         V         |      V
    V | F |   F   |   V   |   F   |         F         |      F
    F | V |   V   |   F   |   V   |         V         |      V
    F | F |   V   |   V   |   V   |         V         |      V

**b)** Les trois colonnes sont identiques : p ⇒ q, sa contraposée (non q) ⇒ (non p) et (non p) ou q sont équivalentes. Pour démontrer une implication, on peut démontrer sa contraposée.

**4.** La contraposée de « n² pair ⇒ n pair » est « n impair ⇒ n² impair ».
Si n est impair : n = 2k + 1 avec k ∈ ℕ, et n² = 4k² + 4k + 1 = 2(2k² + 2k) + 1 est impair.
La contraposée est vraie, donc l'implication l'est aussi : si n² est pair, alors n est pair.

---

## Exercice 2 — Bases 2, 8 et 16

1. Écrire le nombre 2026 en base 2.
2. En groupant les chiffres binaires, en déduire l'écriture de 2026 en base 8 puis en base 16. Vérifier chaque résultat en le reconvertissant en base 10.
3. Écrire en base 10 puis en base 2 le nombre (2B7)₁₆.
4. a) Effectuer en base 2 l'addition (101101)₂ + (11011)₂. Vérifier en base 10.
   b) Effectuer en base 2 la multiplication (101)₂ × (11)₂.
5. Dans une base a (a entier, a ≥ 6), on a l'égalité (23)ₐ × (4)ₐ = (125)ₐ. Déterminer a.

### Corrigé

**1.** Divisions successives par 2 :
2026 = 2 × 1013 + 0 ; 1013 = 2 × 506 + 1 ; 506 = 2 × 253 + 0 ; 253 = 2 × 126 + 1 ; 126 = 2 × 63 + 0 ; 63 = 2 × 31 + 1 ; 31 = 2 × 15 + 1 ; 15 = 2 × 7 + 1 ; 7 = 2 × 3 + 1 ; 3 = 2 × 1 + 1 ; 1 = 2 × 0 + 1.
On lit les restes du dernier au premier : 2026 = (11111101010)₂.
(Contrôle : 1024 + 512 + 256 + 128 + 64 + 32 + 8 + 2 = 2026.)

**2.** Base 8 (8 = 2³) : on groupe les chiffres par 3 à partir de la droite : 11 | 111 | 101 | 010 → 3 | 7 | 5 | 2. Donc 2026 = (3752)₈.
Contrôle : 3 × 512 + 7 × 64 + 5 × 8 + 2 = 1536 + 448 + 40 + 2 = 2026.
Base 16 (16 = 2⁴) : par 4 à partir de la droite : 111 | 1110 | 1010 → 7 | E | A. Donc 2026 = (7EA)₁₆.
Contrôle : 7 × 256 + 14 × 16 + 10 = 1792 + 224 + 10 = 2026.

**3.** (2B7)₁₆ = 2 × 256 + 11 × 16 + 7 = 512 + 176 + 7 = 695.
Chaque chiffre hexadécimal donne 4 chiffres binaires : 2 → 0010, B → 1011, 7 → 0111. Donc (2B7)₁₆ = (1010110111)₂.
(Contrôle : 512 + 128 + 32 + 16 + 4 + 2 + 1 = 695.)

**4. a)**

        1 0 1 1 0 1
    +     1 1 0 1 1
    ---------------
      1 0 0 1 0 0 0

(On pose les retenues : 1 + 1 = (10)₂, on écrit 0 et on retient 1.) Résultat : (1001000)₂.
Contrôle : (101101)₂ = 45, (11011)₂ = 27, 45 + 27 = 72 = 64 + 8 = (1001000)₂.

**b)** (101)₂ × (11)₂ = (101)₂ × (1)₂ + (101)₂ × (10)₂ = (101)₂ + (1010)₂ = (1111)₂.
Contrôle : 5 × 3 = 15 = (1111)₂.

**5.** (23)ₐ = 2a + 3 et (125)ₐ = a² + 2a + 5. L'égalité s'écrit 4(2a + 3) = a² + 2a + 5, soit a² − 6a − 7 = 0, c'est-à-dire (a − 7)(a + 1) = 0.
Comme a ≥ 6, a = 7. (Le chiffre 5 impose bien a > 5.)
Contrôle en base 10 : (23)₇ = 17, 17 × 4 = 68 = 49 + 14 + 5 = (125)₇.

---

## Exercice 3 — Nombre de solutions ; un problème de billets

1. Pour chacun des systèmes suivants, dire, en justifiant, s'il a aucune solution, une seule solution ou une infinité de solutions.
   (S₁) { 2x − y = 3 ; −4x + 2y = 1 }
   (S₂) { x + 3y = 5 ; 2x − y = 3 }
   (S₃) { 3x − 6y = 9 ; −x + 2y = −3 }
2. Résoudre (S₂) par substitution.
3. Un cinéma a vendu 45 billets pour une recette de 228 dinars. Un billet adulte coûte 6 dinars et un billet enfant 4 dinars. Combien de billets de chaque sorte a-t-il vendus ?

### Corrigé

**1.** (S₁) : D = 2 × 2 − (−4) × (−1) = 4 − 4 = 0. La première équation multipliée par −2 donne −4x + 2y = −6, qui contredit −4x + 2y = 1 : (S₁) n'a aucune solution.
(S₂) : D = 1 × (−1) − 2 × 3 = −7 ≠ 0 : (S₂) a une seule solution.
(S₃) : D = 3 × 2 − (−1) × (−6) = 6 − 6 = 0, et la première équation est −3 fois la seconde (−3 × (−x + 2y) = 3x − 6y et −3 × (−3) = 9) : les deux équations sont équivalentes, (S₃) a une infinité de solutions, les couples (2y + 3, y), y ∈ ℝ.

**2.** La première équation donne x = 5 − 3y. Dans la seconde : 2(5 − 3y) − y = 3 ⟺ 10 − 7y = 3 ⟺ y = 1, puis x = 5 − 3 = 2.
S = {(2, 1)}. (Contrôle : 2 + 3 = 5 et 4 − 1 = 3.)

**3.** Soit a le nombre de billets adultes et e le nombre de billets enfants : { a + e = 45 ; 6a + 4e = 228 }.
De la première, e = 45 − a ; alors 6a + 4(45 − a) = 228 ⟺ 2a + 180 = 228 ⟺ a = 24, et e = 21.
Le cinéma a vendu 24 billets adultes et 21 billets enfants. (Contrôle : 6 × 24 + 4 × 21 = 144 + 84 = 228.)

---

## Exercice 4 — Déterminants, pivot de Gauss, système déduit

1. Résoudre par la méthode des déterminants le système (S) { 3x + 2y = 7 ; 5x − 4y = 19 }.
2. On considère le système (T) :
       x + y + z = 6
       2x − y + z = 3
       x + 2y − z = 2
   a) Écrire la matrice complète de (T).
   b) Résoudre (T) par la méthode du pivot de Gauss.
3. En déduire les solutions réelles du système :
       u² + v + 1/w = 6
       2u² − v + 1/w = 3
       u² + 2v − 1/w = 2

### Corrigé

**1.** D = 3 × (−4) − 5 × 2 = −22 ≠ 0 : le système a une seule solution.
Dₓ = 7 × (−4) − 19 × 2 = −28 − 38 = −66 et D_y = 3 × 19 − 5 × 7 = 57 − 35 = 22.
x = Dₓ / D = −66 / (−22) = 3 et y = D_y / D = 22 / (−22) = −1. S = {(3, −1)}.
(Contrôle : 9 − 2 = 7 et 15 + 4 = 19.)

**2. a)**

    ( 1    1    1  |  6 )
    ( 2   −1    1  |  3 )
    ( 1    2   −1  |  2 )

**b)** On garde L₁ et on élimine x : L₂ ← L₂ − 2L₁ et L₃ ← L₃ − L₁ :

    x + y + z = 6
       −3y − z = −9
        y − 2z = −4

On élimine y dans la troisième ligne : L₃ ← 3L₃ + L₂ : 3y − 6z − 3y − z = −12 − 9, soit −7z = −21.
Donc z = 3 ; puis y − 6 = −4, y = 2 ; puis x = 6 − 2 − 3 = 1.
S = {(1, 2, 3)}. (Contrôle : 1 + 2 + 3 = 6 ; 2 − 2 + 3 = 3 ; 1 + 4 − 3 = 2.)

**3.** On pose x = u², y = v et z = 1/w (avec w ≠ 0) : le système devient (T). Donc u² = 1, v = 2 et 1/w = 3.
u = 1 ou u = −1 ; v = 2 ; w = 1/3.
Les solutions sont (1, 2, 1/3) et (−1, 2, 1/3).

---

## Exercice 5 — Un système à paramètre ; un atelier de couture

1. Soit m un réel. On considère le système (Sₘ) { mx + y = 2 ; x + my = 2 }.
   a) Calculer le déterminant D de (Sₘ) en fonction de m.
   b) Pour m ≠ 1 et m ≠ −1, résoudre (Sₘ).
   c) Résoudre (S₁) et (S₋₁).
2. Un atelier fabrique chaque jour des chemises, des pantalons et des vestes. Le tableau donne ce que demande la fabrication d'une pièce.

        pièce       | tissu (m) | coupe (h) | couture (h)
        chemise     |     2     |     1     |      3
        pantalon    |     3     |     1     |      2
        veste       |     4     |     2     |      4

   Un jour donné, l'atelier a utilisé 125 m de tissu, 55 heures de coupe et 130 heures de couture. On note c, p et v les nombres de chemises, de pantalons et de vestes fabriqués ce jour-là.
   a) Montrer que (c, p, v) est solution d'un système de trois équations, que l'on écrira en commençant par l'équation des heures de coupe.
   b) Résoudre ce système par la méthode du pivot de Gauss et conclure.
   c) L'atelier vend une chemise 25 dinars, un pantalon 40 dinars et une veste 70 dinars. Calculer la recette de la production de ce jour.

### Corrigé

**1. a)** D = m × m − 1 × 1 = m² − 1 = (m − 1)(m + 1).

**b)** Si m ≠ 1 et m ≠ −1, D ≠ 0 et le système a une seule solution.
Dₓ = 2 × m − 2 × 1 = 2(m − 1) et D_y = m × 2 − 1 × 2 = 2(m − 1).
x = y = 2(m − 1) / ((m − 1)(m + 1)) = 2 / (m + 1). S = {(2/(m + 1), 2/(m + 1))}.

**c)** m = 1 : les deux équations s'écrivent x + y = 2 : infinité de solutions, S = {(x, 2 − x), x ∈ ℝ}.
m = −1 : { −x + y = 2 ; x − y = 2 }. En ajoutant les deux équations : 0 = 4, impossible. S = ∅.

**2. a)** Heures de coupe : c + p + 2v = 55 ; tissu : 2c + 3p + 4v = 125 ; couture : 3c + 2p + 4v = 130.

**b)** L₂ ← L₂ − 2L₁ et L₃ ← L₃ − 3L₁ :

    c + p + 2v = 55
         p     = 15
       −p − 2v = −35

La deuxième ligne donne p = 15 ; la troisième donne −15 − 2v = −35, donc v = 10 ; la première donne c = 55 − 15 − 20 = 20.
Ce jour-là, l'atelier a fabriqué 20 chemises, 15 pantalons et 10 vestes.
(Contrôle : tissu 40 + 45 + 40 = 125 ; coupe 20 + 15 + 20 = 55 ; couture 60 + 30 + 40 = 130.)

**c)** Recette : 20 × 25 + 15 × 40 + 10 × 70 = 500 + 600 + 700 = 1800 dinars.
