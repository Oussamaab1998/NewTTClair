# 4ème année (Bac) — Exercices du bac Sciences de l'informatique (analyse) : corrigés

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** des exercices de bac retenus comme exercice « hard » de la section Sciences de l'informatique pour les chapitres d'analyse. Les **énoncés exacts** sont transcrits dans `docs/bac/sciences-informatique/` (lien en tête de chaque exercice) ; ils ne sont pas répétés ici.
- Slots :
  - Exercice B1 (bac SI 2022 principale, ex. 3) : `4s-si.suites-reelles` (avec `4s-si.fonction-logarithme`) ;
  - Exercice B2 (bac SI 2026 contrôle, ex. 4) : `4s-si.fonction-logarithme` (avec `4s-si.integrales`, `4s-si.derivation-primitives`) ;
  - Exercice B3 (bac SI 2023 principale, ex. 4) : `4s-si.fonction-exponentielle` (avec `4s-si.integrales`, `4s-si.derivation-primitives`).
- Sources : `docs/content/sources/4s-si.md`, section 5 (liste des sujets).
- Outils : suites (récurrence, monotonie, convergence), fonctions ln et exp et leurs limites usuelles, dérivées, tableau de variation, théorème des valeurs intermédiaires, intégration par parties, primitives.
- Toutes les valeurs sont vérifiées par `check_bac_si.py` (fractions exactes quand c'est possible ; ln et exp en flottant avec tolérance ; dérivées comparées aux différences finies ; intégrales par la méthode de Simpson ; α par changement de signe ; suites par itération).

---

## Exercice B1 — Bac Info 2022, session principale, exercice 3 (4 points)

Énoncé : `docs/bac/sciences-informatique/2022-principale-ex3.md` (suite $U_{n+1}=e^{-n}U_n$, $V_n=\ln U_n$).

Chapitres vus plus tard dans l'année de cette section, utilisés ici (exercice de bac gardé en « révision », défaut ★6 de `docs/content/A4_QUESTIONS.md`) : `4s-si.fonction-logarithme` et `4s-si.fonction-exponentielle` (V_n = ln U_n, e^{−n}) ; les suites sont le 1ᵉʳ chapitre.

### Corrigé

**1) a)** Avec $n=0$ : $U_1=e^{0}U_0=1\times1=1$.
Avec $n=1$ : $U_2=e^{-1}U_1=e^{-1}=\dfrac1e$.

**b)** Soit la propriété $P(n)$ : « $U_n>0$ ».
- Initialisation : $U_0=1>0$, donc $P(0)$ est vraie.
- Hérédité : soit $n\in\mathbb N$ tel que $U_n>0$. Comme $e^{-n}>0$ (une exponentielle est toujours strictement positive), $U_{n+1}=e^{-n}U_n$ est le produit de deux réels strictement positifs, donc $U_{n+1}>0$.
- Conclusion : pour tout $n\in\mathbb N$, $U_n>0$.

**c)** Pour $n\in\mathbb N$, $-n\le0$ ; la fonction exponentielle est croissante sur $\mathbb R$, donc $e^{-n}\le e^{0}=1$.
Alors $U_{n+1}-U_n=e^{-n}U_n-U_n=U_n\,(e^{-n}-1)$.
Or $U_n>0$ (question b) et $e^{-n}-1\le0$, donc $U_{n+1}-U_n\le0$ : la suite $(U_n)$ est décroissante.
(Remarque : $U_1=U_0=1$, puis la suite est strictement décroissante à partir du rang 1.)

**d)** La suite $(U_n)$ est décroissante (question c) et minorée par 0 (question b), donc elle est convergente.

**2) a)** Pour tout $n$, $U_n>0$ donc $V_n=\ln(U_n)$ est bien défini, et
$V_{n+1}=\ln(U_{n+1})=\ln(e^{-n}U_n)=\ln(e^{-n})+\ln(U_n)=-n+V_n$.
Donc $V_{n+1}-V_n=-n$.

