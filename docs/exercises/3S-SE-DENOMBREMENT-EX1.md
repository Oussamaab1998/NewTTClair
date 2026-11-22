# 3s-se-denombrement-ex1

- Chapter: `3s-se.denombrement` (Dénombrement, year 3s, sciences-experimentales)
- Subject: probability (the counting engine; no probability is asked)
- Source: our own exercise, `docs/exercises/3se/T2_CH08_DENOMBREMENT.md`, Exercice 1 (verified by `check_t2_ch08.py` and an independent re-solve)
- Model in the app: bac2022c-ex2 (counting lines)
- Stage: 0, the plan (the owner says yes before stage 1)
- Build order: second of the chapter, after `3S-SE-DENOMBREMENT-EX2.md` (the club). It needs more new engine work.

## Stage 0: the plan

### The statement, in French

1. Soit E = {1, 2, 3, …, 60}. On note M₄ l'ensemble des éléments de E multiples de 4 et M₆ l'ensemble des éléments de E multiples de 6.
   a) Déterminer card(M₄), card(M₆) et card(M₄ ∩ M₆).
   b) En déduire card(M₄ ∪ M₆).
   c) Combien d'éléments de E ne sont ni multiples de 4, ni multiples de 6 ?
2. a) Calculer 6!, A(7, 3) et C(7, 3). Vérifier que A(7, 3) = 3!·C(7, 3).
   b) Simplifier, pour tout entier naturel n, le quotient (n + 2)! / n!.
   c) Déterminer l'entier naturel n ≥ 2 tel que C(n, 2) = 45.
3. a) Calculer C(9, 3) et C(9, 4). En déduire C(10, 4) à l'aide de la formule de Pascal : C(n, p) = C(n − 1, p − 1) + C(n − 1, p).
   b) Sans calcul, donner C(10, 6).
4. a) Développer (x + 2)⁴.
   b) Déterminer le coefficient de x³ dans le développement de (2x − 1)⁶.
   c) Montrer que, pour tout entier naturel non nul n : C(n, 0) + 2·C(n, 1) + 2²·C(n, 2) + … + 2ⁿ·C(n, n) = 3ⁿ.
   d) En déduire la valeur de S = C(5, 0) + 2·C(5, 1) + 4·C(5, 2) + 8·C(5, 3) + 16·C(5, 4) + 32·C(5, 5), puis vérifier en calculant chaque terme.
5. Soit F un ensemble à 6 éléments.
   a) À l'aide de la formule du binôme, déterminer le nombre de parties de F.
   b) Combien de parties de F ont exactement 2 éléments ? Combien en ont au moins 2 ?

### The questions, one line each

| id | asked | uses |
|---|---|---|
| dn1q1a | card of M₄, M₆, M₄ ∩ M₆ | multiples of 12 = multiples of 4 and 6 |
| dn1q1b | card(M₄ ∪ M₆) | 1a |
| dn1q1c | neither multiple of 4 nor of 6 | 1b (complement in E) |
| dn1q2a | 6!, A(7, 3), C(7, 3), and A = 3!·C | — |
| dn1q2b | (n + 2)!/n! | the definition of n! |
| dn1q2c | n with C(n, 2) = 45 | C(n, 2) = n(n − 1)/2 |
| dn1q3a | C(9, 3), C(9, 4), then C(10, 4) by Pascal | — |
| dn1q3b | C(10, 6) without calculation | 3a and C(n, p) = C(n, n − p) |
| dn1q4a | expand (x + 2)⁴ | Pascal row 4 |
| dn1q4b | coefficient of x³ in (2x − 1)⁶ | the binomial term |
| dn1q4c | Σ 2ᵏ C(n, k) = 3ⁿ | the binomial formula with a = 1, b = 2 |
| dn1q4d | S for n = 5, then check term by term | 4c |
| dn1q5a | number of parts of a 6-element set | the binomial formula with a = b = 1 |
| dn1q5b | parts with 2 elements, with at least 2 | 5a (complement) |

### The numbers (computed with `src/engine`, 2026-11-20)

Formula values go through `parseCountingAnswer` (`src/engine/expression/counting.ts`, the parser the Worksheet already uses), which the proposed engine call `countExpr` wraps.

| value | expression (`countExpr`) | result |
|---|---|---|
| 6! | `6!` | 720 |
| A(7, 3) | `A(7,3)` | 210 |
| C(7, 3) | `C(7,3)` | 35 |
| 3!·C(7, 3) | `3!*C(7,3)` | 210 |
| C(9, 3), C(9, 4) | `C(9,3)`, `C(9,4)` | 84, 126 |
| C(10, 4) by Pascal | `C(9,3)+C(9,4)` | 210 |
| C(10, 6) | `C(10,6)` | 210 |
| coefficients of (x + 2)⁴, x⁴ to x⁰ | `C(4,k)*2^k`, k = 0…4 | 1, 8, 24, 32, 16 |
| coefficient of x³ in (2x − 1)⁶ | `C(6,3)*2^3*(-1)^3` | −160 |
| S | `3^5` | 243 |
| S term by term | `1+2*5+4*10+8*10+16*5+32*1` | 243 |
| parts of F | `2^6` | 64 |
| parts with 2 elements | `C(6,2)` | 15 |
| parts with at least 2 | `2^6-C(6,0)-C(6,1)` | 57 |
| n with C(n, 2) = 45 | `choose` over n = 2…39 | 10 (only one) |
| table C(n, 2), n = 2…12 | `choose {n, k: 2}` | 1 3 6 10 15 21 28 36 45 55 66 |
| card M₄, M₆, M₄ ∩ M₆ | **new call** `intSetCount {n: 60, set: …}` | 15, 10, 5 |
| card(M₄ ∪ M₆), neither | **new call** `intSetCount` (union, complement) | 20, 40 |

The `intSetCount` values come from a reference count over 1…60 (the same as `check_t2_ch08.py`); the new call will be tested against it.

Line checks already in the engine:
- `(n+2)!/n! = (n+1)(n+2)`: both sides agree at n = 2, 3, 7 (12, 20, 72) with `substituteSymbols`, so the line can be checked by sampling n.
- `(x+2)^4 = x^4 + 8x^3 + 24x^2 + 32x + 16`: `checkEquivalence` says equivalent (36 points). The slip `x^4 + 4x^3 + 6x^2 + 4x + 16` (powers of 2 forgotten) is caught, with the counterexample x = 1: 81 and 31.
- `(2x−1)^6` and its expansion: equivalent (36 points).

Known wrong values (same engine, same date):

