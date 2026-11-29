# Bac Maths 2026 · session de contrôle

- Source : `~/Downloads/math-26-c.pdf` (5 pages, scan). Annexe à rendre : page 5/5 — figure 1 (cercle $\zeta$ de centre $O$ avec $A$, $B$, $C$, $K$, exercice 1), figure 2 (courbe $C_g$ de $g(x)=-\frac1x$, exercice 4).
- Durée 4h, coefficient 4 (as printed).
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 6 | 4s-m.similitudes | 4s-m.deplacements, 4s-m.isometries-du-plan | Antidéplacement $f$ (symétrie glissante d'axe $(CK)$), similitude indirecte $g=h_{(A,2)}\circ f$, son centre $\Omega$, lieu de $\Omega$ quand $A$ décrit un cercle, axe passant par un point fixe. | annexe figure 1 (construire $\Omega$ et l'axe $\Delta$) |
| 2 | 4 | 4s-m.probabilites | 4s-m.suites-reelles, 4s-m.derivabilite | Deux tirages avec remise, loi binomiale, rang du premier succès $Y$ et $E(Y)$ via la dérivée de $1+x+\dots+x^n$. | aucune |
| 3 | 3 | 4s-m.identite-de-bezout | 4s-m.divisibilite | $13x-9y=4$ et PGCD $d=u\wedge v$ des solutions selon $k$ modulo 4. | aucune |
| 4 | 7 | 4s-m.fonction-logarithme | 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.integrales, 4s-m.suites-reelles | $f(x)=\ln(x+1)-\ln x-\frac1x$ comparée à $g(x)=-\frac1x$ ; aires $A_n$ entre $x=n$ et $x=n+1$, $nA_n\to1$, $\frac{S_n}{\ln n}\to1$. | annexe figure 2 (tracer $C_f$) |

## Exercice 1 (6 points) · 4s-m.similitudes

### Énoncé
Dans **la figure 1** de l'annexe jointe, $O$ et $B$ sont deux points distincts du plan, $\zeta$ est le cercle de centre $O$ et passant par $B$ et $A$ est un point de $\zeta$ distinct de $B$.
Les points $C$ et $K$ sont les milieux respectifs des segments $[OB]$ et $[OA]$.

1. a) Montrer qu'il existe un unique antidéplacement $f$ qui envoie $O$ sur $A$ et $C$ sur $K$.
   b) Montrer que $f$ est une symétrie glissante.
   c) Vérifier que l'axe de $f$ est la droite $(CK)$. Ecrire alors la forme réduite de $f$.
2. On pose $g=h_{(A,2)}\circ f$, où $h_{(A,2)}$ est l'homothétie de centre $A$ et de rapport $2$.
   a) Montrer que $g$ est une similitude indirecte et déterminer son rapport.
   b) Vérifier que $g(O)=A$ et $g(C)=O$.

On note $\Omega$ le centre de $g$ et on désigne par $h'$ l'homothétie de centre $C$ et de rapport $-\frac13$.

3. a) Vérifier que $\overrightarrow{\Omega A}=4\,\overrightarrow{\Omega C}$.
   b) Montrer que $h'(A)=\Omega$. Construire, dans **la figure 1**, le point $\Omega$ puis l'axe $\Delta$ de $g$.

**Dans la suite on suppose que $A$ décrit le cercle $\zeta$ privé des points $B$ et $D$ où $D$ est le point symétrique de $B$ par rapport à $O$.** On pose $F=h'(B)$.

4. a) Montrer que $h'(D)=B$ puis que les droites $(\Omega B)$ et $(AD)$ sont parallèles.
   b) Montrer que lorsque $A$ varie, le point $\Omega$ décrit le cercle $\zeta'$ de diamètre $[BF]$ privé des points $B$ et $F$.
5. On pose $E=g(B)$.
   a) Montrer que $E$ est le symétrique de $A$ par rapport à $O$.
   b) Montrer que les points $\Omega$, $B$ et $E$ sont alignés.
   c) Montrer que lorsque $A$ varie, l'axe $\Delta$ de $g$ passe par un point fixe que l'on déterminera.

