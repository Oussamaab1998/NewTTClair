# Bac Maths 2019 · session de contrôle

- Source : `~/Downloads/math-19-c.pdf` (4 pages, scan). Annexe à rendre : page 4/4, repère $(O,\vec i,\vec j)$ avec les courbes $\mathscr C_1 : y=e^x$ et $\mathscr C_2 : y=x^2$ (pour l'exercice 5, 3) b)).
- Durée 4h, coefficient 4 (as printed).
- Correction : `~/Downloads/correction-math-19-c.pdf` (5 pages). Page 1 titrée « Session de contrôle 2019 BAC MATHS » : c'est bien la correction de cette session.
- Transcription : agent, à relire contre le PDF (reviewed: false).

Notes en français simple.

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 3 | 4s-m.isometries-du-plan | 4s-m.deplacements, 4s-m.similitudes | Vrai/Faux justifié sur des composées (translation, symétries, homothétie) dans un triangle rectangle | aucune figure |
| 2 | 4,5 | 4s-m.similitudes | 4s-m.nombres-complexes, 4s-m.suites-reelles | Similitude indirecte $g$ (I→D, D→K), écriture complexe, centre, axe, $g\circ g$ homothétie, suite de points et somme géométrique | figure à faire (points à placer, construire centre et axe) |
| 3 | 3 | 4s-m.probabilites | — | Pièces défectueuses, test de contrôle, arbre, puis 3 contrôles indépendants (loi binomiale) | arbre à construire |
| 4 | 4 | 4s-m.identite-de-bezout | 4s-m.geometrie-dans-l-espace, 4s-m.divisibilite | Droite intersection de deux plans, puis ses points à coordonnées entières via $7x-13y=1$ | aucune |
| 5 | 5,5 | 4s-m.fonction-exponentielle | 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.fonctions-reciproques, 4s-m.fonction-logarithme, 4s-m.integrales | $g(x)=e^{-1/(2x^2)}$ : continuité, dérivabilité en 0, variations, réciproque, inflexions, tracé sur annexe, volume $V(n)$ et limites | annexe p. 4 : $\mathscr C_1$, $\mathscr C_2$, tracer $\mathscr C$ |

## Exercice 1 (3 points) · 4s-m.isometries-du-plan, 4s-m.deplacements

### Énoncé
Soient $ABC$ un triangle rectangle en $A$ et $\Delta$ la médiatrice du segment $[AB]$.

Répondre par « Vrai » ou « Faux » en justifiant la réponse.

1) $t_{\overrightarrow{BC}}\circ S_\Delta = t_{\overrightarrow{AC}}\circ S_{(AC)}$.

2) $S_{(AB)}\circ h_{(A,2)}\circ S_{(AC)} = h_{(A,-2)}$.

3) Si $f$ est une isométrie fixant les points $A$ et $B$ alors $f^{-1}\circ S_\Delta\circ f$ est une symétrie glissante d'axe $\Delta$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Égalité de deux composées translation∘symétrie | vrai/faux / QCM | $\Delta\parallel(AC)$ donc $S_\Delta\circ S_{(AC)}=t_{\overrightarrow{AB}}$ ; ou décomposer $t_{\overrightarrow{BC}}=t_{\overrightarrow{AC}}\circ t_{\overrightarrow{BA}}$ et $t_{\overrightarrow{BA}}\circ S_\Delta=S_{(AC)}$ | Vrai (corr.) | nouvelle ligne: isométries ; vrai/faux + preuve rédigée |
| 2 | Composée symétrie∘homothétie∘symétrie | vrai/faux / QCM | Homothétie de centre A commute avec les symétries d'axe passant par A ; $S_{(AB)}\circ S_{(AC)}=r_{(A,\pi)}=h_{(A,-1)}$ | Vrai (corr.) | nouvelle ligne: isométries/similitudes ; vrai/faux |
| 3 | Nature de $f^{-1}\circ S_\Delta\circ f$ | vrai/faux / QCM | Isométrie fixant A et B : $f=\mathrm{id}$ ou $f=S_{(AB)}$ ; $(AB)\perp\Delta$ donc $S_{(AB)}$ et $S_\Delta$ commutent ; on obtient $S_\Delta$ | Faux, c'est $S_\Delta$ (corr.) | nouvelle ligne: isométries ; vrai/faux |

