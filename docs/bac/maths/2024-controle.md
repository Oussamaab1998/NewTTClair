# Bac Maths 2024 · session de contrôle

- Source : `~/Downloads/math-24-c.pdf` (5 pages, scan). Annexe à rendre : page 5/5 (figure 1 de l'exercice 1 : repère gradué, cercle $\zeta$ de centre O et de rayon 2, point K ; figure 2 de l'exercice 2 : rectangle EFGH avec I, Q, O, S, D).
- Durée 4h, coefficient 4.
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 4 | 4s-m.nombres-complexes | 4s-m.similitudes | Équation du second degré, similitude indirecte $z'=(1-i\sqrt3)\bar z-3-i\sqrt3$, image d'un cercle | Figure 1 (annexe p. 5) |
| 2 | 5 | 4s-m.deplacements | 4s-m.isometries-du-plan | Antidéplacements dans un rectangle : symétrie axiale, symétrie glissante, composée = rotation d'angle $-\frac{5\pi}{8}$ | Figure 2 (annexe p. 5) |
| 3 | 4 | 4s-m.probabilites | — | Urne, tirage avec remise conditionnelle, Bayes ; indépendance de deux événements avec paramètres n, m | aucune |
| 4 | 7 | 4s-m.fonction-exponentielle | 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.fonctions-reciproques, 4s-m.integrales, 4s-m.suites-reelles | Étude de $e^{1-\sqrt x}$, réciproque, aire ; fonctions intégrales $F_n$, récurrence, limite $L_n=e\,n!$ | aucune |

## Exercice 1 (4 points) · 4s-m.nombres-complexes, 4s-m.similitudes

### Énoncé
Le plan est rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$.

1) On considère dans $\mathbb C$ l'équation $(E):\ z^2+(1+i\sqrt3)z-2+2i\sqrt3=0$.
   a) Développer $(3-i\sqrt3)^2$.
   b) Résoudre l'équation (E).
2) Soit les points $\Omega$ et K d'affixes $z_\Omega=1-i\sqrt3$ et $z_K=-2$.
   a) Ecrire $z_\Omega$ sous forme exponentielle.
   b) Dans **la figure 1** de l'annexe ci-jointe, on a tracé le cercle $\zeta$ de centre O et de rayon 2 et on a placé le point K. Construire le point $\Omega$.
3) Soit $\varphi$ la similitude indirecte qui, à tout point M du plan d'affixe z associe le point M' d'affixe $z'=(1-i\sqrt3)\,\bar z-3-i\sqrt3$.
   a) Déterminer le rapport de $\varphi$.
   b) Vérifier que $\Omega$ est le centre de $\varphi$.
   c) Montrer que $\varphi$ est d'axe $(\Omega K)$.
4) Soit le cercle $\zeta'=\varphi(\zeta)$ et le point A d'affixe $z_A=2e^{i\frac{\pi}{4}}$.
   La symétrique de la droite $(\Omega A)$ par rapport à la droite $(\Omega K)$ recoupe $\zeta'$ en B.
   a) Construire le cercle $\zeta'$.
   b) Montrer que la droite $(\Omega B)$ est l'image de la droite $(\Omega A)$ par $\varphi$.
   c) En déduire que l'affixe de B est $z_B=(\sqrt2-\sqrt6-3)-i(\sqrt2+\sqrt3+\sqrt6)$.

