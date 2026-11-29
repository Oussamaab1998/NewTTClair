# Bac Maths 2022 · session principale

- Source : `~/Downloads/math-22-p.pdf` (6 pages, scan). Annexe à rendre : pages 5/6 et 6/6. Page 5/6 : figure 1 de l'exercice 1 (repère, cercle unité, points A, B, I). Page 6/6 : figure 2 de l'exercice 2 (triangle OAB rectangle isocèle en O, point C).
- Durée 4h, coefficient 4 (as printed).
- Correction : `~/Downloads/correction-math-22-p.pdf` (7 pages). Page 1 vérifiée : en-tête « Mathématiques · Section : Mathématiques · Session principale 2022 », c'est bien la correction de ce sujet.
- Transcription : agent, à relire contre le PDF (reviewed: false).
- Langue des notes : français.

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 3 | 4s-m.nombres-complexes | — | Équation $z^2-2e^{i\theta}z+(e^{2i\theta}-4)=0$, points $M_1$, $M_2$, intersection J, aire maximale | Figure 1 en annexe (p. 5), construction de $M_1$, $M_2$ |
| 2 | 5 | 4s-m.similitudes | 4s-m.deplacements, 4s-m.nombres-complexes | Rotation puis similitude directe $f$ ($f(B)=A$, $f(O)=C$) d'angle $-\frac{5\pi}{6}$ ; centre $\Omega$ par les complexes, projeté orthogonal de B sur (OE) | Figure 2 en annexe (p. 6), constructions de D, E, $\Omega$ |
| 3 | 5,5 | 4s-m.divisibilite | 4s-m.identite-de-bezout | Équation $19u+11v=1$, puis $x^2\equiv x\pmod{209}$ : solutions 0, 1, 77, 133 modulo 209 | aucune |
| 4 | 6,5 | 4s-m.fonction-logarithme | 4s-m.integrales, 4s-m.suites-reelles, 4s-m.derivabilite, 4s-m.continuite-et-limites | $f(x)=\frac{1}{\ln x}$, point fixe $\alpha$, suite d'intégrales $U_n=\int_\alpha^e f^n$, encadrement, IPP, récurrence sur une somme | Tracé de (C) sur la copie (pas d'annexe) |

## Exercice 1 (3 points) · 4s-m.nombres-complexes

### Énoncé
Le plan est rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$.

Soit $\theta\in\,]0,\pi[$. On considère dans $\mathbb{C}$ l'équation $(E) : z^2-2e^{i\theta}z+\left(e^{2i\theta}-4\right)=0$.

1) Résoudre dans $\mathbb{C}$ l'équation (E). On note $z_1$ et $z_2$ les solutions de (E). $z_1$ est tel que $\Re(z_1)<0$.

2) On considère les points A, B, I, $M_1$ et $M_2$ d'affixes respectives $1$, $-1$, $e^{i\theta}$, $z_1$ et $z_2$.
   a) Montrer que I est le milieu du segment $[M_1M_2]$.
   b) Vérifier que $\overrightarrow{IM_1}=\overrightarrow{AB}$.
   c) Dans la **figure 1** de l'annexe jointe, on a placé dans le repère $(O,\vec u,\vec v)$, les points A, B et I.
   Construire les points $M_1$ et $M_2$.

3) a) Montrer que les droites $(AM_2)$ et $(BM_1)$ se coupent au point J d'affixe $\left(-e^{i\theta}\right)$.
   b) Déterminer la valeur du réel $\theta$ telle que l'aire du triangle $JM_1M_2$ soit maximale.

