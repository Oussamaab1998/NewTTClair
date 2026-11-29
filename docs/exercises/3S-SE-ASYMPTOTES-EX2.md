# 3s-se-asymptotes-ex2

- Chapter: `3s-se.limites-et-asymptotes` (Limites et comportements asymptotiques, year 3s, sciences-experimentales)
- Subject: analysis
- Source: our own exercise bank, «Exercice 2 — Problème : distance d'une voiture à une antenne» in `docs/exercises/3se/T1_CH04_LIMITES_COMPORTEMENTS_ASYMPTOTIQUES.md` (values checked by `docs/exercises/3se/check_t1_ch04.py`, 15,052 checks passed on 2026-11-29)
- Model in the app: `4s-m-ln-ex1` / `4s-m-exp-ex1` (limit and relation lines), words copied only from those and `bac2022c-ex4`
- Question id prefix: `la2`
- Stage: 1 to 3 pass (`check:exercise --stage 3 --fast`, 2026-11-29); ready to register, waiting for its turn for stages 4 and 5

## Stage 0: the plan

### The exercise, in French (as the app prints it)

Statement: «Le plan est muni d'un repère orthonormé (O, i⃗, j⃗) ; l'unité est le kilomètre. Une route rectiligne est représentée par l'axe des abscisses. Une antenne est placée au point A(−1, 2). Une voiture roule sur la route ; quand elle est au point M(x, 0), on note f(x) la distance AM. On note (C) la courbe représentative de f dans un autre repère orthonormé.»

**Changed from the bank: the function is called f, not d** (owner question 1). The line readers and every function template only read the letters f, g, h, u, v, φ, ψ (`src/method/lineChain.ts`, `templatesLimit.ts`, `templatesRelation.ts`, `templatesFunction.ts`): a line «d(x) ≥ 2» would not read. Allowing `d` is a shared change (four regexes), so it is not done here.

Paper (one part, its opening pins `f(x) = \sqrt{x^{2} + 2x + 5}` from question 1.b on; 1.a pins `AM`):

| id | label | wording |
|---|---|---|
| la2_1a | 1.a | Montrer que pour tout réel x : f(x) = √(x² + 2x + 5). |
| la2_1b | 1.b | Justifier que f est définie et continue sur ℝ. |
| la2_2a | 2.a | Montrer que f(−2 − x) = f(x) ; en déduire que la droite x = −1 est un axe de symétrie de (C). Interpréter pour la voiture. |
| la2_2b | 2.b | Montrer que f(x) ≥ 2 ; position de la voiture où la distance est minimale. |
| la2_3a | 3 | Calculer lim(x→+∞) f(x). |
| la2_3b | 3 | Calculer lim(x→−∞) f(x). |
| la2_4a | 4.a | Montrer que f(x) > \|x + 1\| ; en déduire f(x) + x + 1 > 0 et f(x) − x − 1 > 0. |
| la2_4b | 4.b | Montrer que f(x) − (x + 1) = 4 / (f(x) + x + 1). |
| la2_4c | 4.c | Δ : y = x + 1 asymptote à (C) en +∞ ; position de (C) par rapport à Δ. |
| la2_4d | 4.d | Δ′ : y = −x − 1 asymptote à (C) en −∞ ; Δ et Δ′ symétriques par rapport à x = −1. |
| la2_5a | 5.a | (x ≥ −1, HM = x + 1) f(x) − HM < 0,1 ⟺ x > 18,95. Interpréter. |
| la2_5b | 5.b | Sans racine carrée, un encadrement de f(25) d'amplitude 0,1. |

### Each question: template, engine check, steps, the fact that decides, the picture

Every template was built with these arguments on 2026-11-29 (scratch script, `buildGraphFor`): all build; the lines below were judged accepted by `judgeRelationLine`.

