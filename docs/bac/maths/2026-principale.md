# Bac Maths 2026 · session principale

- Source : `~/Downloads/math-26-p.pdf` (6 pages, scan). Annexe à rendre : page 6/6 — figure 2 (cercle $\zeta$ de centre $A(i)$ et de rayon $\sqrt2$ avec un point $M$, exercice 2). La page 5/6 (figure 1, exercice 1) est une « feuille annexe à ne pas rendre avec la copie ».
- Durée 4h, coefficient 4 (as printed).
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5.5 | 4s-m.similitudes | 4s-m.deplacements, 4s-m.isometries-du-plan | Deux triangles rectangles isocèles sur un triangle 30°-60°-90° : rotation $R$, symétrie glissante $f=S_{(ED)}\circ R$, similitude directe $g$ de centre $O$, angle $\frac{\pi}{6}$, rapport $\frac{1+\sqrt3}{2}$. | figure 1 page 5/6 (à ne pas rendre) |
| 2 | 4 | 4s-m.nombres-complexes | — | Équation $mz^2-(1+m^2)z+m=0$ de solutions $m$ et $\frac1m$ ; $M\in\zeta\iff M'\in\zeta$ ; les tangentes en $M$ et $M'$ se coupent sur l'axe des abscisses. | annexe figure 2 (construire $M'$) |
| 3 | 4 | 4s-m.divisibilite | 4s-m.suites-reelles, 4s-m.identite-de-bezout | Suite $U_{n+1}=3U_n^2-1$ modulo 10, sommes $S_n$ et produits $P_n$, puissances de 2 modulo 5, équation $2x-5y=1$. | aucune |
| 4 | 6.5 | 4s-m.integrales | 4s-m.fonction-exponentielle, 4s-m.fonction-logarithme, 4s-m.primitives, 4s-m.suites-reelles | $f(x)=\sqrt{1+e^x}$, fonction $F$ définie par une intégrale (longueur d'arc), calcul de $L=\int_0^{\ln3}g$, aire, sommes de Riemann $L_n\to L$. | tracé sur la copie |

## Exercice 1 (5.5 points) · 4s-m.similitudes

### Énoncé
Dans **la figure 1** de l'annexe jointe, $CEA$ et $CDB$ sont deux triangles rectangles et isocèles en $C$ de sens direct et $ABC$ est un triangle rectangle en $A$ tel que $(\widehat{\overrightarrow{BC},\overrightarrow{BA}})\equiv\frac{\pi}{6}\,[2\pi]$.

1. Soit $R$ la rotation de centre $C$ et d'angle $-\frac{\pi}{2}$.
   a) Déterminer $R(A)$ et $R(B)$.
   b) En déduire que $AB=ED$ et que les droites $(AB)$ et $(ED)$ sont perpendiculaires.
2. Soit $f$ l'antidéplacement tel que $f(A)=E$ et $f(B)=D$.
   a) Montrer que $f$ est une symétrie glissante.
   b) Montrer que $f=S_{(ED)}\circ R$.
   c) Soit $F$ le symétrique de $C$ par rapport au point $E$ et $O$ le milieu du segment $[BD]$.
   Montrer que $f(C)=F$. En déduire l'axe de $f$.
   d) Montrer que les points $E$, $A$ et $O$ sont alignés.

Soit $g$ la similitude directe de centre $O$ et telle que $g(C)=E$.
On désigne par $\zeta$ le cercle de diamètre $[BC]$.

3. a) Vérifier que $O$ appartient au cercle $\zeta$.
   b) En déduire qu'une mesure de l'angle de $g$ est $\frac{\pi}{6}$.
4. La droite $(EC)$ recoupe le cercle $\zeta$ en un point $G$.
   a) Montrer que le triangle $OGE$ est rectangle et isocèle. En déduire que $g(B)=G$.
   b) Montrer que le quadrilatère $ABGC$ est un rectangle.
   c) En déduire que le rapport de $g$ est $\frac{1+\sqrt3}{2}$.
