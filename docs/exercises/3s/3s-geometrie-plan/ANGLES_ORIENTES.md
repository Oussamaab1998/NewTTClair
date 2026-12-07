# 3ème année — Angles orientés (tronc commun M, SE, ST)

- reviewed: false (à faire relire par un professeur de mathématiques)
- Créneaux : `3s-m.angles-orientes`, `3s-se.angles-orientes`, `3s-st.angles-orientes` (SHARING.md T10 : CORE + EXTRA ; ces deux exercices sont dans le tronc commun).
- Programme 2006 : Maths p. 8–15, Sc. exp p. 16–22, Sc. techniques p. 23–27 (arcs orientés, cercle trigonométrique, mesure principale, angles orientés de deux vecteurs, relation de Chasles).
- Sources suivies (`docs/content/sources/`) : 3s-st AO (« devoir : triangle avec (CB, CA) = π/3, D construit, conclure » ; « hard : points A..E avec des fractions de 15 et un parallélisme ; losange »), 3s-se ang, 3s-m ang (« a figure, five measures »).
- Outils autorisés : mesures principales, relation de Chasles, (−u, v) ≡ π + (u, v), somme des angles orientés d'un triangle ≡ π, triangles isocèles et équilatéraux, médiatrice et bissectrice (collège). **Pas** d'angle inscrit, de déterminant, ni d'ensemble (vec(MA), vec(MB)) ≡ α (supplément M/SE), pas de produit scalaire (en Sc. techniques ce chapitre vient avant le produit scalaire), pas de trigonométrie des réels.
- Notation : vec(AB) est le vecteur AB ; (vec(AB), vec(AC)) est l'angle orienté de ce couple ; « ≡ … [2π] » se lit « modulo 2π ».
- Les autres exercices des créneaux : `docs/exercises/3se/T2_CH02_ANGLES_ORIENTES.md` (Exercice 3 « basic » du tronc commun ; Exercices 1 et 2, supplément M/SE).
- Toutes les valeurs sont vérifiées par `check_angles_orientes.py`.

---

## Exercice 1 — Triangle rectangle, triangle équilatéral et losange

Le plan est orienté dans le sens direct. ABC est un triangle tel que

    (vec(AB), vec(AC)) ≡ π/2 [2π]     et     (vec(BC), vec(BA)) ≡ π/6 [2π]

1. a) Montrer que (vec(CA), vec(CB)) ≡ π/3 [2π].
   b) Déterminer la mesure principale de (vec(AC), vec(BC)) et celle de (vec(CB), vec(AB)).
2. On construit le point D tel que ACD est un triangle équilatéral et (vec(CA), vec(CD)) ≡ −π/3 [2π].
   a) Faire une figure.
   b) Déterminer la mesure principale de (vec(CB), vec(CD)).
   c) Montrer que (vec(AC), vec(AD)) ≡ π/3 [2π]. En déduire la mesure principale de (vec(AB), vec(AD)).
   d) Montrer que (vec(AD), vec(CB)) ≡ π [2π]. Que peut-on en déduire pour les droites (AD) et (BC) ?
3. On note I le milieu de [BC]. On rappelle que, dans un triangle rectangle, le milieu de l'hypoténuse est à égale distance des trois sommets : IA = IB = IC.
   a) Montrer que le triangle AIC est équilatéral.
   b) Déterminer la mesure principale de (vec(IA), vec(IC)) et celle de (vec(AI), vec(AC)).
   c) Montrer que (vec(AI), vec(DC)) ≡ 0 [2π]. En déduire que vec(AI) = vec(DC).
   d) Montrer que le quadrilatère AICD est un losange.

### Corrigé

**1. a)** La somme des angles orientés d'un triangle vaut π modulo 2π :

    (vec(AB), vec(AC)) + (vec(BC), vec(BA)) + (vec(CA), vec(CB)) ≡ π [2π]

donc (vec(CA), vec(CB)) ≡ π − π/2 − π/6 ≡ π/3 [2π].

**b)** (vec(AC), vec(BC)) ≡ (vec(CA), vec(CB)) [2π], car on a remplacé les deux vecteurs par leurs opposés (π + π ≡ 0). Mesure principale : π/3.
(vec(CB), vec(AB)) ≡ (vec(BC), vec(BA)) ≡ π/6 [2π], pour la même raison. Mesure principale : π/6.

