# Bac Sciences techniques 2023 · session de contrôle · Exercice 3 (4 points)

- Source : https://www.sigmaths.net/sujetsbac/t_c_2023.pdf (4 pages ; la page 4 est à rendre avec la copie). Exercice 3 : page 2.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md`, vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.probabilites-ensemble-fini`. Aucune figure.

## Énoncé

On considère une boite contenant deux boules rouges et trois boules noires indiscernables au toucher et un dé équilibré en forme d'un tétraèdre régulier dont les quatre faces sont numérotées 1,2,2,2.

On lance le dé : Le résultat d'un lancer est le numéro indiqué sur la face inférieure (sur laquelle repose le dé).

- Si on obtient 1, on tire simultanément deux boules de la boite.
- Si on obtient 2, on tire successivement et avec remise deux boules de la boite.

On note les évènements :
A : « la face sur laquelle repose le dé porte le numéro 1 ».
B : « les deux boules tirées de la boite sont de même couleur ».

1) Donner $P(A)$ et $P(\overline A)$.
2) a) Montrer que $P(B/A)=\frac25$ et $P(B/\overline A)=\frac{13}{25}$.
   b) En déduire que $P(B)=0{,}49$.
3) Les deux boules obtenues sont de couleurs différentes. Déterminer la probabilité que la face sur laquelle repose le dé porte le numéro 1. On donnera le résultat sous forme de *fraction*.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $P(A)$, $P(\overline A)$ | valeurs | équiprobabilité des faces | $\frac14$, $\frac34$ | valeur |
| 2a | $P(B/A)$, $P(B/\overline A)$ | montrer-que | combinaisons ; tirage avec remise | $\frac25$, $\frac{13}{25}$ | dénombrement |
| 2b | $P(B)$ | montrer-que | probabilités totales | $0{,}49$ | arbre |
| 3 | $P(A/\overline B)$ | fraction | Bayes | $\frac{5}{17}$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
