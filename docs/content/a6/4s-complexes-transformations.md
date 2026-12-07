# A6, Job 1: re-solve of `4s-complexes-transformations` (2026-12-07)

Unit: Bac nombres complexes (four sections), Maths isométries, déplacements, similitudes, coniques.
Index: `docs/exercises/index/4s-complexes-transformations.json` (21 exercises, none `app:`; 15 `own`, 6 `bac:`).
Files: `docs/exercises/4s/4s-complexes-transformations/{COMPLEXES,BAC_COMPLEXES,TRANSFORMATIONS,BAC_TRANSFORMATIONS,CONIQUES}.md`; bac statements in `docs/bac/`.

## Counts

| Kind | Count |
|---|---|
| WRONG | 0 |
| GAP | 8 |
| TOOL | 2 |
| STATEMENT | 2 |
| LEVEL | 0 |

## How I worked

- Each statement (for the bac exercises, the «Énoncé» of the transcription) was solved before reading the corrigé.
- Every value, set, sign and conclusion was recomputed in exact form by hand, then in floating point with `python3 -I` in the scratch folder (complex coordinates for all figures: squares, rectangle, triangles, the three bac figures).
- Orientation conventions were checked on explicit coordinates, for example the direct-triangle conventions in B8 (bac Maths 2025 contrôle) and B9 (bac Maths 2025 principale).
- Nothing differs from the corrigés on a value, sign, set or conclusion.
- For the SE, ST and SI exercises, no argument or exponential form is used where the section has not been taught it.
- Chapter order used for TOOL (from `src/content/curriculumMap.json`):
  - Maths: `nombres-complexes`, then `isometries-du-plan`, `deplacements`, `similitudes`, `coniques`.
  - SE and ST: `nombres-complexes`, then `equations-a-coefficients-complexes`.
  - SI: `nombres-complexes`.

---

## 4s-ct-cpx-1 (COMPLEXES.md, exercice 1; basic; SI, SE, ST)

Re-solved: roots 2+3i and 1−2i, BA = BC = √26, product = 26i, D = −3+4i, OD = 5, Γ: x + 5y − 4 = 0, Ω(−1;1). All agree.

GAP: Q2c, the corrigé goes from «(z_C − z_B)·conj(z_A − z_B) is a non-zero pure imaginary» to «(BA) ⊥ (BC)» with no justification.
- A teacher would want the link stated: Re(z·conj(w)) is the scalar product BC⃗·BA⃗, or the quotient (z_C−z_B)/(z_A−z_B) is pure imaginary.
- Shared with SI, which has no argument, so the argument route is not available. Only the scalar-product or quotient justification works.

## 4s-ct-cpx-2 (COMPLEXES.md, exercice 2; devoir; SI, SE, ST)

Re-solved: P(1) = 0, a = −2−4i, b = −3+6i, Δ = −8i = (2−2i)², roots 1, 2+i, 3i; ABC right at B and not isosceles (BA = √2, BC = 2√2), D = −1+2i, area 4, Γ = circle of diameter [AC], B and D ∈ Γ. All agree.

GAP: Q2a, same step as exercice 1 Q2c: «imaginaire pur non nul, donc (BA) ⊥ (BC)» is asserted, not justified (see above).

## 4s-ct-cpx-3 (COMPLEXES.md, exercice 3; basic; SE, ST, M)

Re-solved: a = 2e^{iπ/6}, b = 2e^{iπ/2}, OAB equilateral, c = 2√3 e^{iπ/3}, a⁶ = −64, n multiple of 6 (n = 0 included). All agree.

Nothing found.

## 4s-ct-cpx-4 (COMPLEXES.md, exercice 4; devoir; SE, ST, M)

Re-solved: a = 2e^{iπ/3}, b = 2e^{−iπ/6} = −i·a, OAB right isosceles at O, OACB square, c = 2√2 e^{iπ/12}, cos(π/12) = (√2+√6)/4, sin(π/12) = (√6−√2)/4, cos(7π/12) = (√2−√6)/4, sin(7π/12) = (√2+√6)/4, c⁶ = 512i, E = line (OC). All agree.

