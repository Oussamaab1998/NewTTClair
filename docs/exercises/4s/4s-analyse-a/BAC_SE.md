# 4ème année (Bac) — Exercices du bac Sc. exp en analyse (unité 4s-analyse-a) : corrigés

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** de quatre exercices d'analyse du bac Sciences expérimentales. Les **énoncés exacts** sont transcrits dans `docs/bac/sciences-experimentales/` (lien en tête de chaque exercice) ; ils ne sont pas répétés ici.
- Révision (défaut ★6) : ces exercices de bac sont les exercices « hard » de chapitres du début de l'année ; ils utilisent aussi des chapitres vus plus tard (ln, exp, intégrales, et parfois les suites), indiqués en tête de chaque exercice.
- Slots :
  - Exercice B-SE1 (bac SE 2022 principale, ex. 4) : `4s-se.derivabilite` (f′, f″ et deux points d'inflexion à partir du tableau de h) ;
  - Exercice B-SE2 (bac SE 2026 principale, ex. 4) : `4s-se.fonctions-reciproques` (bijection, courbe de $f^{-1}$, $\int_0^1f^{-1}$ par symétrie ; puis une suite) ;
  - Exercice B-SE3 (bac SE 2023 contrôle, ex. 4) : `4s-se.etude-de-fonctions`, `4s-se.continuite-et-limites` (limites, direction asymptotique, deux zéros par bijection sur deux intervalles ; puis une suite) ;
  - Exercice B-SE4 (bac SE 2025 principale, ex. 4) : `4s-se.primitives` (F primitive de f, aire A(t) = F(t) − e, suite intégrale).
- Sources : sujets du bac sur sigmaths (liens dans chaque transcription) ; `docs/content/sources/4s-se.md`.
- Outils : cours sur ln et exp (limites usuelles, croissances comparées), dérivées et dérivée seconde, bijection (théorème des valeurs intermédiaires), fonction réciproque, intégrale et aire, intégration par parties, encadrement d'une intégrale, suites récurrentes (récurrence, suite monotone bornée).
- Notation : $\ln^2x=(\ln x)^2$ ; u.a. = unité d'aire. Les valeurs approchées sont arrondies au centième.
- Toutes les valeurs sont vérifiées par `check_bac_se.py` (contrôles numériques : limites évaluées loin, dérivées contre différences finies, signes par échantillonnage dense, encadrements de α par changement de signe, intégrales par la méthode de Simpson contre la forme exacte).

---

## Exercice B-SE1 — Bac Sc. exp 2022, session principale, exercice 4 (7 points)

Énoncé : `docs/bac/sciences-experimentales/2022-principale-ex4.md` ($f(x)=-x+\ln(1+xe^x)$, deux points d'inflexion à partir du tableau de h, encadrement d'une aire).

Révision (défaut ★6, A4_QUESTIONS) : exercice de bac proposé comme exercice « hard » de révision ; il utilise des chapitres vus plus tard dans l'année : fonction logarithme, fonction exponentielle, intégrales (aire).

### Corrigé

**A) 1)** u est dérivable sur $\mathbb{R}$ et $u'(x)=e^x+xe^x=(1+x)e^x$, du signe de $1+x$.
u est strictement décroissante sur $]-\infty,-1]$ et strictement croissante sur $[-1,+\infty[$.

**2)** u admet donc un minimum en $-1$ : $u(-1)=1-e^{-1}=1-\frac1e>0$ (car $e>1$). Pour tout réel x, $u(x)\ge1-\frac1e>0$, soit $1+xe^x>0$.

**B) 1) a)** $\lim_{x\to-\infty}xe^x=0$, donc $\lim_{x\to-\infty}\ln(1+xe^x)=\ln1=0$, et $\lim_{x\to-\infty}(-x)=+\infty$. Donc $\lim_{x\to-\infty}f(x)=+\infty$.

**b)** $f(x)-(-x)=\ln(1+xe^x)\to0$ quand $x\to-\infty$ : la droite $\Delta:y=-x$ est asymptote à $(\zeta)$ au voisinage de $-\infty$.

