# 1ère année — Chapitre 12 : Fonctions linéaires

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé tel quel ; il utilise des décimaux et f(x + x') = f(x) + f(x'), que les devoirs lus n'ont pas) ; exercice 2 = basic (raccourci en A5 : l'histoire de pourcentages garde seulement coefficient, image, antécédent et composition ; la facture, le graphique et l'économie sont retirés) ; exercice 3 = hard (nouveau en A5 : point à paramètre M(3m, 4 − m), inéquation (x + 3)f(x) ≤ 0, coefficient √2).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 12 ; devoirs DC4-15a, DC4-17b, SG 413, SG 384, DC6-21 (identifiants de ce fichier). Énoncés et nombres sont les nôtres.
- Programme officiel (septembre 2005), 1ère année, p. 9, « Activités algébriques » : fonctions linéaires ; déterminer l'expression d'une fonction linéaire connaissant l'image d'un réel ; modéliser des situations réelles menant à des fonctions linéaires. P. 13, « Activités dans un repère » : représentation graphique d'une fonction linéaire ; déterminer son expression à partir de sa représentation graphique. P. 8 : pourcentages, proportionnalité.
- Manuel CNP, chapitre 12 (p. 185–196) : f : x ↦ ax, a est le coefficient de f, f(x) est l'image de x, x est un antécédent de f(x) ; f(0) = 0, f(1) = a et f(x + x') = f(x) + f(x') pour tous réels x et x'. On admet que la représentation graphique de f dans un repère (O, I, J) est la droite d'équation y = ax, qui passe par O et par le point A(1, a). Hausses et baisses en pourcentage traduites par des fonctions linéaires.
- Outils autorisés : ce chapitre, les chapitres 9 à 11 (calcul dans ℝ, pourcentages, calcul algébrique) et les coordonnées d'un point dans un repère (chapitre 6). Pas de fonctions affines (chapitre 14). Un antécédent s'obtient en divisant par le coefficient (non nul), comme dans le manuel. L'inéquation de l'exercice 3 (question 4) se résout avec la règle des signes d'un produit (chapitre 10), sans tableau de signe.
- Notation : repère (O, I, J) ; f : x ↦ ax ; prix en dinars (D) ; point décimal (0.5).
- Toutes les valeurs sont vérifiées par `check_ch12.py` (calcul exact en fractions).

---

## Exercice 1 — Coefficient, image, antécédent, représentation graphique

Le plan est muni d'un repère (O, I, J).

1. Soit f la fonction linéaire telle que f(−4) = 6.
   a) Déterminer le coefficient de f.
   b) Calculer f(2), f(−1/3) et f(0.8).
   c) Déterminer l'antécédent de 9 par f, puis celui de −2.25.
2. Sans utiliser le coefficient de f, déduire des résultats du 1. b) la valeur de f(2.8).
3. Soit g la fonction linéaire dont la représentation graphique Δ passe par le point B(5, 2).
   a) Déterminer g(x) pour tout réel x.
   b) Les points C(−7.5, −3) et E(12, 5) appartiennent-ils à Δ ?
4. On note D la représentation graphique de f.
   a) Tracer D et Δ dans le repère (O, I, J).
   b) Montrer que O est le seul point commun aux droites D et Δ.
5. a) Les points O, M(−6, 9) et N(4, −6) sont-ils alignés ? Justifier.
   b) Soit h la fonction linéaire dont la représentation graphique passe par le point P(2, 5). Montrer que cette représentation graphique est la droite (OP). Les points O, P et Q(3, 7) sont-ils alignés ?

### Corrigé

**1. a)** f est linéaire : il existe un réel a tel que f(x) = ax pour tout réel x.
f(−4) = 6 s'écrit −4a = 6, donc a = 6 / (−4) = −1.5. Le coefficient de f est −1.5 et f(x) = −1.5x.

**b)** f(2) = −1.5 × 2 = −3 ; f(−1/3) = −1.5 × (−1/3) = 0.5 ; f(0.8) = −1.5 × 0.8 = −1.2.

