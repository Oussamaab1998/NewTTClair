# B1 map: 4s-probabilites-statistiques (Bac: probabilités, variables aléatoires, lois continues, statistiques)

Written 2026-12-07 against the board on `probability-v2` (after 5fc1149), with the «How to use» rules 1 to 20 of `B1_CAPABILITIES.md`. Index: `docs/exercises/index/4s-probabilites-statistiques.json`. Mapped: the 11 entries whose source is not `app:` (6 own exercises, 5 bac exercises of Sc. exp, Sc. techniques and Sc. info). Map: `docs/content/b1/4s-probabilites-statistiques.json`, 85 questions. `python3 -I tools/content/gaps.py` reports no error for this file.

How I judged `have:`: I read `templatesUrnTree.ts` (`tree_from_urn`, urn and given branches), `templatesTree.ts` (`tree_*`), `templatesLaw.ts` (`num_*`), `templatesLawGiven.ts`, `templatesBinomial.ts`, `templatesEvents.ts`, `compare_results` in `templatesDrawTree.ts`, and the template args of the built `bac2023c-ex2`, `bac2024c-ex3` and `bac2022p-sc-ex2`.

## Counts by status

| status | questions |
|---|---|
| ok | 25 |
| extend | 5 |
| missing | 55 |
| **total** | **85** |

By exercise:

| exercise | ok | extend | missing | missing ids |
|---|---|---|---|---|
| 4s-ps-proba-1 | 2 | 1 | 3 | tpl.law_general, new:line.rounded |
| 4s-ps-proba-2 | 8 | 1 | 1 | tpl.law_general |
| 4s-ps-va-1 | 2 | 1 | 6 | tpl.law_general, tpl.prob_continuous, line.exact_real, new:line.rounded |
| 4s-ps-va-2 | 4 | 0 | 7 | tpl.prob_continuous, line.exact_real, line.letters, new:line.rounded |
| 4s-ps-stat-1 | 2 | 0 | 9 | engine.stats, tpl.stats_two, comp.PointPlacer, comp.StatsDistribution, new:line.rounded |
| 4s-ps-stat-2 | 2 | 0 | 7 | engine.stats, tpl.stats_two, line.exact_real, new:line.rounded |
| 4s-ps-bac-se-2026c-1 | 1 | 0 | 7 | engine.stats, tpl.stats_two, comp.PointPlacer, comp.StatsDistribution, line.letters, line.exact_real, new:line.rounded |
| 4s-ps-bac-st-2025c-1 | 1 | 0 | 6 | engine.stats, tpl.stats_two, tpl.prob_continuous, comp.PointPlacer, comp.StatsDistribution, line.letters, new:line.rounded |
| 4s-ps-bac-si-2026c-3 | 1 | 0 | 5 | engine.stats, tpl.stats_two, line.letters, line.exact_real, new:line.rounded |
| 4s-ps-bac-st-2023c-3 | 2 | 2 | 0 | (two extends: tree letters) |
| 4s-ps-bac-st-2026c-3 | 0 | 0 | 4 | tpl.prob_continuous, line.exact_real, line.letters, new:line.rounded |

Finite probability (trees, total probability, Bayes, «au moins un», the smallest n, the binomial law) is well covered: 18 of its 34 questions are `ok`, and most of the others miss only the rounding, independence with numbers or the tree letters. Statistics (no engine, no template) and the continuous laws are missing as whole chapters.

## The missing ids used most

| id | questions | exercises |
|---|---|---|
| `new:line.rounded` | 31 | 9 |
| `need:tpl.stats_two` | 23 | 5 |
| `need:engine.stats` | 14 | 5 |
| `need:tpl.prob_continuous` | 13 | 4 |
| `need:line.exact_real` | 10 | 6 |
| `need:line.letters` | 10 | 5 |
| `need:comp.PointPlacer` | 5 | 3 |
| `need:comp.StatsDistribution` | 5 | 3 |
| `need:tpl.law_general` | 4 | 3 |

(Only 9 missing ids in this unit.)

The one `new:` id:
- `new:line.rounded`: a line that reads an approximation asked by the paper («arrondi à 10⁻³», «à 10⁻² près», «à un mois près»): the student writes ≈ 0,391 and the board checks it is the rounding, at the asked digit, of a value the engine computed (an exact fraction, an exact real such as e^(−0,45), or a statistic such as r). Today every line is exact: 9/23 is checked, «≈ 0,391» is not read by anything. It is on almost every question of statistics and continuous laws, and on «valeur exacte puis arrondi» questions of finite probability. It is probably small (one comparison on a node value), so it should rank high in B2. It may also serve `need:tpl.numbers` (approximations) of 1ère / 2ème.