> Figure 1 (annexe p. 5/6) : repère $(O,\vec u,\vec v)$ gradué (1 et 2 sur l'axe des abscisses, 1 et −1 sur l'axe des ordonnées), cercle de centre O et de rayon 1. A (abscisse 1) et B (abscisse −1) sur l'axe des abscisses. I sur le cercle dans le premier quadrant, segment [OI] tracé, angle $\theta$ marqué entre $\vec u$ et [OI].

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Résoudre (E) | ensemble/équation | Discriminant : $\Delta=4e^{2i\theta}-4(e^{2i\theta}-4)=16$ | $z_1=-2+e^{i\theta}$, $z_2=2+e^{i\theta}$ (corr.) | nouvelle ligne: complexes |
| 2a | I milieu de $[M_1M_2]$ | montrer-que | $\frac{z_1+z_2}{2}=e^{i\theta}$ | (corr.) | nouvelle ligne: complexes |
| 2b | $\overrightarrow{IM_1}=\overrightarrow{AB}$ | montrer-que | Affixes des vecteurs : $z_1-z_I=-2=z_B-z_A$ | (corr.) | nouvelle ligne: complexes |
| 2c | Construire $M_1$, $M_2$ | construction (figure) | $M_1$ = translaté de I par $\overrightarrow{AB}$ ; $M_2$ = symétrique de $M_1$ par rapport à I | (corr.) | construction sur annexe ; figure interactive |
| 3a | $(AM_2)\cap(BM_1)=\{J\}$ | montrer-que | $\frac{z_2-z_J}{z_A-z_J}=2$ et $\frac{z_1-z_J}{z_B-z_J}=2$ réels ⇒ alignements | J d'affixe $-e^{i\theta}$ (corr.) | nouvelle ligne: complexes |
| 3b | $\theta$ pour aire maximale | valeur | $\frac{z_1-z_J}{z_2-z_J}=i\tan\frac{\theta}{2}$ ⇒ triangle rectangle en J ; $JM_1=4\sin\frac\theta2$, $JM_2=4\cos\frac\theta2$ ; aire $=4\sin\theta$ | $\theta=\frac{\pi}{2}$ (corr.) | nouvelle ligne: complexes ; figure interactive (curseur $\theta$) |

### Notes
- Difficulté : moyen. La plus dure : 3b (voir l'angle droit en J, puis la formule de l'aire en fonction de $\theta$).
- Liens : 1 ⇒ tout le reste ; 2b ⇒ 2c (construction) ; 3a donne J utilisé en 3b.
- Schéma classique : « équation du second degré à paramètre $e^{i\theta}$, interprétation géométrique, optimisation d'une aire en $\theta$ ».
- Bon candidat pour un curseur $\theta$ dans l'app : les points bougent, l'aire $4\sin\theta$ s'affiche.

### Correction
- Méthode (nos mots) : discriminant constant égal à 16 ; tout se lit par des différences d'affixes ; quotient imaginaire pur ⇒ angle droit ; aire = demi-produit des côtés de l'angle droit.
- Vérifications agent (plusieurs valeurs de $\theta$) : les deux quotients valent 2, $\frac{z_1-z_J}{z_2-z_J}=i\tan\frac\theta2$, aire $=4\sin\theta$. Résultats justes.
- Point faible (pas une erreur de valeur) : en 3a la correction justifie « les droites sont sécantes » par $M_1\notin(AB)$ ; l'argument est court. Il suffit de dire que J appartient aux deux droites et qu'elles sont distinctes.
- Barème : non imprimé.

## Exercice 2 (5 points) · 4s-m.similitudes, 4s-m.deplacements, 4s-m.nombres-complexes

### Énoncé
Le plan est orienté. Dans la **figure 2** de l'annexe jointe,

- OAB est un triangle rectangle et isocèle en O tel que $(\overrightarrow{BO},\overrightarrow{BA})\equiv\frac{\pi}{4}\,[2\pi]$.
- CBA est un triangle isocèle en C tel que $(\overrightarrow{AC},\overrightarrow{AB})\equiv\frac{\pi}{12}\,[2\pi]$.

1) Soit R la rotation de centre B et d'angle $\left(-\frac{\pi}{3}\right)$.
   a) Vérifier que $(\overrightarrow{BC},\overrightarrow{BO})\equiv-\frac{\pi}{3}\,[2\pi]$.
   b) On note $D=R(C)$. Justifier que les points O, D et B sont alignés et construire le point D.
   c) Montrer que le triangle ACD est rectangle et isocèle en C.

