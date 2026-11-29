# Bac Maths 2020 · session principale

- Source : `~/Downloads/math-20-p.pdf` (5 pages, scan). Annexe à rendre : page 5/5, figure 1 (cercle (Γ) de rayon √2, points A, B, C, Q(a) pour l'exercice 2) et figure 2 (repère avec la droite y = x, α et √2/2 placés, pour l'exercice 4).
- Durée 4h, coefficient 4 (as printed).
- Correction : aucune.
- Transcription : agent, à relire contre le PDF (reviewed: false).

## Vue d'ensemble
| Ex | Points | Chapitre principal | Autres chapitres | En une ligne | Figure / annexe |
|---|---|---|---|---|---|
| 1 | 5 | 4s-m.deplacements | 4s-m.isometries-du-plan | Rotations de centres G et E autour d'un triangle, carré LJKI, symétrie glissante et antidéplacements | Figure dans l'énoncé (p. 1), pas sur l'annexe |
| 2 | 4 | 4s-m.nombres-complexes | 4s-m.similitudes | Point Q sur un cercle, alignement et orthogonalité en complexes, projeté H, point N et son lieu | Figure 1 de l'annexe (p. 5) : constructions de R, P, N |
| 3 | 4 | 4s-m.divisibilite | 4s-m.identite-de-bezout | Suite $a_n=2\times5^n+7$ : restes modulo 8 et 1000, trois derniers chiffres, PGCD | aucune |
| 4 | 7 | 4s-m.fonction-exponentielle | 4s-m.fonctions-reciproques, 4s-m.integrales, 4s-m.suites-reelles | $f(x)=\frac1{\sqrt{1+e^{2x}}}$, bijection et réciproque, aire, intégrales $F_k$ de $f^k$ et somme limite | Figure 2 de l'annexe (p. 5) : tracer (ζ) et (ζ') |

## Exercice 1 (5 points) · 4s-m.deplacements

### Énoncé
Le plan est orienté.

Dans la figure ci-contre, ABC est un triangle direct, non rectangle et non isocèle.

GAC et EBA sont des triangles directs, rectangles et isocèles respectivement en G et en E.

L, K, I et J sont les milieux respectifs des côtés $[BC]$, $[GE]$, $[EL]$ et $[GL]$. F et H sont les symétriques respectifs de G et J par rapport à L.

On note $r_1$ et $r_2$ les rotations de même angle $\frac{\pi}{2}$ et de centres respectifs G et E. $S_L$ désigne la symétrie centrale de centre L.

1) a) Déterminer $r_2\circ S_L\circ r_1(A)$.
   Caractériser $r_2\circ S_L\circ r_1$.
   b) En déduire que le triangle EFG est rectangle, isocèle.
   c) Justifier que le quadrilatère LJKI est un carré.

2) Soit φ la symétrie glissante de vecteur $\overrightarrow{LK}$ et d'axe Δ passant par I.
   On pose $g=\varphi\circ S_{(LE)}$, où $S_{(LE)}$ est la symétrie orthogonale d'axe (LE).
   a) Montrer que $\Delta=(IH)$.
   b) Montrer que $g(J)=I$ et $g(L)=E$.
   c) Prouver que g est la rotation de centre K et d'angle $-\frac{\pi}{2}$.

3) Soit f l'antidéplacement qui envoie J en I et L en E.
   a) Justifier que f est une symétrie glissante.
   b) Donner les éléments caractéristiques de f.

4) Soit M un point du plan. Soient M' et M'' les images de M respectivement par f et g.
   Montrer que M' et M'' sont symétriques par rapport à une droite fixe que l'on précisera.

