# 4s-suites-ex1

- Chapters (D128, shared, no `section`): `4s-m.suites-reelles` (first, given to `--chapter`), `4s-se.suites-reelles`, `4s-st.suites-reelles`, `4s-si.suites-reelles`. SHARING.md B9: `suites-reelles` in all four sections, u(n+1) = f(u(n)) is common core. Question 4 is solved without ln (SI does sequences before ln), and nothing uses trig.
- Subject: analysis
- Source: our own exercise, `4sab-sui-2` in `docs/exercises/4s/4s-analyse-b/SUITES.md` (Exercice 2), with its check `docs/exercises/4s/4s-analyse-b/check_suites.py`.
- Model in the app: none with sequences (this is the pack E pilot). Structure copied from `3s-nombre-derive-ex5` and `4s-ln-ex2`.
- Pack E pilot (`docs/content/E_PACK_PLAN.md`): the first exercise with `seq_terms`, `seq_induction`, `seq_basic`, `seq_lines` (line, limit) and the term chips.
- Question-id prefix: `su2`.
- Stage: 4 «Ready» (2026-12-08): registered by the coordinating session, play test 26/26, `TUTOR_NOTES` written. Stage 5 (full check, simulator) not done.

## Stage 0: the plan

### The exercise, as printed

Soit (uₙ) la suite définie par u₀ = 3 et, pour tout n ∈ ℕ, uₙ₊₁ = (uₙ + 4)/(uₙ + 1).
1. a) Calculer u₁ et u₂.
   b) Montrer par récurrence que pour tout n ∈ ℕ, uₙ > 0.
2. Pour tout n ∈ ℕ, on pose vₙ = (uₙ − 2)/(uₙ + 2).
   a) Montrer que (vₙ) est une suite géométrique de raison −1/3 ; préciser v₀.
   b) Exprimer vₙ en fonction de n.
   c) Montrer que pour tout n ∈ ℕ, uₙ = 2(1 + vₙ)/(1 − vₙ). En déduire lim uₙ.
3. Pour tout n ∈ ℕ, on pose Sₙ = v₀ + v₁ + … + vₙ.
   a) Montrer que Sₙ = (3/20)(1 − (−1/3)ⁿ⁺¹).
   b) Calculer lim Sₙ.
4. Déterminer le plus petit entier n tel que |vₙ| < 10⁻⁴.

In the JSON: no `statement`; one paper part whose `intro` holds the recurrence as a `math` line (pinned on the board, D113 rule 1), and parts 2 and 3 add vₙ and Sₙ to the wording of their first question.

### The questions: one app question per board step

