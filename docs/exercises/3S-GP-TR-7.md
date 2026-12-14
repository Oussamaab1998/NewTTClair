# 3s-gp-tr-7

- Chapters (shared, no `section` line): `3s-st.formules-trigonometriques`, `3s-si.trigonometrie`, `3s-m.trigonometrie`, `3s-se.trigonometrie` (batch D6, `docs/content/D_BATCH5.md`)
- Subject: analysis
- Source: our own exercise, `docs/exercises/3s/3s-geometrie-plan/TRIGONOMETRIE.md#exercice-4` (index id `3s-gp-tr-7`, level «devoir»); values checked by `check_trigonometrie.py` (39992 checks passed, 2026-12-14)
- Models in the app: `3s-gp-tr-6` (pack F pilot: `trig_exact` with `more`, `fn_rewrite` identities), `3s-gp-tr-3`, `3s-fonctions-trigo-ex2`
- Generator kit (outside the repo): `tr7/` in the shared notes folder (copied from `pack-f-prep/tr6/`)
- Stage: 3 (stages 1 to 3 written)

## Stage 0: the plan

### The exercise, as printed

Pour tout réel x, on pose f(x) = 1 + cos 2x + √3 sin 2x.

1. Calculer f(0), f(π/6) et f(π/4).
2. a) Montrer que pour tout réel x : f(x) = 1 + 2cos(2x − π/3).
   b) En déduire que pour tout réel x : −1 ≤ f(x) ≤ 3. Vérifier que f(π/6) = 3 et que f(2π/3) = −1.
3. a) Montrer que pour tout réel x : f(x) = 2cos x (cos x + √3 sin x).
   b) Montrer que pour tout réel x : cos x + √3 sin x = 2cos(x − π/3). En déduire que f(x) = 4cos x cos(x − π/3).
4. a) Calculer f(π/12) de deux façons, à l'aide du 2. a) puis du 3. b).
   b) En déduire que cos(π/12) = (√6 + √2)/4.
   c) Retrouver ce résultat en écrivant π/12 = π/3 − π/4.

No `statement`: the part's opening holds the function as a `math` line (rule 1), «Pour tout réel x, on pose».

### Programme of every tagged section

Only formulas every section has: cos/sin of remarkable angles, cos(a ± b), sin(a ± b), cos 2a, sin 2a, 1 + cos 2a = 2cos²a, −1 ≤ cos ≤ 1. No equation, no tan, no derivative, no scalar product. ST: r cos(x − φ) is in its programme (SHARING.md T11). SI: formules d'addition et de duplication. So every question stays in all four programmes; no question is «Bientôt».

### Questions (9 on the board; 2.b split in two)

| Id | Label | Template | Cards | Values (engine) |
|---|---|---|---|---|
| tr7Q1 | 1 | `trig_exact` + `more` (3 values, labels f(0), f(π/6), f(π/4)) | idea (pick: 2x doubles the number), compute, compute2, compute3, conclude (pick) | f(0) = 2, f(π/6) = 3, f(π/4) = 1 + √3 |
| tr7Q2a | 2.a | `fn_rewrite` ref f, target 1 + 2cos(2x − π/3), given | idea (pick: factor 2, 1/2 = cos(π/3), √3/2 = sin(π/3)), rewrite (line), conclude (pick) | slips: 1 + 2cos(2x + π/3) (sign of cos(a − b)), 1 + 2cos(2x − π/6) (π/3 and π/6 swapped) |
| tr7Q2b | 2.b (1) | `fn_relation` lhs f(x) with expr 1 + 2cos(2x − π/3), −1 ≤ f(x) ≤ 3 on ℝ, given | compare (line), bound (line), conclude (pick) | engine checks both halves on ℝ |
| tr7Q2c | 2.b (2) | `trig_exact` + `more`, given (f(π/6) = 3, f(2π/3) = −1) | idea (pick: use the form of 2.a), compute, compute2, conclude (pick: the bounds are reached) | 3, −1 |
| tr7Q3a | 3.a | `fn_rewrite` ref f, target 2cos x (cos x + √3 sin x), given | idea (pick: 1 + cos 2x = 2cos²x and sin 2x = 2 sin x cos x), rewrite, conclude | slips: 2 forgotten in sin 2x; 1 + cos 2x read as 2sin²x |
| tr7Q3b | 3.b | `fn_rewrite` ref cos x + √3 sin x, target 2cos(x − π/3), given | idea, rewrite, conclude (pick: «en déduire» f(x) = 2cos x × 2cos(x − π/3) = 4cos x cos(x − π/3)) | slip 2cos(x + π/3) |
| tr7Q4a | 4.a | `trig_exact` + `more` (f(π/12) by 2.a = 1 + √3; by 3.b = 2√2 cos(π/12), `keepTrig`) | idea (pick), compute, compute2, conclude | 1 + √3; 2√2 cos(π/12) |
| tr7Q4b | 4.b | `trig_exact` ref cos(π/12), target (√6 + √2)/4, given | idea (pick: the two forms are equal, divide by 2√2), compute, conclude | slip (√6 − √2)/4 |
| tr7Q4c | 4.c | `trig_exact` ref cos(π/3 − π/4), target (√6 + √2)/4, given | idea (pick: cos(a − b) formula), compute, conclude | slip (√2 − √6)/4 (sign of cos(a − b)) |

Pictures (help kinds, read-only): `FunctionPlot` of a model curve (another letter, other numbers): cos curve between −1 and 1, a 1 + 2cos(…) model between −1 and 3 with its hlines, the remarkable values on `TrigCircle` read-only where a point helps. No `trig_circle` board step, no ≡ / ℤ keys or pair chips (nothing to solve).

