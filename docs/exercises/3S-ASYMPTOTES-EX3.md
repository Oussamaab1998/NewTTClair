# 3s-asymptotes-ex3

- Index id: `3s-aa-asy-3`; question prefix `as3`.
- Chapters (shared, D128): `3s-se.limites-et-asymptotes`, `3s-m.limites-et-asymptotes`, `3s-st.notion-de-limite`, `3s-si.limites-continuite`. No `section` line in the JSON.
- Subject: analysis.
- Source: `docs/exercises/3se/T1_CH04_LIMITES_COMPORTEMENTS_ASYMPTOTIQUES.md#exercice-3` (our own statement), checked by `check_t1_ch04.py`.
- Template: pack C `curve_read` for every question (`src/method/templatesCurve.ts`).
- Batch D2, round 1. Stage: 3 (ready to register).

## Stage 0: the plan

### The exercise, as printed in the app

Statement (before question 1): «La courbe 𝒞 ci-dessous est celle d'une fonction f définie sur ℝ ∖ {1}. On a tracé les droites D₁ : x = 1, D₂ : y = 2 et D₃ : y = x + 2, et les points A(0 ; 1), B(1/2 ; 0) et C(2 ; 5) de 𝒞.»

The part's opening pins `f : ℝ ∖ {1} → ℝ` (math line; the formula is never printed).

The annex curve is the exercise's printed `figure`: a `GridPlacer` drawn read-only (FigureView), with 𝒞, the three lines and the points A, B (and C as its one placed object, see «Choices»). 𝒞 is drawn from ONE expression, `2 + 1/(x − 1) + x(x − 1 + |x − 1|)/(2(x − 1))`, equal to the two pieces (checked at 1000 points, gap < 2·10⁻¹⁵), because GridPlacer dashes every curve after the first; the path breaks at the pole. Hidden formula (the engine reads it, the student never sees it): f(x) = 2 + 1/(x − 1) on ]−∞, 1[, f(x) = x + 2 + 1/(x − 1) on ]1, +∞[.

### The questions: 11 board questions (1.a and 4 split, rule 11 of B1_CAPABILITIES: at most 5 plan cards)

| id | label | asks | cards (look = pick, readN = a line, conclude = pick) | uses |
|---|---|---|---|---|
| as31ai | 1.a.i | lim f at −∞ and at +∞ | look, read1 (−∞ → 2), read2 (+∞ → +∞), conclude | the curve |
| as31aii | 1.a.ii | lim f at 1⁻ and 1⁺ | look, read1 (1⁻ → −∞), read2 (1⁺ → +∞), conclude | the curve |
| as31b | 1.b | the asymptotes | look, read1 (lim 1⁺ = +∞), read2 (lim −∞ = 2), conclude (the three equations, facts confirmed) | 1.a |
| as31c | 1.c | lim (f(x) − (x + 2)) and lim f(x)/x at +∞ | look, read1 (0), read2 (1), conclude | 1.b (D₃) |
| as32a | 2.a | lim 1/f at +∞ and 1⁻ | look (1/(±∞) = 0), read1 (0), read2 (0), conclude | 1.a |
| as32b | 2.b | lim 1/(f(x) − 2) at −∞ | look (0⁻: 𝒞 under D₂), read1 (−∞), conclude | 1.a, 3 |
| as32c | 2.c | lim f(x)/x and lim x·f(x) at −∞ | look, read1 (0), read2 (−∞), conclude | 1.a |
| as33 | 3 | position of 𝒞 / D₂ and 𝒞 / D₃ | look (same x: point of 𝒞 vs point of the line), read1 f(0) = 1, read2 f(2) = 5, conclude (facts: signs of f(x) − 2 and f(x) − (x + 2)) | the curve |
| as34i | 4.i | count of f(x) = m for m < 5 | look (the line y = m slides), read1 m < 2 → 1, read2 m = 2 → 0, read3 2 < m < 5 → 0, conclude | 1.a, variations |
| as34ii | 4.ii | count for m = 5 and m > 5 | look, read1 m = 5 → 1, read2 m > 5 → 2, conclude | 4.i |
| as35 | 5 | D_g for g = 1/f | look (x ≠ 1 and f(x) ≠ 0), read1 count for m = 0 → 1, read2 f(1/2) = 0, conclude (D_g = ℝ ∖ {1/2 ; 1}) | 4.i, point B |

