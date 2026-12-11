# 4s-suites-ex2

- Chapters (D128, shared, no `section`): `4s-se.suites-reelles` (first, given to `--chapter`), `4s-m.suites-reelles`, `4s-st.suites-reelles`, `4s-si.suites-reelles`. SHARING.md: u(n+1) = f(u(n)), récurrence, monotone convergence are common core; no ln, no trig.
- Subject: analysis
- Source: our own exercise, `4sab-sui-1` in `docs/exercises/4s/4s-analyse-b/SUITES.md` (Exercice 1), with its check `check_suites.py`.
- Model in the app: the pack E pilot `4s-suites-ex1` (structure, generators in the shared notes `su2/`, copied to `su1/`).
- Question-id prefix: `su1`. Batch D2, round 1.
- Stage: 4 (2026-12-10): registered by the coordinator, play test 18/18, `TUTOR_NOTES` written (6). The app-wide rules fail only on other builders' lines (dn4, lg1, dv1). Stage 5 (full check, simulator) not done.

## Stage 0: the plan

### The exercise, as printed

Soit (uₙ) la suite définie par u₀ = 1 et, pour tout n ∈ ℕ, uₙ₊₁ = √(3uₙ + 4).
1. Calculer u₁ et u₂. La suite (uₙ) est-elle arithmétique ? géométrique ?
2. Montrer par récurrence que pour tout n ∈ ℕ, 0 < uₙ < 4.
3. a) Montrer que pour tout n ∈ ℕ, uₙ₊₁² − uₙ² = (4 − uₙ)(uₙ + 1).
   b) En déduire que la suite (uₙ) est strictement croissante.
4. En déduire que (uₙ) est convergente et calculer sa limite.

In the JSON: no `statement`; one paper part whose `intro` holds the recurrence as a `math` line (pinned on the board).

### The questions: one app question per board step

