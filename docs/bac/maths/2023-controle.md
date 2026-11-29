# Bac Maths 2023 · session de contrôle

- Source : `~/Downloads/math-23-c.pdf` (5 pages, scan). Annexe à rendre : page 5/5, la courbe ζ de l'exercice 3 avec les droites y = 1 et y = x (pour tracer ζ′).
- Durée 4h, coefficient 4 (as printed).
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5 | 4s-m.similitudes | 4s-m.deplacements | Rectangle ABCD d'angle π/8 : rotation R, similitude directe S, homothétie h, similitude indirecte S′ et son centre/axe | Figure dans l'énoncé (p. 1), pas sur l'annexe |
| 2 | 4 | 4s-m.probabilites | — | Dé à faces −2, −2, 1, 1, 1, 1 puis tirage de 2 ou 3 cartes ; probabilité conditionnelle, loi et espérance d'une réduction | aucune |
| 3 | 7 | 4s-m.fonction-exponentielle | 4s-m.fonctions-reciproques, 4s-m.integrales, 4s-m.suites-reelles, 4s-m.continuite-et-limites | $f(x)=e^{-\frac1{x+1}}$, f(−1) = 0 : continuité, dérivabilité à droite, bijection, aire encadrée, suite d'intégrales | Annexe (p. 5) : tracer ζ′ |
| 4 | 4 | 4s-m.divisibilite | — | Carrés modulo 7 et équation $P_n(x)=x^2+2(n+1)^3x+1\equiv0\pmod7$ | Tableau à recopier et compléter (dans l'énoncé) |

## Exercice 1 (5 points) · 4s-m.similitudes

### Énoncé
Dans la figure ci-dessous ABCD est un rectangle de centre I tel que $(\widehat{\overrightarrow{AC},\overrightarrow{AD}})\equiv\frac{\pi}{8}\ [2\pi]$ et K est le symétrique de B par rapport à C.

1. a) Montrer qu'il existe un unique déplacement R tel que $R(A)=B$ et $R(C)=D$.
   b) Montrer que R est la rotation de centre I et d'angle $\frac{\pi}{4}$.

2. On désigne par E et F les symétriques respectifs de I par rapport à B et D.

Soit S la similitude directe qui envoie A en E et C en F.
   a) Déterminer le rapport et l'angle de S.
   b) Montrer que I est le centre de S.

3. Soit $h=R\circ S^{-1}$ où $S^{-1}$ est la similitude réciproque de S.
   Montrer que h est l'homothétie de centre I et de rapport $\frac12$.

4. Soit $S'=S_{(CD)}\circ h$, où $S_{(CD)}$ est la symétrie orthogonale d'axe (CD).
   a) Montrer que S′ est une similitude indirecte dont on précisera le rapport.
   b) Montrer que $S'(E)=K$ et $S'(F)=D$.
   c) Soit G le symétrique de I par rapport à C et J le milieu de [DK].
   Déterminer $S'(I)$ et $S'(G)$.

5. Soit H le milieu du segment $[CD]$.
   a) Déterminer $h(J)$ et en déduire que J est le milieu de $[FG]$.
   b) Montrer que le centre Ω de S′ est le centre de gravité du triangle IFG.
   c) Déterminer l'axe de S′.