### Notes
- Moyen. Le plus dur : 1) (voir que $\Delta\parallel(AC)$ et trouver le bon vecteur $\overrightarrow{AB}$ de $S_\Delta\circ S_{(AC)}$).
- Les trois questions sont indépendantes ; même figure (triangle rectangle en A, médiatrice de $[AB]$).
- Classique « Vrai/Faux sur les composées d'isométries » du début de sujet.

### Correction
- 1) Composer à droite par l'inverse et réduire : symétries d'axes parallèles = translation de vecteur double de l'écart, ici $\overrightarrow{AB}$ ; la somme $\overrightarrow{BC}+\overrightarrow{AB}+\overrightarrow{CA}$ est nulle. Variante : écrire $\overrightarrow{BC}=\overrightarrow{BA}+\overrightarrow{AC}$ et voir que $t_{\overrightarrow{BA}}\circ S_\Delta$ est la symétrie d'axe $t_{\frac12\overrightarrow{BA}}(\Delta)=(AC)$.
- 2) Réordonner (homothétie de centre A et symétries d'axes passant par A commutent), $S_{(AB)}\circ S_{(AC)}$ = demi-tour de centre A = $h_{(A,-1)}$, et $h_{(A,-1)}\circ h_{(A,2)}=h_{(A,-2)}$.
- 3) Les deux cas donnent $S_\Delta$, une symétrie orthogonale, pas une symétrie glissante.
- Pas d'erreur trouvée. Barème non imprimé.

## Exercice 2 (4,5 points) · 4s-m.similitudes, 4s-m.nombres-complexes, 4s-m.suites-reelles

### Énoncé
Dans le plan $P$ muni d'un repère orthonormé direct $R(O,\vec u,\vec v)$, on considère les points $I$, $C$, $D$ et $K$ d'affixes respectives $1+i$, $1+2i$, $2i$ et $3i$.

1) a) Placer les points $I$, $C$, $D$ et $K$ dans le repère $R$.
   b) Montrer qu'il existe une unique similitude indirecte $g$ qui transforme $I$ en $D$ et $D$ en $K$.
   c) Déterminer le rapport de $g$.
   d) Déterminer l'image du triangle $IDO$.

2) Soit $M$ un point du plan et $M'$ son image par $g$. On désigne par $z$ et $z'$ les affixes respectives de $M$ et $M'$.
   a) Montrer que $z'=-\frac12(1+i)\,\bar z+1+2i$.
   b) Soit $\Omega$ le centre de $g$. Déterminer l'affixe de $\Omega$.
   c) Vérifier que $K$ est le milieu du segment $[\Omega I]$.
   d) Construire alors le centre $\Omega$ et l'axe $\Delta$ de $g$.

3) Soit $h=g\circ g$.
   a) Montrer que $h$ est une homothétie de rapport $\frac12$.
   b) On considère la suite de points $(A_n)_{n\in\mathbb N}$ définie par : $A_0=I$ et pour tout $n\in\mathbb N$, $A_{n+2}=h(A_n)$.
   Déterminer et construire les points $A_2$ et $A_4$.
   c) Soit $S_n=A_0A_2+A_2A_4+\dots+A_{2n-2}A_{2n}$.
   Montrer que la suite $(S_n)_{n\in\mathbb N}$ est convergente et déterminer sa limite.

