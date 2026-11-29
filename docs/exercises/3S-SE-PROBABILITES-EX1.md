# 3s-se-probabilites-ex1

- Chapter: `3s-se.probabilites` (Probabilités, year 3s, sciences-experimentales)
- Subject: probability
- Source: our own exercise, «Exercice 1 — Loi de probabilité, réunion, intersection, événement contraire», `docs/exercises/3se/T2_CH10_PROBABILITES.md` (values checked by `check_t2_ch10.py`, 63 checks pass)
- Model in the app: structure of `3s-se-probabilites-ex2` and `bac2022c-ex2`; words copied only from `bac2022c-ex2`, `4s-m-ln-ex1`, `4s-m-exp-ex1`, `bac2022c-ex4`
- Stage: 1 (plan approved 2026-11-29)

## The exercise, as printed

No `statement` (the paper starts with «Partie A»). Each part's opening is its `paper` `intro`.

**Partie A** (intro): Un dé cubique, dont les faces sont numérotées de 1 à 6, est truqué : les faces 1, 2, 3, 4 et 5 ont la même probabilité q d'apparaître, et la probabilité d'apparition de la face 6 est le triple de celle de la face 1. On lance ce dé une fois.

1. Montrer que q = 1/8, puis donner la loi de probabilité sous forme de tableau.
2. On considère les événements A : « obtenir un nombre pair » et B : « obtenir un multiple de 3 ».
   a) Calculer p(A), p(B) et p(A ∩ B).
   b) En déduire p(A ∪ B) et p(Ā).
3. Calculer la probabilité de l'événement C : « obtenir un nombre qui n'est ni pair, ni multiple de 3 ».
4. Avec ce dé, a-t-on plus de chances d'obtenir un nombre pair qu'avec un dé équilibré ?

**Partie B** (intro): Dans un groupe de 40 élèves, 22 pratiquent le football, 15 pratiquent la natation et 8 pratiquent les deux sports. On choisit un élève au hasard dans le groupe (tous les élèves ont la même chance d'être choisis). On note F l'événement « l'élève pratique le football » et N l'événement « l'élève pratique la natation ».

1. Calculer p(F), p(N) et p(F ∩ N).
2. Calculer p(F ∪ N), puis la probabilité que l'élève ne pratique aucun des deux sports.
3. Calculer la probabilité que l'élève pratique un seul des deux sports.
4. On choisit maintenant au hasard et simultanément deux élèves du groupe.
   a) Calculer la probabilité de l'événement D : « les deux élèves pratiquent le football ».
   b) Calculer la probabilité de l'événement H : « au moins un des deux élèves pratique la natation ».

10 questions. Question ids prefixed `pr1`: `pr1a1 pr1a2a pr1a2b pr1a3 pr1a4 pr1b1 pr1b2 pr1b3 pr1b4a pr1b4b`.

## The numbers (engine, 2026-11-29)

No new engine code. The loaded die is an urn of 8 tickets read once (faces 1 to 5: one ticket each; face 6: three tickets, «le triple»), so every value comes from `probability` on a named experiment. All results equal the source correction and `check_t2_ch10.py`.

| Experiment | Model |
|---|---|
| `de` | 8 tickets, values 1,2,3,4,5,6,6,6, `simultaneous`, k = 1 |
| `de_equilibre` | 6 tickets, values 1…6, k = 1 |
| `eleve` | 40 balls: value 3 = les deux (8), 1 = football seul (14), 2 = natation seule (7), 0 = aucun (11), k = 1 |
| `deux_foot` | 40 balls: 22 value 1 (football), 18 value 0, `simultaneous`, k = 2 |
| `deux_nat` | 40 balls: 15 value 1 (natation), 25 value 0, `simultaneous`, k = 2 |

