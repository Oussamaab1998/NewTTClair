# 1s-eq-3

- Chapter: `1s.equations-premier-degre` (Équations et inéquations du premier degré à une inconnue, year 1s)
- Subject: analysis
- Source: our own exercise, `docs/exercises/1s/CH13_EQUATIONS_INEQUATIONS.md#exercice-3` (check `docs/exercises/1s/check_ch13.py`: all 14534 checks passed, 2026-12-12)
- Models in the app: `1s-num2-2` (abs, interval_draw), `2s-t1-ch02-1` (poly_sign, TableBuilder), `1s-equations-ex2` (fn_equiv on an interval)
- Batch D5 (`docs/content/D_BATCH5.md`), prefix `e13`
- Stage: 3 passes with `--fast` (2026-12-12); waits for registration

## Stage 0: the plan

### The exercise, as printed

1. Résoudre dans ℝ les inéquations suivantes ; donner les solutions sous forme d'intervalles. a) |2x − 5| ≤ 3 b) |x + 1| > 2
2. a) Factoriser (3x − 2)² − (x + 4)². b) Résoudre dans ℝ l'inéquation (3x − 2)² ≤ (x + 4)².
3. a) Montrer que, pour tout réel x ≠ −2, (x − 1)/(x + 2) − 2 = (−x − 5)/(x + 2). b) Dresser le tableau de signe de (−x − 5)/(x + 2), puis résoudre dans ℝ l'inéquation (x − 1)/(x + 2) ≥ 2.
4. x est un réel tel que x > 3. Un rectangle a pour dimensions x + 4 et x − 3 (en cm) ; un carré a pour côté x − 1 (en cm). a) Déterminer x pour que le rectangle et le carré aient la même aire. Calculer cette aire. b) Pour quelles valeurs de x l'aire du rectangle est-elle strictement plus grande que celle du carré ?

No `statement` (the paper starts with 1.); each part's opening carries its expression as a math line.

### The questions (9 on the board), the engine's values