Paper 4 has two verbs (convergente, calculer sa limite): two app questions. 6 app questions, none «Bientôt». As built, 3.b has 4 cards (step1 pick, step2 claim, step3 pick, step4 claim).

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1 | `su1Q1` | `seq_terms` `ask [1, 2]` | u1 (`term1`), u2 (`term2`), nature (pick, key `term3`) | u₁ = √(3u₀ + 4) = √7 (line); u₂ = √(3u₁ + 4) = √(3√7 + 4) (line, chip u₁); «u₁ − u₀ ≠ u₂ − u₁ and u₁/u₀ ≠ u₂/u₁: ni arithmétique ni géométrique» (pick, math on every card) | — |
| 2 | `su1Q2` | `seq_induction` `claim 0<u(n)<4` | init, heredity (uₙ₊₁ < 4), heredity2 (0 < uₙ₊₁) | 0 < u₀ = 1 < 4 (line); uₙ₊₁ = √(3uₙ + 4) < √16 = 4 (relation line, uₙ < 4 supposed); uₙ₊₁ = √(3uₙ + 4) > 0 (relation line) | — |
| 3.a | `su1Q3a` | `seq_lines`, step2 line ref `u(n+1)^2-u(n)^2`, goal `(4-u(n))(u(n)+1)`, `given`, free on ]0, 4[ | square (pick step1), line (step2), check (pick step3) | (√A)² = A since 3uₙ + 4 > 0 (pick); uₙ₊₁² − uₙ² = 3uₙ + 4 − uₙ² = (4 − uₙ)(uₙ + 1) (line; known slip (3uₙ + 4)² − uₙ²); expand (4 − uₙ)(uₙ + 1) = −uₙ² + 3uₙ + 4: same (pick) | su1Q2 |
| 3.b | `su1Q3b` | `seq_lines`, step2 claim `u(n+1)^2-u(n)^2>0`, step4 claim `u(n+1)-u(n)>0`, on ]0, 4[ | signs (pick step1), squares (step2), factor (pick step3), difference (step4) | 4 − uₙ > 0 and uₙ + 1 > 0 from 2 (pick); uₙ₊₁² − uₙ² = (4 − uₙ)(uₙ + 1) > 0 (claim line); a² − b² = (a − b)(a + b) with a + b > 0 (pick); uₙ₊₁ − uₙ = (uₙ₊₁² − uₙ²)/(uₙ₊₁ + uₙ) > 0 (claim line) | su1Q2, su1Q3a |
| 4 (convergente) | `su1Q4a` | `seq_lines`, step2 claim `u(n)<4` on ]0, 4[ | croissante (pick step1), majorée (step2), theorem (pick step3) | (uₙ) croissante from 3.b (pick); uₙ < 4 (claim line, from 2); «croissante et majorée, donc convergente, 1 ≤ ℓ ≤ 4» (pick) | su1Q2, su1Q3b |
| 4 (limite) | `su1Q4b` | `fn_equiv` start `sqrt(3x+4)=x` on [1, 4], goal `x=4` | ℓ = f(ℓ) (pick `rewrite`), the equation (`solve`), conclude (pick `conclude`) | f continue sur [1, 4], uₙ₊₁ = f(uₙ) so ℓ = f(ℓ) (pick); √(3x + 4) = x ⇔ 3x + 4 = x² ⇔ (x − 4)(x + 1) = 0 ⇔ x = 4 on [1, 4] (⇔ chain; x stands for ℓ, as pack E decided); −1 ∉ [1, 4], so lim uₙ = 4 (pick) | su1Q4a |

Why `fn_equiv` and not `seq_limit` for 4 (limite): `seq_limit` has only the card keys `fixed` and `limit` and a plan needs 3 cards; `fn_equiv` gives `rewrite`, `solve`, `conclude`. The lim line itself is not written; the conclusion pick names lim uₙ = 4.

### The numbers (engine)

All graphs and their similar questions built on 2026-12-08 with the templates' own checks (probe in the shared notes `su1/`):

- `seq_terms`: u₁ = √7, u₂ = √(3√7 + 4) (credited lines «u(1)=sqrt(3×1+4)=sqrt(7)», «u(2)=sqrt(3u(1)+4)=sqrt(3sqrt(7)+4)»).
- `seq_induction` 0 < uₙ < 4: init, `heredity(sqrt(3x+4), ]0,4[)` and the first terms hold.
- `seq_lines` 3.a: uₙ₊₁² − uₙ² = (4 − uₙ)(uₙ + 1) in «free» on ]0, 4[; the bare copy is `skipped`.
- 3.b claims: uₙ₊₁² − uₙ² > 0 and uₙ₊₁ − uₙ > 0 on ]0, 4[ (the reversed claim is a mutation).
- `fn_equiv` √(3x + 4) = x on [1, 4] ⇔ x = 4; «x = −1» is a mutation. `seq_limit` (probe only): the fixed point on [1, 4] is 4 and lim uₙ = 4 is confirmed.
- The corrigé in SUITES.md agrees (u₁ ≈ 2.646, u₂ ≈ 3.455, ℓ = 4).

Similar questions (same, twist):
- A (same): u₀ = 1, uₙ₊₁ = √(2uₙ + 3), 0 < uₙ ≤ 3, uₙ₊₁² − uₙ² = (3 − uₙ)(uₙ + 1), croissante, ℓ = 3.
- B (twist, decreasing): u₀ = 6, uₙ₊₁ = √(uₙ + 2), 2 ≤ uₙ ≤ 6, uₙ₊₁² − uₙ² = (2 − uₙ)(uₙ + 1) < 0 on ]2, 6], décroissante, minorée par 2, ℓ = 2.
- A and B use ≤ where the paper has < (pack E finding 1 below).
- Help examples use their own sequence hₙ₊₁ = √(hₙ + 20), h₀ = 0 (0 ≤ hₙ < 5, fixed point 5) and plain numbers, never a value of the question or its similar questions.

### Steps, facts, pictures (D113)

- **su1Q1** Fact: a term is f of the term before; compare differences and quotients. Picture: `FunctionPlot` of the model h(x) = √(x + 20) with its point at x = 0.
- **su1Q2** Fact: √ is croissante: a < uₙ < b gives √(3a + 4) < uₙ₊₁ < √(3b + 4). Picture: h on [0, 6] between the lines 0 and 5 (in [0, 5], out in [0, 5]).
- **su1Q3a** Fact: (√A)² = A when A ≥ 0; then expand the right side. Picture: none needed; `NumericTwin` style check on numbers in the kinds.
- **su1Q3b** Fact: the sign of a² − b² is the sign of a − b when a + b > 0. Picture: `FunctionPlot` of y = x² on [0, 5] (croissante on positives).
- **su1Q4a** Fact: croissante et majorée ⇒ convergente. Picture: `FunctionPlot` of the model 5 − 4(1/2)ˣ with points, climbing under the line 5.
- **su1Q4b** Fact: ℓ = f(ℓ), solve, keep the root in [1, 4]. Picture: `FunctionPlot` of h(x) = √(x + 20) and the line y = x crossing at 5.

### Solo sheet

No `curve_draw` step: the solo sheet shows its keypad lines and the picks' copy sentences, as in the pilot.

### New for the app

Nothing. parallel batch: nothing new, defaults used.

- The owner's answer: parallel batch: nothing new, defaults used (2026-12-08).

