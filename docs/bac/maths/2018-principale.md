# Bac Maths 2018 · session principale

- Source : `~/Downloads/math-18-p.pdf` (6 pages, scan). Annexe à rendre : pages 5/6 et 6/6 (p. 5 : Figure 1, cercle unité $\mathscr{C}$, point E, demi-cercle $\Gamma$ de diamètre [FG], point D, pour l'exercice 2 ; p. 6 : Figure 2, courbe $\Gamma$ de $x\mapsto e^x$ et droites $\Delta: y=x$, $\Delta': y=-x$, pour l'exercice 3).
- Durée 4h, coefficient 4 (as printed).
- Correction : `~/Downloads/correction-math-18-p.pdf` (6 pages). **Attention : ce fichier n'est pas une correction.** La page 1 porte bien « Session principale 2018, Section Mathématiques », mais les 6 pages sont une copie dactylographiée de l'énoncé (mêmes exercices, mêmes figures), sans aucune solution. Les réponses ci-dessous sont donc calculées par l'agent et marquées « non vérifié ».
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5 | 4s-m.similitudes | 4s-m.deplacements | Triangle rectangle DBC, rotation R puis similitude directe $f=h\circ R$ de centre I, images de droites et triangle rectangle | Figure dans l'énoncé (p. 1), pas d'annexe |
| 2 | 3 | 4s-m.nombres-complexes | — | Point D construit par un demi-cercle, équation du 2nd degré à coefficients en $e^{i\theta}$, triangle isocèle et constructions | Figure 1 (annexe p. 5), construction de A, C, B |
| 3 | 7 | 4s-m.integrales | 4s-m.fonction-logarithme, 4s-m.suites-reelles, 4s-m.continuite-et-limites, 4s-m.derivabilite | Étude de $x\ln x$, aire entre courbe et deux droites, puis suites d'intégrales $u_n$, $v_n$ et suite $\alpha_n$ | Figure 2 (annexe p. 6), construction de A, B + tracé de $(C_f)$ |
| 4 | 5 | 4s-m.divisibilite | 4s-m.identite-de-bezout | Triplets $(m,n,q)$ avec $2^{2m}+3^{2n}=q^2$ : parité, congruences mod 8 et 16, pgcd | aucune |

## Exercice 1 (5 points) · 4s-m.similitudes, 4s-m.deplacements

### Énoncé
Le plan est orienté. Dans la figure ci-contre,
- $DBC$ est un triangle rectangle en $D$ tel que $(\widehat{\overrightarrow{DB},\overrightarrow{DC}})\equiv\frac\pi2\,[2\pi]$ et $DB=2DC$ ;
- le point $H$ est le milieu du segment $[DB]$ ;
- le point $I$ est le projeté orthogonal du point $H$ sur la droite $(BC)$ ;
- le point $E$ est le milieu du segment $[ID]$ ;
- les droites $(IH)$ et $(CD)$ se coupent au point $A$.

1) Soit $R$ la rotation de centre $H$ et d'angle $\frac\pi2$.
a) Calculer $\tan\widehat{CBD}$. En déduire que $\frac{IH}{IB}=\frac12$.
b) Montrer alors que $R(I)=E$.

2) Soit $h$ l'homothétie de centre $D$ et de rapport $2$. On pose $f=h\circ R$.
a) Déterminer $f(H)$.
b) Montrer que $f(I)=I$.
c) Déterminer la nature et les éléments caractéristiques de $f$.
d) Montrer que $f(C)=A$.

3) a) La droite $(CH)$ coupe la droite $(AB)$ en un point $F$.
Justifier que les points $B$, $I$, $H$ et $F$ sont sur le cercle de diamètre $[BH]$.
En déduire que $(\widehat{\overrightarrow{IH},\overrightarrow{IF}})\equiv\frac\pi4\,[2\pi]$.
b) Montrer alors que l'image par $f$ de la droite $(ID)$ est la droite $(IF)$.
c) La droite $(ID)$ coupe les droites $(CF)$ et $(AB)$ respectivement en $J$ et $\Omega$. Montrer que $f(J)=F$.
d) Montrer que $f(F)=\Omega$.

4) Montrer que le triangle $CA\Omega$ est rectangle.

