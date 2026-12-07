# 1ère année — Chapitre 10 : Activités numériques II

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (nouveau en A5 : puissances, radicaux, valeur absolue, intervalle ; il remplace l'ancienne histoire « agrandir une photo », qu'aucun devoir n'a) ; exercice 3 = hard (nouveau en A5 : deux nombres inverses a et b, grandes puissances, inégalité 1/x + 1/y ≥ 4/(x + y)).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 10 ; devoirs DC2-18a, DC2-19a, DC2-21a, SG 411, DS1-19a, DS1-20a, DS1-20b (identifiants de ce fichier). Énoncés et nombres sont les nôtres.
- Programme sept. 2005 (1ère année secondaire), p. 8, activités numériques : opérations dans ℝ, ordre dans ℝ, valeur absolue ; simplifier et calculer une expression numérique avec les propriétés des puissances et de la racine carrée d'un nombre positif ; convertir une fraction en pourcentage ; comparer des réels et les placer sur la droite réelle ; valeur approchée, arrondi, estimation d'une expression numérique ; problèmes de proportionnalité.
- Manuel CNP (partie 2, p. 153–168) : priorités des opérations ; règles de calcul sur les fractions ; puissances d'exposant entier relatif (aᵐ × aⁿ = aᵐ⁺ⁿ, (aᵐ)ⁿ = aᵐⁿ, aᵐ/aⁿ = aᵐ⁻ⁿ, (ab)ⁿ = aⁿbⁿ…) ; racines carrées (√(a²) = |a|, √(ab) = √a × √b, √(a/b) = √a/√b, (√a − √b)(√a + √b) = a − b, écriture d'un inverse sans radical au dénominateur) ; signe d'un produit et d'un quotient ; règles de comparaison (a ≤ b ⟺ a − b ≤ 0 ; multiplication par un réel positif ou négatif ; passage aux inverses pour deux réels de même signe ; pour a > 0 et b > 0, a ≥ b entraîne a² ≥ b² et √a ≥ √b ; si 0 ≤ a ≤ 1 alors a² ≤ a ≤ √a ; si a ≥ 1 alors √a ≤ a ≤ a²) ; valeur absolue = distance à 0 ; intervalles et encadrements ; ordre de grandeur : si a × 10ⁿ est la notation scientifique de b, on arrondit a à l'unité ; agrandissement et réduction (« Mobiliser ses compétences », p. 160–161).
- Les formules du « Retenir » (p. 158) sont des images dans la copie du manuel : elles sont reconstituées à partir du texte restant et de l'activité 6.
- Outils autorisés : ce chapitre, le chapitre 9 (valeur approchée à 10ᵖ près, arrondi, notation scientifique) et les acquis du collège, dont les identités (a − b)², (a + b)² et (a − b)(a + b) (le « Reprendre » du chapitre 11 les traite comme connues). Pas d'identités du troisième degré (chapitre 11), pas d'équations ni d'inéquations comme objet d'étude (chapitre 13).
- Notation : √ est la racine carrée ; [a, b] est l'intervalle fermé ; a × 10ⁿ est la notation scientifique ; × désigne le produit de deux nombres.
- Toutes les valeurs sont vérifiées par `check_ch10.py` (calcul exact en fractions et en nombres de la forme p + q√d avec d = 2, 3 ou 5, signes décidés exactement).

---

## Exercice 1 — Puissances, racines carrées, ordre, valeur absolue, encadrements

1. a) Calculer

       A = (2⁵ × 3⁻² × 6³) / (4³ × 3)

   b) Donner la notation scientifique, puis un ordre de grandeur, du nombre

       B = (0.00045 × 2.4 × 10⁷) / (0.6 × 10⁻²)

2. a) Écrire C = √75 − 2√12 + √27 sous la forme m√3, où m est un entier.
   b) Calculer (√3 − 1)(√3 + 1). En déduire une écriture de D = 2/(√3 − 1) sans radical au dénominateur.
   c) Comparer 2√3 et 3√2.
3. On pose a = √3 − 1.
   a) Justifier que 1 < √3 < 2, puis que 0 < a < 1.
   b) Montrer que a² = 4 − 2√3.
   c) Ranger dans l'ordre croissant les réels a, a², √a et 1/a, en justifiant.
   d) En déduire que 4 − 2√3 < √3 − 1. Retrouver ce résultat en comparant 5 et 3√3.
