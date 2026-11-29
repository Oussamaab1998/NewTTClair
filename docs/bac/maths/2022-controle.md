# Bac Maths 2022 · session de contrôle

- Source : `~/Downloads/math-22-c.pdf` (5 pages, scan). Annexe à rendre : page 5/5, la figure de l'exercice 1 (triangles OEB et OEF, point I).
- Durée 4h, coefficient 4 (as printed).
- Correction : `~/Downloads/correction-math-22-c.pdf` (6 pages). Page 1 vérifiée : en-tête « Mathématiques · Section : Mathématiques · Session de contrôle 2022 », c'est bien la correction de ce sujet.
- Transcription : agent, à relire contre le PDF (reviewed: false).
- Langue des notes : français.

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5,5 | 4s-m.similitudes | 4s-m.deplacements, 4s-m.isometries-du-plan | Rotation = composée de deux symétries, similitude directe $f=h\circ R$, puis similitude indirecte $g$ (centre, axe) dans une figure de triangles rectangles d'angle $\frac{\pi}{6}$ | Figure en annexe (p. 5), construction de $\Omega$ dessus |
| 2 | 3,5 | 4s-m.probabilites | — | Urne $-1,0,0,1,2$, tirage simultané de deux boules, loi du produit, puis loi binomiale | aucune |
| 3 | 4 | 4s-m.divisibilite | 4s-m.identite-de-bezout | Équation $x^3\equiv1 \pmod p$ : une seule classe si $p\equiv2\pmod 3$ (Fermat), trois classes pour $p=43$ | aucune |
| 4 | 7 | 4s-m.fonction-exponentielle | 4s-m.integrales, 4s-m.fonctions-reciproques, 4s-m.suites-reelles, 4s-m.derivabilite | Étude de $f(x)=\frac{e^x}{1+e^{2x}}$, $F(x)=\int_0^{\ln x}f$ égale à $\arctan x-\frac{\pi}{4}$ (via $\tan^{-1}$), aire, suite d'intégrales $I_n$ | Tracé de $(\zeta)$ sur la copie (pas d'annexe) |

## Exercice 1 (5,5 points) · 4s-m.similitudes, 4s-m.deplacements, 4s-m.isometries-du-plan

### Énoncé
Le plan est orienté. Dans la figure de l'annexe jointe,

- Le triangle OEB est rectangle en B et tel que $(\overrightarrow{OE},\overrightarrow{OB})\equiv\frac{\pi}{6}\,[2\pi]$.
- Le triangle OEF est rectangle en E et tel que $(\overrightarrow{FE},\overrightarrow{FO})\equiv\frac{\pi}{6}\,[2\pi]$.
- Le point I est le milieu du segment $[OF]$.

1) On pose $R=S_{(OE)}\circ S_{(OB)}$.
   a) Justifier que R est la rotation de centre O et d'angle $\left(-\frac{\pi}{3}\right)$.
   b) Montrer que $R(E)=I$.

2) Soit h l'homothétie de centre O et de rapport 2. On pose $f=h\circ R$.
   a) Montrer que $f(E)=F$.
   b) Montrer que f est une similitude directe dont on déterminera les éléments caractéristiques.

3) La médiatrice du segment $[IE]$ coupe la droite $(BE)$ en un point A.
   a) Montrer que $f(B)=A$.
   b) Vérifier que $EA=EO$. Montrer alors que le quadrilatère AEIF est un losange.

4) Soit g la similitude indirecte telle que $g(B)=A$ et $g(E)=F$.
   On désigne par $\Omega$ le centre de g et on pose $K=g(F)$.
   a) Montrer que le rapport de g est égal à 2.
   b) Justifier que $(\overrightarrow{FE},\overrightarrow{FA})\equiv(\overrightarrow{EA},\overrightarrow{EF})\,[2\pi]$.
   c) En déduire que $(\overrightarrow{FE},\overrightarrow{FK})\equiv\pi\,[2\pi]$ puis que $F\in[EK]$.
   d) Montrer que le point $\Omega$ appartient à la droite $(EF)$ privée du segment $[EF]$.
   e) En déduire l'axe de g.
   f) Construire le point $\Omega$.