> Figure (p. 1, à droite de l'énoncé) : D à gauche avec angle droit marqué, B à droite sur l'horizontale, C au-dessus de D, A sous D sur la droite (CD) prolongée. H au milieu de [DB]. I sur [BC], angle droit marqué en I (HI ⊥ BC). E au milieu de [DI]. Segment [AI] passant par H.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $\tan\widehat{CBD}$ puis $\frac{IH}{IB}$ | valeur + montrer-que | Triangle DBC : $\frac{DC}{DB}$ ; même angle dans le triangle HIB rectangle en I | $\tan\widehat{CBD}=\frac12$ (non vérifié) | nouvelle ligne: géométrie (trigonométrie simple) |
| 1b | $R(I)=E$ | montrer-que | Droite des milieux dans DIB : $HE=\frac12 IB=IH$ et $(HE)\parallel(IB)\perp(HI)$, orientation | — | preuve rédigée |
| 2a | $f(H)$ | valeur | $R(H)=H$, $h(H)=B$ | $f(H)=B$ (non vérifié) | nouvelle ligne: similitudes |
| 2b | $f(I)=I$ | montrer-que | $R(I)=E$ et $h(E)=I$ (E milieu de [DI]) | — | preuve rédigée |
| 2c | Nature et éléments de $f$ | justification/raisonnement | Composée rotation ∘ homothétie : similitude directe, point fixe I | similitude directe de centre I, rapport 2, angle $\frac\pi2$ (non vérifié) | nouvelle ligne: similitudes |
| 2d | $f(C)=A$ | montrer-que | $f(C)$ est sur la perpendiculaire en I à (IC), c.-à-d. (IH) ; reste à voir qu'il est aussi sur (CD) (par ex. $R(C)$ est le milieu de [DA], puis $h$) ; repère de contrôle : $f(C)=-2i=A$ | — | preuve rédigée |
| 3a | B, I, H, F cocycliques ; angle $\frac\pi4$ | justification/raisonnement | H orthocentre de ABC (hauteurs (AI) et (BD)), donc $(CF)\perp(AB)$ ; angles droits en I et F ; angle inscrit $(\overrightarrow{IH},\overrightarrow{IF})=(\overrightarrow{BH},\overrightarrow{BF})=(\overrightarrow{BD},\overrightarrow{BA})$, triangle ABD rectangle isocèle ($DA=DB$) | — | preuve rédigée |
| 3b | $f((ID))=(IF)$ | montrer-que | Image : droite passant par I et perpendiculaire à (ID) ; $(\overrightarrow{ID},\overrightarrow{IF})=(\overrightarrow{ID},\overrightarrow{IH})+(\overrightarrow{IH},\overrightarrow{IF})=\frac\pi4+\frac\pi4$ | — | preuve rédigée |
| 3c | $f(J)=F$ | montrer-que | $f((ID))=(IF)$ et $f((CF))=(AB)$ (droite par $f(C)=A$, ⊥ à (CF)) | — | preuve rédigée |
| 3d | $f(F)=\Omega$ | montrer-que | $F\in(IF)\Rightarrow f(F)\in(ID)$ ; $F\in(CF)\Rightarrow f(F)\in(AB)$ | — | preuve rédigée |
| 4 | $CA\Omega$ rectangle | justification/raisonnement | À justifier (par ex. montrer $(C\Omega)\parallel(DB)$, ou utiliser $f\circ f=h(I,-4)$ : $\Omega=f\circ f(J)$) | rectangle en C (non vérifié ; vérifié en coordonnées : $\Omega$ a la même ordonnée que C) | preuve rédigée |

### Notes
- Moyen à difficile ; question la plus dure : 4 (aucune piste donnée) puis 3a (voir que H est l'orthocentre de ABC).
- Liens : 1a → 1b → 2b → 2c ; 2c + 3a → 3b → 3c → 3d → 4.
- Pattern : « similitude directe = homothétie ∘ rotation, centre trouvé comme point fixe, puis images de droites par intersection ».
- Repère de contrôle utilisé par l'agent : $D=0$, $B=2$, $C=i$ ; on trouve $H=1$, $I=\frac65+\frac25i$, $E=\frac35+\frac15i$, $A=-2i$, $F=\frac32-\frac12i$, $J=\frac34+\frac14i$, $\Omega=3+i$ ; $f(z)=2i(z-z_I)+z_I$.

## Exercice 2 (3 points) · 4s-m.nombres-complexes

### Énoncé
Soit $\theta$ un réel non nul.
Dans la **figure 1** de l'**annexe** jointe,
- $(O,\vec u,\vec v)$ est un repère orthonormé direct ;
- $\mathscr{C}$ est le cercle de centre $O$ et de rayon $1$ ;
- $E$ est le point de $\mathscr{C}$ tel que $(\widehat{\vec u,\overrightarrow{OE}})\equiv\theta\,[2\pi]$ ;
- $F$ et $G$ sont les points d'affixes, respectives, $-1$ et $1+\sqrt2$ ;
- $\Gamma$ est le demi-cercle de diamètre $[FG]$ ;
- $D$ est le point d'intersection de $\Gamma$ et l'axe $(O,\vec v)$.

1) a) Vérifier que $OD^2=1+\sqrt2$.
b) Soit $A$ le point d'affixe $z_A=i\sqrt{1+\sqrt2}\,e^{i\theta}$. Vérifier que $z_A=OD\,e^{i\left(\theta+\frac\pi2\right)}$. Construire alors le point $A$.

