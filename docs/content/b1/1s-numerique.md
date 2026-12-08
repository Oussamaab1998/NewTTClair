# B1 map: 1s-numerique (1ère année, numbers, algebra, functions, systems, statistics)

Map: `docs/content/b1/1s-numerique.json`. Index: `docs/exercises/index/1s-numerique.json` (23 exercises, none `app:`). Sources read: `docs/exercises/1s/CH09_ACTIVITES_NUMERIQUES_I.md` to `CH16_EXPLOITATION_INFORMATION.md`. Checked with `python3 -I tools/content/gaps.py`: 0 map errors.

Mapper, 2026-12-07, against `B1_CAPABILITIES.md` rules 1 to 20.

## Counts

- 221 questions in 23 exercises.
- `ok`: 34. `extend`: 8. `missing`: 179.

The `ok` questions are the ones the analysis lines already play:
- first-degree equations and inequations with one condition as the answer (`have:tpl.fn_equiv`): antécédents, «résoudre par le calcul», the tariffs;
- printed «Montrer que» identities in x (`have:tpl.fn_rewrite`) and in n (`have:tpl.int_lines`);
- «Tracer D» (`have:tpl.fn_sketch`, rule 17);
- one interpretation card (`1s-info-1` 6b).

## The 10 most used `need:` / `new:` ids

| id | questions | exercises |
|---|---|---|
| `need:tpl.numbers` | 39 | 10 |
| `need:line.exact_real` | 26 | 8 |
| `need:engine.arith` | 25 | 4 |
| `need:tpl.fn_value` | 23 | 11 |
| `need:line.letters` | 22 | 8 |
| `need:tpl.integers_basic` | 21 | 3 |
| `need:engine.stats` + `need:tpl.stats_one` | 19 each | 2 |
| `need:tpl.polynomial` | 17 | 5 |
| `need:line.system` | 17 | 3 |
| `new:tpl.affine_function` | 15 | 5 |

The others:

| id | questions |
|---|---|
| `need:proof.reasons_lower` | 12 |
| `need:line.solution_set` | 12 |
| `need:comp.StatsDistribution` | 6 |
| `need:tpl.absolute_value` | 5 |
| `need:tpl.curve_draw` | 5 |
| `need:line.param` | 5 |
| `need:line.relation_const` | 4 |
| `new:num.long_division` | 3 |
| `need:comp.TableBuilder` | 3 |
| `need:comp.IntervalBuilder` | 2 |
| `need:tpl.areas` | 1 |
| `need:engine.geo2d` | 1 |

New ids:
- `new:tpl.affine_function`: a linear or affine function from data:
  - the coefficient and the ordonnée à l'origine from one or two images, or from points of its graph;
  - f(x) − f(x′) = a(x − x′);
  - a family h_m: linear, constant, parallel, through a point.
  
  It is close to `need:tpl.analytic_geometry` («equation of a line»), but it is a function chapter of algebra with no figure. B2 may merge them.
- `new:num.long_division`: «poser la division» digit by digit. The quotient digits and remainders are checked. It covers the repeating block, the digit of rank n (a division by the period) and «décimal ou non». Used in 3 questions of 2 exercises.

## Buildable today

None. Every exercise has at least one `missing` question.

Exercises that are nearly playable: `1s-eq-2` misses only `need:tpl.fn_value` (A(15), B(15), C(15)). `1s-lin-2` misses `need:tpl.fn_value` and `need:tpl.numbers` (one percentage question).

Greedy order inside this unit:
1. `tpl.fn_value` unlocks `1s-eq-2`.
2. `tpl.numbers` unlocks `1s-lin-2`.
3. `tpl.polynomial` unlocks `1s-alg-2`.
4. `line.solution_set` unlocks `1s-alg-1`.
5. `tpl.absolute_value` (after `TableBuilder` and `exact_real`) unlocks `1s-eq-1` and `1s-eq-3`.

The arithmetic and statistics exercises (`1s-num1-*`, `1s-info-*`) need their engines first. The systems exercises (`1s-sys-*`) need `line.system`.

## How I mapped (choices another mapper should know)

