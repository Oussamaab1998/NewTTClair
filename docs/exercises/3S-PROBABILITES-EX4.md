# 3s-probabilites-ex4

- Chapter: `3s-se.probabilites` (Probabilités, year 3s)
- Also for: `3s-m.probabilites`, `3s-st.probabilites`, `3s-si.probabilites` (D128 sharing: no `section` in the JSON; the coordinator links the four chapters at registration)
- Subject: probability
- Source: our own exercise, `3s-discret-pro-4` in `docs/exercises/3se/T2_CH10_PROBABILITES.md` (Exercice 4, «Même couleur, même numéro ; puis une urne à composer»), with its corrigé; its check: `docs/exercises/3se/check_t2_ch10.py`.
- Model in the app: `3s-probabilites-ex3` (same chapter, same templates for part A), `4s-probabilites-ex2` (pack M pilot, words), `3s-denombrement-ex4` and `bac2024c-ex3` (`int_lines` in n), `3s-se-probabilites-ex2` pr2q4 (`compare_results`, a pick-only question).
- Batch D2, round 2. Question-id prefix: `pb4` (`pb4a1` … `pb4b3`).
- Stage: 0 (plan), defaults used (parallel batch).

## Stage 0: the plan

### The exercise, as printed

**Partie A.** Une urne contient 7 boules indiscernables au toucher : 3 boules rouges numérotées 1, 1, 2 et 4 boules blanches numérotées 1, 2, 2, 2. On tire simultanément 2 boules de l'urne.

1. Montrer qu'il y a 21 tirages possibles.
2. A : « les deux boules ont la même couleur » ; B : « les deux boules portent le même numéro ».
   a) Calculer p(A) et p(B).
   b) Décrire l'événement A ∩ B, puis calculer p(A ∩ B) et p(A ∪ B).
3. C : « la somme des deux numéros tirés est égale à 3 ».
   a) Montrer que C est l'événement contraire de B.
   b) En déduire p(C), puis retrouver ce résultat en comptant les tirages.
4. D : « on tire au plus une boule blanche ». Calculer p(D).

**Partie B.** Soit n un entier naturel non nul. Une urne contient 3 boules rouges et n boules blanches, indiscernables au toucher. On tire simultanément 2 boules de l'urne. On note pₙ la probabilité que les deux boules aient la même couleur.

1. Montrer que pₙ = (n² − n + 6) / ((n + 2)(n + 3)). Vérifier que p₄ = p(A).
2. Déterminer les valeurs de n pour lesquelles pₙ = 1/2.
3. Un joueur gagne s'il tire deux boules de la même couleur. Pour quelles valeurs de n a-t-il au moins une chance sur deux de gagner ?

