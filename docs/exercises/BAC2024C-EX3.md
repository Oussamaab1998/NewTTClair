# bac2024c-ex3

- Chapter: `4s-m.probabilites` (Probabilités, year 4s, mathematiques)
- Subject: probability
- Source: Bac Maths 2024, session de contrôle, Exercice 3 (4 points). Note: `docs/bac/maths/2024-controle.md`. No official correction exists for this session.
- Model in the app: `bac2022p-sc-ex2` (a tree, A / F notation, Montrer que), `bac2022c-ex2` (an urn, the words, the help in kinds).
- Question-id prefix: `b24c3` (`b24c3-1a` … `b24c3-2c`).
- Stage: 0 approved (D126). Waiting for the shared pieces (N1 to N3), built by the session «Build the bac probability pieces (D126)»; statement, paper, values, misconceptions and help ideas prepared meanwhile.

## The exercise, in French as printed

Une urne contient :
- 5 boules blanches numérotées 1 ; 1 ; 1 ; 2 ; 2.
- 5 boules noires numérotées 1 ; 1 ; 2 ; 2 ; 2.

Toutes les boules sont indiscernables au toucher.

1) Une épreuve consiste à tirer au hasard et successivement deux boules de l'urne de la manière suivante :
- Si la première boule tirée est noire et numérotée 1, on la remet dans l'urne et on tire la deuxième boule.
- Sinon on ne remet pas la première boule dans l'urne et on tire la deuxième boule.

On considère les événements suivants : A « La première boule tirée est noire et numérotée 1 », B « La deuxième boule tirée est noire et numérotée 1 ».

a) Calculer les probabilités p(A), p(B/A) et p(B/Ā).
b) Montrer que p(B) = 49/225.
c) Sachant que la deuxième boule tirée est noire et numérotée 1, calculer la probabilité que la première boule tirée soit aussi noire et numérotée 1.

2) Dans cette question on suppose que l'urne contient :
- (n + 3) boules blanches dont trois boules sont numérotées 1 et n boules sont numérotées 2,
- (m + 2) boules noires dont deux boules sont numérotées 1 et m boules sont numérotées 2,

où n et m sont deux entiers naturels tels que n ≥ 2 et m ≥ 2. Toutes les boules sont indiscernables au toucher. Une épreuve consiste à tirer au hasard une boule de l'urne. Soit les événements suivants : E « La boule tirée est noire » et F « La boule tirée est numérotée 1 ».

a) Déterminer p(E) et p(F) en fonction de n et m.
b) Montrer que E et F sont indépendants si et seulement si 2n = 3m.
c) L'urne ne peut contenir qu'au plus 30 boules. Déterminer les valeurs possibles de n et m pour que les évènements E et F soient indépendants.

In the JSON: `statement` = the urn (the two lines of balls, «indiscernables»). Part 1's `intro` = the draw rule and A, B. Part 2's `intro` = the new urn with n and m, the single draw, E and F.

## The questions

| Id | Asked | Uses |
|---|---|---|
| `b24c3-1a` | p(A), p(B/A), p(B/Ā) | the urn and the rule (put back only after a black 1) |
| `b24c3-1b` | Montrer que p(B) = 49/225 | the three values of 1.a (the tree) |
| `b24c3-1c` | p(A/B) | p(A ∩ B) from 1.b, p(B) |
| `b24c3-2a` | p(E), p(F) with n and m | the new urn (n + m + 5 balls) |
| `b24c3-2b` | E, F indépendants ⇔ 2n = 3m | 2.a, and p(E ∩ F) = 2/(n + m + 5) |
| `b24c3-2c` | the couples (n, m) with at most 30 balls | 2.b: n = 3k, m = 2k |

## The numbers (engine)

The experiment: 10 balls by kind, values 1 = N1 (noire, 1), 2 = N2, 3 = B1 (blanche, 1), 4 = B2, with labels N1, N2, B1, B2; `draw: "ordered"`, `k: 2`. (Each ball carries one value; colour and number are one kind.)

