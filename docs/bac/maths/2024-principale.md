# Bac Maths 2024 · session principale

- Source : `~/Downloads/math-24-p.pdf` (6 pages, scan). Annexe à rendre : pages 5/6 et 6/6 (page 5 : figure 1 de l'exercice 1, cercle trigonométrique $\zeta$ et point P ; page 6 : figure 2 de l'exercice 2, points A, B, C, I, J, K).
- Durée 4h, coefficient 4.
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 4.5 | 4s-m.nombres-complexes | — | Équation à coefficients complexes, points sur le cercle unité avec paramètre $\theta$, tangente, triangle rectangle | Figure 1 (annexe p. 5) |
| 2 | 5 | 4s-m.similitudes | — | $S=h\circ R$ similitude directe, $S\circ S\circ S$, similitude indirecte g, triangle équilatéral | Figure 2 (annexe p. 6) |
| 3 | 7 | 4s-m.fonction-logarithme | 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.integrales, 4s-m.suites-reelles | Étude de $x-(x-1)\ln(x+1)$, aire par IPP ; suite $a_n=\int_0^1(f(x))^n dx$ et sa limite | aucune (tableau de f' dans l'énoncé) |
| 4 | 3.5 | 4s-m.identite-de-bezout | 4s-m.divisibilite | $5u-53v=24$, restes modulo 5, système de congruences, $x^2-x-66\equiv0\ (265)$ | aucune |

## Exercice 1 (4.5 points) · 4s-m.nombres-complexes

### Énoncé
On considère dans $\mathbb C$ l'équation $(E):\ 2\sqrt3\,z^2-(7-i\sqrt3)\,z+2\sqrt3-2i=0$.

1) a) Vérifier que $\frac{2}{\sqrt3}$ est une solution de (E).
   b) Déterminer l'autre solution sous forme exponentielle.
2) Le plan est rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$.
   Dans **la figure 1** de l'annexe ci-jointe, $\zeta$ est le cercle de centre O et de rayon 1 et P est un point de $\zeta$ d'affixe $z_P=e^{i\theta}$, où $\theta$ est un réel de $]-\pi,\pi[\setminus\{0\}$.
   a) Construire le point Q d'affixe $z_Q=e^{i(\theta-\frac{\pi}{6})}$.
   b) La tangente à $\zeta$ en Q coupe la droite (OP) au point M d'affixe $z_M$.
      Montrer que $z_M=\frac{2}{\sqrt3}e^{i\theta}$.
   c) Construire le point N d'affixe $z_N=\frac{2}{\sqrt3}$.
   d) Vérifier que les points M et N sont distincts.
3) a) Montrer que $z_M-z_N=\frac{4}{\sqrt3}\sin\left(\frac{\theta}{2}\right)e^{i(\frac{\theta}{2}+\frac{\pi}{2})}$.
   b) Montrer que $z_M-z_Q=\frac{1}{\sqrt3}e^{i(\theta+\frac{\pi}{3})}$.
   c) Pour quelle valeur de $\theta$, le triangle MNQ est-il rectangle en M ?

