# 4ème année (Bac) — Exercices du bac Sciences techniques, analyse : corrigés

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** d'exercices d'analyse du bac Sciences techniques. Les **énoncés exacts** sont transcrits dans `docs/bac/sciences-techniques/` (lien en tête de chaque exercice) ; ils ne sont pas répétés ici.
- Slots :
  - Exercice B1 (bac ST 2022 contrôle, ex. 3) : `4s-st.suites-reelles` ;
  - Exercice B2 (bac ST 2022 contrôle, ex. 4) : `4s-st.fonction-logarithme` (autres : `4s-st.etude-de-fonctions`, `4s-st.integrales`) ;
  - Exercice B3 (bac ST 2025 contrôle, ex. 4) : `4s-st.fonction-exponentielle` (autres : `4s-st.etude-de-fonctions`, `4s-st.integrales`, `4s-st.suites-reelles`).
- Outils : suites (récurrence, suites monotones bornées, suites géométriques), fonctions ln et exp, limites usuelles, théorème des valeurs intermédiaires (bijection), intégrales et aires. En section Sciences techniques les théorèmes du cours sont admis ; « par récurrence » est demandé par son nom.
- Toutes les valeurs sont vérifiées par `check_bac_st.py` (fractions exactes pour les suites ; pour ln et exp : différences finies, intégration de Simpson, évaluation loin, changement de signe, grilles).

---

## Exercice B1 — Bac Technique 2022, session de contrôle, exercice 3 (4 points)

Énoncé : `docs/bac/sciences-techniques/2022-controle-ex3.md` (suite $u_{n+1}=\frac{\sqrt{3u_n^2+4}}2$, $u_0=\frac32$).

### Corrigé

**1) a)** Montrons par récurrence que pour tout $n\in\mathbb N$, $0<u_n<2$.
- Initialisation : $u_0=\frac32$ et $0<\frac32<2$.
- Hérédité : supposons $0<u_n<2$ pour un entier $n$. Alors $0<u_n^2<4$, donc $0<3u_n^2<12$ et $4<3u_n^2+4<16$. La fonction racine carrée est strictement croissante sur $[0,+\infty[$, donc $2<\sqrt{3u_n^2+4}<4$, puis $1<\frac{\sqrt{3u_n^2+4}}2<2$, c'est-à-dire $1<u_{n+1}<2$, donc $0<u_{n+1}<2$.
- Conclusion : pour tout $n\in\mathbb N$, $0<u_n<2$.

**b)** Pour tout $n$ : $u_{n+1}^2=\frac{3u_n^2+4}{4}$, donc
$u_{n+1}^2-u_n^2=\frac{3u_n^2+4-4u_n^2}{4}=\frac{4-u_n^2}{4}$.

**c)** D'après 1a), $u_n^2<4$, donc $4-u_n^2>0$ et $u_{n+1}^2-u_n^2>0$.
Or $u_{n+1}^2-u_n^2=(u_{n+1}-u_n)(u_{n+1}+u_n)$ avec $u_{n+1}+u_n>0$ (termes positifs), donc $u_{n+1}-u_n>0$ : la suite $(u_n)$ est strictement croissante.
Elle est croissante et majorée par $2$ : elle est convergente. Notons $\ell$ sa limite.
On a $\frac32\le u_n<2$, donc $\frac32\le\ell\le2$. La fonction $x\mapsto\frac{\sqrt{3x^2+4}}2$ est continue sur $\mathbb R$, donc $\ell=\frac{\sqrt{3\ell^2+4}}2$, d'où $4\ell^2=3\ell^2+4$, $\ell^2=4$, et comme $\ell>0$ : $\ell=2$.
$\lim\limits_{n\to+\infty}u_n=2$.

**2) a)** Pour tout $n$ : $v_{n+1}=u_{n+1}^2-4=\frac{3u_n^2+4}{4}-4=\frac{3u_n^2-12}{4}=\frac34(u_n^2-4)=\frac34v_n$.
Donc $(v_n)$ est une suite géométrique de raison $\frac34$, de premier terme $v_0=u_0^2-4=\frac94-4=-\frac74$.

