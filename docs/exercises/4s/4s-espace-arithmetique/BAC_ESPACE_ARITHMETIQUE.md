# 4ème année (Bac) — Espace, arithmétique, matrices : corrigés des exercices de bac retenus

- reviewed: false (à faire relire par un professeur de mathématiques)
- Ce fichier donne **notre corrigé** des exercices de bac retenus comme exercice « hard » de chaque slot. Les **énoncés exacts** sont dans `docs/bac/maths/` (Maths) et `docs/bac/<section>/` (Sc. exp, Technique, Info) ; ils ne sont pas répétés ici.
- Slots :
  - Exercice B1 (bac Maths 2019 principale, ex. 2) : `4s-m.geometrie-dans-l-espace` ;
  - Exercice B2 (bac Maths 2023 contrôle, ex. 4) : `4s-m.divisibilite` ;
  - Exercice B3 (bac Maths 2024 principale, ex. 4) : `4s-m.identite-de-bezout` ;
  - Exercice B4 (bac Sc. exp 2024 principale, ex. 4) : `4s-se.produit-scalaire-vectoriel-espace`, `4s-se.droites-plans-spheres` ;
  - Exercice B5 (bac Sc. exp 2025 principale, ex. 2) : `4s-se.droites-plans-spheres`, `4s-se.produit-scalaire-vectoriel-espace` ;
  - Exercice B6 (bac Sc. techniques 2022 principale, ex. 1) : `4s-st.produit-scalaire-vectoriel-mixte`, `4s-st.droites-et-plans-dans-l-espace` ;
  - Exercice B7 (bac Sc. techniques 2026 principale, ex. 2) : `4s-st.droites-et-plans-dans-l-espace`, `4s-st.produit-scalaire-vectoriel-mixte` ;
  - Exercice B8 (bac Sc. info 2025 principale, ex. 2) : `4s-si.arithmetique` ;
  - Exercice B9 (bac Sc. info 2025 principale, ex. 3) : `4s-si.systemes-lineaires`.
- Sources : `docs/bac/maths/README.md` (carte des chapitres) ; `docs/content/sources/4s-se.md`, `4s-st.md`, `4s-si.md`, section 5.
- Outils : ceux du chapitre (voir `ESPACE.md`, `ARITHMETIQUE.md`, `SYSTEMES_LINEAIRES.md`) ; homothéties de l'espace pour B1 (Maths) ; petit théorème de Fermat pour B2 (Maths).
- Toutes les valeurs sont vérifiées par `check_bac.py` (fractions exactes ; congruences contrôlées sur un système complet de restes ou par recherche exhaustive).

---

## Exercice B1 — Bac Maths 2019, session principale, exercice 2 (4 points)

Énoncé : `docs/bac/maths/2019-principale.md`, « Exercice 2 » (points A, B, C, D ; sphère S ; sphères S_λ ; homothéties).

### Corrigé

**1) a)** AB(−4, 0, 0) et AC(−1, 1, 0) ne sont pas colinéaires (AB∧AC = (0, 0, −4) ≠ 0) : A, B, C ne sont pas alignés.

**b)** A, B et C ont la même cote 1, donc ils appartiennent au plan d'équation z = 1 ; comme ils déterminent un seul plan, P : z = 1. (Ou : AB∧AC = (0, 0, −4) est normal à P.)

**2) a)** x² + y² + z² − 4z − 1 = 0 ⟺ x² + y² + (z − 2)² = 5. S est la sphère de centre Ω(0, 0, 2) et de rayon √5.

**b)** d(Ω, P) = |2 − 1| = 1 < √5 : S ∩ P est un cercle de rayon √(5 − 1) = 2. Son centre est le projeté orthogonal de Ω sur P, c'est I(0, 0, 1) (même x et y que Ω, et z = 1).

**3) a)** d(Ω_λ, P) = |λ − 1|, et R_λ² − (λ − 1)² = 4 > 0, donc d(Ω_λ, P) < R_λ : S_λ coupe P suivant un cercle de rayon √4 = 2, dont le centre est le projeté de Ω_λ sur P, soit I(0, 0, 1). C'est le cercle 𝒞.

