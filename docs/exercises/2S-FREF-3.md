# 2s-fref-3

- Chapter: `2s-sc.fonctions-de-reference` (Fonctions de référence, year 2s, sciences)
- Subject: analysis (shared: no `section` line, as 2s-fref-1)
- Source: our own exercise, `docs/exercises/2sc/T2_CH04_FONCTIONS_DE_REFERENCE.md#exercice-3` (values checked by `docs/exercises/2sc/check_t2_ch04.py`)
- Batch D5 (`docs/content/D_BATCH5.md`), pieces B2.4 (`ref_curve` hyperbola, `fn_variation_def`), B2.2 (`poly_sign` on TableBuilder), B1 (`letter_lines` in a and b), pack C (`curve_draw`)
- Models in the app: `2s-fref-1`, `2s-gen-1` (shape and builder scripts); `2s-fref-2` (the lens hyperbola, same chapter) for the hyperbola cards
- Question ids: prefix `fr3` (`fr3Q1a` … `fr3Q4c2`)
- Builder scripts: `fr3/` in the coordinator's notes folder (`./run.sh <stage>`); edit `q.py`, `mis.py`, `help_a.py`, `help_b.py`, never the JSON

## Stage 0: the plan

Parallel batch: nothing new, defaults used. Every template below is built (B2.4, B2.2, B1, pack C); no component, engine function or schema field is added.

### The exercise, as printed

Le plan est muni d'un repère orthonormé (O, i, j). Soit f la fonction définie par f(x) = (2x + 1)/(x − 1), et 𝒞 sa courbe représentative.

1. a) Déterminer l'ensemble de définition D de f. b) Montrer que pour tout x de D : f(x) = 2 + 3/(x − 1). c) En déduire que 𝒞 est une hyperbole dont on précisera le centre Ω et les asymptotes.
2. a) Montrer que pour tous réels a et b de D : f(a) − f(b) = 3(b − a)/((a − 1)(b − 1)). b) En déduire le sens de variation de f sur ]−∞, 1[ et sur ]1, +∞[. Dresser le tableau de variation de f.
3. Recopier et compléter le tableau de valeurs (x = −2, −1, 0, 2, 3, 4), puis tracer 𝒞 et ses asymptotes.
4. Soit D' la droite d'équation y = x − 1. a) Tracer D' dans le même repère. Lire graphiquement les coordonnées des points d'intersection de 𝒞 et D'. b) Retrouver ces points par le calcul. c) Montrer que pour tout x de D : f(x) − (x − 1) = x(4 − x)/(x − 1). En déduire la position relative de 𝒞 et D'.

### The numbers (engine; probes in `fr3/p1.json`, every graph builds and the right lines credit)

