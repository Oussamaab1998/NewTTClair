# 3s-se-denombrement-ex2

- Chapter: `3s-se.denombrement` (Dénombrement, year 3s, sciences-experimentales)
- Subject: probability (the counting engine; no probability is asked)
- Source: our own exercise, `docs/exercises/3se/T2_CH08_DENOMBREMENT.md`, Exercice 2 (verified by `check_t2_ch08.py` and an independent re-solve)
- Model in the app: bac2022c-sc-ex2 (simultaneous draw, «exactly j», «at least one») for question 2; bac2022c-ex2 for the counting lines
- Stage: 4 done (`npm run check:exercise` «Ready», `npm run check` green); stage 5 (the simulator pass) not done
- Build order: first of the chapter (closest to what the engine already does). Exercise 1 is `3S-SE-DENOMBREMENT-EX1.md`.

## Stage 0: the plan

### The statement, in French

Un club de lecture compte 10 membres : 6 filles, dont Rim, et 4 garçons, dont Omar.

1. Le club élit un bureau formé d'un président, d'un secrétaire et d'un trésorier (trois membres différents).
   a) Combien de bureaux différents peut-on former ?
   b) Combien de bureaux ont une fille comme présidente et un garçon comme secrétaire ?
   c) Combien de bureaux comportent au moins un garçon ?
2. Pour organiser une sortie, on choisit un comité de 4 membres (sans fonctions).
   a) Combien de comités peut-on former ?
   b) Combien de comités comportent exactement 2 filles ?
   c) Combien de comités comportent au moins un garçon ?
   d) Rim et Omar refusent de faire partie du même comité. Combien de comités respectent cette condition ?
3. Chacun des 10 membres vote pour un seul des trois livres L1, L2, L3 proposés. On appelle résultat du vote la liste des 10 votes, dans l'ordre des membres.
   a) Combien y a-t-il de résultats possibles ?
   b) Combien de résultats où le livre L3 n'obtient aucune voix ?
   c) Combien de résultats où L1 obtient exactement 4 voix et L2 les 6 autres ?
   d) Combien de résultats où L1 obtient exactement 4 voix ?
4. Pour la photo du club, les 10 membres s'assoient sur 10 chaises alignées, numérotées de 1 à 10.
   a) Combien y a-t-il de dispositions possibles ?
   b) Combien de dispositions où les 6 filles sont assises côte à côte ?
   c) Combien de dispositions où les chaises 1 et 10 sont occupées par des garçons ?

### The questions, one line each

| id | asked | uses |
|---|---|---|
| dn2q1a | number of bureaux (ordered, 3 different roles) | — |
| dn2q1b | president a girl, secretary a boy | the stage idea of 1a |
| dn2q1c | at least one boy | the total of 1a (complement) |
| dn2q2a | number of comités (no roles) | contrast with 1a: order does not matter |
| dn2q2b | exactly 2 girls | 2a's idea, «choose girls AND boys» |
| dn2q2c | at least one boy | the total of 2a (complement) |
| dn2q2d | Rim and Omar not together | the total of 2a (complement of «both in») |
| dn2q3a | vote results (10-uplets of 3 books) | the product principle of 1a, options repeat |
| dn2q3b | L3 gets no vote | 3a with 2 options |
| dn2q3c | L1 exactly 4, L2 the other 6 | choosing the 4 members = 2a's C(10, 4) |
| dn2q3d | L1 exactly 4 | 3c times 2 choices for each of the 6 others |
| dn2q4a | seatings | arrangements of all 10 (permutation) |
| dn2q4b | the 6 girls side by side | 4a with a block |
| dn2q4c | boys on chairs 1 and 10 | constrained places first (as in 1b) |

### The numbers (computed with `src/engine`, 2026-11-20)

Experiments: the club as an urn of 10 balls, girls `value 1` (ids `rim`, `f2`…`f6`), boys `value 0` (ids `omar`, `g2`…`g4`). Bureau: `draw: "ordered", k: 3`. Comité: `draw: "simultaneous", k: 4`.

| value | engine call | result | status |
|---|---|---|---|
| bureaux | `outcomeCount` (bureau experiment) | 720 | exists |
| bureaux girl-president boy-secretary | `product {factors: [6, 4, 8]}` | 192 | exists (factors are the stage sizes, read from the urn) |
| bureaux of girls only | `count {event: not(any_value 0)}` (bureau) | 120 | exists |
| bureaux with at least one boy | `count {event: any_value 0}` (bureau) | 600 | exists |
| comités | `outcomeCount` (comité experiment) | 210 | exists |
| exactly 2 girls | `count {event: value_eq 2, valueFn: count_value 1}` (comité) | 90 | exists |
| no boy | `count {event: not(any_value 0)}` (comité) | 15 | exists |
| at least one boy | `count {event: any_value 0}` (comité) | 195 | exists |
| Rim and Omar together | `choose {n: 8, k: 2}` | 28 | exists; a `contains_ids` event would let the board recognise slips by listing comités (new, optional) |
| Rim and Omar not together | 210 − 28 | 182 | **new call** `countExpr {expr: "C(10,4) - C(8,2)"}` |
| control by cases | `choose` 8,4 / 8,3 / 8,3 | 70, 56, 56 (sum 182) | exists |
| vote results | `countExpr {expr: "3^10"}` | 59049 | **new call** (today only `product` with ten 3s) |
| L3 no vote | `countExpr {expr: "2^10"}` | 1024 | **new call** |
| L1 four, L2 six | `choose {n: 10, k: 4}` | 210 | exists |
| L1 exactly four | `countExpr {expr: "C(10,4)*2^6"}` | 13440 | **new call** |
| seatings | `countExpr {expr: "10!"}` | 3628800 | **new call** |
| girls side by side | `countExpr {expr: "5*6!*4!"}` | 86400 | **new call** |
| boys at both ends | `countExpr {expr: "4*3*8!"}` | 483840 | **new call** |

`countExpr` evaluates a counting expression with the parser the Worksheet already uses for C(a,b), A(a,b) and n! (`parseCountingAnswer` in `src/engine/expression/counting.ts`), so every number still comes from the engine (rule 1), with no factor typed by hand. The seven «new call» values above were evaluated with `parseCountingAnswer` today and match: the call is a thin wrapper. 3¹⁰ and 10! are too many outcomes to list (`MAX_ENUMERATION` = 20000): they are computed by formula only, never listed.

