# 3ème Mathématiques — Rotations

- reviewed: false (à faire relire par un professeur de mathématiques)
- Créneau : `3s-m.rotations` (SHARING.md : chapitre propre à la section Mathématiques).
- Programme 2006, Maths p. 8–15 : définition d'une rotation, image d'un point, propriétés (conservation des distances, des angles orientés, de l'alignement, du milieu), image d'une droite et d'un cercle, détermination d'une rotation par deux points et leurs images, composée de deux rotations de même centre.
- Sources suivies (`docs/content/sources/3s-m.md`, rot) : « deux triangles équilatéraux » ; « l'unique rotation qui envoie A sur B et F sur E (centre et angle) » 3/4 ; images de droites, de cercles, de points ; alignement ; lieux de N et P (triangle équilatéral construit sur un point mobile) 2/4 ; composée de deux rotations 1/4.
- Outils autorisés : angles orientés (relation de Chasles, angle inscrit), rotations et leurs propriétés, composée de deux rotations de même centre (rotation de même centre, d'angle la somme des angles), médiatrices. Pas de nombres complexes dans les corrigés.
- Notation : r(Ω, θ) est la rotation de centre Ω et d'angle θ ; M′ = r(M) ⟺ (M = Ω = M′) ou (ΩM′ = ΩM et (vec(ΩM), vec(ΩM′)) ≡ θ [2π]). Propriété utilisée : si r est une rotation d'angle θ, A′ = r(A) et B′ = r(B), alors A′B′ = AB et (vec(AB), vec(A′B′)) ≡ θ [2π]. Réciproquement, si AB = A′B′ ≠ 0 et (vec(AB), vec(A′B′)) ≢ 0 [2π], il existe une et une seule rotation qui envoie A sur A′ et B sur B′.
- Toutes les valeurs sont vérifiées par `check_rotations.py`.

---

## Exercice 1 — Deux triangles équilatéraux de même sommet

Le plan est orienté dans le sens direct. OAB et OCD sont deux triangles équilatéraux tels que

    (vec(OA), vec(OB)) ≡ π/3 [2π]     et     (vec(OC), vec(OD)) ≡ π/3 [2π]

et les points A, O, C ne sont pas alignés. On note r la rotation de centre O et d'angle π/3.

1. Montrer que r(A) = B et r(C) = D.
2. a) En déduire que AC = BD.
   b) Déterminer une mesure de l'angle (vec(AC), vec(BD)).
3. Déterminer l'image par r de la droite (AC), puis l'image du cercle 𝒞 de centre A passant par O.
4. On note I le milieu de [AC] et J le milieu de [BD].
   a) Montrer que r(I) = J.
   b) En déduire la nature du triangle OIJ.

### Corrigé

**1.** OAB est équilatéral : OB = OA, et (vec(OA), vec(OB)) ≡ π/3 [2π]. Par définition, r(A) = B. De même OD = OC et (vec(OC), vec(OD)) ≡ π/3 [2π], donc r(C) = D.

**2. a)** Une rotation conserve les distances : r(A) = B et r(C) = D, donc BD = AC.

**b)** Si A′ = r(A) et C′ = r(C), alors (vec(AC), vec(A′C′)) ≡ π/3 [2π]. Ici (vec(AC), vec(BD)) ≡ π/3 [2π].

**3.** L'image d'une droite par une rotation est une droite : r((AC)) est la droite passant par r(A) = B et r(C) = D, c'est-à-dire (BD).
L'image d'un cercle de centre A et de rayon AO est le cercle de centre r(A) = B et de même rayon. Comme AO = BO, c'est le cercle de centre B passant par O (r(O) = O est bien sur ce cercle).

**4. a)** Une rotation conserve le milieu : I est le milieu de [AC], donc r(I) est le milieu de [r(A) r(C)] = [BD], c'est-à-dire J.