> Figure (p. 1, à droite de la question 2) : rectangle ABCD avec A en haut à gauche, D en haut à droite, B en bas à gauche, C en bas à droite (côté [AD] horizontal et long). Diagonales [AC] et [BD] se coupant en I. La droite (BC) est prolongée vers la droite jusqu'à K (CK = BC). E, F, G, H, J ne sont pas tracés.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Existence et unicité de R | justification/raisonnement | $AC=BD$ (diagonales du rectangle), $AC\ne0$ | — | preuve rédigée |
| 1b | R rotation de centre I, angle $\frac{\pi}{4}$ | montrer-que | angle $(\overrightarrow{AC},\overrightarrow{BD})$ ; R(I) = milieu de [BD] = I | — | nouvelle ligne: isométries |
| 2a | Rapport et angle de S | valeur | $\frac{EF}{AC}$ et $(\overrightarrow{AC},\overrightarrow{EF})$, EF = 2 BD | rapport 2, angle $\frac{\pi}{4}$ (non vérifié, calcul agent) | nouvelle ligne: similitudes |
| 2b | I centre de S | montrer-que | S(I) = milieu de [EF] = I | — | nouvelle ligne: similitudes |
| 3 | h homothétie de centre I, rapport $\frac12$ | montrer-que | angles $\frac{\pi}{4}-\frac{\pi}{4}=0$, rapport $1\times\frac12$, I fixe | — | nouvelle ligne: similitudes |
| 4a | S′ similitude indirecte, rapport | valeur | composée d'une homothétie et d'une symétrie axiale | rapport $\frac12$ | nouvelle ligne: similitudes |
| 4b | $S'(E)=K$, $S'(F)=D$ | montrer-que | $h(E)=B$, $h(F)=D$, puis symétrie d'axe (CD) | — | nouvelle ligne: similitudes |
| 4c | $S'(I)$, $S'(G)$ | valeur | $S_{(CD)}(I)$ ; $h(G)=C$ | $S'(I)=J$, $S'(G)=C$ (non vérifié, calcul agent) | nouvelle ligne: similitudes |
| 5a | $h(J)$, J milieu de [FG] | valeur | J sur la droite (IH) avec IJ = 2 IH ; h conserve les milieux | $h(J)=H$ (non vérifié, calcul agent) | preuve rédigée |
| 5b | Ω centre de gravité de IFG | montrer-que | relation vectorielle $\overrightarrow{\Omega J}=-\frac12\overrightarrow{\Omega I}$ … ou $S'(I)=J$ et Ω sur (IJ) | — | preuve rédigée |
| 5c | Axe de S′ | valeur | axe passant par Ω, I et J de part et d'autre de Ω | droite passant par Ω et perpendiculaire à (IJ), donc parallèle à (CD) (non vérifié, calcul agent) | nouvelle ligne: similitudes |

### Notes
- Difficulté : moyen. Question la plus dure : 5b puis 5c (centre et axe d'une similitude indirecte).
- Liens : 1b + 2 → 3 ; 3 → 4a, 4b, 4c, 5a ; 4c ($S'(I)=J$) → 5b → 5c.
- Pattern classique : « rotation puis similitude directe dans un rectangle, composée → homothétie, puis similitude indirecte S = symétrie ∘ homothétie, centre = centre de gravité ».

## Exercice 2 (4 points) · 4s-m.probabilites

### Énoncé
On dispose d'un dé cubique équilibré dont les faces sont marquées −2 ; −2 ; 1 ; 1 ; 1 ; 1 et d'une boite contenant deux cartes vertes et trois cartes rouges. Toutes les cartes sont indiscernables au toucher.

Un jeu consiste à lancer le dé deux fois de suite. On s'intéresse au produit des deux nombres obtenus.

- Si le produit des deux nombres obtenus est positif, on tire simultanément trois cartes de la boite.
- Si le produit des deux nombres obtenus est négatif, on tire simultanément deux cartes de la boite.

1. On considère les évènements :

   A : « Le produit des nombres obtenus est positif. »

   B : « Avoir deux cartes vertes. »

   a) Montrer $P(A)=\frac59$.
   b) Montrer que $P(B)=\frac{19}{90}$.

2. On a obtenu deux cartes vertes, calculer la probabilité qu'on a obtenu un produit positif.

3. Un magasin offre une réduction à ses clients moyennant le jeu précédent. Le client bénéficie d'une réduction de 20 dinars sur chaque carte verte tirée et aucune réduction sur les cartes rouges. Soit X la variable aléatoire égale à la réduction totale en dinars obtenu par un client.
   a) Montrer que $P(X=0)=\frac{17}{90}$.
   b) Déterminer la loi de probabilité de X.
   c) Calculer l'espérance mathématique de X.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $P(A)=\frac59$ | montrer-que | deux lancers indépendants, même signe : $(\frac13)^2+(\frac23)^2$ | $\frac59$ | lignes existantes (proba) |
