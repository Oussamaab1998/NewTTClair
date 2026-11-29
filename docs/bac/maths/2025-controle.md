# Bac Maths 2025 · session de contrôle

- Source : `~/Downloads/math-25-c.pdf` (4 pages, scan). Annexe à rendre : aucune.
- Durée 4h, coefficient 4 (as printed).
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 4 | 4s-m.probabilites | — | Urne de 5 boules numérotées −1, −1, 0, 0, 1, tirage simultané de 2 boules : loi de la somme, conditionnelle, répétition et « au moins une fois ». | aucune |
| 2 | 7 | 4s-m.fonction-exponentielle | 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.fonctions-reciproques, 4s-m.integrales, 4s-m.fonction-logarithme, 4s-m.suites-reelles | Étude de $f(x)=\frac{xe^x}{1+x}$, tangente $y=x$, réciproque, aire minorée ; puis suite $\alpha_n=f^{-1}(n)$ et intégrale $I_n$ encadrée. | tracé sur la copie (pas d'annexe) |
| 3 | 5 | 4s-m.deplacements | 4s-m.isometries-du-plan | Triangle rectangle isocèle + triangle équilatéral : rotation d'angle $-\frac{\pi}{6}$, son centre, symétrie glissante $g=f\circ S_{(AC)}$. | figure dans l'énoncé (page 3) |
| 4 | 4 | 4s-m.identite-de-bezout | 4s-m.divisibilite, 4s-m.coniques | Équation $5u-3v=1$, carrés modulo 3, parabole $5x^2-3y-1=0$ sans point à coordonnées entières. | aucune |

## Exercice 1 (4 points) · 4s-m.probabilites

### Énoncé
Une urne contient cinq boules indiscernables au toucher, marquées $-1$ ; $-1$ ; $0$ ; $0$ ; $1$.

Une épreuve consiste à tirer simultanément et au hasard deux boules de l'urne.

1. Soit l'événement $M$ : « Avoir deux boules de même numéro ».
Justifier que $P(M)=0.2$.

2. On désigne par $X$ la variable aléatoire égale à la somme des numéros des boules tirées.
   a) Déterminer la loi de probabilité de $X$.
   b) Calculer l'espérance $E(X)$ et la variance $V(X)$ de la variable aléatoire $X$.
   c) Calculer $P(X\le E(X))$.

3. Calculer $P((X=0)/M)$.

4. On répète l'épreuve précédente $n$ fois de suite en remettant à chaque fois les deux boules tirées dans l'urne. ($n\ge 2$).
   a) Déterminer la probabilité $p_n$ d'avoir au moins une fois deux boules de même numéro.
   b) Déterminer le plus petit entier $n$ tel que $p_n\ge 0.99$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $P(M)$ | loi/probabilité | dénombrement $C_5^2=10$, cas favorables {−1,−1}, {0,0} | $\frac{2}{10}=0.2$ (non vérifié) | lignes existantes (proba) |
| 2a | loi de $X$ | loi/probabilité | lister les paires et leurs sommes | $X\in\{-2,-1,0,1\}$, probas $0.1 ; 0.4 ; 0.3 ; 0.2$ (non vérifié) | lignes existantes (proba), tableau de loi |
| 2b | $E(X)$, $V(X)$ | valeur | formules de l'espérance et de König-Huygens | $E=-0.4$, $V=0.84$ (non vérifié) | lignes existantes (proba) |
| 2c | $P(X\le E(X))$ | loi/probabilité | lire la loi : $X\le -0.4$ | $0.5$ (non vérifié) | lignes existantes (proba) |
| 3 | $P(X=0 \mid M)$ | loi/probabilité | probabilité conditionnelle, seule paire {0,0} | $0.5$ (non vérifié) | lignes existantes (proba) |
| 4a | $p_n$ | loi/probabilité | événement contraire, épreuves indépendantes | $p_n=1-0.8^n$ (non vérifié) | lignes existantes (proba) |
| 4b | plus petit $n$ avec $p_n\ge 0.99$ | valeur | inéquation $0.8^n\le 0.01$, passage au ln | $n=21$ (non vérifié ; $0.8^{20}\approx0.0115$, $0.8^{21}\approx0.0092$) | lignes existantes (proba) + inéquation avec ln |

