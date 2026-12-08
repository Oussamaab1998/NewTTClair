# 3s-asymptotes-ex4

- Chapters (shared, D128): `3s-se.limites-et-asymptotes`, `3s-m.limites-et-asymptotes`, `3s-st.notion-de-limite`, `3s-si.limites-continuite` (no `section` in the JSON)
- Index id `3s-aa-asy-4`, question prefix `as4`, batch D1 round 2
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH04_LIMITES_COMPORTEMENTS_ASYMPTOTIQUES.md#exercice-4` (with its corrigé)
- Model in the app: `3s-se-asymptotes-ex1` (same kinds of questions: polynomial and rational limits at ±∞, one-sided limits at a pole, the conjugate, limits of f, position). Structure copied from it; its words pass the twins check, and the few unclear words it still has (المنحنى, القيمة, النقطة, الجذر) are replaced by French runs.
- Stage: 3 (stages 1 to 3 green with `--fast`, waits to register)

## Stage 0: the plan

### The exercise, as printed

1. Calculer les limites suivantes.
   a) lim(x→+∞) (−3x³ + x − 4)
   b) lim(x→−∞) (2x² − x + 1) / (x² + 3)
   c) lim(x→+∞) (x + 5) / (x² − 1)
   d) lim(x→−2⁻) (3x − 1) / (x + 2) et lim(x→−2⁺) (3x − 1) / (x + 2)
   e) lim(x→+∞) (√(x² + 1) − x)
2. Interpréter graphiquement les résultats du 1. b), c) et d).
3. Soit f la fonction définie sur ℝ \ {3} par f(x) = (2x − 1) / (x − 3), et 𝒞 sa courbe.
   a) Calculer les limites de f en −∞, en +∞, à gauche et à droite en 3. En déduire les asymptotes à 𝒞.
   b) Montrer que pour tout x ≠ 3 : f(x) − 2 = 5 / (x − 3). En déduire la position de 𝒞 par rapport à son asymptote horizontale.

No `statement` (the paper starts with «1.»). Each paper part opens with its expression or its function as a `math` line (rule 1).

### The questions (12 board questions)

Question 2 has no board question of its own: like the model, each limit's interpretation is its last pick (`c_interpret`), shown as the paper's sub «2» under 1.b, 1.c and 1.d.