**c)** $f(x)-(-x)=\ln(1+xe^x)$ ; $\ln(1+xe^x)>0\iff1+xe^x>1\iff xe^x>0\iff x>0$.
- Pour $x>0$, $(\zeta)$ est au-dessus de $\Delta$ ;
- pour $x<0$, $(\zeta)$ est en dessous de $\Delta$ ;
- $(\zeta)$ et $\Delta$ se coupent en O(0,0).

**2) a)** $-x=\ln(e^{-x})$, donc $f(x)=\ln(e^{-x})+\ln(1+xe^x)=\ln\big(e^{-x}(1+xe^x)\big)=\ln(e^{-x}+x)$.

**b)** $\lim_{x\to+\infty}(x+e^{-x})=+\infty$, donc $\lim_{x\to+\infty}f(x)=+\infty$.
Pour $x>0$ : $x+e^{-x}=x\left(1+\frac{e^{-x}}{x}\right)$, donc $\frac{f(x)}{x}=\frac{\ln x}{x}+\frac1x\ln\left(1+\frac{e^{-x}}{x}\right)$. Quand $x\to+\infty$ : $\frac{\ln x}{x}\to0$ et $\ln\left(1+\frac{e^{-x}}{x}\right)\to0$. Donc $\lim_{x\to+\infty}\frac{f(x)}{x}=0$.
Interprétation : $(\zeta)$ admet au voisinage de $+\infty$ une branche parabolique de direction $(O,\vec i)$.

**3) a)** $1+xe^x>0$, f est dérivable sur $\mathbb{R}$ et
$f'(x)=-1+\frac{(1+x)e^x}{1+xe^x}=\frac{-1-xe^x+e^x+xe^x}{1+xe^x}=\frac{e^x-1}{1+xe^x}$.

**b)** Le dénominateur est strictement positif, donc $f'(x)$ a le signe de $e^x-1$ : négatif pour $x<0$, nul en 0, positif pour $x>0$. $f(0)=0$.

| x | $-\infty$ | | 0 | | $+\infty$ |
|---|---|---|---|---|---|
| $f'(x)$ | | − | 0 | + | |
| f | $+\infty$ | ↘ | 0 | ↗ | $+\infty$ |

**4) a)** D'après le tableau, h est continue et strictement croissante sur $]-\infty,0]$, à valeurs dans $]-\infty,1]$ ; comme $0\in\,]-\infty,1]$, l'équation $h(x)=0$ a une unique solution $\alpha$ dans $]-\infty,0[$ (car $h(0)=1\ne0$).
De même h est continue et strictement décroissante sur $[0,+\infty[$, à valeurs dans $]-\infty,1]$ : une unique solution $\beta$ dans $]0,+\infty[$.
Donc $h(x)=0$ a exactement deux solutions $\alpha<0<\beta$ (à la calculatrice $\alpha\approx-1{,}84$, $\beta\approx1{,}15$).

**b)** $f'=\frac{N}{D}$ avec $N(x)=e^x-1$, $D(x)=1+xe^x$, $N'(x)=e^x$, $D'(x)=(1+x)e^x$.
$f''(x)=\frac{e^x(1+xe^x)-(e^x-1)(1+x)e^x}{(1+xe^x)^2}=\frac{e^x\big[1+xe^x-(1+x)e^x+1+x\big]}{(1+xe^x)^2}=\frac{e^x(x+2-e^x)}{(1+xe^x)^2}=\frac{h(x)e^x}{(1+xe^x)^2}$.

**c)** $e^x>0$ et $(1+xe^x)^2>0$, donc $f''(x)$ a le signe de $h(x)$. D'après les variations de h : $h(x)<0$ sur $]-\infty,\alpha[$, $h(x)>0$ sur $]\alpha,\beta[$, $h(x)<0$ sur $]\beta,+\infty[$.
$f''$ s'annule en $\alpha$ et en $\beta$ en changeant de signe : $A(\alpha,f(\alpha))$ et $B(\beta,f(\beta))$ sont deux points d'inflexion de $(\zeta)$.