**b)** D ∈ S_λ ⟺ Ω_λD² = R_λ² ⟺ 16 + 0 + (−1 − λ)² = (λ − 1)² + 4 ⟺ 16 + 1 + 2λ + λ² = λ² − 2λ + 1 + 4 ⟺ 4λ = −12 ⟺ λ = −3.
λ₀ = −3 (et −3 ≠ 2). S_{λ₀} a pour centre Ω₀(0, 0, −3) et pour rayon √(16 + 4) = 2√5.

**c)** Une homothétie h de rapport k transforme S (centre Ω, rayon √5) en S_{λ₀} (centre Ω₀, rayon 2√5) si et seulement si h(Ω) = Ω₀ et |k|√5 = 2√5, soit k = 2 ou k = −2.
Le centre M de h vérifie MΩ₀ = k·MΩ : les points M, Ω et Ω₀ sont alignés, donc M est sur la droite (ΩΩ₀), qui est l'axe (O, k) (Ω et Ω₀ ont x = y = 0). On écrit M(0, 0, m) ; la relation donne −3 − m = k(2 − m).
- k = 2 : −3 − m = 4 − 2m, m = 7 : h de centre (0, 0, 7) et de rapport 2 ;
- k = −2 : −3 − m = −4 + 2m, m = 1/3 : h de centre (0, 0, 1/3) et de rapport −2.

(Remarque : la correction officielle de 2019 inverse les deux centres ; voir la note de `docs/bac/maths/2019-principale.md`.)

---

## Exercice B2 — Bac Maths 2023, session de contrôle, exercice 4 (4 points)

Énoncé : `docs/bac/maths/2023-controle.md`, « Exercice 4 » (carrés modulo 7, Pₙ(x) = x² + 2(n + 1)³x + 1).

### Corrigé

**1.**

| Reste modulo 7 de a | 0 | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|---|
| Reste modulo 7 de a² | 0 | 1 | 4 | 2 | 2 | 4 | 1 |

**2.** n ≡ −1 [7] donne n + 1 ≡ 0 [7], donc Pₙ(x) ≡ x² + 1 [7]. Pₙ(x) ≡ 0 [7] ⟺ x² ≡ −1 ≡ 6 [7] : d'après le tableau, aucun carré n'est congru à 6 modulo 7. L'équation n'a pas de solution.

**3. a)** 7 est premier et ne divise pas n + 1 : d'après le petit théorème de Fermat, (n + 1)⁶ ≡ 1 [7].

**b)** (x + (n + 1)³)² = x² + 2(n + 1)³x + (n + 1)⁶ ≡ x² + 2(n + 1)³x + 1 = Pₙ(x) [7].

**c)** Pₙ(x) ≡ 0 [7] ⟺ 7 divise (x + (n + 1)³)² ⟺ 7 divise x + (n + 1)³ (7 est premier) ⟺ x ≡ −(n + 1)³ [7].
(Selon n + 1 modulo 7 : si n + 1 ≡ 1, 2 ou 4, (n + 1)³ ≡ 1 et x ≡ 6 [7] ; si n + 1 ≡ 3, 5 ou 6, (n + 1)³ ≡ 6 et x ≡ 1 [7].)

**4.** 2023 = 7 × 289, donc n + 1 = 2024 ≡ 1 [7] : on est dans le cas 3, et x ≡ −1 ≡ 6 [7].
Les solutions sont x = 6 + 7k, k ∈ ℤ.

---

## Exercice B3 — Bac Maths 2024, session principale, exercice 4 (3,5 points)

Énoncé : `docs/bac/maths/2024-principale.md`, « Exercice 4 » (5u − 53v = 24 ; système modulo 5 et 53).

### Corrigé

**1) a)** 5 × 26 − 53 × 2 = 130 − 106 = 24.

**b)** 5u − 53v = 5 × 26 − 53 × 2 ⟺ 5(u − 26) = 53(v − 2). 53 divise 5(u − 26) et PGCD(5, 53) = 1 (53 est premier), donc (Gauss) u = 26 + 53k ; alors 5 × 53k = 53(v − 2), v = 2 + 5k. Réciproquement ces couples conviennent.
S = {(26 + 53k, 2 + 5k), k ∈ ℤ}.

**2) a)**

