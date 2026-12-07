# A6 Job 1: unit `4s-espace-arithmetique` (Bac space geometry, arithmetic, linear systems)

Re-solved on 2026-12-07 from the statements only, then compared with the corrigés. Index: `docs/exercises/index/4s-espace-arithmetique.json`; files in `docs/exercises/4s/4s-espace-arithmetique/`.

## Counts

| Kind | Count |
|---|---|
| WRONG | 0 |
| GAP | 2 |
| TOOL | 2 |
| STATEMENT | 4 |
| LEVEL | 3 |

19 exercises re-solved (10 `own`, 9 `bac:`; there are no `app:` entries). 10 of the 19 have nothing found; the other 9 have only small findings (no wrong value anywhere).

## How it was checked

- Every statement was solved by hand, then every value was recomputed in exact fractions or by exhaustive search in Python (scratch folder, not in the project):
  - space: planes, normals, distances, volumes, sphere equations, circle centres and radii, contact points, the parameter family, the two homotheties;
  - arithmetic: remainders and cycles, `PGCD ∈ {1, d}`, all solutions of the Diophantine equations (brute force over a large box), systems of congruences, Fermat steps;
  - matrices: determinants, products, inverses, the relation M² − 5M + 6I₃ = O, M³, the parabola, the price system.
- Every number in the 19 corrigés agrees with the recomputation. The bac statements in `docs/bac/` also solve to neat values (H is the projection of I, A × B = I₃, λ₀ = −3, 2339 prime, …), which is what you expect when the transcription is right. This does not replace the Job 2 reading against the PDFs.
- The bac Maths 2019 corrigé (B1) is right on the two homothéties: ratio 2 has centre (0, 0, 7), ratio −2 has centre (0, 0, 1/3). The note that the official correction swaps them is confirmed by recomputing (centre m with m + k(2 − m) = −3).

---

## 4s-ea-espace-1 (own, basic)

STATEMENT: Q3.b (the contact point) is the last sentence of Q2.c («A est le projeté orthogonal de D sur P»), so the answer is already on the screen; the student only has to know «point de contact = projeté du centre». Either keep it as a one-line link on purpose, or fold it into Q3.a («… et préciser le point de contact») so it is not a separate question.

STATEMENT: the numbers mirror the bac exercise B4 (`4s-ea-bac-se-2024p-4`): normal vector of norm 3, area 3/2, d = 3, volume 3/2, radius 3, contact point = the projection of the fourth point on the plane. A student who does this exercise then meets the same results at the start of B4 (Q1 to Q3). Changing the points of one of the two would keep both useful.

Everything else: nothing found. (Recomputed: AB·AC = −1, cos = −√10/10, AB∧AC = (1, 2, 2), area 3/2, plane x + 2y + 2z − 3 = 0, d(D, P) = 3, AD = (1, 2, 2), V = 3/2, sphere x² + y² + z² − 4x − 4y − 6z + 8 = 0, contact A(1, 0, 1).)

TOOL (unsure, check the textbook order of the Sc. exp chapters): the slot for Sc. exp is only `4s-se.produit-scalaire-vectoriel-espace`, but Q1.d (equation of a plane), Q2.b (distance to a plane) and Q3 (equation of a sphere, tangent sphere) are the content of the next chapter, whose title is «Équations de droites, de plans et de sphères» (`4s-se.droites-plans-spheres`). If the textbook really puts those after the cross product, the exercise would fit the second slot (or both) better.

## 4s-ea-espace-2 (own, basic)

LEVEL: «basic» is heavy next to ESPACE-3 «devoir». ESPACE-2 has 11 sub-questions over four topics (line, line–plane position, perpendicular planes and their intersection line, sphere and circle of section). ESPACE-3 has 9 and its only extra is the parameter question 4. Low confidence; if the app orders exercises by level, ESPACE-2 and ESPACE-3 could be swapped or both called «devoir».

Everything else: nothing found. (Recomputed: Δ: x = 1 + t, y = −2 + t, z = 2t; B ∈ Δ with t = 2; I(0, −3, −2); u·n′ = 0 and A ∉ P′; d(A, P′) = √3; n·n′ = 0; D ⊂ P ∩ P′; S: centre A, radius 3; AB² = 24 > 9; circle radius √6, centre K(0, −3, 1).)

## 4s-ea-espace-3 (own, devoir)

nothing found. (Recomputed: radius 3, S: x² + y² + z² − 2x + 2y − 4z − 3 = 0, tangent plane 2x + 2y + z − 11 = 0, d(Ω, P) = 1, circle radius 2√2, centre H(5/3, −2/3, 4/3), OA∧OB = (−2, −1, 2), area 3/2, V = 1/2, tangent for m = 12 and m = −6, contact points (−1, −2, 4) and (3, 0, 0).)

## 4s-ea-arith-1 (own, basic)