5. La droite $(AB)$ coupe la droite $(OC)$ en un point $H$ et la droite $(AG)$ recoupe le cercle de diamètre $[EG]$ en un point $K$. Montrer que $g(H)=A$ puis que $g(A)=K$.

> Figure 1 (page 5/6, « feuille annexe à ne pas rendre ») : $C$ à gauche, $A$ à droite de $C$ sur la même horizontale, $B$ au-dessus de $A$ ($[AB]$ vertical, $AB=\sqrt3\,CA$). $E$ sous $C$ ($[CE]$ vertical, $CE=CA$), $D$ en bas à droite. Segments tracés : $[CB]$, $[BA]$, $[CA]$, $[CE]$, $[EA]$, $[CD]$, $[BD]$. Aucun autre point.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $R(A)$, $R(B)$ | valeur | $CA=CE$, $(\widehat{\overrightarrow{CA},\overrightarrow{CE}})=-\frac{\pi}{2}$ ; idem pour $B$, $D$ | $R(A)=E$, $R(B)=D$ (non vérifié) | nouvelle ligne : déplacements |
| 1b | $AB=ED$, $(AB)\perp(ED)$ | montrer-que | une rotation conserve les distances, angle $-\frac{\pi}{2}$ entre une droite et son image | donné | nouvelle ligne : déplacements |
| 2a | $f$ symétrie glissante | justification/raisonnement | les médiatrices de $[AE]$ et $[BD]$ ne sont pas confondues (ou $f$ sans point fixe) | donné | nouvelle ligne : isométries |
| 2b | $f=S_{(ED)}\circ R$ | montrer-que | antidéplacement qui envoie $A\mapsto E$, $B\mapsto D$ : unicité | donné | nouvelle ligne : isométries |
| 2c | $f(C)=F$, axe | valeur | $S_{(ED)}(C)=F$ car $(ED)\perp(CE)$ en $E$ ; axe par les milieux de $[CF]$ (= $E$) et $[BD]$ (= $O$) | axe $(EO)$ (non vérifié) | nouvelle ligne : isométries |
| 2d | $E$, $A$, $O$ alignés | montrer-que | le milieu de $[AE]$ est sur l'axe, et $E$ aussi, donc l'axe est $(AE)$ et contient $O$ | donné | preuve rédigée |
| 3a | $O\in\zeta$ | montrer-que | $CBD$ isocèle en $C$ donc $(CO)\perp(BD)$, angle droit en $O$ | donné | preuve rédigée |
| 3b | angle de $g$ | valeur | $(\widehat{\overrightarrow{OC},\overrightarrow{OE}})=(\widehat{\overrightarrow{OC},\overrightarrow{OA}})$ = angle inscrit égal à $(\widehat{\overrightarrow{BC},\overrightarrow{BA}})$ | $\frac{\pi}{6}$ (donné) | preuve rédigée |
| 4a | $OGE$ rectangle isocèle, $g(B)=G$ | montrer-que | angles inscrits dans $\zeta$ ; $\widehat{OEG}=\widehat{OGE}=\frac{\pi}{4}$ | donné | preuve rédigée |
| 4b | $ABGC$ rectangle | montrer-que | trois angles droits (diamètre $[BC]$, $(CG)\perp(CA)$) | donné | preuve rédigée |
| 4c | rapport $\frac{1+\sqrt3}{2}$ | valeur | $g(C)=E$, $g(B)=G$ donc rapport $=\frac{GE}{BC}$ ; $GE=EC+CG=CA+AB=(1+\sqrt3)CA$ et $BC=2CA$ | $\frac{1+\sqrt3}{2}$ (donné) | preuve rédigée |
| 5 | $g(H)=A$, $g(A)=K$ | montrer-que | image de droites par $g$ : $g((OC))=(OE)$, $g((AB))$ passe par $G$ et fait un angle $\frac{\pi}{6}$ ; puis cercle de diamètre $[EG]=g([CB])$ | donné | preuve rédigée, figure interactive |