Known wrong values (the board names these slips). Computed with `src/engine/combinatorics.ts` (`choose`, `arrangements`, `factorial`) on 2026-11-20:

| question | wrong | expression | where it comes from |
|---|---|---|---|
| 1a | 1000 | 10³ | a member could hold two roles |
| 1a | 120 | C(10, 3) | order ignored. **Equals A(6, 3) = 120, a right value of 1c**: unusable as a 1a slip if the loader sees 1c's value as an earlier result (it does not: 1c comes after); keep, and recheck at stage 1 |
| 1b | 240 | 6 × 4 × 10 | treasurer chosen among all 10 |
| 1b | 24 | 6 × 4 | treasurer forgotten |
| 1c | 120 | A(6, 3) | the girls-only count, not subtracted |
| 1c | 24 | A(4, 3) | «only boys» instead of «at least one boy» |
| 2a | 5040 | A(10, 4) | roles where there are none |
| 2b | 21 | C(6, 2) + C(4, 2) | added instead of multiplied |
| 2b | 45 | C(10, 2) | two members chosen, without the colour split |
| 2c | 80 | C(4, 1) × C(6, 3) | «at least one» read as «exactly one» |
| 2c | 15 | C(6, 4) | the no-boy count, not subtracted |
| 2d | 28 | C(8, 2) | the complement, not subtracted |
| 2d | 140 | C(10, 4) − C(8, 4) | «at least one of the two» instead of «both» |
| 3a | 1000 | 10³ | books and members swapped |
| 3a | 30 | 3 × 10 | added the choices instead of multiplying |
| 3b | 100 | 10² | books and members swapped |
| 3c | 5040 | A(10, 4) | order of the 4 counted |
| 3d | 210 | C(10, 4) | 3c's answer: forgot the L2/L3 choice of the others |
| 3d | 420 | C(10, 4) × 2 | one choice of 2 for all 6 together |
| 4b | 17280 | 6! × 4! | forgot the 5 positions of the block |
| 4b | 3600 | 5 × 6! | forgot to place the boys |
| 4c | 60480 | 4 × 3 × 7! | one chair too few |
| 4c | 43545600 | 4 × 3 × 10! | the 2 boys counted again among all 10 |

### Each question's steps

Plan cards are written here in French; the board shows them in derja with the French math words kept (stage 1, `reviewed: false`). Lines are written with the counting keys (C, A, !, ^).

**dn2q1a — bureaux.** Board: ChoiceProduct on a small twin first (2 roles among 4 members: 4 × 3 = 12), predict-then-see; existing component.
- Cards: 1 « Un bureau : 3 rôles différents, l'ordre compte » · 2 « Président : 10 choix, puis secrétaire : 9, puis trésorier : 8 » · 3 « On multiplie : A(10, 3) ».
- Step 1 (card): «L'ordre compte-t-il ?» → arrangement / combinaison / 10³.
- Step 2 (line): `A(10,3) = 10 × 9 × 8 = 720`.

**dn2q1b — fille présidente, garçon secrétaire.** Board: ChoiceProduct, 3 stages (needs the ChoiceProduct change below).
- Cards: 1 « D'abord les rôles avec une condition » · 2 « Présidente : 6 filles, secrétaire : 4 garçons » · 3 « Trésorier : parmi les 8 membres restants » · 4 « On multiplie ».
- Step (line): `6 × 4 × 8 = 192`.

**dn2q1c — au moins un garçon.** Template `urn_at_least_one` on the ordered bureau experiment.
- Cards: 1 « "Au moins un" : on passe par le contraire » · 2 « Contraire : que des filles, A(6, 3) » · 3 « On retire du total ».
- Lines: `A(6,3) = 6 × 5 × 4 = 120`, then `720 − 120 = 600`.

**dn2q2a — comités.** Board: CompareTwo «bureau / comité» on the twin (12 ordered pairs vs 6 groups), existing.
- Cards: 1 « Un comité : pas de rôles, l'ordre ne compte pas » · 2 « Une partie à 4 éléments parmi 10 : C(10, 4) ».
- Step 1 (card): arrangement / combinaison. Step 2 (line): `C(10,4) = 210`.

**dn2q2b — exactement 2 filles.** Template `urn_exactly_j` (comité experiment). Board: GroupBoxes split by number of girls (10 members, k = 4, one box at a time), existing.
- Cards: 1 « 2 filles parmi 6 » · 2 « ET 2 garçons parmi 4 » · 3 « ET → on multiplie ».
- Line: `C(6,2) × C(4,2) = 15 × 6 = 90`.

**dn2q2c — au moins un garçon.** Template `urn_at_least_one`.
- Cards: same three as 1c, on comités.
- Lines: `C(6,4) = 15`, then `210 − 15 = 195`.

**dn2q2d — Rim et Omar pas ensemble.** No template yet (named members): authored wrong values first; `contains_ids` later.
- Cards: 1 « Contraire : Rim ET Omar dans le comité » · 2 « Il reste 2 places parmi les 8 autres : C(8, 2) » · 3 « On retire du total ».
- Lines: `C(8,2) = 28`, then `210 − 28 = 182`. Similar question: check by cases (70 + 56 + 56).

**dn2q3a — résultats du vote.** Board: ChoiceProduct twin (2 members × 3 books = 9), existing; then the 10-member strip (ChoiceProduct change).
- Cards: 1 « Un résultat : une liste de 10 votes, dans l'ordre des membres » · 2 « Chaque membre : 3 choix, les mêmes pour tous » · 3 « 3 × 3 × … × 3 = 3¹⁰ ».
- Line: `3^10 = 59049`.

**dn2q3b — L3 n'a aucune voix.** Line: `2^10 = 1024` (cards: « chaque membre : 2 choix »).

**dn2q3c — L1 exactement 4, L2 les 6 autres.** Board: SlotsPattern twin (6 slots, mark 2), existing.
- Cards: 1 « Choisir les 4 membres qui votent L1 » · 2 « Les 6 autres votent L2 : une seule façon » · 3 « C(10, 4) ».
- Line: `C(10,4) = 210`.

**dn2q3d — L1 exactement 4.**
- Cards: 1 « Choisir les 4 de L1 : C(10, 4) » · 2 « Les 6 autres : L2 ou L3, 2 choix chacun : 2⁶ » · 3 « On multiplie ».
- Line: `C(10,4) × 2^6 = 210 × 64 = 13440`.

