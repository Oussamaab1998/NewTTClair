# 4ème année Mathématiques — Isométries, déplacements et antidéplacements, similitudes

- reviewed: false (à faire relire par un professeur de mathématiques)
- Chapitres (slots), section Mathématiques seulement (chapitres propres à M, `docs/content/SHARING.md`, « 4ème OWN chapters ») :
  - Exercices 1 et 2 : `4s-m.isometries-du-plan` ;
  - Exercices 3 et 4 : `4s-m.deplacements` ;
  - Exercices 5 et 6 : `4s-m.similitudes` (ils utilisent aussi l'écriture complexe, vue avant ce chapitre).
- Les exercices de bac (niveau « hard ») sont corrigés dans `BAC_TRANSFORMATIONS.md`.
- Programme 2006 : 4ème M p. 44–51.
- Sources suivies : `docs/content/sources/4s-m.md` § isometries-du-plan (composées S(AB)∘S(CD) dans un carré, isométries qui laissent une figure globalement invariante, QCM « avec justification »), § deplacements (déplacement unique défini par deux points, rotation et centre ; antidéplacement → symétrie glissante sous forme réduite ; composée avec une symétrie), § similitudes (similitude directe définie par S(A) = B, S(C) = D : rapport, angle, centre ; similitude indirecte S∘S(Δ) : centre et axe ; écriture complexe) ; `docs/bac/maths/README.md` (forme de l'exercice de transformations du bac).
- Outils autorisés : cours de 3ème et 4ème sur les isométries, les déplacements et les similitudes ; nombres complexes (exercices 5 et 6, dernière question).
- Notation des devoirs : S_(Δ) ou S_Δ la symétrie orthogonale d'axe Δ ; S_O la symétrie centrale de centre O ; t_u⃗ la translation ; R(O, θ) la rotation ; h(O, k) l'homothétie ; « I = A*B » : I est le milieu de [AB].
- Le plan est orienté dans le sens direct. Toutes les composées sont vérifiées par `check_transformations.py` (écriture complexe exacte z ↦ az + b ou z ↦ az̄ + b dans ℚ(√2, √3)).

---

## Exercice 1 — QCM sur les composées dans un carré (niveau : basic)

ABCD est un carré de centre O tel que (AB⃗, AD⃗) ≡ π/2 [2π]. On note I = A*B et J = D*C.

Pour chaque question, une seule des trois réponses est exacte. Indiquer laquelle **en justifiant**.

1) S_(AC) ∘ S_(BD) est : a) S_O ; b) t_AC⃗ ; c) R(O, π/2).
2) S_(AB) ∘ S_(DC) est : a) t_DA⃗ ; b) t_2DA⃗ ; c) t_2AD⃗.
3) S_(AB) ∘ S_(AC) est : a) R(A, π/2) ; b) R(A, −π/2) ; c) S_A.
4) S_(IJ) ∘ S_(AD) est : a) t_AB⃗ ; b) t_AI⃗ ; c) S_O.
5) R(O, π/2) ∘ S_(AC) est : a) S_(BD) ; b) S_(IJ) ; c) S_(AB).
6) Les isométries qui laissent le carré ABCD globalement invariant et qui fixent A sont : a) l'identité seulement ; b) l'identité et S_(AC) ; c) l'identité, S_(AC) et S_(BD).

### Corrigé

**1) a).** Les droites (AC) et (BD) sont perpendiculaires en O, donc S_(AC) ∘ S_(BD) est la rotation de centre O et d'angle 2 × (π/2) = π, c'est-à-dire S_O.

**2) b).** (AB) ∥ (DC). La composée S_(AB) ∘ S_(DC) est la translation de vecteur 2DA⃗ : D ∈ (DC), A ∈ (AB) et (DA) ⊥ (AB), et on applique d'abord S_(DC) puis S_(AB).
(Contrôle : D ↦ D par S_(DC), puis D ↦ le symétrique D′ de D par rapport à (AB), et DD′⃗ = 2DA⃗.)

**3) b).** Les droites (AC) et (AB) se coupent en A. S_(AB) ∘ S_(AC) = R(A, 2(AC⃗, AB⃗)) et (AC⃗, AB⃗) ≡ −π/4 [2π] (la diagonale fait un angle de π/4 avec le côté). L'angle vaut −π/2.

**4) a).** (AD) ∥ (IJ), à la distance AI ; S_(IJ) ∘ S_(AD) = t_2AI⃗ = t_AB⃗.

