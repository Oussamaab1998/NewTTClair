# 3s-denombrement-ex4

- Chapter: `3s-se.denombrement` (Dénombrement, year 3s)
- Also for: `3s-m.denombrement`, `3s-st.denombrement`, `3s-si.denombrement` (D128 sharing: no `section` in the JSON; the coordinator links the four chapters at registration)
- Subject: probability (counting only, no probability is asked)
- Source: our own exercise, `3s-discret-den-4` in `docs/exercises/3se/T2_CH08_DENOMBREMENT.md` (Exercice 4, «Deux urnes, puis une égalité par double comptage»), with its corrigé.
- Model in the app: `3s-denombrement-ex3` (structure and words, batch D1), `3s-probabilites-ex3` (`urn_exactly_j` ordered, `count_product` with `first`), `4s-probabilites-ex2` (pack M pilot).
- Batch D2, round 1. Question-id prefix: `dn4` (`dn4a1a` … `dn4b4`).
- Stage: 0, the plan (parallel batch: nothing new, defaults used).

## Stage 0: the plan

### The exercise, as printed

**Partie A.** Une urne U₁ contient 4 boules rouges et 3 boules blanches. Une urne U₂ contient 2 boules rouges et 4 boules blanches. Les boules sont indiscernables au toucher.

1. On tire simultanément 2 boules de U₁ et, en même temps, 2 boules de U₂. Un résultat est formé des 2 boules tirées de U₁ et des 2 boules tirées de U₂.
   a) Montrer qu'il y a 315 résultats possibles.
   b) Combien de résultats donnent 4 boules rouges ?
   c) Combien de résultats donnent exactement 2 boules rouges ?
   d) Combien de résultats donnent au moins une boule rouge ?
   e) Combien de résultats donnent autant de boules rouges tirées de U₁ que de boules rouges tirées de U₂ ?
2. On tire maintenant de U₁ seulement, successivement et sans remise, 3 boules.
   a) Combien y a-t-il de tirages possibles ?
   b) Combien de tirages donnent une boule rouge, puis deux boules blanches (dans cet ordre) ?
   c) Combien de tirages donnent exactement une boule rouge ?

**Partie B.** Soit n un entier naturel non nul. Une classe compte n filles et n garçons. On veut former un groupe de n élèves de cette classe.

1. Combien de groupes de n élèves peut-on former ?
2. Soit k un entier tel que 0 ≤ k ≤ n. Montrer que le nombre de groupes formés de k filles et de n − k garçons est égal à C(n, k)².
3. En déduire que C(n, 0)² + C(n, 1)² + … + C(n, n)² = C(2n, n).
4. Vérifier cette égalité pour n = 4.