In the JSON: there is no `statement` (Partie A and Partie B each describe their own urn, so each part's `intro` holds its urn); each question is in its `wording`.

### The questions: one app question per board step (10, none «Bientôt»)

| Paper | Id | Template (args) | Cards | What he writes or picks | Uses |
|---|---|---|---|---|---|
| A.1 | `pb4a1` | `count_product` subset 7, 2 | kind, stages, product | a group, order does not count (pick); 7, 6 then ÷ 2! (pick); C(7,2) = 7×6/(2×1) = 21 (line) | — |
| A.2.a (A) | `pb4a2A` | `num_same` colour as the number (R = 1, B = 2), k 2, `reuseTotal` | total, fav, ratio | 21; C(3,2) + C(4,2) = 9; 9/21 = 3/7 (lines) | pb4a1 |
| A.2.a (B) | `pb4a2B` | `num_same` numbers 1, 1, 2, 1, 2, 2, 2, k 2, `reuseTotal` + pick `p_count` after the total (how many balls carry 1, carry 2) | total, fav, ratio | 21; three 1 and four 2 (pick); C(3,2) + C(4,2) = 9; 9/21 = 3/7 | pb4a1 |
| A.2.b | `pb4a2b` | `urn_two_attributes` balls R1 R1 R2 B1 B2 B2 B2, k 2, `union: true` | describe, fav, ratio, union | what A ∩ B is (pick); C(2,2) + C(3,2) = 4; 4/21; 9/21 + 9/21 − 4/21 = 14/21 = 2/3 (lines) | pb4a2A, pb4a2B |
| A.3.a + «en déduire p(C)» | `pb4a3a` | `compare_results`, inputs a = p(A), b = p(B) | values, compare, conclude | the possible sums 2, 3, 4 (pick); sum 3 ⇔ the numbers differ ⇔ B̄ (pick); p(C) = 1 − p(B) = 4/7 (`count_claim` pick on b) | pb4a2A, pb4a2B |
| A.3.b (recount) | `pb4a3b` | `urn_exactly_j` «numbered 1» as reds 3, others 4, k 2, j 1, `reuseTotal` + pick `p_same` after the ratio | total, fav, ratio | 21; 3 × 4 = 12; 12/21 = 4/7 (lines); the two ways agree (pick) | pb4a1, pb4a3a |
| A.4 | `pb4a4` | `urn_at_least_one` reds 3, blacks 4, k 2, `reuseTotal` | total, fav, ratio | 21; «au plus une blanche» = «au moins une rouge»: 21 − C(4,2) = 15; 15/21 = 5/7 (lines) | pb4a1 |
| B.1 | `pb4b1` | `int_lines` n ≥ 1: card(Ω), card(M), pₙ (printed goal, `given`), p₄ | step1 … step4 | C(n+3,2) = (n+3)(n+2)/2; C(3,2) + C(n,2) = (n² − n + 6)/2; the quotient = the printed pₙ; p₄ = 18/42 = 3/7 (lines) | pb4a2A |
| B.2 | `pb4b2` | `int_lines` n ≥ 1, step2 `equiv` from pₙ = 1/2 to (n − 1)(n − 6) = 0 | step1 (pick), step2, step3 (pick) | (n + 2)(n + 3) > 0, so we cross-multiply (pick); the ⇔ chain (line); n = 1 or n = 6 (pick) | pb4b1 |
| B.3 | `pb4b3` | `int_lines` n ≥ 1, step1 `equiv` from pₙ ≥ 1/2 to (n − 1)(n − 6) ≥ 0 | step1, step2 (pick), step3 (pick) | the ⇔ chain (line); the sign of (n − 1)(n − 6) (pick); n = 1 or n ≥ 6 (pick) | pb4b2 |

Deviations from the gap map:
- A.2.a is two app questions (A, then B), as its note says («two steps»).
- A.3.a uses `compare_results` (the app's pick-only probability template, three picks checked on earlier values) in place of a free proof chain; its last pick is «en déduire p(C)», so A.3.b's question is the recount, ending with a pick that compares the two ways.
- B.1's check «p₄ = p(A)» is a line in n with the constant value 3/7 (it builds and credits, probe below).

### The numbers (engine)

Every graph above was built with the templates' own checks on 2026-12-10 (scratch probe `buildGraphFor` + `evaluateLine`; all 10 build, every right line credited):

- `count_product` subset 7, 2 → 21.
- `num_same` colour: C(3,2) + C(4,2) = 9, p(A) = 9/21 = 3/7. Numbers (1: three balls, 2: four): 9, p(B) = 3/7.
- `urn_two_attributes`: card(A ∩ B) = C(2,2) + C(3,2) = 4 (the red 2 and the white 1 are alone of their kind), p(A ∩ B) = 4/21, p(A ∪ B) = 14/21 = 2/3.
- `urn_exactly_j` (3 numbered 1 against 4 numbered 2, j 1): 3 × 4 = 12, p(C) = 12/21 = 4/7 = 1 − 3/7.
- `urn_at_least_one` (3 red against 4 white): none = C(4,2) = 6, fav = 15, p(D) = 15/21 = 5/7.
- `int_lines`: card(Ω) = C(n+3,2), card(M) = 3 + n(n − 1)/2, pₙ = (n² − n + 6)/((n + 2)(n + 3)) on n = 1 … 12; p₄ = 3/7. The chains pₙ = 1/2 ⇔ (n − 1)(n − 6) = 0 and pₙ ≥ 1/2 ⇔ (n − 1)(n − 6) ≥ 0 hold on the grid.
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **A.1** Fact: «simultanément» is a group of 2: order does not count, 7 × 6 counts each pair twice. Picture: `GroupBoxes` on a small urn.
- **A.2.a (A)** Fact: same colour = two red or two white: C(3,2) + C(4,2). Picture: `OutcomeSpace` simultaneous with `all_equal` lit on a small urn.
- **A.2.a (B)** Fact: forget the colours, read the numbers: three balls carry 1, four carry 2. Picture: the same `OutcomeSpace`, balls by number.
- **A.2.b** Fact: A ∩ B needs the same colour AND the same number: only the groups «red 1» (2 balls) and «white 2» (3 balls) can give two balls. Picture: `EventAreaModel` with A, B and A ∩ B.
- **A.3.a** Fact: the numbers are 1 or 2, so the sum is 2, 3 or 4, and 3 only with two different numbers. Picture: `EventAreaModel` with B and its contrary.
- **A.3.b** Fact: C = one ball numbered 1 and one numbered 2: 3 × 4. Picture: `PartWholeBar` / `SlotsPattern`.
- **A.4** Fact: «au plus une blanche» among 2 balls = «au moins une rouge»; its contrary is «deux blanches». Picture: `ComplementView`.
- **B.1** Fact: the same counts as A.2.a with n in place of 4. Picture: an urn (3 red, n white), `OutcomeSpace` for n = 2.
- **B.2** Fact: (n + 2)(n + 3) > 0, so cross-multiplying keeps ⇔; then a trinôme with the obvious root 1. Picture: a number line with the roots.
- **B.3** Fact: the same chain with ≥; the sign of (n − 1)(n − 6) in a table. Picture: the sign table on a number line.

Similar questions: one same-structure and one twist per question (other urns; for part B other compositions).

### New for the app

Nothing new. Every template, argument and slip already exists (pack M built `urn_two_attributes` with this exercise as its test; D126 built `int_lines`).

### The «J'écris seul» sheet

No `curve_draw` step: the sheet shows the lines-only copy as for the other probability exercises.

### Questions for the owner (with a default)

- **Q1. Which classes see it?** Shared by the four sections (D128). **Default: the four «Probabilités» chapters of 3ème (M, SE, ST, SI).**
- **Q2. The words.** Derja with French class words and the simple-French twin for every sentence, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-10: parallel batch: nothing new, defaults used.

## Tutor notes

For `TUTOR_NOTES['3s-probabilites-ex4']` (stage 4, one session at a time). English, for the model, `hybridOnly: true`. Each names the picture and the component. Urn (Partie A): 7 balls, 3 red (R1, R1, R2) and 4 white (B1, B2, B2, B2), two drawn simultaneously; numbers 1 are R1, R1, B1 (3), numbers 2 are R2, B2, B2, B2 (4).

- pb4a1: simultaneous draw = a group, order does not count: card(Ω) = C(7, 2) = 21. Slips: 7 × 6 with order (mut.ordered_instead_of_groups), forgetting to divide by 2 (mut.drop_division), 7 × 7 (mut.repeats_allowed). Picture: GroupBoxes (4 balls, k = 2, show_all) so each pair appears once; picks c_kind and c_stages before the line.
- pb4a2A: A «same colour» = two red or two white: C(3, 2) + C(4, 2) = 3 + 6 = 9, p(A) = 9/21 = 3/7. Slips: multiplying the two cases (mut.multiplies_paths), dividing by balls instead of draws (mut.counts_balls_not_draws), not simplifying (pb4_not_simplified). Picture: OutcomeSpace `simultaneous`, grid of all pairs, same-colour cells counted.
- pb4a2B: B «same number»: first the pick p_count (3 balls carry 1, 4 carry 2, counted across both colours), then C(3, 2) + C(4, 2) = 9, p(B) = 3/7, equal to p(A) by coincidence of group sizes, not the same draws. Slips: counting numbers in one colour only (pb4_one_colour_only), using colour for number (pb4_colour_for_number). Picture: EventAreaModel with two boxes «porte 1 / porte 2».
- pb4a2b: A ∩ B «same colour and same number»: groups R1 R1 (C(2,2) = 1) and B2 B2 B2 (C(3,2) = 3), R2 and B1 alone give nothing: card = 4, p(A ∩ B) = 4/21; p(A ∪ B) = 9/21 + 9/21 − 4/21 = 14/21 = 2/3. Slips: ∩ read as ∪ (pb4_inter_as_union), all reds counted (mut.event_for_intersection), p(A) × p(B) (mut.independence_assumed), intersection not removed (mut.intersection_not_removed). Picture: EventAreaModel with overlapping A and B for the union; OutcomeSpace for the groups.
- pb4a3a: sums of the two numbers are 2, 3 or 4; the sum is 3 exactly when the numbers differ, i.e. C = B̄, so p(C) = 1 − 3/7 = 4/7 (compare_results, three picks: c_values, c_compare, c_conclude). Slips: a sum missing from the list (pb4_sum_lists_wrong), C taken as the contrary of A (pb4_contrary_wrong_event), p(C) = p(B) (mut.confuses_event_and_complement). Picture: EventAreaModel split «même numéro / différents».
- pb4a3b: recount C directly: one ball carrying 1 (3 choices) and one carrying 2 (4 choices): 3 × 4 = 12, p(C) = 12/21 = 4/7; pick p_same: both ways give the same probability once simplified. Slips: adding 3 + 4 (mut.add_instead_of_multiply), dividing by 2 (mut.ordered_instead_of_groups), not simplifying before comparing (pb4_not_simplified). Picture: OutcomeSpace grid, cells with one of each group.
- pb4a4: D «at most one white» = zero or one white (pick p_meaning); contrary «two whites» = C(4, 2) = 6, card(D) = 21 − 6 = 15, p(D) = 15/21 = 5/7. Slips: «at most» read as «exactly» (pb4_at_most_as_exactly), wrong contrary (mut.complement_of_wrong_event), contrary given as the answer (mut.forgot_to_subtract). Picture: EventAreaModel with boxes «zéro / une / deux» blanches.
- pb4b1: second urn, 3 red (same as before) and n white: card(Ω) = C(n + 3, 2) = (n + 3)(n + 2)/2; same colour = C(3, 2) + C(n, 2) = 3 + n(n − 1)/2; pₙ = (n² − n + 6)/((n + 2)(n + 3)) (given form, the halves cancel); check p₄ = 18/42 = 3/7 = p(A). Slips: (n + 3)²/2 (mut.pb4_total_squares), whites forgotten (mut.pb4_whites_forgotten), n(n − 1) without halving (mut.pb4_whites_ordered). Picture: OutcomeSpace of a small instance (n = 3, one green) to show the formula is a count.
- pb4b2: pₙ = 1/2: the denominator is positive (pick c_step1), so 2(n² − n + 6) = (n + 2)(n + 3) ⇔ n² − 7n + 6 = 0 ⇔ (n − 1)(n − 6) = 0; both n = 1 and n = 6 are valid (pick c_step3). Slips: one root only (pb4_one_root_only), sign of the roots (mut.sign_forgotten), worrying about a zero denominator (pb4_cross_multiply_sign). Picture: EventAreaModel «racine 1 / racine 2 / ailleurs».
- pb4b3: pₙ ≥ 1/2 ⇔ (n − 1)(n − 6) ≥ 0 (same work, positive denominator keeps the sense); the product is ≥ 0 outside the roots or on them (pick c_step2); with n ≥ 1: n = 1 or n ≥ 6 (pick c_step3). Slips: sign between the roots (pb4_sign_between_roots), only n ≥ 6 (pb4_one_root_only), forgetting n ∈ ℕ* (pb4_forgets_n_natural). Picture: EventAreaModel «avant / entre / après» the roots.

## Decisions

- Batch D2, parallel run: nothing new for the whole app; defaults used.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
