# Bac Maths 2021 · session principale

- Source : `~/Downloads/math-21-p.pdf` (4 pages, scan). Annexe à rendre : page 4/4 (figure de l'exercice 1 : rectangle $OABC$ de centre $I$ et point $D$ sur $[OA]$, à compléter par les constructions).
- Durée 4h, coefficient 4.
- Correction : `~/Downloads/correction-math-21-p.pdf` (9 pages). Page 1 vérifiée : « Section : Mathématiques, Session principale 2021 », c'est bien la correction de ce sujet.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5.5 | 4s-m.deplacements | 4s-m.isometries-du-plan, 4s-m.nombres-complexes | Rectangle $OABC$ : rotation $f$ d'angle $\frac{\pi}{6}$ ($O\mapsto I$, $D\mapsto B$), symétrie glissante $g$, $f^{-1}\circ g=S_{(OA)}$, puis complexes et rotation de centre $E$ | Annexe p. 4/4 (construire $\Omega$) |
| 2 | 4 | 4s-m.divisibilite | — | $21^n\equiv1+20n\ (100)$, deux derniers chiffres de $2021^{2021}$, ensemble $E$ des $x$ avec $x^n\equiv1+n(x-1)\ (100)$ | aucune |
| 3 | 6 | 4s-m.fonction-logarithme | 4s-m.derivabilite, 4s-m.continuite-et-limites, 4s-m.suites-reelles | $\varphi(x)=\frac{1+\ln x}{x}$, courbes translatées $\varphi_n(x)=\varphi(x+n)$, suite $(\alpha_n)$ solution de $\varphi(x+n)=\varphi(x)$, limite $\frac1e$ | aucune (tracés sur la copie) |
| 4 | 4.5 | 4s-m.integrales | 4s-m.primitives, 4s-m.fonction-exponentielle, 4s-m.continuite-et-limites | Fonctions définies par une intégrale avec $e^{-\sqrt t}$, IPP, aire entre $f=e^{-\sqrt x}$ et $g=\sqrt x e^{-\sqrt x}$ et sa limite | Figure dans le sujet (p. 3/4), rien à rendre |

## Exercice 1 (5.5 points) · 4s-m.deplacements, 4s-m.isometries-du-plan, 4s-m.nombres-complexes

### Énoncé
Le plan est orienté dans le sens direct.
Dans la figure de l'annexe jointe, $OABC$ est un rectangle de centre $I$ tel que $OC=1$, $(\overrightarrow{OA},\overrightarrow{OB})\equiv\frac{\pi}{6}\ [2\pi]$ et $D$ le point du segment $[OA]$ tel que $OD=OC$.

1) a/ Montrer qu'il existe un unique déplacement $f$ qui envoie $O$ sur $I$ et $D$ sur $B$.
   b/ Montrer que $f$ est une rotation d'angle $\frac{\pi}{6}$.
   c/ On note $\Omega$ le centre de $f$. Construire $\Omega$.

2) Soit $g$ l'antidéplacement qui envoie $O$ sur $I$ et $D$ sur $B$.
   a/ Montrer que $g$ est une symétrie glissante.
   b/ Soit $J$ le milieu du segment $[OI]$ et $K$ le milieu du segment $[BD]$. Les droites $(JK)$ et $(OA)$ se coupent au point $E$. Montrer que $g(E)=J$.
   c/ En déduire que $g=S_{(JK)}\circ t_{\overrightarrow{EJ}}$.

3) a/ Montrer que $f^{-1}\circ g=S_{(OA)}$. En déduire que $f(E)=J$.
   b/ Comparer $OE$ et $OJ$. En déduire que les droites $(O\Omega)$ et $(JK)$ sont perpendiculaires.

Dans la suite, on munit le plan du repère orthonormé direct $(O,\overrightarrow{OD},\overrightarrow{OC})$. On note $z_I$, $z_J$ et $z_K$ les affixes respectives des points $I$, $J$ et $K$.

4) a/ Justifier que $z_I=e^{i\frac{\pi}{6}}$.
   b/ Montrer que $z_K-z_J=\cos\left(\frac{\pi}{12}\right)e^{i\frac{\pi}{12}}$.
   c/ Déterminer une mesure de l'angle orienté $(\overrightarrow{OD},\overrightarrow{JK})$.

