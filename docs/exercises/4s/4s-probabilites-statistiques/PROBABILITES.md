# 4ème année (Bac), toutes sections — Probabilités sur un ensemble fini

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) : `4s-m.probabilites`, `4s-se.probabilites-ensemble-fini`, `4s-st.probabilites-ensemble-fini`, `4s-si.probabilites` (exercice 2 seulement : chapitre « faded », 1 exercice).
- Programme 2006 : même texte dans les quatre sections (4ème M p. 44–51, SE p. 52–57, ST p. 58–63, SI p. 64–70 ; voir `docs/content/SHARING.md`, B13) : probabilité conditionnelle, indépendance, probabilités totales, arbres pondérés, formule de Bayes (non nommée).
- Sources suivies (`docs/content/sources/`) : `4s-se.md` § PRO (arbre incomplet à compléter, P(B), « sachant que », urne avec un dé), `4s-st.md` § PRO (arbre pondéré et Bayes ; un dé décide le mode de tirage), `4s-si.md` § probabilites (urne, probabilités totales, arbre + conditionnelle inverse), `4s-m.md` § probabilites (arbre à deux étages, Bayes, « au moins un » et le plus petit n).
- Outils autorisés : dénombrement de 3ème (combinaisons), probabilités de 3ème, chapitre en cours. Pour le plus petit n (exercice 2, question 4) : la fonction ln (vue avant ce chapitre dans les quatre sections).
- Notation des sujets du bac : p(B/A) pour la probabilité de B sachant A ; Ā pour l'événement contraire ; « arrondi à 10⁻³ ».
- Toutes les valeurs sont vérifiées par `check_probabilites.py` (fractions exactes et dénombrement exhaustif des tirages).

---

## Exercice 1 — Deux chaînes de fabrication (niveau : basic)

Une usine fabrique des pièces sur deux chaînes A et B. La chaîne A produit 70 % des pièces et la chaîne B produit le reste.
On sait que 4 % des pièces fabriquées par la chaîne A sont défectueuses et que 6 % des pièces fabriquées par la chaîne B sont défectueuses.

On prélève au hasard une pièce dans la production d'une journée. On note les événements :
A : « la pièce provient de la chaîne A » ; B : « la pièce provient de la chaîne B » ; D : « la pièce est défectueuse ».

1) Recopier et compléter l'arbre pondéré ci-dessous.

       A (0,7) ── D (…)
              └── D̄ (…)
       B (…)   ── D (…)
              └── D̄ (…)

2) a) Calculer la probabilité que la pièce provienne de la chaîne A et soit défectueuse.
   b) Montrer que p(D) = 0,046.
3) La pièce prélevée est défectueuse. Quelle est la probabilité qu'elle provienne de la chaîne B ? (On donnera la valeur exacte puis l'arrondi à 10⁻³.)
4) Les événements A et D sont-ils indépendants ? Justifier.
5) Calculer p(A/D̄). On donnera l'arrondi à 10⁻³.

### Corrigé

**1)** p(A) = 0,7 et p(B) = 1 − 0,7 = 0,3.
p(D/A) = 0,04 et p(D̄/A) = 1 − 0,04 = 0,96 ; p(D/B) = 0,06 et p(D̄/B) = 1 − 0,06 = 0,94.

       A (0,7) ── D (0,04)
              └── D̄ (0,96)
       B (0,3) ── D (0,06)
              └── D̄ (0,94)

**2) a)** p(A ∩ D) = p(A) × p(D/A) = 0,7 × 0,04 = 0,028.

**b)** A et B forment une partition de l'univers (A ∪ B = Ω et A ∩ B = ∅). D'après la formule des probabilités totales :
p(D) = p(A ∩ D) + p(B ∩ D) = p(A) × p(D/A) + p(B) × p(D/B) = 0,028 + 0,3 × 0,06 = 0,028 + 0,018 = 0,046.

**3)** On cherche p(B/D) :
p(B/D) = p(B ∩ D) / p(D) = 0,018 / 0,046 = 18/46 = 9/23 ≈ 0,391.

**4)** p(A) × p(D) = 0,7 × 0,046 = 0,0322 et p(A ∩ D) = 0,028.
Comme p(A ∩ D) ≠ p(A) × p(D), les événements A et D ne sont pas indépendants.
(Autre justification : p(D/A) = 0,04 ≠ p(D) = 0,046.)

**5)** p(D̄) = 1 − p(D) = 1 − 0,046 = 0,954 et p(A ∩ D̄) = p(A) × p(D̄/A) = 0,7 × 0,96 = 0,672.
p(A/D̄) = p(A ∩ D̄) / p(D̄) = 0,672 / 0,954 = 112/159 ≈ 0,704.

---

## Exercice 2 — Un dé et deux urnes (niveau : devoir)