**c)** L'antécédent de 9 est le réel x tel que −1.5x = 9, soit x = 9 / (−1.5) = −6. Contrôle : f(−6) = 9.
L'antécédent de −2.25 est le réel x tel que −1.5x = −2.25, soit x = 1.5. Contrôle : f(1.5) = −2.25.

**2.** Pour tous réels x et x', f(x + x') = f(x) + f(x'). Comme 2.8 = 2 + 0.8 :
f(2.8) = f(2) + f(0.8) = −3 + (−1.2) = −4.2. (Contrôle : −1.5 × 2.8 = −4.2.)

**3. a)** g est linéaire : g(x) = cx pour un réel c. B appartient à Δ, donc g(5) = 2, soit 5c = 2 et c = 0.4.
Pour tout réel x : g(x) = 0.4x.

**b)** Un point de coordonnées (x, y) appartient à Δ si et seulement si y = 0.4x.

- g(−7.5) = 0.4 × (−7.5) = −3 : C appartient à Δ.
- g(12) = 0.4 × 12 = 4.8 et 4.8 ≠ 5 : E n'appartient pas à Δ.

**4. a)** D est la droite d'équation y = −1.5x. Elle passe par O et par A(1, −1.5) ; pour plus de précision on utilise aussi les points (2, −3) et (−4, 6) trouvés au 1. Le coefficient est négatif : quand x augmente de 1, l'ordonnée diminue de 1.5.
Δ est la droite d'équation y = 0.4x. Elle passe par O, par le point (1, 0.4), par B(5, 2) et par C(−7.5, −3) ; on la trace avec O et B.

**b)** Un point M(x, y) est commun à D et Δ si et seulement si y = −1.5x et y = 0.4x. Alors −1.5x = 0.4x, soit −1.9x = 0, donc x = 0 (car −1.9 ≠ 0), puis y = 0.
Le seul point commun est O(0, 0).

**5. a)** f(−6) = −1.5 × (−6) = 9 et f(4) = −1.5 × 4 = −6 : les points M et N appartiennent à D. La droite D passe aussi par O. Les trois points sont sur la droite D : O, M et N sont alignés.

**b)** h(x) = kx avec h(2) = 5, donc 2k = 5 et k = 2.5 : h(x) = 2.5x.
La représentation graphique de h est une droite (admis) ; elle passe par O car h(0) = 0, et par P car h(2) = 5. C'est donc la droite (OP).
Q appartient à (OP) si et seulement si son ordonnée est h(3) = 2.5 × 3 = 7.5. Or l'ordonnée de Q est 7 ≠ 7.5 : Q n'appartient pas à (OP). Les points O, P et Q ne sont pas alignés.

---

## Exercice 2 — Hausse puis remise : enchaîner des pourcentages

Un magasin augmente tous ses prix de 8 % en janvier. En juillet, il accorde une remise de 25 % sur les prix de janvier.
Pour un article, on note x son prix (en dinars) avant la hausse, f(x) son prix en janvier et h(x) son prix en juillet.

1. a) Montrer que f(x) = 1.08x. Quelle est la nature de la fonction f ?
   b) Un réfrigérateur coûtait 850 D avant la hausse. Calculer son prix en janvier.
   c) En janvier, un four coûte 432 D. Quel était son prix avant la hausse ?
2. a) Montrer que h(x) = 0.81x.
   b) Un vendeur affirme : « Avec +8 % puis −25 %, le prix de juillet est inférieur de 17 % au prix d'avant la hausse. » A-t-il raison ? Quel pourcentage de baisse faut-il annoncer ?

### Corrigé

**1. a)** Une hausse de 8 % ajoute au prix x les 8 centièmes de x :
f(x) = x + (8/100)x = x + 0.08x = 1.08x.
f est la fonction linéaire de coefficient 1.08.

**b)** f(850) = 1.08 × 850 = 918. Le réfrigérateur coûte 918 D en janvier.

**c)** On cherche l'antécédent de 432 par f : 1.08x = 432, soit x = 432 / 1.08 = 400. Le four coûtait 400 D.

