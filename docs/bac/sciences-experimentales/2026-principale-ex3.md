# Bac Sciences expérimentales 2026 · session principale · Exercice 3 (5 points)

- Source : https://www.sigmaths.net/sujetsbac/sc_p_2026.pdf (4 pages ; la page 4/4 est à rendre avec la copie). Exercice 3 : page 2/4 ; annexe : page 4/4.
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-complexes-transformations/BAC_COMPLEXES.md`, vérifié par `check_bac_complexes.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-se.nombres-complexes` ; autre : `4s-se.equations-a-coefficients-complexes` (question 1).

## Énoncé

1) On considère dans $\mathbb{C}$, l'équation $(E)$ : $z^2-\left(3\sqrt3+i\right)z+6+2\sqrt3\,i=0$.
   a) Vérifier que $\left(\sqrt3-i\right)^2=2-2\sqrt3\,i$.
   b) Résoudre l'équation $(E)$.

Le plan est rapporté à un repère orthonormé direct $(O,\vec u,\vec v)$. On considère les points A, B, C et D d'affixes respectives $a=\sqrt3+i$ , $b=2i$ , $c=2\sqrt3$ et $d=\left(1+\sqrt3\right)(1+i)$.
Dans **la figure de l'annexe ci-jointe,** on a placé le point B.

2) a) Montrer que le point A est le milieu du segment $[BC]$.
   b) Vérifier que $a=2e^{i\frac{\pi}{6}}$. Construire, **dans l'annexe**, les points A et C.
3) Soit $\zeta$ le cercle de centre A et de rayon 2.
   a) Vérifier que le point D appartient au cercle $\zeta$.
   b) Montrer que $b-c=2i(d-a)$. En déduire que les droites $(AD)$ et $(BC)$ sont perpendiculaires.
   c) Construire, **dans l'annexe**, le point D.
4) Soit M un point du cercle $\zeta$ d'affixe $z$ non nulle.
   a) Justifier que $|z-a|^2=4$. En déduire que $z\bar z=a\bar z+\bar a z$.
   b) On pose $z=re^{i\theta}$ , $r>0$ et $\theta\in\mathbb{R}$. Montrer que $r=4\cos\left(\theta-\frac{\pi}{6}\right)$.
   c) Ecrire le nombre complexe $d$ sous forme exponentielle. Déduire que $\cos\frac{\pi}{12}=\frac{\sqrt2+\sqrt6}{4}$.
5) Le cercle de centre O et passant par le point D recoupe le cercle $\zeta$ en un point H d'affixe $h$.
   Déterminer un argument de $h$.

> Annexe (page 4/4, « Figure ») : repère orthonormé $(O,\vec u,\vec v)$, axes gradués de $-4$ à $4$ sur chaque axe, vecteurs $\vec u$ et $\vec v$ dessinés. Seul le point B (affixe $2i$, sur l'axe des ordonnées) est placé.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $(\sqrt3-i)^2=2-2\sqrt3\,i$ | vérification | développer un carré | $3-2\sqrt3\,i-1=2-2\sqrt3\,i$ | ligne de calcul |
| 1b | résoudre $(E)$ | solutions | discriminant $\Delta=2-2\sqrt3\,i=(\sqrt3-i)^2$, formule des racines | $S=\{2\sqrt3\ ;\ \sqrt3+i\}$ | valeurs (2 racines) |
| 2a | A milieu de $[BC]$ | démonstration | $\frac{b+c}{2}=a$ | $\frac{2i+2\sqrt3}{2}=\sqrt3+i=a$ | ligne de calcul |
| 2b | $a=2e^{i\pi/6}$ ; construire A et C | vérification + construction | module 2, argument $\frac{\pi}{6}$ ; C sur l'axe réel | $\lvert a\rvert=2$, $\arg a\equiv\frac{\pi}{6}\ [2\pi]$ ; $C(2\sqrt3\ ;\ 0)$, A milieu de $[BC]$ | annexe : placer A et C |
| 3a | $D\in\zeta$ | démonstration | $\lvert d-a\rvert=2$ | $d-a=1+i\sqrt3$, $\lvert d-a\rvert=2$ | ligne de calcul |
| 3b | $b-c=2i(d-a)$ ; $(AD)\perp(BC)$ | démonstration | calcul ; $\frac{b-c}{d-a}$ imaginaire pur | $2i(1+i\sqrt3)=-2\sqrt3+2i=b-c$ | ligne de calcul + choix |
| 3c | construire D | construction | D sur $\zeta$ et sur la perpendiculaire à $(BC)$ en A (côté $y>0$) | $D(1+\sqrt3\ ;\ 1+\sqrt3)$ | annexe : placer D |
| 4a | $\lvert z-a\rvert^2=4$ ; $z\bar z=a\bar z+\bar a z$ | démonstration | $\lvert w\rvert^2=w\bar w$, $\lvert a\rvert^2=4$ | $z\bar z-a\bar z-\bar a z+4=4$ | lignes de calcul |
| 4b | $r=4\cos(\theta-\frac{\pi}{6})$ | démonstration | remplacer $z=re^{i\theta}$, $a=2e^{i\pi/6}$ ; $r^2=4r\cos(\theta-\frac{\pi}{6})$, $r>0$ | $r=4\cos(\theta-\frac{\pi}{6})$ | lignes de calcul |
| 4c | forme exponentielle de $d$ ; $\cos\frac{\pi}{12}$ | valeur + démonstration | $d=(1+\sqrt3)\sqrt2\,e^{i\pi/4}$ ; appliquer 4b à D ($\theta=\frac{\pi}{4}$) | $d=(\sqrt2+\sqrt6)e^{i\frac{\pi}{4}}$ ; $\sqrt2+\sqrt6=4\cos\frac{\pi}{12}$ | valeur + ligne |
| 5 | un argument de $h$ | valeur | $\lvert h\rvert=\lvert d\rvert$ et 4b : $\cos(\theta-\frac{\pi}{6})=\cos\frac{\pi}{12}$, $\theta\ne\frac{\pi}{4}$ | $\arg h\equiv\frac{\pi}{12}\ [2\pi]$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