**b)** Pour tout $n\in\mathbb N$ : $v_n=v_0\left(\frac34\right)^n=-\frac74\left(\frac34\right)^n$.

**c)** $u_n^2=v_n+4=4-\frac74\left(\frac34\right)^n$. Comme $u_n>0$ (1a) : $u_n=\sqrt{4-\frac74\times\left(\frac34\right)^n}$.

**3)** $S_n=\sum_{k=0}^n u_k^2=\sum_{k=0}^n(4+v_k)=4(n+1)+\sum_{k=0}^n v_k$.
$\sum_{k=0}^n v_k=v_0\times\frac{1-\left(\frac34\right)^{n+1}}{1-\frac34}=-\frac74\times4\left(1-\left(\frac34\right)^{n+1}\right)=-7\left(1-\left(\frac34\right)^{n+1}\right)$.
Donc $S_n=-7\times\left(1-\left(\frac34\right)^{n+1}\right)+4(n+1)$.
Ensuite $\frac{S_n}{n}=\frac{-7\left(1-\left(\frac34\right)^{n+1}\right)}{n}+\frac{4(n+1)}{n}$ (pour $n\ge1$).
Comme $0<\frac34<1$, $\left(\frac34\right)^{n+1}\to0$, donc le numérateur du premier terme tend vers $-7$ et le premier terme tend vers $0$ ; et $\frac{4(n+1)}n=4+\frac4n\to4$.
$\lim\limits_{n\to+\infty}\frac{S_n}{n}=4$.

---

## Exercice B2 — Bac Technique 2022, session de contrôle, exercice 4 (6,5 points)

Énoncé : `docs/bac/sciences-techniques/2022-controle-ex4.md` ($g(x)=x^2+2-2\ln x$, $f(x)=x+\frac{2\ln x}x$, tangente parallèle à $y=x$, aire $(\ln\lambda)^2$).

Chapitres vus plus tard dans l'année de cette section, utilisés ici (exercice de bac gardé en « révision », défaut ★6 de `docs/content/A4_QUESTIONS.md`) : `4s-st.integrales` (question 6, aire I(λ)), vu après ln et exp.

### Corrigé

**1) a)** D'après le tableau de signe de $g'$ : $g$ est strictement décroissante sur $]0,1]$ et strictement croissante sur $[1,+\infty[$.
(Pour mémoire : $g'(x)=2x-\frac2x=\frac{2(x^2-1)}{x}$.)

**b)** $g(1)=1+2-2\ln1=3$.
D'après a), $g$ admet en $1$ un minimum égal à $g(1)=3$ : pour tout $x>0$, $g(x)\ge3>0$.

**2) a)** En $0^+$ : $\ln x\to-\infty$ et $\frac1x\to+\infty$, donc $\frac{2\ln x}{x}=2\ln x\times\frac1x\to-\infty$ ; comme $x\to0$ : $\lim\limits_{x\to0^+}f(x)=-\infty$.
En $+\infty$ : $\lim\limits_{x\to+\infty}\frac{\ln x}{x}=0$, donc $\frac{2\ln x}x\to0$ et $\lim\limits_{x\to+\infty}f(x)=+\infty$.

**b)** $f$ est dérivable sur $]0,+\infty[$ et
$f'(x)=1+2\times\frac{\frac1x\times x-\ln x}{x^2}=1+\frac{2-2\ln x}{x^2}=\frac{x^2+2-2\ln x}{x^2}=\frac{g(x)}{x^2}$.

**c)** $g(x)>0$ et $x^2>0$, donc $f'(x)>0$ : $f$ est strictement croissante sur $]0,+\infty[$.

| $x$ | $0$ | | $+\infty$ |
|---|---|---|---|
| $f'(x)$ | ‖ | $+$ | |
| $f(x)$ | ‖ $-\infty$ | $\nearrow$ | $+\infty$ |