**5) a)** A est le point de $(T_A)$ d'abscisse $\alpha$ : on trace la verticale passant par $\alpha$ sur l'axe des abscisses, elle coupe $(T_A)$ en A. De même B est le point de $(T_B)$ d'abscisse $\beta$.
(Pour contrôle : $e^\alpha=\alpha+2$ donne $f(\alpha)=\ln\frac{(\alpha+1)^2}{\alpha+2}\approx1{,}50$ et $f'(\alpha)=\frac1{\alpha+1}\approx-1{,}19$ ; de même $f(\beta)\approx0{,}38$ et $f'(\beta)\approx0{,}47$.)

**b)** Tracé : $(\zeta)$ arrive de $+\infty$ en restant sous $\Delta$ et s'en rapprochant, traverse $(T_A)$ en A (inflexion), descend jusqu'à O (minimum, tangente horizontale, point commun avec $\Delta$), remonte, traverse $(T_B)$ en B (inflexion), puis monte lentement (branche parabolique de direction $(O,\vec i)$, comme $\ln x$).

**6) a)** Soit $x\ge1$. On a $f(x)=\ln(x+e^{-x})$.
- $e^{-x}>0$, donc $x+e^{-x}>x$ et, ln étant croissante, $f(x)\ge\ln x$.
- $x\ge1$ donne $e^{-x}\le e^{-1}\le xe^{-1}$, donc $x+e^{-x}\le x(1+e^{-1})$ et $f(x)\le\ln x+\ln(1+e^{-1})$.

**b)** Sur $[1,\lambda]$, $f(x)\ge\ln x\ge0$, donc $\mathcal{A}_\lambda=\int_1^\lambda f(x)\,dx$. En intégrant l'encadrement (bornes dans l'ordre, $\lambda>1$) :
$\int_1^\lambda\ln x\,dx\le\mathcal{A}_\lambda\le\int_1^\lambda\ln x\,dx+(\lambda-1)\ln(1+e^{-1})$.
Par parties, $\int_1^\lambda\ln x\,dx=\big[x\ln x-x\big]_1^\lambda=\lambda\ln\lambda-\lambda+1$.
- $\lambda\ln\lambda-\lambda+1=\lambda(\ln\lambda-1)+1\to+\infty$, donc $\lim_{\lambda\to+\infty}\mathcal{A}_\lambda=+\infty$.
- En divisant par $\lambda\ln\lambda>0$ : $1-\frac1{\ln\lambda}+\frac1{\lambda\ln\lambda}\le\frac{\mathcal{A}_\lambda}{\lambda\ln\lambda}\le1-\frac1{\ln\lambda}+\frac1{\lambda\ln\lambda}+\frac{\lambda-1}{\lambda}\cdot\frac{\ln(1+e^{-1})}{\ln\lambda}$. Les deux bornes tendent vers 1, donc $\lim_{\lambda\to+\infty}\frac{\mathcal{A}_\lambda}{\lambda\ln\lambda}=1$.

---

## Exercice B-SE2 — Bac Sc. exp 2026, session principale, exercice 4 (7,5 points)

Énoncé : `docs/bac/sciences-experimentales/2026-principale-ex4.md` ($f(x)=x-\frac1x+e^{x-1}$, réciproque $f^{-1}$, $\int_0^1f^{-1}$, suite $u_{n+1}=g(u_n)$).

Révision (défaut ★6, A4_QUESTIONS) : exercice de bac proposé comme exercice « hard » de révision ; il utilise des chapitres vus plus tard dans l'année : fonction logarithme, fonction exponentielle, intégrales (aire, ∫f⁻¹), suites réelles.

### Corrigé

**A/ 1) a)** $\lim_{x\to0^+}\frac1x=+\infty$, $\lim_{x\to0^+}e^{x-1}=e^{-1}$, donc $\lim_{x\to0^+}f(x)=-\infty$.
Interprétation : la droite $x=0$ est asymptote verticale à $(\zeta_f)$.

