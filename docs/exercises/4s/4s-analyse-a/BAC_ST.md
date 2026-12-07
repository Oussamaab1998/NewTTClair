# 4ème année (Bac) Sc. techniques — Exercices de bac en analyse (unité 4s-analyse-a) : corrigés

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** de deux exercices de bac Sciences techniques retenus pour l'unité `4s-analyse-a`. Les **énoncés exacts** sont transcrits dans `docs/bac/sciences-techniques/` (lien en tête de chaque exercice) ; ils ne sont pas répétés ici.
- Révision (défaut ★6) : ces exercices de bac sont les exercices « hard » de chapitres du début de l'année ; ils utilisent aussi des chapitres vus plus tard (ln, exp, intégrales, et parfois les suites), indiqués en tête de chaque exercice.
- Slots :
  - Exercice B-ST1 (bac ST 2023 principale, ex. 4) : `4s-st.fonction-strictement-monotone`, `4s-st.primitives`, `4s-st.continuite-et-limites` ;
  - Exercice B-ST2 (bac ST 2026 principale, ex. 4) : `4s-st.derivabilite`, `4s-st.etude-de-fonctions`.
- Sources : `docs/content/sources/4s-st.md` (liste des sujets) ; sujets sigmaths `t_p_2023.pdf` et `t_p_2026.pdf`.
- Outils : limites usuelles du logarithme ($\lim_{0^+}x\ln x=0$, $\lim_{+\infty}\frac{\ln x}{x}=0$), dérivées, théorème de la bijection (fonction continue strictement monotone), primitives, intégration par parties. En Technique, ces théorèmes sont admis : on les cite sans les démontrer.
- Notation : $\ln^2x=(\ln x)^2$ ; « u.a. » = unité d'aire.
- Toutes les valeurs sont vérifiées par `check_bac_st.py` (fractions exactes quand c'est rationnel ; contrôles numériques pour ln : limites évaluées loin, dérivées comparées à des différences finies, signes par échantillonnage, intégrales par Simpson).

---

## Exercice B-ST1 — Bac Sc. techniques 2023, session principale, exercice 4 (6 points)

Énoncé : `docs/bac/sciences-techniques/2023-principale-ex4.md` ($g(x)=x^2+2-\ln x$, $f(x)=\frac{x^2-1+\ln x}{x}$, bijection, $C_{f^{-1}}$, aire égale à 2).

Révision (défaut ★6, A4_QUESTIONS) : exercice de bac proposé comme exercice « hard » de révision ; il utilise des chapitres vus plus tard dans l'année : fonction logarithme, intégrales (aire).

### Corrigé

**A) 1)** Quand $x\to0^+$ : $x^2+2\to2$ et $\ln x\to-\infty$, donc $-\ln x\to+\infty$. Ainsi $\lim\limits_{x\to0^+}g(x)=+\infty$.
Pour $x>0$ : $g(x)=x^2\left(1+\frac{2}{x^2}-\frac{\ln x}{x}\cdot\frac1x\right)$. Or $\lim\limits_{x\to+\infty}\frac{\ln x}{x}=0$ et $\frac1x\to0$, donc la parenthèse tend vers 1 et $x^2\to+\infty$ : $\lim\limits_{x\to+\infty}g(x)=+\infty$.

**2) a)** $g$ est dérivable sur $]0,+\infty[$ et $g'(x)=2x-\frac1x=\frac{2x^2-1}{x}=\frac{2\left(x^2-\frac12\right)}{x}$.
Comme $\frac12=\left(\frac{\sqrt2}{2}\right)^2$ : $x^2-\frac12=\left(x-\frac{\sqrt2}{2}\right)\left(x+\frac{\sqrt2}{2}\right)$, d'où $g'(x)=\dfrac{2\left(x-\frac{\sqrt2}{2}\right)\left(x+\frac{\sqrt2}{2}\right)}{x}$.

**b)** Sur $]0,+\infty[$ : $x>0$ et $x+\frac{\sqrt2}{2}>0$, donc $g'(x)$ a le signe de $x-\frac{\sqrt2}{2}$.
$g\left(\frac{\sqrt2}{2}\right)=\frac12+2-\ln\frac{\sqrt2}{2}=\frac52+\frac12\ln2\approx2{,}85$ (car $\ln\frac{\sqrt2}{2}=-\frac12\ln2$).

| $x$ | $0$ | | $\frac{\sqrt2}{2}$ | | $+\infty$ |
|---|---|---|---|---|---|
| $g'(x)$ | ‖ | $-$ | $0$ | $+$ | |
| $g(x)$ | ‖ $+\infty$ | ↘ | $\frac52+\frac12\ln2$ | ↗ | $+\infty$ |

**c)** D'après le tableau, $g$ admet sur $]0,+\infty[$ un minimum égal à $\frac52+\frac12\ln2$, qui est strictement positif. Donc pour tout $x>0$, $g(x)\ge\frac52+\frac12\ln2>0$.