5) Soit $M$ un point de la droite $(JK)$. On désigne par $N$ le symétrique de $M$ par rapport à $(OA)$ et par $P$ l'image de $M$ par $g$.
   a/ Soit $r$ la rotation de centre $E$ et d'angle $-\frac{\pi}{6}$. Montrer que $r(M)=N$.
   b/ En déduire que $f(N)=P$.

> Figure (annexe p. 4/4) : rectangle $OABC$ posé à plat, $O$ en bas à gauche, $A$ en bas à droite, $B$ en haut à droite, $C$ en haut à gauche ; les diagonales $[OB]$ et $[AC]$ se coupent en $I$ ; $D$ est marqué sur $[OA]$, un peu à droite du milieu ($OD=1$, $OA=\sqrt3$). Rien d'autre n'est tracé.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Existence et unicité de $f$ | justification/raisonnement | $IOC$ équilatéral donc $IB=IO=OC=OD$ : $OD=IB\neq0$ | — | nouvelle ligne: transformations |
| 1b | $f$ rotation d'angle $\frac{\pi}{6}$ | montrer-que | $(\overrightarrow{OD},\overrightarrow{IB})=(\overrightarrow{OA},\overrightarrow{OB})=\frac{\pi}{6}\neq0$ | — | nouvelle ligne: transformations |
| 1c | Construire $\Omega$ | construction (figure) | Intersection des médiatrices de $[OI]$ et $[BD]$ | $\Omega=\text{méd}[OI]\cap\text{méd}[BD]$ (corr.) ; affixe $-\frac12+i\left(1+\frac{\sqrt3}{2}\right)$ dans le repère de 4 (calcul agent) | construction sur annexe |
| 2a | $g$ symétrie glissante | justification/raisonnement | Médiatrices de $[OI]$ et $[BD]$ distinctes | — | preuve rédigée |
| 2b | $g(E)=J$ | montrer-que | Axe de $g$ $=(JK)$ (milieux) invariant ; $g((OD))=(IB)$ ; $g(E)\in(IB)\cap(JK)=\{J\}$ | — | preuve rédigée |
| 2c | $g=S_{(JK)}\circ t_{\overrightarrow{EJ}}$ | montrer-que | Forme réduite ; $E$ sur l'axe donc $g(E)=t_{\vec u}(E)$ | — | nouvelle ligne: transformations |
| 3a | $f^{-1}\circ g=S_{(OA)}$, $f(E)=J$ | montrer-que | Antidéplacement qui fixe $O$ et $D$ ; $f=g\circ S_{(OA)}$ et $S_{(OA)}(E)=E$ | — | preuve rédigée |
| 3b | Comparer $OE$, $OJ$ ; $(O\Omega)\perp(JK)$ | justification/raisonnement | $OE=IJ=OJ$ ; $\Omega E=\Omega J$ ; $(O\Omega)$ médiatrice de $[EJ]$ | $OE=OJ$ $\left(=\frac12\right)$ (corr.) | preuve rédigée |
| 4a | $z_I=e^{i\frac{\pi}{6}}$ | montrer-que | $OI=OC=1$ et $(\overrightarrow{OD},\overrightarrow{OI})=\frac{\pi}{6}$ | — | nouvelle ligne: complexes |
| 4b | $z_K-z_J=\cos\frac{\pi}{12}e^{i\frac{\pi}{12}}$ | montrer-que | $z_B=2e^{i\frac{\pi}{6}}$, milieux, factorisation par l'angle moitié | — | nouvelle ligne: complexes |
| 4c | $(\overrightarrow{OD},\overrightarrow{JK})$ | valeur | Argument de $z_K-z_J$ ($\cos\frac{\pi}{12}>0$) | $\frac{\pi}{12}\ [2\pi]$ (corr.) | nouvelle ligne: complexes |
| 5a | $r(M)=N$ | montrer-que | $E\in(OA)$ donc $EM=EN$ ; $(\overrightarrow{EM},\overrightarrow{EN})=-2(\overrightarrow{OD},\overrightarrow{JK})=-\frac{\pi}{6}$ | — | nouvelle ligne: transformations |
| 5b | $f(N)=P$ | montrer-que | $f\circ r$ translation (angles opposés), $f\circ r(E)=J$ donc $f\circ r=t_{\overrightarrow{EJ}}$ ; $P=g(M)=t_{\overrightarrow{EJ}}(M)$ car $M\in(JK)$ | — | preuve rédigée |