### Notes
- Difficile (beaucoup d'angles inscrits). Question la plus dure : 5 (identifier l'image de la droite $(AB)$ puis du cercle $\zeta$ pour placer $g(A)$).
- 1a → 1b, 2b ; 2c → 2d ; 3a → 3b, 4a ; 4a + 4b → 4c ; 3b, 4a → 5.
- Schéma classique : « rotation, antidéplacement écrit comme $S\circ R$, puis similitude directe de centre donné avec angle par angle inscrit et rapport par une figure ».
- Vérifié en coordonnées ($C=0$, $A=1$, $B=1+i\sqrt3$, $E=-i$, $D=\sqrt3-i$) : $f(C)=F=-2i$, $E$, $A$, $O$ alignés, angle de $g$ $30°$, rapport $\frac{1+\sqrt3}{2}$, $G=i\sqrt3$, $g(B)=G$, $g(H)=A$, $K=g(A)$ sur le cercle de diamètre $[EG]$ et sur $(AG)$.
## Exercice 2 (4 points) · 4s-m.nombres-complexes

### Énoncé
Soit $m$ un nombre complexe non nul.
1. On considère dans $\mathbb C$ l'équation $(E_m)$ : $mz^2-(1+m^2)z+m=0$.
Développer $(m^2-1)^2$ puis résoudre dans $\mathbb C$ l'équation $(E_m)$.

Le plan complexe est rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$.
On donne les points $A$, $M$ et $M'$ d'affixes respectives $i$, $m$ et $\frac1m$ et on désigne par $\zeta$ le cercle de centre $A$ et de rayon $\sqrt2$.

2. a) Vérifier que $(\widehat{\vec u,\overrightarrow{OM'}})\equiv-(\widehat{\vec u,\overrightarrow{OM}})\,[2\pi]$.
   b) Montrer que pour tout $z\in\mathbb C$, $\lvert z-i\rvert^2=2$ si et seulement si $z\bar z+iz-i\bar z-1=0$.
   c) En déduire que $M'\in\zeta$ si et seulement si $M\in\zeta$.
   d) Dans **la figure 2** de l'annexe jointe, on a placé un point $M$ sur $\zeta$. Construire le point $M'$.