The 5 `extend`:
- **Tree letters.** `tree_complete` and `tree_reverse` print fixed letters A and F (`treeLabel` in `templatesTree.ts`); they have no `events` arg as `tree_from_urn` has. With the paper's D, R, B the board would print F: proba-1 1, proba-2 1b, bac-st-2023c-3 3 (p(A/B̄) via `tree_reverse` with `swap: true`). proba-1 5 also needs it but is `missing` for the rounding.
- **P(Ā) alone.** `tree_from_urn`'s `first` card asks p(A) only; p(Ā) is a node of `tree_complete` only (bac-st-2023c-3 1).
- **Variance of a given law.** `law_given` has asks `law` and `mean` only; V(X) of a game with gains needs a `var` ask (`num_moments` has the nodes, for numbered balls only): va-1 4.i.

## Exercises buildable today (every question `ok`)

None. Nearest:
- **4s-ps-bac-st-2023c-3**: no missing id, two `extend` (tree letters; a p(Ā) node). Buildable after those two small additions.
- **4s-ps-proba-2**: one missing question (3b.ii, independence with numbers: `need:tpl.law_general`) and one `extend` (tree letters on 1b).
- **4s-ps-proba-1**: `need:tpl.law_general` (independence) and `new:line.rounded` (3 and 5), plus the tree letters.

## What does not fit the scheme

- **Rounding.** No id names it, and it is everywhere in this unit (see `new:line.rounded`). When the exact value is a fraction the template already checks (proba-1 3, 5; va-2 A2a to A2c), B2 may decide that the rounding is the calculator's and the question is `ok`: that would make 5 more questions `ok`, but no more exercise buildable on its own.
- **Independence with numbers.** `compare_results` could pick the claim «p(A ∩ D) = p(A) × p(D)» (engine-checked on named inputs), but the product p(A) × p(D) = 0,0322 is a value no template has as a node, and a card cannot be its only check (rule 6). I used `need:tpl.law_general`, which names it.
- **Bayes on a complement.** `tree_from_urn` ask `bayes` gives p(A/B) only. p(B/D) where B is the other chain (proba-1 3) is played by declaring the tree from B first (`events: ["B", "D"]`, content only, so `ok`). p(A/D̄) and p(A/B̄) need `tree_reverse` (see the extends).
- **Statistics estimates and thresholds.** An estimate on the rounded line (3,03 × 8 + 8,73) is exact arithmetic, but no template holds the node: I used `need:tpl.stats_two` («an estimate»), not `need:tpl.fn_value`. The «à partir de quelle année» questions are `ok` through `fn_equiv` on the given model (x > 31,27/3,03, x > ln(60/2,41)/0,41), with the whole rank and the year as closing picks (rule 16).
- **Regression lines with rounded coefficients.** y = 3,03x + 8,73 is not equal to the exact a x + b, so an `expr_x` line cannot check it: `new:line.rounded` on top of `need:tpl.stats_two`. Mayer's line (G₁G₂) is exact (28/9 x + 76/9) and fits `have:line.expr_x` once the stats template exists. Mayer is named in `need:engine.stats` but not in `need:tpl.stats_two`: I put it under `need:tpl.stats_two`.
- **Letters of statistics.** The bac papers keep P and X, T and V, y and t, N and t. By rule 18 these are `need:line.letters` (regression lines, rewrites P = βe^(−0,1X), equations in X). The own exercises use x and y and do not need it.
- **The scatter plot.** «Représenter le nuage», «Placer G», «Tracer D / Δ» are `need:comp.PointPlacer` + `need:comp.StatsDistribution` (its ScatterPlot mode). The printed cloud of bac-se-2026c-1 is counted once on I.1a (rule 9 read for a cloud).
- **Exponential law.** `need:tpl.prob_continuous` says it needs `need:line.integral`. In the 4ème programme, p(X ≤ t) = 1 − e^(−λt) is a course formula, and the uniform law is (d − c)/(b − a): no integral is written in these exercises. I did not list `need:line.integral`. The uniform-law questions are rational and only miss the template; the exponential ones also need `need:line.exact_real` (e^(−0,45), ln 2/0,15) and, with λ unknown, `need:line.letters`.
- **3ème templates reused at the Bac.** `binomial_extreme` (asks `all` and `at_least_one`) plays 0,8³ (va-2 B5) and 1 − 0,95¹⁰ (va-2 A2b) on its own shape. I counted it `ok`, not a workaround. With p = e^(−0,45) (bac-st-2026c-3 4) it fails: p must be a fraction.

## `have:` ids that do not do all the list says

- `have:tpl.tree_complete`, `have:tpl.tree_reverse`: the list does not say that their labels are fixed A / F. Any paper with other letters is an `extend`.
- `have:tpl.tree_from_urn` (`bayes`): p(A/B) only, never a complement (p(A/B̄), p(Ā/B)).
- `have:tpl.num_law`: «law of X read on numbered balls (sum, product…)»: exactly sum, product, max or min of whole numbers; a gain with a stake (5 per red − 3) is not one of them (`need:tpl.law_general`).
- `have:tpl.law_given`: law and E(X) only; no E(X²) or V(X).
- `have:tpl.binomial_term`, `binomial_extreme`, `num_repeat_*`: p must be a fraction `[num, den]` (and `num_repeat_smallest` refuses answers above 150).
