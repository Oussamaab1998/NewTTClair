# Bac Sciences techniques 2023 · session principale · Exercice 4 (6 points)

- Source : https://www.sigmaths.net/sujetsbac/t_p_2023.pdf (4 pages ; la page 4/4 est à rendre avec la copie). Exercice 4 : page 3 ; figure 2 de l'annexe, page 4.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-a/BAC_ST.md`, vérifié par `check_bac_st.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.fonction-logarithme` ; autres : `4s-st.continuite-et-limites` (A 1, B 1), `4s-st.etude-de-fonctions` (A 2, B 1 à 2), `4s-st.fonction-strictement-monotone` (B 3, B 4), `4s-st.primitives` (B 5 a), `4s-st.integrales` (B 5 b, c).
- Figure 2 de l'annexe (en mots) : repère orthonormé $(O,\vec i,\vec j)$, abscisses de $-1$ à $4$, ordonnées de $-1$ à $4$ ; la droite $\Delta : y=x$ est tracée ; le point de $\Delta$ d'abscisse $e$ est marqué, avec des pointillés vers $e$ sur chaque axe. Aucune courbe n'est tracée.

## Énoncé

**A)** Soit $g$ la fonction définie sur $]0,+\infty[$ par $g(x)=x^2+2-\ln x$.

1) Calculer $\lim\limits_{x\to0^+} g(x)$, puis montrer que $\lim\limits_{x\to+\infty} g(x)=+\infty$.
2) a) Montrer que pour tout $x\in]0,+\infty[$, $g'(x)=\dfrac{2\left(x-\frac{\sqrt2}{2}\right)\left(x+\frac{\sqrt2}{2}\right)}{x}$.
   b) Dresser le tableau de variation de $g$.
   c) En déduire que pour tout $x\in]0,+\infty[$, $g(x)>0$.

**B)** Soit $f$ la fonction définie sur $]0,+\infty[$ par $f(x)=\dfrac{x^2-1+\ln x}{x}$.

On désigne par $C_f$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$.

1) a) Calculer $\lim\limits_{x\to0^+} f(x)$. Interpréter graphiquement le résultat.
   b) Calculer $\lim\limits_{x\to+\infty} f(x)$, puis montrer que la droite $\Delta : y=x$ est une asymptote à la courbe $C_f$.
   c) Etudier la position relative de $C_f$ et $\Delta$.
2) a) Montrer que pour tout $x\in]0,+\infty[$, $f'(x)=\dfrac{g(x)}{x^2}$.
   b) Dresser le tableau de variation de $f$.
3) Montrer que $f$ réalise une bijection de $]0,+\infty[$ dans $\mathbb R$. On désigne par $f^{-1}$ sa fonction réciproque et par $C_{f^{-1}}$ la courbe représentative de $f^{-1}$.
4) Dans la figure 2 de l'annexe ci-jointe on a tracé, dans un repère orthonormé $(O,\vec i,\vec j)$, la droite $\Delta$ et on a placé le point de $\Delta$ d'abscisse e.
   Tracer dans le même repère $(O,\vec i,\vec j)$ les courbes $C_f$ et $C_{f^{-1}}$.
5) a) Montrer que $F : x\mapsto \frac12x^2-\ln x+\frac12(\ln x)^2$ est une primitive de $f$ sur $]0,+\infty[$.
   b) Calculer alors $S=\int_1^e f(x)\,dx$.
   c) On désigne par $\mathscr A$ l'aire de la partie du plan limitée par les droites d'équations $x=0$ et $x=e$, l'axe des abscisses et les courbes $C_f$ et $C_{f^{-1}}$.
      Exprimer $\mathscr A$ en fonction de S. En déduire que $\mathscr A=2$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1 | $\lim_{0^+} g$, $\lim_{+\infty} g$ | limites | $-\ln x\to+\infty$ ; factoriser $x^2$, $\frac{\ln x}{x^2}\to0$ | $+\infty$ ; $+\infty$ | valeur |
| A2a | $g'(x)$ | montrer-que | dériver ; $2x^2-1=2(x-\frac{\sqrt2}{2})(x+\frac{\sqrt2}{2})$ | $\frac{2x^2-1}{x}$ | calcul |
| A2b | tableau de variation de $g$ | tableau | signe de $g'$ | décroissante sur $]0,\frac{\sqrt2}{2}]$, croissante ensuite ; min $\frac52+\frac{\ln2}{2}$ | tableau |
| A2c | $g>0$ | montrer-que | minimum strictement positif | $g(x)\ge\frac52+\frac{\ln 2}2>0$ | raisonnement |
| B1a | $\lim_{0^+} f$, interprétation | limite + interprétation | quotient $\frac{-\infty}{0^+}$ | $-\infty$ ; asymptote $x=0$ | valeur |
| B1b | $\lim_{+\infty} f$, asymptote $\Delta$ | limite + montrer-que | $f(x)-x=\frac{\ln x-1}{x}\to0$ | $+\infty$ ; $\Delta$ asymptote oblique | valeur |
| B1c | position $C_f$ / $\Delta$ | signe | signe de $\ln x-1$ | sous $\Delta$ sur $]0,e[$, au-dessus sur $]e,+\infty[$, point commun $(e,e)$ | tableau de signe |
| B2a | $f'(x)$ | montrer-que | dérivée de $x-\frac1x+\frac{\ln x}{x}$ | $\frac{g(x)}{x^2}$ | calcul |
| B2b | tableau de variation de $f$ | tableau | $g>0$ | strictement croissante de $-\infty$ à $+\infty$ | tableau |
| B3 | $f$ bijection de $]0,+\infty[$ sur $\mathbb R$ | montrer-que | continue, strictement croissante, image $]-\infty,+\infty[$ | $f(]0,+\infty[)=\mathbb R$ | raisonnement |
| B4 | tracer $C_f$ et $C_{f^{-1}}$ | tracé | symétrie par rapport à $\Delta$ ; points $(1,0)$, $(e,e)$, $(0,1)$ | courbes | tracé |
| B5a | $F$ primitive de $f$ | montrer-que | $F'=f$ | $F'(x)=x-\frac1x+\frac{\ln x}{x}$ | calcul |
| B5b | $S$ | valeur exacte | $F(e)-F(1)$ | $\frac{e^2}{2}-1$ | valeur |
| B5c | $\mathscr A$ en fonction de $S$ ; $\mathscr A=2$ | expression + montrer-que | symétrie par rapport à $\Delta$, aire sous $\Delta$ | $\mathscr A=e^2-2S=2$ | raisonnement |

Relu contre le PDF le 2026-12-07 : aucune différence.
