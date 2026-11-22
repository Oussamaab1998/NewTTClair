# 3s-se-probabilites-ex2

- Chapter: `3s-se.probabilites` (Probabilités, year 3s, sciences-experimentales)
- Subject: probability
- Source: our own exercise, `docs/exercises/3se/T2_CH10_PROBABILITES.md`, «Exercice 2 — Une urne, trois façons de tirer» (verified by `check_t2_ch10.py`: 63 checks pass, 2026-11-22). The corrigé and the engine agree on every value (no typo found).
- Model in the app: bac2022p-sc-ex2 (a tree on the board, filled live) for questions 1 and 2; 3s-se-denombrement-ex2 (`count_product` on a named experiment) for 3.a; bac2022c-ex2 (`num_same`, two balls drawn at once) for 3.b; bac2022c-sc-ex2 (`binomial_term` with `p` carried from an earlier question) for 5
- Stage: 0, the plan (the owner says yes before stage 1)
- Build order: after the keypad (D97) and Dénombrement merges, in a new worktree from that base (the tree, the board figure and the end card change shared files)

## Stage 0: the plan

### The statement, in French

Une urne contient 3 boules rouges et 2 boules blanches, indiscernables au toucher. Un joueur tire deux boules de l'urne ; il gagne la partie si les deux boules tirées sont de la même couleur. On compare trois façons de tirer les deux boules. On note R une boule rouge et B une boule blanche.

1. Tirage successif avec remise : le joueur tire une boule, note sa couleur, la remet dans l'urne, puis tire une deuxième boule.
   a) Construire un arbre de choix et donner la probabilité de chacune des issues RR, RB, BR et BB.
   b) Calculer la probabilité de l'événement G₁ : « le joueur gagne ».
   c) Calculer la probabilité d'obtenir au moins une boule blanche.
2. Tirage successif sans remise : le joueur tire une boule, puis une deuxième sans remettre la première.
   a) Les deux tirages sont-ils indépendants ? Construire un arbre de choix et donner la probabilité de chacune des issues RR, RB, BR et BB.
   b) Calculer la probabilité de l'événement G₂ : « le joueur gagne ».
   c) Calculer la probabilité que la deuxième boule tirée soit blanche. Comparer avec la probabilité que la première boule tirée soit blanche.
3. Tirage simultané : le joueur tire les deux boules en même temps.
   a) Combien y a-t-il de tirages possibles ?
   b) Calculer la probabilité de l'événement G₃ : « le joueur gagne ». Comparer avec p(G₂).
4. Quelle façon de tirer est la plus favorable au joueur ?
5. Le joueur joue trois parties. À chaque partie, il tire simultanément deux boules, puis les remet dans l'urne ; les parties sont donc indépendantes. Calculer la probabilité que le joueur :
   a) gagne les trois parties ;
   b) gagne au moins une partie ;
   c) gagne exactement une partie.

Two rules of the 3ème programme shape every card (chapter file header and `component_maps/map_3se.md`): the manual writes **no conditional notation** (no p(A/B): a second-level branch is «la probabilité de R si la première boule est R»), and 3ème has **no random variable and no binomial law** (question 5 is a three-level tree; the words «loi binomiale» never appear).

### The questions, one line each

| id | asked | uses | template |
|---|---|---|---|
| pr2q1a | tree with replacement, p(RR), p(RB), p(BR), p(BB) | the urn | **new** `draw_tree` `{ask: "paths"}`, experiment `avec_remise` |
| pr2q1b | p(G₁) | 1a's RR and BB | **new** `draw_tree` `{ask: "same"}`, `avec_remise` |
| pr2q1c | p(at least one white) | 1a's RR (the opposite event) | **new** `draw_tree` `{ask: "at_least_one", value: 0}`, `avec_remise` |
| pr2q2a | independent? then tree without replacement, the four issues | the urn after one ball is out | **new** `draw_tree` `{ask: "paths"}`, `sans_remise`, plus a pick |
| pr2q2b | p(G₂) | 2a's RR and BB | **new** `draw_tree` `{ask: "same"}`, `sans_remise` |
| pr2q2c | p(second ball white), compared with p(first ball white) | 2a's RB and BB, the first level | **new** `draw_tree` `{ask: "second", value: 0}`, `sans_remise`, plus a pick |
| pr2q3a | number of simultaneous draws | — | existing `count_product` `{}`, `simultane` (**two additive slips**) |
| pr2q3b | p(G₃), compared with p(G₂) | 3a's total; 2b for the comparison | existing `num_same` `{balls: [1,1,1,0,0], k: 2, reuseTotal: true}` (**label argument**), plus a pick |
| pr2q4 | the most favourable way | 1b, 2b, 3b | **new** (tiny) `compare_results`: no node, three picks |
| pr2q5a | win the three games | p = p(G₃) from 3b | **new** `binomial_extreme` `{ask: "all", n: 3}`, input `p` (alternative: existing `binomial_term` `{n: 3, k: 3}`, open question 5) |
| pr2q5b | win at least one game | p from 3b | **new** `binomial_extreme` `{ask: "at_least_one", n: 3}`, input `p` |
| pr2q5c | win exactly one game | p from 3b | existing `binomial_term` `{n: 3, k: 1}`, input `p` |