Paper 2.c has two verbs (montrer, en déduire): two app questions. Every other paper question is one. All 9 are built; none is «Bientôt».

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `su2Q1a` | `seq_terms` `ask [1, 2]` | rule (pick, key `term3`), u1, u2 | the rule: n = 0 gives u₁ = (u₀ + 4)/(u₀ + 1) (pick, math on every card); u₁ = (3 + 4)/(3 + 1) = 7/4 (line); u₂ = (u₁ + 4)/(u₁ + 1) = 23/11 (line, chip u₁) | — |
| 1.b | `su2Q1b` | `seq_induction` `claim u(n)>0` | init, heredity, conclude (pick, key `heredity2`) | u₀ = 3 > 0 (line); uₙ₊₁ = (uₙ + 4)/(uₙ + 1) > 0 (relation line, with uₙ > 0 supposed); «Donc, par récurrence, uₙ > 0 pour tout n» (pick) | — |
| 2.a | `su2Q2a` | `seq_basic` geometric, ratio −1/3, `ask [relation, first]` | exists (pick, key `term`), relation, first | uₙ + 2 > 0 so vₙ exists (pick, from 1.b); vₙ₊₁ = (uₙ₊₁ − 2)/(uₙ₊₁ + 2) = … = −(1/3)vₙ (free line, `given`); v₀ = (3 − 2)/(3 + 2) = 1/5 (line) | su2Q1b |
| 2.b | `su2Q2b` | `seq_basic` `ask [general, term]`, `k: 1` | formula (pick, key `relation`), general, check (line v₁) | vₙ = v₀ qⁿ (pick); vₙ = (1/5)(−1/3)ⁿ (terms line); the check v₁ = (1/5)(−1/3) = −1/15 (line) | su2Q2a |
| 2.c (montrer) | `su2Q2c1` | `seq_lines`, step2 line ref `2(1+v(n))/(1-v(n))`, goal `u(n)`, `given`, free on ]0, +∞[ | plan (pick step1), line (step2), meaning (pick step3) | start from the right side and put vₙ = (uₙ − 2)/(uₙ + 2) in (pick); 2(1 + vₙ)/(1 − vₙ) = … = 4uₙ/4 = uₙ (line); 1 − vₙ ≠ 0 since vₙ ≠ 1 (pick) | su2Q2a |
| 2.c (en déduire) | `su2Q2c2` | `seq_lines`, two limit steps | the fact (pick step1), lim vₙ (step2), lim uₙ (step3) | |−1/3| < 1 so (−1/3)ⁿ → 0 (pick); lim vₙ = 0 (lim line); lim uₙ = 2(1 + 0)/(1 − 0) = 2 (lim line) | su2Q2b, su2Q2c1 |
| 3.a | `su2Q3a` | `seq_lines`, step3 line ref `S(n)`, goal printed, `given`, terms | count (pick step1), formula (pick step2), the line (step3) | n + 1 terms, q = −1/3 ≠ 1 (pick); Sₙ = v₀(1 − qⁿ⁺¹)/(1 − q) (pick); Sₙ = v₀(1 − (−1/3)ⁿ⁺¹)/(1 − (−1/3)) = (1/5)(…)/(4/3) = (3/20)(1 − (−1/3)ⁿ⁺¹) (terms line, chip v₀) | su2Q2a |
| 3.b | `su2Q3b` | `seq_lines`, two limit steps | the fact (pick step1), lim (−1/3)ⁿ⁺¹ (step2), lim Sₙ (step3) | |−1/3| < 1 (pick); lim (−1/3)ⁿ⁺¹ = 0 (lim line); lim Sₙ = lim (3/20)(1 − (−1/3)ⁿ⁺¹) = (3/20)(1 − 0) = 3/20 (lim line) | su2Q3a |
| 4 | `su2Q4` | `int_lines`, letter n ≥ 0 | |vₙ| (step1 line), solve (step2 ⇔ chain), conclude (pick step3) | |vₙ| = (1/5)(1/3)ⁿ (line, its label prints |vₙ|); (1/5)(1/3)ⁿ < 1/10000 ⇔ 3ⁿ > 2000 ⇔ n ≥ 7 (⇔ chain on whole n); 3⁶ = 729 < 2000 < 2187 = 3⁷, so n = 7 (pick) | su2Q2b |

### The numbers (engine)

Every graph above, and the two similar questions of each, was built on 2026-12-08 with the templates' own checks (probe in the shared notes `su2/`; all 27 build):

- `makeSystem` + `termExact`: u₁ = 7/4, u₂ = 23/11, v₀ = 1/5, v₁ = −1/15 (`seq_terms`, `seq_basic` first and term).
- `natureOf(v)`: geometric, q = −1/3 exact (`seq_basic` ratio confirmed).
- `heredity((x+4)/(x+1), ]0, +∞[, ]0, +∞[)`: holds; the init and the first 60 terms satisfy uₙ > 0 (`seq_induction`).
- `seq_basic` general: vₙ = (1/5)(−1/3)ⁿ, equal to the engine's terms for n = 0 … 8.
- `seq_lines` line: 2(1 + vₙ)/(1 − vₙ) = uₙ in «free» on ]0, +∞[ (the goal checked equal to the ref).
- `confirmsLimit`: lim vₙ = 0, lim uₙ = 2, lim (−1/3)ⁿ⁺¹ = 0, lim Sₙ = 3/20.
- Sₙ = (3/20)(1 − (−1/3)ⁿ⁺¹) equal to the engine's sum sequence; the slip (3/20)(1 − (−1/3)ⁿ) differs from it.
- `int_lines`: (1/5)(1/3)ⁿ < 1/10000 ⇔ n ≥ 7 on the whole-number grid (n ≥ 6 is a known wrong line).
- The corrigé in SUITES.md agrees with the engine on every value.
- Values shown as facts in the results: `fnAt` on `(x+4)/(x+1)` at 3 (7/4), on its composition at 3 (23/11), on `(x-2)/(x+2)` at 3 (1/5). There is no engine call for a sequence term yet (see pack E findings).

Similar questions (same, twist): A: u₀ = 1, uₙ₊₁ = (uₙ + 6)/(uₙ + 2), vₙ = (uₙ − 2)/(uₙ + 3), q = −1/4, v₀ = −1/4, Sₙ = (−1/5)(1 − (−1/4)ⁿ⁺¹), uₙ = (3vₙ + 2)/(1 − vₙ) → 2, |vₙ| = (1/4)ⁿ⁺¹ < 10⁻³ ⇔ n ≥ 4. B: u₀ = 2, uₙ₊₁ = (3uₙ + 2)/(uₙ + 4), vₙ = (uₙ − 1)/(uₙ + 2), q = 2/5, v₀ = 1/4, uₙ ≥ 1 by récurrence (twist of 1.b), Sₙ = (5/12)(1 − (2/5)ⁿ⁺¹), uₙ = (1 + 2vₙ)/(1 − vₙ) → 1, (1/4)(2/5)ⁿ < 1/500 ⇔ n ≥ 6. Help examples use a third sequence, hₙ₊₁ = (4hₙ + 1)/(hₙ + 4) with h₀ = 3 and wₙ = (hₙ − 1)/(hₙ + 1), q = 3/5, and plain geometric models (ratio 1/2, first term 5; partial sums climbing to 10; powers of 3 against 100), so no example value is one of the question or of its similar questions.

### Steps, facts, pictures (D113)

- **su2Q1a** Fact: uₙ₊₁ is computed from uₙ: n = 0 gives u₁ from u₀. Picture: `FunctionPlot` of the model h(x) = (4x + 1)/(x + 4) with the point at x = 3 (a term is the function's value at the term before). Slip: u₁ = 7/3 (u₀ + 4 over u₀, the +1 lost).
- **su2Q1b** Fact: if uₙ > 0, then uₙ + 4 > 0 and uₙ + 1 > 0, so their quotient is positive. Picture: the model h on ]0, 6] above the x-axis (positive in, positive out). Slip: «u₀ > 0, donc tous» (the heredity skipped).
- **su2Q2a** Fact: geometric means vₙ₊₁ = q vₙ for every n: transform vₙ₊₁ until vₙ appears (one hard thing: the substitution of uₙ₊₁). Picture: `FunctionPlot` of the model 5(1/2)ˣ with its points at 0, 1, 2, 3 (each term is half the one before). Slip: the sign of q lost, (1/3)vₙ.
- **su2Q2b** Fact: vₙ = v₀ qⁿ, with n as the exponent (n + 1 is the classic slip). Picture: the same model with its points.
- **su2Q2c1** Fact: start from the side with vₙ, put vₙ in terms of uₙ, simplify the double fraction. Picture: none needed (a calculation); the kinds show a numeric twin of the identity on the help sequence.
- **su2Q2c2** Fact: |q| < 1 so qⁿ → 0; then replace vₙ by 0 in the formula of uₙ. Picture: `FunctionPlot` of (1/2)ˣ going down to 0. Small table «terme | limite» in the help (rule 5).
- **su2Q3a** Fact: a sum of n + 1 consecutive terms of a geometric sequence, q ≠ 1: first term × (1 − q^{number of terms})/(1 − q). Picture: `FunctionPlot` of the model 10(1 − (1/2)^{x+1}) with its points climbing to the asymptote 10. Slip: qⁿ instead of qⁿ⁺¹ (count of terms).
- **su2Q3b** Fact: (−1/3)ⁿ⁺¹ → 0, so the bracket → 1. Picture: (1/2)ˣ going to 0. Slip: lim Sₙ = 0 (the terms go to 0, read as the sum).
- **su2Q4** Fact: |vₙ| = (1/5)(1/3)ⁿ; dividing and inverting turns < into >; 3ⁿ is compared with 2000 by its powers (no ln, SI). Picture: `FunctionPlot` of 3ˣ on [0, 5.5] crossing the line 100 between 4 and 5. Slip: n ≥ 6 (3⁶ = 729 read as enough).

