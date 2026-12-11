# 4s-variables-ex1

- Chapters: `4s-se.variables-aleatoires` (first), `4s-m.probabilites`, `4s-st.variables-aleatoires`. Shared (D128): no `section` in the JSON.
- Index id `4s-ps-va-1`, question prefix `va1`. Batch D2, round 1.
- Subject: probability
- Source: our own exercise, `docs/exercises/4s/4s-probabilites-statistiques/VARIABLES_ALEATOIRES.md#exercice-3` (corrigé there, check script `check_variables_aleatoires.py`).
- Models in the app: `4s-probabilites-ex2` (pack M pilot, structure and words), `bac2023c-ex2` (`law_given`), `4s-derivabilite-ex2` (`num_claim`).
- Stage: 3 (stages 1 to 3 pass); waits to register.

## Stage 0: the plan

### The exercise, as printed

Statement: « Une urne contient 4 boules blanches et 2 boules rouges, indiscernables au toucher. Un joueur paie 3 dinars pour jouer une partie : il tire simultanément deux boules de l'urne et reçoit 5 dinars pour chaque boule rouge tirée. On note X la variable aléatoire égale au gain algébrique du joueur (somme reçue moins la mise de 3 dinars). »

1) Montrer que les valeurs prises par X sont −3, 2 et 7.
2) Déterminer la loi de probabilité de X.
3) a) Calculer E(X). b) Le jeu est-il favorable au joueur ? Justifier.
4) Calculer V(X) et σ(X) (arrondi à 10⁻³).
5) (part 2, its own intro) La durée T, en minutes, d'une partie suit la loi uniforme sur [0, 6]. a) p(3 ≤ T ≤ 5). b) p(T > 4). c) Une partie dure depuis 3 minutes : probabilité qu'elle se termine avant 5 minutes.

### Questions, templates, numbers (all from the engine)

The experiment: an urn of 6 balls (red = 1, white = 0), 2 drawn simultaneously; N = the number of reds (`valueFn: sum`); X = 5N − 3.

| id | label | template (args) | cards (picks in *italics*) | engine values |
|---|---|---|---|---|
| `va1q1` | 1 | `num_law` `gain {per 5, stake 3}`, `ask: values` | *reuse* (reds drawn: 0, 1 or 2), values (3 lines 5×0−3, 5×1−3, 5×2−3), *check* (X(Ω)) | −3, 2, 7 |
| `va1q2` | 2 | `num_law` same args, no ask | *values* (X(Ω)), others (3 lines), check (sum line) | 6/15 = 2/5, 8/15, 1/15; sum 1 (`probability` value_eq 0/1/2 on sum) |
| `va1q3a` | 3.a | `law_given` `ask: mean`, known −3 → 2/5, 2 → 8/15 | *formula*, products (3 lines), mean | E(X) = 1/3 (`fnAt` 5x−3 at E(N) = `expectation` = 2/3) |
| `va1q3b` | 3.b | `num_claim` `claim: 1/3>0` | *idea* (sign of E(X)), compare (line 1/3 > 0), *conclude* (favorable) | — |
| `va1q4a` | 4 (V) | `law_given` `ask: var` | *formula*, square (E(X²) = 9), var | E(X²) = 9, V(X) = 80/9 (`fnAt` 25x at `variance` of N = 16/45) |
| `va1q4b` | 4 (σ) | `num_exact` `ref sqrt(80/9)`, `target 4*sqrt(5)/3`, `round {places 3}` | *idea* (σ = √V), compute, approx, *conclude* | 4√5/3 ≈ 2,981 |
| `va1q5a` | 5.a | `prob_continuous` uniform on [0, 6], `ask: prob`, event 3..5, `variable T` | *formula*, *interval* ([3 ; 5]), value | 1/3 |
| `va1q5b` | 5.b | same, event from 4 | *formula*, *interval* (]4 ; 6]), value | 1/3 |
| `va1q5c` | 5.c | same, `ask: conditional`, event to 5, given from 3, `meet: true` | *formula*, *meet*, inter, given, quotient | 1/3, 1/2, 2/3 |

The official corrigé agrees with every engine value.

Question 4 of the paper is two questions in the app (V then σ), as the gap map rows 4.i and 4.ii say. 3.b is a `num_claim` (compare E(X) with 0) with its two picks; the gap map said «picks»: the line 1/3 > 0 is one more checked step.

### The fact that decides, and the picture (D113)

