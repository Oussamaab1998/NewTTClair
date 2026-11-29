# Bac Maths 2023 · session principale

- Source : `~/Downloads/math-23-p.pdf` (6 pages, scan). Annexe à rendre : pages 5/6 et 6/6 (page 5 : figure 1 de l'exercice 1, cercle $\zeta$ et points A, B, C, H, K, Q, E ; page 6 : figure 2 de l'exercice 4, courbe de $\ln$).
- Durée 4h, coefficient 4.
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 4.5 | 4s-m.nombres-complexes | — | Application $z\mapsto z'=\frac{iz+2}{z-i}$ (« inversion » de centre A), ensembles de points, construction de K' et Q' | Figure 1 (annexe p. 5) |
| 2 | 6 | 4s-m.similitudes | 4s-m.deplacements | Rotation $f$ d'angle $\frac{\pi}{3}$, similitude $S$ de rapport $\frac12$, $S\circ f^{-1}$ homothétie, centre de $S$ | Figure dans l'énoncé (p. 2), rien à rendre |
| 3 | 3 | 4s-m.identite-de-bezout | 4s-m.divisibilite | Équation $(a^2+a-1)x-(a+2)y=1$ avec paramètre $a$, inverse modulaire | aucune |
| 4 | 6.5 | 4s-m.fonction-logarithme | 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.integrales, 4s-m.suites-reelles | Étude de $\sqrt{x}(1-\ln x)$, tangente, position ; intégrales $G_n=H_n$, suite $U_n$, somme $S_k$ | Figure 2 (annexe p. 6) |

## Exercice 1 (4.5 points) · 4s-m.nombres-complexes

### Énoncé
Le plan $\mathcal{P}$ est rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$.
Soit A, B et C les points du plan d'affixes respectives $i$, $1+i$ et $-1+i$.
A tout point M du plan $\mathcal{P}$ d'affixe $z\neq i$, on associe le point M' de $\mathcal{P}$ d'affixe $z'=\frac{iz+2}{z-i}$.

1. Montrer que pour tout $z\neq i$, $(z-i)(z'-i)=1$.
2. En déduire que $z'\neq i$.

Soit $z\neq i$, M le point d'affixe $z$ et M' le point d'affixe $z'$.

3. Déterminer l'ensemble des points M tel que $M=M'$.
4. a) Montrer que les points A, M et M' sont alignés si, et seulement si $(z-i)^2$ est réel.
   b) En déduire l'ensemble des points M tel que les points A, M et M' soient alignés.
5. Montrer que pour tout point M d'affixe $z\neq i$,
   $AM\cdot AM'=1$ et $(\widehat{\overrightarrow{AB},\overrightarrow{AM}})\equiv(\widehat{\overrightarrow{AM'},\overrightarrow{AB}})\ [2\pi]$.

Dans la figure 1 de l'annexe jointe,
- $\zeta$ est le cercle de centre A et de rayon 1.
- K et Q sont les points d'affixes respectives $z_K=i+e^{i\frac{\pi}{4}}$ et $z_Q=i+re^{i\frac{\pi}{4}}$, $r>1$.
- H est le point de $\zeta$ tel que le triangle AHQ est rectangle en H et E est le projeté orthogonal de H sur la droite (AK).

6. Soit le point K' d'affixe $z'_K$.
   a) Calculer la distance AK' et donner une mesure de $(\overrightarrow{AB},\overrightarrow{AK'})$.
   b) Placer le point K' sur la figure 1.
   c) Déterminer l'ensemble des points M' lorsque M décrit la demi-droite [AK) privée du point A.
7. a) Montrer que $AQ\cdot AE=1$.
   b) Construire alors dans la figure 1 le point Q' d'affixe $z'_Q$.