### New for the app

Nothing. Three things the pack E pieces do not do were worked around in the content (below, «Pack E findings»). parallel batch: nothing new, defaults used.

- The owner's answer: parallel batch: nothing new, defaults used (2026-12-08).

## Pack E findings (for the pack E owner)

1. **A `seq_lines` limit step reads only the target's sequence.** `buildLimitStep` takes the names from `target` alone, and `lemmas` is hard-coded to `[]` (the plan's `lemmas` arg is never read). So «lim uₙ = lim 2(1 + vₙ)/(1 − vₙ) = 2», the E plan's own example, is `unreadable` (vₙ is not a name). Workaround: he writes «lim uₙ = 2(1 + 0)/(1 − 0) = 2» (credited).
2. **A `seq_lines` line step has no `names` arg.** The names come from `ref`, `goals` and `knownWrong`; for ref `S(n)` the chip v₀ is `unreadable` in «Sₙ = v₀(1 − …)/(1 − q)». Workaround: a known wrong line that writes v₀ (`v(0)(1-(-1/3)^n)/(1-(-1/3))`, the count slip in formula form) brings v in.
3. **`seq_basic` `sum` has no `given`.** A printed «Montrer que Sₙ = …» copied bare is credited. Workaround: 3.a is a `seq_lines` line step with `given` (copied bare: `skipped`).
4. **A plan needs 3 cards; `seq_terms` with two terms, `seq_induction` with one bound and `seq_limit` give 2.** The third card is a pick on an unused key (`term3`, `heredity2`, `term`); `seq_limit` was not used (3.b is `seq_lines`). A `conclusion` key on these templates would read better.
5. **The identity «Montrer que uₙ = …» is finished only from the side with vₙ.** With ref `u(n)` and `given`, «2(1 + vₙ)/(1 − vₙ) = … = uₙ» stays `support`; with ref `2(1+v(n))/(1-v(n))`, goal `u(n)`, `given`, it is credited and the bare copy is `skipped`.
6. `int_lines` step 1: «|v(n)| = …» is `unreadable` (no |…| on the pad); he types the right side after the printed label |vₙ|.
7. No engine `values` call for a sequence term (`seqTerm`): result values use `fnAt` on f and its composition.
8. No sequence skill ids in `src/content/skillMap.json` (suites, récurrence, géométrique): the steps use nearby skills (fractions-operations, powers-rules, limit-at-infinity, inequalities, writing-conclusion…).