**5) b).** On écrit R(O, π/2) = S_Δ ∘ S_(AC) avec Δ passant par O et (AC, Δ) d'angle π/4 : c'est la droite (IJ) (parallèle à (AD), elle fait un angle de π/4 avec la diagonale (AC)). Alors R(O, π/2) ∘ S_(AC) = S_(IJ) ∘ S_(AC) ∘ S_(AC) = S_(IJ).

**6) b).** Une telle isométrie f fixe A et le centre O (isobarycentre des sommets), donc tous les points de (AC) : f est l'identité ou S_(AC). Les deux conviennent (S_(AC) échange B et D). S_(BD) ne fixe pas A.

---

## Exercice 2 — Isométries d'un triangle équilatéral (niveau : devoir)

ABC est un triangle équilatéral de centre G tel que (AB⃗, AC⃗) ≡ π/3 [2π]. On note I = B*C, J = A*C et K = A*B.

1) Soit f une isométrie qui laisse l'ensemble {A, B, C} globalement invariant.
   a) Montrer que f(G) = G.
   b) Montrer que si f(A) = A, alors f est l'identité ou S_(AI).
   c) On suppose f(A) = B. Montrer que S_(CK) ∘ f fixe A. En déduire que f = S_(CK) ou f = R(G, 2π/3).
   d) Donner sans justification les deux isométries telles que f(A) = C, puis la liste des six isométries qui laissent {A, B, C} globalement invariant. Lesquelles sont des rotations (l'identité étant la rotation d'angle nul) ?
2) Déterminer toutes les isométries f du plan (elles ne laissent pas forcément {A, B, C} globalement invariant) telles que f(B) = C et f(C) = B. Laquelle laisse {A, B, C} globalement invariant ?
3) Soit Δ la perpendiculaire à (BC) en C.
   a) Montrer que t_BC⃗ ∘ S_(AI) = S_Δ.
   b) Soit g = S_(BC) ∘ t_BC⃗. Montrer que g est une symétrie glissante dont on précisera l'axe et le vecteur. Déterminer g ∘ g.

### Corrigé

**1) a)** Une isométrie conserve les barycentres. G est l'isobarycentre de A, B, C, donc f(G) est l'isobarycentre de f(A), f(B), f(C), c'est-à-dire de A, B, C (dans un autre ordre) : f(G) = G.

**b)** f fixe A et G, qui sont distincts, donc f fixe tous les points de la droite (AG) = (AI) : f est l'identité ou la symétrie S_(AI). Les deux conviennent (S_(AI) échange B et C, car (AI) est la médiatrice de [BC]).

**c)** (CK) est la médiatrice de [AB] : S_(CK) échange A et B et fixe C. S_(CK) ∘ f(A) = S_(CK)(B) = A, et S_(CK) ∘ f laisse {A, B, C} invariant. D'après b), S_(CK) ∘ f = id ou S_(AI), donc f = S_(CK) ou f = S_(CK) ∘ S_(AI).
Les droites (AI) et (CK) se coupent en G : S_(CK) ∘ S_(AI) est une rotation de centre G. Elle envoie A sur S_(CK)(A) = B. Comme GA = GB et (GA⃗, GB⃗) ≡ 2π/3 [2π] (le triangle est direct), c'est R(G, 2π/3).

**d)** f(A) = C : f = S_(BJ) ou f = R(G, −2π/3).
Les six isométries : id, R(G, 2π/3), R(G, −2π/3) (ce sont les rotations) ; S_(AI), S_(BJ), S_(CK) (symétries orthogonales).

**2)** f(B) = C et f(C) = B, donc f(I) = I (milieu conservé). S_(AI) ∘ f fixe B (S_(AI)(C) = B) et C : S_(AI) ∘ f = id ou S_(BC).
Donc f = S_(AI) ou f = S_(AI) ∘ S_(BC). Les droites (AI) et (BC) sont perpendiculaires en I : S_(AI) ∘ S_(BC) = S_I.
Les isométries cherchées sont S_(AI) et S_I. Seule S_(AI) laisse {A, B, C} globalement invariant (S_I envoie A sur le symétrique de A par rapport à I, qui n'est pas un sommet).

**3) a)** Δ ∥ (AI) (toutes deux perpendiculaires à (BC)), et la distance de (AI) à Δ est IC. S_Δ ∘ S_(AI) = t_2IC⃗ = t_BC⃗. Donc t_BC⃗ ∘ S_(AI) = S_Δ ∘ S_(AI) ∘ S_(AI) = S_Δ.