> Figure 1 (annexe p. 5) : repère $(O,\vec u,\vec v)$, A sur l'axe des ordonnées au-dessus de O (affixe $i$). Le cercle $\zeta$ de centre A, rayon 1, est tangent à l'axe des abscisses en O ; B et C sont les points du cercle à droite et à gauche de A (même hauteur). La demi-droite [AK) part de A vers le haut à droite (direction $\frac{\pi}{4}$) ; K est sur le cercle, Q plus loin sur cette demi-droite, hors du cercle. H est sur le cercle en haut à gauche de l'axe des ordonnées ; segments [AH], [HQ] avec angle droit marqué en H ; E est sur [AK], pied de la perpendiculaire (en pointillés) issue de H, angle droit marqué en E.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $(z-i)(z'-i)=1$ | montrer-que | calcul de $z'-i$ en réduisant au même dénominateur | $z'-i=\frac{1}{z-i}$ (non vérifié, calcul direct) | nouvelle ligne: complexes |
| 2 | $z'\neq i$ | justification/raisonnement | si $z'=i$ le produit vaudrait 0 | — | preuve rédigée |
| 3 | ensemble des points fixes | ensemble/équation | $z'=z \iff (z-i)^2=1$ | $\{B, C\}$ (non vérifié) | nouvelle ligne: complexes |
| 4a | alignement A, M, M' $\iff (z-i)^2\in\mathbb R$ | montrer-que | $\frac{z'-i}{z-i}=\frac{1}{(z-i)^2}$ réel | — | nouvelle ligne: complexes |
| 4b | ensemble des M alignés | ensemble/équation | $z-i$ réel ou imaginaire pur | droites (AB) et $(O,\vec v)$ privées de A (non vérifié) | nouvelle ligne: complexes, figure interactive |
| 5 | $AM\cdot AM'=1$ et égalité d'angles | montrer-que | module et argument de $(z-i)(z'-i)=1$ ; affixe de $\overrightarrow{AB}$ est 1 | — | preuve rédigée |
| 6a | AK' et $(\overrightarrow{AB},\overrightarrow{AK'})$ | valeur | $z'_K-i=e^{-i\pi/4}$ | $AK'=1$, $-\frac{\pi}{4}\ [2\pi]$ (non vérifié) | nouvelle ligne: complexes |
| 6b | placer K' | construction (figure) | K' symétrique de K par rapport à (AB), sur $\zeta$ | — | construction sur annexe |
| 6c | image de la demi-droite [AK) privée de A | ensemble/équation | $z-i=te^{i\pi/4}$, $t>0$ donne $z'-i=\frac1t e^{-i\pi/4}$ | demi-droite [AK') privée de A (non vérifié) | figure interactive |
| 7a | $AQ\cdot AE=1$ | montrer-que | relation métrique dans le triangle rectangle : $AH^2=AE\cdot AQ$, $AH=1$ | — | preuve rédigée |
| 7b | construire Q' | construction (figure) | $AQ'=AE$ et même angle que K' : Q' symétrique de E par rapport à (AB) | — | construction sur annexe |

### Notes
- Difficulté : moyen. Questions les plus dures : 4b (penser aux deux droites) et 7b (relier la relation métrique à la construction de Q').
- Liens : 1 alimente 2, 3, 4a, 5 ; 5 alimente 6a, 6c et 7b ; 7a donne $AQ'=\frac{1}{AQ}=AE$.
- Pattern classique : application complexe $z\mapsto\frac{az+b}{cz+d}$ écrite comme « inversion » de centre A composée d'une symétrie, puis constructions à la règle et au compas sur annexe.

## Exercice 2 (6 points) · 4s-m.similitudes, 4s-m.deplacements

### Énoncé
Le plan est orienté dans le sens direct.
Dans la figure ci-contre,
- ABC est un triangle rectangle isocèle en A.
- CBED est un parallélogramme de centre I tel que $CA=CD$ et $(\widehat{\overrightarrow{CA},\overrightarrow{CD}})\equiv\frac{5\pi}{6}\ [2\pi]$.

1. a) Montrer qu'il existe un unique déplacement f qui envoie A en B et B en E.
   b) Montrer que f est une rotation d'angle $\frac{\pi}{3}$.
   c) Déterminer le centre O de f.
   d) Montrer que OABE est un losange.

On note J le milieu du segment [OD] et on désigne par S la similitude directe qui envoie A en I et O en J.

2. Montrer que S est de rapport $\frac12$ et d'angle $\frac{\pi}{3}$.
3. Soit $h=S\circ f^{-1}$.
   a) Déterminer $h(O)$ et $h(B)$.
   b) En déduire que h est l'homothétie de centre D et de rapport $\frac12$.
