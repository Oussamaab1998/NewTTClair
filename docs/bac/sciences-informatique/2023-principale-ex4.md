# Bac Sciences de l'informatique 2023 · session principale · Exercice 4 (6 points)

- Source : https://www.sigmaths.net/sujetsbac/info_p_2023.pdf (4 pages ; la page 4/4 est une annexe à rendre avec la copie). Exercice 4 : page 3 ; annexe (figure 2) : page 4/4.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_SI.md`, vérifié par `check_bac_si.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-si.fonction-exponentielle` ; autres : `4s-si.integrales`, `4s-si.derivation-primitives`. Une figure (annexe : repère vide à compléter).

## Énoncé

1) Soit la fonction $g$ définie sur $\mathbb{R}$ par $g(x)=e^{2x}-2x$.
   a) Etudier le sens de variation de la fonction $g$ sur $\mathbb{R}$.
   b) Déduire que pour tout $x\in\mathbb{R}$, $g(x)>0$.
2) Soit la fonction $f$ définie sur $\mathbb{R}$ par $f(x)=\dfrac12e^{2x}-x^2+\dfrac12$ et $(C)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.
   a) Déterminer $\lim\limits_{x\to-\infty}f(x)$ et $\lim\limits_{x\to-\infty}\dfrac{f(x)}{x}$. Interpréter graphiquement les résultats obtenus.
   b) Vérifier que pour tout $x\in\mathbb{R}^*$, $f(x)=x^2\left[\dfrac12\left(\dfrac{e^x}{x}\right)^2-1\right]+\dfrac12$.
   c) Calculer $\lim\limits_{x\to+\infty}f(x)$ et montrer que $\lim\limits_{x\to+\infty}\dfrac{f(x)}{x}=+\infty$. Interpréter graphiquement les résultats obtenus.
3) a) Justifier que $f$ est dérivable sur $\mathbb{R}$ et vérifier que pour tout $x\in\mathbb{R}$, $f'(x)=g(x)$.
   b) Dresser le tableau de variation de la fonction $f$.
   c) Montrer que la courbe $(C)$ coupe l'axe des abscisses en un unique point d'abscisse $\alpha$ et que $-0{,}8<\alpha<-0{,}7$.
4) a) Montrer que le point $I(0,1)$ est un point d'inflexion pour la courbe $(C)$.
   b) Montrer qu'une équation de la tangente $T$ à $(C)$ au point $I$ est $y=x+1$.
5) Dans la **figure 2** de l'annexe ci-jointe, tracer la tangente $T$ et la courbe $(C)$.
6) Soit $\mathcal{A}$ l'aire, en unité d'aire, de la partie du plan limitée par la courbe $(C)$, l'axe des abscisses et les droites d'équations $x=0$ et $x=1$.

   Calculer $\mathcal{A}$.

> Annexe (page 4/4, « Annexe à rendre avec la copie ») : la figure 2 est un repère orthonormé $(O,\vec i,\vec j)$ vide, sans quadrillage, axe des abscisses gradué de $-3$ à $3$, axe des ordonnées de $-3$ à $4$. Aucune courbe ni aucun point n'est donné : $T$ et $(C)$ sont à tracer par l'élève. (La figure 1 de la même page sert à un autre exercice.)

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | variations de $g$ | tableau | $g'(x)=2e^{2x}-2=2(e^{2x}-1)$, signe | décroissante sur $]-\infty,0]$, croissante sur $[0,+\infty[$ | tableau de variation |
| 1b | $g(x)>0$ | déduction | minimum $g(0)=1>0$ | — | choix |
| 2a | $\lim_{-\infty}f$, $\lim_{-\infty}\frac{f(x)}x$, interprétation | limites + phrase | $e^{2x}\to0$ ; $\frac{f(x)}x=\frac{e^{2x}}{2x}-x+\frac1{2x}$ | $-\infty$, $+\infty$ : branche parabolique de direction $(O,\vec j)$ | valeur + choix |
| 2b | forme factorisée | vérification | développer | — | ligne |
| 2c | $\lim_{+\infty}f$, $\lim_{+\infty}\frac{f(x)}x$, interprétation | limites + phrase | $\frac{e^x}{x}\to+\infty$ | $+\infty$, $+\infty$ : branche parabolique de direction $(O,\vec j)$ | valeur + choix |
| 3a | $f'=g$ | montrer-que | dérivée de $e^{2x}$ | — | ligne dérivée |
| 3b | tableau de variation de $f$ | tableau | $f'=g>0$ | strictement croissante de $-\infty$ à $+\infty$ | tableau de variation |
| 3c | unique $\alpha$, $-0{,}8<\alpha<-0{,}7$ | montrer-que | bijection (TVI) ; $f(-0{,}8)\approx-0{,}039$, $f(-0{,}7)\approx0{,}133$ | — | ligne encadrement |
| 4a | $I(0,1)$ point d'inflexion | montrer-que | $f''=g'$ s'annule en 0 en changeant de signe | — | ligne |
| 4b | $T:y=x+1$ | montrer-que | $y=f'(0)x+f(0)$ | $y=x+1$ | ligne tangente |
| 5 | tracer $T$ et $(C)$ | tracé | variations, $I$, $\alpha$, branches | — | tracé (plus tard) |
| 6 | aire $\mathcal A$ | valeur | $f>0$ sur $[0,1]$, primitive | $\mathcal A=\frac{e^2}4-\frac1{12}\approx1{,}764$ u.a. | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