5) a) Montrer que $g\big((\Omega I)\big)=(\Omega A)$.
   b) Montrer que les points $\Omega$, B et I sont alignés.

> Figure (annexe p. 5/5) : O en bas, E au-dessus de O (segment [OE] vertical). B est à gauche de [OE], le triangle OEB a un angle droit marqué en B et l'angle $\frac{\pi}{6}$ marqué en O entre [OE] et [OB]. F est à droite de E sur l'horizontale passant par E ; angle droit marqué en E, angle $\frac{\pi}{6}$ marqué en F entre [FE] et [FO]. I est marqué au milieu de [OF]. Segments tracés : [OB], [BE], [OE], [EF], [OF]. Les points A, $\Omega$, K ne sont pas sur la figure.
> Coordonnées utiles (calcul agent, repère avec O=0, E=i) : $B=-\frac{\sqrt3}{4}+\frac34 i$, $F=\sqrt3+i$, $I=\frac{\sqrt3}{2}+\frac12 i$, $A=\frac{\sqrt3}{2}+\frac32 i$, $\Omega=-\sqrt3+i$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Nature de $R=S_{(OE)}\circ S_{(OB)}$ | justification/raisonnement | Composée de deux symétries d'axes sécants en O : rotation de centre O d'angle $2(\overrightarrow{OB},\overrightarrow{OE})$ | $R=r(O,-\frac{\pi}{3})$ (corr.) | nouvelle ligne: isométries ; figure interactive |
| 1b | $R(E)=I$ | montrer-que | I milieu de l'hypoténuse : $IO=IE$ ; angle en O égal à $\frac{\pi}{3}$ ⇒ OEI équilatéral ; $OE=OI$ et $(\overrightarrow{OE},\overrightarrow{OI})\equiv-\frac{\pi}{3}$ | $R(E)=I$ (corr.) | nouvelle ligne: isométries ; figure interactive |
| 2a | $f(E)=F$ | montrer-que | $f(E)=h(I)$ et $\overrightarrow{OF}=2\overrightarrow{OI}$ | $f(E)=F$ (corr.) | nouvelle ligne: similitudes |
| 2b | Nature et éléments de f | valeur | Homothétie de rapport positif ∘ rotation de même centre | similitude directe de centre O, rapport 2, angle $-\frac{\pi}{3}$ (corr.) | nouvelle ligne: similitudes |
| 3a | $f(B)=A$ | montrer-que | (OA) bissectrice de l'angle $\widehat{EOI}$ (OEI équilatéral) ⇒ $(\overrightarrow{OB},\overrightarrow{OA})\equiv-\frac{\pi}{3}$ ; triangle OBA rectangle en B : $OA=\frac{OB}{\cos\frac{\pi}{3}}=2OB$ | $f(B)=A$ (corr.) | nouvelle ligne: similitudes ; figure interactive |
| 3b | $EA=EO$ ; AEIF losange | montrer-que | Triangle EOA isocèle (deux angles $\frac{\pi}{6}$) ; $AF=2BE=EO$ ; $IE=IF=EO$ | $AF=AE=EI=IF$ (corr.) | preuve rédigée ; figure interactive |
| 4a | Rapport de g | valeur | $AF=k\cdot BE$ et $AF=2BE$ (car $f(B)=A$, $f(E)=F$) | 2 (corr.) | nouvelle ligne: similitudes |
| 4b | Égalité d'angles | justification/raisonnement | AEF isocèle en A (côtés du losange) | (corr.) | preuve rédigée |
| 4c | $(\overrightarrow{FE},\overrightarrow{FK})\equiv\pi$, $F\in[EK]$ | montrer-que | Une similitude indirecte change les angles en leurs opposés ; $E\in[BA]$ ; somme d'angles | $F\in[EK]$ (corr.) | preuve rédigée ; figure interactive |
| 4d | $\Omega\in(EF)\setminus[EF]$ | montrer-que | $g\circ g=h(\Omega,4)$ ⇒ $\overrightarrow{\Omega K}=4\overrightarrow{\Omega E}$ | (corr.) | nouvelle ligne: similitudes |
| 4e | Axe de g | valeur | L'axe porte la bissectrice intérieure de $\widehat{E\Omega F}$ ; E, F du même côté de $\Omega$ | axe = $(EF)$ (corr.) | nouvelle ligne: similitudes |
| 4f | Construire $\Omega$ | construction (figure) | $\Omega F=2\,\Omega E$ avec $\Omega$ hors de [EF] ⇒ $\Omega$ symétrique de F par rapport à E | $\Omega=S_E(F)$ (corr.) | construction sur annexe |
| 5a | $g((\Omega I))=(\Omega A)$ | montrer-que | Forme réduite $g=h(\Omega,2)\circ S_{(EF)}$ ; $S_{(EF)}(I)=A$ (diagonales du losange) | (corr.) | nouvelle ligne: similitudes |
| 5b | $\Omega$, B, I alignés | montrer-que | Appliquer $g^{-1}$ aux points alignés A, $\Omega$, $g(I)$ | (corr.) | preuve rédigée |