**b)** $\lim_{x\to+\infty}x=+\infty$, $\frac1x\to0$, $e^{x-1}\to+\infty$ : $\lim_{x\to+\infty}f(x)=+\infty$.
$\frac{f(x)}{x}=1-\frac1{x^2}+\frac1e\cdot\frac{e^x}{x}$ et $\lim_{x\to+\infty}\frac{e^x}{x}=+\infty$, donc $\lim_{x\to+\infty}\frac{f(x)}{x}=+\infty$.
Interprétation : $(\zeta_f)$ admet au voisinage de $+\infty$ une branche parabolique de direction $(O,\vec j)$.

**2) a)** f est dérivable sur $]0,+\infty[$ et $f'(x)=1+\frac1{x^2}+e^{x-1}>0$ (somme de termes strictement positifs). f est strictement croissante sur $]0,+\infty[$.

**b)**

| x | 0 | | $+\infty$ |
|---|---|---|---|
| $f'(x)$ | ‖ | + | |
| f | ‖ $-\infty$ | ↗ | $+\infty$ |

**3) a)** f est continue et strictement croissante sur $]0,+\infty[$ : elle réalise une bijection de $]0,+\infty[$ sur $f(]0,+\infty[)=\,]-\infty,+\infty[=\mathbb{R}$. Donc f admet une fonction réciproque $f^{-1}$ définie sur $\mathbb{R}$ (à valeurs dans $]0,+\infty[$).

**b)** $0\in\mathbb{R}$, donc 0 a un unique antécédent $\alpha$ par f dans $]0,+\infty[$.
$f(0.6)=0.6-\frac1{0.6}+e^{-0.4}\approx-0{,}40<0$ et $f(0.7)=0.7-\frac1{0.7}+e^{-0.3}\approx0{,}012>0$. Comme f est croissante, $0.6<\alpha<0.7$ ($\alpha\approx0{,}697$).

**c)** D'après le tableau de signe de $f(x)-x$ :
- sur $]0,1[$, $f(x)<x$ : $(\zeta_f)$ est en dessous de $\Delta$ ;
- sur $]1,+\infty[$, $f(x)>x$ : $(\zeta_f)$ est au-dessus de $\Delta$ ;
- $(\zeta_f)$ et $\Delta$ se coupent au point $(1,1)$ (en effet $f(1)=1-1+1=1$).

**d)** $(\zeta_f)$ : asymptote $x=0$, coupe l'axe des abscisses en $(\alpha,0)$, coupe $\Delta$ en $(1,1)$ avec la pente $f'(1)=3$, branche parabolique verticale.
$(\Gamma)$ est la symétrique de $(\zeta_f)$ par rapport à $\Delta$ : elle passe par $(0,\alpha)$ et $(1,1)$ (pente $\frac13$ en ce point), admet l'axe des abscisses ($y=0$) comme asymptote en $-\infty$ et une branche parabolique de direction $(O,\vec i)$ en $+\infty$.

**4) a)** f est croissante et $f(\alpha)=0$, donc $f(x)\ge0$ sur $[\alpha,1]$ et
$\mathcal{A}=\int_\alpha^1f(x)\,dx$. Une primitive de f sur $]0,+\infty[$ est $P(x)=\frac{x^2}{2}-\ln x+e^{x-1}$.
$\mathcal{A}=P(1)-P(\alpha)=\left(\frac12-0+1\right)-\left(\frac{\alpha^2}{2}-\ln\alpha+e^{\alpha-1}\right)=\frac32-\frac{\alpha^2}{2}+\ln\alpha-e^{\alpha-1}$ u.a. ($\approx0{,}16$).

**b)** $f^{-1}(0)=\alpha$ et $f^{-1}(1)=1$ ; $f^{-1}$ est croissante, donc pour $x\in[0,1]$, $0<\alpha\le f^{-1}(x)\le1$.
$\int_0^1f^{-1}(x)\,dx$ est l'aire de la partie du carré $[0,1]\times[0,1]$ située sous $(\Gamma)$. La partie du carré située au-dessus de $(\Gamma)$ est $\{(x,y):\alpha\le y\le1,\ 0\le x\le f(y)\}$ ; sa symétrique par rapport à $\Delta$ est la partie limitée par $(\zeta_f)$, l'axe des abscisses et les droites $x=\alpha$, $x=1$, d'aire $\mathcal{A}$ (la symétrie conserve les aires).
Donc $\int_0^1f^{-1}(x)\,dx=1-\mathcal{A}=-\frac12+\frac{\alpha^2}{2}-\ln\alpha+e^{\alpha-1}$ ($\approx0{,}84$).

