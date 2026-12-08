# 3s-probabilites-ex3

- Chapter: `3s-se.probabilites` (Probabilités, year 3s)
- Also for: `3s-m.probabilites`, `3s-st.probabilites`, `3s-si.probabilites` (D128 sharing: no `section` in the JSON; the coordinator links the four chapters at registration)
- Subject: probability
- Source: our own exercise, `3s-discret-pro-3` in `docs/exercises/3se/T2_CH10_PROBABILITES.md` (Exercice 3, «Une boîte de bonbons, trois façons de tirer»), with its corrigé; its check: `check_t2_ch10.py` (exact fractions and full enumeration).
- Model in the app: `3s-se-probabilites-ex2` (the same shape: one urn, three ways to draw; structure only, its words are old), `bac2025c-ex1` and `bac2022c-ex2` (words), `3s-se-denombrement-ex2` (the `count_product` cards).
- Batch D1, pilot. Question-id prefix: `pb3` (`pb3q1a` … `pb3q3c`).
- Stage: 0 (plan), defaults used (parallel batch).

## Stage 0: the plan

### The exercise, as printed

Une boîte contient 9 bonbons indiscernables au toucher : 4 à la menthe, 3 au citron et 2 à l'orange.

1. On tire simultanément 3 bonbons de la boîte.
   a) Combien y a-t-il de tirages possibles ?
   b) Calculer la probabilité de chacun des événements suivants : A : « les trois bonbons ont le même parfum » ; B : « les trois bonbons ont des parfums deux à deux différents » ; C : « on tire au moins un bonbon à la menthe » ; D : « on tire exactement deux bonbons à la menthe ».
2. On tire maintenant successivement et sans remise 3 bonbons de la boîte.
   a) Combien y a-t-il de tirages possibles ?
   b) p(E), E : « le premier bonbon est à la menthe et les deux autres sont au citron ».
   c) p(F), F : « on tire exactement deux bonbons à la menthe ». Comparer avec p(D).
   d) p(G), G : « le troisième bonbon tiré est à l'orange ».
3. On tire successivement et avec remise 3 bonbons.
   a) Combien y a-t-il de tirages possibles ?
   b) p(H), H : « les trois bonbons sont à la menthe ».
   c) p(I), I : « on tire au moins un bonbon à l'orange ».

In the JSON: `statement` is the first sentence (the box); each part's `intro` says how we draw; 1.b is four app questions (one event each), with the paper's events listed in each wording.

### The questions: one app question per board step (12, none «Bientôt»)

The urn in the engine: menthe = 1 (4 sweets), citron = 2 (3), orange = 3 (2). `urn_*` templates see «menthe» against «pas menthe» (4 against 5).

