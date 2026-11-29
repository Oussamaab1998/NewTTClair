# Bac Maths 2020 · session de contrôle

- Source : `~/Downloads/math-20-c.pdf` (5 pages, scan). Annexe à rendre : page 5/5, la figure de l'exercice 1 (triangle équilatéral ABC, cercles (Γ) et (Γ')).
- Durée 4h, coefficient 4 (as printed).
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5 | 4s-m.similitudes | — | Similitude directe de centre B dans un triangle équilatéral, puis similitude indirecte σ = S∘S(AB) | Figure en annexe (p. 5), constructions à faire dessus |
| 2 | 4 | 4s-m.divisibilite | — | Cubes modulo 7 et équation $x^3+y^3=9990$ dans $\mathbb{N}^*\times\mathbb{N}^*$ | aucune |
| 3 | 5 | 4s-m.probabilites | — | Deux urnes, une boule passe de U₁ à U₂, arbre, loi du nombre de boules noires restantes, loi géométrique | Arbre à recopier et compléter (dans l'énoncé) |
| 4 | 6 | 4s-m.fonction-logarithme | 4s-m.integrales, 4s-m.suites-reelles, 4s-m.derivabilite | Étude de $f(x)=\frac{x\ln(1+x)}{1+x}$, puis intégrales $G$, $F_n$ et suite $V_n$ | Tracé de (C) sur la copie (pas d'annexe) |

## Exercice 1 (5 points) · 4s-m.similitudes

### Énoncé
Le plan est orienté.

Dans la **figure** de l'annexe jointe, ABC est un triangle équilatéral direct de centre O.

I, J et K sont les milieux respectifs des côtés $[BC]$, $[AC]$ et $[AB]$.

Soit S la similitude directe de centre B et telle que $S(J)=C$.

1) Déterminer l'angle de S et montrer que son rapport est égal à $\frac{2\sqrt3}{3}$.

2) Soit $(\Gamma)$ le cercle de diamètre $[AB]$ et $(\Gamma')$ le cercle circonscrit au triangle ABC.
   a) Montrer que $S(K)=O$.
   b) En déduire que $S(\Gamma)=\Gamma'$.
   c) Déterminer et construire le point $A'=S(A)$.

3) La droite (OC) recoupe $(\Gamma')$ en P et la droite (BP) recoupe $(\Gamma)$ en Q.

On note $S^{-1}$ l'application réciproque de S.
   a) Donner la nature et les éléments caractéristiques de $S^{-1}$.
   b) Montrer que $S^{-1}(A)=Q$.
   c) Quelle est la nature du triangle BJQ ?
   d) Prouver que K est le milieu du segment $[QI]$.

4) Soit $\sigma=S\circ S_{(AB)}$ où $S_{(AB)}$ est la symétrie orthogonale d'axe (AB).
   a) Justifier que σ est une similitude indirecte et déterminer ses éléments caractéristiques.
   b) Déterminer $\sigma(Q)$ et $\sigma(J)$.
   c) La droite (IJ) coupe la droite (QB) en un point M.
      Déterminer et construire le point $M'=\sigma(M)$.

