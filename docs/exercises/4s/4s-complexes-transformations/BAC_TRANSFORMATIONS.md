# 4ème année Mathématiques — Exercices de bac sur les transformations du plan : corrigés

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** des exercices de bac Maths retenus comme exercice « hard » de chaque slot. Les **énoncés exacts** sont dans `docs/bac/maths/` (lien en tête de chaque exercice) ; ils ne sont pas répétés ici.
- Slots :
  - Exercice B7 (bac Maths 2019 contrôle, ex. 1, 3 points) : `4s-m.isometries-du-plan` (le seul exercice de bac 2018–2026 dont le chapitre principal est les isométries) ;
  - Exercice B8 (bac Maths 2025 contrôle, ex. 3, 5 points) : `4s-m.deplacements` ;
  - Exercice B9 (bac Maths 2025 principale, ex. 1, 5 points) : `4s-m.similitudes`.
- Sources : `docs/bac/maths/README.md` (carte des chapitres), `docs/bac/maths/2019-controle.md`, `2025-controle.md`, `2025-principale.md` ; `docs/content/sources/4s-m.md` § isometries-du-plan, deplacements, similitudes.
- Toutes les affirmations sont vérifiées par `check_bac_transformations.py` en coordonnées complexes exactes (ℚ(√3)), sur la figure de chaque exercice.

---

## Exercice B7 — Bac Mathématiques 2019, session de contrôle, exercice 1 (3 points)

Énoncé : `docs/bac/maths/2019-controle.md`, exercice 1 (vrai ou faux sur des composées ; ABC rectangle en A, Δ médiatrice de [AB]).

### Corrigé

**1) Vrai.** Δ est perpendiculaire à (AB), comme (AC) : Δ ∥ (AC).
BC⃗ = BA⃗ + AC⃗, donc t_BC⃗ ∘ S_Δ = t_AC⃗ ∘ t_BA⃗ ∘ S_Δ.
Le vecteur BA⃗ est orthogonal à Δ : t_BA⃗ ∘ S_Δ est la symétrie orthogonale d'axe t_(1/2)BA⃗(Δ). Δ passe par le milieu K de [AB] et t_(1/2)BA⃗(K) = A : cet axe est la parallèle à Δ passant par A, c'est-à-dire (AC).
Donc t_BC⃗ ∘ S_Δ = t_AC⃗ ∘ S_(AC).

**2) Vrai.** Le centre A de h(A, 2) est sur l'axe (AB), donc S_(AB) ∘ h(A, 2) = h(A, 2) ∘ S_(AB).
S_(AB) ∘ h(A, 2) ∘ S_(AC) = h(A, 2) ∘ S_(AB) ∘ S_(AC). Les droites (AB) et (AC) sont perpendiculaires en A : S_(AB) ∘ S_(AC) = S_A = h(A, −1).
Donc la composée est h(A, 2) ∘ h(A, −1) = h(A, −2).

**3) Faux.** Une isométrie f qui fixe les deux points distincts A et B fixe tous les points de (AB) : f = id ou f = S_(AB).
- Si f = id : f⁻¹ ∘ S_Δ ∘ f = S_Δ.
- Si f = S_(AB) : (AB) ⊥ Δ, donc S_(AB) et S_Δ commutent, et f⁻¹ ∘ S_Δ ∘ f = S_(AB) ∘ S_Δ ∘ S_(AB) = S_Δ.
Dans les deux cas on obtient la symétrie orthogonale S_Δ, qui a des points fixes : ce n'est pas une symétrie glissante.

---

## Exercice B8 — Bac Mathématiques 2025, session de contrôle, exercice 3 (5 points)

Énoncé : `docs/bac/maths/2025-controle.md`, exercice 3 (ABC rectangle isocèle en A, D symétrique de A par rapport à B, BED équilatéral direct ; déplacement f, symétrie glissante g = f ∘ S_(AC)).

### Corrigé

**1) a)** AC = AB (ABC isocèle en A), AB = BD (B milieu de [AD]) et BD = ED (BED équilatéral) : AC = ED, et A ≠ C. Il existe donc un unique déplacement f tel que f(A) = E et f(C) = D.

