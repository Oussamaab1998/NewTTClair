# Bac Sciences expérimentales 2025 · session principale · Exercice 4 (7.5 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_p_2025.pdf (5 pages ; les pages 4/5 et 5/5 sont à rendre avec la copie). Exercice 4 : page 3/5 ; annexe : page 5/5 (Figure 2 ; la page 4/5 sert à un autre exercice).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-a/BAC_SE.md`, vérifié par `check_bac_se.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.primitives` ; autres : `4s-se.fonction-exponentielle`, `4s-se.etude-de-fonctions` (partie I), `4s-se.continuite-et-limites` (question I/1), `4s-se.integrales` (questions II/2, II/3), `4s-se.suites-reelles` (question II/3).
- Figure 2 (annexe), en mots : repère orthonormé quadrillé, x de −1 à 5, y de −5 à 5. Seule la courbe $(C_F)$ est tracée : elle descend depuis le haut près de l'axe des ordonnées, atteint son minimum au point d'abscisse 1 (ordonnée e ≈ 2,7, tangente horizontale dessinée par deux flèches), puis remonte rapidement (elle passe vers (2 ; 3,7) et sort du cadre vers x ≈ 2,5). Le réel α est marqué sur l'axe des abscisses entre 1 et 2 (vers 1,4).

## Énoncé

Soit f la fonction définie sur $]0,+\infty[$ par $f(x)=(x-1)\frac{e^x}{x^2}$.

On désigne par $(C_f)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

I/ 1) a) Calculer $\lim\limits_{x\to0^+}f(x)$. Interpréter graphiquement.
      b) Calculer $\lim\limits_{x\to+\infty}f(x)$ et $\lim\limits_{x\to+\infty}\frac{f(x)}{x}$. Interpréter graphiquement.
   2) a) Montrer que pour tout réel x de $]0,+\infty[$, $f'(x)=\frac{\left((x-1)^2+1\right)e^x}{x^3}$.
      b) Dresser le tableau de variation de f.
   3) Soit F la fonction définie sur $]0,+\infty[$ par $F(x)=\frac{e^x}{x}$ et $(C_F)$ sa courbe représentative dans le repère $(O,\vec i,\vec j)$.
      a) Etudier la position relative de $(C_f)$ et $(C_F)$.
      b) Montrer que F est une primitive de f sur $]0,+\infty[$.

II/ Dans **la figure 2** de l'annexe jointe, on a tracé dans le repère $(O,\vec i,\vec j)$ la courbe $(C_F)$ et on a placé un réel $\alpha>1$ sur l'axe des abscisses.
   1) a) En utilisant $(C_F)$, construire les points $A(2,f(2))$ et $B\left(\frac12,f\left(\frac12\right)\right)$.
      b) Tracer la courbe $(C_f)$. (On précisera le point d'abscisse 1).
   2) Soit $t\in\,]0,+\infty[\setminus\{1\}$ et $S(t)$ la partie du plan limitée par la courbe $(C_f)$, l'axe des abscisses et les droites d'équations $x=t$ et $x=1$. On note $A(t)$ l'aire de la partie $S(t)$.
      a) Hachurer $S(\alpha)$.
      b) Vérifier que $A(\alpha)=F(\alpha)-e$.
      c) Soit $t\in\,]0,1[$. Montrer que $A(t)=F(t)-e$.
      d) En utilisant $(C_F)$, construire sur l'axe des abscisses, le réel $t_0\in\,]0,1[$ tel que $A(t_0)=A(\alpha)$.
   3) Soit U la suite définie par $u_n=\int_{\frac1{n+1}}^{\frac1n}F(x)\,dx$, $n\ge1$.
      a) Déterminer graphiquement le sens de variation de F sur $]0,1]$.
      b) Montrer que pour tout entier $n\ge1$, $\frac{1}{n+1}e^{\frac1n}\le u_n\le\frac1n e^{\frac1{n+1}}$.
      c) Montrer que $\lim\limits_{n\to+\infty}u_n=0$ et calculer $\lim\limits_{n\to+\infty}nu_n$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I1a | $\lim_{0^+}f$, interprétation | valeur | $x-1\to-1$, $\frac{e^x}{x^2}\to+\infty$ | $-\infty$ ; asymptote $x=0$ | limite |
| I1b | $\lim_{+\infty}f$, $\lim\frac{f(x)}{x}$ | valeurs | croissances comparées $\frac{e^x}{x^n}\to+\infty$ | $+\infty$, $+\infty$ ; branche parabolique de direction $(O,\vec j)$ | limite |
| I2a | $f'(x)$ | montrer-que | dérivée de $(x-1)e^x\cdot x^{-2}$ | $\frac{((x-1)^2+1)e^x}{x^3}$ | calcul |
| I2b | tableau | tableau | $f'>0$ | croissante de $-\infty$ à $+\infty$, $f(1)=0$ | tableau |
| I3a | position $(C_f)$, $(C_F)$ | signe | $f(x)-F(x)=-\frac{e^x}{x^2}<0$ | $(C_f)$ en dessous de $(C_F)$ | signe |
| I3b | F primitive de f | montrer-que | $F'=f$ | — | calcul |
| II1a | construire A et B | figure | $f(2)=\frac12F(2)$ ; $f(\frac12)=-F(\frac12)$ | — | tracé |
| II1b | tracer $(C_f)$ | figure | point $(1,0)$, asymptote $x=0$ | — | tracé |
| II2a | hachurer $S(\alpha)$ | figure | entre $x=1$ et $x=\alpha$ | — | tracé |
| II2b | $A(\alpha)$ | vérification | $f\ge0$ sur $[1,\alpha]$ ; $F(1)=e$ | $F(\alpha)-e$ | calcul |
| II2c | $A(t)$, $t<1$ | montrer-que | $f\le0$ sur $[t,1]$ | $F(t)-e$ | calcul |
| II2d | construire $t_0$ | figure | $F(t_0)=F(\alpha)$ : horizontale | — | tracé |
| II3a | sens de variation de F | lecture | $(C_F)$ descend sur $]0,1]$ | décroissante | lecture de graphe |
| II3b | encadrement de $u_n$ | montrer-que | $F(\frac1n)\le F(x)\le F(\frac1{n+1})$, longueur $\frac1{n(n+1)}$ | — | encadrement |
| II3c | limites | valeurs | gendarmes | $0$ ; $\lim nu_n=1$ | limite |

Relu contre le PDF le 2026-12-07 : aucune différence.
