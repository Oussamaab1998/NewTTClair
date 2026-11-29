# Bac Maths 2018 · session de contrôle

- Source : `~/Downloads/math-18-c.pdf` (7 pages, scan). Annexe à rendre : pages 5/7, 6/7 et 7/7 (p. 5 : Figure 1, triangle équilatéral ABC, cercle $\mathscr{C}_1$, rectangle AICD, pour l'exercice 1 ; p. 6 : Figure 2, courbes de $\ln$ et $x\mapsto\frac1x$, pour l'exercice 3 ; p. 7 : Figure 3, cercle $\Gamma$, ellipse $\mathcal{E}$, point M, pour l'exercice 4).
- Durée 4h, coefficient 4 (as printed).
- Correction : `~/Downloads/correction-math-18-c.pdf` (7 pages). **Attention : ce fichier n'est pas une correction.** La page 1 porte bien « Session de contrôle 2018, Section Mathématiques », mais les 7 pages sont une copie dactylographiée de l'énoncé (mêmes exercices, mêmes figures), sans aucune solution. Les réponses ci-dessous sont donc calculées par l'agent et marquées « non vérifié ».
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5 | 4s-m.similitudes | 4s-m.deplacements, 4s-m.isometries-du-plan | Rotation, symétrie glissante, homothétie, puis similitude indirecte $\varphi=g\circ h\circ f$ et son centre | Figure 1 (annexe p. 5), constructions de E, $\Omega$, N |
| 2 | 3 | 4s-m.probabilites | 4s-m.derivabilite | Pièce tirée dans une urne (4 équilibrées, 2 truquées), $n$ lancers, loi de $X_n$, espérance maximale lue sur un graphique | Figure dans l'énoncé (courbes $(C)$, $(C')$, droite $(T)$) |
| 3 | 7 | 4s-m.fonction-logarithme | 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.integrales, 4s-m.fonctions-reciproques, 4s-m.suites-reelles | Fonction auxiliaire $g$, étude de $f(x)=\frac1{1+x\ln x}$, fonction intégrale $F$, puis suite $\alpha_n$ définie par $h(\alpha_n)=n$ | Figure 2 (annexe p. 6), construction de points + tracé de $(C_f)$ |
| 4 | 5 | 4s-m.nombres-complexes | 4s-m.coniques | Équation du 2nd degré, $z'=\frac{z+i}{z-i}$ avec $M$ sur un cercle, milieu tourné de $\frac\pi4$ qui décrit une ellipse | Figure 3 (annexe p. 7), construction de M' et Q |

## Exercice 1 (5 points) · 4s-m.similitudes, 4s-m.deplacements, 4s-m.isometries-du-plan

### Énoncé
Le plan est orienté. Dans la **Figure 1** de l'**annexe** jointe,
- $ABC$ est un triangle équilatéral direct tel que $(\widehat{\overrightarrow{AB},\overrightarrow{AC}})\equiv\frac{\pi}{3}\,[2\pi]$ ;
- $\mathscr{C}_1$ est le cercle circonscrit au triangle $ABC$ et $O$ son centre ;
- $I$ est le milieu du segment $[BC]$ ;
- $AICD$ est un rectangle direct.

1) Soit $f$ le déplacement tel que $f(A)=C$ et $f(B)=A$.
Montrer que $f$ est une rotation dont on précisera son centre et une mesure de son angle.

2) Soit $g$ l'antidéplacement tel que $g(A)=C$ et $g(B)=A$.
a) Justifier que $g$ est une symétrie glissante.
b) Montrer que $g=t_{\overrightarrow{BI}}\circ S_\Delta$, où $\Delta$ est la médiatrice du segment $[AI]$.

3) Soit $h$ l'homothétie de centre $A$ et telle que $h(O)=I$. On pose $\varphi=g\circ h\circ f$.
a) Montrer que $\varphi$ est une similitude indirecte de rapport $\frac32$.
b) Montrer que $\varphi(B)=C$ et $\varphi(O)=D$.

4) Soit $E=\varphi(C)$.
a) Montrer que le triangle $DCE$ est isocèle en $D$.
b) Justifier que $(\widehat{\overrightarrow{DC},\overrightarrow{DE}})\equiv-\frac{2\pi}{3}\,[2\pi]$.
c) Construire alors le point $E$.
d) Soit $\Omega$ le centre de $\varphi$.
Montrer que $\overrightarrow{\Omega B}=\frac45\overrightarrow{BE}$. Construire le point $\Omega$.

