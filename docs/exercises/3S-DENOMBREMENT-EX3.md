# 3s-denombrement-ex3

- Chapter: `3s-se.denombrement` (Dénombrement, year 3s)
- Also for: `3s-m.denombrement`, `3s-st.denombrement`, `3s-si.denombrement` (D128 sharing: no `section` in the JSON; the coordinator links the four chapters at registration)
- Subject: probability (counting only, no probability is asked)
- Source: our own exercise, `3s-discret-den-3` in `docs/exercises/3se/T2_CH08_DENOMBREMENT.md` (Exercice 3, «Un code, des mots, une grille de réponses»), with its corrigé.
- Model in the app: `3s-probabilites-ex3` (structure and words, the D1 pilot), `3s-se-denombrement-ex2` (the `count_product` `first` cards and `count_choose_then_fill`; structure only, its words are old).
- Batch D1, round 2. Question-id prefix: `dn3` (`dn3q1a` … `dn3q3c`).
- Stage: 3 passes (`check:exercise --stage 3 --fast`, 2026-12-08); waits for registration (stage 4).

## Stage 0: the plan

### The exercise, as printed

1. Un cadenas s'ouvre avec un code de 4 chiffres, chaque chiffre étant choisi parmi 0, 1, 2, …, 9.
   a) Combien de codes différents peut-on former ?
   b) Combien de codes sont formés de 4 chiffres deux à deux distincts ?
   c) Combien de codes sont formés de 4 chiffres distincts et commencent par un chiffre pair ?
   d) Combien de codes contiennent au moins une fois le chiffre 0 ?
2. On appelle anagramme d'un mot tout mot (ayant un sens ou non) formé avec toutes ses lettres.
   a) Combien d'anagrammes a le mot LIVRE ?
   b) Combien de ces anagrammes commencent par une voyelle ?
   c) Combien d'anagrammes a le mot ANANAS ?
3. Un questionnaire comporte 8 questions. À chaque question, l'élève répond « Vrai » ou « Faux ». On appelle grille la liste ordonnée de ses 8 réponses.
   a) Combien de grilles différentes y a-t-il ?
   b) Combien de grilles contiennent exactement 3 réponses « Vrai » ?
   c) Combien de grilles contiennent au moins une réponse « Vrai » ?

In the JSON: no `statement` (the paper starts with «1.»); each part's first sentence is its `paper` `intro`; each question its `wording`.

### The questions: one app question per board step (10, none «Bientôt»)

| Paper | Id | Template (args) | Cards | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `dn3q1a` | `count_product` repeat 10, 4 | kind, stages, product | order counts, a digit may come back (pick); 10, 10, 10, 10 (pick); 10⁴ = 10000 (line) | — |
| 1.b | `dn3q1b` | `count_product` arrangement 10, 4 | kind, stages, product | order counts, no digit twice (pick); 10, 9, 8, 7 (pick); 10 × 9 × 8 × 7 = 5040 (line) | — |
| 1.c | `dn3q1c` | `count_product` arrangement 10, 4, groups {0: 5 even, 1: 5 odd}, `first` place 1 even | kind, first, rest, product | order counts, distinct (pick); 5 (line); 9 × 8 × 7 = 504 (line); 5 × 504 = 2520 (line) | — |
| 1.d | `dn3q1d` | `count_product` repeat 10, 4, `atLeastOneOf` 1 | kind, none, subtract | order counts, repeat (pick); 9⁴ = 6561 (line); 10⁴ − 9⁴ = 3439 (line) | dn3q1a |
| 2.a | `dn3q2a` | `count_product` arrangement 5, 5 | kind, stages, product | every letter once, order counts (pick); 5, 4, 3, 2, 1 (pick); 5! = 120 (line) | — |
| 2.b | `dn3q2b` | `count_product` arrangement 5, 5, groups {0: 2 vowels, 1: 3 consonants}, `first` place 1 vowel | kind, first, rest, product | order counts (pick); 2 (line); 4! = 24 (line); 2 × 24 = 48 (line) | — |
| 2.c | `dn3q2c` | `count_choose_then_fill` places 6, chosen 3, chosen2 2, fill 1 | choose, choose2, fill, product | C(6, 3) = 20; C(3, 2) = 3; 1 (S takes the last place); 20 × 3 × 1 = 60 (lines) | — |
| 3.a | `dn3q3a` | `count_product` repeat 2, 8 | kind, stages, product | order counts, an answer comes back (pick); 2 each time (pick); 2⁸ = 256 (line) | — |
| 3.b | `dn3q3b` | `count_choose_then_fill` places 8, chosen 3, fill 1 | choose, fill, product | C(8, 3) = 56; 1 (the others are «Faux»); 56 × 1 = 56 (lines) | — |
| 3.c | `dn3q3c` | `count_product` repeat 2, 8, `atLeastOneOf` 1 | kind, none, subtract | order counts, repeat (pick); 1⁸ = 1 (line); 2⁸ − 1 = 255 (line) | dn3q3a |