| question | wrong | expression | where it comes from |
|---|---|---|---|
| 1b | 25 | 15 + 10 | M₄ ∩ M₆ not removed |
| 1c | 35 | 60 − 15 − 10 | the multiples of 12 removed twice |
| 1c | 20 | card(M₄ ∪ M₆) | the union, not its complement |
| 2a | 840 | 7·6·5·4 | A(7, 3) with four factors |
| 2a | 21 | 1 + 2 + … + 6 | 6! read as a sum |
| 2a | 210 for C(7, 3) | A(7, 3) | forgot to divide by 3!. **Equals right values of the same question** (A(7, 3) and 3!·C(7, 3)): unusable as a named slip; an authored card instead |
| 2c | 9 | C(9, 2) = 36 | the neighbour in the table |
| 3a | 252 | C(9, 4) + C(9, 5) | Pascal with the wrong p |
| 4b | 160 | C(6, 3)·2³ | the sign of (−1)³ forgotten |
| 4b | 20 | C(6, 3) | (2x)³ read as x³ |
| 4b | 40 | C(6, 3)·2 | 2 instead of 2³ |
| 4d | 32 | 2⁵ | (1 + 1)⁵ instead of (1 + 2)⁵ |
| 5a | 36 | 6² | n² instead of 2ⁿ |
| 5a | 12 | 2·6 | 2n |
| 5b | 58 | 2⁶ − C(6, 1) | the empty part forgotten |
| 5b | 49 | 2⁶ − C(6, 2) | removed the 2-element parts |

### Each question's steps

Plan cards in French here; derja on the board (stage 1, `reviewed: false`).

**dn1q1a — les trois cardinaux.** Board: EventAreaModel on 1…60 (existing), slices «multiples de 4», «de 6», «de 12».
- Cards: 1 « Multiples de 4 dans E : 4k avec 1 ≤ k ≤ 15 » · 2 « Multiples de 6 : 6k avec 1 ≤ k ≤ 10 » · 3 « Multiple de 4 ET de 6 ⟺ multiple de 12 ».
- Lines: `card(M4) = 15`, `card(M6) = 10`, `card(M4 ∩ M6) = 5`.

**dn1q1b — la réunion.** Cards: 1 « card(A ∪ B) = card(A) + card(B) − card(A ∩ B) » · 2 « Les multiples de 12 sont comptés deux fois ». Line: `card(M4 ∪ M6) = 15 + 10 − 5 = 20`.

**dn1q1c — ni l'un ni l'autre.** Cards: 1 « "Ni … ni" : le contraire de la réunion » · 2 « On retire de card(E) ». Line: `60 − 20 = 40`.

**dn1q2a — 6!, A(7, 3), C(7, 3).** Board: ChoiceProduct twin (A(4, 2) = 12 vs C(4, 2) = 6), existing.
- Cards: 1 « n! = 1 × 2 × … × n » · 2 « A(7, 3) : 7 × 6 × 5 (3 facteurs) » · 3 « C(7, 3) = A(7, 3) / 3! : chaque groupe de 3 se range de 3! façons ».
- Lines: `6! = 720`, `A(7,3) = 7 × 6 × 5 = 210`, `C(7,3) = 210 / 6 = 35`, `3! × C(7,3) = 6 × 35 = 210`.

**dn1q2b — simplifier.** Cards: 1 « (n + 2)! = (n + 2)(n + 1) × n! » · 2 « On simplifie par n! ». Line: `(n+2)!/n! = (n+1)(n+2)` (checked by sampling n).

**dn1q2c — C(n, 2) = 45.** See open question 2: the default for now is the table route.
- Cards: 1 « C(n, 2) = n(n − 1)/2 » · 2 « On cherche n dans le tableau des C(n, 2) » · 3 « On vérifie : C(10, 2) = 45 ».
- Step (card): pick n in the table n = 2…12 (computed). Line: `C(10,2) = 10 × 9 / 2 = 45`.

**dn1q3a — Pascal.** Board: SlotsPattern in `build_pascal` mode (existing).
- Cards: 1 « C(9, 3) et C(9, 4) » · 2 « Pascal avec n = 10, p = 4 : C(10, 4) = C(9, 3) + C(9, 4) ».
- Lines: `C(9,3) = 84`, `C(9,4) = 126`, `C(10,4) = C(9,3) + C(9,4) = 84 + 126 = 210`.

**dn1q3b — C(10, 6).** Cards: 1 « Garder 6 éléments = laisser 4 » · 2 « C(n, p) = C(n, n − p) ». Line: `C(10,6) = C(10,4) = 210`.

**dn1q4a — (x + 2)⁴.** Board: SlotsPattern `build_pascal`, row 4.
- Cards: 1 « Formule du binôme avec a = x, b = 2, n = 4 » · 2 « Coefficients : ligne 4 du triangle (1, 4, 6, 4, 1) » · 3 « Chaque terme : coefficient × x^(4 − k) × 2^k ».
- Line: `(x+2)^4 = x^4 + 8x^3 + 24x^2 + 32x + 16` (checked by `checkEquivalence` in x).

**dn1q4b — coefficient de x³.** Cards: 1 « a = 2x, b = −1 » · 2 « Le terme en x³ contient a³ : C(6, 3) a³ b³ » · 3 « Attention au signe : (−1)³ = −1 ». Line: `C(6,3) × 2^3 × (−1)^3 = −160`.

**dn1q4c — Σ 2ᵏ C(n, k) = 3ⁿ.** A proof for every n: the engine cannot check a general proof. See open question 3: the default is cards.
- Cards: 1 « On reconnaît la formule du binôme » · 2 « Avec a = 1 et b = 2 » · 3 « 1ᵏ = 1, donc la somme vaut (1 + 2)ⁿ = 3ⁿ ».
- Steps (cards): choose a and b; choose why the 1ᵏ disappear. Similar question: Σ C(n, k) = 2ⁿ.

**dn1q4d — S.** Lines: `S = 3^5 = 243`, then `1 + 10 + 40 + 80 + 80 + 32 = 243`.

**dn1q5a — parties de F.** Cards: 1 « Parties = parties à 0, 1, …, 6 éléments » · 2 « Somme des C(6, k) = (1 + 1)⁶ ». Line: `2^6 = 64`.

**dn1q5b — 2 éléments, au moins 2.** Board: SlotsPattern (6 slots, mark 2), existing.
- Cards: 1 « Parties à 2 éléments : C(6, 2) » · 2 « Au moins 2 : on retire la partie vide et les 6 singletons ».
- Lines: `C(6,2) = 15`, `64 − 1 − 6 = 57`.

Warm-up: «n! ou n × n ?», «arrangement ou combinaison ?», a small union count. Topics: «factorielle», «combinaison», «formule du binôme».

### What is new for the app (each needs its own yes)

1. **Engine call `countExpr`**: done with Exercise 2 (commit `bea957b`).
2. **Engine call `intSetCount`** (small): the cardinal of a set of integers 1…n built from «multiple of d», ∩, ∪ and complement.
3. **Line templates** (the main work): `set_union` (inclusion–exclusion and complement), `count_formula` (n!, A, C lines and the A = p!·C check), `count_simplify` (factorial expressions in n, checked by sampling n), `pascal_step`, `binomial_expand` (checked by `checkEquivalence` in x), `binomial_coefficient`, `binomial_identity` (card steps), `parts_count`. Each knows the slips in the table above.
4. **Nothing new on screen**: EventAreaModel, ChoiceProduct (2 stages), SlotsPattern (`build_pascal`) and the Worksheet are used as they are.