5) On pose $\mathscr{C}_2=\varphi(\mathscr{C}_1)$.
Le cercle $\mathscr{C}_2$ coupe le cercle $\mathscr{C}_1$ au point $C$ et en un autre point $M$. On pose $N=\varphi(M)$.
Montrer que les points $\Omega$, $B$ et $M$ sont alignés. Construire alors le point $N$.

> Figure 1 (annexe p. 5) : triangle équilatéral ABC, A en haut, B en bas à gauche, C en bas à droite, côté [BC] horizontal. Le cercle $\mathscr{C}_1$ passe par A, B, C ; son centre O est sur le segment [AI] (hauteur issue de A), I milieu de [BC]. Le rectangle AICD : D est en haut à droite, à la hauteur de A et à la verticale de C ([AD] horizontal, [DC] vertical).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Nature de $f$, centre, angle | justification/raisonnement | Angle $(\overrightarrow{AB},\overrightarrow{CA})\not\equiv0$ donc rotation ; centre équidistant de A, C et de B, A | $f=R(O,-\frac{2\pi}3)$ (non vérifié) | nouvelle ligne: déplacements |
| 2a | $g$ symétrie glissante | justification/raisonnement | Une symétrie axiale envoyant A sur C a pour axe la médiatrice de [AC], qui passe par B : elle fixerait B, or $g(B)=A$ | antidéplacement sans point fixe → symétrie glissante (non vérifié) | nouvelle ligne: isométries |
| 2b | Forme réduite $g=t_{\overrightarrow{BI}}\circ S_\Delta$ | montrer-que | Vérifier sur A et B : $S_\Delta(A)=I$, $I+\overrightarrow{BI}=C$ ; $S_\Delta(B)$ puis translation donne A ; $\overrightarrow{BI}$ dirige $\Delta$ | — | preuve rédigée |
| 3a | $\varphi$ similitude indirecte de rapport $\frac32$ | montrer-que | Rapport de $h$ : $\overrightarrow{AI}=\frac32\overrightarrow{AO}$ (centre de gravité) ; composée dépl. ∘ homot. ∘ antidépl. | rapport $\frac32$, indirecte | preuve rédigée |
| 3b | $\varphi(B)=C$, $\varphi(O)=D$ | montrer-que | Composer : $B\to A\to A\to C$ ; $O\to O\to I\to D$ (car $S_\Delta(I)=A$ puis $+\overrightarrow{BI}$) | — | preuve rédigée |
| 4a | $DCE$ isocèle en D | montrer-que | $DC=\frac32 OB$, $DE=\frac32 OC$, $OB=OC$ | — | preuve rédigée |
| 4b | $(\overrightarrow{DC},\overrightarrow{DE})\equiv-\frac{2\pi}3$ | montrer-que | Similitude indirecte renverse les angles : $-(\overrightarrow{OB},\overrightarrow{OC})$, angle au centre $=\frac{2\pi}3$ | — | preuve rédigée |
| 4c | Construire E | construction (figure) | E image de C par la rotation de centre D d'angle $-\frac{2\pi}3$ | — | construction sur annexe |
| 4d | $\overrightarrow{\Omega B}=\frac45\overrightarrow{BE}$ ; construire $\Omega$ | montrer-que + construction | $\varphi\circ\varphi=h(\Omega,\frac94)$ et $\varphi\circ\varphi(B)=E$ | relation donnée ; $\Omega$ sur (BE), du côté opposé à E (non vérifié) | construction sur annexe |
| 5 | $\Omega,B,M$ alignés ; construire N | justification/raisonnement + construction | Angles inscrits : $(\overrightarrow{MC},\overrightarrow{MB})$ dans $\mathscr{C}_1$ et $(\overrightarrow{MC},\overrightarrow{ME})$ dans $\mathscr{C}_2$ égaux mod $\pi$ → M, B, E alignés, et $\Omega\in(BE)$ ; N : $\varphi$ envoie la droite $(\Omega B)$ sur $(\Omega C)$, donc N = 2e point d'intersection de $(\Omega C)$ et $\mathscr{C}_2$ | alignement vérifié numériquement (non vérifié par corrigé) | construction sur annexe |