> Figure 1 (annexe, page 5/5) : grand cercle $\zeta$ de centre $O$. $B$ sur le cercle à droite de $O$ (rayon $[OB]$ presque horizontal), $C$ marqué au milieu de $[OB]$. $A$ sur le cercle en haut à droite (environ 50° au-dessus de $[OB]$), $K$ marqué au milieu de $[OA]$. Seuls les segments $[OA]$ et $[OB]$ sont tracés. $D$, $\Omega$, $F$, $E$ ne sont pas sur la figure.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | existence/unicité de $f$ | justification/raisonnement | $OC=AK=\frac{OB}{2}$, $O\ne C$ | donné | nouvelle ligne : isométries |
| 1b | $f$ symétrie glissante | justification/raisonnement | $f$ n'est pas une symétrie orthogonale (la médiatrice de $[OA]$ passe par $K$, donc $f(K)=K\neq f(C)$) | donné | nouvelle ligne : isométries |
| 1c | axe $(CK)$, forme réduite | valeur | l'axe passe par les milieux de $[Of(O)]=[OA]$ et de $[Cf(C)]=[CK]$ ; vecteur = projection de $\overrightarrow{OA}$ sur l'axe | $f=t_{\overrightarrow{CK}}\circ S_{(CK)}$ (non vérifié) | nouvelle ligne : isométries |
| 2a | $g$ indirecte, rapport | valeur | composée homothétie de rapport 2 et antidéplacement | rapport $2$ (non vérifié) | nouvelle ligne : similitudes |
| 2b | $g(O)$, $g(C)$ | montrer-que | $h_{(A,2)}(K)=O$ car $K$ milieu de $[OA]$ | donné | nouvelle ligne : similitudes |
| 3a | $\overrightarrow{\Omega A}=4\overrightarrow{\Omega C}$ | montrer-que | $g\circ g=h(\Omega,4)$ et $g\circ g(C)=A$ | donné | nouvelle ligne : similitudes |
| 3b | $h'(A)=\Omega$ ; construire $\Omega$ et $\Delta$ | construction (figure) | réécrire 3a en $\overrightarrow{C\Omega}=-\frac13\overrightarrow{CA}$ ; $\Delta$ bissectrice de $(\widehat{\overrightarrow{\Omega C},\overrightarrow{\Omega O}})$ | $\Omega$ sur $[AC]$ prolongé au-delà de $C$ avec $C\Omega=\frac13 CA$ (donné) | construction sur annexe |
| 4a | $h'(D)=B$, $(\Omega B)\parallel(AD)$ | montrer-que | calcul vectoriel avec $C$ milieu de $[OB]$ ; image d'une droite par homothétie | donné | preuve rédigée |
| 4b | lieu de $\Omega$ | ensemble/équation | image de $\zeta\setminus\{B,D\}$ par $h'$ | cercle de diamètre $[BF]$ privé de $B$, $F$ (donné) | nouvelle ligne : lieux géométriques, figure interactive |
| 5a | $E=S_O(A)$ | montrer-que | $f(B)=O$ (car $C$ milieu de $[OB]$ et $f$ conserve les milieux) puis $h_{(A,2)}(O)$ | donné | preuve rédigée |
| 5b | $\Omega$, $B$, $E$ alignés | montrer-que | $\overrightarrow{BE}=3\,\overrightarrow{B\Omega}$ (ou angle droit $(AB)\perp(AD)$) | donné | preuve rédigée |
| 5c | point fixe de $\Delta$ | valeur | $\overrightarrow{\Omega E}=-2\overrightarrow{\Omega B}$ donc $(\Omega B)$ est l'autre axe et $\Delta\perp(\Omega B)$ en $\Omega$ ; $\Omega\in\zeta'$ de diamètre $[BF]$ | $\Delta$ passe par $F=h'(B)$, avec $\overrightarrow{OF}=\frac13\overrightarrow{OB}$ (non vérifié) | preuve rédigée, figure interactive |