**2. a)** Figure : ABC est rectangle en A, avec un angle de 30° en B et de 60° en C ; D est du côté de (AC) opposé à B (par exemple A(0, 0), B(√3, 0), C(0, 1), D(−√3/2, 1/2)).

**b)** Chasles : (vec(CB), vec(CD)) ≡ (vec(CB), vec(CA)) + (vec(CA), vec(CD)) ≡ −π/3 − π/3 ≡ −2π/3 [2π]. Mesure principale : −2π/3.

**c)** Dans le triangle ACD, (vec(CA), vec(CD)) ≡ −π/3 [2π] : le triangle équilatéral ACD est indirect, donc ses trois angles orientés « dans le même sens » valent −π/3 :

    (vec(AD), vec(AC)) ≡ (vec(DC), vec(DA)) ≡ −π/3 [2π]

(leur somme avec (vec(CA), vec(CD)) fait −π ≡ π). Donc (vec(AC), vec(AD)) ≡ π/3 [2π].
Chasles : (vec(AB), vec(AD)) ≡ (vec(AB), vec(AC)) + (vec(AC), vec(AD)) ≡ π/2 + π/3 ≡ 5π/6 [2π]. Mesure principale : 5π/6.

**d)** Chasles : (vec(AD), vec(CB)) ≡ (vec(AD), vec(AC)) + (vec(AC), vec(CB)).
Or (vec(AC), vec(CB)) ≡ π + (vec(CA), vec(CB)) ≡ π + π/3 ≡ 4π/3 [2π]. Donc

    (vec(AD), vec(CB)) ≡ −π/3 + 4π/3 ≡ π [2π]

Les vecteurs vec(AD) et vec(CB) sont colinéaires (de sens contraires) : les droites (AD) et (BC) sont parallèles.

**3. a)** I est sur [BC], donc vec(CI) et vec(CB) ont le même sens : (vec(CA), vec(CI)) ≡ (vec(CA), vec(CB)) ≡ π/3 [2π]. Le triangle AIC est isocèle en I (IA = IC) et son angle géométrique en C mesure π/3 : ses deux angles à la base mesurent π/3, donc son troisième angle aussi. Le triangle AIC est équilatéral.

**b)** (vec(CA), vec(CI)) ≡ π/3 [2π] : le triangle équilatéral AIC est direct dans l'ordre C, A, I, donc

    (vec(IC), vec(IA)) ≡ (vec(AI), vec(AC)) ≡ π/3 [2π]

D'où (vec(IA), vec(IC)) ≡ −π/3 [2π] (mesure principale −π/3) et (vec(AI), vec(AC)) ≡ π/3 [2π] (mesure principale π/3).

**c)** (vec(AC), vec(DC)) ≡ (vec(CA), vec(CD)) ≡ −π/3 [2π] (les deux vecteurs ont été remplacés par leurs opposés). Chasles :

    (vec(AI), vec(DC)) ≡ (vec(AI), vec(AC)) + (vec(AC), vec(DC)) ≡ π/3 − π/3 ≡ 0 [2π]

Les vecteurs vec(AI) et vec(DC) ont donc la même direction et le même sens. De plus AI = AC (triangle AIC équilatéral) et DC = AC (triangle ACD équilatéral), donc AI = DC. Deux vecteurs de même direction, de même sens et de même norme sont égaux : vec(AI) = vec(DC).

**d)** vec(AI) = vec(DC), donc AICD est un parallélogramme. Ses côtés consécutifs [AI] et [AD] ont la même longueur (AI = AC = AD), donc AICD est un losange (ses quatre côtés mesurent AC).

---

## Exercice 2 — Cinq points du cercle trigonométrique

Le plan est muni d'un repère orthonormé direct (O, i, j) ; 𝒞 est le cercle trigonométrique. A, B, C, D et E sont les points de 𝒞 tels que

    (i, vec(OA)) ≡ 88π/15 [2π]      (i, vec(OB)) ≡ −52π/15 [2π]      (i, vec(OC)) ≡ 21π/5 [2π]
    (i, vec(OD)) ≡ 35π/3 [2π]       (i, vec(OE)) ≡ −79π/15 [2π]

