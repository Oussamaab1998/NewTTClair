# Bac Maths 2025 · session principale

- Source : `~/Downloads/math-25-p.pdf` (6 pages, scan). Annexe à rendre : pages 5/6 et 6/6 — figure 1 (losange $ABCD$, triangle $AOE$, exercice 1), figure 2 (cercle $\Gamma$ sur quadrillage, exercice 2), figure 3 (tangente $T$ et droite $x=e$ sur quadrillage, exercice 4).
- Durée 4h, coefficient 4 (as printed).
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5 | 4s-m.similitudes | 4s-m.isometries-du-plan | Losange avec angle $\frac{\pi}{3}$ : similitude directe de centre $O$, angle $\frac{\pi}{2}$, rapport $\sqrt3$, puis similitude indirecte $g=S_{(AF)}\circ f$, son centre et son axe. | annexe figure 1 (construire $\Omega$) |
| 2 | 4.5 | 4s-m.nombres-complexes | 4s-m.deplacements | Équation du 2nd degré, points sur un cercle, rotation $z'=e^{i\pi/3}z-i\sqrt3$ de centre $B$, puis $FA+FB+FC=EC$. | annexe figure 2 (construire $B$, $C$, $E$, $F'$) |
| 3 | 4.5 | 4s-m.divisibilite | 4s-m.identite-de-bezout | $5u-29v=16$, système de congruences, cubes modulo 5 et 29 (petit théorème de Fermat), $x^3\equiv3\pmod{145}$. | aucune |
| 4 | 6 | 4s-m.fonction-logarithme | 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.integrales, 4s-m.suites-reelles | Étude de $f(x)=\frac{\ln x}{1-\ln x}$ prolongée en 0, point d'inflexion, tracé ; suite d'intégrales $U_n=\int_1^{\sqrt e}(f(x))^n dx$ de limite 0. | annexe figure 3 (construire $I$, tracer $\zeta$) |

## Exercice 1 (5 points) · 4s-m.similitudes

### Énoncé
Dans **la figure 1** de l'annexe jointe, $ABCD$ est un losange de centre $O$ tel que $(\widehat{\overrightarrow{DA},\overrightarrow{DB}})\equiv\frac{\pi}{3}\,[2\pi]$, $AOE$ est un triangle rectangle et isocèle en $A$ de sens direct et $I$ est le point d'intersection de $(AD)$ et $(OE)$.

Soit $f$ la similitude directe qui transforme $B$ en $C$ et $D$ en $A$.

1. a) Montrer que $f(O)=O$.
   b) Montrer qu'une mesure de l'angle de $f$ est $\frac{\pi}{2}$ et que son rapport est égal à $\sqrt3$.
2. On pose $F=f(A)$.
   a) Justifier que $f\circ f$ est une homothétie dont on déterminera le centre et le rapport.
   b) Montrer que $F$ est le symétrique de $D$ par rapport à $B$.

On pose $g=S_{(AF)}\circ f$.

3. a) Montrer que $g$ est une similitude indirecte et déterminer son rapport.
On note $\Omega$ le centre de $g$.
   b) Déterminer $g(D)$ et $g(A)$.
   c) En déduire que $\Omega$ est le symétrique de $B$ par rapport à $D$. Construire alors $\Omega$.
4. a) Montrer que la droite $(OI)$ porte la bissectrice intérieure de l'angle $(\widehat{\overrightarrow{O\Omega},\overrightarrow{OA}})$.
   b) Vérifier que le triangle $D\Omega A$ est isocèle en $D$ et déduire que $(AI)$ porte la bissectrice intérieure de l'angle $(\widehat{\overrightarrow{AO},\overrightarrow{A\Omega}})$.
   c) En déduire que $(\Omega I)$ est l'axe de $g$.
5. La droite $(\Omega I)$ coupe $(AF)$ en $J$.
   a) Montrer que $g(I)=J$. Déduire $f(I)$.
   b) Montrer que les points $O$, $I$, $A$ et $J$ appartiennent à un même cercle.

