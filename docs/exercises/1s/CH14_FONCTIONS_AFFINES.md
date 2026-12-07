# 1ère année — Chapitre 14 : Fonctions affines

- reviewed: false (à faire relire par un professeur de mathématiques)
- Niveaux (A5, décision D128) : exercice 1 = devoir (gardé) ; exercice 2 = basic (nouveau en A5 : fonction affine par deux images, image, antécédent, point sur la droite, intersection, lecture graphique ; il remplace l'ancien problème « rencontre de deux véhicules », qu'aucun devoir lu n'a) ; exercice 3 = hard (nouveau en A5 : deux droites et l'aire du triangle AHR, point à paramètre N(m + 1, 2m), famille de droites D_m passant par un point fixe).
- Sources suivies : `docs/content/sources/1s.md`, chapitre 14 ; devoirs DC3-16b, DC4-17d, SG 413, DC5-13a, DC5-15b, DC6-21, DS2-16a, SG 394, SG 415 (identifiants de ce fichier). Énoncés et nombres sont les nôtres.
- Programme officiel (septembre 2005), 1ère année, p. 9, « Activités algébriques » : fonctions affines ; déterminer l'expression d'une fonction affine connaissant les images de deux réels distincts ; modéliser des situations réelles menant à des fonctions affines ; problèmes de point de rencontre de deux mobiles. P. 13, « Activités dans un repère » : représentation graphique d'une fonction affine ; expression à partir de la représentation graphique ; point d'intersection éventuel de deux droites ; résolution graphique d'une inéquation du premier degré à une inconnue.
- Manuel CNP, chapitre 14 (p. 213–226) : f : x ↦ ax + b ; f(0) = b est l'ordonnée à l'origine et a = (f(x) − f(x')) / (x − x') pour tous réels distincts x et x' est le coefficient de f ; si b = 0, f est linéaire ; si a = 0, f est constante. On admet que la représentation graphique de f dans un repère (O, I, J) est la droite d'équation y = ax + b, de coefficient directeur a, qui passe par le point (0, b). Résolution graphique de f(x) ≤ g(x). Chapitre 6 (Retenir p. 90) : les représentations graphiques de deux fonctions affines ayant le même coefficient sont parallèles.
- Outils autorisés : ce chapitre, les fonctions linéaires (chapitre 12), les équations et inéquations du premier degré (chapitre 13), le repère (chapitre 6). Le sens de variation n'est pas utilisé. Aire d'un triangle (collège) ; repère orthonormé à l'exercice 3. Pas de systèmes (chapitre 15) : un point d'intersection se trouve en résolvant f(x) = g(x).
- Notation : repère (O, I, J) ; f : x ↦ ax + b ; h_m désigne la fonction qui dépend du réel m ; point décimal (0.5).
- Toutes les valeurs sont vérifiées par `check_ch14.py` (calcul exact en fractions).

---

## Exercice 1 — Déterminer une fonction affine, la représenter, résoudre graphiquement

Le plan est muni d'un repère (O, I, J).

1. Soit f la fonction affine telle que f(−2) = 7 et f(4) = −2.
   a) Déterminer le coefficient a et l'ordonnée à l'origine b de f.
   b) Calculer f(6) et f(1/3).
   c) Déterminer l'antécédent de 10 par f, puis celui de 0.
   d) Sans calculer f(100) ni f(103), donner la valeur de f(103) − f(100).
2. Soit g la fonction affine dont la représentation graphique Δ passe par les points A(−2, −9) et B(4, 6). Déterminer g(x) pour tout réel x.
3. On note D la représentation graphique de f.
   a) Déterminer les points d'intersection de D avec les axes (OJ) et (OI), puis ceux de Δ.
   b) Tracer D et Δ.
4. a) Déterminer par le calcul le point d'intersection E des droites D et Δ.
   b) Résoudre graphiquement, puis par le calcul, l'inéquation f(x) ≤ g(x).
5. Soit h la fonction affine telle que h(0) = 3 et h(2) = 8. On note Δ' sa représentation graphique.
   a) Déterminer h(x) pour tout réel x.
   b) Montrer que l'équation h(x) = g(x) n'a pas de solution. Que peut-on en déduire pour les droites Δ et Δ' ? Était-ce prévisible ?

### Corrigé

**1. a)** Le coefficient est le quotient de la différence des images par la différence des antécédents :
a = (f(4) − f(−2)) / (4 − (−2)) = (−2 − 7) / 6 = −9/6 = −1.5.
Donc f(x) = −1.5x + b. De f(−2) = 7 on tire −1.5 × (−2) + b = 7, soit 3 + b = 7, donc b = 4.
f(x) = −1.5x + 4. Contrôle : f(4) = −6 + 4 = −2.

**b)** f(6) = −9 + 4 = −5 ; f(1/3) = −0.5 + 4 = 3.5.

**c)** −1.5x + 4 = 10 équivaut à −1.5x = 6, soit x = −4 : l'antécédent de 10 est −4.
−1.5x + 4 = 0 équivaut à 1.5x = 4, soit x = 4 / 1.5 = 8/3 : l'antécédent de 0 est 8/3.

