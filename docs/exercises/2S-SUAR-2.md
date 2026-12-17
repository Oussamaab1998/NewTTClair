# 2s-suar-2

- Chapter: `2s-sc.suites-arithmetiques` (Suites arithmétiques, year 2s, sciences)
- Subject: analysis
- Source: our own exercise (`docs/exercises/2sc/T2_CH01_SUITES_ARITHMETIQUES.md`, «Exercice 2 — Deux offres d'emploi»)
- Model in the app: `3s-suites-reservoir` (structure), `4s-m-ln-ex1` / `4s-m-exp-ex1` (words)
- Stage: 0 approved (pilot of pack E2.1, the paper's sequence letters a, b, A, B); defaults used

## Stage 0: the plan

- The exercise in French: see the source file, «Exercice 2». In the JSON the
  statement is the text before 1 (the two offers, aₙ and bₙ); part 3's opening
  (Aₙ, Bₙ) is its paper intro.
- Sequences for every graph (src/engine/sequences.ts, pack E2 letters):
  `a = 788+12n`, `b = 944+6n` (start 1), `A = sum of a`, `B = sum of b`.
- Numbers (engine): a₁ = 800, b₁ = 950, a₂ = 812, a₃ = 824, b₂ = 956, b₃ = 962,
  a₂₆ = b₂₆ = 1100, a₂₇ = 1112, b₂₇ = 1106, A₂₄ = 22512, B₂₄ = 24456,
  B₂₄ − A₂₄ = 1944 (`termValue`, and `fnAt` on the closed forms in `values`).
  The corrigé agrees with the engine.

| Q | Template | Plan cards (pick / line) |
|---|---|---|
| 1.a | `seq_lines` (value steps) | pick «+12 each month» → a₂, a₃, b₂, b₃ (lines) |
| 1.b | `seq_lines` (line steps, `finals [[]]`) | pick nature of (aₙ) → line aₙ → pick nature of (bₙ) → line bₙ |
| 2.a | `seq_lines` (value steps) | pick «use the formula with n = 26» → a₂₆, b₂₆ (lines) → pick «equal» |
| 2.b | `int_lines` (`equiv`, n from 1 to 60) | pick aₙ > bₙ → chain 788+12n > 944+6n ⇔ … ⇔ n > 26 → pick «27ème mois» |
| 3.a | `seq_lines` (line steps, `goals` given) | pick the sum formula → Aₙ line → Bₙ line |
| 3.b | `seq_lines` (value steps) | A₂₄, B₂₄ (lines) → pick «offre B» |

- Known slips: `sa2_index_shift` (aₙ = 800 + 12n), `sa2_sum_count` ((n+1) terms);
  cards: multiply instead of add, index n instead of n − 1, ≥ 26 vs 27ème, the
  monthly salary instead of the total.
- Pictures: a stepped bar chart of a small arithmetic sequence (`FunctionPlot`
  of an affine model with point markers), two lines crossing for 2.b.
- New for the app: nothing (the letters are pack E2.1, already built).
- The owner's answer: approved 2026-12-17 (pilot). Parallel batch: nothing new, defaults used.

## Decisions

- `section` is left out of the JSON: the tool writes `sciences`, which
  `ExerciseSchema.section` does not accept (the other 2ème exercises have none).
- 1.b justifies the nature by a pick (the statement says «+12 chaque mois»), not
  by a relation line that would need aₙ before it is found.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Tutor notes

In `TUTOR_NOTES['2s-suar-2']` (src/ai/packs/notes.ts), hybrid only. The
pictures use the help's own example tₙ = 4 + 3n, never the paper's numbers.

- **sa2Q1a.** `FunctionPlot` staircase t (points 1 to 5): the same step is the raison; a product would make the steps grow.
- **sa2Q1b.** Same staircase: from t₁ to t₅ there are four steps, one less than the rank (aₙ = a₁ + (n − 1)r).
- **sa2Q2a.** `FunctionPlot` far point t₁₀ (domain 0 to 12); for the equality, d(x) = 2x − 8 with colorBySign.
- **sa2Q2b.** `FunctionPlot` h(x) = 2x − 18 with colorBySign, points 9 and 10: the bound itself is the equality, the first whole n is next.
- **sa2Q3a.** `FunctionPlot` staircase with an hline at the average of the first and last term (7 + 10 + 13 + 16 = 4 × 11.5).
- **sa2Q3b.** `FunctionPlot` of the sum T(x) = x(11 + 3x)/2; to compare two offers, a difference with colorBySign.

## Tests

- `src/hybrid/conductor/2s-suar-2.play.test.ts`: every number from the
  sequence engine (`makeSystem`, `termValue`); `checkBoards` with named slips;
  an own test for the steps' `knownWrong` (1.b index shift, 3.a n + 1 terms),
  which `checkBoards` does not read.
- `src/content/help/2s-suar-2.test.ts`: sequence nodes hold no value, so the
  shared leak check sees nothing; this test keeps the paper's numbers out of
  levels 1 and 2, their kinds and the prepared answers.