> Figure 1 (annexe, page 5/6) : losange $ABCD$ avec $A$ en bas, $B$ à droite, $C$ en haut à droite, $D$ en haut à gauche ; $[AD]$ est vertical. Les diagonales $[AC]$ et $[BD]$ se coupent en $O$. L'angle $\frac{\pi}{3}$ est marqué en $D$ entre $[DA]$ et $[DB]$. Le triangle $AOE$ est rectangle isocèle en $A$ (angle droit marqué), $E$ à gauche, nettement hors du losange. La droite $(EO)$ coupe $[AD]$ en $I$ (point marqué).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $f(O)=O$ | montrer-que | $O$ milieu de $[BD]$, image = milieu de $[CA]$ | donné | nouvelle ligne : similitudes |
| 1b | angle $\frac{\pi}{2}$ et rapport $\sqrt3$ | montrer-que | angle $(\overrightarrow{BD},\overrightarrow{CA})$, rapport $\frac{CA}{BD}$ ; $ABD$ équilatéral | donné | nouvelle ligne : similitudes |
| 2a | $f\circ f$ | valeur | composée : angle $\pi$, rapport 3, centre $O$ | homothétie $h(O,-3)$ (non vérifié) | nouvelle ligne : similitudes |
| 2b | $F$ symétrique de $D$ par rapport à $B$ | montrer-que | $F=f(f(D))=h(O,-3)(D)$ | donné | preuve rédigée |
| 3a | $g$ indirecte, rapport | valeur | composée d'une symétrie axiale et d'une similitude directe | rapport $\sqrt3$ (non vérifié) | nouvelle ligne : similitudes |
| 3b | $g(D)$, $g(A)$ | valeur | $A$ et $F$ sont sur $(AF)$ | $g(D)=A$, $g(A)=F$ (non vérifié) | nouvelle ligne : similitudes |
| 3c | $\Omega$ et sa construction | construction (figure) | $g\circ g=h(\Omega,3)$ et $g\circ g(D)=F$ donc $\overrightarrow{\Omega F}=3\overrightarrow{\Omega D}$ | $\Omega=S_D(B)$ (donné) | construction sur annexe |
| 4a | $(OI)$ bissectrice | montrer-que | $(OE)$ fait $\frac{\pi}{4}$ avec $(OA)$ et $(O\Omega)=(BD)\perp(OA)$ | donné | preuve rédigée |
| 4b | $D\Omega A$ isocèle, $(AI)$ bissectrice | montrer-que | $D\Omega=DB=DA$ ; angle extérieur | donné | preuve rédigée |
| 4c | axe de $g$ | justification/raisonnement | $I$ centre du cercle inscrit de $AO\Omega$, donc $(\Omega I)$ bissectrice de $(\widehat{\overrightarrow{\Omega D},\overrightarrow{\Omega A}})$ ; or $g(D)=A$ et l'axe d'une similitude indirecte est la bissectrice de $(\widehat{\overrightarrow{\Omega M},\overrightarrow{\Omega g(M)}})$ | axe $(\Omega I)$ (donné) | preuve rédigée |
| 5a | $g(I)=J$, $f(I)$ | valeur | $I$ sur l'axe donc $g(I)$ sur l'axe ; $I\in(AD)$ donc $g(I)\in(AF)$ ; puis $f=S_{(AF)}\circ g$ | $g(I)=J$, $f(I)=J$ (non vérifié) | preuve rédigée |
| 5b | $O,I,A,J$ cocycliques | montrer-que | $f(I)=J$ donne $(\overrightarrow{OI},\overrightarrow{OJ})=\frac{\pi}{2}$ ; et $(AI)\perp(AJ)$ | donné | preuve rédigée |