**b)** Par récurrence, soit $Q(n)$ : « $V_n=\dfrac{-n(n-1)}{2}$ ».
- Initialisation : $V_0=\ln(U_0)=\ln1=0$ et $\dfrac{-0\times(0-1)}{2}=0$. $Q(0)$ est vraie.
- Hérédité : supposons $V_n=\dfrac{-n(n-1)}{2}$. D'après 2)a), $V_{n+1}=V_n-n=\dfrac{-n(n-1)-2n}{2}=\dfrac{-n(n-1+2)}{2}=\dfrac{-n(n+1)}{2}=\dfrac{-(n+1)\big((n+1)-1\big)}{2}$. $Q(n+1)$ est vraie.
- Conclusion : pour tout $n\in\mathbb N$, $V_n=\dfrac{-n(n-1)}{2}$.

(Autre méthode : en sommant les égalités $V_{k+1}-V_k=-k$ pour $k=0,\dots,n-1$, on obtient $V_n-V_0=-(0+1+\dots+(n-1))=-\dfrac{n(n-1)}{2}$, et $V_0=0$.)

**3) a)** $V_n=\ln(U_n)$ équivaut à $U_n=e^{V_n}$, donc pour tout $n\in\mathbb N$ : $U_n=e^{-\frac{n(n-1)}{2}}$.
(Contrôle : $U_2=e^{-1}$, conforme à 1)a).)

**b)** $\lim\limits_{n\to+\infty}\dfrac{-n(n-1)}{2}=-\infty$ (c'est $-\frac12n^2+\frac12n$, polynôme de terme dominant $-\frac12n^2$) et $\lim\limits_{X\to-\infty}e^{X}=0$.
Donc $\lim\limits_{n\to+\infty}U_n=0$.

---

## Exercice B2 — Bac Info 2026, session de contrôle, exercice 4 (7 points)

Énoncé : `docs/bac/sciences-informatique/2026-controle-ex4.md` ($f(x)=(ax+b)\ln(x+3)$, courbe de $f'$ en annexe, aire).

Chapitres vus plus tard dans l'année de cette section, utilisés ici (exercice de bac gardé en « révision », défaut ★6 de `docs/content/A4_QUESTIONS.md`) : `4s-si.integrales` (question 4, aire par parties), vu après ln et exp.

### Corrigé

**I. 1)** Les fonctions $x\mapsto ax+b$ et $x\mapsto\ln(x+3)$ sont dérivables sur $]-3,+\infty[$ (pour la seconde, $x+3>0$ et $x\mapsto x+3$ est dérivable et strictement positive). Donc $f$, leur produit, est dérivable sur $]-3,+\infty[$ et
$f'(x)=a\ln(x+3)+(ax+b)\times\dfrac{1}{x+3}=a\ln(x+3)+\dfrac{ax+b}{x+3}$.

**2) a)** $(\mathcal C)$ passe par $O$ : $f(0)=0$, c'est-à-dire $b\ln3=0$ ; comme $\ln3\neq0$, $b=0$.
La tangente au point d'abscisse $-2$ a pour coefficient directeur $-2$ : $f'(-2)=-2$.
Or $f'(-2)=a\ln1+\dfrac{-2a+b}{1}=-2a+b=-2a$. Donc $-2a=-2$, soit $a=1$.
(Contrôle : $f(-2)=(-2)\ln1=0$ et le point $(-2\,;0)$ vérifie bien $y=-2x-4$.)
Ainsi $f(x)=x\ln(x+3)$.

**b)** $\lim\limits_{x\to+\infty}x=+\infty$ et $\lim\limits_{x\to+\infty}\ln(x+3)=+\infty$, donc $\lim\limits_{x\to+\infty}f(x)=+\infty$.
Pour $x>0$ : $\dfrac{f(x)}{x}=\ln(x+3)$, donc $\lim\limits_{x\to+\infty}\dfrac{f(x)}{x}=+\infty$.
Interprétation : $(\mathcal C)$ admet au voisinage de $+\infty$ une branche parabolique de direction celle de l'axe des ordonnées $(O,\vec j)$.