> Pas de figure imprimée. L'élève place I(1,1), C(1,2), D(0,2), K(0,3) dans le repère, puis construit $\Omega(-1,5)$, l'axe de $g$, $A_2$ et $A_4$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Placer 4 points | construction (figure) | Lire partie réelle / imaginaire | I(1,1), C(1,2), D(0,2), K(0,3) | figure interactive (placer des points) |
| 1b | Existence et unicité de $g$ | justification/raisonnement | Théorème : $I\ne D$ et $D\ne K$ → unique similitude indirecte | $I\ne D$, $D\ne K$ (corr.) | nouvelle ligne: similitudes |
| 1c | Rapport de $g$ | valeur | $k=DK/ID$ | $\frac{\sqrt2}{2}$ (corr.) | nouvelle ligne: complexes (module) |
| 1d | Image du triangle IDO | construction (figure) | IDO rectangle isocèle en I ; image rectangle isocèle en D, orientation inversée | triangle $DKC$ (corr.) | nouvelle ligne: similitudes ; figure interactive |
| 2a | Écriture complexe de $g$ | montrer-que | $z'=a\bar z+b$, $g(O)=C$ donne $b$, $g(D)=K$ donne $a$ | $a=-\frac12(1+i)$, $b=1+2i$ (corr.) | nouvelle ligne: complexes |
| 2b | Affixe du centre | valeur | Point fixe : $z=a\bar z+b$, soit $z=\frac{a\bar b+b}{1-\lvert a\rvert^2}$ | $z_\Omega=-1+5i$ (corr.) | nouvelle ligne: complexes |
| 2c | K milieu de $[\Omega I]$ | montrer-que | Moyenne des affixes | $\frac{(-1+5i)+(1+i)}{2}=3i$ (corr.) | nouvelle ligne: complexes |
| 2d | Construire $\Omega$ et l'axe | construction (figure) | $\Omega$ symétrique de I par rapport à K ; axe = bissectrice intérieure de $\widehat{I\Omega D}$ | axe passant par $\Omega$, de direction d'angle $5\pi/8$ (corr. figure) | construction sur figure |
| 3a | $g\circ g$ homothétie de rapport 1/2 | montrer-que | Forme réduite $g=h'\circ S_\Delta=S_\Delta\circ h'$, $h'=h(\Omega,\frac{1}{\sqrt2})$ | $h=h(\Omega,\frac12)$ (corr.) | nouvelle ligne: similitudes |
| 3b | $A_2$, $A_4$ | construction (figure) | $\overrightarrow{\Omega A_{2}}=\frac12\overrightarrow{\Omega I}$, etc. | $A_2=K$ ; $A_4$ milieu de $[\Omega K]$, affixe $-\frac12+4i$ (corr.) | figure interactive |
| 3c | Limite de $S_n$ | valeur | $A_{2k}A_{2k+2}=(\frac12)^k A_0A_2$, somme géométrique, $A_0A_2=IK=\sqrt5$ | $\lim S_n=2\sqrt5$ (corr.) | lignes existantes (analyse) pour la limite ; nouvelle ligne: suites géométriques |