### Notes
- Facile. Question la plus délicate : 4b (sens de l'inégalité quand on divise par $\ln 0.8<0$).
- 1 sert à 3 et à 4 ($P(M)=0.2$ donne $1-P(M)=0.8$). 2a alimente 2b, 2c.
- Schéma classique : « tirage simultané, loi d'une somme, conditionnelle, puis répétition et au moins une fois ».

## Exercice 2 (7 points) · 4s-m.fonction-exponentielle

### Énoncé
Soit $f$ la fonction définie sur $]-1,+\infty[$ par $f(x)=\frac{xe^x}{1+x}$.

On désigne par $\zeta$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

**I)**
1. a) Calculer $\lim_{x\to -1^+} f(x)$. Interpréter graphiquement.
   b) Calculer $\lim_{x\to+\infty} f(x)$ et $\lim_{x\to+\infty}\frac{f(x)}{x}$. Interpréter graphiquement.
2. a) Montrer que pour tout $x\in\,]-1,+\infty[$, $f'(x)=\frac{x^2+x+1}{(1+x)^2}e^x$.
   b) Dresser le tableau de variation de $f$.
3. a) Montrer qu'une équation de la tangente $T$ à $\zeta$ au point d'abscisse $0$ est $y=x$.
   b) Montrer que pour tout réel $x$, $e^x\ge 1+x$.
   c) Etudier la position relative de $\zeta$ et $T$.
4. a) Montrer que $f$ admet une fonction réciproque $f^{-1}$ définie sur un intervalle que l'on déterminera.
   b) Tracer la courbe $\zeta$ de $f$ et la courbe $\zeta'$ de $f^{-1}$.
5. Soit $\lambda\in\,]-1,0[$. On désigne par $A(\lambda)$ l'aire de la partie du plan limitée par $\zeta$, $T$ et les droites d'équations respectives $x=\lambda$ et $x=0$.
   a) Vérifier que pour tout $x\in\,]-1,0]$, $f(x)\le\frac{1}{e}\left(1-\frac{1}{1+x}\right)$.
   b) En déduire que $A(\lambda)\ge -\frac{1}{2}\lambda^2+\frac{1}{e}\lambda-\frac{1}{e}\ln(1+\lambda)$.
   c) Déterminer $\lim_{\lambda\to-1^+}A(\lambda)$.

**II)** Pour tout entier naturel non nul $n$, on pose $\alpha_n=f^{-1}(n)$.
1. Déterminer $\lim_{n\to+\infty}\alpha_n$.
2. a) Montrer que $\alpha_n>0$.
   b) Vérifier que $e^{\alpha_n}=n\left(1+\frac{1}{\alpha_n}\right)$ et en déduire que $\alpha_n=\ln(n)+\ln\left(1+\frac{1}{\alpha_n}\right)$.
   c) Déterminer alors $\lim_{n\to+\infty}\frac{\alpha_n}{\ln(n)}$.
3. On considère la suite $(I_n)_{n\in\mathbb N^*}$ définie par $I_n=\int_{\ln(n)}^{\alpha_n} f(x)\,dx$.
   a) Montrer que pour tout $n\in\mathbb N^*$ et pour tout $x\in[\ln(n),\alpha_n]$, $\frac{\ln(n)}{1+\ln(n)}\le\frac{x}{1+x}\le\frac{\alpha_n}{1+\alpha_n}$.
   b) En déduire que pour tout $n\in\mathbb N^*$, $\frac{n\ln(n)}{\alpha_n(1+\ln(n))}\le I_n\le\frac{n}{1+\alpha_n}$.
   c) Montrer que $\lim_{n\to+\infty}I_n=+\infty$.
   d) Montrer que $\lim_{n\to+\infty}\frac{\ln(n)}{n}I_n=1$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I.1a | limite en $-1^+$ | valeur | signe du dénominateur $1+x\to0^+$, numérateur $\to -e^{-1}$ | $-\infty$, asymptote verticale $x=-1$ (non vérifié) | lignes existantes (analyse) |