### The numbers (engine probe of 2026-12-08, `buildGraphFor` + `evaluateLine`)

- limits (fn_limit_lines' limit node, hidden): −∞ → 2, 1⁻ → −∞, 1⁺ → +∞, +∞ → +∞;
  f(x) − (x + 2) → 0 and f(x)/x → 1 at +∞; 1/f → 0 at +∞ and 1⁻; 1/(f(x) − 2) → −∞ at −∞; f(x)/x → 0 and x·f(x) → −∞ at −∞. All credited; «+∞» for 1⁻ gets `inf_sign`.
- facts confirmed: asymptotes x = 1, y = 2 (−∞), y = x + 2 (+∞); signs of 1/(x − 1) (= f(x) − 2 on the left, f(x) − (x + 2) on the right); variations down on ]−∞, 1[ and ]1, 2], up on [2, +∞[.
- values: f(0) = 1, f(2) = 5, f(1/2) = 0. Counts: m < 2 → 1, m = 2 → 0, 2 < m < 5 → 0, m = 5 → 1, m > 5 → 2, m = 0 → 1.
- The corrigé agrees with the engine everywhere.

Line forms met: a value read takes the bare value («f(0) = 1» is unreadable): the skeleton prints «f(0) =». «xf(x)» is unreadable, «x·f(x)» and «x*f(x)» read.

### Similar questions

Two curves of our own, drawn on each similar slot's own `figure` (same GridPlacer, read-only):
- same structure S: g(x) = 1 + 1/(x − 2) on ]−∞, 2[, x − 1 + 1/(x − 2) on ]2, +∞[ (y = 1 at −∞, x = 2, y = x − 1 at +∞, minimum 3 at 3, zero at 1);
- twist T: h(x) = −1 + 1/(x + 1) on ]−∞, −1[, 2x + 2/(x + 1) on ]−1, +∞[ (y = −1 at −∞, x = −1, y = 2x at +∞, minimum 2 at 0, no zero: D = ℝ ∖ {−1}; x·h(x) → +∞ at −∞).

### Facts and pictures (D113)

Every question's deciding fact is read on the annex curve itself, always on screen as the figure. Help pictures: a model curve of our own (FunctionPlot, own letter, a one-formula hyperbola such as 3 + 1/(x + 2)) near its asymptote, LimitExplorer for 1/(small) and 1/(big).

### New for the app

Nothing new: `curve_read` (pack C), `figure` with `GridPlacer` read-only (existing schema field and component). Parallel batch: nothing new, defaults used.

### Owner's answer

parallel batch: nothing new, defaults used.

## Decisions

- One template for every question (`curve_read`), so each «En déduire» of question 2 is read as a limit line whose value the engine confirms from the hidden formula; the reasoning (1/(±∞) = 0, 0⁻, product of limits) is in the look and conclude picks.

## Choices (for the coordinator)

1. **The annex figure is a `GridPlacer` drawn read-only.** FunctionPlot prints the formula in its title and draws one formula only, with no oblique line, so it cannot be this annex. GridPlacer needs at least one object: C is that object, given as already placed (`placed: "C(2;5)"`), so its chip reads «C ● placé». Default: keep; a later small change (no objects in read-only) would remove the chip.
2. « J'écris seul » (SoloSheet): I did not check whether it draws the exercise's figure (no simulator in the batch).

## Tutor notes

For `TUTOR_NOTES['3s-asymptotes-ex3']` (stage 4). Every question is read on the annex curve, which is always on screen (the exercise `figure`, a read-only `GridPlacer`); its formula is hidden and must never be told. The engine reads every value from the hidden formula; the tutor never states a limit, a count or a value as a fact.

- **as31ai (1.a.i, limits at −∞ and +∞).** The student reads the two ends of 𝒞: the left end flattens onto D₂, the right end climbs with D₃. Picture: a model curve k(x) = 4 + 1/(x + 2) near its horizontal asymptote, `FunctionPlot` with an `asymptote` marker (domain left of the pole). Watch for the sides swapped (−∞ is the left) and f(0) read as the limit.
- **as31aii (1.a.ii, limits at 1⁻ and 1⁺).** Each side of D₁ is read on its own: one side goes down, the other up. Picture: v(x) = 4/(x − 6) across its pole, `FunctionPlot` with a `vline` marker. Watch for one side read for both, and «f(1)».
- **as31b (1.b, asymptote equations).** A limit ±∞ at a number gives x = a; a finite limit at ±∞ gives y = b; the curve hugging a slanted line gives an oblique asymptote. Picture: a read-only `GridPlacer` with k and its lines x = −2, y = 4; for the oblique one, `GridPlacer` with m(x) = 2x − 4 + 2/x and the line y = 2x − 4. Watch for x = / y = swapped and the oblique asymptote forgotten.
- **as31c (1.c, gap and f(x)/x at +∞).** Asymptote means the vertical gap f(x) − (x + 2) tends to 0; dividing by x leaves the slope 1. Picture: the gap e(x) = 2/x flattening onto 0 (`FunctionPlot`, `asymptote` marker 0) and the `GridPlacer` oblique model. Watch for lim f(x)/x taken as the intercept 2.
- **as32a (2.a, 1/f at +∞ and 1⁻).** One over something huge (either sign) tends to 0. Picture: `LimitExplorer` on 1/x towards +∞ (and towards −∞). Watch for 1/(+∞) = +∞.
- **as32b (2.b, 1/(f(x) − 2) at −∞).** The denominator tends to 0 from below because 𝒞 is under D₂ on the left, so the limit is −∞. Picture: `FunctionPlot` of u(x) = 1/x across 0 (left branch going down). Watch for the sign of the zero ignored (+∞).
- **as32c (2.c, f(x)/x and x·f(x) at −∞).** f(x) → 2 and x → −∞: a number over a huge number → 0; negative huge times positive → −∞. Picture: `LimitExplorer` on 4/x towards −∞, and `FunctionPlot` of p(x) = 4x. Watch for the product's sign (+∞) and «xf(x)» typed without a dot (unreadable: say x·f(x)).
- **as33 (3, position).** Same x, compare the point of 𝒞 with the point of the line; A(0 ; 1) is under D₂ (y = 2), C(2 ; 5) is above D₃ (y = 4). He writes f(0) and f(2) as bare numbers. Picture: the difference d(x) = 1/(x − 6) with `FunctionPlot` `colorBySign` (dashed where negative). Watch for above / below swapped.
- **as34i (4.i, count of f(x) = m for m < 5).** Slide a horizontal line y = m: below D₂ it meets the left branch once; at m = 2 nothing (the limit is not reached); between 2 and 5 nothing. He types the counts. Picture: read-only `GridPlacer` with q(x) = x²/2 − x + 4 and a line y = 6. Watch for «m = 2: one solution» (limit taken as reached).
- **as34ii (4.ii, m = 5 and m > 5).** At m = 5 the line only touches the right branch at C (x = 2); above, it cuts the right branch twice. Same `GridPlacer` picture. Watch for one branch counted only.
- **as35 (5, domain of 1/f).** 1/f(x) exists when x ≠ 1 and f(x) ≠ 0; f(x) = 0 is the count for m = 0 (one solution), at B (x = 1/2); D_g = ℝ ∖ {1/2 ; 1}. Picture: `FunctionPlot` of w(x) = (x − 4)/(x + 2) with a `point` marker at its zero and a `vline` at its pole. Watch for one of the two forbidden values forgotten.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
