# Bac Sciences techniques 2025 · session de contrôle · Exercice 4 (6 points)

- Source : https://www.sigmaths.net/sujetsbac/t_c_2025.pdf (4 pages ; la page 4/4 est à compléter et à rendre avec la copie). Exercice 4 : page 3 (pas d'annexe pour cet exercice : le tracé se fait sur la copie).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_ST.md`, vérifié par `check_bac_st.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.fonction-exponentielle` ; autres : `4s-st.etude-de-fonctions` (questions 1 à 4), `4s-st.integrales` (question 5, aire), `4s-st.suites-reelles` (question 6).

## Énoncé

Soit $f$ la fonction définie sur $\mathbb R$ par : $f(x)=e^{2x}-e^x-x$. On désigne par $(C_f)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1) a) Calculer $\lim\limits_{x\to-\infty}f(x)$.
   b) Montrer que la droite $\Delta : y=-x$ est une asymptote à $(C_f)$ au voisinage de $(-\infty)$.
   c) Etudier la position relative de la courbe $(C_f)$ et la droite $\Delta$.
2) Montrer que $\lim\limits_{x\to+\infty}f(x)=+\infty$ et que $\lim\limits_{x\to+\infty}\dfrac{f(x)}{x}=+\infty$. Interpréter graphiquement les résultats.
3) a) Montrer que pour tout $x\in\mathbb R$, on a : $f'(x)=(e^x-1)(2e^x+1)$.
   b) Dresser le tableau de variation de $f$.
   c) En déduire que pour tout $x\in\mathbb R$, $f(x)\ge0$.
4) Tracer, sur votre copie, la droite $\Delta$ et la courbe $(C_f)$ dans le même repère $(O,\vec i,\vec j)$.
5) Pour $\lambda$ un réel strictement négatif, on désigne par $A_\lambda$ l'aire de la partie du plan limitée par la courbe $(C_f)$, la droite $\Delta$ et les droites d'équations $x=\lambda$ et $x=0$.
   a) Montrer que $A_\lambda=\dfrac12\left(e^\lambda-1\right)^2$.
   b) Calculer $\lim\limits_{\lambda\to-\infty}A_\lambda$.
6) Pour $\alpha$ un réel strictement positif, on désigne par $(u_n)$ la suite définie sur $\mathbb N$ par :
   $\begin{cases} u_0=\alpha \\ u_{n+1}=u_n+f(u_n),\ n\in\mathbb N. \end{cases}$
   a) Montrer que la suite $(u_n)$ est croissante.
   b) Montrer que pour tout $n\in\mathbb N$, on a $u_{n+1}\ge u_n+f(\alpha)$.
   c) Montrer par récurrence que pour tout $n\in\mathbb N$, on a $u_n\ge\alpha+nf(\alpha)$.
   d) Déterminer alors $\lim\limits_{n\to+\infty}u_n$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $\lim_{-\infty}f$ | limite | $e^{2x}\to0$, $e^x\to0$, $-x\to+\infty$ | $+\infty$ | ligne « lim » |
| 1b | asymptote $y=-x$ en $-\infty$ | démonstration | $f(x)-(-x)=e^{2x}-e^x\to0$ | — | ligne « lim » |
| 1c | position $(C_f)$ / $\Delta$ | position | $f(x)+x=e^x(e^x-1)$, signe de $e^x-1$ | dessous sur $]-\infty,0[$, coupe en $O$, dessus sur $]0,+\infty[$ | choix |
| 2 | limites en $+\infty$ et interprétation | limites + phrase | factoriser $e^{2x}$ ; $\frac{e^x}x\to+\infty$ | branche parabolique de direction $(O,\vec j)$ | ligne « lim » + choix |
| 3a | $f'(x)=(e^x-1)(2e^x+1)$ | égalité | dériver puis développer | $2e^{2x}-e^x-1$ | ligne de calcul |
| 3b | tableau de variation | tableau | signe de $e^x-1$ | décroissante sur $]-\infty,0]$, croissante sur $[0,+\infty[$, $f(0)=0$ | tableau de variation |
| 3c | $f(x)\ge0$ | démonstration | minimum $f(0)=0$ | — | preuve |
| 4 | tracer $\Delta$ et $(C_f)$ | construction | asymptote, tangente horizontale en $O$ | — | tracé |
| 5a | $A_\lambda=\frac12(e^\lambda-1)^2$ | calcul d'aire | $\int_\lambda^0(e^x-e^{2x})\,dx$ | — | ligne intégrale |
| 5b | $\lim_{\lambda\to-\infty}A_\lambda$ | limite | $e^\lambda\to0$ | $\frac12$ | valeur |
| 6a | $(u_n)$ croissante | démonstration | $u_{n+1}-u_n=f(u_n)\ge0$ | — | preuve |
| 6b | $u_{n+1}\ge u_n+f(\alpha)$ | démonstration | $u_n\ge\alpha>0$ et $f$ croissante sur $[0,+\infty[$ | — | preuve |
| 6c | $u_n\ge\alpha+nf(\alpha)$ | démonstration | récurrence | — | preuve par récurrence |
| 6d | $\lim u_n$ | limite | $f(\alpha)>0$, comparaison | $+\infty$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