### Notes
- Difficile (6 points, lieu géométrique et point fixe à la fin). Question la plus dure : 5c (comprendre que $\Delta$ est perpendiculaire à $(\Omega B)$ en $\Omega$, puis utiliser le cercle $\zeta'$).
- 2b → 3a → 3b ; 4a → 4b ; 5a → 5b → 5c (avec 4b).
- Schéma classique : « similitude indirecte $h\circ f$ avec $f$ antidéplacement, centre par $g\circ g$, puis un point mobile sur un cercle : lieu du centre et point fixe de l'axe ».
- Vérifié en vecteurs ($O$ origine, $\vec{OA}=a$, $\vec{OB}=b$, $\lvert a\rvert=\lvert b\rvert$) : $\Omega=\frac{2b-a}{3}$, $E=-a$, $F=\frac b3$, $(\Omega-B)\cdot(F-\Omega)=0$.

## Exercice 2 (4 points) · 4s-m.probabilites

### Énoncé
Une urne contient deux boules blanches et une boule noire indiscernables au toucher.

Une épreuve consiste à tirer au hasard, successivement et avec remise deux boules de l'urne.

1. On considère les événements :
$A$ : « Avoir au moins une boule blanche » et $B$ : « La première boule tirée est noire ».
Vérifier que $P(A)=\frac89$ et calculer $P(B)$.

Soit $n$ un entier naturel supérieur ou égal à 2.
On répète l'épreuve précédente $n$ fois de suite en remettant à chaque fois les deux boules tirées dans l'urne.

2. On désigne par $X$ la variable aléatoire égale au nombre de fois où l'événement $A$ est réalisé.
   a) Déterminer, en fonction de $n$, la loi de probabilité de $X$.
   b) Déterminer, en fonction de $n$, l'espérance mathématique de $X$.
3. Dans cette question, on désigne par $Y$ l'aléa numérique qui prend pour valeurs :
$0$ si l'évènement $A$ n'est pas réalisé au cours des $n$ épreuves,
$k$ si l'évènement $A$ est réalisé pour la première fois à la $k^{\text{ème}}$ épreuve ($1\le k\le n$).
   a) Déterminer $P(Y=0)$.
   b) Montrer que pour tout $k\in\{1,\dots,n\}$, $P(Y=k)=8\left(\frac19\right)^k$.
