# Bac Maths 2019 · session principale

- Source : `~/Downloads/math-19-p.pdf` (4 pages, scan). Annexe à rendre : page 4/4, courbe $\mathscr C$ de $f(x)=\sqrt{1-e^{-x}}$, première bissectrice $\Delta$, point $A(\alpha,\alpha)$ et droite $y=1$ (pour l'exercice 4, 1) d)).
- Durée 4h, coefficient 4 (as printed).
- Correction : `~/Downloads/correction-math-19-p.pdf` (5 pages). Page 1 titrée « Session de JUIN 2019 / BAC MATHS » (juin = session principale) : c'est bien la correction de cette session.
- Transcription : agent, à relire contre le PDF (reviewed: false).

Notes en français simple. Le sujet n'a que 4 exercices (5 + 4 + 5 + 6 points).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5 | 4s-m.similitudes | 4s-m.isometries-du-plan | Cercle, losange inscrit, similitude directe de centre H (angle, rapport $\frac{\sqrt2}{4}$), tangente, similitude conjuguée par une symétrie | figure imprimée dans l'énoncé |
| 2 | 4 | 4s-m.geometrie-dans-l-espace | — | Plan $z=1$, sphère, cercle d'intersection, famille de sphères $S_\lambda$ par ce cercle, homothéties $S\to S_{\lambda_0}$ | aucune |
| 3 | 5 | 4s-m.divisibilite | 4s-m.identite-de-bezout | $29x-13y=6$, petit théorème de Fermat, $x^{19}\equiv-2\ [29]$, système de congruences modulo 29 et 13 | aucune |
| 4 | 6 | 4s-m.integrales | 4s-m.fonctions-reciproques, 4s-m.fonction-exponentielle, 4s-m.fonction-logarithme, 4s-m.suites-reelles | $f=\sqrt{1-e^{-x}}$, réciproque $g=-\ln(1-x^2)$, fonction intégrale $\varphi$, aire entre $\mathscr C$ et $\mathscr C'$, suite $u_n=\sum\frac{1}{k3^k}\to\ln\frac32$ | annexe p. 4 : tracer $\mathscr C'$ |

## Exercice 1 (5 points) · 4s-m.similitudes, 4s-m.isometries-du-plan

### Énoncé
Le plan est muni d'un repère orthonormé direct. Dans la figure ci-dessous,

$\xi$ est le cercle de centre $O$ et de diamètre $[BC]$, $M$ est le point de $[BC]$ tel que $CM=\frac13BC$

et $\xi'$ est le cercle de diamètre $[CM]$. $I$ et $I'$ sont les milieux respectifs des segments $[BM]$ et $[CM]$.

$A$ et $A'$ sont deux points du cercle $\xi$ tels que $AMA'B$ est un losange et $(\widehat{\overrightarrow{AC},\overrightarrow{AB}})\equiv\frac\pi2\ [2\pi]$.

La droite $(AC)$ recoupe le cercle $\xi'$ en $H$.

1) a) Montrer que les droites $(AB)$ et $(HM)$ sont parallèles.
   b) En déduire que les points $H$, $M$ et $A'$ sont alignés.
   c) Montrer que $HM=\frac13AB$ et que $HA^2=AB^2-HM^2$.

2) On désigne par $S$ la similitude directe de centre $H$ qui envoie $A$ en $M$.
   a) Préciser l'angle de $S$ et montrer que son rapport est égal à $\frac{\sqrt2}{4}$.
   b) Déterminer les images par $S$ des droites $(AI)$ et $(MH)$. En déduire $S(A')$.

3) Montrer que $S(I)=I'$ et en déduire que $(HI)$ est tangente en $H$ au cercle $\xi'$.

4) On pose $S'=S_{(AH)}\circ S\circ S_{(AH)}$.
   a) Vérifier que $S'$ est une similitude directe dont on précisera le centre et le rapport.
   b) La droite $(A'M)$ recoupe le cercle $\xi$ en $N$. Montrer que le triangle $MCN$ est isocèle de sommet principal $C$.
   c) Déterminer $S'(A)$. En déduire alors l'angle de $S'$.