> Figure 1 (annexe p. 5) : repère $(O,\vec u,\vec v)$, cercle $\zeta$ de centre O et de rayon 1 (grand dessin, le cercle occupe presque toute la largeur). P est placé sur le cercle dans le premier quadrant, près du haut (argument un peu inférieur à $\frac{\pi}{2}$, environ $75°$ à l'œil). Rien d'autre.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $\frac{2}{\sqrt3}$ solution | montrer-que | substitution | — (contrôlé) | nouvelle ligne: complexes |
| 1b | autre solution, forme exponentielle | valeur | produit des racines $\frac{c}{a}=1-\frac{i}{\sqrt3}$ | $e^{-i\frac{\pi}{6}}$ (contrôlé) | nouvelle ligne: complexes |
| 2a | construire Q | construction (figure) | rotation de P d'angle $-\frac{\pi}{6}$ autour de O | — | construction sur annexe |
| 2b | $z_M=\frac{2}{\sqrt3}e^{i\theta}$ | montrer-que | triangle OQM rectangle en Q, $\widehat{QOM}=\frac{\pi}{6}$, $OM=\frac{1}{\cos\frac{\pi}{6}}$ | — | preuve rédigée |
| 2c | construire N | construction (figure) | N sur $[O,\vec u)$ avec $ON=OM$ (cercle de centre O passant par M) ; c'est aussi M pour $\theta=0$ | — | construction sur annexe |
| 2d | $M\neq N$ | justification/raisonnement | $\theta\neq0$ | — | nouvelle ligne: complexes |
| 3a | forme de $z_M-z_N$ | montrer-que | factorisation par l'angle moitié $e^{i\theta}-1=2i\sin\frac{\theta}{2}e^{i\theta/2}$ | — (contrôlé) | nouvelle ligne: complexes |
| 3b | forme de $z_M-z_Q$ | montrer-que | $e^{i\theta}\left(\frac{2}{\sqrt3}-e^{-i\pi/6}\right)$ | — (contrôlé) | nouvelle ligne: complexes |
| 3c | $\theta$ pour MNQ rectangle en M | valeur | $\arg\frac{z_Q-z_M}{z_N-z_M}\equiv\frac{\pi}{2}\ [\pi]$ ; attention au signe de $\sin\frac{\theta}{2}$ | $\theta=-\frac{2\pi}{3}$ (contrôlé numériquement) | nouvelle ligne: complexes, figure interactive |

### Notes
- Difficulté : moyen. Question la plus dure : 3c (argument d'un quotient avec un module $\frac{4}{\sqrt3}\sin\frac{\theta}{2}$ qui peut être négatif).
- Liens : 1b ($e^{-i\pi/6}$) prépare la géométrie de 2b ; 2b donne $z_M$ utilisé en 3a, 3b ; 3a et 3b donnent 3c.
- Pattern classique : « équation du second degré dont une racine est donnée, puis points paramétrés par $\theta$ sur le cercle unité, angle moitié ». Le paramètre $\theta$ se prête bien à un curseur dans l'app.

## Exercice 2 (5 points) · 4s-m.similitudes

### Énoncé
Le plan est orienté dans le sens direct.
Dans la **figure 2** de l'annexe ci-jointe, le triangle ABC est isocèle en A tel que $(\widehat{\overrightarrow{AB},\overrightarrow{AC}})\equiv\frac{5\pi}{6}\ [2\pi]$, J est le milieu du segment [AC], I est le point tel que $\overrightarrow{AC}=\sqrt2\,\overrightarrow{AI}$ et K est le point tel que le triangle AJK est isocèle en A et $(\widehat{\overrightarrow{AJ},\overrightarrow{AK}})\equiv\frac{5\pi}{6}\ [2\pi]$.
Soit R la rotation de centre A et d'angle $\frac{5\pi}{6}$, h l'homothétie de centre A et de rapport $\frac{\sqrt2}{2}$ et S la similitude directe telle que $S(B)=I$ et $S(I)=K$.

1) Justifier que $h\circ R=R\circ h$.
2) a) Déterminer $h\circ R(B)$.
   b) Vérifier que $h(I)=J$.
   c) Montrer que $S=h\circ R$.
   d) En déduire une mesure de l'angle orienté $(\overrightarrow{IB},\overrightarrow{IK})$.
3) Soit $E=S(K)$.
   a) Montrer que $(\widehat{\overrightarrow{KI},\overrightarrow{KE}})\equiv-\frac{\pi}{6}\ [2\pi]$.
   b) Déterminer $S\circ S\circ S(B)$. En déduire que les droites (AB) et (AE) sont perpendiculaires.
   c) Construire le point E.
