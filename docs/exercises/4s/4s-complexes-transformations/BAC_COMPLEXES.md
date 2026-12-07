# 4ème année (Bac) — Exercices de bac sur les nombres complexes : corrigés

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** des exercices de bac retenus comme exercice « hard » de chaque slot. Les **énoncés exacts** sont transcrits ailleurs (lien en tête de chaque exercice) ; ils ne sont pas répétés ici.
- Slots :
  - Exercice B1 (bac SE 2026 principale, ex. 3) : `4s-se.nombres-complexes` ;
  - Exercice B2 (bac SE 2023 principale, ex. 2) : `4s-se.equations-a-coefficients-complexes` (partie A : équation avec Δ donné ; l'exercice est classé « nombres complexes » dans les sources, voir le rapport) ;
  - Exercice B3 (bac ST 2025 contrôle, ex. 2) : `4s-st.nombres-complexes` ;
  - Exercice B4 (bac ST 2023 principale, ex. 1) : `4s-st.equations-a-coefficients-complexes` (équation du second degré puis du troisième degré de racine 2i) ;
  - Exercice B5 (bac Info 2025 principale, ex. 1) : `4s-si.nombres-complexes` ;
  - Exercice B6 (bac Maths 2024 principale, ex. 1) : `4s-m.nombres-complexes`.
- Sources : `docs/content/sources/4s-se.md`, `4s-st.md`, `4s-si.md` (section 5, liste des sujets ; blocs CPX/EQC) ; `docs/bac/maths/2024-principale.md`.
- Toutes les valeurs sont vérifiées par `check_bac_complexes.py` (calcul exact dans ℚ(√2, √3, √6) ; les questions avec un paramètre θ sont vérifiées pour toutes les valeurs θ = kπ/12 de l'intervalle).

---

## Exercice B1 — Bac Sc. exp 2026, session principale, exercice 3 (5 points)

Énoncé : `docs/bac/sciences-experimentales/2026-principale-ex3.md` (points A, B, C, D ; cercle ζ de centre A ; r = 4cos(θ − π/6)).

### Corrigé

**1) a)** (√3 − i)² = 3 − 2√3 i + i² = 2 − 2√3 i.

**b)** Δ = (3√3 + i)² − 4(6 + 2√3 i) = 27 + 6√3 i − 1 − 24 − 8√3 i = 2 − 2√3 i = (√3 − i)².
z₁ = (3√3 + i + √3 − i)/2 = 2√3 et z₂ = (3√3 + i − √3 + i)/2 = √3 + i. S_ℂ = {2√3 ; √3 + i}.

**2) a)** (b + c)/2 = (2i + 2√3)/2 = √3 + i = a : A est le milieu de [BC].

**b)** |a| = √(3 + 1) = 2 et a = 2(√3/2 + i/2) = 2(cos(π/6) + i sin(π/6)) = 2e^(iπ/6).
Construction : A est le point du cercle de centre O et de rayon 2 tel que (u⃗, OA⃗) ≡ π/6 (par exemple l'intersection de ce cercle avec la droite d'équation y = 1, du côté x > 0) ; C est le symétrique de B par rapport à A (il est sur l'axe des abscisses, c = 2√3).

**3) a)** d − a = (1 + √3)(1 + i) − √3 − i = 1 + i + √3 + √3 i − √3 − i = 1 + i√3. AD = |1 + i√3| = 2 : D ∈ ζ.

**b)** b − c = −2√3 + 2i et 2i(d − a) = 2i(1 + i√3) = 2i − 2√3. Donc b − c = 2i(d − a).
Ainsi (b − c)/(d − a) = 2i est un imaginaire pur non nul : (AD) ⊥ (BC).

**c)** D est un point de ζ situé sur la perpendiculaire à (BC) en A. Comme d − a = 1 + i√3 = 2e^(iπ/3), c'est celui des deux points d'intersection qui est au-dessus de A (ordonnée 1 + √3).