Cross-question inputs (`inputs` in content, resolved by the loader on the earlier question's own experiment): 5a, 5b, 5c take `p` from `pr2q3b`'s node `result` (2/5), as bac2022c-sc-ex2 3a takes it from `1/m1`. Question 4 takes `a` (1b's `same`), `b` (2b's `same`), `c` (3b's `result`). Questions 1b, 1c, 2b, 2c need no input: `draw_tree` recomputes the tree from the urn, and RR, BB are accepted as written again (bare, «lu sur l'arbre»).

### The experiments

Named experiments (Dénombrement Ex2, Decisions 1). The urn, written out in each: `r1`, `r2`, `r3` value 1 (red), `b1`, `b2` value 0 (white). No exercise-level `experiment`.

| name | draw | k | outcomes | questions |
|---|---|---|---|---|
| `avec_remise` | `ordered_with_replacement` | 2 | 25 | 1a, 1b, 1c |
| `sans_remise` | `ordered` | 2 | 20 | 2a, 2b, 2c |
| `simultane` | `simultaneous` | 2 | 10 | 3a, 3b |
| `trois_parties` (optional, open question 9) | `ordered_with_replacement` | 3 | 1000 | `\val` of question 5 only |

`trois_parties` is the urn of the 10 simultaneous draws of question 3 (`r1r2` … `b1b2`), value 1 for a winning draw (same colour: 4 of them), drawn three times with replacement. Every count is under `MAX_ENUMERATION` (20000) and every listed space under the views' cap (60).

### The numbers (computed with `src/engine`, 2026-11-22)

Computed by a throwaway jest probe calling `runEngineCall`, `enumerateOutcomes`, `solveTwoEventTree`, `buildGraphFor` and `mutationsFor` (deleted after). «exists»: the call works today. «new»: needs the event `at_position` or the `given` argument (below); the probe got the value by filtering the engine's own enumeration, and `solveTwoEventTree` (A = first ball red, F = second ball red) gave the same tree a second way. `check_t2_ch10.py` agrees with every row.

| value | engine call or template | result | status |
|---|---|---|---|
| outcomes with replacement | `outcomeCount` @`avec_remise` | 25 | exists |
| 1st draw: R, B | `probability {event: at_position(1, 1)}` / `(1, 0)` @`avec_remise`; `draw_tree` nodes `first_r`, `first_b` | 3/5, 2/5 | new event |
| 2nd draw after R or after B: R, B | `probability {event: at_position(2, 1), given: at_position(1, 1)}` (and the three others) | 3/5, 2/5 (the same after R and after B) | new `given` |
| p(RR) | `probability {event: value_eq(count_value 1 = 2)}` @`avec_remise` | 9/25 | exists |
| p(RB), p(BR) | `probability {event: and(at_position(1, 1), at_position(2, 0))}`, and the reverse | 6/25, 6/25 | new event |
| p(BB) | `probability {event: value_eq(count_value 0 = 2)}` | 4/25 | exists |
| p(G₁) | `probability {event: all_equal}` @`avec_remise` | 13/25 | exists |
| p(no white) | `probability {event: not(any_value 0)}` | 9/25 | exists |
| p(at least one white) | `probability {event: any_value 0}` | 16/25 | exists |
| outcomes without replacement | `outcomeCount` @`sans_remise` | 20 | exists |
| 1st draw: R, B | `at_position(1, ·)` @`sans_remise` | 3/5, 2/5 | new event |
| after R: R, B | `probability {event: at_position(2, ·), given: at_position(1, 1)}` | 1/2 (2/4), 1/2 (2/4) | new `given` |
| after B: R, B | same, `given: at_position(1, 0)` | 3/4, 1/4 | new `given` |
| p(RR), p(BB) | `value_eq(count_value 1 = 2)`, `value_eq(count_value 0 = 2)` @`sans_remise` | 3/10, 1/10 | exists |
| p(RB), p(BR) | positional, as above | 3/10, 3/10 | new event |
| p(G₂) | `probability {event: all_equal}` @`sans_remise` | 2/5 | exists |
| p(2nd white), p(1st white) | `probability {event: at_position(2, 0)}`, `(1, 0)` @`sans_remise` | 2/5, 2/5 | new event |
| (not asked) p(at least one white) without replacement | `any_value 0` @`sans_remise` | 7/10 | exists |
| simultaneous draws | `outcomeCount` @`simultane`; `choose {n: 5, k: 2}`; `count_product` node `result` | 10 | exists |
| two reds, two whites | `choose {n: 3, k: 2}`, `choose {n: 2, k: 2}` | 3, 1 | exists |
| winning draws | `count {event: all_equal}` @`simultane`; `countExpr "C(3,2)+C(2,2)"`; `num_same` node `fav` | 4 | exists |
| p(G₃) | `probability {event: all_equal}` @`simultane`; `num_same` node `result` | 2/5 | exists |
| 4: p(G₁) vs p(G₂), p(G₃) | the three values above; the comparison is a `count_claim` card (relation `le`) | 13/25 > 2/5 | exists |
| 4: 0.52 and 0.4 | no call shows a value as a decimal (`\val` prints fractions) | — | open question 4 |
| 5: one game won, lost | p carried from 3b; q = 1 − p computed by the template | 2/5, 3/5 | template |
| 5a: GGG | `binomial_extreme` `ask: "all"` node `branch` (or `binomial_term` k = 3: seq 8/125, count 1, result 8/125); cross-check `probability {event: value_eq(count_value 1 = 3)}` @`trois_parties` | 8/125 | template; call exists |
| 5b: PPP | `binomial_extreme` `ask: "at_least_one"` node `none`; `value_eq(count_value 1 = 0)` @`trois_parties` | 27/125 | template; call exists |
| 5b: at least one game | node `result`; `any_value 1` @`trois_parties` | 98/125 | template; call exists |
| 5c: one branch (GPP) | `binomial_term` `{n: 3, k: 1}` node `seq` | 18/125 | exists |
| 5c: exactly one game | `binomial_term` node `result`; `value_eq(count_value 1 = 1)` @`trois_parties` | 54/125 | exists |
| (not asked) exactly two games | `value_eq(count_value 1 = 2)` @`trois_parties` | 36/125 | exists |

Lines the board already reads (probed with `evalChain`): fractions, `+ − × ÷`, brackets; `(2/5)^3 = 8/125`, `1 − (3/5)^3 = 98/125` and `13/25 = 0.52` too, but only on a graph that sets `powers` (open question 6). Existing templates on these numbers, read by `evaluateLine`: 3a `C(5,2) = 10` and `5 × 4 ÷ 2 = 10` credited, `5 × 4 = 20` and `A(5,2) = 20` named `drop_division`; 3b `C(3,2) + C(2,2) = 4`, `3 + 1 = 4`, `4/10 = 2/5` and `8/20 = 2/5` credited, `4/20 = 1/5` named; 5c `2/5 × 3/5 × 3/5 = 18/125`, `3`, `3 × 18/125 = 54/125` credited, `18/125` on the last card named `one_sequence_as_P_X_k`.

### Known wrong values

Each value computed by the engine's expression evaluator (`parseExpression` + `evaluateExact`) or, for the existing templates, by `mutationsFor` on the built graph. «tree», «q2», «law», «count» name the library that already has the id; «new» ids get an English description (and derja at stage 1). **Bold** rows equal a right value of the same card: the coincidence guard drops them as slips.

| q | card | wrong | expression | where it comes from |
|---|---|---|---|---|
| 1a | first | 3/2 | 3 ÷ 2 | reds over whites, not over the 5 balls (`colours_ratio`, new) |
| 1a | first | 1/5 | 1 ÷ 5 | one ball over five (`one_ball_for_colour`, new) |
| 1a | second | 1/2, 3/4, 1/4 | 2/4, 3/4, 1/4 | the ball kept out although it is put back (`removal_assumed`, new) |
| 1a | paths | 6/5, 1, 4/5 | 3/5 + 3/5, 3/5 + 2/5, 2/5 + 2/5 | branches added (`adds_along_path`, tree). 1 is right on `check` (another card: kept) |
| 1a | paths | 3/5, 2/5 | the second branch alone | `branch_for_path` (tree); right on `first` and `second` (kept) |
| 1a | paths | 3/10, 1/10 | 3/5 × 2/4, 2/5 × 1/4 | `removal_assumed` (2a's numbers) |
| 1a | paths | 12/25 | 3/5 × 2/5 + 2/5 × 3/5 | RB and BR taken as one issue (`one_of_each_for_path`, new) |
| 1a | paths | 1/4 | 1 ÷ 4 | the four issues taken as equally likely (`issues_equally_likely`, new) |
| 1a | check | 2 | 3/5 + 2/5 + 3/5 + 2/5 | the second-level branches added (`sums_a_column`, tree, today a pick only) |
| 1b | add | 9/25, 4/25 | one issue only | `one_path_only` (new); right on `paths` (kept) |
| 1b | add | 36/625 | 9/25 × 4/25 | `multiplies_paths` (tree, today a pick only) |
| 1b | add | 12/25 | 6/25 + 6/25 | the opposite event, two different colours (`complement_event_given`, new) |
| 1b | add | 1/2 | 2/4 | two winning issues among four (`issues_equally_likely`) |
| 1b | add | 1 | 3/5 + 2/5 | `adds_branches_for_total` (tree) |
| 1b | add | 2/5 | 3/10 + 1/10 | `removal_assumed` (2b's answer) |
| 1c | result | 9/25 | p(RR) | `forgot_one_minus` (q2); right on `none` (kept) |
| 1c | result | 12/25 | 6/25 + 6/25 | `exactly_instead_of_at_least` (q2) |
| 1c | result | 21/25 | 1 − 4/25 | the opposite taken as «no red» (`colour_swapped`, q2) |
| 1c | result | 4/25 | p(BB) | `all_instead_of_at_least` (count) |
| 1c | result | 2/5 | the first draw only | `first_draw_only` (new) |
| 1c | result | 4/5 | 2/5 + 2/5 | the whites of the two draws added, BB counted twice (`adds_whites`, new) |
| 1c | result | 3/4 | 3 issues of 4 | `issues_equally_likely` |
| 1c | result | 7/10 | 1 − 3/10 | `removal_assumed` |
| 2a | after_r | 3/5, 2/5 | the full urn | `replacement_assumed` (new); right on `first` (kept) |
| 2a | after_r | 3/4 | 3 R over 4 | the red not removed (`colour_not_removed`, new); right on `after_b` (kept: why the second level has two cards) |
| 2a | after_r | 2/5 (R) | 2 R over 5 | `total_not_reduced` (new). **Same value as `replacement_assumed` for B on this card**: ambiguous (open question 7) |
| 2a | after_b | 3/5, 2/5 | the full urn | `replacement_assumed` |
| 2a | after_b | 1/2 (B) | 2/4 | `colour_not_removed`; right on `after_r` (kept) |
| 2a | after_b | 1/5 (B) | 1 ÷ 5 | `total_not_reduced` |
| 2a | paths | 9/25, 6/25, 6/25, 4/25 | question 1's products | `replacement_assumed` |
| 2a | paths | 11/10, 11/10, 23/20, 13/20 | 3/5 + 2/4, …, 2/5 + 1/4 | `adds_along_path` |
| 2a | paths | 1/2, 3/4, 1/4 | the second branch alone | `branch_for_path`; right on `after_r`, `after_b` (kept) |
| 2a | paths | 9/20 (RR), 1/5 (BB) | 3/5 × 3/4, 2/5 × 2/4 | `colour_not_removed` |
| 2a | paths | 6/25 (RR), 2/25 (BB) | 3/5 × 2/5, 2/5 × 1/5 | `total_not_reduced`. RR's 6/25 is RB's `replacement_assumed` with the same factors: ambiguous (open question 7) |
| 2a | paths | 1/4 | 1 ÷ 4 | `issues_equally_likely`; right on `after_b` (kept) |
| 2b | add | 3/10, 1/10 | one issue only | `one_path_only` |
| 2b | add | 13/25 | 9/25 + 4/25 | `replacement_assumed` (1b's answer) |
| 2b | add | 1/2 | 2/4 | `issues_equally_likely` |
| 2b | add | 3/5 | 3/10 + 3/10 | `complement_event_given` |
| 2b | add | 3/100 | 3/10 × 1/10 | `multiplies_paths` |
| 2b | add | 3/4 | 2/4 + 1/4 | `adds_branches_for_total` |
| 2b | add | 13/20 | 3/5 × 3/4 + 2/5 × 2/4 | `colour_not_removed` |
| 2b | add | **2/5** | the first branch B | `first_branch_for_path` (tree). **Equals p(G₂)**: a trap, never a credit |
| 2b | add | **2/5** | 1 − 3/5 | `complement_of_first_branch` (tree). **Equals p(G₂)**: a trap |
| 2c | add | 1/2, 1/4 | a second-level branch alone | `branch_for_path` |
| 2c | add | 3/4 | 2/4 + 1/4 | `adds_branches_for_total` |
| 2c | add | 3/10, 1/10 | one issue only | `one_path_only` |
| 2c | add | 3/5 | 3/10 + 3/10 (RB + BR) | «exactly one white» (`exactly_one_white`, new) |
| 2c | add | 7/10 | 3/10 + 3/10 + 1/10 | «at least one white» (`at_least_for_second`, new) |
| 2c | add | **2/5** | the full urn again | `replacement_assumed`. **Equals the answer**: a trap |
| 2c | add | **2/5** | 1 − 3/5 | `complement_of_first_branch`. **Equals the answer**: a trap |
| 2c | add | **2/5** | RR + BB (2b's road) | **The same line as the right one**: RR = RB = 3/10, and even `3/5 × 2/4 + 2/5 × 1/4` has RB's factors. No line can catch it; the `event` pick ({RB, BB}) carries the reasoning |
| 3a | product | 20 | 5 × 4, A(5,2) | `drop_division`: the 20 ordered draws of question 2 (engine, `count_product`) |
| 3a | product | 21, 14, 15, 12, 6, 8 | 7 × 6 ÷ 2, … | `start_number_off` (engine, `count_product`) |
| 3a | product | **10** | 5 × 2 | `n_times_k`. **Equals C(5,2)**: today `count_product` drops it and **credits** `5 × 2 = 10` (probed). New: a trap, as `num_same` already does |
| 3a | product | 25 | 5², 5 × 5 | counted with replacement (`repeats_allowed`, count). Today «generic»: new slip of the subset mode |
| 3b | total | 20, 1 | 5 × 4; C(2,2) | `drop_division`; `merges_identical_balls` (law) (engine, `num_same`) |
| 3b | total | **10** | 5 × 2 | `n_times_k`: already a trap in `num_same` (named, probed) |
| 3b | fav | 5, 2 | 3 + 2 balls; one per colour | `counts_balls_not_draws`, `ball_drawn_twice` (law) |
| 3b | ratio | 5/2, 1, 1/5 | 10/4, 5/5, 4/20 | `swap_numerator_denominator`, `counts_balls_not_pairs`, `ordered_instead_of_groups` |
| 5a | branch | 2/5 | one game | `p_single_trial` (q3); right on `win` (kept) |
| 5a | branch | 4/25 | 2/5 × 2/5 | a game forgotten (`game_forgotten`, new) |
| 5a | branch | 6/5 | 2/5 + 2/5 + 2/5, 3 × 2/5 | `adds_instead_of_multiplies` (q3) |
| 5a | branch | 27/125 | 3/5 × 3/5 × 3/5 | PPP: success and failure swapped (`swaps_success_failure`, law) |
| 5b | result | 27/125 | PPP | `forgot_one_minus`; right on `none` (kept) |
| 5b | result | 54/125 | 3 × 2/5 × 3/5 × 3/5 | `exactly_instead_of_at_least` (5c's answer) |
| 5b | result | 117/125 | 1 − 8/125 | the opposite taken as «win all three» (`complement_of_all`, new) |
| 5b | result | 6/5 | 2/5 + 2/5 + 2/5 | `adds_instead_of_multiplies` |
| 5b | result | 2/5 | one game (also 1 − 3/5) | `one_game_only` (new; one id for both roads) |
| 5b | none | 8/125 | 2/5 × 2/5 × 2/5 | `swaps_success_failure` |
| 5b | none | 9/5 | 3/5 + 3/5 + 3/5 | `adds_instead_of_multiplies` |
| 5b | none | **3/5** | the power forgotten | **Equals q = 1 − 2/5 on this card**: dropped; `3/5` there is accepted as the step q |
| 5c | seq | 2/5 | 2/5 | `p_single_trial` and `forgets_failures` (q3): **two ids, one value**, ambiguous (engine) |
| 5c | seq | 9/25, 8/5 | 3/5 × 3/5; 2/5 + 3/5 + 3/5 | `forgets_successes`, `adds_instead_of_multiplies` (engine) |
| 5c | count | 1 | k | `k_for_count` (engine) |
| 5c | law | 18/125 | one branch | `one_sequence_as_P_X_k` (engine; the corrigé's single branch) |
| 5c | law | 3, 1, 6/5 | | `count_given_as_probability`, `x_given_as_probability`, `law_forgets_failures` (engine) |
| 5c | law | 6/25, 18/25 | 2/5 × 3/5; 3 × 2/5 × 3/5 | a game forgotten (`game_forgotten`, new). Not known by `binomial_term` today (a «generic» reply); optional additive slip, «What is new» item 6 |

Dropped by the existing templates because they equal a right value (engine, `mutationsFor`): 5c `reads_choose_as_fraction` (3/1), `n_times_k` (3 × 1), `n_for_count` (3), `law_n_for_count` (3 × 18/125, which is the right line). With `binomial_term` k = 3 for 5a: `forgets_failures`, `reads_choose_as_fraction`, `one_sequence_as_P_X_k`, `law_forgets_failures` drop; `forgets_successes` is an empty expression (no failure) dropped as «not a number»; `n_for_count` and `k_for_count` are both 3 (ambiguous).

### Coincidences on the board (no slip, but the board must know)

1. **2/5 is everywhere in questions 2 and 3**: the first branch B, p(G₂), p(2nd white), p(1st white), p(G₃), p in question 5. Every 2/5 result node is `proof` (the value alone asks for the calculation), and the roads in bold above are traps.
2. **Equal right values on one card** (the board credits them in the order written; the rule of `matchLine`: the uncredited node with the same factors first): 1a `paths` RB = BR = 6/25 with the same factors; 2a `paths` RR = RB = BR = 3/10, RR and RB with the same factors (3/5 × 2/4); 2a `after_r` 1/2 and 1/2. Each node is still its own branch on the figure, so the tree fills in his order.
3. **2.c's right line is 2.b's line** (RR = RB). The `event` pick is where 2.c is judged.
4. **p(G₃) = p(G₂)** is the point of 3b: `2/5` alone on 3b's `ratio` card is credited today (derivation «absent»), so a copy of 2b passes; the comparison pick after it asks why.

### Each question's steps

Plan cards in French here; derja on the board at stage 1 (`reviewed: false`). His lines carry no name in front (no `p(G1) =`): fractions with ×, ÷, +, −, brackets.

**pr2q1a — l'arbre avec remise.** `draw_tree` `{ask: "paths"}`, `avec_remise`. Board: Urn (3 R, 2 white B) on the read tap; the question's own ProbabilityTree (two levels, blank branches, filled as he writes); OutcomeSpace of the 25 outcomes after `paths` (9, 6, 6, 4 of 25).
- Cards: 1 `first` « 1ᵉʳ tirage : 3 rouges et 2 blanches sur 5 boules » · 2 `second` « Avec remise : l'urne est la même au 2ᵉ tirage » · 3 `paths` « Une issue = une branche : on multiplie les probabilités lues dessus » · 4 `check` « Contrôle : la somme des quatre issues vaut 1 ».
- Lines: `3/5`, `2/5` (bare: a branch read on the urn) · `3/5`, `2/5` (two nodes, each drawn on two branches of the figure) · `3/5 × 3/5 = 9/25`, `3/5 × 2/5 = 6/25`, `2/5 × 3/5 = 6/25`, `2/5 × 2/5 = 4/25` · `9/25 + 6/25 + 6/25 + 4/25 = 1`.

**pr2q1b — G₁.** `draw_tree` `{ask: "same"}`, `avec_remise`. Board: EventPicker on the 25 outcomes (tap the same-colour ones, `all_equal`) after `event`.
- Cards: 1 `event` (pick: «G₁ = {RR, BB}»; false: «{RR}», «{RB, BR}», «les quatre issues») · 2 `paths` « On lit p(RR) et p(BB) sur l'arbre » · 3 `add` « Deux issues : on additionne ».
- Lines: `9/25`, `4/25` (bare) · `9/25 + 4/25 = 13/25` (also `3/5 × 3/5 + 2/5 × 2/5 = 13/25`, `1 − 6/25 − 6/25 = 13/25`).

**pr2q1c — au moins une blanche.** `draw_tree` `{ask: "at_least_one", value: 0}`, `avec_remise`. Board: ComplementView (25 outcomes, `any_value 0`, `from_complement`, labels W and W̄) after `opposite`.
- Cards: 1 `opposite` (pick: «contraire : aucune blanche, c'est-à-dire RR») · 2 `none` « p(RR), trouvé en 1.a » · 3 `result` « On retire de 1 ».
- Lines: `9/25` (bare) · `1 − 9/25 = 16/25` (also `6/25 + 6/25 + 4/25 = 16/25`).

**pr2q2a — sans remise : indépendants ? et l'arbre.** `draw_tree` `{ask: "paths"}`, `sans_remise`. Board: the question's own tree (the second level depends on the first draw); OutcomeSpace of the 20 ordered draws after `paths` (6, 6, 6, 2 of 20).
- Cards: 1 `first` « Comme en 1 : 3/5 et 2/5 » · 2 `after_r` « Après une rouge : il reste 2 R et 2 B » · 3 `after_b` « Après une blanche : il reste 3 R et 1 B » · 4 `paths` « On multiplie le long de chaque branche » · 5 `check` « La somme vaut 1 ».
- Pick `independent` after `after_b` (open question 3): «Les deux tirages sont-ils indépendants ?». A `count_claim` on the graph's named values: «Oui : la branche R est la même après R et après B» (predicts R after R = R after B, fails, false) · «Non : après R, 2/4 ; après B, 3/4» (holds, true) · «Oui : on tire dans la même urne» (plain false card, `replacement_assumed`).
- Lines: `3/5`, `2/5` · `2/4`, `2/4` (or `1/2`) · `3/4`, `1/4` · `3/5 × 2/4 = 3/10`, `3/5 × 2/4 = 3/10`, `2/5 × 3/4 = 3/10`, `2/5 × 1/4 = 1/10` · `3/10 + 3/10 + 3/10 + 1/10 = 1`.

**pr2q2b — G₂.** `draw_tree` `{ask: "same"}`, `sans_remise`. Cards as 1b. Lines: `3/10`, `1/10` · `3/10 + 1/10 = 4/10 = 2/5`. Traps: `2/5` from the first branch, `1 − 3/5`.

**pr2q2c — la 2ᵉ boule blanche.** `draw_tree` `{ask: "second", value: 0}`, `sans_remise`. Board: after the pick, OutcomeSpace of the 20 ordered draws coloured by `at_position(2, 0)` (8 of 20), insight «sans connaître la 1ʳᵉ boule, la 2ᵉ a autant de chances d'être blanche».
- Cards: 1 `event` (pick: «2ᵉ blanche = {RB, BB}»; false: «{BB}», «{BR, BB}» (the first white), «{RB, BR, BB}») · 2 `add` « On additionne les deux issues » · 3 `compare` (pick, `count_claim` after the line: «égale à p(1ʳᵉ blanche) = 2/5» holds; «1/4 : il ne reste qu'une blanche» and «2/4» fail).
- Lines: `3/10`, `1/10` (bare) · `3/10 + 1/10 = 2/5` (also `1 − 3/10 − 3/10 = 2/5`).

**pr2q3a — combien de tirages.** `count_product` `{}`, `simultane` (subset mode: C(5, 2)). Board: CompareTwo (OutcomeSpace of the 20 ordered draws beside the 10 simultaneous ones), or GroupBoxes (20 ordered draws in boxes of 2), after `stages`.
- Cards: 1 `kind` (pick: «simultané : un tirage est une partie à 2 boules, sans ordre»; false: «avec ordre : 5 × 4», «avec remise : 5²») · 2 `stages` « Avec ordre : 5 × 4 = 20 ; chaque tirage y est compté 2 fois » · 3 `product` « C(5, 2) ».
- Line: `C(5,2) = 10`, `5 × 4 ÷ 2 = 10`.

**pr2q3b — G₃, comparer avec G₂.** `num_same` `{balls: [1,1,1,0,0], k: 2, reuseTotal: true}`. Board: CompareTwo after the pick (the 20 ordered draws with the 8 same-colour ones marked, beside the 10 draws with 4 marked: 8/20 = 4/10).
- Cards: 1 `total` « Les 10 tirages de 3.a » · 2 `fav` « 2 rouges parmi 3 OU 2 blanches parmi 2 » · 3 `ratio` « Tirages gagnants sur tirages possibles ».
- Pick `vs_g2` after `ratio` (plain pick: `num_same` has no named values): «p(G₃) = p(G₂) : tirer en même temps, c'est tirer sans remise sans regarder l'ordre» (true) · «p(G₃) < p(G₂) : il y a moins de tirages» · «p(G₃) > p(G₂)».
- Lines: `10` (bare) · `C(3,2) + C(2,2) = 3 + 1 = 4` · `4/10 = 2/5`.

**pr2q4 — la plus favorable.** `compare_results` (new, tiny), inputs `a`, `b`, `c`. No line frame (`builtFrames: []`), no similar question: as Dénombrement Ex1's 4.c. Board: PredictReveal after `plan` (predict, then the reveal: CompareTwo of the 13 same-colour outcomes among 25 beside the 8 among 20).
- Cards: 1 `values` (pick: «G₁ : 13/25 ; G₂ et G₃ : 2/5», the false cards swap them) · 2 `compare` (`count_claim`, relation `le`: «avec remise» predicts b ≤ a, holds; «sans remise», «simultané» fail; «les trois se valent» fails) · 3 `conclude` (`count_claim`: «avec remise, plus d'une chance sur deux» predicts 1/2 ≤ a, holds; «moins d'une chance sur deux» fails).

**pr2q5a — gagner les trois parties.** `binomial_extreme` `{ask: "all", n: 3}`, input `p`. Board: the question's own three-level tree (G/P, 8 leaves), the branch GGG marked (mockup below).
- Cards: 1 `independent` (pick: «parties indépendantes : on multiplie le long de la branche GGG») · 2 `win` « Une partie gagnée : p(G₃), trouvé en 3.b » · 3 `branch` « GGG ».
- Lines: `2/5` (bare) · `2/5 × 2/5 × 2/5 = 8/125`.

**pr2q5b — au moins une partie.** `binomial_extreme` `{ask: "at_least_one", n: 3}`, input `p`. Board: the same tree, the branch PPP marked.
- Cards: 1 `opposite` (pick: «contraire : perdre les trois parties, la branche PPP») · 2 `none` « Une partie perdue : 1 − 2/5 ; puis PPP » · 3 `result` « On retire de 1 ».
- Lines: `1 − 2/5 = 3/5` (a step), `3/5 × 3/5 × 3/5 = 27/125` · `1 − 27/125 = 98/125`.

**pr2q5c — exactement une partie.** `binomial_term` `{n: 3, k: 1}`, input `p` (cards `type`, `seq`, `count`, `law`). Board: the tree with GPP, PGP, PPG marked.
- Cards: 1 `type` (pick: «trois branches conviennent : GPP, PGP, PPG») · 2 `seq` « Une de ces branches » · 3 `count` « Combien de branches » · 4 `law` « Trois branches de même probabilité : on multiplie par 3 ».
- Lines: `2/5 × 3/5 × 3/5 = 18/125` · `3` (bare) · `3 × 18/125 = 54/125`.

Warm-up (3 main questions, `docs/WARMUP.md`): «avec remise ou sans remise ?» (after a red is drawn and kept out, how many reds and balls are left); «sur un arbre, on multiplie ou on additionne ?» (along a branch, then between two branches); «le contraire de "au moins une blanche"». Topics: «tirage avec remise», «arbre de choix», «événement contraire».

### What is new for the app (each needs its own yes)

1. **Engine: the event `at_position`** (small): `{id: "at_position", args: {position, value}}`, the ball drawn at that place carries that value; refused on a simultaneous draw (no order). EventPicker and OutcomeSpace read events from the same schema, so 2c's picture comes with it. Every switch over event ids (`needsValueFn` in `src/components/probability/schemas.ts`, the AI's event words) gets the new case.
2. **Engine: `given` on `probability`** (small): an optional event; the probability among the outcomes where it holds («la probabilité de R si la première boule est R», the manual's own words). Gives the second-level branches as `\val` and lets the new template check its tree by enumeration.
3. **Template `draw_tree`** (the main work, `src/method/templatesDrawTree.ts`): two draws from the question's urn as a tree, with or without replacement (read from the experiment, or `reds`, `blacks`, `replacement` in its arguments for the similar questions). Asks: `paths` (cards `first`, `second` or `after_r` + `after_b`, `paths`, `check`), `same`, `at_least_one`, `second`. Values from `solveTwoEventTree`, checked against the enumeration with `at_position` / `given`. Branches are bare-OK, results are `proof`; the slips and traps of the table; labels without conditional notation (`p(RR)`, `p(G_1)`). It reuses the tree slip ids and texts and the coincidence search of `templatesTree.ts` (exported). Why not the existing `tree_*` templates: they take the branches as typed arguments (`pA: [3, 5]`, `pFgA: [2, 4]`: values typed by hand here), make every node `proof` (a bare `3/5` refused), have no shape for the four issues, the same-colour sum, the complement or the second-draw total, label nodes `p(F/A)`, and give `na_and_f` only the road `p(F) − p(A ∩ F)`, so `2/5 × 3/4` would be flagged as a coincidence.
4. **Template `binomial_extreme`** (small, `templatesBinomial.ts`): n independent games, p carried; `ask: "all"` (cards `independent`, `win`, `branch`) and `ask: "at_least_one"` (cards `opposite`, `none` with q as a step, `result`). Why: `binomial_term` has no «at least one», and with k = 0 it breaks (`chooseForms(3, 0)` gives the forms `/()`).
5. **Template `compare_results`** (tiny): no node; its named values are its inputs, so question 4's cards are `count_claim` checked by the engine.
6. **Two additive changes to existing templates**: `count_product` (subset mode) keeps `n × k` as a trap when it equals C(n, k) and adds `repeats_allowed` (nᵏ); `num_same` takes optional labels (`event`, default A; `universe`, default Ω) so 3b shows `p(G_3)`, `\text{card}(E)` instead of `p(A)`, `\text{card}(\Omega)` (labels are drawn on the credit notes, `MethodNoteView.tsx`). Optional: `binomial_term` learns `game_forgotten` (5c's 6/25 and 18/25). No change for the existing exercises.
7. **ProbabilityTree, a question's own figure** (medium): today only the exercise's `figure` is drawn and filled live (`src/hybrid/figure.ts`); here each tree belongs to its question (1a, 2a, the 3-level one of 5). A `figure` on the part (schema, loader check, `stepFigure` reads the part's first); 1b, 1c reuse 1a's tree and 2b, 2c reuse 2a's, filled from the carried values (same node ids). **Second-level probabilities that depend on the first draw: nothing new** (each child already has its own `p`; `checkTree` checks each node sums to 1).
8. **ProbabilityTree, a third level** (medium, mockup below): `children` on a leaf (schema, `treeLayout.ts`, the view, `fill` in `figure.ts`, which maps two levels today). `checkTree`, `pathTo` and `pathProbability` in `src/engine/tree.ts` are already recursive.
9. **Urn: white balls** (small): `white` in `BallColorSchema`, letter B, a white fill with an outline (never colour alone), the AI pack's colour count (`src/ai/packs/build.ts`).
10. **v1 components on the board** (check, small): Urn, OutcomeSpace, EventPicker and ComplementView have no `gate` and none is a board extra yet (bac2022c-sc-ex2 uses OutcomeSpace and Urn only in deep dives and variants). Each needs a gate entry (`explored`, EventPicker's first correct submit) to close its stage; to confirm at stage 1. CompareTwo, GroupBoxes and PredictReveal already have gates.

### Mockup: the three-level tree (5a to 5c) and a tree of question 2

Static, sample texts; the numbers are the engine's.

```
 ┌───────────────────────────────────────────────┐
 │  Trois parties : G (gagnée) ou P (perdue)     │
 │  partie 1    partie 2    partie 3    branche  │
 │                          ┌─ G 2/5    G G G ◀━ │
 │              ┌─ G 2/5 ━━━┥                    │
 │              │           └─ P 3/5    G G P    │
 │   ┌─ G 2/5 ━━┥           ┌─ G        G P G    │
 │   │          └─ P 3/5 ───┤                    │
 │   │                      └─ P        G P P    │
 │ ──┤                      ┌─ G        P G G    │
 │   │          ┌─ G ───────┤                    │
 │   │          │           └─ P        P G P    │
 │   └─ P 3/5 ──┤           ┌─ G        P P G    │
 │              └─ P ───────┤                    │
 │                          └─ P        P P P    │
 │  5a : GGG marquée (trait épais et flèche)     │
 └───────────────────────────────────────────────┘

 ┌───────────────────────────────────────────────┐
 │  Sans remise                                  │
 │                ┌─ R  ?    (après R : 2 R, 2 B)│
 │     ┌─ R 3/5 ━━┥                              │
 │     │          └─ B  ?                        │
 │ ────┤          ┌─ R  ?    (après B : 3 R, 1 B)│
 │     └─ B 2/5 ──┤                              │
 │                └─ B  ?                        │
 │  Un « ? » se remplit quand sa ligne est juste │
 └───────────────────────────────────────────────┘
```

The step card shows the compact tree with the branches of the step marked; on a narrow phone, the leaf labels (GGG …) carry the reading, the probabilities show only on the marked branches (open question 10).

### What Exercise 2 and Exercise 1 of Dénombrement taught (2026-11-21)

1. **Every node named in `graph.names`.** A probability graph without names falls back on the urn words (`method.node`: «التيراجات», «الكور الحمر»), wrong for a tree. Each node gets the exercise's words (p(RR), «la probabilité de gagner avec remise», «la 2ᵉ boule blanche»); the play test checks every node is named.
2. **Keys.** Fraction lines with ×, ÷, +, −, brackets. 3a gets the counting keys (`count_product` sets `countingKeys`); 3b's `total` and `fav` cards get C by their card keys (check at stage 1). Powers on a fraction line need a key the old keypad does not have (open question 6).
3. **The solo end card waits for the keypad merge** («Card A», owner 2026-11-21). Many questions here are two or three short lines.
4. **No label in front of a line.** The board reads numbers: `9/25 + 4/25 = 13/25`, never `p(G1) = …`; p(G₁) stays in the texts and the paper skeleton.
5. **`count_claim` shows the engine's number after the pick.** So it is used only after the line that writes that number (2a's independence, 2c's comparison, question 4); a pick before a line is a plain `pick` (Ex1's lesson on 1.b and 2.c).
6. **Same-value slips.** The guard drops a slip equal to a right value of its own card; a road that lands on the right value is a trap. Here: 3a's `5 × 2`, 2b's and 2c's `2/5` roads.
7. **A method block with no lines frame plays to its end** (Ex1's 4.c): question 4, no similar question.

### The owner's answer

2026-11-22: **yes, build it**, with every default of «Open questions» (the new `draw_tree`; two lines for the second level with replacement; «indépendants ?» after the branches; question 4 by picks; `binomial_extreme` for 5a and 5b; products written out until the D97 keypad gives fraction lines a power key; `replacement_assumed` named in 2a; the `num_same` labels; no `\val` for question 5; the compact three-level tree on the step card; shown only in the 3ème chapter; white balls) and every item of «What is new». Built on the branch `denombrement-ex2`; no keypad or board-screen file is touched (`src/lesson/worksheet/*`, `src/lesson/lines/*`, `src/app/screens/hybrid/*`).

### Board screen changes after the merge

Items 7 to 10 are built without touching `src/app/screens/hybrid/*` (2026-11-22): the step card and «اللي لقيناه» already draw what `stepFigure` and `foundFigure` return (`src/hybrid/figure.ts`), and those now return the question's own figure (or the one it shares) before the exercise's; the compact three-level layout (values on the marked branches only, the names of the paths) is the component's own (`ProbabilityTree` with `compact`). What is left for the board screen, once the rewritten screens are merged:

1. **The trip draws the full tree** (open question 10's default). Today `stepFigure` is null while the trip is shown and the trip draws no figure. For a question with its own figure (`questionFigure(ctx.loaded, ctx.questionId)?.family` is not null), the trip draws `foundFigure(ctx, state)` (full size, nothing marked, his values of the earlier questions of the same figure filled), through `FigureView` with its `signature`. An exercise-level figure (bac2022p-sc-ex2) stays as today.
2. **A component stage with a gate ends on the gate** (item 10). Urn, OutcomeSpace, EventPicker and ComplementView with `explore: true` are gates now (`isGate(spec.component, spec.props)`), like ChoiceProduct and GroupBoxes. If the rewritten step card still ends a component stage with its «ok» button (`repair-looked`, `onFinishPicture`), that button must wait for `opensGate(e.component, e.name)` on a gated spec (or the stage ends by itself on that event); a spec without `explore` keeps the button as today.
3. **Height of the step card**: a three-level tree on the step card is 216 pt (8 rows of 26 pt, `theme.tree.compactDeepRow`), against 152 pt for the two-level tree; check on a narrow phone that the card scrolls the new line into view as before (no layout change expected).

## Decisions

None yet (stage 0).

## Open questions (each with a default)

1. **The trees: a new template reading the urn (`draw_tree`), or the existing `tree_*` templates with the branches typed in the arguments?** Default: the new template (every value from the urn and the engine, a bare branch accepted, no conditional notation).
2. **The second level with replacement**: one card with two lines (`3/5`, `2/5`, each drawn on two branches), or the four branches one by one? Default: two lines.
3. **2a's «indépendants ?»**: a pick after the two second-level cards, checked on his own branches (2/4 after R, 3/4 after B), or before the tree as printed? Default: after the branches.
4. **Question 4**: three picks, or also a line writing `13/25 = 0.52` and `2/5 = 0.4` (the board reads decimals; `\val` has no decimal display)? Default: picks only.
5. **5a**: the new `binomial_extreme` `ask: "all"` (3 cards), or the existing `binomial_term` with k = 3 (works today, but `count` is C(3, 3) = 1 and `law` repeats the branch's 8/125: two cards that teach nothing in 3ème)? Default: the new ask.
6. **Powers**: `(2/5)^3` and `1 − (3/5)^3` are read exactly on a graph with `powers`, but a fraction line has no power key today. Default: products written out now (as bac2022c-sc-ex2); `powers` on question 5's graphs once the D97 keypad gives fraction lines a power key.
7. **2a's same-value slips** (`2/5` after R and `3/5 × 2/5` on the paths: «total not reduced» on RR or «replacement assumed» on RB, the same line). Default: name only `replacement_assumed` there; keep `total_not_reduced` where it is alone (B after B: 1/5; BB: 2/25).
8. **3b's labels**: `num_same` shows card(Ω), card(A), p(A); the 3ème manual writes card(E) and our event is G₃. Default: the label argument (item 6 of «What is new»).
9. **`\val` for question 5's numbers**: default none (the board's nodes carry them, the help's lines are checked by the engine); if a text needs one, the `trois_parties` experiment, tied to `simultane` by the exercise's own test.
10. **The three-level tree on a phone**: 8 leaves on the step card. Default: the compact tree with the step's branches marked and their probabilities only, the leaf names on every branch; the full tree in the trip and «اللي لقيناه».
11. **Where it shows** (D85): a 3ème exercise counts in a bac student's «Probabilités». Default: only in the 3ème chapter list until D85 is done.
12. **White balls**: default add `white` to the urn colours (letter B, outline). Without it the urn shows labels R1 … B2 with no colour.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Decisions (by engine agent)

2026-11-22, engine side («What is new» items 1 to 6), on the branch `denombrement-ex2`. Code: `src/engine/probability.ts`, `src/engine/calls.ts`, `src/method/templatesDrawTree.ts` (`draw_tree`, `compare_results`), `src/method/templatesBinomial.ts` (`binomial_extreme`, `gameForgotten`), `src/method/templatesCount.ts`, `src/method/templatesLaw.ts`; tests `src/engine/calls.probabilitesEx2.test.ts` and `src/method/templatesProbabilitesEx2.test.ts` (every row of «Templates (for stage 1)» below, on the board's own reading `evaluateLine`; every value counted again on the draws with calls written in the test, and the engine's events against two loops over the ordered pairs).

1. **`at_position` and `given`, as planned.** `{"id":"at_position","args":{"position":p,"value":v}}` (p ≥ 1, the first ball drawn is 1). Refused, with the reason, by `count` and `probability` on a simultaneous experiment and for a place past k (`eventOrderIssue`), and by the props of OutcomeSpace, EventPicker and ComplementView (the same check, in `src/components/probability/schemas.ts`, next to `needsValueFn`, which got the case). `given` exists on `probability` only (not on `count`); a `given` that never happens is refused. **Not refused**: an option `event` of a `choice` step (the loader compares sets of draws directly): on a simultaneous experiment it would read the balls in the listing order, so content never puts `at_position` there. The AI's component catalog is generated from the schema: it lists the new event (snapshot `src/planner/llm/__snapshots__/catalog.test.ts.snap`, two lines).
2. **One vocabulary of node ids for the four asks** (R = a ball of value 1, B = value 0): `first_r`, `first_b`; with replacement `second_r`, `second_b` (one node per value, drawn on two branches); without `r_after_r`, `b_after_r` (the second ball after a R), `r_after_b`, `b_after_b`; the issues `rr`, `rb`, `br`, `bb`; `check`; the results `same`, `at_least_one`, `second`. 1c's card `none` holds the issue itself (`rr`, «aucune blanche»), not a node named `none`, so a figure shared by 1a, 1b, 1c fills RR from whichever question settled it.
3. **Branch bare, issue and result with a calculation.** A branch (read on the urn) is credited alone; an issue on `paths` and every result are `proof` (the value alone asks for the calculation). An issue written again (1b, 2b `paths`, 1c `none`, 2c's steps) is bare-OK.
4. **2c: RB and BB are steps (supports) of `add`**, so the plan's bare `3/10` and `1/10` are named and the card stays open. Consequence: `one_path_only` (3/10 or 1/10 alone) is not a slip on 2c (a right value of its own card, the guard of Dénombrement Ex2 Decisions 4).
5. **2a: RR, RB and BR have the same factors for the board.** `3/5 × 2/4` and `2/5 × 3/4` are both {2, 3} over {4, 5} (the factor bag does not keep which numerator goes with which denominator), so whichever of the three he writes first settles RR, then RB, then BR (the tree's order). The plan expected BR to have its own factors. All three are 3/10, so the numbers are right; only a figure filled live may show his first 3/10 on RR's leaf for a line he meant as BR, until the three are written. BB has its own factors. 1a's RB = BR (6/25, same factors) fill in his order, as planned.
6. **One slip per value on a card** (the guard, card-wide): when two roads share a value on one card, one id is named, by a fixed priority (`PRIORITY` in the template). The plan's choices: 2a `after_r` 2/5 is `replacement_assumed` (B), not `total_not_reduced` (R) (open question 7); 2a `paths` 6/25 is `replacement_assumed` (RB, BR), not RR's `total_not_reduced`. Two choices the plan left open: 2a `paths` 1/4 is `branch_for_path` (BB's second branch; the plan listed `issues_equally_likely` too, but one line cannot be both); 2a `paths` 3/5 is `first_branch_for_path` (not `one_of_each_for_path`, 3/10 + 3/10, not in the plan for 2a).
7. **Coincidences.** On every card, any single operation on the values he can see (the earlier cards, the same card, and for 1b to 2c the whole tree of 1a or 2a) that lands on a right value and is no accepted road is the trap `coincidence` (the search of `templatesTree.ts`, now exported, unchanged). Right roads are forms, so they are never flagged: `1 − (the other branch of the node)` for every branch, and for «au moins une» the first ball of that colour plus the other colour then that one (`2/5 + 6/25`, `2/5 + 3/5 × 2/5`).
8. **Slips beyond the plan's table** (each computed from its expression): `colours_ratio` 2/3 for the B branch; with replacement, `colours_ratio` and `one_ball_for_colour` on `second` too; the issue roads (`adds_along_path`, `branch_for_path`, `removal_assumed` / `replacement_assumed`, `issues_equally_likely`, `first_branch_for_path`) on every issue node of 1b, 1c, 2b; 1b `add` `first_branch_for_path` 3/5; 5a `win` `swaps_success_failure` 3/5; 5b `none` `game_forgotten` 9/25.
9. **Not caught, by design.** 2c's «RR + BB» (the same line as the right one, as the plan says); a bare `2/5` on a 2/5 result (2b, 2c, «the full urn again», «the first branch»): it is already «show the calculation» (`proof`), never a credit.
10. **Labels without conditional notation.** Issues `p(RR)` … (`letters`, default `["R","B"]`); results `p(<event>)` (`event`, default `G` for `same`, `E` otherwise; content gives `G_1`, `G_2`). Branches and `check` have no label (no notation in the 3ème: their words come from `graph.names`).
11. **Fallback words: a key per node (`nameKey`), set by the templates.** `method.treeNode.first|second|issue|check|same|at_least_one|second_draw` (draw_tree) and `method.gameNode.win|lose|branch|none|result` (binomial_extreme), simple French and derja in `src/i18n/fr.json`, `src/i18n/ar-TN.json` (reviewed: false). The content's `graph.names` still win (the play test checks each node is named); the urn words of `method.node` are never used for these graphs.
12. **The AI.** English meanings per node (`DRAW_TREE_NODE_MEANING`, `GAME_NODE_MEANING` in `src/ai/packs/build.ts`; the move pack asks `nodeMeaning` for these templates, `hasOwnMeanings`). The draw tree is not `domain: "tree"` (that domain's prompt speaks of A and F and writes p(F/A)): for the AI it is an urn question on its experiment. Limit: the AI pack prints the traps of a `"tree"` domain only, so it does not list the draw tree's traps (the board catches them).
13. **`binomial_extreme`**: n 2 to 6, p strictly between 0 and 1 (`p` argument or the input `p`); `ask: "all"` (nodes `win` bare, `branch` proof) or `"at_least_one"` (`lose` a bare step on `none`, `none` proof, `result` proof). `powers: true` lets the board read `(2/5)^3` (off: products written out, open question 6). Named values `n`, `p`, `q`, `b` (the asked value). No engine `call` (no `\val` for question 5).
14. **`binomial_term` learns `game_forgotten` only with `gameForgotten: true`** (5c): on `seq` the branch with one failure fewer (6/25), on `law` that branch alone (6/25) and times C(n, k) (18/25). Without the argument nothing changes (bac2022c-sc-ex2's questions, test).
15. **`count_product`, subset mode.** `n × k` is a trap when it equals C(n, k) and k ≥ 2 (C(5, 2) = 10 = 5 × 2), and `repeats_allowed` (nᵏ: `5^2`, `5 × 5`) is added AFTER the urn slips, so the guard never lets it replace one of them. **One visible change for Dénombrement Ex2**: on its subset questions (comités C(10, 4), the similar question C(11, 3)) a line `10^4` was a generic reply and is now named `repeats_allowed`, whose shared text speaks of a member taking two roles; every right line and every other slip is as before (its tests pass).
16. **`num_same` labels**: `event` and `universe` (LaTeX names: `G_3`, `E`, `\Omega`, `\overline{A}`; anything else is refused). Without them: card(Ω), card(A), p(A), as before (test).
17. **`compare_results`**: its named values are the inputs named by one letter (two at least); no node, no line; cards `values`, `compare`, `conclude`. Its `count_claim` cards always say `actual` (there is no `b` of its own).
18. **New slip ids** are entries of a new shared file, `src/content/methodMutations.draws.misconceptions.json` (registered in `src/method/library.ts`), English description only: **the content step adds their derja `feedback` and `feedbackConfirmed`** (reviewed: false, no digit).

## Templates (for stage 1)

Built 2026-11-22 (engine side). Every row below is checked by `src/method/templatesProbabilitesEx2.test.ts` on the board's reading (`evaluateLine`): node values, lines credited in his order, slips named (with the value), traps, the engine call of each line card computed again on the question's experiment.

### The exercise JSON (what the content step writes once)

- **`experiments`** (no exercise-level `experiment`). `URN` below stands for `[{"id":"r1","value":1},{"id":"r2","value":1},{"id":"r3","value":1},{"id":"b1","value":0},{"id":"b2","value":0}]`, written out in each (the balls may also carry `"color":"red"` / `"color":"white"` once the other agent's white balls are in; colours on every ball or on none):
  ```json
  "experiments": {
    "avec_remise": { "urn": URN, "draw": "ordered_with_replacement", "k": 2 },
    "sans_remise": { "urn": URN, "draw": "ordered", "k": 2 },
    "simultane":   { "urn": URN, "draw": "simultaneous", "k": 2 }
  }
  ```
  Parts: `"experiment": "avec_remise"` (pr2q1a–c), `"sans_remise"` (pr2q2a–c), `"simultane"` (pr2q3a, pr2q3b); pr2q4, pr2q5a–c need none. `trois_parties` (open question 9) is not needed: no `\val` for question 5.
- **`values`** (each `\val` from the engine; `AT(p,v)` stands for `{"id":"at_position","args":{"position":p,"value":v}}`, `AND(x,y)` for `{"id":"and","args":{"events":[x,y]}}`; every row computed 2026-11-22):
  - @`avec_remise`: `nAvec` `{"fn":"outcomeCount","args":{}}` 25 · `p1R` `{"fn":"probability","args":{"event":AT(1,1)}}` 3/5 · `p1B` `AT(1,0)` 2/5 · `pRapresR1` `{"fn":"probability","args":{"event":AT(2,1),"given":AT(1,1)}}` 3/5 · `pBapresR1` `AT(2,0)` given `AT(1,1)` 2/5 · `pRapresB1` `AT(2,1)` given `AT(1,0)` 3/5 · `pBapresB1` `AT(2,0)` given `AT(1,0)` 2/5 · `pRR1` `{"fn":"probability","args":{"event":AND(AT(1,1),AT(2,1))}}` 9/25 · `pRB1` `AND(AT(1,1),AT(2,0))` 6/25 · `pBR1` `AND(AT(1,0),AT(2,1))` 6/25 · `pBB1` `AND(AT(1,0),AT(2,0))` 4/25 · `pG1` `{"fn":"probability","args":{"event":{"id":"all_equal"}}}` 13/25 · `pAucuneB1` `{"fn":"probability","args":{"event":{"id":"not","args":{"event":{"id":"any_value","args":{"value":0}}}}}}` 9/25 · `pAuMoinsB1` `{"fn":"probability","args":{"event":{"id":"any_value","args":{"value":0}}}}` 16/25.
  - @`sans_remise`: `nSans` `outcomeCount` 20 · `pRapresR2` `AT(2,1)` given `AT(1,1)` 1/2 · `pBapresR2` `AT(2,0)` given `AT(1,1)` 1/2 · `pRapresB2` `AT(2,1)` given `AT(1,0)` 3/4 · `pBapresB2` `AT(2,0)` given `AT(1,0)` 1/4 · `pRR2`, `pRB2`, `pBR2` (as `pRR1` …) 3/10 each · `pBB2` 1/10 · `pG2` `all_equal` 2/5 · `p2B2` `{"fn":"probability","args":{"event":AT(2,0)}}` 2/5 · `p1B2` `AT(1,0)` 2/5.
  - @`simultane`: `nSimul` `outcomeCount` 10 · `nRR3` `{"fn":"choose","args":{"n":3,"k":2}}` 3 · `nBB3` `{"fn":"choose","args":{"n":2,"k":2}}` 1 · `nG3` `{"fn":"count","args":{"event":{"id":"all_equal"}}}` 4 · `pG3` `all_equal` 2/5.
  - `\val` prints lowest terms: «2/4» on a card (the urn read) is a text in `math`, not a `\val` (`pRapresR2` prints 1/2).
- **How each card is worked** (as Dénombrement Ex1 and Ex2): a **line** card has a lines frame (it is in `builtFrames`); a **pick** card (`event`, `opposite`, `compare`, `kind`, `stages`, `type`, `independent`, `values`, `conclude`) has no node, is NOT in `builtFrames`, and is worked by a pick of the same id placed after itself. A `count_claim` pick goes after the line that writes its number.
- **Lines.** Fraction lines: `×`, `÷`, `+`, `−`, brackets; no power on a fraction line (products written out); 3a has the counting keys (`C(5,2)`, `A(5,2)`, `^`), set by `count_product`. «bare» below: the value alone is credited; «proof»: the value alone asks for the calculation (it is credited once the calculation is on a line).
- **Names.** Give every node id below a name in `graph.names` (the exercise's words: «p(RR)», «la branche R au 2ᵉ tirage, après une rouge»). Fallback words exist (`method.treeNode.*`, `method.gameNode.*`, Decisions 11), never the urn words.
- **The figure** (the other agent's question figure): a branch's `node` is one of the ids below; 1b, 1c share 1a's tree and 2b, 2c share 2a's, so the same id fills the same branch in each. 1a: R → `first_r`, B → `first_b`, R after R and R after B → `second_r`, B after R and B after B → `second_b`; 2a: `first_r`, `first_b`, `r_after_r`, `b_after_r`, `r_after_b`, `b_after_b`; a leaf's path probability, if drawn: `rr`, `rb`, `br`, `bb`. Question 5: G → `win` (5a), P → `lose` (5b's step); the branch GGG is `branch` (5a), PPP `none` (5b).
- **Slip texts.** New ids (entries of `src/content/methodMutations.draws.misconceptions.json`, English only; **write their derja `feedback` and `feedbackConfirmed`**, reviewed: false, no digit): `colours_ratio`, `one_ball_for_colour`, `removal_assumed`, `replacement_assumed`, `colour_not_removed`, `total_not_reduced`, `one_of_each_for_path`, `issues_equally_likely`, `one_path_only`, `complement_event_given`, `first_draw_only`, `adds_whites`, `exactly_one_white`, `at_least_for_second`, `game_forgotten`, `complement_of_all`, `one_game_only`. Reused ids whose shared texts speak of something else — give them this exercise's words in its own misconceptions file (an entry there replaces the shared one for this exercise only): the tree's `adds_along_path`, `branch_for_path`, `first_branch_for_path`, `adds_branches_for_total`, `complement_of_first_branch`, `coincidence` (they speak of A and F), `sums_a_column` and `multiplies_paths` (pick-only today: `feedback` only, add a `feedbackConfirmed`); `forgot_one_minus`, `exactly_instead_of_at_least`, `colour_swapped` (q2, urns: check), `all_instead_of_at_least`, `repeats_allowed` (count: members and roles), `n_times_k`, `drop_division`, `start_number_off` (base: balls, fits), `p_single_trial`, `adds_instead_of_multiplies`, `forgets_successes`, `one_sequence_as_P_X_k` (q3: trials), `swaps_success_failure` (law), and `num_same`'s `merges_identical_balls`, `counts_balls_not_draws`, `ball_drawn_twice`, `swap_numerator_denominator`, `counts_balls_not_pairs`, `ordered_instead_of_groups`.
- **Procedure rows**: none on a `draw_tree` card (its calls read places; the procedures that draw one ball would refuse them).

### pr2q1a — l'arbre avec remise

- `draw_tree`, args `{"ask":"paths"}`, experiment `avec_remise`.
- Cards: `first` (line) · `second` (line) · `paths` (line) · `check` (line).
- Nodes: `first_r` 3/5, `first_b` 2/5 (main, `first`, bare) · `second_r` 3/5, `second_b` 2/5 (main, `second`, bare) · `rr` 9/25, `rb` 6/25, `br` 6/25, `bb` 4/25 (main, `paths`, proof; labels `p(RR)` …) · `check` 1 (main, result, `check`, proof).
- Forms: `first_r` `3/5`, `1-(2/5)` · `first_b` `2/5`, `1-(3/5)` · `second_r`, `second_b` the same · `rr` `(3/5)*(3/5)` · `rb` `(3/5)*(2/5)` · `br` `(2/5)*(3/5)` · `bb` `(2/5)*(2/5)` · `check` `9/25+6/25+6/25+4/25` (any writing of these four terms), `(3/5)*(3/5)+(3/5)*(2/5)+(2/5)*(3/5)+(2/5)*(2/5)`.
- Lines (his order): `3/5`, `2/5` · `3/5`, `2/5` · `3/5 × 3/5 = 9/25`, `3/5 × 2/5 = 6/25`, `2/5 × 3/5 = 6/25`, `2/5 × 2/5 = 4/25` · `9/25 + 6/25 + 6/25 + 4/25 = 1`. RB and BR (same factors) fill in his order.
- Slips: on `first`: `colours_ratio` 3/2 (`3/2`, `3 ÷ 2`) and 2/3, `one_ball_for_colour` 1/5 · on `second`: `removal_assumed` 1/2 (`2/4`), 3/4, 1/4, `colours_ratio` 3/2, 2/3, `one_ball_for_colour` 1/5 · on `paths`: `adds_along_path` 6/5, 1, 4/5; `branch_for_path` 3/5, 2/5; `removal_assumed` 3/10 (`3/5 × 2/4`, `2/5 × 3/4`), 1/10 (`2/5 × 1/4`); `one_of_each_for_path` 12/25 (`6/25 + 6/25`, `3/5 × 2/5 + 2/5 × 3/5`, on RB and BR); `issues_equally_likely` 1/4 · on `check`: `sums_a_column` 2 (`3/5 + 2/5 + 3/5 + 2/5`).
- Traps (`coincidence`): on `check` `3/5 + 2/5` (= 1, the first level, not the issues); on `paths` `3/5 − 6/25` (RR), `3/5 − 9/25`, `2/5 − 4/25` (RB, BR), `2/5 − 6/25` (BB).
- Engine calls: `first` `probability AT(1,1)`; `second` `probability AT(2,1) given AT(1,1)`; `paths` `probability AND(AT(1,1),AT(2,1))`.
- Named values (`count_claim`): `r` 3/5 (first R), `w` 2/5 (first B), `u` 3/5 (R after R), `v` 3/5 (R after B), `x` 2/5 (B after R), `y` 2/5 (B after B).

### pr2q1b — G₁

- `draw_tree`, args `{"ask":"same","event":"G_1"}`, experiment `avec_remise`.
- Cards: `event` (pick: «G₁ = {RR, BB}», plain `pick`) · `paths` (line) · `add` (line).
- Nodes: `rr` 9/25, `bb` 4/25 (main, `paths`, bare: read again on the tree) · `same` 13/25 (main, result, `add`, proof, reduced, label `p(G_1)`).
- Forms: `rr` `(3/5)*(3/5)` · `bb` `(2/5)*(2/5)` · `same` `9/25+4/25`, `(3/5)*(3/5)+(2/5)*(2/5)`, `1-(6/25)-(6/25)`, `1-(6/25+6/25)`, `1-(3/5)*(2/5)-(2/5)*(3/5)`.
- Lines: `9/25`, `4/25` · `9/25 + 4/25 = 13/25` (also `3/5 × 3/5 + 2/5 × 2/5 = 13/25`, `1 − 6/25 − 6/25 = 13/25`).
- Slips: on `add`: `one_path_only` 9/25, 4/25 (*plan*; right on `paths`, named here); `multiplies_paths` 36/625 (*plan*); `complement_event_given` 12/25 (`6/25 + 6/25`, *plan*); `issues_equally_likely` 1/2 (`2/4`, *plan*); `adds_branches_for_total` 1 (`3/5 + 2/5`, *plan*); `removal_assumed` 2/5 (`3/10 + 1/10`, `3/5 × 2/4 + 2/5 × 1/4`, *plan*); `first_branch_for_path` 3/5 · on `paths`: the issue roads (`adds_along_path` 6/5, 4/5; `branch_for_path` 3/5, 2/5; `removal_assumed` 3/10, 1/10; `issues_equally_likely` 1/4).
- Engine calls: `paths` `probability AND(AT(1,1),AT(2,1))`; `add` `probability all_equal`. Named values: as 1a, and `b` 13/25.

### pr2q1c — au moins une blanche

- `draw_tree`, args `{"ask":"at_least_one","value":0}`, experiment `avec_remise` (value 0: the white balls).
- Cards: `opposite` (pick: «contraire : aucune blanche, c'est-à-dire RR») · `none` (line) · `result` (line).
- Nodes: `rr` 9/25 (main, `none`, bare, label `p(RR)`) · `at_least_one` 16/25 (main, result, `result`, proof, reduced; label `p(E)`, or give `event`).
- Forms: `rr` `(3/5)*(3/5)` · `at_least_one` `1-(9/25)`, `1-(3/5)*(3/5)`, `6/25+6/25+4/25`, `(3/5)*(2/5)+(2/5)*(3/5)+(2/5)*(2/5)`, `(2/5)+(6/25)`, `(2/5)+(3/5)*(2/5)`.
- Lines: `9/25` · `1 − 9/25 = 16/25` (also `6/25 + 6/25 + 4/25 = 16/25`, `2/5 + 3/5 × 2/5 = 16/25`).
- Slips: on `result` (all *plan*): `forgot_one_minus` 9/25, `exactly_instead_of_at_least` 12/25 (`6/25 + 6/25`), `colour_swapped` 21/25 (`1 − 4/25`), `all_instead_of_at_least` 4/25, `first_draw_only` 2/5, `adds_whites` 4/5 (`2/5 + 2/5`), `issues_equally_likely` 3/4, `removal_assumed` 7/10 (`1 − 3/10`, `1 − 3/5 × 2/4`) · on `none`: the issue roads of RR.
- Engine calls: `none` `probability AND(AT(1,1),AT(2,1))`; `result` `probability any_value 0`. Named values: as 1a, and `b` 16/25.

### pr2q2a — sans remise : indépendants ? et l'arbre

- `draw_tree`, args `{"ask":"paths"}`, experiment `sans_remise`.
- Cards: `first` (line) · `after_r` (line) · `after_b` (line) · `paths` (line) · `check` (line); pick `independent` after `after_b` (`count_claim`, below).
- Nodes: `first_r` 3/5, `first_b` 2/5 (`first`, bare) · `r_after_r` 1/2, `b_after_r` 1/2 (`after_r`, bare) · `r_after_b` 3/4, `b_after_b` 1/4 (`after_b`, bare) · `rr` 3/10, `rb` 3/10, `br` 3/10, `bb` 1/10 (`paths`, proof) · `check` 1 (result, proof). All main.
- Forms: `r_after_r` `2/4`, `1/2`, `1-(2/4)`, `1-(1/2)` · `b_after_r` the same · `r_after_b` `3/4`, `1-(1/4)` · `b_after_b` `1/4`, `1-(3/4)` · `rr`, `rb` `(3/5)*(2/4)`, `(3/5)*(1/2)` · `br` `(2/5)*(3/4)` · `bb` `(2/5)*(1/4)` · `check` `3/10+3/10+3/10+1/10` and the products.
- Lines: `3/5`, `2/5` · `2/4`, `2/4` (or `1/2`) · `3/4`, `1/4` · `3/5 × 2/4 = 3/10`, `3/5 × 2/4 = 3/10`, `2/5 × 3/4 = 3/10`, `2/5 × 1/4 = 1/10` · `3/10 + 3/10 + 3/10 + 1/10 = 1`. RR, RB, BR fill in the tree's order whatever he writes (Decisions 5).
- Slips: on `first`: as 1a · on `after_r`: `replacement_assumed` 3/5 (R), 2/5 (B) (*plan*), `colour_not_removed` 3/4 (*plan*) · on `after_b`: `replacement_assumed` 3/5, 2/5, `colour_not_removed` 1/2 (`2/4`), `total_not_reduced` 1/5 (all *plan*) · on `paths`: `replacement_assumed` 9/25, 6/25, 4/25 (*plan*); `adds_along_path` 11/10, 23/20, 13/20 (*plan*); `branch_for_path` 1/2, 3/4, 1/4 (*plan*); `colour_not_removed` 9/20, 1/5 (*plan*); `total_not_reduced` 2/25 (*plan*); `first_branch_for_path` 3/5, 2/5 · on `check`: `sums_a_column` 2 (`2/4 + 2/4 + 3/4 + 1/4`).
- Traps (`coincidence`): on `check` `3/5 + 2/5`, `3/4 + 1/4`; on `after_b` `1/2 + 1/4` (R after B), `1/2 × 1/2`, `3/4 − 1/2` (B after B); on `paths` `3/5 − 3/10`, `2/5 − 1/10` (RR, RB, BR), `3/5 × 1/2` (BR: but it is RR's and RB's road, so it settles them), `3/5 − 1/2`, `1/2 − 2/5`, `2/5 − 3/10` (BB).
- Pick `independent` (`count_claim`, after `after_b`): «Oui : la branche R est la même après R et après B» `{"predicts":"v","actual":"u"}` (fails: 3/4 against 1/2; truth false) · «Non : après R, la branche R (2/4) est plus petite qu'après B (3/4)» `{"predicts":"v","actual":"u","relation":"le"}` (holds; truth true) · «Oui : on tire dans la même urne» (no claim to check: give it the same `{"predicts":"v","actual":"u"}`, false, `misconceptionId` `mut.replacement_assumed`).
- Engine calls: `first` `probability AT(1,1)`; `after_r` `probability AT(2,1) given AT(1,1)`; `after_b` `probability AT(2,1) given AT(1,0)`; `paths` `probability AND(AT(1,1),AT(2,1))`.
- Named values: `r` 3/5, `w` 2/5, `u` 1/2 (R after R), `v` 3/4 (R after B), `x` 1/2 (B after R), `y` 1/4 (B after B).

### pr2q2b — G₂

- `draw_tree`, args `{"ask":"same","event":"G_2"}`, experiment `sans_remise`.
- Cards: `event` (pick) · `paths` (line) · `add` (line), as 1b.
- Nodes: `rr` 3/10, `bb` 1/10 (`paths`, bare) · `same` 2/5 (result, `add`, proof, reduced, label `p(G_2)`).
- Forms: `same` `3/10+1/10`, `(3/5)*(2/4)+(2/5)*(1/4)`, `(3/5)*(1/2)+(2/5)*(1/4)`, `1-(3/10)-(3/10)`, `1-(3/10+3/10)`, `1-(3/5)*(2/4)-(2/5)*(3/4)`.
- Lines: `3/10`, `1/10` · `3/10 + 1/10 = 4/10 = 2/5` (ending on `4/10`: credited, with the «simplify» note).
- Slips: on `add` (all *plan*): `one_path_only` 3/10, 1/10; `replacement_assumed` 13/25 (`9/25 + 4/25`); `issues_equally_likely` 1/2; `complement_event_given` 3/5 (`3/10 + 3/10`); `multiplies_paths` 3/100; `adds_branches_for_total` 3/4 (`2/4 + 1/4`); `colour_not_removed` 13/20 · on `paths`: the issue roads (and `total_not_reduced` 6/25, alone here).
- Traps on `add` (2/5): `complement_of_first_branch` (`1 − 3/5`, *plan*), `first_branch_for_path` (`2/5` alone: a bare value, already «show the calculation»), `coincidence` (`1/2 − 1/10`, `3/10 ÷ 3/4`, `1/10 ÷ 1/4`). A bare `2/5` asks for the calculation.
- Engine calls: `paths` `probability AND(AT(1,1),AT(2,1))`; `add` `probability all_equal`. Named values: as 2a, and `b` 2/5.

### pr2q2c — la 2ᵉ boule blanche

- `draw_tree`, args `{"ask":"second","value":0}`, experiment `sans_remise`.
- Cards: `event` (pick: «2ᵉ blanche = {RB, BB}») · `add` (line) · `compare` (pick, `count_claim`).
- Nodes: `rb` 3/10, `bb` 1/10 (supports on `add`, bare: named as steps, the card stays open) · `second` 2/5 (main, result, `add`, proof, reduced; label `p(E)`, or give `event`).
- Forms: `second` `3/10+1/10`, `(3/5)*(2/4)+(2/5)*(1/4)`, `(3/5)*(1/2)+(2/5)*(1/4)`, `1-(3/10)-(3/10)`, `1-(3/10+3/10)`, `1-(3/5)*(2/4)-(2/5)*(3/4)`.
- Lines: `3/10`, `1/10` (steps) · `3/10 + 1/10 = 2/5` (also `1 − 3/10 − 3/10 = 2/5`).
- Slips: on `add`: `branch_for_path` 1/2 (`2/4`), 1/4 (*plan*); `adds_branches_for_total` 3/4 (*plan*); `exactly_one_white` 3/5 (`3/10 + 3/10`, *plan*); `at_least_for_second` 7/10 (*plan*). Not a slip here: `one_path_only` (Decisions 4).
- Traps on `add`: `complement_of_first_branch` (`1 − 3/5`, *plan*), `replacement_assumed` (`3/5 × 2/5 + 2/5 × 2/5`: the full urn again, = 2/5), `coincidence` (`1/2 − 1/10`, `3/10 ÷ 3/4`, `1/10 ÷ 1/4`). RR + BB is the same line as the right one (the plan's coincidence 3: the `event` pick judges it).
- Pick `compare` (`count_claim`, after `add`): «égale à p(1ʳᵉ blanche)» `{"predicts":"w"}` (actual defaults to `b` = 2/5: holds, true) · «1/4 : il ne reste qu'une blanche» `{"predicts":"y"}` (false) · «2/4» `{"predicts":"x"}` (false).
- Engine call: `add` `probability AT(2,0)`. Named values: as 2a, and `b` 2/5.

### pr2q3a — combien de tirages

- `count_product`, args `{}`, experiment `simultane` (the subset mode: C(5, 2)).
- Cards: `kind` (pick) · `stages` (pick or a picture) · `product` (line).
- Node: `result` 10 (main, result; counting keys and powers on).
- Forms: `5*4/(2*1)`, `5*4/(2)`, `20/(2*1)`, `20/2`, `5*4/2` (`C(5,2)` reads as the first).
- Lines: `C(5,2) = 10`, `5 × 4 ÷ 2 = 10`.
- Slips: `drop_division` 20 (`5 × 4`, `A(5,2)`, *plan*), `start_number_off` 21, 14, 15, 12, 6, 8 (*plan*), `repeats_allowed` 25 (`5^2`, `5 × 5`, *plan*, new in the subset mode).
- Trap: `n_times_k` (`5 × 2 = 10`, *plan*, new: before, it was credited).
- Engine call: `product` `outcomeCount` on `simultane`. Named values: `b` 10, `n` 5, `k` 2.

### pr2q3b — G₃, comparer avec G₂

- `num_same`, args `{"balls":[1,1,1,0,0],"k":2,"reuseTotal":true,"event":"G_3","universe":"E"}` (no experiment needed; the balls are its argument).
- Cards: `total` (line) · `fav` (line) · `ratio` (line); pick `vs_g2` after `ratio` (a plain `pick`: no named values).
- Nodes: `ord` 20, `orderings` 2 (supports on `total`) · `total` 10 (main, bare: 3a's value, label `\text{card}(E)`) · `fav` 4 (main, bare, label `\text{card}(G_3)`) · `result` 2/5 (main, result, reduced, label `p(G_3)`; not proof: a bare `2/5` is credited with «derivation absent», as in bac2022c-ex2).
- Forms: `total` the quotients of C(5, 2) · `fav` `4`, `2*1/(2*1)+3*2/(2*1)`, `1+3` (`C(3,2) + C(2,2)` reads as it) · `result` `4/10`, `2/5`.
- Lines: `10` · `C(3,2) + C(2,2) = 3 + 1 = 4` · `4/10 = 2/5` (also `8/20 = 2/5`).
- Slips: on `total`: `merges_identical_balls` 1, `drop_division` 20 (but `5 × 4 = 20` is first the step `ord`, as in bac2022c-ex2) · on `fav`: `counts_balls_not_draws` 5, `ball_drawn_twice` 2 (*plan*) · on `ratio`: `swap_numerator_denominator` 5/2, `counts_balls_not_pairs` 1, `ordered_instead_of_groups` 1/5 (*plan*).
- Trap: `n_times_k` on `total` (`5 × 2 = 10`, *plan*).
- No engine call. Values for texts: `nSimul`, `nG3`, `pG3`.

### pr2q4 — la plus favorable

- `compare_results`, args `{}`, inputs `{"a":{"from":"pr2q1b/<its method id>","node":"same"},"b":{"from":"pr2q2b/<id>","node":"same"},"c":{"from":"pr2q3b/<id>","node":"result"}}`.
- Cards: `values` (pick) · `compare` (pick, `count_claim`) · `conclude` (pick, `count_claim`). No lines frame (`builtFrames: []`), no similar question.
- Nodes: none. Named values: `a` 13/25, `b` 2/5, `c` 2/5.
- Claims (each says `actual`): `compare`: «avec remise» `{"predicts":"a","actual":"b","relation":"le"}` (b ≤ a: holds, true) · «sans remise» `{"predicts":"b","actual":"a","relation":"le"}` (fails) · «simultané» `{"predicts":"c","actual":"a","relation":"le"}` (fails) · «les trois se valent» `{"predicts":"a","actual":"c"}` (fails). `conclude`: «avec remise, plus d'une chance sur deux» `{"predicts":"a","actual":"1/2","relation":"le"}` (holds) · «moins d'une chance sur deux» `{"predicts":"1/2","actual":"a","relation":"le"}` (fails). (One claim compares two numbers: «avec remise» is checked against b only; c = b.)

### pr2q5a — gagner les trois parties

- `binomial_extreme`, args `{"ask":"all","n":3}`, inputs `{"p":{"from":"pr2q3b/<id>","node":"result"}}` (2/5).
- Cards: `independent` (pick) · `win` (line) · `branch` (line).
- Nodes: `win` 2/5 (main, bare) · `branch` 8/125 (main, result, proof, reduced).
- Forms: `win` `2/5` · `branch` `2/5*2/5*2/5`, `(2/5)*(2/5)*(2/5)`, `(2/5)^3` (read only with `powers`), `8/125`.
- Lines: `2/5` · `2/5 × 2/5 × 2/5 = 8/125`.
- Slips: on `branch`: `p_single_trial` 2/5 (*plan*), `game_forgotten` 4/25 (*plan*), `adds_instead_of_multiplies` 6/5 (`2/5 + 2/5 + 2/5`, `3 × 2/5`, *plan*), `swaps_success_failure` 27/125 (*plan*) · on `win`: `swaps_success_failure` 3/5.
- Named values: `n` 3, `p` 2/5, `q` 3/5, `b` 8/125.

### pr2q5b — au moins une partie

- `binomial_extreme`, args `{"ask":"at_least_one","n":3}`, input `p` as 5a.
- Cards: `opposite` (pick) · `none` (line) · `result` (line).
- Nodes: `lose` 3/5 (support on `none`, bare: q as a step) · `none` 27/125 (main, proof) · `result` 98/125 (main, result, proof, reduced).
- Forms: `lose` `1-2/5`, `1-(2/5)`, `3/5` · `none` `3/5*3/5*3/5`, `(3/5)*(3/5)*(3/5)`, `(3/5)^3`, `(1-2/5)*(1-2/5)*(1-2/5)`, `(1-2/5)^3`, `27/125` · `result` `1-27/125`, `1-(27/125)`, `1-3/5*3/5*3/5`, `1-(3/5)*(3/5)*(3/5)`, `1-(3/5)^3`, `1-(1-2/5)*(1-2/5)*(1-2/5)`, `1-(1-2/5)^3`.
- Lines: `1 − 2/5 = 3/5` (a step), `3/5 × 3/5 × 3/5 = 27/125` · `1 − 27/125 = 98/125`.
- Slips: on `result` (all *plan*): `forgot_one_minus` 27/125, `exactly_instead_of_at_least` 54/125 (`3 × 2/5 × 3/5 × 3/5`), `complement_of_all` 117/125 (`1 − 8/125`, `1 − 2/5 × 2/5 × 2/5`), `adds_instead_of_multiplies` 6/5, `one_game_only` 2/5 (`2/5`, `1 − 3/5`) · on `none`: `swaps_success_failure` 8/125, `adds_instead_of_multiplies` 9/5 (*plan*), `game_forgotten` 9/25. The power forgotten (3/5) is the step `lose` there.
- Named values: `n` 3, `p` 2/5, `q` 3/5, `b` 98/125.

### pr2q5c — exactement une partie

- `binomial_term`, args `{"n":3,"k":1,"gameForgotten":true}`, input `p` as 5a.
- Cards: `type` (pick) · `seq` (line) · `count` (line) · `law` (line).
- Nodes: `seq` 18/125 · `count` 3 (bare) · `result` 54/125 (on `law`). Not proof (as bac2022c-sc-ex2).
- Lines: `2/5 × 3/5 × 3/5 = 18/125` · `3` · `3 × 18/125 = 54/125`.
- Slips: on `seq`: `p_single_trial` / `forgets_failures` 2/5 (one value, two ids: the old ambiguity of k = 1), `forgets_successes` 9/25, `adds_instead_of_multiplies` 8/5, `game_forgotten` 6/25 · on `count`: `k_for_count` 1 · on `law`: `one_sequence_as_P_X_k` 18/125 (*plan*), `count_given_as_probability` 3, `x_given_as_probability` 1, `law_forgets_failures` 6/5, `game_forgotten` 6/25 and 18/25 (`2/5 × 3/5`, `3 × 2/5 × 3/5`, *plan*).
- Named values: `n` 3, `k` 1, `p` 2/5.

### Similar questions

`draw_tree` takes its own urn: `{"ask":…, "reds":R, "blacks":B, "replacement":true|false}` (at least 1 ball of each colour with replacement, 2 without; `value`, `event`, `letters` as above); `binomial_extreme` `{"ask":…, "n":N, "p":[num, den]}` (n 2 to 6); `count_product` `{"mode":"subset","pool":N,"places":K}`; `num_same` its balls. Outside, the graph refuses to build and the loader says why.

## Content (stages 1 to 4, 2026-11-22)

Written on the branch `denombrement-ex2`; `npm run check:exercise -- 3s-se-probabilites-ex2` says «Ready». Files: the exercise and its misconceptions (`src/content/exercises/3s-se-probabilites-ex2*.json`), the shared `src/content/methodMutations.draws.misconceptions.json` (derja added), `src/content/trips.3s-se-probabilites-ex2.json`, `src/content/help/3s-se-probabilites-ex2.json` and its test, the play test `src/hybrid/conductor/3s-se-probabilites-ex2.play.test.ts`, `TUTOR_NOTES` in `src/ai/packs/notes.ts`; registered by `--register` (catalog, tour, help index, and the chapter `3s-se.probabilites` only: D85's default). No engine, template or component code changed.

### Choices where the plan left room

1. **`trois_parties` is in** (open question 9's alternative): question 5's results, writeup and hints need 8/125, 27/125, 98/125, 18/125, 54/125 as `\val`. The play test ties it to `simultane` (its 10 balls are the 10 simultaneous draws, value 1 when same colour) and checks each value equals the board's node (p carried from 3.b). `qG3` (3/5, «not same colour» on `simultane`) gives q.
2. **The pictures** (every v1 component with `explore: true`): 1a an Urn to draw two balls after the read tap, then an OutcomeSpace of the 25 draws (RR marked) after `paths`; 1b an EventPicker (same colour, 3 tries) after `event`; 1c a ComplementView (labels E and Ē, the node's own `p(E)`, not W) after `opposite`; 2a an OutcomeSpace of the 20 draws (RR marked) after `paths`; 2b none; 2c an OutcomeSpace (second ball white) after `event`, its sentence neutral (it does not give the comparison of `compare`); 3a a CompareTwo of two OutcomeSpaces (20 ordered, 10 simultaneous) after `stages` (not GroupBoxes); 3b a CompareTwo (same colour marked on both) after the pick; 4 one picture after the read tap in two stages: a PredictReveal (guess the best way; the reveal is the 25 draws, the winning ones marked: a CompareTwo cannot be nested in a PredictReveal) then the CompareTwo 25 / 20. Balls are written out in each spec (red / white), so a picture never depends on which experiment fills it.
3. **Question 4's value cards are formulas only** (`p(G_1) = 13/25, p(G_2) = p(G_3) = 2/5` and the two swapped ones): with a lead word the help's «no level copies the right card» check refused it.
4. **The read taps**: 1a «remet», 1b and 2b «même» (the win rule), 1c «au moins», 2a «sans remettre», 2c «deuxième», 3a «en même temps», 3b «Comparer», 4 «favorable», 5a «indépendantes», 5b «au moins», 5c «exactement».
5. **Similar questions**: 1a to 1c urns 4 R / 1 B and 2 R / 6 B with replacement (1c's twist asks «au moins un rouge», value 1); 2a 4 R / 2 B and 2 R / 3 B, 2b and 2c 4 R / 2 B and 5 R / 2 B without (2c's twist asks the second token red); 3a C(6, 2) and A(6, 2); 3b `num_same` 4 R / 2 B and 3 R / 2 B / 1 V; 5a and 5b `binomial_extreme` (p 1/3 three times; 3/4 and 1/4 four times); 5c `binomial_term` (a die, k = 1; p 1/3, k = 2). Question 4 has none.
6. **The figures' marks**: 1a first / second / paths; 1b and 2b RR and BB's branches; 1c RR's; 2a first, after_r (R and its two children), after_b, paths; 2c RB and BB's; 5a independent and branch GGG, win the first G; 5b PPP; 5c the three one-win paths (seq: GPP). Two-level trees set `pathNames`.
7. **The help**: small examples on urns of their own (4 R / 3 B mostly, 5 R / 3 B and 4 R / 4 B after one ball is out, 7 balls for C(7, 2), a game won with 3/7). Its test is Dénombrement's with two rules adapted: a half is trivial (as the generic check), the paper's numbers are 1, 2, 3, 5; a step of two values (a tree's branches, its four issues) takes one line per value, so the filled line must credit one value (and finish the step only on a one-value step).
8. **Slip texts**: derja `feedback` and `feedbackConfirmed` for the 17 new shared ids (no digit). This exercise's own words for 25 reused ids: the tree's eight (`adds_along_path`, `branch_for_path`, `first_branch_for_path`, `adds_branches_for_total`, `complement_of_first_branch`, `coincidence`, and `sums_a_column`, `multiplies_paths` with a `feedbackConfirmed` here only: the shared tree file keeps them pick-only), `forgot_one_minus`, `exactly_instead_of_at_least`, `colour_swapped`, `all_instead_of_at_least`, `repeats_allowed` (balls, not members), `merges_identical_balls`, `ball_drawn_twice`, the games' `p_single_trial`, `adds_instead_of_multiplies`, `forgets_successes`, `forgets_failures`, `one_sequence_as_P_X_k`, `swaps_success_failure`, `k_for_count`, `count_given_as_probability`, `x_given_as_probability`, `law_forgets_failures`. The counting ids of 3a and 3b (`drop_division`, `n_times_k`, `start_number_off`, `counts_balls_not_draws`, …) keep their shared texts, which already speak of balls and draws.
9. **The warm-up**: «tirage avec remise» (4 R / 2 B, a red kept out: what is left), «arbre de choix» (a path of 1/3 then 1/2: multiply), with an easier «produit de fractions» line under it, «événement contraire» (the opposite of «at least one white»).

### Derja to check with a teacher (all `reviewed: false`)

- «مرّة / مرّات» for «partie / parties» (the method words refuse «partie»): «يلعب ثلاثة مرّات»، «يربح مرّة على الأقل»، «مرّة وحدة بالضبط»; «يربّحو» for the draws that make him win; «الربح / الخسارة».
- «حتى كورة بيضاء» for «aucune boule blanche»; «نفس الحظ» for «équiprobable»; «ما يتلاقاوش» for «incompatibles»; «ورا بعضهم» for «successivement»; «يحقّقوه» (an event's issues).
- «كورة حمراء / بيضاء»، «كور حمر / بيض» (as `proba.ball.*`); «ترجع / ما ترجعش للصندوق» for the replacement; «تيراج في نفس الوقت» beside the French «simultané».
- «جتونات» (jetons) in two help examples; «قطعة نقود» (a coin), «دي» (a die), «يصيب / يغلط» (hit / miss a target).

### For the owner

1. Question 4's PredictReveal comes before the value cards and shows the 25 draws with the winning ones marked: a picture of the answer's reason before he picks (the plan's placement). Default: keep it; move it after `values` if it says too much.
2. Question 5's texts use `\val` from the `trois_parties` experiment (item 1 above). Default: keep it (every number on screen from the engine).