> Figure (à droite de l'énoncé, p. 1) : triangle ABC avec A en haut à gauche, B en bas, C à droite. G au-dessus (triangle GAC rectangle isocèle en G, construit à l'extérieur sur [AC]). E à gauche (triangle EBA rectangle isocèle en E, extérieur sur [AB]). L milieu de [BC]. La droite verticale passant par G, J, L, H, F (de haut en bas). K sur [GE], I sur [EL]. Segments tracés : GA, GC, GE, AE, AB, AC, EB, EL, LC, GF.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | Image de A et nature de $r_2\circ S_L\circ r_1$ | valeur | $r_1(A)=C$, $S_L(C)=B$, $r_2(B)=A$ ; somme des angles $2\pi$ → translation qui fixe A | A ; identité du plan (non vérifié, calcul agent) | nouvelle ligne: isométries |
| 1b | EFG rectangle isocèle | justification/raisonnement | $S_L\circ r_1=r_2^{-1}$ appliqué à G : $r_2(F)=G$ | rectangle isocèle en E (non vérifié) | preuve rédigée |
| 1c | LJKI carré | justification/raisonnement | ELG rectangle isocèle en L, droite des milieux | — | preuve rédigée |
| 2a | $\Delta=(IH)$ | montrer-que | $\overrightarrow{IH}$ colinéaire à $\overrightarrow{LK}$ | — | preuve rédigée |
| 2b | $g(J)=I$, $g(L)=E$ | montrer-que | $S_{(LE)}(J)=H$, H sur Δ ; image de L | — | nouvelle ligne: isométries |
| 2c | g rotation de centre K, angle $-\frac{\pi}{2}$ | montrer-que | g déplacement (composée de deux antidéplacements), défini par deux points | — | nouvelle ligne: isométries |
| 3a | f symétrie glissante | justification/raisonnement | antidéplacement sans point fixe (médiatrices de [JI] et [LE] distinctes) | — | preuve rédigée |
| 3b | Éléments de f | valeur | axe passant par les milieux de [JI] et [LE] | axe (IJ), vecteur $\overrightarrow{JI}$ (non vérifié, calcul agent) | nouvelle ligne: isométries |
| 4 | M′ et M″ symétriques | justification/raisonnement | $f\circ g^{-1}$ antidéplacement qui fixe I et E | droite (LE) (= (IE)) (non vérifié, calcul agent) | preuve rédigée |

### Notes
- Difficulté : moyen à difficile. Question la plus dure : 4 (penser à $f\circ g^{-1}$) puis 3b.
- Liens : 1a → 1b → 1c ; 1c (carré) sert en 2a et 2c ; 2b → 2c ; 2b et 3 → 4.
- Pattern classique : « composée de rotations d'angle π/2 sur triangles rectangles isocèles construits sur les côtés, puis symétrie glissante et antidéplacement défini par deux points ».

## Exercice 2 (4 points) · 4s-m.nombres-complexes

### Énoncé
On munit le plan complexe d'un repère orthonormé direct $(O,\vec u,\vec v)$.

Dans la figure 1 de l'annexe, $(\Gamma)$ est le cercle de centre O et de rayon $\sqrt2$, A, B et C sont les points d'affixes respectives $1$, $i\sqrt2$ et $-i\sqrt2$.

Soit Q un point du cercle $(\Gamma)$ d'affixe un nombre complexe a, distinct de $i\sqrt2$ et $-i\sqrt2$.

1) On désigne par R le point d'affixe $a+\bar a$.
   a) Vérifier que $R\in(O,\vec u)$. Construire R.
   b) Déterminer les nombres complexes a pour lesquels O, R et Q sont alignés.

2) Soit P le point du plan d'affixe $ia$ et M un point d'affixe z non nul.
   a) Justifier que P est l'image de Q par une rotation que l'on précisera. Construire P.
   b) Montrer que A, P et M sont alignés $\Leftrightarrow(i\bar a+1)z+(ia-1)\bar z=i(a+\bar a)$.
   c) Montrer que $(AP)\perp(OM)\Leftrightarrow(i\bar a+1)z-(ia-1)\bar z=0$.
   d) Soit H le projeté orthogonal de O sur (AP). On désigne par $Z_H$ l'affixe du point H.
   Justifier que $Z_H=\frac{i(a+\bar a)}{2(i\bar a+1)}$.

3) Soit N le point d'affixe $Z_N=\frac{(a+\bar a)}{(i\bar a+1)}$.
   a) Vérifier que N est l'image de H par une similitude que l'on déterminera.
   b) Construire le point N.
   c) Déterminer l'ensemble sur lequel varie le point N lorsque Q varie sur le cercle (Γ) privé des points B et C.