| I.1b | limites en $+\infty$ de $f$ et $f/x$ | valeur | $\frac{e^x}{1+x}\to+\infty$ | $+\infty$ et $+\infty$ : branche parabolique de direction $(O,\vec j)$ (non vérifié) | lignes existantes (analyse) |
| I.2a | $f'(x)$ | montrer-que | dérivée d'un quotient, factoriser $e^x$ | donné | lignes existantes (analyse) |
| I.2b | variations | tableau de variation | $x^2+x+1>0$ donc $f'>0$ | $f$ croissante de $-\infty$ à $+\infty$ (non vérifié) | tableau de variation |
| I.3a | tangente en 0 | montrer-que | $f(0)=0$, $f'(0)=1$ | $y=x$ (donné) | lignes existantes (analyse) |
| I.3b | $e^x\ge1+x$ | montrer-que | étude de $x\mapsto e^x-1-x$ (min en 0) | donné | preuve rédigée / lignes existantes (analyse) |
| I.3c | position $\zeta$ / $T$ | justification/raisonnement | $f(x)-x=\frac{x(e^x-1-x)}{1+x}$, signe de $x$ | $\zeta$ sous $T$ sur $]-1,0]$, au-dessus sur $[0,+\infty[$ (non vérifié) | lignes existantes (analyse) |
| I.4a | existence de $f^{-1}$ | justification/raisonnement | continue strictement croissante, image | $f^{-1}$ définie sur $\mathbb R$ (non vérifié) | nouvelle ligne : bijection / réciproque |
| I.4b | tracer $\zeta$ et $\zeta'$ | tracé de courbe | symétrie par rapport à $y=x$ | — | tracé |
| I.5a | inégalité sur $]-1,0]$ | montrer-que | $\frac{x}{1+x}\le0$ et $e^x\ge e^{-1}$ | donné | preuve rédigée |
| I.5b | minoration de $A(\lambda)$ | montrer-que | $A(\lambda)=\int_\lambda^0 (x-f(x))dx$, intégrer l'inégalité | donné | nouvelle ligne : intégrales |
| I.5c | $\lim A(\lambda)$ en $-1^+$ | valeur | minorant $\to+\infty$ via $-\ln(1+\lambda)$ | $+\infty$ (non vérifié) | lignes existantes (analyse) |
| II.1 | $\lim\alpha_n$ | valeur | $f^{-1}$ croissante, $\lim_{+\infty}f^{-1}=+\infty$ | $+\infty$ (non vérifié) | nouvelle ligne : réciproque |
| II.2a | $\alpha_n>0$ | montrer-que | $f(\alpha_n)=n>0=f(0)$, $f$ croissante | donné | preuve rédigée |
| II.2b | égalités sur $\alpha_n$ | montrer-que | écrire $f(\alpha_n)=n$, passer au ln | donné | preuve rédigée |
| II.2c | $\lim\frac{\alpha_n}{\ln n}$ | valeur | diviser 2b par $\ln n$ | $1$ (non vérifié) | lignes existantes (analyse) |
| II.3a | encadrement de $\frac{x}{1+x}$ | montrer-que | $x\mapsto\frac{x}{1+x}$ croissante, $\ln n\le\alpha_n$ | donné | preuve rédigée |
| II.3b | encadrement de $I_n$ | montrer-que | $f(x)=e^x\cdot\frac{x}{1+x}$, $\int_{\ln n}^{\alpha_n}e^x=\frac{n}{\alpha_n}$ | donné | nouvelle ligne : intégrales |
| II.3c | $\lim I_n$ | valeur | minorant équivalent à $\frac{n}{\ln n}$ | $+\infty$ (donné) | lignes existantes (analyse) |
| II.3d | $\lim\frac{\ln n}{n}I_n$ | valeur | gendarmes avec 2c | $1$ (donné) | lignes existantes (analyse) |

### Notes
- Moyen à difficile (7 points, long). Question la plus dure : II.3b (voir que $f(x)=e^x\cdot\frac{x}{1+x}$ et calculer $\int e^x$ avec $e^{\alpha_n}=n(1+\frac1{\alpha_n})$).
- I.3b sert à I.3c ; I.3c donne le signe de $x-f(x)$ pour l'aire en I.5 ; I.4a définit $\alpha_n$ ; II.2b sert à II.2c et à II.3b ; II.2c sert à II.3c, II.3d.
- Schéma classique : « étude de fonction + réciproque, puis suite $f^{-1}(n)$ et suite d'intégrales encadrée ».

## Exercice 3 (5 points) · 4s-m.deplacements

### Énoncé
Dans la figure ci-dessous, $ABC$ est un triangle rectangle et isocèle en $A$ tel que $(\widehat{\overrightarrow{AB},\overrightarrow{AC}})\equiv\frac{\pi}{2}\,[2\pi]$, $D$ est le symétrique de $A$ par rapport à $B$ et $BED$ est un triangle équilatéral direct.