### Notes
- Moyen à difficile. La question la plus dure est la 5 (trouver l'argument d'angles inscrits et utiliser 4d pour relier $\Omega$ à la droite (BE)).
- Enchaînement : 1, 2, 3a donnent $\varphi$ ; 3b sert à 4a/4b ($D=\varphi(O)$, $C=\varphi(B)$) ; 4d utilise $\varphi(B)=C$, $\varphi(C)=E$ ; 5 utilise 4d (Ω sur (BE)) et 4b (angle au centre de $\mathscr{C}_2$, centre D).
- Pattern classique : « composée déplacement / homothétie / antidéplacement = similitude indirecte, centre via $\varphi\circ\varphi$ homothétie ».
- Repère de contrôle utilisé par l'agent : $I=0$, $B=-1$, $C=1$, $A=i\sqrt3$ ; on trouve $E=-\frac12+\frac{3\sqrt3}{2}i$, $\Omega=-\frac75-\frac{3\sqrt3}{5}i$, $M\approx(-0{,}714\,;\,1{,}485)$, $N\approx(2{,}714\,;\,1{,}485)$.

## Exercice 2 (3 points) · 4s-m.probabilites

### Énoncé
Une urne contient six pièces de monnaie :
- quatre pièces sont équilibrées ;
- les deux autres pièces sont truquées de façon que la probabilité d'obtenir « FACE » est égale à $\frac23$.

On tire, au hasard, une pièce de l'urne et on effectue $n$ lancers successifs de cette pièce, $n\ge1$.
On considère les événements suivants :
- $E$ : « la pièce tirée est équilibrée ».
- $F_n$ : « on obtient FACE pour les $n$ lancers ».

1) a) Déterminer $p(E)$, $p(F_1/E)$ et $p(F_1/\overline{E})$.
b) Montrer que $p(F_1)=\frac59$.

2) Montrer que $p(F_n)=\frac13\left(\left(\frac12\right)^{n-1}+\left(\frac23\right)^{n}\right)$.

3) Soit $X_n$ la variable aléatoire définie de la manière suivante : $\begin{cases}X_n=n & \text{si } F_n \text{ est réalisé ;}\\ X_n=0 & \text{sinon.}\end{cases}$
a) Donner la loi de probabilité de $X_n$.
b) Déterminer l'espérance mathématique de $X_n$.
c) Dans la figure ci-dessous,
- $(O,\vec i,\vec j)$ est un repère orthonormé du plan,
- $(C)$ est la courbe représentative de la fonction $f$ définie sur $[0,+\infty[$ par $f(x)=\frac x3\left(\left(\frac12\right)^{(x-1)}+\left(\frac23\right)^{x}\right)$,
- $(C')$ est la courbe représentative de la fonction dérivée $f'$ de $f$,
- la courbe $(C')$ coupe l'axe $(O,\vec i)$ en un seul point d'abscisse $x_0$,
- $(T)$ est la droite d'équation $y=f(x_0)$.

Exploiter le graphique pour déterminer l'entier naturel $n$ pour lequel l'espérance mathématique $E(X_n)$ est maximale.

> Figure (dans l'énoncé, p. 2) : axes gradués de 0 à 4 en abscisse. $(C)$ part de O, croît jusqu'au point d'abscisse $x_0$ (entre 1 et 2, plus près de 2) où elle touche la droite horizontale $(T)$, puis décroît lentement. $(C')$ part de $(0\,;1)$ environ, décroît, coupe l'axe des abscisses en $x_0$ puis reste légèrement négative. Pointillé vertical de $x_0$ jusqu'à $(T)$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $p(E)$, $p(F_1/E)$, $p(F_1/\overline E)$ | loi/probabilité | Équiprobabilité du tirage, lecture de l'énoncé | $\frac23$, $\frac12$, $\frac23$ (non vérifié) | lignes existantes (proba) |
| 1b | $p(F_1)=\frac59$ | montrer-que | Probabilités totales (arbre) | $\frac23\cdot\frac12+\frac13\cdot\frac23=\frac59$ | lignes existantes (proba), arbre |
| 2 | Formule de $p(F_n)$ | montrer-que | Probabilités totales, lancers indépendants : $\frac23(\frac12)^n+\frac13(\frac23)^n$ | — | lignes existantes (proba) |
| 3a | Loi de $X_n$ | loi/probabilité | Deux valeurs $0$ et $n$ | $p(X_n=n)=p(F_n)$, $p(X_n=0)=1-p(F_n)$ (non vérifié) | lignes existantes (proba) |
| 3b | $E(X_n)$ | valeur | $E=n\,p(F_n)$ | $E(X_n)=\frac n3\left((\frac12)^{n-1}+(\frac23)^n\right)=f(n)$ (non vérifié) | lignes existantes (proba) |
| 3c | $n$ qui maximise $E(X_n)$ | lecture graphique | $E(X_n)=f(n)$ ; $f$ croît sur $[0,x_0]$, décroît après, $1<x_0<2$ ; comparer $f(1)=\frac59$ et $f(2)=\frac{17}{27}$ | $n=2$ (non vérifié ; $x_0\approx1{,}778$) | lecture graphique + comparaison de deux valeurs (nouveau) |

### Notes
- Facile (1, 2, 3a, 3b) ; 3c moyen : il faut faire le lien $E(X_n)=f(n)$ et ne pas oublier de comparer $f(1)$ et $f(2)$.
- 1 → 2 (même arbre généralisé) → 3b → 3c.
- Pattern : « urne de pièces truquées + probabilités totales + espérance d'une variable à deux valeurs » ; original : maximisation via une fonction réelle et un graphique.

## Exercice 3 (7 points) · 4s-m.fonction-logarithme, 4s-m.integrales, 4s-m.fonctions-reciproques, 4s-m.suites-reelles

### Énoncé
1) Soit $g$ la fonction définie sur $]0,+\infty[$ par $g(x)=1-x+x\ln x$.
a) Etudier les variations de $g$.
b) En déduire que pour tout $x\in]0,+\infty[$, $1+x\ln x\ge x$.

2) Soit $f$ la fonction définie sur $[0,+\infty[$ par $\begin{cases}f(x)=\dfrac{1}{1+x\ln x} & \text{si } x>0,\\ f(0)=1.\end{cases}$
On note $(C_f)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.
a) Montrer que $f$ est continue à droite en $0$.
b) Montrer que $\lim\limits_{x\to0^+}\dfrac{f(x)-1}{x}=+\infty$. Interpréter graphiquement.
c) Calculer $\lim\limits_{x\to+\infty}f(x)$. Interpréter graphiquement.