> Figure 1 (annexe) : repère $(O,\vec u,\vec v)$, cercle (Γ) de centre O de rayon √2 (marque √2 sur l'axe des abscisses), A sur l'axe réel à 1, B en haut (i√2), C en bas (−i√2), un point Q(a) sur le cercle dans le premier quadrant relié à O.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | R sur l'axe réel, construction | construction (figure) | $a+\bar a=2\,\mathrm{Re}(a)$ réel | R point de l'axe réel d'abscisse $2\,\mathrm{Re}(a)$ ($\overrightarrow{OR}=\overrightarrow{OQ}+\overrightarrow{OQ'}$, Q′ symétrique de Q par rapport à (O, u)) | nouvelle ligne: complexes ; construction sur annexe |
| 1b | a tels que O, R, Q alignés | ensemble/équation | R ≠ O (a non imaginaire pur) donc Q sur l'axe réel | $a\in\{\sqrt2,-\sqrt2\}$ (non vérifié, calcul agent) | nouvelle ligne: complexes |
| 2a | Rotation qui envoie Q sur P | valeur | multiplication par i | rotation de centre O, angle $\frac{\pi}{2}$ | nouvelle ligne: complexes ; construction sur annexe |
| 2b | Équation de (AP) | montrer-que | $\frac{z-1}{ia-1}$ réel, $|a|^2=2$ | — | nouvelle ligne: complexes |
| 2c | Condition d'orthogonalité | montrer-que | $\frac{z}{ia-1}$ imaginaire pur | — | nouvelle ligne: complexes |
| 2d | Affixe de H | montrer-que | résoudre le système 2b + 2c (additionner) | — | nouvelle ligne: complexes |
| 3a | Similitude H → N | valeur | $Z_N=-2i\,Z_H$ | similitude de centre O, rapport 2, angle $-\frac{\pi}{2}$ (non vérifié, calcul agent) | nouvelle ligne: complexes / similitudes |
| 3b | Construire N | construction (figure) | construire H puis appliquer la similitude | — | construction sur annexe |
| 3c | Lieu de N | ensemble/équation | H sur le cercle de diamètre [OA] (privé de O), image par la similitude | cercle de centre le point d'affixe $-i$ et de rayon 1, privé de O (non vérifié, calcul agent + vérification numérique) | figure interactive |

### Notes
- Difficulté : moyen. Question la plus dure : 3c (voir que l'angle $\widehat{OHA}$ est droit, puis transporter le cercle, et traiter le point exclu).
- Liens : 2b + 2c → 2d → 3a → 3b, 3c ; 1b explique pourquoi B et C sont exclus.
- Pattern classique : « point mobile sur un cercle, équation de droite en $z,\bar z$, projeté orthogonal, lieu géométrique par similitude ».

## Exercice 3 (4 points) · 4s-m.divisibilite

### Énoncé
On considère la suite $(a_n)$ définie sur $\mathbb{N}$ par $a_n=2\times5^n+7$.

1) a) Justifier que pour tout entier naturel n, $a_n$ est impair.
   b) Déterminer suivant les valeurs de n, le reste modulo 8 de $5^n$.
   c) En déduire que pour tout $n\in\mathbb{N}$, $a_n\equiv1\pmod 8$.

2) a) Montrer que si $\begin{cases}x\equiv1\pmod 8\\x\equiv7\pmod{125}\end{cases}$ alors $x\equiv257\pmod{1000}$.
   b) Montrer que pour tout $n\ge3$, $a_n\equiv257\pmod{1000}$.
   c) Quels sont les trois derniers chiffres de $(2\times5^{2020}+7)(2\times5^{2021}+7)$ ?