2) On considère, dans $\mathbb{C}$, l'équation $(E)$ : $z^2+\dfrac{\sqrt2}{i\sqrt{1+\sqrt2}}e^{i\theta}z+e^{2i\theta}=0$.
a) Vérifier que $z_A$ est une solution de l'équation $(E)$.
b) On désigne par $B$ le point d'affixe $z_B$, où $z_B$ est la deuxième solution de $(E)$.
Déterminer $z_B$.

3) a) Montrer que les points $O$, $A$ et $B$ sont alignés.
b) Placer le point $C$ d'affixe $z_C=OD\,e^{i\theta}$.
c) Montrer que $\dfrac{\mathrm{Aff}(\overrightarrow{AC})}{\mathrm{Aff}(\overrightarrow{AB})}=\dfrac{\sqrt2}{2}(1+i)$.
En déduire que le triangle $ABC$ est isocèle et que $(\widehat{\overrightarrow{AB},\overrightarrow{AC}})\equiv\frac\pi4\,[2\pi]$.
d) Construire alors le point $B$.

> Figure 1 (annexe p. 5) : repère $(O,\vec u,\vec v)$ ; cercle unité $\mathscr{C}$ ; point E sur $\mathscr{C}$ dans le 1er quadrant (θ ≈ 30°), segment [OE] et angle θ marqué. F(−1) et G(1+√2) sur l'axe des abscisses ; demi-cercle supérieur $\Gamma$ de diamètre [FG] ; D = intersection de $\Gamma$ avec l'axe des ordonnées (≈ 1,55).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $OD^2=1+\sqrt2$ | montrer-que | Triangle FDG rectangle en D, hauteur [DO] : $OD^2=OF\cdot OG$ (ou centre $\frac{\sqrt2}2$, rayon $1+\frac{\sqrt2}2$ et Pythagore) | — | nouvelle ligne: complexes / géométrie |
| 1b | Forme exponentielle de $z_A$ ; construire A | montrer-que + construction | $i=e^{i\pi/2}$ ; A = image de D par la rotation de centre O d'angle θ ($OA=OD$, $(OA)\perp(OE)$) | — | construction sur annexe |
| 2a | $z_A$ solution | montrer-que | $z_A^2=-(1+\sqrt2)e^{2i\theta}$, terme du milieu $=\sqrt2e^{2i\theta}$ | — | nouvelle ligne: complexes |
| 2b | $z_B$ | valeur | Produit des racines $=e^{2i\theta}$ | $z_B=\dfrac{-i\,e^{i\theta}}{\sqrt{1+\sqrt2}}=\dfrac1{OD}e^{i(\theta-\frac\pi2)}$ (non vérifié) | nouvelle ligne: complexes |
| 3a | O, A, B alignés | justification/raisonnement | $\frac{z_B}{z_A}=-\frac1{1+\sqrt2}=1-\sqrt2$ réel | — | nouvelle ligne: complexes |
| 3b | Placer C | construction (figure) | C sur la demi-droite [OE) avec $OC=OD$ (ou image de D par la rotation de centre O d'angle $\theta-\frac\pi2$) | — | construction sur annexe |
| 3c | Quotient, puis isocèle et angle $\frac\pi4$ | montrer-que | $z_C-z_A=OD\,e^{i\theta}(1-i)$, $z_B-z_A=-ie^{i\theta}\frac{2+\sqrt2}{OD}$ ; module 1, argument $\frac\pi4$ | $AB=AC$, angle $\frac\pi4$ | nouvelle ligne: complexes |
| 3d | Construire B | construction (figure) | B sur (OA), de l'autre côté de O par rapport à A, avec $AB=AC$ (cercle de centre A passant par C), ou B = image de C par la rotation de centre A d'angle $-\frac\pi4$ | — | construction sur annexe |

### Notes
- Moyen ; question la plus dure : 3c (calcul avec $OD^2=1+\sqrt2$ et simplification $\frac{1+\sqrt2}{2+\sqrt2}=\frac{\sqrt2}2$).
- Liens : 1a donne $OD$, utilisé partout ; 2b → 3a → 3c → 3d ; 1b et 3b donnent les points nécessaires à 3d.
- Pattern : « équation du 2nd degré dont une racine est donnée, autre racine par le produit, puis triangle isocèle et construction à la règle et au compas ».

## Exercice 3 (7 points) · 4s-m.integrales, 4s-m.fonction-logarithme, 4s-m.suites-reelles

### Énoncé
**A)** On considère la fonction $f$ définie sur $[0,+\infty[$ par $\begin{cases}f(x)=x\ln x & \text{si } x>0,\\ f(0)=0.\end{cases}$
On note $(C_f)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1) a) Vérifier que $f$ est continue à droite en $0$.
b) Etudier la dérivabilité de $f$ à droite en $0$. Interpréter graphiquement.
c) Dresser le tableau de variation de $f$.