| id | paper | template | engine args (checked when the graph is built) | uses |
|---|---|---|---|---|
| as4Q1a | 1.a | `fn_limit_lines` | `-3x^3+x-4`, at `+inf`, value `-inf`, goal `x^3(-3+1/x^2-4/x^3)` | — |
| as4Q1b | 1.b + 2 | `fn_limit_lines` | `(2x^2-x+1)/(x^2+3)`, `-inf` → `2`, goal `(2-1/x+1/x^2)/(1+3/x^2)`; interpret y = 2 near −∞ | — |
| as4Q1c | 1.c + 2 | `fn_limit_lines` | `(x+5)/(x^2-1)`, `+inf` → `0`, goal `(1/x+5/x^2)/(1-1/x^2)`; interpret y = 0 near +∞ | — |
| as4Q1d1 | 1.d | `fn_limit_lines` | `(3x-1)/(x+2)`, at −2 left → `+inf` (no forme indéterminée: the rewrite card is a pick) | — |
| as4Q1d2 | 1.d + 2 | `fn_limit_lines` | same, right → `-inf`; interpret x = −2 vertical | as4Q1d1 |
| as4Q1e | 1.e | `fn_limit_lines` | `sqrt(x^2+1)-x`, `+inf` → `0`, goal `1/(sqrt(x^2+1)+x)` (the conjugate) | — |
| as4Q3a1 | 3.a | `fn_limit_lines`, name f | f at `-inf` → `2`, goal `(2-1/x)/(1-3/x)`; interpret y = 2 near −∞ | — |
| as4Q3a2 | 3.a | same | f at `+inf` → `2`; interpret y = 2 near +∞ | as4Q3a1 |
| as4Q3a3 | 3.a | same | f at 3 left → `-inf` | — |
| as4Q3a4 | 3.a | same | f at 3 right → `+inf`; interpret x = 3 vertical | as4Q3a3 |
| as4Q3b1 | 3.b | `fn_rewrite` | ref `(2x-1)/(x-3)-2`, target `5/(x-3)`, goal `(2x-1-2(x-3))/(x-3)`, exclude 3, known wrong `-7/(x-3)` (−2(x − 3) distributed as −2x − 6) | — |
| as4Q3b2 | 3.b | `fn_equiv` | `5/(x-3)`, start `5/(x-3)>0`, goal `x>3`; conclusion pick: above on ]3 ; +∞[, below on ]−∞ ; 3[ | as4Q3b1 |

All numbers come from the engine: every graph above was built by `buildGraphFor` (probe in the session scratchpad), and the corrigé agrees with each value (−∞, 2, 0, +∞/−∞ at −2, 0, 2, 2, −∞/+∞ at 3, 5/(x − 3)). No official-correction typo.

Steps on the board (as the model): read the order word; plan (3 cards: les termes / la limite / le sens); the rewrite line (factorise, or the conjugate) then the limit line, or, at a pole, a pick on the signs (numerator → number, denominator → 0⁺ or 0⁻) then the limit line; the interpretation pick; a `FunctionPlot` of the expression with its asymptote marker (`hline`/`vline`) after the interpretation; the recipe; two similar questions (same, twist).

Clear for a medium student: the fact that decides is the term of highest degree (1a, 1b, 1c, 3a1-2), the sign of the denominator near the pole (1d, 3a3-4), the conjugate (1e), the sign of 5/(x − 3) (3b2). The picture is the curve with its asymptote. Hard steps split: factorise first (line), then the limit (line).

### Nothing new for the app

parallel batch: nothing new, defaults used. Only existing templates (`fn_limit_lines`, `fn_rewrite`, `fn_equiv`), `FunctionPlot`, existing shared slips (`mut.inf_sign`, `mut.leading_sign`, `mut.fi_as_one`, `mut.fi_as_value`), and the exercise's own misconceptions file (one new slip `mut.minus_distrib` for 3b1).

- The owner's answer: parallel batch: nothing new, defaults used.

## Decisions

- 1.e is one question: the conjugate line then the limit line (`fn_limit_lines` with the conjugate as goal), as the gap map's note says. The intermediate form (x² + 1 − x²)/(…) still holds a forme indéterminée for the engine, so only the final form 1/(√(x² + 1) + x) is a goal.
- 3.a «En déduire les asymptotes» is the interpretation pick of as4Q3a2 (y = 2) and as4Q3a4 (x = 3).

## Tutor notes

For `TUTOR_NOTES['3s-asymptotes-ex4']` (stage 4, one session at a time; not written into `src/ai/packs/notes.ts` by this session). English, for the model, `hybridOnly: true`. Each names the picture and the component.

- as4Q1a: −3x³ + x − 4 at +∞ is −∞ + ∞, a forme indéterminée; factorise by x³: x³(−3 + 1/x² − 4/x³), the bracket → −3, x³ → +∞, so −∞. The slip is the sign (+∞, mut.leading_sign). Picture: FunctionPlot of `expr:-3x^3+x-4` on [−1, 3], the right branch falling; no asymptote marker (no horizontal asymptote).
- as4Q1b: (2x² − x + 1)/(x² + 3) at −∞ is ∞/∞; factorise x² top and bottom, read 2/1 = 2; ∞/∞ = 1 is the slip (mut.fi_as_one). Question 2: y = 2 horizontal asymptote at −∞. Picture: FunctionPlot on [−14, −1] with an `hline` marker at 2.
- as4Q1c: (x + 5)/(x² − 1) at +∞; factorise x² (the bottom's degree): (1/x + 5/x²)/(1 − 1/x²) → 0/1 = 0; slip ∞/∞ = 1 (mut.fi_as_one). Question 2: y = 0 (the x-axis) horizontal asymptote at +∞. Picture: FunctionPlot on [2, 16] with an `hline` marker at 0.
- as4Q1d1 / as4Q1d2: (3x − 1)/(x + 2) near −2: top → −7 (negative), bottom → 0⁻ on the left, 0⁺ on the right; limits +∞ and −∞ (the sign of the top flips the usual reading; mut.inf_sign). Question 2 (on 1d2): x = −2 vertical asymptote, both sides. Picture: FunctionPlot on [−8, 4] with a `vline` marker at −2.
- as4Q1e: √(x² + 1) − x at +∞ is +∞ − ∞; multiply and divide by the quantité conjuguée √(x² + 1) + x: 1/(√(x² + 1) + x), bottom → +∞, so 0. Slip: √(x² + 1) ≈ x + 1, giving 1 (mut.sqrt_split_lim). Meaning: the vertical gap between the curve of √(x² + 1) and the line y = x tends to 0, so y = x is an asymptote at +∞ (not y = 0, interpretation_misplaced). Picture: FunctionPlot of `expr:sqrt(x^2+1)` on [0, 6] (the line y = x is not drawn by the component; describe it).
- as4Q3a1 / as4Q3a2: f(x) = (2x − 1)/(x − 3) at −∞ and +∞: factorise x, (2 − 1/x)/(1 − 3/x) → 2; slip 1 (mut.fi_as_one). «En déduire»: y = 2 horizontal asymptote at −∞ and +∞ (said on 3a2). Picture: FunctionPlot of f on [−20, −1] then [5, 24] with an `hline` marker at 2.
- as4Q3a3 / as4Q3a4: f near 3: top → 5, bottom → 0⁻ / 0⁺, limits −∞ / +∞; x = 3 vertical asymptote (said on 3a4). Picture: FunctionPlot of f on [−3, 9] with a `vline` marker at 3.
- as4Q3b1: show f(x) − 2 = 5/(x − 3) for x ≠ 3: start from f(x) − 2, write 2 = 2(x − 3)/(x − 3), top 2x − 1 − 2x + 6 = 5. Slips: −2(x − 3) as −2x − 6 giving −7/(x − 3) (mut.minus_distrib), subtracting 2 from the top only (sub_top_only), starting from the target (start_from_target), «for every real» (pole_forgotten), dropping the −2 (minus_two_dropped). No curve; a numeric check at x = 4 (f(4) − 2 = 5 = 5/1) helps.
- as4Q3b2: the sign of f(x) − 2 = 5/(x − 3): top positive, so the sign of x − 3; 5/(x − 3) > 0 ⇔ x > 3. 𝒞 above y = 2 on ]3 ; +∞[, below on ]−∞ ; 3[, no common point. Slips: reading the sign of f(x) (position_sign_of_f), «always positive» (den_sign_ignored), above/below swapped (position_reversed), meeting at 3 (meet_at_pole). Picture: FunctionPlot of f on [−7, 13] with a `vline` at 3 and an `hline` at 2.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