4. La droite (OE) coupe la droite (CD) en L. Soit $\Omega$ le milieu du segment [LD].
   a) Montrer que (OD) est parallèle à (AC) puis que (OD) est perpendiculaire à (OL).
   b) Montrer que $(\widehat{\overrightarrow{DC},\overrightarrow{DO}})\equiv\frac{\pi}{6}\ [2\pi]$.
   c) Montrer que $f(\Omega)=L$.
   d) En déduire que $\Omega$ est le centre de S.
5. Soit $K=S(B)$.
   a) Montrer que K est le milieu du segment [DE].
   b) Montrer que (KJ) et (OB) se coupent en $\Omega$.
6. La perpendiculaire à (IA) en I coupe (BE) en G.
   a) Vérifier que $\cos\widehat{A\Omega I}=\frac12$ et montrer que $\overrightarrow{\Omega A}\cdot\overrightarrow{\Omega I}=\Omega I^2$.
   b) En déduire que $\Omega$ appartient à (IG).

> Figure (dans l'énoncé, p. 2, pas à rendre) : A en bas à gauche avec angle droit marqué, B en bas à droite, C au-dessus de A. D en haut (un peu à droite de C), E à droite. Segments [CD], [DE], [EB], [CB], [AB], [AC] et les diagonales [CE] et [DB] qui se coupent en I.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | existence et unicité de f | justification/raisonnement | $AB=BE$ (car $BE=CD=CA=AB$) et $AB\neq0$ | — | nouvelle ligne: géométrie (déplacements) |
| 1b | f rotation d'angle $\frac{\pi}{3}$ | montrer-que | angle $(\overrightarrow{AB},\overrightarrow{BE})$ par relation de Chasles | — | preuve rédigée |
| 1c | centre O de f | construction (figure) | O tel que OAB équilatéral direct ; aussi ACDO parallélogramme | O : triangle OAB équilatéral, O du côté de C (non vérifié, contrôlé en coordonnées) | figure interactive |
| 1d | OABE losange | montrer-que | $OA=AB=BE=EO$ via la rotation | — | preuve rédigée |
| 2 | rapport et angle de S | montrer-que | $\frac{IJ}{AO}$ et $(\overrightarrow{AO},\overrightarrow{IJ})$ | rapport $\frac12$, angle $\frac{\pi}{3}$ (contrôlé en coordonnées) | nouvelle ligne: similitudes |
| 3a | $h(O)$, $h(B)$ | valeur | $f^{-1}(O)=O$, $f^{-1}(B)=A$ | $h(O)=J$, $h(B)=I$ (non vérifié) | nouvelle ligne: similitudes |
| 3b | h homothétie de centre D, rapport $\frac12$ | montrer-que | h de rapport $\frac12$, d'angle 0 ; J milieu de [OD], I milieu de [BD] | — | preuve rédigée |
| 4a | $(OD)\parallel(AC)$, $(OD)\perp(OL)$ | montrer-que | $\overrightarrow{OD}=\overrightarrow{AC}$ ; (OE)$\parallel$(AB) | — | preuve rédigée |
| 4b | $(\overrightarrow{DC},\overrightarrow{DO})$ | montrer-que | angles dans le parallélogramme ACDO | $\frac{\pi}{6}$ (contrôlé en coordonnées) | preuve rédigée |
| 4c | $f(\Omega)=L$ | montrer-que | triangle OLD rectangle en O, $\Omega$ milieu de l'hypoténuse : $O\Omega=OL$ et angle $\frac{\pi}{3}$ | — | preuve rédigée |
| 4d | $\Omega$ centre de S | justification/raisonnement | vérifier $S(\Omega)=\Omega$ via $S=h\circ f$ | — | preuve rédigée |
| 5a | K milieu de [DE] | montrer-que | $K=S(B)=h(f(B))=h(E)$ | — | preuve rédigée |
| 5b | (KJ) et (OB) se coupent en $\Omega$ | montrer-que | image de la droite (BO) par S, angle $\frac{\pi}{3}$ et point fixe | — | preuve rédigée |
| 6a | $\cos\widehat{A\Omega I}=\frac12$ et produit scalaire | montrer-que | $S(A)=I$ : angle $\frac{\pi}{3}$, $\Omega I=\frac12\Omega A$ | — | preuve rédigée |
| 6b | $\Omega\in(IG)$ | justification/raisonnement | $\overrightarrow{\Omega I}\cdot\overrightarrow{IA}=0$ | — | preuve rédigée |

### Notes
- Difficulté : difficile. Questions les plus dures : 4c et 5b (raisonnements purement géométriques, il faut voir le bon triangle).
- Liens : la rotation f (1) et l'homothétie h (3) servent à décomposer $S=h\circ f$ ; 4c donne le centre en 4d ; le centre $\Omega$ sert en 5b et 6.
- Pattern classique : « déplacement entre deux segments isométriques, puis similitude, composée avec un déplacement = homothétie, recherche du centre ». Tout est contrôlé en coordonnées ($A=0$, $B=1$, $C=i$) : $O=e^{i\pi/3}$, $\Omega\approx0.211+1.366i$, $\cos\widehat{A\Omega I}=0.5$.

## Exercice 3 (3 points) · 4s-m.identite-de-bezout, 4s-m.divisibilite

### Énoncé
Soit a un entier strictement supérieur à 1 et l'équation
$(E_a):\ (a^2+a-1)x-(a+2)y=1$, où $(x,y)\in\mathbb Z\times\mathbb Z$.

1. a) Soit un entier $d\geq2$. Montrer que si d divise $(a+2)$ alors $a^2+a-1\equiv1\ (\mathrm{mod}\ d)$.
   b) En déduire que $a^2+a-1$ et $(a+2)$ sont premiers entre eux.