### Notes
- Difficile (beaucoup d'enchaînements d'angles). Question la plus dure : 4c (relier les deux bissectrices de 4a et 4b au centre du cercle inscrit du triangle $AO\Omega$ et en déduire l'axe).
- 1b → 2a → 2b ($F$) → 3b → 3c ($\Omega$) ; 4a + 4b → 4c → 5a → 5b.
- Schéma classique : « similitude directe définie par deux couples de points, $f\circ f$ homothétie, puis similitude indirecte $S\circ f$ : centre via $g\circ g$, axe via une bissectrice ».
- 3b est rapide si l'élève voit que $A$ et $F$ sont fixes par $S_{(AF)}$ : $g(D)=S_{(AF)}(A)=A$ et $g(A)=S_{(AF)}(F)=F$.
- Vérifié en coordonnées ($A=0$, $D=2i$, $B=\sqrt3+i$) : $f(O)=O$, angle $\frac{\pi}{2}$, rapport $\sqrt3$, $F=S_B(D)$, $g(\Omega)=\Omega$, $g(I)=J=f(I)$, $O,I,A,J$ cocycliques.

## Exercice 2 (4.5 points) · 4s-m.nombres-complexes

### Énoncé
On considère dans $\mathbb C$ l'équation $(E)$ : $2z^2-(7+i\sqrt3)z+9+i\sqrt3=0$.

1. a) Vérifier que $(1+3i\sqrt3)^2=-26+6i\sqrt3$.
   b) Résoudre dans $\mathbb C$ l'équation $(E)$.

Le plan complexe est rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$.

On a tracé dans **la figure 2** de l'annexe jointe le cercle $\Gamma$ de centre $O$ et de rayon $\sqrt3$.

On considère les points $A$, $B$ et $C$ d'affixes respectives $z_A=-1$, $z_B=\frac32-i\frac{\sqrt3}{2}$ et $z_C=2+i\sqrt3$.

2. a) Justifier que $B\in\Gamma$.
   b) Construire les points $B$ et $C$.
3. On donne les points $E$ et $K$ d'affixes respectives $z_E=-\frac12-\frac{3i\sqrt3}{2}$ et $z_K=4$.
   a) Montrer que $\frac{z_E-z_C}{z_A-z_K}=\frac12+i\frac{\sqrt3}{2}$.
   b) Montrer qu'il existe un unique déplacement $\varphi$ tel que $\varphi(K)=C$ et $\varphi(A)=E$.
   c) Montrer que $\varphi$ est une rotation d'angle $\frac{\pi}{3}$.
4. a) Montrer que l'expression complexe de $\varphi$ est $z'=e^{i\frac{\pi}{3}}z-i\sqrt3$.
   b) Montrer que $B$ est le centre de $\varphi$.
   c) Construire le point $E$.
5. Soit $F$ le point d'affixe $z_F=1$.
   a) Vérifier que $\overrightarrow{EF}=\frac35\overrightarrow{EC}$.
On pose $F'=\varphi(F)$.
   b) Montrer que $F'\in[EC]$ et construire $F'$.
   c) Montrer que $F'E=FA$ et $FF'=FB$.
   d) Vérifier que $\overrightarrow{AF}=\frac25\overrightarrow{AK}$ et en déduire que $\overrightarrow{EF'}=\frac25\overrightarrow{EC}$.
   e) Montrer que $FA+FB+FC=EC$.

