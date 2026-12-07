# 4ème année (Bac), toutes sections — Variables aléatoires

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) : `4s-se.variables-aleatoires`, `4s-st.variables-aleatoires`, `4s-si.variables-aleatoires` (exercice 4 seulement : chapitre « faded », 1 exercice), et `4s-m.probabilites` (en Maths, les variables aléatoires sont dans le chapitre probabilités).
- Programme 2006 : même texte dans les quatre sections (4ème M p. 44–51, SE p. 52–57, ST p. 58–63, SI p. 64–70 ; `docs/content/SHARING.md`, B14) : loi d'une variable aléatoire, espérance, variance, écart-type, fonction de répartition, épreuve de Bernoulli, loi binomiale, loi uniforme sur [a, b], loi exponentielle.
- Sources suivies (`docs/content/sources/`) : `4s-se.md` § VA (loi et espérance d'un coût, binomiale et « au moins un », le plus petit n), `4s-st.md` § PRO/VA (loi uniforme comme au bac ST 2025 contrôle, loi exponentielle comme au bac ST 2026 contrôle), `4s-si.md` § variables-aleatoires (loi et E d'un gain ; binomiale + P(X ≥ 1) ; loi exponentielle de durée de vie), `4s-m.md` § probabilites (binomiale + plus petit n + loi exponentielle).
- Outils autorisés : probabilités (chapitre précédent), combinaisons, fonctions ln et exp ; pour la loi exponentielle : p(X ≤ t) = 1 − e^(−λt) pour t ≥ 0 (cours).
- Notation des sujets du bac : p(X ≥ 3), p(X > 5 / X > 3), E(X), V(X), σ(X), 𝓑(n, p) ; « arrondi à 10⁻³ ».
- Toutes les valeurs sont vérifiées par `check_variables_aleatoires.py` (fractions exactes, dénombrement exhaustif des tirages ; contrôle numérique pour les valeurs en ln et exp).

---

## Exercice 3 — Le gain d'un jeu ; une durée uniforme (niveau : basic)

Une urne contient 4 boules blanches et 2 boules rouges, indiscernables au toucher.
Un joueur paie 3 dinars pour jouer une partie : il tire simultanément deux boules de l'urne et reçoit 5 dinars pour chaque boule rouge tirée.
On note X la variable aléatoire égale au gain algébrique du joueur (somme reçue moins la mise de 3 dinars).

1) Montrer que les valeurs prises par X sont −3, 2 et 7.
2) Déterminer la loi de probabilité de X.
3) a) Calculer l'espérance mathématique E(X).
   b) Le jeu est-il favorable au joueur ? Justifier.
4) Calculer la variance V(X) et l'écart-type σ(X) (arrondi à 10⁻³).
5) La durée T, en minutes, d'une partie suit la loi uniforme sur l'intervalle [0, 6].
   a) Calculer p(3 ≤ T ≤ 5).
   b) Calculer p(T > 4).
   c) Une partie dure depuis 3 minutes. Quelle est la probabilité qu'elle se termine avant 5 minutes ?

### Corrigé

**1)** On tire 2 boules : le nombre de boules rouges tirées est 0, 1 ou 2.
- 0 rouge : le joueur reçoit 0 dinar, X = 0 − 3 = −3 ;
- 1 rouge : il reçoit 5 dinars, X = 5 − 3 = 2 ;
- 2 rouges : il reçoit 10 dinars, X = 10 − 3 = 7.

Donc X(Ω) = {−3, 2, 7}.

**2)** Il y a C(6,2) = 15 tirages équiprobables.
- p(X = −3) = C(4,2) / 15 = 6/15 = 2/5 ;
- p(X = 2) = C(2,1) × C(4,1) / 15 = 8/15 ;
- p(X = 7) = C(2,2) / 15 = 1/15.

| xᵢ | −3 | 2 | 7 |
|---|---|---|---|
| p(X = xᵢ) | 6/15 | 8/15 | 1/15 |

Contrôle : 6/15 + 8/15 + 1/15 = 1.

**3) a)** E(X) = −3 × 6/15 + 2 × 8/15 + 7 × 1/15 = (−18 + 16 + 7) / 15 = 5/15 = 1/3.

**b)** E(X) = 1/3 > 0 : en moyenne, le joueur gagne environ 0,33 dinar par partie. Le jeu est favorable au joueur.

**4)** E(X²) = 9 × 6/15 + 4 × 8/15 + 49 × 1/15 = (54 + 32 + 49) / 15 = 135/15 = 9.
V(X) = E(X²) − (E(X))² = 9 − 1/9 = 80/9.
σ(X) = √(80/9) = 4√5 / 3 ≈ 2,981.

**5)** Pour la loi uniforme sur [0, 6] : si 0 ≤ c ≤ d ≤ 6, p(c ≤ T ≤ d) = (d − c) / (6 − 0).

**a)** p(3 ≤ T ≤ 5) = (5 − 3) / 6 = 1/3.

**b)** p(T > 4) = (6 − 4) / 6 = 1/3.

**c)** On cherche p(T ≤ 5 / T ≥ 3) = p(3 ≤ T ≤ 5) / p(T ≥ 3) = (1/3) / (3/6) = 2/3.

---