3) a) Vérifier que pour tout $n\in\mathbb{N}$, $5a_{2n}-a_{2n+1}=28$.
   b) Soit d le PGCD de $a_{2n}$ et $a_{2n+1}$. Montrer que d est différent de 7.
   c) Trouver alors d.

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| 1a | $a_n$ impair | justification/raisonnement | pair + impair | — | nouvelle ligne: congruences |
| 1b | $5^n$ mod 8 | valeur | $5^2\equiv1\pmod 8$ | 1 si n pair, 5 si n impair (non vérifié) | nouvelle ligne: congruences |
| 1c | $a_n\equiv1\pmod 8$ | montrer-que | cas n pair / impair | — | nouvelle ligne: congruences |
| 2a | Système → $x\equiv257\pmod{1000}$ | montrer-que | 257 solution particulière, 8 et 125 premiers entre eux (Gauss) | — | nouvelle ligne: congruences |
| 2b | $a_n\equiv257\pmod{1000}$ pour $n\ge3$ | montrer-que | $125\mid5^n$ donc $a_n\equiv7\pmod{125}$, + 1c + 2a | — | nouvelle ligne: congruences |
| 2c | Trois derniers chiffres du produit | valeur | $257^2\pmod{1000}$ | 049 (non vérifié, calcul agent) | nouvelle ligne: congruences |
| 3a | $5a_{2n}-a_{2n+1}=28$ | montrer-que | calcul direct | — | nouvelle ligne: congruences |
| 3b | $d\neq7$ | justification/raisonnement | $a_{2n}\equiv2\times4^n\not\equiv0\pmod 7$ | — | preuve rédigée |
| 3c | Valeur de d | valeur | $d\mid28$, d impair, $d\ne7$ | $d=1$ (non vérifié, calcul agent) | nouvelle ligne: PGCD |

### Notes
- Difficulté : facile à moyen. Question la plus dure : 2a (système de congruences, unicité modulo 1000).
- Liens : 1c + 2a → 2b → 2c ; 3a → 3b → 3c.
- Pattern classique : « suite $a\cdot b^n+c$, restes modulo un entier, système de congruences (théorème chinois sans le nom), PGCD de deux termes consécutifs ».

## Exercice 4 (7 points) · 4s-m.fonction-exponentielle

### Énoncé
**I.** Soit f la fonction définie sur $\mathbb{R}$ par $f(x)=\frac{1}{\sqrt{1+e^{2x}}}$.

On désigne par $(\zeta)$ sa courbe représentative dans un repère orthonormé $(O,\vec i,\vec j)$ du plan P.

1) Montrer que f est dérivable sur $\mathbb{R}$ et que pour tout réel x, $f'(x)=\frac{-e^{2x}}{(1+e^{2x})\sqrt{1+e^{2x}}}$.

2) a) Déterminer $\lim\limits_{x\to+\infty}f(x)$ et $\lim\limits_{x\to-\infty}f(x)$. Interpréter graphiquement les résultats obtenus.
   b) Vérifier que pour tout réel x, $0<f(x)<1$.

3) a) Dresser le tableau de variation de f.
   b) Montrer que f réalise une bijection $f^{-1}$ de $\mathbb{R}$ sur un intervalle J que l'on précisera.
   c) Montrer que l'équation $f(x)=x$ admet une unique solution α telle que $0{,}5<\alpha<0{,}6$.
   d) Déterminer le signe de $f(x)-x$ pour tout réel x. Interpréter graphiquement le résultat.

4) Dans la figure 2 de l'annexe, on a construit la droite d'équation $y=x$ et on a placé le réel α sur l'axe des abscisses et le réel $\frac{\sqrt2}{2}$ sur l'axe des ordonnées.
   a) Tracer la courbe $(\zeta)$.
   b) Tracer la courbe $(\zeta')$ de $f^{-1}$.

5) a) Montrer que la fonction h définie sur $\mathbb{R}$ par $h(x)=x-\ln\left(1+\sqrt{1+e^{2x}}\right)$ est une primitive de f.
   b) On désigne par A l'aire de la partie du plan délimitée par la courbe $(\zeta)$, l'axe des abscisses et les droites d'équations respectives $x=0$ et $x=\alpha$.
   Montrer que $A=\alpha+\ln\left(\frac{\alpha(1+\sqrt2)}{\alpha+1}\right)$.