**b)** Le vecteur BC⃗ est non nul et dirige l'axe (BC) : g = S_(BC) ∘ t_BC⃗ est la symétrie glissante d'axe (BC) et de vecteur BC⃗ (forme réduite ; t_BC⃗ et S_(BC) commutent).
g ∘ g = S_(BC) ∘ S_(BC) ∘ t_BC⃗ ∘ t_BC⃗ = t_2BC⃗.

---

## Exercice 3 — Déplacement défini par deux points dans un carré (niveau : basic)

ABCD est un carré de centre O tel que (AB⃗, AD⃗) ≡ π/2 [2π]. On note I = A*B et J = B*C.

1) Montrer qu'il existe un unique déplacement f tel que f(A) = B et f(B) = C.
2) Montrer que f est la rotation de centre O et d'angle π/2.
3) Déterminer f(C), f(D) et f(I).
4) Soit h = f ∘ t_AB⃗.
   a) Montrer que h est une rotation d'angle π/2.
   b) Déterminer h(A) et h(D). En déduire le centre de h.
5) Déterminer f ∘ f.

### Corrigé

**1)** AB = BC et A ≠ B : il existe un unique déplacement f tel que f(A) = B et f(B) = C.

**2)** (AB⃗, BC⃗) ≡ π/2 [2π] ≢ 0 : f est une rotation d'angle π/2. Son centre Ω vérifie ΩA = ΩB et (ΩA⃗, ΩB⃗) ≡ π/2 ; O vérifie OA = OB et (OA⃗, OB⃗) ≡ π/2 (diagonales perpendiculaires et de même milieu). Donc f = R(O, π/2).

**3)** R(O, π/2) envoie chaque sommet sur le suivant : f(C) = D, f(D) = A. I = A*B, donc f(I) = f(A)*f(B) = B*C = J.

**4) a)** h est la composée d'une translation et d'une rotation d'angle π/2 : c'est un déplacement d'angle π/2 + 0 = π/2, donc une rotation d'angle π/2.

**b)** h(A) = f(B) = C et h(D) = f(D + AB⃗) = f(C) = D (car t_AB⃗(D) = C). h fixe D : h = R(D, π/2).
(Contrôle : DA = DC et (DA⃗, DC⃗) ≡ π/2.)

**5)** f ∘ f = R(O, π) = S_O.

---

## Exercice 4 — Antidéplacement dans un rectangle et symétrie glissante (niveau : devoir)

ABCD est un rectangle de centre O tel que AB = 2AD et (AB⃗, AD⃗) ≡ π/2 [2π]. On note I = A*B et J = D*C.

1) Montrer qu'il existe un unique antidéplacement g tel que g(A) = C et g(I) = J.
2) a) Montrer que g(B) = D.
   b) Montrer que g = S_O ∘ S_(AB).
   c) Soit Δ la droite passant par O et parallèle à (AB). Justifier que S_O = S_(IJ) ∘ S_Δ, puis que S_Δ ∘ S_(AB) = t_AD⃗.
   d) En déduire que g est une symétrie glissante dont on donnera l'axe et le vecteur.
3) a) Déterminer g ∘ g.
   b) Soit E = g(C). Montrer que E est le symétrique de A par rapport à D.
4) Déterminer l'ensemble des points M du plan tels que g(M) = S_O(M).

### Corrigé

**1)** AI = AB/2 et CJ = DC/2 = AB/2, donc AI = CJ, et A ≠ I : il existe un unique antidéplacement g tel que g(A) = C et g(I) = J.

**2) a)** I = A*B, donc g(I) = g(A)*g(B), soit J = C*g(B). Or J = D*C : g(B) = D.

**b)** S_O ∘ S_(AB) est un antidéplacement ; S_O ∘ S_(AB)(A) = S_O(A) = C et S_O ∘ S_(AB)(I) = S_O(I) = J (O est le milieu de [IJ]). Par unicité, g = S_O ∘ S_(AB).

**c)** (IJ) et Δ sont perpendiculaires en O : S_(IJ) ∘ S_Δ = R(O, π) = S_O.
Δ ∥ (AB) et la distance de (AB) à Δ est AD/2 (on passe de (AB) à Δ par t_(1/2)AD⃗) : S_Δ ∘ S_(AB) = t_2·(1/2)AD⃗ = t_AD⃗.