## Exercice 4 — Composants électroniques : loi binomiale et loi exponentielle (niveau : devoir)

Une usine fabrique des composants électroniques. La probabilité qu'un composant pris au hasard soit défectueux est 0,05.

**Partie A**
On prélève au hasard 10 composants dans la production. La production est assez grande pour assimiler ce prélèvement à 10 tirages indépendants avec remise. On note X le nombre de composants défectueux parmi les 10.

1) Justifier que X suit une loi binomiale et préciser ses paramètres.
2) Calculer, à 10⁻³ près :
   a) la probabilité qu'aucun composant ne soit défectueux ;
   b) la probabilité qu'au moins un composant soit défectueux ;
   c) p(X = 2).
3) Calculer E(X) et V(X).
4) On prélève maintenant n composants (n ≥ 1) dans les mêmes conditions. Déterminer le plus petit entier n pour lequel la probabilité d'avoir au moins un composant défectueux est supérieure ou égale à 0,95.

**Partie B**
La durée de vie, en années, d'un composant non défectueux est une variable aléatoire D qui suit une loi exponentielle de paramètre λ (λ > 0). On sait que p(D > 2) = 0,8.

1) Montrer que λ = −(1/2) ln(0,8), puis donner l'arrondi de λ à 10⁻³.
2) Calculer p(D ≤ 4).
3) Un composant fonctionne depuis 3 ans. Quelle est la probabilité qu'il fonctionne encore au bout de 5 ans ?
4) Déterminer, à un mois près, la durée t telle que p(D ≤ t) = 0,5 (on utilisera la valeur exacte de λ).
5) Un appareil contient trois composants non défectueux qui fonctionnent indépendamment les uns des autres ; l'appareil fonctionne tant que ses trois composants fonctionnent. Calculer la probabilité que l'appareil fonctionne encore au bout de 2 ans.

### Corrigé

**Partie A**

**1)** On répète 10 fois, de façon indépendante, la même épreuve de Bernoulli dont le succès « le composant est défectueux » a la probabilité p = 0,05. X compte le nombre de succès : X suit la loi binomiale 𝓑(10 ; 0,05).
Pour 0 ≤ k ≤ 10 : p(X = k) = C(10,k) × 0,05ᵏ × 0,95¹⁰⁻ᵏ.

**2) a)** p(X = 0) = 0,95¹⁰ ≈ 0,599.

**b)** p(X ≥ 1) = 1 − p(X = 0) = 1 − 0,95¹⁰ ≈ 0,401.

**c)** p(X = 2) = C(10,2) × 0,05² × 0,95⁸ = 45 × 0,0025 × 0,95⁸ ≈ 0,075.

**3)** E(X) = np = 10 × 0,05 = 0,5 et V(X) = np(1 − p) = 10 × 0,05 × 0,95 = 0,475.

**4)** Le nombre de composants défectueux parmi n suit la loi 𝓑(n ; 0,05) ; la probabilité d'en avoir au moins un est 1 − 0,95ⁿ.
1 − 0,95ⁿ ≥ 0,95 ⟺ 0,95ⁿ ≤ 0,05 ⟺ n ln(0,95) ≤ ln(0,05) ⟺ n ≥ ln(0,05) / ln(0,95) (car ln(0,95) < 0).
ln(0,05) / ln(0,95) ≈ 58,40, donc le plus petit entier est n = 59.
(Contrôle : 0,95⁵⁸ ≈ 0,0510 > 0,05 et 0,95⁵⁹ ≈ 0,0485 ≤ 0,05.)

**Partie B**
Pour la loi exponentielle de paramètre λ et t ≥ 0 : p(D ≤ t) = 1 − e^(−λt) et p(D > t) = e^(−λt).

**1)** p(D > 2) = e^(−2λ) = 0,8 ⟺ −2λ = ln(0,8) ⟺ λ = −(1/2) ln(0,8). On a λ ≈ 0,112.

**2)** p(D ≤ 4) = 1 − e^(−4λ) = 1 − (e^(−2λ))² = 1 − 0,8² = 1 − 0,64 = 0,36.

**3)** L'événement (D > 5) est contenu dans (D > 3), donc (D > 5) ∩ (D > 3) = (D > 5) et p(D > 5 / D > 3) = p((D > 5) ∩ (D > 3)) / p(D > 3) = p(D > 5) / p(D > 3) = e^(−5λ) / e^(−3λ) = e^(−2λ) = 0,8.
(C'est la propriété de « durée de vie sans vieillissement » : p(D > 3 + 2 / D > 3) = p(D > 2).)

**4)** p(D ≤ t) = 0,5 ⟺ 1 − e^(−λt) = 0,5 ⟺ e^(−λt) = 0,5 ⟺ t = ln 2 / λ = 2 ln 2 / ln(1,25) (car −ln(0,8) = ln(1,25)).
t ≈ 6,213 ans, soit environ 6,213 × 12 ≈ 74,6 mois : à un mois près, t ≈ 75 mois, c'est-à-dire 6 ans et 3 mois.

**5)** Les trois composants fonctionnent indépendamment, chacun encore au bout de 2 ans avec la probabilité p(D > 2) = 0,8.
La probabilité cherchée est 0,8³ = 0,512.