2) Soit f la similitude directe telle que $f(B)=A$ et $f(O)=C$.
   a) Montrer que $f(A)=D$.
   b) Montrer qu'une mesure de l'angle de f est $\left(-\frac{5\pi}{6}\right)$.
   c) Soit $E=f(D)$. Vérifier que le point E est un point de la droite (AC).
   d) Montrer que $(\overrightarrow{DA},\overrightarrow{DE})\equiv\frac{\pi}{6}\,[2\pi]$ puis construire le point E.
   e) Soit $\Omega$ le centre de f. Montrer que $(\overrightarrow{\Omega B},\overrightarrow{\Omega E})\equiv-\frac{\pi}{2}\,[2\pi]$.

3) On suppose $OA=OB=1$ et on rapporte le plan au repère orthonormé direct $(O,\overrightarrow{OA},\overrightarrow{OB})$.
   a) On note $z_C$ l'affixe du point C. Montrer que $\arg(z_C)\equiv\frac{\pi}{4}\,[2\pi]$.
   b) Soit $z'=az+b$ l'expression complexe de f où a et b sont deux nombres complexes.
   Montrer que $a\,i+b=1$ et que $z_C=b$.
   c) On note $z_\Omega$ l'affixe de $\Omega$. Vérifier que $z_\Omega\neq0$ et montrer que $\frac{z_\Omega-i}{z_\Omega}=\frac{1-i}{b}$.
   En déduire que $(\overrightarrow{\Omega O},\overrightarrow{\Omega B})\equiv-\frac{\pi}{2}\,[2\pi]$.

4) Montrer que le point $\Omega$ est le projeté orthogonal du point B sur la droite (OE) et le construire.

> Figure 2 (annexe p. 6/6) : O en bas à gauche avec l'angle droit marqué, A en bas à droite ([OA] horizontal), B en haut au-dessus de O ([OB] vertical). Segment [BA] tracé. C est de l'autre côté de (AB) par rapport à O, à peu près au milieu-droit de la figure (sur la médiatrice de [AB], puisque CA = CB) ; segments [BC] et [CA] tracés. Angle $\frac{\pi}{4}$ marqué en B entre [BO] et [BA] ; angle $\frac{\pi}{12}$ marqué en A entre [AC] et [AB]. D, E, $\Omega$ ne sont pas sur la figure.
> Coordonnées utiles (calcul agent, repère de la question 3) : $z_C=\frac{3-\sqrt3}{2}(1+i)$, $z_D=(2-\sqrt3)\,i$, $z_E=(\sqrt3-1)+(2\sqrt3-3)\,i$, $a=-\frac{3-\sqrt3}{2}-\frac{\sqrt3-1}{2}\,i$ (rapport $|a|=\sqrt3-1$), $z_\Omega\approx0{,}452+0{,}287\,i$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $(\overrightarrow{BC},\overrightarrow{BO})$ | valeur | Chasles : $(\overrightarrow{BC},\overrightarrow{BA})+(\overrightarrow{BA},\overrightarrow{BO})=-\frac{\pi}{12}-\frac{\pi}{4}$ | $-\frac{\pi}{3}$ (corr.) | nouvelle ligne: angles orientés ; figure interactive |
| 1b | O, D, B alignés ; construire D | construction (figure) | $(\overrightarrow{BO},\overrightarrow{BD})\equiv0$ ; D sur [BO] avec $BD=BC$ | (corr.) | construction sur annexe |
| 1c | ACD rectangle isocèle en C | montrer-que | BCD équilatéral ⇒ $CD=CB=CA$ ; $(\overrightarrow{CD},\overrightarrow{CA})=-\frac{\pi}{3}+\frac{5\pi}{6}=\frac{\pi}{2}$ | (corr.) | preuve rédigée ; figure interactive |
| 2a | $f(A)=D$ | montrer-que | Image du triangle direct OBA rectangle isocèle en O = triangle direct C A f(A) rectangle isocèle en C ; comparer avec CAD | (corr.) | nouvelle ligne: similitudes |
| 2b | Angle de f | valeur | Angle $=(\overrightarrow{BO},\overrightarrow{AC})=\frac{\pi}{4}-\frac{\pi}{12}+\pi$ | $-\frac{5\pi}{6}$ (corr.) | nouvelle ligne: similitudes |
| 2c | $E\in(AC)$ | montrer-que | $D\in(BO)$ ⇒ $f(D)\in f((BO))=(AC)$ | (corr.) | nouvelle ligne: similitudes |
| 2d | $(\overrightarrow{DA},\overrightarrow{DE})\equiv\frac\pi6$ ; construire E | construction (figure) | $(\overrightarrow{AD},\overrightarrow{DE})\equiv-\frac{5\pi}{6}$ (angle de f) puis ajouter $\pi$ | (corr.) | construction sur annexe |
| 2e | $(\overrightarrow{\Omega B},\overrightarrow{\Omega E})\equiv-\frac\pi2$ | montrer-que | $f\circ f\circ f(B)=E$, angle $3\times(-\frac{5\pi}{6})\equiv-\frac{\pi}{2}$ | (corr.) | nouvelle ligne: similitudes |
| 3a | $\arg z_C=\frac\pi4$ | montrer-que | (OC) médiatrice de [AB] = bissectrice de $\widehat{AOB}$ | (corr.) | nouvelle ligne: complexes |
| 3b | $ai+b=1$, $z_C=b$ | montrer-que | Écrire $f(B)=A$ et $f(O)=C$ | (corr.) | nouvelle ligne: complexes |
| 3c | $z_\Omega\neq0$ ; quotient ; angle | montrer-que | $f(O)=C\neq O$ ; $z_\Omega=\frac{b}{1-a}$ ; $\arg(1-i)-\arg b=-\frac\pi4-\frac\pi4$ | $(\overrightarrow{\Omega O},\overrightarrow{\Omega B})\equiv-\frac\pi2$ (corr.) | nouvelle ligne: complexes |
| 4 | $\Omega$ projeté de B sur (OE) ; construire | construction (figure) | 2e + 3c : $\Omega$, O, E alignés et $(\Omega B)\perp(OE)$ | (corr.) | construction sur annexe |