4) Soit g la similitude indirecte telle que $g(B)=I$ et $g(I)=K$. On note $\Omega$ le centre de g.
   a) Déterminer le rapport de g.
   b) Déterminer $g\circ g(B)$. En déduire que $\Omega$ est le symétrique de B par rapport à K.
5) Soit F le milieu du segment $[I\Omega]$.
   a) Montrer que $F=g(K)$.
   b) Justifier que $(\widehat{\overrightarrow{KI},\overrightarrow{KF}})\equiv\frac{\pi}{6}\ [2\pi]$.
   c) En déduire que le triangle KEF est équilatéral.

> Figure 2 (annexe p. 6) : A au centre, C loin à droite ; J et I sur [AC] (J au milieu, I entre J et C). B en bas à gauche, segments [AB] et [BC]. K en haut à gauche de A, segments [AK] et [KJ]. Il reste de la place pour E (sous A, sur la perpendiculaire à (AB)) et pour $\Omega$, F.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $h\circ R=R\circ h$ | justification/raisonnement | même centre A (similitudes de même centre commutent, ou écriture complexe) | — | nouvelle ligne: similitudes |
| 2a | $h\circ R(B)$ | valeur | $R(B)=C$ puis $h(C)=I$ | $I$ (non vérifié) | nouvelle ligne: similitudes |
| 2b | $h(I)=J$ | montrer-que | $\frac{\sqrt2}{2}\cdot\frac{AC}{\sqrt2}=\frac{AC}{2}$ | — | preuve rédigée |
| 2c | $S=h\circ R$ | montrer-que | $h\circ R(I)=R(J)=K$ ; deux similitudes directes égales sur deux points | — | preuve rédigée |
| 2d | $(\overrightarrow{IB},\overrightarrow{IK})$ | valeur | angle de S : $(\overrightarrow{BI},\overrightarrow{IK})=\frac{5\pi}{6}$ | $-\frac{\pi}{6}\ [2\pi]$ (contrôlé en coordonnées) | nouvelle ligne: similitudes |
| 3a | $(\overrightarrow{KI},\overrightarrow{KE})=-\frac{\pi}{6}$ | montrer-que | $S(I)=K$, $S(K)=E$ | — (contrôlé) | preuve rédigée |
| 3b | $S\circ S\circ S(B)$ et (AB)$\perp$(AE) | valeur | $S^3$ de centre A, angle $\frac{5\pi}{2}\equiv\frac{\pi}{2}$, rapport $\frac{\sqrt2}{4}$ | $S\circ S\circ S(B)=E$ (contrôlé) | nouvelle ligne: similitudes |
| 3c | construire E | construction (figure) | E sur la perpendiculaire à (AB) en A, $AE=\frac{\sqrt2}{4}AB$ (ou $E=R(h(K))$) | — | construction sur annexe |
| 4a | rapport de g | valeur | $\frac{IK}{BI}$ = rapport de S | $\frac{\sqrt2}{2}$ (contrôlé) | nouvelle ligne: similitudes |
| 4b | $g\circ g(B)$ et $\Omega$ | valeur | $g\circ g$ homothétie de centre $\Omega$, rapport $\frac12$ | $g\circ g(B)=K$, donc K milieu de $[\Omega B]$ (contrôlé) | preuve rédigée |
| 5a | $F=g(K)$ | montrer-que | $g\circ g(I)$ = milieu de $[\Omega I]$ = F, et $g\circ g(I)=g(K)$ | — (contrôlé) | preuve rédigée |
| 5b | $(\overrightarrow{KI},\overrightarrow{KF})=\frac{\pi}{6}$ | montrer-que | g indirecte renverse les angles : $(\overrightarrow{IK},\overrightarrow{KF})=-(\overrightarrow{BI},\overrightarrow{IK})$ | — (contrôlé) | preuve rédigée |
| 5c | KEF équilatéral | montrer-que | $KE=KF=\frac{\sqrt2}{2}IK$ et $(\overrightarrow{KE},\overrightarrow{KF})=\frac{\pi}{3}$ | — (contrôlé) | preuve rédigée |

