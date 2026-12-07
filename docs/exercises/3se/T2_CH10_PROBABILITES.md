# 3ème Sc. exp. — Tome 2, Chapitre 10 : Probabilités

- reviewed: false (à faire relire par un professeur de mathématiques)
- Programme 2006, p. 22 : probabilité uniforme ; définition d'une loi de probabilité sur un ensemble fini, probabilité de la réunion et de l'intersection de deux événements, cas de l'équiprobabilité, épreuves successives indépendantes, épreuves successives dépendantes. Note du programme : utiliser un arbre de choix pour déterminer la probabilité d'un événement.
- Manuel CNP (p. 186–203) : p(Ā) = 1 − p(A) (Ā est l'événement contraire de A), p(A ∪ B) = p(A) + p(B) − p(A ∩ B), p(A) = card(A) / card(E) en cas d'équiprobabilité. Épreuves successives : la probabilité que A1, A2, …, An se réalisent successivement est p1 × p2 × … × pn, lue sur un arbre de choix ; pour des épreuves dépendantes, p2 est « la probabilité de A2 si A1 se réalise ». Le manuel n'utilise pas de notation de probabilité conditionnelle (pas de p(A/B)) : les corrigés n'en utilisent pas.
- Toutes les valeurs sont vérifiées par `check_t2_ch10.py` (fractions exactes ; chaque probabilité est aussi recalculée par énumération complète de l'univers avec itertools).
- Outils autorisés : ceux du chapitre et du chapitre 8 (dénombrement, avec la notation C(n, p) pour Cₙᵖ). Pas de variable aléatoire, pas d'espérance.
- Niveaux (A5, D128) : Exercice 1 « basic » (application `3s-se-probabilites-ex1`), Exercice 2 « devoir » (application `3s-se-probabilites-ex2` ; arbres et épreuves successives), Exercice 3 « devoir », Exercice 4 « hard ».
- Chapitres (A4, SHARING T18) : les Exercices 1, 3 et 4 n'utilisent que le tronc commun (équiprobabilité, réunion, intersection, contraire, dénombrement, sans arbre) et servent pour les quatre sections (`3s-m.probabilites`, `3s-se.probabilites`, `3s-st.probabilites`, `3s-si.probabilites`). L'Exercice 2 (arbres, épreuves indépendantes) sert pour Maths, Sc. exp. et Sc. techniques.
- Sources suivies (`docs/content/sources/`) : 3s-m « pro » (urne, trois comptages, dé truqué), 3s-se « pro » (A même couleur, B au plus une rouge), 3s-st PR (A même couleur, B même numéro, A ∩ B, A ∪ B ; trois façons de tirer), 3s-si PR (dé truqué ; bonbons tirés simultanément puis successivement ; urne avec ∪).

---

## Exercice 1 — Loi de probabilité, réunion, intersection, événement contraire

### Partie A

Un dé cubique, dont les faces sont numérotées de 1 à 6, est truqué : les faces 1, 2, 3, 4 et 5 ont la même probabilité q d'apparaître, et la probabilité d'apparition de la face 6 est le triple de celle de la face 1. On lance ce dé une fois.

1. Montrer que q = 1/8, puis donner la loi de probabilité sous forme de tableau.
2. On considère les événements A : « obtenir un nombre pair » et B : « obtenir un multiple de 3 ».
   a) Calculer p(A), p(B) et p(A ∩ B).
   b) En déduire p(A ∪ B) et p(Ā).
3. Calculer la probabilité de l'événement C : « obtenir un nombre qui n'est ni pair, ni multiple de 3 ».
4. Avec ce dé, a-t-on plus de chances d'obtenir un nombre pair qu'avec un dé équilibré ?

### Partie B

Dans un groupe de 40 élèves, 22 pratiquent le football, 15 pratiquent la natation et 8 pratiquent les deux sports. On choisit un élève au hasard dans le groupe (tous les élèves ont la même chance d'être choisis). On note F l'événement « l'élève pratique le football » et N l'événement « l'élève pratique la natation ».

1. Calculer p(F), p(N) et p(F ∩ N).
2. Calculer p(F ∪ N), puis la probabilité que l'élève ne pratique aucun des deux sports.
3. Calculer la probabilité que l'élève pratique un seul des deux sports.
4. On choisit maintenant au hasard et simultanément deux élèves du groupe.
   a) Calculer la probabilité de l'événement D : « les deux élèves pratiquent le football ».
   b) Calculer la probabilité de l'événement H : « au moins un des deux élèves pratique la natation ».

### Corrigé — Partie A