**B/ 1) a)** Pour $\frac12\le x\le1$ : $x^2\ge\frac14$ donc $\frac1{x^2}\le4$ ; $x-1\le0$ donc $e^{x-1}\le1$. Ainsi $\frac1{x^2}+e^{x-1}\le5$.

**b)** g est dérivable sur $\left[\frac12,1\right]$ et $g'(x)=1-\frac16f'(x)=1-\frac16\left(1+\frac1{x^2}+e^{x-1}\right)=\frac16\left(5-\frac1{x^2}-e^{x-1}\right)\ge0$ d'après a). g est croissante sur $\left[\frac12,1\right]$.

**2) a)** Initialisation : $u_0=1$ et $\alpha<1$, donc $\alpha\le u_0\le1$.
Hérédité : supposons $\alpha\le u_n\le1$. Comme $[\alpha,1]\subset\left[\frac12,1\right]$ ($\alpha>0.6$) et g est croissante : $g(\alpha)\le g(u_n)\le g(1)$.
Or $g(\alpha)=\alpha-\frac16f(\alpha)=\alpha$ et $g(1)=1-\frac16f(1)=1-\frac16=\frac56\le1$. Donc $\alpha\le u_{n+1}\le1$.
Conclusion : pour tout $n\in\mathbb{N}$, $\alpha\le u_n\le1$.

**b)** $u_{n+1}-u_n=g(u_n)-u_n=-\frac16f(u_n)$. Comme $u_n\ge\alpha$ et f croissante, $f(u_n)\ge f(\alpha)=0$. Donc $u_{n+1}-u_n\le0$ : la suite u est décroissante.

**c)** u est décroissante et minorée par $\alpha$, donc convergente ; soit $\ell$ sa limite, $\ell\in[\alpha,1]$. g est continue sur $[\alpha,1]$, donc $\ell=g(\ell)$, c'est-à-dire $\frac16f(\ell)=0$, $f(\ell)=0$, d'où $\ell=\alpha$ (unicité). $\lim_{n\to+\infty}u_n=\alpha$.

---

## Exercice B-SE3 — Bac Sc. exp 2023, session de contrôle, exercice 4 (7 points)

Énoncé : `docs/bac/sciences-experimentales/2023-controle-ex4.md` ($f(x)=x-\ln(x+2)$, deux zéros α et β, aire, suite $u_{n+1}=f(u_n)$, produit $v_n$).

Révision (défaut ★6, A4_QUESTIONS) : exercice de bac proposé comme exercice « hard » de révision ; il utilise des chapitres vus plus tard dans l'année : fonction logarithme, fonction exponentielle, intégrales (aire), suites réelles.

### Corrigé

**I) 1) a)** $\lim_{x\to-2^+}(x+2)=0^+$, donc $\lim_{x\to-2^+}\ln(x+2)=-\infty$ et $\lim_{x\to-2^+}f(x)=-2+\infty=+\infty$.
Interprétation : la droite $x=-2$ est asymptote verticale à $(C_f)$.

**b)** Pour $x>0$ : $f(x)=x\left(1-\frac{\ln(x+2)}{x}\right)$. Or $\frac{\ln(x+2)}{x}=\frac{\ln(x+2)}{x+2}\cdot\frac{x+2}{x}\to0\times1=0$. Donc $\lim_{x\to+\infty}f(x)=+\infty$ et $\lim_{x\to+\infty}\frac{f(x)}{x}=1$.

**c)** $\lim_{x\to+\infty}\big(f(x)-x\big)=\lim_{x\to+\infty}\big(-\ln(x+2)\big)=-\infty$.
Avec $\lim\frac{f(x)}{x}=1$ : $(C_f)$ admet au voisinage de $+\infty$ une branche parabolique de direction la droite $\Delta:y=x$.