## Pack E findings (for the pack E owner)

1. **`seq_induction` refuses a strict bound at the limit in the similar questions.** `holdsAlong` checks the float terms; uₙ → 3 (or 6, 4…) rounds to the bound after about 30 terms, so «0 < uₙ < 3» throws («u(34) = 3 breaks»). Eight sequences tried, all refused; the paper's «0 < uₙ < 4» passes by luck of rounding. Workaround: A and B write ≤ at the limit side.
2. `√` typed as a character is `unreadable`; the pad's root key writes `sqrt(…)` (credited).
3. As in su2: three cards need a borrowed key (`term3` on `seq_terms`); `seq_limit` cannot have a third card, so 4 (limite) uses `fn_equiv` and loses the judged lim line.
4. A `seq_lines` claim step (not `given`) credits the bare claim «uₙ₊₁ − uₙ > 0» with no work; the work is asked by the step's prompt only.
5. `\ell` is not drawn by the math renderer: ℓ is written as the character.

## Tutor notes

All pictures are in the help file (`src/content/help/4s-suites-ex2.json`, kinds `idea.picture` and `example.picture`); the exercise's own steps carry no component. Every plot uses the help sequence hₙ₊₁ = √(hₙ + 20) or a plain model, never the question's values.

- **su1Q1 (1, u₁, u₂, nature).** A term is f of the term before: put u₀ (then u₁) under the root; u₂ = √(3√7 + 4) stays a root in a root. Then compare u₁ − u₀ with u₂ − u₁ and u₁/u₀ with u₂/u₁ (calculator, 3 decimals): one unequal pair is enough to say no. Picture: `FunctionPlot` of h(x) = √(x + 20) with its point at x = 0 (the next term is the height above the term before); for the nature, `FunctionPlot` of g(x) = 5 − 4(1/2)ˣ with points climbing by shrinking steps. Watch for «it grows, so arithmetic» and for one quotient taken as a ratio.
- **su1Q2 (2, 0 < uₙ < 4 by récurrence).** Init 0 < u₀ = 1 < 4; heredity in two lines: 3uₙ + 4 < 16 and the root is croissante, so uₙ₊₁ < √16 = 4; and a root of a positive is positive. Picture: `FunctionPlot` of h on [0, 5] with the line y = 5 (in under the line, out under the line). Watch for the inequality reversed under the root, and for «16» not explained (it is 3 × 4 + 4).
- **su1Q3a (3.a, the identity).** (√A)² = A since A ≥ 0, so uₙ₊₁² = 3uₙ + 4; write uₙ₊₁² − uₙ² = 3uₙ + 4 − uₙ² = (4 − uₙ)(uₙ + 1); check by expanding. Picture: `NumericTwin` comparing (a + 20) − a² with (5 − a)(a + 4) for a = 8, 10, 12 (a check by numbers, not a proof); `FunctionPlot` of x² for the square card. The bare copy of the goal is skipped. Watch for (3uₙ + 4)² (known slip line) and the lost minus sign when expanding.
- **su1Q3b (3.b, strictly increasing).** Signs of 4 − uₙ and uₙ + 1 from question 2; so uₙ₊₁² − uₙ² > 0; then uₙ₊₁ − uₙ = (uₙ₊₁² − uₙ²)/(uₙ₊₁ + uₙ) with uₙ₊₁ + uₙ > 0, so > 0. Picture: `FunctionPlot` of x² on [0, 5] (on positives, a bigger square means a bigger number) and the climbing model g. Watch for «4 − uₙ has a minus, so negative», the root of a difference, and comparing squares without saying both are positive.
- **su1Q4a (4, convergent).** Croissante (3.b) and majorée by 4 (2), so convergent to ℓ with 1 ≤ ℓ ≤ 4. Picture: `FunctionPlot` of g(x) = 5 − 4(1/2)ˣ with its asymptote 5 and points climbing under it. Watch for «croissante, so +∞» and for «majorée par 4, so the limit is 4» (the majorant is not the limit; any bigger number is a majorant too).
- **su1Q4b (4, the limit).** f(x) = √(3x + 4) is continue on [1, 4] and uₙ₊₁ = f(uₙ), so ℓ = f(ℓ); on the board in x: √(3x + 4) = x ⇔ 3x + 4 = x² ⇔ (x − 4)(x + 1) = 0 ⇔ x = 4 on [1, 4]; −1 is out of the interval, so lim uₙ = 4. Picture: `FunctionPlot` of h(x) = √(x + 20) with its point at 5 and the lines y = 5, x = 5 (the fixed point). Watch for ℓ = f(u₀), for keeping both roots, and for −1 kept.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
