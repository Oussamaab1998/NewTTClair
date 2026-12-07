# Bac Sciences expérimentales 2022 · session de contrôle · Exercice 4 (7 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_c_2022.pdf (3 pages). Exercice 4 : page 3/3. Pas d'annexe : le tableau de variation de g est donné dans l'énoncé.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_SE.md`, vérifié par `docs/exercises/4s/4s-analyse-b/check_bac_se.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.fonction-logarithme` ; autres : `4s-se.continuite-et-limites` (questions 1, 4c), `4s-se.derivabilite` (questions 2, 3), `4s-se.etude-de-fonctions` (questions 2c, 4b, 5), `4s-se.fonctions-reciproques` (question 6), `4s-se.primitives` (question 7b), `4s-se.integrales` (question 7).
- Figure dans l'énoncé (question 4) : tableau de variation de g, en mots : x va de 0 à $+\infty$ ; une double barre sous 0 ; g est croissante, de $-\infty$ (en 0) à $+\infty$ (en $+\infty$).

## Énoncé

On considère la fonction f définie sur $]0,+\infty[$ par $f(x)=x\ln x-\frac12\ln^2x$.

On désigne par $(\zeta)$ sa courbe représentative dans le plan muni d'un repère orthonormé $(O,\vec i,\vec j)$.

1. a) Montrer que $\lim\limits_{x\to0^+}f(x)=-\infty$. Interpréter le résultat.
   b) Montrer que $\lim\limits_{x\to+\infty}f(x)=+\infty$.
   c) Montrer que la courbe $(\zeta)$ admet, au voisinage de $(+\infty)$, une branche parabolique de direction $(O,\vec j)$
2. a) Montrer que pour tout $x\in\,]0,+\infty[$, $f'(x)=1+\frac{(x-1)\ln x}{x}$.
   b) Montrer que pour tout $x\in\,]0,+\infty[$, $(x-1)\ln x\ge0$.
   c) Dresser le tableau de variation de f.
3. Montrer que la tangente (T) à la courbe $(\zeta)$ au point d'abscisse 1 a pour équation $y=x-1$.
4. On pose pour tout $x\in\,]0,+\infty[$, $g(x)=f(x)-x+1$.
   On donne ci-contre le tableau de variation de g.
   a) Calculer $g(1)$ et en déduire le signe de $g(x)$ pour tout $x>0$.
   b) En déduire que le point $A(1,0)$ est un point d'inflexion de la courbe $(\zeta)$.
   c) Montrer que l'équation $g(x)=1$ admet dans $]0,+\infty[$ une unique solution $\alpha$ et que $\alpha\in\,]3{,}3\,;3{,}4[$.
5. Soit $\Delta$ la droite d'équation $y=x$.
   a) Montrer que la droite $\Delta$ coupe la courbe $(\zeta)$ uniquement au point d'abscisse $\alpha$.
   b) Tracer la tangente (T), la droite $\Delta$ et la courbe $(\zeta)$ dans $(O,\vec i,\vec j)$.
6. a) Montrer que f réalise une bijection de $]0,+\infty[$ sur $\mathbb{R}$.
   On note $f^{-1}$ la fonction réciproque de f, on désigne par $(\Gamma)$ sa courbe représentative dans le repère $(O,\vec i,\vec j)$.
   b) Tracer la courbe $(\Gamma)$.
7. Soit $\mathcal{A}$ l'aire de la partie du plan limitée par la courbe $(\Gamma)$ et les droites d'équations $y=1$, $y=e$ et $x=0$.
   a) Montrer que $\int_1^e x\ln x\,dx=\frac{e^2+1}{4}$.
   b) Montrer que la fonction u définie sur $]0,+\infty[$ par $u(x)=x\ln^2x-2x\ln x+2x$ est une primitive de la fonction $x\mapsto\ln^2x$.
   c) Montrer alors que $\mathcal{A}=\frac{e^2-2e+5}{4}$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $\lim_{0^+}f$, interprétation | montrer-que | $x\ln x\to0$, $\ln^2x\to+\infty$ | $-\infty$ ; asymptote $x=0$ | limite |
| 1b | $\lim_{+\infty}f$ | montrer-que | factoriser $\ln x\,(x-\frac12\ln x)$ | $+\infty$ | limite |
| 1c | branche parabolique | montrer-que | $\frac{f(x)}{x}=\ln x-\frac12\frac{\ln^2x}{x}\to+\infty$ | direction $(O,\vec j)$ | limite |
| 2a | $f'(x)$ | montrer-que | dérivée d'un produit, de $\ln^2$ | $1+\frac{(x-1)\ln x}{x}$ | calcul |
| 2b | signe de $(x-1)\ln x$ | montrer-que | même signe des deux facteurs | $\ge0$ | tableau de signes |
| 2c | tableau de variation | tableau | $f'\ge1>0$ | f croissante de $-\infty$ à $+\infty$ | tableau |
| 3 | tangente en 1 | montrer-que | $y=f'(1)(x-1)+f(1)$ | $y=x-1$ | calcul |
| 4a | $g(1)$, signe de g | valeur + signe | g croissante (tableau donné) | $g(1)=0$ ; $g<0$ sur $]0,1[$, $g>0$ sur $]1,+\infty[$ | signe |
| 4b | inflexion en A | montrer-que | la courbe traverse sa tangente | A(1,0) point d'inflexion | raisonnement |
| 4c | $g(x)=1$, encadrement | montrer-que | bijection de g, $g(3{,}3)<1<g(3{,}4)$ | $\alpha\approx3{,}39$ | encadrement |
| 5a | $\Delta\cap(\zeta)$ | montrer-que | $f(x)=x\iff g(x)=1$ | point $(\alpha,\alpha)$ | raisonnement |
| 5b | tracé | figure | T, $\Delta$, $(\zeta)$ | — | tracé |
| 6a | bijection | montrer-que | continue, strictement croissante, limites | sur $\mathbb{R}$ | raisonnement |
| 6b | tracé de $(\Gamma)$ | figure | symétrie par rapport à $\Delta$ | — | tracé |
| 7a | $\int_1^ex\ln x\,dx$ | montrer-que | intégration par parties | $\frac{e^2+1}{4}$ | calcul |
| 7b | primitive de $\ln^2$ | montrer-que | dériver u | $u'=\ln^2$ | calcul |
| 7c | aire $\mathcal{A}$ | montrer-que | symétrie : $\int_1^ef(x)\,dx$ | $\frac{e^2-2e+5}{4}\approx1{,}74$ u.a. | calcul |

Relu contre le PDF le 2026-12-07 : aucune différence.