**4) a)** M ∈ ζ ⟺ AM = 2 ⟺ |z − a| = 2 ⟺ |z − a|² = 4.
|z − a|² = (z − a)(z̄ − ā) = z z̄ − a z̄ − ā z + a ā, et a ā = |a|² = 4. Donc z z̄ − a z̄ − ā z + 4 = 4, c'est-à-dire z z̄ = a z̄ + ā z.

**b)** Avec z = re^(iθ) : z z̄ = r², a z̄ = 2e^(iπ/6) · re^(−iθ) = 2r e^(i(π/6 − θ)) et ā z = 2r e^(i(θ − π/6)).
r² = 2r[e^(i(θ − π/6)) + e^(−i(θ − π/6))] = 4r cos(θ − π/6). Comme r > 0 : r = 4cos(θ − π/6).

**c)** d = (1 + √3)(1 + i) = (1 + √3)√2 e^(iπ/4) = (√2 + √6)e^(iπ/4) (1 + √3 > 0).
D ∈ ζ et d ≠ 0 : avec r = √2 + √6 et θ = π/4, on obtient √2 + √6 = 4cos(π/4 − π/6) = 4cos(π/12). Donc cos(π/12) = (√2 + √6)/4.

**5)** H ∈ ζ et OH = OD = √2 + √6. Si h = (√2 + √6)e^(iα), alors d'après 4) b) : √2 + √6 = 4cos(α − π/6), donc cos(α − π/6) = cos(π/12).
α − π/6 ≡ π/12 [2π] ou α − π/6 ≡ −π/12 [2π], soit α ≡ π/4 [2π] ou α ≡ π/12 [2π].
α ≡ π/4 donne le point D ; H ≠ D, donc arg(h) ≡ π/12 [2π].

---

## Exercice B2 — Bac Sc. exp 2023, session principale, exercice 2 (5,5 points)

Énoncé : `docs/bac/sciences-experimentales/2023-principale-ex2.md` (équation z² + (1 − 3i√3)z − 8 = 0 ; M sur la droite (IA), N(z²), P(1/z), P′(z̄)).

### Corrigé

**A/ 1) a)** Δ = (1 − 3i√3)² + 32 = 1 − 6√3 i − 27 + 32 = 6 − 6√3 i, et (3 − i√3)² = 9 − 6√3 i − 3 = 6 − 6√3 i. Donc Δ = (3 − i√3)².

**b)** z₁ = (−1 + 3i√3 + 3 − i√3)/2 = 1 + i√3 et z₂ = (−1 + 3i√3 − 3 + i√3)/2 = −2 + 2i√3. S_ℂ = {1 + i√3 ; −2 + 2i√3}.

**2) a)** |a| = 2 et a = 2(1/2 + i√3/2) = 2e^(iπ/3). 1/a = (1/2)e^(−iπ/3) et a² = 4e^(i2π/3) (c'est la deuxième solution de (E)).

**b)** B est sur la demi-droite d'origine O symétrique de [OA) par rapport à l'axe des abscisses, avec OB = 1/2 (le quart de OA). C est sur le cercle de centre O et de rayon 4, avec (OA⃗, OC⃗) ≡ π/3 ; c = −2 + 2i√3, donc C a pour ordonnée le double de celle de A.

**B/ 1)** I(1 ; 0) et A(1 ; √3) : la droite (IA) a pour équation x = 1. M ∈ (IA), donc Re(z) = 1.

**2) a)** z = 1 + ib avec b ≠ 0, donc z ≠ 0 et z ≠ 1, d'où N ≠ M et M ≠ O.
(z² − z)/(z − 0) = z − 1 = ib : imaginaire pur non nul. Donc (OM⃗, MN⃗) ≡ π/2 [π] : (MN) ⊥ (OM).

**b)** z² = (1 + ib)² = 1 − b² + 2ib : Im(z²) = 2b = 2 Im(z).

**c)** N est sur la perpendiculaire à (OM) en M, et son ordonnée est le double de celle de M : N est l'intersection de cette perpendiculaire avec la droite horizontale d'ordonnée 2b.

**3) a)** 1/z = z̄/(z z̄) = z̄/|z|². Donc OP⃗ = (1/|z|²) OP′⃗ : les vecteurs sont colinéaires, O, P et P′ sont alignés.

