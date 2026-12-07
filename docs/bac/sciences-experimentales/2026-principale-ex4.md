# Bac Sciences expérimentales 2026 · session principale · Exercice 4 (7.5 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_p_2026.pdf (4 pages ; la page 4/4 est à rendre avec la copie). Exercice 4 : page 3/4. Pas d'annexe pour cet exercice (la figure de la page 4/4 sert à un autre exercice ; les courbes se tracent « sur votre copie »).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-a/BAC_SE.md`, vérifié par `check_bac_se.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.fonctions-reciproques` ; autres : `4s-se.fonction-exponentielle`, `4s-se.continuite-et-limites` (questions A/1, A/3b), `4s-se.etude-de-fonctions` (questions A/2, A/3c), `4s-se.integrales` (question A/4), `4s-se.suites-reelles` (partie B).
- Figure dans l'énoncé (question A/3c) : tableau de signe de $f(x)-x$ pour $x>0$, en mots : double barre en 0 ; signe − sur $]0,1[$ ; 0 en 1 ; signe + sur $]1,+\infty[$.

## Énoncé

A/ Soit f la fonction définie sur $]0,+\infty[$ par $f(x)=x-\frac1x+e^{x-1}$.

On désigne par $(\zeta_f)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1) a) Calculer $\lim\limits_{x\to0^+}f(x)$. Interpréter graphiquement.
   b) Calculer $\lim\limits_{x\to+\infty}f(x)$ et montrer que $\lim\limits_{x\to+\infty}\frac{f(x)}{x}=+\infty$. Interpréter graphiquement.
2) a) Montrer que f est strictement croissante sur $]0,+\infty[$.
   b) Dresser le tableau de variation de f.
3) a) Montrer que f admet une fonction réciproque $f^{-1}$ définie sur $\mathbb{R}$.
   On note $(\Gamma)$ la courbe représentative de $f^{-1}$ dans le même repère $(O,\vec i,\vec j)$.
   b) Justifier que l'équation $f(x)=0$ admet dans $]0,+\infty[$ une unique solution $\alpha$.
   Vérifier que $0.6<\alpha<0.7$.
   c) On donne ci-contre, le tableau de signe de l'expression $f(x)-x$, $x>0$.
   Donner la position relative de la courbe $(\zeta_f)$ et la droite $\Delta$ d'équation $y=x$.
   d) Tracer, **sur votre copie**, les courbes $(\zeta_f)$ et $(\Gamma)$ dans le repère $(O,\vec i,\vec j)$.
4) a) Soit $\mathcal{A}$ l'aire (en u.a) de la partie du plan limitée par la courbe $(\zeta_f)$, l'axe des abscisses et les droites d'équations $x=\alpha$ et $x=1$.
   Montrer que $\mathcal{A}=\frac32-\frac{\alpha^2}{2}+\ln\alpha-e^{\alpha-1}$.
   b) En déduire, à l'aide de $\alpha$, la valeur de l'intégrale $\int_0^1f^{-1}(x)\,dx$.

B/ Soit g la fonction définie sur l'intervalle $\left[\frac12,1\right]$ par $g(x)=x-\frac16f(x)$.

1) a) Montrer que pour tout $x\in\left[\frac12,1\right]$, $\frac1{x^2}+e^{x-1}\le5$.
   b) Déduire que la fonction g est croissante sur l'intervalle $\left[\frac12,1\right]$.
2) Soit u la suite définie par $\begin{cases}u_0=1\\u_{n+1}=g(u_n),\ \text{pour tout entier naturel } n.\end{cases}$
   a) Montrer par récurrence que pour tout entier naturel n, $\alpha\le u_n\le1$.
   b) Montrer que la suite u est décroissante.
   c) Déduire que la suite u est convergente et déterminer sa limite.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1a | $\lim_{0^+}f$, interprétation | valeur | $-\frac1x\to-\infty$ | $-\infty$ ; asymptote $x=0$ | limite |
| A1b | $\lim_{+\infty}f$, $\frac{f(x)}{x}$ | valeur + montrer-que | $\frac{e^{x-1}}{x}\to+\infty$ | $+\infty$ ; branche parabolique de direction $(O,\vec j)$ | limite |
| A2a | f strictement croissante | montrer-que | $f'(x)=1+\frac1{x^2}+e^{x-1}>0$ | — | calcul |
| A2b | tableau | tableau | — | de $-\infty$ à $+\infty$ | tableau |
| A3a | réciproque sur $\mathbb{R}$ | montrer-que | continue, strictement croissante, $f(]0,+\infty[)=\mathbb{R}$ | — | raisonnement |
| A3b | $f(x)=0$, encadrement | montrer-que | bijection ; $f(0.6)<0<f(0.7)$ | $\alpha\approx0{,}697$ | encadrement |
| A3c | position $(\zeta_f)$, $\Delta$ | lecture de tableau | signe de $f(x)-x$ | en dessous sur $]0,1[$, au-dessus sur $]1,+\infty[$, point commun $(1,1)$ | signe |
| A3d | tracer $(\zeta_f)$ et $(\Gamma)$ | figure | symétrie par rapport à $\Delta$ | — | tracé |
| A4a | aire | montrer-que | $f\ge0$ sur $[\alpha,1]$ ; primitive $\frac{x^2}{2}-\ln x+e^{x-1}$ | $\frac32-\frac{\alpha^2}2+\ln\alpha-e^{\alpha-1}\approx0{,}16$ | calcul |
| A4b | $\int_0^1f^{-1}$ | valeur | carré unité moins l'aire symétrique | $1-\mathcal{A}=-\frac12+\frac{\alpha^2}{2}-\ln\alpha+e^{\alpha-1}$ | calcul |
| B1a | inégalité | montrer-que | $\frac1{x^2}\le4$, $e^{x-1}\le1$ | — | inégalité |
| B1b | g croissante | montrer-que | $g'(x)=\frac16\left(5-\frac1{x^2}-e^{x-1}\right)\ge0$ | — | calcul |
| B2a | $\alpha\le u_n\le1$ | récurrence | g croissante, $g(\alpha)=\alpha$, $g(1)=\frac56$ | — | récurrence |
| B2b | u décroissante | montrer-que | $u_{n+1}-u_n=-\frac16f(u_n)\le0$ | — | signe |
| B2c | limite | valeur | décroissante minorée ; $g(\ell)=\ell\iff f(\ell)=0$ | $\alpha$ | limite |

Relu contre le PDF le 2026-12-07 : aucune différence.
