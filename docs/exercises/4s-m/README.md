# Exercices 4ème Mathématiques (baccalauréat), analyse

Nos propres exercices, au format d'un exercice d'analyse du bac section Mathématiques (5 à 6,5 points, parties A et B, une question courte par ligne). Ils ne reprennent aucun sujet ni aucun corrigé publié. Énoncé et corrigé en français ; les explications en derja viendront à l'étape 1 de l'application.

| Fichier | Chapitre (`curriculumMap.json`) | Exercice | Plan pour l'application |
|---|---|---|---|
| [BAC_M_LN_EX1.md](BAC_M_LN_EX1.md) | `4s-m.fonction-logarithme` | `bac-m-ln-ex1` : φ(x) = ln x − x + 1 (d'où ln x ≤ x − 1), puis f(x) = x − 1 + (1 + ln x)/x : limites en 0⁺ et en +∞, limite en 1, asymptote oblique, positions, dérivée, α (0,47 < α < 0,48), tangente y = x | [`../BAC-M-LN-EX1.md`](../BAC-M-LN-EX1.md) |
| [BAC_M_EXP_EX1.md](BAC_M_EXP_EX1.md) | `4s-m.fonction-exponentielle` | `bac-m-exp-ex1` : g(x) = eˣ − x − 1 (d'où eˣ ≥ x + 1), puis f(x) = (eˣ + 1)/(eˣ − 1) − x : imparité, limites en 0⁻ et 0⁺, deux asymptotes obliques, encadrement, dérivée, α (1,54 < α < 1,55) et −α | [`../BAC-M-EXP-EX1.md`](../BAC-M-EXP-EX1.md) |

- Hors champ pour l'instant : suites uₙ, intégrales, paramètres.
- Vérification : chaque exercice a son script, en python3 seul (sympy n'est pas installé). Limites contrôlées numériquement près de la borne ou loin, dérivées par différences finies, signes et inégalités par échantillonnage dense, α par dichotomie. `python3 -I docs/exercises/4s-m/check_bac_m_ln_ex1.py` affiche `all 142 checks passed` ; `python3 -I docs/exercises/4s-m/check_bac_m_exp_ex1.py` affiche `all 122 checks passed`.
- Statut : `reviewed: false` partout. Un professeur de mathématiques doit tout relire.
- Notation : lim_{x→a} pour une limite, 0⁺ et 0⁻ pour « à droite » et « à gauche » ; nombres décimaux avec une virgule, comme sur la copie du bac.