2) Dans la **Figure 2 de l'annexe** jointe, on a tracé dans un repère orthonormé $(O,\vec i,\vec j)$, la courbe $\Gamma$ de la fonction $x\mapsto e^x$ et les droites $\Delta$ et $\Delta'$ d'équations respectives $y=x$ et $y=-x$.
a) Construire les points $A$ et $B$ de $(C_f)$ d'abscisses respectives $e$ et $\frac1e$.
b) Déterminer la position relative de $(C_f)$ et $\Delta$ puis la position relative de $(C_f)$ et $\Delta'$.
c) Tracer la courbe $(C_f)$.

3) Soit $S$ la partie du plan limitée par la courbe $(C_f)$ et les droites $\Delta$ et $\Delta'$.
Montrer que l'aire de la partie $S$ est égale à $\frac14\left(e^2-\frac1{e^2}\right)$.

**B)** Soit $n$ un entier naturel.
On pose $u_n=\displaystyle\int_{\frac1e}^1 t^ne^t\,dt$ et $v_n=\displaystyle\int_{\frac1e}^1 t^ne^tf(t)\,dt$.

1) a) Montrer que $u_n>0$.
b) Montrer que $0<u_n\le\frac{e}{n+1}$. En déduire $\lim\limits_{n\to+\infty}u_n$.
c) Montrer que $u_{n+1}=e-\dfrac{e^{\frac1e}}{e^{n+1}}-(n+1)u_n$.
d) Montrer alors que $\lim\limits_{n\to+\infty}(n+1)u_n=e$.

2) a) Montrer que $-\frac{u_n}{e}\le v_n\le0$. Déterminer alors $\lim\limits_{n\to+\infty}v_n$.
b) Vérifier que pour tout $t\in]0,+\infty[$, $f(t)=t\,f'(t)-t$.
Montrer alors que $v_n=\displaystyle\int_{\frac1e}^1 t^{n+1}e^tf'(t)\,dt-u_{n+1}$.
c) A l'aide d'une intégration par parties, montrer que $(n+2)v_n=\dfrac{e^{\frac1e}}{e^{n+2}}-v_{n+1}-u_{n+1}$.
d) Montrer alors que $\lim\limits_{n\to+\infty}(n+2)v_n=0$.

