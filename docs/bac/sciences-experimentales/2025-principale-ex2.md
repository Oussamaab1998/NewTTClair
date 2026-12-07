# Bac Sciences expérimentales 2025 · session principale · Exercice 2 (5 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_p_2025.pdf (5 pages ; les pages 4/5 et 5/5 sont à rendre avec la copie, elles ne concernent pas cet exercice). Exercice 2 : bas de la page 1 et haut de la page 2.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md` (exercice B5), vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image des pages, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.droites-plans-spheres` ; autre : `4s-se.produit-scalaire-vectoriel-espace`.

## Énoncé

L'espace est rapporté à un repère orthonormé direct $(O,\vec i,\vec j,\vec k)$.

On considère les points $A(1,1,3)$, $B(-3,1,1)$ et $C(3,-2,1)$.

1) a) Calculer les composantes du vecteur $\overrightarrow{AB}\wedge\overrightarrow{AC}$.
   En déduire que les points A, B et C déterminent un plan P.
   b) Montrer qu'une équation cartésienne de P est $x+2y-2z+3=0$.
2) a) Vérifier que le point $D(3,5,-1)$ n'appartient pas au plan P.
   b) Soit Q le plan passant par D et parallèle au plan P.
   Montrer qu'une équation cartésienne de Q est $x+2y-2z-15=0$.
3) Soit (S) l'ensemble des points $M(x,y,z)$ de l'espace tels que $x^2+y^2+z^2-4x-6y-2z+5=0$.
   a) Montrer que (S) est la sphère de centre $I(2,3,1)$ et de rayon $R=3$.
   b) Montrer que (S) est tangente au plan P en A et au plan Q en D.
4) Soit $t\in\,]1,+\infty[$, on considère le point $J(2+t,\,3+2t,\,1-2t)$.
   a) Montrer que les points A, D et J sont alignés.
   b) Vérifier que $d(J,P)=3t+3$ et $d(J,Q)=3t-3$.
5) Soit $(S_t)$ la sphère de centre J et tangente au plan P.
   Montrer que $(S_t)$ et Q se coupent suivant le cercle de rayon $r=6\sqrt t$ et de centre D.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $\overrightarrow{AB}\wedge\overrightarrow{AC}$, plan P | valeur + justification | produit vectoriel non nul | $(-6,-12,12)$ | nouvelle ligne : espace |
| 1b | équation de P | montrer-que | normal $(1,2,-2)$ + point A | $x+2y-2z+3=0$ | nouvelle ligne : espace |
| 2a | $D\notin P$ | vérification | substitution | $18\neq0$ | valeur |
| 2b | plan Q parallèle à P par D | montrer-que | même vecteur normal | $x+2y-2z-15=0$ | nouvelle ligne : espace |
| 3a | centre et rayon de (S) | montrer-que | forme canonique | $I(2,3,1)$, $R=3$ | nouvelle ligne : espace |
| 3b | tangences en A et en D | montrer-que | $d(I,P)=d(I,Q)=3$, $\overrightarrow{IA}$ et $\overrightarrow{ID}$ normaux | — | preuve rédigée |
| 4a | A, D, J alignés | montrer-que | $\overrightarrow{AJ}=\frac{1+t}{2}\overrightarrow{AD}$ | — | preuve rédigée |
| 4b | $d(J,P)$, $d(J,Q)$ | vérification | formule de la distance, $t>1$ | $3t+3$ ; $3t-3$ | valeur |
| 5 | $(S_t)\cap Q$ | montrer-que | $r^2=(3t+3)^2-(3t-3)^2=36t$, centre = projeté de J sur Q | $r=6\sqrt t$, centre D | preuve rédigée |

Relu contre le PDF le 2026-12-07 : aucune différence.