### Notes
- Difficile et long (5.5 pts). Questions les plus difficiles : 2b (image de $E$ par l'invariance de l'axe) et 5b (composer $f$ et $r$).
- 1b et 2c servent en 3a ; 3a ($f(E)=J$) sert en 3b et 5b ; 4c sert en 5a ; 5a sert en 5b.
- Schéma classique « un déplacement et un antidéplacement qui ont les mêmes images de deux points », « $f^{-1}\circ g$ = symétrie orthogonale », puis passage aux complexes.
- Valeurs vérifiées par calcul (repère de 4) : $z_D=1$, $z_C=i$, $z_A=\sqrt3$, $z_B=\sqrt3+i$, $z_J=\frac12e^{i\frac{\pi}{6}}$, $z_E=-\frac12$, $f(E)=J$, $(O\Omega)\perp(JK)$.

### Correction
- Méthode : 1 par le triangle équilatéral $IOC$ et un angle de vecteurs ; centre par deux médiatrices ; 2 par la caractérisation des antidéplacements et l'invariance de l'axe d'une symétrie glissante ; 3a en comparant deux antidéplacements qui coïncident en $O$ et $D$ ; 3b par conservation des distances ; 4 par la géométrie du rectangle ($OB=2$) et la factorisation par l'angle moitié ; 5 par composition de rotations d'angles opposés.
- Coquilles et erreurs :
  - 1a : « OD = OB ≠ 0 » doit être $OD=IB$ (les deux valent 1 ; $OB=2$).
  - 1b : la correction écrit $\overrightarrow{OD}=\frac12\overrightarrow{OA}$, ce qui est faux ($OD=1$, $OA=\sqrt3$) ; l'angle reste juste car $\overrightarrow{OD}$ et $\overrightarrow{OA}$ ont même sens.
  - 2b : « g(O) = I g(B) = D » doit être $g(D)=B$ ; « qui est (IK) » doit être $(JK)$.
  - 4b : la ligne « $Z_K=\frac{e^{i\pi/6}+1}{2}$ » doit être $z_K-z_J=\frac{e^{i\pi/6}+1}{2}$.
  - 5b : la dernière égalité utilise $S_{(JK)}(P)=P$ sans dire que $P\in(JK)$ (vrai car $g$ laisse $(JK)$ invariante).
- Barème : non imprimé.

## Exercice 2 (4 points) · 4s-m.divisibilite

### Énoncé
1) a/ Montrer par récurrence que pour tout $n\in\mathbb{N}$, $21^n\equiv1+20n\ (mod\ 100)$.
   b/ En déduire les deux derniers chiffres de l'entier $2021^{2021}$.

On note $E$ l'ensemble des entiers $x\in\mathbb{Z}$ tels que pour tout $n\in\mathbb{N}$,
$$x^n\equiv1+n(x-1)\ (mod\ 100).$$

2) Vérifier que $21$ est un élément de $E$.

3) Soit $x$ un élément de $E$.
   a/ Montrer que $(x-1)^2\equiv0\ (mod\ 100)$.
   b/ En déduire que $x\equiv1\ (mod\ 10)$.

4) Soit $q\in\mathbb{Z}$. Montrer que pour tout $n\in\mathbb{N}$, $(1+10q)^n\equiv1+10nq\ (mod\ 100)$.

5) Déterminer l'ensemble $E$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $21^n\equiv1+20n\ (100)$ | récurrence | $21(1+20n)=21+20n+400n$ | — | récurrence |
| 1b | Deux derniers chiffres de $2021^{2021}$ | valeur | $2021\equiv21$ puis 1a avec $n=2021$ | $21$ (corr., vérifié) | nouvelle ligne: arithmétique |
| 2 | $21\in E$ | montrer-que | 1a avec $x-1=20$ | — | nouvelle ligne: arithmétique |
| 3a | $(x-1)^2\equiv0\ (100)$ | montrer-que | Cas $n=2$ : $x^2\equiv2x-1$ | — | nouvelle ligne: arithmétique |
| 3b | $x\equiv1\ (10)$ | justification/raisonnement | Tableau des carrés mod 10, ou $2\mid x-1$ et $5\mid x-1$ (Gauss) | — | nouvelle ligne: arithmétique |
| 4 | $(1+10q)^n\equiv1+10nq\ (100)$ | récurrence | $(1+10q)(1+10nq)=1+10(n+1)q+100nq^2$ | — | récurrence |
| 5 | Ensemble $E$ | ensemble/équation | 3b (inclusion) et 4 (réciproque) | $E=\{10q+1,\ q\in\mathbb{Z}\}$ (corr., vérifié) | nouvelle ligne: arithmétique |