### Notes
- Difficulté : moyen à difficile. Questions les plus dures : 4b (savoir que $g\circ g$ est une homothétie de rapport $k^2$) et 5b (angles renversés par une similitude indirecte).
- Liens : 2 identifie S ; 2d et 3a donnent les angles en K ; 4 et 5a donnent F ; 3a + 5b + longueurs donnent 5c.
- Pattern classique : « similitude directe = composée homothétie-rotation de même centre ; similitude indirecte de mêmes points, $g\circ g$ homothétie ; triangle équilatéral final ». Contrôle numérique ($A=0$, $B=1$) : $KE=KF=EF\approx0.825$.

## Exercice 3 (7 points) · 4s-m.fonction-logarithme, 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.integrales, 4s-m.suites-reelles

### Énoncé
**A/** Soit f la fonction définie sur $]-1,+\infty[$ par $f(x)=x-(x-1)\ln(x+1)$.
On désigne par (C) sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1) a) Montrer que $\lim_{x\to+\infty}f(x)=-\infty$ et déterminer $\lim_{x\to+\infty}\frac{f(x)}{x}$. Interpréter graphiquement.
   b) Montrer que la droite d'équation $x=-1$ est une asymptote à (C).
2) Montrer que pour tout $x\in]-1,+\infty[$, $f'(x)=\frac{2}{x+1}-\ln(x+1)$.
3) On donne ci-dessous le tableau de variation de la fonction f'.
   a) Montrer que l'équation $f'(x)=0$ admet dans l'intervalle $]-1,+\infty[$ une unique solution $\alpha$ telle que $1.3<\alpha<1.4$.
   b) En déduire le signe de $f'(x)$.
   c) Dresser le tableau de variation de f. (On précisera $f(0)$ et $f(1)$.)
4) Tracer la courbe (C), (on prendra $\alpha=1.35$).
5) a) Montrer que pour tout $x>-1$, $\int_0^x(t-1)\ln(t+1)\,dt=\frac12(x^2-2x-3)\ln(x+1)+\frac14(6x-x^2)$.
   b) Calculer l'aire $\mathcal A$ de la partie du plan limitée par la courbe (C) et les droites d'équations $x=0$, $x=1$ et $y=0$.

> Tableau de variation de f' donné : $x$ de $-1$ (double barre) à $+\infty$ ; f' décroît de $+\infty$ à $-\infty$.

**B/** Pour tout entier $n\geq2$, on pose $a_n=\int_0^1(f(x))^n\,dx$.

1) a) Justifier que pour tout $x\in]-1,1]$, $f'(x)\geq1-\ln2$.
   b) En déduire que pour tout entier $n\geq2$, $f\left(1-\frac{1}{\sqrt n}\right)\leq1-\frac{1-\ln2}{\sqrt n}$.
2) a) Montrer que pour tout entier $n\geq2$, $\int_0^{1-\frac{1}{\sqrt n}}(f(x))^n\,dx\leq\left(1-\frac{1-\ln2}{\sqrt n}\right)^n$.
   b) Montrer que pour tout entier $n\geq2$, $0\leq a_n\leq\left(1-\frac{1-\ln2}{\sqrt n}\right)^n+\frac{1}{\sqrt n}$.
   c) Montrer que $\lim_{n\to+\infty}n\ln\left(1-\frac{1-\ln2}{\sqrt n}\right)=-\infty$.
   d) Déterminer $\lim_{n\to+\infty}a_n$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1a | limites en $+\infty$ + interprétation | valeur | factoriser ; $\frac{f(x)}{x}=1-\left(1-\frac1x\right)\ln(x+1)$ | $-\infty$ et $-\infty$ : branche parabolique de direction $(O,\vec j)$ (non vérifié) | lignes existantes (analyse) |
| A1b | asymptote $x=-1$ | justification/raisonnement | $\lim_{-1^+}f=-\infty$ | $-\infty$ (non vérifié) | lignes existantes (analyse) |
| A2 | expression de f' | montrer-que | dérivée d'un produit | — | lignes existantes (analyse) |
| A3a | unique $\alpha$, $1.3<\alpha<1.4$ | justification/raisonnement | TVI + stricte monotonie (tableau donné) ; $f'(1.3)>0>f'(1.4)$ | $\alpha\approx1.3458$ (contrôlé numériquement) | lignes existantes (analyse) |
| A3b | signe de f' | justification/raisonnement | lecture du tableau | $>0$ sur $]-1,\alpha[$, $<0$ sur $]\alpha,+\infty[$ | lignes existantes (analyse) |
| A3c | tableau de variation de f | tableau de variation | — | $-\infty\nearrow f(\alpha)\searrow-\infty$ ; $f(0)=0$, $f(1)=1$ ; $f(\alpha)\approx1.051$ (contrôlé) | tableau de variation |
| A4 | tracer (C) | tracé de courbe | asymptote $x=-1$, branche parabolique, points $(0,0)$, $(1,1)$, max en $\alpha$ | — | tracé |
| A5a | primitive par IPP | montrer-que | intégration par parties | — | preuve rédigée |
| A5b | aire $\mathcal A$ | valeur | $f\geq0$ sur $[0,1]$ ; $\int_0^1x\,dx-\int_0^1(t-1)\ln(t+1)dt$ | $2\ln2-\frac34$ u.a. $\approx0.636$ (contrôlé numériquement) | nouvelle ligne: intégrales |
| B1a | $f'\geq1-\ln2$ sur $]-1,1]$ | justification/raisonnement | f' décroissante, $f'(1)=1-\ln2$ | — | lignes existantes (analyse) |
| B1b | majoration de $f(1-\frac1{\sqrt n})$ | montrer-que | inégalité des accroissements finis sur $[1-\frac1{\sqrt n},1]$, $f(1)=1$ | — | preuve rédigée |
| B2a | majoration de l'intégrale sur $[0,1-\frac1{\sqrt n}]$ | montrer-que | f croissante et positive sur $[0,1]$, longueur $\leq1$ | — | preuve rédigée |
| B2b | encadrement de $a_n$ | montrer-que | Chasles ; $0\leq f\leq1$ sur $[0,1]$ | — | preuve rédigée |
| B2c | $\lim n\ln(1-\frac{1-\ln2}{\sqrt n})$ | valeur | $\ln(1+u)\sim u$ : équivalent $-(1-\ln2)\sqrt n$ | $-\infty$ | lignes existantes (analyse) |
| B2d | $\lim a_n$ | valeur | gendarmes avec B2b, B2c | $0$ (non vérifié) | lignes existantes (analyse) |

### Notes
- Difficulté : moyen pour A, difficile pour B. Question la plus dure : B1b et B2c (accroissements finis puis limite de forme $n\ln(1-\frac{c}{\sqrt n})$).
- Liens : A2 et le tableau de f' donnent A3 ; A3c ($f(0)=0$, $f(1)=1$, f croissante sur $[0,1]$) sert en A5b, B2a, B2b ; B1a donne B1b ; B2b + B2c donnent B2d.
- Pattern classique : « fonction ln avec $\alpha$ défini par $f'(\alpha)=0$, aire par IPP » puis « suite $a_n=\int_0^1 f^n$ qui tend vers 0 par découpage de l'intervalle ».

## Exercice 4 (3.5 points) · 4s-m.identite-de-bezout, 4s-m.divisibilite

### Énoncé
1) Soit dans $\mathbb Z^2$ l'équation $(E):\ 5u-53v=24$.
   a) Vérifier que $(26,2)$ est une solution de (E).
   b) Résoudre dans $\mathbb Z^2$ l'équation (E).
2) Soit $x\in\mathbb Z$.
   a) Déterminer les restes modulo 5 de $x^2-x$.
   b) Montrer que $(x-27)^2\equiv x^2-x-13\ (\mathrm{mod}\ 53)$.
3) On considère dans $\mathbb Z$ le système $(S):\ \begin{cases}x^2-x\equiv1\ (\mathrm{mod}\ 5)\\ x^2-x\equiv13\ (\mathrm{mod}\ 53).\end{cases}$
   a) Montrer que x est une solution de (S) si et seulement si, il existe $(u,v)\in\mathbb Z^2$ tels que $\begin{cases}x=3+5u\\ x=27+53v.\end{cases}$
   b) Déterminer les solutions du système (S).
4) Déterminer dans $\mathbb Z$, les solutions de l'équation $x^2-x-66\equiv0\ (\mathrm{mod}\ 265)$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $(26,2)$ solution | montrer-que | $130-106=24$ | — | nouvelle ligne: arithmétique |
| 1b | résoudre (E) | ensemble/équation | Gauss ($\mathrm{pgcd}(5,53)=1$) | $u=26+53k$, $v=2+5k$, $k\in\mathbb Z$ (non vérifié) | nouvelle ligne: arithmétique |
| 2a | restes de $x^2-x$ mod 5 | valeur | tableau des restes de x | $\{0,1,2\}$ (contrôlé) ; $x^2-x\equiv1\iff x\equiv3\ (5)$ | nouvelle ligne: arithmétique (tableau de congruences) |
| 2b | $(x-27)^2\equiv x^2-x-13\ (53)$ | montrer-que | $-54\equiv-1$, $729\equiv-13\ (53)$ | — | nouvelle ligne: arithmétique |
| 3a | équivalence avec le système $x=3+5u$, $x=27+53v$ | montrer-que | 2a ; 2b et 53 premier : $(x-27)^2\equiv0\Rightarrow 53\mid x-27$ | — | preuve rédigée |
| 3b | solutions de (S) | ensemble/équation | $3+5u=27+53v\iff 5u-53v=24$, puis 1b | $x\equiv133\ (\mathrm{mod}\ 265)$ (contrôlé) | nouvelle ligne: arithmétique |
| 4 | $x^2-x-66\equiv0\ (265)$ | ensemble/équation | $265=5\times53$ premiers entre eux ; $66\equiv1\ (5)$, $66\equiv13\ (53)$ : c'est (S) | $x\equiv133\ (\mathrm{mod}\ 265)$ (contrôlé par recherche exhaustive) | nouvelle ligne: arithmétique |

### Notes
- Difficulté : moyen. Question la plus dure : 3a (utiliser que 53 est premier pour passer de $(x-27)^2\equiv0$ à $x\equiv27$).
- Liens : 1b sert en 3b ; 2a et 2b servent en 3a ; 4 se ramène exactement à (S).
- Pattern classique : « équation diophantienne $au-bv=c$ puis système de congruences (restes chinois) et équation du second degré modulo un produit ».

## Remarques sur le sujet
- Équilibre : 9.5 points de géométrie (complexes + similitudes), 3.5 d'arithmétique, 7 d'analyse. Pas de probabilités.
- Deux pages d'annexe à rendre, mais l'annexe de l'ex. 1 est presque vide (le cercle et P) : tout le travail de construction est à l'élève.
- Ex. 1 a un paramètre $\theta$ et Ex. 3 B une suite d'intégrales ; ce sont les deux parties où une figure interactive (curseur $\theta$, courbes de $f^n$ sur $[0,1]$) aiderait le plus.
- Ex. 3 A est jouable avec les lignes d'analyse existantes (limites, dérivée, $\alpha$, tableau) ; l'aire et la partie B demandent IPP et preuves rédigées.
- Ex. 4 est court et très calculatoire : bon candidat pour une première ligne « arithmétique » (vérification par le moteur de congruences, résolution de $au-bv=c$).