**2) a)** f est dérivable sur $]-2,+\infty[$ et $f'(x)=1-\frac1{x+2}=\frac{x+2-1}{x+2}=\frac{x+1}{x+2}$.

**b)** $x+2>0$, donc $f'(x)$ a le signe de $x+1$. $f(-1)=-1-\ln1=-1$.

| x | −2 | | −1 | | $+\infty$ |
|---|---|---|---|---|---|
| $f'(x)$ | ‖ | − | 0 | + | |
| f | ‖ $+\infty$ | ↘ | −1 | ↗ | $+\infty$ |

**c)** Sur $]-2,-1]$, f est continue et strictement décroissante, $f(]-2,-1])=[-1,+\infty[$, qui contient 0 : l'équation $f(x)=0$ a une unique solution $\alpha$ dans $]-2,-1]$, et $\alpha\ne-1$ car $f(-1)=-1$ ; donc $\alpha<-1$.
Sur $[-1,+\infty[$, f est continue et strictement croissante, $f([-1,+\infty[)=[-1,+\infty[$ : une unique solution $\beta$.
$f(1.1)=1.1-\ln3.1\approx-0{,}031<0$ et $f(1.2)=1.2-\ln3.2\approx0{,}037>0$, donc $1.1<\beta<1.2$.
L'équation a exactement deux solutions ($\alpha\approx-1{,}84$, $\beta\approx1{,}15$).

**3) a)** $f(x)-x=-\ln(x+2)$ :
- $-\ln(x+2)>0\iff x+2<1\iff x<-1$ : $(C_f)$ est au-dessus de $\Delta$ sur $]-2,-1[$ ;
- $(C_f)$ est en dessous de $\Delta$ sur $]-1,+\infty[$ ;
- ils se coupent au point $(-1,-1)$.

**b)** Tracé : asymptote $x=-2$ ; $(C_f)$ descend de $+\infty$, coupe l'axe des abscisses en $\alpha\approx-1{,}84$, atteint son minimum $(-1,-1)$ (tangente horizontale, point de $\Delta$), coupe l'axe des ordonnées en $(0,-\ln2)\approx(0\,;-0{,}69)$ puis l'axe des abscisses en $\beta\approx1{,}15$, et monte sous $\Delta$ (branche parabolique de direction $\Delta$).

**4)** Sur $[-1,\beta]$, $\Delta$ est au-dessus de $(C_f)$ (question 3a), donc
$\mathcal{A}=\int_{-1}^{\beta}\big(x-f(x)\big)dx=\int_{-1}^{\beta}\ln(x+2)\,dx$.
Une primitive de $x\mapsto\ln(x+2)$ est $Q(x)=(x+2)\ln(x+2)-(x+2)$ (dérivée : $\ln(x+2)+1-1$).
$\mathcal{A}=Q(\beta)-Q(-1)=(\beta+2)\ln(\beta+2)-(\beta+2)-(0-1)=(\beta+2)\ln(\beta+2)-\beta-1$.
Comme $f(\beta)=0$, $\ln(\beta+2)=\beta$, d'où $\mathcal{A}=(\beta+2)\beta-\beta-1=\beta^2+\beta-1$ u.a. ($\approx1{,}46$).

**II) 1) a)** Initialisation : $u_0=0\ge-1$.
Hérédité : si $u_n\ge-1$, alors $u_n\in\,]-2,+\infty[$ et $u_{n+1}=f(u_n)\ge-1$ car $-1$ est le minimum de f.
Donc pour tout $n\in\mathbb{N}$, $u_n\ge-1$.

**b)** $u_{n+1}-u_n=-\ln(u_n+2)$. Or $u_n\ge-1$ donne $u_n+2\ge1$, donc $\ln(u_n+2)\ge0$ et $u_{n+1}-u_n\le0$ : $(u_n)$ est décroissante.