**dn2q4a — dispositions.** Board: ChoiceProduct, 10 shrinking stages (the change).
- Cards: 1 « Chaise 1 : 10 choix, chaise 2 : 9, … » · 2 « Tous les membres sont placés : 10! ».
- Line: `10! = 3628800`.

**dn2q4b — filles côte à côte.** Board: ChoiceProduct with a block stage (the change).
- Cards: 1 « Les 6 filles forment un bloc » · 2 « Le bloc commence à la chaise 1, 2, 3, 4 ou 5 : 5 places » · 3 « Dans le bloc : 6! ; les garçons sur les 4 autres chaises : 4! » · 4 « On multiplie ».
- Line: `5 × 6! × 4! = 86400`.

**dn2q4c — garçons aux deux bouts.**
- Cards: 1 « D'abord les chaises avec une condition : chaise 1 (4 garçons), chaise 10 (3 garçons) » · 2 « Les 8 autres membres sur les 8 autres chaises : 8! » · 3 « On multiplie ».
- Line: `4 × 3 × 8! = 483840`.

Warm-up (3 main questions, docs/WARMUP.md): «ordre ou pas ?» on two short situations; «ET ou OU ?»; one small product count. Topics: «arrangement», «combinaison», «principe multiplicatif».

### What is new for the app (each needs its own yes)

1. **Engine call `countExpr`** (small): the exact value of a counting expression (C, A, !, ^, + − ×), through the existing counting parser. Used by 7 values here and most of Exercise 1.
2. **One experiment per question** (medium): a question may declare its own experiment (bureau: ordered, k = 3; comité: simultaneous, k = 4). Variants already have one; the loader and the urn templates would read the question's experiment first.
3. **Counting line templates** (the main work): `count_product` (stages multiplied, shrinking or repeated: 1a, 1b, 3a, 3b, 4a, 4c), `count_choose_then_fill` (3c, 3d), `count_block` (4b), `count_complement_named` (2d). Each knows the slips in the table above. Questions 1c, 2b and 2c reuse `urn_at_least_one` and `urn_exactly_j`.
4. **ChoiceProduct change** (component, mockup below): 2 to 10 stages, shrinking stages (no repetition), repeated stages (same options), a block stage, and a compact strip when there are more than 4 stages.
5. Optional, later: event `contains_ids` (2d by listing comités) and `at_position` (1b by listing bureaux), so the board can name more slips by enumeration.

### Mockup: ChoiceProduct with more stages (static state, sample texts)

```
 ┌──────────────────────────────────────────────┐
 │  Bureau : président · secrétaire · trésorier │
 │                                              │
 │  [ président ]  [ secrétaire ]  [ trésorier ]│
 │   ●●●●●●●●●●     ●●●●●●●●●○      ●●●●●●●●○○  │
 │      10      ×       9       ×       8       │
 │                                              │
 │   « Le président choisi ne peut plus être    │
 │     secrétaire : une place de moins. »       │
 │                                    = 720     │
 └──────────────────────────────────────────────┘

 ┌──────────────────────────────────────────────┐
 │  Vote : 10 membres, 3 livres chacun          │
 │  m1  m2  m3  m4  m5  m6  m7  m8  m9  m10     │
 │  [3] [3] [3] [3] [3] [3] [3] [3] [3] [3]     │
 │  3 × 3 × 3 × … × 3  =  3¹⁰                   │
 │  (mêmes choix à chaque étape : on répète)    │
 └──────────────────────────────────────────────┘

 ┌──────────────────────────────────────────────┐
 │  Photo : les 6 filles côte à côte            │
 │  chaises 1 … 10                              │
 │  [ F F F F F F ] [G] [G] [G] [G]             │
 │   ↔ le bloc glisse : 5 places                │
 │  5  ×  6! (dans le bloc)  ×  4! (garçons)    │
 └──────────────────────────────────────────────┘
```

The student taps a stage to see its choices (no free drawing). Numbers are the engine's; the derja insight line is sample text.

### The owner's answer

2026-11-20: yes, build this exercise with its four new pieces (`countExpr`, one experiment per question, the counting line templates, the ChoiceProduct change and its mockup). Built in a separate worktree (branch `denombrement-ex2`) because other sessions had uncommitted changes in the shared files.

## Decisions

1. **One experiment per question: named experiments** (2026-11-20, engine side). The exercise gets `experiments`, a record of named experiments (`bureau`, `comite`, …); a question (part) names one in `experiment`; a value names one in its own `experiment` (`{"fn": "outcomeCount", "args": {}, "experiment": "bureau"}`). The exercise's `experiment` stays the default of whatever names none; variants and deep dives keep their inline `experiment` (a variant without one now takes the experiment of the question its first step belongs to). Why names and not an inline experiment on the part: values are exercise-level (`\val`) and must be able to say which experiment they count on; three questions share one bureau without repeating the urn; and an exercise that names none loads exactly as before (the four existing exercises are unchanged, `exerciseCoverage.test.ts`). What reads it: the loader (values, typed answers, procedure rows, method graphs, a cross-question input on ITS question's experiment, components), the expansion of a method block (its graph checks), the lesson's component urn (`experimentForRef`) and the hybrid board. Templates receive it as `GraphCtx.experiment`. Helpers: `partContext`, `namedContext` in `src/content/loader.ts`; tests in `src/content/partExperiment.test.ts`.
2. **Two more experiments than the plan named:** `vote` (3 books, `ordered_with_replacement`, k = 10) and `photo` (the club, `ordered`, k = 10), so questions 3 and 4 read their numbers from an experiment like 1 and 2 instead of typing them in template arguments. They are never listed: `outcomeCount` (and every urn call) now refuses an experiment with more than `MAX_ENUMERATION` = 20000 outcomes and names `countExpr`.
3. **Lines with powers** (`3^10 = 59049`): a graph may say `powers: true`; the board then reads `^` on that question only (`evalChain`'s `allowPow`, in `evaluateLine`, the similar questions, the findings and the record). The counting templates set it; every other question still refuses `^`.
4. **The coincidence guard, as applied here.** A slip whose value is a right value of ITS OWN card is never kept (the board credits the right node first, so it could never be named). A slip whose value is right on ANOTHER card of the question is kept and judged by the card: `6 × 4 = 24` is credited on 1b's `first` card and named `rest_forgotten` on `product`; `C(10,4) = 210` is credited on 3d's `choose` and named `fill_forgotten` on `product`; 120 is credited on 1c's `none` and named `forgot_to_subtract` on `fav`. Two slip ids with one value at one node keep the first (no ambiguous line). The plan's flag, **C(10,3) = 120 at 1a vs A(6,3) = 120 at 1c**: kept as 1a's slip `order_ignored` (1a's graph has no right value 120; 1c is another question, with its own graph, and gets no 1a value as input). The other way round is guarded too: on 1c's `none` card a line written as C(10,3) lands on 120 by chance, so it is a trap (`order_ignored`), not a credit; `A(6,3) = 120` is credited.
5. **2a has no «ordered count» step.** In the urn lessons 10 × 9 × 8 is a support step before ÷ 3!; here it would hide the plan's slip (5040 = A(10,4), «des rôles là où il n'y en a pas») on the same card. So 2a's only node is C(10,4), and `10 × 9 × 8 × 7 = 5040` on it is the slip `drop_division`.
6. **Count questions of the urn templates** (`ask: "count"`): no ratio card; each part has its own card (`urn_exactly_j`: `reds`, `blacks`, `fav`; `urn_at_least_one`: `none`, `fav`, the total written again as a support step on `fav`); `value: 0` puts the event on the balls of value 0 (« au moins un garçon »); the draw (in order or not) comes from the question's experiment unless `order` says. The probability questions of the bac exercises are unchanged.

