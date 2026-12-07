# Bac Sciences de l'informatique 2026 · session de contrôle · Exercice 3 (4 points)

- Source : https://www.sigmaths.net/sujetsbac/info_c_2026.pdf (4 pages). Exercice 3 : page 2.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md`, vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-si.statistiques` ; autres : `4s-si.fonction-logarithme`, `4s-si.fonction-exponentielle`. Aucune figure.

## Énoncé

Un ver informatique est un programme malveillant et autonome qui se propage très rapidement via les réseaux informatiques ou via la connexion internet, infectant ainsi tous les serveurs et ordinateurs mal protégés.

On a relevé dans le tableau suivant, le nombre N d'ordinateurs infectés par un ver à des instants t exprimés en heures :

| t (en heure) | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| N (nombre d'ordinateurs infectés) | 2 | 5 | 12 | 30 | 100 | 250 | 800 | 2800 |

1) Calculer à $10^{-2}$ près, le coefficient de corrélation linéaire r entre t et N.
2) Justifier que la corrélation linéaire entre t et N est faible.
3) On envisage un ajustement exponentiel de la série (t, N), pour cela on pose $y=\ln(N)$.
   Le tableau suivant donne en fonction de t, les valeurs de y arrondies au centième :

| t (en heures) | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| y | 0.69 | 1.61 | 2.48 | 3.40 | 4.61 | 5.52 | 6.68 | 7.94 |

   Donner l'arrondi à $10^{-3}$ près du coefficient de corrélation linéaire R de la série (t, y).
   Interpréter la valeur obtenue.
4) **Dans cette question les résultats seront arrondis au centième.**
   a) Déterminer par la méthode des moindres carrés, l'équation de la droite de régression de y en t. (Les coefficients seront arrondis au centième)
   b) En déduire que $N=1{,}68\,e^{1{,}03t}$.
5) On suppose que la situation se poursuit selon le même modèle.
   Estimer, à l'aide de cet ajustement, le nombre d'ordinateurs infectés au bout 8 heures.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | r(t, N) | valeur | calculatrice | $r\approx0.73$ | valeur |
| 2 | corrélation faible | justification | $\lvert r\rvert<\frac{\sqrt3}{2}\approx0.87$ | — | choix |
| 3 | R(t, y), interprétation | valeur + phrase | calculatrice | $R\approx0.998$ : forte corrélation | valeur |
| 4a | droite de y en t | équation | moindres carrés | $y=1.03t+0.52$ | ligne «droite de régression» |
| 4b | $N=1.68e^{1.03t}$ | montrer-que | $N=e^{y}$, $e^{0.52}\approx1.68$ | — | ligne exp/ln |
| 5 | estimation à t = 8 | valeur | $1.68e^{8.24}$ | ≈ 6366 ordinateurs | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