**c)** $\lim\limits_{x\to-3^+}x=-3$ et $\lim\limits_{x\to-3^+}(x+3)=0^+$, donc $\lim\limits_{x\to-3^+}\ln(x+3)=-\infty$.
Par produit, $\lim\limits_{x\to-3^+}f(x)=(-3)\times(-\infty)=+\infty$.
Interprétation : la droite d'équation $x=-3$ est une asymptote verticale à $(\mathcal C)$.

**II. 1) a)** Le point $A(\alpha\,;0)$ est sur $(\Gamma)$, courbe de $f'$ : donc $f'(\alpha)=0$.
Interprétation : $(\mathcal C)$ admet au point $B(\alpha,f(\alpha))$ une tangente horizontale (parallèle à l'axe des abscisses).

**b)** Par lecture graphique : $(\Gamma)$ est au-dessous de l'axe des abscisses sur $]-3,\alpha[$ et au-dessus sur $]\alpha,+\infty[$. Donc :
- $f'(x)<0$ pour $x\in\,]-3,\alpha[$ ;
- $f'(\alpha)=0$ ;
- $f'(x)>0$ pour $x\in\,]\alpha,+\infty[$.

(On lit $\alpha\approx-1{,}15$.)

**2)** Tableau de variation de $f$ :

| $x$ | $-3$ | | $\alpha$ | | $+\infty$ |
|---|---|---|---|---|---|
| $f'(x)$ | | $-$ | $0$ | $+$ | |
| $f(x)$ | $+\infty$ | ↘ | $f(\alpha)$ | ↗ | $+\infty$ |

$f$ est strictement décroissante sur $]-3,\alpha]$ et strictement croissante sur $[\alpha,+\infty[$ ; $f(\alpha)$ est le minimum de $f$.
(Comme $f'(\alpha)=0$ donne $\ln(\alpha+3)=-\dfrac{\alpha}{\alpha+3}$, on a $f(\alpha)=-\dfrac{\alpha^2}{\alpha+3}\approx-0{,}71$, ce qui correspond au point $B$ de l'annexe.)

**3)** Pour le tracé : asymptote verticale $x=-3$ ; $(\mathcal C)$ passe par $(-2\,;0)$ (où elle est tangente à $T$), par $B(\alpha\,;f(\alpha))\approx(-1{,}15\,;-0{,}71)$ avec tangente horizontale, par $O$ (tangente de coefficient directeur $f'(0)=\ln3\approx1{,}1$) ; branche parabolique de direction $(O,\vec j)$ en $+\infty$. $T$ passe par $(-2\,;0)$ et $(0\,;-4)$.
($f'$ est croissante, $(\Gamma)$ monte : $(\mathcal C)$ est au-dessus de chacune de ses tangentes, en particulier au-dessus de $T$.)

**4) a)** On pose $u(x)=\ln(x+3)$, $u'(x)=\dfrac1{x+3}$ ; $v'(x)=x$, $v(x)=\dfrac{x^2}2$. Les fonctions $u$, $v$ sont dérivables à dérivées continues sur $[-2,0]$.
$\displaystyle\int_{-2}^{0}x\ln(x+3)\,dx=\Big[\frac{x^2}{2}\ln(x+3)\Big]_{-2}^{0}-\int_{-2}^{0}\frac{x^2}{2}\cdot\frac{1}{x+3}\,dx$.
Or $\Big[\dfrac{x^2}{2}\ln(x+3)\Big]_{-2}^{0}=0-2\ln1=0$. Donc $\displaystyle\int_{-2}^{0}f(x)\,dx=-\frac12\int_{-2}^{0}\frac{x^2}{x+3}\,dx$.

**b)** Pour $x\in\,]-3,+\infty[$ : $x-3+\dfrac{9}{x+3}=\dfrac{(x-3)(x+3)+9}{x+3}=\dfrac{x^2-9+9}{x+3}=\dfrac{x^2}{x+3}$.

**c)** $\displaystyle\int_{-2}^{0}\frac{x^2}{x+3}\,dx=\int_{-2}^{0}\Big(x-3+\frac{9}{x+3}\Big)dx=\Big[\frac{x^2}{2}-3x+9\ln(x+3)\Big]_{-2}^{0}=9\ln3-(2+6+0)=9\ln3-8$.
Donc $\displaystyle\int_{-2}^{0}f(x)\,dx=-\frac12(9\ln3-8)=4-\frac92\ln3$.
Sur $[-2,0]$ : $x\le0$ et $x+3\ge1$ donc $\ln(x+3)\ge0$ ; ainsi $f(x)\le0$ et $(\mathcal C)$ est au-dessous de l'axe des abscisses. L'aire vaut donc
$\mathcal A=-\displaystyle\int_{-2}^{0}f(x)\,dx=\frac92\ln3-4\approx0{,}944$ unité d'aire.