**B) 1) a)** Quand $x\to0^+$ : $x^2-1+\ln x\to-\infty$ et $x\to0^+$, donc $\lim\limits_{x\to0^+}f(x)=-\infty$.
Interprétation : la droite d'équation $x=0$ (l'axe des ordonnées) est une asymptote verticale à $C_f$.

**b)** Pour $x>0$ : $f(x)=x-\frac1x+\frac{\ln x}{x}$. Comme $\frac1x\to0$ et $\frac{\ln x}{x}\to0$ en $+\infty$ : $\lim\limits_{x\to+\infty}f(x)=+\infty$.
$f(x)-x=-\frac1x+\frac{\ln x}{x}=\frac{\ln x-1}{x}\to0$ quand $x\to+\infty$. Donc la droite $\Delta : y=x$ est une asymptote (oblique) à $C_f$ au voisinage de $+\infty$.

**c)** $f(x)-x=\frac{\ln x-1}{x}$ a le signe de $\ln x-1$ (car $x>0$), et $\ln x-1<0\iff x<e$.
- Sur $]0,e[$ : $f(x)-x<0$, $C_f$ est au-dessous de $\Delta$ ;
- en $x=e$ : $f(e)=e$, $C_f$ et $\Delta$ se coupent au point $(e,e)$ ;
- sur $]e,+\infty[$ : $C_f$ est au-dessus de $\Delta$.

**2) a)** $f$ est dérivable sur $]0,+\infty[$. Avec $f(x)=x-\frac1x+\frac{\ln x}{x}$ :
$f'(x)=1+\frac{1}{x^2}+\frac{\frac1x\cdot x-\ln x}{x^2}=\frac{x^2+1+1-\ln x}{x^2}=\frac{x^2+2-\ln x}{x^2}=\frac{g(x)}{x^2}$.

**b)** D'après A) 2) c), $g(x)>0$, donc $f'(x)>0$ : $f$ est strictement croissante sur $]0,+\infty[$.

| $x$ | $0$ | | $+\infty$ |
|---|---|---|---|
| $f'(x)$ | ‖ | $+$ | |
| $f(x)$ | ‖ $-\infty$ | ↗ | $+\infty$ |

(Valeurs utiles : $f(1)=0$, $f(e)=e$.)

**3)** $f$ est continue et strictement croissante sur $]0,+\infty[$, donc elle réalise une bijection de $]0,+\infty[$ sur $f(]0,+\infty[)=\left]\lim\limits_{0^+}f,\lim\limits_{+\infty}f\right[=]-\infty,+\infty[=\mathbb R$.

**4)** Sur la figure 2 :
- $C_f$ : asymptote verticale $x=0$ (descend vers $-\infty$ près de l'axe des ordonnées), passe par $(1,0)$ (tangente de pente $f'(1)=3$), reste sous $\Delta$ jusqu'au point $(e,e)$ où elle coupe $\Delta$, puis passe au-dessus de $\Delta$ en s'en rapprochant.
- $C_{f^{-1}}$ est la symétrique de $C_f$ par rapport à $\Delta$ (repère orthonormé) : elle passe par $(0,1)$ et $(e,e)$, admet l'axe des abscisses comme asymptote horizontale en $-\infty$, est au-dessus de $\Delta$ pour $x<e$ et au-dessous pour $x>e$.

**5) a)** $F$ est dérivable sur $]0,+\infty[$ et
$F'(x)=x-\frac1x+\frac12\cdot2\ln x\cdot\frac1x=x-\frac1x+\frac{\ln x}{x}=\frac{x^2-1+\ln x}{x}=f(x)$.
Donc $F$ est une primitive de $f$ sur $]0,+\infty[$.

**b)** $S=\int_1^e f(x)\,dx=F(e)-F(1)=\left(\frac{e^2}{2}-1+\frac12\right)-\left(\frac12-0+0\right)=\frac{e^2}{2}-1\approx2{,}69$.

