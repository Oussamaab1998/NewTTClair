# Bac Maths 2021 · session de contrôle

- Source : `~/Downloads/math-21-c.pdf` (5 pages, scan). Annexe à rendre : pages 4/5 (figure 1 : triangles ABC, AEB, ACF de l'exercice 2 ; figure 2 : repère, droite Δ, points A, B, P de l'exercice 3) et 5/5 (figure 3 : courbe $(\mathscr{C}_g)$ de l'exercice 4, où l'on trace $(\mathscr{C}_f)$).
- Durée 4h, coefficient 4.
- Correction : `~/Downloads/correction-math-21-c.pdf` (8 pages). Page 1 vérifiée : « Section : Mathématiques, Session de contrôle 2021 », c'est bien la correction de ce sujet.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 3 | 4s-m.divisibilite | — | Congruences modulo 6 : restes de $a^2$, $a^3\equiv a$, récurrence $a^{2n+1}\equiv a$, système dans $\mathbb{Z}^2$ | aucune |
| 2 | 5 | 4s-m.deplacements | 4s-m.isometries-du-plan | Triangle rectangle isocèle + deux triangles équilatéraux : rotation $r_1$, symétrie d'axe (OA), déplacements envoyant [BE] sur [CF], symétrie glissante | Figure 1 (annexe p. 4/5), construction de $A'$ |
| 3 | 4.5 | 4s-m.nombres-complexes | — | Équation $z^2+z+\frac13=0$, forme exponentielle, point $D$ d'affixe $z_1^3$, ensemble des $M$ tels que $\overrightarrow{AM}$ et $\overrightarrow{AN}$ colinéaires ($N$ d'affixe $z^3$), construction de $Q$ d'affixe $\alpha^3$ | Figure 2 (annexe p. 4/5), constructions de $D$ et $Q$ |
| 4 | 7.5 | 4s-m.fonction-exponentielle | 4s-m.derivabilite, 4s-m.continuite-et-limites, 4s-m.integrales, 4s-m.suites-reelles, 4s-m.fonction-logarithme | $g(x)=xe^x$ lue sur graphique, $f=g-g^2$ (variations, tracé), aire par IPP, suite d'intégrales $J_n=\int_0^\alpha g^n$ et $\lim \sqrt[n]{J_n}=1$ | Figure 3 (annexe p. 5/5), tracé de $(\mathscr{C}_f)$ |

## Exercice 1 (3 points) · 4s-m.divisibilite

### Énoncé
Soit $a\in\mathbb{Z}$.

1) Déterminer les restes possibles modulo 6 de l'entier $a^2$.

2) Vérifier que $a^3\equiv a\ (mod\ 6)$.

3) a/ Montrer par récurrence que pour tout $n\in\mathbb{N}$, $a^{2n+1}\equiv a\ (mod\ 6)$.
   b/ En déduire que pour tout entier $n\geqslant 1$, $a^{2n}\equiv a^2\ (mod\ 6)$.

4) Résoudre dans $\mathbb{Z}^2$ le système $\begin{cases} x^7-y^8\equiv 0\ (mod\ 6),\\ x^3y^2\equiv 1\ (mod\ 6).\end{cases}$

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Restes possibles de $a^2$ mod 6 | valeur | Tableau des restes de $a$ (0 à 5) puis de $a^2$ | $\{0,1,3,4\}$ (corr.) | nouvelle ligne: arithmétique (tableau de congruences) |
| 2 | $a^3\equiv a\ (6)$ | montrer-que | Tableau des restes de $a$, $a^2$, $a^3$ | — | nouvelle ligne: arithmétique |
| 3a | $a^{2n+1}\equiv a\ (6)$ | récurrence | Hérédité : $a^{2n+3}=a^{2n+1}\cdot a^2\equiv a\cdot a^2=a^3\equiv a$ | — | récurrence |
| 3b | $a^{2n}\equiv a^2\ (6)$, $n\geqslant1$ | montrer-que | $a^{2n}=a\cdot a^{2(n-1)+1}\equiv a\cdot a$ | — | preuve rédigée |
| 4 | Système dans $\mathbb{Z}^2$ | ensemble/équation | $x^7\equiv x$, $x^3\equiv x$, $y^8\equiv y^2$ ; système devient $x\equiv y^2$, $xy^2\equiv1$ donc $y^4\equiv1$, puis $y^4\equiv y^2$ d'où $y^2\equiv1$ | $x\equiv1\ (6)$ et $y\equiv1$ ou $5\ (6)$ (corr., à corriger : voir plus bas) | nouvelle ligne: arithmétique (système de congruences) |

