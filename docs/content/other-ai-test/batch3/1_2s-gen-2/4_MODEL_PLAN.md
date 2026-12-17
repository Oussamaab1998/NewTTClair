# 4. The finished plan doc of 2s-gen-1, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/2S-GEN-1.md =====
# 2s-gen-1

- Chapter: `2s-sc.generalites-sur-les-fonctions` (Généralités sur les fonctions, year 2s, sciences)
- Subject: analysis
- Source: our own exercise, `docs/exercises/2sc/T2_CH03_GENERALITES_FONCTIONS.md#exercice-1` (devoir level, D128 batch D5); values checked by `docs/exercises/2sc/check_t2_ch03.py`
- Models in the app: `2s-fref-1` (fn_variation_def), `1s-aff-2` (builder), `3s-generalites-ex4` (parity, fn_relation), `1s-num2-3` (proof chain)
- Builder: shared notes folder `ge1/` (`./run.sh <stage>`; `q.py` the questions, `mis.py` the slips, `help_*.py` the ladders). Never edit the JSON by hand.
- Stage: 3 passes (`--fast`); waits for registration.

## Stage 0: the plan

Owner's answer: parallel batch D5: nothing new, defaults used (2026-12-12).

### The exercise, as printed

Le plan est muni d'un repère orthonormé (O, i, j). Soit f la fonction définie par f(x) = (x² − 1)/(x² + 1). On note 𝒞 sa courbe.
1. a) Justifier que f est définie sur ℝ. b) Calculer f(0), f(2) et f(√3). c) Les points A(−2, 3/5), B(1/2, −3/5) et C(3, 9/10) appartiennent-ils à 𝒞 ?
2. Antécédents éventuels de 0, 1/2, 1 et −1.
3. f est paire ; conséquence pour 𝒞.
4. a) f(x) = 1 − 2/(x² + 1). b) f(a) − f(b) = 2(a − b)(a + b)/((a² + 1)(b² + 1)). c) Variations, tableau.
5. a) −1 minimum de f sur ℝ. b) f(x) < 1 ; pas de maximum (par l'absurde). c) Maximum et minimum sur [−2, 3].
6. a) f(x) ≤ 3/5. b) Interprétation graphique avec y = 3/5.

### The numbers (engine)

Every value is checked by the template when the graph is built (`buildGraphFor`, probes `ge1/c1.json` … `c3.json`) and by `check_t2_ch03.py` (exact fractions):
f(√3) = 1/2 (fn_value at sqrt(3)); f(3) = 4/5 ≠ 9/10 (fn_value at 3); f(x) = 1/2 ⇔ x = −√3 ou x = √3 (fn_equiv, set); f(x) = 1 ⇔ −1 = 1 (fn_equiv, empty set); f(−x) = f(x) (fn_parity even); f(x) = 1 − 2/(x² + 1) (fn_rewrite); f(a) − f(b) = 2(a − b)(a + b)/((a² + 1)(b² + 1)) (letter_lines a, b); f increasing on [0, +∞[, decreasing on ]−∞, 0] (fn_variation_def, sampled); f(x) + 1 = 2x²/(x² + 1) ≥ 0 and 1 − f(x) = 2/(x² + 1) > 0 (fn_relation on ℝ); f(|a| + 1) − f(|a|) = 2(2|a| + 1)/(((|a| + 1)² + 1)(a² + 1)) (letter_lines a); max on [−2, 3] = f(3) = 4/5, min = f(0) = −1; f(x) ≤ 3/5 ⇔ −2 ≤ x ≤ 2 (fn_equiv); S = [−2 ; 2] read on the curve (curve_read solutions). The corrigé agrees everywhere.

### Questions, cards and what he does

| Id | Paper | Template | Cards (line / pick) |
|---|---|---|---|
| ge1Q1a | 1.a | fn_relation x² + 1 > 0 on ℝ | rewrite (pick: what to check), compare (line), conclude (pick D_f) |
| ge1Q1b | 1.b (f(√3)) | fn_value at √3 | replace (pick), value (line), conclude (pick) |
| ge1Q1c | 1.c (C) | fn_value at 3 | replace (pick), value (line), conclude (pick: C ∉ 𝒞) |
| ge1Q2 | 2 (k = 1/2) | fn_equiv, set | rewrite (pick), solve (lines ⇔), conclude (pick) |
| ge1Q2b | 2 (k = 1) | fn_equiv, empty set | rewrite (pick), solve (lines down to −1 = 1), conclude (pick: no antecedent) |
| ge1Q3 | 3 | fn_parity even | domain (pick), rewrite (line f(−x)), conclude (pick: symmetric about the y-axis) |
| ge1Q4a | 4.a | fn_rewrite | idea (pick), rewrite (line), conclude (pick) |
| ge1Q4b | 4.b | letter_lines a, b | idea (pick), compute (line), conclude (pick) |
| ge1Q4c | 4.c | fn_variation_def, two pieces | sign (line, 0 ≤ a ≤ b), sign2 (line, a ≤ b ≤ 0), conclude (pick: the table) |
| ge1Q5a | 5.a | fn_relation f(x) + 1 ≥ 0, rewriteGoals | rewrite (line), compare (line), conclude (pick: min −1 at 0) |
| ge1Q5b | 5.b (f < 1) | fn_relation 1 − f(x) > 0 | rewrite (line), compare (line), conclude (pick) |
| ge1Q5b2 | 5.b (no max) | letter_lines a + proof `contradiction` | idea (pick), compute (line), conclude (proof by contradiction: negation, f(|a|) = f(a) [an.parite / q:3], the line [q:4.b], f(|a| + 1) > f(a), contradicts an.majoration-extremum) |
| ge1Q5c | 5.c | fn_value at 3 | replace (pick: which values), value (line f(3)), conclude (pick) |
| ge1Q6a | 6.a | fn_equiv | rewrite (pick), solve (lines), conclude (pick S) |
| ge1Q6b | 6.b | curve_read value + solutions, FunctionPlot extra | look (pick), read1 f(2), read2 S, conclude (pick) |