4. Écrire sans le symbole de la valeur absolue le réel F = |√3 − 2| + |1 − √3|.
5. On donne l'encadrement 1.732 < √3 < 1.733.
   a) En déduire un encadrement de a, puis un encadrement de a² = 4 − 2√3.
   b) Vérifier que 1/a = (√3 + 1)/2, puis donner un encadrement de 1/a. En déduire une valeur approchée de 1/a à 10⁻³ près, puis l'arrondi de 1/a au centième.
6. Soit x un réel tel que −1 ≤ 2x − 3 ≤ 1/2.
   a) Montrer que x appartient à l'intervalle [1, 7/4]. Représenter cet intervalle sur une droite graduée.
   b) Donner un encadrement de 5 − 2x.
   c) Écrire |x − 2| sans le symbole de la valeur absolue, puis en donner un encadrement.

### Corrigé

**1. a)** 6³ = 2³ × 3³ et 4³ = (2²)³ = 2⁶. Donc

    A = (2⁵ × 2³ × 3⁻² × 3³) / (2⁶ × 3) = (2⁸ × 3) / (2⁶ × 3) = 2² = 4

**b)** Numérateur : 0.00045 × 2.4 × 10⁷ = 4.5 × 10⁻⁴ × 2.4 × 10⁷ = 10.8 × 10³ = 1.08 × 10⁴.
Dénominateur : 0.6 × 10⁻² = 6 × 10⁻³.

    B = (1.08 / 6) × 10⁴ / 10⁻³ = 0.18 × 10⁷ = 1.8 × 10⁶

La notation scientifique de B est 1.8 × 10⁶. L'arrondi de 1.8 à l'unité est 2 : un ordre de grandeur de B est 2 × 10⁶.

**2. a)** √75 = √(25 × 3) = 5√3, √12 = √(4 × 3) = 2√3 et √27 = √(9 × 3) = 3√3. Donc

    C = 5√3 − 2 × 2√3 + 3√3 = (5 − 4 + 3)√3 = 4√3

**b)** (√3 − 1)(√3 + 1) = (√3)² − 1² = 3 − 1 = 2.
On multiplie le numérateur et le dénominateur de D par √3 + 1 :

    D = 2(√3 + 1) / ((√3 − 1)(√3 + 1)) = 2(√3 + 1) / 2 = √3 + 1

**c)** 2√3 = √4 × √3 = √12 et 3√2 = √9 × √2 = √18. Comme 0 < 12 < 18, on a √12 < √18. Donc 2√3 < 3√2.

**3. a)** 1 < 3 < 4 et ces nombres sont positifs, donc √1 < √3 < √4, soit 1 < √3 < 2.
En retranchant 1 : 0 < √3 − 1 < 1, soit 0 < a < 1.

**b)** a² = (√3 − 1)² = (√3)² − 2√3 + 1 = 3 − 2√3 + 1 = 4 − 2√3.

**c)**

- a − a² = a(1 − a) : c'est le produit de deux réels strictement positifs (a > 0 et 1 − a > 0), donc a − a² > 0, soit a² < a.
- a = (√a)² et 0 < √a < 1 (car 0 < a < 1 donne √a < √1 = 1). En appliquant le point précédent au réel √a : (√a)² < √a, soit a < √a.
- 0 < a < 1 : a et 1 sont strictement positifs, donc en passant aux inverses 1/a > 1/1 = 1.

Comme √a < 1 < 1/a, on obtient :

    a² < a < √a < 1/a

**d)** D'après le c), a² < a, c'est-à-dire 4 − 2√3 < √3 − 1.
Autre méthode : (√3 − 1) − (4 − 2√3) = 3√3 − 5. Or 3√3 = √27, 5 = √25 et 25 < 27, donc 5 < 3√3. Ainsi (√3 − 1) − (4 − 2√3) > 0, et on retrouve 4 − 2√3 < √3 − 1.

**4.**

- √3 < 2, donc √3 − 2 < 0 et |√3 − 2| = −(√3 − 2) = 2 − √3.
- √3 > 1, donc 1 − √3 < 0 et |1 − √3| = −(1 − √3) = √3 − 1.

F = 2 − √3 + √3 − 1 = 1.