### Notes
- Facile. La question la plus difficile est 4 (il faut penser à réutiliser 3a avec $n=3$ et $n=1$, et 3b avec $n=4$ puis $n=2$).
- Chaque question nourrit la suivante : 1 → 2 (tableau étendu) → 3a (hérédité via 2) → 3b → 4.
- Schéma classique « petit Fermat modulo un entier composé » : propriété $a^3\equiv a$, puis puissances, puis système.

### Correction
- Méthode : tableaux de restes pour 1 et 2 ; récurrence directe pour 3a ; pour 3b on écrit $a^{2n}=a\times a^{2n-1}$ et on applique 3a au rang $n-1$ ; pour 4 on réduit les puissances ($x^7\equiv x$, $x^3\equiv x$, $y^8\equiv y^2$), on élimine $x$ et on obtient $y^4\equiv1$, puis $y^2\equiv1$, donc $y\equiv1$ ou $5$ et $x\equiv1$.
- Erreur : l'ensemble des solutions est écrit $\{(1+6k,1+6k);(1+6k,5+6k),\ k\in\mathbb{Z}\}$, avec le même $k$ pour $x$ et $y$. C'est faux (trop restrictif) : il faut deux entiers indépendants, $S=\{(1+6k,\ 1+6k')\ ;\ (1+6k,\ 5+6k')\ ;\ k,k'\in\mathbb{Z}\}$. Vérifié par recherche exhaustive modulo 6 : seuls les couples de restes $(1,1)$ et $(1,5)$ conviennent.
- Barème : non imprimé.

## Exercice 2 (5 points) · 4s-m.deplacements, 4s-m.isometries-du-plan

### Énoncé
Le plan est orienté dans le sens direct. Dans la figure 1 de l'annexe jointe, $ABC$ est un triangle rectangle et isocèle en $A$ de sens direct, le point $O$ est le milieu du segment $[BC]$ et les triangles $AEB$ et $ACF$ sont équilatéraux directs.

1) Soit $r_1$ la rotation de centre $A$ et d'angle $\frac{5\pi}{6}$. Montrer que $r_1(B)=F$ et $r_1(E)=C$.

2) Soit $S$ la symétrie orthogonale d'axe $(OA)$.
   a/ Montrer que $S([BE])=[CF]$.
   b/ Les droites $(BE)$ et $(CF)$ se coupent en un point $\Omega$. Montrer que les points $A$, $O$ et $\Omega$ sont alignés.

3) Soit $f$ un déplacement qui envoie le segment $[BE]$ sur le segment $[CF]$.
   a/ Montrer que $f=r_1$ ou $f$ est la rotation $r_2$ d'angle $-\frac{\pi}{6}$ et de centre $\Omega$.
   b/ Construire le point $A'=r_2(A)$ et montrer que $ACA'F$ est un losange.

4) Soit $g$ l'antidéplacement qui envoie $B$ sur $F$ et $E$ sur $C$.
   a/ Montrer que $g$ est une symétrie glissante.
   b/ Montrer que $g(A)=A'$.
   c/ Soit $I$ le milieu du segment $[BE]$ et $J=g(I)$. Montrer que $g=S_{(IJ)}\circ t_{\overrightarrow{IJ}}$.

