# 1s-aff-1

- Chapter: `1s.fonctions-affines` (Fonctions affines, year 1s)
- Subject: analysis (the B2.4 templates have domain analysis; there is no «algebra» subject yet)
- Source: our own exercise, `docs/exercises/1s/CH14_FONCTIONS_AFFINES.md#exercice-1` (values checked by `docs/exercises/1s/check_ch14.py`)
- Pilot of pack B2.4 (`tpl.affine_function`, `docs/content/PACK_B2_PLAN.md` (b) 7)
- Model in the app: `1s-sys-1` (1ère, B2.1 pilot) for the shape and its builder scripts
- Question ids: prefix `af1` (`af1Q1a` … `af1Q5b`)
- Builder scripts: `b24-aff1/` in the coordinator's notes folder (`./run.sh <stage>`); edit `q.py`, never the JSON

## Stage 0: the plan

The owner said yes to pack B2 (2026-12-11, «yes start with defaults»). This pilot needs nothing new beyond B2.4's `aff_function` (built in this wave, `src/method/templatesFunctions2.ts`), B2.1's `sys_solve` and pack C's `curve_draw`: **parallel batch: nothing new, defaults used.**

### The exercise, as printed

Le plan est muni d'un repère (O, I, J).

1. Soit f la fonction affine telle que f(−2) = 7 et f(4) = −2.
   a) Déterminer le coefficient a et l'ordonnée à l'origine b de f.
   b) Calculer f(6) et f(1/3).
   c) Déterminer l'antécédent de 10 par f, puis celui de 0.
   d) Sans calculer f(100) ni f(103), donner la valeur de f(103) − f(100).
2. Soit g la fonction affine dont la représentation graphique Δ passe par les points A(−2, −9) et B(4, 6). Déterminer g(x) pour tout réel x.
3. On note D la représentation graphique de f.
   a) Déterminer les points d'intersection de D avec les axes (OJ) et (OI), puis ceux de Δ.
   b) Tracer D et Δ.
4. a) Déterminer par le calcul le point d'intersection E des droites D et Δ.
   b) Résoudre graphiquement, puis par le calcul, l'inéquation f(x) ≤ g(x).
5. Soit h la fonction affine telle que h(0) = 3 et h(2) = 8. On note Δ' sa représentation graphique.
   a) Déterminer h(x) pour tout réel x.
   b) Montrer que l'équation h(x) = g(x) n'a pas de solution. Que peut-on en déduire pour les droites Δ et Δ' ? Était-ce prévisible ?

### The numbers (engine)