### Notes
- Difficulté : difficile pour un élève moyen. La plus dure : 4c (jeu d'angles orientés avec une similitude indirecte) puis 4d (passer par $g\circ g$).
- Liens : 1b ⇒ 2a ⇒ 2b ; 2b + 3a donnent A ; 3b (losange) sert en 4b et en 5a ; 4a sert en 4d (rapport 4 de $g\circ g$) ; 4d + 4e ⇒ 4f ; 5a ⇒ 5b.
- Schéma classique : « composée de symétries = rotation », « similitude directe de même centre $h\circ R$ », puis « similitude indirecte définie par deux points : rapport, centre via $g\circ g$, axe, forme réduite ».
- Tout se joue sur la figure ; un élève sans la figure en tête est perdu. Les angles $\frac{\pi}{6}$ et $\frac{\pi}{3}$ reviennent partout.

### Correction
- Méthode (nos mots) : 1) angle de la composée = deux fois l'angle entre les axes ; OEI est équilatéral. 2) f a le centre et l'angle de R et le rapport de h. 3) on montre que (OA) coupe l'angle EOI en deux, puis on calcule OA dans le triangle rectangle OBA. 4) même rapport pour f et g (mêmes images de B et E) ; angles opposés pour g ; $g\circ g$ est une homothétie de rapport 4 de centre $\Omega$ ; axe = (EF) ; $\Omega$ est le symétrique de F par rapport à E. 5) écrire g sous forme réduite.
- Vérifications agent (coordonnées) : $R(E)=I$, $EA=EO=1$, quatre côtés du losange égaux à 1, rapport de g = 2, $\Omega=2E-F$, $(\overrightarrow{FE},\overrightarrow{FK})=\pi$, $E\in[BA]$ ($\overrightarrow{EA}=2\overrightarrow{BE}$), $g(I)\in(\Omega A)$, $\Omega$, B, I alignés : tout est juste.
- Petite coquille : en 5a la correction écrit « $= =$ » (double signe égal). Sans effet.
- Barème : non imprimé.

## Exercice 2 (3,5 points) · 4s-m.probabilites

déjà dans l'app : `bac2022c-ex2`, toutes les questions (1a, 1b, 2a, 2b, 3a, 3b). Notes détaillées dans `docs/exercises/EX2_PROBABILITY.md`. Rien à construire pour cet exercice.

