# 4ème année (Bac), toutes sections — Statistiques (séries à deux variables)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots) : `4s-se.statistiques`, `4s-st.statistiques`, `4s-si.statistiques`, et `4s-m.statistiques` (exercice 6 seulement : chapitre « faded », 1 exercice).
- Programme 2006 : même texte dans les quatre sections (4ème M p. 44–51, SE p. 52–57, ST p. 58–63, SI p. 64–70 ; `docs/content/SHARING.md`, B15) : série statistique à deux variables, nuage de points, point moyen, covariance, coefficient de corrélation linéaire, ajustement affine (méthode de Mayer, méthode des moindres carrés).
- Sources suivies (`docs/content/sources/`) : `4s-st.md` § STA (nuage, point moyen G, r, droite de régression, estimation ; changement z = ln y et second modèle), `4s-si.md` § statistiques (r et droite pour 5 à 6 points ; Mayer comparé aux moindres carrés ; ajustement exponentiel), `4s-se.md` § STA (r et droite, estimation, année seuil ; Y = ln P puis modèle exponentiel), `4s-m.md` § statistiques (changement de variable Z = ln Y, second modèle, « à partir de quelle année »).
- Outils autorisés : calculatrice (moyennes, variances, covariance, r, coefficients de la droite), fonctions ln et exp.
- Conventions : V(x) = (1/n)Σxᵢ² − x̄², cov(x, y) = (1/n)Σxᵢyᵢ − x̄ȳ, r = cov(x, y) / (σ(x)σ(y)) ; droite de régression de y en x : y = ax + b avec a = cov(x, y) / V(x) et b = ȳ − a x̄. Les manuels tunisiens parlent de forte corrélation quand |r| ≥ √3/2 ≈ 0,87. Le corrigé arrondit comme l'énoncé le demande ; les estimations utilisent les coefficients arrondis, comme sur la copie.
- Toutes les valeurs sont vérifiées par `check_statistiques.py` (moyennes, variances, covariances et coefficients en fractions exactes ; r, ln et exp en contrôle numérique).

---

## Exercice 5 — Chiffre d'affaires d'une entreprise (niveau : basic)

Le tableau suivant donne le chiffre d'affaires y, en milliers de dinars, d'une petite entreprise de 2019 à 2024 ; x est le rang de l'année.

| Année | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 |
|---|---|---|---|---|---|---|
| Rang x | 1 | 2 | 3 | 4 | 5 | 6 |
| y (milliers de dinars) | 12 | 15 | 17 | 21 | 24 | 27 |

1) Représenter le nuage de points de la série (x, y) dans un repère orthogonal (1 cm pour une unité en abscisses, 1 cm pour 2 milliers de dinars en ordonnées).
2) Déterminer les coordonnées du point moyen G du nuage et le placer.
3) a) Calculer le coefficient de corrélation linéaire r de la série (x, y) (arrondi à 10⁻³).
   b) Un ajustement affine est-il justifié ?
4) Déterminer, par la méthode des moindres carrés, une équation de la droite D de régression de y en x (coefficients arrondis à 10⁻²). Tracer D.
5) En utilisant cet ajustement :
   a) estimer le chiffre d'affaires de l'année 2026 ;
   b) déterminer à partir de quelle année le chiffre d'affaires dépassera 40 milliers de dinars.
6) Méthode de Mayer. On partage le nuage en deux groupes : les points de rangs 1, 2, 3 et les points de rangs 4, 5, 6. On note G₁ et G₂ les points moyens de ces deux groupes.
   a) Calculer les coordonnées de G₁ et de G₂, puis déterminer une équation de la droite (G₁G₂).
   b) Vérifier que G appartient à la droite (G₁G₂).
   c) Avec la droite (G₁G₂), estimer le chiffre d'affaires de 2026 et comparer avec la question 5) a).

### Corrigé

**1)** On place les six points (1 ; 12), (2 ; 15), (3 ; 17), (4 ; 21), (5 ; 24), (6 ; 27). Ils sont presque alignés.

**2)** x̄ = (1 + 2 + 3 + 4 + 5 + 6) / 6 = 21/6 = 3,5 et ȳ = (12 + 15 + 17 + 21 + 24 + 27) / 6 = 116/6 = 58/3 ≈ 19,33.
G(3,5 ; 58/3), soit G(3,5 ; 19,33) environ.

**3) a)** À la calculatrice (ou à la main) :
V(x) = 91/6 − 3,5² = 35/12 ≈ 2,917 ; V(y) = 2404/6 − (58/3)² = 242/9 ≈ 26,889 ; cov(x, y) = 459/6 − 3,5 × 58/3 = 53/6 ≈ 8,833.
r = cov(x, y) / (σ(x) σ(y)) ≈ 0,997.

**b)** r ≈ 0,997 est très proche de 1 (r ≥ 0,87) : la corrélation linéaire entre x et y est forte, un ajustement affine est justifié.

**4)** a = cov(x, y) / V(x) = (53/6) / (35/12) = 106/35 ≈ 3,03 et b = ȳ − a x̄ = 58/3 − (106/35) × 3,5 = 131/15 ≈ 8,73.
D : y = 3,03x + 8,73. (D passe par G.)

**5) a)** L'année 2026 a le rang x = 8 : y ≈ 3,03 × 8 + 8,73 = 32,97. Le chiffre d'affaires estimé en 2026 est d'environ 33 milliers de dinars.