| Board q | Paper | Engine | Result |
|---|---|---|---|
| fr3Q1a | 1.a | `fn_equiv` x − 1 = 0 | x = 1, D = ℝ \ {1} (pick, rule 16: no ≠ key) |
| fr3Q1b | 1.b | `fn_rewrite` (2x + 1)/(x − 1) → 2 + 3/(x − 1), exclude 1 | identity |
| fr3Q1c | 1.c | `ref_curve` hyperbola, centre [1, 2] | Ω(1 ; 2), x = 1, y = 2 |
| fr3Q2a | 2.a | `letter_lines` a, b, names f, ref f(a) − f(b), target 3(b − a)/((a − 1)(b − 1)), exclude 1 | identity in a and b |
| fr3Q2b | 2.b | `fn_variation_def` decreasing strict on ]−∞ ; 1[ and ]1 ; +∞[ | f(a) > f(b) on each; table with ‖ at 1 (pick) |
| fr3Q3 | 3 | `curve_draw` two branches, grid x [−4 ; 6], y [−3 ; 7], stepY 1/2 | f(−2) = 1, f(−1) = 1/2, f(0) = −1, f(2) = 5, f(3) = 7/2, f(4) = 3; asymptotes x = 1, y = 2 |
| fr3Q4a | 4.a | `curve_draw` D' through (0 ; −1) slope 1, then A, B on 𝒞 | A(0 ; −1), B(4 ; 3) |
| fr3Q4b | 4.b | `fn_equiv` f(x) = x − 1, exclude 1, set | x(x − 4) = 0, S = {0 ; 4}; A(0 ; −1), B(4 ; 3) (pick) |
| fr3Q4c | 4.c.i | `fn_rewrite` g(x) = f(x) − (x − 1) → x(4 − x)/(x − 1), exclude 1 | identity |
| fr3Q4c2 | 4.c.ii | `poly_sign` factors x, 4 − x, x − 1 (den), start x(4 − x)/(x − 1) > 0 | table + S = ]−∞ ; 0[ ∪ ]1 ; 4[ (𝒞 above D'); below on ]0 ; 1[ ∪ ]4 ; +∞[ |

The engine agrees with the official correction everywhere.

### The steps (plan cards)

- 1.a: the condition (pick: x − 1 ≠ 0), the forbidden value (line x − 1 = 0 ⇔ x = 1), D (pick).
- 1.b: the idea (pick: same denominator), the calculation (line from f(x) to 2 + 3/(x − 1)), conclusion (pick: for x ≠ 1).
- 1.c: the centre (two value lines), the asymptotes (value lines), conclusion (pick).
- 2.a: the idea (pick: write f(a) = 2 + 3/(a − 1)), the calculation (line in a and b), conclusion (pick).
- 2.b: on ]−∞ ; 1[ (relation line f(a) > f(b)), on ]1 ; +∞[ (the same), the table (pick, ‖ at 1).
- 3: what to place (pick: the six values), the points (GridPlacer), the asymptotes (GridPlacer), the reading (pick: two branches, symmetric about Ω).
- 4.a: what to draw (pick), D' (GridPlacer: a point and «avance 1, monte 1»), the two intersection points (GridPlacer), the reading (pick).
- 4.b: start (pick: multiply by x − 1, x ≠ 1), the ⇔ chain to S = {0 ; 4} (line), the points with their ordinates (pick).
- 4.c.i: the idea (pick), the calculation (line), conclusion (pick).
- 4.c.ii: the values (pick: 0, 1, 4 with ‖ at 1), the sign table (TableBuilder: x row, the rows x, 4 − x, x − 1, then g(x)), «𝒞 au-dessus» as a ⇔ chain to the set (line), the position (pick).

### Defaults chosen (parallel batch, no owner question)

- 3 is one board question: the table of values is checked through the placed points (each y is the engine's f(x)); `tbl_values` has only two cards (a plan needs three), so it is not used.
- The variation table of 2.b stays a pick (B2.4 default); TableBuilder is used for the sign table of 4.c.
- f(x) − (x − 1) is named g on the board (a rewrite line starts from a name).
- 4.c is split in two board questions (identity; sign table and position).
- 𝒞 is written C in math (KaTeX refuses \mathcal).

## Decisions

## Open questions

## Tutor notes

- **1.a (fr3Q1a, domain).** The only forbidden value is where the denominator x − 1 is zero; a student who also forbids the numerator's zero (fr3_forbidden_numerator) is helped by a FunctionPlot of f with the vertical asymptote x = 1 drawn: the curve crosses the x-axis at −1/2 with no hole.
- **1.b (fr3Q1b, a + b/(x − 1)).** Show the division «2x + 1 = 2(x − 1) + 3» as a line to fill; the FunctionPlot of 2 + 3/(x − 1) laid over f shows they are the same curve. Watch fr3_add_denominators.
- **1.c (fr3Q1c, centre and asymptotes).** From f(x) = 2 + 3/(x − 1) read x = 1 and y = 2; a FunctionPlot with the two dashed asymptotes and the centre Ω(1 ; 2) marked. If the student swaps them (fr3_axes_swapped), point at which line is vertical.
- **2.a (fr3Q2a, f(a) − f(b)).** Keep the order f(a) − f(b) (fr3_difference_order); the line 3(b − a)/((a − 1)(b − 1)) is checked by the engine on its letters.
- **2.b (fr3Q2b, variations).** Decreasing on ]−∞ ; 1[ and on ]1 ; +∞[ separately, never on the union (fr3_decreasing_on_union): a FunctionPlot with two points taken one each side of 1 shows f(0) = −1 < f(2) = 5. The table is a pick; the double bar at 1 is its point (fr3_table_no_bar).
- **3 (fr3Q3, drawing C).** GridPlacer: asymptotes first, then the six points in decimals (−2 ; 1), (−0.5 ; 0), (0 ; −1), (2 ; 5), (3 ; 3.5), (4 ; 3). If a point is missing its ordinate (fr3_point_no_ordinate), compute it with 2 + 3/(x − 1).
- **4.a (fr3Q4a, the line D′).** GridPlacer with D′ through A(0 ; −1) and B(4 ; 3), typed (D) on the grid; the two crossing points with C are visible on the drawing.
- **4.b (fr3Q4b, f(x) = x − 1).** Cross-multiply only after stating x ≠ 1; the roots 0 and 4 both pass (fr3_forbidden_kept if a student keeps 1). Check them on the 4.a drawing.
- **4.c (fr3Q4c, g = f − (x − 1)).** Common denominator to x(4 − x)/(x − 1); the engine checks the line. A FunctionPlot of g is a fair picture if the student is lost.
- **4.c second part (fr3Q4c2, sign and position).** TableBuilder with the rows x, 4 − x, x − 1 (double bar at 1); g > 0 on ]−∞ ; 0[ ∪ ]1 ; 4[ means C above D′ there (fr3_position_reversed if read the other way). The 4.a drawing confirms it.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