---

## Exercice B3 — Bac Info 2023, session principale, exercice 4 (6 points)

Énoncé : `docs/bac/sciences-informatique/2023-principale-ex4.md` ($g(x)=e^{2x}-2x$, $f(x)=\frac12e^{2x}-x^2+\frac12$, α, inflexion, aire).

Chapitres vus plus tard dans l'année de cette section, utilisés ici (exercice de bac gardé en « révision », défaut ★6 de `docs/content/A4_QUESTIONS.md`) : `4s-si.integrales` (question 6, aire), vu après exp.

### Corrigé

**1) a)** $g$ est dérivable sur $\mathbb R$ et $g'(x)=2e^{2x}-2=2(e^{2x}-1)$.
$e^{2x}-1>0\iff e^{2x}>e^0\iff 2x>0\iff x>0$. Donc $g'(x)<0$ sur $]-\infty,0[$, $g'(0)=0$, $g'(x)>0$ sur $]0,+\infty[$.

| $x$ | $-\infty$ | | $0$ | | $+\infty$ |
|---|---|---|---|---|---|
| $g'(x)$ | | $-$ | $0$ | $+$ | |
| $g(x)$ | | ↘ | $1$ | ↗ | |

$g$ est strictement décroissante sur $]-\infty,0]$ et strictement croissante sur $[0,+\infty[$ ; $g(0)=e^0-0=1$.

**b)** D'après le tableau, $g$ admet en $0$ un minimum égal à $g(0)=1$ : pour tout $x\in\mathbb R$, $g(x)\ge1>0$.

**2) a)** $\lim\limits_{x\to-\infty}e^{2x}=0$ et $\lim\limits_{x\to-\infty}(-x^2)=-\infty$, donc $\lim\limits_{x\to-\infty}f(x)=-\infty$.
Pour $x\neq0$ : $\dfrac{f(x)}{x}=\dfrac{e^{2x}}{2x}-x+\dfrac{1}{2x}$. En $-\infty$ : $\dfrac{e^{2x}}{2x}\to0$, $-x\to+\infty$, $\dfrac1{2x}\to0$. Donc $\lim\limits_{x\to-\infty}\dfrac{f(x)}{x}=+\infty$.
Interprétation : $(C)$ admet au voisinage de $-\infty$ une branche parabolique de direction celle de l'axe des ordonnées $(O,\vec j)$.

**b)** Pour $x\neq0$ : $x^2\Big[\dfrac12\Big(\dfrac{e^x}{x}\Big)^2-1\Big]+\dfrac12=x^2\cdot\dfrac{e^{2x}}{2x^2}-x^2+\dfrac12=\dfrac12e^{2x}-x^2+\dfrac12=f(x)$.

