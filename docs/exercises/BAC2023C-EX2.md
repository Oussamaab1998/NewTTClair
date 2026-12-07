# bac2023c-ex2

- Chapter: `4s-m.probabilites` (Probabilités, year 4s, mathematiques)
- Subject: probability
- Source: Bac Maths 2023, session de contrôle, Exercice 2 (4 points). Note: `docs/bac/maths/2023-controle.md`.
- Model in the app: `bac2022c-ex2` (words, help in kinds), `bac2022p-sc-ex2` and `bac2024c-ex3` (a tree in the bac notation p(B/A)).
- Question-id prefix: `b23c2` (`b23c2-1a` … `b23c2-3c`).
- Stage: registered by the coordinator; stage 4 done 2026-12-04 (play test 19 tests, TUTOR_NOTES in src/ai/packs/notes.ts). The full check is green for this exercise; the only red lines name bac2022p-ex4 and bac2023p-ex4.

## The exercise, in French as printed

On dispose d'un dé cubique équilibré dont les faces sont marquées −2 ; −2 ; 1 ; 1 ; 1 ; 1 et d'une boîte contenant deux cartes vertes et trois cartes rouges. Toutes les cartes sont indiscernables au toucher.

Un jeu consiste à lancer le dé deux fois de suite. On s'intéresse au produit des deux nombres obtenus.
- Si le produit des deux nombres obtenus est positif, on tire simultanément trois cartes de la boîte.
- Si le produit des deux nombres obtenus est négatif, on tire simultanément deux cartes de la boîte.

1. On considère les évènements A « Le produit des nombres obtenus est positif » et B « Avoir deux cartes vertes ».
   a) Montrer que p(A) = 5/9.
   b) Montrer que p(B) = 19/90.
2. On a obtenu deux cartes vertes, calculer la probabilité qu'on a obtenu un produit positif.
3. Un magasin offre une réduction à ses clients moyennant le jeu précédent. Le client bénéficie d'une réduction de 20 dinars sur chaque carte verte tirée et aucune réduction sur les cartes rouges. Soit X la variable aléatoire égale à la réduction totale en dinars obtenue par un client.
   a) Montrer que p(X = 0) = 17/90.
   b) Déterminer la loi de probabilité de X.
   c) Calculer l'espérance mathématique de X.

In the JSON: `statement` = the die, the box and the game (the two «Si…» lines). Part 1's `intro` = A and B. Part 3's `intro` = the shop and X.

## The numbers (engine, 2026-12-04, `runEngineCall`)

| Value | Engine call | Result |
|---|---|---|
| p(A) | `probability`, die as an urn `[-2,-2,1,1,1,1]`, `ordered_with_replacement`, k = 2, product ≠ −2 | 5/9 |
| p(B/A) | `probability`, cards `[1,1,0,0,0]` simultaneous k = 3, sum = 2 | 3/10 |
| p(B/Ā) | same, k = 2 | 1/10 |
| p(A ∩ B), p(Ā ∩ B) | `tree` {pA 5/9, pFgA 3/10, pFgNotA 1/10} | 1/6, 2/45 |
| p(B) | `tree` quantity `f` | 19/90 |
| p(A/B) | `tree` quantity `a_given_f` | 15/19 |
| p(X=0/A), p(X=0/Ā) | cards, sum = 0, k = 3 and k = 2 | 1/10, 3/10 |
| p(X = 0) | `tree` {5/9, 1/10, 3/10} `f` (1/18 + 2/15) | 17/90 |
| p(X = 40) | = p(B) | 19/90 |
| p(X = 20) | 1 − 17/90 − 19/90 (also `tree` {5/9, 3/5, 3/5}) | 3/5 |
| E(X) | 20 · 3/5 + 40 · 19/90 | 184/9 ≈ 20,44 |