**b)** r(I) = J, donc OJ = OI et (vec(OI), vec(OJ)) ≡ π/3 [2π]. Le triangle OIJ est isocèle en O avec un angle au sommet de mesure π/3 : il est équilatéral. (Si I = O, c'est-à-dire si O est le milieu de [AC], ce triangle est réduit au point O ; c'est exclu car A, O, C ne sont pas alignés.)

---

## Exercice 2 — La rotation qui envoie A sur B et C sur A

Le plan est orienté dans le sens direct. ABC est un triangle équilatéral de côté a tel que (vec(AB), vec(AC)) ≡ π/3 [2π]. On note G son centre de gravité, I, J et K les milieux respectifs de [BC], [CA] et [AB].

1. a) Montrer qu'il existe une unique rotation r telle que r(A) = B et r(C) = A, et que son angle est 2π/3.
   b) Montrer que le centre de r est le point G.
2. Déterminer r(B), r(I) et r(K).
3. On note D le symétrique de A par rapport à I, et E = r(D).
   a) Quelle est la nature du quadrilatère ABDC ?
   b) Montrer que E est le symétrique de B par rapport à J. En déduire la nature du quadrilatère BCEA.
   c) Montrer que vec(DE) = 2 vec(BA). En déduire DE en fonction de a.
   d) Calculer GD en fonction de a et vérifier que DE² = 3 GD².

### Corrigé

**1. a)** AC = BA = a ≠ 0. Calculons (vec(AC), vec(BA)) : (vec(AC), vec(BA)) ≡ (vec(AC), vec(AB)) + π ≡ −π/3 + π ≡ 2π/3 [2π]. Cette mesure n'est pas nulle : il existe une et une seule rotation r qui envoie A sur B et C sur A, et son angle θ vérifie θ ≡ (vec(AC), vec(BA)) ≡ 2π/3 [2π].

**b)** Le centre Ω de r vérifie ΩB = ΩA (car r(A) = B) et ΩA = ΩC (car r(C) = A) : il est sur la médiatrice de [AB] et sur celle de [AC]. Dans le triangle équilatéral ABC, ces médiatrices sont aussi des médianes et se coupent en G. Donc Ω = G.

**2.**
- La composée r ∘ r ∘ r est la rotation de centre G et d'angle 3 × 2π/3 = 2π ≡ 0 : c'est l'identité. Or r(C) = A et r(A) = B, donc r(r(r(C))) = r(B). Comme r ∘ r ∘ r est l'identité, r(B) = C.
- r conserve le milieu : r(I) est le milieu de [r(B) r(C)] = [CA], donc r(I) = J ; r(K) est le milieu de [r(A) r(B)] = [BC], donc r(K) = I.

**3. a)** I est le milieu de [AD] et de [BC] : les diagonales de ABDC ont le même milieu, ABDC est un parallélogramme (c'est même un losange, car AB = AC).

**b)** I est le milieu de [AD], donc r(I) = J est le milieu de [r(A) r(D)] = [BE] : E est le symétrique de B par rapport à J.
J est le milieu de [BE] et de [CA] : BCEA est un parallélogramme.

**c)** D est le symétrique de A par rapport à I : vec(AD) = 2 vec(AI) = vec(AB) + vec(AC). E est le symétrique de B par rapport à J : vec(BE) = vec(BC) + vec(BA). Alors

    vec(DE) = vec(DA) + vec(AB) + vec(BE) = −vec(AB) − vec(AC) + vec(AB) + vec(BC) + vec(BA) = vec(BA) + (vec(BC) − vec(AC))

et vec(BC) − vec(AC) = vec(BC) + vec(CA) = vec(BA). Donc vec(DE) = 2 vec(BA) et DE = 2a.