2. a) Vérifier que le couple $(1,\ a-1)$ est une solution de $(E_a)$.
   b) Résoudre dans $\mathbb Z\times\mathbb Z$ l'équation $(E_a)$.
3. Déterminer les entiers $n\in\mathbb Z$ tels que $(a+2)n\equiv1\ (\mathrm{mod}\ (a^2+a-1))$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $a^2+a-1\equiv1\ [d]$ | montrer-que | $a\equiv-2\ [d]$ puis $4-2-1=1$ | — | nouvelle ligne: arithmétique |
| 1b | premiers entre eux | justification/raisonnement | par l'absurde avec $d=\mathrm{pgcd}\geq2$ | — | preuve rédigée |
| 2a | $(1,a-1)$ solution | montrer-que | développer $(a+2)(a-1)=a^2+a-2$ | — | nouvelle ligne: arithmétique |
| 2b | résoudre $(E_a)$ | ensemble/équation | Gauss avec la solution particulière | $x=1+(a+2)k$, $y=a-1+(a^2+a-1)k$, $k\in\mathbb Z$ (non vérifié) | nouvelle ligne: arithmétique |
| 3 | inverse de $a+2$ modulo $a^2+a-1$ | ensemble/équation | ramener à $(E_a)$ avec $y=-n$ | $n\equiv1-a\ (\mathrm{mod}\ a^2+a-1)$ (contrôlé pour $a=2..5$) | nouvelle ligne: arithmétique |

### Notes
- Difficulté : moyen. Question la plus dure : 3 (traduire la congruence en équation $(E_a)$ et bien gérer le signe).
- Liens : 1b justifie l'existence de solutions et le théorème de Gauss en 2b ; 2b donne directement 3.
- Pattern classique : « équation $ax+by=1$ avec paramètre, solution particulière donnée, puis inverse modulaire ». La présence du paramètre $a$ est le point délicat pour l'app (calcul symbolique, pas seulement numérique).

## Exercice 4 (6.5 points) · 4s-m.fonction-logarithme, 4s-m.continuite-et-limites, 4s-m.derivabilite, 4s-m.integrales, 4s-m.suites-reelles

### Énoncé
Soit f la fonction définie sur $[0,+\infty[$ par $\begin{cases}f(x)=\sqrt{x}(1-\ln x) & \text{si } x>0\\ f(0)=0\end{cases}$.
On désigne par $\xi$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

**Partie A.**
1. a) Montrer que f est continue à droite en 0.
   b) Montrer que $\lim_{x\to0^+}\frac{f(x)}{x}=+\infty$ et interpréter graphiquement.