**c)** $(u_n)$ est décroissante et minorée par $-1$, donc convergente ; soit $\ell\ge-1$ sa limite. f est continue sur $]-2,+\infty[$, donc $\ell=f(\ell)$, soit $\ln(\ell+2)=0$, $\ell+2=1$, $\ell=-1$. $\lim_{n\to+\infty}u_n=-1$.

**2) a)** $u_{k+1}=f(u_k)=u_k-\ln(u_k+2)$, donc $\ln(2+u_k)=u_k-u_{k+1}$ (avec $2+u_k\ge1>0$).

**b)** Tous les facteurs $2+u_k$ sont strictement positifs, donc $v_n>0$ et
$\ln(v_n)=\sum_{k=0}^{n}\ln(2+u_k)=\sum_{k=0}^{n}(u_k-u_{k+1})=u_0-u_{n+1}=-u_{n+1}$ (somme télescopique, $u_0=0$).

**c)** $v_n=e^{-u_{n+1}}$ ; $\lim u_{n+1}=-1$ et exp est continue, donc $\lim_{n\to+\infty}v_n=e^{1}=e$.

---

## Exercice B-SE4 — Bac Sc. exp 2025, session principale, exercice 4 (7,5 points)

Énoncé : `docs/bac/sciences-experimentales/2025-principale-ex4.md` ($f(x)=(x-1)\frac{e^x}{x^2}$, primitive $F(x)=\frac{e^x}{x}$, aire $A(t)=F(t)-e$, suite $u_n$).

Révision (défaut ★6, A4_QUESTIONS) : exercice de bac proposé comme exercice « hard » de révision ; il utilise des chapitres vus plus tard dans l'année : fonction logarithme, fonction exponentielle, intégrales (aire, encadrement), suites réelles.

### Corrigé

**I/ 1) a)** $\lim_{x\to0^+}(x-1)=-1$ et $\lim_{x\to0^+}\frac{e^x}{x^2}=+\infty$ (car $e^x\to1$, $x^2\to0^+$). Donc $\lim_{x\to0^+}f(x)=-\infty$.
Interprétation : la droite $x=0$ est asymptote verticale à $(C_f)$.

**b)** $f(x)=\frac{x-1}{x}\cdot\frac{e^x}{x}$ ; $\frac{x-1}{x}\to1$ et $\frac{e^x}{x}\to+\infty$ en $+\infty$, donc $\lim_{x\to+\infty}f(x)=+\infty$.
$\frac{f(x)}{x}=\frac{x-1}{x}\cdot\frac{e^x}{x^2}$ et $\lim_{x\to+\infty}\frac{e^x}{x^2}=+\infty$, donc $\lim_{x\to+\infty}\frac{f(x)}{x}=+\infty$.
Interprétation : $(C_f)$ admet au voisinage de $+\infty$ une branche parabolique de direction $(O,\vec j)$.

**2) a)** f est dérivable sur $]0,+\infty[$. Avec $f(x)=\frac{(x-1)e^x}{x^2}$ :
$\big((x-1)e^x\big)'=e^x+(x-1)e^x=xe^x$.
$f'(x)=\frac{xe^x\cdot x^2-(x-1)e^x\cdot2x}{x^4}=\frac{e^x\big(x^2-2x+2\big)}{x^3}=\frac{\big((x-1)^2+1\big)e^x}{x^3}$.

**b)** Pour $x>0$ : $(x-1)^2+1>0$, $e^x>0$, $x^3>0$, donc $f'(x)>0$ : f est strictement croissante. $f(1)=0$.

| x | 0 | | 1 | | $+\infty$ |
|---|---|---|---|---|---|
| $f'(x)$ | ‖ | + | | + | |
| f | ‖ $-\infty$ | ↗ | 0 | ↗ | $+\infty$ |