**1.** L'univers est E = {1, 2, 3, 4, 5, 6}. La somme des probabilités des événements élémentaires vaut 1 :
q + q + q + q + q + 3q = 1, soit 8q = 1, donc q = 1/8 et p(6) = 3/8.

    face        |  1      2      3      4      5      6
    probabilité |  1/8    1/8    1/8    1/8    1/8    3/8

**2. a)** A = {2, 4, 6} : p(A) = 1/8 + 1/8 + 3/8 = 5/8.
B = {3, 6} : p(B) = 1/8 + 3/8 = 4/8 = 1/2.
A ∩ B = {6} : p(A ∩ B) = 3/8.

**b)** p(A ∪ B) = p(A) + p(B) − p(A ∩ B) = 5/8 + 4/8 − 3/8 = 6/8 = 3/4.
(Contrôle : A ∪ B = {2, 3, 4, 6} et 1/8 + 1/8 + 1/8 + 3/8 = 6/8.)
p(Ā) = 1 − p(A) = 1 − 5/8 = 3/8 (Ā = {1, 3, 5}).

**3.** C est l'événement contraire de A ∪ B, donc p(C) = 1 − 3/4 = 1/4.
(Contrôle : C = {1, 5} et 1/8 + 1/8 = 2/8 = 1/4.)

**4.** Avec un dé équilibré, la probabilité d'obtenir un nombre pair est 3/6 = 1/2 = 4/8. Avec ce dé elle vaut 5/8 > 4/8 : oui, ce dé favorise les nombres pairs.

### Corrigé — Partie B

**1.** Il y a équiprobabilité sur les 40 élèves :
p(F) = 22/40 = 11/20, p(N) = 15/40 = 3/8 et p(F ∩ N) = 8/40 = 1/5.

**2.** p(F ∪ N) = 22/40 + 15/40 − 8/40 = 29/40.
« Ne pratiquer aucun des deux sports » est l'événement contraire de F ∪ N : sa probabilité est 1 − 29/40 = 11/40.

**3.** 22 − 8 = 14 élèves pratiquent seulement le football et 15 − 8 = 7 seulement la natation, soit 14 + 7 = 21 élèves.
La probabilité cherchée est 21/40. (C'est aussi p(F ∪ N) − p(F ∩ N) = 29/40 − 8/40.)

**4.** Un tirage est une partie à 2 éléments de l'ensemble des 40 élèves : il y en a C(40, 2) = (40 × 39) / 2 = 780, toutes équiprobables.

**a)** card(D) = C(22, 2) = (22 × 21) / 2 = 231, donc p(D) = 231/780 = 77/260.

**b)** L'événement contraire de H est « aucun des deux élèves ne pratique la natation » : on choisit les 2 élèves parmi les 40 − 15 = 25 qui ne pratiquent pas la natation, soit C(25, 2) = (25 × 24) / 2 = 300 tirages.
Sa probabilité est 300/780 = 5/13, donc p(H) = 1 − 5/13 = 8/13.

---

## Exercice 2 — Une urne, trois façons de tirer

Une urne contient 3 boules rouges et 2 boules blanches, indiscernables au toucher. Un joueur tire deux boules de l'urne ; il gagne la partie si les deux boules tirées sont de la même couleur. On compare trois façons de tirer les deux boules. On note R une boule rouge et B une boule blanche.

1. Tirage successif avec remise : le joueur tire une boule, note sa couleur, la remet dans l'urne, puis tire une deuxième boule.
   a) Construire un arbre de choix et donner la probabilité de chacune des issues RR, RB, BR et BB.
   b) Calculer la probabilité de l'événement G₁ : « le joueur gagne ».
   c) Calculer la probabilité d'obtenir au moins une boule blanche.
2. Tirage successif sans remise : le joueur tire une boule, puis une deuxième sans remettre la première.
   a) Les deux tirages sont-ils indépendants ? Construire un arbre de choix et donner la probabilité de chacune des issues RR, RB, BR et BB.
   b) Calculer la probabilité de l'événement G₂ : « le joueur gagne ».
   c) Calculer la probabilité que la deuxième boule tirée soit blanche. Comparer avec la probabilité que la première boule tirée soit blanche.
3. Tirage simultané : le joueur tire les deux boules en même temps.
   a) Combien y a-t-il de tirages possibles ?
   b) Calculer la probabilité de l'événement G₃ : « le joueur gagne ». Comparer avec p(G₂).
4. Quelle façon de tirer est la plus favorable au joueur ?
5. Le joueur joue trois parties. À chaque partie, il tire simultanément deux boules, puis les remet dans l'urne ; les parties sont donc indépendantes. Calculer la probabilité que le joueur :
   a) gagne les trois parties ;
   b) gagne au moins une partie ;
   c) gagne exactement une partie.

