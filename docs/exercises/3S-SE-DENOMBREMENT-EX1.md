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

1. **Engine call `countExpr`** (small, shared with Exercise 2).
2. **Engine call `intSetCount`** (small): the cardinal of a set of integers 1…n built from «multiple of d», ∩, ∪ and complement.
3. **Line templates** (the main work): `set_union` (inclusion–exclusion and complement), `count_formula` (n!, A, C lines and the A = p!·C check), `count_simplify` (factorial expressions in n, checked by sampling n), `pascal_step`, `binomial_expand` (checked by `checkEquivalence` in x), `binomial_coefficient`, `binomial_identity` (card steps), `parts_count`. Each knows the slips in the table above.
4. **Nothing new on screen**: EventAreaModel, ChoiceProduct (2 stages), SlotsPattern (`build_pascal`) and the Worksheet are used as they are.

### The owner's answer

TODO (date, yes or changes).

## Decisions

## Open questions (each with a default)

1. **`intSetCount`** for question 1, or turn question 1 into a counting table the student fills? Default: the call (small), the student still writes the lines.
2. **Question 2c, C(n, 2) = 45.** The algebra route (n(n − 1) = 90, (n − 10)(n + 9) = 0) needs equation lines in the Worksheet, which do not exist yet (every year needs them: see `COMPONENTS_NEEDED.md`). Default: the table route now (find n in the computed table, then check C(10, 2) = 45); the algebra route when equation lines exist.
3. **Question 4c is a general proof.** The engine checks lines, not proofs for every n. Default: card steps (recognise the binomial formula, choose a = 1 and b = 2, see why the 1ᵏ vanish), then question 4d checks the n = 5 case by lines.
4. **Same visuals as the urn exercise** (twins, never more than 60 listed). Default: yes.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