**b)** P = I ⟺ 1/z = 1 ⟺ z = 1 ⟺ M = I, ce qui est exclu. Donc P ≠ I.

**c)** Le cercle de diamètre [OI] a pour centre le point d'affixe 1/2 et pour rayon 1/2.
|1/z − 1/2| = |2 − z|/(2|z|). Or 2 − z = 1 − ib = z̄, donc |2 − z| = |z| et |1/z − 1/2| = 1/2. P appartient au cercle de diamètre [OI].

**d)** P′ est le symétrique de M par rapport à (Ox). P est le second point d'intersection (autre que O) de la droite (OP′) avec le cercle de diamètre [OI].

---

## Exercice B3 — Bac Sc. techniques 2025, session de contrôle, exercice 2 (5 points)

Énoncé : `docs/bac/sciences-techniques/2025-controle-ex2.md` (équation (E_θ), points A, M, N, M′ ; aire 2√3 cos²(θ/2)).

### Corrigé

**I/ 1)** (z − 1)² = z² − 2z + 1. Donc (E_θ) ⟺ z² − 2z + 1 = e^(−2iθ) ⟺ (z − 1)² = (e^(−iθ))².

**2)** (z − 1)² = (e^(−iθ))² ⟺ z − 1 = e^(−iθ) ou z − 1 = −e^(−iθ). S_ℂ = {1 + e^(−iθ) ; 1 − e^(−iθ)}.

**II/ 1) a)** (z_M + z_N)/2 = (2)/2 = 1 = z_A : A est le milieu de [MN].

**b)** AM = |z_M − 1| = |e^(−iθ)| = 1 et AN = |−e^(−iθ)| = 1 : M et N sont sur le cercle de centre A et de rayon 1.

**c)** OA = |1| = 1 : O est aussi sur ce cercle, dont [MN] est un diamètre (A milieu de [MN]). Comme θ ∈ ]0, π[, e^(−iθ) ≠ ±1, donc O est distinct de M et de N. Le triangle OMN, inscrit dans un cercle de diamètre [MN], est rectangle en O.

**2) a)** OM′ = |1 + i√3| · |z_M| = 2 OM.

**b)** z_M′ − z_M = i√3 z_M, donc MM′ = √3 |z_M| = √3 OM.

**c)** OM² + MM′² = OM² + 3 OM² = 4 OM² = OM′² (et OM ≠ 0). D'après la réciproque du théorème de Pythagore, OMM′ est rectangle en M.

**3) a)** z_M = 1 + e^(−iθ) = e^(−iθ/2)(e^(iθ/2) + e^(−iθ/2)) = 2cos(θ/2)e^(−iθ/2).

**b)** θ/2 ∈ ]0, π/2[, donc cos(θ/2) > 0 et OM = 2cos(θ/2).
𝒜 = (1/2) OM × MM′ = (√3/2) OM² = (√3/2) × 4cos²(θ/2) = 2√3 cos²(θ/2).

**c)** 𝒜 = √3/2 ⟺ cos²(θ/2) = 1/4 ⟺ cos(θ/2) = 1/2 (car cos(θ/2) > 0) ⟺ θ/2 = π/3 ⟺ θ = 2π/3.

---

## Exercice B4 — Bac Sc. techniques 2023, session principale, exercice 1 (5 points)

Énoncé : `docs/bac/sciences-techniques/2023-principale-ex1.md` (équations (E) et (E′) ; losange ABDC d'aire 4√3).

### Corrigé

**1) a)** [z − (1 + i)]² = z² − 2(1 + i)z + (1 + i)² = z² − 2(1 + i)z + 2i.
(E) ⟺ z² − 2(1 + i)z + 2i = 2i + 4i ⟺ [z − (1 + i)]² = 6i. Or [√3(1 + i)]² = 3 × 2i = 6i. Donc (E) ⟺ [z − (1 + i)]² = [√3(1 + i)]².

**b)** z − (1 + i) = ±√3(1 + i) : S_ℂ = {(1 + √3)(1 + i) ; (1 − √3)(1 + i)}.