## Open questions (each with a default)

1. **`countExpr` or three small calls** (`arrangements`, `factorial`, `power`)? Default: `countExpr`, one call for every formula value.
2. **One experiment per question?** Default: yes, optional per question, the exercise's experiment stays the default.
3. **Visuals on twins.** The big counts (720, 210, 3¹⁰, 10!) are never listed; ChoiceProduct, GroupBoxes and SlotsPattern show a small twin first, then the strip for the real numbers. Default: yes, as in the urn exercise.
4. **Where it shows.** The home screen counts every exercise in its domains, whatever the class (D85): this 3ème exercise would appear in a bac student's «Probabilités» count. Default: show it only in the 3ème chapter list until D85 is done.
5. **Build first, then Exercise 1?** Default: yes; Exercise 1 needs more new engine work.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## ChoiceProduct specs (for stage 1)

Built 2026-11-20 (pool stages, repetition, group limits, block stage; engine-computed factors and totals; coincidence guard for n stages). Each spec validates; they are also the demo cases `-devComponent ChoiceProduct#5..#9`.

- dn2q1a twin, 4 × 3 = 12:
  `{"pool":{"groups":[{"label":"M","count":4}]},"stages":[{"title":{"ar":[{"fr":"président"}]},"from":"all"},{"title":{"ar":[{"fr":"secrétaire"}]},"from":"all"}]}`
- dn2q1b, 6 × 4 × 8 = 192:
  `{"pool":{"groups":[{"label":"F","count":6},{"label":"G","count":4}]},"stages":[{"title":{"ar":[{"fr":"président"},{"ar":": طفلة"}]},"from":"F"},{"title":{"ar":[{"fr":"secrétaire"},{"ar":": ولد"}]},"from":"G"},{"title":{"ar":[{"fr":"trésorier"},{"ar":": واحد من البقية"}]},"from":"all"}]}`
- dn2q3a, 3¹⁰ = 59049:
  `{"pool":{"groups":[{"label":"L","count":3}],"repeat":true},"stages":[{"tag":"m1","from":"all"},{"tag":"m2","from":"all"},{"tag":"m3","from":"all"},{"tag":"m4","from":"all"},{"tag":"m5","from":"all"},{"tag":"m6","from":"all"},{"tag":"m7","from":"all"},{"tag":"m8","from":"all"},{"tag":"m9","from":"all"},{"tag":"m10","from":"all"}]}`
- dn2q4a, 10! = 3628800:
  `{"pool":{"groups":[{"label":"F","count":6},{"label":"G","count":4}]},"stages":[{"from":"all"},{"from":"all"},{"from":"all"},{"from":"all"},{"from":"all"},{"from":"all"},{"from":"all"},{"from":"all"},{"from":"all"},{"from":"all"}],"allowSwitch":false}`
- dn2q4b, 5 × 6! × 4! = 86400:
  `{"pool":{"groups":[{"label":"F","count":6},{"label":"G","count":4}]},"stages":[{"block":"F"}]}`

Rules: all stages are lists, or all are pool stages, or there is a single block; pool and block stages need a pool; without repetition, group-limited stages come before `"all"` stages. Events: `option_picked`, `mode_switched`, `explored`, `finding`, new `stage_opened`, `block_moved`. The total shows once the picture has done its work (every stage up to 4, 3 picks in the strip, or the block at every place); «show me» fills everything and is logged as skipped. The AI planner still sees only the two-list form (`aiSchema` in the registry) until the owner decides otherwise.

## Templates (for stage 1)

Built 2026-11-20 (engine side): `src/method/templatesCount.ts` (`count_product`, `count_choose_then_fill`, `count_block`, `count_complement_named`) and the count questions of `urn_exactly_j` / `urn_at_least_one` (`src/method/templatesUrn.ts`). Every row below is checked by `src/method/templatesCount.test.ts` on the board's own reading (`evaluateLine`): the values, the engine call of each line card computed again on the question's experiment, each line accepted, each slip named.

### The exercise JSON (what the content step writes once)

- `experiments` (names, Decisions 1 and 2). The club: girls value 1 (`rim`, `f2` … `f6`), boys value 0 (`omar`, `g2` … `g4`):
  `"club"` below stands for `[{"id":"rim","value":1},{"id":"f2","value":1},{"id":"f3","value":1},{"id":"f4","value":1},{"id":"f5","value":1},{"id":"f6","value":1},{"id":"omar","value":0},{"id":"g2","value":0},{"id":"g3","value":0},{"id":"g4","value":0}]` (written out in each experiment).
  ```json
  "experiments": {
    "bureau": { "urn": club, "draw": "ordered", "k": 3 },
    "comite": { "urn": club, "draw": "simultaneous", "k": 4 },
    "vote": { "urn": [{"id":"L1","value":1},{"id":"L2","value":2},{"id":"L3","value":3}], "draw": "ordered_with_replacement", "k": 10 },
    "photo": { "urn": club, "draw": "ordered", "k": 10 }
  }
  ```
  No exercise-level `experiment` is needed. Each part names its own: `"experiment": "bureau"` (dn2q1a–c), `"comite"` (dn2q2a–d), `"vote"` (dn2q3a–d), `"photo"` (dn2q4a–c).