**II.** Pour tout $k\in\mathbb{N}^*$, on considère la fonction $F_k$ définie sur $[0,+\infty[$, par $F_k(x)=\int_0^x(f(t))^k\,dt$.

1) a) Montrer que la fonction $F_k$ est croissante sur $[0,+\infty[$.
   b) Montrer que pour tout réel $t\in[0,+\infty[$, $0\le(f(t))^k\le e^{-kt}$.
   c) En déduire que pour tout $x\in[0,+\infty[$, $0\le F_k(x)\le\frac1k$.
   d) Montrer alors que la fonction $F_k$ possède une limite finie $l_k$ quand x tend vers $+\infty$.
   e) Montrer que $\lim\limits_{k\to+\infty}l_k=0$.

2) a) En utilisant la question I.5.a) montrer que $l_1=-h(0)$.
   b) Montrer que pour tout réel $t\in[0,+\infty[$, $(f(t))^3-f(t)=f'(t)$.
   c) En déduire que pour tout $x\ge0$, $F_3(x)=F_1(x)+f(x)-f(0)$.
   d) Montrer que $l_3=\ln(1+\sqrt2)-\frac{\sqrt2}{2}$.

3) a) Montrer que pour tout $x\ge0$ et pour tout $k\ge2$,
   $F_{2k+1}(x)-F_{2k-1}(x)=\frac{1}{2k-1}\left((f(x))^{2k-1}-(f(0))^{2k-1}\right)$.
   b) En déduire que $l_{2k+1}-l_{2k-1}=\frac{-1}{(2k-1)(\sqrt2)^{2k-1}}$, $k\ge2$.
   c) Montrer que $l_{2k+1}=l_3-\sum\limits_{m=2}^{k}\frac{1}{(2m-1)(\sqrt2)^{2m-1}}$, $k\ge2$.
   d) En déduire $\lim\limits_{k\to+\infty}\sum\limits_{m=2}^{k}\frac{1}{(2m-1)(\sqrt2)^{2m-1}}$.

> Figure 2 (annexe) : repère gradué de −3 à 4 en abscisses et de −1 à 3 en ordonnées, droite y = x tracée, α marqué sur l'axe des abscisses (vers 0,5), $\frac{\sqrt2}{2}$ marqué sur l'axe des ordonnées. Un autre point est marqué sur l'axe des ordonnées vers 1,4 (probablement √2, sans étiquette).