> Figure (à droite des questions 1-2) : grand cercle $\xi$ de diamètre horizontal $[BC]$ ($B$ à gauche, $C$ à droite, centre $O$). Sur $[BC]$ : $I$, puis $O$, puis $M$, puis $I'$. Petit cercle $\xi'$ de diamètre $[MC]$. Losange $AMA'B$ : $A'$ en haut du cercle $\xi$, $A$ en bas, diagonale $[AA']$ verticale passant par $I$. Segments $[A'M]$ prolongé jusqu'à $H$, et $[AC]$ qui coupe $\xi'$ en $H$ (sous l'axe, près de $C$). En repère avec $O$ origine et $OC=3$ : $B(-3,0)$, $C(3,0)$, $M(1,0)$, $I(-1,0)$, $I'(2,0)$, $A(-1,-2\sqrt2)$, $A'(-1,2\sqrt2)$, $H(\frac53,-\frac{2\sqrt2}{3})$ (coordonnées calculées par l'agent, pas sur le sujet).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $(AB)\parallel(HM)$ | montrer-que | Angle inscrit dans un demi-cercle : $(HM)\perp(AC)$ ; et $(AB)\perp(AC)$ | — (corr.) | nouvelle ligne: géométrie plane ; preuve rédigée |
| 1b | $H$, $M$, $A'$ alignés | montrer-que | Losange : $(A'M)\parallel(AB)\parallel(HM)$ | — (corr.) | preuve rédigée |
| 1c | $HM=\frac13AB$ ; $HA^2=AB^2-HM^2$ | montrer-que | Thalès dans $ABC$ ; Pythagore dans $AMH$ rectangle en $H$ avec $AM=AB$ | — (corr.) | preuve rédigée |
| 2a | Angle et rapport de $S$ | valeur | Angle $(\overrightarrow{HA},\overrightarrow{HM})$ ; $k=\frac{HM}{HA}$ avec 1c | angle $-\frac\pi2$, $k=\frac{\sqrt2}{4}$ (corr. ; vérifié par calcul) | nouvelle ligne: similitudes |
| 2b | $S((AI))$, $S((MH))$, $S(A')$ | construction (figure) | Image d'une droite = droite perpendiculaire (angle $\pm\frac\pi2$) passant par l'image d'un point | $S((AI))=(BC)$, $S((MH))=(AC)$, $S(A')=C$ (corr.) | nouvelle ligne: similitudes ; figure interactive |
| 3 | $S(I)=I'$ ; $(HI)$ tangente | montrer-que | Conservation des milieux : $S([AA'])=[MC]$ ; $(HI)\perp(HI')$ | — (corr.) | nouvelle ligne: similitudes |
| 4a | Nature, centre, rapport de $S'$ | valeur | Composée de deux antidéplacements et d'une similitude directe ; $S'(H)=H$ | similitude directe, centre $H$, rapport $\frac{\sqrt2}{4}$ (corr.) | nouvelle ligne: similitudes |
| 4b | $MCN$ isocèle en $C$ | montrer-que | Angles inscrits : $(CH)$ bissectrice de $\widehat{MCN}$ et $(CH)\perp(MN)$, donc médiatrice | $CM=CN$ (corr. ; vérifié : $CN=2=CM$) | preuve rédigée |
| 4c | $S'(A)$ et angle de $S'$ | valeur | $S'(A)=S_{(AH)}(M)$ ; $H$ projeté de $M$ sur $(AC)$ donc image $=N$ | $S'(A)=N$, angle $\frac\pi2$ (corr. ; vérifié) | nouvelle ligne: similitudes |

### Notes
- Difficile. Le plus dur : 4b (chasse aux angles inscrits) et 2b (images de droites par une similitude d'angle droit).
- Liens : 1a → 1b ; 1a + 1c → 2a (rapport) ; 2b donne $S(A')=C$, utilisé en 3 ($S([AA'])=[MC]$) ; 4b (N symétrique de M par rapport à $(AC)$) → 4c.
- Classique « similitude directe de centre donné dans une configuration de cercles, puis similitude conjuguée par une symétrie axiale (angle opposé) ».