### Notes
- Facile à moyen. Question la plus difficile : 3b (passer de « 100 divise $(x-1)^2$ » à « 10 divise $x-1$ »).
- 1a donne 1b et 2 ; 3 donne l'inclusion de 5, 4 donne la réciproque.
- Schéma classique « congruence prouvée par récurrence, application aux derniers chiffres, puis ensemble défini par une propriété : double inclusion ».

### Correction
- Méthode : récurrences directes (1a et 4) ; réduction de 2021 modulo 100 ; spécialisation $n=2$ ; trois méthodes proposées pour 3b (tableau des carrés modulo 10, raisonnement sur le chiffre des unités, nombres premiers 2 et 5) ; double inclusion pour 5.
- Pas d'erreur trouvée. Vérifications : $2021^{2021}\bmod100=21$ ; recherche exhaustive modulo 100 (pour $n$ de 0 à 59) : $E$ contient exactement les restes $1,11,21,\dots,91$.
- Barème : non imprimé.

## Exercice 3 (6 points) · 4s-m.fonction-logarithme, 4s-m.suites-reelles

### Énoncé
1) Soit $\varphi$ la fonction définie sur $]0,+\infty[$ par $\varphi(x)=\frac{1+\ln x}{x}$. On désigne par $(\mathscr{C})$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$ du plan.
   a/ Calculer $\lim\limits_{x\to0^+}\varphi(x)$ et $\lim\limits_{x\to+\infty}\varphi(x)$. Interpréter graphiquement les résultats.
   b/ Montrer que pour tout $x>0$, $\varphi'(x)=\frac{-\ln x}{x^2}$.
   c/ Dresser le tableau de variation de $\varphi$.
   d/ Tracer la courbe $(\mathscr{C})$, en précisant l'intersection avec l'axe des abscisses.

**Dans la suite de l'exercice, $n$ est un entier supérieur ou égal à 1.**

2) Soit $\varphi_n$ la fonction définie sur $]-n,+\infty[$ par $\varphi_n(x)=\frac{1+\ln(x+n)}{x+n}$. On désigne par $(\mathscr{C}_n)$ sa courbe représentative dans le repère $(O,\vec i,\vec j)$.
   a/ En remarquant que $\varphi_n(x)=\varphi(x+n)$, montrer que $(\mathscr{C}_n)$ est l'image de $(\mathscr{C})$ par une translation que l'on précisera.
   b/ Tracer $(\mathscr{C}_1)$ dans le repère $(O,\vec i,\vec j)$.

3) Soit $h_n$ la fonction définie sur $]0,+\infty[$ par $h_n(x)=\varphi_n(x)-\varphi(x)$.
   a/ Montrer que pour tout $x\geqslant1$, $h_n(x)<0$.
   b/ Montrer que pour tout $x$ de $]0,1]$, $h_n'(x)<0$.
   c/ En déduire que l'équation $h_n(x)=0$ admet dans l'intervalle $]0,+\infty[$ une unique solution $\alpha_n$ et vérifier que $\frac1e<\alpha_n<1$.

4) a/ Montrer que $n+1+\alpha_{n+1}>n+\alpha_n$.
   b/ Comparer $\varphi(\alpha_{n+1})$ et $\varphi(\alpha_n)$.
   c/ Montrer que la suite $(\alpha_n)_{n\geqslant1}$ est convergente. On note $\ell$ sa limite.
   d/ Justifier que $\lim\limits_{n\to+\infty}\varphi(\alpha_n)=0$. En déduire la valeur de $\ell$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Limites en $0^+$ et $+\infty$, interprétation | valeur | Limites usuelles du ln | $-\infty$ (asymptote $x=0$) ; $0$ (asymptote $y=0$ en $+\infty$) (corr.) | lignes existantes (analyse) |