2. Calculer $\lim_{x\to+\infty}f(x)$ et $\lim_{x\to+\infty}\frac{f(x)}{x}$. Interpréter graphiquement.
3. Soit f' la fonction dérivée de f.
   a) Montrer que pour tout $x>0$, $f'(x)=-\frac{1}{2\sqrt x}(1+\ln x)$.
   b) Dresser le tableau de variation de f.
4. Soit le point $I(e,0)$ et T la tangente à $\xi$ en I.
   a) Montrer qu'une équation de la tangente T est $y=-\frac{1}{\sqrt e}(x-e)$.
   b) On donne ci-contre le tableau de variation de la fonction f' sur $]0,+\infty[$. Montrer alors que $f(x)\geq-\frac{1}{\sqrt e}(x-e)$ si, et seulement si $x\geq e$.
5. Dans la figure 2 de l'annexe jointe, on donne la courbe de la fonction logarithme népérien dans le repère $(O,\vec i,\vec j)$.
   a) Placer le point $K\left(\frac1e,\frac{2}{\sqrt e}\right)$ dans le repère $(O,\vec i,\vec j)$.
   b) Tracer dans le même repère T et $\xi$.

> Tableau de variation de f' donné (p. 3) : $x$ de 0 à $+\infty$ ; double barre en 0 ; f' décroît de $+\infty$ (à droite de 0) jusqu'à $-\frac{1}{\sqrt e}$ en $x=e$, puis croît vers 0 en $+\infty$.

**Partie B.**
Soit $n\in\mathbb N^*$. On considère les fonctions $G_n$ et $H_n$ définies sur $]0,+\infty[$ respectivement par
$G_n(x)=\int_x^e\sqrt t\,(1-\ln t)^n\,dt$ et $H_n(x)=\int_{\ln x}^1 e^{\frac32 t}(1-t)^n\,dt$.

1. Montrer que les fonctions $G_n$ et $H_n$ sont dérivables sur $]0,+\infty[$.
2. Montrer que $G_n(x)=H_n(x)$, pour tout $x>0$.
3. Soit la suite U définie sur $\mathbb N^*$ par $U_n=\int_1^e\sqrt t\,(1-\ln t)^n\,dt$.
   a) Montrer que pour tout $n\geq1$, $\frac{1}{n+1}\leq U_n\leq\frac{e^{\frac32}}{n+1}$.
   b) En déduire $\lim_{n\to+\infty}U_n$.
4. Soit les suites $(S_k)_{k\geq1}$ et $(T_k)_{k\geq1}$ définies par $S_k=\sum_{n=1}^{k}\frac{U_n}{n}$ et $T_k=\sum_{n=1}^{k}\frac{1}{n(n+1)}$.
   a) Montrer que pour tout entier $k\geq1$, $T_k=1-\frac{1}{k+1}$.
   b) Montrer que pour tout entier $k\geq1$, $S_k\leq e^{\frac32}$.
   c) En déduire que la suite $(S_k)_{k\geq1}$ est convergente vers un réel a tel que $1\leq a\leq e^{\frac32}$.