Nothing found. (The corrigé proves arg c = π/12 by geometry rather than from the algebraic form. That is the right choice, since Q3c uses the result to get cos(π/12); the algebraic route would be circular.)

## 4s-ct-cpx-5 (COMPLEXES.md, exercice 5; devoir; M)

Re-solved: |z′| = BM/AM, E₁ = line y = 1, z′ formula, E₂ = (AB) minus A, E₃ = circle of diameter [AB] minus A and B, (z′−1)(z+1) = −2i, AM·CM′ = 2, Γ′ = circle (C, 2), E′ = A, construction by reflecting the direction of [AM) about the line of angle −π/4 through C. All agree.

STATEMENT: Q4 uses the letter E for a point («le point E d'affixe −1 + i», then E′) in an exercise where E₁, E₂, E₃ are sets of points. Easy to confuse. Rename the point.

## 4s-ct-bac-se-2026p-3 (BAC_COMPLEXES.md, B1; hard; SE)

Re-solved: roots 2√3 and √3+i, A midpoint of [BC], |a| = 2 and a = 2e^{iπ/6}, D ∈ ζ, b − c = 2i(d − a), (AD) ⊥ (BC), r = 4cos(θ − π/6), d = (√2+√6)e^{iπ/4}, cos(π/12) = (√2+√6)/4, arg h = π/12. All agree.

Nothing found.

## 4s-ct-bac-se-2023p-2 (BAC_COMPLEXES.md, B2; hard; SE)

Re-solved: Δ = (3−i√3)², roots 1+i√3 and −2+2i√3, 1/a = ½e^{−iπ/3}, a² = 4e^{2iπ/3}, Re z = 1, (MN) ⊥ (OM) since (z²−z)/z = ib, Im(z²) = 2 Im z, O, P, P′ aligned, P ≠ I, P on the circle of diameter [OI]. All agree.

Nothing found.

## 4s-ct-bac-st-2025c-2 (BAC_COMPLEXES.md, B3; hard; ST)

Re-solved: z = 1 ± e^{−iθ}, A midpoint of [MN], AM = AN = 1, OMN right at O (O ≠ M, N because θ ∈ ]0, π[), OM′ = 2OM, MM′ = √3 OM, OMM′ right at M (Pythagoras), z_M = 2cos(θ/2)e^{−iθ/2}, area 2√3 cos²(θ/2), θ = 2π/3. All agree.

Nothing found.

## 4s-ct-bac-st-2023p-1 (BAC_COMPLEXES.md, B4; hard; ST)

Re-solved: [z − (1+i)]² = 6i = [√3(1+i)]², roots (1±√3)(1+i), 2i root of (E′) and the factorisation, AB = AC = AD = 2√2, arg z_B = π/4, arg z_C = 5π/4, ABDC rhombus (same midpoint 1+i, AB = AC), area 4√3. All agree.

Nothing found.

## 4s-ct-bac-si-2025p-1 (BAC_COMPLEXES.md, B5; hard; SI)

Re-solved: roots 4+i and 1+4i, J = 1+i, product = 6i, H orthocentre, area 6, CK = (6/5)√10, CH⃗ = −3+i, K = 2/5 + (11/5)i. All agree.

GAP: Q2d, «6i est un imaginaire pur non nul, donc (AH) ⊥ (BC)» is asserted with no stated criterion (same point as exercice 1 Q2c; SI has no argument, so say «Re(z·conj w) = scalar product»).

## 4s-ct-bac-m-2024p-1 (BAC_COMPLEXES.md, B6; hard; M)

Re-solved: 2/√3 is a root, other root e^{−iπ/6} (product of roots), z_M = (2/√3)e^{iθ}, M ≠ N for θ ≠ 0, z_M − z_N = (4/√3) sin(θ/2) e^{i(θ/2+π/2)}, z_M − z_Q = (1/√3)e^{i(θ+π/3)}, MNQ right at M exactly for θ = −2π/3 in ]−π, π[. All agree.

Nothing found.

## 4s-ct-iso-1 (TRANSFORMATIONS.md, exercice 1; basic; M)

Re-solved the six questions on coordinates: 1a, 2b, 3b, 4a, 5b, 6b. Exactly one answer is right in each question. All agree with the corrigé.

Nothing found.

## 4s-ct-iso-2 (TRANSFORMATIONS.md, exercice 2; devoir; M)

Re-solved: f(G) = G, the six isometries (id, R(G, ±2π/3), S_(AI), S_(BJ), S_(CK)), the three déplacements, S_(AI) and S_I for Q2, t_BC⃗ ∘ S_(AI) = S_Δ, g = glissante of axis (BC) and vector BC⃗, g∘g = t_2BC⃗. All agree.

STATEMENT: Q2, «Déterminer les isométries f telles que f(B) = C et f(C) = B».
- The question follows Q1, which is about isometries that keep {A, B, C} globally invariant.
- Read in that frame, the only answer is S_(AI). The corrigé answers {S_(AI), S_I}, and S_I does not keep the triangle invariant (it sends A to a point outside {A, B, C}).
- Both readings are defensible. Say «isométries du plan» or «parmi ces six isométries» in the statement.

TOOL: Q1d, «Lesquelles sont des déplacements ?».
- The notion déplacement belongs to the next chapter (`4s-m.deplacements`), but the exercise is tagged only `4s-m.isometries-du-plan`.
- Fix: ask «lesquelles ont un point fixe» or «lesquelles sont des rotations», or move the question.

## 4s-ct-bac-m-2019c-1 (BAC_TRANSFORMATIONS.md, B7; hard; M)

Re-solved: 1) true (the two composites are the same map), 2) true (= h(A, −2)), 3) false (f⁻¹∘S_Δ∘f = S_Δ, a symétrie orthogonale, not a glissante). All agree.

