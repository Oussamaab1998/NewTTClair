# Bac Sciences techniques 2022 · session de contrôle · Exercice 4 (6,5 points)

- Source : https://www.sigmaths.net/sujetsbac/t_c_2022.pdf (5 pages ; les pages 4/5 et 5/5 sont à rendre avec la copie). Exercice 4 : page 3 ; annexe (figure 2) : page 5/5.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_ST.md`, vérifié par `check_bac_st.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.fonction-logarithme` ; autres : `4s-st.etude-de-fonctions` (questions 2 à 5), `4s-st.integrales` (question 6, aire).

## Énoncé

1) On considère la fonction $g$ définie sur $]0,+\infty[$ par : $g(x)=x^2+2-2\ln x$.
   On donne le tableau de signe de la fonction dérivée $g'$ de $g$ :

| $x$ | $0$ | | $1$ | | $+\infty$ |
|---|---|---|---|---|---|
| $g'(x)$ | ‖ | $-$ | $0$ | $+$ | |

   a) Donner le sens de variation de $g$ sur $]0,+\infty[$.
   b) Calculer $g(1)$. En déduire que pour tout $x$ de $]0,+\infty[$, $g(x)>0$.
2) Soit $f$ la fonction définie sur $]0,+\infty[$ par $f(x)=x+\dfrac{2\ln x}{x}$, on note $(C)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$ du plan.
   a) Calculer $\lim\limits_{x\to0^+}f(x)$ et $\lim\limits_{x\to+\infty}f(x)$.
   b) Montrer que pour tout $x$ de $]0,+\infty[$, $f'(x)=\dfrac{g(x)}{x^2}$.
   c) Dresser le tableau de variation de $f$.
   d) Montrer que l'équation $f(x)=0$ admet dans $]0,+\infty[$ une solution unique notée $\alpha$.
   e) Vérifier que $0{,}7<\alpha<0{,}8$.
3) a) Montrer que la droite $\Delta : y=x$ est une asymptote à la courbe $(C)$ au voisinage de $+\infty$.
   b) Etudier la position relative de la courbe $(C)$ et la droite $\Delta$.
4) a) Soit $T$ la tangente à $(C)$ au point $A(e,f(e))$.
   Donner une équation de $T$ et vérifier que $T\,/\!/\,\Delta$.
   b) Vérifier que pour tout $x$ de $]0,+\infty[$, $f(x)-\left(x+\dfrac2e\right)=\dfrac2x(e\ln x-x)$.
   c) Soit $h$ la fonction définie sur $]0,+\infty[$ par $h(x)=e\ln x-x$.
   Etudier le sens de variation de $h$ et calculer $h(e)$.
   d) Déduire que $(C)$ est au-dessous de $T$.
5) **Dans la figure 2 de l'annexe jointe**, on a tracé la droite $\Delta$ et on a placé le point $A$.
   Tracer $T$ et $(C)$.
6) Pour $\lambda$ un réel strictement positif, on note $I(\lambda)$ l'aire du domaine $D_\lambda$ du plan limité par la courbe $(C)$, la droite $\Delta$ et les droites d'équations $x=1$ et $x=\lambda$.
   a) Montrer que pour tout $\lambda$ strictement positif, $I(\lambda)=(\ln\lambda)^2$.
   b) Montrer que pour tout $\lambda$ strictement positif, $I(\lambda)=I\!\left(\dfrac1\lambda\right)$.
   c) Pour quelles valeurs de $\lambda$ l'aire du domaine $D_\lambda$ est égale à $2$ ?

> Annexe, figure 2 (page 5/5) : repère orthonormé $(O,\vec i,\vec j)$ quadrillé, abscisses de $-1$ à $6$, ordonnées de $-3$ à $6$. La droite $\Delta : y=x$ est tracée et le point $A$ est marqué d'une croix (environ $(2{,}72 ; 3{,}45)$).

> Remarque (question 4b) : l'énoncé imprime $\frac2x(e\ln x-x)$ ; l'égalité juste est $f(x)-\left(x+\frac2e\right)=\frac{2}{e\,x}(e\ln x-x)$ (coquille probable : le facteur $e$ du dénominateur manque). La conclusion de 4d ne change pas (même signe). Vérifié par `check_bac_st.py`.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | variations de $g$ | sens de variation | lire le signe de $g'$ | décroissante sur $]0,1]$, croissante sur $[1,+\infty[$ | choix |
| 1b | $g(1)$ et signe de $g$ | valeur + démonstration | minimum de $g$ en $1$ | $g(1)=3$, $g(x)\ge3>0$ | valeur + ligne |
| 2a | limites de $f$ en $0^+$ et $+\infty$ | limites | somme et quotient ; $\frac{\ln x}x\to0$ | $-\infty$ ; $+\infty$ | ligne « lim » |
| 2b | $f'(x)=\frac{g(x)}{x^2}$ | égalité | dérivée d'un quotient | $f'(x)=1+\frac{2-2\ln x}{x^2}$ | ligne de calcul |
| 2c | tableau de variation de $f$ | tableau | $f'>0$ | $f$ strictement croissante de $-\infty$ à $+\infty$ | tableau de variation |
| 2d | solution unique $\alpha$ | démonstration | continue, strictement croissante, bijection | — | preuve |
| 2e | $0{,}7<\alpha<0{,}8$ | encadrement | $f(0{,}7)\approx-0{,}32<0<f(0{,}8)\approx0{,}24$ | $\alpha\approx0{,}75$ | valeurs |
| 3a | asymptote $y=x$ en $+\infty$ | démonstration | $f(x)-x=\frac{2\ln x}x\to0$ | — | ligne « lim » |
| 3b | position $(C)$ / $\Delta$ | position | signe de $\ln x$ | dessous sur $]0,1[$, coupe en $(1,1)$, dessus sur $]1,+\infty[$ | choix |
| 4a | équation de $T$ ; $T\parallel\Delta$ | équation | $f'(e)=1$, $f(e)=e+\frac2e$ | $T : y=x+\frac2e$ | équation |
| 4b | $f(x)-(x+\frac2e)$ | égalité | réduire au même dénominateur | $\frac2{ex}(e\ln x-x)$ (voir remarque) | ligne de calcul ; poser la forme corrigée avec la note « coquille du sujet », jamais l'égalité imprimée |
| 4c | variations de $h$, $h(e)$ | sens + valeur | $h'(x)=\frac{e-x}x$ | max $h(e)=0$ | tableau + valeur |
| 4d | $(C)$ au-dessous de $T$ | démonstration | $h\le0$ et $\frac2{ex}>0$ | — | preuve |
| 5 | tracer $T$ et $(C)$ | construction | points, asymptote, tangente | — | annexe : tracé |
| 6a | $I(\lambda)=(\ln\lambda)^2$ | calcul d'aire | $\int_1^\lambda\frac{2\ln x}x\,dx=[(\ln x)^2]_1^\lambda$, deux cas | $(\ln\lambda)^2$ u.a. | ligne intégrale |
| 6b | $I(\lambda)=I(\frac1\lambda)$ | égalité | $\ln\frac1\lambda=-\ln\lambda$ | — | ligne |
| 6c | $I(\lambda)=2$ | équation | $\ln\lambda=\pm\sqrt2$ | $\lambda=e^{\sqrt2}$ ou $\lambda=e^{-\sqrt2}$ | valeurs |

Relu contre le PDF le 2026-12-07 : aucune différence.