### Notes
- Moyen. Le plus dur : 3c (relier une suite de points à une suite géométrique de longueurs) et 2d (construire l'axe).
- 1d donne $g(O)=C$, utilisé en 2a pour trouver $b$. 2b et 2c donnent $\Omega$ et le fait que $A_2=K$ en 3b. 3a sert à 3b et 3c.
- Classique « similitude indirecte définie par deux couples de points, écriture complexe, forme réduite, $g\circ g$ homothétie, suite de points ».

### Correction
- 1c-1d : rapport par quotient de distances ; image du triangle par conservation de la forme (rectangle isocèle) et inversion de l'orientation.
- 2a : on cherche $a$ et $b$ avec deux images connues ($O\mapsto C$, $D\mapsto K$). 2b : formule du point fixe d'une similitude indirecte.
- 3 : forme réduite, carré d'une similitude indirecte = homothétie de rapport $k^2$ ; puis somme géométrique de raison $\frac12$.
- Erreurs / typos :
  - 2b : la correction écrit « $a\times b+b$ » alors que la formule (et le calcul qui suit, avec $(1-2i)$) utilise $a\times\bar b+b$. Valeur juste : $a\bar b+b=-\frac12+\frac52 i$.
  - 3b : écrit « $\overrightarrow{\Omega A_2}=\frac12\overrightarrow{\Omega I}=A_2=K$ » : mélange d'égalité vectorielle et de point ; il faut « donc $A_2=K$ ».
  - 1d : « isocèle indirecte en D » est une formulation maladroite (l'orientation du triangle est inversée).
- Tous les résultats numériques vérifiés : $g(I)=D$, $g(D)=K$, $g(\Omega)=\Omega$ avec $z_\Omega=-1+5i$, $IK=\sqrt5$, limite $2\sqrt5$.
- Barème non imprimé.

## Exercice 3 (3 points) · 4s-m.probabilites

### Énoncé
Une entreprise fabrique des pièces électroniques pour une marque de voitures. Une étude statistique a prouvé que $6\%$ des pièces fabriquées sont défectueuses.

L'unité de contrôle rejette $97\%$ des pièces défectueuses et $2\%$ des pièces non défectueuses.

On choisit une pièce au hasard et on la soumet à un test de contrôle.
On note $D$ : " la pièce est défectueuse." et $R$ : "la pièce est rejetée par l'unité de contrôle."

1) Traduire la situation par un arbre pondéré de probabilités.

2) a) Calculer la probabilité que la pièce soit défectueuse et ne soit pas rejetée par l'unité de contrôle.
   b) On dit qu'il ya erreur de contrôle lorsque une pièce défectueuse est acceptée ou une pièce non défectueuse est rejetée. Calculer la probabilité pour qu'il y ait une erreur de contrôle.

3) Montrer que la probabilité pour que la pièce soit acceptée est égale à $0{,}923$.

4) Pour la commercialisation de ses pièces l'entreprise décide de faire passer chaque pièce à trois contrôles successifs mais indépendants :
   - Si la pièce est acceptée par les trois contrôles, elle sera commercialisée avec le logo de la marque de voiture.
   - Si elle est acceptée uniquement par deux contrôles, elle sera commercialisée sans le logo de la marque de voiture.
   - Si elle est acceptée uniquement par un contrôle ou rejetée, elle sera détruite.

   a) Montrer que la probabilité pour que la pièce soit commercialisée sans le logo de la marque de voiture est $3\times(0{,}923)^2\times(0{,}077)$.
   b) Déterminer la probabilité pour que la pièce soit détruite.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Arbre pondéré | loi/probabilité | Traduire 6 %, 97 %, 2 % en $p(D)$, $p_D(R)$, $p_{\bar D}(R)$ | $p(D)=0{,}06$ ; $p_D(R)=0{,}97$ ; $p_{\bar D}(R)=0{,}02$ (corr.) | lignes existantes (proba) : arbre |
| 2a | $p(D\cap\bar R)$ | valeur | Produit sur une branche | $0{,}06\times0{,}03=0{,}0018$ (corr.) | lignes existantes (proba) |
| 2b | Probabilité d'erreur | valeur | $p(D\cap\bar R)+p(\bar D\cap R)$ | $0{,}0206$ (corr.) | lignes existantes (proba) |
| 3 | $p(\bar R)=0{,}923$ | montrer-que | Probabilités totales | $0{,}94\times0{,}98+0{,}0018=0{,}923$ (corr.) | lignes existantes (proba) |
| 4a | Commercialisée sans logo | montrer-que | $X$ = nombre d'acceptations, $X\sim\mathcal B(3\,;0{,}923)$, $p(X=2)$ | $3(0{,}923)^2(0{,}077)\approx0{,}1968$ (corr. + calcul) | lignes existantes (proba) : loi binomiale |
| 4b | Détruite | valeur | $p(X=0)+p(X=1)$ | $3(0{,}923)(0{,}077)^2+(0{,}077)^3\approx0{,}0169$ (corr.) | lignes existantes (proba) : loi binomiale |

### Notes
- Facile. Le plus dur : 2b (comprendre « erreur de contrôle » = deux cas) et 4 (reconnaître le schéma de Bernoulli).
- 2a sert à 2b et à 3. 3 donne le paramètre $0{,}923$ de la binomiale en 4.
- Classique « arbre à deux niveaux + répétition indépendante → loi binomiale ».