### Corrigé

**1. a)** À chaque tirage l'urne contient les 5 boules : on obtient R avec la probabilité 3/5 et B avec la probabilité 2/5, et le résultat du premier tirage n'influe pas sur le second (épreuves indépendantes).
Arbre de choix :

- Premier tirage : R (3/5) ou B (2/5).
- Après R comme après B, deuxième tirage : R (3/5) ou B (2/5).

La probabilité d'une issue est le produit des probabilités lues sur sa branche :

    issue        |  RR              RB              BR              BB
    probabilité  |  3/5 × 3/5       3/5 × 2/5       2/5 × 3/5       2/5 × 2/5
                 |  = 9/25          = 6/25          = 6/25          = 4/25

Contrôle : 9/25 + 6/25 + 6/25 + 4/25 = 1.

**b)** G₁ = {RR, BB}, donc p(G₁) = 9/25 + 4/25 = 13/25.

**c)** L'événement contraire est « aucune boule blanche », c'est-à-dire {RR}. La probabilité cherchée est 1 − 9/25 = 16/25.

**2. a)** Non : la composition de l'urne au deuxième tirage dépend de la boule tirée au premier (épreuves dépendantes).
Arbre de choix :

- Premier tirage : R (3/5) ou B (2/5).
- Si la première boule est rouge, il reste 2 R et 2 B : deuxième tirage R (2/4) ou B (2/4).
- Si la première boule est blanche, il reste 3 R et 1 B : deuxième tirage R (3/4) ou B (1/4).

    issue        |  RR              RB              BR              BB
    probabilité  |  3/5 × 2/4       3/5 × 2/4       2/5 × 3/4       2/5 × 1/4
                 |  = 3/10          = 3/10          = 3/10          = 1/10

Contrôle : 3/10 + 3/10 + 3/10 + 1/10 = 1.

**b)** G₂ = {RR, BB}, donc p(G₂) = 3/10 + 1/10 = 4/10 = 2/5.

**c)** « La deuxième boule est blanche » = {RB, BB} : sa probabilité est 3/10 + 1/10 = 2/5.
La probabilité que la première boule soit blanche est aussi 2/5 : les deux probabilités sont égales (sans connaître la couleur de la première boule, la deuxième a autant de chances d'être blanche que la première).

**3. a)** Un tirage est une partie à 2 éléments de l'ensemble des 5 boules : C(5, 2) = 10 tirages, équiprobables.

**b)** Les tirages gagnants sont ceux de 2 boules rouges parmi 3 (C(3, 2) = 3 tirages) ou de 2 boules blanches parmi 2 (C(2, 2) = 1 tirage), soit 4 tirages.
p(G₃) = 4/10 = 2/5 = p(G₂). (Tirer simultanément revient à tirer successivement sans remise sans tenir compte de l'ordre.)

**4.** p(G₁) = 13/25 = 0.52 et p(G₂) = p(G₃) = 2/5 = 0.4. Le tirage avec remise est le plus favorable au joueur : c'est le seul où il a plus d'une chance sur deux de gagner.

**5.** À chaque partie, le joueur gagne avec la probabilité 2/5 (question 3) et perd avec la probabilité 1 − 2/5 = 3/5.
Arbre de choix à trois niveaux : à chaque partie, G (gagnée, 2/5) ou P (perdue, 3/5). Les parties étant indépendantes, la probabilité d'une branche est le produit des probabilités de ses trois étapes.

**a)** Branche GGG : (2/5) × (2/5) × (2/5) = 8/125.

**b)** L'événement contraire est « perdre les trois parties » (branche PPP), de probabilité (3/5) × (3/5) × (3/5) = 27/125.
La probabilité de gagner au moins une partie est 1 − 27/125 = 98/125.

**c)** Trois branches conviennent : GPP, PGP et PPG. Chacune a pour probabilité (2/5) × (3/5) × (3/5) = 18/125.
La probabilité de gagner exactement une partie est 3 × 18/125 = 54/125.

---

## Exercice 3 — Une boîte de bonbons, trois façons de tirer

Une boîte contient 9 bonbons indiscernables au toucher : 4 à la menthe, 3 au citron et 2 à l'orange.

1. On tire simultanément 3 bonbons de la boîte.
   a) Combien y a-t-il de tirages possibles ?
   b) Calculer la probabilité de chacun des événements suivants :
      A : « les trois bonbons ont le même parfum » ;
      B : « les trois bonbons ont des parfums deux à deux différents » ;
      C : « on tire au moins un bonbon à la menthe » ;
      D : « on tire exactement deux bonbons à la menthe ».