1. a) Montrer qu'il existe un unique déplacement $f$ qui envoie $A$ sur $E$ et $C$ sur $D$.
   b) Montrer que $f$ est une rotation d'angle $-\frac{\pi}{6}$.
2. Soit $I$ le milieu du segment $[AE]$. La droite $(BI)$ coupe $(AC)$ en $F$.
   a) Montrer que le triangle $AED$ est rectangle en $E$ et que le triangle $AEF$ est équilatéral.
   b) Soit $L$ le symétrique de $A$ par rapport à $F$. Montrer que $E$ appartient au cercle $\zeta$ de diamètre $[AL]$.
   c) La demi-droite $[IF)$ coupe $\zeta$ en $O$. Montrer que $O$ est le centre de $f$.
3. Soit $g=f\circ S_{(AC)}$ et $J$ le milieu de $[CD]$.
   a) Déterminer $g(A)$ et $g(C)$.
   b) Montrer que $g$ est une symétrie glissante dont on déterminera l'axe.
4. La droite $(IJ)$ coupe $(AC)$ en $H$ et $(ED)$ en $K$. Montrer que $g(H)=K$.
5. Montrer que le triangle $OHK$ est isocèle en $O$.

> Figure (dans l'énoncé, page 3/4) : $A$ en bas à droite, $C$ en bas à gauche sur la même horizontale, $[AB]$ vertical vers le haut, $D$ au-dessus de $B$ sur la même verticale ($B$ milieu de $[AD]$). $E$ est à droite du segment $[BD]$, formant le triangle équilatéral $BED$. Segments tracés : $[CA]$, $[AD]$, $[CB]$, $[BE]$, $[ED]$ (sur le dessin $[CB]$ et $[BE]$ ont l'air presque dans le prolongement l'un de l'autre, mais $C$, $B$, $E$ ne sont pas alignés : pentes 1 et $\frac{1}{\sqrt3}$ en coordonnées). Les points $I$, $F$, $L$, $O$, $J$, $H$, $K$ ne sont pas sur la figure.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | existence et unicité de $f$ | justification/raisonnement | $AC=ED$ et $A\ne C$ | donné | nouvelle ligne : déplacements |
| 1b | $f$ rotation d'angle $-\frac{\pi}{6}$ | montrer-que | angle $(\overrightarrow{AC},\overrightarrow{ED})$ par relation de Chasles | donné | nouvelle ligne : déplacements, figure interactive |
| 2a | $AED$ rectangle en $E$, $AEF$ équilatéral | montrer-que | $B$ milieu de $[AD]$ et $BE=BA=BD$ ; $(BI)$ médiatrice de $[AE]$ et angle $\widehat{EAF}=\frac{\pi}{3}$ | donné | preuve rédigée |
| 2b | $E\in\zeta$ | montrer-que | $EF=FA=FL$ (médiane = moitié de l'hypoténuse) | donné | preuve rédigée |
| 2c | $O$ centre de $f$ | montrer-que | $O$ sur la médiatrice de $[AE]$ et angle $(\overrightarrow{OA},\overrightarrow{OE})=-\frac{\pi}{6}$ (angle inscrit) | donné | preuve rédigée, figure interactive |
| 3a | $g(A)$, $g(C)$ | valeur | $A$, $C$ fixes par $S_{(AC)}$ | $g(A)=E$, $g(C)=D$ (non vérifié) | nouvelle ligne : isométries |
| 3b | nature de $g$ et axe | justification/raisonnement | antidéplacement sans point fixe ; axe passe par les milieux de $[Ag(A)]$ et $[Cg(C)]$ | symétrie glissante d'axe $(IJ)$ (non vérifié) | nouvelle ligne : isométries |
| 4 | $g(H)=K$ | montrer-que | $H\in(IJ)$ donc $g(H)\in(IJ)$ ; $H\in(AC)$ donc $g(H)\in g((AC))=(ED)$ | donné | preuve rédigée |
| 5 | $OHK$ isocèle en $O$ | montrer-que | $H\in(AC)$ donc $g(H)=f(H)=K$, et $f$ rotation de centre $O$ | donné | preuve rédigée |

### Notes
- Moyen. Question la plus dure : 2c (identifier $O$ comme centre via le cercle $\zeta$ et un angle inscrit).
- 1b et 2c donnent la rotation complète ; 3a/3b servent à 4 ; 4 et 2c servent à 5.
- Schéma classique : « déplacement défini par deux points, recherche du centre, puis composée avec une symétrie orthogonale → symétrie glissante ».
- Vérifié en coordonnées ($A=0$, $B=i$, $C=-1$) : centre $O$ bien sur $[IF)$ et sur $\zeta$, $g(H)=K$, $OH=OK$.

## Exercice 4 (4 points) · 4s-m.identite-de-bezout

### Énoncé
1. On considère dans $\mathbb Z\times\mathbb Z$ l'équation $(E)$ : $5u-3v=1$.
   a) Vérifier que le couple $(2,3)$ est une solution de $(E)$.
   b) Résoudre dans $\mathbb Z\times\mathbb Z$ l'équation $(E)$.
