# 4ème année (Bac) — Exercices du bac Sc. exp, Technique et Info : corrigés

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** des exercices de bac retenus comme exercice « hard » de chaque section. Les **énoncés exacts** sont transcrits dans `docs/bac/<section>/` (lien en tête de chaque exercice) ; ils ne sont pas répétés ici.
- Slots :
  - Exercice B1 (bac SE 2026 contrôle, ex. 1) : `4s-se.statistiques` ;
  - Exercice B2 (bac ST 2025 contrôle, ex. 1) : `4s-st.statistiques` (question 4 : loi uniforme) ;
  - Exercice B3 (bac SI 2026 contrôle, ex. 3) : `4s-si.statistiques` ;
  - Exercice B4 (bac ST 2023 contrôle, ex. 3) : `4s-st.probabilites-ensemble-fini` ;
  - Exercice B5 (bac ST 2026 contrôle, ex. 3) : `4s-st.variables-aleatoires`.
- Les exercices de bac Maths et deux exercices de bac Sc. exp sont déjà dans l'application (voir l'index `docs/exercises/index/4s-probabilites-statistiques.json`, entrées `app:`).
- Sources : `docs/content/sources/4s-se.md`, `4s-st.md`, `4s-si.md`, section 5 (liste des sujets) et blocs PRO, VA, STA.
- Outils : calculatrice (statistiques), ln et exp, cours de probabilités et variables aléatoires.
- Toutes les valeurs sont vérifiées par `check_bac.py` (fractions exactes, dénombrement exhaustif des tirages ; contrôle numérique pour r, ln et exp).

---

## Exercice B1 — Bac Sc. exp 2026, session de contrôle, exercice 1 (3 points)

Énoncé : `docs/bac/sciences-experimentales/2026-controle-ex1.md` (épaisseur X d'un liquide, pourcentage P de lumière transmise).

### Corrigé

**I/ 1) a)** À la calculatrice : X̄ = 48/7 ≈ 6,857 ; P̄ = 381/7 ≈ 54,429 ; V(X) ≈ 14,408 ; cov(X, P) ≈ −79,367.
a = cov(X, P) / V(X) ≈ −5,508 ≈ −5,5 et b = P̄ − a X̄ ≈ 92,201 ≈ 92,2.
Δ : P = −5,5X + 92,2.

**b)** Avec la droite Δ : P = −5,5X + 92,2 (coefficients arrondis, comme demandé), pour X = 14 : P ≈ −5,5 × 14 + 92,2 = 15,2. Environ 15,2 % de la lumière traverse le liquide.
(Avec les coefficients non arrondis on trouve ≈ 15,1 : réponse acceptée aussi.)

**2) a)** Δ passe par exemple par les points (0 ; 92,2) et (12 ; 26,2) ; on la trace dans l'annexe.
P = 0 ⟺ −5,5X + 92,2 = 0 ⟺ X = 92,2 / 5,5 ≈ 16,8. Le point d'intersection de Δ avec l'axe des abscisses est (16,8 ; 0).
(Avec les coefficients non arrondis on trouverait X ≈ 16,7 : les deux réponses sont acceptables selon la méthode annoncée.)

**b)** Pour X > 17 (donc X > 16,8), −5,5X + 92,2 < 0 : le modèle donne un pourcentage négatif, ce qui est impossible (par exemple ≈ −1,3 pour X = 17 et −6,8 pour X = 18). Le modèle affine n'est donc plus valable pour une épaisseur supérieure à 17 cm : il ne permet pas d'estimer ce pourcentage (en réalité, il reste un peu de lumière).

**II/ 1)** À la calculatrice, r ≈ −0,9996. |r| est très proche de 1 : la corrélation linéaire entre X et Y est très forte, un ajustement affine est justifié.

**2)** Y = ln P, donc P = e^Y = e^(−0,1X + 4,61) = e^(4,61) × e^(−0,1X).
On pose β = e^(4,61) ≈ 100,48, soit β ≈ 100 (arrondi à l'unité) : P = 100 e^(−0,1X).

**3)** Pour X = 20 : P ≈ 100 e^(−2) ≈ 13,5. Environ 13,5 % de la lumière traverse le liquide.