3. Dans cette question, on suppose que $M$ **est un point de** $\zeta$ qui n'appartient pas aux axes du repère. On pose $m=a+ib$ où $a$ et $b$ sont deux réels.
On désigne par $T_M$ et $T_{M'}$ les tangentes à $\zeta$ respectivement en $M$ et $M'$.
$T_M$ coupe l'axe des abscisses en un point $E$ d'affixe $x$, où $x$ est un réel.
   a) Montrer que $a^2+b^2=1+2b$.
   b) Montrer que $\frac{\mathrm{aff}(\overrightarrow{EM})}{\mathrm{aff}(\overrightarrow{AM})}=\frac{1+b-ax}{2}+i\,\frac{a+x(b-1)}{2}$.
   c) En déduire que $x=\frac{1+b}{a}$.
   d) Vérifier que $\frac1m=\frac{a}{1+2b}-i\,\frac{b}{1+2b}$.
   e) Montrer alors que les droites $T_M$, $(O,\vec u)$ et $T_{M'}$ sont concourantes en $E$.

> Figure 2 (annexe, page 6/6) : repère $(O,\vec u,\vec v)$, $x$ de $-2$ à $2$, $y$ de $-1$ à $2$ (graduations, pas de quadrillage). Cercle $\zeta$ de centre $A$ (affixe $i$, marqué sur l'axe des ordonnées) et de rayon $\sqrt2$, qui passe par les points d'abscisses $-1$ et $1$ de l'axe réel. Un point $M$ est placé sur $\zeta$ en haut à droite, environ $(1{,}2\ ;\ 1{,}7)$ (lecture approximative).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | résoudre $(E_m)$ | ensemble/équation | $\Delta=(1+m^2)^2-4m^2=(m^2-1)^2$ | $z=m$ ou $z=\frac1m$ (non vérifié) | nouvelle ligne : complexes |
| 2a | arguments opposés | montrer-que | $\arg\frac1m=-\arg m$ | donné | nouvelle ligne : complexes |
| 2b | équation du cercle | montrer-que | $\lvert z-i\rvert^2=(z-i)(\bar z+i)$ | donné | nouvelle ligne : complexes |
| 2c | $M'\in\zeta\iff M\in\zeta$ | montrer-que | remplacer $z$ par $\frac1m$, multiplier par $m\bar m$ | donné | nouvelle ligne : complexes |
| 2d | construire $M'$ | construction (figure) | $M'\in\zeta$ et sur la demi-droite symétrique de $[OM)$ par rapport à l'axe réel | — | construction sur annexe |
| 3a | $a^2+b^2=1+2b$ | montrer-que | $\lvert m-i\rvert^2=2$ | donné | nouvelle ligne : complexes |
| 3b | quotient d'affixes | montrer-que | multiplier par le conjugué, utiliser 3a | donné | nouvelle ligne : complexes |
| 3c | $x=\frac{1+b}{a}$ | valeur | $T_M\perp(AM)$ donc le quotient est imaginaire pur : partie réelle nulle | donné | nouvelle ligne : complexes |
| 3d | forme algébrique de $\frac1m$ | montrer-que | $\frac1m=\frac{\bar m}{\lvert m\rvert^2}$ et 3a | donné | nouvelle ligne : complexes |
| 3e | concours en $E$ | montrer-que | appliquer 3c à $M'$ : $\frac{1+b'}{a'}=\frac{1+b}{a}$ | donné | preuve rédigée |

### Notes
- Moyen. Question la plus dure : 3e (appliquer la formule 3c au point $M'$ avec $a'=\frac{a}{1+2b}$, $b'=\frac{-b}{1+2b}$ et voir que l'on retrouve $x$).
- 1 justifie la définition de $M'$ ; 2b → 2c → 2d ; 3a sert à 3b, 3d ; 3b → 3c ; 3c + 3d → 3e.
- Schéma classique : « équation à paramètre complexe, transformation $z\mapsto\frac1z$ qui conserve un cercle, puis tangentes et point de concours ».
- Vérifié par calcul : partie réelle et imaginaire de 3b, et $x'=x$ en 3e.

## Exercice 3 (4 points) · 4s-m.divisibilite

### Énoncé
On considère la suite $U$ définie par $U_0=1$ et pour tout $n\in\mathbb N$, $U_{n+1}=3U_n^2-1$.

1. a) Montrer que pour tout entier naturel $n$, $U_{n+2}=27U_n^4-18U_n^2+2$.
   b) Montrer par récurrence que pour tout $n\in\mathbb N$, $U_{2n}\equiv 1\pmod{10}$.
   c) En déduire que pour tout $n\in\mathbb N$, $U_{2n+1}\equiv 2\pmod{10}$.

Pour $n\in\mathbb N$, on pose $S_n=U_0+U_1+\dots+U_n$ et $P_n=U_0\times U_1\times\dots\times U_n$.

2. a) Montrer que pour tout $n\in\mathbb N$, $S_{2n}\equiv 3n+1\pmod{10}$.
   b) Vérifier que $7$ est un inverse de $3$ modulo $10$.
   c) Déduire que pour tout $n\in\mathbb N$, $S_{2n}\equiv0\pmod{10}$ si et seulement si $n\equiv3\pmod{10}$.
3. a) Montrer que pour tout $n\in\mathbb N$, $P_{2n}\equiv 2^n\pmod{10}$.
   b) Montrer que pour tout $q\in\mathbb N$, $2^{4q}\equiv1\pmod5$ puis déterminer, suivant les valeurs de $n$, les restes modulo 5 de $2^n$.
   c) En déduire que pour tout $n\in\mathbb N$, $P_{2n}\equiv2\pmod{10}$ si et seulement si $n\equiv1\pmod4$.
