# bac2025c-ex1

- Chapter: `4s-m.probabilites` (Probabilités, year 4s, mathematiques)
- Subject: probability
- Source: Examen du baccalauréat · Session de contrôle 2025 · Mathématiques, Exercice 1 (4 points). Transcription in `docs/bac/maths/2025-controle.md` (no official correction exists for this session).
- Model in the app: `bac2022c-ex2` (the same urn shape: numbered balls, simultaneous draw of 2, a law, E and V, the trial repeated n times).
- Question-id prefix: `b25c1` (wave 1 batch, `docs/bac/maths/WAVE1_BATCH.md`).
- Stage: 1 to 3 for Q1, 2a, 2b; 2c, 3, 4a, 4b wait for the D126 pieces («soon» on the paper).

## Stage 0: the plan

### The exercise, as printed

Statement (before question 1):
> Une urne contient cinq boules indiscernables au toucher, marquées −1 ; −1 ; 0 ; 0 ; 1. Une épreuve consiste à tirer simultanément et au hasard deux boules de l'urne.

1. Soit l'événement M : « Avoir deux boules de même numéro ». Justifier que P(M) = 0,2.
2. On désigne par X la variable aléatoire égale à la somme des numéros des boules tirées.
   a) Déterminer la loi de probabilité de X.
   b) Calculer l'espérance E(X) et la variance V(X) de la variable aléatoire X.
   c) Calculer P(X ≤ E(X)).
3. Calculer P((X = 0)/M).
4. On répète l'épreuve précédente n fois de suite en remettant à chaque fois les deux boules tirées dans l'urne (n ≥ 2).
   a) Déterminer la probabilité p_n d'avoir au moins une fois deux boules de même numéro.
   b) Déterminer le plus petit entier n tel que p_n ≥ 0,99.

