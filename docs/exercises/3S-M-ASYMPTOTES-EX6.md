# 3s-m-asymptotes-ex6

- Chapter: `3s-m.limites-et-asymptotes` (Limites et comportements asymptotiques, year 3s, mathematiques). Maths only: the JSON keeps `"section": "mathematiques"`.
- Subject: analysis
- Source: our own exercise, `3s-aa-asy-6` in `docs/exercises/3s/3s-analyse-a/M_LIMITES_ASYMPTOTES.md` (Exercice 2), batch D1 of D128 (`docs/content/D_BATCH1.md`).
- Model in the app: `3s-se-asymptotes-ex2` (the same function family √(x² + bx + c) with a conjugate, asymptotes at ±∞; its words pass the clarity and twin checks), `bac2024p-ex3` (f(x)/x and a branche parabolique), `bac2026c-ex4` (a sign by `fn_relation` with `rewriteGoals`).
- Question-id prefix: `as6` (`as6Q1a` … `as6Q4c`).
- Stage: 1 to 3 pass (`--stage 3 --fast`, 2026-12-08); waits for registration (batch D1).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie par f(x) = √(x² + x + 1) + x, et 𝒞 sa courbe dans un repère orthonormé.

1. Montrer que pour tout réel x : x² + x + 1 = (x + 1/2)² + 3/4. En déduire que f est définie sur ℝ et que √(x² + x + 1) > |x + 1/2|.
2. a) Calculer lim(x→+∞) f(x).
   b) Montrer que pour tout réel x : f(x) − (2x + 1/2) = (3/4) / (√(x² + x + 1) + x + 1/2).
   c) En déduire que la droite Δ : y = 2x + 1/2 est une asymptote à 𝒞 au voisinage de +∞, et que 𝒞 est au-dessus de Δ sur ℝ.
3. a) Montrer que pour tout x < 0 : f(x) = (1 + 1/x) / (−√(1 + 1/x + 1/x²) − 1).
   b) En déduire lim(x→−∞) f(x) et l'asymptote correspondante.
   c) Montrer que pour tout réel x : f(x) + 1/2 > 0. Interpréter.
4. Soit g la fonction définie sur ℝ par g(x) = x·f(x).
   a) Calculer lim(x→+∞) g(x)/x. Interpréter graphiquement.
   b) Montrer que pour tout réel x : g(x) + x/2 = x·(3/4) / (√(x² + x + 1) − x − 1/2).
   c) En déduire que lim(x→−∞) (g(x) + x/2) = −3/8, puis que la courbe de g admet une asymptote oblique au voisinage de −∞ dont on donnera une équation.

In the JSON: no `statement`; the paper's first part `intro` holds f as a `math` line (pinned, D113 rule 1); part 4's intro holds g(x) = x·f(x) with f.

### The questions: one app question per board step

Paper 1 has two claims (the canonical form, then the inequality): two app questions, 1.a and 1.b, as `bac2026c-ex4` splits its 1.a. All 11 are built; none is «Bientôt».

