# 1s-lin-1

- Chapter: `1s.fonctions-lineaires` (Fonctions linéaires, year 1s)
- Subject: analysis (the B2.4 templates have domain analysis; there is no «algebra» subject yet)
- Source: our own exercise, `docs/exercises/1s/CH12_FONCTIONS_LINEAIRES.md#exercice-1` (values checked by `docs/exercises/1s/check_ch12.py`)
- Batch D5 (`docs/content/D_BATCH5.md`), session d5-li1
- Model in the app: `1s-aff-1` (B2.4 pilot) for the shape and its builder scripts
- Question ids: prefix `li1` (`li1Q1a` … `li1Q5b2`)
- Builder scripts: `li1/` in the coordinator's notes folder (`./run.sh <stage>`); edit `q.py`, never the JSON

## Stage 0: the plan

Needs nothing new: B2.4's `aff_function` with `linear: true` (first exercise to use that mode), pack A's `fn_value`, `fn_equiv`, pack C's `curve_draw`. **Parallel batch: nothing new, defaults used.**

### The exercise, as printed

Le plan est muni d'un repère (O, I, J).

1. Soit f la fonction linéaire telle que f(−4) = 6. a) Déterminer le coefficient de f. b) Calculer f(2), f(−1/3) et f(0.8). c) Déterminer l'antécédent de 9 par f, puis celui de −2.25.
2. Sans utiliser le coefficient de f, déduire des résultats du 1. b) la valeur de f(2.8).
3. Soit g la fonction linéaire dont la représentation graphique Δ passe par le point B(5, 2). a) Déterminer g(x) pour tout réel x. b) Les points C(−7.5, −3) et E(12, 5) appartiennent-ils à Δ ?
4. On note D la représentation graphique de f. a) Tracer D et Δ dans le repère (O, I, J). b) Montrer que O est le seul point commun aux droites D et Δ.
5. a) Les points O, M(−6, 9) et N(4, −6) sont-ils alignés ? Justifier. b) Soit h la fonction linéaire dont la représentation graphique passe par le point P(2, 5). Montrer que cette représentation graphique est la droite (OP). Les points O, P et Q(3, 7) sont-ils alignés ?

### The numbers (engine)

| Question | Engine | Result |
|---|---|---|
| 1a | `aff_function` `linear: true`, values (−4, 6): a = 6/(−4) | a = −3/2 (−1,5), f(x) = −3/2 x |
| 1b | `fn_value` −3/2 x at 2, −1/3, 0.8 | −3, 1/2 (0,5), −1,2 |
| 1c | `fn_equiv` −1,5x = 9, −1,5x = −2,25 | x = −6, x = 1,5 |
| 2 | `fn_value` at 2.8, line −3 + (−1,2) | −4,2 (slip −3 + 1,2 = −1,8 known wrong) |
| 3a | `aff_function` `linear: true`, values (5, 2), name g | c = 2/5 (0,4), g(x) = 0,4x |
| 3b | `fn_value` 0,4x at −7,5 and at 12 | −3 (C ∈ Δ), 4,8 ≠ 5 (E ∉ Δ) |
| 4a | `curve_draw`: D through O slope −3/2, Δ through O slope 2/5 | the two lines placed |
| 4b | `fn_equiv` −1,5x = 0,4x | x = 0, so O only |
| 5a | `fn_value` −3/2 x at −6 (f(4) = −6 in the conclusion pick) | 9 |
| 5b | `aff_function` `linear: true`, values (2, 5), name h | k = 5/2, h(x) = 2,5x |
| 5b′ | `fn_value` 5/2 x at 3 | 7,5 ≠ 7: O, P, Q not aligned |

The correction writes decimals (−1.5, 0.4, 2.5); the engine's fractions and the decimal forms both finish every line.

### Questions, cards and what he does

