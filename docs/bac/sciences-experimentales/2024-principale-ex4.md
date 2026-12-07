# Bac Sciences expérimentales 2024 · session principale · Exercice 4 (5 points)

- Source : https://www.sigmaths.net/sujetsbac/ScExp_principale_2024.pdf (5 pages, scan sans couche texte). Exercice 4 : page 4/5.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md` (exercice B4), vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.produit-scalaire-vectoriel-espace` ; autre : `4s-se.droites-plans-spheres`.

## Énoncé

L'espace est rapporté à un repère orthonormé direct $(O,\vec i,\vec j,\vec k)$.

On considère les points $A(-2,-1,0)$, $B(1,3,1)$, $C(0,1,1)$ et $I(1,0,-2)$.

1. a) Déterminer les composantes du vecteur $\overrightarrow{AB}\wedge\overrightarrow{AC}$.
   b) En déduire que les points A, B et C déterminent un plan P.
   c) Montrer qu'une équation cartésienne de P est $2x-y-2z+3=0$.
2. a) Vérifier que le point I n'appartient pas au plan P.
   b) Calculer le volume V du tétraèdre ABCI.
3. a) Déterminer une équation de la sphère (S) de centre I et tangente à P.
   b) Justifier que le point $H(-1,1,0)$ est le point de contact de (S) et P.
   c) Déterminer une représentation paramétrique de la droite (IH).
4. Soit $\zeta$ le cercle du plan P de centre H et tangent à la droite (AC).
   a) Montrer que le cercle $\zeta$ est de rayon $r=1$.
   b) Montrer qu'il existe un point M de la droite (IH), distinct de I, tel que la distance $d(M,P)$ de M à P est égale à 3.
   c) En déduire que les deux sphères de centres respectifs M et I et de rayon $R=\sqrt{10}$ coupent P suivant le cercle $\zeta$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $\overrightarrow{AB}\wedge\overrightarrow{AC}$ | valeur (vecteur) | produit vectoriel | $(2,-1,-2)$ | nouvelle ligne : espace |
| 1b | A, B, C déterminent un plan | justification | produit vectoriel non nul | — | preuve rédigée |
| 1c | équation de P | montrer-que | vecteur normal + point A | $2x-y-2z+3=0$ | nouvelle ligne : espace |
| 2a | $I\notin P$ | vérification | substitution | $9\neq0$ | valeur |
| 2b | volume ABCI | valeur | $\frac13\times$ aire$(ABC)\times d(I,P)$ | $V=\frac32$ | valeur |
| 3a | sphère de centre I tangente à P | équation | $R=d(I,P)=3$ | $(x-1)^2+y^2+(z+2)^2=9$ | nouvelle ligne : espace |
| 3b | H point de contact | justification | $H\in P$ et $\overrightarrow{IH}$ colinéaire à $\vec n$ | — | preuve rédigée |
| 3c | droite (IH) | représentation paramétrique | point I, vecteur $\overrightarrow{IH}(-2,1,2)$ | $x=1-2t,\ y=t,\ z=-2+2t$ | nouvelle ligne : espace |
| 4a | rayon de $\zeta$ | montrer-que | K projeté de H sur (AC) : $AK=\frac{\overrightarrow{AH}\cdot\overrightarrow{AC}}{AC}=2$, $r^2=AH^2-AK^2$ | $r=1$ | valeur |
| 4b | M sur (IH), $d(M,P)=3$ | existence | symétrique de I par rapport à P | $M(-3,2,2)$ | valeur |
| 4c | deux sphères coupent P suivant $\zeta$ | montrer-que | $\sqrt{R^2-d^2}=1$, centre H | — | preuve rédigée |

Relu contre le PDF le 2026-12-07 : aucune différence.