### What Exercise 2 taught (2026-11-21)

1. **Every line is named in the exercise's words.** Each node of each graph gets a name in `graph.names` («card(M₄ ∪ M₆)», «les parties à deux éléments»…), else the «سطر مليح» note falls back to general counting words. Exercise 2's play test checks every node is named; the same test goes here.
2. **Keys.** A(n, k), C(n, k), ! and powers exist on every line step of a counting question (`graph.countingKeys`). Two gaps for this exercise: question 2b needs `n` **and** `!` on the same keypad (today's `n` row has `n`, power and C, no `!`), and question 4a needs `x` with powers (the `x` row has them). Both are one key each, on the new keypad (D97, `docs/WRITING_KEYPAD_PLAN.md`), not on the old one.
3. **Same-value slips.** The coincidence guard built for Exercise 2 drops a slip whose value equals a right value of the question, so «210 for C(7, 3)» (= A(7, 3)) is handled by an authored card, as planned.
4. **Many questions are one line** (1b, 1c, 3b, 4d, 5a). Written alone, nothing says «done» today (seen on 1.a of Exercise 2). The end card (a mockup first) matters more here.
5. **Build on the merged base.** The keypad work (D97) and Exercise 2 change the same files (`Worksheet.tsx`, `editor.ts`, `LineEntry.tsx`, `SoloSheet.tsx`, `StepCard.tsx`, `HybridLessonScreen.tsx`). This exercise is built after both are committed and merged, in a new worktree from that base, so the A key and the new keys live in one place.

### The owner's answer

2026-11-21: **yes**, with the defaults (question 1 with `intSetCount`; 2c by the table of values; 4c by cards, then 4d by lines; the same visuals as the urn exercise). Build now on the branch `denombrement-ex2`: engine, content, help and the play test; no keypad file is touched. The missing keys (`n` with `!`) and the simulator pass come after the keypad work (D97) and Exercise 2 are merged. The end card for «written alone» is shown as a mockup first.

## Decisions

## Open questions (each with a default)

1. **`intSetCount`** for question 1, or turn question 1 into a counting table the student fills? Default: the call (small), the student still writes the lines.
2. **Question 2c, C(n, 2) = 45.** The algebra route (n(n − 1) = 90, (n − 10)(n + 9) = 0) needs equation lines in the Worksheet, which do not exist yet (every year needs them: see `COMPONENTS_NEEDED.md`). Default: the table route now (find n in the computed table, then check C(10, 2) = 45); the algebra route when equation lines exist.
3. **Question 4c is a general proof.** The engine checks lines, not proofs for every n. Default: card steps (recognise the binomial formula, choose a = 1 and b = 2, see why the 1ᵏ vanish), then question 4d checks the n = 5 case by lines.
4. **Same visuals as the urn exercise** (twins, never more than 60 listed). Default: yes.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Decisions (by engine agent)

2026-11-21, engine side (templates, engine calls, slips), on the branch `denombrement-ex2`.

1. **Ten templates, one per kind of question.** The plan's eight ids are kept with their meaning; two are added and two serve two asks each: `set_union` (1a, 1b, 1c by `ask`), `count_formula` (2a), `count_simplify` (2b), **`choose_solve`** (2c: the plan named no template), `pascal_step` (3a), **`choose_symmetry`** (3b: Pascal's rule and the symmetry share no node), `binomial_expand` (4a), `binomial_coefficient` (4b), `binomial_identity` (4c with `ask: "proof"`, 4d with `ask: "value"`: the same sum; the plan named none for 4d), `parts_count` (5a, 5b by `ask`). Why: the arguments stay the statement's own numbers, every card key means one thing, and questions that share numbers and slips share a template. Code: `src/method/templatesCountFormulas.ts` (registered in `src/method/library.ts`); Exercise 2's helpers are exported from `src/method/templatesCount.ts` (no behaviour change).
2. **Three cards at least.** The schema asks 3 to 5 plan cards; where the plan has two, a third is added: 1b `formula` + `twice` (picks, the plan's cards 1 and 2) + `union` (the line); 1c `opposite` (pick, the plan's card 1) + `union` (a line: 1b's value recalled, the bare value is enough) + `neither` (the line, the plan's card 2 «On retire de card(E)»); 2b `definition` (new pick: n! = 1 × 2 × … × n) + `expand` (pick, the plan's card 1) + `simplify` (the line, the plan's card 2); 3a «C(9, 3) et C(9, 4)» split into `left` and `right` (one value each, so each card closes on its own line) + `pascal`; 3b `keep`, `rule` (picks, the plan's cards) + `symmetric` (the line); 4d `recall` (new pick: «4c avec n = 5») + `power` + `terms`; 5a `by_size`, `sum` (picks, the plan's cards) + `parts` (the line); 5b `exactly` + `fewer` (new line: the empty part and the 6 singletons, `1 + 6 = 7`) + `at_least`. 2a has four line cards: the check `3! × C(7,3) = 210` is a card of its own.
3. **«210 for C(7, 3)» is a named slip after all.** The plan expected the guard to drop it. The guard as built (Exercise 2, its Decisions 4) drops a slip only when it is right on ITS OWN card. With the check on its own card, 210 is right on `arrangement` and `check`, not on `combination`: there `A(7,3) = 210`, `7 × 6 × 5 = 210` and a bare `210` are named `drop_division` (confirmed), and the same lines on `arrangement` / `check` are credited. The plan's authored card is not needed for the board to name it; the content may still keep it as a pick option.
4. **His lines carry no name in front.** The board reads numbers and the counting keys, not `card(M4) =` or `S =`: the plan's lines are written `60 ÷ 4 = 15`, `15 + 10 − 5 = 20`, `3^5 = 243` (card(M₄) and S stay in the texts and the paper skeleton).
5. **A formula in n can end only on a simplified side** (additive field `finalWithout` of `ExprSpec`, `src/method/exprLine.ts`). Before, any right formula in n ended the step, so writing the question back, `(n+2)!/n!`, would have finished 2b. 2b sets `["!", "/"]`, 2c's formula `["C", "A", "!"]`; the existing formula-in-n steps (bac2022c-ex2 3.a) set nothing and behave as before (test in `exprLine.test.ts`).
6. **The counting keys in a line with x** (4a, additive): `C(4,1)x^3 × 2` is read (C(a,b), A(a,b) and n! become their whole numbers before the parser runs, only on a side that holds them; such a side read nothing before).
7. **Three engine calls**, not one: `intSetCount` (planned); **`binomialCoef`** {n, a, b, k}, the coefficient of x^k in (a·x + b)^n, because 4b's −160 is signed and `countExpr` refuses negative counts by design; **`chooseSolve`** {k, value}, the n with C(n, k) = value, because 2c's answer «n = 10» must be a `\val` and no call gave it. Typed steps: `intSetCount` and `chooseSolve` take the integer keys, `binomialCoef` the signed ones (`keypadFor`, `src/content/loader.ts`).
8. **Two traps** (the right value by a road the question forbids): on 3a `pascal`, C(10, 4) computed directly (`C(10,4) = 210`, `10 × 9 × 8 × 7 ÷ 24 = 210`) is `pascal_not_used`; on 4d `terms`, `3^5` (or `(1+2)^5`) again is `terms_not_computed`. A line that also holds the asked road (`C(10,4) = C(9,3) + C(9,4) = 84 + 126 = 210`) is credited.
9. **Slips beyond the plan's table** (each computed from its expression; new ids have an English library entry): 1a `lcm_as_product` (60 ÷ 24: the classic slip the card «multiple de 12» answers); 2a `order_ignored` (C(7, 3) on the A card) and the urn slips of C(7, 3); 2b three (the plan had no row); 2c the other neighbour 55, and `drop_division` / `n_times_k` on the formula; 3a the other wrong p (C(9,2) + C(9,3) = 120) and the urn slips of C(9, 3), C(9, 4); 4a three wrong expansions; 4b the signed twins −20 and −40 of 20 and 40; 5b `exactly_instead_of_at_least` (15 on «at least») and the empty part forgotten on `fewer` (6).
10. **4c has no line and no node.** `binomial_identity` with `ask: "proof"` builds an empty graph with three pick cards. Its `vars` let the picks be `count_claim` cards checked by the engine on n = 5: `b` = 243 (the sum computed term by term), `n` = 5. Engine finding: a card «a = 2, b = 1» predicts (2 + 1)^5 = 243 too (the same sum read backwards, C(n, k) = C(n, n − k)), so the loader refuses it as a false `count_claim` card; use «a = 1, b = 1» (32) and «a = 2, b = 2» (1024) as false cards, or the `pick` evaluator. **To check in the play test**: no exercise has a method block without a lines frame yet; the play test must play 4c to its end. 4c can have no similar question (a similar question is judged by lines).
11. **A known wrong line with a letter is named when it starts his line** (or follows his last accepted line): `n+2` alone is `factorial_one_factor`; `(n+2)!/n! = n+2` in one line is a «≠» between his own two sides (the existing behaviour of every line with a letter, kept).