All ten rows of the gap map are `ok`; no «extend» row. 1.c and 2.b read the constrained place with `first` + `groups` (the group sizes are the statement's: 5 even digits 0, 2, 4, 6, 8; 2 vowels I, E). 2.c uses Pack 0's `chosen2`.

### The numbers (engine)

Every graph above was built with the templates' own checks on 2026-12-08 (scratch probe, all 10 build):

- `count_product` repeat 10, 4 → 10⁴ = 10000; arrangement 10, 4 → 5040; with `first` even → 5 × 504 = 2520; `atLeastOneOf` 1 → none 9⁴ = 6561, result 3439.
- arrangement 5, 5 → 120; with `first` vowel → 2 × 24 = 48.
- `count_choose_then_fill` 6, 3, chosen2 2, fill 1 → 20 × 3 × 1 = 60 (the template checks it against 6!/(3! 2! 1!) = 60).
- repeat 2, 8 → 256; `atLeastOneOf` 1 → none 1, result 255; `count_choose_then_fill` 8, 3, fill 1 → 56.
- The values shown as facts are `\val{…}` from `values`, engine `countExpr` (10^4, A(10,4), 5*A(9,3), 10^4-9^4, 5!, 2*4!, C(6,3)*C(3,2), 2^8, C(8,3), 2^8-1): the same ten numbers.
- The corrigé agrees with the engine on every value.

Experiments (for the board's context only; the graphs take the statement's numbers as arguments): `code` (10 digits, value 0 even / 1 odd, with replacement, k 4) for 1.a and 1.d; `code_distinct` (same digits, ordered, k 4) for 1.b and 1.c; `livre` (L, I, V, R, E, value 0 vowel / 1 consonant, ordered, k 5) for 2.a and 2.b; `grille` (V, F, with replacement, k 8) for part 3. 2.c has none (a word with repeated letters is not an urn of distinct balls).

### Steps, facts, pictures (D113)

- **1.a** Fact: a code is an ordered list and a digit may come back: 10 choices for each of the 4 places. Picture: `ChoiceProduct` with four stages of 10 (help), a small model with 3 letters.
- **1.b** Fact: «deux à deux distincts»: a digit used is gone, so 10, 9, 8, 7. Picture: `ChoiceProduct`, choices dropping by one.
- **1.c** Fact: start with the constrained place (the first digit is even: 0, 2, 4, 6, 8), then the 3 others among the 9 digits left. Picture: `GroupBoxes`/`ChoiceProduct` with the first stage among the even digits only.
- **1.d** Fact: «au moins une fois» goes through the contrary «aucun 0»: 9 digits for each place. Picture: `EventAreaModel` (all codes, the part «sans 0», the rest).
- **2.a** Fact: an anagram uses each letter once: a permutation, 5!. Picture: `ChoiceProduct` with 5, 4, 3, 2, 1.
- **2.b** Fact: the first letter is I or E (2 choices), then the 4 others in any order (4!). Picture: `ChoiceProduct` with a first stage of two vowels.
- **2.c** Fact: the three A are the same letter, so we choose their 3 places (C(6, 3)), then the 2 places of the N among the 3 left (C(3, 2)), and S takes the last one. Picture: `GroupBoxes` of places chosen together.
- **3.a** Fact: 2 answers for each of the 8 questions: 2⁸. Picture: `ChoiceProduct` with 2 at each stage.
- **3.b** Fact: a grid with exactly 3 «Vrai» is known by the places of its 3 «Vrai»: C(8, 3); the other answers are «Faux», one way. Picture: `GroupBoxes` (places chosen as a group).
- **3.c** Fact: only one grid has no «Vrai» (eight «Faux»): 2⁸ − 1. Picture: `EventAreaModel` (all grids, the single grid «aucun Vrai»).

Similar questions: one same-structure and one twist per question (other numbers of digits, letters or questions).

### New for the app

Nothing new. Every template, argument and slip already exists (`first` + `groups`, `atLeastOneOf`, `chosen2` are Pack 0 pieces).

### Questions for the owner (with a default)

- **Q1. Which classes see it?** It is shared by the four sections (D128). **Default: the four «Dénombrement» chapters of 3ème (M, SE, ST, SI).**
- **Q2. The words.** Derja with French class words and the simple-French twin for every sentence, `reviewed: false`. **Default: yes, as in `3s-probabilites-ex3`.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Tutor notes

For `TUTOR_NOTES['3s-denombrement-ex3']` (stage 4, one session at a time). English, for the model, `hybridOnly: true`. Each names the picture and the component. Counting only: no probability is asked. Part 1: a 4-digit padlock code, digits 0 to 9. Part 2: anagrams (LIVRE: 5 distinct letters, vowels I and E; ANANAS: three A, two N, one S). Part 3: a grid = the ordered list of 8 answers «Vrai»/«Faux».

- dn3q1a: a code is an ordered list and a digit may come back: 10 choices for each of the 4 places, 10⁴ = 10000. Slips: choices dropping 10, 9, 8, 7 (mut.removal_assumed), 10 × 4 (mut.n_times_k), 4¹⁰ (mut.base_exponent_swapped). Picture: ChoiceProduct with a repeating pool (pool.repeat true, stages from all) on a small model such as 2 letters among a, b, c (3 × 3).
- dn3q1b: «deux à deux distincts»: a digit used is gone, A(10, 4) = 10 × 9 × 8 × 7 = 5040. Slips: 10 at every place (mut.repeats_allowed), dividing by 4! as for a group (mut.order_ignored). Picture: ChoiceProduct without repeat (a pool of 4 letters, 2 stages: 4 × 3).
- dn3q1c: start with the constrained place: the first digit is even (0, 2, 4, 6, 8: 5 choices, 0 included), then 9 × 8 × 7 = 504 for the others; 5 × 504 = 2520, half of 1.b. Slips: 10 choices left instead of 9 (mut.rest_among_all), forgetting 0 among the even digits. Picture: ChoiceProduct with two pool groups (V vowels, C consonants) whose first stage takes only from V, then «all».
- dn3q1d: «au moins une fois le chiffre 0» through the contrary «aucun 0»: 9⁴ = 6561, then 10⁴ − 9⁴ = 3439. Slips: stopping at 6561 (mut.forgot_to_subtract), counting exactly one 0, choices dropping (mut.removal_assumed). Picture: EventAreaModel with two authored slices («sans a» / «avec un a») on a small model (codes of 2 letters among a, b, c: 9 = 4 + 5).
- dn3q2a: an anagram of LIVRE is a permutation of 5 distinct letters: 5! = 120. Slips: 5 at each place (mut.repeats_allowed), «5 letters so 5 anagrams» (mut.counts_balls_not_draws). Picture: ChoiceProduct with 4 stages over a pool of 4 letters (4! = 24).
- dn3q2b: first letter a vowel (I or E: 2 choices), then the 4 others in 4! = 24 ways: 2 × 24 = 48. Slips: arranging all 5 letters after the first (mut.rest_among_all), adding (mut.add_instead_of_multiply). Picture: ChoiceProduct with groups V and C, the first stage from V.
- dn3q2c: ANANAS: the three A are the same letter, so choose their 3 places among 6 (C(6, 3) = 20), then the 2 places of the N among the 3 left (C(3, 2) = 3), S takes the last one (1): 20 × 3 × 1 = 60 = 6!/(3! 2! 1!). Slips: 6! = 720 as if the letters were distinct, counting places with order (mut.ordered_instead_of_groups), choosing the N among 6 places (mut.rest_among_all). Picture: GroupBoxes (show_all) of places chosen together, e.g. 5 places A..E, k = 2.
- dn3q3a: a grid is ordered and an answer comes back: 2 choices for each of 8 questions, 2⁸ = 256. Slips: 8 × 2 (mut.n_times_k), 8² (mut.base_exponent_swapped). Picture: ChoiceProduct with a repeating pool.
- dn3q3b: a grid with exactly 3 «Vrai» is known by the places of its «Vrai»: C(8, 3) = 56; the 5 others are «Faux» (one way). Slips: ordered choice 8 × 7 × 6 (mut.ordered_instead_of_groups), giving the others two choices (C(8, 3) × 2⁵). Picture: GroupBoxes (4 questions A..D, k = 2: 6 groups).
- dn3q3c: only one grid has no «Vrai» (eight «Faux»): 2⁸ − 1 = 255. Slips: stopping at 1 (mut.forgot_to_subtract), counting exactly one «Vrai» (8). Picture: EventAreaModel with the slice «aucun Vrai» against the rest (on a small model where «none» is more than one grid).

## Decisions

- Batch D1, parallel run: nothing new for the whole app; defaults used (owner's answer for the batch).
- No `statement`: the paper starts with «1.»; each part's opening sentence is its `intro`.
- Values are `countExpr` calls (the statement's numbers), not enumerations: 10⁴ codes are past the listing cap, and ANANAS is not an urn of distinct balls.

- 2.c has no experiment (a word with repeated letters is not an urn of distinct balls); its graph takes the statement's numbers as arguments.
- Similar questions: 1.a same 6³ codes of letters, twist A(7, 3); 1.b same A(8, 3), twist 8³; 1.c same odd first digit (3 digits), twist first and last odd; 1.d same 3-digit codes with a 0, twist «au moins un chiffre pair» (10⁴ − 5⁴); 2.a same MAISON (6!), twist A(7, 4); 2.b same MAISON starting with a vowel, twist LIVRE starting and ending with a consonant; 2.c same AAAABBC (105), twist PAPA (6); 3.a same 2⁶, twist 3⁵; 3.b same C(7, 2), twist C(6, 2) × 2⁴; 3.c same 2⁶ − 1, twist 3⁵ − 2⁵.
- Words to confirm with the teacher: «بلاصة / بلايص» for the places of a code or a word; «الـchiffre ينجّم يرجع» for repetition (no «تكرار»); «كيف كيف» for identical letters; «حرف / حروف» for letters; class words kept as French runs (code, cadenas, chiffre pair, anagramme, voyelle, grille, Vrai, Faux, au moins une fois, aucune).

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
