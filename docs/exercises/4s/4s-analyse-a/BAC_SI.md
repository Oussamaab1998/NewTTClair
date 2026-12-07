# 4ème année (Bac) — Exercices du bac Sciences de l'informatique, analyse : corrigés

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** de deux exercices d'analyse du bac Sc. de l'informatique. Les **énoncés exacts** sont transcrits dans `docs/bac/sciences-informatique/` (lien en tête de chaque exercice) ; ils ne sont pas répétés ici.
- Révision (défaut ★6) : ces exercices de bac sont les exercices « hard » de chapitres du début de l'année ; ils utilisent aussi des chapitres vus plus tard (ln, exp, intégrales, et parfois les suites), indiqués en tête de chaque exercice.
- Slots :
  - Exercice B-SI1 (bac SI 2025 principale, ex. 4) : `4s-si.continuite`, `4s-si.limites-de-fonctions` ;
  - Exercice B-SI2 (bac SI 2022 principale, ex. 4) : `4s-si.derivation-primitives`, `4s-si.etude-de-fonctions`.
- Sources : `docs/content/sources/4s-si.md`, section 5 (liste des sujets) ; sujets sigmaths `info_p_2025` et `info_p_2022`.
- Outils : cours de 4ème Sc. de l'informatique (limites usuelles de ln et exp, dérivées, théorème des fonctions continues strictement monotones (bijection), théorème des valeurs intermédiaires, primitives, aire). En section Informatique, les théorèmes sont **admis** : on les cite, on ne les démontre pas.
- Notation : $\ln$ logarithme népérien, $e^x$ exponentielle, u.a. = unité d'aire ; les valeurs approchées sont arrondies à $10^{-2}$ ou $10^{-3}$.
- Toutes les valeurs sont vérifiées par `check_bac_si.py` (fractions exactes pour les calculs rationnels ; contrôle numérique pour ln et exp : limites évaluées loin, dérivées contre différences finies, signes par échantillonnage, $\alpha$ et $\beta$ par dichotomie, intégrales par Simpson).

---

## Exercice B-SI1 — Bac Sc. de l'informatique 2025, session principale, exercice 4 (6 points)

Énoncé : `docs/bac/sciences-informatique/2025-principale-ex4.md` ($g(x)=1+\frac1x-x-\ln x$ ; $f(x)=(x+\ln x)e^{-x}$ sur $]0,+\infty[$).

Révision (défaut ★6, A4_QUESTIONS) : exercice de bac proposé comme exercice « hard » de révision ; il utilise des chapitres vus plus tard dans l'année : fonction logarithme, fonction exponentielle.

### Corrigé

**1) a)** En $0^+$ : $\lim\limits_{x\to0^+}\frac1x=+\infty$, $\lim\limits_{x\to0^+}(-\ln x)=+\infty$ et $1-x\to1$, donc $\lim\limits_{x\to0^+}g(x)=+\infty$.
En $+\infty$ : $\lim\limits_{x\to+\infty}\frac1x=0$, $\lim\limits_{x\to+\infty}(-x)=-\infty$ et $\lim\limits_{x\to+\infty}(-\ln x)=-\infty$, donc $\lim\limits_{x\to+\infty}g(x)=-\infty$.

**b)** g est dérivable sur $]0,+\infty[$ et $g'(x)=-\frac1{x^2}-1-\frac1x$. Pour $x>0$, les trois termes sont strictement négatifs, donc $g'(x)<0$ : g est strictement décroissante sur $]0,+\infty[$.

**c)** g est continue et strictement décroissante sur $]0,+\infty[$, donc elle réalise une bijection de $]0,+\infty[$ sur $g(]0,+\infty[)=\left]\lim\limits_{+\infty}g,\lim\limits_{0^+}g\right[=]-\infty,+\infty[$. Comme $0\in\mathbb R$, l'équation $g(x)=0$ admet une unique solution $\alpha$ dans $]0,+\infty[$.
$g(1{,}3)=1+\frac1{1{,}3}-1{,}3-\ln1{,}3\approx0{,}207>0$ et $g(1{,}4)=1+\frac1{1{,}4}-1{,}4-\ln1{,}4\approx-0{,}022<0$.
$g(1{,}3)>g(\alpha)=0>g(1{,}4)$ et g est strictement décroissante, donc $1{,}3<\alpha<1{,}4$ (en fait $\alpha\approx1{,}39$).

**d)** g est strictement décroissante et $g(\alpha)=0$ :