3) a) Montrer pour tout $x\in]0,+\infty[$, $f'(x)=-\dfrac{1+\ln x}{(1+x\ln x)^2}$.
b) Dresser le tableau de variation de $f$.

4) Dans la **figure 2 de l'annexe** jointe, on a tracé dans un repère orthonormé $(O,\vec i,\vec j)$, les courbes $(C_1)$ et $(C_2)$ des fonctions définies sur $]0,+\infty[$ respectivement par $x\mapsto\ln x$ et $x\mapsto\frac1x$.
a) Construire le point $A$ de $(C_1)$ d'abscisse $\frac1e$ et le point $B$ de $(C_2)$ d'abscisse $1-\frac1e$.
En déduire une construction du point $C$ de $(C_f)$ d'abscisse $\frac1e$.
b) Déduire de la question 1) b) que pour tout $x\in]0,+\infty[$, $f(x)\le\frac1x$.
Déterminer alors la position relative de $(C_f)$ et $(C_2)$.
c) Tracer la courbe $(C_f)$.

5) On considère la fonction $F$ définie sur $[1,+\infty[$ par $F(x)=\displaystyle\int_1^x f(t)\,dt$.
a) Montrer que pour tout $t\in[1,+\infty[$, $\dfrac{1}{t+t\ln(t)}\le f(t)$.
b) Montrer alors que pour tout $x\in[1,+\infty[$, $\ln(1+\ln x)\le F(x)\le\ln x$.
c) Déterminer $\lim\limits_{x\to+\infty}F(x)$ et $\lim\limits_{x\to+\infty}\dfrac{F(x)}{x}$.

6) Soit $n$ un entier naturel non nul.
a) Montrer que la fonction $h:x\mapsto x-F(x)$ est une bijection de $[1,+\infty[$ sur $[1,+\infty[$.
b) En déduire que l'équation $h(x)=n$ admet dans $[1,+\infty[$ une seule solution $\alpha_n$.
c) Montrer que $\lim\limits_{n\to+\infty}\alpha_n=+\infty$.
d) Vérifier que $\dfrac{\alpha_n}{n}=\dfrac{1}{1-\dfrac{F(\alpha_n)}{\alpha_n}}$. Déterminer alors $\lim\limits_{n\to+\infty}\dfrac{\alpha_n}{n}$.

> Figure 2 (annexe p. 6) : repère orthonormé, unité ≈ 3,4 cm sur le scan ; $(C_1)$ courbe de $\ln$ (passe par $(1,0)$, descend vers $-\infty$ près de l'axe des ordonnées) ; $(C_2)$ hyperbole $\frac1x$ ; les deux se coupent vers $x\approx1{,}76$. Rien d'autre n'est tracé.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Variations de $g$ | tableau de variation | $g'(x)=\ln x$ | $g$ ↘ sur $]0,1]$, ↗ sur $[1,+\infty[$, min $g(1)=0$ ; $\lim_{0^+}g=1$, $\lim_{+\infty}g=+\infty$ (non vérifié) | lignes existantes (analyse), tableau de variation |
| 1b | $1+x\ln x\ge x$ | montrer-que | $g\ge0$ | — | lignes existantes (analyse) |
| 2a | Continuité à droite en 0 | justification/raisonnement | $\lim_{0^+}x\ln x=0$ | $\lim_{0^+}f=1=f(0)$ | lignes existantes (analyse) |
| 2b | Limite du taux en $0^+$ + interprétation | valeur + justification | $\frac{f(x)-1}{x}=\frac{-\ln x}{1+x\ln x}$ | $+\infty$ ; $f$ non dérivable à droite en 0, demi-tangente verticale au point $(0,1)$ (non vérifié) | lignes existantes (analyse) |
| 2c | $\lim_{+\infty}f$ + interprétation | valeur | $x\ln x\to+\infty$ | $0$ ; asymptote $y=0$ en $+\infty$ (non vérifié) | lignes existantes (analyse) |
| 3a | Formule de $f'$ | montrer-que | Dérivée de $\frac1u$, $(x\ln x)'=\ln x+1$ | — | lignes existantes (analyse) |
| 3b | Tableau de variation de $f$ | tableau de variation | Signe de $-(1+\ln x)$ | ↗ sur $[0,\frac1e]$, ↘ sur $[\frac1e,+\infty[$ ; max $f(\frac1e)=\frac{e}{e-1}$ ; $f(0)=1$, limite 0 (non vérifié) | tableau de variation |
| 4a | Construire A, B puis C | construction (figure) | $A(\frac1e,-1)$ : abscisse lue où $\ln=-1$ ; $1-\frac1e$ reporté ; $B(1-\frac1e,\frac{e}{e-1})$ ; C a l'abscisse de A et l'ordonnée de B car $f(\frac1e)=\frac1{1-\frac1e}$ | $C(\frac1e,\frac{e}{e-1})$ (non vérifié) | construction sur annexe |
| 4b | $f(x)\le\frac1x$ ; position $(C_f)$ / $(C_2)$ | montrer-que + justification | Inverser $1+x\ln x\ge x>0$ ; égalité ssi $g(x)=0$ | $(C_f)$ sous $(C_2)$, contact au point $(1,1)$ (non vérifié) | lignes existantes (analyse, relation) |
| 4c | Tracer $(C_f)$ | tracé de courbe | Tableau + demi-tangente verticale + point C + asymptote | — | tracé |
| 5a | $\frac1{t+t\ln t}\le f(t)$ sur $[1,+\infty[$ | montrer-que | $t\ge1$ ⇒ $t+t\ln t\ge1+t\ln t>0$ | — | preuve rédigée |
| 5b | Encadrement de $F$ | montrer-que | Intégrer 4b et 5a ; primitive de $\frac{1}{t(1+\ln t)}$ est $\ln(1+\ln t)$ | — | nouvelle ligne: intégrales |
| 5c | Limites de $F$ et $\frac Fx$ | valeur | Comparaison : minorant $\to+\infty$ ; $0\le\frac{F(x)}x\le\frac{\ln x}x$ | $+\infty$ et $0$ (non vérifié) | lignes existantes (analyse, limites) |
| 6a | $h$ bijection de $[1,+\infty[$ sur $[1,+\infty[$ | justification/raisonnement | $h'=1-f\ge0$ (car $f(x)\le\frac1x\le1$, nul seulement en 1), $h(1)=1$, $\lim h=+\infty$ via 5c | — | nouvelle ligne: fonctions réciproques |
| 6b | Existence et unicité de $\alpha_n$ | justification/raisonnement | Bijection, $n\in[1,+\infty[$ | — | preuve rédigée |
| 6c | $\lim\alpha_n=+\infty$ | justification/raisonnement | $\alpha_n=n+F(\alpha_n)\ge n$ (car $F\ge0$) | $+\infty$ | preuve rédigée |
| 6d | Relation puis $\lim\frac{\alpha_n}n$ | montrer-que + valeur | Diviser $\alpha_n-F(\alpha_n)=n$ par $\alpha_n$ ; utiliser 5c et 6c | $1$ (non vérifié) | lignes existantes (limites) + suite |

### Notes
- Moyen ; questions dures : 4a (construction à justifier) et 6a/6d (enchaîner bijection, limites composées).
- Liens : 1b → 4b (majoration) → 5b (majorant $\ln x$) ; 5a → 5b (minorant) ; 5c → 6a (limite de $h$) et 6d.
- Pattern : « fonction auxiliaire $g$ puis $f$ », puis « fonction intégrale encadrée » puis « suite définie implicitement par $h(\alpha_n)=n$ ».

## Exercice 4 (5 points) · 4s-m.nombres-complexes, 4s-m.coniques

### Énoncé
1) On considère, dans $\mathbb{C}$, l'équation $(E)$ : $z^2-(1+i)z-i=0$.
Résoudre l'équation $(E)$. On note $z_1$ et $z_2$, les solutions de $(E)$.

2) Dans le plan rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$, on désigne par $A$, $B$, $M_1$ et $M_2$ les points d'affixes respectives $1$, $i$, $z_1$ et $z_2$.
Soit $z$ un nombre complexe distinct de $1$, $i$, $z_1$ et $z_2$.
On note $M$ et $M'$ les points d'affixes respectives $z$ et $z'=\dfrac{z+i}{z-i}$.
Justifier que les points $M$ et $M'$ sont distincts.

**Dans la suite de l'exercice on prend $z=i+2e^{i\theta}$, où $\theta$ est un réel.**

3) a) Montrer que $M$ décrit le cercle $\Gamma$ de centre $B$ et de rayon $2$.
b) Montrer que $z'=1+ie^{-i\theta}$.
c) Montrer que $AM'=1$ et que $(\widehat{\vec u,\overrightarrow{AM'}})\equiv\frac\pi2-\theta\,[2\pi]$.
d) Déterminer l'ensemble des points $M'$ lorsque le point $M$ décrit le cercle $\Gamma$.

4) Soit $P$ le milieu du segment $[MM']$ et $z_P$ son affixe.
On désigne par $Q$ le point d'affixe $z_Q=e^{i\frac\pi4}z_P$.
a) Vérifier que $z_P=\dfrac{1+i+2e^{i\theta}+ie^{-i\theta}}{2}$.
b) En déduire que $z_Q=\dfrac{i\sqrt2+2e^{i\left(\theta+\frac\pi4\right)}-e^{-i\left(\frac\pi4+\theta\right)}}{2}$.
c) Montrer alors que $z_Q=\frac12\cos\left(\theta+\frac\pi4\right)+i\left(\frac{\sqrt2}2+\frac32\sin\left(\theta+\frac\pi4\right)\right)$.