| Value | Engine call | Result |
|---|---|---|
| `pA` | `probability`, event `at_position {1, 1}` | 1/5 |
| `pBgNA` | `probability`, event `at_position {2, 1}`, given `not at_position {1, 1}` | 2/9 |
| `pBgA` | the urn after the black 1 is put back is the starting urn: `probability`, event `at_position {1, 1}` | 1/5 |
| `pAB` | `tree`, quantity `a_and_f`, pA 1/5, pFgA 1/5, pFgNotA 2/9 | 1/25 |
| `pNAB` | `tree`, `na_and_f`, same args | 8/45 |
| `pB` | `tree`, `f`, same args | 49/225 |
| `pAgB` | `tree`, `a_given_f`, same args | 9/49 |

The `tree` arguments are the three values above, written as fractions; the exercise's own help test (`src/content/help/bac2024c-ex3.test.ts`) checks that they equal `pA`, `pBgA`, `pBgNA`, and checks `pB` and `pAgB` against a full enumeration of the 90 draws with the conditional rule (done in Python on 2026-12-04: 49/225 and 9/49).

Part 2 (letters n, m ≥ 2): card(Ω) = n + m + 5, p(E) = (m + 2)/(n + m + 5), p(F) = 5/(n + m + 5), p(E ∩ F) = 2/(n + m + 5). Independence: 2(n + m + 5) = 5(m + 2) ⇔ 2n = 3m (checked for every n, m from 2 to 59). 2.c: n = 3k, m = 2k, 5k + 5 ≤ 30, k ≥ 1, so k ≤ 5: (3, 2), (6, 4), (9, 6), (12, 8), (15, 10). Today the engine has no value for a formula in two letters (see N3).

No official correction: the values of the session note («non vérifié») all agree with the engine.

## Each question: the fact that decides, the picture, the steps

**1.a** The fact: after a black 1 the urn is full again (10 balls, 2 black 1); after any other ball it has 9 balls and still 2 black 1. Picture: the `Urn` (10 balls, the two N1 lit), then the urn after each first ball. Cards:
1. `first`: p(A) = 2/10 (line, read on the urn).
2. `after_a`: p(B/A): the ball is put back, so 2/10 (line). Slip: 2/9 (removed it anyway, `replacement_ignored`).
3. `after_na`: p(B/Ā): 9 balls, 2 black 1, so 2/9 (line). Slips: 1/9 (took a black 1 out), 2/10 (put it back).
4. `tree` (pick): the tree with its four branches filled, `ProbabilityTree` read-only.

**1.b** The fact: B happens by two paths that never meet, A then B, and Ā then B. Picture: the `ProbabilityTree` with the two paths lit. Cards: `a_and_f` (line 1/5 × 1/5), `na_and_f` (line 4/5 × 2/9), `f` (line, the sum; «Montrer que»: `proof`, the calculation is written).

**1.c** The fact: «Sachant que la deuxième…» is p(A/B), the part of B that comes by A. Picture: `PartWholeBar` (B as the whole, A ∩ B as the part). Cards: `which` (pick: p(A/B), not p(B/A), not p(A ∩ B)), `formula` (pick: p(A ∩ B)/p(B)), `result` (line, (1/25)/(49/225), reduced: 9/49).

**2.a** The fact: one ball, all equally likely: card(E)/card(Ω), and the urn has n + m + 5 balls. Picture: `EventAreaModel` with four boxes (noire 1: 2, noire 2: m, blanche 1: 3, blanche 2: n). Cards: `total` (line n + m + 5), `pE` (line), `pF` (line).

**2.b** The fact: E ∩ F = the black balls numbered 1 (2 balls); independence means p(E ∩ F) = p(E) × p(F). Cards: `inter` (line 2/(n + m + 5)), `def` (pick: the definition of indépendants), `equation` (line 2(n + m + 5) = 5(m + 2)), `simplify` (line 2n = 3m), `equiv` (pick: each step is ⇔, so «si et seulement si»).

**2.c** The fact: 2n = 3m forces n to be a multiple of 3 and m of 2: n = 3k, m = 2k. Cards: `param` (pick: n = 3k, m = 2k with k ≥ 1), `bound` (line 5k + 5 ≤ 30, so k ≤ 5), `list` (pick: the five couples; the wrong cards forget k = 5, start at k = 0 (m = 0 < 2), or use < 30).