4. On note $E(Y)$ l'espérance mathématique de $Y$.
   a) Montrer que $E(Y)=\frac89\sum_{k=1}^{n}k\left(\frac19\right)^{k-1}$.
   b) Soit $f$ la fonction définie sur $]0,1[$ par $f(x)=1+x+x^2+\dots+x^n$.
Vérifier que $E(Y)=\frac89f'\!\left(\frac19\right)$ où $f'$ est la fonction dérivée de $f$.
   c) Vérifier que pour tout $x\in\,]0,1[$, $f'(x)=\frac{nx^{n+1}-(n+1)x^n+1}{(1-x)^2}$.
   d) En déduire que $E(Y)=\frac98\left(n\left(\frac19\right)^{n+1}-(n+1)\left(\frac19\right)^n+1\right)$.
   e) Montrer que pour tout $a\in\,]0,1[$, $\lim_{n\to+\infty}na^n=0$ puis déterminer $\lim_{n\to+\infty}E(Y)$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $P(A)$, $P(B)$ | loi/probabilité | contraire : deux noires, $(\frac13)^2$ | $P(A)=\frac89$, $P(B)=\frac13$ (non vérifié) | lignes existantes (proba), arbre |
| 2a | loi de $X$ | loi/probabilité | schéma de Bernoulli, loi binomiale | $X\sim\mathcal B(n,\frac89)$ : $P(X=k)=C_n^k(\frac89)^k(\frac19)^{n-k}$ (non vérifié) | lignes existantes (proba) |
| 2b | $E(X)$ | valeur | $np$ | $\frac{8n}{9}$ (non vérifié) | lignes existantes (proba) |
| 3a | $P(Y=0)$ | loi/probabilité | $n$ échecs de suite | $(\frac19)^n$ (non vérifié) | lignes existantes (proba) |
| 3b | $P(Y=k)$ | montrer-que | $k-1$ échecs puis un succès | donné | lignes existantes (proba) |
| 4a | $E(Y)$ en somme | montrer-que | définition de l'espérance, factoriser $\frac{8}{9}$ | donné | lignes existantes (proba) + sommes |
| 4b | $E(Y)=\frac89f'(\frac19)$ | montrer-que | $f'(x)=\sum kx^{k-1}$ | donné | nouvelle ligne : sommes / dérivée |
| 4c | forme fermée de $f'$ | montrer-que | $f(x)=\frac{1-x^{n+1}}{1-x}$, dériver | donné | lignes existantes (analyse) |
| 4d | $E(Y)$ forme fermée | montrer-que | remplacer $x=\frac19$, $(1-\frac19)^2=\frac{64}{81}$ | donné | lignes existantes (analyse) |
| 4e | $\lim na^n$ puis $\lim E(Y)$ | valeur | $na^n=e^{\ln n+n\ln a}$ ou croissances comparées | $0$ ; $\lim E(Y)=\frac98$ (non vérifié) | lignes existantes (analyse) |

### Notes
- Facile à moyen. Question la plus dure : 4c/4d (somme géométrique dérivée, calcul algébrique).
- 1 donne $p=\frac89$ pour 2 et 3 ; 3b sert à 4a ; 4b + 4c → 4d → 4e.
- Schéma classique : « loi binomiale puis rang du premier succès (loi géométrique tronquée) avec espérance calculée par dérivation d'une somme géométrique ».

## Exercice 3 (3 points) · 4s-m.identite-de-bezout

### Énoncé
On considère dans $\mathbb Z\times\mathbb Z$ l'équation $(E)$ : $13x-9y=4$.
1. a) Vérifier que le couple $(1,1)$ est une solution de $(E)$.
   b) Résoudre dans $\mathbb Z\times\mathbb Z$ l'équation $(E)$.
2. Soit $k\in\mathbb Z$, $(u,v)=(1+9k,\ 1+13k)$ une solution de $(E)$ et $d=u\wedge v$.
   a) Montrer que $d\in\{1,2,4\}$.
   b) Montrer que $d=4$ si et seulement si $k\equiv 3\pmod 4$.
   c) Montrer que $\begin{cases}u\equiv0\pmod2\\ v\equiv0\pmod2\end{cases}$ si et seulement si $k\equiv1\pmod2$.
   d) Vérifier que $k\equiv1\pmod2$ si et seulement si $k\equiv1\pmod4$ ou $k\equiv3\pmod4$.
   e) Déterminer, suivant les valeurs de $k$, la valeur de $d$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $(1,1)$ solution | valeur | $13-9=4$ | donné | nouvelle ligne : arithmétique |
| 1b | solutions de $(E)$ | ensemble/équation | soustraction + Gauss ($13\wedge9=1$) | $(x,y)=(1+9k,\ 1+13k)$, $k\in\mathbb Z$ (non vérifié) | nouvelle ligne : arithmétique (Bézout/Gauss) |
| 2a | $d\in\{1,2,4\}$ | justification/raisonnement | $d\mid 13u-9v=4$ | donné | preuve rédigée |
| 2b | $d=4\iff k\equiv3\ [4]$ | montrer-que | $u\equiv v\equiv1+k\pmod4$ | donné | nouvelle ligne : congruences |
| 2c | $u,v$ pairs $\iff k$ impair | montrer-que | $u\equiv1+k$, $v\equiv1+k\pmod2$ | donné | nouvelle ligne : congruences |
| 2d | $k$ impair $\iff k\equiv1$ ou $3\ [4]$ | justification/raisonnement | restes modulo 4 | donné | nouvelle ligne : congruences |
| 2e | $d$ selon $k$ | valeur | combiner 2a à 2d | $d=1$ si $k$ pair ; $d=2$ si $k\equiv1\ [4]$ ; $d=4$ si $k\equiv3\ [4]$ (non vérifié) | nouvelle ligne : congruences |

