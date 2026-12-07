# Bac Sciences de l'informatique 2025 · session principale · Exercice 1 (5 points)

- Source : https://www.sigmaths.net/sujetsbac/info_p_2025.pdf (4 pages ; la page 4/4 est à compléter et à rendre avec la copie). Exercice 1 : page 1 ; annexe : page 4/4 (figure 1).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-complexes-transformations/BAC_COMPLEXES.md`, vérifié par `check_bac_complexes.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-si.nombres-complexes`.

## Énoncé

1) a) Vérifier que $(3-3i)^2=-18i$.
   b) Résoudre dans $\mathbb C$, l'équation (E) : $z^2-5(1+i)z+17i=0$.
2) Le plan complexe est muni d'un repère orthonormé $(O,\vec u,\vec v)$. On considère les points A, B, C et H d'affixes respectives $z_A=i$, $z_B=1+4i$, $z_C=4+i$ et $z_H=1+2i$.
   a) Placer sur la **figure 1** de l'annexe jointe les points A, B, C et H.
   b) Montrer que les droites (BH) et (AC) sont perpendiculaires en un point J dont on déterminera l'affixe.
   c) Calculer $(z_H-z_A)\left(\overline{z_C-z_B}\right)$.
   d) Déduire que H est l'orthocentre du triangle ABC.
3) a) Soit $S$ l'aire du triangle ABC. Justifier que $S=6$.
   b) La demi-droite $[CH)$ coupe $(AB)$ en un point K. Montrer que $CK=\frac{6}{5}\sqrt{10}$.
   c) Déterminer l'affixe du vecteur $\overrightarrow{CH}$ et justifier que $CK=\frac{6}{5}CH$.
   d) Déduire que l'affixe du point K est $z_K=\frac{2}{5}+\frac{11}{5}i$.

> Annexe (page 4/4), figure 1 : repère $(O,\vec u,\vec v)$ vide, axe des abscisses gradué de $-2$ à $5$, axe des ordonnées gradué de $-2$ à $5$, vecteurs $\vec u$ et $\vec v$ marqués. Aucun point placé. (La figure 2 de la même page sert à l'exercice 4.)

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $(3-3i)^2=-18i$ | vérification | développer | — | ligne de calcul |
| 1b | résoudre (E) | ensemble de solutions | $\Delta=25(1+i)^2-68i=-18i=(3-3i)^2$ | $S=\{4+i,\ 1+4i\}$ | deux valeurs |
| 2a | placer A, B, C, H | construction | lire partie réelle / imaginaire | — | annexe : placer des points |
| 2b | $(BH)\perp(AC)$, affixe de J | démonstration + valeur | (BH) : droite $x=1$ ; (AC) : droite $y=1$ | $z_J=1+i$ | valeur |
| 2c | $(z_H-z_A)\overline{(z_C-z_B)}$ | valeur | $(1+i)(3+3i)$ | $6i$ | valeur |
| 2d | H orthocentre de ABC | déduction | 2c imaginaire pur $\Rightarrow (AH)\perp(BC)$ ; avec 2b, H sur deux hauteurs | — | choix de la propriété |
| 3a | $S=6$ | justification | base $AC=4$, hauteur $BJ=3$ | $S=6$ | ligne de calcul |
| 3b | $CK=\frac65\sqrt{10}$ | démonstration | $[CK]$ hauteur issue de C ; $S=\frac12 AB\cdot CK$, $AB=\sqrt{10}$ | $CK=\frac{12}{\sqrt{10}}=\frac65\sqrt{10}$ | ligne de calcul |
| 3c | affixe de $\overrightarrow{CH}$ ; $CK=\frac65CH$ | valeur + justification | $z_H-z_C=-3+i$, $CH=\sqrt{10}$ | $-3+i$ | valeur |
| 3d | $z_K=\frac25+\frac{11}{5}i$ | déduction | $K\in[CH)$ : $\overrightarrow{CK}=\frac65\overrightarrow{CH}$, $z_K=z_C+\frac65(-3+i)$ | $\frac25+\frac{11}{5}i$ | ligne de calcul |

Relu contre le PDF le 2026-12-07 : aucune différence.
