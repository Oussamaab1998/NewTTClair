# Bac Sciences techniques 2023 · session principale · Exercice 1 (5 points)

- Source : https://www.sigmaths.net/sujetsbac/t_p_2023.pdf (4 pages ; la page 4/4 est à rendre avec la copie). Exercice 1 : page 1 ; pas d'annexe pour cet exercice (l'annexe page 4/4 contient les figures des exercices 3 et 4 ; les constructions de 3)b) et 3)d) se font sur la copie).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-complexes-transformations/BAC_COMPLEXES.md`, vérifié par `check_bac_complexes.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.equations-a-coefficients-complexes` ; autre : `4s-st.nombres-complexes` (questions 3 et 4).

## Énoncé

1) Dans l'ensemble $\mathbb C$ des nombres complexes, on considère l'équation
   (E) : $z^2-2(1+i)z-4i=0$.
   a) Montrer que l'équation (E) est équivalente à : $\left[z-(1+i)\right]^2=\left[\sqrt3(1+i)\right]^2$.
   b) En déduire les solutions de (E).
2) Soit dans l'ensemble $\mathbb C$ des nombres complexes, l'équation (E') : $z^3-(2+4i)z^2-4z-8=0$.
   a) Vérifier que $2i$ est une solution de (E').
   b) Vérifier que pour tout nombre complexe $z$ :
      $z^3-(2+4i)z^2-4z-8=(z-2i)\left[z^2-2(1+i)z-4i\right]$.
   c) Résoudre alors l'équation (E').
3) Dans le plan complexe rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$, on donne les points $A$, $B$, $C$ et $D$ d'affixes respectives $z_A=2i$, $z_B=(1+\sqrt3)(1+i)$, $z_C=(1-\sqrt3)(1+i)$ et $z_D=2$.
   a) Vérifier que $AB=AC=AD=2\sqrt2$. En déduire que les points $B$, $C$ et $D$ appartiennent à un même cercle $\mathscr C$ que l'on précisera.
   b) Placer les points $A$ et $D$, puis construire le cercle $\mathscr C$.
   c) Montrer que $\arg(z_B)=\frac{\pi}{4}+2k\pi$ et que $\arg(z_C)=\frac{5\pi}{4}+2k\pi$, $k\in\mathbb Z$.
   d) Construire alors les points $B$ et $C$.
4) Montrer que le quadrilatère $ABDC$ est un losange.
   Montrer que son aire est $4\sqrt3$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | (E) sous forme d'un carré | démonstration | forme canonique : $(z-(1+i))^2=(1+i)^2+4i=6i=3(1+i)^2$ | — | chaîne d'égalités |
| 1b | solutions de (E) | ensemble de solutions | $a^2=b^2\iff a=\pm b$ | $S=\{(1+\sqrt3)(1+i),\ (1-\sqrt3)(1+i)\}$ | deux valeurs |
| 2a | $2i$ racine de (E') | vérification | substitution : $(2i)^3=-8i$, $(2i)^2=-4$ | $-8i+(8+16i)-8i-8=0$ | ligne de calcul |
| 2b | factorisation | vérification | développer le produit | — | chaîne d'égalités |
| 2c | résoudre (E') | ensemble de solutions | produit nul + 1b | $S=\{2i,\ (1+\sqrt3)(1+i),\ (1-\sqrt3)(1+i)\}$ | trois valeurs |
| 3a | $AB=AC=AD=2\sqrt2$ ; cercle | calcul + déduction | modules : $z_B-z_A=(1+\sqrt3)+(\sqrt3-1)i$, etc. | $\mathscr C$ : cercle de centre $A$, de rayon $2\sqrt2$ | valeurs + choix |
| 3b | placer $A$, $D$, tracer $\mathscr C$ | construction | — | — | placer des points, cercle |
| 3c | $\arg z_B$, $\arg z_C$ | démonstration | $1+\sqrt3>0$, $1-\sqrt3<0$, $\arg(1+i)=\frac\pi4$ | $\frac\pi4$ ; $\frac{5\pi}{4}$ (soit $-\frac{3\pi}{4}$) | valeur |
| 3d | construire $B$, $C$ | construction | intersection de $\mathscr C$ et de la droite $y=x$ | — | placer des points |
| 4 | $ABDC$ losange ; aire | démonstration + valeur | diagonales $[AD]$ et $[BC]$ de même milieu $1+i$ et $AB=AC$ (ou 4 côtés égaux) ; aire $=\frac{AD\cdot BC}{2}$, $AD=2\sqrt2$, $BC=2\sqrt6$ | aire $=4\sqrt3$ | ligne de calcul |

Relu contre le PDF le 2026-12-07 : aucune différence.