**d)** g = S_O ∘ S_(AB) = S_(IJ) ∘ S_Δ ∘ S_(AB) = S_(IJ) ∘ t_AD⃗.
Le vecteur AD⃗ est non nul et dirige (IJ) : g est la symétrie glissante d'axe (IJ) et de vecteur AD⃗.
(g n'a aucun point fixe : ce n'est pas une symétrie orthogonale.)

**3) a)** g ∘ g = t_2AD⃗.

**b)** E = g(C) = g ∘ g(A) = t_2AD⃗(A) : AE⃗ = 2AD⃗, donc D est le milieu de [AE] : E est le symétrique de A par rapport à D.

**4)** g(M) = S_O(M) ⟺ S_O(S_(AB)(M)) = S_O(M) ⟺ S_(AB)(M) = M ⟺ M ∈ (AB). L'ensemble cherché est la droite (AB).

---

## Exercice 5 — Similitude directe dans un triangle rectangle (niveau : basic)

ABC est un triangle rectangle en A tel que AB = 2AC et (AB⃗, AC⃗) ≡ π/2 [2π]. H est le pied de la hauteur issue de A.
Soit S la similitude directe telle que S(B) = A et S(A) = C.

1) Déterminer le rapport et une mesure de l'angle de S.
2) a) Montrer que HA/HB = 1/2 et que (HB⃗, HA⃗) ≡ −π/2 [2π].
   b) En déduire que H est le centre de S.
3) Déterminer l'image par S de la droite (AB), puis de la droite (BC).
4) a) Déterminer la nature et les éléments caractéristiques de S ∘ S.
   b) En déduire que HC⃗ = −(1/4)HB⃗.
5) On munit le plan du repère orthonormé direct (A, u⃗, v⃗) tel que B a pour affixe 2 et C a pour affixe i.
   a) Montrer que l'écriture complexe de S est z′ = −(i/2)z + i.
   b) Retrouver l'affixe du centre de S.

### Corrigé

**1)** Rapport : k = AC/BA = 1/2. Angle : (BA⃗, AC⃗) ≡ (BA⃗, AB⃗) + (AB⃗, AC⃗) ≡ π + π/2 ≡ −π/2 [2π].

**2) a)** Les angles HBA et HAC sont égaux (complémentaires du même angle HAB). Dans le triangle HAB rectangle en H : HA/HB = tan(HBA) = tan(ABC) = AC/AB = 1/2.
(AH) ⊥ (BC), donc (HB⃗, HA⃗) ≡ π/2 ou −π/2 [2π]. Les angles en B et C étant aigus, H est sur le segment ]BC[, donc H et C sont du même côté de (AB) : les triangles HBA et CBA ont la même orientation. Or ABC est de sens direct ((AB⃗, AC⃗) ≡ π/2), donc CBA est de sens indirect, et (HB⃗, HA⃗) ≡ −π/2 [2π].

**b)** Le centre Ω de S est l'unique point tel que ΩA/ΩB = 1/2 et (ΩB⃗, ΩA⃗) ≡ −π/2 [2π] (car S(Ω) = Ω et S(B) = A). H vérifie ces deux conditions : H est le centre de S.

**3)** S(B) = A et S(A) = C : S((AB)) = (CA).
H ∈ (BC) et S(H) = H, S(B) = A : S((BC)) = (HA), la hauteur issue de A.

**4) a)** S ∘ S est une similitude directe de centre H, de rapport 1/4 et d'angle −π : c'est l'homothétie h(H, −1/4).

**b)** S ∘ S(B) = S(A) = C, donc HC⃗ = −(1/4)HB⃗.

**5) a)** L'écriture d'une similitude directe est z′ = az + b. S(A) = C donne b = i ; S(B) = A donne 2a + i = 0, a = −i/2. Donc z′ = −(i/2)z + i (|a| = 1/2 et arg a ≡ −π/2 : on retrouve 1)).

**b)** z = −(i/2)z + i ⟺ z(1 + i/2) = i ⟺ z = i/(1 + i/2) = 2i/(2 + i) = 2i(2 − i)/5 = (2 + 4i)/5.
(Contrôle : la droite (BC) a pour équation x + 2y = 2 et (2/5) + 2 × (4/5) = 2 ; le vecteur AH⃗ (2 ; 4) est orthogonal à BC⃗ (−2 ; 1).)

---

## Exercice 6 — Similitude directe, similitude indirecte et écriture complexe (niveau : devoir)