### Nothing new

Parallel batch: nothing new, defaults used (owner's batch D6 brief, 2026-12-14).

## Decisions

- 2.b is two board questions (the bounds, then the check that they are reached), labels «2.b (1)», «2.b (2)», as tr-3 split its question 2.
- 3.b «en déduire» is the conclusion pick of 3.b, not a question of its own.
- 4.a's second value keeps cos(π/12) (`keepTrig` on that value): its final form is 2√2 cos(π/12).

## Open questions

None.

## Stage 3 result (2026-12-14)

`npm run check:exercise -- 3s-gp-tr-7 --stage 3 --fast`: every line ✓, no ⚠ (twins 908/908, 144/144, 488/488; 32 ladders; «each line to fill earns credit on its step» ✓). 21 misconceptions (10 `mut.tr7_*` line slips, 11 card-only). Generator: `tr7/` in the shared notes folder (`./run.sh 3`).

To watch in the play test: 4.a has two value nodes with the same label f(π/12) and numerically equal values (1 + √3 = 2√2 cos(π/12)); the fill of each step earns credit on its own step, but a line typed on the wrong card could be read by the other node.

## Tutor notes

English, for the AI teacher (`TUTOR_NOTES['3s-gp-tr-7']`, `hybridOnly: true`). Every picture is read-only.

- **tr7Q1** (f(0), f(π/6), f(π/4)): the angle is 2x, so the number is doubled before cos and sin (π/6 → π/3, π/4 → π/2); the usual slip is cos(π/6) instead of cos(π/3), and cos 0 read as 0. Picture: `FunctionPlot` of cos with hlines y = 1 and y = −1 (cos 0 = 1 at the top, cos(π/2) = 0 on the axis), or a model k(x) = 2 + cos 2x + sin 2x with another letter; values stay exact (1 + √3, never 2,73).
- **tr7Q2a** (f(x) = 1 + 2cos(2x − π/3)): factor √(1² + (√3)²) = 2 out of cos 2x + √3 sin 2x, read 1/2 = cos(π/3), √3/2 = sin(π/3), then cos a cos b + sin a sin b = cos(a − b) (a plus gives a − b). Slips: cos(2x + π/3) (sign), π/6 for π/3 (cos and sin swapped), adding the coefficients. Picture: `FunctionPlot` of a model 2cos(x + π/6) (h) with hlines ±2: two writings, one curve. One value of x checks, it does not prove.
- **tr7Q2b** (−1 ≤ f(x) ≤ 3): start from −1 ≤ cos(2x − π/3) ≤ 1, multiply by 2 (positive, the sense stays), add 1; one line per bound (f(x) = 1 + 2cos(…) ≤ 1 + 2 × 1 = 3, then ≥ 1 + 2 × (−1) = −1). Slips: the 1 forgotten (−2 ≤ f ≤ 2), cos taken positive, the angle bounded instead of its cosine. Picture: `FunctionPlot` of a model k(x) = 4 + 3cos(2x + π/7) between hlines y = 1 and y = 7, or cos between ±1.
- **tr7Q2c** (f(π/6) = 3, f(2π/3) = −1): with the 2.a form, compute the angle first (2 × π/6 − π/3 = 0, 4π/3 − π/3 = π), then cos 0 = 1, cos π = −1; the bounds are reached, so 3 is the maximum and −1 the minimum, and f also takes every value between (f(0) = 2). Picture: `FunctionPlot` of a model m(x) = 4 + 3cos(2x − π/2) touching both hlines.
- **tr7Q3a** (f(x) = 2cos x (cos x + √3 sin x)): 1 + cos 2x = 2cos²x and sin 2x = 2 sin x cos x, then factor 2cos x. Slips: 1 + cos 2x read as 2sin²x (try x = 0), the 2 of sin 2x lost, sin 2x = 2 sin x. Picture: `FunctionPlot` of 1 + cos 2x + sin 2x (k): factorising does not change the curve.
- **tr7Q3b** (cos x + √3 sin x = 2cos(x − π/3), then f = 4cos x cos(x − π/3)): same method as 2.a with x; «en déduire» only replaces the parenthesis of 3.a and multiplies 2 × 2 = 4. Picture: `FunctionPlot` of a model cos x + sin x = √2 cos(x − π/4) (h) with hlines ±√2.
- **tr7Q4a** (f(π/12) two ways): form 2.a gives 1 + 2cos(−π/6) = 1 + √3 (cos is even, the minus goes); form 3.b gives 4cos(π/12)cos(−π/4) = 2√2 cos(π/12), keeping cos(π/12) because it is unknown. Slips: cos(−a) = −cos a, dropping cos(−π/4), not doubling π/12. Picture: `FunctionPlot` of cos, symmetric about the y-axis (cos(−π/4) = cos(π/4)); a model sin 2x = 2 sin x cos x at π/8.
- **tr7Q4b** (cos(π/12) = (√6 + √2)/4): from 2√2 cos(π/12) = 1 + √3, divide by 2√2, then multiply numerator and denominator by √2. Sanity check: the value must be positive and close to 1 (0,966); (√6 − √2)/4 or 2√2(1 + √3) cannot be. Picture: `FunctionPlot` of cos on [−0.3, 1.8] near x = π/12 (no value shown).
- **tr7Q4c** (cos(π/3 − π/4)): cos(a − b) = cos a cos b + sin a sin b with the remarkable values, √3 × √2 = √6, same value as 4.b. Slips: a minus in the formula (gives a negative value), cos split over the difference. Picture: `FunctionPlot` of cos (it is not a line, so cos does not distribute); a worked example sin(π/3 − π/6) = 1/2.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