- Q1: X = 5 × (number of reds) − 3; the reds drawn are 0, 1 or 2. Picture: the `Urn` (example urn), `EventAreaModel` of the draws.
- Q2: each value of X is one count of reds; cas favorables / C(6,2). Picture: `EventAreaModel` (the draws split by number of reds), `LawChart` of the law.
- Q3a: E(X) = Σ xᵢ p(X = xᵢ), negative values keep their sign. Picture: `LawChart` of the example law.
- Q3b: the sign of E(X) decides. Picture: `LawChart` (gains and losses), `EventAreaModel`.
- Q4: V = E(X²) − E(X)²; a negative value squared is positive. σ = √V, exact then rounded. Picture: `LawChart`.
- Q5: uniform law = length of the interval / length of the whole interval; the conditional is a quotient of lengths. Picture: `PartWholeBar` (whole 9, the example interval [0 ; 9] of the help).

### Nothing new

parallel batch: nothing new, defaults used. No new template, engine function, component, schema field or shared word. New slips (if any) go in `4s-variables-ex1.misconceptions.json`.

The solo sheet: no `curve_draw` step here; every step is a line or a pick, so the sheet shows the keypad as usual.

## Owner's answer

parallel batch: nothing new, defaults used (2026-12-08).

## Decisions

- E(X) and V(X) in `values` come from the engine on N (the number of reds): `expectation`/`variance` with `valueFn: sum`, then `fnAt` of 5x − 3 and 25x. There is no engine call for a gain law's moments; the method graphs (`law_given`) compute E(X) and V(X) on their own from the law; both give 1/3 and 80/9 (checked with a probe script while building; stage 1 passes on the graphs' own values). No help test file was written.
- The uniform values in `values` come from `fnAt` of the length ratio ((5 − x)/6 at 3 and so on); the graphs compute them with `src/engine/continuous.ts`.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Tutor notes

For the AI tutor. One fact per question that decides, and the picture to use. The example game in the help is another one (urn 5 white 2 red, stake 5, 9 per red), never this exercise's numbers.

- **va1q1 (values of X)**: X is the gain, not the number of reds: X = 5 × (reds) − 3, and the reds drawn are 0, 1 or 2 (no red at all is the case students forget). Slips: `va1_no_red_forgotten`, `va1_more_reds_than_drawn`, `va1_counts_for_gains`, `mut.stake_forgotten`. Picture: `Urn`, then an `EventAreaModel` of the draws.
- **va1q2 (law of X)**: each value of X is one number of reds, so p(X = −3) is «no red», counted with C(4,2)/C(6,2). The three probabilities add up to 1: use that as the check, not as the answer. Picture: `EventAreaModel` split by reds, then `LawChart`.
- **va1q3a (E(X))**: each value times its probability, the loss −3 keeps its minus sign. Slips: `va1_mean_sums_probabilities` (adds the probabilities, gets 1), `mut.mean_of_values_unweighted` (plain average of −3, 2, 7). Picture: `LawChart` with the products under the bars.
- **va1q3b (favorable?)**: only the sign of E(X) decides; E(X) = 1/3 > 0, so favorable on average, which does not mean he wins every time. Slips: `va1_best_case_decides`, `va1_most_likely_decides`, `va1_favorable_means_always`, `va1_sign_read_backwards`. Picture: `LawChart` with losses below and gains above.
- **va1q4a (V(X))**: first E(X²) = 9 (squares are all positive, (−3)² = 9), then V = 9 − (1/3)² = 80/9; the square of E(X) is the step students skip. Slips: `mut.variance_forgets_square`, `mut.variance_reversed`. Picture: `LawChart`.
- **va1q4b (σ(X))**: σ = √V, exact 4√5/3, then ≈ 2,981 written with ≈, never =. Slips: `va1_sigma_is_variance`, `va1_sigma_is_half`, `va1_rounded_as_exact`. Picture: `LawChart`.
- **va1q5a (p(3 ≤ T ≤ 5))**: uniform law = length of the interval over the length 6: (5 − 3)/6 = 1/3. Slips: `va1_uniform_upper_end_only` (5/6), `mut.swap_numerator_denominator`, `mut.uniform_wrong_side`. Picture: `PartWholeBar`.
- **va1q5b (p(T > 4))**: the interval stops at 6, not at infinity: (6 − 4)/6 = 1/3. Slips: `va1_uniform_past_end`, `mut.uniform_wrong_side`. Picture: `PartWholeBar`.
- **va1q5c (conditional)**: «dure depuis 3 minutes» is the condition T ≥ 3; the meet with T ≤ 5 is [3 ; 5]; p = (1/3)/(1/2) = 2/3. Slips: `va1_meet_is_condition`, `va1_meet_is_union`, `mut.conditional_ignored`, `mut.quotient_upside_down`. Picture: `PartWholeBar`, the condition then the part of it that meets the event.
