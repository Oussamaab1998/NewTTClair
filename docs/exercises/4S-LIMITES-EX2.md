# 4s-limites-ex2

- Index id: `4s-aa-lim-2`; question prefix `lc2`; batch D2, round 2.
- Chapters (shared, D128, no `section`): `4s-se.continuite-et-limites` (first), `4s-m.continuite-et-limites`, `4s-st.continuite-et-limites`, `4s-si.limites-de-fonctions`, `4s-si.continuite`.
- Subject: analysis
- Source: our own exercise, `docs/exercises/4s/4s-analyse-a/LIMITES_CONTINUITE.md#exercice-2` (values checked by `check_limites_continuite.py`).
- Models in the app: `4s-derivabilite-ex1` (conjugate rewrite, oblique asymptote, f(x) − x), `4s-derivabilite-ex2` (unique solution as a proof chain), `3s-etude-ex3` (fn_variation with top2, curve_read count cases), `3s-nombre-derive-ex3` (analysis_small at a junction).
- Stage: 0 → 3 (parallel batch).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ℝ par f(x) = x + 1 + √(x² + 1) si x ≤ 0 et f(x) = (x³ + 2)/(x² + 1) si x > 0. On note 𝒞_f sa courbe dans un repère orthonormé.

1) a) Montrer que pour tout x ≤ 0, x + √(x² + 1) = 1/(√(x² + 1) − x). b) En déduire lim f(x) quand x → −∞. Interpréter graphiquement le résultat.
2) a) Vérifier que pour tout x > 0, f(x) = x + (2 − x)/(x² + 1). b) En déduire que Δ : y = x est une asymptote à 𝒞_f au voisinage de +∞. c) Étudier la position relative de 𝒞_f et Δ sur ]0, +∞[.
3) Montrer que f est continue en 0, puis que f est continue sur ℝ.
4) a) Montrer que f est strictement croissante sur ]−∞, 0]. b) Vérifier que pour tout x > 0, f′(x) = x(x − 1)(x² + x + 4)/(x² + 1)². c) Dresser le tableau de variation de f.
5) a) Montrer que l'équation f(x) = 5/2 admet une unique solution α dans ℝ. b) Vérifier que 2,5 < α < 2,75.
6) a) Montrer que f(x) = 3/2 admet exactement deux solutions, que l'on calculera. b) Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