| $x$ | $0$ | | $\alpha$ | | $+\infty$ |
|---|---|---|---|---|---|
| $g(x)$ | | $+$ | $0$ | $-$ | |

**2) a)** $\lim\limits_{x\to0^+}(x+\ln x)=-\infty$ et $\lim\limits_{x\to0^+}e^{-x}=1$, donc $\lim\limits_{x\to0^+}f(x)=-\infty$.
Interprétation : la droite d'équation $x=0$ (l'axe des ordonnées) est une asymptote verticale à $\mathscr C$.

**b)** Pour $x>0$ : $\dfrac{1+\frac{\ln x}{x}}{\frac{e^x}{x}}=\dfrac{\frac{x+\ln x}{x}}{\frac{e^x}{x}}=\dfrac{x+\ln x}{e^x}=(x+\ln x)e^{-x}=f(x)$.

**c)** $\lim\limits_{x\to+\infty}\frac{\ln x}{x}=0$ donc le numérateur tend vers 1 ; $\lim\limits_{x\to+\infty}\frac{e^x}{x}=+\infty$. Donc $\lim\limits_{x\to+\infty}f(x)=0$.
Interprétation : la droite d'équation $y=0$ (l'axe des abscisses) est une asymptote horizontale à $\mathscr C$ au voisinage de $+\infty$.

**3) a)** f est dérivable sur $]0,+\infty[$ (produit de fonctions dérivables) et
$f'(x)=\left(1+\frac1x\right)e^{-x}+(x+\ln x)(-e^{-x})=e^{-x}\left(1+\frac1x-x-\ln x\right)=e^{-x}g(x)$.

**b)** $e^{-x}>0$, donc $f'(x)$ a le signe de $g(x)$ (question 1d).

| $x$ | $0$ | | $\alpha$ | | $+\infty$ |
|---|---|---|---|---|---|
| $f'(x)$ | | $+$ | $0$ | $-$ | |
| $f$ | $-\infty$ | ↗ | $f(\alpha)$ | ↘ | $0$ |

($f(\alpha)\approx0{,}43$.)

**4) a)** $\alpha>1{,}3>1$, donc $\ln\alpha>0$ et $\alpha+\ln\alpha>0$ ; comme $e^{-\alpha}>0$, $f(\alpha)=(\alpha+\ln\alpha)e^{-\alpha}>0$.

**b)** Sur $]0,\alpha]$ : f est continue et strictement croissante, donc bijection de $]0,\alpha]$ sur $]-\infty,f(\alpha)]$ ; or $0\in\,]-\infty,f(\alpha)]$ (car $f(\alpha)>0$), donc $f(x)=0$ a une unique solution $\beta$ dans $]0,\alpha]$ (et $\beta\neq\alpha$).
Sur $[\alpha,+\infty[$ : f est continue et strictement décroissante, $f([\alpha,+\infty[)=]0,f(\alpha)]$, qui ne contient pas 0 : pas de solution.
Donc l'équation $f(x)=0$ admet dans $]0,+\infty[$ une unique solution $\beta$, avec $0<\beta<\alpha$ (en fait $\beta\approx0{,}567$).

**c)** $f(\beta)=0 \iff (\beta+\ln\beta)e^{-\beta}=0$ ; comme $e^{-\beta}\neq0$, $\beta+\ln\beta=0$, soit $\ln\beta=-\beta$.

**d)** De $\ln\beta=-\beta$ on tire $\beta=e^{-\beta}$. Alors
$f'(\beta)=e^{-\beta}g(\beta)=e^{-\beta}\left(1+\frac1\beta-\beta-\ln\beta\right)=e^{-\beta}\left(1+\frac1\beta\right)=\beta\left(1+\frac1\beta\right)=\beta+1$.