- `values` (each `\val` from the engine; `outcomeCount` / `count` only on `bureau` and `comite`, the others are too big to list):
  `nBureaux` `{"fn":"outcomeCount","args":{},"experiment":"bureau"}` 720 · `nBureauxFG` `{"fn":"countExpr","args":{"expr":"6*4*8"}}` 192 · `nFillesB` `{"fn":"count","args":{"event":{"id":"not","args":{"event":{"id":"any_value","args":{"value":0}}}}},"experiment":"bureau"}` 120 · `nGarconB` `{"fn":"count","args":{"event":{"id":"any_value","args":{"value":0}}},"experiment":"bureau"}` 600 · `nComites` `{"fn":"outcomeCount","args":{},"experiment":"comite"}` 210 · `n2Filles` `{"fn":"count","args":{"event":{"id":"value_eq","args":{"valueFn":{"id":"count_value","args":{"value":1}},"value":2}}},"experiment":"comite"}` 90 · `nFillesC` (as `nFillesB`, `comite`) 15 · `nGarconC` (as `nGarconB`, `comite`) 195 · `nRimOmar` `{"fn":"choose","args":{"n":8,"k":2}}` 28 · `nPasEnsemble` `{"fn":"countExpr","args":{"expr":"C(10,4)-C(8,2)"}}` 182 · `nVotes` `countExpr "3^10"` 59049 · `nSansL3` `countExpr "2^10"` 1024 · `nL1L2` `{"fn":"choose","args":{"n":10,"k":4}}` 210 · `nL1` `countExpr "C(10,4)*2^6"` 13440 · `nPhotos` `countExpr "10!"` 3628800 · `nBloc` `countExpr "5*6!*4!"` 86400 · `nBouts` `countExpr "4*3*8!"` 483840.
- How each card is worked. A **line** card has a lines frame (in `builtFrames`). A **pick** card (`kind`, and `stages` of `count_product`) has no node: it is NOT in `builtFrames` and is worked by a pick of the same id placed after itself (as `c_type` in bac2022c-sc-ex2 3a); a picture (ChoiceProduct, CompareTwo, GroupBoxes) goes as an extra after it. A `kind` card marked *optional* may be left out when the plan already has 3 cards.
- Lines: the board reads `×`, `−`, `÷` and the counting notation `C(a,b)`, `A(a,b)`, `n!`, `^` (powers on the counting templates only); the Worksheet writes the same lines in engine syntax (`10*9*8=720`). A line with only the value is credited only where it says «bare» below.
- Slips: the ids below are kept by the engine (values computed from their expressions, after the coincidence guard, Decisions 4). The ones marked *plan* are the rows of «Known wrong values». New ids are entries of `src/content/methodMutations.count.misconceptions.json` with an English description only: **the content step adds their derja `feedback` and `feedbackConfirmed`** (`reviewed: false`), like the other `methodMutations.*` files. Existing ids (`drop_division`, `forgot_to_subtract`, `exactly_instead_of_at_least`, `add_instead_of_multiply`, `missing_part`, `ordered_instead_of_groups`, `colour_swapped`, `start_number_off`, …) already have texts, written for urns: check that they fit members and comités.

### dn2q1a — bureaux

- `count_product`, args `{}`, experiment `bureau`.
- Cards: `kind` (pick: arrangement / combinaison / 10³) · `stages` (pick or ChoiceProduct twin: «Président : 10, secrétaire : 9, trésorier : 8») · `product` (line).
- Lines: `A(10,3) = 10 × 9 × 8 = 720`.
- Slips: `repeats_allowed` 1000 (`10^3`, `10 × 10 × 10`, *plan*), `order_ignored` 120 (`C(10,3)`, *plan*, Decisions 4).
- Procedure rows allowed on `product` (its call is `outcomeCount` on the bureau): `with_replacement` gives 1000 again.

### dn2q1b — présidente, secrétaire garçon