| x modulo 5 | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| x² − x modulo 5 | 0 | 0 | 2 | 1 | 2 |

Les restes possibles sont 0, 1 et 2 ; et x² − x ≡ 1 [5] ⟺ x ≡ 3 [5].

**b)** (x − 27)² = x² − 54x + 729. Or −54 = −53 − 1 ≡ −1 [53] et 729 = 53 × 14 − 13 ≡ −13 [53]. Donc (x − 27)² ≡ x² − x − 13 [53].

**3) a)** x²− x ≡ 1 [5] ⟺ x ≡ 3 [5] ⟺ x = 3 + 5u (question 2.a).
x² − x ≡ 13 [53] ⟺ (x − 27)² ≡ 0 [53] (question 2.b) ⟺ 53 divise x − 27 (53 est premier) ⟺ x = 27 + 53v.
Donc x est solution de (S) si et seulement s'il existe (u, v) tels que x = 3 + 5u et x = 27 + 53v.

**b)** 3 + 5u = 27 + 53v ⟺ 5u − 53v = 24 ⟺ u = 26 + 53k (question 1.b). Alors x = 3 + 5(26 + 53k) = 133 + 265k.
Les solutions de (S) sont les entiers x ≡ 133 [265].

**4.** 265 = 5 × 53 avec 5 et 53 premiers entre eux : 265 divise x² − x − 66 ⟺ 5 et 53 divisent x² − x − 66.
Or 66 ≡ 1 [5] et 66 ≡ 13 [53] : l'équation équivaut au système (S). Les solutions sont x = 133 + 265k, k ∈ ℤ.

---

## Exercice B4 — Bac Sc. exp 2024, session principale, exercice 4 (5 points)

Énoncé : `docs/bac/sciences-experimentales/2024-principale-ex4.md`.

### Corrigé

**1. a)** AB(3, 4, 1), AC(2, 2, 1). AB∧AC = (4 × 1 − 1 × 2 ; 1 × 2 − 3 × 1 ; 3 × 2 − 4 × 2) = (2, −1, −2).

**b)** AB∧AC ≠ 0 : AB et AC ne sont pas colinéaires, A, B, C ne sont pas alignés et déterminent un plan P.

**c)** n(2, −1, −2) est normal à P : 2x − y − 2z + d = 0 ; A ∈ P : −4 + 1 + 0 + d = 0, d = 3. P : 2x − y − 2z + 3 = 0.

**2. a)** 2 − 0 + 4 + 3 = 9 ≠ 0 : I ∉ P.

**b)** Aire(ABC) = ½‖AB∧AC‖ = ½√(4 + 1 + 4) = 3/2 ; d(I, P) = 9/3 = 3.
V = ⅓ × aire(ABC) × d(I, P) = ⅓ × 3/2 × 3 = 3/2.

**3. a)** Le rayon est d(I, P) = 3. (S) : (x − 1)² + y² + (z + 2)² = 9.

**b)** H ∈ P (−2 − 1 − 0 + 3 = 0) et IH(−2, 1, 2) = −n est normal à P : H est le projeté orthogonal de I sur P, donc le point de contact de (S) et P. (IH = 3 = rayon.)

**c)** (IH) passe par I et a pour vecteur directeur IH(−2, 1, 2) : x = 1 − 2t, y = t, z = −2 + 2t (t ∈ ℝ). (H correspond à t = 1.)

**4. a)** ζ et (AC) sont dans P ; ζ est tangent à (AC) au projeté orthogonal K de H sur (AC), et son rayon est r = HK.
AH(1, 2, 0), AC(2, 2, 1), AC = 3. K est sur (AC) et AK est la projection de AH sur (AC) : AK = AH·AC / AC = (2 + 4 + 0)/3 = 2.
Le triangle AKH est rectangle en K : r² = HK² = AH² − AK² = 5 − 4 = 1. Donc r = 1.

**b)** M ∈ (IH) : M(1 − 2t, t, −2 + 2t). d(M, P) = |2(1 − 2t) − t − 2(−2 + 2t) + 3| / 3 = |9 − 9t| / 3 = 3|1 − t|.
d(M, P) = 3 ⟺ t = 0 (c'est I) ou t = 2 : M(−3, 2, 2), distinct de I.

**c)** Les deux sphères de centres I et M et de rayon √10 sont à la distance 3 < √10 de P ; elles coupent P suivant des cercles de rayon √(10 − 9) = 1, de centre le projeté de leur centre sur P, c'est-à-dire H dans les deux cas (I et M sont sur la perpendiculaire (IH) à P). Ce cercle du plan P de centre H et de rayon 1 est ζ.