---

## Exercice B2 — Bac Sc. techniques 2025, session de contrôle, exercice 1 (4 points)

Énoncé : `docs/bac/sciences-techniques/2025-controle-ex1.md` (tension V, temps de charge T d'une batterie ; loi uniforme).

### Corrigé

**1) a)** On place les six points (10 ; 9,4), (12 ; 8,4), (14 ; 7,3), (16 ; 6,6), (18 ; 5,6), (20 ; 5,1) dans l'annexe.

**b)** Les points sont presque alignés (sur une droite décroissante) : on peut envisager un ajustement affine. (À la calculatrice, r ≈ −0,995, très proche de −1.)

**2)** V̄ = 15 ; T̄ = 42,4 / 6 = 106/15 ≈ 7,067 ; V(V) = 35/3 ≈ 11,667 ; cov(V, T) = −5,1.
a = cov(V, T) / V(V) = −5,1 / (35/3) = −153/350 ≈ −0,44 et b = T̄ − a V̄ = 2861/210 ≈ 13,62.
La droite de régression de T en V : T = −0,44V + 13,62.

**3)** Avec la droite de la question 2 (coefficients arrondis) T = −0,44V + 13,62, pour V = 17 : T ≈ −0,44 × 17 + 13,62 = 6,14. Le temps de charge estimé est d'environ 6,14 heures (environ 6 h 8 min).
(Avec les coefficients non arrondis on trouve ≈ 6,19 h : réponse acceptée aussi.)

**4)** 𝒯 suit la loi uniforme sur [5, 10] : pour 5 ≤ c ≤ d ≤ 10, p(c ≤ 𝒯 ≤ d) = (d − c) / (10 − 5).

**a)** p(𝒯 < 8) = p(5 ≤ 𝒯 < 8) = (8 − 5) / 5 = 3/5.

**b)** p(6 ≤ 𝒯 ≤ 8) = (8 − 6) / 5 = 2/5.

**c)** On cherche p(𝒯 < 8 / 𝒯 ≥ 6) = p(6 ≤ 𝒯 < 8) / p(𝒯 ≥ 6) = (2/5) / (4/5) = 1/2.

---

## Exercice B3 — Bac Sc. de l'informatique 2026, session de contrôle, exercice 3 (4 points)

Énoncé : `docs/bac/sciences-informatique/2026-controle-ex3.md` (nombre N d'ordinateurs infectés par un ver).

### Corrigé

**1)** À la calculatrice : r ≈ 0,73.

**2)** |r| ≈ 0,73 < √3/2 ≈ 0,87 : la corrélation linéaire entre t et N est faible. (On voit aussi sur le tableau que N croît de plus en plus vite : les points ne sont pas alignés.)

**3)** À la calculatrice : R ≈ 0,998. R est très proche de 1 : la corrélation linéaire entre t et y = ln N est très forte ; un ajustement affine de y en t, donc un ajustement exponentiel de N en t, est justifié.

**4) a)** t̄ = 3,5 ; ȳ ≈ 4,116 ; V(t) = 5,25 ; cov(t, y) ≈ 5,402.
a = cov(t, y) / V(t) ≈ 1,029 ≈ 1,03. On calcule b avec la pente non arrondie (valeur de la calculatrice) : b = ȳ − a t̄ = 0,515 ≈ 0,52.
(Avec la pente arrondie 1,03 on trouverait b ≈ 0,51, puis 1,67 au lieu du 1,68 demandé en b) : il faut garder la pente non arrondie.)
La droite de régression de y en t : y = 1,03t + 0,52.

**b)** y = ln N, donc N = e^y = e^(1,03t + 0,52) = e^(0,52) × e^(1,03t), et e^(0,52) ≈ 1,68. Donc N = 1,68 e^(1,03t).