| Paper | Id | Template | Cards | What he writes or picks | Model question |
|---|---|---|---|---|---|
| 1 | `as6Q1a` | `fn_relation` x² + x + 1 > 0 on ℝ, `rewriteGoals` (x + 1/2)² + 3/4 | rewrite, compare, conclude | the canonical form (line); > 0 (relation line); f defined on ℝ (pick) | `la2_1b` |
| 1 | `as6Q1b` | `fn_relation` √(x² + x + 1) > \|x + 1/2\| on ℝ, `given` | rewrite, compare, conclude | \|x + 1/2\| = √((x + 1/2)²) (pick); the relation line; conclude (pick) | `la2_4a` |
| 2a | `as6Q2a` | `fn_limit_lines` f at +∞ = +∞ | rewrite, limit, interpret | no forme indéterminée, (+∞) + (+∞) (pick); +∞ (lim line); no horizontal asymptote (pick) | `la2_3a` |
| 2b | `as6Q2b` | `fn_rewrite` f(x) − (2x + 1/2) = (3/4)/(√… + x + 1/2), conjugate goals | idea, rewrite, conclude | the conjugate (pick); the lines (expr lines); conclude (pick) | `la2_4b` |
| 2c | `as6Q2c` | `fn_limit_lines` body f(x) − (2x + 1/2), at +∞, value 0, `given` | rewrite, limit, interpret | the fraction of 2b (line); 0 (lim line); Δ asymptote (pick); 𝒞 above Δ: the denominator > 0 by 1 (pick `p_position`) | `la2_4c` |
| 3a | `as6Q3a` | `fn_rewrite` on ]−∞, 0[, goal (x + 1)/(√… − x) | idea, rewrite, conclude | conjugate then divide by x with √(x²) = −x (pick); lines; conclude (pick) | `la2_4b` |
| 3b | `as6Q3b` | `fn_limit_lines` f at −∞ = −1/2, goal the 3a form | rewrite, limit, interpret | the 3a form (line); −1/2 (lim line); y = −1/2 horizontal asymptote at −∞ (pick) | `la2_3b` |
| 3c | `as6Q3c` | `fn_relation` f(x) + 1/2 > 0 on ℝ, `rewriteGoals` √((x + 1/2)² + 3/4) + (x + 1/2) | rewrite, compare, conclude | the sum with the canonical form of 1 (line); > 0 by 1 (relation line); 𝒞 above y = −1/2 (pick) | `la2_1b` |
| 4a | `as6Q4a` | `fn_limit_lines` g, body g(x)/x at +∞ = +∞, goal f(x) | rewrite, limit, interpret | g(x)/x = √(x² + x + 1) + x (lim line); +∞ (lim line); branche parabolique de direction (Oy) (pick) | `la2_3a` + `bac2024p-ex3` A1a2 |
| 4b | `as6Q4b` | `fn_rewrite` g(x) + x/2 = x·(3/4)/(√… − x − 1/2) | idea, rewrite, conclude | x(f(x) + 1/2) then the conjugate (pick); lines; conclude (pick) | `la2_4b` |
| 4c | `as6Q4c` | `fn_limit_lines` g, body g(x) + x/2 at −∞ = −3/8, `given` | rewrite, limit, interpret | divided by x (line); −3/8 (lim line); y = −x/2 − 3/8 oblique asymptote of g at −∞ (pick) | `la2_4d` |

### The numbers (engine)

All 11 graphs and their similar questions built on 2026-12-08 with the templates' own checks (scratch probe through `buildGraphFor`):

- `fn_relation`: x² + x + 1 = (x + 1/2)² + 3/4 > 0 on ℝ; √(x² + x + 1) > |x + 1/2| on ℝ; f(x) + 1/2 = √(x² + x + 1) + x + 1/2 > 0 on ℝ.
- `fn_limit_lines`: f → +∞ at +∞; f(x) − (2x + 1/2) → 0 at +∞ (from (3/4)/(√… + x + 1/2)); f → −1/2 at −∞ (from the 3a form); g(x)/x → +∞ at +∞; g(x) + x/2 → −3/8 at −∞.
- `fn_rewrite`: the 2b, 3a (checked on ]−∞, 0[ only), 4b identities hold; the known wrong forms (the conjugate with +, √(x²) taken as x) are wrong.
- The engine refused the intermediate goal (x + 1)/(√… − x) as a limit goal in 3b (it still holds a forme indéterminée); 3b keeps only the 3a form.
- The corrigé agrees with the engine (no typo found).

### Similar questions

Same family, other numbers, checked by stage 1: √(x² + 2x + 2) + x ((x + 1)² + 1; Δ : y = 2x + 1; limit −1 at −∞; h(x) + x → −1/2) and √(x² − 3x + 4) + x ((x − 3/2)² + 7/4; limit 3/2 at −∞; h(x) − 3x/2 → −7/8). Three twists use √(x² + 3x + 4) (2.a, 2.c and 4.a): the engine reads √(x² − 3x + 4) at +∞ as a forme indéterminée (x² − 3x), so those twists changed family (2.a at stage 4).

### Clear for a medium student

- 1.a: the fact is «a square plus a positive number is positive»; picture: the parabola of x² + x + 1 above the x-axis (`FunctionPlot`).
- 1.b: √ is increasing and x² + x + 1 is (x + 1/2)² plus a positive number; picture: the two curves √(x² + x + 1) and |x + 1/2|.
- 2.a, 3.b: (+∞) + (+∞) is no forme indéterminée; at −∞, (+∞) + (−∞) is one, so first transform (3.a), then read.
- 2.c, 4.c: the difference tends to 0 → asymptote; picture: the curve close to its line (`FunctionPlot` of a model, not our f).
- 4.a: g(x)/x → ∞ means a branche parabolique in the direction (Oy).

### New for the app

Nothing. `fn_rewrite` with `on` (Pack 0), `fn_relation` with `rewriteGoals`, `fn_limit_lines` with `body` all exist.

### Owner's answer

Parallel batch: nothing new, defaults used (2026-12-08).

## Decisions

Deviations from the printed exercise and from the plan (all inside existing templates, nothing new for the app):

- 1 (paper and 1.a): «définie **et continue** sur ℝ» instead of «définie sur ℝ», so the 1.a conclusion pick matches its model card (defined because > 0, continuous because a polynomial under a root).
- 1.b: the model's `p_deduce` pick (deduce the inequality from 1.a) is dropped; the question keeps rewrite (\|a\| = √(a²)), compare (line), conclude (pick).
- 3.b: the engine refuses (x + 1)/(√… − x) as a limit goal (forme indéterminée), so 3.b's only goal is the 3.a form.
- 3.c: its rewrite step writes f(x) + 1/2 with the canonical form of 1 under the root, √((x + 1/2)² + 3/4) + (x + 1/2). A plain «√… + x + 1/2» is the same line as the start, which the board does not credit, and the line cannot use the name f.
- 4.a: g(x)/x = √(x² + x + 1) + x is a written limit line (stage 4: as a pick, the graph's `limit_form` node was never credited by a line).
- The model's car-and-antenna story is gone everywhere: the help examples use h(x) = √(x² + 4x + 5) + x, k (the same h, for 3.c) and q(x) = x(√(x² + 4x + 13) + x), never our numbers.
- New own errors (in `3s-m-asymptotes-ex6.misconceptions.json`): `as6_sign_condition`, `mut.as6_abs_forgotten`, `mut.as6_half_sign`, `as6_asym_wrong_side`, `as6_asym_vertical`, `as6_divide_twice`, `as6_branch_oblique`, `as6_branch_axis`, `as6_asym_no_constant`; the others are the model's, with our signatures.

## Open questions

- Word choices to confirm with the teacher: «la racine» for √(x² + x + 1) in derja runs; «البسط / المقام» for the two parts of a fraction (D122); «droite مايلة» for a slanted line; «la quantité conjuguée» kept in French.

## Tutor notes

For `TUTOR_NOTES['3s-m-asymptotes-ex6']` in `src/ai/packs/notes.ts` (stage 4, one exercise at a time). English, `hybridOnly: true`. f(x) = √(x² + x + 1) + x, with x² + x + 1 = (x + 1/2)² + 3/4; g(x) = x·f(x). Asymptotes of f: Δ : y = 2x + 1/2 at +∞ (curve above), y = −1/2 at −∞ (curve above). g: parabolic branch (Oy) at +∞, oblique asymptote y = −x/2 − 3/8 at −∞.

- **as6Q1a** (canonical form, f defined and continuous): complete the square, the rest is 3/4 > 0. Picture: FunctionPlot of x² + x + 1 on [−3, 2], the parabola never reaches the x-axis. Slip: (x + 1/2)² + 1 (forgetting the 1/4 already inside the square).
- **as6Q1b** (√(x² + x + 1) > |x + 1/2|): |a| = √(a²); 3/4 more under an increasing root makes it strictly bigger. Picture: FunctionPlot of √(x² + x + 1) − |x + 1/2| on [−6, 5], always above 0. Slips: |x + 1/2| = x + 1/2, or (x + 1/2)².
- **as6Q2a** (limit at +∞): no forme indéterminée, (+∞) + (+∞). Picture: FunctionPlot of f on [−1, 8]. An infinite limit gives no horizontal asymptote.
- **as6Q2b** (f(x) − (2x + 1/2) as a fraction): it is √(x² + x + 1) − (x + 1/2); multiply and divide by the sum, which is > 0 by 1.b (√ > |x + 1/2| ≥ −(x + 1/2)). The numerator is 3/4. No picture; show (a − b)(a + b) on √10 − 3. Slips: squaring the difference, a plus between the squares, excluding x = −1/2.
- **as6Q2c** (Δ asymptote at +∞, 𝒞 above Δ): 3/4 over something → +∞ gives 0; the fraction is positive for every x, so 𝒞 is above Δ on ℝ. Picture: FunctionPlot of f(x) − (2x + 1/2) on [−4, 12], positive and → 0. Slip: the limit is the numerator 3/4.
- **as6Q3a** (the form for x < 0): conjugate, then √(x² + x + 1) = −x√(1 + 1/x + 1/x²) because x < 0, then divide by x. Slips: √(x²) = x (loses the minus), stating it for x > 0.
- **as6Q3b** (limit at −∞, y = −1/2): at −∞ the first writing is (+∞) + (−∞); the 3.a form gives 1/(−1 − 1) = −1/2. Picture: FunctionPlot of f on [−20, 2], the curve flattens on the left. Slips: 0, +1/2 (sign), calling the asymptote valid at +∞ too, or vertical.
- **as6Q3c** (f(x) + 1/2 > 0, 𝒞 above y = −1/2): f(x) + 1/2 = √((x + 1/2)² + 3/4) + (x + 1/2) > |x + 1/2| + (x + 1/2) ≥ 0, since |a| + a ≥ 0. Picture: FunctionPlot of f on [−15, 2] with an hline at −1/2. Slips: «below», «cuts the line far left», reading the position from the limit.
- **as6Q4a** (g(x)/x at +∞, parabolic branch): g(x)/x = f(x) for x ≠ 0, and f → +∞ by 2.a, so a parabolic branch of direction (Oy). Picture: FunctionPlot of g on [−1, 6], climbing faster than any line. Slips: oblique asymptote, direction (Ox), dividing f(x) by x again.
- **as6Q4b** (g(x) + x/2 as a fraction): g(x) + x/2 = x(√(x² + x + 1) + x + 1/2); multiply and divide by √(x² + x + 1) − x − 1/2, > 0 by 1.b (√ > |x + 1/2| ≥ x + 1/2). The top is (3/4)x. Slip: excluding x = 0 (x is on top, not below).
- **as6Q4c** (limit −3/8 at −∞, oblique asymptote of g): for x < 0 divide top and bottom by x with √(x² …) = −x√(…); the bottom → −2, so (3/4)/(−2) = −3/8; hence g(x) − (−x/2 − 3/8) → 0. Picture: FunctionPlot of g(x) + x/2 on [−30, −1] with an hline at −3/8. Slips: y = −3/8 horizontal, y = −x/2 without the constant, +3/8.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