4. On considère dans $\mathbb Z\times\mathbb Z$ l'équation $(E)$ : $2x-5y=1$.
   a) Vérifier que $(3,1)$ est une solution de $(E)$.
   b) Résoudre dans $\mathbb Z\times\mathbb Z$ l'équation $(E)$.
5. Déterminer le plus petit entier naturel pair $m$ tel que $\begin{cases}S_m\equiv0\pmod{10}\\ P_m\equiv2\pmod{10}\end{cases}$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $U_{n+2}$ en fonction de $U_n$ | montrer-que | appliquer deux fois la relation, développer | donné | lignes simples (calcul algébrique) |
| 1b | $U_{2n}\equiv1\ [10]$ | récurrence | si $U_{2n}\equiv1$ alors $U_{2n+2}\equiv27-18+2=11\equiv1$ | donné | récurrence, nouvelle ligne : congruences |
| 1c | $U_{2n+1}\equiv2\ [10]$ | montrer-que | $U_{2n+1}=3U_{2n}^2-1\equiv2$ | donné | nouvelle ligne : congruences |
| 2a | $S_{2n}\equiv3n+1$ | montrer-que | $n+1$ termes pairs $\equiv1$, $n$ termes impairs $\equiv2$ (ou récurrence) | donné | nouvelle ligne : congruences |
| 2b | $7$ inverse de $3$ | valeur | $21\equiv1\ [10]$ | donné | nouvelle ligne : congruences |
| 2c | $S_{2n}\equiv0\iff n\equiv3$ | montrer-que | $3n\equiv9$, multiplier par 7 | donné | nouvelle ligne : congruences |
| 3a | $P_{2n}\equiv2^n$ | montrer-que | produit de $n+1$ facteurs $\equiv1$ et $n$ facteurs $\equiv2$ | donné | nouvelle ligne : congruences |
| 3b | $2^{4q}\equiv1\ [5]$, restes de $2^n$ | valeur | $16\equiv1$ ; division euclidienne $n=4q+r$ | restes $1,2,4,3$ pour $n\equiv0,1,2,3\ [4]$ (non vérifié) | nouvelle ligne : congruences (tableau) |
| 3c | $P_{2n}\equiv2\ [10]\iff n\equiv1\ [4]$ | montrer-que | $2^n$ pair pour $n\ge1$ : $\equiv2\ [10]\iff\equiv2\ [5]$ | donné | preuve rédigée |
| 4a | $(3,1)$ solution | valeur | $6-5=1$ | donné | nouvelle ligne : arithmétique |
| 4b | solutions de $(E)$ | ensemble/équation | Gauss | $(x,y)=(3+5k,\ 1+2k)$, $k\in\mathbb Z$ (non vérifié) | nouvelle ligne : arithmétique (Bézout/Gauss) |
| 5 | plus petit $m$ pair | valeur | $m=2n$ avec $n\equiv3\ [10]$ et $n\equiv1\ [4]$ ; $n=3+10a=1+4b$ ramène à $(E)$ | $n=13$, $m=26$ (non vérifié ; confirmé par calcul direct modulo 10) | nouvelle ligne : congruences |

### Notes
- Moyen. Question la plus dure : 5 (traduire les deux conditions en une équation du type $(E)$ et ne pas oublier que $m=2n$).
- 1b, 1c → 2a, 3a ; 2b → 2c ; 3b → 3c ; 2c + 3c + 4b → 5.
- Schéma classique : « suite récurrente étudiée modulo 10, sommes et produits, puis système de congruences résolu par une équation de Bézout ».

## Exercice 4 (6.5 points) · 4s-m.integrales

### Énoncé
Soit $f$ la fonction définie sur $\mathbb R$ par $f(x)=\sqrt{1+e^x}$. On désigne par $\Gamma$ la courbe représentative de $f$ dans le plan rapporté à un repère orthonormé $(O,\vec i,\vec j)$.

1. a) Calculer $\lim_{x\to-\infty}f(x)$. Interpréter graphiquement le résultat.
   b) Calculer $\lim_{x\to+\infty}f(x)$ et $\lim_{x\to+\infty}\frac{f(x)}{x}$. Interpréter graphiquement le résultat.
