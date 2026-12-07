# Bac Sciences expérimentales 2023 · session principale · Exercice 2 (5.5 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_p_2023.pdf (5 pages ; les pages 4/5 et 5/5 sont à rendre avec la copie). Exercice 2 : page 2 sur 5 ; annexe : page 4 sur 5 (Figure 1 ; la Figure 2 de la page 5 sert à un autre exercice).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-complexes-transformations/BAC_COMPLEXES.md`, vérifié par `check_bac_complexes.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.nombres-complexes` ; autre : `4s-se.equations-a-coefficients-complexes` (question A/1).

## Énoncé

On considère dans $\mathbb{C}$, l'équation $(E)$ : $z^2+(1-3i\sqrt3)z-8=0$.

**A/** 1. a) Montrer que le discriminant $\Delta$ de l'équation $(E)$ est égal à $(3-i\sqrt3)^2$.
   b) Résoudre l'équation $(E)$.

Le plan est rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$.
Dans **la figure 1 de l'annexe,** les points I et A sont d'affixes respectives $1$ et $a=1+i\sqrt3$.

2. a) Vérifier que $a=2e^{i\frac{\pi}{3}}$ puis écrire $\frac1a$ et $a^2$ sous forme exponentielle.
   b) Construire dans la figure 1, les points B et C d'affixes respectives $\frac1a$ et $a^2$.

**B/ Dans la figure 1 de l'annexe, M est un point de la droite (IA) d'affixe $z$ et distinct de I.**

On désigne par N , P et P' les points d'affixes respectives $z^2$ , $\frac1z$ et $\bar z$.

1. Justifier que $\mathrm{Re}(z)=1$.

Dans la suite, on pose $z=1+ib$, où $b$ est un réel non nul.

2. a) Montrer que les droites $(MN)$ et $(OM)$ sont perpendiculaires.
   b) Vérifier que $\mathrm{Im}(z^2)=2\,\mathrm{Im}(z)$.
   c) Construire alors le point N.
3. a) Montrer que les points O, P et P' sont alignés.
   b) Justifier que les points I et P sont distincts.
   c) Montrer que le point P appartient au cercle de diamètre $[OI]$.
   d) Construire alors le point P.

> Annexe (page 4 sur 5, « Figure 1 ») : repère orthonormé $(O,\vec u,\vec v)$, axes avec graduations sans nombres (environ $-4$ à $5$ en abscisse, $-4$ à $4$ en ordonnée). La droite verticale (IA), d'équation $x=1$, est tracée. Points placés : O, I (affixe 1), A (affixe $1+i\sqrt3$) et M sur (IA), entre I et A, d'ordonnée environ $0.4$ (valeur non donnée).

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| A1a | $\Delta=(3-i\sqrt3)^2$ | démonstration | $\Delta=(1-3i\sqrt3)^2+32$ | $\Delta=6-6\sqrt3\,i=(3-i\sqrt3)^2$ | lignes de calcul |
| A1b | résoudre $(E)$ | solutions | formule des racines | $S=\{1+i\sqrt3\ ;\ -2+2i\sqrt3\}$ (soit $a$ et $a^2$) | valeurs (2 racines) |
| A2a | $a=2e^{i\pi/3}$ ; $\frac1a$, $a^2$ en exponentielle | valeurs | module, argument ; $\frac1a$ et $a^2$ par les règles | $\frac1a=\frac12e^{-i\frac{\pi}{3}}$ ; $a^2=4e^{i\frac{2\pi}{3}}$ | valeurs |
| A2b | construire B et C | construction | B sur $[OA']$ avec $A'$ symétrique de A par rapport à l'axe réel, $OB=\frac12$ ; C : racine de $(E)$, $C(-2\ ;\ 2\sqrt3)$, $OC=4$ | $B(\frac14\ ;\ -\frac{\sqrt3}{4})$, $C(-2\ ;\ 2\sqrt3)$ | annexe : placer B et C |
| B1 | $\mathrm{Re}(z)=1$ | justification | (IA) est la droite $x=1$ | $\mathrm{Re}(z)=1$ | choix / ligne |
| B2a | $(MN)\perp(OM)$ | démonstration | $\frac{z^2-z}{z}=z-1=ib$ imaginaire pur non nul | $\frac{z^2-z}{z-0}=ib$ | ligne de calcul |
| B2b | $\mathrm{Im}(z^2)=2\,\mathrm{Im}(z)$ | vérification | $z^2=1-b^2+2ib$ | $\mathrm{Im}(z^2)=2b$ | ligne de calcul |
| B2c | construire N | construction | N sur la perpendiculaire à $(OM)$ en M et sur la droite $y=2b$ | — | annexe : placer N |
| B3a | O, P, P' alignés | démonstration | $\frac1z=\frac{\bar z}{\lvert z\rvert^2}$, rapport réel | $\frac{1/z}{\bar z}=\frac1{\lvert z\rvert^2}\in\mathbb{R}$ | ligne de calcul |
| B3b | I et P distincts | justification | $\frac1z=1\iff z=1$, or $M\ne I$ | $\frac1z\ne1$ | choix / ligne |
| B3c | P sur le cercle de diamètre $[OI]$ | démonstration | $\lvert\frac1z-\frac12\rvert=\frac{\lvert 2-z\rvert}{2\lvert z\rvert}$ et $\lvert 2-z\rvert=\lvert 1-ib\rvert=\lvert z\rvert$ | $\lvert\frac1z-\frac12\rvert=\frac12$ | lignes de calcul |
| B3d | construire P | construction | P' symétrique de M par rapport à l'axe réel ; P = second point d'intersection de $(OP')$ avec le cercle de diamètre $[OI]$ | — | annexe : placer P |

Relu contre le PDF le 2026-12-07 : 1 correction (figure 1 de l'annexe : ordonnée de M lue environ 0.4, et non 0.5).
