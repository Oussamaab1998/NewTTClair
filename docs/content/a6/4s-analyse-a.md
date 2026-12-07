# A6 Job 1: re-solve of unit `4s-analyse-a`

Index: `docs/exercises/index/4s-analyse-a.json` (29 entries). Reviewed 2026-12-07. Nothing was edited except this file.

## Counts

| Kind | Count |
|---|---|
| WRONG | 0 |
| GAP | 4 |
| TOOL | 11 (3 on the rational-power notation, 8 on the bac exercises) |
| STATEMENT | 4 |
| LEVEL | 1 (low confidence) |

- Re-solved: 25 exercises (17 `own`, 8 `bac:`).
- Skipped as the brief says (`source: app:…`): `4s-aa-bac-m-2022p4`, `4s-aa-bac-m-2023c3`, `4s-aa-bac-m-2025c2`, `4s-aa-bac-m-2026p4`.
- No WRONG: every answer, sign, set and conclusion of the 25 corrigés agrees with my own solution. I rechecked in Python (scratch folder, `python3 -I`), beyond the check scripts:
  - the solution counts for f(x) = m in lim-1, lim-2 and etu-1;
  - the α brackets of lim-2, lim-3, etu-2, SE1 to SE3 and SI1;
  - the areas of SE2, SE3, ST1, ST2 and SI2 by Simpson;
  - the continued-fraction values of der-2 and the numbers of ed-3.

## How I worked, and what I had seen first

- I solved from the statements, then compared with the corrigé.
- Two things were seen out of order, so those solutions are less independent:
  - **lim-1:** the first screen I opened also showed the start of its corrigé (up to Q3).
  - **SE2, SE3 and SE4 (bac):** I printed the whole corrigé tail of `BAC_SE.md` before reading these three statements. I still solved all three from the statements, and recomputed the values.
- For the TOOL findings I used the official programme PDF (the one cited in SHARING.md), 4ème pages 45, 47, 53, 55, 59, 61, 65 and 67.
- The 8 bac transcriptions were already marked «Relu contre le PDF le 2026-12-07» when I read them (only SI 2025 had one correction, in the figure description). I solved the current text.

## The three findings that matter most

1. **All 8 bac exercises use chapters that come after the chapter they are tagged for (TOOL).**
   - The index tags each with 1 to 3 early slots (`derivabilite`, `fonctions-reciproques`, `primitives`, `continuite`, …).
   - Every one needs ln or exp, and most also need integrals or sequences, which the programme teaches later.
   - This breaks the SHARING rule «an exercise uses only notions every section in its share has already been taught».
   - Decision needed: re-tag each with the last chapter it needs, or accept that the bac-style exercise of a chapter is a «mixed» one.
2. **Rational-power notation (x²−4)^(3/2), (1+x²)^(−1/2), … in the statement or corrigé of der-1, der-3 and etu-2 (TOOL).**
   - The function x ↦ x^r is defined in the M and SE programmes only inside the ln/exp chapters, after derivability.
   - The ST and SI programmes list no x ↦ x^r at all, only a^x. The papers read in A3 never used it in ST.
   - It is easy to avoid: write (x²−4)√(x²−4) instead of (x²−4)^(3/2).
3. **«The curve is below/above its tangents because f″ < 0/> 0» is used with no justification (GAP: der-1 Q5b, etu-2 Q3b).**
   - The 2006 programme lists only «dérivée seconde, point d'inflexion» in 4ème, with no convexity.
   - Fix: study the sign of f(x) − T(x), or note that φ(x) = f(x) − T(x) has φ′ = f′(x) − f′(a), whose sign follows from the monotony of f′.

No WRONG at all, so the unit is mathematically safe. The findings are about ordering, notation and a few missing lines.

---

## 4s-aa-lim-1 (basic)

- GAP Q1b: «lim f(x)/x = 1 (le coefficient directeur de Δ)» is stated, not shown. One line is missing: f(x)/x = (x−1)/x + [f(x) − (x−1)]/x → 1 + 0.
- STATEMENT annex: the line «(Pour l'auteur, non donné à l'élève : 𝒞_f est la courbe de f(x) = x − 1 + 1/(x − 1))» sits inside the statement block. If the app shows the whole block, it gives the formula away and the exercise stops being graph reading (Q1, Q2, Q3). It must be stripped before display.

## 4s-aa-lim-2 (devoir)

nothing found

## 4s-aa-lim-3 (devoir, M and SE)

- STATEMENT Q5: «Déterminer f([0, 5]). En déduire que pour tout x ∈ [0, 5], 0 ≤ √(x + 4) − 2 ≤ 1.» The second sentence only restates the first, because f(x) = √(x + 4) − 2 on [0, 5]. The «En déduire» adds nothing. Reword it or ask for a real consequence.

## 4s-aa-der-1 (basic)

- TOOL Q5a (and the corrigé of Q2a and Q5a): f″(x) = −4/(x² − 4)^(3/2) and f′(x) = x(x² − 4)^(−1/2). The exercise is tagged ST and SI, and x^r is not a function of their programme. See finding 2. Write −4/((x² − 4)√(x² − 4)).
- GAP Q5b: «𝒞_f est au-dessous de chacune de ses tangentes (f′ strictement décroissante)». See finding 3. The question itself, «Préciser la position de 𝒞_f par rapport à T», is fine for a student who knows the rule. The corrigé should give the one-line justification.

