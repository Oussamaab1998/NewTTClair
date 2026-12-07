# Bac Sciences de l'informatique 2025 · session principale · Exercice 2 (4,5 points)

- Source : https://www.sigmaths.net/sujetsbac/info_p_2025.pdf (4 pages ; la page 4/4 est à rendre avec la copie, elle ne concerne pas cet exercice). Exercice 2 : bas de la page 1.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md` (exercice B8), vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-si.arithmetique`.

## Énoncé

1) Soient a et b deux entiers naturels non nuls tels que $a+b=2339$.
   a) Soit $d=\mathrm{PGCD}(a,b)$. Sachant que 2339 est un nombre premier, montrer que $d=1$.
   b) En déduire que 314 et 2025 sont premiers entre eux.
2) On considère dans $\mathbb Z\times\mathbb Z$ l'équation $(E) : 2025x-314y=1$.
   Soit $(x,y)$ une solution de (E).
   a) Vérifier que $2025\equiv141\,[314]$.
   b) Montrer que $141x\equiv1\,[314]$. En déduire que $6909x\equiv49\,[314]$.
   c) Vérifier que $6909\equiv1\,[314]$ et déduire que $x\equiv49\,[314]$.
3) Résoudre dans $\mathbb Z\times\mathbb Z$ l'équation (E).

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $d=1$ | montrer-que | d divise $a+b=2339$ premier, $d\le a<2339$ | — | preuve rédigée |
| 1b | $\mathrm{PGCD}(314,2025)=1$ | déduction | $314+2025=2339$ | — | preuve rédigée |
| 2a | $2025\equiv141\,[314]$ | vérification | $2025=6\times314+141$ | — | valeur |
| 2b | $141x\equiv1$, puis $6909x\equiv49\,[314]$ | montrer-que | (E) mod 314, multiplier par 49 | — | nouvelle ligne : congruences |
| 2c | $x\equiv49\,[314]$ | montrer-que | $6909=22\times314+1$ | — | nouvelle ligne : congruences |
| 3 | solutions de (E) | ensemble | $x=49+314k$, report dans (E) | $(49+314k,\ 316+2025k)$, $k\in\mathbb Z$ | nouvelle ligne : arithmétique |

Relu contre le PDF le 2026-12-07 : aucune différence.