**d)** Pour x ≠ x', f(x) − f(x') = a(x − x'). Donc f(103) − f(100) = −1.5 × (103 − 100) = −4.5.

**2.** g(x) = cx + d avec c = (6 − (−9)) / (4 − (−2)) = 15/6 = 2.5.
g(4) = 6 donne 10 + d = 6, soit d = −4. Donc g(x) = 2.5x − 4. Contrôle : g(−2) = −5 − 4 = −9.

**3. a)**

- D coupe (OJ) au point d'abscisse 0 : f(0) = 4, d'où le point (0, 4). D coupe (OI) au point d'ordonnée 0 : f(x) = 0 pour x = 8/3, d'où le point (8/3, 0).
- Δ coupe (OJ) au point (0, −4) car g(0) = −4. Δ coupe (OI) au point (1.6, 0) car 2.5x − 4 = 0 équivaut à x = 4/2.5 = 1.6.

**b)** D passe par (0, 4) et par (2, 1) (car f(2) = 1) ; elle passe aussi par (−2, 7) et (4, −2). Son coefficient directeur est −1.5 : quand x augmente de 2, l'ordonnée diminue de 3.
Δ passe par (0, −4) et par (2, 1) (car g(2) = 1) ; elle passe aussi par A(−2, −9) et B(4, 6). Son coefficient directeur est 2.5 : quand x augmente de 2, l'ordonnée augmente de 5.

**4. a)** Un point E(x, y) appartient à D et à Δ si et seulement si y = f(x) et y = g(x). On résout f(x) = g(x) :
−1.5x + 4 = 2.5x − 4 équivaut à 8 = 4x, soit x = 2. Alors y = f(2) = 1.
L'équation a une seule solution : les droites D et Δ se coupent en un seul point, E(2, 1).

**b)** Graphiquement : f(x) ≤ g(x) signifie que le point de D d'abscisse x est en dessous du point de Δ de même abscisse, ou confondu avec lui. Sur la figure, D est au-dessus de Δ à gauche de E et en dessous de Δ à droite de E. Donc S = [2, +∞[.
Par le calcul : −1.5x + 4 ≤ 2.5x − 4 équivaut à 8 ≤ 4x, soit x ≥ 2. S = [2, +∞[.

**5. a)** L'ordonnée à l'origine est h(0) = 3 et le coefficient est (h(2) − h(0)) / (2 − 0) = (8 − 3) / 2 = 2.5.
h(x) = 2.5x + 3.

**b)** h(x) = g(x) équivaut à 2.5x + 3 = 2.5x − 4, puis, en ajoutant −2.5x aux deux membres, à 3 = −4, ce qui est impossible.
Aucun réel x ne vérifie h(x) = g(x) : les droites Δ et Δ' n'ont aucun point commun. Elles sont parallèles et distinctes (Δ' passe par (0, 3) et Δ par (0, −4)).
C'était prévisible : g et h ont le même coefficient 2.5, et les représentations graphiques de deux fonctions affines ayant le même coefficient sont parallèles.

---

## Exercice 2 — Fonction affine donnée par deux images

Le plan est muni d'un repère (O, I, J).

1. Soit f la fonction affine telle que f(1) = 3 et f(3) = −1. On note D sa représentation graphique.
   a) Déterminer f(x) pour tout réel x.
   b) Calculer f(−2). Déterminer l'antécédent de 0, puis celui de 7.
   c) Les points M(4, −3) et N(−1, 6) appartiennent-ils à D ?
   d) Tracer D.
2. Soit g la fonction affine définie par g(x) = x − 1. On note Δ sa représentation graphique.
   a) Tracer Δ dans le même repère.
   b) Calculer les coordonnées du point d'intersection E de D et Δ.
   c) Résoudre graphiquement l'inéquation f(x) ≥ g(x).

### Corrigé

**1. a)** f(x) = ax + b avec a = (f(3) − f(1)) / (3 − 1) = (−1 − 3) / 2 = −2.
f(1) = 3 donne −2 + b = 3, soit b = 5. Donc f(x) = −2x + 5. Contrôle : f(3) = −6 + 5 = −1.

**b)** f(−2) = 4 + 5 = 9.
−2x + 5 = 0 équivaut à x = 5/2 : l'antécédent de 0 est 5/2.
−2x + 5 = 7 équivaut à −2x = 2, soit x = −1 : l'antécédent de 7 est −1.

**c)** f(4) = −8 + 5 = −3 : M appartient à D. f(−1) = 2 + 5 = 7 ≠ 6 : N n'appartient pas à D.

**d)** D passe par (0, 5) et par (5/2, 0) ; on peut aussi utiliser (1, 3) et (3, −1).

**2. a)** Δ passe par (0, −1) et (1, 0) (car g(1) = 0), et par (3, 2).

**b)** f(x) = g(x) équivaut à −2x + 5 = x − 1, soit 6 = 3x, soit x = 2. Alors g(2) = 1 : E(2, 1).