> Figure 2 (annexe, page 5/6) : repère $(O,\vec u,\vec v)$ sur quadrillage en pointillés, $x$ de $-2$ à $4$, $y$ de $-3$ à $2$, unité un carreau. Seul le cercle $\Gamma$ de centre $O$ et de rayon $\sqrt3$ est tracé.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | carré de $1+3i\sqrt3$ | valeur | développement | donné | nouvelle ligne : complexes |
| 1b | solutions de $(E)$ | ensemble/équation | discriminant $\Delta=-26+6i\sqrt3$, racine carrée de 1a | $z_C=2+i\sqrt3$ et $z_B=\frac32-i\frac{\sqrt3}{2}$ (non vérifié) | nouvelle ligne : complexes |
| 2a | $B\in\Gamma$ | montrer-que | $\lvert z_B\rvert^2=\frac94+\frac34=3$ | donné | nouvelle ligne : complexes |
| 2b | placer $B$ et $C$ | construction (figure) | $B$ : intersection de $\Gamma$ et $x=\frac32$ ; $C$ : ordonnée $\sqrt3$ lue sur $\Gamma$ | — | construction sur annexe |
| 3a | quotient | montrer-que | calcul : $z_E-z_C=-\frac52-\frac{5i\sqrt3}{2}$, $z_A-z_K=-5$ | donné | nouvelle ligne : complexes |
| 3b | existence/unicité de $\varphi$ | justification/raisonnement | module du quotient = 1 donc $EC=AK$ | donné | nouvelle ligne : déplacements |
| 3c | rotation d'angle $\frac{\pi}{3}$ | montrer-que | argument du quotient | donné | nouvelle ligne : déplacements |
| 4a | expression complexe | montrer-que | $z'=e^{i\pi/3}z+b$ avec $\varphi(K)=C$ | donné | nouvelle ligne : complexes |
| 4b | centre $B$ | montrer-que | point fixe ou vérifier $\varphi(z_B)=z_B$ | donné | nouvelle ligne : complexes |
| 4c | construire $E$ | construction (figure) | $E=\varphi(A)$ : triangle $BAE$ équilatéral direct | — | construction sur annexe |
| 5a | $\overrightarrow{EF}=\frac35\overrightarrow{EC}$ | montrer-que | affixes : $\frac32+\frac{3i\sqrt3}{2}$ et $\frac52+\frac{5i\sqrt3}{2}$ | donné | nouvelle ligne : complexes |
| 5b | $F'\in[EC]$, construire $F'$ | construction (figure) | $z_{F'}=\frac12-i\frac{\sqrt3}{2}$, $\overrightarrow{EF'}=\frac25\overrightarrow{EC}$ | $F'\left(\frac12-i\frac{\sqrt3}{2}\right)$ (non vérifié) | construction sur annexe |
| 5c | $F'E=FA$, $FF'=FB$ | montrer-que | $\varphi$ conserve les distances ($\varphi(A)=E$) ; $BFF'$ équilatéral | $F'E=FA=2$, $FF'=FB=1$ (non vérifié) | preuve rédigée |
| 5d | $\overrightarrow{AF}=\frac25\overrightarrow{AK}$, puis $\overrightarrow{EF'}$ | montrer-que | image par $\varphi$ d'une relation vectorielle | donné | preuve rédigée |
| 5e | $FA+FB+FC=EC$ | montrer-que | $EC=EF'+F'F+FC$ car $E,F',F,C$ alignés dans cet ordre, puis 5c | donné ($2+1+2=5$, non vérifié) | preuve rédigée |

### Notes
- Moyen. Question la plus dure : 5e (voir que $E$, $F'$, $F$, $C$ sont alignés dans cet ordre et remplacer chaque morceau ; c'est le point de Fermat du triangle $ABC$, non dit dans l'énoncé).
- 1b donne $B$ et $C$ ; 3a sert à 3b, 3c, 4a ; 4a sert à 4b, 5b ; 5a, 5b, 5c, 5d servent à 5e.
- Schéma classique : « équation du 2nd degré, points du plan complexe, rotation donnée par son écriture complexe, puis une égalité de longueurs ».
- Vérifié par calcul : solutions de $(E)$, centre $B$, $z_{F'}$, et les longueurs $FA=2$, $FB=1$, $FC=2$, $EC=5$.

## Exercice 3 (4.5 points) · 4s-m.divisibilite

### Énoncé
**I)** On considère dans $\mathbb Z\times\mathbb Z$ l'équation $(E_1)$ : $5u-29v=16$.
1. a) Vérifier que le couple $(9,1)$ est une solution de $(E_1)$.
   b) Résoudre dans $\mathbb Z\times\mathbb Z$ l'équation $(E_1)$.
2. Soit dans $\mathbb Z$ le système $(S)$ : $\begin{cases}x\equiv 2\pmod 5\\ x\equiv 18\pmod{29}\end{cases}$.
Montrer que $x$ est solution de $(S)$ si, et seulement si $x\in\{47+145k\ ;\ k\in\mathbb Z\}$.

**II)**
1. a) Recopier et compléter le tableau suivant :

| Reste modulo 5 de $x$ | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Reste modulo 5 de $x^3$ | | | | | |

   b) Résoudre dans $\mathbb Z$ l'équation $x^3\equiv 3\pmod 5$.

Soit dans $\mathbb Z$ l'équation $(E_2)$ : $x^3\equiv 3\pmod{29}$.

