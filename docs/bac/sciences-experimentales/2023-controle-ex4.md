# Bac Sciences expérimentales 2023 · session de contrôle · Exercice 4 (7 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_c_2023.pdf (5 pages ; les pages 4/5 et 5/5 sont à rendre avec la copie). Exercice 4 : page 3/5. Pas d'annexe pour cet exercice (les Figures 1 et 2 des pages 4/5 et 5/5 servent à d'autres exercices).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-a/BAC_SE.md`, vérifié par `check_bac_se.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.etude-de-fonctions` ; autres : `4s-se.fonction-logarithme`, `4s-se.continuite-et-limites` (questions I/1, I/2c), `4s-se.derivabilite` (question I/2a), `4s-se.integrales` (question I/4), `4s-se.suites-reelles` (partie II).

## Énoncé

On considère la fonction f définie sur $]-2,+\infty[$ par $f(x)=x-\ln(x+2)$.

On désigne par $(C_f)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$ du plan.

I) 1. a) Calculer $\lim\limits_{x\to-2^+}f(x)$. Interpréter le résultat.
      b) Montrer que $\lim\limits_{x\to+\infty}f(x)=+\infty$ puis calculer $\lim\limits_{x\to+\infty}\frac{f(x)}{x}$.
      c) Montrer que la droite $\Delta:y=x$ est une direction asymptotique à la courbe $(C_f)$ au voisinage de $+\infty$.
   2. a) Montrer que pour tout réel $x>-2$, $f'(x)=\frac{x+1}{x+2}$.
      b) Dresser le tableau de variation de f.
      c) Montrer que l'équation $f(x)=0$ admet dans l'intervalle $]-2,+\infty[$ exactement deux solutions $\alpha$ et $\beta$ telles que $\alpha<-1$ et $1.1<\beta<1.2$.
   3. a) Etudier la position relative de $(C_f)$ et $\Delta$.
      b) Tracer la courbe $(C_f)$.
   4. Soit $\mathcal{A}$ l'aire (en u.a) de la partie du plan limitée par la courbe $(C_f)$, la droite $\Delta$ et les droites d'équations $x=-1$ et $x=\beta$.
   Montrer que $\mathcal{A}=\beta^2+\beta-1$.

II) Soit la suite $(u_n)$ telle que $\begin{cases}u_0=0,\\u_{n+1}=f(u_n),\ \text{pour tout } n\in\mathbb{N}.\end{cases}$
   1. a) Montrer par récurrence que pour tout $n\in\mathbb{N}$, $u_n\ge-1$.
      b) Montrer que la suite $(u_n)$ est décroissante.
      c) En déduire que la suite $(u_n)$ est convergente et calculer sa limite.
   2. On considère la suite $(v_n)$ définie sur $\mathbb{N}$ par $v_n=(2+u_0)\times(2+u_1)\times\ldots\times(2+u_n)$.
      a) Justifier que pour tout $k\in\mathbb{N}$, $\ln(2+u_k)=u_k-u_{k+1}$.
      b) Montrer que pour tout $n\in\mathbb{N}$, $\ln(v_n)=-u_{n+1}$.
      c) En déduire $\lim\limits_{n\to+\infty}v_n$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I1a | $\lim_{-2^+}f$, interprétation | valeur | $\ln(x+2)\to-\infty$ | $+\infty$ ; asymptote $x=-2$ | limite |
| I1b | $\lim_{+\infty}f$, $\frac{f(x)}{x}$ | montrer-que + valeur | $\frac{\ln(x+2)}{x}\to0$ | $+\infty$ ; $1$ | limite |
| I1c | direction asymptotique | montrer-que | $f(x)-x=-\ln(x+2)\to-\infty$ | branche parabolique de direction $\Delta$ | limite |
| I2a | $f'(x)$ | montrer-que | $1-\frac1{x+2}$ | $\frac{x+1}{x+2}$ | calcul |
| I2b | tableau | tableau | signe de $x+1$ | décroissante puis croissante, minimum $f(-1)=-1$ | tableau |
| I2c | deux zéros | montrer-que | bijection sur chaque intervalle ; $f(1.1)<0<f(1.2)$ | $\alpha\approx-1{,}84$, $\beta\approx1{,}15$ | encadrement |
| I3a | position $(C_f)$, $\Delta$ | signe | signe de $-\ln(x+2)$ | au-dessus sur $]-2,-1[$, en dessous sur $]-1,+\infty[$, point commun $(-1,-1)$ | signe |
| I3b | tracer $(C_f)$ | figure | — | — | tracé |
| I4 | aire | montrer-que | $\int_{-1}^{\beta}\ln(x+2)\,dx$ ; $\ln(\beta+2)=\beta$ | $\beta^2+\beta-1\approx1{,}46$ | calcul |
| II1a | $u_n\ge-1$ | récurrence | minimum de f égal à $-1$ | — | récurrence |
| II1b | décroissante | montrer-que | $u_{n+1}-u_n=-\ln(u_n+2)\le0$ | — | signe |
| II1c | limite | valeur | décroissante minorée ; $f(\ell)=\ell$ | $-1$ | limite |
| II2a | $\ln(2+u_k)$ | justification | définition de la suite | $u_k-u_{k+1}$ | calcul |
| II2b | $\ln v_n$ | montrer-que | somme télescopique | $-u_{n+1}$ | calcul |
| II2c | $\lim v_n$ | valeur | $v_n=e^{-u_{n+1}}$ | $e$ | limite |

Relu contre le PDF le 2026-12-07 : aucune différence.