**d)** AI = a√3/2 (hauteur d'un triangle équilatéral) et G est aux deux tiers de [AI] depuis A : GI = (1/3) AI = a√3/6. D est sur la demi-droite [AI) au-delà de I, avec ID = AI, donc GD = GI + ID = a√3/6 + a√3/2 = 2a√3/3.
GD² = 4a²/3, donc 3 GD² = 4a² = DE². (C'est normal : E = r(D), le triangle GDE est isocèle en G avec un angle au sommet de 2π/3, et sa base vaut √3 fois ses côtés égaux.)

---

## Exercice 3 — Lieux de points et composée de deux rotations

Le plan est orienté dans le sens direct. 𝒞 est un cercle de centre O et de rayon 2, A un point de 𝒞 et B le point de 𝒞 diamétralement opposé à A. À tout point M de 𝒞 distinct de A, on associe le point N tel que AMN soit un triangle équilatéral et (vec(AM), vec(AN)) ≡ π/3 [2π]. On note r la rotation de centre A et d'angle π/3.

1. Montrer que N = r(M).
2. a) On note O′ = r(O). Quelle est la nature du triangle AOO′ ?
   b) Déterminer l'ensemble Γ des points N lorsque M décrit 𝒞 privé de A.
   c) On note B′ = r(B). Montrer que O′ est le milieu de [AB′]. Pour quelle position de M a-t-on N = B′ ?
3. a) Montrer que les cercles 𝒞 et 𝒞′ = r(𝒞) se coupent en A et en un second point K, symétrique de A par rapport à la droite (OO′).
   b) Montrer que le point M de 𝒞 tel que N = K est le symétrique de K par rapport à la droite (AB).
4. On note r′ la rotation de centre A et d'angle π/2, et T = r′(N).
   a) Montrer que T est l'image de M par une rotation dont on précisera le centre et l'angle.
   b) En déduire l'ensemble des points T lorsque M décrit 𝒞 privé de A.

### Corrigé

**1.** AMN est équilatéral : AN = AM, et (vec(AM), vec(AN)) ≡ π/3 [2π]. Par définition, N = r(M).

**2. a)** O′ = r(O) : AO′ = AO et (vec(AO), vec(AO′)) ≡ π/3 [2π]. Le triangle AOO′ est isocèle en A avec un angle au sommet de mesure π/3 : il est équilatéral (de côté AO = 2).

**b)** L'image de 𝒞 par r est le cercle 𝒞′ de centre r(O) = O′ et de rayon 2. Comme M décrit 𝒞 privé de A, N = r(M) décrit 𝒞′ privé de r(A) = A. Donc Γ est le cercle de centre O′ et de rayon 2 privé du point A (A est bien sur 𝒞′ : AO′ = 2).

**c)** O est le milieu de [AB], donc r(O) = O′ est le milieu de [r(A) r(B)] = [AB′].
N = B′ ⟺ r(M) = r(B) ⟺ M = B (une rotation est une bijection).

**3. a)** 𝒞 et 𝒞′ ont le même rayon 2 et leurs centres sont à la distance OO′ = 2 < 2 + 2 : ils sont sécants. A est sur les deux cercles (OA = 2 et O′A = 2). Les points communs à deux cercles sécants sont symétriques par rapport à la droite des centres (OO′) ; A n'est pas sur (OO′) (le triangle AOO′ est équilatéral), donc le second point commun K est le symétrique de A par rapport à (OO′).

**b)** K ∈ 𝒞′ et K ≠ A, donc K = r(M) pour un unique point M de 𝒞, M ≠ A. Alors AM = AK, et M ≠ K (car (vec(AM), vec(AK)) ≡ π/3 ≢ 0). M et K sont sur 𝒞 et sur le cercle de centre A et de rayon AK. Ces deux cercles se coupent en deux points symétriques par rapport à la droite de leurs centres (AO), qui est la droite (AB). M et K sont ces deux points : M est le symétrique de K par rapport à (AB).

**4. a)** T = r′(N) = r′(r(M)). La composée r′ ∘ r de deux rotations de même centre A est la rotation de centre A et d'angle π/3 + π/2 = 5π/6. Donc T est l'image de M par la rotation de centre A et d'angle 5π/6.

**b)** Lorsque M décrit 𝒞 privé de A, T décrit l'image de 𝒞 privé de A par cette rotation : le cercle de rayon 2, de centre l'image O″ de O par la rotation de centre A et d'angle 5π/6, privé du point A.