> Figure 2 (annexe p. 6) : repère $(O,\vec i,\vec j)$ avec la courbe $y=\ln x$. Traits en pointillés : $y=-1$ jusqu'à la courbe (abscisse $\frac1e$), $y=\frac12$ (abscisse $\sqrt e$), $y=1$ (abscisse $e$). Sur l'axe des ordonnées sont marqués $-1$, $\frac12$, $1$ et le point $\frac{2}{\sqrt e}$. Le tracé de $\xi$ et T se fait sur cette figure.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1a | continuité à droite en 0 | justification/raisonnement | $\lim_{0^+}\sqrt x\ln x=0$ | $\lim_{0^+}f=0=f(0)$ | lignes existantes (analyse) |
| A1b | $\lim_{0^+}\frac{f(x)}{x}$ + interprétation | valeur | $\frac{f(x)}{x}=\frac{1-\ln x}{\sqrt x}$ | $+\infty$ : demi-tangente verticale en O (non vérifié) | lignes existantes (analyse) |
| A2 | limites en $+\infty$ + interprétation | valeur | produit, croissances comparées | $-\infty$ ; $0$ : branche parabolique de direction $(O,\vec i)$ (non vérifié) | lignes existantes (analyse) |
| A3a | expression de f' | montrer-que | dérivée d'un produit | — | lignes existantes (analyse) |
| A3b | tableau de variation | tableau de variation | signe de $1+\ln x$ | croissante sur $[0,\frac1e]$, décroissante après ; max $f(\frac1e)=\frac{2}{\sqrt e}$ ; $-\infty$ en $+\infty$ (non vérifié) | tableau de variation |
| A4a | équation de T | montrer-que | $f(e)=0$, $f'(e)=-\frac{1}{\sqrt e}$ | — | lignes existantes (analyse) |
| A4b | position $\xi$ / T | justification/raisonnement | $\varphi=f-$T, $\varphi'=f'+\frac{1}{\sqrt e}\geq0$ (lecture du tableau de f'), $\varphi(e)=0$ | — | lignes existantes (analyse) |
| A5a | placer K | construction (figure) | lire $\frac1e$ sur la courbe de ln à $y=-1$ ; $\frac{2}{\sqrt e}$ déjà sur l'axe | — | construction sur annexe |
| A5b | tracer T et $\xi$ | tracé de courbe | K = point max ; I(e,0) ; demi-tangente verticale en O | — | tracé |
| B1 | dérivabilité de $G_n$, $H_n$ | justification/raisonnement | intégrale fonction de sa borne, composée avec $\ln$ | — | preuve rédigée |
| B2 | $G_n=H_n$ | montrer-que | même dérivée $-\sqrt x(1-\ln x)^n$ et égalité en $x=e$ | — | preuve rédigée |
| B3a | encadrement de $U_n$ | montrer-que | $U_n=H_n(1)=\int_0^1e^{\frac32t}(1-t)^n\,dt$ et $1\leq e^{\frac32t}\leq e^{\frac32}$ | — (contrôlé numériquement) | preuve rédigée |
| B3b | $\lim U_n$ | valeur | gendarmes | $0$ (non vérifié) | lignes existantes (analyse) |
| B4a | $T_k$ | montrer-que | $\frac{1}{n(n+1)}=\frac1n-\frac1{n+1}$, télescopage | — | preuve rédigée |
| B4b | $S_k\leq e^{\frac32}$ | montrer-que | $\frac{U_n}{n}\leq\frac{e^{3/2}}{n(n+1)}$ et $T_k\leq1$ | — | preuve rédigée |
| B4c | convergence de $S_k$ | justification/raisonnement | $(S_k)$ croissante majorée ; $S_k\geq T_k\to1$ | $1\leq a\leq e^{\frac32}$ | preuve rédigée |

### Notes
- Difficulté : moyen pour la partie A, difficile pour la partie B. Question la plus dure : B2 (voir le changement de variable $t=e^u$ ou dériver les deux) puis B4c (minorer a par 1).
- Liens : A3a/A4a donnent T ; le tableau de f' (donné) sert en A4b ; B2 donne l'écriture de $U_n$ utile en B3a ; B3a sert en B4b et B4c.
- Pattern classique : « étude d'une fonction ln, tangente et position, tracé sur annexe » puis « suite définie par une intégrale, encadrement, somme télescopique ». Contrôle numérique : $U_1\approx0.881$, $U_2\approx0.508$, $S_{59}\approx1.53$.

## Remarques sur le sujet
- Équilibre : 7.5 points de géométrie (complexes + similitudes), 3 d'arithmétique, 6.5 d'analyse. Pas de probabilités.
- Sujet long : deux annexes à rendre, beaucoup de « montrer que » purement géométriques (ex. 2 a 15 sous-questions).
- Ex. 1 : l'application $z'=\frac{iz+2}{z-i}$ est une inversion de centre A suivie d'une symétrie ; l'app devrait afficher A, M, M' en direct (figure interactive) pour faire voir $AM\cdot AM'=1$.
- Ex. 3 : arithmétique avec paramètre $a$ ; l'app doit vérifier une réponse littérale (en $a$ et $k$), pas seulement un nombre.
- Ex. 4 Partie A est jouable avec les lignes d'analyse existantes ; la Partie B demande des preuves rédigées (intégrales, sommes) que l'app ne sait pas encore faire.