> Figure 1 (annexe p. 5) : repère $(O,\vec u,\vec v)$ gradué de $-7$ à $3$ en abscisse et de $-5$ à $2$ en ordonnée ; cercle $\zeta$ de centre O, rayon 2 ; K placé en $(-2,0)$. Beaucoup de place en bas à gauche pour tracer $\zeta'$ (centre $(-3,-\sqrt3)$, rayon 4).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $(3-i\sqrt3)^2$ | valeur | identité remarquable | $6-6i\sqrt3$ (non vérifié) | nouvelle ligne: complexes |
| 1b | résoudre (E) | ensemble/équation | discriminant $\Delta=6-6i\sqrt3=(3-i\sqrt3)^2$ | $\{1-i\sqrt3,\ -2\}$ (contrôlé) | nouvelle ligne: complexes |
| 2a | forme exponentielle de $z_\Omega$ | valeur | module 2, argument | $2e^{-i\frac{\pi}{3}}$ (non vérifié) | nouvelle ligne: complexes |
| 2b | construire $\Omega$ | construction (figure) | $\Omega\in\zeta$ et d'abscisse 1, sous l'axe | — | construction sur annexe |
| 3a | rapport de $\varphi$ | valeur | $\lvert1-i\sqrt3\rvert$ | $2$ (non vérifié) | nouvelle ligne: similitudes |
| 3b | $\Omega$ centre | montrer-que | $\varphi(z_\Omega)=z_\Omega$ | — (contrôlé) | nouvelle ligne: similitudes |
| 3c | axe $(\Omega K)$ | montrer-que | $\varphi(K)=-5+i\sqrt3=\Omega+2\overrightarrow{\Omega K}$ | — (contrôlé) | preuve rédigée |
| 4a | construire $\zeta'$ | construction (figure) | centre $\varphi(O)=-3-i\sqrt3$, rayon $2\times2=4$ ; $\Omega\in\zeta'$ | cercle de centre $(-3,-\sqrt3)$, rayon 4 (contrôlé) | construction sur annexe |
| 4b | $(\Omega B)=\varphi((\Omega A))$ | montrer-que | $\varphi=h(\Omega,2)\circ S_{(\Omega K)}$ ; l'homothétie laisse invariantes les droites passant par $\Omega$ | — | preuve rédigée |
| 4c | affixe de B | montrer-que | $B=\varphi(A)$ (A sur $\zeta$, $\varphi(A)\neq\Omega$) puis calcul | $\varphi(z_A)=z_B$ (contrôlé numériquement) | nouvelle ligne: complexes |

### Notes
- Difficulté : moyen. Question la plus dure : 4c (comprendre que B est $\varphi(A)$ parce que $\Omega$ est aussi sur $\zeta'$).
- Liens : 1b donne $z_\Omega$ et $z_K$ ; 3b et 3c fixent la forme réduite de $\varphi$ utilisée en 4b ; 4a et 4b donnent 4c.
- Pattern classique : « similitude indirecte donnée par son écriture complexe : rapport, centre, axe, image d'un cercle ».

## Exercice 2 (5 points) · 4s-m.deplacements, 4s-m.isometries-du-plan

### Énoncé
Le plan est orienté dans le sens direct.
Dans la **figure 2** de l'annexe ci-jointe :
EFGH est un rectangle direct et IHE est un triangle isocèle en I tel que $(\widehat{\overrightarrow{IH},\overrightarrow{IE}})\equiv\frac{3\pi}{8}\ [2\pi]$.
D et S sont les points du segment [GF] tels que $GS=SD=DF$.
Les parallèles à (EF) menées respectivement de D et S coupent (IE) et (IH) respectivement en O et en Q.

1) Soit f l'antidéplacement tel que $f(F)=G$ et $f(S)=D$.
   a) Montrer que f est la symétrie orthogonale d'axe la médiatrice du segment [FG].
   b) Montrer que $f(O)=Q$.
   c) Montrer que le quadrilatère QODS est un rectangle.
2) La droite (OQ) coupe (HG) en M et coupe (EF) en N.
   a) Montrer qu'il existe un unique antidéplacement g tel que $g(M)=O$ et $g(Q)=N$.
   b) Montrer que g est une symétrie glissante d'axe (OQ).
   c) Déterminer le vecteur $\vec u$ de g.
3) La droite (QS) coupe (EI) en A et coupe (EH) en B.
   a) Montrer que O est le milieu du segment [AE] puis que Q est le milieu du segment [AB].
   b) Montrer alors que $g(A)=E$.