**b)** f est d'angle (AC⃗, ED⃗). Par la relation de Chasles :
(AC⃗, ED⃗) ≡ (AC⃗, AB⃗) + (AB⃗, BD⃗) + (BD⃗, ED⃗) [2π].
(AC⃗, AB⃗) ≡ −π/2 ; AB⃗ et BD⃗ sont colinéaires de même sens : (AB⃗, BD⃗) ≡ 0 ; BED est équilatéral direct : (DB⃗, DE⃗) ≡ π/3, donc (BD⃗, ED⃗) = (−DB⃗, −DE⃗) ≡ π/3.
(AC⃗, ED⃗) ≡ −π/2 + π/3 ≡ −π/6 [2π]. Cet angle n'est pas nul : f est une rotation d'angle −π/6.

**2) a)** B est le milieu de [AD] et BE = BD = BA : E est sur le cercle de diamètre [AD], donc AED est rectangle en E.
BA = BE, donc B est sur la médiatrice de [AE] ; I aussi : (BI) est la médiatrice de [AE] et FA = FE.
Dans le triangle AED rectangle en E, l'angle en D mesure π/3, donc l'angle DAE mesure π/6. Comme (AC) ⊥ (AD), la droite (AE) fait un angle de π/2 − π/6 = π/3 avec la droite (AC) : les deux angles que fait la demi-droite [AE) avec les demi-droites de (AC) mesurent π/3 et 2π/3. Comme FA = FE, le triangle AEF est isocèle en F, donc son angle à la base EAF est aigu : il mesure π/3 (F est sur la demi-droite d'origine A opposée à [AC)). Le triangle AEF, isocèle en F avec un angle de π/3, est équilatéral.

**b)** F est le milieu de [AL] et FE = FA = FL : E est sur le cercle ζ de diamètre [AL] (de centre F).

**c)** O ∈ [IF) ⊂ (BI), la médiatrice de [AE] : OA = OE.
A, E et O sont sur ζ, de centre F. I est sur (AE) et O est sur la demi-droite [IF) au-delà de F : O et F sont du même côté de (AE). L'angle inscrit AOE est donc la moitié de l'angle au centre AFE, qui mesure π/3 (AEF équilatéral) : l'angle AOE mesure π/6.
Sur la figure, on passe de OA⃗ à OE⃗ dans le sens indirect : (OA⃗, OE⃗) ≡ −π/6 [2π].
Le centre de f est l'unique point Ω tel que ΩA = ΩE et (ΩA⃗, ΩE⃗) ≡ −π/6 : O est le centre de f.

**3) a)** A et C sont sur (AC), donc fixes par S_(AC) : g(A) = f(A) = E et g(C) = f(C) = D.

**b)** g est la composée d'un déplacement et d'une symétrie orthogonale : c'est un antidéplacement.
Si g était une symétrie orthogonale, son axe serait à la fois la médiatrice de [AE] et celle de [CD]. Ces deux médiatrices seraient égales, donc (AE) et (CD) seraient parallèles. Or (AE) fait un angle de π/3 avec (AC) (question 2) a)), alors que dans le triangle ACD rectangle en A, tan(ACD) = AD/AC = 2 ≠ √3 = tan(π/3) : l'angle aigu entre (CD) et (AC) n'est pas π/3. (AE) et (CD) ne sont pas parallèles, les deux médiatrices sont distinctes. g est une symétrie glissante.
L'axe d'une symétrie glissante contient les milieux des segments [M g(M)] : il passe par I (milieu de [AE]) et par J (milieu de [CD]). I ≠ J, donc l'axe de g est la droite (IJ).

**4)** H ∈ (IJ), l'axe de g, qui est globalement invariant : g(H) ∈ (IJ).
H ∈ (AC), donc g(H) ∈ g((AC)) = (g(A)g(C)) = (ED).
Les droites (IJ) et (ED) se coupent au seul point K : g(H) = K.

**5)** H ∈ (AC), donc S_(AC)(H) = H et g(H) = f(H). Ainsi f(H) = K. f est une rotation de centre O, donc OH = OK : le triangle OHK est isocèle en O.

---

## Exercice B9 — Bac Mathématiques 2025, session principale, exercice 1 (5 points)

Énoncé : `docs/bac/maths/2025-principale.md`, exercice 1 (losange ABCD de centre O, (DA⃗, DB⃗) ≡ π/3, AOE rectangle isocèle en A ; similitude directe f, similitude indirecte g = S_(AF) ∘ f).

### Corrigé

**1) a)** O est le milieu de [BD], donc f(O) est le milieu de [f(B)f(D)] = [CA], c'est-à-dire O : f(O) = O.

