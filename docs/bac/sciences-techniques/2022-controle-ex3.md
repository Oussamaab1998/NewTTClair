# Bac Sciences techniques 2022 · session de contrôle · Exercice 3 (4 points)

- Source : https://www.sigmaths.net/sujetsbac/t_c_2022.pdf (5 pages ; les pages 4/5 et 5/5 sont à rendre avec la copie). Exercice 3 : page 2.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_ST.md`, vérifié par `check_bac_st.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.suites-reelles`.

## Énoncé

On considère la suite $(u_n)$ définie sur $\mathbb N$ par $\begin{cases} u_0=\dfrac32 \\[2mm] u_{n+1}=\dfrac{\sqrt{3u_n^2+4}}{2}, \text{ pour tout } n\in\mathbb N. \end{cases}$

1) a) Montrer par récurrence que pour tout $n\in\mathbb N$, $0<u_n<2$.
   b) Montrer que pour tout $n\in\mathbb N$, $u_{n+1}^2-u_n^2=\dfrac{4-u_n^2}{4}$.
   c) En déduire que la suite $(u_n)$ est convergente et calculer $\lim\limits_{n\to+\infty}u_n$.
2) Soit $(v_n)$ la suite définie sur $\mathbb N$ par $v_n=u_n^2-4$.
   a) Montrer que $(v_n)$ est une suite géométrique de raison $\dfrac34$.
   b) Exprimer $v_n$ en fonction de $n$.
   c) En déduire que pour tout $n\in\mathbb N$, $u_n=\sqrt{4-\dfrac74\times\left(\dfrac34\right)^n}$.
3) Pour tout $n\in\mathbb N$, on pose $S_n=\displaystyle\sum_{k=0}^{n}u_k^2$.
   Montrer que pour tout $n\in\mathbb N$, $S_n=-7\times\left(1-\left(\dfrac34\right)^{n+1}\right)+4(n+1)$, puis calculer $\lim\limits_{n\to+\infty}\dfrac{S_n}{n}$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $0<u_n<2$ | démonstration | récurrence : encadrer $3u_n^2+4$ puis la racine | $1<u_{n+1}<2$ | preuve par récurrence |
| 1b | $u_{n+1}^2-u_n^2$ | égalité | calcul algébrique | $\frac{4-u_n^2}{4}$ | ligne de calcul |
| 1c | convergence et limite | démonstration + valeur | croissante et majorée ; point fixe $\ell=\frac{\sqrt{3\ell^2+4}}2$ | $\lim u_n=2$ | choix + valeur |
| 2a | $(v_n)$ géométrique | démonstration | $v_{n+1}=\frac34 v_n$ | raison $\frac34$, $v_0=-\frac74$ | ligne de calcul |
| 2b | $v_n$ en fonction de $n$ | expression | terme général géométrique | $v_n=-\frac74\left(\frac34\right)^n$ | expression |
| 2c | $u_n$ en fonction de $n$ | expression | $u_n^2=v_n+4$, $u_n>0$ | $u_n=\sqrt{4-\frac74(\frac34)^n}$ | ligne de calcul |
| 3 | $S_n$ et $\lim\frac{S_n}{n}$ | égalité + limite | $u_k^2=4+v_k$, somme géométrique | $\lim\frac{S_n}n=4$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