### Notes
- Difficulté : difficile. La plus dure : 2a (reconnaître l'image d'un triangle rectangle isocèle) et 2e (passer par $f\circ f\circ f$).
- Liens : 1a ⇒ 1b ⇒ 1c ⇒ 2a ; 2a + 2b ⇒ 2d ; 2a et 2c donnent la chaîne $B\to A\to D\to E$ utilisée en 2e ; 3a ⇒ 3c ; 2e + 3c ⇒ 4.
- Schéma classique : « rotation pour fabriquer un point, similitude directe définie par deux points, itérée trois fois, centre retrouvé par l'écriture complexe ».
- Le même centre $\Omega$ est atteint par deux chemins (angles en 2e, complexes en 3c) puis réuni en 4.

### Correction
- Méthode (nos mots) : sommes d'angles orientés dans les deux triangles ; D sur [BO] ; triangle équilatéral BCD ; f transporte le triangle rectangle isocèle OBA sur CAD ; angle de f lu sur $(\overrightarrow{BO},\overrightarrow{AC})$ ; $f^3$ envoie B sur E ; en complexes, $z_\Omega=\frac{b}{1-a}$.
- Vérifications agent (coordonnées) : $(\overrightarrow{AC},\overrightarrow{AB})=\frac\pi{12}$, $(\overrightarrow{BC},\overrightarrow{BO})=-\frac\pi3$, $\frac{z_D-z_C}{z_A-z_C}=-i$ (ACD rectangle isocèle en C), $f(A)=D$, angle de $a$ $=-\frac{5\pi}{6}$, $E\in(AC)$, $(\overrightarrow{DA},\overrightarrow{DE})=\frac\pi6$, les deux angles en $\Omega$ valent $-\frac\pi2$, $\Omega\in(OE)$ et $(B\Omega)\perp(OE)$. Pas d'erreur trouvée.
- Barème : non imprimé.

## Exercice 3 (5,5 points) · 4s-m.divisibilite, 4s-m.identite-de-bezout

### Énoncé
**Partie A**

Soit dans $\mathbb{Z}\times\mathbb{Z}$ l'équation $(E) : 19u+11v=1$.

1) a) Vérifier que $(-4,7)$ est une solution de (E).
   b) Résoudre dans $\mathbb{Z}\times\mathbb{Z}$ l'équation (E).