**2) a)** (2i)³ − (2 + 4i)(2i)² − 4(2i) − 8 = −8i + 4(2 + 4i) − 8i − 8 = −8i + 8 + 16i − 8i − 8 = 0. Donc 2i est solution de (E′).

**b)** (z − 2i)[z² − 2(1 + i)z − 4i] = z³ − 2(1 + i)z² − 4iz − 2iz² + 4i(1 + i)z + 8i²
= z³ − (2 + 4i)z² + (−4i + 4i − 4)z − 8 = z³ − (2 + 4i)z² − 4z − 8.

**c)** (E′) ⟺ z = 2i ou z est solution de (E). S_ℂ = {2i ; (1 + √3)(1 + i) ; (1 − √3)(1 + i)}.

**3) a)** z_B − z_A = (1 + √3) + i(√3 − 1) : AB² = (1 + √3)² + (√3 − 1)² = 8, AB = 2√2.
z_C − z_A = (1 − √3) − i(1 + √3) : AC² = (1 − √3)² + (1 + √3)² = 8, AC = 2√2.
z_D − z_A = 2 − 2i : AD = 2√2.
B, C et D appartiennent au cercle 𝒞 de centre A et de rayon 2√2.

**b)** A(0 ; 2), D(2 ; 0) ; 𝒞 est le cercle de centre A passant par D.

**c)** z_B = (1 + √3)√2 e^(iπ/4) avec (1 + √3)√2 > 0 : arg(z_B) = π/4 + 2kπ.
z_C = (1 − √3)√2 e^(iπ/4) avec 1 − √3 < 0 : z_C = (√3 − 1)√2 e^(i(π/4 + π)), donc arg(z_C) = 5π/4 + 2kπ.

**d)** B et C sont sur la droite d'équation y = x : B est son point d'intersection avec 𝒞 dans le premier quadrant, C dans le troisième.

**4)** Milieu de [AD] : (2i + 2)/2 = 1 + i. Milieu de [BC] : [(1 + √3) + (1 − √3)](1 + i)/2 = 1 + i.
Les diagonales [AD] et [BC] ont le même milieu : ABDC est un parallélogramme ; ses côtés consécutifs AB et AC sont égaux : c'est un losange.
AD = 2√2 et BC = |z_B − z_C| = |2√3(1 + i)| = 2√6. Aire = (AD × BC)/2 = (2√2 × 2√6)/2 = 2√12 = 4√3.

---

## Exercice B5 — Bac Sciences de l'informatique 2025, session principale, exercice 1 (5 points)

Énoncé : `docs/bac/sciences-informatique/2025-principale-ex1.md` (équation z² − 5(1 + i)z + 17i = 0 ; orthocentre H, aire 6, point K).

### Corrigé

**1) a)** (3 − 3i)² = 9 − 18i + 9i² = −18i.

**b)** Δ = 25(1 + i)² − 4 × 17i = 50i − 68i = −18i = (3 − 3i)².
z₁ = (5 + 5i + 3 − 3i)/2 = 4 + i et z₂ = (5 + 5i − 3 + 3i)/2 = 1 + 4i. S_ℂ = {4 + i ; 1 + 4i}.

**2) a)** A(0 ; 1), B(1 ; 4), C(4 ; 1), H(1 ; 2).

**b)** B et H ont la même abscisse 1 : (BH) est la droite d'équation x = 1. A et C ont la même ordonnée 1 : (AC) est la droite d'équation y = 1. Ces deux droites sont perpendiculaires et se coupent au point J d'affixe z_J = 1 + i.

**c)** (z_H − z_A)·conj(z_C − z_B) = (1 + i)·conj(3 − 3i) = (1 + i)(3 + 3i) = 3 + 3i + 3i + 3i² = 6i.

**d)** 6i est un imaginaire pur non nul. Si z = a + ib et w = c + id sont les affixes des vecteurs u⃗(a ; b) et w⃗(c ; d), alors z·w̄ = (ac + bd) + i(bc − ad), et sa partie réelle ac + bd est le produit scalaire u⃗·w⃗. Ici Re[(z_H − z_A)·conj(z_C − z_B)] = AH⃗·BC⃗ = 0, avec AH⃗ et BC⃗ non nuls : (AH) ⊥ (BC). (AH) et (BH) sont deux hauteurs du triangle ABC : H est son orthocentre.