- `count_product`, args `{"first":[{"place":1,"value":1},{"place":2,"value":0}]}`, experiment `bureau` (the sizes 6 and 4 come from the urn, 8 is computed).
- Cards: `kind` (pick, optional: «D'abord les rôles avec une condition») · `first` (line) · `rest` (line) · `product` (line); `product` needs `first` and `rest`.
- Lines: `first`: `6 × 4 = 24` · `rest`: `8` (bare) or `10 − 2 = 8` · `product`: `6 × 4 × 8 = 192`, `24 × 8 = 192`.
- Slips: on `product`: `rest_among_all` 240 (`6 × 4 × 10`, *plan*), `rest_forgotten` 24 (`6 × 4`, *plan*; on `first` the same line is right), `places_counted_again` 17280, `add_instead_of_multiply` 18; on `rest`: `rest_among_all` 10; on `first`: `add_instead_of_multiply` 10.

### dn2q1c — au moins un garçon

- `urn_at_least_one`, args `{"j":1,"ask":"count","value":0}`, experiment `bureau` (drawn in order: A, not C).
- Cards: `kind` (pick: «"Au moins un" : on passe par le contraire») · `none` (line) · `fav` (line); `fav` needs `none`.
- Lines: `none`: `A(6,3) = 6 × 5 × 4 = 120` · `fav`: `720 − 120 = 600`, `A(10,3) − A(6,3) = 600` (the total 720 is accepted on `fav` as a step, bare).
- Slips: on `fav`: `forgot_to_subtract` 120 (*plan*), `all_instead_of_at_least` 24 (`A(4,3)`, *plan*), `exactly_instead_of_at_least` 360; on `none`: `colour_swapped` 24; trap on `none`: `order_ignored` (`C(10,3)` written, 120 by chance, Decisions 4).

### dn2q2a — comités

- `count_product`, args `{}`, experiment `comite` (simultaneous: the subset mode).
- Cards: `kind` (pick: arrangement / combinaison) · `stages` (pick or CompareTwo: «Avec des rôles : 10 × 9 × 8 × 7 ; chaque comité y est compté 4! fois», a third card the plan needs, 3 at least) · `product` (line).
- Lines: `C(10,4) = 210`, `10 × 9 × 8 × 7 ÷ (4 × 3 × 2 × 1) = 210`.
- Slips: `drop_division` 5040 (`A(10,4)`, `10 × 9 × 8 × 7`, *plan*, Decisions 5), `divide_by_k_not_k_factorial` 1260, `one_factor_divided` 2520 / 1680, `bracket_left_to_right` 7560, `start_number_off`, `n_times_k` 40.
- Procedure rows allowed on `product` (`outcomeCount` on the comité): `ordered_draw` gives 5040.

### dn2q2b — exactement 2 filles

- `urn_exactly_j`, args `{"j":2,"ask":"count"}`, experiment `comite`.
- Cards: `reds` (line: «2 filles parmi 6») · `blacks` (line: «ET 2 garçons parmi 4») · `fav` (line: «ET → on multiplie»), `fav` needs both; `kind` optional.
- Lines: `reds`: `C(6,2) = 15` · `blacks`: `C(4,2) = 6` · `fav`: `C(6,2) × C(4,2) = 15 × 6 = 90`.
- Slips: on `fav`: `add_instead_of_multiply` 21 (`15 + 6`, *plan*), `colour_split_ignored` 45 (`C(10,2)`, *plan*), `missing_part` 15 / 6, `ordered_instead_of_groups` 180; on `reds` / `blacks`: `drop_division` 30 / 12, `start_number_off`, `n_times_k`.

### dn2q2c — au moins un garçon

- `urn_at_least_one`, args `{"j":1,"ask":"count","value":0}`, experiment `comite`.
- Cards: `kind` (pick) · `none` (line) · `fav` (line), as dn2q1c.
- Lines: `none`: `C(6,4) = 15` · `fav`: `210 − 15 = 195`.
- Slips: on `fav`: `exactly_instead_of_at_least` 80 (`C(4,1) × C(6,3)`, *plan*), `forgot_to_subtract` 15 (*plan*), `all_instead_of_at_least` 1; on `none`: `drop_division` 360, `colour_swapped` 1, `start_number_off`, `n_times_k`.

### dn2q2d — Rim et Omar pas ensemble

- `count_complement_named`, args `{"named":["rim","omar"]}`, experiment `comite` (the ids are checked in the urn; the comités holding both are listed and counted, 28).
- Cards: `kind` (pick: «Contraire : Rim ET Omar dans le comité») · `both` (line) · `subtract` (line); `subtract` needs `both`.
- Lines: `both`: `C(8,2) = 28` · `subtract`: `210 − 28 = 182`, `C(10,4) − C(8,2) = 182`, and the check by cases `70 + 56 + 56 = 182` (also `70 + 2 × 56`).
- Slips: on `subtract`: `forgot_to_subtract` 28 (*plan*), `neither_for_both` 140 (`210 − 70`, *plan*), `missing_case` 126 (`70 + 56`); on `both`: `named_not_removed` 45 (`C(10,2)`).

### dn2q3a — résultats du vote

- `count_product`, args `{}`, experiment `vote` (with replacement: the repeat mode, 3 options, 10 stages).
- Cards: `kind` (pick: «une liste de 10 votes, dans l'ordre des membres») · `stages` (pick or ChoiceProduct strip: «3 choix, les mêmes pour tous») · `product` (line).
- Lines: `3^10 = 59049` (also `3 × 3 × … × 3` written out).
- Slips: `base_exponent_swapped` 1000 (`10^3`, *plan*), `adds_stages` 30 (`3 × 10`, *plan*).

### dn2q3b — L3 n'obtient aucune voix

- `count_product`, args `{"excluded":1}`, experiment `vote`.
- Cards: `kind` (pick: «L3 exclu : il reste 2 livres») · `stages` (pick: «chaque membre : 2 choix») · `product` (line); the plan had one card, 3 are needed.
- Lines: `2^10 = 1024`.
- Slips: `base_exponent_swapped` 100 (`10^2`, *plan*), `adds_stages` 20, `exclusion_ignored` 59049 (`3^10`).

### dn2q3c — L1 exactement 4, L2 les 6 autres

- `count_choose_then_fill`, args `{"chosen":4,"fill":1}`, experiment `vote` (the 10 members are its k).
- Cards: `choose` (line) · `fill` (line: «une seule façon») · `product` (line).
- Lines: `choose`: `C(10,4) = 210` · `fill`: `1` (bare) · `product`: `C(10,4) = 210`, `C(10,4) × 1 = 210`.
- Slips: on `product`: `ordered_instead_of_groups` 5040 (`A(10,4)`, *plan*), `add_instead_of_multiply` 211; on `choose`: `drop_division` 5040, …; on `fill`: `base_exponent_swapped` 6. «Forgot the others» and «one choice for all» are the right value here (× 1): not slips.

### dn2q3d — L1 exactement 4

- `count_choose_then_fill`, args `{"chosen":4}`, experiment `vote` (the others take one of the 2 other books: `fill` = 3 − 1 from the urn).
- Cards: `choose` (line) · `fill` (line) · `product` (line).
- Lines: `choose`: `C(10,4) = 210` · `fill`: `2^6 = 64` · `product`: `C(10,4) × 2^6 = 210 × 64 = 13440`.
- Slips: on `product`: `fill_forgotten` 210 (*plan*; right on `choose`), `fill_once` 420 (`C(10,4) × 2`, *plan*), `ordered_instead_of_groups` 322560, `add_instead_of_multiply` 274; on `fill`: `base_exponent_swapped` 36 (`6^2`), `adds_stages` 12; on `choose`: `drop_division` 5040, ….

### dn2q4a — dispositions

- `count_product`, args `{}`, experiment `photo`.
- Cards: `kind` (pick: «une disposition : les 10 membres dans l'ordre des chaises», a third card the plan needs) · `stages` (pick or ChoiceProduct strip: «Chaise 1 : 10 choix, chaise 2 : 9, …») · `product` (line: «Tous les membres sont placés : 10!»).
- Lines: `10! = 3628800`.
- Slips: `repeats_allowed` 10000000000 (`10^10`; not a row of the plan).

### dn2q4b — filles côte à côte

- `count_block`, args `{"value":1}` (the block is the girls of the urn: 6), experiment `photo`.
- Cards: `kind` (pick: «Les 6 filles forment un bloc») · `positions` (line) · `inside` (line) · `product` (line); `product` needs `positions` and `inside`.
- Lines: `positions`: `10 − 6 + 1 = 5`, `5` (bare) · `inside`: `6! × 4! = 720 × 24 = 17280` (`6!` and `4!` alone are accepted as steps) · `product`: `5 × 6! × 4! = 86400`, and the other road `5! × 6! = 86400` (the block as one seat among 5).
- Slips: on `product`: `block_positions_forgotten` 17280 (`6! × 4!`, *plan*), `others_forgotten` 3600 (`5 × 6!`, *plan*), `positions_off_by_one` 69120; on `positions`: `positions_off_by_one` 4; on `inside`: `add_instead_of_multiply` 744.

### dn2q4c — garçons aux deux bouts

- `count_product`, args `{"first":[{"place":1,"value":0},{"place":10,"value":0}]}`, experiment `photo` (4 boys, then 3).
- Cards: `first` (line) · `rest` (line) · `product` (line), as the plan; `kind` optional.
- Lines: `first`: `4 × 3 = 12` · `rest`: `8! = 40320` · `product`: `4 × 3 × 8! = 483840`, `12 × 40320 = 483840`.
- Slips: on `product`: `rest_one_short` 60480 (`4 × 3 × 7!`, *plan*), `places_counted_again` 43545600 (`4 × 3 × 10!`, *plan*), `rest_forgotten` 12, `rest_among_all` 21772800, `add_instead_of_multiply` 40327; on `rest`: `rest_among_all` 1814400, `rest_one_short` 5040; on `first`: `add_instead_of_multiply` 7.

### Not done on the engine side (needs a yes)

- **The keys.** The hybrid board gives the counting keys (`!`, `C(n,k)`) only to cards keyed `total` / `fav` (`NUMBER_COUNT_KEYS` in `src/app/screens/hybrid/LineEntry.tsx`), and the Worksheet has no `A(n,k)` and no `^` key on a number line. The lines above are accepted by the engine but most cannot be typed yet: the new keys (`product`, `first`, `rest`, `none`, `reds`, `blacks`, `choose`, `fill`, `positions`, `inside`, `both`, `subtract`) and the two missing keys are a UI change (mockup first).
- **The AI tutor** (`src/ai/packs/build.ts`) still reads only the exercise's `experiment` (none here): with the AI on it has no urn for this exercise. The rules-only rounds (`-devLlm off`) do not need it.

## Keypad (owner's yes, 2026-11-20)

The owner approved the mockup: a new **A** key that writes A(▭, ▭) like **C** writes C(▭, ▭), and the row `! C A □ⁿ` on every line step of a count question. Built:
- The editor's C(n, r) node takes a letter field (`f: 'A'`); slots, cursor, scaffolds and undo are unchanged; `toLine` writes `A(10,3)`, read back by `fromExpression` (line mode).
- The graph says it wants the keys: `countingKeys: true`, set by the counting templates and by `urn_exactly_j` / `urn_at_least_one` when they ask a count (`ask: "count"`). The board (`useHybridSession` → `StepCard` / `SoloSheet` → `LineEntry`) then gives the Worksheet `counting: 'full'`; other questions keep their keys from the card key, as before.
- Spoken key name `worksheet.key.arrange` = «arrangement» (fr and ar-TN, the French math word).
- Tests: editor (A key, round trip, read back), Worksheet (the full row, `A(10,3)=720` submitted). One existing test changed on purpose: «A(10,3) cannot be written» is now «A(10,3) reads back as an A node».

## Content (stages 1 to 4, 2026-11-20)

Written from the plan and the «Templates» section, everything `reviewed: false`.

- **Files.** `src/content/exercises/3s-se-denombrement-ex2.json` (14 questions, the 4 named experiments, 17 engine values, the paper in 4 parts, the warm-up), its `.misconceptions.json`, `src/content/trips.3s-se-denombrement-ex2.json`, `src/content/help/3s-se-denombrement-ex2.json` (44 ladders, 12 glossary entries) and its test, the play test `src/hybrid/conductor/3s-se-denombrement-ex2.play.test.ts`, `TUTOR_NOTES['3s-se-denombrement-ex2']` in `src/ai/packs/notes.ts`, the derja texts of `src/content/methodMutations.count.misconceptions.json`.
- **Cards.** As the «Templates» section. The optional `kind` card is kept on 1b (« d'abord les rôles avec une condition ») and left out on 2b and 4c (3 cards already). A pick card is worked by a pick of its own id.
- **Pictures on the route.** A twin before the line when its numbers are not the question's: 1a ChoiceProduct 4 × 3, 2a CompareTwo (ChoiceProduct 4 × 3 beside GroupBoxes of pairs among 4), 3a ChoiceProduct 2 members × 3 books, 3c SlotsPattern (6 slots, 2 marked, first on the route). A picture on the real numbers comes AFTER his line, because it shows its total once explored (rule 6): 1b ChoiceProduct 6 × 4 × 8, 2b GroupBoxes (the 210 comités by number of girls, 90 among them), 3a the 10-member strip, 4a the 10 shrinking chairs, 4b the block.
- **Similar questions** (engine values): 1a A(12,3), codes 6³ · 1b 7 × 4 × 9, 7 × 6 × 9 · 1c A(9,3) − A(5,3), C(9,3) − C(5,3) · 2a C(11,3), A(11,3) · 2b C(5,2) × C(6,2), C(5,3) × C(6,1) · 2c C(11,3) − C(5,3), C(11,3) − C(6,3) · 2d C(9,3) − C(7,1), C(8,4) − C(5,1) · 3a 4⁶, 6⁴ · 3b 4⁴, 3⁴ · 3c C(7,3), C(7,3) × 2⁴ · 3d C(7,2) × 2⁵, C(6,2) × 3⁴ · 4a 7!, A(8,3) · 4b blocks of 3 in 6, of 2 in 7 · 4c 3 × 2 × 6!, 3 × 5 × 6!.
- **The urn slips said with the club's words.** The shared texts of `drop_division`, `divide_by_k_not_k_factorial`, `start_number_off`, `n_times_k`, `colour_swapped`, `exactly_instead_of_at_least` and `forgot_to_subtract` speak of balls, draws and a red ball; this exercise's own misconceptions file gives them the club's words (an entry there replaces the shared one for this exercise only). `bracket_left_to_right`, `add_instead_of_multiply`, `missing_part`, `one_factor_divided` and `ordered_instead_of_groups` already fit and stay shared.
- **The help test** (`src/content/help/3s-se-denombrement-ex2.test.ts`) reads C_{n}^{p}, A_{n}^{p}, n! and powers in the small examples, and refuses any example value (above 10, not a number of the paper) that is a value of the exercise or of any similar question, at any step.

## «Mes erreurs» words (waiting for the schema)

`title` and `why` are not in this branch's `MisconceptionSchema` (they come with «Mes erreurs» stage 2, uncommitted in the main checkout); written in a JSON file here, they would make it refuse to load. Once both are merged, add them to `src/content/methodMutations.count.misconceptions.json` (the first 19) and to this exercise's misconceptions file (the last 7). Written to the rules of `src/mistakes/words.ts` (simple French, no number but 1, no question, a title has no full stop, a why ends with one, titles apart), `reviewed: false`.

| id | title | why |
|---|---|---|
| mut.repeats_allowed | Donner deux places au même membre | Un membre qui a déjà une place ne peut plus en prendre une autre : à chaque étape, il y a un choix de moins. |
| mut.order_ignored | Compter des groupes là où l'ordre compte | Ici chaque place a son nom : échanger deux membres donne un autre choix, on ne divise pas. |
| mut.rest_forgotten | Oublier les places sans condition | Toutes les places sont remplies : on compte aussi les places libres, puis on multiplie. |
| mut.rest_among_all | Remplir les places libres avec tous les membres | Les membres déjà placés ne sont plus disponibles : les places libres se remplissent avec ceux qui restent. |
| mut.rest_one_short | Compter un membre de moins pour les places libres | On compte exactement les membres et les places qui restent. |
| mut.places_counted_again | Recompter toutes les places après les places imposées | Après les places imposées, seules les places restantes sont à remplir, avec les membres restants. |
| mut.base_exponent_swapped | Échanger le nombre de choix et l'exposant | Le nombre de choix de chacun est la base, le nombre de personnes qui choisissent est l'exposant. |
| mut.adds_stages | Additionner les choix des étapes | Chaque choix d'une étape va avec chaque choix de la suivante : on multiplie. |
| mut.exclusion_ignored | Garder le choix interdit | Un choix que l'énoncé interdit disparaît à chaque étape. |
| mut.fill_forgotten | Oublier les choix des autres membres | Après le choix de ceux qui prennent la première option, chacun des autres choisit aussi : on multiplie. |
| mut.fill_once | Compter une seule fois le choix de tous les autres | Chacun des autres choisit pour lui-même : on multiplie un choix par personne. |
| mut.block_positions_forgotten | Oublier les places du bloc | Le bloc peut commencer à plusieurs places : on multiplie aussi par le nombre de places du bloc. |
| mut.others_forgotten | Oublier les membres hors du bloc | Les membres hors du bloc se placent aussi, sur les chaises restantes. |
| mut.positions_off_by_one | Compter une place de moins pour le bloc | On compte de la première place possible à la dernière, toutes les deux comprises. |
| mut.neither_for_both | Retirer les groupes sans aucun des deux | La condition interdit seulement les deux ensemble : on retire les groupes qui contiennent les deux. |
| mut.missing_case | Oublier un cas | En comptant par cas, chaque cas compte : aucun des deux, seulement le premier, seulement le second. |
| mut.named_not_removed | Compléter avec tous les membres | Les membres déjà dans le groupe ne sont plus à choisir : on complète avec les autres. |
| mut.colour_split_ignored | Choisir sans séparer les filles et les garçons | On choisit chaque groupe parmi ses propres membres, puis on multiplie. |
| mut.all_instead_of_at_least | Compter seulement le cas où tous sont du même groupe | « Au moins un » veut dire un ou plus : il y a plusieurs cas. |
| mut.drop_division | Compter dans l'ordre sans diviser | Ici l'ordre ne compte pas : on divise par le nombre d'ordres d'un même groupe. |
| mut.divide_by_k_not_k_factorial | Diviser par le nombre de membres choisis | Pour enlever l'ordre, on divise par toutes les façons de ranger le groupe, pas par le nombre de membres. |
| mut.start_number_off | Commencer le produit au mauvais nombre | Le produit commence au nombre de membres parmi lesquels on choisit. |
| mut.n_times_k | Multiplier les membres par le nombre choisi | Ce produit ne compte rien : on compte les groupes qu'on peut former. |
| mut.colour_swapped | Compter le groupe contraire | Le contraire de « au moins un garçon » est « aucun garçon » : on compte les groupes de filles. |
| mut.exactly_instead_of_at_least | Compter « exactement un » au lieu de « au moins un » | « Au moins un » contient aussi les cas avec plus d'un. |
| mut.forgot_to_subtract | Oublier de retirer le contraire | On compte le contraire, puis on le retire du total. |


## Stage 5: the simulator (2026-11-19, iPhone 17 Pro, AI off, $0.0000)

Played on the lesson board (`-devLlm off`, the cost badge stayed at $0.0000):

- the warm-up (5 questions, it adds one after a right answer), then the board on 1.a;
- the paper first, long press on the statement (a word is selected; «اسأل الأستاذ», whole sentence, + and −; the teacher was not asked: it needs the AI);
- 1.a written alone: the new A key writes `A(10,3) = 720` as A₁₀³, the line is credited, the road shows every step done;
- 1.b step by step: «ما نعرفش» to the third level (the idea, a smaller worked example, the way on our numbers; «ورّيني الحل الكامل» only after the third), the right pick, then `6 × 4 = 24` credited;
- 2.b and 4.b by script (`-devHybridActs`): every line credited, 4.b to the product `5 × 6! × 4! = 86400`.

Found and fixed on this branch:

- **A right line was named with probability words.** «سطر مليح. هذا السطر يعدّ: الاحتمال» (and «التيراجات الكل», «الكور الحمر», or raw ids `first`, `rest`, `none`, `both`) on every counted line: the shared node names are the urn's. Now a graph's content may name its nodes (`graph.names`, Rich, checked by the loader), this exercise names all 14 questions' nodes in its own words, and a counting graph without names gets counting words (`method.countNode.*`, ar-TN and fr), never the urn's. The AI tutor gets counting meanings too (`COUNT_NODE_MEANING`). Probability exercises keep their words (a test says so). Seen on the device: «الخيارات متاع الـprésident والـsecrétaire», «طرق اختيار زوز أولاد», «الـdispositions اللي فيها البنات حذا بعضهم».

Seen, not changed (existing behaviour, all exercises):

- **Written alone to the end, nothing says «done»**: the solo sheet stays open after the last step; the only way on is «تعطّلت؟ نكمّلو خطوة بخطوة» (the conductor marks the question done). Needs a small end card: a UX change, a mockup first.
- The board echoes his line as typed (`6*4=24`, `*` not ×), while the solo sheet draws it.
- Very fast taps on the keypad can drop a key (seen with simulator taps a few ms apart; not seen by hand).

Not played on the device: 1.c, 2.a, 2.c, 2.d, 3.a to 3.d, 4.a, 4.c (the play test plays each to its end with no AI), the similar questions, the recipe, the pictures on the board.