> Figure (annexe, page 5/5) : triangle équilatéral ABC, [AB] presque horizontal en bas (A à gauche, B à droite), C en haut. O (centre) marqué au milieu. J sur [AC], I sur [BC], K milieu de [AB]. Cercle (Γ') circonscrit à ABC (passe par A, B, C). Cercle (Γ) de diamètre [AB] (centre K), qui passe aussi par I et J. P, Q, A', M ne sont pas tracés.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Angle et rapport de S | valeur | angle $(\overrightarrow{BJ},\overrightarrow{BC})$, rapport $BC/BJ$ (BJ hauteur) | angle $-\frac{\pi}{6}$, rapport $\frac{2\sqrt3}{3}$ (non vérifié, calcul agent) | nouvelle ligne: similitudes |
| 2a | $S(K)=O$ | montrer-que | même angle $(\overrightarrow{BK},\overrightarrow{BO})=-\frac{\pi}{6}$ et $BO/BK=\frac{2\sqrt3}{3}$ | — | preuve rédigée |
| 2b | $S(\Gamma)=\Gamma'$ | justification/raisonnement | image d'un cercle : centre K→O, rayon multiplié par le rapport | — | preuve rédigée |
| 2c | $A'=S(A)$ | construction (figure) | [BA] diamètre de Γ donc $[BA']$ diamètre de Γ' | A' point de Γ' diamétralement opposé à B (non vérifié) | construction sur annexe |
| 3a | Nature de $S^{-1}$ | valeur | réciproque d'une similitude | similitude directe de centre B, angle $\frac{\pi}{6}$, rapport $\frac{\sqrt3}{2}$ (non vérifié) | nouvelle ligne: similitudes |
| 3b | $S^{-1}(A)=Q$ | montrer-que | angles inscrits / BQ, angle (BA,BQ) | — | preuve rédigée |
| 3c | Nature de BJQ | justification/raisonnement | BJ = BQ et angle $\frac{\pi}{3}$ | triangle équilatéral (non vérifié) | preuve rédigée |
| 3d | K milieu de [QI] | montrer-que | Q symétrique de J par rapport à (AB), symétries du triangle | — | preuve rédigée |
| 4a | σ similitude indirecte, éléments | valeur | composée d'une similitude directe et d'une symétrie axiale ; centre fixe B | centre B, rapport $\frac{2\sqrt3}{3}$, axe : bissectrice intérieure de l'angle $\widehat{ABJ}$ (non vérifié, calcul agent) | nouvelle ligne: similitudes |
| 4b | $\sigma(Q)$, $\sigma(J)$ | valeur | $S_{(AB)}$ échange J et Q | $\sigma(Q)=C$, $\sigma(J)=A$ (non vérifié) | nouvelle ligne: similitudes |
| 4c | $M'=\sigma(M)$ | construction (figure) | image de (QB) et de (IJ) par σ, intersection | M' symétrique de C par rapport à B (non vérifié, calcul agent) | construction sur annexe |

### Notes
- Difficulté : moyen. Question la plus dure : 4c (trouver les deux droites images et leur intersection) puis 4a (axe de σ).
- Liens : 1 → 2a (même angle et rapport) → 2b → 2c ; 3b utilise 3a ; 3c et 3d utilisent 3b ; 4b utilise $S_{(AB)}(J)=Q$ et 3b ; 4c utilise 4b.
- Pattern classique : « similitude directe de centre un sommet dans un triangle équilatéral, puis composée avec une symétrie axiale → similitude indirecte ».

## Exercice 2 (4 points) · 4s-m.divisibilite

### Énoncé
Soit $k\in\mathbb{N}^*$ et r le reste modulo 7 de k.

1) Montrer chacun des résultats suivants :
   $k^3\equiv1\pmod 7$, si et seulement si, $r\in\{1,2,4\}$.
   $k^3\equiv6\pmod 7$, si et seulement si, $r\in\{3,5,6\}$.
   $k^3\equiv0\pmod 7$, si et seulement si, $r=0$.

2) Soit $(x,y)\in\mathbb{N}^*\times\mathbb{N}^*$. Déterminer les restes possibles modulo 7 de $x^3+y^3$.

3) Pour tout $a\in\mathbb{N}^*$, on désigne par $E_a=\{(x,y)\in\mathbb{N}^*\times\mathbb{N}^*,\ x^3+y^3=a\}$.

Montrer que les équations $x^3+y^3\equiv3\pmod 7$ et $x^3+y^3\equiv4\pmod 7$ n'admettent pas de solutions dans $\mathbb{N}^*\times\mathbb{N}^*$.

4) On considère l'ensemble $E_{9990}$. Supposons qu'il existe $(x,y)\in\mathbb{N}^*\times\mathbb{N}^*$ tel que $(x,y)\in E_{9990}$.
   a) Montrer alors que $x\equiv0\pmod 7$ ou $y\equiv0\pmod 7$.
   b) Déterminer $E_{9990}$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Cubes modulo 7 selon le reste | montrer-que | tableau des restes $r^3$ mod 7 | $\{1,2,4\}\to1$, $\{3,5,6\}\to6$, $0\to0$ (non vérifié, calcul agent) | nouvelle ligne: congruences (tableau de restes) |