**c)** $\lim\limits_{x\to+\infty}\dfrac{e^x}{x}=+\infty$, donc $\dfrac12\Big(\dfrac{e^x}{x}\Big)^2-1\to+\infty$, et $x^2\to+\infty$ : $\lim\limits_{x\to+\infty}f(x)=+\infty$.
Pour $x>0$ : $\dfrac{f(x)}{x}=x\Big[\dfrac12\Big(\dfrac{e^x}{x}\Big)^2-1\Big]+\dfrac{1}{2x}$, et $x\to+\infty$, le crochet $\to+\infty$, $\dfrac1{2x}\to0$ : $\lim\limits_{x\to+\infty}\dfrac{f(x)}{x}=+\infty$.
Interprétation : $(C)$ admet au voisinage de $+\infty$ une branche parabolique de direction celle de l'axe des ordonnées $(O,\vec j)$.

**3) a)** $x\mapsto e^{2x}$ et $x\mapsto -x^2+\frac12$ sont dérivables sur $\mathbb R$, donc $f$ aussi, et $f'(x)=\dfrac12\times2e^{2x}-2x=e^{2x}-2x=g(x)$.

**b)** $f'(x)=g(x)>0$ pour tout $x$ (question 1b) : $f$ est strictement croissante sur $\mathbb R$.

| $x$ | $-\infty$ | | $+\infty$ |
|---|---|---|---|
| $f'(x)$ | | $+$ | |
| $f(x)$ | $-\infty$ | ↗ | $+\infty$ |

**c)** $f$ est continue et strictement croissante sur $\mathbb R$, donc elle réalise une bijection de $\mathbb R$ sur $f(\mathbb R)=\,]-\infty,+\infty[\,=\mathbb R$. Comme $0\in\mathbb R$, l'équation $f(x)=0$ admet une unique solution $\alpha$ : $(C)$ coupe l'axe des abscisses en un unique point d'abscisse $\alpha$.
$f(-0{,}8)=\frac12e^{-1{,}6}-0{,}64+0{,}5\approx-0{,}039<0$ et $f(-0{,}7)=\frac12e^{-1{,}4}-0{,}49+0{,}5\approx0{,}133>0$.
Donc $f(-0{,}8)<f(\alpha)<f(-0{,}7)$ et, $f$ étant strictement croissante, $-0{,}8<\alpha<-0{,}7$.

**4) a)** $f'=g$ est dérivable et $f''(x)=g'(x)=2(e^{2x}-1)$. D'après 1)a), $f''$ s'annule en $0$ en changeant de signe (négative avant, positive après). De plus $f(0)=\frac12-0+\frac12=1$.
Donc le point $I(0,1)$ est un point d'inflexion de $(C)$.

**b)** $T : y=f'(0)(x-0)+f(0)$ avec $f'(0)=g(0)=1$ et $f(0)=1$ : $T : y=x+1$.

**5)** Pour le tracé : $f$ croissante ; $(C)$ passe par $(\alpha\,;0)$ avec $\alpha\approx-0{,}78$, par $I(0\,;1)$ où elle traverse $T$ ($(C)$ au-dessous de $T$ pour $x<0$, au-dessus pour $x>0$, car $f$ est concave puis convexe) ; branches paraboliques de direction $(O,\vec j)$ en $-\infty$ et en $+\infty$. Quelques points : $f(-1)\approx-0{,}43$, $f(0{,}5)\approx1{,}61$, $f(1)\approx3{,}19$. $T$ passe par $(-1\,;0)$ et $(0\,;1)$.

**6)** Sur $[0,1]$, $f$ est croissante donc $f(x)\ge f(0)=1>0$ : $(C)$ est au-dessus de l'axe des abscisses.
$\mathcal A=\displaystyle\int_0^1f(x)\,dx$. Une primitive de $f$ sur $\mathbb R$ est $F(x)=\dfrac14e^{2x}-\dfrac{x^3}{3}+\dfrac x2$.
$\mathcal A=F(1)-F(0)=\Big(\dfrac{e^2}{4}-\dfrac13+\dfrac12\Big)-\dfrac14=\dfrac{e^2}{4}-\dfrac1{12}\approx1{,}764$ unité d'aire.
