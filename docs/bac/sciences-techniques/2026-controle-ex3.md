# Bac Sciences techniques 2026 · session de contrôle · Exercice 3 (3 points)

- Source : https://www.sigmaths.net/sujetsbac/t_c_2026.pdf (6 pages). Exercice 3 : pages 2 et 3.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md`, vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image des pages, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.variables-aleatoires` ; autre : `4s-st.probabilites-ensemble-fini` (question 4). Aucune figure.

## Énoncé

La durée de vie d'un téléviseur intelligent, exprimée en année, jusqu'à survienne la première panne est une variable aléatoire X qui suit une loi exponentielle de paramètre $\lambda=0{,}15$. **Toutes les probabilités seront arrondies à $10^{-3}$ près.**

1) Calculer $p(X\ge3)$.
2) A quel instant t, à un mois près, la probabilité qu'un téléviseur tombe en panne pour la première fois est égale à 0,5.
3) Sachant qu'un téléviseur n'a pas eu de panne au cours des trois premières années, quelle est la probabilité qu'il soit en état de marche au bout de six ans ?
4) On considère un lot de cinq téléviseurs fonctionnant de manière indépendante.
   Déterminer la probabilité que, dans ce lot, il y ait au moins un téléviseur qui n'ait pas eu de panne au cours des trois premières années.

(Le texte du sujet est reproduit tel quel, y compris « jusqu'à survienne ».)

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $p(X\ge3)$ | valeur | $e^{-3\lambda}$ | $e^{-0.45}\approx0.638$ | valeur |
| 2 | t avec $p(X\le t)=0.5$ | durée | $t=\frac{\ln2}{\lambda}$ | ≈ 4.621 ans ≈ 55 mois (4 ans et 7 mois) | valeur |
| 3 | $p(X\ge6\,/\,X\ge3)$ | valeur | absence de mémoire | $e^{-0.45}\approx0.638$ | valeur |
| 4 | au moins un sur cinq | valeur | loi binomiale $\mathcal B(5\,;\,e^{-0.45})$ | $1-(1-e^{-0.45})^5\approx0.994$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