| 1b | $P(B)=\frac{19}{90}$ | montrer-que | arbre : $P(B\mid A)=\frac{3}{10}$ ($C_2^2C_3^1/C_5^3$), $P(B\mid\bar A)=\frac1{10}$ | $\frac{19}{90}$ | lignes existantes (proba), arbre |
| 2 | $P(A\mid B)$ | valeur | formule de Bayes | $\frac{15}{19}$ (non vérifié, calcul agent) | lignes existantes (proba) |
| 3a | $P(X=0)=\frac{17}{90}$ | montrer-que | aucune verte : 3 rouges (si A) ou 2 rouges (si Ā) | $\frac{5}{90}+\frac{12}{90}$ | lignes existantes (proba) |
| 3b | Loi de X | loi/probabilité | X ∈ {0, 20, 40} | $P(X=0)=\frac{17}{90}$, $P(X=20)=\frac{54}{90}=\frac35$, $P(X=40)=\frac{19}{90}$ (non vérifié, calcul agent) | lignes existantes (proba) |
| 3c | $E(X)$ | valeur | $\sum x_iP(X=x_i)$ | $\frac{184}{9}\approx20{,}44$ dinars (non vérifié, calcul agent) | lignes existantes (proba) |

### Notes
- Difficulté : facile. Question la plus dure : 1b (deux tirages de tailles différentes selon le cas).
- Liens : 1a → 1b → 2 ; 1a et les probabilités conditionnelles de 1b → 3a → 3b → 3c ; $P(X=40)=P(B)$.
- Pattern classique : « première épreuve (dé) qui choisit la seconde (tirage simultané), arbre pondéré, Bayes, loi d'un gain ».

## Exercice 3 (7 points) · 4s-m.fonction-exponentielle

### Énoncé
Soit f la fonction définie sur $[-1,+\infty[$ par $\begin{cases}f(x)=e^{-\frac{1}{x+1}}\ ;\ \text{si } x>-1,\\ f(-1)=0.\end{cases}$

On désigne par ζ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1. Montrer que f est continue à droite en −1.
2. Montrer que $\lim\limits_{x\to-1^+}\frac{f(x)}{x+1}=0$. Interpréter le résultat.
3. a) Vérifier que pour tout $x>-1$, $f'(x)=\frac{1}{(x+1)^2}f(x)$.
   b) Dresser le tableau de variation de f.
4. a) Montrer que f réalise une bijection $f^{-1}$ définie sur un intervalle J que l'on précisera.
   b) Montrer que l'équation $f(x)=x$ admet une unique solution α qui appartient à $[0.4,\ 0.6]$.
5. Dans l'annexe jointe, on a représenté dans le repère $(O,\vec i,\vec j)$, la courbe ζ et les droites d'équations respectives $y=1$ et $y=x$.
   Représenter la courbe ζ′ de la fonction $f^{-1}$ dans le même repère.
6. Soit $\lambda>0$, on note $A(\lambda)$ l'aire de la partie du plan limitée par la courbe ζ et les droites d'équations respectives $y=0$, $x=0$ et $x=\lambda$.
   a) Montrer que pour tout réel $u\ge0$, $1-u\le e^{-u}\le1-u+\frac{u^2}{2}$.
   b) Montrer que $\lambda-\ln(\lambda+1)\le A(\lambda)\le\lambda-\ln(\lambda+1)+\frac{\lambda}{2(\lambda+1)}$.
   c) En déduire $\lim\limits_{\lambda\to+\infty}\frac{A(\lambda)}{\lambda}$.
7. Soit $(u_n)_n$ la suite définie sur $\mathbb{N}$ par $u_n=\int_0^{\alpha}\frac{f(x)}{(x+1)^{n+2}}\,dx$.
   a) Calculer $u_0$.
   b) Montrer que pour tout $n\ge0$, $0\le u_n\le\frac{\alpha}{n+1}$.
   c) En déduire $\lim\limits_{n\to+\infty}u_n$.
   d) En utilisant une intégration par parties, montrer que
   $u_n=\frac{\alpha}{(\alpha+1)^n}-\frac1e+nu_{n-1}$, pour tout $n\ge1$.
   e) Montrer alors que la suite $(nu_n)_n$ est convergente et donner sa limite.