2. On tire maintenant successivement et sans remise 3 bonbons de la boîte.
   a) Combien y a-t-il de tirages possibles ?
   b) Calculer la probabilité de l'événement E : « le premier bonbon est à la menthe et les deux autres sont au citron ».
   c) Calculer la probabilité de l'événement F : « on tire exactement deux bonbons à la menthe ». Comparer avec p(D).
   d) Calculer la probabilité de l'événement G : « le troisième bonbon tiré est à l'orange ».
3. On tire successivement et avec remise 3 bonbons de la boîte (on remet chaque bonbon avant de tirer le suivant).
   a) Combien y a-t-il de tirages possibles ?
   b) Calculer la probabilité de l'événement H : « les trois bonbons sont à la menthe ».
   c) Calculer la probabilité de l'événement I : « on tire au moins un bonbon à l'orange ».

### Corrigé

**1. a)** Un tirage est une partie à 3 éléments de l'ensemble des 9 bonbons : C(9, 3) = (9 × 8 × 7) / (3 × 2 × 1) = 84 tirages. Les bonbons étant indiscernables au toucher, les tirages sont équiprobables.

**b)** A : trois à la menthe (C(4, 3) = 4 tirages) ou trois au citron (C(3, 3) = 1 tirage) ; trois à l'orange est impossible (il n'y en a que 2).
p(A) = (4 + 1) / 84 = 5/84.

B : un bonbon de chaque parfum : 4 × 3 × 2 = 24 tirages, donc p(B) = 24/84 = 2/7.

C : le contraire de C est « aucun bonbon à la menthe » : on tire les 3 bonbons parmi les 5 autres, C(5, 3) = 10 tirages.
p(C) = 1 − 10/84 = 74/84 = 37/42.

D : deux bonbons parmi les 4 à la menthe et un parmi les 5 autres : C(4, 2) × 5 = 6 × 5 = 30 tirages, donc p(D) = 30/84 = 5/14.

**2. a)** Un tirage est un arrangement de 3 bonbons parmi 9 : A(9, 3) = 9 × 8 × 7 = 504 tirages, équiprobables.

**b)** 4 choix pour le premier (menthe), 3 pour le deuxième (citron), 2 pour le troisième (citron) : 24 tirages.
p(E) = 24/504 = 1/21.

**c)** Le bonbon qui n'est pas à la menthe peut être tiré en 1ère, 2ème ou 3ème position : 3 places. Pour chaque place : 5 choix pour ce bonbon et 4 × 3 = 12 façons de tirer les deux bonbons à la menthe dans les deux autres positions.
Nombre de tirages : 3 × 5 × 12 = 180, donc p(F) = 180/504 = 5/14 = p(D).
(L'ordre ne change pas la composition du tirage : tirer sans remise en tenant compte de l'ordre donne les mêmes probabilités, pour un événement qui ne dépend pas de l'ordre, que le tirage simultané.)

**d)** 2 choix pour le troisième bonbon (orange) ; les deux premiers forment un arrangement de 2 bonbons parmi les 8 restants : 8 × 7 = 56 façons.
Nombre de tirages : 2 × 56 = 112, donc p(G) = 112/504 = 2/9.
(C'est aussi la probabilité que le premier bonbon soit à l'orange : 2/9.)

**3. a)** À chaque tirage, 9 choix : 9³ = 729 tirages (des 3-uplets), équiprobables.

**b)** 4 choix à chaque tirage : 4³ = 64 tirages, donc p(H) = 64/729.

**c)** Contraire : « aucun bonbon à l'orange » : 7 choix à chaque tirage, 7³ = 343 tirages.
p(I) = 1 − 343/729 = 386/729.

---

## Exercice 4 — Même couleur, même numéro ; puis une urne à composer

### Partie A

Une urne contient 7 boules indiscernables au toucher : 3 boules rouges numérotées 1, 1, 2 et 4 boules blanches numérotées 1, 2, 2, 2. On tire simultanément 2 boules de l'urne.

1. Montrer qu'il y a 21 tirages possibles.
2. On considère les événements :
   A : « les deux boules ont la même couleur » ;
   B : « les deux boules portent le même numéro ».
   a) Calculer p(A) et p(B).
   b) Décrire l'événement A ∩ B, puis calculer p(A ∩ B) et p(A ∪ B).
3. Soit C l'événement : « la somme des deux numéros tirés est égale à 3 ».
   a) Montrer que C est l'événement contraire de B.
   b) En déduire p(C), puis retrouver ce résultat en comptant les tirages.
4. Calculer la probabilité de l'événement D : « on tire au plus une boule blanche ».