**5. a)** En retranchant 1 : 0.732 < a < 0.733.
En multipliant par −2 (réel négatif, l'ordre change) : −3.466 < −2√3 < −3.464. En ajoutant 4 :

    0.534 < a² < 0.536

**b)** a × (√3 + 1)/2 = (√3 − 1)(√3 + 1)/2 = 2/2 = 1, donc 1/a = (√3 + 1)/2 (c'est aussi D/2).
De 1.732 < √3 < 1.733 on tire 2.732 < √3 + 1 < 2.733, puis en divisant par 2 :

    1.366 < 1/a < 1.3665

On a 1.366 − 0.001 = 1.365 ≤ 1/a ≤ 1.367 = 1.366 + 0.001 : 1.366 est une valeur approchée de 1/a à 10⁻³ près.
D'après l'encadrement, l'écriture décimale de 1/a commence par 1.366… : on garde 1.36 et le chiffre suivant est 6, donc l'arrondi de 1/a au centième est 1.37.

**6. a)** On ajoute 3 aux trois membres : 2 ≤ 2x ≤ 7/2. On multiplie par 1/2, réel positif : 1 ≤ x ≤ 7/4. Donc x ∈ [1, 7/4].
Sur la droite graduée, c'est le segment qui joint le point d'abscisse 1 au point d'abscisse 7/4 = 1.75, les deux extrémités comprises (crochets tournés vers le segment).

**b)** On multiplie 1 ≤ x ≤ 7/4 par −2 (l'ordre change) : −7/2 ≤ −2x ≤ −2. On ajoute 5 :

    3/2 ≤ 5 − 2x ≤ 3

**c)** x ≤ 7/4 < 2, donc x − 2 < 0 et |x − 2| = −(x − 2) = 2 − x.
De 1 ≤ x ≤ 7/4 on tire −7/4 ≤ −x ≤ −1, puis en ajoutant 2 :

    1/4 ≤ |x − 2| ≤ 1

---

## Exercice 2 — Puissances, radicaux, valeur absolue, intervalle

1. a) Calculer A = (2³ × 4⁻² × 8) / 2⁻¹.
   b) Donner la notation scientifique de B = (0.0012 × 5 × 10⁵) / (3 × 10⁻²).
2. a) Écrire C = √50 − 3√8 + √18 sous la forme m√2, où m est un entier.
   b) Écrire D = 3/(√2 + 1) sans radical au dénominateur.
   c) Comparer 3√5 et 5√2.
3. Écrire sans le symbole de la valeur absolue le réel E = |√2 − 2| + |3 − 2√2|.
4. Soit x un réel tel que |x − 1| ≤ 3.
   a) Montrer que x appartient à l'intervalle [−2, 4]. Représenter cet intervalle sur une droite graduée.
   b) En déduire un encadrement de 2x + 1.

### Corrigé

**1. a)** 4⁻² = (2²)⁻² = 2⁻⁴ et 8 = 2³. Donc

    A = (2³ × 2⁻⁴ × 2³) / 2⁻¹ = 2³⁻⁴⁺³ / 2⁻¹ = 2² / 2⁻¹ = 2²⁺¹ = 2³ = 8

**b)** Numérateur : 0.0012 × 5 × 10⁵ = 1.2 × 10⁻³ × 5 × 10⁵ = 6 × 10².

    B = (6 × 10²) / (3 × 10⁻²) = (6/3) × 10²⁻⁽⁻²⁾ = 2 × 10⁴

**2. a)** √50 = √(25 × 2) = 5√2, √8 = √(4 × 2) = 2√2, √18 = √(9 × 2) = 3√2. Donc

    C = 5√2 − 3 × 2√2 + 3√2 = (5 − 6 + 3)√2 = 2√2

**b)** (√2 + 1)(√2 − 1) = (√2)² − 1² = 2 − 1 = 1. On multiplie le numérateur et le dénominateur par √2 − 1 :

    D = 3(√2 − 1) / ((√2 + 1)(√2 − 1)) = 3(√2 − 1) / 1 = 3√2 − 3

**c)** 3√5 = √9 × √5 = √45 et 5√2 = √25 × √2 = √50. Comme 0 < 45 < 50, √45 < √50 (si l'on avait √45 ≥ √50, en élevant au carré deux réels positifs on aurait 45 ≥ 50) : 3√5 < 5√2.

**3.**

- √2 < √4 = 2, donc √2 − 2 < 0 et |√2 − 2| = 2 − √2.
- 2√2 = √8 et 3 = √9 ; 8 < 9 donne √8 < √9, soit 2√2 < 3. Donc 3 − 2√2 > 0 et |3 − 2√2| = 3 − 2√2.

E = 2 − √2 + 3 − 2√2 = 5 − 3√2.

**4. a)** |x − 1| est la distance entre x et 1 sur la droite réelle. |x − 1| ≤ 3 signifie −3 ≤ x − 1 ≤ 3, soit, en ajoutant 1, −2 ≤ x ≤ 4 : x ∈ [−2, 4].
Sur la droite graduée, c'est le segment de centre 1 qui joint les points d'abscisses −2 et 4, extrémités comprises.