**d)** $f$ est continue et strictement croissante sur $]0,+\infty[$ : elle réalise une bijection de $]0,+\infty[$ sur $\left]\lim_{0^+}f,\lim_{+\infty}f\right[=\mathbb R$. Comme $0\in\mathbb R$, l'équation $f(x)=0$ admet une solution unique $\alpha$ dans $]0,+\infty[$.

**e)** $f(0{,}7)=0{,}7+\frac{2\ln0{,}7}{0{,}7}\approx-0{,}32<0$ et $f(0{,}8)=0{,}8+\frac{2\ln0{,}8}{0{,}8}\approx0{,}24>0$.
$f(0{,}7)<f(\alpha)<f(0{,}8)$ et $f$ est strictement croissante, donc $0{,}7<\alpha<0{,}8$ ($\alpha\approx0{,}75$).

**3) a)** $f(x)-x=\frac{2\ln x}{x}$ et $\lim\limits_{x\to+\infty}\frac{2\ln x}x=0$ : la droite $\Delta : y=x$ est asymptote à $(C)$ au voisinage de $+\infty$.

**b)** $f(x)-x=\frac{2\ln x}x$ a le signe de $\ln x$ (car $x>0$) :
- sur $]0,1[$, $\ln x<0$ : $(C)$ est au-dessous de $\Delta$ ;
- en $x=1$ : $(C)$ et $\Delta$ se coupent au point $(1,1)$ ;
- sur $]1,+\infty[$, $\ln x>0$ : $(C)$ est au-dessus de $\Delta$.

**4) a)** $f(e)=e+\frac{2\ln e}{e}=e+\frac2e$ et $f'(e)=\frac{g(e)}{e^2}=\frac{e^2+2-2}{e^2}=1$.
$T : y=f'(e)(x-e)+f(e)=x-e+e+\frac2e$, soit $T : y=x+\frac2e$.
$T$ et $\Delta$ ont le même coefficient directeur $1$ : $T\,/\!/\,\Delta$ (et $T\ne\Delta$ car $\frac2e\neq0$).

**b)** Pour $x>0$ : $f(x)-\left(x+\frac2e\right)=\frac{2\ln x}x-\frac2e=\frac{2e\ln x-2x}{ex}=\frac{2}{ex}(e\ln x-x)$.
**Coquille du sujet.** L'énoncé imprime $\frac2x(e\ln x-x)$, ce qui est faux (en $x=3$ : membre de gauche $\approx-0{,}0034$, expression imprimée $\approx-0{,}0091$). L'égalité juste est $f(x)-\left(x+\frac2e\right)=\frac{2}{e\,x}(e\ln x-x)$. Le signe est le même, la suite (4d) n'en dépend pas.

> Pour l'application et pour tout élève : poser la question sous sa forme corrigée, « Vérifier que $f(x)-\left(x+\frac2e\right)=\frac{2}{e\,x}(e\ln x-x)$ », avec une note visible « coquille du sujet officiel : le facteur $\frac1e$ manque ». Ne jamais demander de vérifier l'égalité imprimée.

**c)** $h$ est dérivable sur $]0,+\infty[$ : $h'(x)=\frac ex-1=\frac{e-x}{x}$, du signe de $e-x$.
$h$ est strictement croissante sur $]0,e]$ et strictement décroissante sur $[e,+\infty[$.
$h(e)=e\ln e-e=0$.

**d)** D'après c), $h$ admet en $e$ un maximum égal à $0$ : $h(x)\le0$ pour tout $x>0$.
Comme $\frac{2}{ex}>0$, $f(x)-\left(x+\frac2e\right)=\frac2{ex}h(x)\le0$ : $(C)$ est au-dessous de $T$ (avec contact au point $A$).

**5)** Sur la figure 2 : tracer $T$, parallèle à $\Delta$ passant par $A(e\,;\,e+\frac2e)\approx(2{,}72\,;\,3{,}45)$ (elle coupe l'axe des ordonnées en $\frac2e\approx0{,}74$).
Tracer $(C)$ : asymptote verticale l'axe des ordonnées ($\lim_{0^+}f=-\infty$), coupe l'axe des abscisses en $\alpha\approx0{,}75$, passe par $(1,1)$ sur $\Delta$, au-dessous de $\Delta$ sur $]0,1[$ puis au-dessus, tangente à $T$ en $A$ et au-dessous de $T$, puis se rapproche de $\Delta$ en $+\infty$.
Quelques points : $f(0{,}5)\approx-2{,}27$ ; $f(2)\approx2{,}69$ ; $f(4)\approx4{,}69$ ; $f(6)\approx6{,}60$.

**6) a)** L'aire est $I(\lambda)=\left|\int_1^\lambda\left(f(x)-x\right)dx\right|$ u.a., car $f(x)-x$ garde un signe constant entre $1$ et $\lambda$ (3b). Une primitive de $f(x)-x=2\times\frac1x\times\ln x$ est $(\ln x)^2$ (forme $2u'u$).
- Si $\lambda\ge1$ : $f(x)-x\ge0$ sur $[1,\lambda]$, $I(\lambda)=\int_1^\lambda\frac{2\ln x}x\,dx=\left[(\ln x)^2\right]_1^\lambda=(\ln\lambda)^2$.
- Si $0<\lambda<1$ : $f(x)-x\le0$ sur $[\lambda,1]$, $I(\lambda)=\int_\lambda^1\left(x-f(x)\right)dx=-\left[(\ln x)^2\right]_\lambda^1=(\ln\lambda)^2$.
Donc pour tout $\lambda>0$, $I(\lambda)=(\ln\lambda)^2$ (u.a., le repère est orthonormé).