ABCD est un carré de centre O tel que (AB⃗, AD⃗) ≡ π/2 [2π].
Soit f la similitude directe de centre A telle que f(B) = O.

1) a) Déterminer le rapport et une mesure de l'angle de f.
   b) Montrer que f(C) = D.
2) Soit g = S_(BD) ∘ f.
   a) Montrer que g est une similitude indirecte dont on donnera le rapport.
   b) Déterminer g(A), g(B) et g(C).
3) On note Ω le centre de g.
   a) Montrer que g ∘ g est une homothétie de centre Ω dont on précisera le rapport.
   b) En déduire que Ω est le symétrique de A par rapport à D. Construire Ω.
   c) Montrer que l'axe de g est la bissectrice intérieure de l'angle (ΩA⃗, ΩC⃗).
4) On munit le plan du repère orthonormé direct (A, AB⃗, AD⃗).
   a) Donner l'écriture complexe de f.
   b) Montrer que l'écriture complexe de S_(BD) est z′ = −i z̄ + 1 + i.
   c) En déduire que l'écriture complexe de g est z′ = −((1 + i)/2) z̄ + 1 + i et retrouver l'affixe de Ω.

### Corrigé

**1) a)** f(A) = A et f(B) = O : rapport AO/AB = (AC/2)/AB = (AB√2/2)/AB = √2/2 ; angle (AB⃗, AO⃗) ≡ π/4 [2π].

**b)** f(C) est le point M tel que AM = (√2/2)AC = AB = AD et (AC⃗, AM⃗) ≡ π/4 ; or (AC⃗, AD⃗) ≡ π/4 et AD = AB. Donc f(C) = D.

**2) a)** g est la composée d'une similitude directe de rapport √2/2 et d'une symétrie orthogonale : c'est une similitude indirecte de rapport √2/2.

**b)** A, B, C, D sont échangés par S_(BD) ainsi : A ↔ C, B et D fixes, O fixe.
g(A) = S_(BD)(A) = C ; g(B) = S_(BD)(O) = O ; g(C) = S_(BD)(D) = D.

**3) a)** D'après le cours, la similitude indirecte g de centre Ω et de rapport √2/2 s'écrit g = h(Ω, √2/2) ∘ S_Δ = S_Δ ∘ h(Ω, √2/2), où Δ est son axe (Ω ∈ Δ ; l'homothétie et la symétrie commutent car le centre est sur l'axe).
Donc g ∘ g = h(Ω, √2/2) ∘ S_Δ ∘ S_Δ ∘ h(Ω, √2/2) = h(Ω, √2/2) ∘ h(Ω, √2/2) = h(Ω, 1/2).

**b)** g ∘ g(A) = g(C) = D, donc ΩD⃗ = (1/2)ΩA⃗ : D est le milieu de [ΩA], et Ω est le symétrique de A par rapport à D.

**c)** On garde l'écriture g = h(Ω, √2/2) ∘ S_Δ. Soit A′ = S_Δ(A). Comme Ω ∈ Δ, ΩA′ = ΩA et Δ est la bissectrice intérieure de l'angle (ΩA⃗, ΩA′⃗) (Δ est la médiatrice de [AA′], qui passe par Ω).
Puis C = g(A) = h(Ω, √2/2)(A′) : ΩC⃗ = (√2/2)ΩA′⃗, de même sens que ΩA′⃗ (rapport positif). Donc l'angle (ΩA⃗, ΩC⃗) a la même bissectrice intérieure que (ΩA⃗, ΩA′⃗) : c'est Δ. L'axe de g est la bissectrice intérieure de (ΩA⃗, ΩC⃗).

**4) a)** f : z′ = az avec a = (√2/2)e^(iπ/4) = (1 + i)/2. Donc z′ = ((1 + i)/2)z.

**b)** S_(BD) est un antidéplacement : z′ = αz̄ + β. B(1) et D(i) sont fixes : α + β = 1 et −iα + β = i, d'où α(1 + i) = 1 − i, α = (1 − i)/(1 + i) = −i et β = 1 + i. Donc z′ = −iz̄ + 1 + i.

**c)** g(z) = −i·conj(((1 + i)/2)z) + 1 + i = −i((1 − i)/2)z̄ + 1 + i = −((1 + i)/2)z̄ + 1 + i.
Ω est le symétrique de A(0) par rapport à D(i) : z_Ω = 2i. Contrôle : g(2i) = −((1 + i)/2)(−2i) + 1 + i = i(1 + i) + 1 + i = i − 1 + 1 + i = 2i.