### Énoncé
On dispose d'une urne contenant cinq boules portant les numéros $-1,0,0,1,2$.

Toutes les boules sont indiscernables au toucher.

**Une épreuve consiste à tirer simultanément et au hasard deux boules de l'urne.**

1) On considère les évènements :
   A : « Les deux boules tirées sont de même numéro. »
   B : « Avoir au moins une boule numérotée 0. »
   a) Calculer la probabilité de l'évènement A.
   b) Montrer que la probabilité de l'évènement B est égale à $\frac{7}{10}$.

2) On désigne par X la variable aléatoire égale au produit des numéros des boules tirées.
   a) Déterminer la loi de probabilité de X.
   b) Calculer l'espérance et la variance de X.

3) Une expérience consiste à répéter l'épreuve précédente n fois de suite $(n\ge2)$ en remettant à chaque fois les boules tirées dans l'urne. On désigne par Y la variable aléatoire égale au nombre de fois où l'on obtient au moins une boule numérotée 0.
   a) Déterminer $P(Y=1)$.
   b) Déterminer la plus petite valeur de n pour que le nombre moyen de fois où l'on obtient au moins une boule numérotée 0 soit supérieur ou égal à 5.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $p(A)$ | loi/probabilité | Dénombrement : $C_5^2=10$ tirages, un seul $\{0,0\}$ | $\frac{1}{10}$ (corr.) | lignes existantes (proba) — déjà construit |
| 1b | $p(B)=\frac{7}{10}$ | montrer-que | Contraire : aucune boule 0, $C_3^2=3$ | $\frac{7}{10}$ (corr.) | lignes existantes (proba) — déjà construit |
| 2a | Loi de X | loi/probabilité | Lister les paires, produit ; $p(X=0)=p(B)$ | $X\in\{-2,-1,0,2\}$, probas $\frac1{10},\frac1{10},\frac7{10},\frac1{10}$ (corr.) | lignes existantes (proba) — déjà construit |
| 2b | $E(X)$, $V(X)$ | valeur | $E=\sum x p$, $V=E(X^2)-E(X)^2$ | $E(X)=-0{,}1$ ; $V(X)=0{,}89$ (la corr. écrit 8,9 : faux) | lignes existantes (proba) — déjà construit |
| 3a | $P(Y=1)$ | loi/probabilité | $Y\sim\mathcal B(n,\frac7{10})$ | $\frac{7n\cdot3^{n-1}}{10^n}$ (corr.) | lignes existantes (proba) — déjà construit |
| 3b | Plus petit n avec $E(Y)\ge5$ | valeur | $E(Y)=\frac{7n}{10}\ge5 \iff n\ge\frac{50}{7}$ | $n=8$ (corr.) | lignes existantes (proba) — déjà construit |

### Notes
- Difficulté : facile. La plus dure : 2a (ne pas oublier que la paire $\{0,0\}$ compte, et que le produit 1 est impossible).
- Liens : 1b ⇒ $p(X=0)$ en 2a ⇒ paramètre de la binomiale en 3.
- Schéma classique : « urne, tirage simultané, variable aléatoire somme/produit, puis répétition ⇒ loi binomiale ».

### Correction
- Méthode (nos mots) : compter les paires non ordonnées ; passer par le contraire pour « au moins un » ; loi par listing ; Y binomiale de paramètres n et $\frac7{10}$.
- Erreur : 2b, la correction écrit $V(X)=\frac{9}{10}-\frac{1}{100}=8{,}9$. La bonne valeur est $\frac{89}{100}=0{,}89$ (vérifié). Déjà signalé dans `docs/exercises/EX2_PROBABILITY.md`.
- Barème : non imprimé.

## Exercice 3 (4 points) · 4s-m.divisibilite, 4s-m.identite-de-bezout

### Énoncé
**Partie A**

Soit p un nombre premier tel que $p>3$ et $p\equiv2\pmod 3$.