3) a) Montrer qu'il existe un seul réel $\alpha_n$ appartenant à l'intervalle $\left[\frac1e,1\right]$ tel que $f(\alpha_n)=\dfrac{v_n}{u_n}$.
b) Montrer que $\lim\limits_{n\to+\infty}\dfrac{v_n}{u_n}=0$.
c) Déterminer $\lim\limits_{n\to+\infty}\alpha_n$.

> Figure 2 (annexe p. 6) : repère orthonormé (unité ≈ 1,8 cm sur le scan) ; courbe $\Gamma$ de $e^x$ (passe par $(0,1)$, tend vers 0 à gauche) ; droites $\Delta$ ($y=x$) et $\Delta'$ ($y=-x$) se coupant en O. $(C_f)$ n'est pas tracée.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1a | Continuité à droite en 0 | justification/raisonnement | $\lim_{0^+}x\ln x=0$ | — | lignes existantes (analyse) |
| A1b | Dérivabilité à droite en 0 + interprétation | justification/raisonnement | $\frac{f(x)}x=\ln x\to-\infty$ | non dérivable ; demi-tangente verticale en O (non vérifié) | lignes existantes (analyse) |
| A1c | Tableau de variation | tableau de variation | $f'(x)=\ln x+1$ | ↘ sur $[0,\frac1e]$, ↗ sur $[\frac1e,+\infty[$ ; min $-\frac1e$ ; $\lim_{+\infty}f=+\infty$ (non vérifié) | tableau de variation |
| A2a | Construire A et B | construction (figure) | $f(e)=e$ : A est le point de $\Delta$ d'ordonnée $e$ (lue sur $\Gamma$ en $x=1$) ; $f(\frac1e)=-\frac1e$ : B est le point de $\Delta'$ d'abscisse $\frac1e$ (lue sur $\Gamma$ en $x=-1$) | $A(e,e)$, $B(\frac1e,-\frac1e)$ (non vérifié) | construction sur annexe |
| A2b | Positions relatives | justification/raisonnement | Signe de $x(\ln x-1)$ et de $x(\ln x+1)$ | $(C_f)$ sous $\Delta$ sur $]0,e[$, au-dessus sur $]e,+\infty[$ ; sous $\Delta'$ sur $]0,\frac1e[$, au-dessus sur $]\frac1e,+\infty[$ (non vérifié) | lignes existantes (analyse, relation) |
| A2c | Tracer $(C_f)$ | tracé de courbe | Tableau + points O, A, B + demi-tangente verticale | — | tracé |
| A3 | Aire de S | valeur (montrer-que) | Découper en $[0,\frac1e]$ (entre $\Delta'$ et $\Delta$) et $[\frac1e,e]$ (entre $(C_f)$ et $\Delta$) ; IPP pour $\int x\ln x$ | $\frac14(e^2-\frac1{e^2})$ u.a. ≈ 1,813 | nouvelle ligne: intégrales (aire) |
| B1a | $u_n>0$ | montrer-que | Intégrande > 0, bornes dans l'ordre | — | preuve rédigée |
| B1b | Encadrement puis limite | montrer-que + valeur | $e^t\le e$ sur $[\frac1e,1]$, $\int t^n\le\frac1{n+1}$ | $\lim u_n=0$ | nouvelle ligne: intégrales |
| B1c | Relation de récurrence | montrer-que | IPP : dériver $t^{n+1}$, intégrer $e^t$ | — | nouvelle ligne: intégrales |
| B1d | $\lim(n+1)u_n=e$ | valeur (montrer-que) | Isoler $(n+1)u_n$ dans 1c, limites | — | lignes existantes (limites) |
| B2a | Encadrement de $v_n$ ; limite | montrer-que + valeur | Sur $[\frac1e,1]$ : $-\frac1e\le f(t)\le0$ (A1c) | $\lim v_n=0$ | preuve rédigée |
| B2b | $f=tf'-t$ ; nouvelle écriture de $v_n$ | montrer-que | Calcul direct puis linéarité | — | preuve rédigée |
| B2c | Relation sur $(n+2)v_n$ | montrer-que | IPP sur $\int t^{n+1}e^tf'(t)dt$ : intégrer $f'$ en $f$ ; terme de bord $\frac{e^{1/e}}{e^{n+2}}$ (car $f(1)=0$, $f(\frac1e)=-\frac1e$) | — | nouvelle ligne: intégrales |
| B2d | $\lim(n+2)v_n=0$ | valeur (montrer-que) | Limites de 1b et 2a | — | lignes existantes (limites) |
| B3a | Existence/unicité de $\alpha_n$ | justification/raisonnement | $f$ continue strictement croissante de $[\frac1e,1]$ sur $[-\frac1e,0]$ et $\frac{v_n}{u_n}\in[-\frac1e,0]$ (2a) | — | nouvelle ligne: fonctions réciproques |
| B3b | $\lim\frac{v_n}{u_n}=0$ | valeur (montrer-que) | $\frac{v_n}{u_n}=\frac{(n+2)v_n}{(n+1)u_n}\cdot\frac{n+1}{n+2}\to\frac0e$ | — | lignes existantes (limites) |
| B3c | $\lim\alpha_n$ | valeur | Continuité de la réciproque, $f(1)=0$ | $1$ (non vérifié) | lignes existantes (limites) |

### Notes
- Moyen à difficile ; question la plus dure : B2c (IPP avec $f'$ et calcul du terme de bord), puis A3 (bien délimiter S).
- Liens : A1c (minimum $-\frac1e$) → B2a et B3a ; B1b, B1d, B2a, B2d → B3b → B3c ; B2b → B2c.
- Pattern : « étude de $x\ln x$ + aire » puis « suites d'intégrales avec relation de récurrence par IPP et équivalent $(n+1)u_n\to e$ ».
- La partie A est très accessible avec les lignes d'analyse existantes ; la partie B est surtout du calcul intégral rédigé.

## Exercice 4 (5 points) · 4s-m.divisibilite, 4s-m.identite-de-bezout

### Énoncé
**A)** Soit $q$ un entier naturel.
1) Montrer que $q^2$ est impair si et seulement si $q$ est impair.
2) Montrer que si $q$ est impair alors $q^2\equiv1\pmod 8$.