**5)** T passe par $B(\beta,0)$ et a pour coefficient directeur $f'(\beta)=1+\beta$ : elle est dirigée par $\vec u\begin{pmatrix}1\\1+\beta\end{pmatrix}$. On trace donc par B la parallèle au vecteur $\vec u$ dessiné ; $T : y=(1+\beta)(x-\beta)$ (elle coupe l'axe des ordonnées vers $-0{,}89$).
$\mathscr C$ : part de $-\infty$ le long de l'axe des ordonnées (asymptote $x=0$), monte, coupe l'axe des abscisses en B avec la tangente T, atteint son maximum en $A(\alpha,f(\alpha))$ avec une tangente horizontale, puis redescend vers l'axe des abscisses en restant au-dessus. Quelques points : $f(0{,}2)\approx-1{,}15$ ; $f(1)\approx0{,}37$ ; $f(2)\approx0{,}36$ ; $f(3)\approx0{,}20$ ; $f(4)\approx0{,}10$.

---

## Exercice B-SI2 — Bac Sc. de l'informatique 2022, session principale, exercice 4 (6 points)

Énoncé : `docs/bac/sciences-informatique/2022-principale-ex4.md` ($g(x)=2e^x-1$ donnée par sa courbe (C) ; $f(x)=2e^x(e^x-1)$, courbe $(\Gamma)$ ; aire avec paramètre $\alpha$).

Révision (défaut ★6, A4_QUESTIONS) : exercice de bac proposé comme exercice « hard » de révision ; il utilise des chapitres vus plus tard dans l'année : fonction exponentielle, fonction logarithme, intégrales (aires).

### Corrigé

**1)** Sur le graphique, (C) coupe l'axe des abscisses au point d'abscisse $-\ln2$ : $g(-\ln2)=0$ (en effet $2e^{-\ln2}-1=2\times\frac12-1=0$).
(C) est au-dessous de l'axe des abscisses pour $x<-\ln2$ et au-dessus pour $x>-\ln2$ :

| $x$ | $-\infty$ | | $-\ln2$ | | $+\infty$ |
|---|---|---|---|---|---|
| $g(x)$ | | $-$ | $0$ | $+$ | |

**2) a)** $\lim\limits_{x\to-\infty}e^x=0$, donc $\lim\limits_{x\to-\infty}f(x)=2\times0\times(0-1)=0$.
Interprétation : la droite d'équation $y=0$ (l'axe des abscisses) est une asymptote à $(\Gamma)$ au voisinage de $-\infty$.

**b)** $\lim\limits_{x\to+\infty}e^x=+\infty$ donc $\lim\limits_{x\to+\infty}f(x)=+\infty$.
$\frac{f(x)}{x}=2\cdot\frac{e^x}{x}\cdot(e^x-1)$ ; $\frac{e^x}{x}\to+\infty$ et $e^x-1\to+\infty$, donc $\lim\limits_{x\to+\infty}\frac{f(x)}{x}=+\infty$.
Interprétation : $(\Gamma)$ admet au voisinage de $+\infty$ une branche parabolique de direction celle de $(O,\vec j)$.

**3) a)** $f(x)=2e^{2x}-2e^x$ est dérivable sur ℝ et $f'(x)=4e^{2x}-2e^x=2e^x(2e^x-1)=2e^xg(x)$.

**b)** $e^{-\ln2}=\frac12$, donc $f(-\ln2)=2\times\frac12\times\left(\frac12-1\right)=-\frac12$.
$2e^x>0$, donc $f'(x)$ a le signe de $g(x)$ (question 1) :

| $x$ | $-\infty$ | | $-\ln2$ | | $+\infty$ |
|---|---|---|---|---|---|
| $f'(x)$ | | $-$ | $0$ | $+$ | |
| $f$ | $0$ | ↘ | $-\frac12$ | ↗ | $+\infty$ |

**4) a)** $f(x)-g(x)=2e^{2x}-2e^x-2e^x+1=2e^{2x}-4e^x+1$ et
$2\left[(e^x-1)^2-\frac12\right]=2(e^{2x}-2e^x+1)-1=2e^{2x}-4e^x+1$ : l'égalité est vraie pour tout réel x.
Les points communs vérifient $f(x)=g(x)\iff(e^x-1)^2=\frac12\iff e^x-1=\frac{\sqrt2}2$ ou $e^x-1=-\frac{\sqrt2}2\iff e^x=\frac{2+\sqrt2}2$ ou $e^x=\frac{2-\sqrt2}2$ (deux nombres strictement positifs) $\iff x=\ln\frac{2+\sqrt2}2$ ou $x=\ln\frac{2-\sqrt2}2$.
Ordonnées : $g(x)=2e^x-1$, soit $2\cdot\frac{2-\sqrt2}2-1=1-\sqrt2$ et $2\cdot\frac{2+\sqrt2}2-1=1+\sqrt2$.
Donc (C) et $(\Gamma)$ se coupent en $A\left(\ln\frac{2-\sqrt2}2,1-\sqrt2\right)$ et $B\left(\ln\frac{2+\sqrt2}2,1+\sqrt2\right)$ (environ $(-1{,}23\,;-0{,}41)$ et $(0{,}53\,;2{,}41)$).