**3) a)** $f(x)-F(x)=\frac{(x-1)e^x}{x^2}-\frac{xe^x}{x^2}=-\frac{e^x}{x^2}<0$.
Donc $(C_f)$ est strictement en dessous de $(C_F)$ sur $]0,+\infty[$ (pas de point commun).

**b)** F est dérivable sur $]0,+\infty[$ et $F'(x)=\frac{e^x\cdot x-e^x}{x^2}=\frac{(x-1)e^x}{x^2}=f(x)$. Donc F est une primitive de f sur $]0,+\infty[$.

**II/ 1) a)** $f(2)=\frac{e^2}{4}=\frac12\cdot\frac{e^2}{2}=\frac12F(2)$ : on lit sur $(C_F)$ le point d'abscisse 2 (ordonnée $F(2)\approx3{,}69$) et on prend la moitié de son ordonnée ; A est le milieu du segment joignant $(2,0)$ et $(2,F(2))$.
$f\left(\frac12\right)=-\frac12\cdot\frac{e^{1/2}}{1/4}=-2\sqrt e=-F\left(\frac12\right)$ : B est le symétrique, par rapport à l'axe des abscisses, du point de $(C_F)$ d'abscisse $\frac12$ (ordonnée $2\sqrt e\approx3{,}30$).

**b)** Tracé de $(C_f)$ : asymptote $x=0$ (vers $-\infty$), passage par B$\left(\frac12\,;-3{,}30\right)$, par le point $(1,0)$ (où la tangente a pour coefficient $f'(1)=e$), par A$(2\,;1{,}85)$, croissante, toujours sous $(C_F)$, branche parabolique verticale.

**2) a)** $S(\alpha)$ : la partie comprise entre $(C_f)$ (au-dessus, car $f\ge0$ sur $[1,\alpha]$), l'axe des abscisses et les droites $x=1$, $x=\alpha$.

**b)** Sur $[1,\alpha]$, $f(x)\ge0$ (f croissante, $f(1)=0$), donc
$A(\alpha)=\int_1^{\alpha}f(x)\,dx=F(\alpha)-F(1)=F(\alpha)-e$.

**c)** Pour $t\in\,]0,1[$ : sur $[t,1]$, $f(x)\le0$, donc
$A(t)=\int_t^{1}\big(-f(x)\big)dx=-\big(F(1)-F(t)\big)=F(t)-e$.

**d)** $A(t_0)=A(\alpha)\iff F(t_0)-e=F(\alpha)-e\iff F(t_0)=F(\alpha)$.
Construction : on place le point de $(C_F)$ d'abscisse $\alpha$, on trace la droite horizontale $y=F(\alpha)$ ; elle recoupe $(C_F)$ en un point d'abscisse dans $]0,1[$ (F décroît de $+\infty$ à $e$ sur $]0,1]$ et $F(\alpha)>e$) : son abscisse est $t_0$, qu'on reporte sur l'axe des abscisses.

**3) a)** Sur la figure, $(C_F)$ descend sur $]0,1]$ : F est décroissante sur $]0,1]$ (en accord avec $F'=f\le0$ sur $]0,1]$).

**b)** Pour $n\ge1$ : $0<\frac1{n+1}<\frac1n\le1$. Pour $x\in\left[\frac1{n+1},\frac1n\right]$, F décroissante donne
$F\left(\frac1n\right)\le F(x)\le F\left(\frac1{n+1}\right)$, avec $F\left(\frac1n\right)=ne^{\frac1n}$ et $F\left(\frac1{n+1}\right)=(n+1)e^{\frac1{n+1}}$.
On intègre sur $\left[\frac1{n+1},\frac1n\right]$, de longueur $\frac1n-\frac1{n+1}=\frac1{n(n+1)}$ :
$\frac{ne^{1/n}}{n(n+1)}\le u_n\le\frac{(n+1)e^{1/(n+1)}}{n(n+1)}$, c'est-à-dire $\frac{1}{n+1}e^{\frac1n}\le u_n\le\frac1ne^{\frac1{n+1}}$.

**c)** Quand $n\to+\infty$ : $e^{1/n}\to1$ et $e^{1/(n+1)}\to1$, donc les deux bornes tendent vers 0 ; par les gendarmes, $\lim u_n=0$.
En multipliant par $n>0$ : $\frac{n}{n+1}e^{\frac1n}\le nu_n\le e^{\frac1{n+1}}$. Les deux bornes tendent vers $1\cdot1=1$, donc $\lim_{n\to+\infty}nu_n=1$.