| Value | Engine call | Result |
|---|---|---|
| sum of the weights | `countExpr "5+3"` | 8 |
| q = p(1) | `probability any_value 1` on `de` | 1/8 |
| p(6) | `probability any_value 6` on `de` | 3/8 |
| p(A) | `or(2,4,6)` on `de` | 5/8 |
| p(B) | `or(3,6)` | 1/2 |
| p(A ∩ B) | `and(A,B)` | 3/8 |
| p(A ∪ B) | `or(A,B)` | 3/4 |
| p(Ā) | `not(A)` | 3/8 |
| p(C) | `not(or(A,B))` | 1/4 |
| p(pair), dé équilibré | `or(2,4,6)` on `de_equilibre` | 1/2 |
| p(F), p(N), p(F ∩ N) | `or(1,3)`, `or(2,3)`, `and(F,N)` on `eleve` | 11/20, 3/8, 1/5 |
| p(F ∪ N), aucun | `or(F,N)`, `not(or(F,N))` | 29/40, 11/40 |
| un seul sport | `or(1,2)` | 21/40 |
| card(E) for 4 | `outcomeCount` on `deux_foot` | 780 |
| card(D), p(D) | `count` / `probability` sum = 2 on `deux_foot` | 231, 77/260 |
| card(H̄), p(H̄), p(H) | sum = 0 on `deux_nat`, then `not` | 300, 5/13, 8/13 |

A help test will also check 5q + 3q = 1 with the engine's q (8 × 1/8 = 1).

## Each question: the fact that decides, the picture, the steps

Picture for the whole exercise: **`EventAreaModel`** (exists, `authored` slices), one bar whose slices follow their counts, with the complement / intersection / union views.
- Partie A: 6 slices, faces 1 to 6, widths 1,1,1,1,1,3 (labels as probabilities, eighths).
- Partie B: 4 slices: football seul 14, les deux 8, natation seule 7, aucun 11 (of 40).

| Q | Fact that decides | Steps (cards: line or pick) | Board |
|---|---|---|---|
| A1 | the probabilities of the 6 faces add up to 1 | pick: the rule (somme = 1) → pick: the equation (5q + 3q = 1 among 5q + 3 = 1, 6q = 1, q + 3q = 1) → line q = 1/8 → line p(6) = 3q = 3/8 → the table (6 values, sum = 1 check) | bar of the die |
| A2a | p(event) = sum of its faces' probabilities, not «3 faces out of 6» | pick: A = {2, 4, 6} → line p(A) = 1/8 + 1/8 + 3/8 → pick B = {3, 6} → line p(B) → pick A ∩ B = {6} → line p(A ∩ B) | bar, intersection view |
| A2b | p(A ∪ B) = p(A) + p(B) − p(A ∩ B) (A ∩ B counted twice); p(Ā) = 1 − p(A) | pick: the formula → line p(A ∪ B) = 5/8 + 4/8 − 3/8 → line p(Ā) = 1 − 5/8 | bar, union then complement |
| A3 | «ni pair ni multiple de 3» is the contrary of A ∪ B | pick: C is the contrary of A ∪ B → line p(C) = 1 − 3/4 | bar, complement of the union |
| A4 | compare 5/8 with the fair die's 1/2 = 4/8 (same denominator) | line p(pair) on a fair die → pick: the comparison → pick: the conclusion (oui, ce dé favorise les pairs) | the two bars |
| B1 | equiprobability: p = card / card(E), card(E) = 40 | line p(F) = 22/40 → line p(N) → line p(F ∩ N) = 8/40 | bar of the 40 students |
| B2 | same union formula; «aucun» is the contrary of F ∪ N | pick: formula → line p(F ∪ N) → pick: contrary → line 1 − 29/40 | bar, union, complement |
| B3 | «un seul» = football seul + natation seule (22 − 8 and 15 − 8), the 8 are not counted | line 22 − 8 = 14 → line 15 − 8 = 7 → line p = 21/40 | bar, the two «seul» slices |
| B4a | a simultaneous draw of 2 is a combination: C(40, 2) draws, C(22, 2) good ones | existing `urn_exactly_j` (j = k = 2): total, fav, ratio | `UrnTemplate` / existing urn board |
| B4b | «au moins un» through the contrary: none of the 2 does natation, C(25, 2) | existing `urn_at_least_one`: total, none, ratio, 1 − | `ComplementView` |