nothing found. (Recomputed: cycle 1, 2, 4 of 2ⁿ mod 7; 2²⁰²⁶ ≡ 2; both divisibilities by 7 for n up to 60; squares mod 5 = 0, 1, 4, 4, 1; x² − 5y = 3 has no integer solution.)

## 4s-ea-arith-2 (own, devoir)

nothing found. (Recomputed: PGCD(n + 4, 2n + 3) ∈ {1, 5} and = 5 exactly when n ≡ 1 [5] for n < 5000; PGCD(2030, 4055) = 5; cycle 1, 3, 4, 2 of 3ⁿ mod 5; 3²⁰²⁶ ≡ 4; 3⁴ⁿ⁺² + 1 divisible by 10; n ≤ 40 gives 6 and 26.)

## 4s-ea-arith-3 (own, basic)

STATEMENT: Q1.a asks for u and v with 17u − 12v = 1, but nothing uses them. Q1.b hands over (3, 4) and Q1.c starts from it (the corrigé never mentions u = 5, v = 7). A student who does Q1.a meets (3, 4) as if it came from nowhere. Either drop «trouver u et v» from Q1.a, or let Q1.b read «en déduire une solution particulière de (E)» (it is (15, 21), obtained as 3 × (5, 7)).

Everything else: nothing found. (Recomputed by brute force: solutions (3 + 12k, 4 + 17k); with 0 < x < 50: (3, 4), (15, 21), (27, 38), (39, 55); PGCD(x, y) = 3 exactly when k ≡ 1 [3], else 1.)

## 4s-ea-arith-4 (own, devoir)

nothing found. (Recomputed: solutions (4 + 8k, 5 + 11k); PGCD(x, y) = 4 exactly when k ≡ 1 [4]; N ≡ 47 [88]; 311 is the only value in [250, 350].)

## 4s-ea-arith-5 (own, devoir; Maths only)

GAP: Q4, the mod 3 step. The corrigé says «n³ ≡ n [3] (Fermat)», but Q1.a only gives a^(p−1) ≡ 1 for p not dividing a. The form n³ ≡ n [3] holds for every n (also multiples of 3), and the chain n¹¹ = (n³)³ × n² ≡ n³ × n² = n⁵ … ≡ n³ ≡ n is long. A teacher would ask for the two cases (3 | n, or 3 ∤ n and n² ≡ 1 [3]), or for the same argument as Q1.c. Simpler: n¹¹ − n = n(n¹⁰ − 1) with n¹⁰ = (n²)⁵ ≡ 1 [3] when 3 ∤ n.

Everything else: nothing found. (Recomputed: 2²⁰²⁶ ≡ 9 [11]; 11 | n¹¹ − n and 66 | n¹¹ − n for n from −50 to 499; 8 is the inverse of 7 mod 11; 7x ≡ 5 gives x ≡ 7 [11]; the only cube ≡ 5 mod 11 is 3; 5⁷ ≡ 3.)

## 4s-ea-matrices-1 (own, basic; Info)

nothing found. (Recomputed: N⁻¹ = (2 −1; −5 3), solution (1, 1); det(M) = 18; M² = (−6 5 5; −15 14 5; −15 5 14); M² − 5M + 6I₃ = O; M⁻¹ = ⅙(5I₃ − M) checked by the product; M³ = 19M − 30I₃; solution (1, 2, −1).)

## 4s-ea-matrices-2 (own, devoir; Info)

STATEMENT: Q3 says «on a représenté la courbe 𝒞 … On lit sur le graphique que 𝒞 passe par E(1, 2), F(2, 3) et G(3, 6)», but the exercise has no figure (the points are given in the sentence, so it is solvable). When this is built, either draw a curve and a grid through exactly these points, or reword to «𝒞 passe par les points …».

Everything else: nothing found. (Recomputed: det(A_α) = 7 − α for α from −5 to 14; A × B = 2I₃, A⁻¹ = ½B; (a, b, c) = (1, −2, 3); f(4) = 11.)

## 4s-ea-bac-m-2019p-2 (bac Maths 2019 principale ex. 2, hard)

GAP: Q3.c. The corrigé writes «Le centre M(0, 0, m)» without saying why the centre is on the z-axis. It should say that h(Ω) = Ω₀ forces M, Ω and Ω₀ to be aligned, so M lies on the line (ΩΩ₀), which is the z-axis. Without this step the two centres look assumed.

Everything else: nothing found. (Recomputed: sphere centre (0, 0, 2), radius √5; circle radius 2, centre I(0, 0, 1); λ₀ = −3, radius of S_λ₀ = 2√5; the two homotheties are ratio 2 with centre (0, 0, 7) and ratio −2 with centre (0, 0, 1/3). The remark about the official correction is right.)

## 4s-ea-bac-m-2023c-4 (bac Maths 2023 contrôle ex. 4, hard)