**b)** Dans le losange, DA = AB et (DA⃗, DB⃗) ≡ π/3 : le triangle ABD est équilatéral. Avec AB = a : BD = a et AC = 2AO = a√3.
Rapport de f : CA/BD = √3. Angle : f(O) = O et f(B) = C, donc l'angle est (OB⃗, OC⃗) ; les diagonales sont perpendiculaires et, ABCD étant de sens direct, (OB⃗, OC⃗) ≡ π/2 [2π].

**2) a)** f ∘ f est une similitude directe de centre O, de rapport (√3)² = 3 et d'angle π/2 + π/2 = π : c'est l'homothétie h(O, −3).

**b)** F = f(A) = f(f(D)) = h(O, −3)(D), donc OF⃗ = −3OD⃗ = 3OB⃗ (O milieu de [BD]).
BF⃗ = OF⃗ − OB⃗ = 2OB⃗ = DB⃗ : B est le milieu de [DF], F est le symétrique de D par rapport à B.

**3) a)** g est la composée d'une similitude directe de rapport √3 et d'une symétrie orthogonale : c'est une similitude indirecte de rapport √3.

**b)** A et F sont sur (AF), fixes par S_(AF) : g(D) = S_(AF)(f(D)) = S_(AF)(A) = A et g(A) = S_(AF)(F) = F.

**c)** g ∘ g est l'homothétie de centre Ω et de rapport (√3)² = 3. g ∘ g(D) = g(A) = F, donc ΩF⃗ = 3ΩD⃗.
Avec F = S_B(D) : ΩF⃗ = ΩD⃗ + DF⃗ = ΩD⃗ + 2DB⃗, donc 2ΩD⃗ = 2DB⃗, ΩD⃗ = DB⃗ : D est le milieu de [ΩB], Ω est le symétrique de B par rapport à D.
Construction : on reporte DB à partir de D sur la demi-droite [BD) au-delà de D.

**4) a)** Ω, D, O, B sont alignés sur (BD) dans cet ordre, donc OΩ⃗ a le sens de OD⃗ et (OΩ) ⊥ (OA) : l'angle ΩOA est droit.
Le triangle AOE est rectangle isocèle en A : l'angle AOE mesure π/4, et I (sur [AD], à l'intérieur de l'angle AOD) est sur (OE). La droite (OI) fait un angle de π/4 avec (OA) et avec (OΩ) : elle porte la bissectrice intérieure de l'angle (OΩ⃗, OA⃗).

**b)** DΩ = DB (Ω symétrique de B par rapport à D) et DB = DA (ABD équilatéral) : DΩ = DA, le triangle DΩA est isocèle en D.
L'angle ADΩ mesure π − π/3 = 2π/3, donc les angles DAΩ et DΩA mesurent chacun π/6.
Dans le triangle équilatéral ABD, (AO) est la bissectrice de l'angle BAD : l'angle OAD mesure π/6. Ainsi les angles OAI et IAΩ mesurent tous deux π/6 : (AI) porte la bissectrice intérieure de l'angle (AO⃗, AΩ⃗).

**c)** I est le point d'intersection de deux bissectrices intérieures du triangle AOΩ : c'est le centre de son cercle inscrit. Donc (ΩI) est la bissectrice intérieure de l'angle (ΩO⃗, ΩA⃗) = (ΩD⃗, ΩA⃗) (D ∈ [ΩO]).
L'axe d'une similitude indirecte de centre Ω est la bissectrice intérieure de l'angle (ΩM⃗, Ωg(M)⃗) ; avec M = D et g(D) = A, l'axe de g est (ΩI).

**5) a)** I est sur l'axe de g, donc g(I) est sur (ΩI). I ∈ (AD), donc g(I) ∈ g((AD)) = (FA).
Les droites (ΩI) et (AF) se coupent en J : g(I) = J.
S_(AF) ∘ S_(AF) = id, donc f = S_(AF) ∘ g et f(I) = S_(AF)(J) = J (J ∈ (AF)).

**b)** f(O) = O, f(I) = J et l'angle de f est π/2 : (OI⃗, OJ⃗) ≡ π/2, le triangle OIJ est rectangle en O.
BA = BD = BF (B milieu de [DF]) : A est sur le cercle de diamètre [DF], donc (AD) ⊥ (AF), c'est-à-dire (AI) ⊥ (AJ).
O et A sont distincts de I et de J (I ∈ (AD) et J ∈ (AF), droites qui ne passent pas par O ; I ≠ A et J ≠ A car (OE) et (ΩI) ne passent pas par A), et ils voient [IJ] sous un angle droit : ils sont sur le cercle de diamètre [IJ]. Les quatre points O, I, A et J appartiennent donc au même cercle, le cercle de diamètre [IJ].
