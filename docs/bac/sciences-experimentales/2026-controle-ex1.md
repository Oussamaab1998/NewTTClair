# Bac Sciences expérimentales 2026 · session de contrôle · Exercice 1 (3 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_c_2026.pdf (5 pages ; pages 4/5 et 5/5 à rendre avec la copie). Exercice 1 : page 1 ; figure 1 : annexe page 4/5.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md`, vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.statistiques` ; autre : `4s-se.fonction-exponentielle` (modèle $P=\beta e^{-0.1X}$).

## Énoncé

Lors d'une expérience, on a étudié la relation entre l'épaisseur d'un liquide coloré rempli dans une cuvette transparente et la quantité de lumière traversant ce liquide.
Pour chaque cuvette d'épaisseur X (en centimètres) remplie par ce liquide, on a mesuré le pourcentage P de la quantité de lumière traversant ce liquide par rapport à la quantité incidente mesurée sans cuvette.
Le tableau suivant résume les pourcentages obtenus pour quelques valeurs de X.

| X (en cm) | 1 | 3 | 5 | 7 | 9 | 11 | 12 |
|---|---|---|---|---|---|---|---|
| P (en pourcentage) | 93 | 74 | 60 | 50 | 41 | 33 | 30 |

**I/** Dans cette partie les résultats seront arrondis à $10^{-1}$ près.
Dans **la figure 1 de l'annexe ci-jointe**, on a représenté dans un repère orthogonal le nuage de points de la série statistique $(X,P)$.

1) a) Déterminer, par la méthode des moindres carrés, la droite $\Delta$ de régression de P en X.
   b) Selon ce modèle, estimer le pourcentage de la quantité de lumière traversant le liquide pour une épaisseur égale à 14 cm.
2) a) Tracer la droite $\Delta$ dans **l'annexe** et déterminer les coordonnées de son point d'intersection avec l'axe des abscisses.
   b) Selon ce modèle, estimer le pourcentage de la quantité de lumière traversant le liquide pour une épaisseur supérieure à 17 cm ?

**II/** On pose $Y=\ln P$.
Ci-dessous, on donne le tableau statistique de la nouvelle série $(X,Y)$.
Les valeurs de Y sont arrondies à $10^{-2}$ près.

| X (en cm) | 1 | 3 | 5 | 7 | 9 | 11 | 12 |
|---|---|---|---|---|---|---|---|
| Y | 4.53 | 4.30 | 4.09 | 3.91 | 3.71 | 3.50 | 3.40 |

1) Déterminer l'arrondi à $10^{-4}$ près du coefficient de corrélation linéaire de la série $(X,Y)$.
   Un ajustement affine est-il justifié ?
2) On admet qu'une équation de la droite de régression de Y en X est $Y=-0.1X+4.61$.
   Justifier qu'on peut modéliser le pourcentage P de la quantité de lumière traversant le liquide pour une épaisseur X par une relation de la forme $P=\beta\cdot e^{-0.1X}$, où $\beta$ est un réel qui sera arrondi à l'unité.
3) Selon ce nouveau modèle, estimer le pourcentage de la quantité de lumière traversant le liquide pour une épaisseur égale à 20 cm, le résultat sera arrondi à $10^{-1}$ près.

> Figure 1 (annexe p. 4/5) : repère orthogonal, axe des abscisses X de 0 à 18 (unité 1), axe des ordonnées P de 0 à 112 (graduations de 4 en 4). Les 7 points du nuage sont placés. Quadrillage fin.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I.1a | droite de régression de P en X | équation | moindres carrés, calculatrice | $P=-5.5X+92.2$ | ligne «droite de régression» |
| I.1b | estimation pour X = 14 | valeur | substitution | 15.2 % | valeur |
| I.2a | tracé, intersection avec l'axe des abscisses | point | résoudre $-5.5X+92.2=0$ | $(16.8\,;\,0)$ | annexe : tracer une droite |
| I.2b | estimation pour X > 17 | phrase | signe de $-5.5X+92.2$ | P serait négatif : selon ce modèle aucune lumière ne traverse ; le modèle n'est plus réaliste | interprétation |
| II.1 | r de (X, Y), ajustement justifié ? | valeur + oui/non | calculatrice ; $\lvert r\rvert$ proche de 1 | $r\approx-0.9996$ ; oui | valeur |
| II.2 | modèle $P=\beta e^{-0.1X}$ | montrer-que | $P=e^{Y}=e^{4.61}e^{-0.1X}$ | $\beta=e^{4.61}\approx100$ | ligne exp/ln |
| II.3 | estimation pour X = 20 | valeur | $100e^{-2}$ | 13.5 % | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
