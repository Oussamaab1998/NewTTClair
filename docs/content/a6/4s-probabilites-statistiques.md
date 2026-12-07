# A6, Job 1: unit `4s-probabilites-statistiques` (re-solve)

Index: `docs/exercises/index/4s-probabilites-statistiques.json` (18 entries). Checked: 11 (6 `own`, 5 `bac:`). Skipped as `app:` (7): bac2022c-ex2, bac2023c-ex2, bac2024c-ex3, bac2025c-ex1, bac2026c-ex2, bac2022p-sc-ex2, bac2022c-sc-ex2.

Method: each statement was solved again from its own data (exact fractions, or floats for r, ln and exp, in `python3 -I` scripts in the scratch folder), tree and urn questions by exhaustive counting. The result was then compared with the corrigé. For the five bac exercises the statement read is the transcription in `docs/bac/<section>/`. The order of the chapters in each section was taken from `src/content/curriculumMap.json` (see «Tools» at the end).

## Counts

| Kind | Count |
|---|---|
| WRONG | 0 |
| GAP | 7 |
| TOOL | 0 |
| STATEMENT | 3 |
| LEVEL | 0 |

Every number, sign, set and conclusion of the 11 corrigés was reproduced. The findings are about justifications and about answers that depend on how a value is rounded.

---

## 4s-ps-proba-1 (basic)

nothing found

(p(D) = 23/500, p(B/D) = 9/23 ≈ 0,391, A and D not independent, p(A/D̄) = 112/159 ≈ 0,704: all reproduced.)

## 4s-ps-proba-2 (devoir)

GAP: Q2. The corrigé writes p(E ∩ R) = 1/10 without computing it. A teacher expects «p(E ∩ R) = p(E) × p(R/E) = 1/3 × 3/10 = 1/10» (the term 3/30 of Q1 c is the same number, but is not named).

(p(R/E) = 3/10, p(R/Ē) = 1/10, p(R) = 1/6, p(E/R) = 3/5, p(M/E) = p(M/Ē) = 2/5, p(M) = 2/5, E and M independent, Q3 c true, p₁₂ ≈ 0,888 < 0,9 ≤ p₁₃ ≈ 0,907, so n = 13: all reproduced. ln is taught before this chapter in the four sections: M ch. 7 before ch. 18, SE ch. 8 before 15, ST ch. 6 before 14, SI ch. 6 before 13.)

## 4s-ps-va-1 (basic)

nothing found

(Values −3, 2, 7 with probabilities 6/15, 8/15, 1/15; E = 1/3; V = 80/9; σ ≈ 2,981; F; the uniform questions 1/3, 1/3, 2/3: all reproduced.)

Note (not counted): this basic exercise is tagged `4s-se.variables-aleatoires`, and the SE reading notes say the uniform law and the cumulative function are asked 0 times in 33 SE devoirs and 0 times in 10 SE bac papers. It has both (Q5 and Q6), while the A4 brief says at most one such question in a basic exercise. Q5 and Q6 are fine for M and ST. This is the owner's call, not an error.

## 4s-ps-va-2 (devoir)

STATEMENT: Part B Q4 («à un mois près»). The answer depends on whether the rounded λ of Q1 is used. With the exact λ = −(1/2) ln 0,8, t = 6,2126 years = 74,55 months, so 75 months (6 years and 3 months), which is what the corrigé gives. With the rounded λ ≈ 0,112 asked in Q1, t = 6,189 years = 74,27 months, so 74 months. Both are correct work. Either the statement should say «avec la valeur exacte de λ», or the corrigé should say it uses the exact value and accept 74 or 75.

GAP: Part B Q3. The corrigé writes p(D > 5 / D > 3) = p(D > 5) / p(D > 3) without saying that p((D > 5) ∩ (D > 3)) = p(D > 5), because D > 5 implies D > 3. Teachers ask for this line.

(Part A: 0,599, 0,401, 0,075, E = 0,5, V = 0,475, n = 59. Part B: λ ≈ 0,112, 0,36, 0,8, 0,512. All reproduced. Binomial law and exponential law are in the programme of the four sections, and integrals, ln and exp are taught before this chapter in each of them.)

Note (not counted): this devoir has 9 numbered questions in two parts, and Part B is a whole block on the exponential law. The SE reading notes count the exponential law in 3 of 33 SE devoirs and 0 of 10 SE bac papers, while ST (bac 2026 contrôle) and M ask it more. Still within the programme, so no finding.

## 4s-ps-stat-1 (basic)

nothing found

(x̄ = 3,5, ȳ = 58/3, r = 0,99746 ≈ 0,997, a = 106/35 ≈ 3,03, b = 131/15 ≈ 8,73, 32,97 for 2026, rank 11 so 2029, Mayer line y = 28x/9 + 76/9, G on (G₁G₂), 33,33: all reproduced.)

## 4s-ps-stat-2 (devoir)

STATEMENT: Part B Q1 («arrondi à 10⁻⁴»). From the given table of z (rounded to 10⁻²) r = 0,99995 → 0,9999, which is what the corrigé gives. A student who computes ln y on the calculator gets r = 0,999956, which rounds to 1,0000. The statement should say «à partir du tableau», or the corrigé should mention the second route (and a correlation coefficient of 1,0000 would look odd on a copy).

(Part A: r = 0,959, y = 3,23x + 0,53, 23,14 for 2026. Part B: z = 0,41x + 0,88, k = e^0,88 = 2,41, 42,5 for 2026 with the model given in Q3, first rank above 60 is 8 (2027), the increases 1,3; 1,8; 2,8; 4,3; 6,5. All reproduced. The values of z in the table are the correct roundings of ln y.)