| 2 | Restes possibles de $x^3+y^3$ | ensemble/équation | sommes de deux éléments de $\{0,1,6\}$ | $\{0,1,2,5,6\}$ (non vérifié, calcul agent) | nouvelle ligne: congruences |
| 3 | Pas de solution pour 3 et 4 | justification/raisonnement | lecture de 2) | — | nouvelle ligne: congruences |
| 4a | $x\equiv0$ ou $y\equiv0$ (mod 7) | justification/raisonnement | $9990\equiv1\pmod 7$, seule écriture $1=0+1$ | — | preuve rédigée |
| 4b | $E_{9990}$ | ensemble/équation | x = 7m avec $343m^3<9990$, essais m = 1, 2, 3 | $\{(21,9),(9,21)\}$ (non vérifié, calcul agent) | nouvelle ligne: congruences |

### Notes
- Difficulté : facile à moyen. Question la plus dure : 4b (borner x, tester les multiples de 7, ne pas oublier la symétrie).
- Liens : 1 → 2 → 3 et 4a ; 4a → 4b.
- Pattern classique : « restes des puissances modulo un premier, puis équation diophantienne bornée ».
- L'énoncé définit $E_a$ en 3) mais ne l'utilise qu'en 4) : à garder tel quel.

## Exercice 3 (5 points) · 4s-m.probabilites

### Énoncé
On dispose d'une urne $U_1$ contenant deux boules noires et deux boules blanches et d'une urne $U_2$ contenant une boule noire et trois boules blanches. Toutes les boules sont indiscernables au toucher. On procède à l'expérience aléatoire suivante :

On tire au hasard une boule de $U_1$.

- Si elle est blanche, on la remet dans $U_1$ et on tire simultanément deux boules de $U_2$,
- Si elle est noire, on la met dans $U_2$ et on tire simultanément deux boules de $U_2$.

On considère les évènements suivants :

A « La boule tirée de $U_1$ est blanche. »

B « On tire deux boules blanches de l'urne $U_2$. »

C « On tire deux boules noires de l'urne $U_2$. »

D « On tire deux boules de couleurs différentes de l'urne $U_2$. »

1) a) Recopier et compléter l'arbre de choix suivant :

> Arbre : racine → A (probabilité 0.5 écrite) et $\bar A$. De A partent deux branches vers $A\cap B$ et $A\cap D$. De $\bar A$ partent trois branches vers $\bar A\cap B$, $\bar A\cap C$, $\bar A\cap D$ ; seule la branche vers $\bar A\cap D$ porte une valeur : 0.6. Les autres probabilités sont à compléter.

   b) Déterminer $p(B)$ et $p(D)$.
   c) Montrer que la probabilité qu'il ne reste aucune boule noire dans $U_2$ est égale à $\frac{3}{10}$.

2) Soit X la variable aléatoire ayant pour valeur le nombre de boules noires restantes dans $U_2$.
   a) Déterminer la loi de probabilité de X.
   b) Quelle est la probabilité qu'il reste au moins une boule noire dans $U_2$ ?

