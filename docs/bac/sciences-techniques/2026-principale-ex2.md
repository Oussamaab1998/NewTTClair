# Bac Sciences techniques 2026 · session principale · Exercice 2 (5 points)

- Source : https://www.sigmaths.net/sujetsbac/t_p_2026.pdf (6 pages ; les pages 5/6 et 6/6 sont à compléter et à rendre avec la copie, elles ne concernent pas cet exercice). Exercice 2 : page 2/6.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md` (exercice B7), vérifié par `check_bac.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.produit-scalaire-vectoriel-mixte` (selon `docs/content/sources/4s-st.md`) ; le contenu est surtout `4s-st.droites-et-plans-dans-l-espace` (sphères, plan tangent, intersection de deux sphères).

## Énoncé

L'espace $\xi$ est muni d'un repère orthonormé direct $(O,\vec i,\vec j,\vec k)$. On donne les points $A(3,-1,1)$, $B(2,1,-1)$ et $C(0,-1,1)$.

1) Soit S la sphère de centre A et passant par C.
   a) Montrer que le rayon de S est égal à 3.
   b) Montrer qu'une équation cartésienne de S est $x^2+y^2+z^2-6x+2y-2z+2=0$.
2) a) Vérifier que B appartient à S.
   b) Soit P le plan tangent à S en B.
   Montrer qu'une équation cartésienne de P est $x-2y+2z+2=0$.
3) Soit S′ l'ensemble des points $M(x,y,z)$ de l'espace $\xi$ vérifiant :
   $x^2+y^2+z^2+2y-2z-2=0$
   a) Montrer que S′ est la sphère de centre C et de rayon 2.
   b) Montrer que P et S′ sont tangents.
   c) Justifier que $H\left(-\frac23,\frac13,-\frac13\right)$ est le point de contact de P et S′.
4) a) Montrer que $M(x,y,z)\in S\cap S'$ si et seulement si $\begin{cases}x^2+y^2+z^2+2y-2z-2=0\\ 3x-2=0\end{cases}$
   b) On considère le plan $Q : 3x-2=0$.
   Montrer que la droite (AC) est perpendiculaire à Q au point $\Omega\left(\frac23,-1,1\right)$.
   c) Montrer que Q coupe S′ suivant le cercle $\Gamma$ de centre $\Omega$ et de rayon $r=\frac43\sqrt2$.
   d) Déterminer alors $S\cap S'$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | rayon de S | montrer-que | $AC=\lVert\overrightarrow{AC}\rVert$ | $3$ | valeur |
| 1b | équation de S | montrer-que | développer $(x-3)^2+(y+1)^2+(z-1)^2=9$ | — | nouvelle ligne : espace |
| 2a | $B\in S$ | vérification | $AB=3$ ou substitution | — | valeur |
| 2b | plan tangent en B | montrer-que | normal $\overrightarrow{AB}(-1,2,-2)$, point B | $x-2y+2z+2=0$ | nouvelle ligne : espace |
| 3a | centre et rayon de S′ | montrer-que | forme canonique | $C$, $2$ | nouvelle ligne : espace |
| 3b | P et S′ tangents | montrer-que | $d(C,P)=2$ | — | preuve rédigée |
| 3c | point de contact H | justification | $H\in P$ et $\overrightarrow{CH}$ colinéaire au normal | — | preuve rédigée |
| 4a | système de $S\cap S'$ | montrer-que | soustraire les deux équations | — | preuve rédigée |
| 4b | $(AC)\perp Q$ en $\Omega$ | montrer-que | $\overrightarrow{AC}$ colinéaire au normal $(1,0,0)$ ; $\Omega\in(AC)\cap Q$ | — | preuve rédigée |
| 4c | $Q\cap S'=\Gamma$ | montrer-que | $d(C,Q)=\frac23$, $r=\sqrt{4-\frac49}$ | centre $\Omega$, $r=\frac43\sqrt2$ | valeur |
| 4d | $S\cap S'$ | ensemble | 4a : $S\cap S'=S'\cap Q$ | le cercle $\Gamma$ | valeur |

Relu contre le PDF le 2026-12-07 : 1 correction (en-tête : « à compléter et à rendre »).