| Paper | Id | Template (args) | Cards | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `pb3q1a` | `count_product` subset 9, 3 | kind, stages, product | kind: a group, order does not count (pick); stages: 9, 8, 7 then ÷ 3! (pick); C(9,3) = 9×8×7/(3×2×1) = 84 (line) | — |
| 1.b A | `pb3q1bA` | `num_same` balls 1×4, 2×3, 3×2, k 3, `reuseTotal` | total, fav, ratio + pick `p_orange` after fav | 84 (line, bare ok); C(4,3) + C(3,3) = 5 (line); why no «three orange»: only 2 (pick); 5/84 (line) | pb3q1a |
| 1.b B | `pb3q1bB` | `num_same` + `when` (one of each), `reads` 4×3×2 | total, fav, ratio | 84; 4 × 3 × 2 = 24; 24/84 = 2/7 (lines) | pb3q1a |
| 1.b C | `pb3q1bC` | `urn_at_least_one` reds 4, blacks 5, k 3 | total, fav, ratio | 84; none: C(5,3) = 10, then 84 − 10 = 74; 74/84 = 37/42 (lines) | pb3q1a |
| 1.b D | `pb3q1bD` | `urn_exactly_j` reds 4, blacks 5, k 3, j 2 | total, fav, ratio | 84; C(4,2) × 5 = 30; 30/84 = 5/14 (lines) | pb3q1a |
| 2.a | `pb3q2a` | `count_product` arrangement 9, 3 | kind, stages, product | order counts, no repeat (pick); 9, 8, 7 (pick); A(9,3) = 9×8×7 = 504 (line) | — |
| 2.b | `pb3q2b` | `count_product` arrangement + `first` (1: menthe, 2, 3: citron) + `ratio` | kind, first, product, ratio | order counts (pick); 4 × 3 × 2 (line); 24 (line); 24/504 = 1/21 (line) | pb3q2a |
| 2.c | `pb3q2c` | `urn_exactly_j` ordered, reds 4, blacks 5, k 3, j 2 + pick `p_vs` after ratio | total, fav, ratio | 504; 3 × (4 × 3) × 5 = 180; 180/504 = 5/14 (lines); p(F) = p(D) and why (pick) | pb3q2a, pb3q1bD |
| 2.d | `pb3q2d` | `count_product` arrangement + `first` (3: orange) + `ratio` | kind, first, rest, product, ratio | order counts (pick); 2 (line); 8 × 7 = 56 (line); 112 (line); 112/504 = 2/9 (line) | pb3q2a |
| 3.a | `pb3q3a` | `count_product` repeat 9, 3 | kind, stages, product | order counts, repeat allowed (pick); 9, 9, 9 (pick); 9³ = 729 (line) | — |
| 3.b | `pb3q3b` | `binomial_extreme` all, n 3, p 4/9 | independent, win, branch | the draws are independent (pick); 4/9 (line); (4/9)³ = 64/729 (line) | pb3q3a |
| 3.c | `pb3q3c` | `count_product` repeat 9, 3, `atLeastOneOf` 2, `ratio` | kind, none, subtract, ratio | order counts, repeat (pick); 7³ = 343 (line); 729 − 343 = 386 (line); 386/729 (line) | pb3q3a |

Deviations from the gap map: 3.b uses `binomial_extreme` as the map says (`count_product` refuses fixed places with replacement); 3.c uses `count_product` with `atLeastOneOf` and `ratio` (Pack 0, its test is written for this question) rather than `binomial_extreme`, because the corrigé counts 7³ out of 9³ and 3.a has just counted 729.

### The numbers (engine)

Every graph above was built with the templates' own checks on 2026-12-07 (scratch probe, all 12 build):

- `count_product` subset 9, 3 → 84; arrangement → 504; repeat → 729.
- `num_same` (k 3): fav = C(4,3) + C(3,3) = 5, p(A) = 5/84. With `when` one of each: 24, p(B) = 2/7.
- `urn_at_least_one` (4 vs 5, k 3): none = C(5,3) = 10, fav = 74, p(C) = 37/42.
- `urn_exactly_j` (j 2): 6 × 5 = 30, p(D) = 5/14; ordered: 3 × 12 × 5 = 180, p(F) = 180/504 = 5/14.
- `count_product` ratio: p(E) = 24/504 = 1/21; p(G) = 2 × 56 / 504 = 112/504 = 2/9; p(I) = 1 − 343/729 = 386/729.
- `binomial_extreme`: p(H) = (4/9)³ = 64/729.
- The corrigé agrees with the engine on every value. The values shown as facts are `\val{…}` from `values` (engine `outcomeCount`, `probability` on the three experiments).

### Steps, facts, pictures (D113)