### Notes
- Facile. Question la plus dure : 2e (assembler les cas sans en oublier).
- 1b donne la forme de $(u,v)$ ; 2a + 2b + 2c + 2d → 2e.
- Schéma classique : « équation $ax+by=c$ puis PGCD des solutions selon un paramètre ».

## Exercice 4 (7 points) · 4s-m.fonction-logarithme

### Énoncé
Soit $f$ la fonction définie sur $]0,+\infty[$ par $f(x)=\ln(x+1)-\ln(x)-\frac1x$.
On désigne par $C_f$ la courbe représentative de $f$ dans le plan rapporté à un repère orthonormé $(O,\vec i,\vec j)$.

**Partie I**
1. a) Vérifier que pour tout $x>0$, $f(x)=\ln\left(1+\frac1x\right)-\frac1x$. Calculer $\lim_{x\to+\infty}f(x)$. Interpréter graphiquement.
   b) Montrer que $\lim_{x\to0^+}f(x)=-\infty$. Interpréter graphiquement.
2. a) Montrer que pour tout $x\in\,]0,+\infty[$, $f'(x)=\frac{1}{x^2(x+1)}$.
   b) Dresser le tableau de variation de $f$.
3. Dans **la figure 2** de l'annexe, On a tracé la courbe $C_g$ de la fonction $g$ définie sur $]0,+\infty[$ par $g(x)=-\frac1x$.
   a) Etudier la position de la courbe $C_f$ par rapport à la courbe $C_g$.
   b) Tracer la courbe $C_f$ dans **la figure 2**.
4. a) Montrer que pour tout $x\in\,]0,+\infty[$, $\int_1^x(\ln(t+1)-\ln(t))\,dt=(x+1)\ln(x+1)-x\ln(x)-2\ln2$.
   b) Calculer l'aire de la partie du plan limitée par les courbes $C_f$, $C_g$ et les droites d'équations respectives $x=1$ et $x=2$.

**Partie II**
Soit $n$ un entier naturel non nul.
On désigne par $A_n$ l'aire de la partie du plan limitée par les courbes $C_f$, $C_g$ et les droites d'équations respectives $x=n$ et $x=n+1$.
1. a) Vérifier que $A_n=\int_n^{n+1}\ln\left(1+\frac1t\right)dt$.
   b) Montrer que pour tout $n\in\mathbb N^*$, $\ln\left(1+\frac{1}{n+1}\right)\le A_n\le\ln\left(1+\frac1n\right)$.
   c) En déduire $\lim_{n\to+\infty}A_n$.
2. a) Montrer que $\lim_{n\to+\infty}n\ln\left(1+\frac1n\right)=1$.
   b) En déduire $\lim_{n\to+\infty}nA_n$.
3. Pour $n\ge2$, on pose $S_n=\sum_{k=1}^{n-1}A_k$.
   a) Vérifier que $S_n=\int_1^n(\ln(t+1)-\ln(t))\,dt$.
   b) Montrer que $S_n=n\ln\left(1+\frac1n\right)+\ln(n+1)-2\ln2$.
   c) Calculer $\lim_{n\to+\infty}\frac{S_n}{\ln(n)}$.