> Annexe (p. 5) : repère $(O,\vec i,\vec j)$ (unité environ 2,3 cm sur le scan). Droite horizontale y = 1, droite y = x. Courbe ζ : part du point (−1 ; 0) avec une tangente horizontale, croît, coupe l'axe des ordonnées vers $e^{-1}\approx0{,}37$, coupe la droite y = x vers x ≈ 0,5, puis se rapproche de y = 1 par en dessous.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Continuité à droite en −1 | justification/raisonnement | $-\frac1{x+1}\to-\infty$, $e^X\to0$ | $\lim f=0=f(-1)$ | lignes existantes (analyse) |
| 2 | Limite de $\frac{f(x)}{x+1}$ + interprétation | valeur | poser $X=\frac1{x+1}\to+\infty$, $Xe^{-X}\to0$ | 0 : f dérivable à droite en −1, $f'_d(-1)=0$, demi-tangente horizontale | lignes existantes (analyse) |
| 3a | Expression de f′ | montrer-que | dérivée de $e^{u}$ | — | lignes existantes (analyse) |
| 3b | Tableau de variation | tableau de variation | $f'>0$, limite 1 en $+\infty$ | croissante de 0 à 1 (non vérifié) | tableau de variation |
| 4a | Bijection, J | valeur | continue strictement croissante | $J=[0,1[$ (non vérifié) | lignes existantes (analyse) |
| 4b | Unique α dans [0,4 ; 0,6] | justification/raisonnement | TVI sur $f(x)-x$ (à justifier strictement monotone, ou étude de signe) | α ≈ 0,5173 (non vérifié, calcul agent) | lignes existantes (analyse) |
| 5 | Tracer ζ′ | tracé de courbe | symétrie par rapport à y = x | asymptote verticale x = 1 pour ζ′ | tracé |
| 6a | Encadrement de $e^{-u}$ | montrer-que | étude de deux fonctions sur $[0,+\infty[$ | — | lignes existantes (analyse) |
| 6b | Encadrement de $A(\lambda)$ | montrer-que | $u=\frac1{x+1}$ puis intégration de 0 à λ | — | nouvelle ligne: intégrales |
| 6c | Limite de $\frac{A(\lambda)}{\lambda}$ | valeur | gendarmes, $\frac{\ln(\lambda+1)}{\lambda}\to0$ | 1 (non vérifié, calcul agent) | lignes existantes (analyse) |
| 7a | $u_0$ | valeur | $\frac{f}{(x+1)^2}=f'$ | $u_0=\alpha-\frac1e$ (non vérifié, calcul agent) | nouvelle ligne: intégrales |
| 7b | $0\le u_n\le\frac{\alpha}{n+1}$ | montrer-que | $0\le f(x)\le f(\alpha)=\alpha$ sur $[0,\alpha]$ | — | preuve rédigée |
| 7c | $\lim u_n$ | valeur | gendarmes | 0 | nouvelle ligne: suites |
| 7d | Relation par IPP | montrer-que | $u_n=\int_0^\alpha\frac{f'(x)}{(x+1)^n}dx$, IPP | — | nouvelle ligne: intégrales |
| 7e | Limite de $nu_n$ | valeur | $nu_{n-1}\to\frac1e$ puis $nu_n=\frac{n}{n+1}(n+1)u_n$ | $\frac1e$ (non vérifié, calcul agent) | nouvelle ligne: suites |

### Notes
- Difficulté : moyen, la question 7 est difficile. Question la plus dure : 7e (passer de $nu_{n-1}$ à $nu_n$) puis 6b.
- Liens : 1 → 2 ; 3a → 3b → 4a → 5 ; 4b donne α utilisé dans 7 (bornes et $f(\alpha)=\alpha$) ; 3a ($f'=\frac{f}{(x+1)^2}$) sert en 7a et 7d ; 6a → 6b → 6c ; 7c + 7d → 7e.
- Pattern classique : « fonction prolongée par continuité, dérivabilité au bord, bijection et point fixe α, aire encadrée par inégalités de Taylor, suite d'intégrales avec IPP ».
- Le scan écrit l'intervalle « [0.4, 0.6] » avec des points décimaux : garder tel quel.

## Exercice 4 (4 points) · 4s-m.divisibilite

### Énoncé
Soit a un entier.

1. Copier et compléter le tableau ci-dessous.

| Reste modulo 7 de a | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Reste modulo 7 de $a^2$ | | | | | | | |

Soit n un entier positif ou nul. On pose $P_n(x)=x^2+2(n+1)^3x+1$.

2. Dans cette question, on suppose que $n\equiv-1\pmod 7$.
   Résoudre dans $\mathbb{Z}$, $P_n(x)\equiv0\pmod 7$.
3. Dans cette question, on suppose que 7 ne divise pas $n+1$.
   a) Montrer que $(n+1)^6\equiv1\pmod 7$.
   b) Vérifier que $P_n(x)\equiv\left(x+(n+1)^3\right)^2\pmod 7$.
   c) Résoudre dans $\mathbb{Z}$, $P_n(x)\equiv0\pmod 7$.
4. Résoudre dans $\mathbb{Z}$, $P_{2023}(x)\equiv0\pmod 7$.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | Tableau des carrés mod 7 | valeur | calcul des $r^2$ mod 7 | 0, 1, 4, 2, 2, 4, 1 (non vérifié, calcul agent) | nouvelle ligne: congruences (tableau de restes) |
| 2 | Résoudre si $n\equiv-1$ | ensemble/équation | $P_n\equiv x^2+1$, $x^2\equiv6$ impossible (tableau) | $\varnothing$ (non vérifié, calcul agent) | nouvelle ligne: congruences |
| 3a | $(n+1)^6\equiv1$ | montrer-que | petit théorème de Fermat | — | nouvelle ligne: congruences |
| 3b | Forme carrée de $P_n$ | montrer-que | développer, utiliser 3a | — | nouvelle ligne: congruences |
| 3c | Résoudre si $7\nmid n+1$ | ensemble/équation | 7 premier : $x\equiv-(n+1)^3\pmod 7$ | $x\equiv-(n+1)^3\pmod7$ (soit 6 si $n+1\equiv1,2,4$, soit 1 si $n+1\equiv3,5,6$) (non vérifié, calcul agent) | nouvelle ligne: congruences |
| 4 | Résoudre pour n = 2023 | ensemble/équation | $2024\equiv1\pmod 7$, donc cas 3 | $x\equiv6\pmod 7$, soit $x=6+7k$, $k\in\mathbb{Z}$ (non vérifié, calcul agent) | nouvelle ligne: congruences |

### Notes
- Difficulté : facile à moyen. Question la plus dure : 3c (passer de « carré ≡ 0 » à « nombre ≡ 0 » parce que 7 est premier).
- Liens : 1 → 2 ; 3a → 3b → 3c → 4.
- Pattern classique : « tableau de restes de carrés, polynôme modulo p, petit théorème de Fermat, cas particulier de l'année ».

## Remarques sur le sujet
- Équilibre : 5 pts géométrie (similitudes), 4 pts probabilités, 7 pts analyse (exp, réciproque, intégrales, suites), 4 pts arithmétique.
- Sujet de longueur normale, plutôt accessible ; la seule partie vraiment longue est la question 7 de l'exercice 3.
- Jouable aujourd'hui dans l'app : tout l'exercice 2 et les questions 1 à 4 et 6c de l'exercice 3 ; le reste demande intégrales, suites, arithmétique et similitudes.
- Deux tableaux de restes modulo 7 apparaissent dans les sujets de contrôle (2020 c Ex2 cubes, 2023 c Ex4 carrés) : un même composant « tableau de restes » servirait aux deux.
- Pas de construction sur l'annexe pour la géométrie : l'annexe ne sert qu'à tracer ζ′.