## Tutor notes

All pictures are in the help file (`src/content/help/4s-suites-ex1.json`, kinds `idea.picture` and `example.picture`); the exercise's own steps carry no component. Every plot uses the help sequence or a plain model, never the question's values.

- **su2Q1a (1.a, u₁ and u₂).** The term after is the function's value at the term before: replace uₙ by u₀, then by u₁. Picture: `FunctionPlot` of the model h(x) = (4x + 1)/(x + 4) with its point at x = 3, so h(3) is read as the next term. Watch for the +1 lost in the numerator (u₁ = 7/3) and for u₂ computed from u₀ again.
- **su2Q1b (1.b, uₙ > 0 by récurrence).** Two moves: check u₀, then show «if uₙ > 0 then uₙ₊₁ > 0» (numerator and denominator both positive). Picture: `FunctionPlot` of h on ]0, 8] staying above the x-axis (positive in, positive out). Watch for «u₀ > 0 so all» with no hérédité, and for the hypothesis used on uₙ₊₁ instead of uₙ.
- **su2Q2a (2.a, vₙ geometric).** Write vₙ₊₁ with uₙ₊₁, replace uₙ₊₁ by its formula, simplify the double fraction until (−1/3)vₙ appears; then v₀ = 1/5. The first card (vₙ exists because uₙ > 0) shows the h plot. Picture for the relation and v₀: `FunctionPlot` of 5(1/2)ˣ with points at 0, 1, 2, 3 (each term is the one before times the ratio). Watch for the sign of the ratio lost, (1/3)vₙ (a known slip line).
- **su2Q2b (2.b, vₙ in terms of n).** vₙ = v₀ qⁿ, with n as the exponent; then v₁ as a check. Picture: the same `FunctionPlot` of 5(1/2)ˣ with its points. Watch for qⁿ⁺¹ and for (−1/3)ⁿ written −(1/3)ⁿ.
- **su2Q2c1 (2.c, the identity uₙ = 2(1 + vₙ)/(1 − vₙ)).** Start from the side with vₙ, replace vₙ by its fraction in uₙ, clear the double fraction. Picture: `NumericTwin` on the help sequence, which shows the identity giving back a for a = 2, 3, 5, 9 (a check by numbers, not a proof); the last card (1 − vₙ ≠ 0) shows the h plot. The line is credited only when written from the vₙ side (pack E finding 5).
- **su2Q2c2 (2.c, the limits).** |q| < 1 so (−1/3)ⁿ → 0, so lim vₙ = 0; then put 0 in place of vₙ: lim uₙ = 2(1 + 0)/(1 − 0) = 2. Picture: `FunctionPlot` of (1/2)ˣ going down to its asymptote 0; the last card shows 10(1 − (1/2)^{x+1}) settling at its asymptote. The lim uₙ line must show the 0s (pack E finding 1).
- **su2Q3a (3.a, Sₙ).** Count the terms (v₀ to vₙ is n + 1 terms), then first term × (1 − q^{number of terms})/(1 − q). Picture: `FunctionPlot` of 10(1 − (1/2)^{x+1}) with points at 0, 1, 2 climbing to 10 (partial sums of a plain geometric model). Watch for qⁿ instead of qⁿ⁺¹ (known slip line) and for the arithmetic-sum formula.
- **su2Q3b (3.b, lim Sₙ).** (−1/3)ⁿ⁺¹ → 0, so the parenthèse → 1 and lim Sₙ = 3/20. Picture: `FunctionPlot` of (1/2)ˣ going to 0, then the partial-sum plot settling at 10. Watch for lim Sₙ = 0 (the terms going to 0 read as the sum going to 0; known value slip).
- **su2Q4 (4, first n with |vₙ| < 10⁻⁴).** |vₙ| = (1/5)(1/3)ⁿ (the sign goes away), then a ⇔ chain to 3ⁿ > 2000 and a comparison with powers of 3 (no ln, so SI can do it). Picture: `FunctionPlot` of (1/2)ˣ for the absolute value, then `FunctionPlot` of 3ˣ on [0, 5.5] crossing the line 100 between 4 and 5. Watch for the sign kept in |vₙ| (known slip line), the inequality not reversed when inverting, and n = 6 (3⁶ = 729 read as enough).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