On considère dans $\mathbb{Z}$ l'équation $(E_p) : x^3\equiv1\pmod p$.

1) Montrer que si $x\equiv1\pmod p$ alors x est une solution de $(E_p)$.

2) Soit x une solution de $(E_p)$.
   a) Montrer que $x^{p-1}\equiv1\pmod p$.
   b) En déduire que $x\equiv1\pmod p$.

3) Résoudre dans $\mathbb{Z}$ l'équation $(E_p)$.

**Partie B**

Soit dans $\mathbb{Z}$ l'équation $(E_{43}) : x^3\equiv1\pmod{43}$.

1) Montrer que $x^3\equiv1\pmod{43}$ si et seulement si $x\equiv1\pmod{43}$ ou $x^2+x+1\equiv0\pmod{43}$.
   (On pourra remarquer que $x^3-1=(x-1)(x^2+x+1)$.)

2) a) Vérifier que $(2x+1)^2+3=4(x^2+x+1)$ et que $30^2\equiv-3\pmod{43}$.
   b) Montrer que $x^2+x+1\equiv0\pmod{43}$ si et seulement si $(2x+1)^2\equiv-3\pmod{43}$.
   c) En déduire que :
   $x^2+x+1\equiv0\pmod{43}\Rightarrow(2x-29)\equiv0\pmod{43}$ ou $(2x+31)\equiv0\pmod{43}$.

3) a) Vérifier que 22 est un inverse de 2 modulo 43.
   b) Résoudre dans $\mathbb{Z}$ l'équation $(E_{43})$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1 | $x\equiv1$ ⇒ solution | montrer-que | Compatibilité des congruences avec les puissances | (corr.) | nouvelle ligne: arithmétique (congruences) |
| A2a | $x^{p-1}\equiv1\pmod p$ | montrer-que | p ne divise pas x (sinon $x^3\equiv0$) ; petit théorème de Fermat | (corr.) | nouvelle ligne: arithmétique ; preuve rédigée |
| A2b | $x\equiv1\pmod p$ | montrer-que | $p=3m+2$ ⇒ $x^{p-1}=(x^3)^m\,x\equiv x$ | (corr.) | nouvelle ligne: arithmétique ; preuve rédigée |
| A3 | Résoudre $(E_p)$ | ensemble/équation | Double implication A1 + A2b | $\{1+kp,\ k\in\mathbb Z\}$ (corr.) | nouvelle ligne: arithmétique |
| B1 | Équivalence avec la factorisation | montrer-que | 43 premier : $43\mid ab$ ⇒ $43\mid a$ ou $43\mid b$ (lemme d'Euclide) | (corr.) | nouvelle ligne: arithmétique |
| B2a | Identité et $30^2\equiv-3$ | valeur | Développer ; $900=21\times43-3$ | (corr.) | nouvelle ligne: arithmétique (vérification de calcul) |
| B2b | Équivalence | montrer-que | 4 premier avec 43, donc on peut simplifier par 4 | (corr.) | nouvelle ligne: arithmétique |
| B2c | Implication | montrer-que | $(2x+1)^2-30^2=(2x-29)(2x+31)$ ; 43 premier | (corr.) | nouvelle ligne: arithmétique |
| B3a | 22 inverse de 2 | valeur | $22\times2=44\equiv1$ | (corr.) | nouvelle ligne: arithmétique |
| B3b | Résoudre $(E_{43})$ | ensemble/équation | Multiplier par 22 : $x\equiv22\times29\equiv36$, $x\equiv22\times(-31)\equiv6$ ; réciproque : $36\equiv-7$, $(-7)^3\equiv1$, $6^3=216\equiv1$ | $x\equiv1,\,6$ ou $36\pmod{43}$ (corr., vérifié) | nouvelle ligne: arithmétique |

### Notes
- Difficulté : moyen. La plus dure : A2b (voir que $p-1=3m+1$) et B3b (ne pas oublier la réciproque).
- Liens : A1 + A2 ⇒ A3. Partie B : B1 sépare en deux cas, B2 transforme le facteur de degré 2 en différence de carrés, B3a donne l'inverse pour isoler x.
- Schéma classique : « Fermat + exposant bien choisi » (Partie A) puis « équation de degré 2 modulo un premier par la mise sous forme canonique » (Partie B).
- Remarque : $43\equiv1\pmod3$, donc la Partie A ne s'applique pas à 43, d'où trois classes au lieu d'une. Bonne question de compréhension pour l'app (vérifié : pour p = 5, 11, 17, 23, 29, 41, 47 la seule solution est 1 ; pour 43 : 1, 6, 36).

### Correction
- Méthode (nos mots) : Partie A, on exclut d'abord que p divise x, puis Fermat, puis on écrit $p-1$ comme $3m+1$. Partie B, factoriser, mettre sous forme canonique, différence de deux carrés, inverse de 2 modulo 43, et vérifier les trois classes à la fin.
- Vérifications agent : $22\times29\equiv36$, $22\times(-31)\equiv6$, $36^3\equiv6^3\equiv1\pmod{43}$, aucune autre solution entre 0 et 42. Pas d'erreur trouvée.
- Barème : non imprimé.

## Exercice 4 (7 points) · 4s-m.fonction-exponentielle, 4s-m.integrales, 4s-m.fonctions-reciproques, 4s-m.suites-reelles, 4s-m.derivabilite

déjà dans l'app : `bac2022c-ex4`, Partie A en entier (A1 parité, A2 limite + interprétation, A3a dérivée, A3b tableau de variation, A4 tracé). Notes dans `docs/exercises/EX4_ANALYSIS.md`. Pas encore construit : Partie B (B1 à B4b) et Partie C (C1a à C2b), affichées seulement sur l'écran « papier » (« قريبا »).

### Énoncé
Soit f la fonction définie sur $\mathbb{R}$ par $f(x)=\frac{e^x}{1+e^{2x}}$.

On note $(\zeta)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

**Partie A**

1) Montrer que f est paire.

