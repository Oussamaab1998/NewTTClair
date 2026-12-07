# bac2026c-ex2

- Chapter: `4s-m.probabilites` (Probabilités, year 4s, mathematiques)
- Subject: probability
- Source: Bac Maths, session de contrôle 2026, Exercice 2 (4 points). Transcription `docs/bac/maths/2026-controle.md` (no official correction exists for this paper).
- Model in the app: `bac2022c-ex2` (a law, the binomial law in n) and `3s-se-probabilites-ex2` (two draws with replacement, `draw_tree`)
- Question-id prefix: `b26c2`
- Stage: 1 to 3 for 1a and 3a; 1b, 2a, 2b, 3b wait for the D126 pieces; question 4 «Bientôt» (wave 2).

## Stage 0: the plan

### The exercise, as printed

Statement (before question 1):
> Une urne contient deux boules blanches et une boule noire indiscernables au toucher. Une épreuve consiste à tirer au hasard, successivement et avec remise deux boules de l'urne.

1. On considère les événements A : « Avoir au moins une boule blanche » et B : « La première boule tirée est noire ». Vérifier que P(A) = 8/9 et calculer P(B).

Part 2 intro: « Soit n un entier naturel supérieur ou égal à 2. On répète l'épreuve précédente n fois de suite en remettant à chaque fois les deux boules tirées dans l'urne. »

2. X est la variable aléatoire égale au nombre de fois où l'événement A est réalisé.
   a) Déterminer, en fonction de n, la loi de probabilité de X.
   b) Déterminer, en fonction de n, l'espérance mathématique de X.
3. Y est l'aléa numérique qui vaut 0 si A n'est pas réalisé au cours des n épreuves, k si A est réalisé pour la première fois à la k-ième épreuve (1 ≤ k ≤ n).
   a) Déterminer P(Y = 0).
   b) Montrer que pour tout k ∈ {1, …, n}, P(Y = k) = 8 (1/9)^k.
