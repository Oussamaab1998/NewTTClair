# Bac Sciences expérimentales 2022 · session principale · Exercice 4 (7 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_p_2022.pdf (4 pages ; la page 4/4 est à rendre avec la copie). Exercice 4 : page 3/4 ; annexe : page 4/4 (Figure 2 ; la Figure 1 sert à un autre exercice).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-a/BAC_SE.md`, vérifié par `check_bac_se.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.derivabilite` ; autres : `4s-se.fonction-logarithme`, `4s-se.fonction-exponentielle`, `4s-se.continuite-et-limites` (questions B1, B2, B4a), `4s-se.etude-de-fonctions` (questions B3, B5), `4s-se.integrales` (question B6).
- Figure dans l'énoncé (question 4) : tableau de variation de h, en mots : x va de $-\infty$ à 0 puis à $+\infty$ ; h croît de $-\infty$ à 1 (en 0), puis décroît de 1 à $-\infty$.
- Figure 2 (annexe), en mots : repère orthonormé $(O,\vec i,\vec j)$ sans graduations écrites autres que les vecteurs unités. Sont tracées la droite $\Delta$ (y = −x, descendant de haut à gauche), la tangente $T_A$ (plus pentue que $\Delta$, qu'elle coupe en haut à gauche) et la tangente $T_B$ (montante, de pente environ 0,5) ; les réels α (vers −1,8) et β (vers 1,15) sont marqués par des points sur l'axe des abscisses.

## Énoncé

A) 1. Donner le sens de variation de la fonction u définie sur $\mathbb{R}$ par $u(x)=1+xe^x$.
   2. En déduire que pour tout réel x, $1+xe^x>0$.

B) On considère la fonction f définie sur $\mathbb{R}$ par $f(x)=-x+\ln(1+xe^x)$ et on désigne par $(\zeta)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.
   1. a) Montrer que $\lim\limits_{x\to-\infty}f(x)=+\infty$.
      b) Montrer que la droite $\Delta:y=-x$ est une asymptote à la courbe $(\zeta)$ au voisinage de $(-\infty)$.
      c) Etudier la position relative de la courbe $(\zeta)$ et la droite $\Delta$.
   2. a) Montrer que pour tout réel x, $f(x)=\ln(x+e^{-x})$.
      b) Calculer $\lim\limits_{x\to+\infty}f(x)$ et montrer que $\lim\limits_{x\to+\infty}\frac{f(x)}{x}=0$. Interpréter les résultats.
   3. a) Montrer que pour tout réel x, $f'(x)=\frac{e^x-1}{1+xe^x}$.
      b) Dresser le tableau de variation de f.
   4. On donne ci-contre le tableau de variation de la fonction h définie sur $\mathbb{R}$ par $h(x)=x+2-e^x$.
      a) Montrer que l'équation $h(x)=0$ admet exactement deux solutions $\alpha<\beta$.
      b) On note $f''$ la dérivée seconde de f.
      Montrer que pour tout réel x, $f''(x)=\frac{h(x)e^x}{(1+xe^x)^2}$.
      c) En déduire que les points $A(\alpha,f(\alpha))$ et $B(\beta,f(\beta))$ sont deux points d'inflexion de la courbe $(\zeta)$ représentative de f.
   5. Dans la **figure 2** de l'annexe, on a tracé les tangentes $(T_A)$ et $(T_B)$ à la courbe $(\zeta)$ respectivement aux points A et B et la droite $\Delta$.
      On a placé sur l'axe des abscisses les réels $\alpha$ et $\beta$.
      a) Placer les points A et B dans la **figure 2**.
      b) Tracer la courbe $(\zeta)$ dans le repère $(O,\vec i,\vec j)$.
   6. Pour tout réel $\lambda>1$, on désigne par $\mathcal{A}_\lambda$ l'aire de la partie du plan limitée par la courbe $(\zeta)$, l'axe des abscisses et les droites d'équations respectives $x=1$ et $x=\lambda$.
      a) Montrer que pour tout $x\in[1,+\infty[$, $\ln x\le f(x)\le\ln x+\ln(1+e^{-1})$.
      b) Déterminer $\lim\limits_{\lambda\to+\infty}\mathcal{A}_\lambda$ et $\lim\limits_{\lambda\to+\infty}\frac{\mathcal{A}_\lambda}{\lambda\ln\lambda}$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1 | variations de u | tableau | $u'(x)=(1+x)e^x$ | décroissante sur $]-\infty,-1]$, croissante sur $[-1,+\infty[$ | signe |
| A2 | $1+xe^x>0$ | montrer-que | minimum $u(-1)=1-\frac1e>0$ | — | raisonnement |
| B1a | $\lim_{-\infty}f$ | montrer-que | $xe^x\to0$ | $+\infty$ | limite |
| B1b | asymptote $y=-x$ | montrer-que | $f(x)+x=\ln(1+xe^x)\to0$ | — | limite |
| B1c | position | signe | $\ln(1+xe^x)>0\iff xe^x>0\iff x>0$ | au-dessus pour $x>0$, en dessous pour $x<0$, point commun O | signe |
| B2a | autre écriture | montrer-que | $-x=\ln e^{-x}$ | $\ln(x+e^{-x})$ | calcul |
| B2b | limites en $+\infty$ | valeur + montrer-que | $\ln(x+e^{-x})=\ln x+\ln(1+\frac{e^{-x}}{x})$ | $+\infty$ ; $0$ ; branche parabolique de direction $(O,\vec i)$ | limite |
| B3a | $f'(x)$ | montrer-que | dérivée de $\ln u$ | $\frac{e^x-1}{1+xe^x}$ | calcul |
| B3b | tableau | tableau | signe de $e^x-1$ | décroissante puis croissante, minimum $f(0)=0$ | tableau |
| B4a | deux solutions de $h=0$ | montrer-que | bijection sur chaque intervalle, $h(0)=1>0$ | $\alpha\approx-1{,}84$, $\beta\approx1{,}15$ | raisonnement |
| B4b | $f''(x)$ | montrer-que | dérivée d'un quotient | $\frac{h(x)e^x}{(1+xe^x)^2}$ | calcul |
| B4c | deux inflexions | montrer-que | $f''$ s'annule en changeant de signe | A et B | raisonnement |
| B5a | placer A et B | figure | A sur $(T_A)$ à l'abscisse $\alpha$, B sur $(T_B)$ à l'abscisse $\beta$ | — | tracé |
| B5b | tracer $(\zeta)$ | figure | — | — | tracé |
| B6a | encadrement | montrer-que | $e^{-x}\le e^{-1}\le xe^{-1}$ pour $x\ge1$ | — | inégalité |
| B6b | limites de l'aire | valeurs | intégrer l'encadrement ; $\int_1^\lambda\ln x\,dx=\lambda\ln\lambda-\lambda+1$ | $+\infty$ ; $1$ | limite |

Relu contre le PDF le 2026-12-07 : aucune différence.