**B)** On se propose de déterminer **l'ensemble $A$ des triplets d'entiers naturels non nuls $(m,n,q)$ tels que $2^{2m}+3^{2n}=q^2$.**
1) Vérifier que le triplet $(2,1,5)$ est un élément de $A$.

**Dans la suite de l'exercice on suppose que $(m,n,q)$ est un élément de $A$.**
2) a) Montrer que $q$ est impair.
b) Montrer que $q^2-3^{2n}\equiv0\pmod 8$.
c) Montrer alors que $m$ est différent de $1$.

3) On suppose que $m\ge2$.
a) Justifier que les entiers $(q-3^n)$ et $(q+3^n)$ sont pairs.
b) Soit $d=(q-3^n)\wedge(q+3^n)$.
Montrer que $d$ divise $2q$ et que $d$ divise $2^{2m}$. En déduire que $d=2$.
c) Montrer que $q-3^n=2$ et que $q+3^n=2^{2m-1}$.
En déduire que $q=2^{2m-2}+1$ et que $3^n=2^{2m-2}-1$.

4) Déterminer $n$ et $q$ lorsque $m=2$.

5) On suppose que $m\ge3$.
a) Montrer que $3^n\equiv-1\pmod{16}$.
b) Déterminer, suivant les valeurs de l'entier naturel $k$, les restes possibles de $3^k$ dans la division euclidienne par $16$.
c) En déduire qu'il n'existe pas de triplets $(m,n,q)$ éléments de l'ensemble $A$ tels que $m\ge3$.