---

## 4s-ps-bac-se-2026c-1 (hard; bac Sc. exp 2026 contrôle ex. 1)

GAP: I.1 b. The corrigé gives 15,2 only. That is right with Δ: P = −5,5X + 92,2 as written on the copy (what the statement asks, since it fixes the rounding to 10⁻¹). With the unrounded coefficients the estimate is 15,1. State which line is used, as I.2 a does for 16,8 or 16,7.

GAP: I.2 b. «Selon ce modèle, aucune lumière ne traverse le liquide (0 %)» is not what the model says: for X = 17 it gives −1,3 and for X = 18 it gives −6,8, which are negative and impossible. The correct reading is «le modèle donne un pourcentage négatif, donc il n'est plus valable ; en réalité, il reste peu de lumière». The sentence «0 %» should be removed or presented as an interpretation outside the model.

(I.1 a: a = −5,5, b = 92,2; I.2 a: (16,8 ; 0) with rounded coefficients, 16,7 with exact ones; II.1: r = −0,99962 ≈ −0,9996; II.2: β = e^4,61 = 100,48 ≈ 100; II.3: 100 e^−2 = 13,5 (with β = 100,48 one would get 13,6, so «β arrondi à l'unité» matters and the corrigé uses it). All reproduced. The given line Y = −0,1X + 4,61 fits the table: a = −0,1013, b = 4,6148.)

## 4s-ps-bac-st-2025c-1 (hard; bac Sc. techniques 2025 contrôle ex. 1)

GAP: Q3. The corrigé gives 6,14 h, from the line T = −0,44V + 13,62 of Q2 (coefficients rounded). With the exact coefficients (−153/350, 2861/210) the estimate is 6,19 h. Both are legitimate, since the statement fixes the rounding in Q2 only. The corrigé should say that it uses the rounded line and that 6,19 is accepted, or the app's answer check should accept both.

(Q1 b: r = −0,9949; Q2: −0,44 and 13,62; Q4: 3/5, 2/5, 1/2: all reproduced. The uniform law is taught before the statistics chapter in ST, ch. 15 before ch. 16.)

## 4s-ps-bac-si-2026c-3 (hard; bac Sc. info 2026 contrôle ex. 3)

GAP: Q4 a and b. In the table data ȳ = 4,11625 and the unrounded slope gives b = 0,515 exactly, a tie that is rounded up to 0,52. A student who uses the rounded slope 1,03 finds b = 4,11625 − 1,03 × 3,5 = 0,51125 ≈ 0,51, then N = e^0,51 × e^(1,03t) = 1,67 e^(1,03t), which does not match the «1,68» the statement asks to reach. The corrigé writes «b = ȳ − a t̄ = 0,515 ≈ 0,52» without saying that the unrounded slope is used. It should say so, since Q4 b is a «montrer que». The same remark holds for Q5: 6366 comes from the rounded model 1,68 e^(1,03t) (the unrounded fit gives about 6284), and the statement says «à l'aide de cet ajustement».

(Q1: r = 0,7336 ≈ 0,73; Q2: |r| < √3/2; Q3: R = 0,99827 ≈ 0,998; Q4: a = 1,0289 ≈ 1,03, e^0,52 = 1,682 ≈ 1,68; Q5: 1,68 e^8,24 = 6366,4. Reproduced. The table of y is the correct rounding of ln N. In SI, statistics (ch. 12) comes before probabilities, and this exercise uses only ln and exp, taught in ch. 6 and 7.)

## 4s-ps-bac-st-2023c-3 (hard; bac Sc. techniques 2023 contrôle ex. 3)

nothing found

(P(A) = 1/4, P(B/A) = 2/5, P(B/Ā) = 13/25, P(B) = 49/100, P(A/B̄) = 5/17: all reproduced by exhaustive counting.)

## 4s-ps-bac-st-2026c-3 (hard; bac Sc. techniques 2026 contrôle ex. 3)

STATEMENT: Q2 (official wording, copied faithfully). «À quel instant t la probabilité qu'un téléviseur tombe en panne pour la première fois est égale à 0,5» does not say «avant l'instant t». The corrigé reads it as p(X ≤ t) = 0,5, the only sensible reading. Since the median is the same for p(X ≤ t) and p(X ≥ t), the value is unaffected (t = ln 2 / 0,15 = 4,621 years = 55,45 months, so 55 months = 4 years 7 months, reproduced), but our own rewording in the app should add «avant t».

GAP: Q3. The corrigé goes from p(X ≥ 6 / X ≥ 3) to p(X ≥ 6) / p(X ≥ 3) without the line «(X ≥ 6) ∩ (X ≥ 3) = (X ≥ 6)». Same remark as 4s-ps-va-2 Part B Q3.

(Q1: e^−0,45 = 0,638; Q3: 0,638; Q4: 1 − (1 − e^−0,45)⁵ = 0,99375 ≈ 0,994, the same value with p rounded to 0,638. Reproduced.)

---

## Tools and tags

Chapter order checked in `src/content/curriculumMap.json`: M probabilités (ch. 18) and statistiques (19) come after ln and exp (7, 8); SE: ln 8, exp 9, then probabilités 15, variables aléatoires 16, statistiques 17; ST: ln 6, exp 7, then 14, 15, 16; SI: ln 6, exp 7, integrals 8, then statistiques 12 (before probabilités 13 and variables aléatoires 14). No exercise uses a notion that a section tagged for it has not yet been taught, and no exercise uses a notion outside a section's programme (the programme text of B13, B14 and B15 is the same in the four sections, `docs/content/SHARING.md`). Tags in the index match the headers of the four Markdown files.