2) a) Montrer que $u=7$ est l'unique entier appartenant à $\{1,2,\dots,10\}$ tel que $19u\equiv1\pmod{11}$.
   b) Montrer de même que $v=7$ est l'unique entier appartenant à $\{1,2,\dots,18\}$ tel que $11v\equiv1\pmod{19}$.

**On considère dans $\mathbb{Z}$ l'équation $(E_{209}) : x^2\equiv x\pmod{209}$.**

**Partie B**

1) Vérifier que les entiers 0 et 1 sont des solutions de $(E_{209})$.

2) Décomposer 209 en produit de facteurs premiers.

3) Montrer que 133 et 77 sont des solutions de $(E_{209})$.

4) Soit x une solution de $(E_{209})$.
   a) Montrer que 19 divise $x(x-1)$ et 11 divise $x(x-1)$.
   b) Vérifier que x et $(x-1)$ sont premiers entre eux.

5) Soit x une solution de $(E_{209})$ appartenant à $\{2,3,\dots,208\}$.
   a) Montrer que 19 divise x ou 11 divise x.
   b) On suppose que $x=19k$ où k est un entier.
   Montrer que 11 divise $(x-1)$ puis déduire que $x=133$.
   c) On suppose que 11 divise x. Montrer que $x=77$.

6) Déterminer les solutions de $(E_{209})$ appartenant à $\{0,1,\dots,208\}$.

**Partie C**

Soit y un entier et x son reste modulo 209.

1) Montrer que y est une solution de $(E_{209})$ si et seulement si x est une solution de $(E_{209})$.

2) Donner alors les solutions dans $\mathbb{Z}$ de l'équation $(E_{209})$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1a | $(-4,7)$ solution | valeur | $19\times(-4)+11\times7=-76+77=1$ | (corr.) | nouvelle ligne: arithmétique (vérification de calcul) |
| A1b | Résoudre (E) | ensemble/équation | Soustraire la solution particulière ; lemme de Gauss ($19\wedge11=1$) | $\{(-4+11k,\ 7-19k),\ k\in\mathbb Z\}$ (corr.) | nouvelle ligne: Bézout / Gauss |
| A2a | $u=7$ unique dans $\{1..10\}$ | montrer-que | $19\times7=133=12\times11+1$ ; unicité : 19 inversible modulo 11 (ou lien avec A1b) | $u=7$ (corr.) | nouvelle ligne: arithmétique |
| A2b | $v=7$ unique dans $\{1..18\}$ | montrer-que | $11\times7=77=4\times19+1$ | $v=7$ (corr.) | nouvelle ligne: arithmétique |
| B1 | 0 et 1 solutions | valeur | Calcul direct | (corr.) | nouvelle ligne: arithmétique |
| B2 | Décomposer 209 | valeur | Essais de divisions | $209=11\times19$ (corr.) | nouvelle ligne: arithmétique |
| B3 | 133 et 77 solutions | montrer-que | $133^2=84\times209+133$ ; $77^2=28\times209+77$ | (corr., vérifié) | nouvelle ligne: arithmétique |
| B4a | 19 et 11 divisent $x(x-1)$ | montrer-que | $209\mid x(x-1)$ et 19, 11 divisent 209 | (corr.) | nouvelle ligne: arithmétique |
| B4b | $x\wedge(x-1)=1$ | justification/raisonnement | Un diviseur commun divise $x-(x-1)=1$ | (corr.) | nouvelle ligne: arithmétique |
| B5a | 19 divise x ou 11 divise x | justification/raisonnement | Par l'absurde : sinon $209\mid x-1$ avec $1\le x-1\le207$ | (corr.) | preuve rédigée |
| B5b | $x=19k$ ⇒ $x=133$ | montrer-que | 11 ne divise pas x (sinon $209\mid x$) donc $11\mid x-1$ ; $19k\equiv1\pmod{11}$, $k\in\{1..10\}$ ⇒ $k=7$ (A2a) | $x=133$ (corr.) | nouvelle ligne: arithmétique |
| B5c | $11\mid x$ ⇒ $x=77$ | montrer-que | Même raisonnement avec A2b : $11p\equiv1\pmod{19}$, $p=7$ | $x=77$ (corr.) | nouvelle ligne: arithmétique |
| B6 | Solutions dans $\{0..208\}$ | ensemble/équation | Regrouper B1, B3, B5 | $\{0,1,77,133\}$ (corr., vérifié par balayage) | nouvelle ligne: arithmétique |
| C1 | y solution ⇔ son reste solution | montrer-que | $y\equiv x$ ⇒ $y^2-y\equiv x^2-x\pmod{209}$ | (corr.) | nouvelle ligne: arithmétique |
| C2 | Solutions dans $\mathbb Z$ | ensemble/équation | Restes possibles 0, 1, 77, 133 | $\{209k,\ 1+209k,\ 77+209k,\ 133+209k,\ k\in\mathbb Z\}$ (corr.) | nouvelle ligne: arithmétique |