**b)** $I\!\left(\frac1\lambda\right)=\left(\ln\frac1\lambda\right)^2=(-\ln\lambda)^2=(\ln\lambda)^2=I(\lambda)$.

**c)** $I(\lambda)=2\iff(\ln\lambda)^2=2\iff\ln\lambda=\sqrt2$ ou $\ln\lambda=-\sqrt2\iff\lambda=e^{\sqrt2}$ ou $\lambda=e^{-\sqrt2}$.
(Valeurs approchées : $e^{\sqrt2}\approx4{,}11$ et $e^{-\sqrt2}\approx0{,}24$ ; elles sont inverses l'une de l'autre, conformément à b).)

---

## Exercice B3 — Bac Technique 2025, session de contrôle, exercice 4 (6 points)

Énoncé : `docs/bac/sciences-techniques/2025-controle-ex4.md` ($f(x)=e^{2x}-e^x-x$, aire $\frac12(e^\lambda-1)^2$, suite $u_{n+1}=u_n+f(u_n)$).

Chapitres vus plus tard dans l'année de cette section, utilisés ici (exercice de bac gardé en « révision », défaut ★6 de `docs/content/A4_QUESTIONS.md`) : `4s-st.integrales` (question 5, aire) et `4s-st.suites-reelles` (question 6), vus après exp.

### Corrigé

**1) a)** $\lim\limits_{x\to-\infty}e^{2x}=0$, $\lim\limits_{x\to-\infty}e^x=0$ et $\lim\limits_{x\to-\infty}(-x)=+\infty$, donc $\lim\limits_{x\to-\infty}f(x)=+\infty$.

**b)** $f(x)-(-x)=e^{2x}-e^x$ et $\lim\limits_{x\to-\infty}(e^{2x}-e^x)=0$ : la droite $\Delta : y=-x$ est asymptote à $(C_f)$ au voisinage de $-\infty$.

**c)** $f(x)-(-x)=e^{2x}-e^x=e^x(e^x-1)$, du signe de $e^x-1$ car $e^x>0$ :
- sur $]-\infty,0[$, $e^x<1$ : $(C_f)$ est au-dessous de $\Delta$ ;
- en $x=0$ : $(C_f)$ et $\Delta$ se coupent au point $O(0,0)$ ;
- sur $]0,+\infty[$, $e^x>1$ : $(C_f)$ est au-dessus de $\Delta$.

**2)** Pour $x\ne0$ : $f(x)=e^{2x}\left(1-e^{-x}-xe^{-2x}\right)$. En $+\infty$ : $e^{-x}\to0$ et $xe^{-2x}=\frac{x}{e^{2x}}\to0$, donc la parenthèse tend vers $1$ et $e^{2x}\to+\infty$ : $\lim\limits_{x\to+\infty}f(x)=+\infty$.
$\frac{f(x)}x=\frac{e^x}{x}\left(e^x-1\right)-1$ ; $\lim\limits_{x\to+\infty}\frac{e^x}x=+\infty$ et $e^x-1\to+\infty$, donc $\lim\limits_{x\to+\infty}\frac{f(x)}x=+\infty$.
Interprétation : $(C_f)$ admet au voisinage de $+\infty$ une branche parabolique de direction celle de $(O,\vec j)$ (l'axe des ordonnées).

**3) a)** $f$ est dérivable sur $\mathbb R$ : $f'(x)=2e^{2x}-e^x-1$.
Et $(e^x-1)(2e^x+1)=2e^{2x}+e^x-2e^x-1=2e^{2x}-e^x-1$. Donc $f'(x)=(e^x-1)(2e^x+1)$.