## Decisions

- Parallel batch: nothing new for the app; defaults used.
- Sub-questions merged (one board per question, the others in the wording and in «Ma copie»): 1.b plays f(√3) (f(0), f(2) are in the wording and the model; f(0) = −1 is used again in 5.a and 5.c); 1.c plays C (not on 𝒞; A and B are «on» like 1.b); 2 plays k = 1/2 (two antecedents, like k = 0) and k = 1 (none); k = 0 and k = −1 stay in the wording and the model copy.
- 5.b is split in two: f(x) < 1 (fn_relation) and «pas de maximum» (the first exercise to use the proof shape `contradiction`).

## Open questions

None for the owner (defaults used).

## Tutor notes

English, for the AI teacher (`hybridOnly: true` when copied into `TUTOR_NOTES['2s-gen-1']` at stage 4). The help pictures use model functions, never f.

- **ge1Q1a** (domain): the only thing to check is the denominator x² + 1; the numerator may vanish. Picture: `FunctionPlot` of a parabola x² + c staying above the x-axis (lowest point at x = 0). Typical slip: removing −1 and 1 (zeros of the numerator).
- **ge1Q1b** (f(√3)): replace x in both places; (√3)² = 3, then simplify 2/4. Picture: `FunctionPlot` of a model quotient with a point above √a. f(0) = −1 and f(2) = 3/5 are in the wording only; ask them orally if the student is fast.
- **ge1Q1c** (C(3, 9/10)): the abscissa goes into f, the ordinate is compared; 4/5 = 8/10 ≠ 9/10, so C is not on 𝒞 ("close" is not equal). Picture: `FunctionPlot` with the point and a horizontal line (`hline`) at the given ordinate passing beside the curve. A and B are on 𝒞 (same method).
- **ge1Q2** (antecedents of 1/2): multiply by x² + 1 (> 0), reach x² = 3, two opposite roots. Picture: `FunctionPlot` of a model with an `hline` at the value; intersections = antecedents. k = 0 works the same (x² = 1).
- **ge1Q2b** (antecedent of 1): x² cancels, −1 = 1 is always false: no antecedent (not x = 0, not ℝ). Picture: `FunctionPlot` with `hline` at the horizontal value the curve never reaches. k = −1 gives 2x² = 0, one antecedent 0.
- **ge1Q3** (parity): ℝ symmetric, (−x)² = x², f(−x) = f(x); even → symmetric about the y-axis (not O). Picture: `FunctionPlot` of an even model with two points at ±a at the same height.
- **ge1Q4a** (f(x) = 1 − 2/(x² + 1)): write x² − 1 = (x² + 1) − 2 and split; never cancel x² across a sum. Picture: `FunctionPlot` of a model with `hline` y = 1, the gap is the fraction.
- **ge1Q4b** (f(a) − f(b)): with 4.a the 1s cancel and the order flips (2/(b² + 1) − 2/(a² + 1)); common denominator, a² − b² = (a − b)(a + b). Picture: `FunctionPlot` with two points at two abscissas.
- **ge1Q4c** (variations): the denominator is positive, so f(a) − f(b) has the sign of (a − b)(a + b): 0 ≤ a ≤ b gives ≤ 0 (increasing), a ≤ b ≤ 0 gives ≥ 0 (decreasing); table ↘ −1 ↗. Picture: `FunctionPlot` with the lowest point at x = 0.
- **ge1Q5a** (minimum −1): f(x) + 1 = 2x²/(x² + 1) ≥ 0 and f(0) = −1; a minimum needs both the bound and a point where it is reached. Picture: `FunctionPlot` touching an `hline` at its minimum once.
- **ge1Q5b** (f(x) < 1): 1 − f(x) = 2/(x² + 1) > 0, strict; 1 is a bound never reached (question 2), so it is not a maximum. Picture: `FunctionPlot` approaching an `hline` from below.
- **ge1Q5b2** (no maximum, by contradiction): suppose a maximum at a; f(|a|) = f(a) (even); with b = |a| + 1, 4.b gives f(b) − f(|a|) = 2(2|a| + 1)/(...) > 0, so f(b) > f(a): absurd. Proof card `contradiction` (negation, steps, contradicts «Majoration par le maximum»). Picture: `FunctionPlot` of an increasing bounded model, a point always higher to the right.
- **ge1Q5c** (extremums on [−2, 3]): compare f(−2) = 3/5, f(0) = −1, f(3) = 4/5 (the table says where); max 4/5 at 3, min −1 at 0 (not at an end). Picture: `FunctionPlot` of a parabola model on an interval with the two ends and the vertex marked.
- **ge1Q6a** (f(x) ≤ 3/5): multiply by 5(x² + 1) > 0 without flipping, 2x² ≤ 8, x² ≤ 4, −2 ≤ x ≤ 2 (both sides, closed brackets). Picture: `FunctionPlot` with `hline` at the bound and the two intersection points.
- **ge1Q6b** (graphic interpretation): the board shows `FunctionPlot` of f with `hline` y = 3/5 and points at ±2 (extra `x_plot`); 𝒞 is on or under the line exactly for x ∈ [−2 ; 2], meeting it at A(−2, 3/5) and A′(2, 3/5) (A′ by parity). Slip: reading above, or outside [−2, 2].

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

