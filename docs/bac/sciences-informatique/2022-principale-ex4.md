# Bac Sciences de l'informatique 2022 · session principale · Exercice 4 (6 points)

- Source : https://www.sigmaths.net/sujetsbac/info_p_2022.pdf (4 pages ; la page 4 sur 4 est une annexe à rendre avec la copie). Exercice 4 : page 3 ; annexe : page 4.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-a/BAC_SI.md`, vérifié par `check_bac_si.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-si.etude-de-fonctions` ; autres : `4s-si.fonction-exponentielle`, `4s-si.limites-de-fonctions`, `4s-si.derivation-primitives`, `4s-si.integrales`.
- Figure (annexe) : repère orthonormé $(O,\vec i,\vec j)$ quadrillé (un carreau = 0,5 unité), abscisses de −3,5 à 2,5, ordonnées de −1,5 à 3,5. On y voit la courbe (C) de $g(x)=2e^x-1$ : croissante, elle s'approche de la droite $y=-1$ à gauche (asymptote non dessinée), coupe l'axe des abscisses au point marqué « −ln2 » (vers −0,69), passe par (0 ; 1) et monte vite à droite. Les points A (vers (−1,23 ; −0,41)) et B (vers (0,53 ; 2,41)) sont marqués sur (C), sans valeurs écrites.

## Énoncé

On donne dans l'annexe jointe, la courbe (C) dans un repère orthonormé $(O,\vec i,\vec j)$ de la fonction g définie sur $\mathbb R$ par : $g(x)=2e^x-1$.

1) En utilisant le graphique, déterminer $g(-\ln2)$ et donner le signe de g sur $\mathbb R$.
2) On donne la fonction f définie sur $\mathbb R$ par $f(x)=2e^x(e^x-1)$ et on note $(\Gamma)$ sa courbe représentative dans le repère $(O,\vec i,\vec j)$.
   a) Déterminer $\lim\limits_{x\to-\infty} f(x)$ et interpréter graphiquement ce résultat.
   b) Déterminer $\lim\limits_{x\to+\infty} f(x)$ et $\lim\limits_{x\to+\infty}\frac{f(x)}{x}$ et interpréter graphiquement ce résultat.
3) a) Montrer que $f'(x)=2e^xg(x)$ pour tout réel x.
   b) Vérifier que $f(-\ln2)=-\frac12$ et donner le tableau de variation de f.
4) a) Montrer que $f(x)-g(x)=2\left[(e^x-1)^2-\frac12\right]$ pour tout réel x et en déduire que (C) et $(\Gamma)$ se coupent aux points : $A\left(\ln\frac{2-\sqrt2}{2},1-\sqrt2\right)$ et $B\left(\ln\frac{2+\sqrt2}{2},1+\sqrt2\right)$.
   b) Déterminer $f(0)$ et donner le signe de f sur $\mathbb R$.
   c) Tracer la courbe $(\Gamma)$.
5) Soit I l'aire du domaine D du plan limité par la courbe $(\Gamma)$, l'axe $(O,\vec i)$ et les droites d'équations $x=-\ln2$ et $x=0$.
   a) Montrer que $f(x)=\frac12\left(f'(x)-g'(x)\right)$ pour tout réel x.
   b) Montrer que $I=\frac14$.
   c) Pour tout réel $\alpha<-\ln2$, on note $I_\alpha$ l'aire du domaine $D_\alpha$ du plan limité par la courbe $(\Gamma)$, l'axe $(O,\vec i)$ et les droites d'équations $x=\alpha$ et $x=-\ln2$.

      Montrer que $I_\alpha=\frac12\left(f(\alpha)-g(\alpha)\right)+\frac14$.
   d) En déduire que $I_\alpha=I$ si et seulement si $\alpha=\ln\frac{2-\sqrt2}{2}$.
   e) Hachurer les domaines D et $D_\alpha$ pour $\alpha=\ln\frac{2-\sqrt2}{2}$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1 | $g(-\ln2)$, signe de g | lecture graphique | point d'intersection avec l'axe ; position de (C) | $0$ ; $g<0$ sur $]-\infty,-\ln2[$, $g>0$ sur $]-\ln2,+\infty[$ | lecture graphique |
| 2a | limite en $-\infty$ + interprétation | valeur + phrase | $e^x\to0$ | $0$ : asymptote $y=0$ au voisinage de $-\infty$ | limite |
| 2b | limites en $+\infty$ + interprétation | valeurs + phrase | $\frac{e^x}{x}\to+\infty$ | $+\infty$ ; $+\infty$ : branche parabolique de direction $(O,\vec j)$ | limite |
| 3a | $f'=2e^xg$ | montrer-que | $f=2e^{2x}-2e^x$ | — | dérivée |
| 3b | $f(-\ln2)$, tableau | valeur + tableau | $e^{-\ln2}=\frac12$ ; signe de g | $-\frac12$ ; décroissante puis croissante, minimum $-\frac12$ | tableau |
| 4a | $f-g$, points communs | montrer-que | développer ; $(e^x-1)^2=\frac12$ | A, B | équation |
| 4b | $f(0)$, signe de f | valeur + tableau | signe de $e^x-1$ | $0$ ; $f<0$ sur $]-\infty,0[$, $f>0$ sur $]0,+\infty[$ | tableau de signe |
| 4c | tracé de $(\Gamma)$ | figure | asymptote, minimum, A, B, O | — | tracé |
| 5a | $f=\frac12(f'-g')$ | montrer-que | calcul de $f'-g'$ | — | calcul |
| 5b | $I=\frac14$ | montrer-que | $f\le0$ sur $[-\ln2,0]$ ; primitive $\frac12(f-g)$ | $\frac14$ u.a. | intégrale |
| 5c | $I_\alpha$ | montrer-que | même primitive sur $[\alpha,-\ln2]$ | $\frac12(f(\alpha)-g(\alpha))+\frac14$ | intégrale |
| 5d | $I_\alpha=I$ | équivalence | 4a) et $\alpha<-\ln2$ | $\alpha=\ln\frac{2-\sqrt2}2\approx-1{,}23$ | équation |
| 5e | hachurer D et $D_\alpha$ | figure | lecture | — | tracé |

Relu contre le PDF le 2026-12-07 : aucune différence.