| Question | Engine | Result |
|---|---|---|
| 1a | `aff_function` values (−2, 7), (4, −2): a = (y₂ − y₁)/(x₂ − x₁), b = y₁ − a·x₁, exact fractions | a = −3/2, b = 4, f(x) = −3/2 x + 4 |
| 1b | `fn_value` −3/2x + 4 at 6, at 1/3 | −5, 7/2 |
| 1c | `fn_equiv` −3/2x + 4 = 10, = 0 | x = −4, x = 8/3 |
| 1d | `aff_function` `difference: [103, 100]`: a × (103 − 100) | −9/2 |
| 2 | `aff_function` values (−2, −9), (4, 6), letters c, d | c = 5/2, d = −4 |
| 3a | `fn_equiv` 5/2x − 4 = 0; f(0) = b, g(0) = d carried | (0 ; 4), (8/3 ; 0), (0 ; −4), (8/5 ; 0) |
| 3b | `curve_draw`: D through (0 ; 4) slope −3/2, Δ through (0 ; −4) slope 5/2 | the two lines placed |
| 4a | `sys_solve` y = −3/2x + 4, y = 5/2x − 4 | E(2 ; 1) |
| 4b | `fn_equiv` `set: true` −3/2x + 4 ≤ 5/2x − 4 | S = [2 ; +∞[ |
| 5a | `aff_function` values (0, 3), (2, 8) | h(x) = 5/2 x + 3 |
| 5b | `fn_equiv` `set: true` 5/2x + 3 = 5/2x − 4 | S = ∅ |

The correction writes −1.5 and 2.5: the engine's −3/2 and 5/2; both forms finish the line (`aff_function` adds the decimal form).

### Questions, cards and what he does

- 1a `aff_function`: slope (value line «(−2 − 7)/(4 − (−2)) = −3/2»), intercept (value line «7 − (−3/2) × (−2) = 4»), function (line in x «−3/2 x + 4»). Slips: the slope upside down, b with the sign of a·x₁ kept.
- 1b, 1b′ `fn_value` (two steps: f(6), then f(1/3)).
- 1c, 1c′ `fn_equiv` (two steps: 10, then 0).
- 1d `aff_function` `difference`: rule (pick: f(x) − f(x′) = a(x − x′)), difference (value line «−3/2 × (103 − 100) = −9/2», the bare value is not credited). Slip: the order reversed.
- 2 `aff_function` (c, d): slope, intercept, function.
- 3a `fn_equiv` 5/2 x − 4 = 0 (solve), the points on (OJ) (pick, from b and d), the four points (pick).
- 3b `curve_draw`: the two lines on the grid.
- 4a `sys_solve`: E as the solution of the system.
- 4b `fn_equiv` `set: true`: the reading on the drawing (pick), the chain to S.
- 5a `aff_function` (h): slope from h(0) and h(2), intercept, function.
- 5b `fn_equiv` `set: true` to S = ∅, then the interpretation (pick: parallel, same coefficient).

The owner's answer: pack B2 approved with defaults (2026-12-11); parallel batch: nothing new, defaults used.

## Decisions

- 1b and 1c are each two steps (one value per step): the board has one template per step.
- Couples and points written with «;» (B2 default 8).

## Open questions

## Tutor notes

For TUTOR_NOTES['1s-aff-1'] at stage 4 (English, one per question):

- af1Q1a: a from two values as a value line (numerator and denominator in the same order), then b = f(x₁) − a·x₁, then f(x) as a line in x. Picture: a read-only GridPlacer with the model line y = 3x − 4 through A(1 ; −1) and B(3 ; 5). Slips: mut.affine_slope_inverted (Δx/Δy), mut.affine_intercept_sign (b with + a·x₁). −1,5x + 4 finishes too.
- af1Q1b: replace x by 6 with the multiplication kept (pick), the value line, f(6) = −5 (pick). Picture: FunctionPlot of k(x) = −5/2 x + 1 with the point at 4. Slips: af1_replace_add, af1_image_antecedent.
- af1Q1b2: the same at 1/3 (−1/2 + 4 = 7/2). Picture: the same k with the point at 1/5.
- af1Q1c: the equation f(x) = 10 (pick), the chain of ⇔ to x = −4, the sentence (pick). Picture: FunctionPlot of k(x) = 2/3 x − 1 with its point at height 5. Slip: af1_image_antecedent (f(10) computed).
- af1Q1c2: the same with 0 (x = 8/3); watch the sign of 4 moved.
- af1Q1d: a recalled (−3/2, value line), the rule f(x) − f(x′) = a(x − x′) (pick), then −3/2 × (103 − 100) = −9/2 (the bare value is not credited). Picture: FunctionPlot of k(x) = 7x − 60 between 10 and 12. Slips: af1_rule_sum, af1_compute_both, mut.affine_difference_order.
- af1Q2: as 1a for g from A(−2 ; −9) and B(4 ; 6) (a = 5/2, b = −4). Picture: GridPlacer with y = −2x + 4.
- af1Q3a: (OJ) is x = 0, (OI) is y = 0 (pick), g(x) = 0 solved (x = 8/5), the four points (pick). Picture: GridPlacer with y = 3x − 7 and its two axis points. Slips: af1_root_on_oj, af1_axis_swap.
- af1Q3b: two points of D (pick), D and Δ drawn on the grid (comp CurveDraw / place1), sécantes because −3/2 ≠ 5/2 (pick). Picture: GridPlacer with y = −2x + 5. Slip: af1_one_point. No similar questions (a drawing).
- af1Q4a: equal the two expressions of y (pick), the system lines to S = {(2 ; 1)} (sys_solve), the check in both equations (pick). Picture: GridPlacer with y = x − 1 and y = −2x + 17 meeting at M(6 ; 5). Slips: af1_point_one_line, af1_check_one.
- af1Q4b: the reading on the drawing, x ≥ 2 (pick), the chain of ⇔ with the sign change, S = [2 ; +∞[ (pick). Picture: GridPlacer with y = −x + 8 and y = 2x − 7. Slips: af1_read_above, af1_open_bound.
- af1Q5a: as 1a for h, b = h(0) = 3 read at once. Picture: GridPlacer with y = 3x − 1.
- af1Q5b: h(x) = g(x) written in full (pick), the chain to 3 = −4 and S = ∅, then parallel and foreseeable (same a, different b) (pick). Picture: GridPlacer with y = 3x − 1 and y = 3x + 2. Slips: af1_empty_zero, af1_secant.

Builder scripts: `b24-aff1/` in the coordinator's notes folder (`./run.sh 3`). Stages 1 to 3 pass with `--fast` (2026-12-12).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