**c)** Sur $[1,e]$, $f$ est croissante et $f(1)=0$, donc $f\ge0$ : $S$ est l'aire (en u.a.) de la partie du plan limitée par $C_f$, l'axe des abscisses et les droites $x=1$, $x=e$.
On coupe la partie du plan d'aire $\mathscr A$ par la droite $\Delta$ :
- la partie $\mathscr A_1$ comprise entre l'axe des abscisses (puis $C_f$) et $\Delta$, pour $0\le x\le e$ : c'est le triangle de sommets $O$, $(e,0)$, $(e,e)$ privé de la partie d'aire $S$, donc $\mathscr A_1=\frac{e\times e}{2}-S=\frac{e^2}{2}-S$ ;
- la partie $\mathscr A_2$ comprise entre $\Delta$, $C_{f^{-1}}$ et la droite $x=0$ : c'est la symétrique de $\mathscr A_1$ par rapport à $\Delta$ (la symétrie échange $C_f$ et $C_{f^{-1}}$, l'axe des abscisses et la droite $x=0$). Une symétrie orthogonale conserve les aires, donc $\mathscr A_2=\mathscr A_1$.

Ainsi $\mathscr A=2\left(\frac{e^2}{2}-S\right)=e^2-2S$.
Avec $S=\frac{e^2}{2}-1$ : $\mathscr A=e^2-e^2+2=2$ u.a.

---

## Exercice B-ST2 — Bac Sc. techniques 2026, session principale, exercice 4 (6,5 points)

Énoncé : `docs/bac/sciences-techniques/2026-principale-ex4.md` ($f(x)=x+x\ln^2x$, $f(0)=0$ ; continuité et dérivabilité en 0, inflexion, tangente, aire $A(\lambda)$).

Révision (défaut ★6, A4_QUESTIONS) : exercice de bac proposé comme exercice « hard » de révision ; il utilise des chapitres vus plus tard dans l'année : fonction logarithme, intégrales (intégration par parties, aire).

### Corrigé

**1)** Quand $x\to+\infty$ : $x\to+\infty$ et $x\ln^2x\to+\infty$, donc $\lim\limits_{x\to+\infty}f(x)=+\infty$.
$\frac{f(x)}{x}=1+\ln^2x\to+\infty$, donc $\lim\limits_{x\to+\infty}\frac{f(x)}{x}=+\infty$.
Interprétation : $(C_f)$ admet au voisinage de $+\infty$ une branche parabolique de direction celle de l'axe des ordonnées $(O,\vec j)$.

**2) a)** Pour $x>0$ : $\left(\sqrt x\ln x\right)^2=(\sqrt x)^2\ln^2x=x\ln^2x$, donc $f(x)=x+\left(\sqrt x\ln x\right)^2$.

**b)** On pose $t=\sqrt x$ : $\sqrt x\ln x=t\ln(t^2)=2t\ln t$. Quand $x\to0^+$, $t\to0^+$ et $\lim\limits_{t\to0^+}t\ln t=0$, donc $\lim\limits_{x\to0^+}\sqrt x\ln x=0$.
D'où $\lim\limits_{x\to0^+}f(x)=0+0^2=0=f(0)$ : $f$ est continue à droite en $0$.

**3)** Pour $x>0$ : $\frac{f(x)-f(0)}{x-0}=\frac{x+x\ln^2x}{x}=1+\ln^2x$. Quand $x\to0^+$, $\ln x\to-\infty$ donc $\ln^2x\to+\infty$ : $\lim\limits_{x\to0^+}\frac{f(x)-f(0)}{x}=+\infty$.
$f$ n'est pas dérivable à droite en $0$. Interprétation : $(C_f)$ admet au point $O$ une demi-tangente verticale (dirigée vers le haut, puisque $f(x)\ge0$).

**4) a)** $f$ est dérivable sur $]0,+\infty[$ ; $(x\ln^2x)'=\ln^2x+x\cdot2\ln x\cdot\frac1x=\ln^2x+2\ln x$.
Donc $f'(x)=1+2\ln x+\ln^2x=(1+\ln x)^2$.

**b)** Pour $x>0$, $f'(x)=(1+\ln x)^2\ge0$, et $f'(x)=0\iff\ln x=-1\iff x=\frac1e$. $f'$ ne s'annule qu'en un point isolé, donc $f$ est strictement croissante sur $]0,+\infty[$, et aussi sur $[0,+\infty[$ (continue en $0$).
$f\left(\frac1e\right)=\frac1e+\frac1e(-1)^2=\frac2e$.

| $x$ | $0$ | | $\frac1e$ | | $+\infty$ |
|---|---|---|---|---|---|
| $f'(x)$ | | $+$ | $0$ | $+$ | |
| $f(x)$ | $0$ | ↗ | $\frac2e$ | ↗ | $+\infty$ |