| Id | Label | Template (args) | Cards | Engine result |
|---|---|---|---|---|
| e13Q1a | 1.a | `abs_solve` abs 2x−5, ≤ 3, centre 5/2, radius 3/2 (checked) | distance (pick), solve (⇔ line), conclude (pick) | S = [1 ; 4], chain −3 ≤ 2x − 5 ≤ 3 ⇔ 1 ≤ x ≤ 4 |
| e13Q1b | 1.b | `interval_draw` start \|x+1\| > 2, set ]−∞ ; −3[ ∪ ]1 ; +∞[, line −5…3, `solve` | solve (⇔ line), draw (IntervalBuilder), conclude (pick) | x < −3 ou x > 1 (sameTruthSet checked) |
| e13Q2a | 2.a | `poly_rewrite` to factored, goal (2x−6)(4x+2) | idea, rewrite, conclude | (3x−2)² − (x+4)² = (2x−6)(4x+2) |
| e13Q2b | 2.b | `poly_sign` factors 2x−6, 4x+2, start (2x−6)(4x+2) ≤ 0 | values, table (TableBuilder), solve, conclude | S = [−1/2 ; 3] |
| e13Q3a | 3.a | `fn_rewrite` (x−1)/(x+2) − 2 → (−x−5)/(x+2), exclude −2 | idea, rewrite, conclude | identity checked |
| e13Q3b | 3.b | `poly_sign` −x−5 over x+2 (den), start (−x−5)/(x+2) ≥ 0, exclude −2 | values, table, solve, conclude | S = [−5 ; −2[ |
| e13Q4a | 4.a | `fn_equiv` (x+4)(x−3) = (x−1)² on ]3 ; +∞[ | rewrite (pick: the equation), solve, conclude (condition) | x = 13/3 |
| e13Q4c | 4.a (aire) | `num_exact` (13/3 − 1)² → 100/9 | idea, compute, conclude (control with the rectangle) | 100/9 |
| e13Q4b | 4.b | `fn_equiv` (x+4)(x−3) > (x−1)² on ]3 ; +∞[, set | rewrite (pick), solve, conclude | S = ]13/3 ; +∞[ |

Similar questions (all built and probed): |x − 4| ≤ 2, |2x + 1| < 5; |x − 2| > 1, |x + 3| ≥ 2; (2x+1)² − (x−3)², (x+5)² − 9; (x−4)(3x+1) ≥ 0, (5−x)(2x+3) > 0; (2x+3)/(x−1) − 2 = 5/(x−1), (x+4)/(x+1) + 1; (x−3)/(x+1) ≤ 0, (4−x)/(x−2) > 0; (x+5)(x−2) = (x+1)² on ]2 ; +∞[ (x = 11), (2x+1)(x−1) = 2x² on ]1 ; +∞[ (S = ∅); (5/2 + 1)² = 49/4, (7/3 + 4)(7/3 − 1) = 76/9; (x+5)(x−2) < (x+1)² on ]2 ; +∞[ (S = ]2 ; 11[), (x+3)(x−1) ≥ (x+1)² (S = ∅).

### Deviations from the gap map

- 1.a uses `abs_solve` (the distance card first) instead of plain `fn_equiv`; 1.b uses `interval_draw` with `solve` so the union is also drawn on IntervalBuilder (the brief's pieces). `abs_cases` is not needed: no question has two bars.
- 3.b.i (the table) and 3.b.ii (the inequation) are one board question, as `2s-t1-ch02-1` 3.b: the start is (−x − 5)/(x + 2) ≥ 0, taken from 3.a, and the opening line says so.
- 4.a is two board questions: e13Q4a (x, fn_equiv) and e13Q4c «4.a (aire)» (num_exact), so the area is computed by the engine, not a pick.
- Nothing new for the app. Parallel batch: nothing new, defaults used.

### Owner's answer

Parallel batch: nothing new, defaults used (D_BATCH5, 2026-12-12).

## Decisions

- Areas written A_R, A_C in math (the renderer refuses \mathcal); the forbidden mark in help math is \parallel (\| refused).
- «القطع» refused by the clarity check: the two pieces of 1.b are «intervalles»; «نجمعو» is a banned word (combine): «نلمّو» for regrouping terms, «نزيدو … لبعضهم» for adding signs, «ناخذو الشرط» for the condition.
- 30 own misconceptions (`e13_*`), none in the shared library.

## Open questions

None.

## Tutor notes

For `TUTOR_NOTES['1s-eq-3']` at registration (English, hybridOnly).

- **e13Q1a** |2x − 5| ≤ 3: read it as a distance first (centre 5/2, radius 3/2: the 2 must be divided out), then the encadrement −3 ≤ 2x − 5 ≤ 3 and the same operation on the three members; ≤ keeps the bounds. Picture: the V curve of |x − c| under the horizontal line y = r, drawn with `FunctionPlot` (expr abs(x−c), an hline marker at r, points at the bounds); the interval itself on `IntervalBuilder` (readonly). Known slips: centre 5 (coefficient not divided), centre −5/2, only one side kept, open brackets.
- **e13Q1b** |x + 1| > 2: > means far from −1, two inequations joined by «ou», then the union of two intervals to infinity, open at −3 and 1. Picture: the same `FunctionPlot` V curve, this time the parts above the line y = r; the drawing step is `IntervalBuilder` (two pieces). Known slips: the middle piece taken (inside/outside swapped), closed brackets on a strict inequality.
- **e13Q2a** factor a² − b²: a = 3x − 2 and b = x + 4 are whole brackets; the minus sign in a − b changes both signs of b; check with x = 0 on both forms. Picture: a parabola `FunctionPlot` of a difference of squares with its two zeros marked (the factors show where it cuts the axis). Known slips: a = 3x, developing first, −(x + 4) = −x + 4, (a + b)².
- **e13Q2b** (3x − 2)² ≤ (x + 4)²: by 2.a it is (2x − 6)(4x + 2) ≤ 0; values −1/2 and 3, one row per factor, product row by the rule of signs, ≤ 0 reads the − case with its zeros: S = [−1/2 ; 3]. Picture: `TableBuilder` (readonly, reveal) of a product of two affine factors, and the `FunctionPlot` of the product under the axis between its zeros. Known slips: values with the wrong sign or not divided, signs added, one factor's sign only.
- **e13Q3a** identity: write 2 as 2(x + 2)/(x + 2), one fraction, develop −2(x + 2) = −2x − 4, numerator −x − 5; x ≠ −2 because the denominator vanishes. Picture: `FunctionPlot` of a similar quotient minus a number (the two writings give the same curve; horizontal asymptote marker). Known slips: 2 taken from the numerator only, subtracting in the denominator too, −2 × 2 = +4, 2(x + 2) = 2x + 2.
- **e13Q3b** sign table of (−x − 5)/(x + 2), then (x − 1)/(x + 2) ≥ 2 ⇔ (−x − 5)/(x + 2) ≥ 0 (by 3.a): −5 from the numerator (negative coefficient: + then −), −2 forbidden (‖), S = [−5 ; −2[. Never multiply both sides by x + 2 (its sign changes). Picture: `TableBuilder` of a quotient with a negative leading coefficient and a ‖ column. Known slips: 5 instead of −5, the denominator forgotten, −2 included, the − cases read.
- **e13Q4a** equal areas: (x + 4)(x − 3) = (x − 1)², x² cancels, 3x = 13, x = 13/3, and 13/3 > 3 (a length may be a fraction). Picture: `FunctionPlot` of the difference of the two areas, an affine line crossing the axis where the areas are equal. Known slips: perimeters, the side used as the area, rejecting a non-whole x, skipping the condition.
- **e13Q4c** the common area: (13/3 − 1)² = (10/3)² = 100/9 cm², controlled by (25/3)(4/3). Picture: `FunctionPlot` of c ↦ c² (area of a square from its side). Known slips: x² instead of (x − 1)², the side as the area, 100/3 (denominator not squared), 20/3 (squared as times 2).
- **e13Q4b** strictly larger: (x + 4)(x − 3) > (x − 1)² ⇔ 3x > 13 ⇔ x > 13/3, intersect with x > 3: S = ]13/3 ; +∞[ (13/3 excluded: equal areas there). Picture: the same difference line `FunctionPlot`, positive to the right of its zero. Known slips: ≥ for strictly, the inequality reversed, keeping only ]3 ; +∞[, 13/3 included.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

Generator (never edit the JSON by hand): shared notes folder `e13/` (`run.sh <stage>`; q1.py, q2.py, mis.py, gen_ex.py, gen_trips.py, help_a.py, help_b.py, gen_help.py; probes c2–c4.json with probe.ts; tables.json from tb.ts).