2) Montrer que $\lim_{x\to+\infty}f(x)=0$. Interpréter.

3) a) Montrer que $f'(x)=\frac{(1-e^{2x})\,e^x}{(1+e^{2x})^2}$, pour tout réel x.
   b) Dresser le tableau de variation de f.

4) Tracer $(\zeta)$.

**Partie B**

Soit F la fonction définie sur $]0,+\infty[$ par $F(x)=\int_0^{\ln x}f(t)\,dt$.

1) Montrer que F est dérivable sur $]0,+\infty[$ et calculer $F'(x)$ pour tout $x>0$.

2) a) Montrer que la fonction g définie par $g(x)=\tan x$ est une bijection de $\left]0,\frac{\pi}{2}\right[$ sur $]0,+\infty[$.
   On note $g^{-1}$ la fonction réciproque de g.
   b) Déterminer $g^{-1}(1)$ et $\lim_{x\to+\infty}g^{-1}(x)$.
   c) Montrer que $g^{-1}$ est dérivable sur $]0,+\infty[$ et que $(g^{-1})'(x)=\frac{1}{1+x^2}$, pour tout $x>0$.

3) Montrer que $F(x)=g^{-1}(x)-\frac{\pi}{4}$, pour tout $x>0$.

4) Soit $\lambda>0$. On désigne par $A(\lambda)$ l'aire de la partie du plan limitée par la courbe $(\zeta)$, l'axe des abscisses et les droites d'équations respectives $x=-\lambda$ et $x=\lambda$.
   a) Montrer que $A(\lambda)=2F(e^\lambda)$.
   b) Déterminer $\lim_{\lambda\to+\infty}A(\lambda)$.

**Partie C**

Pour tout $n\in\mathbb{N}^*$, on pose $I_n=\int_0^1 t^n F(e^t)\,dt$.