**b)** On multiplie −2 ≤ x ≤ 4 par 2 (positif) : −4 ≤ 2x ≤ 8, puis on ajoute 1 : −3 ≤ 2x + 1 ≤ 9.

---

## Exercice 3 — Deux nombres inverses, puissances, une inégalité

On pose a = √5 + 2 et b = √5 − 2.

1. a) Montrer que ab = 1.
   b) En déduire les nombres A = a²⁰²⁶ × b²⁰²⁵ et B = a⁻⁶ × b⁻⁵.
   c) Calculer a + b, puis a² + b² et 1/a + 1/b.
2. a) Montrer que 4 < a < 5, puis que 0 < b < 1/4.
   b) On donne 2.236 < √5 < 2.237. Donner un encadrement de b, puis un encadrement de a².
3. Soient x et y deux réels strictement positifs.
   a) Montrer que x/y + y/x − 2 = (x − y)²/(xy). En déduire que x/y + y/x ≥ 2.
   b) Montrer que (x + y)(1/x + 1/y) = 2 + x/y + y/x. En déduire que 1/x + 1/y ≥ 4/(x + y). Pour quels réels x et y a-t-on l'égalité ?
   c) Calculer a/b + b/a, et vérifier le résultat du a) pour x = a et y = b.

### Corrigé

**1. a)** ab = (√5 + 2)(√5 − 2) = (√5)² − 2² = 5 − 4 = 1.

**b)** a²⁰²⁶ = a²⁰²⁵ × a, donc A = a²⁰²⁵ × b²⁰²⁵ × a = (ab)²⁰²⁵ × a = 1²⁰²⁵ × a = a = √5 + 2.
B = a⁻⁵ × b⁻⁵ × a⁻¹ = (ab)⁻⁵ × a⁻¹ = 1/a. Comme ab = 1, 1/a = b : B = √5 − 2.

**c)** a + b = 2√5.
a² + b² = (a + b)² − 2ab = (2√5)² − 2 = 20 − 2 = 18. (Contrôle : a² = 5 + 4√5 + 4 = 9 + 4√5, b² = 9 − 4√5, et la somme vaut 18.)
1/a + 1/b = b + a = 2√5 (car 1/a = b et 1/b = a).

**2. a)** 4 < 5 < 9, donc 2 < √5 < 3, puis, en ajoutant 2 : 4 < a < 5.
√5 > 2, donc b > 0. D'autre part b = 1/a ; a et 4 sont positifs et a > 4, donc en passant aux inverses 1/a < 1/4 : 0 < b < 1/4.

**b)** En retranchant 2 : 0.236 < b < 0.237.
a² = 9 + 4√5. En multipliant par 4 (positif) : 8.944 < 4√5 < 8.948 ; en ajoutant 9 : 17.944 < a² < 17.948.

**3. a)** On réduit au même dénominateur xy (non nul) :

    x/y + y/x − 2 = (x² + y² − 2xy)/(xy) = (x − y)²/(xy)

(x − y)² ≥ 0 et xy > 0 (produit de deux réels positifs), donc le quotient est positif ou nul : x/y + y/x − 2 ≥ 0, soit x/y + y/x ≥ 2.

**b)** (x + y)(1/x + 1/y) = x/x + x/y + y/x + y/y = 2 + x/y + y/x.
D'après le a), 2 + x/y + y/x ≥ 4, donc (x + y)(1/x + 1/y) ≥ 4. On multiplie par 1/(x + y), réel strictement positif : 1/x + 1/y ≥ 4/(x + y).
Égalité : elle a lieu si et seulement si x/y + y/x = 2, c'est-à-dire (x − y)²/(xy) = 0, soit (x − y)² = 0, soit x = y.

**c)** 1/b = a et 1/a = b, donc a/b = a × a = a² et b/a = b × b = b². Ainsi a/b + b/a = a² + b² = 18.
On a bien 18 ≥ 2 ; l'inégalité est stricte car a ≠ b.