`experiment`: urn `[-1, -1, 0, 0, 1]`, `draw: simultaneous`, `k: 2`. Part 4 opening (« On répète l'épreuve… ») goes in the `intro` of 4a.

### The numbers (engine, `npx tsx` on `src/engine/calls.ts`, 2026-12-04)

| Value | Engine call | Result |
|---|---|---|
| card Ω | `outcomeCount` | 10 |
| P(M) | `probability {all_equal}` | 1/5 |
| P(X = −2), P(X = −1), P(X = 0), P(X = 1) | `probability {value_eq}`, `valueFn: sum` | 1/10, 2/5, 3/10, 1/5 |
| E(X) | `expectation {sum}` | −2/5 |
| E(X²) | `secondMoment {sum}` | 1 |
| V(X) | `variance {sum}` | 21/25 |
| P(X ≤ E(X)) = P(X = −2) + P(X = −1) | `probability {or[value_eq −2, value_eq −1]}` | 1/2 |
| P(X = 0 ∩ M) | `probability {and[value_eq 0, all_equal]}` | 1/10 |
| P(X = 0 / M) | `probability {value_eq 0, given all_equal}` | 1/2 |
| p_n | 1 − (4/5)ⁿ | formula in n |
| smallest n with p_n ≥ 0,99 | **no engine call yet** (see N4) | 21 by python: 0,8²⁰ ≈ 0,01153 > 0,01, 0,8²¹ ≈ 0,00922 ≤ 0,01; ln 0,01 / ln 0,8 ≈ 20,64 |

All agree with the transcription's expected answers (marked « non vérifié » there). No official correction exists for 2025 C, so there is no correction error to record.

### The questions, steps and board

| Q (id) | What he does (plan cards) | Template | Status |
|---|---|---|---|
| 1 (`b25c1-1`) | total C(5,2) = 10 · favourable: the two −1 and the two 0, C(2,2) + C(2,2) = 2 · ratio 2/10 = 0,2 (« Justifier », the goal is given: proof) | `num_same {balls, k: 2}` | builds today |
| 2a (`b25c1-2a`) | values of X {−2, −1, 0, 1} (pick) · each probability (lines) · sum = 1 (check) | `num_law {valueFn: sum}` | builds today |
| 2b (`b25c1-2b`) | E(X) · E(X²) · V(X) = E(X²) − E(X)² | `num_moments {valueFn: sum}` | builds today |
| 2c (`b25c1-2c`) | which values of X are ≤ −0,4 (pick: −2 and −1, not 0) · the sum of their probabilities | **N1** | needs something new |
| 3 (`b25c1-3`) | P(X = 0 ∩ M): the only draw is {0, 0} · P(M) from Q1 · the quotient | **N2** | needs something new |
| 4a (`b25c1-4a`) | one trial: P(M) = 1/5 (from Q1) · « au moins une fois » → the contrary « jamais » · (4/5)ⁿ · p_n = 1 − (4/5)ⁿ | **N3** | needs something new |
| 4b (`b25c1-4b`) | (4/5)ⁿ ≤ 1/100 · ln of both sides · divide by ln 0,8 < 0 (the sign flips, a pick) · n ≥ ln 0,01 / ln 0,8 ≈ 20,6 · n = 21 | **N4** | needs something new |

Board pictures (read-only): `Urn` and `OutcomeSpace` (Q1, 2a), `LawChart` (2a to 2c), `EventAreaModel` (Q3: M and X = 0), `ComplementView` (4a), a `FunctionPlot` of a model qⁿ with another q (4b).

### What is new for the app (each one its own yes)

All four are the « C10 probability additions » of `docs/bac/maths/CAPABILITIES_PLAN.md`. 2024 C Ex3 and 2023 C Ex2 (same wave) need conditional lines too.

- **N1. P(X ≤ a) read on a law** (Q2c). Today no template reads an event of X on its law. Default: a new ask on the numbered-ball law template (`src/method/templatesLaw.ts`), for example `num_law_event {balls, k, valueFn, values: [-2, -1]}`: a pick (which values of X are in the event, with the slip « 0 ≤ −0,4 » and « −0,4 rounded to 0 »), then a line (the sum of their probabilities, value from `probability {or…}`).
- **N2. A conditional probability by the formula** (Q3). `tree_*` needs a tree, `prob_events` has no conditional. Default: `num_conditional {balls, k, valueFn, event, given, reuseGiven: true}` in the same file: a line P(A ∩ B) (here 1/10), the given probability read again from Q1 (bare), a line for the quotient (1/10 ÷ 2/10 = 1/2); slips: the product instead of the quotient, P(X = 0) instead of P(X = 0 ∩ M) (3/10 ÷ 2/10 = 3/2 > 1), the quotient upside down.
- **N3. « Au moins une fois » in n** (Q4a). `num_repeat_law` gives P(Y = 0) = (4/5)ⁿ but not 1 − (4/5)ⁿ. Default: `num_repeat_law {p: [1, 5], k: "at_least_one"}`: one more `expr` node `1-(4/5)^n`, slips `(1/5)^n`, `1-(1/5)^n`, `(4/5)^n` alone, `n*(1/5)`.
- **N4. The smallest n with 1 − qⁿ ≥ c, solved with ln** (Q4b). Two missing pieces: an engine call (`smallestNAtLeastOne {p, target}` in `src/engine/calls.ts`, exact on fractions) for the value \val{nMin}, and lines in n (relation lines read only x today, `src/method/relationLine.ts`). Default: `fn_equiv` gets a `variable: "n"` argument (`1-(4/5)^n >= 99/100` ⇔ `(4/5)^n <= 1/100` ⇔ `n >= ln(1/100)/ln(4/5)`, checked today with x on [2, +∞[: it builds), the flip of the sign by ln 0,8 < 0 as a pick, and the conclusion n = \val{nMin} as a pick.

**Fallback if the owner prefers to wait for C10:** build Q1, 2a, 2b now with the existing templates, and show 2c, 3, 4a, 4b on the paper as « Bientôt » (`status: "soon"`), the way `bac2022c-ex4` shows its parts B and C.

- The owner's answer: 2026-12-04: N1–N4 approved, D126. Built in shared code by another session; until they are ready, Q1, 2a, 2b are built and 2c, 3, 4a, 4b stay «soon».

## Decisions

## Open questions

- (answered 2026-12-04, D126)

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Progress

- 2026-12-04: Q1, 2a, 2b built (exercise, trips, help with the three kinds on all 12 steps, glossary of 12). `check:exercise --stage 3 --fast` green. 2c, 3, 4a, 4b are `soon` on the paper until the D126 pieces are ready.
- Question ids: `b25c1Q1`, `b25c1Q2a`, `b25c1Q2b` (then `b25c1Q2c`, `b25c1Q3`, `b25c1Q4a`, `b25c1Q4b`).
- Model reused: `bac2022c-ex2` 1a, 2a, 2b, adapted to the sum. 2a has no `reuse` card (no value of X is an earlier event); its pick `p_zero` is new: the three draws of a zero sum ({0 ; 0} and each −1 with the 1).
- New slips in our own misconceptions file: `lists_ball_values_not_sums`, `forgets_sum_zero`, `forgets_opposite_pairs`.
- Similar questions: Q1 urns [−2, −2, 1, 1, 1, 3] (k = 2) and [1, 1, 1, 1, 2, 2, 3] (k = 3); 2a and 2b the sum on [−1, 0, 0, 1, 1] and the product on [1, 1, 2, 3, 3].
- Help pictures: GroupBoxes and OutcomeSpace (Q1 counts), OutcomeSpace coloured by `all_equal` on a model urn 6, 6, 6, 8, 8, 8, 8, 11 (never ours), EventAreaModel (the ratio), OutcomeSpace and LawChart of the sum on the model urn −3, 2, 4, 4, LawChart for E and V (model laws).
- 2026-12-04 (pieces ready): Q3, 4a, 4b built with the D126 pieces (`num_conditional` with `reuseGiven`, `num_repeat_law` with `k: at_least_one`, `num_repeat_smallest`), help with the three kinds on their 12 steps. `check:exercise --stage 3 --fast` green for Q1, 2a, 2b, 3, 4a, 4b.
- 4a and 4b set `builtFrames` so that the `opposite` and `flip` cards are worked by their pick (otherwise the board builds a lines frame for them).
- (solved later the same day, see below) **2c was `soon`**: `num_law_event` has only the cards `values` and `sum`, but a method needs at least 3 plan cards, and a third key (`check`) is refused because it is not a card key of the template. Sent to the coordinator; nothing shared changed. The 2c part is written in the generator, waiting for a third card key.
- Similar questions: Q3 the sum on [0, 0, 0, 1, 1] given M (3/4) and a twist on [−1, 0, 1, 1, 2] given « one ball carries 1 » (2/7); 4a p = 1/6 and p = 3/10 (named q_n); 4b p = 1/6 with 0,9 and p = 3/10 with 0,95.
- Help pictures for the new steps: EventAreaModel (A, B, intersection and conditional) on model counts, EventAreaModel with « jamais » and its complement, FunctionPlot of (3/4)^x, 1 − (3/4)^x and ln x. Model numbers: P(A∩B) = 1/12, P(B) = 1/4 → 1/3; p = 1/4 with 0,98 → n = 14. Never ours or a similar question's.

- 2026-12-04 (num_law_event fixed): 2c built with the cards `compare` (pick: −0,4 lies between −1 and 0), `values` (pick: {−2 ; −1}) and `sum` (line, 1/10 + 2/5 = 1/2); `builtFrames: [c_sum]`. All seven questions `available`; `check:exercise --stage 3 --fast` green. Model law in its help: −3, 0, 2, 5 with 1/8, 1/8, 1/2, 1/4 (E = 15/8, P = 1/4). Similar questions: P(X ≥ 0) on [−1, 0, 0, 1, 1] (4/5) and the product P(Y ≤ 3) on [1, 1, 2, 3, 3] (7/10).

## Tutor notes

- **b25c1Q1** (Justifier P(M) = 0,2): a simultaneous draw of 2 among 5 gives C(5,2) draws, all equally likely. M needs two balls carrying the same number: −1 and 0 are each on two balls (C(2,2) each), 1 is on one ball only, so it gives nothing. Show `OutcomeSpace` with `event: all_equal`, `colorBy: event` on a model urn (not ours), or `Urn` to show that the 1 is alone. The given 0,2 must come out of the calculation, never be copied.
- **b25c1Q2a** (law of the sum X): values −2, −1, 0, 1 (2 is impossible: one ball carries 1). Count each value's draws; the zero sum has three draws ({0 ; 0} and each −1 with the 1), the usual slip is to forget the −1 + 1 draws or to merge the two −1 balls. Show `OutcomeSpace` with `valueFn: sum`, `colorBy: value` on a model urn, then `LawChart` of a model law; the sum of the law must be 1.
- **b25c1Q2b** (E(X), V(X)): E(X) = Σ xᵢ pᵢ, E(X²) = Σ xᵢ² pᵢ, V = E(X²) − (E(X))². E(X) is negative here: its square is positive, and V is never negative. Show `LawChart` of a model law (values and heights); for the sign of V, a law with negative values only.
- **b25c1Q2c** (P(X ≤ E(X))): E(X) = −0,4 from 2b lies between −1 and 0, so the event holds the values −2 and −1 only: P = 1/10 + 2/5 = 1/2. The slips: rounding E(X) to 0 and adding P(X = 0) (`law_event_extra_value`), forgetting −2 (`law_event_missing_value`), taking the values above E(X) (`confuses_event_and_complement`: here it also gives 1/2, by chance, so the engine judges the values, not only the number). Show `LawChart` of a model law with the bound placed among the bars.
- **b25c1Q3** (P((X = 0) / M)): the intersection (X = 0) ∩ M is a sum of zero with two equal numbers, so only the two 0 balls: 1 draw of 10, 1/10. Then divide by P(M) = 1/5 from Q1: 1/2. The usual slips: dividing by P(X = 0) instead of P(M) (`reverses_condition`) or stopping at the intersection (`intersection_for_conditional`). Show `EventAreaModel` with two events and the `conditional` overlay on model counts; counting inside M (the 2 draws of M, one has sum 0) gives the same 1/2.
- **b25c1Q4a** (p_n, at least once in n repetitions): each trial is the experiment again with the balls put back, success M with p = 1/5. Go through the opposite event « jamais »: (4/5)^n, then p_n = 1 − (4/5)^n. The slips: « une seule fois » or « toujours » as the opposite, p^n instead of (1 − p)^n, forgetting 1 −. Show `EventAreaModel` with « jamais » and its complement, then `FunctionPlot` of a model (3/4)^x and 1 − (3/4)^x.
- **b25c1Q4b** (smallest n with p_n ≥ 0,99): rewrite to (4/5)^n ≤ 1/100 (the sense turns when moving the minus), apply ln (increasing, sense kept), divide by ln 0,8 < 0 (sense turns): n ≥ ln 0,01 / ln 0,8 ≈ 20,6, so n = 21. Check: 0,8^20 ≈ 0,0115 > 0,01 and 0,8^21 ≈ 0,0092 ≤ 0,01. The slips: keeping the sense after dividing by ln 0,8 (`ineq_direction`), rounding to 20 (`smallest_n_rounds_down`). Show `FunctionPlot` of ln x for the sign, and of a model 1 − (3/4)^x crossing its bound.