2. a) Recopier et compléter le tableau suivant :

| Reste modulo 3 de $x$ | 0 | 1 | 2 |
|---|---|---|---|
| Reste modulo 3 de $x^2$ | | | |

   b) En déduire que l'équation $x^2\equiv 2\pmod 3$ n'admet pas de solution dans $\mathbb Z$.
3. Dans le plan rapporté à un repère orthonormé $(O,\vec i,\vec j)$, on considère l'ensemble $\Gamma$ des points $M(x,y)$ tels que $5x^2-3y-1=0$.
Montrer que $\Gamma$ est une parabole dont on déterminera le foyer et la directrice.
4. Soit $(x,y)\in\mathbb Z\times\mathbb Z$ et un point $M(x,y)$ du plan.
   a) Vérifier que si $M$ est un point de $\Gamma$ alors $(x^2,y)$ est solution de $(E)$.
   b) Montrer que la parabole $\Gamma$ ne contient aucun point à coordonnées entières.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $(2,3)$ solution | valeur | calcul direct $10-9=1$ | donné | nouvelle ligne : arithmétique |
| 1b | solutions de $(E)$ | ensemble/équation | soustraire, lemme de Gauss | $(u,v)=(2+3k,\ 3+5k)$, $k\in\mathbb Z$ (non vérifié) | nouvelle ligne : arithmétique (Bézout/Gauss) |
| 2a | carrés modulo 3 | valeur | calcul des restes | $0,1,1$ (non vérifié) | nouvelle ligne : congruences (tableau) |
| 2b | $x^2\equiv2\ [3]$ impossible | justification/raisonnement | lecture du tableau | donné | nouvelle ligne : congruences |
| 3 | foyer et directrice | valeur | forme réduite $x^2=\frac35\left(y+\frac13\right)$, $p=\frac{3}{10}$, sommet $(0,-\frac13)$ | foyer $F(0,-\frac{11}{60})$, directrice $y=-\frac{29}{60}$ (non vérifié) | nouvelle ligne : coniques |
| 4a | $(x^2,y)$ solution de $(E)$ | montrer-que | réécrire l'équation de $\Gamma$ | donné | preuve rédigée |
| 4b | aucun point entier | justification/raisonnement | 1b donne $x^2=2+3k$ donc $x^2\equiv2\ [3]$, contredit 2b | donné | preuve rédigée |

### Notes
- Facile à moyen. Question la plus dure : 3 (mettre sous forme réduite et placer foyer/directrice avec le bon $p$).
- 1b et 2b se combinent en 4b ; 3 est presque indépendante (seulement pour définir $\Gamma$).
- Schéma classique : « équation diophantienne $au+bv=c$ + congruences pour montrer qu'une conique n'a pas de point entier ».

## Remarques sur le sujet
- Équilibre : 4 pts proba, 7 pts analyse (exp, réciproque, intégrales, suites), 5 pts géométrie (déplacements), 4 pts arithmétique + parabole.
- Sujet de contrôle de longueur normale ; l'exercice 2 porte presque la moitié des difficultés (partie II sur $\alpha_n=f^{-1}(n)$).
- Pas d'annexe : la figure de l'exercice 3 est dans l'énoncé, le tracé de l'exercice 2 se fait sur la copie.
- Mélange inhabituel arithmétique + conique dans l'exercice 4 : l'app devrait avoir une petite ligne « forme réduite d'une parabole ».
- Pour l'app : l'exercice 1 est jouable tout de suite (lignes proba) ; la partie I de l'exercice 2 aussi en grande partie (lignes analyse) ; les exercices 3 et 4 demandent des lignes qui n'existent pas encore.