4) On pose $R=S_{(IE)}\circ g$.
   a) Caractériser $S_{(IE)}\circ S_{(OQ)}$.
   b) Montrer que R est une rotation d'angle $-\frac{5\pi}{8}$.
   c) Déterminer $R(M)$ et $R(A)$.
   d) Construire le centre $\Omega$ de R.
5) Soit P le symétrique de N par rapport à la droite (IE).
   Montrer que les points $\Omega$, P et E sont alignés.

> Figure 2 (annexe p. 5) : rectangle EFGH avec E en bas à gauche, F en bas à droite, G en haut à droite, H en haut à gauche. I est à l'intérieur, sur la médiatrice horizontale de [EH], plus près du côté [EH] ; segments [HI] et [IE]. S et D sur [GF] (S au tiers supérieur, D au tiers inférieur) ; segment [QS] horizontal avec Q sur [HI] ; segment [OD] horizontal avec O sur [IE].

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | f symétrie d'axe médiatrice de [FG] | montrer-que | la symétrie échange F et G, et S et D ; unicité de l'antidéplacement | — | nouvelle ligne: géométrie (antidéplacements) |
| 1b | $f(O)=Q$ | montrer-que | O, Q symétriques par rapport à la médiatrice de [FG] (axe de symétrie du triangle IHE) | — | preuve rédigée |
| 1c | QODS rectangle | montrer-que | (QS) et (OD) parallèles à (EF), $QS=OD$, axe de symétrie | — | preuve rédigée |
| 2a | existence et unicité de g | justification/raisonnement | $MO=QN$ et $M\neq Q$ | — | preuve rédigée |
| 2b | g symétrie glissante d'axe (OQ) | montrer-que | g conserve la droite (OQ) sans point fixe | — | preuve rédigée |
| 2c | vecteur de g | valeur | $g=t_{\vec u}\circ S_{(OQ)}$ avec $g(M)=O$, M et O sur l'axe | $\vec u=\overrightarrow{MO}$ ($=\overrightarrow{QN}=\overrightarrow{GD}$) (non vérifié, contrôlé en coordonnées) | nouvelle ligne: géométrie |
| 3a | O milieu de [AE], Q milieu de [AB] | montrer-que | parallèles (EF), (OD), (AS) équidistantes car $GS=SD=DF$ (Thalès sur (EA)) ; puis droite des milieux dans AEB avec $(OQ)\parallel(EB)$ | — | preuve rédigée |
| 3b | $g(A)=E$ | montrer-que | $S_{(OQ)}(A)=B$ puis $t_{\vec u}(B)=E$ | — | preuve rédigée |
| 4a | caractériser $S_{(IE)}\circ S_{(OQ)}$ | valeur | axes sécants en O, angle double de $(\widehat{(OQ),(IE)})$ | rotation de centre O et d'angle $-\frac{5\pi}{8}$ (non vérifié, contrôlé en coordonnées) | nouvelle ligne: géométrie |
| 4b | R rotation d'angle $-\frac{5\pi}{8}$ | montrer-que | $R=S_{(IE)}\circ S_{(OQ)}\circ t_{\vec u}$ | — | preuve rédigée |
| 4c | $R(M)$, $R(A)$ | valeur | $g(M)=O\in(IE)$, $g(A)=E\in(IE)$ | $R(M)=O$, $R(A)=E$ (non vérifié) | nouvelle ligne: géométrie |
| 4d | construire $\Omega$ | construction (figure) | intersection des médiatrices de [MO] et [AE] | $\Omega$ = intersection de (QS) et de la perpendiculaire à (IE) en O (non vérifié) | construction sur annexe |
| 5 | $\Omega$, P, E alignés | justification/raisonnement | $R(Q)=S_{(IE)}(N)=P$ et $R(A)=E$ ; Q, A, $\Omega$ alignés sur (QS), donc leurs images aussi | — | preuve rédigée |