### Questions
| Q | Ce qui est demandé | Type de réponse | Méthode / savoir-faire | Réponse attendue | Pour l'app |
|---|---|---|---|---|---|
| I1 | Dérivabilité et f′ | montrer-que | dérivée de $u^{-1/2}$ | — | lignes existantes (analyse) |
| I2a | Limites en $\pm\infty$ + interprétation | valeur | $e^{2x}\to+\infty$ / $0$ | 0 en $+\infty$ (asymptote y = 0), 1 en $-\infty$ (asymptote y = 1) | lignes existantes (analyse) |
| I2b | $0<f(x)<1$ | justification/raisonnement | $1+e^{2x}>1$ | — | lignes existantes (analyse) |
| I3a | Tableau de variation | tableau de variation | $f'<0$ | strictement décroissante de 1 à 0 | tableau de variation |
| I3b | Bijection, J | valeur | continue strictement monotone | $J=]0,1[$ | lignes existantes (analyse) |
| I3c | Unique α dans ]0,5 ; 0,6[ | justification/raisonnement | TVI sur $f(x)-x$ strictement décroissante | α ≈ 0,5135 (non vérifié, calcul agent) | lignes existantes (analyse) |
| I3d | Signe de $f(x)-x$ + interprétation | justification/raisonnement | monotonie de $f(x)-x$ | $>0$ si $x<\alpha$, $<0$ si $x>\alpha$ ; (ζ) au-dessus de y = x pour $x<\alpha$ | lignes existantes (analyse) |
| I4a | Tracer (ζ) | tracé de courbe | $f(0)=\frac{\sqrt2}{2}$, point (α, α), asymptotes | — | tracé |
| I4b | Tracer (ζ′) | tracé de courbe | symétrie par rapport à y = x | — | tracé |
| I5a | h primitive de f | montrer-que | poser $s=\sqrt{1+e^{2x}}$, $h'=\frac1s$ | — | nouvelle ligne: intégrales |
| I5b | Valeur de A | montrer-que | $A=h(\alpha)-h(0)$ et $\sqrt{1+e^{2\alpha}}=\frac1\alpha$ | A ≈ 0,3139 u.a. (non vérifié, calcul agent) | nouvelle ligne: intégrales |
| II1a | $F_k$ croissante | justification/raisonnement | $F_k'=f^k>0$ | — | nouvelle ligne: intégrales |
| II1b | $0\le f^k\le e^{-kt}$ | montrer-que | $1+e^{2t}\ge e^{2t}$ | — | preuve rédigée |
| II1c | $0\le F_k\le\frac1k$ | montrer-que | intégrer 1b | — | nouvelle ligne: intégrales |
| II1d | Limite finie $l_k$ | justification/raisonnement | croissante et majorée | — | preuve rédigée |
| II1e | $l_k\to0$ | valeur | $0\le l_k\le\frac1k$ | 0 | nouvelle ligne: suites |
| II2a | $l_1=-h(0)$ | montrer-que | $F_1=h(x)-h(0)$, $\lim_{+\infty}h=0$ | $l_1=\ln(1+\sqrt2)$ (non vérifié) | nouvelle ligne: intégrales |
| II2b | $f^3-f=f'$ | montrer-que | calcul direct | — | lignes existantes (analyse) |
| II2c | $F_3=F_1+f-f(0)$ | montrer-que | intégrer 2b | — | nouvelle ligne: intégrales |
| II2d | Valeur de $l_3$ | montrer-que | passage à la limite, $f\to0$ | ≈ 0,1743 (non vérifié, calcul agent) | nouvelle ligne: intégrales |
| II3a | $F_{2k+1}-F_{2k-1}$ | montrer-que | $f^{2k+1}-f^{2k-1}=f^{2k-2}f'$ | — | nouvelle ligne: intégrales |
| II3b | $l_{2k+1}-l_{2k-1}$ | montrer-que | limite en $+\infty$, $f(0)=\frac1{\sqrt2}$ | — | nouvelle ligne: suites |
| II3c | $l_{2k+1}$ en somme | montrer-que | somme télescopique (ou récurrence) | — | récurrence |
| II3d | Limite de la somme | valeur | $l_{2k+1}\to0$ (II1e) | $\ln(1+\sqrt2)-\frac{\sqrt2}{2}$ (non vérifié, calcul agent + vérification numérique) | nouvelle ligne: suites |

### Notes
- Difficulté : partie I moyen, partie II difficile. Question la plus dure : I5b (utiliser $f(\alpha)=\alpha$ pour simplifier) et II3c/II3d (télescopage).
- Liens : I3b → I4b ; I3c → I3d, I4, I5b ; I5a → I5b et II2a ; II1e + II3c → II3d ; II2b → II2c → II2d ; II2d sert en II3c.
- Pattern classique : « fonction exponentielle décroissante, bijection et point fixe α, aire par primitive, puis suite d'intégrales $\int f^k$ et somme télescopique ».

## Remarques sur le sujet
- Équilibre : 5 pts géométrie (déplacements/antidéplacements), 4 pts complexes, 4 pts arithmétique, 7 pts analyse (exp, réciproque, intégrales, suites).
- Sujet long et exigeant en rédaction : beaucoup de « montrer que » et peu de valeurs numériques à donner.
- Seule la partie I (questions 1 à 4) de l'exercice 4 est jouable avec les lignes actuelles de l'app (limites, variation, bijection, TVI, tracé).
- Deux constructions sur annexe : R, P, N (figure 1) et les courbes (ζ), (ζ′) (figure 2) : il faudra un mode « construire sur la figure ».
- L'exercice 1 n'a pas de figure sur l'annexe (elle est dans l'énoncé) : l'app devra afficher une figure fixe avec beaucoup de points (A, B, C, E, F, G, H, I, J, K, L).