---

## Exercice B5 — Bac Sc. exp 2025, session principale, exercice 2 (5 points)

Énoncé : `docs/bac/sciences-experimentales/2025-principale-ex2.md`.

### Corrigé

**1) a)** AB(−4, 0, −2), AC(2, −3, −2). AB∧AC = (0 × (−2) − (−2)(−3) ; (−2) × 2 − (−4)(−2) ; (−4)(−3) − 0 × 2) = (−6, −12, 12).
AB∧AC ≠ 0 : A, B, C ne sont pas alignés et déterminent un plan P.

**b)** AB∧AC = −6 n avec n(1, 2, −2), normal à P. P : x + 2y − 2z + d = 0 ; A ∈ P : 1 + 2 − 6 + d = 0, d = 3. P : x + 2y − 2z + 3 = 0.

**2) a)** 3 + 10 + 2 + 3 = 18 ≠ 0 : D ∉ P.

**b)** Q ∥ P, donc n est normal à Q : x + 2y − 2z + d′ = 0 ; D ∈ Q : 3 + 10 + 2 + d′ = 0, d′ = −15. Q : x + 2y − 2z − 15 = 0.

**3) a)** (x − 2)² + (y − 3)² + (z − 1)² = 4 + 9 + 1 − 5 = 9 : (S) est la sphère de centre I(2, 3, 1) et de rayon 3.

**b)** d(I, P) = |2 + 6 − 2 + 3| / 3 = 3 = R : P est tangent à (S). Le point de contact est le projeté de I sur P ; IA(−1, −2, 2) = −n est normal à P et A ∈ P, donc c'est A.
d(I, Q) = |2 + 6 − 2 − 15| / 3 = 3 = R : Q est tangent à (S) ; ID(1, 2, −2) = n et D ∈ Q, donc le point de contact est D.

**4) a)** AD(2, 4, −4) = 2n et AJ(1 + t, 2 + 2t, −2 − 2t) = (1 + t) n : AJ = ((1 + t)/2) AD, donc A, D et J sont alignés.

**b)** d(J, P) = |(2 + t) + 2(3 + 2t) − 2(1 − 2t) + 3| / 3 = |9t + 9| / 3 = 3t + 3 (t > 1).
d(J, Q) = |(2 + t) + 2(3 + 2t) − 2(1 − 2t) − 15| / 3 = |9t − 9| / 3 = 3t − 3 (t > 1, donc 9t − 9 > 0).

**5)** (S_t) a pour rayon d(J, P) = 3t + 3. d(J, Q) = 3t − 3 < 3t + 3 : (S_t) coupe Q suivant un cercle de rayon r = √((3t + 3)² − (3t − 3)²) = √(36t) = 6√t.
Son centre est le projeté de J sur Q : la droite (JD) = (AD) est dirigée par n, donc perpendiculaire à Q, et D ∈ Q : le centre est D.

---

## Exercice B6 — Bac Sc. techniques 2022, session principale, exercice 1 (4,5 points)

Énoncé : `docs/bac/sciences-techniques/2022-principale-ex1.md`.

### Corrigé

**1) a)** AB(−1, 0, 1), AC(2, 2, −4). AB∧AC = (0 × (−4) − 1 × 2 ; 1 × 2 − (−1)(−4) ; (−1) × 2 − 0 × 2) = (−2, −2, −2) = −2N.
AB∧AC ≠ 0, donc A, B, C ne sont pas alignés.

**b)** N est normal à P : x + y + z + d = 0 ; A ∈ P : −3 + d = 0, d = 3. P : x + y + z + 3 = 0.

**c)** HE(2, 2, 2) = 2N. H ∈ P (−1 − 2 + 0 + 3 = 0) et (HE) est dirigée par N, normal à P : H est le projeté orthogonal de E sur P.