## 4s-aa-der-2 (devoir)

nothing found

## 4s-aa-der-3 (devoir, M, SE and ST)

- TOOL Q1b, Q2a, Q3a: f′(x) = 1/(1 + x²)^(3/2), f″(x) = −3x/(1 + x²)^(5/2), and (1 + tan²x)^(−1/2) in the corrigé. The exercise is tagged ST, and x^r is not in the ST programme. See finding 2. Write f′(x) = 1/((1 + x²)√(1 + x²)), and in 3a use g′ = (1 + tan²x)/((1 + tan²x)√(1 + tan²x)) = 1/√(1 + tan²x) = |cos x|.

## 4s-aa-rec-1 (basic)

nothing found

## 4s-aa-rec-2 (devoir)

nothing found

## 4s-aa-rec-3 (devoir, M and SE)

- STATEMENT Q2: «On note k sa fonction réciproque (en Maths on la note aussi tan⁻¹).» This is a remark about a section, inside a statement shared by M and SE, so an SE student reads «en Maths». Say «on la note aussi tan⁻¹» or drop it. A3 saw tan⁻¹ asked in M. It is not known whether SE writes it the same way.
- GAP Q3b: «k est strictement croissante et k([0, +∞[) = [0, π/2[ ; quand x → +∞, k(x) → π/2». The limit at the open end needs one more line. Either k is increasing and bounded, so it has a limit ℓ ≤ π/2, and ℓ < π/2 would contradict h(x) → +∞ as x → (π/2)⁻. Or use the theorem «limite d'une fonction monotone». A teacher would ask for it.

## 4s-aa-etu-1 (basic)

nothing found

## 4s-aa-etu-2 (devoir)

- TOOL Q3b: the statement says «on admet que f″(x) = 1/((x + 1)² + 1)^(3/2)». The exercise is tagged SE, ST and SI, and x^r is not in the ST and SI programmes. See finding 2. Write f″(x) = 1/(((x + 1)² + 1)√((x + 1)² + 1)).
- GAP Q3b: «f″ > 0 donc 𝒞_f est au-dessus de chacune de ses tangentes». See finding 3.

## 4s-aa-pri-1 (basic)

nothing found

## 4s-aa-pri-2 (devoir)

nothing found

## 4s-aa-pri-3 (devoir, M, SE and ST)

nothing found

## 4s-aa-ed-1 (basic)

nothing found

## 4s-aa-ed-2 (devoir)

nothing found

## 4s-aa-ed-3 (hard, M)

- LEVEL (low confidence): `hard`, but every step is a direct application:
  - solve y′ = −ky;
  - solve y′ = −ky + 3;
  - one inequation with ln;
  - one limit;
  - one linear integral.

  It looks like `devoir`, like ed-2, which has the proof that φ − g solves E₀. If «hard» means «bac-style long problem», keep it.
- STATEMENT (file header only, not seen by the student): the header says the integrals are used in «question 3c». The statement has only B3 a) and b).

## 4s-aa-bac-m-2022p4, 4s-aa-bac-m-2023c3, 4s-aa-bac-m-2025c2, 4s-aa-bac-m-2026p4

skipped (`source: app:…`)

## 4s-aa-bac-se-2022p4 (hard)

- TOOL: tagged only `4s-se.derivabilite`. The exercise needs ln and exp throughout, the integral of ln x (B6b, by parts), and the squeeze of an area. It belongs after `fonction-logarithme`, `fonction-exponentielle` and `integrales`. See finding 1.

## 4s-aa-bac-se-2026p4 (hard)

- TOOL: tagged only `4s-se.fonctions-reciproques`. It needs exp and ln (the primitive of f contains ln x), integrals (A4) and sequences (all of part B). See finding 1.

## 4s-aa-bac-se-2023c4 (hard)

- TOOL: tagged `4s-se.etude-de-fonctions` and `4s-se.continuite-et-limites`. It needs ln, an integral with ∫ ln(x + 2) (Q I.4), and sequences (all of part II). See finding 1.

## 4s-aa-bac-se-2025p4 (hard)

- TOOL: tagged only `4s-se.primitives`. It needs exp, integrals (II.2, II.3) and a sequence defined by an integral (II.3). See finding 1.

## 4s-aa-bac-st-2023p4 (hard)

- TOOL: tagged `4s-st.fonction-strictement-monotone`, `4s-st.primitives` and `4s-st.continuite-et-limites`. It needs ln throughout and integrals (B5b, B5c, the area). ST does integrals after exp. See finding 1.

## 4s-aa-bac-st-2026p4 (hard)

- TOOL: tagged `4s-st.derivabilite` and `4s-st.etude-de-fonctions`. It needs ln throughout (x ln²x), the limit of x ln x, integrals and an integration by parts (Q8). See finding 1.

## 4s-aa-bac-si-2025p4 (hard)

- TOOL: tagged `4s-si.continuite` and `4s-si.limites-de-fonctions`. It needs ln and exp (limits of ln x/x and eˣ/x, the derivative of f = (x + ln x)e^(−x)). The SI chapters for these come later. See finding 1.

## 4s-aa-bac-si-2022p4 (hard)

- TOOL: tagged `4s-si.derivation-primitives` and `4s-si.etude-de-fonctions`. It needs exp throughout and integrals (the area in Q5). See finding 1.
