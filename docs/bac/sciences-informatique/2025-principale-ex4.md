# Bac Sciences de l'informatique 2025 · session principale · Exercice 4 (6 points)

- Source : https://www.sigmaths.net/sujetsbac/info_p_2025.pdf (4 pages ; la page 4 sur 4 est une annexe à rendre avec la copie). Exercice 4 : pages 2 et 3 ; annexe (figure 2) : page 4.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-a/BAC_SI.md`, vérifié par `check_bac_si.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-si.etude-de-fonctions` ; autres : `4s-si.continuite`, `4s-si.limites-de-fonctions`, `4s-si.fonction-logarithme`, `4s-si.fonction-exponentielle`, `4s-si.derivation-primitives`.
- Figure : la **figure 2** de l'annexe est un repère orthonormé $(O,\vec i,\vec j)$ (abscisses de −1 à 4, ordonnées de −3 à 3) où sont placés, sans valeurs numériques (seules les lettres β et α sont écrites sous l'axe des abscisses), le point B sur l'axe des abscisses à l'abscisse β (vers 0,57), le point A d'abscisse α (vers 1,4) et d'ordonnée positive (vers 0,43), avec un pointillé vertical de A vers l'axe, et le vecteur $\vec u\begin{pmatrix}1\\1+\beta\end{pmatrix}$ dessiné à partir de O. (La figure 1 de l'annexe sert à un autre exercice.)

## Énoncé

1) Soit g la fonction définie sur $]0,+\infty[$ par $g(x)=1+\frac1x-x-\ln x$.
   a) Calculer $\lim\limits_{x\to0^+} g(x)$ et $\lim\limits_{x\to+\infty} g(x)$.
   b) Montrer que g est strictement décroissante sur $]0,+\infty[$.
   c) Montrer que l'équation $g(x)=0$ admet dans $]0,+\infty[$ une unique solution $\alpha$. Vérifier que $1{,}3<\alpha<1{,}4$.
   d) Déduire le tableau de signe de g sur $]0,+\infty[$.
2) On considère la fonction f définie sur $]0,+\infty[$ par $f(x)=(x+\ln x)e^{-x}$ et on désigne par $\mathscr C$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.
   a) Calculer $\lim\limits_{x\to0^+} f(x)$. Interpréter graphiquement le résultat.
   b) Vérifier que pour tout $x>0$, $f(x)=\dfrac{1+\frac{\ln x}{x}}{\frac{e^x}{x}}$.
   c) Calculer alors $\lim\limits_{x\to+\infty} f(x)$ et interpréter graphiquement le résultat.
3) a) Montrer que pour tout $x>0$, $f'(x)=e^{-x}g(x)$.
   b) Dresser le tableau de variation de f.
4) a) Montrer que $f(\alpha)>0$.
   b) Montrer que l'équation $f(x)=0$ admet dans $]0,+\infty[$ une unique solution $\beta$.
   c) Montrer que $\ln(\beta)=-\beta$.
   d) Déduire que $f'(\beta)=1+\beta$.
5) Dans l'annexe jointe **(figure 2)** on a placé les points A et B de la courbe $\mathscr C$ d'abscisses respectives $\alpha$ et $\beta$ et on a représenté le vecteur $\vec u\begin{pmatrix}1\\1+\beta\end{pmatrix}$.

   Soit T la tangente à la courbe $\mathscr C$ au point B. Tracer T et $\mathscr C$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | limites de g | valeurs | $\frac1x\to+\infty$, $-\ln x\to+\infty$ en $0^+$ ; $-x-\ln x\to-\infty$ | $+\infty$ ; $-\infty$ | limite |
| 1b | g strictement décroissante | montrer-que | $g'(x)=-\frac1{x^2}-1-\frac1x<0$ | — | dérivée |
| 1c | unique $\alpha$, encadrement | montrer-que | continue + strictement monotone, $g(]0,+\infty[)=\mathbb R$ ; $g(1{,}3)>0>g(1{,}4)$ | $g(1{,}3)\approx0{,}207$, $g(1{,}4)\approx-0{,}022$ | encadrement |
| 1d | signe de g | tableau | monotonie + $g(\alpha)=0$ | $g>0$ sur $]0,\alpha[$, $g<0$ sur $]\alpha,+\infty[$ | tableau de signe |
| 2a | limite en $0^+$ + interprétation | valeur + phrase | $x+\ln x\to-\infty$, $e^{-x}\to1$ | $-\infty$ : asymptote verticale $x=0$ | limite |
| 2b | autre écriture | vérifier | diviser par $x$ | identité | calcul |
| 2c | limite en $+\infty$ + interprétation | valeur + phrase | $\frac{\ln x}{x}\to0$, $\frac{e^x}{x}\to+\infty$ | $0$ : asymptote horizontale $y=0$ | limite |
| 3a | $f'=e^{-x}g$ | montrer-que | $(uv)'$ | — | dérivée |
| 3b | tableau de variation de f | tableau | signe de g | croissante sur $]0,\alpha]$, décroissante sur $[\alpha,+\infty[$, maximum $f(\alpha)\approx0{,}43$ | tableau |
| 4a | $f(\alpha)>0$ | montrer-que | $\alpha>1$ donc $\alpha+\ln\alpha>0$ | — | raisonnement |
| 4b | unique $\beta$ | montrer-que | bijection sur $]0,\alpha]$ ; $f>0$ sur $[\alpha,+\infty[$ | $\beta\approx0{,}567$ | bijection |
| 4c | $\ln\beta=-\beta$ | montrer-que | $f(\beta)=0$ et $e^{-\beta}\neq0$ | — | calcul |
| 4d | $f'(\beta)=1+\beta$ | montrer-que | $e^{-\beta}=\beta$ | — | calcul |
| 5 | tracé de T et $\mathscr C$ | figure | T dirigée par $\vec u$ en B | $T : y=(1+\beta)(x-\beta)$ | tracé |

Relu contre le PDF le 2026-12-07 : 1 correction (description de la figure 2 : les lettres β et α sont écrites sous l'axe).