5) a) Montrer que lorsque le point $M$ varie sur le cercle $\Gamma$, le point $Q$ varie sur l'ellipse $\mathcal{E}$ d'équation $4x^2+\frac49\left(y-\frac{\sqrt2}2\right)^2=1$.
b) Dans la **figure 3 de l'annexe** jointe, on a tracé dans le repère $(O,\vec u,\vec v)$ le cercle $\Gamma$, l'ellipse $\mathcal{E}$, et on a placé un point $M$ sur le cercle $\Gamma$ tel que $(\widehat{\vec u,\overrightarrow{BM}})\equiv\theta\,[2\pi]$. Construire les points $M'$ et $Q$.

> Figure 3 (annexe p. 7) : repère gradué de $-2$ à $3$ en abscisse, de $-1$ à $3$ en ordonnée. Points O, A(1), B(i). Cercle $\Gamma$ de centre B, rayon 2. Ellipse $\mathcal{E}$ verticale, centrée sur l'axe des ordonnées (centre ≈ $(0\,;0{,}71)$), demi-axes ≈ 0,5 horizontal et 1,5 vertical. Point M sur $\Gamma$ en haut à droite (≈ $(1{,}8\,;1{,}9)$), segment [BM], angle $\theta$ marqué entre $\vec u$ (tracé depuis B) et $\overrightarrow{BM}$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Résoudre $(E)$ | ensemble/équation | $\Delta=(1+i)^2+4i=6i=(\sqrt3(1+i))^2$ | $z_1=\frac{1+\sqrt3}{2}(1+i)$, $z_2=\frac{1-\sqrt3}{2}(1+i)$ (non vérifié) | nouvelle ligne: complexes |
| 2 | $M\ne M'$ | justification/raisonnement | $z'=z$ ⇔ $z^2-(1+i)z-i=0$ ⇔ $z\in\{z_1,z_2\}$ | — | nouvelle ligne: complexes |
| 3a | M sur le cercle $\Gamma$ | montrer-que | $\lvert z-i\rvert=2$ | — | nouvelle ligne: complexes |
| 3b | $z'=1+ie^{-i\theta}$ | montrer-que | Remplacer et simplifier par $2e^{i\theta}$ | — | nouvelle ligne: complexes |
| 3c | $AM'=1$ et angle | montrer-que | $z'-1=ie^{-i\theta}=e^{i(\frac\pi2-\theta)}$ | — | nouvelle ligne: complexes |
| 3d | Ensemble des $M'$ | ensemble/équation | Module 1, argument parcourt tout $\mathbb R$ ; $z_1,z_2,1\notin\Gamma$ (distances à $i$ : $\sqrt2$) | cercle de centre A et de rayon 1 (non vérifié) | nouvelle ligne: complexes |
| 4a | Formule de $z_P$ | montrer-que | $\frac{z+z'}2$ | — | nouvelle ligne: complexes |
| 4b | Formule de $z_Q$ | montrer-que | $e^{i\pi/4}(1+i)=i\sqrt2$ ; $ie^{-i\theta}e^{i\pi/4}=-e^{-i(\frac\pi4+\theta)}$ | — | nouvelle ligne: complexes |
| 4c | Forme algébrique de $z_Q$ | montrer-que | Poser $\varphi=\theta+\frac\pi4$ : $2e^{i\varphi}-e^{-i\varphi}=\cos\varphi+3i\sin\varphi$ | — | nouvelle ligne: complexes |
| 5a | Q sur l'ellipse $\mathcal E$ | montrer-que | $2x=\cos\varphi$, $\frac23(y-\frac{\sqrt2}2)=\sin\varphi$, $\cos^2+\sin^2=1$ | — | nouvelle ligne: coniques |
| 5b | Construire M' et Q | construction (figure) | M' sur le cercle (A,1) avec angle $\frac\pi2-\theta$ (symétrique de la direction de $\overrightarrow{BM}$ par rapport à la direction $\frac\pi4$) ; P milieu de [MM'] ; Q = image de P par la rotation de centre O d'angle $\frac\pi4$ (contrôle : Q sur $\mathcal E$) | — | construction sur annexe |

### Notes
- Moyen ; question la plus dure : 5b (construction de M' à partir de l'angle $\frac\pi2-\theta$, puis rotation de P).
- Liens : 1 → 2 ; 3b → 3c → 3d ; 3b → 4a → 4b → 4c → 5a ; 3c + 4 → 5b.
- Pattern : « transformation $z\mapsto\frac{z+i}{z-i}$ et point M paramétré sur un cercle », avec une ellipse obtenue par paramétrage (lien complexes / coniques).

## Remarques sur le sujet
- Équilibre : géométrie plane (5 pts), probabilités (3), analyse ln + intégrale + suite implicite (7), complexes + ellipse (5). Trois annexes à rendre (une par exercice de géométrie/analyse).
- Pas de corrigé réel : le fichier « correction-math-18-c » est l'énoncé retapé. Toutes les réponses sont celles de l'agent, contrôlées numériquement (python), à faire valider par un professeur.
- Original : l'exercice 2 relie une espérance à une fonction réelle et demande de lire un maximum sur un graphique, puis de comparer $f(1)$ et $f(2)$ (piège : $x_0\approx1{,}78$ n'est pas entier).
- Beaucoup de constructions sur annexe (E, Ω, N dans l'ex. 1 ; A, B, C et $(C_f)$ dans l'ex. 3 ; M', Q dans l'ex. 4) : l'app devra proposer une figure interactive pour ces questions.
- Pour l'app : l'exercice 3 (questions 1 à 4b, 5c) et l'exercice 2 sont faisables avec les lignes existantes ; les exercices 1 et 4 demandent des lignes nouvelles (similitudes, complexes, coniques).