> Figure 1 (annexe p. 4/5) : $A$ à gauche ; $[BC]$ est un segment vertical à droite, $C$ en haut, $B$ en bas, $O$ milieu de $[BC]$ ; le segment $[AO]$ est en pointillés (horizontal). Les triangles $ACF$ (avec $F$ en haut à gauche) et $AEB$ (avec $E$ en bas à gauche) sont dessinés ; la figure est symétrique par rapport à $(AO)$. Pas de repère.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $r_1(B)=F$, $r_1(E)=C$ | montrer-que | Égalité de distances + Chasles : $(\overrightarrow{AB},\overrightarrow{AF})=\frac{\pi}{2}+\frac{\pi}{3}$ | — | nouvelle ligne: transformations (angles orientés) |
| 2a | $S([BE])=[CF]$ | montrer-que | $(OA)$ médiatrice de $[BC]$ ; image de $E$ par angles et distances | — | nouvelle ligne: transformations |
| 2b | $A$, $O$, $\Omega$ alignés | justification/raisonnement | $S$ échange $(BE)$ et $(CF)$ donc fixe leur intersection | — | preuve rédigée |
| 3a | $f=r_1$ ou $f=r_2$ | justification/raisonnement | Deux cas : $f(B)=F,f(E)=C$ ou $f(B)=C,f(E)=F$ ; angle $(\overrightarrow{BE},\overrightarrow{CF})\equiv-\frac{\pi}{6}$ ; centre $\Omega$ sur les médiatrices | $f=r_1$ ou $f=r_2$ (corr.) | nouvelle ligne: transformations |
| 3b | Construire $A'$ ; $ACA'F$ losange | construction (figure) | $CA'=CA$ et $FA'=FA$ : $A'$ est le 2e point d'intersection des cercles $\mathscr{C}(C,CA)$ et $\mathscr{C}(F,FA)$ | $A'$ = 4e sommet du losange $ACA'F$ (corr.) | construction sur annexe |
| 4a | $g$ symétrie glissante | justification/raisonnement | Médiatrices de $[BF]$ et $[EC]$ distinctes donc pas une symétrie orthogonale | — | preuve rédigée |
| 4b | $g(A)=A'$ | montrer-que | Image d'un triangle équilatéral direct par un antidéplacement ; $A'CF$ équilatéral | — | preuve rédigée |
| 4c | $g=S_{(IJ)}\circ t_{\overrightarrow{IJ}}$ | montrer-que | Le milieu de $[AA']$ (qui est $J$) et le milieu de $[IJ]$ sont sur l'axe, donc axe $=(IJ)$ ; vecteur $\overrightarrow{IJ}$ | — | nouvelle ligne: transformations |

### Notes
- Moyen à difficile. Question la plus difficile : 4c (reconnaître que $J$ est aussi le milieu de $[AA']$ et de $[CF]$).
- 1 sert en 3a (angle de $f$ via $r_1$) ; 2b ($\Omega$ sur $(OA)$, donc sur les médiatrices) sert en 3a ; 3b ($A'$) sert en 4b et 4c.
- Schéma classique « déplacement qui envoie un segment sur un autre : deux solutions », puis « antidéplacement = symétrie glissante, forme réduite ».

### Correction
- Méthode : 1 par distances égales et somme d'angles ; 2a en montrant $S(B)=C$ puis $S(E)=F$ par angles et distances ; 2b car $\Omega$ est invariant par $S$ ; 3a par les deux cas d'images des extrémités, angle $-\frac{\pi}{6}$ obtenu en retranchant $\pi$ à $\frac{5\pi}{6}$, centre $\Omega$ car $\Omega B=\Omega C$ et $\Omega E=\Omega F$ ; 3b par deux cercles ; 4 par la caractérisation des antidéplacements (médiatrices distinctes) et l'image du triangle équilatéral ; 4c avec la forme réduite $g=t_{\vec u}\circ S_\Delta$.
- Coquilles : en 3a « Si (B) = C et f(E) = F » pour « Si $f(B)=C$ » ; plus haut « F(E) = C » pour « $f(E)=C$ ». En 4c, la phrase « J milieu de [AA'] » est juste (le milieu de $[AA']$ est bien $J$, car c'est aussi le milieu de $[CF]$), mais n'est pas justifiée.
- Vérification numérique (repère $A=0$, $B=1-i$, $C=1+i$) : $I$ et $J$ ont même abscisse $\approx0{,}317$, l'axe $(IJ)$ est parallèle à $(BC)$ ; cohérent avec la correction.
- Barème : non imprimé.

## Exercice 3 (4.5 points) · 4s-m.nombres-complexes

### Énoncé
Le plan est rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$.

1) a/ Résoudre dans l'ensemble $\mathbb{C}$ l'équation : $z^2+z+\frac13=0$. On note $z_1$ et $z_2$ les solutions avec $Im(z_1)>0$.
   b/ Écrire $z_1$ sous forme exponentielle.

Dans la figure 2 de l'annexe jointe, $A$ et $B$ sont les points d'affixes respectives $1$ et $e^{i\frac{5\pi}{6}}$. $\Delta$ est la droite d'équation $x=-\frac12$.

2) La droite $\Delta$ coupe la droite $(OB)$ au point $C$. Montrer que l'affixe du point $C$ est égale à $z_1$.

3) Soit $D$ le point d'affixe $z_D=\frac{1}{3\sqrt3}i$.
   a/ Vérifier que $z_D=z_1^3$.
   b/ Montrer que $\frac{z_D-1}{z_1-1}=\frac23$.
   c/ Construire le point $D$.

4) Soit $z\in\mathbb{C}$. Montrer que $\left(z^2+z\in\mathbb{R}\right)$ équivaut à $\left(z\in\mathbb{R}\ \text{ou}\ Re(z)=-\frac12\right)$.