### Notes
- Difficulté : moyen. La plus dure : B5b (voir pourquoi 11 divise $x-1$ et pourquoi $k\le10$, puis utiliser A2a).
- Liens : A2a ⇒ B5b (k = 7) ; A2b ⇒ B5c (p = 7) ; B2 ⇒ B4a ; B4b ⇒ B5 ; B1 + B3 + B5 ⇒ B6 ⇒ C2.
- Schéma classique : « équation de Bézout $au+bv=1$, inverses modulaires, puis équation $x^2\equiv x$ modulo un produit de deux premiers (idempotents) ».
- Remarque : 77 et 133 sont exactement les nombres $11\times7$ et $19\times7$ fabriqués en Partie A ($77+133=210=209+1$). Bonne question « pourquoi » pour l'app.

### Correction
- Méthode (nos mots) : solution particulière puis Gauss pour A1b ; vérifications directes ; $x^2-x=x(x-1)$ ; deux entiers consécutifs sont premiers entre eux ; raisonnement par cas sur le facteur premier qui divise x, borné par l'intervalle.
- Vérifications agent : balayage de 0 à 208, solutions exactement 0, 1, 77, 133 ; $19\times7\equiv1\pmod{11}$, $11\times7\equiv1\pmod{19}$.
- Coquille : en B5b la correction écrit « $19k\equiv1\pmod{11}$ d'après Partie A 2) b) ». C'est la Partie A 2) a) ($19u\equiv1\pmod{11}$). La valeur $k=7$ est juste. (En B5c, la référence A 2) b) est correcte.)
- Barème : non imprimé.

## Exercice 4 (6,5 points) · 4s-m.fonction-logarithme, 4s-m.integrales, 4s-m.suites-reelles, 4s-m.derivabilite, 4s-m.continuite-et-limites

### Énoncé
**Partie A**

Soit f la fonction définie sur $]1,+\infty[$ par $f(x)=\frac{1}{\ln x}$.

On note (C) sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1) Calculer $\lim_{x\to+\infty}f(x)$ et $\lim_{x\to1^+}f(x)$. Interpréter graphiquement.

2) a) Montrer pour tout $x>1$, $f'(x)=\frac{-1}{x\ln^2x}$.
   b) Dresser le tableau de variation de f.
   c) Tracer (C).

3) Montrer que l'équation $f(x)=x$ possède sur $]1,+\infty[$ une unique solution $\alpha$ et que $\alpha<e$.

**Partie B**

1) Soit $n\in\mathbb{N}^*$. Pour tout $x>1$, on pose $F(x)=\int_\alpha^x\left(f(t)\right)^n dt$ et $H(x)=\int_{\ln\alpha}^{\ln x}\frac{e^t}{t^n}\,dt$.
   a) Montrer que H est dérivable sur $]1,+\infty[$ et calculer $H'(x)$.
   b) En déduire que pour tout $x>1$, $H(x)=F(x)$.

2) On pose pour tout entier $n\ge1$, $U_n=\int_\alpha^e\left(f(t)\right)^n dt$.
   a) Vérifier que pour tout $n\ge1$, $U_n=\int_{\ln\alpha}^{1}\frac{e^t}{t^n}\,dt$.
   b) En déduire que pour tout $n\ge2$, $\frac{\alpha^n-\alpha}{n-1}\le U_n\le\frac{e}{n-1}\left(\alpha^{n-1}-1\right)$.
   c) Montrer que $\lim_{n\to+\infty}\frac{\alpha^n}{n}=+\infty$ puis déterminer $\lim_{n\to+\infty}U_n$.
   d) Calculer $\lim_{n\to+\infty}\frac{U_n}{\alpha^n}$.