> Figure 2 (annexe, page 5/5) : repère $(O,\vec i,\vec j)$, $x$ de $-1$ à $6$, $y$ de $-4$ à $1$ (graduations sans quadrillage). Seule la courbe $C_g$ de $g(x)=-\frac1x$ sur $]0,+\infty[$ est tracée (branche sous l'axe des abscisses, tend vers $-\infty$ en $0^+$ et vers $0$ en $+\infty$).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I.1a | autre écriture, limite en $+\infty$ | valeur | propriétés de ln | $0$ : asymptote $y=0$ en $+\infty$ (non vérifié) | lignes existantes (analyse) |
| I.1b | limite en $0^+$ | montrer-que | poser $t=\frac1x$ : $\ln(1+t)-t\to-\infty$ | donné ; asymptote $x=0$ | lignes existantes (analyse) |
| I.2a | $f'(x)$ | montrer-que | dériver et réduire au même dénominateur | donné | lignes existantes (analyse) |
| I.2b | variations | tableau de variation | $f'>0$ | croissante de $-\infty$ à $0$ (donc $f<0$) (non vérifié) | tableau de variation |
| I.3a | position $C_f$ / $C_g$ | justification/raisonnement | $f(x)-g(x)=\ln(1+\frac1x)>0$ | $C_f$ au-dessus de $C_g$ (non vérifié) | lignes existantes (analyse) |
| I.3b | tracer $C_f$ | tracé de courbe | asymptotes, variations, position | — | tracé (sur annexe) |
| I.4a | calcul d'intégrale | montrer-que | primitive de $\ln$ : $t\ln t-t$, ou dérivée du membre de droite | donné | nouvelle ligne : intégrales |
| I.4b | aire entre $x=1$ et $x=2$ | valeur | aire $=\int_1^2(f-g)$, utiliser 4a avec $x=2$ | $3\ln3-4\ln2\approx0{,}523$ u.a. (non vérifié) | nouvelle ligne : intégrales |
| II.1a | $A_n$ en intégrale | montrer-que | $f-g=\ln(1+\frac1t)>0$ | donné | nouvelle ligne : intégrales |
| II.1b | encadrement de $A_n$ | montrer-que | $t\mapsto\ln(1+\frac1t)$ décroissante sur $[n,n+1]$ | donné | nouvelle ligne : intégrales |
| II.1c | $\lim A_n$ | valeur | gendarmes | $0$ (non vérifié) | lignes existantes (analyse) |
| II.2a | $\lim n\ln(1+\frac1n)$ | montrer-que | limite usuelle $\frac{\ln(1+h)}{h}\to1$ | donné | lignes existantes (analyse) |
| II.2b | $\lim nA_n$ | valeur | gendarmes avec $\frac{n}{n+1}(n+1)\ln(1+\frac1{n+1})$ | $1$ (non vérifié) | lignes existantes (analyse) |
| II.3a | $S_n$ en intégrale | montrer-que | relation de Chasles | donné | nouvelle ligne : intégrales |
| II.3b | forme fermée de $S_n$ | montrer-que | 4a avec $x=n$, puis $(n+1)\ln(n+1)-n\ln n=n\ln(1+\frac1n)+\ln(n+1)$ | donné | preuve rédigée |
| II.3c | $\lim\frac{S_n}{\ln n}$ | valeur | $\frac{\ln(n+1)}{\ln n}\to1$, autres termes bornés | $1$ (non vérifié) | lignes existantes (analyse) |

### Notes
- Moyen. Question la plus dure : II.2b (minorant à réécrire pour faire apparaître $(n+1)\ln(1+\frac{1}{n+1})$) ou II.3b (manipulation de logarithmes).
- I.3a donne le signe de $f-g$ utilisé pour toutes les aires ; I.4a sert à I.4b et II.3b ; II.1b → II.1c, II.2b ; II.2a → II.2b, II.3c.
- Schéma classique : « étude d'une fonction ln, aire entre deux courbes, puis suite d'aires encadrée et somme télescopique par Chasles ».

## Remarques sur le sujet
- Équilibre : 6 pts géométrie (antidéplacement + similitude indirecte), 4 pts proba, 3 pts arithmétique, 7 pts analyse (ln + intégrales + suites). Pas de complexes.
- Sujet long pour un contrôle (5 pages) ; l'exercice 1 contient un lieu géométrique et un point fixe, rares en session de contrôle.
- Les deux figures de l'annexe sont à rendre (construction de $\Omega$, $\Delta$ ; tracé de $C_f$).
- Pour l'app : l'exercice 2 (proba) et la partie I de l'exercice 4 (limites, dérivée, tableau, position) sont jouables avec les lignes existantes ; l'exercice 2 demande en plus une ligne « somme / dérivée d'une somme géométrique ».
- L'exercice 3 est court et très guidé : bon premier exercice pour une future ligne « arithmétique ».