### Correction
- Arbre, produits sur les branches, probabilités totales, puis loi binomiale de paramètres $n=3$, $p=0{,}923$.
- Valeurs vérifiées : $0{,}0018$ ; $0{,}0206$ ; $0{,}923$ ; $p(X=2)\approx0{,}19680$ ; $p(X\le1)\approx0{,}016874\approx0{,}0169$.
- Typo de notation en 4b : « $C_3^0\big((0{,}923)^0\times0{,}077\big)^{3-0}$ » (parenthèse mal placée) ; le résultat $(0{,}077)^3$ est juste. « l'alea numérique » = la variable aléatoire.
- Barème non imprimé.

## Exercice 4 (4 points) · 4s-m.identite-de-bezout, 4s-m.geometrie-dans-l-espace

### Énoncé
Dans l'espace muni d'un repère orthonormé $(O,\vec i,\vec j,\vec k)$, on considère les plans $P_1$ et $P_2$ d'équations respectives $P_1 : 3x-2y-2z=1$ et $P_2 : 4x-11y+2z=0$.

1) a) Montrer que $P_1$ et $P_2$ se coupent suivant une droite $\Delta$.
   b) Donner une représentation paramétrique de $\Delta$.

**Dans la suite de l'exercice, on se propose de déterminer les points de $\Delta$ à coordonnées entières.**

2) On considère dans $\mathbb Z\times\mathbb Z$ l'équation $(E) : 7x-13y=1$.
   Vérifier que $(2,1)$ est une solution de $(E)$ et résoudre l'équation $(E)$.

3) On considère dans $\mathbb Z\times\mathbb Z\times\mathbb Z$ le système $(S) : \begin{cases}3x-2y-2z=1,\\ 4x-11y+2z=0.\end{cases}$
   a) Soit $(x,y,z)\in\mathbb Z\times\mathbb Z\times\mathbb Z$.
   Montrer que $(x,y,z)$ est solution de $(S)$ si et seulement si $\begin{cases}7x-13y=1,\\ 2z=11y-4x.\end{cases}$
   b) En déduire l'ensemble des points de $\Delta$ à coordonnées entières.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Plans sécants | justification/raisonnement | Vecteurs normaux $(3,-2,-2)$ et $(4,-11,2)$ non colinéaires | non colinéaires (corr.) | nouvelle ligne: espace |
| 1b | Représentation paramétrique | ensemble/équation | Résoudre le système avec un paramètre (ou point + produit vectoriel) | ex. $x=2+26\lambda$, $y=1+14\lambda$, $z=\frac32+25\lambda$ (calcul ; la corr. ne finit pas) | nouvelle ligne: espace |
| 2 | Résoudre $7x-13y=1$ | ensemble/équation | Solution particulière + lemme de Gauss | $\{(2+13k,\,1+7k),\ k\in\mathbb Z\}$ (corr.) | nouvelle ligne: Bézout |
| 3a | Équivalence de systèmes | montrer-que | $(1)+(2)$ ; réciproque par $(1)=(\text{nouv. 1})-(2)$ | — (corr.) | preuve rédigée |
| 3b | Points entiers de $\Delta$ | ensemble/équation | $2z=3+25k$ pair ⇔ $k$ impair, $k=2p+1$ | $(15+26p,\ 8+14p,\ 14+25p)$, $p\in\mathbb Z$ (corr., ensemble corrigé) | nouvelle ligne: arithmétique (parité) |

### Notes
- Moyen. Le plus dur : 3b (voir la condition de parité sur $k$).
- 1b et 3a reposent sur la même combinaison $(1)+(2)$ qui donne $7x-13y=1$ ; 2 alimente 3b.
- Classique « équation diophantienne $ax+by=c$ appliquée aux points entiers d'une droite de l'espace ».