**3) a)** [BJ] est la hauteur issue de B : BJ = |z_J − z_B| = |−3i| = 3, AC = 4. S = (AC × BJ)/2 = 6.

**b)** H est l'orthocentre, donc (CH) est la hauteur issue de C et K est son pied sur (AB). AB = |1 + 3i| = √10.
S = (AB × CK)/2, donc CK = 2S/AB = 12/√10 = (6/5)√10.

**c)** Aff(CH⃗) = z_H − z_C = −3 + i, donc CH = √10 et CK = (6/5)√10 = (6/5) CH.

**d)** K ∈ [CH) et CK = (6/5)CH, donc CK⃗ = (6/5)CH⃗ : z_K = z_C + (6/5)(−3 + i) = 4 + i − 18/5 + (6/5)i = 2/5 + (11/5)i.

---

## Exercice B6 — Bac Mathématiques 2024, session principale, exercice 1 (4,5 points)

Énoncé : `docs/bac/maths/2024-principale.md`, exercice 1 (équation 2√3 z² − (7 − i√3)z + 2√3 − 2i = 0 ; points P, Q, M, N sur le cercle unité ; triangle MNQ).

### Corrigé

**1) a)** Pour z = 2/√3 : 2√3 × 4/3 − (7 − i√3) × 2/√3 + 2√3 − 2i = 8/√3 − 14/√3 + 2i + 2√3 − 2i = −6/√3 + 2√3 = −2√3 + 2√3 = 0.

**b)** Le produit des solutions vaut (2√3 − 2i)/(2√3) = 1 − i/√3. L'autre solution est z₂ = (1 − i/√3) × √3/2 = √3/2 − i/2 = e^(−iπ/6).

**2) a)** z_Q = e^(−iπ/6) z_P : Q est l'image de P par la rotation de centre O et d'angle −π/6 ; on le construit sur ζ.

**b)** La tangente à ζ en Q est perpendiculaire à (OQ) : le triangle OQM est rectangle en Q. L'angle (OQ⃗, OP⃗) mesure π/6 (aigu), donc M est sur la demi-droite [OP) et OM = OQ / cos(π/6) = 2/√3. Ainsi z_M = (2/√3)e^(iθ).

**c)** N est le point de la demi-droite [O, u⃗) tel que ON = 2/√3 = OM : c'est l'intersection de [O, u⃗) avec le cercle de centre O passant par M.

**d)** z_M = z_N ⟺ e^(iθ) = 1 ⟺ θ ≡ 0 [2π], ce qui est exclu (θ ∈ ]−π, π[ \ {0}). M et N sont distincts.

**3) a)** z_M − z_N = (2/√3)(e^(iθ) − 1) = (2/√3)e^(iθ/2)(e^(iθ/2) − e^(−iθ/2)) = (2/√3)e^(iθ/2) × 2i sin(θ/2) = (4/√3) sin(θ/2) e^(i(θ/2 + π/2)).

**b)** z_M − z_Q = e^(iθ)(2/√3 − e^(−iπ/6)) = e^(iθ)(2/√3 − √3/2 + i/2) = e^(iθ)(1/(2√3) + i/2) = (1/√3)e^(iθ)(1/2 + i√3/2) = (1/√3)e^(i(θ + π/3)).

**c)** MNQ est rectangle en M ⟺ (z_Q − z_M)/(z_N − z_M) est imaginaire pur.
(z_Q − z_M)/(z_N − z_M) = (z_M − z_Q)/(z_M − z_N) = [1/(4 sin(θ/2))] e^(i(θ/2 − π/6)), avec sin(θ/2) réel non nul.
Ce quotient est imaginaire pur ⟺ θ/2 − π/6 ≡ π/2 [π] ⟺ θ/2 ≡ 2π/3 [π] ⟺ θ ≡ 4π/3 [2π].
Dans ]−π, π[ : θ = −2π/3.