1. Déterminer la mesure principale de chacun de ces cinq angles, puis placer les points A, B, C, D et E sur 𝒞.
2. a) Déterminer la mesure principale de (vec(OA), vec(OC)) et celle de (vec(OC), vec(OB)).
   b) Montrer que les triangles OAC et OCB sont équilatéraux.
   c) En déduire que le quadrilatère OACB est un losange, puis que les droites (OC) et (AB) sont perpendiculaires.
3. a) Déterminer la mesure principale de (vec(OD), vec(OC)) et celle de (vec(OC), vec(OE)).
   b) En déduire que la droite (OC) est la médiatrice du segment [DE].
   c) Montrer que les droites (AB) et (DE) sont parallèles.
4. a) Déterminer la mesure principale de (vec(OA), vec(OD)) et celle de (vec(OB), vec(OE)).
   b) En déduire que AD = BE. Quelle est la nature du quadrilatère ABED ?

### Corrigé

**1.** On écrit chaque fraction sous la forme « mesure principale + multiple de 2π » :

- 88π/15 = −2π/15 + 6π (88 = −2 + 90) : mesure principale −2π/15 ;
- −52π/15 = 8π/15 − 4π (−52 = 8 − 60) : mesure principale 8π/15 ;
- 21π/5 = π/5 + 4π : mesure principale π/5 (= 3π/15) ;
- 35π/3 = −π/3 + 12π : mesure principale −π/3 (= −5π/15) ;
- −79π/15 = 11π/15 − 6π (−79 = 11 − 90) : mesure principale 11π/15.

En degrés : D à −60°, A à −24°, C à 36°, B à 96°, E à 132° (dans le sens direct à partir de i).

**2. a)** Chasles : (vec(OA), vec(OC)) ≡ (vec(OA), i) + (i, vec(OC)) ≡ 2π/15 + 3π/15 ≡ 5π/15 ≡ π/3 [2π].
(vec(OC), vec(OB)) ≡ −3π/15 + 8π/15 ≡ π/3 [2π]. Les deux mesures principales valent π/3.

**b)** OA = OC = 1 (rayon de 𝒞) : le triangle OAC est isocèle en O, et son angle géométrique en O mesure π/3. Ses angles à la base mesurent alors (π − π/3)/2 = π/3 : il est équilatéral. De même pour OCB (OC = OB = 1, angle en O de mesure π/3).

**c)** D'après le b), OA = AC = CB = BO = 1 : les quatre côtés de OACB ont la même longueur, c'est un losange. Les diagonales d'un losange sont perpendiculaires : (OC) ⟂ (AB).

**3. a)** (vec(OD), vec(OC)) ≡ 5π/15 + 3π/15 ≡ 8π/15 [2π] et (vec(OC), vec(OE)) ≡ −3π/15 + 11π/15 ≡ 8π/15 [2π]. Les deux mesures principales valent 8π/15.

**b)** D'après le a), les angles géométriques DOC et COE mesurent tous deux 8π/15. Les triangles ODC et OEC ont donc un angle égal (8π/15) compris entre deux côtés égaux (OD = OE = 1 et OC commun) : ils sont superposables, et CD = CE. Les points O et C sont tous deux équidistants de D et de E (OD = OE = 1) : la droite (OC) est la médiatrice de [DE].

**c)** D'après le 3. b), (DE) ⟂ (OC) ; d'après le 2. c), (AB) ⟂ (OC). Deux droites perpendiculaires à une même droite sont parallèles : (AB) ∥ (DE).

**4. a)** (vec(OA), vec(OD)) ≡ 2π/15 − 5π/15 ≡ −3π/15 ≡ −π/5 [2π] et (vec(OB), vec(OE)) ≡ −8π/15 + 11π/15 ≡ 3π/15 ≡ π/5 [2π].

**b)** Les triangles OAD et OBE sont isocèles en O, avec OA = OD = OB = OE = 1, et leurs angles géométriques en O mesurent tous deux π/5. Ils sont donc superposables (un angle égal compris entre deux côtés égaux), et AD = BE.
(AB) ∥ (DE) (question 3. c)) : ABED est un trapèze de bases [AB] et [DE] ; la droite (OC) est perpendiculaire à (AB) et passe par O, équidistant de A et de B : c'est la médiatrice de [AB] ; c'est aussi celle de [DE] (question 3. b)). La symétrie d'axe (OC) échange A et B, D et E : c'est un axe de symétrie de ABED, dont les côtés non parallèles [AD] et [BE] ont la même longueur. ABED est un trapèze isocèle.
