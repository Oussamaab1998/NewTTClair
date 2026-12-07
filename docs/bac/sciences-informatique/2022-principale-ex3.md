# Bac Sciences de l'informatique 2022 · session principale · Exercice 3 (4 points)

- Source : https://www.sigmaths.net/sujetsbac/info_p_2022.pdf (4 pages ; la page 4/4 est à rendre avec la copie). Exercice 3 : page 2.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_SI.md`, vérifié par `check_bac_si.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-si.suites-reelles` ; autre : `4s-si.fonction-logarithme`. Aucune figure.

## Énoncé

On considère la suite $(U_n)$ définie sur $\mathbb{N}$ par : $\begin{cases} U_0=1 \\ U_{n+1}=e^{-n}U_n \end{cases}$ ; $n\in\mathbb{N}$.

1) a) Calculer $U_1$ et $U_2$.
   b) Montrer par récurrence, que pour tout $n\in\mathbb{N}$, $U_n>0$.
   c) Justifier que pour tout $n\in\mathbb{N}$, $e^{-n}\le 1$ et montrer que $(U_n)$ est décroissante.
   d) Montrer que la suite $(U_n)$ est convergente.
2) Soit $(V_n)$ la suite définie sur $\mathbb{N}$ par $V_n=\ln(U_n)$.
   a) Montrer que pour tout $n\in\mathbb{N}$, $V_{n+1}-V_n=-n$.
   b) Montrer que pour tout $n\in\mathbb{N}$, $V_n=\dfrac{-n(n-1)}{2}$.
3) a) Donner l'expression de $U_n$ en fonction de $n$.
   b) Déterminer $\lim\limits_{n\to+\infty}U_n$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $U_1$, $U_2$ | valeurs | appliquer la relation avec $n=0$ puis $n=1$ | $U_1=1$, $U_2=e^{-1}$ | valeur |
| 1b | $U_n>0$ | récurrence | initialisation, hérédité ($e^{-n}>0$) | — | ligne «récurrence» |
| 1c | $e^{-n}\le1$, $(U_n)$ décroissante | justification + montrer-que | $-n\le0$ et exp croissante ; $U_{n+1}-U_n=U_n(e^{-n}-1)\le0$ | — | choix + ligne |
| 1d | $(U_n)$ convergente | justification | décroissante et minorée par 0 | — | choix |
| 2a | $V_{n+1}-V_n=-n$ | montrer-que | $\ln(ab)=\ln a+\ln b$, $\ln e^{-n}=-n$ | — | ligne ln |
| 2b | $V_n=\frac{-n(n-1)}{2}$ | montrer-que | récurrence (ou somme télescopique) | — | ligne «récurrence» |
| 3a | $U_n$ en fonction de $n$ | expression | $U_n=e^{V_n}$ | $U_n=e^{-\frac{n(n-1)}{2}}$ | expression |
| 3b | $\lim U_n$ | limite | $-\frac{n(n-1)}{2}\to-\infty$, $\lim_{-\infty}e^{X}=0$ | $0$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
