# Bac Sciences techniques 2025 · session de contrôle · Exercice 2 (5 points)

- Source : https://www.sigmaths.net/sujetsbac/t_c_2025.pdf (4 pages ; la page 4/4 est à compléter et à rendre avec la copie). Exercice 2 : pages 1 et 2 ; pas d'annexe pour cet exercice (l'annexe page 4/4 sert à l'exercice 1).
- Durée 3h, coefficient 3.
- Correction officielle : aucune lue. Notre corrigé : `docs/exercises/4s/4s-complexes-transformations/BAC_COMPLEXES.md`, vérifié par `check_bac_complexes.py`.
- Transcription : agent, lue sur l'image de la page, à relire contre le PDF (reviewed: false).
- Chapitre principal : `4s-st.nombres-complexes` ; autre : `4s-st.equations-a-coefficients-complexes` (partie I).

## Énoncé

I) Soit dans $\mathbb C$ l'équation : $(E_\theta) : z^2-2z+1-e^{-2i\theta}=0$ avec $\theta$ est un réel.

1) Montrer que $(E_\theta)$ est équivalente à $(z-1)^2=(e^{-i\theta})^2$.
2) Résoudre alors l'équation $(E_\theta)$ dans $\mathbb C$.

II) Dans le plan complexe muni d'un repère orthonormé direct $(O,\vec u,\vec v)$, on considère les points $A$, $M$ et $N$ d'affixes respectives : $z_A=1$, $z_M=1+e^{-i\theta}$ et $z_N=1-e^{-i\theta}$ avec $\theta\in\,]0,\pi[$.

1) a) Vérifier que le point $A$ est le milieu du segment $[MN]$.
   b) Montrer que $M$ et $N$ sont deux points du cercle de centre $A$ et de rayon 1.
   c) Déduire que le triangle $OMN$ est rectangle en $O$.
2) Soit $M'$ le point d'affixe $z_{M'}=(1+i\sqrt3)\,z_M$.
   a) Montrer que $OM'=2\,OM$.
   b) Montrer que $MM'=\sqrt3\,OM$.
   c) En déduire que le triangle $OMM'$ est rectangle en $M$.
3) a) Montrer que $z_M=2\cos\left(\frac{\theta}{2}\right)e^{-i\frac{\theta}{2}}$.
   b) Montrer que l'aire du triangle $OMM'$ est $\mathcal A=2\sqrt3\cos^2\left(\frac{\theta}{2}\right)$.
   c) Déterminer la valeur de $\theta$ pour que $\mathcal A=\frac{\sqrt3}{2}$.

## Questions

| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I.1 | $(E_\theta)\iff(z-1)^2=(e^{-i\theta})^2$ | démonstration | $z^2-2z+1=(z-1)^2$ et $e^{-2i\theta}=(e^{-i\theta})^2$ | — | chaîne d'égalités |
| I.2 | résoudre $(E_\theta)$ | ensemble de solutions | $a^2=b^2\iff a=b$ ou $a=-b$ | $S=\{1+e^{-i\theta},\ 1-e^{-i\theta}\}$ | deux valeurs |
| II.1a | $A$ milieu de $[MN]$ | vérification | $\frac{z_M+z_N}{2}=1=z_A$ | — | ligne de calcul |
| II.1b | $M,N$ sur le cercle $\mathcal C(A,1)$ | démonstration | $AM=\lvert e^{-i\theta}\rvert=1$, $AN=\lvert -e^{-i\theta}\rvert=1$ | — | ligne de calcul |
| II.1c | $OMN$ rectangle en $O$ | déduction | $[MN]$ diamètre du cercle, $O$ sur le cercle ($OA=1$) | — | choix de la propriété |
| II.2a | $OM'=2\,OM$ | démonstration | $\lvert 1+i\sqrt3\rvert=2$ | — | module d'un produit |
| II.2b | $MM'=\sqrt3\,OM$ | démonstration | $z_{M'}-z_M=i\sqrt3\,z_M$, $\lvert i\sqrt3\rvert=\sqrt3$ | — | module d'un produit |
| II.2c | $OMM'$ rectangle en $M$ | déduction | Pythagore : $OM^2+MM'^2=4\,OM^2=OM'^2$ | — | choix de la propriété |
| II.3a | forme $2\cos(\frac\theta2)e^{-i\frac\theta2}$ | démonstration | factoriser par $e^{-i\theta/2}$, formule d'Euler | — | chaîne d'égalités |
| II.3b | aire $\mathcal A=2\sqrt3\cos^2(\frac\theta2)$ | démonstration | $\mathcal A=\frac12 OM\cdot MM'=\frac{\sqrt3}{2}OM^2$, $OM=2\cos(\frac\theta2)$ (positif car $\frac\theta2\in]0,\frac\pi2[$) | — | ligne de calcul |
| II.3c | $\theta$ pour $\mathcal A=\frac{\sqrt3}{2}$ | valeur | $\cos^2(\frac\theta2)=\frac14$, $\cos(\frac\theta2)=\frac12$ | $\theta=\frac{2\pi}{3}$ | valeur |

Relu contre le PDF le 2026-12-07 : aucune différence.