3) On répète n fois de suite $(n>1)$ et de manière indépendante l'expérience aléatoire précédente.
   On désigne par $F_n$ l'évènement : « Il ne reste dans $U_2$ aucune boule noire pour les (n-1) premières épreuves et il reste au moins une boule noire à la $n^{\text{ème}}$ épreuve ».
   Quelle est la probabilité $p_n$ de $F_n$ ?

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Compléter l'arbre | loi/probabilité | tirages simultanés : $C_4^2=6$ cas si A, $C_5^2=10$ si $\bar A$ | branches : $\bar A$ 0.5 ; B\|A 1/2, D\|A 1/2 ; B\|Ā 3/10, C\|Ā 1/10, D\|Ā 6/10 (non vérifié, calcul agent) | lignes existantes (proba), arbre |
| 1b | $p(B)$, $p(D)$ | valeur | probabilités totales | $p(B)=\frac25$, $p(D)=\frac{11}{20}$ (non vérifié, calcul agent) | lignes existantes (proba) |
| 1c | P(aucune noire restante) = 3/10 | montrer-que | événement = $(A\cap D)\cup(\bar A\cap C)$ | $\frac14+\frac1{20}=\frac3{10}$ (non vérifié) | lignes existantes (proba) |
| 2a | Loi de X | loi/probabilité | X ∈ {0,1,2} | $P(X=0)=\frac3{10}$, $P(X=1)=\frac{11}{20}$, $P(X=2)=\frac3{20}$ (non vérifié, calcul agent) | lignes existantes (proba) |
| 2b | $P(X\ge1)$ | valeur | complémentaire | $\frac7{10}$ (non vérifié) | lignes existantes (proba) |
| 3 | $p_n$ | valeur | épreuves indépendantes, premier succès au rang n | $p_n=\left(\frac3{10}\right)^{n-1}\cdot\frac7{10}$ (non vérifié) | lignes existantes (proba) |

### Notes
- Difficulté : facile à moyen. Question la plus dure : 1c / 2a (bien traduire « boules noires restantes » en événements de l'arbre).
- Liens : 1a → 1b, 1c ; 1c = $P(X=0)$ → 2a, 2b → 3.
- Pattern classique : « transfert d'une boule d'une urne à l'autre, arbre, loi d'une variable, répétition jusqu'au premier succès ».

## Exercice 4 (6 points) · 4s-m.fonction-logarithme

### Énoncé
Soit f la fonction définie sur $]-1,+\infty[$ par $f(x)=\frac{x\ln(1+x)}{1+x}$.

On désigne par (C) sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

A)
1) a) Montrer que $\lim\limits_{x\to-1^+}f(x)=+\infty$. Interpréter graphiquement le résultat.
   b) Montrer que $\lim\limits_{x\to+\infty}f(x)=+\infty$ et $\lim\limits_{x\to+\infty}\frac{f(x)}{x}=0$. Interpréter graphiquement les résultats.
2) a) Montrer que f est dérivable sur $]-1,+\infty[$.
   b) Montrer que $f'(x)=\frac{x+\ln(1+x)}{(1+x)^2}$, $x>-1$.
   c) Montrer que $x+\ln(1+x)>0$, si et seulement si, $x>0$.
   d) En déduire le tableau de variation de f.
   e) Tracer (C).

B) Soit G la fonction définie sur $[1,+\infty[$ par $G(x)=\int_1^x\frac{f(t)}{t}\,dt$.

Pour tout entier $n\ge1$, on pose $V_n=\int_1^{\frac{n+1}{n}}f(t^n)\,dt$ et on considère la fonction $F_n$ définie sur $[1,+\infty[$ par $F_n(x)=\int_1^{x^n}\frac{f(t)}{t}\sqrt[n]{t}\,dt$.

1) Montrer que $G(x)=\frac12\ln^2(1+x)-\frac12\ln^2(2)$, $x\ge1$.
2) Montrer que pour tout $x\ge1$, $G(x^n)\le F_n(x)\le xG(x^n)$.
3) Montrer que $F_n$ est dérivable sur $[1,+\infty[$ et que $F_n'(x)=nf(x^n)$, $x\ge1$.
4) En déduire que pour tout entier $n\ge1$, $nV_n=F_n\!\left(\frac{n+1}{n}\right)$.
5) a) Montrer que $G\!\left(\left(\frac{n+1}{n}\right)^n\right)\le nV_n\le\left(\frac{n+1}{n}\right)G\!\left(\left(\frac{n+1}{n}\right)^n\right)$, $n\ge1$.
   b) Vérifier que $\left(\frac{n+1}{n}\right)^n=e^{n\ln\left(1+\frac1n\right)}$. En déduire que $\lim\limits_{n\to+\infty}\left(\frac{n+1}{n}\right)^n=e$.
   c) Déterminer $\lim\limits_{n\to+\infty}nV_n$ puis $\lim\limits_{n\to+\infty}V_n$.