### Correction
- Perpendicularités par angles inscrits, Thalès, Pythagore ; angle et rapport de $S$ par lecture de la figure et calcul de $\frac{HM}{HA}$ ; images de droites par $S$ ; conservation des milieux ; $S'$ par composition (angle opposé, même rapport, même centre).
- Résultats vérifiés en coordonnées : angle $(\overrightarrow{HA},\overrightarrow{HM})=-\frac\pi2$, rapport $0{,}35355=\frac{\sqrt2}{4}$, $N(\frac73,-\frac{4\sqrt2}{3})$, $CN=CM=2$, $S_{(AH)}(M)=N$, angle de $S'$ $=+\frac\pi2$.
- Pas d'erreur de fond trouvée. Petite remarque : en 2a, l'angle $-\frac\pi2$ est donné sans justification écrite (il vient de l'orientation de la figure et de $(\widehat{\overrightarrow{AC},\overrightarrow{AB}})=\frac\pi2$). Typo « te théorème ».
- Barème non imprimé.

## Exercice 2 (4 points) · 4s-m.geometrie-dans-l-espace

### Énoncé
L'espace est rapporté à un repère orthonormé direct $(O,\vec i,\vec j,\vec k)$.
On considère les points $A(2,0,1)$, $B(-2,0,1)$, $C(1,1,1)$ et $D(-4,0,-1)$.

1) a) Montrer que les points $A$, $B$ et $C$ ne sont pas alignés.
   b) On désigne par $P$ le plan $(ABC)$. Montrer que $P$ est d'équation $z=1$.

2) Soit $S$ l'ensemble des points $M(x,y,z)$ de l'espace tels que $x^2+y^2+z^2-4z-1=0$.
   a) Montrer que $S$ est une sphère dont on précisera le rayon et les coordonnées du centre $\Omega$.
   b) Soit le point $I(0,0,1)$, montrer que $S$ et $P$ se coupent suivant le cercle $\mathscr C$ de centre $I$ et de rayon $2$.

3) Soit $\lambda\in\mathbb R\setminus\{2\}$, $\Omega_\lambda(0,0,\lambda)$ et $R_\lambda=\sqrt{(\lambda-1)^2+4}$.
   a) Montrer que la sphère $S_\lambda$ de centre $\Omega_\lambda$ et de rayon $R_\lambda$ coupe $P$ suivant le cercle $\mathscr C$.
   b) Déterminer $\lambda_0$ pour que $D\in S_{\lambda_0}$.
   c) Déterminer les homothéties de l'espace transformant $S$ en $S_{\lambda_0}$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | A, B, C non alignés | justification/raisonnement | $\overrightarrow{AB}(-4,0,0)$, $\overrightarrow{AC}(-1,1,0)$ non colinéaires | — (corr.) | nouvelle ligne: espace |
| 1b | $P : z=1$ | montrer-que | Les trois cotes valent 1 (ou normale $\overrightarrow{AB}\wedge\overrightarrow{AC}=(0,0,-4)$) | $z=1$ (corr.) | nouvelle ligne: espace |
| 2a | Centre et rayon de $S$ | valeur | Forme canonique $x^2+y^2+(z-2)^2=5$ | $\Omega(0,0,2)$, $R=\sqrt5$ (corr.) | nouvelle ligne: espace |
| 2b | $S\cap P$ = cercle $(I,2)$ | montrer-que | $d(\Omega,P)=1<\sqrt5$, $r=\sqrt{5-1}$, $I$ projeté orthogonal de $\Omega$ | $r=2$, centre $I$ (corr.) | nouvelle ligne: espace |
| 3a | $S_\lambda\cap P=\mathscr C$ | montrer-que | $d(\Omega_\lambda,P)=\lvert\lambda-1\rvert<R_\lambda$, $r=\sqrt{R_\lambda^2-(\lambda-1)^2}=2$, centre $I$ | — (corr.) | nouvelle ligne: espace |
| 3b | $\lambda_0$ tel que $D\in S_{\lambda_0}$ | valeur | $\Omega_{\lambda}D^2=R_\lambda^2$ : $16+(1+\lambda)^2=(\lambda-1)^2+4$ | $\lambda_0=-3$ (corr.) | nouvelle ligne: espace (équation simple) |
| 3c | Homothéties $S\to S_{\lambda_0}$ | ensemble/équation | $\lvert k\rvert=\frac{2\sqrt5}{\sqrt5}=2$ ; centre $M$ avec $\overrightarrow{M\Omega_{\lambda_0}}=k\overrightarrow{M\Omega}$ | rapport 2 centre $(0,0,7)$ ; rapport $-2$ centre $(0,0,\frac13)$ (calcul ; la corr. inverse les centres) | nouvelle ligne: espace + homothéties |