### Partie B

Soit n un entier naturel non nul. Une urne contient 3 boules rouges et n boules blanches, indiscernables au toucher. On tire simultanément 2 boules de l'urne. On note pₙ la probabilité que les deux boules aient la même couleur.

1. Montrer que pₙ = (n² − n + 6) / ((n + 2)(n + 3)). Vérifier que p₄ = p(A) (Partie A).
2. Déterminer les valeurs de n pour lesquelles pₙ = 1/2.
3. Un joueur gagne s'il tire deux boules de la même couleur. Pour quelles valeurs de n a-t-il au moins une chance sur deux de gagner ?

### Corrigé — Partie A

**1.** Un tirage est une partie à 2 éléments de l'ensemble des 7 boules : C(7, 2) = (7 × 6) / 2 = 21 tirages, équiprobables.

**2. a)** A : deux rouges (C(3, 2) = 3 tirages) ou deux blanches (C(4, 2) = 6 tirages) : 9 tirages, p(A) = 9/21 = 3/7.
B : trois boules portent le numéro 1 (deux rouges, une blanche) et quatre portent le numéro 2 (une rouge, trois blanches). Deux numéros 1 : C(3, 2) = 3 tirages ; deux numéros 2 : C(4, 2) = 6 tirages. Donc 9 tirages et p(B) = 9/21 = 3/7.

**b)** A ∩ B : « les deux boules ont la même couleur et le même numéro ». Ce sont les deux rouges numérotées 1 (1 tirage) ou deux des trois blanches numérotées 2 (C(3, 2) = 3 tirages). La rouge numérotée 2 et la blanche numérotée 1 sont seules de leur sorte.
p(A ∩ B) = 4/21.
p(A ∪ B) = p(A) + p(B) − p(A ∩ B) = 9/21 + 9/21 − 4/21 = 14/21 = 2/3.

**3. a)** Les numéros valent 1 ou 2. La somme de deux numéros vaut 2 (1 + 1), 3 (1 + 2) ou 4 (2 + 2). Elle vaut 3 si et seulement si les deux numéros sont différents, c'est-à-dire si B n'est pas réalisé. Donc C = B̄.

**b)** p(C) = 1 − p(B) = 1 − 3/7 = 4/7.
Par comptage : une boule numérotée 1 (3 choix) et une boule numérotée 2 (4 choix) : 12 tirages, et 12/21 = 4/7.

**4.** Le contraire de D est « on tire deux boules blanches » : C(4, 2) = 6 tirages.
p(D) = 1 − 6/21 = 15/21 = 5/7.

### Corrigé — Partie B

**1.** L'urne contient n + 3 boules : il y a C(n + 3, 2) = (n + 3)(n + 2) / 2 tirages équiprobables.
Tirages de même couleur : deux rouges, C(3, 2) = 3 tirages, ou deux blanches, C(n, 2) = n(n − 1) / 2 tirages (0 si n = 1). En tout : 3 + n(n − 1)/2 = (n² − n + 6) / 2.
Donc pₙ = [(n² − n + 6) / 2] / [(n + 2)(n + 3) / 2] = (n² − n + 6) / ((n + 2)(n + 3)).
Pour n = 4 : p₄ = (16 − 4 + 6) / (6 × 7) = 18/42 = 3/7 = p(A).

**2.** (n + 2)(n + 3) > 0, donc pₙ = 1/2 ⟺ 2(n² − n + 6) = (n + 2)(n + 3) ⟺ 2n² − 2n + 12 = n² + 5n + 6 ⟺ n² − 7n + 6 = 0.
Le trinôme a pour racine évidente 1, et le produit des racines vaut 6 : n² − 7n + 6 = (n − 1)(n − 6).
Donc pₙ = 1/2 ⟺ n = 1 ou n = 6.
(Contrôle : p₁ = 6/12 = 1/2 et p₆ = 36/72 = 1/2.)

**3.** De même, pₙ ≥ 1/2 ⟺ n² − 7n + 6 ≥ 0 ⟺ (n − 1)(n − 6) ≥ 0. Signe de (n − 1)(n − 6) :

    n               |       1        6
    n − 1           |   −   0   +        +
    n − 6           |   −       −    0   +
    (n − 1)(n − 6)  |   +   0   −    0   +

Donc (n − 1)(n − 6) ≥ 0 ⟺ n ≤ 1 ou n ≥ 6.
Comme n ≥ 1 : le joueur a au moins une chance sur deux de gagner si et seulement si n = 1 ou n ≥ 6. Pour n = 2, 3, 4, 5, il a moins d'une chance sur deux.