**2. a)** Une remise de 25 % sur un prix y donne y − 0.25y = 0.75y. Ici y est le prix de janvier f(x) = 1.08x, donc :
h(x) = 0.75 × 1.08x = 0.81x.

**b)** h(x) = 0.81x = x − 0.19x : le prix de juillet est inférieur de 19 % au prix d'avant la hausse, et non de 17 %.
Le vendeur a tort : la remise de 25 % porte sur le prix de janvier, qui est déjà augmenté, et non sur le prix x. On ne peut pas additionner les deux pourcentages.
Exemple : un article à 100 D coûte 108 D en janvier et 0.75 × 108 = 81 D en juillet, soit 19 D de moins que 100 D.

---

## Exercice 3 — Un paramètre, une inéquation, deux droites

Le plan est muni d'un repère (O, I, J). Soit f la fonction linéaire dont la représentation graphique Δ passe par le point A(−3, 2).

1. a) Déterminer f(x) pour tout réel x.
   b) Les points B(6, −4) et C(4.5, 3) appartiennent-ils à Δ ?
2. Soit m un réel. Déterminer m pour que le point M(3m, 4 − m) appartienne à Δ. Préciser alors les coordonnées de M.
3. Déterminer le point N de Δ dont l'abscisse est égale à l'ordonnée augmentée de 5.
4. Résoudre dans ℝ l'inéquation (x + 3) × f(x) ≤ 0.
5. Soit g la fonction linéaire telle que g(√2) = 2. On note Δ' sa représentation graphique.
   a) Montrer que g(x) = √2 x pour tout réel x.
   b) Calculer g(√8), puis l'antécédent de 1 par g (sans radical au dénominateur).
   c) Montrer que O est le seul point commun aux droites Δ et Δ'.

### Corrigé

**1. a)** f est linéaire : f(x) = ax. A appartient à Δ, donc f(−3) = 2, soit −3a = 2 et a = −2/3.
Pour tout réel x : f(x) = −(2/3)x.

**b)** f(6) = −(2/3) × 6 = −4 : B appartient à Δ.
f(4.5) = −(2/3) × 4.5 = −3 et −3 ≠ 3 : C n'appartient pas à Δ.

**2.** M appartient à Δ si et seulement si son ordonnée est l'image de son abscisse : 4 − m = f(3m) = −(2/3) × 3m = −2m.
4 − m = −2m équivaut à m = −4. Alors M(−12, 8). Contrôle : f(−12) = 8.

**3.** N(x, y) appartient à Δ, donc y = −(2/3)x ; de plus x = y + 5. Donc x = −(2/3)x + 5, soit (5/3)x = 5, soit x = 3, puis y = −2.
N(3, −2). Contrôle : 3 = −2 + 5.

**4.** (x + 3) × f(x) = −(2/3) × x(x + 3). On multiplie les deux membres de l'inéquation par −3/2, réel négatif : le sens change.

    (x + 3) × f(x) ≤ 0  ⟺  x(x + 3) ≥ 0

Un produit de deux réels est positif ou nul si et seulement si les deux facteurs sont de même signe, ou si l'un d'eux est nul.

- x ≥ 0 et x + 3 ≥ 0 : c'est x ≥ 0.
- x ≤ 0 et x + 3 ≤ 0 : c'est x ≤ −3.
- Si −3 < x < 0 : x < 0 et x + 3 > 0, le produit est strictement négatif.

S = ]−∞, −3] ∪ [0, +∞[.

**5. a)** g(x) = cx avec g(√2) = 2, soit c√2 = 2, donc c = 2/√2 = 2√2/2 = √2. Pour tout réel x : g(x) = √2 x.

**b)** g(√8) = √2 × √8 = √16 = 4.
L'antécédent de 1 est le réel x tel que √2 x = 1, soit x = 1/√2 = √2/2.

**c)** Un point (x, y) est commun à Δ et Δ' si et seulement si y = −(2/3)x et y = √2 x. Alors √2 x + (2/3)x = 0, soit (√2 + 2/3)x = 0. Comme √2 + 2/3 > 0, x = 0, puis y = 0.
Le seul point commun est O.