2. a) Dresser le tableau de variation de $f$.
   b) Tracer, sur votre copie, la courbe $\Gamma$.

Dans la suite on pose, pour $x\in\,]1,+\infty[$, $F(x)=\int_0^{\ln(x^2-1)}g(t)\,dt$ où $g(t)=\sqrt{1+(f'(t))^2}$ ; $t\in\mathbb R$.

3. Vérifier que pour tout $t\in\mathbb R$, $g(t)=\frac{2+e^t}{2\sqrt{1+e^t}}$.
4. a) Vérifier que pour tout $x>1$, $\frac{x^2+1}{x^2-1}=1+\frac{1}{x-1}-\frac{1}{x+1}$.
   b) Montrer que $F$ est dérivable sur $]1,+\infty[$ et que pour tout $x>1$, $F'(x)=1+\frac{1}{x-1}-\frac{1}{x+1}$.
   c) Calculer $F(\sqrt2)$. Déduire que pour tout $x>1$, $F(x)=x+\ln\left(\frac{x-1}{x+1}\right)-\sqrt2-\ln\left(\frac{\sqrt2-1}{\sqrt2+1}\right)$.
   d) Déterminer alors la valeur de l'intégrale $L=\int_0^{\ln3}g(t)\,dt$.
   e) Vérifier que pour tout $t\in\mathbb R$, $f(t)=g(t)+\frac{e^t}{2\sqrt{1+e^t}}$.
   f) Calculer l'aire de la partie du plan limitée par la courbe $\Gamma$, l'axe des abscisses et les droites d'équations respectives $x=0$ et $x=\ln3$.
5. Pour tout entier $n\ge1$, on pose $L_n=\frac{\ln3}{n}\sum_{k=0}^{n}g(x_k)$ avec $x_k=\frac kn\ln3$.
   a) Montrer que pour tout $t\in\mathbb R$, $g'(t)=\frac{e^{2t}}{4(1+e^t)\sqrt{1+e^t}}$.
   b) En déduire que pour tout $k\in\{0,1,\dots,n-1\}$, $\frac{\ln3}{n}g(x_k)\le\int_{x_k}^{x_{k+1}}g(t)\,dt\le\frac{\ln3}{n}g(x_{k+1})$.
   c) Montrer alors que $\frac{\ln3}{n}\sum_{k=0}^{n-1}g(x_k)\le L\le\frac{\ln3}{n}\sum_{k=0}^{n-1}g(x_{k+1})$.
   d) Calculer $g(0)$, $g(\ln3)$ et montrer que $L_n-\frac{5\ln3}{4n}\le L\le L_n-\frac{3\ln3}{2\sqrt2\,n}$.
   e) En déduire que $\lim_{n\to+\infty}L_n=L$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | limite en $-\infty$ | valeur | $e^x\to0$ | $1$ : asymptote $y=1$ (non vérifié) | lignes existantes (analyse) |