Nothing found.

## 4s-ct-dep-1 (TRANSFORMATIONS.md, exercice 3; basic; M)

Re-solved: f = R(O, π/2), f(C) = D, f(D) = A, f(I) = J, h = f∘t_AB⃗ = R(D, π/2) (h(A) = C, h(D) = D), f∘f = S_O. All agree.

Nothing found.

## 4s-ct-dep-2 (TRANSFORMATIONS.md, exercice 4; devoir; M)

Re-solved: g(B) = D, g = S_O ∘ S_(AB), S_O = S_(IJ) ∘ S_Δ, S_Δ ∘ S_(AB) = t_AD⃗, g = glissante of axis (IJ) and vector AD⃗, g∘g = t_2AD⃗, E = g(C) = symmetric of A about D, {M : g(M) = S_O(M)} = line (AB). All agree.

Nothing found.

## 4s-ct-bac-m-2025c-3 (BAC_TRANSFORMATIONS.md, B8; hard; M)

Re-solved on coordinates (A = 0, B = i, C = −1, D = 2i, E = i + e^{iπ/6}): f = rotation of angle −π/6, F = √3 on the real axis, AEF equilateral, O = (√3 + 3/2) − i√3/2 is the centre of f, g glissante of axis (IJ), g(H) = K, OH = OK. All agree.

GAP: Q3b, «(AE) et (CD) ne sont pas parallèles» is asserted without a reason.
- It is the step that rules out g being a symétrie orthogonale.
- A one-line reason: (AE) makes an angle π/3 with (AC) (from 2a), while tan(ACD) = AD/AC = 2.

GAP: Q2a, «(AE) fait un angle de π/3 avec (AC): l'angle EAF mesure π/3».
- Two lines make both π/3 and 2π/3. The corrigé does not say on which half-line F lies.
- It follows from FA = FE, which makes the base angle at A acute, but that is not written.

## 4s-ct-sim-1 (TRANSFORMATIONS.md, exercice 5; basic; M)

Re-solved: ratio 1/2, angle −π/2, HA/HB = 1/2 and (HB⃗, HA⃗) = −π/2, H centre, S((AB)) = (AC), S((BC)) = (AH), S∘S = h(H, −1/4), HC⃗ = −¼ HB⃗, z′ = −(i/2)z + i, centre (2+4i)/5. All agree.