- **1.a** Fact: «simultanément» means a group: the order does not count, so 9 × 8 × 7 counts each group 3! = 6 times. Picture: `GroupBoxes` on a small urn (3 balls, 2 drawn), `OutcomeSpace` simultaneous.
- **1.b A** Fact: «même parfum» is three menthe or three citron; three orange is impossible (only 2). Picture: `OutcomeSpace` with `all_equal` lit on a small urn. Pick `p_orange` names the impossible case.
- **1.b B** Fact: «deux à deux différents» with three flavours and three sweets is one of each: 4 × 3 × 2. Picture: `EventAreaModel` / `SlotsPattern` one of each.
- **1.b C** Fact: «au moins un» goes through the contrary event «aucun à la menthe». Picture: `ComplementView` (both values).
- **1.b D** Fact: two among the 4 menthe and one among the 5 others: multiply. Picture: `PartWholeBar` / `SlotsPattern`.
- **2.a** Fact: «successivement sans remise»: order counts, no sweet twice: 9, 8, 7. Picture: `ChoiceProduct`.
- **2.b** Fact: each place has its own choices: 4 for the first, 3 then 2 citron. Picture: `SlotsPattern` with the three places.
- **2.c** Fact: the non-menthe sweet has 3 places; the result equals p(D) because the event does not depend on the order. Picture: `SlotsPattern` of the 3 patterns.
- **2.d** Fact: start with the constrained place (the third: 2 orange), then the two others among the 8 left. Picture: `SlotsPattern` with place 3 marked.
- **3.a** Fact: «avec remise»: 9 choices each time, 9³. Picture: `ChoiceProduct` with repeats.
- **3.b** Fact: with replacement the draws are independent, same p = 4/9 each time. Picture: `ProbabilityTree` of a small repeated draw.
- **3.c** Fact: contrary of «au moins un orange» is «aucun orange»: 7 choices each time. Picture: `ComplementView`.

Similar questions: one same-structure and one twist per question (other sweet counts, k = 3 or 4).

### New for the app

Nothing new. Every template, argument and slip already exists (Pack 0 added `ratio`, `atLeastOneOf` and `when` with this exercise as their test).

### Questions for the owner (with a default)

- **Q1. Which classes see it?** It is shared by the four sections (D128). **Default: the four «Probabilités» chapters of 3ème (M, SE, ST, SI).**
- **Q2. The words.** Derja with French class words and the simple-French twin for every sentence, `reviewed: false`. **Default: yes, as in `bac2022c-ex2`.**

### Owner's answer

2026-12-07: parallel batch: nothing new, defaults used.

## Tutor notes

For `TUTOR_NOTES['3s-probabilites-ex3']` (stage 4, one session at a time). English, for the model, `hybridOnly: true`. Each names the picture and the component. Box: 9 sweets, 4 mint (m1-m4), 3 lemon (c1-c3), 2 orange (o1-o2), indistinguishable by touch.