**d)** Aire(ABC) = ½‖AB∧AC‖ = ½ × 2√3 = √3 ; la hauteur est EH = ‖2N‖ = 2√3.
V = ⅓ × √3 × 2√3 = 2.

**2) a)** (x − 1)² + y² + (z − 2)² = 1 + 4 + 9 = 14 : S est la sphère de centre E(1, 0, 2) et de rayon √14.

**b)** d(E, P) = EH = 2√3 = √12 < √14 : P coupe S suivant un cercle de centre H (projeté de E) et de rayon √(14 − 12) = √2.

**c)** A ∈ P et HA(0, 1, −1), HA = √2 : A ∈ (ζ₁). B ∈ P et HB(−1, 1, 0), HB = √2 : B ∈ (ζ₁).

**3) a)** Les vecteurs normaux N(1, 1, 1) et (1, −5, 1) ne sont pas colinéaires : P et Q sont sécants suivant une droite. A ∈ Q (−1 + 5 − 1 − 3 = 0) et B ∈ Q (−2 + 5 + 0 − 3 = 0), et A, B sont dans P : cette droite est (AB).

**b)** 1 − 0 + 2 − 3 = 0 : E ∈ Q.

**c)** Q passe par le centre E de S (d(E, Q) = 0) : Q coupe S suivant le cercle (ζ₂) de centre E et de rayon √14.

**d)** Un point commun à (ζ₁) et (ζ₂) est dans P ∩ Q = (AB) et sur S. A et B sont sur S (EA² = 4 + 1 + 9 = 14, EB² = 9 + 1 + 4 = 14), et une droite coupe une sphère en au plus deux points : (AB) ∩ S = {A, B}. Comme A et B sont sur (ζ₁) (question 2.c) et sur (ζ₂) (dans Q et sur S), (ζ₁) ∩ (ζ₂) = {A, B}.

---

## Exercice B7 — Bac Sc. techniques 2026, session principale, exercice 2 (5 points)

Énoncé : `docs/bac/sciences-techniques/2026-principale-ex2.md`.

### Corrigé

**1) a)** AC(−3, 0, 0), donc le rayon est AC = 3.

**b)** S : (x − 3)² + (y + 1)² + (z − 1)² = 9 ⟺ x² + y² + z² − 6x + 2y − 2z + 9 + 1 + 1 − 9 = 0 ⟺ x² + y² + z² − 6x + 2y − 2z + 2 = 0.

**2) a)** 4 + 1 + 1 − 12 + 2 + 2 + 2 = 0 : B ∈ S (ou AB(−1, 2, −2), AB = 3).

**b)** Le plan tangent en B est perpendiculaire à (AB) en B : AB(−1, 2, −2) est normal à P, donc (1, −2, 2) aussi. P : x − 2y + 2z + d = 0 ; B ∈ P : 2 − 2 − 2 + d = 0, d = 2. P : x − 2y + 2z + 2 = 0.

**3) a)** x² + (y + 1)² + (z − 1)² = 2 + 1 + 1 = 4 : S′ est la sphère de centre C(0, −1, 1) et de rayon 2.

**b)** d(C, P) = |0 + 2 + 2 + 2| / 3 = 2 = rayon de S′ : P et S′ sont tangents.

**c)** H ∈ P : −2/3 − 2/3 − 2/3 + 2 = 0. CH(−2/3, 4/3, −4/3) = −(2/3)(1, −2, 2) est normal à P : H est le projeté de C sur P, c'est le point de contact.

**4) a)** M ∈ S ∩ S′ ⟺ les deux équations sont vérifiées ⟺ l'équation de S′ et la différence (S) − (S′) sont vérifiées. (S) − (S′) : −6x + 2 + 2 = 0, soit −6x + 4 = 0 ⟺ 3x − 2 = 0. D'où le système.

**b)** AC(−3, 0, 0) est colinéaire à (1, 0, 0), vecteur normal de Q : (AC) ⊥ Q. (AC) : y = −1, z = 1 (x quelconque) ; avec 3x − 2 = 0, x = 2/3 : (AC) coupe Q en Ω(2/3, −1, 1).

**c)** d(C, Q) = |0 − 2| / 3 = 2/3 < 2 : Q coupe S′ suivant un cercle de centre le projeté de C sur Q, c'est-à-dire Ω (car (CΩ) = (AC) ⊥ Q), et de rayon √(4 − 4/9) = √(32/9) = (4/3)√2.