**c)** f(x) ≥ g(x) signifie que le point de D d'abscisse x est au-dessus du point de Δ de même abscisse, ou confondu avec lui. Sur la figure, D est au-dessus de Δ à gauche de E. S = ]−∞, 2]. (Par le calcul : −2x + 5 ≥ x − 1 équivaut à 6 ≥ 3x, soit x ≤ 2.)

---

## Exercice 3 — Deux droites, une aire, une famille de droites

Le plan est muni d'un repère orthonormé (O, I, J). On considère les fonctions affines f et g définies par f(x) = 2x − 4 et g(x) = −x + 5, de représentations graphiques D et D'.

1. a) Déterminer les points A et R où D et D' coupent l'axe (OI).
   b) Déterminer par le calcul le point d'intersection H de D et D'.
   c) Tracer D et D', puis calculer l'aire du triangle AHR.
2. Résoudre graphiquement, puis par le calcul, l'inéquation f(x) ≥ g(x).
3. Pour tout réel m, on considère le point N(m + 1, 2m).
   a) Montrer qu'il n'existe aucun réel m tel que N appartienne à D.
   b) Montrer que tous les points N appartiennent à la représentation graphique d'une fonction affine que l'on précisera. Que remarque-t-on ?
4. Pour tout réel m, on considère la fonction affine h_m définie par h_m(x) = (m − 2)x + 3m − 1, de représentation graphique D_m.
   a) Pour quelle valeur de m la fonction h_m est-elle linéaire ? constante ? Préciser h_m dans chaque cas.
   b) Montrer que toutes les droites D_m passent par le point E(−3, 5).
   c) Déterminer m pour que D_m soit parallèle à D.
   d) Déterminer m pour que D_m passe par H. Préciser h_m.

### Corrigé

**1. a)** f(x) = 0 équivaut à 2x = 4, soit x = 2 : A(2, 0). g(x) = 0 équivaut à x = 5 : R(5, 0).

**b)** f(x) = g(x) équivaut à 2x − 4 = −x + 5, soit 3x = 9, soit x = 3, puis f(3) = 2. H(3, 2).

**c)** D passe par (0, −4) et A(2, 0) ; D' passe par (0, 5) et R(5, 0) ; les deux passent par H(3, 2).
Le côté [AR] est sur l'axe (OI) et mesure AR = 5 − 2 = 3. La hauteur issue de H est la distance de H à (OI), égale à l'ordonnée de H, soit 2 (le repère est orthonormé). Aire du triangle AHR = (3 × 2)/2 = 3 (unités d'aire).

**2.** Graphiquement : D est au-dessus de D' à droite de H, donc S = [3, +∞[.
Par le calcul : 2x − 4 ≥ −x + 5 équivaut à 3x ≥ 9, soit x ≥ 3. S = [3, +∞[.

**3. a)** N appartient à D si et seulement si 2m = f(m + 1) = 2(m + 1) − 4 = 2m − 2, c'est-à-dire 0 = −2, ce qui est impossible. Aucun point N n'appartient à D.

**b)** Pour N(x, y) : x = m + 1 donne m = x − 1, puis y = 2m = 2(x − 1) = 2x − 2. Tous les points N sont sur la représentation graphique de la fonction affine k : x ↦ 2x − 2.
k et f ont le même coefficient 2 : la droite des points N est parallèle à D. Elle coupe (OJ) en (0, −2) et D en (0, −4) : elle est distincte de D, ce qui explique le a).

**4. a)** h_m est linéaire si et seulement si son ordonnée à l'origine est nulle : 3m − 1 = 0, soit m = 1/3. Alors h_m(x) = (1/3 − 2)x = −(5/3)x.
h_m est constante si et seulement si son coefficient est nul : m − 2 = 0, soit m = 2. Alors h_m(x) = 3 × 2 − 1 = 5.

**b)** h_m(−3) = (m − 2)(−3) + 3m − 1 = −3m + 6 + 3m − 1 = 5, pour tout réel m : E(−3, 5) appartient à toutes les droites D_m.

**c)** Si m − 2 ≠ 2, l'équation h_m(x) = f(x) s'écrit (m − 4)x = −3 − 3m avec m − 4 ≠ 0 : elle a une seule solution, les droites D_m et D sont sécantes. Si m − 2 = 2, soit m = 4, h_4 et f ont le même coefficient 2 : D_4 est parallèle à D, et distincte de D car h_4(x) = 2x + 11 et 11 ≠ −4 (et h_4(−3) = 5).
Donc D_m est parallèle à D si et seulement si m = 4.

**d)** D_m passe par H(3, 2) si et seulement si h_m(3) = 2 : 3(m − 2) + 3m − 1 = 2, soit 6m − 7 = 2, soit m = 3/2.
Alors h_m(x) = −(1/2)x + 7/2. Contrôle : h_m(3) = −3/2 + 7/2 = 2 et h_m(−3) = 3/2 + 7/2 = 5.