2. a) Justifier que $3^{28}\equiv 1\pmod{29}$.
   b) Montrer que $3^{19}$ est une solution de $(E_2)$.
   c) Vérifier que $3^6\equiv 4\pmod{29}$ et en déduire que $3^{19}\equiv 18\pmod{29}$.
   d) Justifier que $18$ est un inverse de $3^9$ modulo $29$.
3. Soit $x$ une solution de $(E_2)$.
   a) Montrer que $x$ et $29$ sont premiers entre eux.
   b) Montrer que $3^9x\equiv 1\pmod{29}$.
4. Montrer que $x$ est solution de $(E_2)$ si, et seulement si $x\equiv 18\pmod{29}$.

**III)** Soit $x\in\mathbb Z$.
1. a) Montrer que $x^3-3\equiv 0\pmod{145}$ équivaut à $\begin{cases}x^3\equiv 3\pmod 5\\ x^3\equiv 3\pmod{29}\end{cases}$.
   b) Montrer alors que $x^3\equiv 3\pmod{145}$ équivaut à $\begin{cases}x\equiv 2\pmod 5\\ x\equiv 18\pmod{29}\end{cases}$.
2. Déterminer le plus petit entier $a>0$ tel que $a^3\equiv 3\pmod{145}$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I.1a | $(9,1)$ solution | valeur | calcul $45-29=16$ | donné | nouvelle ligne : arithmétique |
| I.1b | solutions de $(E_1)$ | ensemble/équation | soustraction + lemme de Gauss | $(u,v)=(9+29k,\ 1+5k)$ (non vérifié) | nouvelle ligne : arithmétique (Bézout/Gauss) |
| I.2 | solutions de $(S)$ | ensemble/équation | $x=2+5u=18+29v$ donne $(E_1)$ | $x=47+145k$ (donné) | nouvelle ligne : congruences |
| II.1a | cubes modulo 5 | valeur | calcul des restes | $0,1,3,2,4$ (non vérifié) | nouvelle ligne : congruences (tableau) |
| II.1b | $x^3\equiv3\ [5]$ | ensemble/équation | lecture du tableau | $x\equiv 2\pmod 5$ (non vérifié) | nouvelle ligne : congruences |
| II.2a | $3^{28}\equiv1\ [29]$ | justification/raisonnement | petit théorème de Fermat (29 premier, ne divise pas 3) | donné | nouvelle ligne : congruences |
| II.2b | $3^{19}$ solution | montrer-que | $(3^{19})^3=3^{57}=3^{56}\cdot3$ | donné | nouvelle ligne : congruences |
| II.2c | $3^6\equiv4$, $3^{19}\equiv18$ | valeur | $729=25\cdot29+4$ ; $3^{19}=(3^6)^3\cdot3\equiv 64\cdot3=192$ | $18$ (donné) | nouvelle ligne : congruences |
| II.2d | 18 inverse de $3^9$ | justification/raisonnement | $3^9\cdot3^{19}=3^{28}\equiv1$ | donné | nouvelle ligne : congruences |
| II.3a | $x\wedge29=1$ | justification/raisonnement | si $29\mid x$ alors $29\mid 3$ | donné | preuve rédigée |
| II.3b | $3^9x\equiv1$ | montrer-que | $x^{27}\equiv3^9$ et $x^{28}\equiv1$ (Fermat) | donné | preuve rédigée |
| II.4 | $(E_2)\iff x\equiv18$ | justification/raisonnement | multiplier 3b par 18 ; réciproque par 2b, 2c | donné | preuve rédigée |
| III.1a | équivalence mod 145 | montrer-que | $145=5\times29$, 5 et 29 premiers entre eux | donné | preuve rédigée |
| III.1b | équivalence avec $(S)$ | montrer-que | II.1b et II.4 | donné | preuve rédigée |
| III.2 | plus petit $a>0$ | valeur | I.2 : $a\equiv 47\pmod{145}$ | $a=47$ (non vérifié ; calcul : $47^3\equiv3\pmod{145}$) | nouvelle ligne : congruences |