| 1b | $\varphi'(x)=\frac{-\ln x}{x^2}$ | montrer-que | Dérivée d'un quotient | — | lignes existantes (analyse) |
| 1c | Tableau de variation de $\varphi$ | tableau de variation | Signe de $-\ln x$ | croît sur $]0,1]$, décroît sur $[1,+\infty[$, maximum $\varphi(1)=1$ (corr.) | tableau de variation |
| 1d | Tracer $(\mathscr{C})$, intersection avec $(Ox)$ | tracé de courbe | $\varphi(x)=0\iff x=\frac1e$ | point $\left(\frac1e,0\right)$ (corr.) | tracé |
| 2a | Translation qui envoie $(\mathscr{C})$ sur $(\mathscr{C}_n)$ | justification/raisonnement | $M(x+n,\varphi(x+n))\in(\mathscr{C})\iff N(x,\varphi_n(x))\in(\mathscr{C}_n)$ | translation de vecteur $-n\vec i$ (corr.) | figure interactive (translation de courbe) |
| 2b | Tracer $(\mathscr{C}_1)$ | tracé de courbe | Translater $(\mathscr{C})$ de $-\vec i$ | — | tracé |
| 3a | $h_n(x)<0$ pour $x\geqslant1$ | montrer-que | $\varphi$ strictement décroissante sur $[1,+\infty[$ et $x+n>x$ | — | lignes existantes (analyse) |
| 3b | $h_n'(x)<0$ sur $]0,1]$ | montrer-que | $h_n'(x)=\frac{\ln x}{x^2}-\frac{\ln(x+n)}{(x+n)^2}$, signes | — | lignes existantes (analyse) |
| 3c | Unique solution $\alpha_n$, $\frac1e<\alpha_n<1$ | justification/raisonnement | Bijection sur $]0,1]$, $h_n(1)<0$, $h_n\left(\frac1e\right)=\varphi_n\left(\frac1e\right)>0$ | — | lignes existantes (analyse) + preuve rédigée |
| 4a | $n+1+\alpha_{n+1}>n+\alpha_n$ | montrer-que | $1+\alpha_{n+1}>1>\alpha_n$ | — | lignes existantes (analyse) |
| 4b | Comparer $\varphi(\alpha_{n+1})$ et $\varphi(\alpha_n)$ | justification/raisonnement | $\varphi$ décroissante sur $[1,+\infty[$ et $\varphi_n(\alpha_n)=\varphi(\alpha_n)$ | $\varphi(\alpha_{n+1})<\varphi(\alpha_n)$ (corr.) | preuve rédigée |
| 4c | $(\alpha_n)$ convergente | justification/raisonnement | $\varphi$ croissante sur $]0,1]$ donc $(\alpha_n)$ décroissante, minorée par $\frac1e$ | — | nouvelle ligne: suites |
| 4d | $\lim\varphi(\alpha_n)=0$ ; valeur de $\ell$ | valeur | $\varphi(\alpha_n)=\varphi(n+\alpha_n)\to0$ (ou $0<\varphi(\alpha_n)<\frac1n$), continuité, $\varphi(\ell)=0$ | $\ell=\frac1e$ (corr., vérifié) | nouvelle ligne: suites |

### Notes
- Moyen, avec une fin difficile. Question la plus difficile : 4b puis 4d (utiliser $\varphi(\alpha_n)=\varphi(n+\alpha_n)$ dans les deux sens).
- 1c (deux zones de monotonie) sert partout : 3a ($[1,+\infty[$), 4b ($[1,+\infty[$), 4c ($]0,1]$) ; 3c donne l'encadrement de $\alpha_n$ qui sert en 4a, 4c et 4d.
- Schéma classique « famille de fonctions $f_n$, équation $f_n(x)=0$ à solution unique $\alpha_n$, monotonie et limite de $(\alpha_n)$ », ici avec une translation de courbe.
- Valeurs vérifiées (dichotomie) : $\alpha_1\approx0{,}6806$, $\alpha_2\approx0{,}5638$, $\alpha_{10}\approx0{,}4211$, $\alpha_{1000}\approx0{,}3690$ ; $(\alpha_n)$ décroît vers $\frac1e\approx0{,}3679$.

### Correction
- Méthode : limites usuelles ; dérivée d'un quotient ; translation de vecteur $-n\vec i$ ; signe de $h_n$ sur $[1,+\infty[$ par décroissance de $\varphi$ ; théorème de la bijection sur $]0,1]$ ; comparaison de $\varphi(\alpha_{n+1})$ et $\varphi(\alpha_n)$ via $\varphi(x+n)=\varphi_n(x)$ ; limite par encadrement $0<\varphi(\alpha_n)<\frac1n$ et bijection réciproque (ou par continuité).
- Erreurs et coquilles :
  - 3a : la correction dit « $\varphi$ est strictement décroissante sur $]0,+\infty[$ », ce qui est faux ($\varphi$ croît sur $]0,1]$). Il faut dire : strictement décroissante sur $[1,+\infty[$, ce qui suffit car $x\geqslant1$ et $x+n>x$.
  - 2a : « $M(x+n,\varphi(x+n))\in(\zeta_n)$ » doit être $\in(\zeta)$, c'est-à-dire $(\mathscr{C})$.
  - Les courbes sont notées $(\zeta)$, $(\zeta_n)$ au lieu de $(\mathscr{C})$, $(\mathscr{C}_n)$.
- Barème : non imprimé.

## Exercice 4 (4.5 points) · 4s-m.integrales, 4s-m.primitives, 4s-m.fonction-exponentielle

### Énoncé
1) Soit $F$ et $H$ les fonctions définies sur $[0,+\infty[$ par
$$F(x)=\int_1^x e^{-\sqrt t}\,dt\quad\text{et}\quad H(x)=\frac4e-2\left(1+\sqrt x\right)e^{-\sqrt x}.$$
   a/ Montrer que $F$ est dérivable sur $[0,+\infty[$ et donner $F'(x)$.
   b/ Montrer que pour tout $x>0$, $F(x)=H(x)$.
   c/ En déduire que $F(0)=H(0)$.

2) Soit $G$ la fonction définie sur $[0,+\infty[$ par $G(x)=\int_1^x\sqrt t\,e^{-\sqrt t}\,dt$.
   a/ En remarquant que pour tout $t>0$, $\sqrt t=\frac{t}{\sqrt t}$, montrer à l'aide d'une intégration par parties que $G(x)=\frac2e-2xe^{-\sqrt x}+2F(x)$, pour tout $x>0$.
   b/ Justifier que $G(0)=\frac2e+2F(0)$.

3) Ci-dessous on a tracé, dans un repère orthonormé, les courbes $(\mathscr{C}_f)$ et $(\mathscr{C}_g)$ des fonctions $f$ et $g$ définies sur $[0,+\infty[$ par $f(x)=e^{-\sqrt x}$ et $g(x)=\sqrt x\,e^{-\sqrt x}$.

> Figure (dans le sujet, p. 3/4, pas en annexe) : repère orthonormé, abscisses de $-1$ à $3$, ordonnées de $-1$ à $1$. $(\mathscr{C}_f)$ part du point $(0,1)$ et décroît ; $(\mathscr{C}_g)$ part de l'origine, monte vite puis décroît lentement. Les deux courbes se coupent au point d'abscisse $1$ (pointillé vertical) ; pour $x>1$, $(\mathscr{C}_g)$ est au-dessus de $(\mathscr{C}_f)$.

Pour tout $\lambda\geqslant1$, on désigne par $\mathscr{A}_\lambda$ l'aire en $(u.a)$ de la partie du plan limitée par $(\mathscr{C}_f)$, $(\mathscr{C}_g)$ et les droites d'équations respectives $x=0$ et $x=\lambda$.
   a/ Montrer que $\mathscr{A}_1=\frac6e-2$.
   b/ Montrer que pour tout $\lambda>1$, $\mathscr{A}_\lambda=\mathscr{A}_1+G(\lambda)-F(\lambda)$.
   c/ Calculer $\lim\limits_{\lambda\to+\infty}\mathscr{A}_\lambda$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $F$ dérivable, $F'(x)$ | valeur | $t\mapsto e^{-\sqrt t}$ continue sur $[0,+\infty[$ : $F$ primitive qui s'annule en 1 | $F'(x)=e^{-\sqrt x}$ (corr.) | nouvelle ligne: intégrales |
| 1b | $F=H$ sur $]0,+\infty[$ | montrer-que | $H'(x)=e^{-\sqrt x}$ et $F(1)=H(1)=0$ | — | nouvelle ligne: intégrales |
| 1c | $F(0)=H(0)$ | justification/raisonnement | Continuité à droite en 0 de $F$ et $H$ | $F(0)=\frac4e-2$ (vérifié) | preuve rédigée |
| 2a | $G(x)=\frac2e-2xe^{-\sqrt x}+2F(x)$ | montrer-que | IPP avec $u=t$, $v'=\frac{1}{2\sqrt t}e^{-\sqrt t}$, $v=-e^{-\sqrt t}$ | — | nouvelle ligne: intégrales (IPP) |
| 2b | $G(0)=\frac2e+2F(0)$ | justification/raisonnement | Continuité en 0, passage à la limite | — | preuve rédigée |
| 3a | $\mathscr{A}_1=\frac6e-2$ | montrer-que | $f\geqslant g$ sur $[0,1]$ ; $\mathscr{A}_1=-F(0)+G(0)=\frac2e+F(0)$ | $\frac6e-2\approx0{,}2073$ (corr., vérifié) | nouvelle ligne: intégrales (aire) |
| 3b | $\mathscr{A}_\lambda=\mathscr{A}_1+G(\lambda)-F(\lambda)$ | montrer-que | Chasles ; $g\geqslant f$ sur $[1,\lambda]$ (lecture graphique) | — | nouvelle ligne: intégrales (aire) |
| 3c | $\lim\mathscr{A}_\lambda$ | valeur | $G-F=\frac2e-2\lambda e^{-\sqrt\lambda}+F$, $\lambda e^{-\sqrt\lambda}\to0$, $F(\lambda)=H(\lambda)\to\frac4e$ | $\frac{12}{e}-2\approx2{,}4146$ (corr., vérifié) | nouvelle ligne: intégrales |

### Notes
- Moyen. Question la plus difficile : 2a (choisir l'IPP avec $\frac{1}{2\sqrt t}e^{-\sqrt t}$ comme dérivée de $-e^{-\sqrt t}$).
- 1b donne $F$ explicitement (via $H$) ; 1c et 2b donnent $F(0)$ et $G(0)$ pour 3a ; 2a sert en 3c ; la limite de $H$ en $+\infty$ donne celle de $F$.
- Schéma classique « fonction définie par une intégrale identifiée à une fonction explicite par dérivation », puis « aire entre deux courbes et limite quand la borne tend vers $+\infty$ ».
- La position relative de $(\mathscr{C}_f)$ et $(\mathscr{C}_g)$ est lue sur la figure ; elle se justifie par $f-g=(1-\sqrt x)e^{-\sqrt x}$.

### Correction
- Méthode : théorème fondamental (primitive) ; dérivation de $H$ et égalité en 1 ; continuité en 0 ; IPP ; aire découpée en $[0,1]$ et $[1,\lambda]$ ; limite via $H$.
- Coquille : en 2b la correction écrit $-2xe^{\sqrt x}$ (signe de l'exposant perdu) au lieu de $-2xe^{-\sqrt x}$.
- Vérifications : $F(0)=-\int_0^1e^{-\sqrt t}dt=\frac4e-2$ ; $\mathscr{A}_1\approx0{,}20728$ par intégration numérique ; $\lim\mathscr{A}_\lambda=\frac{12}{e}-2$ retrouvé par $\int_1^{+\infty}(g-f)=\frac{10}{e}-\frac4e=\frac6e$.
- Barème : non imprimé.

## Remarques sur le sujet
- Équilibre : 5.5 pts géométrie (déplacements + un peu de complexes), 4 pts arithmétique, 6 pts logarithme + suite, 4.5 pts intégrales. Pas de probabilités, pas d'exercice de complexes autonome.
- Une seule construction sur annexe (centre $\Omega$ en Ex1), mais la copie demande deux tracés de courbes en Ex3 ($(\mathscr{C})$ et $(\mathscr{C}_1)$).
- Ex3 1 (étude de $\varphi$) et une partie de Ex4 se font avec les lignes d'analyse existantes ; le reste (suite $\alpha_n$, IPP, fonctions définies par une intégrale) demande des lignes nouvelles.
- Ex1 est long et très enchaîné (chaque question utilise la précédente) : une version app devra rappeler les résultats déjà obtenus à chaque étape.
- Ex2 est court et classique : bon candidat pour une première ligne « arithmétique » (récurrence + congruences modulo 100).