3) Pour tout entier $n\ge1$, on pose $S_n=\sum_{k=1}^{k=n}(k-2)\,U_k$.
   a) En intégrant par parties, montrer que pour tout $n\ge1$, $U_n=e-\alpha^{n+1}+n\,U_{n+1}$.
   b) Montrer par récurrence que pour tout $n\ge1$, $S_n=\frac{\alpha^{n+1}-\alpha^2}{\alpha-1}+(1-n)e-U_n$.
   c) Déterminer alors $\lim_{n\to+\infty}\frac{S_n}{\alpha^n}$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1 | Deux limites, interprétation | valeur | $\ln x\to+\infty$ ; $\ln x\to0^+$ | $0$ (asymptote $y=0$ en $+\infty$) ; $+\infty$ (asymptote verticale $x=1$) | lignes existantes (analyse) |
| A2a | $f'(x)$ | montrer-que | Dérivée de $\frac1u$ | $-\frac{1}{x\ln^2x}$ (corr.) | lignes existantes (analyse) |
| A2b | Tableau de variation | tableau de variation | $f'<0$ | strictement décroissante de $+\infty$ à 0 sur $]1,+\infty[$ | tableau de variation |
| A2c | Tracer (C) | tracé de courbe | Deux asymptotes, décroissance | (corr.) | tracé |
| A3 | Unique $\alpha$, $\alpha<e$ | justification/raisonnement | $g(x)=f(x)-x$ strictement décroissante, bijection sur $\mathbb R$ ; $g(e)=1-e<0$ | $\alpha$ unique, $\alpha\approx1{,}763$ (valeur : calcul agent) | lignes existantes (analyse) (TVI / bijection) |
| B1a | $H'(x)$ | valeur | Intégrale à borne $\ln x$ : $H'(x)=\frac1x\cdot\frac{e^{\ln x}}{(\ln x)^n}$ | $\frac{1}{\ln^nx}$ (corr.) | nouvelle ligne: intégrale fonction de sa borne |
| B1b | $H=F$ | montrer-que | $F'=H'$ et $F(\alpha)=H(\alpha)=0$ | (corr.) | nouvelle ligne: intégrales ; preuve rédigée |
| B2a | Autre écriture de $U_n$ | montrer-que | $U_n=F(e)=H(e)$ | (corr.) | nouvelle ligne: intégrales |
| B2b | Encadrement de $U_n$ | montrer-que | $\alpha\le e^t\le e$ sur $[\ln\alpha,1]$ ; $\int_{\ln\alpha}^1t^{-n}dt=\frac{\alpha^{n-1}-1}{n-1}$ car $\ln\alpha=\frac1\alpha$ | (corr.) | nouvelle ligne: suites d'intégrales ; preuve rédigée |
| B2c | $\frac{\alpha^n}{n}\to+\infty$ ; $\lim U_n$ | valeur | $\frac{\alpha^n}{n}=\frac{e^{n\ln\alpha}}{n\ln\alpha}\ln\alpha$ ; minoration | $+\infty$ ; $+\infty$ (corr.) | nouvelle ligne: suites |
| B2d | $\lim\frac{U_n}{\alpha^n}$ | valeur | Diviser l'encadrement par $\alpha^n$ ; gendarmes | 0 (corr.) | nouvelle ligne: suites |
| B3a | Relation par IPP | montrer-que | $u=t^{-n}$, $v'=e^t$ ; $\frac{\alpha}{(\ln\alpha)^n}=\alpha^{n+1}$ | (corr., vérifié numériquement) | nouvelle ligne: intégration par parties |
| B3b | Formule de $S_n$ | récurrence | $S_{n+1}=S_n+(n-1)U_{n+1}$ et B3a | (corr., vérifié pour n = 1, 2, 5) | récurrence |
| B3c | $\lim\frac{S_n}{\alpha^n}$ | valeur | Diviser par $\alpha^n$ ; $\frac{n}{\alpha^n}\to0$, $\frac{U_n}{\alpha^n}\to0$ | $\frac{\alpha}{\alpha-1}\approx2{,}31$ (corr. ; valeur numérique : calcul agent) | nouvelle ligne: suites |