### Notes
- Difficulté : difficile. Questions les plus dures : 4a (angle entre (OQ) et (IE) : il faut l'angle $\widehat{IEH}=\frac{5\pi}{16}$) et 5.
- Liens : 1 fixe la symétrie du dessin ; 2c et 3b donnent g en entier ; 4a + 2c donnent 4b ; 4c donne deux couples point/image pour 4d ; 4 sert en 5.
- Pattern classique : « antidéplacements dans une figure à axe de symétrie, symétrie glissante, composée de deux symétries = rotation ». En coordonnées ($E=(0,0)$, $H=(0,h)$, $I=(d,\frac h2)$) : $O=(\frac{2d}{3},\frac h3)$, $Q=(\frac{2d}{3},\frac{2h}{3})$, $A=(\frac{4d}{3},\frac{2h}{3})$, $B=(0,\frac{2h}{3})$.

## Exercice 3 (4 points) · 4s-m.probabilites

### Énoncé
Une urne contient :
- 5 boules blanches numérotées 1 ; 1 ; 1 ; 2 ; 2.
- 5 boules noires numérotées 1 ; 1 ; 2 ; 2 ; 2.

Toutes les boules sont indiscernables au toucher.

1) Une épreuve consiste à tirer au hasard et successivement deux boules de l'urne de la manière suivante :
   - Si la première boule tirée est noire et numérotée 1, on la remet dans l'urne et on tire la deuxième boule.
   - Sinon on ne remet pas la première boule dans l'urne et on tire la deuxième boule.

   On considère les événements suivants :
   A « La première boule tirée est noire et numérotée 1 »,
   B « La deuxième boule tirée est noire et numérotée 1 ».
   a) Calculer les probabilités $p(A)$, $p(B/A)$ et $p(B/\bar A)$.
   b) Montrer que $p(B)=\frac{49}{225}$.
   c) Sachant que la deuxième boule tirée est noire et numérotée 1, calculer la probabilité que la première boule tirée soit aussi noire et numérotée 1.
2) Dans cette question on suppose que l'urne contient :
   - $(n+3)$ boules blanches dont trois boules sont numérotées 1 et n boules sont numérotées 2,
   - $(m+2)$ boules noires dont deux boules sont numérotées 1 et m boules sont numérotées 2,

   où n et m sont deux entiers naturels tels que $n\geq2$ et $m\geq2$.
   Toutes les boules sont indiscernables au toucher.
   Une épreuve consiste à tirer au hasard une boule de l'urne.
   Soit les événements suivants :
   E « La boule tirée est noire » et F « La boule tirée est numérotée 1 ».
   a) Déterminer $p(E)$ et $p(F)$ en fonction de n et m.
   b) Montrer que E et F sont indépendants si et seulement si $2n=3m$.
   c) L'urne ne peut contenir qu'au plus 30 boules. Déterminer les valeurs possibles de n et m pour que les évènements E et F soient indépendants.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $p(A)$, $p(B/A)$, $p(B/\bar A)$ | loi/probabilité | équiprobabilité ; avec remise si A, sans remise sinon | $\frac15$, $\frac15$, $\frac29$ (non vérifié, contrôlé avec 1b) | lignes existantes (proba) |
| 1b | $p(B)=\frac{49}{225}$ | montrer-que | probabilités totales (arbre) | $\frac1{25}+\frac{8}{45}=\frac{49}{225}$ | lignes existantes (proba) |
| 1c | $p(A/B)$ | loi/probabilité | Bayes | $\frac{9}{49}$ (non vérifié) | lignes existantes (proba) |
| 2a | $p(E)$, $p(F)$ | loi/probabilité | dénombrement, total $n+m+5$ | $p(E)=\frac{m+2}{n+m+5}$, $p(F)=\frac{5}{n+m+5}$ (non vérifié) | lignes existantes (proba), avec paramètres |
| 2b | indépendance $\iff 2n=3m$ | montrer-que | $p(E\cap F)=\frac{2}{n+m+5}$ ; $p(E\cap F)=p(E)p(F)$ | — | preuve rédigée |
| 2c | couples (n, m) | ensemble/équation | $n=3k$, $m=2k$, $5k+5\leq30$ | $(3,2),(6,4),(9,6),(12,8),(15,10)$ (non vérifié) | nouvelle ligne: arithmétique simple |

