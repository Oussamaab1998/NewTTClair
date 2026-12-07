# Bac Sciences expérimentales 2023 · session principale · Exercice 4 (7 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_p_2023.pdf (5 pages ; les pages 4/5 et 5/5 sont à rendre avec la copie). Exercice 4 : page 3 sur 5 ; annexe : page 5 sur 5 (Figure 2 ; la Figure 1 de la page 4 sert à un autre exercice).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_SE.md`, vérifié par `docs/exercises/4s/4s-analyse-b/check_bac_se.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.fonction-exponentielle` (comme dans `docs/content/sources/4s-se.md`, §5) ; autres : `4s-se.etude-de-fonctions`, `4s-se.continuite-et-limites` (questions I, II 1c), `4s-se.derivabilite` (questions II 2, II 3), `4s-se.integrales` (question II 5).
- Figure 2 (annexe), en mots : repère orthonormé, x de −4 à 6, y de −4 à 6. La courbe (Γ) de f′ descend depuis le haut (vers x ≈ −1,4, y ≈ 6), passe par le point (0 ; 1) (marqué), atteint son minimum au point F(1 ; 1 − 1/e) où une tangente horizontale est dessinée (flèches), puis remonte lentement en restant sous la droite y = 1 et s'en rapproche vers la droite. L'ordonnée 1 − 1/e est marquée sur l'axe des ordonnées, avec des pointillés vers F.

## Énoncé

On considère la fonction f définie sur $\mathbb{R}$ par $f(x)=(x+1)e^{-x}+x$.

On désigne par $(\zeta)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

I) 1. Calculer $\lim\limits_{x\to-\infty}f(x)$ et montrer que $\lim\limits_{x\to-\infty}\frac{f(x)}{x}=+\infty$. Interpréter graphiquement.
   2. a) Montrer que $\lim\limits_{x\to+\infty}f(x)=+\infty$.
      b) Montrer que la droite $(D):y=x$ est une asymptote à la courbe $(\zeta)$ au voisinage de $+\infty$.
      c) Etudier la position relative de $(\zeta)$ et $(D)$.

II) Dans **la figure 2** de l'annexe, $(\Gamma)$ est la courbe de la fonction $f'$ dérivée de f.
La courbe $(\Gamma)$ admet une unique tangente horizontale au point $F\left(1,1-\frac1e\right)$.
   1. a) En utilisant le graphique, justifier que f est strictement croissante sur $\mathbb{R}$.
      b) Dresser le tableau de variation de f.
      c) Montrer que l'équation $f(x)=0$ admet dans $\mathbb{R}$ une unique solution $\alpha$.
      Vérifier que $\alpha\in\,]-0.7\,,-0.6[$.
   2. a) Soit $f''$ la fonction dérivée seconde de f.
      Utiliser le graphique pour déterminer $f''(1)$ et le signe de $f''(x)$.
      b) Soit le point $E\,(1,f(1))$.
      Montrer que E est un point d'inflexion de $(\zeta)$.
   3. Soit (T) la tangente à $(\zeta)$ au point E.
      a) Montrer qu'une équation de (T) est $y=\left(1-\frac1e\right)x+\frac3e$.
      b) Vérifier que le point $G\,(3,3)$ appartient à (T).
      c) Justifier que $\overrightarrow{OF}$ est un vecteur directeur de (T).
      d) Construire dans la figure 2 la tangente (T) puis placer le point E.
   4. a) Vérifier que le point $J\,(0,1)$ appartient à $(\zeta)\cap(\Gamma)$.
      b) Tracer la courbe $(\zeta)$.
   5. Soit $\mathcal{A}$ l'aire (en u.a) de la partie du plan limitée par l'axe des ordonnées, la droite d'équation $x=-1$ et les courbes $(\zeta)$ et $(\Gamma)$.
      a) Montrer que $\int_{-1}^{0}(x+1)e^{-x}\,dx=e-2$.
      b) Calculer $\mathcal{A}$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I1 | limites en $-\infty$, interprétation | valeur + montrer-que | $(x+1)e^{-x}\to-\infty$ ; $\frac{f(x)}{x}=(1+\frac1x)e^{-x}+1$ | $-\infty$ ; branche parabolique de direction $(O,\vec j)$ | limite |
| I2a | $\lim_{+\infty}f$ | montrer-que | $xe^{-x}\to0$ | $+\infty$ | limite |
| I2b | asymptote $y=x$ | montrer-que | $f(x)-x=(x+1)e^{-x}\to0$ | — | limite |
| I2c | position | signe | signe de $x+1$ | au-dessus pour $x>-1$, en dessous pour $x<-1$, point commun $(-1,-1)$ | signe |
| II1a | f croissante | justification | lecture : $f'(x)\ge1-\frac1e>0$ | — | lecture de graphe |
| II1b | tableau | tableau | limites de I | de $-\infty$ à $+\infty$ | tableau |
| II1c | $f(x)=0$, encadrement | montrer-que | bijection, $f(-0.7)<0<f(-0.6)$ | $\alpha$ unique | encadrement |
| II2a | $f''(1)$, signe | valeur + signe | tangente horizontale ; f′ décroît puis croît | $f''(1)=0$ ; $f''<0$ sur $]-\infty,1[$, $>0$ sur $]1,+\infty[$ | lecture de graphe |
| II2b | inflexion en E | montrer-que | $f''$ s'annule en changeant de signe | — | raisonnement |
| II3a | équation de (T) | montrer-que | $f(1)=1+\frac2e$, $f'(1)=1-\frac1e$ | $y=(1-\frac1e)x+\frac3e$ | calcul |
| II3b | $G\in(T)$ | vérification | remplacer | $3-\frac3e+\frac3e=3$ | calcul |
| II3c | vecteur directeur | justification | $\overrightarrow{OF}(1,1-\frac1e)$, coefficient directeur | — | raisonnement |
| II3d | construire (T), placer E | figure | droite (OF) parallèle par G | — | tracé |
| II4a | $J\in(\zeta)\cap(\Gamma)$ | vérification | $f(0)=1$, $f'(0)=1$ | — | calcul |
| II4b | tracer $(\zeta)$ | figure | — | — | tracé |
| II5a | intégrale | montrer-que | parties ou primitive $-(x+2)e^{-x}$ | $e-2$ | calcul |
| II5b | aire | valeur | $(\Gamma)$ au-dessus de $(\zeta)$ sur $[-1,0]$ ; $\int(f'-f)$ | $\frac92-e\approx1{,}78$ u.a. | calcul |

Relu contre le PDF le 2026-12-07 : aucune différence.