Each question: the warm-up has 4 main questions (produit de fractions, probabilité conditionnelle, arbre, réduire une fraction). Misconceptions: `replacement_ignored`, `removal_ignored`, `ab_for_a_given_b` (p(A ∩ B) given as p(A/B)), `bayes_reversed` (p(B/A) for p(A/B)), `total_forgets_path`, `indep_sum` (p(E) + p(F)), `k_from_zero`, `strict_bound`. Each gets its French title and why.

## New for the app (each its own yes)

**N1. A tree read on an urn whose replacement depends on the first ball (1.a, 1.b).** `draw_tree` today takes one rule for both branches (with or without replacement), and uses the 3ème words («la probabilité de R si la première boule est R», no p(B/A)). This exercise puts the ball back only after a black 1, and the bac writes p(B/A).
- Default: a new tree shape in `src/method/templatesTree.ts`, bac notation, built from an urn: `tree_from_urn` with `ask: "branches"` (1.a: cards `first`, `after_a`, `after_na`, `tree`) and `ask: "total"` (1.b: cards `a_and_f`, `na_and_f`, `f`). Its arguments: the urn counts, the kind that makes A, and `putBack: "after_a" | "after_na" | "always" | "never"`. The event letters come from the paper (A and B here, not A and F): an `events: ["A", "B"]` argument for the labels.

