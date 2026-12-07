# Bac Sciences techniques 2022 · session principale · Exercice 1 (4,5 points)

- Source : https://www.sigmaths.net/sujetsbac/t_p_2022.pdf (5 pages ; les pages 4/5 et 5/5 sont à rendre avec la copie, elles ne concernent pas cet exercice). Exercice 1 : page 1.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md` (exercice B6), vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.produit-scalaire-vectoriel-mixte` ; autre : `4s-st.droites-et-plans-dans-l-espace`.

## Énoncé

Dans l'espace muni d'un repère orthonormé direct $(O,\vec i,\vec j,\vec k)$, on donne les points

$A(-1,-1,-1)$, $B(-2,-1,0)$, $C(1,1,-5)$ et le vecteur $\vec N\begin{pmatrix}1\\1\\1\end{pmatrix}$.

1) a) Vérifier que $\overrightarrow{AB}\wedge\overrightarrow{AC}=-2\vec N$. En déduire que A, B et C ne sont pas alignés.
   b) Soit P le plan passant par A, B et C.
   Montrer qu'une équation de P est $x+y+z+3=0$.
   c) On considère les points $E(1,0,2)$ et $H(-1,-2,0)$.
   Vérifier que $\overrightarrow{HE}=2\vec N$. En déduire que H est le projeté orthogonal de E sur le plan P.
   d) Calculer le volume du tétraèdre EABC.
2) On considère dans l'espace, l'ensemble S des points $M(x,y,z)$ tels que :
   $x^2+y^2+z^2-2x-4z-9=0$.
   a) Montrer que S est la sphère de centre E et de rayon $\sqrt{14}$.
   b) Montrer que P coupe S suivant le cercle $(\zeta_1)$ du plan P de centre H et de rayon $\sqrt2$.
   c) Vérifier que A et B appartiennent à $(\zeta_1)$.
3) On considère le plan $Q : x-5y+z-3=0$.
   a) Montrer que P et Q sont sécants suivant la droite (AB).
   b) Vérifier que $E\in Q$.
   c) En déduire que le plan Q coupe la sphère S suivant un cercle $(\zeta_2)$ dont on précisera le centre et le rayon.
   d) Montrer que $(\zeta_1)$ et $(\zeta_2)$ se coupent en A et B.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $\overrightarrow{AB}\wedge\overrightarrow{AC}=-2\vec N$, non alignés | vérification + justification | produit vectoriel | $(-2,-2,-2)$ | nouvelle ligne : espace |
| 1b | équation de P | montrer-que | normal $\vec N$ + point A | $x+y+z+3=0$ | nouvelle ligne : espace |
| 1c | H projeté de E sur P | montrer-que | $H\in P$ et $\overrightarrow{HE}$ normal | — | preuve rédigée |
| 1d | volume EABC | valeur | $\frac13\times\frac12\lVert\overrightarrow{AB}\wedge\overrightarrow{AC}\rVert\times EH$ | $2$ | valeur |
| 2a | centre et rayon de S | montrer-que | forme canonique | $E$, $\sqrt{14}$ | nouvelle ligne : espace |
| 2b | $P\cap S=(\zeta_1)$ | montrer-que | $d(E,P)=EH=2\sqrt3<\sqrt{14}$, $r=\sqrt{14-12}$ | centre H, rayon $\sqrt2$ | preuve rédigée |
| 2c | $A,B\in(\zeta_1)$ | vérification | $HA=HB=\sqrt2$, A et B dans P | — | valeur |
| 3a | $P\cap Q=(AB)$ | montrer-que | normaux non colinéaires, A et B dans Q | — | preuve rédigée |
| 3b | $E\in Q$ | vérification | substitution | — | valeur |
| 3c | $Q\cap S=(\zeta_2)$ | valeur | Q passe par le centre : grand cercle | centre E, rayon $\sqrt{14}$ | valeur |
| 3d | $(\zeta_1)\cap(\zeta_2)=\{A,B\}$ | montrer-que | $\subset S\cap(AB)$, au plus deux points | — | preuve rédigée |

Relu contre le PDF le 2026-12-07 : aucune différence.