1. **la2_1a** `fn_rewrite` ref `sqrt((x-(-1))^2+(0-2)^2)`, target `sqrt(x^2+2x+5)`, goal `sqrt((x+1)^2+4)`. Cards: idea (pick: the distance formula AM = √((x_M − x_A)² + (y_M − y_A)²)), rewrite (lines), conclude (pick). Fact: the distance formula. Picture: none needed (the formula is the picture); help level 2 example with other points.
2. **la2_1b** `fn_relation` lhs `x^2+2x+5` > 0 on ℝ, rewriteGoals `(x+1)^2+4`. Cards: rewrite (lines, the canonical form), compare (lines), conclude (pick: «définie et continue sur ℝ», copy). Fact: a square is ≥ 0, so (x + 1)² + 4 ≥ 4 > 0. Picture: FunctionPlot of x² + 2x + 5 above the x-axis.
3. **la2_2a** `fn_rewrite` ref `sqrt((-2-x)^2+2(-2-x)+5)`, target `sqrt(x^2+2x+5)`, goals `sqrt((-x-1)^2+4)`, `sqrt((x+1)^2+4)`. Cards: idea, rewrite (lines), conclude (pick: the axis x = −1). Extra pick after conclude: the car's meaning (two places symmetric about H are at the same distance). Fact: (−x − 1)² = (x + 1)². Picture: FunctionPlot of f on [−6, 4] with a vline at −1.
4. **la2_2b** `fn_relation` f(x) ≥ 2 (given). Lines: f(x) = √((x+1)² + 4) ≥ √4 = 2. Conclude pick: minimum 2 km at x = −1 (the car at H). Value `f_min` = fnAt(f, −1) = 2. Fact: the square is 0 only at x = −1. Picture: FunctionPlot with point (−1, 2) and hline y = 2.
5. **la2_3a** `fn_limit_lines` f at +∞ = +∞, no forme indéterminée: the rewrite card is a pick («pas de forme indéterminée»), then the value line, interpret pick. Fact: every term of x² + 2x + 5 goes to +∞. Picture: FunctionPlot of f on [−1, 10].
6. **la2_3b** `fn_limit_lines` f at −∞ = +∞; the engine finds (+∞) + (−∞) inside the root, so the rewrite is lines: goal `sqrt(x^2(1+2/x+5/x^2))` («on factorise par x²»). Fact: x² grows faster than 2x; inside, x² → +∞ and the bracket → 1. Picture: FunctionPlot of f on [−10, 1].
7. **la2_4a** `fn_relation` f(x) > |x + 1| (given). Lines: f(x) = √((x+1)² + 4) > √((x+1)²) = |x + 1|. Extra pick after compare: the two deductions (|x + 1| ≥ x + 1 and |x + 1| ≥ −(x + 1)). Conclude pick. Fact: √((x+1)²) = |x + 1|, not x + 1. Picture: none (the help shows |a| ≥ a and |a| ≥ −a on numbers).
8. **la2_4b** `fn_rewrite` ref `sqrt(x^2+2x+5)-(x+1)`, target `4/(sqrt(x^2+2x+5)+x+1)`, goal the conjugate fraction `(sqrt(...)^2-(x+1)^2)/(sqrt(...)+x+1)`. Cards: idea (pick: multiply by the conjugate, the denominator is not 0 by 4.a), rewrite (lines), conclude. Fact: (a − b)(a + b) = a² − b². Picture: none.
9. **la2_4c** `fn_limit_lines` body f(x) − (x + 1) at +∞ = 0, given, goal `4/(sqrt(x^2+2x+5)+x+1)`. Cards: rewrite (lines, from 4.b), limit (line), interpret (pick: Δ asymptote oblique). Extra pick after interpret: the position (above, since f(x) − (x + 1) > 0 by 4.a). Fact: 4 over something that goes to +∞ goes to 0. Picture: LimitExplorer of f(x) − (x + 1) toward +∞ (the gap shrinks to 0).
10. **la2_4d** `fn_limit_lines` body f(x) − (−x − 1) at −∞ = 0, given, goal `4/(sqrt(x^2(1+2/x+5/x^2))-x-1)`. Interpret pick: Δ′ asymptote oblique en −∞; extra pick: Δ and Δ′ symmetric about x = −1. Fact: same as 4.c on the left. Picture: FunctionPlot of f(x) + x + 1 on [−30, −1] going to 0.
11. **la2_5a** `fn_equiv` start `f(x)-(x+1)<0.1` on [−1, +∞[, goals `f(x)<x+1.1`, `x^2+2x+5<(x+1.1)^2`, `3.79<0.2x`, `x>18.95`. Cards: rewrite (pick: both sides positive, so we may square), solve (lines), conclude (pick: the interpretation, past 18.95 the gap is under 100 m). Fact: squaring keeps < between positive numbers. Picture: FunctionPlot of f(x) − (x + 1) on [−1, 30] with hline 0.1 and vline 18.95.
12. **la2_5b** `fn_relation` lhs `f(25)` < `26.1` (given). Rewrite card is a pick (25 > 18.95, so 5.a applies). Lines: f(25) < 25 + 1.1 = 26.1. Conclude pick: 26 < f(25) < 26,1 (the lower bound from 4.a). Fact: 25 is past 18.95. Picture: none.

Similar questions: one `same` and one `twist` per question, other functions (other antennas: A(2, 3) → √(x² − 4x + 13), etc.), each built by the engine in stage 1.

### What is new for the app

Nothing. Not done, noted for the owner:
- the letter d for the function (question 1 below);
- FunctionPlot draws one curve, not the curve with its oblique asymptote Δ; the pictures show the gap f(x) − (x + 1) going to 0 instead (VISUALS_AUDIT F2-style, later).

### The owner's answer

parallel batch: nothing new, defaults used (2026-11-29).

## Open questions (for the owner, each with its default)

1. The bank calls the distance d(x). The app calls it f(x), because the board reads only f, g, h, u, v, φ, ψ in a line. Default: f. Allowing d is a small shared change for later.
2. The curve with its slanted asymptote cannot be drawn yet (one curve per picture). Default: show the gap curve f(x) − (x + 1) shrinking to 0.

## Decisions

- The help test (`src/content/help/3s-se-asymptotes-ex2.test.ts`) reads the JSON files only, so it runs before registration. The play test waits for stage 4.
- A line that jumps to a given result in one line is a copy for the board (`skipped start`): the fills of 1.a and 2.a start from the formula with the coordinates, and 2.a's fill stops before f(x).
- Content is generated by a script in the session's scratchpad; the JSON files are the source of truth now.

## Tutor notes

For `TUTOR_NOTES['3s-se-asymptotes-ex2']` in `src/ai/packs/notes.ts` (stage 4, one exercise at a time). English, `hybridOnly: true`. The function is called f in the app (the bank's d), f(x) = √(x² + 2x + 5) = √((x + 1)² + 4), the distance from the antenna A(−1, 2) to the car M(x, 0).

- **la2_1a** (distance formula): the student often adds the two gaps or forgets the root, and loses the sign in x − (−1). Picture: none needed; if asked, a FunctionPlot of f on [−6, 4] shows the distance is never below the antenna's height. Say: AM² = (x + 1)² + 2².
- **la2_1b** (defined and continuous): the fact is (x + 1)² + 4 ≥ 4 > 0. Picture: FunctionPlot of x² + 2x + 5 on [−4, 2] with an hline at 4 and a point at −1 (the parabola stays above 4). Continuity: polynomial, then root of a positive continuous function.
- **la2_2a** (axis x = −1): f(−2 − x) = f(x) because (−x − 1)² = (x + 1)². Picture: FunctionPlot of f on [−6, 4] with a vline at −1 (fold the curve on it). Common slips: computing f(−x) (parity), calling it a centre. For the car: two positions symmetric about H(−1, 0) are equally far from the antenna.
- **la2_2b** (f(x) ≥ 2, minimum at H): the root is increasing, the square vanishes only at x = −1. Picture: FunctionPlot of f with an hline at 2 and a point at −1. Slip: minimum placed at O.
- **la2_3a** (limit at +∞): no forme indéterminée, every term → +∞, √X → +∞. Picture: FunctionPlot of f on [−1, 10]. An infinite limit gives no horizontal asymptote.
- **la2_3b** (limit at −∞): x² + 2x is (+∞) + (−∞) under the root: factorise by x² under the root, the bracket → 1. Picture: FunctionPlot of f on [−10, 1]; LimitExplorer with direction −inf on f if he wants to slide. Slip: −∞ because x is negative (a root is positive).
- **la2_4a** (f(x) > |x + 1|): |x + 1| = √((x + 1)²), adding 4 under an increasing root makes it strictly bigger; then |a| ≥ a and |a| ≥ −a give f(x) − x − 1 > 0 and f(x) + x + 1 > 0. Picture: FunctionPlot of f(x) − |x + 1| on [−8, 6] (always above 0). Slip: √((x + 1)²) = x + 1.
- **la2_4b** (conjugate): multiply and divide by f(x) + x + 1 (not 0 by 4.a); the numerator is f(x)² − (x + 1)² = 4. No picture; show (a − b)(a + b) = a² − b² on √10 − 3. Slips: squaring the difference, a plus between the squares.
- **la2_4c** (Δ : y = x + 1 at +∞, position): the difference equals 4 / (f(x) + x + 1), a fixed number over something → +∞, so → 0; its sign (4.a) puts (C) above Δ. Picture: FunctionPlot of f(x) − (x + 1) on [0, 30] with the asymptote marker y = 0, or LimitExplorer on that difference toward +∞. The app cannot yet draw f with the slanted line itself.
- **la2_4d** (Δ′ : y = −x − 1 at −∞, symmetry): same as 4.c on the left; the denominator √(x²(1 + 2/x + 5/x²)) − x − 1 → +∞. The symmetric of (x, x + 1) about x = −1 is (−2 − x, x + 1), which is on Δ′. Picture: FunctionPlot of f(x) + x + 1 on [−30, −1] with the asymptote marker y = 0. Slip: calling Δ and Δ′ parallel.
- **la2_5a** (equivalence, x ≥ −1): both sides positive, so squaring keeps the order; x² + 2x + 5 < (x + 1,1)² ⟺ 3,79 < 0,2x ⟺ x > 18,95. Picture: FunctionPlot of f(x) − (x + 1) on [−1, 30] with an hline at 0.1 and a vline at 18.95. Meaning: past abscissa 18,95 the two distances differ by less than 100 m (the asymptote seen in kilometres).
- **la2_5b** (26 < f(25) < 26,1 without a root): 25 > 18,95 so 5.a gives f(25) < 26,1; 4.a gives f(25) > 26. No picture; check by squaring the bounds (26² = 676 < 680 < 681,21). Slips: calculator, using the limit for a value.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