LEVEL: the label «hard» follows the plan's «bac exercise = hard» rule, but the transcription itself rates this exercise «facile à moyen»: a table of squares, then three guided steps (3.a, 3.b give the whole route to 3.c). It is closer to a devoir than to ARITH-5 (devoir), which asks more of the student. No change needed unless the level drives the order of play.

Everything else: nothing found. (Recomputed by exhaustive search mod 7: squares 0, 1, 4, 2, 2, 4, 1; no solution when n ≡ −1; x ≡ −(n + 1)³ otherwise, which is 6 for n + 1 ≡ 1, 2, 4 and 1 for n + 1 ≡ 3, 5, 6; n = 2023 gives x ≡ 6 [7].)

## 4s-ea-bac-m-2024p-4 (bac Maths 2024 principale ex. 4, hard)

nothing found. (Recomputed: (26, 2) and the solutions (26 + 53k, 2 + 5k); x² − x mod 5 = 0, 0, 2, 1, 2; (x − 27)² ≡ x² − x − 13 [53] for x up to 200; solutions of (S) and of x² − x − 66 ≡ 0 [265] are both x ≡ 133 [265], by exhaustive search.)

## 4s-ea-bac-se-2024p-4 (bac Sc. exp 2024 principale ex. 4, hard)

TOOL: Q4.a. The corrigé computes the radius of ζ as d(H, (AC)) = ‖AH∧AC‖ / ‖AC‖. This distance «point–droite par le produit vectoriel» is not in the tool list of the chapter (`ESPACE.md`, «Outils autorisés», which BAC_ESPACE_ARITHMETIQUE.md says it follows), and the Sc. exp reading notes find it only once in 33 devoirs and in this bac paper. Give the route that uses only what the list holds: K the projection of H on (AC), AK = AH·AC / AC = 6/3 = 2, then r² = HK² = AH² − AK² = 5 − 4 = 1 (both ζ and (AC) lie in P, so the radius is d(H, (AC))). Or add the formula to the tool list.

Everything else: nothing found. (Recomputed: AB∧AC = (2, −1, −2), plane 2x − y − 2z + 3 = 0, I ∉ P, V = 3/2, sphere (x − 1)² + y² + (z + 2)² = 9, H ∈ P with IH = −n, line x = 1 − 2t, y = t, z = −2 + 2t, r = 1, d(M, P) = 3 gives t = 0 (I) or t = 2, M(−3, 2, 2), circle radius √(10 − 9) = 1 centred at H for both spheres.)

## 4s-ea-bac-se-2025p-2 (bac Sc. exp 2025 principale ex. 2, hard)

nothing found. (Recomputed: AB∧AC = (−6, −12, 12) = −6(1, 2, −2), P: x + 2y − 2z + 3 = 0, D ∉ P (value 18), Q: x + 2y − 2z − 15 = 0, S centre (2, 3, 1) radius 3, tangent at A and D, AJ = ((1 + t)/2) AD, d(J, P) = 3t + 3, d(J, Q) = 3t − 3, r² = 36t checked for several t.)

## 4s-ea-bac-st-2022p-1 (bac Sc. techniques 2022 principale ex. 1, hard)

nothing found. (Recomputed: AB∧AC = (−2, −2, −2) = −2N, P: x + y + z + 3 = 0, HE = 2N, V = 2, S centre E radius √14, circle radius √2 centred at H, A and B on it, Q ∋ A, B, E, the two circles meet exactly in A and B.)

## 4s-ea-bac-st-2026p-2 (bac Sc. techniques 2026 principale ex. 2, hard)

nothing found. (Recomputed: radius 3, S: x² + y² + z² − 6x + 2y − 2z + 2 = 0, B ∈ S, tangent plane x − 2y + 2z + 2 = 0, S′ centre C radius 2, d(C, P) = 2, H(−2/3, 1/3, −1/3) is the contact point, S − S′ gives 3x − 2 = 0, Ω(2/3, −1, 1), circle radius (4/3)√2.)

## 4s-ea-bac-si-2025p-2 (bac Info 2025 principale ex. 2, hard)

LEVEL: the label «hard» follows the plan's «bac exercise = hard» rule, but every step is given by the statement (2.a to 2.c hand over 141x ≡ 1, the multiplier 49 and 6909 ≡ 1; Q1 gives the whole argument). It is easier than ARITH-4 (devoir). No change needed unless the level drives the order of play.

Everything else: nothing found. (Recomputed: 2339 is prime (no divisor up to 48); 2025 ≡ 141 [314]; 141 × 49 = 6909 = 22 × 314 + 1; the solutions of 2025x − 314y = 1 are exactly (49 + 314k, 316 + 2025k), by exhaustive search.)

## 4s-ea-bac-si-2025p-3 (bac Info 2025 principale ex. 3, hard)

nothing found. (Recomputed: det(A) = 1, A × B = B × A = I₃, solution (5,6 ; 7,8 ; 4), and the three purchases give 40,6 ; 58,4 ; 60,2.)