**b)** $f(0)=2\times1\times(1-1)=0$. $2e^x>0$, donc f a le signe de $e^x-1$, qui est négatif pour $x<0$ et positif pour $x>0$ :

| $x$ | $-\infty$ | | $0$ | | $+\infty$ |
|---|---|---|---|---|---|
| $f(x)$ | | $-$ | $0$ | $+$ | |

**c)** Tracé de $(\Gamma)$ : asymptote $y=0$ à gauche ($(\Gamma)$ est juste au-dessous de l'axe), minimum $\left(-\ln2,-\frac12\right)$ avec tangente horizontale, passage par A, par O, par B, puis branche parabolique verticale. Quelques points : $f(-2)\approx-0{,}23$ ; $f(-1)\approx-0{,}47$ ; $f(0{,}5)\approx2{,}14$ ; $f(0{,}7)\approx4{,}08$.

**5) a)** $f'(x)=4e^{2x}-2e^x$ et $g'(x)=2e^x$, donc $f'(x)-g'(x)=4e^{2x}-4e^x=2(2e^{2x}-2e^x)=2f(x)$, d'où $f(x)=\frac12\left(f'(x)-g'(x)\right)$.
Ainsi $x\mapsto\frac12\left(f(x)-g(x)\right)$ est une primitive de f sur ℝ.

**b)** Sur $[-\ln2,0]$, $f(x)\le0$ (question 4b) : $(\Gamma)$ est au-dessous de l'axe $(O,\vec i)$, donc
$I=-\int_{-\ln2}^{0}f(x)\,dx=-\frac12\Big[f(x)-g(x)\Big]_{-\ln2}^{0}=-\frac12\Big[(f(0)-g(0))-(f(-\ln2)-g(-\ln2))\Big]$
$=-\frac12\Big[(0-1)-\left(-\frac12-0\right)\Big]=-\frac12\times\left(-\frac12\right)=\frac14$ u.a.

**c)** Pour $\alpha<-\ln2$ : sur $[\alpha,-\ln2]$, $f(x)<0$, donc
$I_\alpha=-\int_{\alpha}^{-\ln2}f(x)\,dx=-\frac12\Big[(f(-\ln2)-g(-\ln2))-(f(\alpha)-g(\alpha))\Big]=-\frac12\left[-\frac12-(f(\alpha)-g(\alpha))\right]=\frac12\left(f(\alpha)-g(\alpha)\right)+\frac14$.

**d)** $I_\alpha=I\iff\frac12\left(f(\alpha)-g(\alpha)\right)+\frac14=\frac14\iff f(\alpha)=g(\alpha)$.
D'après 4a), $f(\alpha)=g(\alpha)\iff\alpha=\ln\frac{2-\sqrt2}2$ ou $\alpha=\ln\frac{2+\sqrt2}2$.
Or $\ln\frac{2+\sqrt2}2>0>-\ln2$ ne convient pas, et $\frac{2-\sqrt2}2\approx0{,}29<\frac12$ donne $\ln\frac{2-\sqrt2}2<\ln\frac12=-\ln2$ : il convient.
Donc $I_\alpha=I\iff\alpha=\ln\frac{2-\sqrt2}2$ (l'abscisse du point A).

**e)** Sur la figure : D est la région entre l'axe des abscisses (en haut) et $(\Gamma)$ (en bas), de $x=-\ln2$ à $x=0$ ; $D_\alpha$ est la région entre l'axe des abscisses et $(\Gamma)$, de $x=\ln\frac{2-\sqrt2}2\approx-1{,}23$ (verticale passant par A) à $x=-\ln2$. Les deux domaines ont la même aire $\frac14$ u.a.