- pb3q1a: three sweets drawn together: a draw is a group, order does not count, so card(Ω) = C(9, 3) = 84. Slips: counting with order 9 × 8 × 7 (mut.ordered_instead_of_groups), forgetting to divide by 3! (mut.drop_division). Picture: GroupBoxes (4 balls, k = 2, show_all) to show each group once; OutcomeSpace `simultaneous` of a small urn for the count.
- pb3q1bA: A «same flavour» = three mint or three lemon; three orange is impossible (only two): card(A) = C(4, 3) + C(3, 3) = 5, p(A) = 5/84. Slips: adding an orange case or a ball drawn twice (mut.ball_drawn_twice), multiplying the cases (mut.multiplies_paths). Picture: OutcomeSpace `simultaneous` with the `all_equal` event colouring; the pick p_orange shows an urn where a colour has too few balls.
- pb3q1bB: B «one of each flavour»: 4 × 3 × 2 = 24, p(B) = 24/84 = 2/7. Slips: dividing by orders as in 1.a (mut.divides_by_total), adding (mut.add_instead_of_multiply). Picture: ChoiceProduct (one stage per colour); OutcomeSpace with exactly one red coloured.
- pb3q1bC: C «at least one mint»: complement «no mint» = C(5, 3) = 10, card(C) = 84 − 10 = 74, p(C) = 74/84 = 37/42. Slips: giving the complement only (mut.forgot_to_subtract). Picture: ComplementView `from_complement` (simultaneous, value = mint).
- pb3q1bD: D «exactly two mint»: C(4, 2) × 5 = 30, p(D) = 30/84 = 5/14. Slips: the third chosen among all nine (mut.rest_among_all), third forgotten (mut.rest_forgotten). Picture: OutcomeSpace `simultaneous` with value_eq(count of mint, 2) coloured.
- pb3q2a: successively without replacement: order counts, choices drop by one: A(9, 3) = 9 × 8 × 7 = 504. Slips: order ignored (mut.order_ignored), replacement assumed (mut.replacement_assumed), 9 each time (mut.repeats_allowed). Picture: SlotsPattern (n, k, free) then OutcomeSpace `ordered`.
- pb3q2b: E «mint, lemon, lemon» in that order: 4 × 3 × 2 = 24, p(E) = 24/504 = 1/21. Slip: the second lemon not removed (mut.colour_not_removed), dividing by simultaneous draws (mut.divides_by_total). Picture: ChoiceProduct (place by place); OutcomeSpace `ordered` with at_position(1, red).
- pb3q2c: F «exactly two mint», ordered: the non-mint sweet takes one of 3 places, 5 choices for it, 4 × 3 for the mints: 3 × 12 × 5 = 180, p(F) = 180/504 = 5/14 = p(D). Pick p_vs: the order multiplies the numerator and the denominator by the same 3! = 6, so the probability is unchanged when the event does not speak about places. Slips: places forgotten (4 × 3 × 5: the board does not name it, it goes to the AI), «more draws so bigger» (mut.order_ignored on the pick). Picture: OutcomeSpace `simultaneous` then `ordered` of the same small urn, same event, to compare.
- pb3q2d: G «the third sweet is orange»: start with the imposed place (2 choices), then 8 × 7 for the others: 112, p(G) = 112/504 = 2/9, the same as «the first sweet is orange» (every place has the same chance). Slips: nine for the first (mut.rest_among_all), only the first draw considered (mut.first_draw_only). Picture: OutcomeSpace `ordered` with at_position colouring.
- pb3q3a: successively with replacement: 9 choices each time, card(Ω) = 9³ = 729. Slips: choices dropping (mut.removal_assumed), 9 × 3 (mut.adds_stages, the name the board gives), 3⁹ (mut.base_exponent_swapped). Picture: OutcomeSpace `ordered_with_replacement` (pairs like (A, A) appear).
- pb3q3b: H «three mint»: draws are independent (same box each time), p(mint) = 4/9, p(H) = (4/9)³ = 64/729. Slips: the failure probability 5/9 (mut.swaps_success_failure, own entry in the misconceptions file), adding along the path (mut.adds_along_path), using it for draws without replacement (mut.binomial_for_dependent). Picture: ProbabilityTree with equal branches at each level, the red-red path marked.
- pb3q3c: I «at least one orange»: complement «no orange» = 7³ = 343, card(I) = 729 − 343 = 386, p(I) = 386/729. Slips: complement only (mut.forgot_to_subtract), 7 × 6 × 5 (mut.removal_assumed). Picture: ComplementView `from_complement` with `ordered_with_replacement`.

## Decisions

- Batch D1 pilot, parallel run: nothing new for the whole app; defaults used (owner's answer for the batch).
- 1.b is split into four app questions (pb3q1bA to pb3q1bD), one per event, so each has its own board and help.
- 3.c uses `count_product` with `atLeastOneOf` and `ratio` (counting, like the rest of part 3's statement) instead of `binomial_extreme`; 3.b uses `binomial_extreme` because `count_product` with fixed places and replacement does not build.
- 2.c's comparison with p(D) is a pick (`p_vs`) after the ratio, not a separate question.
- Word choices to confirm with the teacher: «حلوة / حلوات» for bonbon(s); flavours kept as French runs (menthe, citron, orange, parfum); «بالرجوع» for «avec remise».

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