1) a) Montrer que pour tout réel $t\ge0$, $0\le F(e^t)\le\frac{\pi}{4}$.
   b) En déduire $\lim_{n\to+\infty}I_n$.

2) a) A l'aide d'une intégration par parties, montrer que $I_n=\frac{F(e)}{n+1}-\frac{1}{n+1}\int_0^1 t^{n+1}f(t)\,dt$.
   b) En déduire que $\lim_{n\to+\infty}n\,I_n=g^{-1}(e)-\frac{\pi}{4}$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1 | f paire | montrer-que | Domaine symétrique ; multiplier haut et bas de $f(-x)$ par $e^{2x}$ | $f(-x)=f(x)$ (corr.) | lignes existantes (analyse) — déjà construit |
| A2 | $\lim_{+\infty}f=0$, interpréter | valeur | Factoriser $e^x$ : $f(x)=\frac{1}{e^{-x}+e^x}$ | 0 ; asymptote $y=0$ en $+\infty$ (corr.) | lignes existantes (analyse) — déjà construit |
| A3a | Expression de $f'$ | montrer-que | Dérivée d'un quotient ; $(e^{2x})'=2e^{2x}$ | (corr.) | lignes existantes (analyse) — déjà construit |
| A3b | Tableau de variation | tableau de variation | Signe de $1-e^{2x}$ | croissante sur $]-\infty,0]$, décroissante sur $[0,+\infty[$, max $f(0)=\frac12$, limites 0 (corr.) | tableau de variation — déjà construit |
| A4 | Tracer $(\zeta)$ | tracé de courbe | Parité, max $\frac12$, asymptote $y=0$ des deux côtés | courbe en cloche (corr.) | tracé — déjà construit |
| B1 | $F$ dérivable, $F'(x)$ | valeur | $F=\Phi\circ\ln$ avec $\Phi$ primitive de f ; $f(\ln x)=\frac{x}{1+x^2}$ | $F'(x)=\frac{1}{1+x^2}$ (corr.) | nouvelle ligne: intégrale fonction de sa borne |
| B2a | $\tan$ bijection | justification/raisonnement | Continue, strictement croissante, limites 0 et $+\infty$ | (corr.) | nouvelle ligne: fonctions réciproques |
| B2b | $g^{-1}(1)$, limite | valeur | $\tan\frac{\pi}{4}=1$ ; limite en $\frac{\pi}{2}^-$ | $\frac{\pi}{4}$ ; $\frac{\pi}{2}$ (corr.) | nouvelle ligne: fonctions réciproques |
| B2c | Dérivée de $g^{-1}$ | montrer-que | $g'=1+\tan^2\neq0$ ; $(g^{-1})'=\frac{1}{g'(g^{-1})}$ | $\frac{1}{1+x^2}$ (corr.) | nouvelle ligne: fonctions réciproques |
| B3 | $F=g^{-1}-\frac{\pi}{4}$ | montrer-que | Même dérivée ⇒ différence constante ; $F(1)=0$ | (corr.) | nouvelle ligne: intégrales ; preuve rédigée |
| B4a | $A(\lambda)=2F(e^\lambda)$ | montrer-que | $f>0$, parité : $\int_{-\lambda}^{\lambda}=2\int_0^{\lambda}$ ; $\lambda=\ln(e^\lambda)$ | (corr.) | nouvelle ligne: intégrales (aire) |
| B4b | $\lim A(\lambda)$ | valeur | $e^\lambda\to+\infty$, $F\to\frac{\pi}{2}-\frac{\pi}{4}$ | $\frac{\pi}{2}$ (corr.) | lignes existantes (analyse) pour la limite |
| C1a | Encadrement de $F(e^t)$ | montrer-que | $F\ge0$ pour $x\ge1$ ; $g^{-1}<\frac{\pi}{2}$ | (corr.) | nouvelle ligne: intégrales ; preuve rédigée |
| C1b | $\lim I_n$ | valeur | Intégrer l'encadrement : $0\le I_n\le\frac{\pi}{4(n+1)}$ ; gendarmes | 0 (corr.) | nouvelle ligne: suites d'intégrales |
| C2a | Formule par IPP | montrer-que | $u=F(e^t)$, $u'=e^t\cdot F'(e^t)=f(t)$ ; $v'=t^n$ | (corr.) | nouvelle ligne: intégration par parties |
| C2b | $\lim nI_n$ | valeur | $0\le\int_0^1t^{n+1}f\le\frac{1}{2(n+2)}$ (car $f\le\frac12$) ; encadrer $nI_n$ | $g^{-1}(e)-\frac{\pi}{4}=F(e)\approx0{,}433$ (corr. ; valeur numérique : calcul agent) | nouvelle ligne: suites d'intégrales |

### Notes
- Difficulté : Partie A facile, Partie B moyen, Partie C difficile. La plus dure : C2b (choisir le bon encadrement de l'intégrale restante avec $f\le\frac12$).
- Liens : A1 (parité) ⇒ B4a ; A3b ($0<f\le\frac12$) ⇒ C1a et C2b ; B1 + B2c ⇒ B3 ; B3 ⇒ B4b, C1a, C2b ; C2a ⇒ C2b. Le fait caché : $u'(t)=f(t)$ en C2a vient de B1 ($F'(e^t)\,e^t=\frac{e^t}{1+e^{2t}}$).
- Schéma classique : « étude d'une fonction, puis F(x) = intégrale à borne variable identifiée à une fonction réciproque ($\arctan$), aire, puis suite d'intégrales $I_n$ : limite par encadrement et équivalent $n I_n$ par IPP ».

### Correction
- Méthode (nos mots) : A comme dans l'app. B : dériver la composée, reconnaître la dérivée de $\tan^{-1}$, fixer la constante en $x=1$, utiliser la parité pour l'aire. C : encadrer $F(e^t)$ entre 0 et $\frac{\pi}{4}$, intégrer ; IPP ; encadrer le reste avec $f\le\frac12$ ; gendarmes.
- Vérifications agent : $F(3)$ par intégration numérique = $\arctan3-\frac{\pi}{4}$ ; $F(e)\approx0{,}4329$ ; $nI_n$ vaut 0,368 (n=10), 0,425 (n=100), 0,432 (n=1000) : converge bien vers $F(e)$.
- Erreur : C2b, la correction écrit « $I_n\le\frac{\pi}{4(n+1)}=\frac{F(e)}{n+1}$ ». L'égalité est fausse : $\frac{\pi}{4}\approx0{,}785$ alors que $F(e)\approx0{,}433$. La bonne majoration $I_n\le\frac{F(e)}{n+1}$ vient directement de C2a (l'intégrale retranchée est positive). La conclusion finale reste juste.
- Barème : non imprimé.

## Remarques sur le sujet
- Équilibre : 9,5 pts de géométrie/arithmétique (Ex1 similitudes 5,5 + Ex3 congruences 4), 3,5 pts de probabilités, 7 pts d'analyse. Aucun exercice de complexes.
- Ex1 est long (16 sous-questions) et entièrement « angles orientés + similitude indirecte » ; une version app demande une figure interactive et une ligne « similitudes » qui n'existe pas encore.
- Ex3 Partie A est une petite preuve générale (Fermat) ; Partie B un calcul guidé modulo 43. Bonne porte d'entrée pour une future ligne « congruences ».
- Ex4 mêle exponentielle, $\tan^{-1}$ (fonction réciproque), aire et suite d'intégrales : seule la Partie A est jouable avec les lignes actuelles (et elle est déjà construite).
- Ex2 est déjà entièrement dans l'app ; la correction contient l'erreur $V(X)=8{,}9$ (vraie valeur 0,89).