5) Pour $z\in\mathbb{C}\setminus\{1\}$, on désigne par $M$ et $N$ les points d'affixes respectives $z$ et $z^3$.
   a/ Déterminer l'ensemble des points $M$ du plan tels que les vecteurs $\overrightarrow{AM}$ et $\overrightarrow{AN}$ sont colinéaires.
   b/ Dans la figure 2 de l'annexe, on a placé un point $P$ de la droite $\Delta$ d'affixe $\alpha$. Construire, en justifiant, le point $Q$ d'affixe $\alpha^3$.

> Figure 2 (annexe p. 4/5) : repère orthonormé, axes gradués de $-2$ à $2$ ; $A$ en $(1,0)$ ; point $B$ vers $(-0{,}87\,;\,0{,}5)$ ; droite verticale $\Delta$ d'équation $x=-\frac12$ ; point $P$ sur $\Delta$ d'ordonnée environ $1{,}3$ (valeur non donnée dans l'énoncé).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Résoudre $z^2+z+\frac13=0$ | ensemble/équation | Discriminant $-\frac13=\left(\frac{i}{\sqrt3}\right)^2$ | $z_1=-\frac12+\frac{1}{2\sqrt3}i$, $z_2=\overline{z_1}$ (corr.) | nouvelle ligne: complexes |
| 1b | Forme exponentielle de $z_1$ | valeur | Module puis argument | $z_1=\frac{1}{\sqrt3}e^{i\frac{5\pi}{6}}$ (corr.) | nouvelle ligne: complexes |
| 2 | $z_C=z_1$ | montrer-que | $Re(z_1)=-\frac12$ et $\arg z_1=\arg z_B$ | — | nouvelle ligne: complexes |
| 3a | $z_D=z_1^3$ | montrer-que | Puissance de la forme exponentielle : $\frac{1}{3\sqrt3}e^{i\frac{5\pi}{2}}$ | — | nouvelle ligne: complexes |
| 3b | $\frac{z_D-1}{z_1-1}=\frac23$ | montrer-que | $z_1^3-1=(z_1-1)(z_1^2+z_1+1)$ et $z_1^2+z_1=-\frac13$ | — | nouvelle ligne: complexes |
| 3c | Construire $D$ | construction (figure) | $D\in(AC)$ (3b) et $D$ sur l'axe $(O,\vec v)$ | $D=(AC)\cap(O,\vec v)$ (corr.) | construction sur annexe |
| 4 | $z^2+z\in\mathbb{R}\iff z\in\mathbb{R}$ ou $Re(z)=-\frac12$ | montrer-que | $\overline{z^2+z}=z^2+z\iff(\bar z-z)(z+\bar z+1)=0$ | — | nouvelle ligne: complexes |
| 5a | Ensemble des $M$ | ensemble/équation | $\frac{z^3-1}{z-1}=z^2+z+1\in\mathbb{R}$ puis 4 | $\Delta\cup(O,\vec u)$ privé de $A$ (corr.) | nouvelle ligne: complexes |
| 5b | Construire $Q$ | construction (figure) | $Q\in(AP)$ (5a) et $\arg(\alpha^3)=3\arg\alpha$ : $Q$ sur la demi-droite d'angle $3(\vec u,\overrightarrow{OP})$ | $Q=(AP)\cap$ demi-droite d'angle polaire $3\arg\alpha$ (corr.) | construction sur annexe |

### Notes
- Moyen. Question la plus difficile : 5b (combiner l'alignement de 5a avec le triplement de l'argument pour construire $Q$).
- 1 donne $z_1$ pour 2 et 3 ; 3b est le cas particulier de 5a avec $z=z_1$ ; 4 sert directement en 5a ; 5a sert en 5b.
- Schéma classique « racine d'une équation du second degré, puis lieu géométrique via un quotient réel, puis construction ».

### Correction
- Méthode : discriminant écrit comme un carré ; forme exponentielle par module et argument ; $C$ identifié par partie réelle et argument ; factorisation $z^3-1$ ; caractérisation « $Z$ réel $\iff Z=\bar Z$ » ; construction de $Q$ par intersection de $(AP)$ et d'une demi-droite d'angle triple (le dessin reporte l'angle trois fois sur le cercle de centre $O$ passant par $P$).
- Coquilles en 3a : la correction écrit $z_D=\frac{1}{\sqrt3}i$ au lieu de $z_D=\frac{1}{3\sqrt3}i$, et $(z_1)^3=\left(\frac{1}{\sqrt3}e^{i\frac{5\pi}{6}}\right)$ sans le cube. Même coquille $z_D=\frac{1}{\sqrt3}i$ en 3c (la conclusion $D\in(O,\vec v)$ reste juste). Vérifié : $z_1^3=\frac{1}{3\sqrt3}i\approx0{,}1925\,i$ et $\frac{z_D-1}{z_1-1}=\frac23$.
- Barème : non imprimé.

## Exercice 4 (7.5 points) · 4s-m.fonction-exponentielle, 4s-m.integrales, 4s-m.suites-reelles

### Énoncé
**Partie A**

Dans la figure 3 de l'annexe jointe, on a tracé dans un repère orthonormé $(O,\vec i,\vec j)$, la courbe représentative $(\mathscr{C}_g)$ de la fonction $g$ définie sur $\mathbb{R}$ par $g(x)=xe^x$.
$\alpha$ et $\beta$ sont les réels tels que $g(\alpha)=1$ et $g(\beta)=\frac12$.

1) En utilisant le graphique,
   a/ donner le tableau de signe de la fonction dérivée $g'$ de $g$,
   b/ résoudre dans $\mathbb{R}$ chacune des inéquations ci-dessous. $\quad g(x)<\frac12$ et $g(x)<1$.

2) Montrer que $\alpha>\frac12$.