### Notes
- Facile à moyen. Le plus dur : 3c (deux homothéties, trouver chaque centre sans les mélanger).
- Liens : 1b → 2b, 3a ; 2a donne $\Omega$, $R$ pour 3c ; 3b donne $S_{\lambda_0}$ (centre $(0,0,-3)$, rayon $2\sqrt5$) pour 3c. $\lambda\ne2$ car $\lambda=2$ redonne $S$.
- Classique « faisceau de sphères passant par un cercle fixe, puis homothéties entre deux sphères ».

### Correction
- Non-colinéarité, équation de plan, forme canonique de la sphère, distance centre-plan et Pythagore pour le rayon du cercle, puis homothéties par rapport des rayons et relation vectorielle des centres.
- **Erreur (3c)** : la correction associe le centre $(0,0,\frac13)$ au rapport $2$ et le centre $(0,0,7)$ au rapport $-2$. Ses systèmes sont écrits avec le mauvais signe de $k$ (pour « $k=2$ » elle écrit $-3-z_M=-2(2-z_M)$). Juste : $M=\frac{k\,\Omega-\Omega_{\lambda_0}}{k-1}$, donc
  - $k=2$ : centre $(0,0,7)$ (vérif. : $7+2(2-7)=-3$) ;
  - $k=-2$ : centre $(0,0,\frac13)$ (vérif. : $\frac13-2(2-\frac13)=-3$).
- Valeurs vérifiées : $\Omega(0,0,2)$, $R=\sqrt5$, $r=2$, $\lambda_0=-3$, $R_{\lambda_0}=2\sqrt5=\Omega_{\lambda_0}D$.
- Barème non imprimé.

## Exercice 3 (5 points) · 4s-m.divisibilite, 4s-m.identite-de-bezout

### Énoncé
1) On considère dans $\mathbb Z^2$ l'équation $(E) : 29x-13y=6$.
   a) Vérifier que $(2,4)$ est une solution de $(E)$.
   b) Résoudre dans $\mathbb Z\times\mathbb Z$ l'équation $(E)$.

**Soit dans $\mathbb Z$ l'équation $(E')$ : $x^{19}\equiv-2\ [29]$.**

2) Justifier que $2^{28}\equiv1\ [29]$ et en déduire que $-8$ est solution de $(E')$.

3) Soit $x_0$ une solution de $(E')$.
   a) Montrer que $x_0$ n'est pas un multiple de $29$ et en déduire alors que $x_0^{28}\equiv1\ [29]$.
   b) Montrer que $x_0^{57}\equiv-8\ [29]$ puis que $x_0\equiv-8\ [29]$.
   c) En déduire l'ensemble des solutions dans $\mathbb Z$ de l'équation $(E')$.
   d) Résoudre dans $\mathbb Z$ l'équation $(x-3)^{19}\equiv-2\ [29]$.