### Notes
- Moyen. Question la plus dure : II.3b (manipuler les puissances avec Fermat pour obtenir $x^{27}\equiv 3^9$).
- I.2 et II.4 + II.1b se rejoignent en III.1b puis III.2.
- Schéma classique : « équation diophantienne → système de congruences (restes chinois), puis petit théorème de Fermat pour une équation $x^k\equiv a\pmod p$ ».

## Exercice 4 (6 points) · 4s-m.fonction-logarithme

### Énoncé
Soit $f$ la fonction définie sur $[0,e[$ par $\begin{cases} f(x)=\frac{\ln x}{1-\ln x} & \text{si } 0<x<e,\\ f(0)=-1.\end{cases}$

**I)** On désigne par $\zeta$ la courbe représentative de $f$ dans un repère orthonormé $(O,\vec i,\vec j)$.
1. Calculer $\lim_{x\to e^-} f(x)$ et interpréter graphiquement le résultat.
2. a) Montrer que $f$ est continue à droite en $0$.
   b) Montrer que $\lim_{x\to0^+}\frac{f(x)+1}{x}=+\infty$ et interpréter graphiquement le résultat.
3. a) Montrer que pour tout $x\in\,]0,e[$, $f'(x)=\frac{1}{x(1-\ln x)^2}$.
   b) Dresser le tableau de variation de $f$.
4. Soit $I$ le point de $\zeta$ d'abscisse $\frac1e$.
On donne ci-contre le tableau de variation de $f'$.
   a) Justifier que $I$ est un point d'inflexion de la courbe $\zeta$.
   b) Montrer qu'une équation de la tangente $T$ à la courbe $\zeta$ au point $I$ est $y=\frac e4x-\frac34$.
   c) Etudier la position relative de $\zeta$ et $T$.

> Tableau donné (à droite des questions 4) : ligne $x$ : $0$, $\frac1e$, $e$ (doubles barres en $0$ et en $e$). Ligne $f''(x)$ : $-$ sur $]0,\frac1e[$, $0$ en $\frac1e$, $+$ sur $]\frac1e,e[$. Ligne $f'$ : $+\infty$ (à droite de 0) décroît jusqu'à $\frac e4$ en $\frac1e$, puis croît vers $+\infty$ (à gauche de $e$).

Dans **la figure 3** de l'annexe jointe, on a tracé la tangente $T$ et la droite d'équation $x=e$.

5. a) Construire le point $I$.
   b) Tracer la courbe $\zeta$. (On précisera le point d'intersection de $\zeta$ et l'axe des abscisses).

**II)** Soit la suite $U$ définie sur $\mathbb N$ par $U_0=\sqrt e-1$ et $U_n=\int_1^{\sqrt e}(f(x))^n\,dx$, pour tout $n\ge1$.
1. Montrer que la suite $U$ est décroissante et en déduire qu'elle est convergente.
2. a) A l'aide d'une intégration par parties, montrer que pour tout $n\in\mathbb N^*$
$\int_1^{\sqrt e} x f'(x)(f(x))^n\,dx=\frac{\sqrt e}{n+1}-\frac{1}{n+1}U_{n+1}$.
   b) Vérifier que pour tout $x\in\,]0,e[$, $[1+f(x)]^2=xf'(x)$.
   c) En déduire que pour tout $n\in\mathbb N^*$, $U_{n+2}+2U_{n+1}+U_n=\frac{\sqrt e}{n+1}-\frac{1}{n+1}U_{n+1}$.
   d) On désigne par $\ell$ la limite de la suite $U$. Montrer que $\ell=0$.