3) Soit $f$ la fonction définie sur $\mathbb{R}$ par $f(x)=g(x)-\left(g(x)\right)^2$. On désigne par $(\mathscr{C}_f)$ sa courbe représentative dans le repère $(O,\vec i,\vec j)$.
   a/ Calculer $f(\alpha)$ et $f(\beta)$.
   b/ Calculer $\lim\limits_{x\to-\infty}f(x)$. Interpréter le résultat.
   c/ Montrer que $\lim\limits_{x\to+\infty}f(x)=-\infty$. Déterminer la branche infinie de $(\mathscr{C}_f)$ au voisinage de $+\infty$.

4) a/ Montrer que pour tout $x\in\mathbb{R}$, $f'(x)=2g'(x)\left(\frac12-g(x)\right)$.
   b/ Dresser le tableau de variation de $f$.
   c/ Tracer $(\mathscr{C}_f)$ dans le repère $(O,\vec i,\vec j)$.

5) Soit $\mathscr{A}$ l'aire en $(u.a)$ de la partie du plan limitée par $(\mathscr{C}_f)$, $(\mathscr{C}_g)$ et les droites d'équations respectives $x=0$ et $x=\alpha$.
   a/ Montrer que $\mathscr{A}=\frac12-\int_0^\alpha xe^{2x}\,dx$.
   b/ En déduire que $\mathscr{A}=\frac14-\frac{1}{2\alpha}+\frac{1}{4\alpha^2}$.

**Partie B**

Pour tout entier $n\geqslant2$, on pose $J_n=\int_0^\alpha\left(g(x)\right)^n dx$.