**b)** $2e^x+1>0$, donc $f'(x)$ a le signe de $e^x-1$ : $f'(x)<0$ sur $]-\infty,0[$, $f'(0)=0$, $f'(x)>0$ sur $]0,+\infty[$. $f(0)=1-1-0=0$.

| $x$ | $-\infty$ | | $0$ | | $+\infty$ |
|---|---|---|---|---|---|
| $f'(x)$ | | $-$ | $0$ | $+$ | |
| $f(x)$ | $+\infty$ | $\searrow$ | $0$ | $\nearrow$ | $+\infty$ |

**c)** D'après le tableau, $f$ admet en $0$ un minimum absolu égal à $f(0)=0$ : pour tout $x\in\mathbb R$, $f(x)\ge0$.

**4)** Tracer $\Delta : y=-x$ ; $(C_f)$ passe par $O$ avec une tangente horizontale ($f'(0)=0$), reste au-dessus de l'axe des abscisses, s'approche de $\Delta$ par en dessous vers $-\infty$, et monte très vite vers $+\infty$ (branche parabolique verticale).
Quelques points : $f(-2)\approx1{,}88$ ; $f(-1)\approx0{,}77$ ; $f(0{,}5)\approx0{,}57$ ; $f(1)\approx3{,}67$.

**5) a)** Pour $\lambda<0$, sur $[\lambda,0]$ la courbe est au-dessous de $\Delta$ (1c), donc
$A_\lambda=\int_\lambda^0\left(-x-f(x)\right)dx=\int_\lambda^0\left(e^x-e^{2x}\right)dx=\left[e^x-\frac12e^{2x}\right]_\lambda^0$ u.a.
$=\left(1-\frac12\right)-\left(e^\lambda-\frac12e^{2\lambda}\right)=\frac12\left(e^{2\lambda}-2e^\lambda+1\right)=\frac12\left(e^\lambda-1\right)^2$.

**b)** $\lim\limits_{\lambda\to-\infty}e^\lambda=0$, donc $\lim\limits_{\lambda\to-\infty}A_\lambda=\frac12(0-1)^2=\frac12$.

**6) a)** Pour tout $n$ : $u_{n+1}-u_n=f(u_n)\ge0$ (3c). La suite $(u_n)$ est croissante.

**b)** $(u_n)$ est croissante, donc pour tout $n$, $u_n\ge u_0=\alpha>0$.
D'après 3b), $f$ est croissante sur $[0,+\infty[$ ; comme $u_n\ge\alpha$ dans cet intervalle, $f(u_n)\ge f(\alpha)$.
Donc $u_{n+1}=u_n+f(u_n)\ge u_n+f(\alpha)$.

**c)** Montrons par récurrence que pour tout $n\in\mathbb N$, $u_n\ge\alpha+nf(\alpha)$.
- Initialisation : $u_0=\alpha=\alpha+0\times f(\alpha)$.
- Hérédité : supposons $u_n\ge\alpha+nf(\alpha)$. D'après b), $u_{n+1}\ge u_n+f(\alpha)\ge\alpha+nf(\alpha)+f(\alpha)=\alpha+(n+1)f(\alpha)$.
- Conclusion : pour tout $n\in\mathbb N$, $u_n\ge\alpha+nf(\alpha)$.

**d)** $f$ est strictement croissante sur $[0,+\infty[$ ($f'>0$ sur $]0,+\infty[$) et $f(0)=0$, donc $\alpha>0$ donne $f(\alpha)>0$.
Alors $\lim\limits_{n\to+\infty}\left(\alpha+nf(\alpha)\right)=+\infty$ et, par comparaison, $\lim\limits_{n\to+\infty}u_n=+\infty$.