**5)** Avec le modèle arrondi N = 1,68 e^(1,03t) de la question 4 b), pour t = 8 : N ≈ 1,68 × e^(8,24) ≈ 6366 (l'ajustement non arrondi donnerait environ 6288). Selon ce modèle, environ 6366 ordinateurs seraient infectés au bout de 8 heures.

---

## Exercice B4 — Bac Sc. techniques 2023, session de contrôle, exercice 3 (4 points)

Énoncé : `docs/bac/sciences-techniques/2023-controle-ex3.md` (dé tétraédrique 1, 2, 2, 2 ; boîte de 2 rouges et 3 noires).

### Corrigé

**1)** Le dé est équilibré et une seule face sur quatre porte le numéro 1 : P(A) = 1/4 et P(Ā) = 1 − 1/4 = 3/4.

**2) a)** Sachant A, on tire simultanément 2 boules parmi 5 : C(5,2) = 10 tirages équiprobables. Deux boules de même couleur : deux rouges, C(2,2) = 1, ou deux noires, C(3,2) = 3. Donc P(B/A) = (1 + 3) / 10 = 4/10 = 2/5.
Sachant Ā, on tire successivement et avec remise 2 boules : les deux tirages sont indépendants, chaque boule est rouge avec la probabilité 2/5 et noire avec la probabilité 3/5. Donc P(B/Ā) = (2/5)² + (3/5)² = 4/25 + 9/25 = 13/25.

**b)** A et Ā forment une partition de l'univers, donc :
P(B) = P(A) × P(B/A) + P(Ā) × P(B/Ā) = 1/4 × 2/5 + 3/4 × 13/25 = 1/10 + 39/100 = 49/100 = 0,49.

**3)** On cherche P(A/B̄).
P(B̄) = 1 − 0,49 = 0,51 = 51/100 et P(A ∩ B̄) = P(A) × P(B̄/A) = 1/4 × (1 − 2/5) = 1/4 × 3/5 = 3/20.
P(A/B̄) = P(A ∩ B̄) / P(B̄) = (3/20) / (51/100) = 300/1020 = 5/17.

---

## Exercice B5 — Bac Sc. techniques 2026, session de contrôle, exercice 3 (3 points)

Énoncé : `docs/bac/sciences-techniques/2026-controle-ex3.md` (durée de vie X d'un téléviseur, loi exponentielle de paramètre 0,15).

### Corrigé

Pour la loi exponentielle de paramètre λ = 0,15 et t ≥ 0 : p(X ≤ t) = 1 − e^(−0,15t) et p(X ≥ t) = e^(−0,15t).

**1)** p(X ≥ 3) = e^(−0,15 × 3) = e^(−0,45) ≈ 0,638.

**2)** p(X ≤ t) = 0,5 ⟺ 1 − e^(−0,15t) = 0,5 ⟺ e^(−0,15t) = 0,5 ⟺ −0,15t = ln(0,5) ⟺ t = ln 2 / 0,15 ≈ 4,621 ans.
4,621 ans ≈ 4,621 × 12 ≈ 55,5 mois. À un mois près, t ≈ 55 mois, c'est-à-dire 4 ans et 7 mois.
(0,621 × 12 ≈ 7,45 : 4 ans et 7 mois.)

**3)** L'événement (X ≥ 6) est contenu dans (X ≥ 3), donc (X ≥ 6) ∩ (X ≥ 3) = (X ≥ 6) et p(X ≥ 6 / X ≥ 3) = p((X ≥ 6) ∩ (X ≥ 3)) / p(X ≥ 3) = p(X ≥ 6) / p(X ≥ 3) = e^(−0,9) / e^(−0,45) = e^(−0,45) ≈ 0,638.
(La loi exponentielle est « sans vieillissement » : p(X ≥ 3 + 3 / X ≥ 3) = p(X ≥ 3).)

**4)** Soit Y le nombre de téléviseurs du lot qui n'ont pas eu de panne au cours des trois premières années. Les cinq téléviseurs fonctionnent indépendamment et chacun n'a pas de panne pendant les trois premières années avec la probabilité p = p(X ≥ 3) = e^(−0,45) : Y suit la loi binomiale 𝓑(5 ; e^(−0,45)).
p(Y ≥ 1) = 1 − p(Y = 0) = 1 − (1 − e^(−0,45))⁵ ≈ 1 − 0,3624⁵ ≈ 0,994.