- 1a `aff_function` linear: rule (pick: f linéaire, f(−4) = 6 s'écrit −4a = 6), slope (value line «6/(−4) = −3/2»), function (line «−1,5x»). Slip: mut.affine_slope_inverted (−4/6).
- 1b, 1b′, 1b″ `fn_value` (one value per step: f(2), f(−1/3), f(0,8)): replace (pick), value (line), conclude (pick).
- 1c, 1c′ `fn_equiv`: the equation f(x) = k (pick), the chain of ⇔ to x, the sentence (pick).
- 2 `fn_value` at 2,8: the decomposition f(2,8) = f(2) + f(0,8) (pick in the replace card), the line −3 + (−1,2) = −4,2, the conclusion (pick).
- 3a `aff_function` linear (g): B on Δ gives g(5) = 2 (pick), slope, function.
- 3b, 3b′ `fn_value` (g at −7,5, then at 12): the criterion y = 0,4x (pick), the value line, the verdict (pick).
- 4a `curve_draw`: two points of each line (pick), D and Δ on the grid, both pass through O (pick).
- 4b `fn_equiv`: a common point satisfies y = −1,5x and y = 0,4x (pick), the chain to x = 0, then y = 0 and O only (pick).
- 5a `fn_value` at −6: the idea (pick: O is on D, so O, M, N aligned when M and N are on D), f(−6) = 9 (line), N on D too, f(4) = −6 (pick).
- 5b `aff_function` linear (h): P gives h(2) = 5 (pick), slope, function. The «droite (OP)» argument is in the recipe and the write-up.
- 5b′ `fn_value` h(3): the criterion (pick), h(3) = 7,5 (line), 7 ≠ 7,5 so not aligned (pick).

The owner's answer: parallel batch: nothing new, defaults used.

## Decisions

- 1b, 1c, 3b and 5b are split into one value per step (one template per step).
- Points written (x ; y) on the board as in the B2 default; the paper's printing keeps «(5, 2)».
- Decimal starts on the ⇔ chains (−1,5x = 9) as the paper writes them.
- Deviation: the source prints decimal points (0.8) and points as (5, 2); the app's wordings use the decimal comma (0,8) and (5 ; 2), as the board's labels show them (f(0,8)). The read-step sentences keep «(5, 2)».
- The plan card «rule» (a pick) is used in `aff_function` linear mode, whose graph has only slope and function: the template's card keys include it, and stage 1 accepts it.
- Skill ids: `affine-functions` (there is no `linear-functions` skill in skillMap.json; adding one is a shared-file change).

## Open questions

## Tutor notes

For TUTOR_NOTES['1s-lin-1'] at stage 4 (English, one per question):

- li1Q1a: f linear so f(x) = ax; f(−4) = 6 becomes −4a = 6 (pick), a = 6/(−4) = −3/2 as a value line, then f(x) = −1,5x as a line in x. Picture: FunctionPlot of the model k(x) = −7x through O and (−3 ; 21). Slips: mut.affine_slope_inverted (−4/6), li1_affine_b (a b added), li1_image_antecedent (6a = −4).
- li1Q1b: replace x by 2 with the multiplication kept (pick), −1,5 × 2 = −3 (line), f(2) = −3 (pick). Picture: FunctionPlot of k(x) = −7x with the point at 3. Slips: li1_replace_add, li1_image_antecedent.
- li1Q1b2: the same at −1/3 (a negative times a negative: 0,5). Picture: FunctionPlot of k(x) = 9x with its point at −2/9.
- li1Q1b3: the same at 0,8 (−1,2; the decimal point kept). Picture: FunctionPlot of k(x) = −0,7x with its point at 0,3.
- li1Q1c: the equation f(x) = 9 (pick), −1,5x = 9 ⇔ x = 9/(−1,5) ⇔ x = −6 (chain of ⇔), the sentence (pick). Picture: FunctionPlot of k(x) = −0,7x with the point at height 2,1. Slips: li1_image_antecedent (f(9) computed), li1_divide_multiply (x = −1,5 × 9).
- li1Q1c2: the same with −2,25 (x = 1,5, a negative over a negative). Picture: the same k with its point at 0,9.
- li1Q2: 2,8 = 2 + 0,8 and f(x + x′) = f(x) + f(x′) (pick), −3 + (−1,2) = −4,2 (value line; f(2) + f(0,8) is not readable in a line, he writes the numbers), f(2,8) = −4,2 (pick). Picture: FunctionPlot of k(x) = 0,7x with the points at 3, 0,9 and 3,9. Slips: li1_sum_product, li1_ignore_constraint (−1,5 × 2,8), mut.li1_add_inside (−3 + 1,2 = −1,8).
- li1Q3a: as 1a for g with B(5 ; 2): 5a = 2 (pick), a = 2/5 = 0,4, g(x) = 0,4x. Picture: FunctionPlot of k(x) = 2/7 x through (7 ; 2). Slip: li1_coord_swap (2a = 5).
- li1Q3b: the criterion «C ∈ Δ ⇔ −3 = g(−7,5)» (pick), 0,4 × (−7,5) = −3 (line), C ∈ Δ (pick). Picture: read-only GridPlacer with y = 0,7x and the point A(−3 ; −2,1) on it. Slips: li1_coord_swap.
- li1Q3b2: the same for E(12 ; 5): g(12) = 4,8 ≠ 5, E ∉ Δ. Picture: GridPlacer with y = 0,7x and B(9 ; 6) just off it (k(9) = 6,3). Slip: li1_close_enough (4,8 ≈ 5).
- li1Q4a: O and a second point for each line (pick: (2 ; −3) on D, B(5 ; 2) on Δ), D and Δ placed on the grid (curve_draw place1), both pass through O (pick). Picture: GridPlacer with y = −3x through O and A(1 ; −3), then with y = −3x and y = 0,75x. Slips: li1_one_point, li1_coord_swap. No similar questions (a drawing).
- li1Q4b: a common point satisfies y = −1,5x and y = 0,4x, so −1,5x = 0,4x (pick), the chain to −1,9x = 0 ⇔ x = 0, then y = 0 and O is the only one (pick). Picture: GridPlacer with y = 0,7x and y = −0,2x crossing at O. Slips: li1_only_one (stopping at «O is common»), li1_zero_empty (x = 0 read as S = ∅).
- li1Q5a: O is on D, so show M and N are on D (pick), −1,5 × (−6) = 9 (line), f(4) = −6 too, so aligned (pick). Picture: GridPlacer with y = 0,7x through O, A(−3 ; −2,1) and B(10 ; 7). Slips: li1_drawing_proof, li1_only_one, li1_coord_swap.
- li1Q5b: as 1a for h with P(2 ; 5): 2a = 5, a = 2,5, h(x) = 2,5x; its line passes through O (h(0) = 0) and P (h(2) = 5), so it is (OP) (in the write-up and recipe). Picture: FunctionPlot of k(x) = −4/9 x through (9 ; −4).
- li1Q5b2: Q ∈ (OP) ⇔ 7 = h(3) (pick), 2,5 × 3 = 7,5 (line), 7 ≠ 7,5 so O, P, Q not aligned (pick). Picture: GridPlacer with y = 0,7x and B(5 ; 3) off it (k(5) = 3,5). Slip: li1_close_enough.

Builder scripts: `li1/` in the coordinator's notes folder (`./run.sh 3`). Stages 1 to 3 pass with `--fast` (2026-12-12).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