In the JSON: `statement` is the urns sentence (shared by part A only, so it goes in part A1's `intro` instead, and there is no `statement`); A1's opening (the simultaneous draw), A2's opening (successive draws from U₁), and part B's opening (the class) are the parts' `intro`; each question its `wording`.

### The questions: one app question per board step (12, none «Bientôt»)

| Paper | Id | Template (args) | Cards | What he writes or picks | Uses |
|---|---|---|---|---|---|
| A1.a | `dn4a1a` | `count_two_urns` total | first, second, product | C(7,2) = 21 (line); C(6,2) = 15 (line); C(7,2) × C(6,2) = 21 × 15 = 315 (line, «Montrer que») | — |
| A1.b | `dn4a1b` | `count_two_urns` reds, count 4 | first, second (picks), cases | U₁: 2 reds among 4 (pick); U₂: 2 reds among 2 (pick); C(4,2) × C(2,2) = 6 (line) | — |
| A1.c | `dn4a1c` | `count_two_urns` reds, count 2 | split (pick), cases, sum | the cases by the reds of U₁: 2+0, 1+1, 0+2 (pick); 36, 96, 3 (lines); 36 + 96 + 3 = 135 (line) | — |
| A1.d | `dn4a1d` | `count_two_urns` at_least | split (pick: the contrary), none, result | «aucune rouge» (pick); C(3,2) × C(4,2) = 18 (line); 315 − 18 = 297 (line) | dn4a1a |
| A1.e | `dn4a1e` | `count_two_urns` same | split (pick), cases, sum | cases 0=0, 1=1, 2=2 (pick); 18, 96, 6 (lines); 120 (line) | dn4a1b, c, d |
| A2.a | `dn4a2a` | `count_product` arrangement 7, 3 | kind, stages (picks), product | ordered, no ball back (pick); 7, 6, 5 (pick); 7 × 6 × 5 = 210 (line) | — |
| A2.b | `dn4a2b` | `count_product` arrangement 7, 3, groups {1: 4 reds, 0: 3 whites}, `first` R, W, W | kind (pick), first, product | 4 × 3 × 2 = 24 (lines) | — |
| A2.c | `dn4a2c` | `urn_exactly_j` reds 4, blacks 3, k 3, j 1, ordered, `ask: "count"` | kind (pick), reds, blacks, fav | 4 (line); 3 × 2 (line); 3 × 4 × 6 = 72 (line, 3 places for the red) | dn4a2b |
| B1 | `dn4b1` | `int_lines` letter n ≥ 1 | step1 (pick: a group is a part of n among 2n), step2 (pick: order does not count), step3 line C(2n,n) | C(2n, n) (line in n) | — |
| B2 | `dn4b2` | `int_lines` letters n ≥ 1, 0 ≤ k ≤ n | step1 (pick: girls then boys, multiply), step2 C(n,k), step3 C(n,n−k), step4 C(n,k) × C(n,n−k) = C(n,k)² (given goal) | lines in n, k | — |
| B3 | `dn4b3` | `binomial_identity` vandermonde, proof | all_groups, by_k, add_cases (three picks) | the groups counted two ways (picks) | dn4b1, dn4b2 |
| B4 | `dn4b4` | `binomial_identity` vandermonde, value, n 4 | recall (pick), central, terms | C(8,4) = 8×7×6×5/(4×3×2×1) = 70; 1 + 16 + 36 + 16 + 1 = 70 (lines) | dn4b3 |

Gap map rows: all twelve `ok`; no «extend» row. A1.b has one graph card and A1.d two; the plan needs three cards, so the extra cards are picks on keys of the template (`first`/`second` for A1.b, `split` for the contrary in A1.d), as `kind` and `stages` are picks in `3s-denombrement-ex3`. B1, B2 use `int_lines` (line.expr_n, the counting keys with n and k); B2's last line is a «Montrer que» (`goals` C(n,k)², `given`).

### The numbers (engine)

Every graph above was built with the templates' own checks on 2026-12-08 (scratch probe, all 12 build):

- `count_two_urns`: total C(7,2) × C(6,2) = 21 × 15 = 315; reds 4 → C(4,2) × C(2,2) = 6; reds 2 → cases 36 (2+0), 96 (1+1), 3 (0+2), sum 135; at_least → none C(3,2) × C(4,2) = 18, 315 − 18 = 297; same → 18 + 96 + 6 = 120. `twoUrnCount` lists the draws one by one.
- `count_product` arrangement 7, 3 → 210; R then W then W → 4 × 3 × 2 = 24.
- `urn_exactly_j` ordered, count → 3 places × 4 × (3 × 2) = 72.
- `int_lines`: C(2n, n) on the grid n ≤ 8 (also accepted (2n)!/(n!·n!)); C(n,k) × C(n,n−k) = C(n,k)² on 0 ≤ k ≤ n.
- `binomial_identity` vandermonde value n = 4: C(8,4) = 70, 1 + 16 + 36 + 16 + 1 = 70.
- Values shown as facts are `\val{…}`, engine `countExpr`.
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **A1.a** Fact: a result is a pair (2 balls of U₁, 2 balls of U₂): the two choices go together, so we multiply. Picture: `GroupBoxes` for the pairs of one small urn; `ChoiceProduct` for two stages.
- **A1.b** Fact: 4 reds in all means 2 reds from each urn, and U₂ has exactly 2 reds (one way). Picture: `GroupBoxes`.
- **A1.c** Fact: «exactement 2 rouges» splits by the reds of U₁ (2+0, 1+1, 0+2); in each case the whites fill the rest of each urn; cases add. Picture: `PartWholeBar` (the cases placed side by side).
- **A1.d** Fact: «au moins une» through the contrary «aucune rouge»: whites only in both urns. Picture: `ComplementView` / `EventAreaModel`.
- **A1.e** Fact: as many reds from U₁ as from U₂: 0 and 0, 1 and 1, 2 and 2, three cases already counted. Picture: `PartWholeBar`.
- **A2.a** Fact: «successivement et sans remise»: ordered, a ball drawn is gone: 7, 6, 5. Picture: `ChoiceProduct`.
- **A2.b** Fact: the order R, W, W is fixed: 4 reds for the first place, then 3 whites, then 2. Picture: `ChoiceProduct` with groups.
- **A2.c** Fact: exactly one red: the red takes one of 3 places, then 4 × 3 × 2 for that order. Picture: `SlotsPattern` (one pattern marked).
- **B1** Fact: a group is a set of n pupils among the 2n: order does not count, C(2n, n). Picture: `GroupBoxes` on a small class.
- **B2** Fact: k girls among n and n − k boys among n, together: multiply, and C(n, n − k) = C(n, k). Picture: `GroupBoxes`.
- **B3** Fact: count the same groups two ways: all at once (C(2n, n)), or by their number of girls k (C(n, k)² for each k), the cases add. Picture: `PartWholeBar`.
- **B4** Fact: compute both sides for n = 4. Picture: none needed beyond Pascal's row (`math` lines).

Similar questions: one same-structure and one twist per question (other urns, other class sizes, other n).

### New for the app

Nothing new. Every template, argument and slip already exists (pack M `count_two_urns`, Pack 0 `binomial_identity` vandermonde, D126 `int_lines`).

### Questions for the owner (with a default)

- **Q1. Which classes see it?** Shared by the four sections (D128). **Default: the four «Dénombrement» chapters of 3ème.**
- **Q2. The words.** Derja with French class words and the simple-French twin for every sentence, `reviewed: false`. **Default: yes, as in `3s-denombrement-ex3`.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Tutor notes

For `TUTOR_NOTES['3s-denombrement-ex4']` (stage 4, one session at a time). English, for the model, `hybridOnly: true`. Each names the picture and the component. Counting only: no probability is asked. Partie A: U₁ = 4 red + 3 white, U₂ = 2 red + 4 white. A1: 2 balls drawn together from each urn (a result = a pair of groups). A2: 3 balls from U₁ one after the other, no ball back (ordered). Partie B: a class of n girls and n boys, groups of n pupils, then Vandermonde's identity by double counting.

- dn4a1a: each urn is a group drawn together, so a combination per urn: C(7, 2) = 21, C(6, 2) = 15; every U₁ group goes with every U₂ group: 21 × 15 = 315. Slips: adding 21 + 15 (mut.add_instead_of_multiply), one combination over the 13 balls together (mut.dn4_among_class), ordered draws 7 × 6 (mut.ordered_instead_of_groups). Picture: GroupBoxes (a small urn, k = 2) for one urn, then ChoiceProduct for «each group with each group».
- dn4a1b: 4 reds means 2 reds from each urn: C(4, 2) × C(2, 2) = 6 × 1 = 6. Slips: counting one urn only (mut.dn4_one_side_only), choosing the reds among all the balls of the urn (mut.dn4_among_class). Picture: EventAreaModel with the slice «tout rouge» inside all the results of a small model (E = 2 red + 3 white, F = 1 red + 2 white).
- dn4a1c: exactly 2 reds split by the reds of U₁: 2+0 (C(4,2) × C(4,2) = 36), 1+1 (4 × 3 × 2 × 4 = 96), 0+2 (C(3,2) × C(2,2) = 3); the cases do not meet, so add: 135. Slips: forgetting a case, multiplying the cases instead of adding. Picture: EventAreaModel with one slice per case on the small model.
- dn4a1d: «au moins une rouge» through the contrary «aucune rouge»: C(3, 2) × C(4, 2) = 18, then 315 − 18 = 297. Slips: stopping at 18 (mut.forgot_to_subtract), counting exactly one red only (mut.complement_partial_event). Picture: EventAreaModel, the slice «aucune rouge» cut out of all the results.
- dn4a1e: as many reds from U₁ as from U₂: cases 0 = 0 (18), 1 = 1 (96), 2 = 2 (6), sum 120. Slips: forgetting the case 0 = 0, adding inside a case instead of multiplying. Picture: EventAreaModel with the three equal-count slices.
- dn4a2a: one after the other without return: order counts, a ball does not come back: 7 × 6 × 5 = 210 = A(7, 3). Slips: 7³ (mut.repeats_allowed), C(7, 3) = 35 (mut.order_ignored). Picture: ChoiceProduct without repeat (a pool of 4, 3 stages: 4 × 3 × 2).
- dn4a2b: red then white then white, in this order: 4 × 3 × 2 = 24. Slips: multiplying by 3 for the place of the red (that is A2.c), 4 × 3 × 3 (a white coming back, mut.repeats_allowed). Picture: ChoiceProduct with two pool groups (R, W) whose stages take R, then W, then W.
- dn4a2c: exactly one red in any place: the order R W W gives 4 × 3 × 2 = 24, and the red has 3 places: 3 × 24 = 72. Slips: stopping at 24 (forgetting the places), counting with groups C(4,1) × C(3,2) = 12 in an ordered draw (mut.order_ignored). Picture: SlotsPattern (3 places, 1 marked) then ChoiceProduct.
- dn4b1: a group has no roles and no pupil twice, and it takes from the 2n pupils together: C(2n, n). Slips: A(2n, n) (mut.ordered_instead_of_groups), C(n, n) from one side only (mut.dn4_one_side_only), n × n (mut.add_instead_of_multiply). Picture: GroupBoxes (5 pupils A..E, k = 2: 10 groups; then F1 F2 F3 G1 G2).
- dn4b2: k girls among the n girls, n − k boys among the n boys, multiply: C(n, k) × C(n, n − k), and symmetry C(n, n − k) = C(n, k) gives C(n, k)². Slips: C(2n, k) (mut.dn4_among_class), adding the two choices (mut.add_instead_of_multiply). Picture: GroupBoxes of 3 girls and 2 boys, the mixed groups 3 × 2 = 6.
- dn4b3: double counting: all groups at once give C(2n, n) (B1); sorted by the number k of girls, k from 0 to n, they give C(n, k)² each (B2); the cases do not meet and cover all groups, so the sum equals C(2n, n). Slips: k starting at 1 (forgetting the group with no girl), multiplying the cases. Picture: EventAreaModel on a class of 2 girls + 2 boys, groups of 2: 1 + 4 + 1 = 6 = C(4, 2).
- dn4b4: check n = 4 by computing each side alone: C(8, 4) = (8 × 7 × 6 × 5)/(4 × 3 × 2 × 1) = 70; left side 1² + 4² + 6² + 4² + 1² = 1 + 16 + 36 + 16 + 1 = 70. Slips: squaring the sum (1 + 4 + 6 + 4 + 1)² = 256, rewriting the right side without computing the terms (mut.terms_not_computed). Picture: EventAreaModel of the n = 2 example (1 + 4 + 1 = 6).

## Decisions

- Batch D2, parallel run: nothing new for the whole app; defaults used.
- 2026-12-08, build: A1.b and A1.d get their third card as a pick on a template key (`first`/`second`, `split`), as planned.
- 2026-12-08, build: B1's two picks are in the other order from the plan table: step1 = «no order, no pupil twice», step2 = «among the 2n pupils», step3 = C(2n, n).
- 2026-12-10, stage 4: B3 (a proof for every n, three picks, no line) has no similar questions: the board judges a similar question by its lines, so a proof similar could never be finished (as `3s-se-denombrement-ex1` 4.c). Its route and paper header no longer announce them.
- Words to confirm by the teacher: «كورة / كور» for boules, «نجبدو» for tirer, U₁/U₂ and filles/garçons kept as French runs, «le côté gauche / droit», «au carré».

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
