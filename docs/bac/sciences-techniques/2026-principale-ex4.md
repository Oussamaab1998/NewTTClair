# Bac Sciences techniques 2026 · session principale · Exercice 4 (6,5 points)

- Source : https://www.sigmaths.net/sujetsbac/t_p_2026.pdf (6 pages ; les pages 5/6 et 6/6 sont à compléter et à rendre avec la copie). Exercice 4 : pages 3 et 4 ; figure 2 de l'annexe, page 6.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-a/BAC_ST.md`, vérifié par `check_bac_st.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false). Fautes de frappe du sujet gardées : « Tracer la Tangente au point I » (majuscule) et « Par intégration par partie ».
- Chapitre principal : `4s-st.fonction-logarithme` ; autres : `4s-st.continuite-et-limites` (1, 2), `4s-st.derivabilite` (3, 6 a), `4s-st.etude-de-fonctions` (4 à 7), `4s-st.integrales` (8).
- Figure 2 de l'annexe (en mots) : repère orthonormé $(O,\vec i,\vec j)$, abscisses de $-1$ à $4$, ordonnées de $-1$ à $4$ ; la droite $T$ (d'équation $y=x$, passant par $O$) est tracée ; le point $I$ est placé (vers $(0{,}37 ; 0{,}74)$). Aucune courbe n'est tracée.

## Énoncé

Soit f la fonction définie sur $[0,+\infty[$ par : $\begin{cases} f(x)=x+x\ln^2x & \text{si } x>0\\ f(0)=0\end{cases}$

On désigne par $(C_f)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1) Calculer $\lim\limits_{x\to+\infty} f(x)$ et $\lim\limits_{x\to+\infty} \dfrac{f(x)}{x}$. Interpréter graphiquement les résultats.
2) a) Vérifier que pour tout réel $x>0$, $f(x)=x+\left(\sqrt x\ln x\right)^2$.
   b) En déduire que f est continue à droite en $0$.
3) Etudier la dérivabilité de f à droite en $0$. Interpréter graphiquement le résultat.
4) a) Montrer que pour tout réel $x>0$, $f'(x)=\left(1+\ln x\right)^2$.
   b) Dresser le tableau de variation de f.
5) Montrer que $I\left(\frac1e,\frac2e\right)$ est un point d'inflexion de la courbe $(C_f)$.
6) a) Montrer que $y=x$ est une équation de la tangente T à $(C_f)$ au point $A\left(1,f(1)\right)$.
   b) Etudier la position de T et $(C_f)$.
7) Dans la **figure 2** de l'annexe, on a placé le point I et on a tracé la tangente T.
   Tracer la Tangente au point I et la courbe $(C_f)$.
8) Soit $\lambda$ un réel vérifiant $0<\lambda<1$.
   On désigne par $A(\lambda)$ l'aire de la partie du plan limitée par $(C_f)$, l'axe des abscisses et les droites d'équations $x=\lambda$ et $x=1$. On pose $J=\int_\lambda^1 2x\ln x\,dx$.
   a) Vérifier que pour tout réel x strictement positif, $2f(x)=xf'(x)+f(x)-2x\ln x$.
   b) En déduire que $2A(\lambda)=f(1)-\lambda f(\lambda)-J$.
   c) Par intégration par partie, Montrer que $J=\int_\lambda^1 2x\ln x\,dx=\frac12\lambda^2-\lambda^2\ln(\lambda)-\frac12$
   d) Déterminer alors $\lim\limits_{\lambda\to0^+} A(\lambda)$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $\lim_{+\infty} f$, $\lim_{+\infty}\frac{f(x)}{x}$, interprétation | limites + interprétation | somme ; $\frac{f(x)}{x}=1+\ln^2x$ | $+\infty$ ; $+\infty$ ; branche parabolique de direction $(O,\vec j)$ | valeur |
| 2a | $f(x)=x+(\sqrt x\ln x)^2$ | vérifier | $(\sqrt x)^2=x$ | identité | calcul |
| 2b | continuité à droite en 0 | montrer-que | $\lim_{0^+}\sqrt x\ln x=0$ | $\lim_{0^+}f=0=f(0)$ | raisonnement |
| 3 | dérivabilité à droite en 0, interprétation | limite du taux | $\frac{f(x)}{x}=1+\ln^2x\to+\infty$ | non dérivable ; demi-tangente verticale en $O$ | valeur |
| 4a | $f'(x)$ | montrer-que | dérivée d'un produit ; identité remarquable | $(1+\ln x)^2$ | calcul |
| 4b | tableau de variation | tableau | $f'\ge0$, nulle seulement en $\frac1e$ | strictement croissante de $0$ à $+\infty$, $f(\frac1e)=\frac2e$ | tableau |
| 5 | $I(\frac1e,\frac2e)$ point d'inflexion | montrer-que | $f''(x)=\frac{2(1+\ln x)}{x}$ change de signe en $\frac1e$ | inflexion en $I$ | tableau de signe |
| 6a | tangente en $A(1,f(1))$ | montrer-que | $y=f'(1)(x-1)+f(1)$ | $y=x$ | calcul |
| 6b | position de $T$ et $(C_f)$ | signe | $f(x)-x=x\ln^2x\ge0$ | $(C_f)$ au-dessus de $T$ ; points communs $O$ et $A$ | tableau de signe |
| 7 | tangente en $I$ et $(C_f)$ | tracé | tangente horizontale $y=\frac2e$ | courbes | tracé |
| 8a | $2f=xf'+f-2x\ln x$ | vérifier | développer $x(1+\ln x)^2$ | identité | calcul |
| 8b | $2A(\lambda)=f(1)-\lambda f(\lambda)-J$ | montrer-que | $f\ge0$ ; $(xf)'=f+xf'$ | identité | raisonnement |
| 8c | $J$ | montrer-que | intégration par parties | $\frac12\lambda^2-\lambda^2\ln\lambda-\frac12$ | calcul |
| 8d | $\lim_{0^+}A(\lambda)$ | limite | $\lambda\ln\lambda\to0$ | $\frac34$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