**5)** $f'$ est dérivable sur $]0,+\infty[$ : $f''(x)=2(1+\ln x)\cdot\frac1x=\frac{2(1+\ln x)}{x}$, qui a le signe de $1+\ln x$.
$f''(x)<0$ sur $\left]0,\frac1e\right[$ et $f''(x)>0$ sur $\left]\frac1e,+\infty\right[$ : $f''$ s'annule en $\frac1e$ en changeant de signe. Donc le point $I\left(\frac1e,f\left(\frac1e\right)\right)=I\left(\frac1e,\frac2e\right)$ est un point d'inflexion de $(C_f)$.
(En $I$, la tangente est horizontale car $f'\left(\frac1e\right)=0$ : $y=\frac2e$.)

**6) a)** $f(1)=1+1\times0=1$ et $f'(1)=(1+0)^2=1$. La tangente $T$ au point $A(1,1)$ : $y=f'(1)(x-1)+f(1)=x-1+1=x$.

**b)** Pour $x>0$ : $f(x)-x=x\ln^2x\ge0$, et $f(x)-x=0\iff\ln x=0\iff x=1$ ; de plus $f(0)-0=0$.
Donc $(C_f)$ est au-dessus de $T$ sur $[0,+\infty[$ ; ils ont deux points communs : $O(0,0)$ et $A(1,1)$ (strictement au-dessus ailleurs).

**7)** Sur la figure 2 : tracer la tangente horizontale en $I$, $y=\frac2e\approx0{,}74$. La courbe part de $O$ verticalement (demi-tangente verticale), monte, passe par $I\left(0{,}37 ; 0{,}74\right)$ en s'aplatissant (tangente horizontale, inflexion : concave avant, convexe après), touche $T$ en $A(1,1)$ en restant au-dessus, puis monte de plus en plus vite ($f(e)=2e\approx5{,}4$, branche parabolique verticale).

**8) a)** Pour $x>0$ : $xf'(x)=x(1+\ln x)^2=x+2x\ln x+x\ln^2x$.
Donc $xf'(x)+f(x)-2x\ln x=x+2x\ln x+x\ln^2x+x+x\ln^2x-2x\ln x=2x+2x\ln^2x=2f(x)$.

**b)** Sur $[\lambda,1]$, $f$ est continue et $f\ge0$ (car $f$ est croissante et $f(0)=0$), donc $A(\lambda)=\int_\lambda^1 f(x)\,dx$ (u.a.).
D'après a) : $2A(\lambda)=\int_\lambda^1\left(xf'(x)+f(x)\right)dx-\int_\lambda^1 2x\ln x\,dx$.
Or $\left(xf(x)\right)'=f(x)+xf'(x)$, donc $\int_\lambda^1\left(xf'(x)+f(x)\right)dx=\Big[xf(x)\Big]_\lambda^1=f(1)-\lambda f(\lambda)$.
D'où $2A(\lambda)=f(1)-\lambda f(\lambda)-J$.

**c)** On pose $u(x)=\ln x$, $v'(x)=2x$ ; alors $u'(x)=\frac1x$, $v(x)=x^2$ ($u$ et $v$ dérivables, à dérivées continues sur $[\lambda,1]$).
$J=\Big[x^2\ln x\Big]_\lambda^1-\int_\lambda^1 x^2\cdot\frac1x\,dx=(0-\lambda^2\ln\lambda)-\Big[\frac{x^2}{2}\Big]_\lambda^1=-\lambda^2\ln\lambda-\frac12+\frac{\lambda^2}{2}$.
Donc $J=\frac12\lambda^2-\lambda^2\ln(\lambda)-\frac12$.

**d)** $\lambda f(\lambda)=\lambda^2+\lambda^2\ln^2\lambda=\lambda^2+(\lambda\ln\lambda)^2$. Comme $\lim\limits_{\lambda\to0^+}\lambda\ln\lambda=0$ : $\lim\limits_{\lambda\to0^+}\lambda f(\lambda)=0$.
$\lambda^2\ln\lambda=\lambda\cdot(\lambda\ln\lambda)\to0$, donc $\lim\limits_{\lambda\to0^+}J=-\frac12$.
Ainsi $\lim\limits_{\lambda\to0^+}2A(\lambda)=1-0-\left(-\frac12\right)=\frac32$ et $\lim\limits_{\lambda\to0^+}A(\lambda)=\frac34$.
(Forme développée, utile au contrôle : $A(\lambda)=\frac34-\frac34\lambda^2+\frac12\lambda^2\ln\lambda-\frac12\lambda^2\ln^2\lambda$.)