### Correction
- Élimination de $z$ en ajoutant les deux équations, solution générale de $(E)$ par Gauss, puis condition « $3+25k$ pair ».
- Erreurs / manques :
  - 1b : la correction s'arrête à « $x=t$, $7t-13y=1$, $2z=-4t+11y$ » sans donner $y$ et $z$ en fonction de $t$. Complet : $x=t$, $y=\frac{7t-1}{13}$, $z=\frac{25t-11}{26}$, ou bien $x=2+26\lambda$, $y=1+14\lambda$, $z=\frac32+25\lambda$ (direction $\vec n_1\wedge\vec n_2=(-26,-14,-25)$).
  - 3b : la correction écrit $p\in\mathbb Z^*$ ; c'est **$p\in\mathbb Z$**. Le point $(15,8,14)$ ($p=0$) vérifie bien $45-16-28=1$ et $60-88+28=0$.
- Barème non imprimé.

## Exercice 5 (5,5 points) · 4s-m.fonction-exponentielle, 4s-m.derivabilite, 4s-m.fonctions-reciproques, 4s-m.integrales

### Énoncé
Soit la fonction $g$ définie sur $\mathbb R$ par $g(x)=e^{-\frac{1}{2x^2}}$ si $x\neq0$ et $g(0)=0$. On désigne par $\mathscr C$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$ du plan.

1) a) Montrer que $g$ est continue sur $\mathbb R$.
   b) Etudier la parité de $g$. Interpréter graphiquement le résultat.

2) a) Calculer $\lim\limits_{x\to0^+}\frac{g(x)}{x}$ et en déduire que $g$ est dérivable en $0$.
   b) Montrer que $g$ est dérivable sur $\mathbb R^*$ et que $g'(x)=\frac{g(x)}{x^3}$, pour tout $x\neq0$.
   c) Dresser le tableau de variation de $g$.
   d) Montrer que $g$ réalise une bijection de $[0,+\infty[$ sur $[0,1[$.
   e) On désigne par $g^{-1}$ la fonction réciproque de $g$, expliciter $g^{-1}(x)$ pour tout $x\in[0,1[$.

3) a) Montrer que $\mathscr C$ admet deux points d'inflexions $A$ et $B$ que l'on déterminera. ($A$ désigne le point d'inflexion d'abscisse positive).
   b) En annexe, on a représenté dans le repère $(O,\vec i,\vec j)$ les courbes $\mathscr C_1$ et $\mathscr C_2$ d'équations respectives $y=e^x$ et $y=x^2$, pour tout $x\in\mathbb R$.
   Construire dans le même repère les points $A$ et $B$ et tracer la courbe $\mathscr C$.

4) Soit $f$ la fonction définie sur $[0,+\infty[$ par $f(x)=g^2(x)$. Justifier que $f$ est croissante sur $[0,+\infty[$.

5) Soit un entier $n\ge2$. On pose $V(n)=\pi\int_0^n f(t)\,dt$.
   a) Interpréter graphiquement $V(n)$.
   b) Montrer que $V(n)\ge\pi\int_{\sqrt n}^n f(t)\,dt$.
   c) En déduire que $\lim\limits_{n\to+\infty}V(n)=+\infty$.
   d) Montrer que $V(n)\le n\pi$.
   e) Déterminer $\lim\limits_{n\to+\infty}\frac{V(n)}{n}$.

