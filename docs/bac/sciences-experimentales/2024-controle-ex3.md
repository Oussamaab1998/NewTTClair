# Bac Sciences expérimentales 2024 · session de contrôle · Exercice 3 (4.5 points)

- Source : https://www.sigmaths.net/sujetsbac/ScExp_controle_2024.pdf (4 pages ; la page 4/4 est à rendre avec la copie, elle ne concerne pas cet exercice). Exercice 3 : page 2.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_SE.md`, vérifié par `check_bac_se.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.suites-reelles` ; autre : `4s-se.fonction-exponentielle` (encadrement de $e^{-u_n}$).

## Énoncé

On considère la suite $(u_n)$ définie sur $\mathbb N$ par $\begin{cases}u_0=1\\ u_{n+1}=(2-u_n)e^{-u_n}+u_n\end{cases}$.

1. a) Vérifier que pour tout $n\in\mathbb N$, $u_{n+1}-2=(1-e^{-u_n})(u_n-2)$.
   b) Montrer par récurrence que pour tout $n\in\mathbb N$, $0<u_n<2$.
   c) Montrer que la suite $(u_n)$ est croissante et en déduire qu'elle est convergente.
2. On pose $\alpha=1-e^{-2}$.
   a) Vérifier que pour tout $n\in\mathbb N$, $0<1-e^{-u_n}<\alpha$.
   b) En déduire que pour tout $n\in\mathbb N$, $|u_{n+1}-2|<\alpha|u_n-2|$.
   c) Montrer alors que pour tout $n\in\mathbb N$, $|u_n-2|\le\alpha^n$.
   d) Calculer $\lim\limits_{n\to+\infty}u_n$.
3. On pose pour tout $n\in\mathbb N$, $S_n=\displaystyle\sum_{k=0}^{n}u_k$.
   a) Justifier que pour tout $k\in\mathbb N$, $2-\alpha^k\le u_k\le2+\alpha^k$.
   b) Montrer que pour tout $n\in\mathbb N$, $2(n+1)-\dfrac{1-\alpha^{n+1}}{1-\alpha}\le S_n\le2(n+1)+\dfrac{1-\alpha^{n+1}}{1-\alpha}$.
   c) Calculer alors $\lim\limits_{n\to+\infty}\dfrac{S_n}{n}$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $u_{n+1}-2$ factorisé | preuve d'une égalité | calcul + factorisation par $(u_n-2)$ | $(1-e^{-u_n})(u_n-2)$ | ligne «calcul» |
| 1b | $0<u_n<2$ | récurrence | 1a pour $u_{n+1}<2$ ; $u_{n+1}>u_n$ pour $u_{n+1}>0$ | — | squelette de récurrence |
| 1c | monotonie, convergence | preuve | $u_{n+1}-u_n=(2-u_n)e^{-u_n}>0$ ; croissante majorée | croissante, convergente | choix |
| 2a | $0<1-e^{-u_n}<\alpha$ | inégalité | $0<u_n<2$, $e^{-x}$ décroissante | — | ligne «encadrement» |
| 2b | $\lvert u_{n+1}-2\rvert<\alpha\lvert u_n-2\rvert$ | inégalité | 1a + 2a, valeur absolue | — | ligne «encadrement» |
| 2c | $\lvert u_n-2\rvert\le\alpha^n$ | récurrence | 2b | — | squelette de récurrence |
| 2d | $\lim u_n$ | limite | $0<\alpha<1$, gendarmes | $2$ | valeur |
| 3a | $2-\alpha^k\le u_k\le2+\alpha^k$ | inégalité | traduire $\lvert u_k-2\rvert\le\alpha^k$ | — | choix |
| 3b | encadrement de $S_n$ | inégalité | somme des $n+1$ inégalités, somme géométrique | — | ligne «somme géométrique» |
| 3c | $\lim\frac{S_n}n$ | limite | diviser par $n$, gendarmes | $2$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