**d)** D'après 4.a, S ∩ S′ = S′ ∩ Q = Γ : c'est le cercle de centre Ω(2/3, −1, 1) et de rayon (4/3)√2, contenu dans le plan Q.

---

## Exercice B8 — Bac Sc. info 2025, session principale, exercice 2 (4,5 points)

Énoncé : `docs/bac/sciences-informatique/2025-principale-ex2.md`.

### Corrigé

**1) a)** d divise a et b, donc d divise a + b = 2339. 2339 est premier, donc d = 1 ou d = 2339. Or b ≥ 1, donc a ≤ 2338 et d ≤ a < 2339. Donc d = 1.

**b)** 314 + 2025 = 2339 avec 314 et 2025 entiers naturels non nuls : d'après a), PGCD(314, 2025) = 1.

**2) a)** 2025 = 6 × 314 + 141, donc 2025 ≡ 141 [314].

**b)** 2025x − 314y = 1, donc 2025x ≡ 1 [314], et 141x ≡ 1 [314].
En multipliant par 49 : 141 × 49 x = 6909x ≡ 49 [314].

**c)** 6909 = 22 × 314 + 1, donc 6909 ≡ 1 [314] et 6909x ≡ x [314]. Donc x ≡ 49 [314].

**3)** Si (x, y) est solution, x = 49 + 314k (k ∈ ℤ), et 314y = 2025x − 1 = 2025 × 49 − 1 + 2025 × 314k = 99224 + 2025 × 314k = 314 × 316 + 314 × 2025k, donc y = 316 + 2025k.
Réciproquement, 2025(49 + 314k) − 314(316 + 2025k) = 99225 − 99224 = 1.
Les solutions de (E) sont les couples (49 + 314k, 316 + 2025k), k ∈ ℤ.

---

## Exercice B9 — Bac Sc. info 2025, session principale, exercice 3 (4,5 points)

Énoncé : `docs/bac/sciences-informatique/2025-principale-ex3.md`.

### Corrigé

**1)** En développant suivant la première ligne :
det(A) = 4 × (3 × 5 − (−2)(−6)) − 7 × (1 × 5 − (−2)(−3)) + (−6) × (1 × (−6) − 3 × (−3)) = 4 × 3 − 7 × (−1) − 6 × 3 = 12 + 7 − 18 = 1.
det(A) ≠ 0, donc A est inversible.

**2) a)** Par exemple, 1ʳᵉ ligne : 4 × 3 + 7 × 1 − 6 × 3 = 1 ; 4 × 1 + 7 × 2 − 6 × 3 = 0 ; 4 × 4 + 7 × 2 − 6 × 5 = 0. On trouve A × B = I₃.

**b)** A × B = I₃, donc A⁻¹ = B.

**3) a)** (S) s'écrit B X = Y avec X = (x ; y ; z) et Y = (40,6 ; 29,2 ; 60,2). B est inversible d'inverse A (A × B = I₃ donne B × A = I₃, B⁻¹ = A). Donc X = B⁻¹Y = A Y.

**b)** X = A Y = (4 × 40,6 + 7 × 29,2 − 6 × 60,2 ; 40,6 + 3 × 29,2 − 2 × 60,2 ; −3 × 40,6 − 6 × 29,2 + 5 × 60,2) = (162,4 + 204,4 − 361,2 ; 40,6 + 87,6 − 120,4 ; −121,8 − 175,2 + 301) = (5,6 ; 7,8 ; 4).
S = {(5,6 ; 7,8 ; 4)}.

**4) a)** Soit x, y, z les prix (en DT) d'un cahier C₁, C₂, C₃. Les achats donnent :
E₁ : 3x + y + 4z = 40,6 ; E₂ : 2x + 4y + 4z = 58,4, soit (en divisant par 2) x + 2y + 2z = 29,2 ; E₃ : 3x + 3y + 5z = 60,2. C'est le système (S).

**b)** D'après 3.b : un cahier C₁ coûte 5,6 DT, un cahier C₂ coûte 7,8 DT et un cahier C₃ coûte 4 DT.