> Figure 3 (annexe, page 6/6, « Ne rien écrire ici » en haut de page) : repère $(O,\vec i,\vec j)$ sur quadrillage en pointillés, $x$ de $-1$ à $3$, $y$ de $-1$ à $3$. Sont tracées la droite $T$ (passe près de $(0;-0{,}75)$ et coupe l'axe des abscisses vers $x\approx1{,}1$) et la droite verticale $x=e$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I.1 | limite en $e^-$ | valeur | $1-\ln x\to0^+$, $\ln x\to1$ | $+\infty$, asymptote $x=e$ (non vérifié) | lignes existantes (analyse) |
| I.2a | continuité à droite en 0 | montrer-que | diviser par $\ln x$ : $f(x)=\frac{1}{\frac{1}{\ln x}-1}\to-1$ | donné | lignes existantes (analyse) |
| I.2b | limite du taux en $0^+$ | valeur | $\frac{f(x)+1}{x}=\frac{1}{x(1-\ln x)}$, $x\ln x\to0$ | $+\infty$ : demi-tangente verticale en $(0,-1)$ (donné) | lignes existantes (analyse) |
| I.3a | $f'(x)$ | montrer-que | dérivée d'un quotient | donné | lignes existantes (analyse) |
| I.3b | variations | tableau de variation | $f'>0$ | croissante de $-1$ à $+\infty$ (non vérifié) | tableau de variation |
| I.4a | point d'inflexion | justification/raisonnement | $f''$ s'annule en changeant de signe en $\frac1e$ (lu sur le tableau) | donné | nouvelle ligne : convexité / inflexion |
| I.4b | tangente en $I$ | montrer-que | $f(\frac1e)=-\frac12$, $f'(\frac1e)=\frac e4$ | donné | lignes existantes (analyse) |
| I.4c | position $\zeta$ / $T$ | justification/raisonnement | concavité : $f''<0$ avant $\frac1e$, $>0$ après | $\zeta$ sous $T$ sur $[0,\frac1e]$, au-dessus sur $[\frac1e,e[$ (non vérifié) | nouvelle ligne : convexité |
| I.5a | construire $I$ | construction (figure) | $I$ sur $T$ d'abscisse $\frac1e$, ordonnée $-\frac12$ | — | construction sur annexe |
| I.5b | tracer $\zeta$ | tracé de courbe | point $(0,-1)$ avec demi-tangente verticale, coupe l'axe en $(1,0)$, asymptote $x=e$ | intersection $(1,0)$ (non vérifié) | tracé |
| II.1 | $U$ décroissante, convergente | montrer-que | sur $[1,\sqrt e]$, $0\le f\le1$ donc $f^{n+1}\le f^n$ ; minorée par 0 | donné | nouvelle ligne : suites d'intégrales |
| II.2a | IPP | montrer-que | $u=x$, $v'=f'f^n$, $f(\sqrt e)=1$, $f(1)=0$ | donné | nouvelle ligne : intégrales (IPP) |
| II.2b | $(1+f)^2=xf'$ | montrer-que | $1+f=\frac{1}{1-\ln x}$ | donné | preuve rédigée |
| II.2c | relation de récurrence | montrer-que | développer $(1+f)^2f^n$ et intégrer, linéarité | donné | nouvelle ligne : intégrales |
| II.2d | $\ell=0$ | valeur | passer à la limite : $4\ell=0$ | $0$ (donné) | lignes existantes (analyse) |

### Notes
- Moyen. Question la plus dure : II.2c (reconnaître que le membre de gauche est $\int(1+f)^2f^n$ via 2b et 2a).
- I.3a sert à I.4b et II.2b ; I.4 sert à I.5 ; II.2a + II.2b → II.2c → II.2d (avec II.1 pour l'existence de $\ell$).
- Schéma classique : « fonction ln prolongée par continuité en 0, point d'inflexion, puis suite définie par une intégrale de $f^n$ ».
- Particularité : le tableau de variation de $f'$ est donné (on ne demande pas de calculer $f''$).

## Remarques sur le sujet
- Équilibre : 5 pts similitudes, 4.5 pts complexes + rotation, 4.5 pts arithmétique, 6 pts analyse (ln + intégrales). Pas de probabilités cette année.
- Trois figures en annexe à rendre : beaucoup de constructions (Ω, $B$, $C$, $E$, $F'$, $I$, courbe). Une version app doit proposer un vrai outil de construction ou des choix de points.
- L'exercice 1 est long et très « angles » (bissectrices, cercle inscrit implicite) : c'est le plus dur du sujet.
- L'exercice 3 suit pas à pas le théorème des restes chinois et le petit théorème de Fermat : bon candidat pour une future ligne « congruences » guidée.
- Pour l'app aujourd'hui : seule la partie I de l'exercice 4 (limites, dérivée, tableau, tangente) est jouable avec les lignes existantes.