No `statement` (the paper starts with the function: it goes in the part's `intro` as its math line, pinned on every step).

### The questions: one app question per board step (14)

| id | paper | template (cards) | what he writes / picks | uses |
|---|---|---|---|---|
| lc2Q1a | 1.a | `fn_rewrite` given (idea, rewrite, conclude) | pick «multiplier par la quantité conjuguée»; line x + √(x²+1) = … ending 1/(√(x²+1) − x); pick conclusion | – |
| lc2Q1b | 1.b | `fn_limit_lines` at −∞ (rewrite, limit, interpret) | line: the 1.a form + 1; line lim = 1; pick y = 1 asymptote at −∞ | 1.a |
| lc2Q2a | 2.a | `fn_rewrite` given (idea, rewrite, conclude) | pick «même dénominateur»; line from the right side to (x³+2)/(x²+1); pick | – |
| lc2Q2b | 2.b | `fn_limit_lines` body f(x) − x at +∞ (rewrite, limit, interpret) | line: factorise by x² top and bottom; line lim = 0; pick Δ asymptote | 2.a |
| lc2Q2c | 2.c | `fn_equiv` on ]0, +∞[ (rewrite, solve, conclude) | pick «signe de f(x) − x = signe de 2 − x»; ⇔ chain to x < 2; pick position (above ]0,2[, cuts at (2 ; 2), below ]2,+∞[) | 2.a |
| lc2Q3 | 3 | `analysis_small` continuity (left, right, value, conclude) | line lim 0⁻ = 2; line lim 0⁺ = 2; line f(0) = 2; conclude = proof chain (continue en 0; each formula continuous on its interval; so on ℝ) | – |
| lc2Q4a | 4.a | `fn_relation` (rewrite, compare, conclude) | pick f′(x) = 1 + x/√(x²+1) (one sentence: dérivée of √u); line rewrite to (√(x²+1) + x)/√(x²+1) > 0; pick «strictement croissante sur ]−∞, 0]» (continuous at 0) | 3 |
| lc2Q4b | 4.b | `fn_derivative` given (rule, inner, derive) | pick quotient rule; line v′(x) = 2x; lines to x(x − 1)(x² + x + 4)/(x² + 1)² | – |
| lc2Q4c | 4.c | `fn_variation` top + top2 with `expr2` (sign, top, top2, ends, table) | pick signs; line f(1) = 3/2 (right formula); line f(0) = 2 (left formula); pick ends (1 at −∞, +∞ at +∞); pick table | 1.b, 2.b, 4.a, 4.b |
| lc2Q5a | 5.a | `fn_variation` on [1, +∞[ (sign, top, ends, table) | pick «sur ]−∞, 1], f(x) ≤ 2 < 5/2»; line f(1) = 3/2; pick f([1, +∞[) = [3/2, +∞[; table card = proof chain (continue, strictement croissante, 5/2 ∈ [3/2, +∞[ → unique α) | 4.c |
| lc2Q5b | 5.b | `fn_encadrement` g = f − 5/2 on [2,5 ; 2,75], amplitude 1/4 (tvi, signs, frame, conclude) | as `3s-continuite-ex2` Q3b | 5.a |
| lc2Q6a | 6.a | `fn_equiv` on ]−∞, 0] (rewrite, solve, conclude) | pick «sur ]0, +∞[, 3/2 est le minimum, atteint seulement en 1»; ⇔ chain √(x²+1) = 1/2 − x, x² + 1 = 1/4 − x + x², x = −3/4; pick S = {−3/4 ; 1} | 4.c |
| lc2Q6b1 | 6.b (m < 3/2) | `curve_read` pieces, count cases (look, read1-3, conclude) | m < 1: 0; m = 1: 0; 1 < m < 3/2: 1 | 4.c |
| lc2Q6b2 | 6.b (m > 3/2) | `curve_read` pieces, count cases (look, read1-3, conclude) | 3/2 < m < 2: 3; m = 2: 2; m > 2: 1 (m = 3/2: 2 comes from 6.a) | 4.c, 6.a |

6.b is split in two (seven cases are too many cards for one plan). The «J'écris seul» sheet shows the same lines and picks; no `curve_draw` step.

### The numbers (engine, probed on 2026-12-10 with `buildGraphFor`)

- lim −∞ of x + 1 + √(x² + 1) = 1 (`fn_limit_lines`, goal 1/(√(x²+1) − x) + 1 accepted as FI-free).
- lim +∞ of f(x) − x = 0 (goal (2/x² − 1/x)/(1 + 1/x²); the bare (2 − x)/(x² + 1) is refused as still ∞/∞).
- f(0) = 2, lim 0⁻ = lim 0⁺ = 2, continuous (`analysis_small` continuous: true accepted).
- f′ on ]0, +∞[: target x(x − 1)(x² + x + 4)/(x² + 1)² checked against the derivative (`fn_derivative`).
- f(1) = 3/2 (top), f(0) = 2 (top2 on `expr2` = left formula).
- α: g(2,5) = 141/58 − 5/2 < 0, g(2,75) = 1459/548 − 5/2 > 0 (`fn_encadrement` accepted [2.5, 2.75], amplitude 1/4).
- f(x) = 3/2 on ]−∞, 0]: x = −3/4 (`fn_equiv` accepted the chain with the squaring step).
- Counts of f(x) = m (`curve_read`, all seven cases confirmed by the engine): 0 for m ≤ 1, 1 for 1 < m < 3/2, 2 for m = 3/2, 3 for 3/2 < m < 2, 2 for m = 2, 1 for m > 2. Same as the corrigé.

### Steps, facts, pictures (D113)

- 1.a/1.b: fact «(√(x²+1) − x) → +∞ en −∞, donc 1/(…) → 0»; picture FunctionPlot of the left formula with the line y = 1.
- 2.a/2.b/2.c: fact «f(x) − x = (2 − x)/(x² + 1) → 0»; picture FunctionPlot of f with Δ drawn as the curve y = x (FunctionPlot has no oblique marker: a second plotted curve named Δ is not possible, so a model with its own letter is used in help).
- 3: PiecewiseJoin-like picture = FunctionPlot of the two formulas near 0.
- 4/5/6: the variation table; FunctionPlot of f with horizontal markers y = m (5/2, 3/2, 2, 1).

### New for the app

Nothing. Parallel batch: nothing new, defaults used.

### Owner's answer

parallel batch: nothing new, defaults used (2026-12-10).

## Decisions

- 2026-12-10, while building (parallel batch, defaults):
  - 6.b is split in two questions, lc2Q6b1 (m < 3/2: three cases) and lc2Q6b2 (m > 3/2: three cases). A plan has at most 5 cards and `curve_read` always keeps `look` and `conclude`, so lc2Q6b2 does not read m = 3/2 again: it is the result of 6.a, shown as a line of its skeleton and inside the right conclusion card.
  - 2.a: the rewrite line starts from x + (2 − x)/(x² + 1) and ends at (x³ + 2)/(x² + 1) (`ref`/`target` swapped): a line written from f(x) toward the other side was only «support».
  - 3: the conclude card is a proof chain (`lc2Q3.proof`: continue en 0, each formula continuous on its interval, so continuous on ℝ).
  - 4.a: f′(x) is a pick (the `rewrite` card of `fn_relation`); he writes the sign line.
  - 4.b: the derive goals keep only the developed and factored forms (the rule form as a goal made the derive line «unexplained»).
  - 4.c / 5.a: the value lines are bare, (1³ + 2)/(1² + 1) = 3/2 and 0 + 1 + √(0² + 1) = 2; a line starting «f(1) =» is not read.
  - 5.a: the `table` card is a proof chain (`lc2Q5a.proof`: no solution on ]−∞, 1]; bijection of [1, +∞[ onto [3/2, +∞[; 5/2 inside, so one α; so one α in ℝ).
  - 6.a: `fn_equiv` keeps only the goal x = −3/4, so the chain must reach x (with the middle forms as goals, the first ⇔ line already closed the step).
  - Pictures with two formulas: `FunctionPlot` has no piecewise function, so each picture of f is two stages (left formula, right formula) with markers.
  - Help models: g, h, v (never f): √(x² + 4) + x, 3 + 4/(x² + 4), x + 3/(x² + 3), (3 − x)/(x² + 3), x + 5/(x² + 4), √(x² + 9), x + √(x² + 3), x³ − 12x, (x³ + 6)/(x² + 2), x³ + 2x − 5, x² − 4x + 7, x + √(x² + 9).

## Tutor notes

Write these into `TUTOR_NOTES['4s-limites-ex2']` at registration (English, `hybridOnly: true`).

- **lc2Q1a** (conjugate, x ≤ 0):
  - Picture: `FunctionPlot` of g(x) = √(x² + 4) + x on [−6, 2].
  - What it shows: far left, x and the root almost cancel; multiplying by the conjugate turns the difference into a number over a sum.
  - Slips: the root of a sum split into a sum of roots, a plus kept in the conjugate.
- **lc2Q1b** (lim at −∞ = 1, asymptote y = 1):
  - Pictures: `FunctionPlot` of √(x² + 4) + x, then of 3 + 4/(x² + 4) with an hline marker at 3.
  - What it shows: the 1.a form has no forme indéterminée: 1 over something → +∞ goes to 0, so f → 1.
  - Slips: −∞ + ∞ treated as a number, the asymptote written x = 1.
- **lc2Q2a** (f(x) = x + (2 − x)/(x² + 1)):
  - Picture: `FunctionPlot` of h(x) = x + 5/(x² + 4).
  - What it shows: one common denominator, x multiplied by the whole denominator.
  - Slips: x not multiplied by x² + 1, the equality claimed on all ℝ.
- **lc2Q2b** (Δ : y = x asymptote at +∞):
  - Picture: `FunctionPlot` of h(x) = x + 3/(x² + 3).
  - What it shows: f(x) − x → 0 after dividing top and bottom by x².
  - Slips: −x/x² read as −1, «limit 0» read as the asymptote y = 0.
- **lc2Q2c** (position: above on ]0, 2[, below on ]2, +∞[):
  - Picture: `FunctionPlot` of (3 − x)/(x² + 3) with an hline at 0.
  - What it shows: the sign of the gap is the sign of 2 − x since x² + 1 > 0.
  - Slips: the sign of f(x) instead of f(x) − x, above and below swapped.
- **lc2Q3** (continuity at 0 and on ℝ):
  - Picture: `FunctionPlot` in two stages (left formula on [−3, 0], right formula on [0, 3]) with a point marker at 0; help model √(x² + 9).
  - What it shows: both one-sided limits and f(0) are 2; each formula is continuous on its interval.
  - Slips: one formula used on both sides, two equal limits believed enough without f(0).
- **lc2Q4a** (f strictly increasing on ]−∞, 0]):
  - Picture: `FunctionPlot` of g(x) = x + √(x² + 3).
  - What it shows: √(x² + 1) > |x|, so √(x² + 1) + x > 0 even for x < 0.
  - Slips: u′ forgotten in (√u)′, the 2 of 2√u forgotten.
- **lc2Q4b** (f′ on ]0, +∞[):
  - Picture: `FunctionPlot` of h(x) = (x³ + 6)/(x² + 2), and of v(x) = x² + 2 for v′.
  - What it shows: (u/v)′ = (u′v − uv′)/v², then develop and factor by x.
  - Slips: u′/v′, a plus in the numerator, v not squared.
- **lc2Q4c** (table: 1 ↗ 2 ↘ 3/2 ↗ +∞):
  - Picture: `FunctionPlot` of g(x) = x³ − 12x.
  - What it shows: the sign of x − 1 decides on ]0, +∞[; f(0) comes from the left formula, f(1) from the fraction.
  - Slips: x − 1 sign missed on ]0, 1[, denominator dropped in f(1), the wrong formula at 0.
- **lc2Q5a** (unique α in ℝ):
  - Picture: `FunctionPlot` in two stages with an hline at 5/2; help model x³ − 12x with k = 20.
  - What it shows: on ]−∞, 1] the maximum 2 is below 5/2; on [1, +∞[ f is a bijection onto [3/2, +∞[.
  - Slips: «increasing so a solution», the image confused with the interval, the theorem applied on all ℝ.
- **lc2Q5b** (2,5 < α < 2,75):
  - Picture: `FunctionPlot` of h(x) = x³ + 2x − 5 on [1, 2] with an hline at 0.
  - What it shows: g = f − 5/2 changes sign between 2,5 and 2,75.
  - Slips: f(2,5) compared with 0 instead of 5/2, α taken equal to a bound.
- **lc2Q6a** (f(x) = 3/2: −3/4 and 1):
  - Picture: `FunctionPlot` in two stages with an hline at 3/2; help models x² − 4x + 7 and x + √(x² + 9).
  - What it shows: on the right 3/2 is the minimum (one solution, 1); on the left isolate the root and square (1/2 − x > 0).
  - Slips: two solutions counted at the minimum, 3/4 instead of −3/4.
- **lc2Q6b1** (m ≤ 1: 0; 1 < m < 3/2: 1):
  - Picture: `FunctionPlot` in two stages with hlines at 1, 3/2, 2; help model x² − 4x + 7 (minimum 3).
  - What it shows: count the intersections of y = m with the curve on each monotone interval of the table.
  - Slips: the line x = m, the limit 1 counted as reached.
- **lc2Q6b2** (3/2: 2; ]3/2, 2[: 3; 2: 2; m > 2: 1):
  - Picture: same two-stage plot.
  - What it shows: between the minimum and the maximum the line cuts all three monotone pieces; at 2 it touches at 0 and cuts once after 1.
  - Slips: the left piece forgotten (2 instead of 3), m = 2 counted once.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