### Notes
- Difficulté : facile à moyen. Question la plus dure : 1a, $p(B/\bar A)$ (bien voir qu'il reste 9 boules dont 2 noires numérotées 1).
- Liens : 1a donne 1b par l'arbre, 1b donne 1c ; 2a donne 2b, 2b donne 2c.
- Pattern classique : « tirage successif avec règle de remise conditionnelle, arbre, Bayes » puis « indépendance avec paramètres ».

## Exercice 4 (7 points) · 4s-m.fonction-exponentielle, 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.fonctions-reciproques, 4s-m.integrales, 4s-m.suites-reelles

### Énoncé
**A/** Soit f la fonction définie sur $[0,+\infty[$ par $f(x)=e^{1-\sqrt x}$ et (C) sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1) a) Vérifier que la droite d'équation $y=0$ est une asymptote à la courbe (C).
   b) Montrer que $\lim_{x\to0^+}\frac{f(x)-e}{x}=-\infty$. Interpréter graphiquement le résultat.
2) a) Calculer $f'(x)$ pour tout $x>0$.
   b) En déduire que f est strictement décroissante sur $[0,+\infty[$.
   c) Montrer que le réel 1 est l'unique solution dans $[0,+\infty[$ de l'équation $f(x)=x$.
3) a) Dresser le tableau de variation de f.
   b) Tracer (C).
4) a) Montrer que f réalise une bijection de $[0,+\infty[$ sur un intervalle J que l'on déterminera.
   On note $f^{-1}$ la fonction réciproque de f et (C') sa courbe représentative dans le repère $(O,\vec i,\vec j)$.
   b) Tracer la courbe (C').
5) a) Montrer que pour tout $x\in J$, $f^{-1}(x)=(1-\ln x)^2$.
   b) Montrer que $\int_1^e(1-\ln x)^2\,dx=2e-5$.
   c) Calculer l'aire $\mathcal A$ de la partie du plan limitée par la courbe (C) et les droites d'équations $x=0$, $x=1$ et $y=0$.

**B/** Soit $n\in\mathbb N^*$ et $F_n$ la fonction définie sur $[0,+\infty[$ par $F_n(x)=\int_0^x t^n f(t^2)\,dt$.

1) a) Montrer que pour tout $x\geq0$, $F_1(x)=e-(x+1)e^{1-x}$.
   b) Déterminer $\lim_{x\to+\infty}F_1(x)$.
2) Soit $n\geq1$. Montrer que pour tout $x\geq0$, $F_{n+1}(x)=-x^{n+1}e^{1-x}+(n+1)F_n(x)$.
3) a) Montrer que pour tout $n\geq1$, la fonction $F_n$ est croissante sur $[0,+\infty[$.
   b) Montrer par récurrence que pour tout $n\geq1$, $F_n(x)\leq e\,n!$ pour tout $x\geq0$.
   c) Montrer que pour tout $n\geq1$, la fonction $F_n$ possède une limite finie $L_n$ quand x tend vers $+\infty$.
4) Montrer que pour tout $n\geq1$, $L_n=e\,n!$.

> Pas de figure : (C) et (C') sont à tracer sur la copie.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1a | asymptote $y=0$ | justification/raisonnement | $\lim_{+\infty}e^{1-\sqrt x}=0$ | — | lignes existantes (analyse) |
| A1b | $\lim_{0^+}\frac{f(x)-e}{x}$ + interprétation | valeur | $\frac{e(e^{-\sqrt x}-1)}{-\sqrt x}\cdot\frac{-1}{\sqrt x}$ | $-\infty$ : demi-tangente verticale au point $(0,e)$ (non vérifié) | lignes existantes (analyse) |
| A2a | $f'(x)$ | valeur | dérivée de $e^u$ | $-\frac{1}{2\sqrt x}e^{1-\sqrt x}$ (non vérifié) | lignes existantes (analyse) |
| A2b | f strictement décroissante | justification/raisonnement | signe de f' + continuité en 0 | — | lignes existantes (analyse) |
| A2c | 1 unique solution de $f(x)=x$ | justification/raisonnement | $x\mapsto f(x)-x$ strictement décroissante, s'annule en 1 | — | lignes existantes (analyse) |
| A3a | tableau de variation | tableau de variation | — | de $e$ (en 0) décroissante vers $0$ | tableau de variation |
| A3b | tracer (C) | tracé de courbe | demi-tangente verticale en $(0,e)$, asymptote $y=0$, point $(1,1)$ | — | tracé |
| A4a | bijection et J | valeur | continue strictement décroissante | $J=]0,e]$ (non vérifié) | lignes existantes (analyse) |
| A4b | tracer (C') | tracé de courbe | symétrie par rapport à $y=x$ | — | tracé |
| A5a | $f^{-1}(x)=(1-\ln x)^2$ | montrer-que | résoudre $y=e^{1-\sqrt x}$ | — | lignes existantes (analyse) |
| A5b | $\int_1^e(1-\ln x)^2dx=2e-5$ | montrer-que | intégration par parties (deux fois) | — (contrôlé numériquement) | preuve rédigée |
| A5c | aire $\mathcal A$ | valeur | carré $[0,1]^2$ + aire entre $y=1$ et (C) lue sur (C') | $2e-4$ u.a. (contrôlé numériquement) | nouvelle ligne: intégrales |
| B1a | $F_1(x)$ | montrer-que | $F_1(x)=\int_0^x te^{1-t}dt$, IPP | — | preuve rédigée |
| B1b | $\lim F_1$ | valeur | $(x+1)e^{1-x}\to0$ | $e$ (non vérifié) | lignes existantes (analyse) |
| B2 | relation de récurrence | montrer-que | IPP | — | preuve rédigée |
| B3a | $F_n$ croissante | justification/raisonnement | $F_n'(x)=x^ne^{1-x}\geq0$ | — | lignes existantes (analyse) |
| B3b | $F_n\leq e\,n!$ | récurrence | B2 et $-x^{n+1}e^{1-x}\leq0$ | — | récurrence |
| B3c | limite finie $L_n$ | justification/raisonnement | croissante et majorée | — | preuve rédigée |
| B4 | $L_n=e\,n!$ | récurrence | passage à la limite dans B2 : $L_{n+1}=(n+1)L_n$, $L_1=e$ | — | récurrence |

### Notes
- Difficulté : moyen. Questions les plus dures : A5c (utiliser la réciproque pour l'aire) et B4.
- Liens : A2c donne le point $(1,1)$ utile en A5c ; A5a et A5b donnent A5c ; B1 initialise les récurrences B3b et B4 ; B2 sert en B3b et B4.
- Pattern classique : « fonction exponentielle, réciproque explicite, aire par symétrie » puis « fonctions intégrales $F_n$, IPP, récurrence, $n!$ » (intégrale de type Gamma).

## Remarques sur le sujet
- Équilibre : 9 points de géométrie (complexes + antidéplacements), 4 de probabilités, 7 d'analyse. Pas d'arithmétique.
- Sujet de contrôle plutôt classique et un peu plus court que la session principale ; une seule page d'annexe avec deux figures.
- Ex. 3 est le plus proche de ce que l'app sait déjà faire (arbres, Bayes) ; la partie 2 demande des probabilités avec paramètres n, m.
- Ex. 4 A est jouable avec les lignes d'analyse existantes jusqu'à A4 ; A5 et toute la partie B demandent intégrales, IPP et récurrence rédigées.
- Ex. 2 est une géométrie pure sans repère : l'app aurait besoin d'une figure interactive (axes de symétrie, glissement) pour la rendre compréhensible.