### Notes
- Difficulté : Partie A facile, Partie B difficile. La plus dure : B2b (il faut voir que $\ln\alpha=\frac1\alpha$, donc $(\ln\alpha)^{1-n}=\alpha^{n-1}$) et B3b (récurrence avec la relation B3a).
- Liens : A3 ($f(\alpha)=\alpha$, donc $\ln\alpha=\frac1\alpha$) sert en B2b et B3a ; A3 ($\alpha<e$) sert en B2b ($\ln\alpha<1$) ; B1 ⇒ B2a ⇒ B2b ⇒ B2c ⇒ B2d ; B3a ⇒ B3b ⇒ B3c ; B2d sert en B3c.
- Schéma classique : « étude courte d'une fonction ln, point fixe $\alpha$, intégrale à paramètre transformée par changement de variable (via dérivation), suite d'intégrales encadrée, relation de récurrence par IPP, somme télescopique par récurrence ».
- Le changement de variable est caché : on passe par $H'=F'$ au lieu d'un changement de variable direct (hors programme).

### Correction
- Méthode (nos mots) : A classique ; $g=f-\mathrm{id}$ pour $\alpha$. B : dériver H, même dérivée que F, même valeur en $\alpha$ ; encadrer $e^t$ ; puissance de $\alpha$ via $\ln\alpha=\frac1\alpha$ ; IPP ; récurrence.
- Vérifications agent : $\alpha\approx1{,}7632$ avec $\alpha\ln\alpha=1$ ; $U_1\approx1{,}226$, $U_2\approx1{,}617$ dans $[1{,}346;\,2{,}075]$, $U_5\approx4{,}343$ dans l'encadrement ; relation B3a et formule de $S_n$ justes pour n = 1, 2, 5 ; $\frac{\alpha}{\alpha-1}\approx2{,}310$.
- Erreurs :
  - A1 : la correction écrit « la droite $x=0$ est une asymptote ». Faux : c'est la droite $x=1$ (limite en $1^+$).
  - A2b : le tableau de variation commence à $x=0$. Il doit commencer à $x=1$ (domaine $]1,+\infty[$), double barre en 1.
  - A1, A2c : la correction nomme la courbe $(\zeta)$ ; le sujet l'appelle (C). Sans effet sur les maths.
  - B3c : la correction écrit $\frac{S_n}{\alpha^n}=\dots+\frac{n}{\alpha^n}\left(\frac1\alpha-1\right)e-\dots$ ; il faut $\frac{n}{\alpha^n}\left(\frac1n-1\right)e$ (soit $\frac{(1-n)e}{\alpha^n}$). La limite $\frac{\alpha}{\alpha-1}$ reste juste.
- Barème : non imprimé.

## Remarques sur le sujet
- Équilibre : complexes 3 pts, similitudes 5 pts (avec une question 3 en complexes), arithmétique 5,5 pts, analyse 6,5 pts. Pas de probabilités cette année en session principale.
- Deux annexes à rendre (figures 1 et 2) avec quatre constructions ($M_1$, $M_2$, D, E, $\Omega$) : l'app doit savoir faire « construire sur la figure ».
- Ex2 et Ex1 croisent géométrie et complexes ; une ligne « complexes » servirait aux deux.
- Ex3 est long (15 sous-questions) mais très guidé ; bon premier exercice pour une ligne « arithmétique » (Bézout, inverses modulaires, Gauss).
- Ex4 : seule la Partie A (limites, dérivée, tableau, $\alpha$) est jouable avec les lignes actuelles ; la Partie B (intégrales à paramètre, encadrement, IPP, récurrence) demande de nouvelles lignes.
- La correction a des fautes dans l'Ex4 (asymptote $x=0$ au lieu de $x=1$, tableau qui commence à 0) : l'app ne doit pas les reprendre.
