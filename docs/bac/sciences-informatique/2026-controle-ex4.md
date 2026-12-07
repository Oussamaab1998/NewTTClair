# Bac Sciences de l'informatique 2026 · session de contrôle · Exercice 4 (7 points)

- Source : https://www.sigmaths.net/sujetsbac/info_c_2026.pdf (4 pages ; la page 4/4 est une annexe à rendre avec la copie). Exercice 4 : page 3 ; annexe : page 4/4.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_SI.md`, vérifié par `check_bac_si.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-si.fonction-logarithme` ; autres : `4s-si.integrales`, `4s-si.derivation-primitives`. Une figure (annexe : courbe de $f'$).

## Énoncé

**I.** Soit $f$ la fonction définie sur $]-3,+\infty[$ par $f(x)=(ax+b)\ln(x+3)$ où $a$ et $b$ deux nombres réels que l'on se propose de les déterminer.

On désigne par $(\mathcal{C})$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1) Montrer que $f$ est dérivable sur $]-3,+\infty[$ et que $f'(x)=a\ln(x+3)+\dfrac{ax+b}{x+3}$.
2) Sachant que :
   - $(\mathcal{C})$ passe par le point $O$ origine du repère $(O,\vec i,\vec j)$.
   - La tangente $T$ à $(\mathcal{C})$ au point d'abscisse $-2$ a pour équation $y=-2x-4$.

   a) Montrer que $f(x)=x\ln(x+3)$.
   b) Calculer $\lim\limits_{x\to+\infty}f(x)$ et montrer que $\lim\limits_{x\to+\infty}\dfrac{f(x)}{x}=+\infty$. Interpréter graphiquement les résultats obtenus.
   c) Calculer $\lim\limits_{x\to-3^+}f(x)$ et interpréter graphiquement le résultat.

**II.** Dans l'annexe ci-jointe :
- $(\Gamma)$ est la courbe représentative de la fonction dérivée $f'$ de $f$ dans le repère $(O,\vec i,\vec j)$.
- $A$ est l'unique point d'intersection de la courbe $(\Gamma)$ avec l'axe des abscisses. (on désigne par $\alpha$ l'abscisse du point $A$)
- $B(\alpha\,,\,f(\alpha))$.

1) Par lecture graphique :
   a) Déterminer $f'(\alpha)$ et interpréter graphiquement le résultat.
   b) Déterminer le signe de $f'(x)$ selon les valeurs de $x$.
2) Dresser le tableau de variation de $f$.
3) Tracer dans le repère $(O,\vec i,\vec j)$ la courbe $\mathcal{C}$ et la tangente $T$.
4) On désigne par $\mathcal{A}$ l'aire, en unité d'aire, de la partie du plan limitée par $\mathcal{C}$, l'axe des abscisses et les droites d'équations $x=-2$ et $x=0$.
   a) Montrer à l'aide d'une intégration par parties que $\displaystyle\int_{-2}^{0}f(x)\,dx=-\frac12\int_{-2}^{0}\frac{x^2}{x+3}\,dx$.
   b) Montrer que pour tout $x\in\,]-3,+\infty[$ on a $\dfrac{x^2}{x+3}=x-3+\dfrac{9}{x+3}$.
   c) Déduire que $\mathcal{A}=\dfrac92\ln3-4$.

> Annexe (page 4/4, « Annexe à rendre avec la copie ») : repère orthonormé $(O,\vec i,\vec j)$, graduations écrites de $-4$ à $3$ sur l'axe des abscisses et de $-4$ à $3$ sur l'axe des ordonnées (les axes se prolongent au-delà : abscisses jusque vers $-6$, ordonnées d'environ $-5{,}3$ à $5$) ; pas de quadrillage. La courbe $(\Gamma)$ (celle de $f'$) est tracée : elle part vers $-\infty$ près de la droite $x=-3$ (son point visible le plus bas est vers $(-2{,}45\,;-5{,}2)$), monte en restant croissante, coupe l'axe des abscisses au point $A$ marqué un peu à droite de $-1{,}2$ (environ $(-1{,}15\,;0)$), coupe l'axe des ordonnées vers $(0\,;1{,}1)$, passe vers $(1\,;1{,}6)$, $(2\,;2{,}1)$ et continue à monter lentement (environ $2{,}7$ en $x=5$ au bord droit). Le point $B$ est marqué seul (un point, pas de courbe $\mathcal C$ tracée), sous $A$, vers $(-1{,}15\,;-0{,}7)$. La courbe $\mathcal C$ et la tangente $T$ sont à tracer par l'élève dans ce repère.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I.1 | dérivabilité, $f'(x)$ | montrer-que | produit $u\,v$, $(\ln(x+3))'=\frac1{x+3}$ | $f'(x)=a\ln(x+3)+\frac{ax+b}{x+3}$ | ligne dérivée |
| I.2a | $f(x)=x\ln(x+3)$ | montrer-que | $f(0)=0\Rightarrow b\ln3=0$ ; $f'(-2)=-2\Rightarrow -2a+b=-2$ | $a=1$, $b=0$ | ligne système |
| I.2b | $\lim_{+\infty}f$, $\lim_{+\infty}\frac{f(x)}x$, interprétation | limites + phrase | produit de limites ; $\frac{f(x)}x=\ln(x+3)$ | $+\infty$, $+\infty$ : branche parabolique de direction $(O,\vec j)$ | valeur + choix |
| I.2c | $\lim_{-3^+}f$, interprétation | limite + phrase | $x\to-3$, $\ln(x+3)\to-\infty$ | $+\infty$ : asymptote verticale $x=-3$ | valeur + choix |
| II.1a | $f'(\alpha)$, interprétation | lecture + phrase | $A$ sur l'axe des abscisses | $f'(\alpha)=0$ : tangente horizontale à $\mathcal C$ en $B$ | choix |
| II.1b | signe de $f'$ | tableau de signe | position de $(\Gamma)$ / axe des abscisses | $f'<0$ sur $]-3,\alpha[$, $f'>0$ sur $]\alpha,+\infty[$ | tableau de signe |
| II.2 | tableau de variation | tableau | signe de $f'$ + limites | décroissante sur $]-3,\alpha]$, croissante sur $[\alpha,+\infty[$, minimum $f(\alpha)\approx-0{,}71$ | tableau de variation |
| II.3 | tracer $\mathcal C$ et $T$ | tracé | points $O$, $(-2;0)$, $B$, asymptote, branche | — | tracé (plus tard) |
| II.4a | IPP | montrer-que | $u=\ln(x+3)$, $v'=x$ | — | ligne IPP |
| II.4b | division | montrer-que | réduire au même dénominateur | — | ligne |
| II.4c | $\mathcal A=\frac92\ln3-4$ | montrer-que | $f\le0$ sur $[-2,0]$, $\mathcal A=-\int_{-2}^0 f$ | $\frac92\ln3-4\approx0{,}944$ u.a. | valeur |

Relu contre le PDF le 2026-12-07 : 2 corrections (description de l'annexe : étendue des axes ; point le plus bas visible de $(\Gamma)$ vers $(-2{,}45\,;-5{,}2)$ et non $(-2{,}7\,;-5)$).