## Templates (for stage 1)

Built 2026-11-21 (engine side): `src/method/templatesCountFormulas.ts`, engine calls in `src/engine/calls.ts` (`intSetCount` over `src/engine/intSets.ts`, `binomialCoef`, `chooseSolve` over `chooseInverse` in `src/engine/combinatorics.ts`). Every row below is checked by `src/method/templatesCountFormulas.test.ts` on the board's own reading (`evaluateLine`): the node values, the engine call of each line card computed again, each line credited (closing its card), each slip and trap named, the coincidences; the calls by `src/engine/calls.denombrementEx1.test.ts` against references written apart (a filter over 1 … 60, the floor formulas, the expansion multiplied out, the table n(n − 1)/2).

### The exercise JSON (what the content step writes once)

- **No experiment.** Every template reads its arguments (the statement's numbers); the exercise needs no `experiment` and no `experiments`.
- **`values`** (each `\val` from the engine; `M4` stands for `{"id":"multiple_of","args":{"d":4}}`, `M6` for `{"id":"multiple_of","args":{"d":6}}`, written out in the JSON):
  `nM4` `{"fn":"intSetCount","args":{"n":60,"set":M4}}` 15 · `nM6` `{"fn":"intSetCount","args":{"n":60,"set":M6}}` 10 · `nM12` `{"fn":"intSetCount","args":{"n":60,"set":{"id":"and","args":{"sets":[M4,M6]}}}}` 5 · `nUnion` `{"fn":"intSetCount","args":{"n":60,"set":{"id":"or","args":{"sets":[M4,M6]}}}}` 20 · `nNeither` `{"fn":"intSetCount","args":{"n":60,"set":{"id":"not","args":{"set":{"id":"or","args":{"sets":[M4,M6]}}}}}}` 40 · `f6` `{"fn":"countExpr","args":{"expr":"6!"}}` 720 · `a73` `{"fn":"countExpr","args":{"expr":"A(7,3)"}}` 210 · `c73` `{"fn":"choose","args":{"n":7,"k":3}}` 35 · `check73` `{"fn":"countExpr","args":{"expr":"3!*C(7,3)"}}` 210 · `nSol` `{"fn":"chooseSolve","args":{"k":2,"value":45}}` 10 · `c102` `{"fn":"choose","args":{"n":10,"k":2}}` 45 · the table of 2c, `{"fn":"choose","args":{"n":N,"k":2}}` for N = 2 … 12 (1 3 6 10 15 21 28 36 45 55 66) · `c93` `{"fn":"choose","args":{"n":9,"k":3}}` 84 · `c94` `{"fn":"choose","args":{"n":9,"k":4}}` 126 · `c104` `{"fn":"countExpr","args":{"expr":"C(9,3)+C(9,4)"}}` 210 · `c106` `{"fn":"choose","args":{"n":10,"k":6}}` 210 · the coefficients of (x + 2)⁴, `{"fn":"binomialCoef","args":{"n":4,"a":1,"b":2,"k":K}}` for K = 4, 3, 2, 1, 0 (1, 8, 24, 32, 16) · `coefX3` `{"fn":"binomialCoef","args":{"n":6,"a":2,"b":-1,"k":3}}` −160 · `s5` `{"fn":"countExpr","args":{"expr":"3^5"}}` 243 · `s5terms` `{"fn":"countExpr","args":{"expr":"C(5,0)+2*C(5,1)+4*C(5,2)+8*C(5,3)+16*C(5,4)+32*C(5,5)"}}` 243 · `nParts` `{"fn":"countExpr","args":{"expr":"2^6"}}` 64 · `nParts2` `{"fn":"choose","args":{"n":6,"k":2}}` 15 · `nFewer` `{"fn":"countExpr","args":{"expr":"C(6,0)+C(6,1)"}}` 7 · `nAtLeast2` `{"fn":"countExpr","args":{"expr":"2^6-C(6,0)-C(6,1)"}}` 57.
- **How each card is worked** (as Exercise 2). A **line** card has a lines frame (it is in `builtFrames`). A **pick** card has no node: it is NOT in `builtFrames` and is worked by a pick of the same id placed after itself; a picture goes as an extra after it.
- **Lines.** Number lines: `×`, `−`, `÷`, brackets, `C(a,b)`, `A(a,b)`, `n!` and `^` (every graph here sets `powers` and `countingKeys`). A line with only the value is credited only where it says «bare»; a «proof» node (4d) asks for the calculation when the value is alone. Lines with a letter: **2b** `simplify` and **2c** `formula` are formulas in n, compared exactly at n = 2 … 12 (`substituteSymbols` + the counting notation); **4a** `expand` is in x, compared by `checkEquivalence` (36 points). Each side of such a line must equal the side before it, his first side the question (or his last accepted line).
- **Names.** Every node id below needs a name in `graph.names` (the exercise's words, Exercise 2's play test checks it). Fallback counting words exist for each id (`method.countNode.<id>`, fr and ar-TN; the term nodes of 4d share `countNode.term`) and English meanings for the AI tutor (`COUNT_NODE_MEANING`).
- **Slip texts.** New ids are entries of `src/content/methodMutations.count.misconceptions.json` with an English description only: **the content step adds their derja `feedback` and `feedbackConfirmed`** (`reviewed: false`): `lcm_as_product`, `intersection_not_removed`, `common_removed_twice`, `factorial_as_sum`, `extra_factor`, `factorial_quotient_as_difference`, `factorial_cancelled`, `factorial_one_factor`, `table_neighbour`, `pascal_wrong_p`, `pascal_not_used`, `binomial_powers_forgotten`, `binomial_coefficients_forgotten`, `power_of_sum_as_sum`, `sign_forgotten`, `inner_coefficient_forgotten`, `inner_power_forgotten`, `b_taken_as_one`, `terms_not_computed`, `empty_part_forgotten`, `removed_wrong_parts`. Existing ids reused (their texts speak of urns, members or votes; give them this exercise's words in its own misconceptions file, as Exercise 2 did): `forgot_to_subtract`, `exactly_instead_of_at_least`, `order_ignored`, `base_exponent_swapped`, `adds_stages`, `drop_division`, `divide_by_k_not_k_factorial`, `one_factor_divided`, `bracket_left_to_right`, `start_number_off`, `n_times_k`.
- **`count_claim` picks.** A pick card may be a `count_claim` (the engine shows his prediction against the real number and the loader checks the authored truth). The named values of each graph: `set_union` `t` = card(E) = 60, `u` = card(M₄) = 15, `v` = card(M₆) = 10, `w` = card(M₄ ∩ M₆) = 5, `b` = the asked count (1a: 5, 1b: 20, 1c: 40); `choose_solve` `b` = 45; `pascal_step`, `choose_symmetry` `b` = 210; `binomial_coefficient` `b` = −160; `binomial_identity` `b` = 243, `n` = 5; `parts_count` `t` = 64, `b` = the asked count (5a: 64, 5b: 57); `count_formula` `n` = 7, `k` = 3. Examples: 1b «card(A ∪ B) = card(A) + card(B) − card(A ∩ B)» `predicts: "u+v-w"` (true), «card(A) + card(B)» `"u+v"` (false); 1c «le contraire de la réunion» `"t-(u+v-w)"` (true), «on retire M₄ et M₆» `"t-u-v"` (false); 2c table «n = 10» `"10*9/2"` (true), «n = 9» `"9*8/2"` (false); 4c «a = 1, b = 2» `"(1+2)^5"` (true), «a = 1, b = 1» `"(1+1)^5"` (false; not «a = 2, b = 1», Decisions 10).
- **Similar questions** (`similar`, two per question) take the same template with other numbers, within: `set_union` n ≤ 10000, d1 ≠ d2, both ≥ 2; `count_formula` fact 2 … 12, 2 ≤ p < n ≤ 20; `count_simplify` shift 1 … 4; `choose_solve` k 1 … 6 and a value some C(n, k) takes; `pascal_step` and `choose_symmetry` 1 ≤ p < n ≤ 30; `binomial_expand` a, b ≠ 0, n ≤ 8; `binomial_coefficient` n ≤ 12, 0 ≤ k ≤ n; `binomial_identity` n ≤ 12, b ≤ 9; `parts_count` n ≤ 20, 1 ≤ size ≤ n. Outside, the graph refuses to build (the loader says why).

### dn1q1a — les trois cardinaux

- `set_union`, args `{"ask":"cards","n":60,"d1":4,"d2":6}`.
- Cards: `mult_a` (line) · `mult_b` (line) · `mult_both` (line).
- Nodes (main, each on its card): `mult_a` 15, `mult_b` 10, `mult_both` 5. All three bare: a value alone is credited.
- Forms: `mult_a` `60/4` · `mult_b` `60/6` · `mult_both` `60/12`. Lines: `60 ÷ 4 = 15`, `60 ÷ 6 = 10`, `60 ÷ 12 = 5` (or `15`, `10`, `5`).
- Slips: on `mult_both`: `lcm_as_product` 5/2 (`60 ÷ 24`, `60 ÷ (4 × 6)`) and 2 (the multiples of 24 counted).
- Engine calls: `intSetCount` on M₄, M₆, M₄ ∩ M₆.

### dn1q1b — la réunion

- `set_union`, args `{"ask":"union","n":60,"d1":4,"d2":6}`.
- Cards: `formula` (pick: «card(A ∪ B) = card(A) + card(B) − card(A ∩ B)») · `twice` (pick: «les multiples de 12 sont comptés deux fois») · `union` (line).
- Nodes: `union` 20 (main, result, not bare); supports on `union`: `mult_a` 15, `mult_b` 10, `mult_both` 5 (1a's counts written again: a step, bare allowed).
- Forms: `union` `15+10-5`, `60/4+60/6-60/12`. Line: `15 + 10 − 5 = 20`.
- Slips: on `union`: `intersection_not_removed` 25 (`15 + 10`, `60 ÷ 4 + 60 ÷ 6`, *plan*).
- Engine call: `intSetCount` on M₄ ∪ M₆.

### dn1q1c — ni l'un ni l'autre

- `set_union`, args `{"ask":"neither","n":60,"d1":4,"d2":6}`.
- Cards: `opposite` (pick: «"ni … ni" : le contraire de la réunion») · `union` (line: card(M₄ ∪ M₆), 1b's value) · `neither` (line: «on retire de card(E)»); `neither` needs `union`.
- Nodes: `union` 20 (main, bare allowed), `neither` 40 (main, result, not bare).
- Forms: `union` `15+10-5`, `60/4+60/6-60/12` · `neither` `60-20`, `60-(15+10-5)`, `60-15-10+5`. Lines: `20` or `15 + 10 − 5 = 20`, then `60 − 20 = 40`.
- Slips: on `neither`: `common_removed_twice` 35 (`60 − 15 − 10`, `60 − (15 + 10)`, *plan*), `forgot_to_subtract` 20 (the union, *plan*; right on `union`, named on `neither`, also when written `15 + 10 − 5 = 20` there); on `union`: `intersection_not_removed` 25.
- Engine calls: `intSetCount` on M₄ ∪ M₆, and on its complement.

### dn1q2a — 6!, A(7, 3), C(7, 3)

- `count_formula`, args `{"fact":6,"n":7,"p":3}`.
- Cards (lines): `factorial` · `arrangement` · `combination` · `check`; `check` needs `combination` (and `arrangement`, for the comparison).
- Nodes (main, one per card): `factorial` 720, `arrangement` 210, `combination` 35, `check` 210 (result).
- Forms: `factorial` `6*5*4*3*2*1` (`6!` reads as it) · `arrangement` `7*6*5` (`A(7,3)` reads as it) · `combination` `7*6*5/(3*2*1)`, `7*6*5/(3*2)`, `210/(3*2*1)`, `210/6`, `7*6*5/6` (`C(7,3)` and `A(7,3) ÷ 3!` read as the first) · `check` `3*2*1*7*6*5/(3*2*1)` (= `3! × C(7,3)`), `6*35`, `3*2*1*35`. Lines: `6! = 720`, `A(7,3) = 7 × 6 × 5 = 210`, `C(7,3) = 210 ÷ 6 = 35`, `3! × C(7,3) = 6 × 35 = 210`.
- Slips: on `factorial`: `factorial_as_sum` 21 (`1 + 2 + … + 6`, *plan*); on `arrangement`: `extra_factor` 840 (`7 × 6 × 5 × 4`, *plan*), `order_ignored` 35 (`C(7,3)`); on `combination`: `drop_division` 210 (`A(7,3)`, `7 × 6 × 5`, `210`, *plan*, Decisions 3), `divide_by_k_not_k_factorial` 70, `one_factor_divided` 105, `bracket_left_to_right` 140, `start_number_off` 120 / 56 / 20 / 50 / 40 / 30, `n_times_k` 21.
- Engine calls: `countExpr` `6!`, `countExpr` `A(7,3)`, `choose` 7, 3, `countExpr` `3!*C(7,3)`.

### dn1q2b — simplifier (n + 2)!/n!

- `count_simplify`, args `{"shift":2}`.
- Cards: `definition` (pick: n! = 1 × 2 × … × n) · `expand` (pick: «(n + 2)! = (n + 2)(n + 1) × n!») · `simplify` (line).
- Node: `simplify` (main, result), **a formula in n**: from `(n+2)!/n!`; a side with no `!` and no `/` ends the step (`finalWithout`). Accepted: any chain of equal sides, `(n+2)!/n! = (n+2)(n+1)n!/n! = (n+1)(n+2)`, `n^2 + 3n + 2`; `(n+2)!/n!` alone or `(n+2)(n+1)n!/n!` is a step (support), the next line starts from his last side.
- Slips (known wrong lines, compared at n = 2 … 12): `factorial_quotient_as_difference` (`2`, i.e. (n + 2 − n)!), `factorial_cancelled` (`(n+2)/n`), `factorial_one_factor` (`n+2`). No plan row; Decisions 11 says when they are named.
- No engine call (no value).

### dn1q2c — C(n, 2) = 45

- `choose_solve`, args `{"k":2,"value":45}` (the engine finds n = 10, the only one).
- Cards: `formula` (line: «C(n, 2) = n(n − 1)/2») · `table` (pick: n read in the table of C(n, 2), n = 2 … 12; a `count_claim` pick, `b` = 45) · `check` (line: «on vérifie : C(10, 2) = 45»).
- Nodes: `formula` (main), **a formula in n**: from `C(n,2)`; a side without `C`, `A` or `!` ends it (`C(n,2) = n(n-1)/2`; `C(n,2)` alone and `n!/(2!(n-2)!)` are steps) · `check` 45 (main, result, not bare).
- Forms: `check` `10*9/(2*1)`, `10*9/(2)`, `90/(2*1)`, `90/2`, `10*9/2`. Line: `C(10,2) = 10 × 9 ÷ 2 = 45`.
- Slips: on `check`: `table_neighbour` 36 (`C(9,2)`, *plan*) and 55 (`C(11,2)`), `drop_division` 90, `start_number_off` 66 / 54 / 99/2 / 81/2, `n_times_k` 20; on `formula` (lines in n): `drop_division` (`n(n-1)`), `n_times_k` (`n×2`).
- Engine call: `choose` 10, 2 on `check`. The answer «n = 10» is `\val{nSol}` (`chooseSolve`).

### dn1q3a — Pascal

- `pascal_step`, args `{"n":10,"p":4}`.
- Cards (lines): `left` · `right` · `pascal`; `pascal` needs `left` and `right`.
- Nodes (main): `left` 84, `right` 126, `pascal` 210 (result).
- Forms: `left` `9*8*7/(3*2*1)`, `9*8*7/(3*2)`, `504/(3*2*1)`, `504/6`, `9*8*7/6` · `right` `9*8*7*6/(4*3*2*1)`, `9*8*7*6/(4*3*2)`, `3024/(4*3*2*1)`, `3024/24`, `9*8*7*6/24` · `pascal` `84+126`, `9*8*7/(3*2*1)+9*8*7*6/(4*3*2*1)` (`C(9,3) + C(9,4)` reads as it). Lines: `C(9,3) = 84`, `C(9,4) = 126`, `C(10,4) = C(9,3) + C(9,4) = 84 + 126 = 210`.
- Slips: on `pascal`: `pascal_wrong_p` 252 (`C(9,4) + C(9,5)`, `126 + 126`, *plan*) and 120 (`C(9,2) + C(9,3)`); trap on `pascal`: `pascal_not_used` (C(10, 4) computed directly, 210, Decisions 8); on `left`: `drop_division` 504, `divide_by_k_not_k_factorial` 168, `one_factor_divided` 252, `bracket_left_to_right` 336, `start_number_off` 220 / 120 / 56 / 112 / 280/3 / 224/3, `n_times_k` 27; on `right`: `drop_division` 3024, `divide_by_k_not_k_factorial` 756, `one_factor_divided` 1512 / 1008, `bracket_left_to_right` 4536, `start_number_off` 715 / 210 / 70 / 182 / 140 / 112, `n_times_k` 36.
- Engine calls: `choose` 9, 3; `choose` 9, 4; `countExpr` `C(9,3)+C(9,4)`.

### dn1q3b — C(10, 6) sans calcul

- `choose_symmetry`, args `{"n":10,"p":6}`.
- Cards: `keep` (pick: «garder 6 éléments = en laisser 4») · `rule` (pick: «C(n, p) = C(n, n − p)») · `symmetric` (line).
- Node: `symmetric` 210 (main, result, not bare).
- Forms: the quotients of C(10, 4) (`10*9*8*7/(4*3*2*1)`, `10*9*8*7/(4*3*2)`, `5040/(4*3*2*1)`, `5040/24`, `10*9*8*7/24`) and of C(10, 6) (`10*9*8*7*6*5/(6*5*4*3*2*1)`, …, `10*9*8*7*6*5/720`). Lines: `C(10,6) = C(10,4) = 210` (also `C(10,6) = 210`).
- Slips: none (the plan has none).
- Engine call: `choose` 10, 6.

### dn1q4a — (x + 2)⁴

- `binomial_expand`, args `{"a":1,"b":2,"n":4}` ((a·x + b)ⁿ).
- Cards: `formula` (pick: «a = x, b = 2, n = 4») · `row` (pick, or SlotsPattern `build_pascal`: «ligne 4 : 1, 4, 6, 4, 1») · `expand` (line).
- Node: `expand` (main, result), **a line in x**: from `(x+2)^4`, each side equivalent to the one before (`checkEquivalence`); it ends on the expanded form `x^4+8x^3+24x^2+32x+16`, its terms in any order (`16+32x+24x^2+8x^3+x^4` too). The terms written with their coefficient and powers (`x^4 + 4x^3×2 + 6x^2×4 + 4x×8 + 16`) are a step; `C(4,1)x^3 × 2` is read (Decisions 6).
- Slips (known wrong lines, by equivalence): `binomial_powers_forgotten` (`x^4+4x^3+6x^2+4x+16`, the plan's, and `x^4+4x^3+6x^2+4x+1`), `binomial_coefficients_forgotten` (`x^4+2x^3+4x^2+8x+16`), `power_of_sum_as_sum` (`x^4+16`).
- No engine call (no value); the coefficients for the texts: `binomialCoef` (values above).

### dn1q4b — coefficient de x³ dans (2x − 1)⁶

- `binomial_coefficient`, args `{"a":2,"b":-1,"n":6,"k":3}` (k = the power of x).
- Cards: `ab` (pick: «a = 2x, b = −1») · `term` (pick: «le terme en x³ : C(6, 3) a³ b³») · `coef` (line: «attention au signe»).
- Node: `coef` −160 (main, result, not bare).
- Forms: every product of one writing of C(6, 3) (`6*5*4/(3*2*1)`, `20`), of 2³ (`2^3`, `8`) and of (−1)³ (`(-1)^3`, `(-1)`), and `20*(-8)`. Lines: `C(6,3) × 2^3 × (−1)^3 = −160`, `20 × 8 × (−1) = −160`.
- Slips: on `coef`: `sign_forgotten` 160 (`C(6,3) × 2^3`, *plan*), `inner_coefficient_forgotten` 20 (`C(6,3)`, *plan*) and −20 (`C(6,3) × (−1)^3`), `inner_power_forgotten` 40 (`C(6,3) × 2`, *plan*) and −40 (`C(6,3) × 2 × (−1)^3`).
- Engine call: `binomialCoef` {n: 6, a: 2, b: −1, k: 3}.

### dn1q4c — Σ 2ᵏ C(n, k) = 3ⁿ

- `binomial_identity`, args `{"ask":"proof","b":2}` (optional `checkN`, 5 by default).
- Cards (picks, none in `builtFrames`): `recognise` («on reconnaît la formule du binôme») · `ab` («avec a = 1 et b = 2»; a `count_claim` pick on n = 5, Decisions 10) · `ones` («1ᵏ = 1, donc la somme vaut (1 + 2)ⁿ = 3ⁿ»).
- Nodes: none. Named values: `b` = 243, `n` = 5. No slips, no engine call, no similar question.

### dn1q4d — S pour n = 5

- `binomial_identity`, args `{"ask":"value","b":2,"n":5}`.
- Cards: `recall` (pick: «4c avec n = 5») · `power` (line) · `terms` (line: «vérifier en calculant chaque terme»).
- Nodes: `power` 243 (main, result, **proof**: the value alone asks for the calculation) · `terms` 243 (main, result, **proof**) · supports on `terms`: `term0` 1, `term1` 10, `term2` 40, `term3` 80, `term4` 80, `term5` 32 (each term on its own line, bare allowed; name key `countNode.term`).
- Forms: `power` `3^5`, `3*3*3*3*3`, `(1+2)^5` · `terms` `1+10+40+80+80+32`, `1+2*5+4*10+8*10+16*5+32*1` (any writing with the same terms counts: `C(5,0) + 2C(5,1) + … + 32C(5,5)`) · `term1` `2*5`, `term2` `4*10`, `term3` `8*10`, `term4` `16*5`, `term5` `32*1`. Lines: `3^5 = 243` (or `(1+2)^5 = 3^5 = 243`), then `1 + 10 + 40 + 80 + 80 + 32 = 243`.
- Slips: on `power`: `b_taken_as_one` 32 (`2^5`, `(1+1)^5`, *plan*); trap on `terms`: `terms_not_computed` (`3^5` again, Decisions 8).
- Engine calls: `countExpr` `3^5`; `countExpr` `C(5,0)+2*C(5,1)+4*C(5,2)+8*C(5,3)+16*C(5,4)+32*C(5,5)`.

### dn1q5a — parties de F

- `parts_count`, args `{"ask":"all","n":6}`.
- Cards: `by_size` (pick: «parties à 0, 1, …, 6 éléments») · `sum` (pick: «somme des C(6, k) = (1 + 1)⁶») · `parts` (line).
- Node: `parts` 64 (main, result, not bare).
- Forms: `2^6`, `2*2*2*2*2*2`, `(1+1)^6`, `1+6+15+20+15+6+1`. Lines: `2^6 = 64`, `(1+1)^6 = 2^6 = 64`.
- Slips: on `parts`: `base_exponent_swapped` 36 (`6^2`, `6 × 6`, *plan*), `adds_stages` 12 (`2 × 6`, `2 + 2 + … + 2`, *plan*).
- Engine call: `countExpr` `2^6`.

### dn1q5b — 2 éléments, au moins 2

- `parts_count`, args `{"ask":"size","n":6,"size":2}`.
- Cards (lines): `exactly` («parties à 2 éléments : C(6, 2)») · `fewer` (the empty part and the 6 singletons) · `at_least` («au moins 2 : on retire …»); `at_least` needs `fewer`.
- Nodes: `exactly` 15 (main), `fewer` 7 (main), `at_least` 57 (main, result); support on `at_least`: `parts` 64 (5a's value written again, bare allowed).
- Forms: `exactly` `6*5/(2*1)`, `6*5/(2)`, `30/(2*1)`, `30/2`, `6*5/2` · `fewer` `1+6` (`C(6,0) + C(6,1)` reads as it) · `parts` as 5a · `at_least` `64-1-6`, `64-7`, `64-(1+6)`, `2^6-1-6`, `2^6-7`, `15+20+15+6+1`. Lines: `C(6,2) = 15`, `1 + 6 = 7`, `64 − 1 − 6 = 57`.
- Slips: on `at_least`: `empty_part_forgotten` 58 (`64 − 6`, `2^6 − 6`, *plan*), `removed_wrong_parts` 49 (`64 − 15`, *plan*), `exactly_instead_of_at_least` 15 (`C(6,2)`; right on `exactly`, named here); on `fewer`: `empty_part_forgotten` 6; on `exactly`: `drop_division` 30, `start_number_off` 28 / 21 / 10 / 20 / 35/2 / 25/2, `n_times_k` 12.
- Engine calls: `choose` 6, 2; `countExpr` `C(6,0)+C(6,1)`; `countExpr` `2^6-C(6,0)-C(6,1)`.

## Content (stages 1 to 4, 2026-11-21)

Written from «Templates (for stage 1)», everything `reviewed: false`. `npm run check:exercise -- 3s-se-denombrement-ex1` says «Ready»; `npm run check` is green.

- **Files.** `src/content/exercises/3s-se-denombrement-ex1.json` (14 questions, the paper in 5 parts, 44 engine values, the warm-up), its `.misconceptions.json` (the 11 reused slips in this exercise's words), `src/content/trips.3s-se-denombrement-ex1.json`, `src/content/help/3s-se-denombrement-ex1.json` (43 ladders, 20 glossary entries) and its test, the play test `src/hybrid/conductor/3s-se-denombrement-ex1.play.test.ts`, `TUTOR_NOTES['3s-se-denombrement-ex1']` in `src/ai/packs/notes.ts`, the derja `feedback` / `feedbackConfirmed` of the 21 new slips in `src/content/methodMutations.count.misconceptions.json` (no digit, as the shared-library test asks). Registered in the catalog, the trips and help registries and the chapter `3s-se.denombrement`, listed before Exercise 2 there (Exercice 1, then 2).
- **Cards and picks.** As «Templates». Every pick uses the plain `pick` evaluator, not `count_claim`: a `count_claim` card shows the engine's real count after his pick, which on 1.b, 1.c and 2.c is the value he writes on the next line (1.b would show 20 before his union line). 4.c keeps the false cards «a = 1, b = 1» and «a = 2, b = 2» (Decisions 10). 2.c's table pick: four cards, n = 9, 10, 11 with their C(n, 2) from the engine, and «n = 45» (the value read as n).
- **4.c, a method block with no lines frame** (`builtFrames: []`, no node, no similar question, no finding): the board plays its three picks, then the recipe, and the question ends (`done`). Nothing was needed in the conductor. «ما نعرفش» gives the three levels on its picks.
- **Pictures on the route.** 2.a a twin after the arrangement line (CompareTwo: ChoiceProduct 2 ordered places among 4 beside GroupBoxes of pairs, as Exercise 2's 2.a); 4.a SlotsPattern `build_pascal` on 4 slots after the row pick; 5.b SlotsPattern (6 slots, 2 marked, guided) after the line «exactly». No EventAreaModel on question 1: its slice counts (10, 5, 5, 40) are component props, numbers typed by hand, not engine values.
- **« parties » on the board.** The method-word scan (`src/method/words.ts`) refuses «partie(s)» in every text a method block shows (it hands out «count favourable»). The statement, the paper, the skeleton, the trips and the glossary keep «parties»; the cards, prompts and recipes say «sous-ensembles», and the glossary entry «parties» explains it. *Owner:* keep this, or allow «parties» in the scan for this chapter? Default: keep.
- **Similar questions** (engine values): 1.a multiples of 4 and 10 in 1…100 (25, 10, 5), of 3 and 5 in 1…90 (30, 18, 6) · 1.b the same sets (30, 42) · 1.c 1…100 with 4 and 10 (70), 1…84 with 4 and 6 (56) · 2.a 5!, A(8,3), C(8,3) · 7!, A(9,2), C(9,2) · 2.b (n + 3)!/n!, (n + 1)!/n! · 2.c C(n,2) = 28, C(n,3) = 35 · 3.a C(8,3) from C(7,2), C(7,3) · C(12,5) from C(11,4), C(11,5) · 3.b C(12,10), C(11,8) (C(20,18) is refused by the template: its long forms do not pass the symmetry check) · 4.a (x + 3)³, (x − 2)³ · 4.b x² in (3x − 1)⁵ (−90), x⁴ in (x + 2)⁶ (60) · 4.d b = 2, n = 4 (81), b = 3, n = 4 (256) · 5.a 5 and 8 elements · 5.b 5 elements size 2, 7 elements size 3.
- **The help test** (`src/content/help/3s-se-denombrement-ex1.test.ts`, Exercise 2's copied): a step written with a letter (2.b, 2.c formula, 4.a) has no value to guard; its line to fill must still finish the step on the board.
- **Fixed (2026-11-22):** on 3.a's trap (`C(10,4) = 210` on the Pascal card) the board answered `slip_first`, but the session's line record kept the value match (`credit`), so the AI digest and «Mes erreurs» would have seen a credit. Now, when the board names a slip on a line the recorder took as right, the record takes the board's slip (`src/hybrid/conductor/conductor.ts`, beside the same rule for lines with a letter). The play test checks the record too.
- **Derja for the teacher** (all of it is unreviewed; these are the ones I am least sure of): «الكتيبة» for a written formula (2.b, warm-up); «نفسخو الرمز» (2.b recipe); «لوّج» / «نلوّجو على» for «chercher»; «مزيودين» for «added together»; «يتنحّى» for «se simplifie»; «ثمنطاش», «ثلطاش», «أربعطاش», «خمسطاش» (number words in examples); the shared slip texts of `factorial_quotient_as_difference`, `factorial_cancelled`, `removed_wrong_parts`.

## After the merge (keypad D97 + Exercise 2)

1. **End card when written alone** (owner, 2026-11-21: «Card A»). As soon as the last line step of the solo sheet is credited, the keypad and «Bloqué ?» go away and a card shows: «✓ Question terminée», the tutor's sentence «كمّلت السؤال وحدك. برافو!», the primary button «Question suivante →» (as the step-by-step end card), and two optional buttons «Fiche méthode» and «Question semblable» (the recipe and the similar question that writing alone skips today). For every exercise, not only this one. It lives in the solo sheet, which the keypad work changed, so it is built after the merge.
2. The keys this exercise needs (`n` with `!`; see `### Keys after the merge` if the engine work adds more).
3. The simulator pass of this exercise (stage 5).

### Keys after the merge

What the lines of «Templates (for stage 1)» need, by step, on the old keypad (`src/lesson/worksheet/Worksheet.tsx`, read only) and for the new one (D97). A step written with a letter gets the letter's row; every other line step of these questions gets the full counting row (`countingKeys`: `!`, C, A, power), plus the digits, `×`, `÷`, `+`, `−`, brackets.

1. **2b `simplify` (needed):** `n` **and** `!` on the same keypad. The `n` row has `n`, the power and C, no `!`: `(n+2)!/n!` cannot be typed today. The engine reads it (and `n!`, `(n+2)(n+1)n!/n!`).
2. **4a `expand` (optional):** C on the `x` row. Without it the expansion is typed with numbers (`x^4 + 4x^3×2 + 6x^2×4 + …`), which the engine reads; with it the student can write `C(4,1)x^3 × 2` as on paper (the engine reads it now, Decisions 6).
3. Nothing new for the other steps: 1a–1c (digits, `÷`, `−`), 2a and 3a–3b (`!`, C, A), 2c `formula` (the `n` row has C and `÷`: `C(n,2) = n(n-1)/2`), 4b (`−`, brackets and the power: `C(6,3) × 2^3 × (−1)^3 = −160`, a negative number), 4d and 5a–5b (the power).