> Annexe (page 4/4) : repère orthonormé $(O,\vec i,\vec j)$ (grande unité). Courbe $\mathscr C_1$ de $y=e^x$ (passe par $(0,1)$, tend vers 0 à gauche) et parabole $\mathscr C_2$ de $y=x^2$ (sommet O). Les deux courbes se coupent pour $x$ négatif (vers $x\approx-0{,}7$). Aucune graduation chiffrée autre que $\vec i$, $\vec j$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Continuité sur $\mathbb R$ | justification/raisonnement | Composée sur $\mathbb R^*$ ; en 0 : $-\frac{1}{2x^2}\to-\infty$, $e^X\to0$ | $\lim_0 g=0=g(0)$ (corr.) | lignes existantes (analyse) : limite |
| 1b | Parité, interprétation | justification/raisonnement | $g(-x)=g(x)$ | $g$ paire, axe $(O,\vec j)$ (corr.) | lignes existantes (analyse) |
| 2a | $\lim_{0^+}g(x)/x$, dérivabilité en 0 | valeur | Changement de variable $X=-1/x^2$ : $\frac{g(x)}{x}=\sqrt{-X}\,e^{X/2}$, croissance comparée ; parité pour $0^-$ | limite 0, $g'(0)=0$ (corr.) | lignes existantes (analyse) : limite, dérivabilité en un point |
| 2b | $g'(x)=g(x)/x^3$ | montrer-que | Dérivée de $e^u$ | $g'(x)=\frac{1}{x^3}e^{-\frac{1}{2x^2}}$ (corr.) | lignes existantes (analyse) : dérivée |
| 2c | Tableau de variation | tableau de variation | Signe de $x^3$ ; limite 1 en $\pm\infty$ | décroissante sur $]-\infty,0]$, croissante sur $[0,+\infty[$, min 0 en 0, limite 1 en $\pm\infty$ (corr.) | tableau de variation |
| 2d | Bijection $[0,+\infty[\to[0,1[$ | justification/raisonnement | Continue, strictement croissante, image $[g(0),\lim g[$ | $[0,1[$ (corr.) | lignes existantes (analyse) |
| 2e | Expliciter $g^{-1}$ | valeur | Résoudre $g(y)=x$ avec $y\ge0$ | $g^{-1}(0)=0$ ; $g^{-1}(x)=\sqrt{-\frac{1}{2\ln x}}$ pour $x\in]0,1[$ (corr., domaine précisé) | nouvelle ligne: réciproque |
| 3a | Points d'inflexion | valeur | $g''(x)=\frac{g(x)(1-3x^2)}{x^6}$, changement de signe | $A(\frac{1}{\sqrt3},e^{-3/2})$, $B(-\frac{1}{\sqrt3},e^{-3/2})$ (corr.) | lignes existantes (analyse) : dérivée seconde |
| 3b | Construire A, B et tracer $\mathscr C$ | tracé de courbe | Ordonnée $e^{-3/2}$ lue sur $\mathscr C_1$ en $x=-\frac32$ ; abscisse $\frac1{\sqrt3}$ : point de $\mathscr C_2$ d'ordonnée $\frac13$ | figure (corr.) | construction sur annexe ; tracé |
| 4 | $f=g^2$ croissante | justification/raisonnement | $f'=2gg'\ge0$ (ou composée de croissantes positives) | $f'\ge0$ (corr.) | lignes existantes (analyse) |
| 5a | Interpréter $V(n)$ | justification/raisonnement | Volume du solide de révolution de $\mathscr C$ autour de $(Ox)$, $x\in[0,n]$ | volume (corr.) | nouvelle ligne: intégrales (volume) |
| 5b | $V(n)\ge\pi\int_{\sqrt n}^n f$ | montrer-que | Chasles + positivité, $\sqrt n\le n$ | $\pi\int_0^{\sqrt n}f\ge0$ (corr.) | nouvelle ligne: intégrales |
| 5c | $\lim V(n)=+\infty$ | valeur | $f$ croissante : $\int_{\sqrt n}^n f\ge f(\sqrt n)(n-\sqrt n)$ | $+\infty$ (corr.) | nouvelle ligne: intégrales ; lignes existantes (analyse) pour la limite |
| 5d | $V(n)\le n\pi$ | montrer-que | $0\le f\le1$, intégrer sur $[0,n]$ | $V(n)\le\pi n$ (à rédiger, la corr. se trompe) | nouvelle ligne: intégrales |
| 5e | $\lim V(n)/n$ | valeur | Encadrement $\pi f(\sqrt n)(1-\frac1{\sqrt n})\le\frac{V(n)}{n}\le\pi$ | $\pi$ (corr.) | lignes existantes (analyse) : limite par encadrement |

### Notes
- Difficile pour un élève moyen. Le plus dur : 2a (changement de variable pour la croissance comparée), 3b (construire $\frac1{\sqrt3}$ et $e^{-3/2}$ avec les courbes données), 5c-5e (encadrements d'intégrales).
- Liens : 2b → 2c → 2d → 2e ; 2b → 3a (dérivée seconde) ; 2c ($0\le g<1$, $g$ croissante sur $[0,+\infty[$) → 4 et 5d ; 4 → 5c ; 5c + 5d → 5e.
- Classique « fonction $e^{-1/x^2}$ prolongée par continuité en 0, réciproque explicite, volume de révolution, encadrement d'intégrale et limite de $V(n)/n$ ».

### Correction
- Continuité par composition et limite en 0 ; dérivabilité en 0 par changement de variable ; $g'$ et $g''$ ; bijection et réciproque via $\ln$ ; volume par la formule $\pi\int f^2$ ; minoration par $f(\sqrt n)(n-\sqrt n)$, majoration par $\pi n$, encadrement final.
- Erreurs / typos :
  - 2c : tableau et texte disent « $g'(x)>0$ » sur $[0,+\infty[$ ; en fait $g'(0)=0$, $g'>0$ sur $]0,+\infty[$.
  - 2d : écrit « $f([0,+\infty[)=[f(0),\lim f[$ » : il s'agit de $g$, pas de $f$.
  - 2e : écrit $g^{-1}(x)=\sqrt{-\frac{1}{2\ln x}}$ « pour tout $x\in[0,1[$ » ; la formule n'a pas de sens en 0. Juste : $g^{-1}(0)=0$ et la formule pour $x\in]0,1[$.
  - 5a : « $g$ continue et positive sur $[0,\pi]$ » : lire $[0,n]$.
  - 5b : première ligne « $\pi\int_{\sqrt n}^n f-\pi\int_{\sqrt n}^n f$ » : lire $\pi\int_0^n f-\pi\int_{\sqrt n}^n f$ ; conclusion « $V(n)\ge\pi\int_0^{\sqrt n}f$ » : lire $V(n)\ge\pi\int_{\sqrt n}^n f$.
  - **5d (erreur de fond)** : la correction intègre sur $[\sqrt n,n]$ et écrit « $V(n)\le\pi(n-\sqrt n)\le\pi n$ ». L'inégalité $V(n)\le\pi(n-\sqrt n)$ est **fausse** : numériquement $\int_0^4 f\approx2{,}475>2=4-\sqrt4$, $\int_0^{100}f\approx98{,}24>90$. Il faut intégrer $f\le1$ sur $[0,n]$ : $V(n)=\pi\int_0^n f\le\pi n$.
- Valeurs vérifiées : $g(\frac1{\sqrt3})=e^{-3/2}\approx0{,}2231$ ; limite $\pi$ cohérente avec $\int_0^n f\approx n-1{,}77$ pour $n$ grand.
- Barème non imprimé.

## Remarques sur le sujet
- Sujet à 5 exercices équilibré : géométrie plane (1 + 2 = 7,5 pts), probabilités (3), arithmétique + espace (4), analyse (5,5). L'analyse ne pèse que 5,5 points.
- Pour l'app aujourd'hui : seuls l'exercice 3 (arbre + binomiale) et une bonne partie de l'exercice 5 (limites, dérivées, tableau, inflexion, limite par encadrement) passent avec les lignes existantes. Ex 1, 2, 4 demandent de nouvelles lignes (isométries/similitudes, complexes, Bézout, espace).
- L'exercice 5 demande une construction sur l'annexe à partir de courbes données ($e^x$, $x^2$) : il faudra une figure interactive où l'élève lit $e^{-3/2}$ sur $\mathscr C_1$ et $\frac1{\sqrt3}$ sur $\mathscr C_2$.
- L'exercice 2 se fait sur une figure à construire (points, centre, axe, suite de points) : besoin d'une grille interactive avec affixes.
- La correction disponible contient une vraie erreur (Ex 5, 5d) et une erreur d'ensemble (Ex 4, $p\in\mathbb Z^*$) : toujours vérifier par le moteur avant d'en tirer une réponse.