- **Équations and inéquations with one condition as the answer** (x = 28/3, x ≥ −6, −2 < x < −3/2, antécédents): `have:tpl.fn_equiv` + `have:line.equiv_x`, `ok`. «S = …» stays a pick (rule 16).
- **Two solutions or a union** (equation produit, |x + 1| > 2, S = ∅): `need:line.solution_set`.
- **Images f(a), E(0), A(15), «le point appartient-il à D»**: `need:tpl.fn_value` + a value line. No template computes a plain value today (rule 6).
- **Développer / Factoriser** when the form is the answer (not printed): `need:tpl.polynomial`, as the list names it. A printed «Montrer que … = …» is `have:tpl.fn_rewrite`, `ok`.
- **Modelling an expression** (A(x) = 4x, B(x) = 30 + 2.5x): `extend` on `fn_rewrite`. The formula is the answer, and fn_rewrite prints its target as piece chips (`printed: [ref, target]` in `src/method/templatesFunction.ts`). It needs a «not printed» option.
- **Numbers with √** (m√3, rationalising, comparisons, encadrements of √3 − 1): `need:tpl.numbers` + `need:line.exact_real` (rule 19). A comparison or ordering proof adds `have:proof.chain` + `need:proof.reasons_lower` (the rules of order).
- **Arithmetic** (decomposition, PGCD / PPCM, Euclid, irreducible fractions, divisors, chiffres inconnus): `need:engine.arith` + `need:tpl.integers_basic`. I put Euclid's ladder under `tpl.integers_basic` (1ère), not `tpl.euclid_bezout` (bac). Proofs use `have:proof.reasons`: the bac arithmetic cards (`ar.premier-test`, `ar.pgcd`, `ar.divisibilite-combinaison`) look usable in 1ère.
- **Identities in n** (`1s-num1-3` 2a, 2b, 3a: (2n + 90)/n = 2 + 90/n, 7 × 2³ⁿ⁺¹ + 8ⁿ⁺¹ = 22 × 8ⁿ): `have:tpl.int_lines` + `have:line.expr_n`, `ok`.
- **Letters**: the coefficient a of f(x) = ax («−4a = 6»), m alone, and identities in a and b or x and y: `need:line.letters`. A line with x and m together (h_m(x), the point N(m + 1, 2m), the system (Tm)): `need:line.param`. A sum and product given (a + b = 5, ab = 3) and x + y = 9 as a constraint: `need:line.relation_const` too.
- **«Tracer D»**: `have:tpl.fn_sketch`, `ok` (rule 17). **«Résoudre graphiquement», «lire K»**: `need:tpl.curve_draw` + `have:comp.FunctionPlot`. When the paper asks «graphiquement, puis par le calcul», I split the question (`4b.i` graph, `4b.ii` calculation), so the calculation shows as `ok`.
- **Double inequalities on an interval** (3/2 ≤ 5 − 2x ≤ 3 for x ∈ [1, 7/4]): `have:tpl.fn_relation`, `extend`, as the list says for «a ≤ … ≤ b».
- **|…| in a ⇔ chain** (|2x − 5| ≤ 3, |x − 1| ≤ 3): `extend` on `fn_equiv` + `have:key.functions`. The parser reads abs, but I found no test of abs in a relation chain. Dropping | | on an interval (|x − 2| = 2 − x) is `need:tpl.absolute_value`: fn_rewrite cannot do it, because the identity is not true for every x.
- **Statistics**: `need:engine.stats` + `need:tpl.stats_one` on every question. `need:comp.StatsDistribution` when the student draws or reads the diagram: bars, histogram, cumulative curve, median read graphically, time series.
- **Percentages and indices**: `need:tpl.numbers` (percentages, proportionality, arrondis).
- **Split questions**:
  - `3b.i` / `3b.ii`: a value, then a proof.
  - `6a.i` / `6a.ii`: the ⇔ chain, then the interval drawn on a line.
  - `2.i` to `2.iii`: the three systems of `1s-sys-3`.
  - `B4.i` / `B4.ii`: the drawing, then the percentages.

## What does not fit the scheme

- **Drawing an interval on a graduated line** (`1s-num2-1` 6a.ii, `1s-num2-2` 4a.ii): `need:comp.IntervalBuilder`. I used the `drawing.interval_on_line` type.
- **Huge exponents** (`1s-num2-3` 1b: a²⁰²⁶ × b²⁰²⁵): no line can check this by evaluating, even with `exact_real`. The judge must accept the rule (ab)ⁿ = aⁿbⁿ as a step, or evaluate symbolically.
- **Relative integers in a ⇔ chain** (`1s-eq-1` 4e: the integers n with E(n) ≤ 0, answer n = −2): `have:line.equiv_n` reads whole numbers. Its letters take a `min`, but a negative min was never tried. I wrote `extend`.
- **Couples of naturals** (`1s-sys-2` 3a: b + 5n = 23): b is not one of the int letters n, k, m. I used `need:engine.arith` + `need:line.letters`.
- **Choosing «the best form»** of E(x) to compute E(0), E(−1), E(4) is a card per value. The value itself still needs `need:tpl.fn_value`.
- **Area of a triangle in a repère** (`1s-aff-3` 1c.ii): `need:tpl.areas` + `need:engine.geo2d`, borrowed from geometry.

## `have:` ids that do not do what the list says (for this unit)

- **`have:tpl.fn_rewrite`** always prints its target as piece chips. The list says it serves «factorising to a printed form», and that is true. But it cannot serve «Développer», «Factoriser» or «Exprimer en fonction de x», where the form is the answer: the chips would show the answer.
- **`have:tpl.fn_sketch`** has cards for symmetry, an asymptote and a top value. For a straight line («Tracer D»), none of them applies. Rule 17 makes the question `ok`, but on the board there is nothing to check before the drawing, only points found in earlier questions.
- **`have:key.reals`** has no √ key, as the geometry pilot also found. So «g(√8) = √2 × √8 = 4» or «(√3 − 1)(√3 + 1) = 2» cannot be typed, even when the value is a whole number.

## Remarks for B2

1. **`need:tpl.numbers` is the 1ère algebra backbone**: 39 questions in 10 of 23 exercises. With `need:line.exact_real` (26), it carries most of chapters 9 and 10.
2. **`need:tpl.fn_value` is small and unlocks a lot.** It appears in 23 questions of 11 exercises (images, points on a line, coordinates of an intersection). It is the first piece of the greedy order.
3. **Remark 8 of the geometry pilot applies here too.** Constant rewritings with √ («Montrer que a² = 4 − 2√3») might already pass on `fn_rewrite` + `line.expr_x`, because the line compares samples and has no x. I did not count on it (rule 19), but a quick test could turn about 6 questions into `extend`.
4. **`need:line.system` (17 questions) is the whole of chapter 15.** The graphical side of systems needs `need:tpl.curve_draw`.