No official-correction value differs from the engine (the paper prints 5/9, 19/90 and 17/90; the session note's 15/19, 3/5, 184/9 are now engine-checked). Note: p(X = 20 / A) = p(X = 20 / Ā) = 3/5, a nice check for the student (and a trap: p(X=20) is also «one branch» by chance).

## The questions

| App q | Paper | Uses | Template today | Steps (plan cards) |
|---|---|---|---|---|
| `b23c2q1a` | 1.a | — | `draw_tree` ask `same`: the die as an urn with replacement, `reds` 4 (face 1), `blacks` 2 (face −2), `letters` ["P","N"], `event` "A" | `event` (pick: A = same sign), `paths` (p(PP) = (4/6)², p(NN) = (2/6)²), `add` (5/9) |
| `b23c2q1b1` | 1.b (first half) | 1a | `tree_from_urn` (N1) ask `branches`, `branches` {5/9, 3/10, 1/10}, `reads` C(2,2)·C(3,1)/C(5,3) and C(2,2)/C(5,2) | `after_a` (3/10), `after_na` (1/10), `tree` (pick: the filled tree) |
| `b23c2q1b2` | 1.b (second half) | 1a, 1b1 | `tree_from_urn` ask `total` | `a_and_f` (5/9 · 3/10 = 1/6), `na_and_f` (4/9 · 1/10 = 2/45), `f` (19/90) |
| `b23c2q2` | 2 | 1b | `tree_from_urn` ask `bayes` | `which` (pick: p(A/B)), `formula` (pick: p(A ∩ B)/p(B)), `result` (15/19) |
| `b23c2q3a` | 3.a | 1a | `tree_from_urn` ask `total`, branches {5/9, 1/10, 3/10}, `events` ["A","(X = 0)"], `reads` C(3,3)/C(5,3), C(3,2)/C(5,2) | `a_and_f` (1/18), `na_and_f` (2/15), `f` (17/90) |
| `b23c2q3b` | 3.b | 1b2, 3a | `law_given` (N2) ask `law`, values [0, 20, 40], known 0 ← 3a `f`, 40 ← 1b2 `f` | `values` (pick), `reuse` (p(X = 40) = p(B) = 19/90), `others` (3/5), `check` (sum 1) |
| `b23c2q3c` | 3.c | 3b | `law_given` ask `mean`, same inputs | `formula` (pick: Σ xᵢ p(X = xᵢ)), `products` (20 · 3/5 = 12, 40 · 19/90 = 76/9), `mean` (184/9) |

Board: the `ProbabilityTree` (A/Ā, then B/B̄ or (X=0)), the `Urn` of the cards for the branch readings, a `LawChart` for 3b and 3c. Similar questions: the same templates on other dice and boxes (for example faces −1 ×3 / 2 ×3, a box of 3 green and 2 red).

## What is new for the app (needs the owner's yes)

The D126 pieces cover trees read on ONE urn (`tree_from_urn`: one ball marked, the second draw of the same kind, putBack) and laws on a numbered-ball urn (`num_law`, `num_moments`, `num_conditional`). Here the first stage is a die thrown twice and the second stage is a **different draw** (3 cards or 2 cards) chosen by the first. None of them builds that tree, and `templatesTree` (A / F, given branches) has no `total` and no `a_given_f` ask and prints F instead of B.

- **N1. A tree whose branches are given numbers** (default: a new source for `tree_from_urn`, in plain words «the same tree, but the numbers come from the paper's own experiments, not from one urn»).
  - Args: `branches: {a: [5,9], bGivenA: [3,10], bGivenNA: [1,10]}` in place of `marked`/`others`/`putBack`; each branch may carry its reading as counts (`reads: {bGivenA: "C(2,2)*C(3,1)/C(5,3)", bGivenNA: "C(2,2)/C(5,2)"}`) so the branch cards accept the combination line; `events` as today, plus a second-event label that is not a letter (`(X = 0)`) for 3a.
  - Asks: `branches` (without the `first` card: p(A) is the earlier question's), `total`, `bayes`, with today's slips, labels p(B/A), traps and coincidences.
  - Values from the engine's `tree` call (already there) and each read branch checked by `evaluateExact`.
- **N2. A law given by its values' probabilities** (default: `law_given`, «the law of X when its probabilities come from earlier questions, not from one urn»).
  - Args: `values` [0, 20, 40], `known` (values whose probability is an earlier node: 0 → 3a, 40 → 1b), the last value by 1 − the others.
  - Asks: `law` (cards `values`, `reuse`, `others`, `check`, as `num_law`) and `mean` (cards `formula`, `products`, `mean`).
  - Slips: today's `num_law` / `num_moments` ones (a value missing, the sum not 1, E(X) without the p, divides by the number of values).

Default if the owner says yes: one session builds N1 and N2 (like D126), and I build 1a meanwhile, then the rest when «pieces ready» comes. A cheaper fallback (not recommended): `int_lines` with a dummy letter n, which would show the n/k/m keys and say nothing about trees.

## The owner's answer

- 2026-12-04, yes: build N1 and N2 as shared pieces (D127); 1b stays one app question with two method steps (the default).

## Decisions

- 1a uses `draw_tree` ask `same` with the die as an urn with replacement (`reds` 4 = face 1, `blacks` 2 = face −2), letters P (la face positive) and N (la face négative), event A. Values `pA`, `pPP`, `pNN` come from the exercise's `experiment` (the die, `ordered_with_replacement`, k = 2, valueFn product).
- 1a similar questions: a die −1 ×3 / 2 ×3 (event C, 1/2); a bag of two 3 and three −1 drawn without replacement (event D, 2/5).
- The help's model is a bag of 7 tokens (five 3, two −1) drawn with replacement; its example event is D « le produit est négatif » ({PN, NP}), so no level shows the right card {PP, NN}.

- 1b is TWO app questions (`b23c2q1b1` the branches, `b23c2q1b2` the total), both labelled «1.b» on the paper, not one question with two method steps (the owner's default could not be kept): the board (`src/hybrid/conductor/relationMini.ts:42`, `src/ai/packs/build.ts:580`) reads only the first method step of a question's group, so a second step would never be played. Each card has its own wording so no sentence repeats: the first «D'abord, calculer p(B/A) et p(B/Ā)», the second the paper's «Montrer que p(B) = 19/90» (simulator finding, 2026-12-04).
- 3a writes the branches inside the path cards (no separate branch cards): the paper's 3.a only asks p(X = 0), and the branch readings C(3,3)/C(5,3), C(3,2)/C(5,2) are accepted on the path lines.
- Help models (all numbers differ from the exercise and the similar questions): a tree p(A) = 3/8 then a box of 4 green and 3 red (3 cards after A, 2 after Ā), E = exactly two green (18/35, 2/7, 27/140, 5/28, 13/35, 27/52); for 3a the same box with p(A) = 2/7 and «aucune verte»; for 3b/3c a law Y ∈ {0, 5, 10} with 2/7, 4/7, 1/7, E(Y) = 30/7.

## Open questions

1. (answered, D127) Build N1 + N2 as shared pieces: yes.
2. 1b is one paper question with two groups (the two branches, then the total). Default: one app question, two method steps.

## Tutor notes

- `b23c2q1a` (1.a, p(A) = 5/9): A is «the product is positive», which means the two faces have the same sign, so A = {PP, NN} (P = face 1, N = face −2). The two throws are independent: p(PP) = (4/6)², p(NN) = (2/6)², then add (incompatible issues). Typical slips: only PP (forgets that (−2)(−2) = 4 is positive), taking the mixed paths {PN, NP} (the complement), adding along a path. Picture: the `ProbabilityTree` of two throws with branches 2/3 and 1/3, marking the paths PP and NN; for «Un autre exemple» use the same tree on a bag of tokens marked 3 and −1 and mark the negative-product paths (PN, NP), never PP/NN with this exercise's numbers.
- `b23c2q1b1` (1.b first half, the branches): under A (product positive) three cards are drawn together from 2 green + 3 red, so p(B/A) = C(2,2)·C(3,1)/C(5,3) = 3/10; under Ā only two cards, p(B/Ā) = C(2,2)/C(5,2) = 1/10. Then the pick of the filled tree (each node's branches add to 1). Typical slips: swapping the draw sizes (3 cards under Ā), forgetting the red card in C(3,1), adding the two B branches to 1 (a column instead of a node). Picture: `ProbabilityTree` of the help model (p(A) = 3/8, a box of 4 green and 3 red), marking the branch under A, then under Ā, then the two branches of node A.
- `b23c2q1b2` (1.b second half, p(B) = 19/90): total probability on the tree, p(A ∩ B) = 5/9 · 3/10 = 1/6 and p(Ā ∩ B) = 4/9 · 1/10 = 2/45, then 1/6 + 2/45 = 19/90. Slips: one path only, adding the branches without the first level, using the upper branch under Ā. Picture: the same model tree, marking path A–E, then Ā–E, then both.
- `b23c2q2` (2, p(A/B) = 15/19): «on a obtenu deux cartes vertes» is what is known, so it goes after the bar; p(A/B) = p(A ∩ B)/p(B) = (1/6)/(19/90) = 15/19. Slips: p(B/A) (the condition reversed), p(A ∩ B) alone, the quotient upside down. Picture: the model tree, marking both paths to E (the denominator) and the path through A (the numerator).
- `b23c2q3a` (3.a, p(X = 0) = 17/90): X = 0 means no green card. Under A: C(3,3)/C(5,3) = 1/10; under Ā: C(3,2)/C(5,2) = 3/10 (note the branches swap sizes compared with B). Paths 5/9 · 1/10 = 1/18 and 4/9 · 3/10 = 2/15, total 17/90. Picture: the tree of the help model with «(Y = 0)» leaves (p(A) = 2/7), marking each path then both.
- `b23c2q3b` (3.b, the law): X ∈ {0, 20, 40} (only two green cards, so 60 is impossible); p(X = 0) = 17/90 from 3a, p(X = 40) = p(B) = 19/90 from 1b, p(X = 20) = 1 − 17/90 − 19/90 = 3/5, and the sum is 1. Nice check: p(X = 20/A) = p(X = 20/Ā) = 3/5. Slips: an extra value 60, a missing value, taking p(X = 0) as 1 − p(B). Picture: `LawChart` of the model law Y (0, 5, 10 with 2/7, 4/7, 1/7).
- `b23c2q3c` (3.c, E(X) = 184/9 ≈ 20,44 dinars): E(X) = 0 · 17/90 + 20 · 3/5 + 40 · 19/90 = 12 + 76/9 = 184/9. Slips: the plain average of the values (20), forgetting the probabilities. Picture: `LawChart` of the model law with its formula, E(Y) = 30/7, which leans toward the tallest bar.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