1) a/ Montrer que $0\leqslant J_n\leqslant\frac{\alpha}{n+1}$.
   b/ En déduire $\lim\limits_{n\to+\infty}J_n$.

2) a/ Montrer que $\int_{\alpha-\frac1n}^{\alpha}\left(g(x)\right)^n dx\leqslant J_n$.
   b/ Montrer que $\frac1n\left[g\left(\alpha-\frac1n\right)\right]^n\leqslant J_n\leqslant1$.
   c/ Justifier que $\sqrt[n]{n}=e^{\frac{\ln n}{n}}$ puis montrer que $\lim\limits_{n\to+\infty}\sqrt[n]{J_n}=1$.

> Figure 3 (annexe p. 5/5) : repère orthonormé, abscisses graduées de $-4$ à $2$, ordonnées de $-2$ à $2$. La courbe $(\mathscr{C}_g)$ arrive de la gauche juste sous l'axe des abscisses, descend jusqu'à un minimum en $x=-1$ (point marqué, avec une tangente horizontale dessinée par deux flèches), remonte, passe par l'origine puis croît rapidement. Des pointillés marquent $\beta$ (où $g=\frac12$) et $\alpha$ (où $g=1$), tous deux entre $0$ et $1$, $\beta<\alpha$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1a | Signe de $g'$ | lecture graphique | Lire les variations de $g$ sur la courbe | $g'<0$ sur $]-\infty,-1[$, $g'(-1)=0$, $g'>0$ sur $]-1,+\infty[$ (corr.) | lignes existantes (analyse) + lecture graphique |
| A1b | $g(x)<\frac12$ et $g(x)<1$ | lecture graphique | Lire où la courbe est sous $y=\frac12$, $y=1$ | $]-\infty,\beta[$ et $]-\infty,\alpha[$ (corr.) | lignes existantes (analyse) |
| A2 | $\alpha>\frac12$ | justification/raisonnement | $g\left(\frac12\right)=\frac{\sqrt e}{2}\approx0{,}82<1$ et 1b (ou par l'absurde) | — | lignes existantes (analyse) |
| A3a | $f(\alpha)$, $f(\beta)$ | valeur | Remplacer $g$ par 1 et $\frac12$ | $f(\alpha)=0$, $f(\beta)=\frac14$ (corr.) | lignes existantes (analyse) |
| A3b | $\lim_{-\infty}f$ + interprétation | valeur | $\lim_{-\infty}xe^x=0$ | $0$ ; asymptote $y=0$ en $-\infty$ (corr.) | lignes existantes (analyse) |
| A3c | $\lim_{+\infty}f$, branche infinie | valeur | $f=g(1-g)$ ; $\frac{f(x)}{x}=e^x(1-xe^x)\to-\infty$ | $-\infty$ ; branche parabolique de direction $(O,\vec j)$ (corr.) | lignes existantes (analyse) |
| A4a | $f'(x)=2g'(x)\left(\frac12-g(x)\right)$ | montrer-que | Dérivée de $g-g^2$ | — | lignes existantes (analyse) |
| A4b | Tableau de variation de $f$ | tableau de variation | Signes de $g'$ et de $\frac12-g$ (1a, 1b) | décroît sur $]-\infty,-1]$, croît sur $[-1,\beta]$, décroît sur $[\beta,+\infty[$ ; $f(-1)=-\frac{1+e}{e^2}$, $f(\beta)=\frac14$ (corr.) | tableau de variation |
| A4c | Tracer $(\mathscr{C}_f)$ | tracé de courbe | Points $O$, $(\beta,\frac14)$, $(\alpha,0)$, $(-1,-\frac{1+e}{e^2})$ | — | tracé |
| A5a | $\mathscr{A}=\frac12-\int_0^\alpha xe^{2x}dx$ | montrer-que | $g-f=g^2=x^2e^{2x}$, IPP, $\alpha^2e^{2\alpha}=1$ | — | nouvelle ligne: intégrales (IPP) |
| A5b | $\mathscr{A}=\frac14-\frac1{2\alpha}+\frac1{4\alpha^2}$ | montrer-que | 2e IPP, puis $e^{2\alpha}=\frac1{\alpha^2}$ | $\approx0{,}1456$ u.a. (vérifié) | nouvelle ligne: intégrales (IPP) |
| B1a | $0\leqslant J_n\leqslant\frac{\alpha}{n+1}$ | montrer-que | $x^ne^{nx}\leqslant x^ne^{n\alpha}$ sur $[0,\alpha]$, puis $\alpha^{n+1}e^{n\alpha}=\alpha(\alpha e^\alpha)^n=\alpha$ | — | nouvelle ligne: suite d'intégrales |
| B1b | $\lim J_n$ | valeur | Gendarmes | $0$ (corr.) | nouvelle ligne: suite d'intégrales |
| B2a | Minoration par l'intégrale sur $[\alpha-\frac1n,\alpha]$ | montrer-que | Chasles + positivité ($\alpha-\frac1n\geqslant0$ car $\alpha>\frac12$, $n\geqslant2$) | — | preuve rédigée |
| B2b | $\frac1n\left[g(\alpha-\frac1n)\right]^n\leqslant J_n\leqslant1$ | montrer-que | $g$ croissante positive sur $[\alpha-\frac1n,\alpha]$ ; $\frac{\alpha}{n+1}<1$ | — | preuve rédigée |
| B2c | $\lim\sqrt[n]{J_n}=1$ | valeur | $\sqrt[n]{n}\to1$, $g(\alpha-\frac1n)\to g(\alpha)=1$, gendarmes | $1$ (corr.) | nouvelle ligne: suite d'intégrales |

### Notes
- Long et moyen, Partie B difficile. Question la plus difficile : B1a (voir que $(\alpha e^\alpha)^n=1$ ; l'énoncé ne donne aucune indication) puis B2c.
- A1 (lecture graphique) donne les signes pour A4b ; A2 ($\alpha>\frac12$) sert en B2a ; $g(\alpha)=1$ sert en A5 et B1a. Remarque : $J_2=\int_0^\alpha g^2=\mathscr{A}$ (même intégrale qu'en A5), lien non exploité par le sujet.
- Schéma classique « fonction $g$ donnée par sa courbe, puis $f$ construite à partir de $g$ », « aire par intégrations par parties », « suite d'intégrales encadrée, limite de $\sqrt[n]{J_n}$ ».
- Valeurs utiles (vérifiées) : $\alpha\approx0{,}5671$, $\beta\approx0{,}3517$.

### Correction
- Méthode : lecture des variations sur la courbe ; $\alpha>\frac12$ par l'absurde ou par $g(\frac12)<1$ ; $f=g(1-g)$ pour les limites ; dérivée d'une composée ; aire $=\int_0^\alpha g^2$ calculée par deux intégrations par parties en utilisant $\alpha^2e^{2\alpha}=1$ ; encadrement de $J_n$ par majoration de $e^{nx}$ ; minoration par l'intégrale sur le dernier petit intervalle ; passage à la racine $n$-ième.
- Pas d'erreur de fond trouvée. Vérifications numériques : $\mathscr{A}\approx0{,}14563$ (intégrale numérique et formule concordent), $f(-1)=-\frac{1+e}{e^2}\approx-0{,}5032$, encadrements de B1a et B2b vérifiés pour $n=2,5,20,100$.
- Coquille : en 3b et 3c la courbe de $f$ est appelée $(\zeta)$ au lieu de $(\mathscr{C}_f)$.
- Barème : non imprimé.

## Remarques sur le sujet
- Équilibre : 3 pts arithmétique, 5 pts déplacements/antidéplacements, 4.5 pts complexes, 7.5 pts analyse (exponentielle + intégrales + suite d'intégrales). Pas de probabilités.
- Deux constructions sur annexe (Ex2 : point $A'$ ; Ex3 : points $D$ et $Q$) plus un tracé de courbe (Ex4) : l'app devra proposer une zone de construction ou une version « choisir le bon point ».
- Ex4 Partie A part d'une lecture graphique : bonne entrée pour un élève en difficulté, et compatible avec les lignes d'analyse existantes (signes, variations, limites).
- Ex1 et Ex3 sont courts et très guidés : bons candidats pour une première ligne « arithmétique » et une première ligne « complexes ».
- La Partie B de l'Ex4 (encadrements, racine $n$-ième) demande des preuves rédigées que l'app ne sait pas encore vérifier.
