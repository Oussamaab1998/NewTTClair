# 1s-aff-2

- Chapter: `1s.fonctions-affines` (Fonctions affines, year 1s)
- Subject: analysis (the B2.4 templates have domain analysis; there is no «algebra» subject yet)
- Source: our own exercise, `docs/exercises/1s/CH14_FONCTIONS_AFFINES.md#exercice-2` (values checked by `docs/exercises/1s/check_ch14.py`: 4996 checks pass)
- Batch D5 (`docs/content/D_BATCH5.md`), session d5-af2
- Models in the app: `1s-aff-1` (B2.4 pilot) and `1s-lin-1`, for the shape and their builder scripts
- Question ids: prefix `af2` (`af2Q1a` … `af2Q2c`)
- Builder scripts: `af2/` in the coordinator's notes folder (`./run.sh <stage>`); edit `q.py`, `help_a.py`, `help_b.py`, never the JSON

## Stage 0: the plan

Needs nothing new: B2.4's `aff_function`, pack A's `fn_value` and `fn_equiv`, B2.1's `sys_solve`, pack C's `curve_draw` (lines placed, a point placed, a solution set read on the figure). **Parallel batch: nothing new, defaults used.**

### The exercise, as printed

Le plan est muni d'un repère (O, I, J).

1. Soit f la fonction affine telle que f(1) = 3 et f(3) = −1. On note D sa représentation graphique. a) Déterminer f(x) pour tout réel x. b) Calculer f(−2). Déterminer l'antécédent de 0, puis celui de 7. c) Les points M(4, −3) et N(−1, 6) appartiennent-ils à D ? d) Tracer D.
2. Soit g la fonction affine définie par g(x) = x − 1. On note Δ sa représentation graphique. a) Tracer Δ dans le même repère. b) Calculer les coordonnées du point d'intersection E de D et Δ. c) Résoudre graphiquement l'inéquation f(x) ≥ g(x).

### The numbers (engine)

| Question | Engine | Result |
|---|---|---|
| 1a | `aff_function` values (1, 3), (3, −1) | a = −2, b = 5, f(x) = −2x + 5 |
| 1b | `fn_value` −2x + 5 at −2 | 9 |
| 1b′ | `fn_equiv` −2x + 5 = 0 | x = 5/2 (2,5 also finishes) |
| 1b″ | `fn_equiv` −2x + 5 = 7 | x = −1 |
| 1c | `fn_value` at 4 | −3: M ∈ D |
| 1c′ | `fn_value` at −1 | 7 ≠ 6: N ∉ D |
| 1d | `curve_draw`: D through (0 ; 5), slope −2 | the line placed |
| 2a | `curve_draw`: D printed, Δ through (0 ; −1), slope 1 | the line placed |
| 2b | `sys_solve` y = −2x + 5, y = x − 1 | E(2 ; 1) |
| 2c | `curve_draw` f, g drawn; E placed on f at 2; read `solutions` −2x + 5 ≥ x − 1 | S = ]−∞ ; 2] (x ≤ 2 also finishes) |

The correction's values agree with the engine.

### Questions, cards and what he does

- 1a `aff_function`: slope (value line «(−1 − 3)/(3 − 1) = −2»), intercept («3 − (−2) × 1 = 5»), function (line «−2x + 5»).
- 1b `fn_value` f(−2): replace (pick), value (line), conclude (pick).
- 1b′, 1b″ `fn_equiv`: the equation f(x) = k (pick), the chain of ⇔ to x, the sentence (pick).
- 1c, 1c′ `fn_value` (M, then N): the criterion y = f(x) (pick), the value line, the verdict (pick).
- 1d `curve_draw`: two points (pick: (0 ; 5) and (5/2 ; 0), from b and 1b′), D on the grid, the check by the given values (1 ; 3), (3 ; −1) (pick).
- 2a `curve_draw`: two points of Δ (pick: (0 ; −1), (1 ; 0)), Δ on the grid beside the printed D, the reading «sécantes, −2 ≠ 1» (pick).
- 2b `sys_solve`: the method (pick: equal the two y), the system line to (2 ; 1), the check in both equations (pick).
- 2c `curve_draw`: the sense of ≥ on the drawing (pick: D above Δ or on it), E placed on the figure, S written as a line read on the drawing, the check by the calculation x ≤ 2 (pick).

The owner's answer: parallel batch: nothing new, defaults used.

## Decisions

- 1b of the paper is split in three steps (f(−2), the antecedent of 0, the antecedent of 7), 1c in two (M, then N): one template per step. Their labels are 1.b.i–iii and 1.c.i–ii.
- 1d and 2a are two drawings: 2a prints D (a `lines` entry) and places Δ beside it, «dans le même repère».
- 2c is read on the figure (`curve_draw` with a `reads` entry of kind `solutions`), not solved by a chain: the paper asks «graphiquement». The calculation is the last pick card, as the correction's remark.
- Points are written (x ; y) on the board and in the wordings; the read sentences keep the paper's «M(4, −3)».
- 1d, 2a and 2c have no similar questions (drawings), as in 1s-aff-1 3b and 1s-lin-1 4a.
- Deviation: the paper's 2b is a system solved with `sys_solve` (as 1s-aff-1 4a), not `fn_equiv` + `fn_value` as the gap-map row says; the result E(2 ; 1) is the same and the check card covers g(2) = 1.