**N2. Bayes, p(A/B), on a tree (1.c).** No template asks for a first-level event knowing the second (the README of the bac plan lists «Bayes / conditional pick» as missing; `tree_reverse` only gives p(Ā/F̄) from a statement's p(F)).
- Default: a third ask of the same shape, `ask: "bayes"` (cards `which`, `formula`, `result`), reusing p(A ∩ B) and p(B) from 1.b. It also serves 2023 C Ex2 (P(A|B) = 15/19) of this same wave.

**N3. Lines with two whole-number letters n and m (all of part 2).** The line checker reads only the letters x and n (`src/method/lineChain.ts`); m is refused, and no engine value is a formula in letters. This is the «integer parameters» piece C23 (`docs/bac/maths/C23_INTEGER_PARAMETERS.md`, not built), but only its small part: a probability line in n and m, compared at about 12 whole couples (n, m ≥ 2), no n!, no sums, no congruences.
- Default: **part 2 is shown on the paper as «Bientôt»** (as `bac2022c-ex4` does for its parts B and C) and built when C23 (or this small part of it) exists. Part 1 is built as soon as N1 and N2 are.
- Other way: build only the small part now (a `letters: [{name: "n", min: 2}, {name: "m", min: 2}]` field on a probability line), then part 2 as planned above.

Building N1 to N3 is shared code, so it is not done by this session (parallel batch rule 3).

## Prepared before the pieces (2026-12-04)

Written in the exercise file already: `title`, `statement`, `paper` (two parts with their `intro`), `experiment` (10 balls labelled N1, N2, B1, B2, ordered, k = 2), `values` (all 10 checked with `runEngineCall`: pA 1/5, pBgA 1/5, pBgNA 2/9, pNA 4/5, pNBgA 4/5, pNBgNA 7/9, pAB 1/25, pNAB 8/45, pB 49/225, pAgB 9/49), `results`, `warmup` (4 main questions: produit de fractions, tirage sans remise, division de fractions, indépendance; each with an easier follow-up). Own misconceptions (8, French title and why, derja + twin): `b24c3_bayes_reversed`, `b24c3_intersection_for_conditional`, `b24c3_put_back_ignored`, `b24c3_put_back_assumed`, `b24c3_independence_sum`, `b24c3_number_one_one_colour`, `b24c3_k_from_zero`, `b24c3_bound_strict`. The `parts` (method graphs) wait for the D126 templates; `paper` questions stay `available` and the loader refuses until they exist.

## Help ideas, step by step (stage 3 draft)

Numbers kept out of examples: every value above and its complements (1/5, 2/10, 2/9, 4/5, 7/9, 1/25, 8/45, 49/225, 9/49), plus the similar questions' values once the templates give them. Model urn for part 1 examples: 6 balls, 2 of them «marquées» (put back only after a marked ball): 1/3, 1/3, 2/5, paths 1/9 and 4/15, total 17/45, Bayes 5/17 (checked in Python, no clash).

**1.a, p(A)** Idea: one ball, all equally likely: favourable over all. Dessin: `Urn` with the 10 balls, labels N1 N2 B1 B2, nothing lit (read-only). Exemple: 2 marked of 6 gives 2/6. Règle: p = card / card(Ω). Questions: «علاش ما نعدّوش الكور الكحل الكل؟» (only black AND 1), «نختصر الكسر ولا لا؟», «الكور الكل ليهم نفس الحظ؟».
**1.a, p(B/A)** Idea: after A the ball goes back, so the second draw sees the starting urn. Dessin: `Urn` of the model (6 balls, the marked one back in). Exemple: model 2/6. Règle: «remise ⇒ l'urne est la même». Questions: misconception `b24c3_put_back_ignored`; «شنوّة معناها p(B/A)؟»; «علاش تطلع كيف p(A)؟».
**1.a, p(B/Ā)** Idea: not put back: one ball fewer, and it was not an N1, so the N1 are all still there. Dessin: `Urn` of the model with 5 balls left. Exemple: 2/5. Règle: total − 1, favourable unchanged. Questions: `b24c3_put_back_assumed`; «علاش ما نقصّوش من الكور الكحل؟»; «علاش الشرط Ā موش A؟».
**1.b, the two paths, then the sum** Idea: B by A then B, or by Ā then B; a path multiplies, the two paths add. Dessin: `ProbabilityTree` of the model (no exercise number), the two paths to B lit. Exemple: model 1/9 + 4/15 = 17/45. Règle: p(B) = p(A)p(B/A) + p(Ā)p(B/Ā). Questions: shared `mut.adds_along_path`, `mut.one_path_only`; «علاش نكتبو الحساب وموش النتيجة برك؟» (Montrer que).
**1.c, which / formula / result** Idea: «sachant que la deuxième» means the condition is B; the share of B that came by A. Dessin: `PartWholeBar` of the model (whole 17/45, part 1/9). Exemple: (1/9)/(17/45) = 5/17. Règle: p(A/B) = p(A ∩ B)/p(B). Questions: `b24c3_bayes_reversed`, `b24c3_intersection_for_conditional`, «كيفاش نقسمو كسر على كسر؟».
**2.a, total, p(E), p(F)** Idea: count each kind with its letter: n + 3 white, m + 2 black. Dessin: `EventAreaModel`, four boxes with word labels («noire 1», «noire 2», «blanche 1», «blanche 2»), E lit. Exemple: an urn of a + 1 red and 4 green: p(rouge) = (a + 1)/(a + 5). Règle: card(E)/card(Ω) with letters. Questions: `b24c3_number_one_one_colour`; «نجّم نختصر الكسر؟» (no); «علاش n ≥ 2 مهمّة؟».
**2.b, E ∩ F, definition, equation, ⇔** Idea: E ∩ F = black and numbered 1: 2 balls; independent means the product; same denominators simplify. Dessin: `EventAreaModel` with E ∩ F lit. Exemple: 12 balls, E 4, F 3, E ∩ F 1: 1/12 = 4/12 × 3/12. Then 3(a + 4) = 4(a + 1) ⇔ a = 8. Règle: p(E ∩ F) = p(E)p(F) ⇔ … each step reversible. Questions: `b24c3_independence_sum`; «علاش نضربو في المقام؟»; «علاش «si et seulement si» موش «donc» برك؟» (proof.link_too_weak).
**2.c, k, bound, list** Idea: 2n = 3m forces n = 3k, m = 2k; the total 5k + 5 at most 30. Dessin: none fits honestly beyond a number line: `PartWholeBar` of the total (5k + 5 within 30) with the model numbers. Exemple: 3a = 4b ⇒ a = 4k, b = 3k, at most 24 balls with 7k + 3: (4, 3), (8, 6), (12, 9). Règle: p·a = q·b with p and q sharing no factor ⇒ a = q·k and b = p·k (k whole). Questions: `b24c3_k_from_zero`, `b24c3_bound_strict`, «علاش n لازم يكون multiple de 3؟».

## Owner's answer

2026-12-04: N1–N3 approved, D126, part 2 built too. The pieces are built once in shared code by another session (not this one); this exercise uses them when they are ready (`docs/bac/maths/CAPABILITIES_PLAN.md`, «Probability pieces (D126)»).

## Decisions

- D126 (2026-12-04): N1 tree with putBack, p(B/A) and the paper's letters; N2 Bayes; N3 lines with n and m. Part 2 is built, not «Bientôt».
- 2026-12-04, stage 3: the pick cards of 1a, 1c, 2b and 2c (a card with no step in `tree_from_urn` / `int_lines`) were also built as empty line frames. Fixed in this exercise's JSON with `builtFrames` (the line cards only), so each pick is its own card frame. The D126 section does not say a method step with such picks needs `builtFrames`; the next exercise using these templates needs it too.

## Open questions

- None open: N1–N3 answered by D126. Template and card names follow the shared pieces as built, not the names guessed above.

## Tutor notes

For `TUTOR_NOTES['bac2024c-ex3']` in `src/ai/packs/notes.ts` (stage 4, one exercise at a time). English, `hybridOnly: true`. Urn of 10 balls: white 1, 1, 1, 2, 2 and black 1, 1, 2, 2, 2. A = first ball black and numbered 1, B = second ball black and numbered 1. The ball goes back only after A. Help examples use a model urn of 6 balls (2 red put back, 4 white not put back), never the exercise's numbers.

- **b24c3-1a** (p(A), p(B/A), p(B/Ā), tree `tree_from_urn`): A needs both colour and number (2 balls out of 10), not all blacks. After A the ball goes back, so the second draw sees the full urn and p(B/A) = p(A). After Ā the ball stays out: one ball fewer, and the 2 black 1s are all still there (2 out of 9). Picture: `Urn` of the model (6 balls, then 5 after a white), read-only; `ProbabilityTree` of the model for the tree pick. Slips: the put-back rule used on both branches or on neither (`b24c3_put_back_ignored`, `b24c3_put_back_assumed`), a tree column summed to 1.
- **b24c3-1b** («Montrer que» p(B) = 49/225): two paths, A then B and Ā then B; multiply along a path, add the two paths, and the calculation must be written (the value is given). Picture: `ProbabilityTree` of the model with both paths to B marked. Slips: adding along a path, keeping one path only, writing p(A) × p(B).
- **b24c3-1c** (Bayes, p(A/B) = 9/49): «Sachant que la deuxième…» puts B to the right of the bar, against the tree's order; p(A/B) = p(A ∩ B)/p(B). Picture: `ProbabilityTree` of the model with both paths marked (the top path over both). Slips: p(B/A) for p(A/B), p(A ∩ B) for the conditional, the fraction upside down (a result above 1), dividing by p(A).
- **b24c3-2a** (p(E), p(F) with n and m): the total is n + m + 5 (the five balls numbered 1 count), p(E) = (m + 2)/(n + m + 5), p(F) = 5/(n + m + 5) (number 1 of both colours). Picture: `EventAreaModel` of a 12-ball model (E 4, F 3, both 1), labels in words. Slips: total n + m, blacks over whites, the 1s of one colour only, «simplifying» a sum.
- **b24c3-2b** (independent ⟺ 2n = 3m): p(E ∩ F) = 2/(n + m + 5) (black AND 1); independence means the product; same denominators, multiply by (n + m + 5)², each step reversible. Picture: `EventAreaModel` of the model with probabilities (1/3 × 1/4 = 1/12). Slips: a sum for independence, independent read as incompatible, one numeric example as a proof, «donc» instead of «si et seulement si».
- **b24c3-2c** (at most 30 balls): 2n = 3m with 2 and 3 coprime gives n = 3k, m = 2k; the total 5k + 5 ≤ 30 gives k ≤ 5; n ≥ 2 and m ≥ 2 give k ≥ 1. Five couples: (3, 2), (6, 4), (9, 6), (12, 8), (15, 10). Picture: `FunctionPlot` of the model line b = 3a/4 (integer points at multiples of 4) for k; `FunctionPlot` of the model total t = 7k + 3 with an hline at 24 for the bound. Slips: k from 0, a strict bound, n and m swapped (n = 2k), only one couple.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
