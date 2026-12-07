# Bac Sciences techniques 2025 · session de contrôle · Exercice 1 (4 points)

- Source : https://www.sigmaths.net/sujetsbac/t_c_2025.pdf (4 pages ; la page 4/4 est à compléter et à rendre avec la copie). Exercice 1 : page 1 ; annexe : page 4/4.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md`, vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.statistiques` ; autre : `4s-st.variables-aleatoires` (loi uniforme, question 4).

## Énoncé

Dans un laboratoire de recherche, un ingénieur souhaite optimiser le temps **T** en heures de charge d'une batterie en faisant varier la tension d'alimentation **V** en volts.
Les résultats de l'expérience sont donnés dans le tableau ci-dessous :

| Tension V (en volts) | 10 | 12 | 14 | 16 | 18 | 20 |
|---|---|---|---|---|---|---|
| Temps de charge T (en heures) | 9.4 | 8.4 | 7.3 | 6.6 | 5.6 | 5.1 |

1) a) Construire, dans l'annexe ci-jointe, le nuage des points associé à la série **(V,T)**.
   b) Ce nuage permet-il d'envisager un ajustement affine entre V et T ?
2) Donner une équation cartésienne de la droite de régression de T en V (Les valeurs seront arrondies à $10^{-2}$ près).
3) Estimer le temps de charge de cette batterie si la tension d'alimentation est de 17 volts.
4) On suppose que le temps de charge de cette batterie est une variable aléatoire $\mathcal T$ qui suit une loi uniforme sur l'intervalle $[5,10]$.
   a) Quelle est la probabilité que la batterie ait un temps de charge inférieur à 8 heures ?
   b) Quelle est la probabilité que le temps de charge de la batterie soit compris entre 6 et 8 heures ?
   c) On sait que la batterie est en charge depuis 6 heures, quelle est la probabilité que la durée totale de charge soit inférieure à 8 heures ?

> Annexe (page 4/4) : repère quadrillé, axe horizontal V(volts) gradué de 5 à 21, axe vertical T(heures) gradué de 5 à 10 (origine du repère au point (5 ; 5)). Aucun point placé.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | nuage de points | construction | placer 6 points | — | annexe : placer des points |
| 1b | ajustement affine envisageable ? | oui/non + raison | points presque alignés | oui | choix |
| 2 | droite de régression de T en V | équation | moindres carrés, calculatrice | $T=-0.44V+13.62$ | ligne «droite de régression» |
| 3 | estimation pour V = 17 | valeur | substitution | ≈ 6.14 h | valeur |
| 4a | $p(\mathcal T<8)$ | valeur | loi uniforme | $\frac35$ | valeur |
| 4b | $p(6\le\mathcal T\le8)$ | valeur | loi uniforme | $\frac25$ | valeur |
| 4c | $p(\mathcal T<8\,/\,\mathcal T\ge6)$ | valeur | probabilité conditionnelle | $\frac12$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