> Note de lecture : dans $F_n$, l'indice de la racine est petit sur le scan ; on lit $\sqrt[n]{t}$, ce qui est cohérent avec $F_n'(x)=nf(x^n)$ en B.3.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1a | Limite en $-1^+$ + interprétation | valeur | $x\ln(1+x)\to+\infty$, $1+x\to0^+$ | $+\infty$, asymptote verticale $x=-1$ (non vérifié) | lignes existantes (analyse) |
| A1b | Limites en $+\infty$ + interprétation | valeur | $\frac{f(x)}{x}=\frac{\ln(1+x)}{1+x}\to0$ | branche parabolique de direction (Ox) (non vérifié) | lignes existantes (analyse) |
| A2a | f dérivable | justification/raisonnement | opérations sur fonctions dérivables | — | lignes existantes (analyse) |
| A2b | Expression de f′ | montrer-que | dérivée d'un quotient | — | lignes existantes (analyse) |
| A2c | Signe de $x+\ln(1+x)$ | justification/raisonnement | fonction strictement croissante nulle en 0 | — | lignes existantes (analyse) |
| A2d | Tableau de variation | tableau de variation | signe de f′ | décroissante sur $]-1,0]$, croissante sur $[0,+\infty[$, min $f(0)=0$ (non vérifié) | tableau de variation |
| A2e | Tracer (C) | tracé de courbe | asymptote, branche parabolique, minimum | — | tracé |
| B1 | Expression de G | montrer-que | $\frac{f(t)}{t}=\frac{\ln(1+t)}{1+t}$, forme $u'u$ | — | nouvelle ligne: intégrales |
| B2 | Encadrement de $F_n$ | montrer-que | $1\le\sqrt[n]{t}\le x$ sur $[1,x^n]$, intégrand positif | — | preuve rédigée |
| B3 | $F_n'(x)=nf(x^n)$ | montrer-que | dérivée de $x\mapsto\int_1^{u(x)}$ | — | nouvelle ligne: intégrales |
| B4 | $nV_n=F_n(\frac{n+1}{n})$ | montrer-que | primitive $F_n$ de $nf(x^n)$, $F_n(1)=0$ | — | nouvelle ligne: intégrales |
| B5a | Encadrement de $nV_n$ | montrer-que | B2 avec $x=\frac{n+1}{n}$ + B4 | — | preuve rédigée |
| B5b | Limite $(1+\frac1n)^n$ | valeur | $n\ln(1+\frac1n)\to1$ | $e$ | lignes existantes (analyse) |
| B5c | $\lim nV_n$, $\lim V_n$ | valeur | gendarmes + continuité de G | $\lim nV_n=G(e)=\frac12\ln^2(1+e)-\frac12\ln^2 2\approx0{,}622$ ; $\lim V_n=0$ (non vérifié, calcul agent) | nouvelle ligne: suites |

### Notes
- Difficulté : partie A facile, partie B difficile. Question la plus dure : B2 (encadrer $\sqrt[n]{t}$ et voir que $f(t)/t\ge0$) puis B5c.
- Liens : A2c → A2d ; B1 donne G utilisée en B5a et B5c ; B2 + B4 → B5a ; B5b → B5c ; B3 → B4.
- Pattern classique : « étude d'une fonction ln, puis fonction définie par une intégrale à borne variable, encadrement et limite d'une suite d'intégrales ».

## Remarques sur le sujet
- Équilibre : 5 pts géométrie (similitudes), 4 pts arithmétique, 5 pts probabilités, 6 pts analyse (ln + intégrales + suite).
- Sujet de longueur normale ; l'exercice 4 B est le plus technique (intégrale de borne $x^n$ et racine n-ième).
- Seuls l'exercice 3 et la partie A de l'exercice 4 sont jouables avec les lignes actuelles de l'app (proba, analyse).
- L'exercice 1 demande des constructions sur la figure de l'annexe (A', M') : il faudra une figure interactive avec similitudes.
- L'exercice 2 demande un tableau des restes modulo 7 : une ligne « congruences » serait utile pour plusieurs sujets (voir aussi 2023 contrôle Ex4).
