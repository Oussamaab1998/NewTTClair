# Bac Sciences expérimentales 2022 · session principale · Exercice 3 (4 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_p_2022.pdf (4 pages ; la page 4/4 est à rendre avec la copie, elle ne concerne pas cet exercice). Exercice 3 : page 2.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-analyse-b/BAC_SE.md`, vérifié par `check_bac_se.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.integrales` ; autre : `4s-se.suites-reelles` (limites de suites, théorème des gendarmes).

## Énoncé

1. On considère la suite $(K_n)$ définie pour tout entier $n\ge 1$ par $K_n=\displaystyle\int_0^1 \frac{x^n}{1+x^2}\,dx$.
   a) Montrer que $K_1=\frac12\ln 2$.
   b) Vérifier que pour tout entier $n\ge1$, $K_{n+2}+K_n=\dfrac{1}{n+1}$.
   c) En déduire la valeur de $K_3$.
   d) Montrer que pour tout entier $n\ge1$, $0\le K_n\le\dfrac{1}{n+1}$.
   e) Calculer alors $\lim\limits_{n\to+\infty}K_n$.
2. Soit la suite $(I_n)$ définie pour tout entier $n\ge1$ par $I_n=\displaystyle\int_0^1 x^n\ln(1+x^2)\,dx$.
   a) Montrer que $I_n=\dfrac{\ln2}{n+1}-\dfrac{2}{n+1}K_{n+2}$, $n\ge1$.
   b) Calculer $\lim\limits_{n\to+\infty}I_n$ et $\lim\limits_{n\to+\infty}nI_n$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $K_1$ | preuve d'une valeur | primitive $\frac12\ln(1+x^2)$ de $\frac{x}{1+x^2}$ | $\frac12\ln2$ | ligne «primitive puis bornes» |
| 1b | $K_{n+2}+K_n$ | preuve d'une égalité | linéarité, $\frac{x^{n+2}+x^n}{1+x^2}=x^n$ | $\frac1{n+1}$ | ligne «linéarité» |
| 1c | $K_3$ | valeur | 1b avec $n=1$ | $\frac12-\frac12\ln2$ | valeur |
| 1d | encadrement de $K_n$ | inégalité | $0\le\frac{x^n}{1+x^2}\le x^n$ sur $[0,1]$, positivité de l'intégrale | $0\le K_n\le\frac1{n+1}$ | ligne «encadrer puis intégrer» |
| 1e | $\lim K_n$ | limite | gendarmes | $0$ | valeur |
| 2a | expression de $I_n$ | preuve d'une égalité | intégration par parties ($u=\ln(1+x^2)$, $v'=x^n$) | $\frac{\ln2}{n+1}-\frac2{n+1}K_{n+2}$ | ligne «IPP» |
| 2b | $\lim I_n$ et $\lim nI_n$ | limites | 1e + 2a | $0$ et $\ln 2$ | valeurs |

Relu contre le PDF le 2026-12-07 : aucune différence.