4) Résoudre dans $\mathbb Z$ le système $\begin{cases}(x-3)^{19}\equiv-2\ [29],\\ (x-3)^{13}\equiv-2\ [13].\end{cases}$

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $(2,4)$ solution | montrer-que | $58-52=6$ | — (corr.) | nouvelle ligne: Bézout |
| 1b | Résoudre $(E)$ | ensemble/équation | $29(x-2)=13(y-4)$ + Gauss | $\{(2+13k,\,4+29k),\ k\in\mathbb Z\}$ (corr.) | nouvelle ligne: Bézout |
| 2 | $2^{28}\equiv1$ ; $-8$ solution | montrer-que | Fermat ; $2^{57}\equiv2$ donc $(-2)^{57}=(-8)^{19}\equiv-2$ | — (corr. ; vérifié : $(-8)^{19}\equiv27\equiv-2$) | nouvelle ligne: congruences |
| 3a | $29\nmid x_0$ ; $x_0^{28}\equiv1$ | justification/raisonnement | Sinon $x_0^{19}\equiv0\not\equiv-2$ ; Fermat | — (corr., une ligne fausse) | nouvelle ligne: congruences |
| 3b | $x_0^{57}\equiv-8$ ; $x_0\equiv-8$ | montrer-que | Cuber ; $x_0^{57}=x_0\,(x_0^{28})^2$ | — (corr.) | nouvelle ligne: congruences |
| 3c | Solutions de $(E')$ | ensemble/équation | Analyse (3b) + synthèse (2) | $\{-8+29k,\ k\in\mathbb Z\}$ (corr.) | nouvelle ligne: congruences |
| 3d | $(x-3)^{19}\equiv-2\ [29]$ | ensemble/équation | Poser $X=x-3$ | $\{-5+29k,\ k\in\mathbb Z\}$ (corr.) | nouvelle ligne: congruences |
| 4 | Système modulo 29 et 13 | ensemble/équation | Fermat mod 13 : $(x-3)^{13}\equiv x-3$, donc $x\equiv1\ [13]$ ; $x=-5+29p=1+13q$ ⇒ $29p-13q=6$, donc (E) | $\{53+377k,\ k\in\mathbb Z\}$ (corr. ; vérifié par recherche exhaustive mod 377) | nouvelle ligne: congruences + Bézout |

### Notes
- Moyen. Le plus dur : 3b (idée $57=2\times28+1$) et 4 (ramener le système à l'équation (E) de la question 1).
- Liens : 2 → 3c (synthèse) ; 3c → 3d → 4 ; 1b → 4 (les coefficients 29 et 13 reviennent).
- Classique « équation $x^n\equiv a\ [p]$ résolue par Fermat et inverse de l'exposant modulo $p-1$ ($19\times3=57\equiv1\ [28]$), puis système chinois ».

### Correction
- Gauss pour (E) ; Fermat pour $2^{28}$ ; mise au cube pour inverser l'exposant 19 ; changement de variable $x-3$ ; Fermat modulo 13 puis équation (E).
- Erreurs / typos :
  - 1b : phrase incohérente « $29\wedge13=1$ divise 6 » ; il faut « 13 divise $29(x-2)$ et $29\wedge13=1$ donc 13 divise $x-2$ ».
  - **3a** : la correction écrit « $x_0^{19}\equiv1\ [29]$ ⇒ … » ; c'est faux ($x_0^{19}\equiv-2$). L'argument juste : $x_0$ non multiple de 29 et 29 premier, donc $x_0^{28}\equiv1\ [29]$ (Fermat).
  - 4 : « $x-3\equiv-8+29p$ » au lieu de « $x-3=-8+29p$ » ; « 13 ne divise pas $x-3$ » est affirmé sans justification (vrai, car sinon $(x-3)^{13}\equiv0$ ; on peut aussi utiliser directement $a^{13}\equiv a\ [13]$).
- Résultat final $53+377k$ vérifié : $53\equiv1\ [13]$, $53\equiv-5\ [29]$, et c'est la seule solution modulo 377.
- Barème non imprimé.

## Exercice 4 (6 points) · 4s-m.integrales, 4s-m.fonctions-reciproques, 4s-m.fonction-logarithme, 4s-m.suites-reelles

### Énoncé
Le plan est muni d'un repère orthonormé $(O,\vec i,\vec j)$.

On considère la fonction $f$ définie sur $[0,+\infty[$ par $f(x)=\sqrt{1-e^{-x}}$.

1) a) Montrer que $f$ possède une fonction réciproque $g$ définie sur $[0,1[$.
   b) Montrer que pour tout $x\in[0,1[$ ; $g(x)=-\ln(1-x^2)$.
   c) Montrer que l'équation $g(x)=x$ admet une solution $\alpha$ sur $[0{,}7\,;0{,}8]$.
   d) On donne en annexe la représentation graphique $\mathscr C$ de la fonction $f$ dans le repère $(O,\vec i,\vec j)$, la première bissectrice $\Delta$ et le point $A(\alpha,\alpha)$.
   On désigne par $\mathscr C'$ la courbe de $g$. Tracer $\mathscr C'$ dans le même repère.

2) Soit $\varphi$ la fonction définie sur $[0,1[$ par $\varphi(x)=\int_0^{g(x)}f(t)\,dt$.
   a) Montrer que $\varphi$ est dérivable sur $[0,1[$ et que $\varphi'(x)=\frac{2x^2}{1-x^2}$.
   b) Déterminer les réels $a$, $b$ et $c$ tels que pour tout $x$ appartenant à $[0,1[$, $\frac{2x^2}{1-x^2}=a+\frac{b}{1+x}+\frac{c}{1-x}$.
   c) En déduire que $\varphi(x)=-2x+\ln\left(\frac{1+x}{1-x}\right)$, $x\in[0,1[$.
   d) On désigne par $\mathscr A$ l'aire de la région du plan située entre les courbes $\mathscr C$ et $\mathscr C'$ et les droites d'équations respectives $x=0$ et $x=\alpha$.
   Montrer que $\mathscr A=2\left(\varphi(\alpha)-\frac{\alpha^2}{2}\right)$.

3) Soit $(u_n)$ la suite définie sur $\mathbb N^*$ par $u_n=\sum_{k=1}^{n}\frac{1}{k.3^k}$.

   Soit $n\ge1$. On pose pour tout $t\in[0,1[$, $S_n(t)=2\sum_{k=1}^{n}t^{2k-1}$.
   a) Montrer que $\int_0^{\frac{\sqrt3}{3}}S_n(t)\,dt=u_n$.
   b) Montrer que pour tout $t\in[0,1[$, $S_n(t)=(1-t^{2n})\,g'(t)$, où $g'$ est la dérivée de la fonction $g$ sur $[0,1[$.
   c) Montrer que pour tout $0\le t\le\frac{\sqrt3}{3}$, $\left(1-\frac{1}{3^n}\right)g'(t)\le S_n(t)\le g'(t)$.
   d) En déduire que $\left(1-\frac{1}{3^n}\right)g\left(\frac{\sqrt3}{3}\right)\le u_n\le g\left(\frac{\sqrt3}{3}\right)$.

4) Montrer alors que la suite $(u_n)$ est convergente et déterminer sa limite.

> Annexe (page 4/4) : repère orthonormé, unité graduée 1 sur chaque axe. Courbe $\mathscr C$ de $f$ partant de $O$ avec tangente verticale, croissante, sous l'asymptote horizontale $y=1$ (tracée). Première bissectrice $\Delta$. Point $A(\alpha,\alpha)$ intersection de $\mathscr C$ et $\Delta$, avec pointillés verticaux jusqu'à $\alpha$ sur l'axe des abscisses. L'élève doit tracer $\mathscr C'$ symétrique de $\mathscr C$ par rapport à $\Delta$ (asymptote verticale $x=1$, tangente horizontale en $O$).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $f$ bijective de $[0,+\infty[$ sur $[0,1[$ | justification/raisonnement | $f'(x)=\frac{e^{-x}}{2\sqrt{1-e^{-x}}}>0$ sur $]0,+\infty[$, continuité, image $[0,1[$ | — (corr.) | lignes existantes (analyse) : dérivée, limite |
| 1b | Expression de $g$ | montrer-que | Résoudre $f(y)=x$ | $g(x)=-\ln(1-x^2)$ (corr.) | nouvelle ligne: réciproque |
| 1c | $g(x)=x$ a une solution dans $[0{,}7;0{,}8]$ | justification/raisonnement | TVI sur $h=g-\mathrm{id}$ : $h(0{,}7)\approx-0{,}027$, $h(0{,}8)\approx0{,}222$ | $\alpha\approx0{,}7146$ (corr. + calcul) | lignes existantes (analyse) : TVI |
| 1d | Tracer $\mathscr C'$ | tracé de courbe | Symétrie par rapport à $\Delta$ | figure (corr.) | construction sur annexe ; tracé |
| 2a | $\varphi'$ | montrer-que | Dérivée de $\int_0^{u(x)}f$ : $g'(x)\,f(g(x))=g'(x)\,x$, $g'(x)=\frac{2x}{1-x^2}$ | $\frac{2x^2}{1-x^2}$ (corr.) | nouvelle ligne: intégrales (fonction intégrale) |
| 2b | Décomposition | valeur | Identification | $a=-2$, $b=c=1$ (corr.) | nouvelle ligne: algèbre (identification) |
| 2c | Expression de $\varphi$ | montrer-que | Primitive + $\varphi(0)=0$ | $-2x+\ln\frac{1+x}{1-x}$ (corr.) | nouvelle ligne: primitives |
| 2d | Aire $\mathscr A$ | montrer-que | Symétrie par rapport à $\Delta$ : $\mathscr A=2\int_0^\alpha(f(x)-x)\,dx$ ; $\int_0^\alpha f=\varphi(\alpha)$ car $g(\alpha)=\alpha$ | $2(\varphi(\alpha)-\frac{\alpha^2}{2})\approx0{,}217$ (corr. + calcul) | nouvelle ligne: intégrales (aire) ; figure interactive |
| 3a | $\int_0^{\sqrt3/3}S_n=u_n$ | montrer-que | Linéarité, $\int_0^{1/\sqrt3}2t^{2k-1}dt=\frac{1}{k3^k}$ | — (corr.) | nouvelle ligne: intégrales |
| 3b | $S_n(t)=(1-t^{2n})g'(t)$ | montrer-que | Somme géométrique de raison $t^2$ | — (corr.) | nouvelle ligne: suites (somme géométrique) |
| 3c | Encadrement de $S_n(t)$ | montrer-que | $0\le t^{2n}\le\frac1{3^n}$ et $g'\ge0$ | — (corr.) | lignes existantes (analyse) : inégalités |
| 3d | Encadrement de $u_n$ | montrer-que | Intégrer 3c, $g(0)=0$ | — (corr.) | nouvelle ligne: intégrales |
| 4 | Limite de $u_n$ | valeur | Gendarmes | $\ln\frac32$ (corr. ; vérifié : $\sum\frac1{k3^k}\approx0{,}405465$) | lignes existantes (analyse) : limite par encadrement |

### Notes
- Difficile (6 points, long). Le plus dur : 2d (justifier l'aire par la symétrie) et 3b (reconnaître $g'$ dans la somme géométrique).
- Liens : 1b → 2a ($g'$) et 4 ($g(\frac{\sqrt3}{3})=\ln\frac32$) ; 1c ($g(\alpha)=\alpha$) → 2d ; 2a → 2b → 2c → 2d ; 3a + 3c → 3d → 4.
- Classique « fonction et sa réciproque, fonction intégrale $\int_0^{g(x)}f$, aire entre une courbe et sa symétrique, suite définie par une somme encadrée par une intégrale ».

### Correction
- Bijection par stricte monotonie ; réciproque en résolvant $f(y)=x$ ; TVI ; dérivée d'une intégrale à borne variable ; identification ; aire par symétrie ($\mathscr A$ = deux fois l'aire entre $\mathscr C$ et $\Delta$) ; intégration terme à terme ; somme géométrique ; encadrement et passage à la limite.
- Remarques (pas d'erreur sur les résultats) :
  - 1a : écrit $f'(x)>0$ sans exclure $0$ ; $f$ n'est pas dérivable en $0$ (tangente verticale), $f'>0$ sur $]0,+\infty[$ suffit avec la continuité.
  - 3b : la correction divise par $t$ ($S_n(t)=\frac2t\sum(t^2)^k$), invalide en $t=0$ ; le cas $t=0$ est immédiat ($S_n(0)=0=g'(0)$).
  - 4 : conclusion par encadrement (gendarmes) non nommée.
- Valeurs vérifiées : $h(0{,}7)\approx-0{,}0267$, $h(0{,}8)\approx0{,}2217$, $\alpha\approx0{,}71456$, $\mathscr A\approx0{,}2169$, $g(\frac{\sqrt3}{3})=\ln\frac32\approx0{,}405465$.
- Barème non imprimé.

## Remarques sur le sujet
- Seulement 4 exercices, sans probabilités : géométrie plane (5), espace (4), arithmétique (5), analyse/intégrales (6). L'analyse pèse 6 points sur 20.
- Pour l'app aujourd'hui : seules des parties de l'exercice 4 (dérivée de $f$, TVI, inégalités, limite par encadrement) passent avec les lignes existantes. Ex 1, 2, 3 demandent de nouvelles lignes (similitudes et angles inscrits, sphères et homothéties de l'espace, congruences/Fermat/Bézout).
- L'exercice 1 repose entièrement sur une figure donnée (cercles, losange, angles inscrits) : il faudra une figure interactive précise et des lignes de preuve rédigée.
- L'exercice 4 demande un tracé de courbe réciproque sur l'annexe (symétrie par rapport à $y=x$) et une aire entre deux courbes symétriques : besoin d'un composant de tracé et d'une visualisation d'aire.
- La correction a une erreur nette (Ex 2, 3c : centres des homothéties inversés) et une ligne fausse (Ex 3, 3a) : vérifier au moteur avant de reprendre une réponse.