| 1b | limites en $+\infty$ | valeur | $\frac{f(x)}{x}\ge\frac{e^{x/2}}{x}\to+\infty$ | $+\infty$, $+\infty$ : branche parabolique de direction $(O,\vec j)$ (non vérifié) | lignes existantes (analyse) |
| 2a | variations | tableau de variation | $f'(x)=\frac{e^x}{2\sqrt{1+e^x}}>0$ | croissante de $1$ à $+\infty$, $f(0)=\sqrt2$ (non vérifié) | tableau de variation |
| 2b | tracer $\Gamma$ | tracé de courbe | asymptote $y=1$, branche parabolique | — | tracé |
| 3 | forme de $g$ | montrer-que | $1+f'^2=\frac{(2+e^t)^2}{4(1+e^t)}$ | donné | lignes existantes (analyse) |
| 4a | décomposition | montrer-que | réduire au même dénominateur | donné | calcul algébrique |
| 4b | $F'(x)$ | montrer-que | dérivée de $\int_0^{u(x)}g$ : $u'(x)g(u(x))$, avec $e^{u}=x^2-1$ | donné | nouvelle ligne : intégrale fonction de sa borne |
| 4c | $F(\sqrt2)$ et $F(x)$ | valeur | $\ln(2-1)=0$ donc $F(\sqrt2)=0$ ; primitive de $F'$ | $F(\sqrt2)=0$ (donné) | nouvelle ligne : primitives |
| 4d | $L$ | valeur | $L=F(2)$ car $\ln(2^2-1)=\ln3$ | $L=2-\sqrt2-\ln3-\ln(3-2\sqrt2)=2-\sqrt2-\ln3+2\ln(1+\sqrt2)\approx1{,}2499$ (non vérifié) | nouvelle ligne : intégrales |
| 4e | $f=g+\frac{e^t}{2\sqrt{1+e^t}}$ | montrer-que | le second terme est $f'$ | donné | calcul algébrique |
| 4f | aire sous $\Gamma$ | valeur | $\int_0^{\ln3}f=L+[f]_0^{\ln3}=L+2-\sqrt2$ | $4-2\sqrt2-\ln3+2\ln(1+\sqrt2)\approx1{,}8357$ u.a. (non vérifié) | nouvelle ligne : intégrales |
| 5a | $g'(t)$ | montrer-que | dérivée d'un quotient | donné | lignes existantes (analyse) |
| 5b | encadrement sur $[x_k,x_{k+1}]$ | montrer-que | $g$ croissante, longueur $\frac{\ln3}{n}$ | donné | nouvelle ligne : intégrales |
| 5c | encadrement de $L$ | montrer-que | sommer, Chasles | donné | nouvelle ligne : sommes de Riemann |
| 5d | $g(0)$, $g(\ln3)$, encadrement | valeur | retirer le dernier ou le premier terme de $L_n$ | $g(0)=\frac{3}{2\sqrt2}$, $g(\ln3)=\frac54$ (non vérifié) | nouvelle ligne : sommes de Riemann |
| 5e | $\lim L_n=L$ | valeur | gendarmes | $L$ (donné) | lignes existantes (analyse) |

### Notes
- Difficile pour un élève moyen (fonction définie par une intégrale à borne composée, calculs de ln avec $\sqrt2$). Question la plus dure : 4b (dérivée de $x\mapsto\int_0^{\ln(x^2-1)}g$) puis 4c.
- 3 sert à 4b, 4e, 5a ; 4b → 4c → 4d → 4f (avec 4e) ; 5a → 5b → 5c → 5d → 5e.
- Schéma classique : « fonction définie par une intégrale + sommes de Riemann (méthode des rectangles) » ; $L$ est en fait la longueur de l'arc de $\Gamma$ entre $x=0$ et $x=\ln3$, ce que l'énoncé ne dit pas.
- Vérifié numériquement : $L\approx1{,}24992$ (intégration numérique identique), aire $\approx1{,}83571$, $g(0)=\frac{3\sqrt2}{4}\approx1{,}0607$, $g(\ln3)=1{,}25$.

## Remarques sur le sujet
- Équilibre : 5.5 pts géométrie (rotation, antidéplacement, similitude), 4 pts complexes, 4 pts arithmétique (avec une suite), 6.5 pts analyse orientée intégrales. Pas de probabilités cette année.
- Nouveauté : l'annexe de l'exercice 1 est fournie mais « à ne pas rendre » (aucune construction demandée) ; seule la figure de l'exercice 2 se rend.
- L'exercice 4 est peu « étude de fonction » (2 questions) et très « intégrale » (longueur d'arc cachée, sommes de Riemann) : l'app aurait besoin d'une ligne « intégrale fonction de sa borne » et d'une ligne « méthode des rectangles ».
- L'exercice 3 mélange suite récurrente et congruences modulo 10 : il faudra une ligne « récurrence » et une ligne « congruences ».
- Pour l'app aujourd'hui : seules les questions 1 et 2 de l'exercice 4 (limites, tableau, tracé) sont jouables avec les lignes existantes.