On dispose d'un dé cubique équilibré dont les faces sont numérotées de 1 à 6, et de deux urnes U₁ et U₂ :
- U₁ contient 3 boules rouges et 2 boules noires ;
- U₂ contient 2 boules rouges et 3 boules noires.

Les boules sont indiscernables au toucher. Une partie se déroule ainsi : on lance le dé ;
- si on obtient 1 ou 2, on tire simultanément deux boules de l'urne U₁ ;
- sinon, on tire simultanément deux boules de l'urne U₂.

On note les événements :
E : « le tirage se fait dans l'urne U₁ » ;
R : « les deux boules tirées sont rouges » ;
M : « les deux boules tirées sont de même couleur ».

1) a) Montrer que p(R/E) = 3/10 et p(R/Ē) = 1/10.
   b) Construire un arbre pondéré décrivant la partie (premier niveau : E et Ē ; second niveau : R et R̄).
   c) Montrer que p(R) = 1/6.
2) On a obtenu deux boules rouges. Quelle est la probabilité que le tirage ait été fait dans l'urne U₁ ?
3) a) Calculer p(M/E) et p(M/Ē).
   b) En déduire p(M), puis montrer que les événements E et M sont indépendants.
   c) Répondre par vrai ou faux en justifiant : « Sachant que les deux boules tirées sont de même couleur, la probabilité que le tirage ait été fait dans U₁ est égale à 1/3. »
4) On joue n parties identiques et indépendantes (n ≥ 1 ; après chaque partie, les boules sont remises dans leur urne). On note pₙ la probabilité d'obtenir au moins une fois deux boules rouges au cours des n parties.
   a) Montrer que pₙ = 1 − (5/6)ⁿ.
   b) Déterminer le plus petit entier n tel que pₙ ≥ 0,9.

### Corrigé

**1) a)** p(E) = 2/6 = 1/3 (faces 1 et 2) et p(Ē) = 2/3.
Sachant E, on tire simultanément 2 boules parmi les 5 boules de U₁ : il y a C(5,2) = 10 tirages équiprobables, dont C(3,2) = 3 tirages de deux rouges. Donc p(R/E) = 3/10.
Sachant Ē, on tire 2 boules parmi les 5 boules de U₂, dont 2 rouges : C(2,2) = 1 tirage de deux rouges. Donc p(R/Ē) = 1/10.

**b)**

       E (1/3) ── R (3/10)
              └── R̄ (7/10)
       Ē (2/3) ── R (1/10)
              └── R̄ (9/10)

**c)** E et Ē forment une partition de l'univers, donc :
p(R) = p(E) × p(R/E) + p(Ē) × p(R/Ē) = 1/3 × 3/10 + 2/3 × 1/10 = 3/30 + 2/30 = 5/30 = 1/6.

**2)** p(E ∩ R) = p(E) × p(R/E) = 1/3 × 3/10 = 1/10, donc p(E/R) = p(E ∩ R) / p(R) = (1/10) / (1/6) = 6/10 = 3/5.

**3) a)** Deux boules de même couleur : deux rouges ou deux noires.
Dans U₁ : C(3,2) + C(2,2) = 3 + 1 = 4 tirages favorables sur 10, donc p(M/E) = 4/10 = 2/5.
Dans U₂ : C(2,2) + C(3,2) = 1 + 3 = 4 tirages favorables sur 10, donc p(M/Ē) = 2/5.

**b)** p(M) = p(E) × p(M/E) + p(Ē) × p(M/Ē) = 1/3 × 2/5 + 2/3 × 2/5 = 2/5.
p(E ∩ M) = p(E) × p(M/E) = 1/3 × 2/5 = 2/15 et p(E) × p(M) = 1/3 × 2/5 = 2/15.
Donc p(E ∩ M) = p(E) × p(M) : les événements E et M sont indépendants.

**c)** Vrai. Comme E et M sont indépendants et p(M) ≠ 0 : p(E/M) = p(E ∩ M) / p(M) = p(E) × p(M) / p(M) = p(E) = 1/3.

**4) a)** À chaque partie, la probabilité d'obtenir deux boules rouges est p(R) = 1/6, et les parties sont indépendantes. L'événement contraire de « au moins une fois deux boules rouges » est « aucune fois deux boules rouges », de probabilité (1 − 1/6)ⁿ = (5/6)ⁿ. Donc pₙ = 1 − (5/6)ⁿ.

**b)** pₙ ≥ 0,9 ⟺ (5/6)ⁿ ≤ 0,1 ⟺ n ln(5/6) ≤ ln(0,1) (ln est strictement croissante) ⟺ n ≥ ln(0,1) / ln(5/6) (car ln(5/6) < 0, le sens de l'inégalité change).
ln(0,1) / ln(5/6) ≈ 12,63. Le plus petit entier est n = 13.
(Contrôle : (5/6)¹² ≈ 0,112 > 0,1 et (5/6)¹³ ≈ 0,093 ≤ 0,1.)