Known mistakes to name (misconceptions + «Mes erreurs» words): A1 forgets the triple (6q = 1 → q = 1/6), writes 5q + 3 = 1; A2a counts faces (3/6 for A, equiprobable thinking); A2b adds without removing p(A ∩ B) (9/8 > 1); A3 takes C = Ā or 1 − p(A) − p(B); A4 compares numerators only or 5/8 with 3/6 by eye; B1 divides by 22 + 15 = 37; B2 forgets − 8/40; B3 takes 22 + 15 or 29 − 0; B4a ordered draws (40 × 39), 22/40 × 22/40; B4b 1 − (25/40)² or «exactly one».

## What the app does not have yet (each needs your yes)

1. **A new board template family `prob_events`** (domain code, `src/method/templatesEvents.ts` + its tests), for A1 to B3: the questions «loi avec une inconnue q», «p d'un événement = somme de ses faces», «formule de la réunion», «événement contraire», «comparer deux probabilités», «card / card(E)», «un seul des deux». No template today reads a non-equiprobable law or the union formula with probabilities (`set_union` only does multiples of d in {1…n}).
2. **The equation in q (5q + 3q = 1)**: the board's lines with a letter only know x and n. Default: the equation is a **pick** (4 cards), then he writes **q = 1/8** as a value line. No new line engine.
3. **The law table**: default: one line per value (p(1) … p(5) are the same q, so one line for q, one for p(6)), then a pick «la somme fait 1». `LawBuilder` exists but is for a random variable X; we do not use it here.
4. **Partie B diagram**: no new screen. The existing `EventAreaModel` bar (4 slices) shows F, N, F ∩ N, F ∪ N and «aucun». A Venn diagram or a two-way table would be a new component and needs a mockup first: not proposed.

## Open questions (each with a default)

1. New template family `prob_events` for A1 to B3? Default: **yes**, one file, tested like the other templates.
2. Equation 5q + 3q = 1 as a pick, then q = 1/8 as a line? Default: **yes** (no line in q).
3. Partie B picture: the existing bar instead of a Venn diagram? Default: **yes, the bar**.
4. B4a and B4b with the existing urn templates (balls = students)? Default: **yes**.

- The owner's answer: 2026-11-29, «Yes, build it»: the four defaults above.

## Decisions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Built (2026-11-29)

- Stages 1 to 4: `check:exercise` says «Ready» (clear words ✓, French twins on every sentence, 41 help steps with 3 levels and 3 prepared questions each). `npm run typecheck` and `npm run lint` clean; the exercise's own tests and `src/method/templatesEvents.test.ts` pass (28 tests). The full jest run waits for the batch's quiet moment (coordinator).
- New template `prob_events` (`src/method/templatesEvents.ts`), registered by one import in `src/method/library.ts`. Its values are cross-checked against the engine's urn calculation in its test.
- The exercise JSON, maps and help are written by scripts (one per file), not by hand.
- Simulator, iPhone 17 Pro (iOS 26.5), AI off ($0.0000 throughout): warm-up, paper, picks, lines, «ما نعرفش» to level 3 and the reveal, «Des questions ?», the EventAreaModel pictures, «Ma copie», long-press selection; in derja and in «Français simple».
- Fixed after the simulator: «و» glued to a French run (read «la réuniong»), titles starting with «الـ» + a French word (read «contraireالـ»), and q's revealed line (now «1/(5 + 3) = 1/8»).

## Open questions

1. «Aucun des deux sports» is named S in the lesson (the paper names no event). Default: keep S.
2. The law table is a pick written on one line (the math renderer has no table). Default: keep it.
3. No new skill in `src/content/skillMap.json`: the questions use law-sum-one, event-as-set, complement-event, equiprobability, combinations-count, probability-by-counting. Default: keep it.