## Open questions

None.

## Tutor notes

For TUTOR_NOTES['1s-aff-2'] at stage 4 (English, one per question):

- af2Q1a: f affine, f(x) = ax + b; a = (f(3) − f(1))/(3 − 1) = (−1 − 3)/2 = −2 as a value line, b = f(1) − a × 1 = 3 + 2 = 5, then f(x) = −2x + 5 as a line in x. Picture: read-only GridPlacer with the model line y = 6x − 10 through A(4 ; 14) and B(6 ; 26) (slope as rise over run). Slips: mut.affine_slope_inverted (differences of numbers over images), mut.affine_intercept_sign (b = 3 − 2).
- af2Q1b: replace x by −2 with the product kept (pick), −2 × (−2) + 5 = 9 (line), f(−2) = 9 (pick). Picture: FunctionPlot of the model k(x) = −3x + 8 with its point at −4. Slips: af2_replace_add (−2 + (−2) + 5), af2_image_antecedent (solving f(x) = −2, or writing f(9) = −2).
- af2Q1b2: the equation −2x + 5 = 0 (pick), −2x + 5 = 0 ⇔ −2x = −5 ⇔ x = 5/2 (chain of ⇔), «l'antécédent de 0 est 5/2» (pick). Picture: FunctionPlot of k(x) = −3x + 8 with its point at 8/3 on (OI). Slips: af2_sign_pass (−2x = 5), af2_image_antecedent (f(0) = 5 computed instead).
- af2Q1b3: the same with 7: −2x + 5 = 7 ⇔ −2x = 2 ⇔ x = −1. Picture: FunctionPlot of k(x) = −3x + 8 with its point at −5 (height 23). Slips: af2_drop_b (−2x = 7), af2_image_antecedent.
- af2Q1c: M(4 ; −3) ∈ D ⇔ −3 = f(4) (pick), −2 × 4 + 5 = −3 (line), M ∈ D (pick). Picture: read-only GridPlacer with y = −3x + 8 and A(−4 ; 20) on it. Slips: af2_coord_swap (f(−3) computed), the coordinates added.
- af2Q1c2: N(−1 ; 6): −2 × (−1) + 5 = 7 ≠ 6, N ∉ D. Picture: GridPlacer with y = −3x + 8 and B(5 ; −6) just off it (k(5) = −7). Slips: af2_close_enough, af2_coord_swap (f(6)).
- af2Q1d: two points (pick: (0 ; 5) from b, (5/2 ; 0) from 1b′), D placed on the grid (curve_draw place1: a point, then «avance 1, descend 2»), the check with the given values (1 ; 3) and (3 ; −1) (pick). Picture: GridPlacer with y = −3x + 8 through A(0 ; 8) and B(4 ; −4). Slips: af2_one_point, af2_coord_swap ((5 ; 0) for (0 ; 5)). No similar questions (a drawing).
- af2Q2a: two points of Δ (pick: (0 ; −1), (1 ; 0)), Δ placed beside the printed D (place1), the reading «sécantes: −2 ≠ 1» (pick). Picture: GridPlacer with y = −3x + 8 and the model y = 3x + 6 through (0 ; 6) and (−2 ; 0), then both lines crossing. Slips: af2_one_point, af2_coord_swap.
- af2Q2b: E on both lines, so −2x + 5 = x − 1 (pick), the system line to x = 2, y = 1 (sys_solve), the check f(2) = g(2) = 1 (pick). Picture: GridPlacer with y = 2x + 1 and y = −x + 19 meeting at M(6 ; 13). Slips: af2_point_one_line (y = 0 posed), af2_check_one.
- af2Q2c: f(x) ≥ g(x) means D above Δ or on it (pick), E(2 ; 1) placed on the figure where D and Δ (both drawn) cross, S = ]−∞ ; 2] written as a line read on the drawing (x ≤ 2 also finishes), the calculation −2x + 5 ≥ x − 1 ⇔ 6 ≥ 3x ⇔ x ≤ 2 as the check (pick). Picture: GridPlacer with y = −x + 9 and y = 2x − 3 meeting at M(4 ; 5); the first is above on the left. Slips: af2_read_side (S = [2 ; +∞[), af2_open_bound (]−∞ ; 2[), af2_flip_positive (x ≥ 2 after dividing by 3). No similar questions (a reading on the figure).

Builder scripts: `af2/` in the coordinator's notes folder (`./run.sh 3`). Stages 1 to 3 pass with `--fast` (2026-12-12).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