**b)** 3,03x + 8,73 > 40 ⟺ x > 31,27 / 3,03 ≈ 10,32. Le premier rang entier est x = 11, c'est-à-dire l'année 2029.

**6) a)** G₁ : x = (1 + 2 + 3)/3 = 2 et y = (12 + 15 + 17)/3 = 44/3 ; G₁(2 ; 44/3).
G₂ : x = (4 + 5 + 6)/3 = 5 et y = (21 + 24 + 27)/3 = 24 ; G₂(5 ; 24).
Coefficient directeur : (24 − 44/3) / (5 − 2) = (28/3) / 3 = 28/9.
(G₁G₂) : y = (28/9)(x − 5) + 24 = (28/9)x + 76/9, soit environ y = 3,11x + 8,44.

**b)** (28/9) × 3,5 + 76/9 = 98/9 + 76/9 = 174/9 = 58/3 = ȳ : G appartient à (G₁G₂).

**c)** Pour x = 8 : y = (28/9) × 8 + 76/9 = 300/9 = 100/3 ≈ 33,33, soit environ 33,3 milliers de dinars.
Les deux ajustements donnent des estimations très proches (32,97 et 33,33) : les points sont presque alignés.

---

## Exercice 6 — Abonnés d'une application : ajustement affine puis exponentiel (niveau : devoir)

Le tableau suivant donne le nombre y d'abonnés, en milliers, d'une application, de 2019 à 2024 ; x est le rang de l'année (x = 0 pour 2019).

| Année | 2019 | 2020 | 2021 | 2022 | 2023 | 2024 |
|---|---|---|---|---|---|---|
| Rang x | 0 | 1 | 2 | 3 | 4 | 5 |
| y (milliers) | 2,4 | 3,7 | 5,5 | 8,3 | 12,6 | 19,1 |

**Partie A — Ajustement affine**
1) Donner l'arrondi à 10⁻³ du coefficient de corrélation linéaire de la série (x, y).
2) Déterminer, par la méthode des moindres carrés, une équation de la droite de régression de y en x (coefficients arrondis à 10⁻²).
3) Selon ce modèle, estimer le nombre d'abonnés en 2026.

**Partie B — Ajustement exponentiel**
On pose z = ln y. Le tableau suivant donne les valeurs de z arrondies à 10⁻².

| Rang x | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| z | 0,88 | 1,31 | 1,70 | 2,12 | 2,53 | 2,95 |

1) À partir du tableau, donner l'arrondi à 10⁻⁴ du coefficient de corrélation linéaire de la série (x, z). Interpréter.
2) Déterminer, par la méthode des moindres carrés, une équation de la droite de régression de z en x (coefficients arrondis à 10⁻²).
3) En déduire que l'on peut modéliser y par une relation de la forme y = k e^(0,41x), où k est un réel que l'on arrondira à 10⁻².
4) Selon ce modèle, estimer le nombre d'abonnés en 2026.
5) Selon ce modèle, à partir de quelle année le nombre d'abonnés dépassera-t-il 60 milliers ?
6) Lequel des deux ajustements vous semble le mieux adapté ? Justifier.

### Corrigé

**Partie A**

**1)** x̄ = 2,5 ; ȳ = 51,6 / 6 = 8,6 ; V(x) = 35/12 ; cov(x, y) = 113/12 ≈ 9,417.
À la calculatrice : r ≈ 0,959.

**2)** a = cov(x, y) / V(x) = (113/12) / (35/12) = 113/35 ≈ 3,23 et b = ȳ − a x̄ = 8,6 − (113/35) × 2,5 = 37/70 ≈ 0,53.
La droite de régression de y en x : y = 3,23x + 0,53.

**3)** 2026 correspond à x = 7 : y ≈ 3,23 × 7 + 0,53 = 23,14, soit environ 23 100 abonnés.

**Partie B**

**1)** z̄ = 11,49 / 6 = 1,915 ; cov(x, z) = 1,2025.
À la calculatrice : r' ≈ 0,9999. Il est très proche de 1 : la corrélation linéaire entre x et z est très forte, un ajustement affine de z en x est justifié.

**2)** a' = cov(x, z) / V(x) = 1,2025 / (35/12) ≈ 0,412 ≈ 0,41 et b' = z̄ − a' x̄ = 1,915 − 0,41229 × 2,5 ≈ 0,884 ≈ 0,88.
La droite de régression de z en x : z = 0,41x + 0,88.

**3)** z = ln y, donc y = e^z = e^(0,41x + 0,88) = e^(0,88) × e^(0,41x). Avec e^(0,88) ≈ 2,41 : y = 2,41 e^(0,41x).

**4)** Pour x = 7 : y ≈ 2,41 × e^(2,87) ≈ 2,41 × 17,637 ≈ 42,5, soit environ 42 500 abonnés.

**5)** y > 60 ⟺ 2,41 e^(0,41x) > 60 ⟺ e^(0,41x) > 60 / 2,41 ⟺ 0,41x > ln(60 / 2,41) (ln est strictement croissante) ⟺ x > ln(60 / 2,41) / 0,41 ≈ 7,84.
Le premier rang entier est x = 8, c'est-à-dire l'année 2027.

**6)** Le coefficient de la série (x, z) (≈ 0,9999) est plus proche de 1 que celui de la série (x, y) (≈ 0,959) ; de plus, les accroissements de y augmentent d'une année à l'autre (1,3 ; 1,8 ; 2,8 ; 4,3 ; 6,5) alors qu'une droite suppose des accroissements constants. L'ajustement exponentiel est le mieux adapté.