Nothing found. (The orientation argument in Q2a is the delicate step of this basic exercise, but it is correct.)

## 4s-ct-sim-2 (TRANSFORMATIONS.md, exercice 6; devoir; M, tagged also `4s-m.nombres-complexes`)

Re-solved: ratio √2/2, angle π/4, f(C) = D, g(A) = C, g(B) = O, g(C) = D, g∘g = h(Ω, 1/2), Ω = symmetric of A about D = 2i, f(z) = ((1+i)/2)z, S_(BD): z′ = −i z̄ + 1 + i, g(z) = −((1+i)/2) z̄ + 1 + i, g(2i) = 2i. All agree.

TOOL: the exercise is also listed under `4s-m.nombres-complexes`, but Q2 and Q3 need indirect similitudes (centre, axis, g∘g homothety). In the Maths order those come three chapters after complex numbers.
- Only Q4 (complex writing) fits the complex-numbers slot.
- Keep the exercise under `4s-m.similitudes` only, or tag it «after similitudes».

GAP: Q3a, «g∘g est une similitude directe de rapport 1/2 et d'angle nul (la composée de deux similitudes indirectes de même centre Ω)».
- «angle nul» and the positive ratio are asserted.
- A short proof: g = h(Ω,k)∘S_Δ with Ω ∈ Δ, so g∘g = h(Ω,k²) (h commutes with S_Δ). Or, in complex form, g(g(z)) = |a|²z + …

GAP: Q3c asks to «montrer» that the axis is the bisector of (ΩA⃗, ΩC⃗), but the corrigé only recalls the general property «l'axe est la bissectrice intérieure de (ΩM⃗, Ωg(M)⃗)» and applies it. The property is the statement itself.
- Either prove it: g(M) = Ω + k·(reflection of ΩM⃗ in Δ), hence Δ bisects the angle.
- Or word the question as an application (construct the axis).

## 4s-ct-bac-m-2025p-1 (BAC_TRANSFORMATIONS.md, B9; hard; M)

Re-solved on coordinates (A = 0, D = 2i, B = √3 + i): f(z) = i√3 z + 2√3, f(O) = O, ratio √3, angle π/2, f∘f = h(O, −3), F = symmetric of D about B, g ratio √3, g(D) = A, g(A) = F, Ω = symmetric of B about D, (OI) and (AI) bisectors, I = incentre of AOΩ, axis (ΩI), g(I) = J = f(I), O, I, A, J on the circle of diameter [IJ]. All agree.

GAP: Q5b ends on «(OI⃗, OJ⃗) ≡ π/2» and «(AI) ⊥ (AJ)» without stating the conclusion: O and A both see [IJ] at a right angle, so O, I, A, J lie on the circle of diameter [IJ] (O, A distinct from I, J).

## 4s-ct-con-1 (CONIQUES.md, exercice 1; devoir; M)

Re-solved: P has F(1;0), D: x = −1, vertex O; A(4;4) ∈ P, AF = 5 = d(A, D); T: x − 2y + 4 = 0; N: 2x + y − 12 = 0; K(−4;0), L(6;0), F midpoint, FK = FA = FL = 5; area 32/3 cm². E: centre (1;0), (x−1)²/4 + y² = 1, a = 2, b = 1, c = √3, e = √3/2, directrices x = 1 ± 4√3/3, B(2; √3/2) ∈ E, tangent x + 2√3 y − 5 = 0. All agree.

Nothing found.

---

## Remarks (not counted)

- All 21 values and conclusions agree with the corrigés. The only real defects are missing justifications and two tagging or wording issues.
- The SI-shared exercises (cpx-1, cpx-2, B5) rely on «z·conj(w) pure imaginary ⇒ perpendicular». A single sentence added once in the three corrigés removes the three GAP lines above.
- B3 (ST 2025 contrôle) is labelled hard like every bac exercise here, and is the easiest bac of the unit. Left as it is (convention: bac = hard).