4. E(Y) est l'espérance mathématique de Y.
   a) Montrer que E(Y) = 8/9 Σ_{k=1}^{n} k (1/9)^{k−1}.
   b) f(x) = 1 + x + x² + … + xⁿ sur ]0, 1[. Vérifier que E(Y) = 8/9 f′(1/9).
   c) Vérifier que f′(x) = (n x^{n+1} − (n+1) xⁿ + 1)/(1 − x)².
   d) En déduire que E(Y) = 9/8 (n (1/9)^{n+1} − (n+1)(1/9)ⁿ + 1).
   e) Montrer que pour tout a ∈ ]0, 1[, lim n aⁿ = 0, puis déterminer lim E(Y).

### The numbers (engine; checked in Python with exact fractions for n = 2, 3, 5)

| Value | Engine call / how | Result |
|---|---|---|
| P(A) | experiment `{urn: W, W, N, draw: ordered_with_replacement, k: 2}`, `probability` of «at least one white» | 8/9 (as printed) |
| P(A̅) | `probability` of «two black» | 1/9 |
| P(B) | `probability` of `at_position` 1 = black | 1/3 |
| P(X = k) | binomial B(n, 8/9) | C(n,k) (8/9)^k (1/9)^{n−k}; sum 1 for n = 2, 3, 5 |
| E(X) | n p | 8n/9 (n = 2: 16/9, n = 3: 8/3, as the law gives) |
| P(Y = 0) | `num_repeat_law` p = 8/9, k = 0 | (1/9)ⁿ |
| P(Y = k) | (1/9)^{k−1} · 8/9 | 8 (1/9)^k (as printed; the law of Y sums to 1) |
| E(Y) | Σ k P(Y = k) | n = 2: 88/81, n = 3: 272/243; equal to 8/9 f′(1/9) and to the 4c/4d closed forms (as printed) |
| lim E(Y) | n (1/9)^{n+1} → 0, (n+1)(1/9)ⁿ → 0 | 9/8 |

No value of the paper differs from the engine. There is no official correction to compare with.

### What the app can build today, and what it cannot

| Paper | App question | Template today | Status |
|---|---|---|---|
| 1 (P(A)) | `b26c2q1a` | `draw_tree` ask `at_least_one` (white): cards `opposite` (pick: A̅ = « deux boules noires »), `none` (line 1/3 × 1/3), `result` (line 1 − 1/9) | buildable |
| 1 (P(B)) | `b26c2q1b` | no ask for «the first ball is black». Default: `draw_tree` ask `paths` (the tree with replacement; its `first` card is P(B) = 1/3, then the four issues and their sum) | buildable, but asks more than the paper (the whole tree) |
| 2a | `b26c2q2a` | `num_repeat_law` only knows k = 0, 1, 2 (lines in n). The law for any k is a formula in **two letters**, n and k: the line checker (`ExprSpec.variable`) knows x or n, not both | **needs N2** |
| 2b | `b26c2q2b` | `num_repeat_mean` has the mean card **plus** two cards (bound, smallest n) this paper does not ask; `binomial_moments` needs a number n | **needs N3** |
| 3a | `b26c2q3a` | `num_repeat_law` p = 8/9, k = 0: cards `type` (pick: Y = 0 ⇔ A never happens in the n trials), `p` (line 8/9), `law` (line (1/9)^n, in n) | buildable |
| 3b | `b26c2q3b` | a formula in **k** («Montrer que»): no template, the line checker has no k (the README already lists «geometric rank» as missing) | **needs N4** |
| 4a | `b26c2q4a` | a sum Σ_{k=1}^{n}: nothing in the engine | **needs N5** (wave 2) |
| 4b, 4c | `b26c2q4b`, `b26c2q4c` | f(x) = 1 + x + … + xⁿ: a polynomial in x with a letter n; derivative and closed form | **needs N6** (wave 2) |
| 4d | `b26c2q4d` | a formula in n (substitute x = 1/9): the n-line checker could judge it, but no template offers it | **needs N7** |
| 4e | `b26c2q4e` | lim n aⁿ = 0 (a sequence, a letter a) and lim E(Y): sequence limits are wave 2 | **needs N8** (wave 2) |

### New pieces (each its own approval), in plain words

- **N1 (small)**: a `first` ask on `draw_tree` («la première boule est noire»: a pick of the event, then the first branch). Default: use `paths` (the whole tree), no new code.
- **N2 (medium)**: a binomial law «en fonction de n» for any k: the line P(X = k) = C(n,k) p^k q^{n−k} checked on whole numbers 0 ≤ k ≤ n ≤ 12 (a second letter in the n-line checker), plus a template `num_repeat_law_k`. Default: 2a «Bientôt».
- **N3 (small)**: `num_repeat_mean` with `ask: "mean"` (only the E = n p card). Default: 2b «Bientôt».
- **N4 (medium)**: a «rang du premier succès» template: P(Y = k) = q^{k−1} p as a line in k (k − 1 failures, then one success), with the goal 8 (1/9)^k given. Needs the letter k in the line checker (same work as N2). Default: 3b «Bientôt».
- **N5–N8 (large, wave 2)**: sums Σ in n, the derivative of 1 + x + … + xⁿ and its closed form, a formula in n by substitution, sequence limits. These are the «integral and sequence lines» of wave 2 (`docs/bac/maths/README.md`). Default: question 4 «Bientôt» on the paper until wave 2.

### Default if nothing new is approved

Build `b26c2q1a` (P(A)), `b26c2q1b` (P(B) through the tree) and `b26c2q3a` (P(Y = 0)); 2a, 2b, 3b and 4a–4e are on the paper with status `soon` («Bientôt»), the way `bac2022c-ex4` shows parts B and C. That is 3 of 10 paper questions (1.5 of 4 points).

Recommended: approve **N2 + N3 + N4** (one shared change to the n-line checker plus three small templates, useful for every «répétition d'épreuves» and «premier succès» exercise: 2025 C Ex1 and 2024 C Ex3 may need the same), then 1, 2a, 2b, 3a, 3b are built (7 app questions over 3 points); question 4 waits for wave 2.

### Steps per question (buildable ones)

- **q1a P(A)** (`draw_tree`, `at_least_one`, white): fact that decides: «au moins une blanche» is the opposite of «deux noires». Picture: `ProbabilityTree` of the two draws (2/3 white, 1/3 black on each level). Hard step split: name the opposite event (pick) → its probability on the tree (line) → 1 minus it (line). The goal 8/9 is given («Vérifier»).
- **q1b P(B)** (`draw_tree`, `paths`): fact: B is read on the first level of the tree only. Picture: the same tree, first level lit. Steps: first level (line), second level (line, same urn: with replacement), the four issues, their sum is 1.
- **q3a P(Y = 0)** (`num_repeat_law`, p = 8/9, k = 0): fact: Y = 0 means A fails at each of the n trials, which are independent. Picture: `SlotsPattern` of n slots all «A̅» (read-only). Steps: what Y = 0 means (pick), the probability of A̅ in one trial (line 1/9; slip: 8/9), the product (1/9)ⁿ (line in n; slips: (8/9)ⁿ, 1 − (8/9)ⁿ).

Similar questions (values to keep out of examples): to be fixed at stage 1 (an urn with 3 white, 1 black).

- The owner's answer: 2026-12-04: N1–N4 approved, D126 (built once in shared code by the session «Build the bac probability pieces (D126)»); question 4 Bientôt until wave 2.

## Decisions

- 2026-12-04 (D126): N1 first-ball ask, N2 binomial law for any k, N3 mean alone, N4 rank of the first success. 1a and 3a are built now; 1b, 2a, 2b, 3b are `soon` until «pieces ready»; 4a–4e `soon` until wave 2.

## Open questions

1. ~~Approve N2 + N3 + N4~~ answered: D126.
2. Tree letters: `draw_tree` names its colours R and B (rouge, blanche). Here the paper's B is an event («la première boule est noire») and the colours are blanche / noire. Default: the tree's labels come from the exercise's `names`; if the component still prints R / B, that is a doubt for the simulator pass.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Build status (2026-12-04)

- Built, stages 1 to 3 green (`check:exercise --stage 3 --fast`), six app questions:
  - `b26c2q1a` P(A): `draw_tree` at_least_one, letters B/N (cards opposite, none, result);
  - `b26c2q1b` P(B): `draw_tree` ask first, event B (cards event, first, check);
  - `b26c2q2a` law of X: `num_repeat_law` k = "any", a line in n and k (cards type, p, law);
  - `b26c2q2b` E(X): `num_repeat_mean` ask mean (cards type, p, mean);
  - `b26c2q3a` P(Y = 0): `num_repeat_law` k = 0 (cards type, p, law);
  - `b26c2q3b` P(Y = k): `num_repeat_rank`, goal 8(1/9)^k (cards meaning, p, rank).
- 2026-12-04: the D126 pieces first had 2 cards (schema needs 3); reported, and the pieces session added `check` / `p` cards. Built with them the same day.
- Left out: `mut.variance_for_mean` on the 2b card «E(X) = np(1 − p)». The shared slip has no «Mes erreurs» title and why, and its feedback uses refused words (المتوسّط, التبعثر); the card keeps its own feedback. To add back once the library entry is worded.
- On the paper as `soon`: 4a to 4e (wave 2).
- Generators (scratchpad, copied to the shared notes folder `bac2026c-ex2-gen/`): `gen_ex.py`, `gen_trips.py`, `gen_help.py`, `rich.py`. They rewrite the four content files whole; edit them, not the JSON.
- Example numbers in the help: an urn of 2 red / 5 white with replacement (2/7, 5/7, 25/49, 24/49) and a success of 2/7 over 3 trials (125/343). Kept apart from the exercise (1/3, 2/3, 1/9, 8/9) and the similar questions (3 white 1 black: 1/16, 15/16; 1 red 4 green: 1/25, 24/25; 3/4, 1/4; 2/3, 1/3).
- (Before stage 4) No help test `src/content/help/bac2026c-ex2.test.ts` yet: the model's test reads `CATALOG`, so it can run only after `--register`.
- Stage 4 (2026-12-04, after the coordinator's `--register`): `check:exercise -- bac2026c-ex2` says «Ready».
  - Play test `src/hybrid/conductor/bac2026c-ex2.play.test.ts`, 18 tests: every question to its recipe and both similar questions, wrong picks and lines, «ما نعرفش» ×3. 1a opens `ComplementView` after the right pick (a `component` act). 3b: the rank's product first (support), then 8 × (1/9)^k is credited; the printed form alone is not.
  - Help test `src/content/help/bac2026c-ex2.test.ts` (read from the JSON, 2 tests): one ladder per card, no step's own result in levels 1 and 2.
  - `TUTOR_NOTES['bac2026c-ex2']` added (6 questions, `hybridOnly`).
  - Fixes: 3b sim_same lost its goal (it was the same text as the formula, so the similar question could never finish). 3b read: hint 2 and the wrong-tap message no longer say «première fois», the words he must find (`readSteps.test.ts`). Paper 4.d in two display lines (`\right.` / `\left.`). «la k‑ième épreuve» inside derja takes a non-breaking hyphen. No `p_n` with an underscore in student text (the hits are ids and slots).

## Tutor notes

- `b26c2q1a` (P(A) = 8/9): A is «au moins une boule blanche» in two draws with replacement; the fast road is the contrary event Ā = {NN}, P(NN) = (1/3)(1/3), then 1 − P(NN). Picture: the two-level `ProbabilityTree` (B 2/3, N 1/3 on each level) with the NN path marked; `ComplementView` (read-only) shows A and Ā filling all the issues. Common slips: taking {BB} as the contrary, «exactement une» for «au moins une», forgetting the 1 −.
- `b26c2q1b` (P(B) = 1/3): B is «la première boule est noire», so B = {NB, NN} and only the first draw counts: P(B) is the first branch N (1 ball out of 3), then the two first branches add to 1. Picture: the exercise's two-level `ProbabilityTree` with the N branch and its two paths marked. Slips: B taken as {NN} only, dividing black by white. Doubt: the tree's letter B (blanche) and the event B share a letter; say «la boule blanche» and «l'événement B» in full.
- `b26c2q2a` (law of X): X counts the successes A over n identical independent trials (balls put back), so X ~ B(n, 8/9) and P(X = k) = C(n,k)(8/9)^k(1/9)^(n−k) for k = 0…n; the line is checked in both letters n and k. Picture: a three-level `ProbabilityTree` of S / S̄ with the two-success paths marked, and `SlotsPattern` (n = 4, k = 2) for the count of places C(n,k). Slips: the count C(n,k) forgotten, the failures raised to n, success and failure swapped.
- `b26c2q2b` (E(X) = 8n/9): X ~ B(n, 8/9) from 2a, so E(X) = np with p = 8/9 carried from question 1; n stays a letter. Picture: a three-level S / S̄ `ProbabilityTree` (each trial adds p). Slips: p alone (one trial), np(1 − p) (the variance), success and failure swapped.
- `b26c2q3a` (P(Y = 0) = (1/9)ⁿ): Y = 0 means A fails at every one of the n independent trials (balls put back), so P(Y = 0) = (1 − P(A))ⁿ. Picture: a three-level `ProbabilityTree` of S / S̄ with the all-S̄ path marked (own numbers, never 8/9 or 1/9 as an answer). Slips: (8/9)ⁿ (success and failure swapped), reading Y as a count of successes.
- `b26c2q3b` (P(Y = k) = 8(1/9)^k, «Montrer que»): Y = k means A fails at the k − 1 first trials and happens at the k-th; independence gives (1/9)^(k−1) · 8/9 = 8 (1/9)^k (write 8/9 as 8 · 1/9, then group the powers). Picture: a three-level S / S̄ `ProbabilityTree` with the path S̄ S̄ S marked (own numbers). Slips: k failures instead of k − 1, the final success forgotten, success and failure swapped.