6) Déterminer l'ensemble $A$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1 | $q^2$ impair ⇔ $q$ impair | justification/raisonnement | Écrire $q=2k$ ou $2k+1$ | — | nouvelle ligne: arithmétique |
| A2 | $q$ impair ⇒ $q^2\equiv1\ [8]$ | montrer-que | $q^2=4k(k+1)+1$, $k(k+1)$ pair | — | nouvelle ligne: arithmétique |
| B1 | $(2,1,5)\in A$ | valeur (vérification) | $16+9=25$ | — | nouvelle ligne: arithmétique |
| B2a | $q$ impair | justification/raisonnement | $q^2$ = pair + impair, puis A1 | — | nouvelle ligne: arithmétique |
| B2b | $q^2-3^{2n}\equiv0\ [8]$ | montrer-que | A2 appliqué à $q$ et à $3^n$ | — | nouvelle ligne: congruences |
| B2c | $m\ne1$ | justification/raisonnement | $2^{2m}\equiv0\ [8]$ mais $2^2=4$ | — | nouvelle ligne: congruences |
| B3a | $q\pm3^n$ pairs | justification/raisonnement | Somme/différence de deux impairs | — | nouvelle ligne: arithmétique |
| B3b | $d\mid2q$, $d\mid2^{2m}$, $d=2$ | montrer-que | Somme et produit ; $d$ puissance de 2, $q$ impair ⇒ $d\mid2$ ; $d$ pair | $d=2$ | nouvelle ligne: pgcd |
| B3c | $q-3^n=2$, $q+3^n=2^{2m-1}$, puis $q$ et $3^n$ | montrer-que | Les deux facteurs sont des puissances de 2 de produit $2^{2m}$ et de pgcd 2 ; le plus petit vaut 2 | — | nouvelle ligne: arithmétique |
| B4 | $n$, $q$ pour $m=2$ | valeur | $3^n=3$ | $n=1$, $q=5$ (non vérifié) | nouvelle ligne: arithmétique |
| B5a | $3^n\equiv-1\ [16]$ | montrer-que | $2m-2\ge4$ ⇒ $2^{2m-2}\equiv0\ [16]$ | — | nouvelle ligne: congruences |
| B5b | Restes de $3^k$ mod 16 | valeur (tableau) | Période 4 : $3^4=81\equiv1$ | $k\equiv0,1,2,3\ [4]$ → restes $1,3,9,11$ (non vérifié) | nouvelle ligne: congruences |
| B5c | Pas de solution pour $m\ge3$ | justification/raisonnement | $-1\equiv15$ n'est pas dans $\{1,3,9,11\}$ | — | preuve rédigée |
| B6 | Ensemble $A$ | ensemble/équation | Synthèse de 2c, 4, 5c | $A=\{(2,1,5)\}$ (non vérifié ; recherche exhaustive $m,n\le11$ confirme) | nouvelle ligne: arithmétique |

### Notes
- Moyen ; question la plus dure : B3c (justifier que les deux facteurs sont des puissances de 2 et que le plus petit est 2).
- Liens : A1 → B2a ; A2 → B2b → B2c ; B3b → B3c → B4 et B5a ; B5b → B5c ; tout → B6.
- Pattern : « équation diophantienne exponentielle résolue par parité, congruences et factorisation $q^2-3^{2n}=(q-3^n)(q+3^n)$ ».

## Remarques sur le sujet
- Équilibre : géométrie plane (similitude, 5 pts), complexes (3), analyse/intégrales/suites (7), arithmétique (5). Deux annexes (ex. 2 et ex. 3) ; l'ex. 1 a sa figure dans l'énoncé, sans annexe.
- Pas de corrigé réel : le fichier « correction-math-18-p » est l'énoncé retapé. Toutes les réponses sont celles de l'agent, contrôlées numériquement (python : coordonnées pour l'ex. 1, racines pour l'ex. 2, aire et relations de récurrence par intégration numérique pour l'ex. 3, recherche exhaustive pour l'ex. 4), à faire valider par un professeur.
- L'exercice 1 se termine par une question ouverte (4) sans indication : l'app devra fournir une échelle d'aides solide.
- Pour l'app : seule la partie A de l'exercice 3 (sauf constructions et aire) passe avec les lignes existantes ; il faut de nouvelles lignes pour similitudes, complexes, intégrales (IPP, encadrements) et arithmétique (congruences, pgcd).
- Constructions sur annexe : A, C, B (ex. 2) et A, B, $(C_f)$ (ex. 3) ; les constructions de l'ex. 3 utilisent astucieusement $\Gamma$ et les droites $\Delta$, $\Delta'$ pour reporter $e$ et $\frac1e$.
