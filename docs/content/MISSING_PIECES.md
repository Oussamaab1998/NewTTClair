# Missing pieces and build order (D128, steps B2 and B3)

Plan: `docs/CONTENT_PLAN.md`, phase B. Step B1 mapped every question of every exercise against the board as it is today. The 14 maps are in `docs/content/b1/`, and the capability list is `docs/content/B1_CAPABILITIES.md`. This file merges the maps into one list of missing pieces, groups the pieces into packs, and puts the packs in a build order. Each pack has a pilot exercise.

Regenerate the numbers:
- `python3 -I tools/content/gaps.py --write` checks the maps and writes `docs/content/b1/GAPS.json`.
- `python3 -I tools/content/packs.py` prints the pack table below.
- `python3 -I tools/content/packs.py --greedy` prints the order by unlocks per size.

## 1. Where we stand

| | |
|---|---|
| Questions mapped | 2866 in 299 exercises: every own and real-bac exercise of phase A. The 37 app exercises are already built. |
| Status | 613 ok, 93 extend (a small fix to a piece we have), 2160 missing |
| Buildable today | 13 exercises, every question `ok` or `extend` |
| Missing pieces | 77: 6 engines, 14 line kinds, 2 keys, 1 number tool, 1 proof tool, 41 templates, 12 components |
| Size of all of it | about 180 points. S = 1, M = 2.5, L = 5. One point is roughly one build session; this is a guess, to compare packs, not a schedule. |

The pieces used most, by the number of exercises they block:

| Piece | Exercises | Questions | What it is |
|---|---|---|---|
| `line.exact_real` | 124 | 368 | non-fraction exact values in lines: √, π, ln 2, e² |
| `line.letters` | 112 | 262 | lines in letters other than x (a, b, y, t, θ) |
| `proof.reasons_lower` | 73 | 394 | reason cards for 1ère to 3ème (Thalès, angles, parallels) |
| `line.vector` | 66 | 363 | vectors: AB→, Chasles, coordinates, colinearity |
| `engine.geo2d` | 63 | 541 | the plane-figure engine |
| `comp.GeometryCanvas` | 57 | 85 | the figure on screen, with points the student acts on |
| `line.solution_set` | 56 | 97 | S = {…}, intervals and unions, «x = a ou x = b» |
| `tpl.geo_claims` | 53 | 207 | parallel, perpendicular, collinear… checked by the engine |

Half of the bac-year exercises are blocked only by analysis pieces. Geometry blocks most of 1ère to 3ème.

## 2. Pack 0: quick fixes to pieces we have (before any pack)

These come from the 93 `extend` rows and from reading the code. Each is small. One of them was a bug. Started 2026-12-07, after your yes (B4).

| # | Piece | Fix | Status |
|---|---|---|---|
| 0.1 | `fn_derivative`, `fn_tangent` | **Bug.** The load check of the derivative compared only at −2, −0.7, 0, 0.4 and 1.3. Where f is not defined (ln x at x ≤ 0), the NaN comparisons passed, so a wrong target could load silently. Now it compares at about 36 points where f is defined, and refuses when fewer than 4 remain. | **done.** One built exercise needed a fix: a similar question of bac2025c-ex2 had a pole at −2 that it did not name in `exclude`. Its derivative was right. |
| 0.2 | expression lines | they sampled all of [−10, 10], even for a form true only on an interval | **done:** `on` (lines are sampled only there, enough points even on [1, 7/4]) |
| 0.3 | `fn_relation` | a double inequality a ≤ f(x) ≤ b; an equality on an interval | **done:** `lower` + `lowerRel`, the second half on a new card `bound`; the equality is `fn_rewrite` with `on` |
| 0.4 | `fn_variation` | a second extremum; a function defined in pieces | **done:** `top2`, `at2`, and `expr2` for the other piece, on a new card `top2`. This replaces question 3 of section 6: no card workaround needed. |
| 0.5 | `fn_rewrite` | an `on` interval; a form that is not printed | **done:** `on`, `given: false` |
| 0.6 | `fn_derivative` | the derivative's name: f″, (f⁻¹)′ | **done:** `derivative` |
| 0.7 | `fn_encadrement`, keys | β, not only α | **done in pack B1** (2026-12-07): `fn_encadrement` takes `constant: "β"`; the β key replaces α on that step's pad; α stays the default |
| 0.8 | `fn_tangent` | a tangent from given values, with no expression | **done** with 0.9: any g with those values, `hidden: true` |
| 0.9 | analysis templates | they print their function; an annex curve needs a hidden one | **done:** `hidden: true` (fn_limit_lines, fn_tangent, fn_variation, fn_rewrite, fn_derivative) |
| — | `fn_equiv` | three cases marked «never tried»: \|…\| on a chain, a √2 coefficient, an empty truth set | **already worked**; now tested |
| 0.10 | `tree_complete`, `tree_reverse` | the letters A/F are fixed; an `events` argument, and a P(Ā) card | **done:** `events`, `notFirst`, `notSecond`; `notA: true` on `tree_from_urn`. The AI's tree notes now use the paper's letters too. |
| 0.11 | `law_given` | a `var` ask | **done:** E(X²) then V(X), exact |
| 0.12 | `int_lines`, `readLetters` | refuse a negative minimum (k ∈ ℤ); the grid runs only min to min + 10 | **done:** any whole min, a `max`; double inequalities in n already read |
| 0.13 | counting templates | a subtraction card, a second «choose» step, Vandermonde, a ratio card, p(E) for a general event | **done:** `atLeastOneOf`, `ratio` (count_product), `chosen2`, `kind: "vandermonde"`, `when` (num_same). New step names in French and derja (not yet read by the teacher). |
| 0.14 | `key.reals` | no √ or π key | in pack A |
| 0.15 to 0.17 | `num_law`, `binomial`, `urn_*` | whole-number values only; fractional p only, n ≤ 150; two colours only | **dropped from Pack 0:** no mapped question needs them beyond what `need:tpl.law_general` and `need:tpl.count_two_urns` (pack M) already cover |

**Result (2026-12-07):** 63 of the 93 `extend` rows are now `ok`, with «Pack 0 (…)» at the start of their note (613 → 676 ok). The 30 left need a piece of a pack: a plain value (`tpl.fn_value`, pack A), β (B1), a sequence or a polynomial step. Tests: `src/method/pack0Analysis.test.ts` and the Pack 0 tests in the tree, law, count and D126/D127 test files. `npm run check`: everything passes except the two ExamPaperScreen timeouts, which fail the same way before Pack 0.

## 3. The packs, in the recommended order (B3)

Each pack is the set of pieces that one family of exercises needs together. An exercise usually needs several pieces at once, so packs are ranked as a whole, not piece by piece.

How to read the table:
- **Size** is the pack's own size; **Size so far** adds up the packs before it.
- **New** counts the exercises this pack makes fully buildable. **Ready** counts every own exercise buildable after the pack. **Bac year** is how many of the ready ones are Bac exercises (out of 100).
- **Slots ≥ 1** and **Slots ≥ 3** count chapter slots (out of 178) with at least 1 or 3 playable exercises, the 37 app exercises included. Today: 44 and 10.

| # | Pack | Size | Size so far | New | Ready | Bac year | Slots ≥ 1 | Slots ≥ 3 | Pilot | Mockup first |
|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **A exact values** | 8.5 | 8.5 | 6 | 19 | 3 | 54 | 12 | `4sab-ln-2` x² − 1 + ln x, oblique asymptote | — |
| 2 | **B1 letters and sets** | 11 | 19.5 | 6 | 25 | 4 | 57 | 17 | `3s-aa-lim-4` piecewise continuity with √ | — |
| 3 | **C analysis completion** | 13.5 | 33 | 24 | 49 | 19 | 70 | 41 | `4s-aa-pri-1` primitives | curve drawing (`curve_draw`) |
| 4 | **M probability additions** | 5.5 | 38.5 | 7 | 56 | 24 | 73 | 49 | `4s-ps-proba-2` a die and two urns | — |
| 5 | **E sequences** | 13.5 | 52 | 15 | 71 | 29 | 85 | 57 | `4sab-sui-2` homographic sequence | SequenceExplorer |
| 6 | **D integrals** | 12.5 | 64.5 | 18 | 89 | 47 | 88 | 67 | `4sab-int-5` integrals without ln or exp | AreaUnderCurve |
| 7 | **B2 algebra templates** | 16.5 | 81 | 31 | 120 | 53 | 97 | 81 | `2s-t1-ch02-1` the trinôme | TableBuilder, IntervalBuilder |
| 8 | **F trigonometry** | 7.5 | 88.5 | 13 | 133 | 54 | 104 | 89 | `3s-gp-tr-6` sin a = 3/5 | TrigCircle |
| 9 | **G plane geometry** | 28 | 116.5 | 40 | 173 | 55 | 116 | 108 | `1s-thales-2` two poles and two cables | GeometryCanvas, PointPlacer |
| 10 | **H transformations** | 7.5 | 124 | 33 | 206 | 63 | 130 | 121 | `2s-t1-ch07-3` images of a point, a line, a circle | LocusTracer |
| 11 | **J complex** | 15 | 139 | 17 | 223 | 76 | 139 | 131 | `4s-ct-cpx-1` second-degree equation, square | ComplexPlane |
| 12 | **K arithmetic** | 16 | 155 | 23 | 246 | 84 | 148 | 141 | `3s-discret-ari-1` division, gcd, lcm | ArithBoards |
| 13 | **I space** | 12.5 | 167.5 | 33 | 279 | 92 | 167 | 159 | `3s-esp-vec-1` true or false in a cube | SolidViewer |
| 14 | **L statistics** | 8.5 | 176 | 14 | 293 | 97 | 176 | 165 | `4s-ps-stat-1` cloud, r, least squares | StatsDistribution |
| 15 | **N matrices and logic** | 3.5 | 179.5 | 6 | 299 | 100 | 178 | 167 | `4s-ea-matrices-1` inverse, 3×3 system | — |

Every pilot was checked: it becomes buildable exactly when its pack is done.

«Mockup first» means a new screen. Per phase C (C1, C2), it gets a canvas and your yes before it is built. Those are 12 components plus the curve-drawing step.

At the end, 11 slots still have fewer than 3 exercises. These are mostly the faded chapters, which get 1 exercise each by A2.

### Why this order, and the other one

- **Bac first (recommended).** Packs 1 to 6 are analysis, probability, sequences and integrals. By pack 6 (about 65 points, a third of the work), 47 of the 100 Bac-year exercises are ready, and 67 slots have 3 exercises. These are the classes people pay for (`launch-and-pricing-plan`), and the pieces reuse what the board already does well.
- **Cheapest unlocks first** (`--greedy`): A, M, E, B1, C, B2, F, D, N, K, G, H, I, L, J. It reaches more exercises slightly earlier in 1ère to 3ème, but integrals and complex numbers come late, and those are the Bac Maths core.
- Plane geometry (G) is the biggest pack (28 points), and it unlocks the most exercises (40, then 33 more with H). It is placed after the analysis packs because it needs the largest new screen.

## 4. The pieces of each pack

Size, then the exercises and questions that need the piece. The full description of each id is in `B1_CAPABILITIES.md`.

**A exact values** (8.5)
- `line.exact_real` (M; 124 ex, 368 q): exact non-fraction values in lines.
- `tpl.fn_value` (S; 38, 61): a plain value step: f(a), f′(a), «G ∈ (T)».
- `tpl.numbers` (S; 35, 106): radicals in simplest form, π, powers, scientific notation.
- `line.rounded` (S; 9, 31): a checked approximation «à 10⁻³ près».
- `key.more_functions` (S; 4, 6): arctan, ⁿ√, log₁₀.
- `key.floor` (S; 2, 5): E(x).
- `tpl.affine_approx` (S; 1, 1): f(a + h) ≈ f(a) + f′(a)h.

**Pack A result (2026-12-07), built, not committed:**
- Built: `line.exact_real` (an expr line with `exact: true`: no x, compared at 10⁻¹², the calculator pad + √ π e power ln), `tpl.fn_value` (template `fn_value`), `line.rounded` (`round` on `fn_value` / `num_exact`, card `approx`), `key.floor` and tan⁻¹ + log (`have:key.rare_functions`), the number part of `tpl.numbers` (template `num_exact`); `fn_variation` takes `topExact` / `top2Exact` and `fn_tangent` takes `at: "e"` and `valueExact`. Code in `src/method/templatesValue.ts`, tests in `src/method/packA.test.ts`.
- Changed for the student: a `slopeExact` tangent step is now an exact line, so it gets the calculator with √ instead of the x pad (`3s-se-fonctions-trigo-ex1`, still Ready).
- Left: `tpl.affine_approx` (its question also needs `line.letters`), arccos / arcsin (their questions need geometry, pack G), ⁿ√ (x^(1/n) works), scientific notation, percentages and encadrements of `tpl.numbers`, `round` inside the tree / law templates.
- Maps: 754 rows ok (was 676), 5 rows `extend` with «Pack A: …» (claims with < between constants, rounding after a tree), buildable exercises 13 → 18 (extends aside). The pilot `4sab-ln-2` is fully ok.

**B1 letters and sets** (11)
- `line.letters` (S; 112, 262): lines in a, b, y, t, θ.
- `line.solution_set` (M; 56, 97): S = {…}, intervals, unions.
- `line.param` (L; 33, 65): x and a parameter together, fₙ(x), m.
- `line.relation_const` (M; 9, 19): α with f(α) = α used inside lines.

**Pack B1 result (2026-12-07), built, not committed:**
- Built: `line.relation_const` (`letter_lines` `constants`: α the one zero of g on [a, b], φ by its value, or a and b by `cases` where every case must hold; new template `num_claim` for claims between numbers with no x; `fn_equiv` / `fn_relation` `constants`; β = `fn_encadrement` `constant`, Pack 0 item 0.7), `line.letters` (`letter_lines` `letters` with `on` and printed `names`; `fn_equiv` / `fn_relation` `variable`; `fn_limit_lines` `variable` for lim(λ→…), lim(h→0)), `line.solution_set` (`src/engine/intervals.ts`, `sameTruthSet` on «P ou Q», `fn_equiv` `set: true`: «x = a ou x = b», ∈, `S = …` with lists, intervals, ∪, ∅, ℝ, ℝ \ {…}, finished on a solved form), `line.param` (`letter_lines` with x and the parameter, `whole` letters, `derivativeOf`; `fn_limit_lines` `param: {name, values}`, judged at every value). Keys: the step's letters, the constants, β, and two set rows on a `set: true` step only. Code in `src/method/templatesLetters.ts`, `lineLetters.ts`, `src/engine/intervals.ts` and the line readers; tests in `src/method/packB1.test.ts` (42).
- Changed for the student: nothing in the existing exercises (every new argument is optional; the wide suite is unchanged).
- Left: capital letters as unknowns (`new:line.capital_letters`), claims in two letters under a constraint (`new:line.letters_constraint`), a parameter in the limit point x → n (`new:line.param_point`), sums of s terms written with «…» (`new:line.sum_terms`), the image of an interval f(I) (`new:line.image_interval`), φ(0) of an unknown φ (`new:line.unknown_function`), a limit with two parameters (3s-aa-lim-2 1a, `extend`), the domain line «D = ℝ \ {…}» (a pick, rule 16), a key for ℝ \ {…} (it reads, the rows are full).
- Maps: 830 rows ok (was 754), 26 `extend` (was 30), buildable exercises 18 → 22 extends aside (3s-aa-lim-4, the pilot; 3s-aa-nd-4, 3s-aa-nd-5, 4sab-exp-1), 21 with no extend (was 15). 3s-aa-cont-5 and 3s-aa-lim-5 stay blocked by the constraint and the limit point; the other B1 exercises of the greedy order wait on `tpl.curve_read` or `tpl.analysis_small`.

**C analysis completion** (13.5)
- `tpl.curve_read` (M; 19, 47): graded reading of a given curve.
- `tpl.analysis_small` (M; 15, 20): extension by continuity, continuity or derivability at a point. Narrow it: one-sided derivability is already played by `fn_limit_lines`.
- `tpl.curve_draw` (M; 12, 14): «Tracer (C)» with placed key points. Mockup first.
- `tpl.reciprocal` (M; 7, 23): f⁻¹, (f⁻¹)′, the symmetric curve.
- `tpl.primitive` (S; 7, 19): a primitive, checked by F′ = f.
- `tpl.diffeq` (M; 3, 10): y′ = ay + b, y″ + ω²y = 0.

**Pack C result (2026-12-08), built, not committed:**
- Plan: `docs/content/C_PACK_PLAN.md` (what he types or picks, the args, the engine function, the rows, the choices).
- Built: `tpl.primitive` (judged up to a constant by F₀′ = f: new `ExprSpec.upToConstant`; with a condition F(a) = b, k and THE primitive judged exactly), `tpl.diffeq` (y′ = ay + b(x), y″ + ω²y = 0: the general solution as a line in x, k or a, b and the parameters, the content's family confirmed to be every solution; the constants from an initial condition; «f est-elle solution ?» by substitution), `tpl.reciprocal` (bijection with J's ends, f⁻¹(b) by bisection, the formula of f⁻¹ checked by f(g(x)) = x, (f⁻¹)′(b) and its tangent, C′'s symmetric facts), `tpl.curve_read` (reads on a curve whose formula is hidden: values, slopes, limits, counts of f(x) = m by cases on m, solution sets, f(I); the picks confirmed by `facts`), `tpl.analysis_small` narrowed (continuity at a junction, extension, half-tangents and point anguleux, inflection; one-sided derivability stays `fn_limit_lines`). Engine: `src/engine/curve.ts`, `primitive.ts`, `reciprocal.ts`, `diffeq.ts`, all numeric, no eval. Templates: `src/method/templatesCalculus.ts`, `templatesCurve.ts`, `packCArgs.ts`. Tests: `src/method/packC.test.ts` (35).
- `tpl.curve_draw`, built after your yes on mockups A + C (2026-12-08, D128): the grid `GridPlacer` (tap a crossing; a line is a point, then «avance / monte»), right within half a grid step, the note names the coordinate that is off; `src/engine/placement.ts`, `src/method/templatesDraw.ts`, tests `src/method/curveDraw.test.ts` (13) and `src/components/analysis/GridPlacer.test.tsx` (7). 13 of its 14 rows flipped (4s-aa-bac-se-2025p4 II2d stays: t₀ defined from α); 941 rows ok, buildable 39 → 40 (4s-aa-bac-si-2025p4).
- Changed for the student: nothing in the existing exercises. Every new argument is optional, and `upToConstant` changes the line judge only where a step sets it.
- Left: 4s-aa-pri-3 (a primitive known only by F′ = f inside G = F(tan² x)), 4s-aa-rec-3 3b and 5a (tan⁻¹ inside the lines), 4s-aa-ed-2 A2 (a ⇔ between claims on unknown functions), the ⇔ chain in x and y when solving f(y) = x (on the copy), a general solution written as another parametrisation (−k e^…, refused as a line).
- Maps: 928 rows ok (was 830), 26 `extend` (unchanged), 1912 missing (was 2010). Buildable exercises 22 → 39 extends aside, 35 with no extend (was 21). The 17 new ones: 4s-aa-pri-1 (the pilot), 3s-aa-asy-3, 3s-aa-gen-3, 3s-aa-nd-3, 3sab-etu-3, 3sab-fd-4, 3sab-stsi-f-4, 4s-aa-der-1, 4s-aa-der-3, 4s-aa-ed-1, 4s-aa-etu-2, 4s-aa-lim-1, 4s-aa-lim-2, 4s-aa-rec-1, 4s-aa-rec-2, 4sab-exp-2, 4sab-ln-1. 4s-aa-bac-si-2025p4 now waits only on `curve_draw`.

**M probability additions** (5.5)
- `tpl.prob_continuous` (M; 4, 13): the uniform and exponential laws.
- `tpl.law_general` (S; 3, 4): the law for a game, a die.
- `tpl.count_two_urns` (S; 1, 5): draws from two urns.
- `tpl.urn_two_attributes` (S; 1, 1): colour and number on one ball.

**Pack M result (2026-12-08), built, not committed:**
- Plan: `docs/content/M_PACK_PLAN.md` (what he types or picks, the args, the engine function, the rows, the choices).
- Built: `tpl.law_general` in two pieces: independence as `tree_from_urn` `ask: independence` (p(A ∩ B) and p(A) × p(B) as lines, «égales / différentes» a `count_claim` pick on the graph's named values `m` and `q`, so the loader checks its truth; urn or given branches), and a game with gains as `num_law` `gain: {per, stake}` with `ask: values` for «Montrer que X prend les valeurs …»; `tpl.prob_continuous` (new template: uniform on [a, b] as fractions, exponential as exact lines with e^(−λt); asks `prob`, `conditional` (the memoryless form accepted), `parameter` (the ⇔ chain to λ, rounded), `threshold` (t, rounded, `months: true` to the nearest month)); `tpl.count_two_urns` (each urn, the product, the reds split into cases, same colour, at least one); `tpl.urn_two_attributes` (card(A ∩ B) as a sum over the colour-number groups, p(A ∩ B), p(A ∪ B)). Engine: `src/engine/continuous.ts`, `twoUrns.ts`, `independence.ts`, all exact or numeric, no eval. Templates: `src/method/templatesContinuous.ts`, `templatesTwoUrns.ts`, `templatesUrnTree.ts` and `templatesLaw.ts` extended. Slip words: 11 new entries in `methodMutations.law.misconceptions.json` (derja `reviewed: false`). Tests: `src/method/packM.test.ts` (40).
- Changed for the student: nothing in the existing exercises (every new argument is optional; the wide suite is unchanged).
- Left: p(X ≤ t) written as an integral and E(X) of a continuous law (they need `line.integral`, pack D); a die law with gains is played with `prob_events` + `law_given`, not a new template; rounding inside a tree (4s-ps-proba-1 Q3, Q5, `extend` as before); the route «p(B/A) ≠ p(B)» for independence (the product route only).
- Maps (not written: `gaps.py --write` is the coordinator's): the rows to flip to `ok` are 4s-ps-proba-1 Q4; 4s-ps-proba-2 3b.ii; 4s-ps-va-1 Q1, Q2, 5a, 5b, 5c; 4s-ps-va-2 B1 to B4; 4s-ps-bac-st-2025c-1 4a to 4c; 4s-ps-bac-st-2026c-3 Q1 to Q3; 3s-discret-den-4 A1a to A1e; 3s-discret-pro-4 A2b. Buildable after the flip: 4s-ps-proba-2 (the pilot), 4s-ps-va-1, 4s-ps-va-2, 4s-ps-bac-st-2026c-3, 3s-discret-den-4, 3s-discret-pro-4 (if their other rows are ok); 4s-ps-proba-1 keeps its two `extend` rows, 4s-ps-bac-st-2025c-1 waits on its statistics rows.

**E sequences** (13.5)
- `engine.sequences` (M; 24, 118): fills the stub.
- `line.sequence` (M; 24, 127): uₙ, uₙ₊₁, Σ.
- `tpl.sequence_basic` (S; 19, 87): arithmetic and geometric sequences.
- `tpl.sequence_study` (M; 18, 31): monotony, bounds, limits, récurrence.
- `line.limit_n` (M; 17, 32): lim as n → +∞.
- `comp.SequenceExplorer` (M; 1, 1): mockup first. Only 1 exercise strictly needs it, so it can come after the pilot.

**Pack E result (2026-12-08), built, not committed:**
- Plan: `docs/content/E_PACK_PLAN.md` (how terms are typed and read, the args, the engine functions, the choices).
- Built: `engine.sequences` (`src/engine/sequences.ts`: recurrent with or without n, explicit, «of» another sequence, sums; exact terms, nature with exact q or r, monotony, heredity of a bound, limit probe and confirmation along n, fixed points); `line.sequence` (`src/method/sequenceTerms.ts`: terms typed as named groups `u(n+1)`, pad chips uₙ uₙ₊₁ and n in place of x; read «free» (uₙ is x on where it lives) or «terms» (the engine's values for 9 values of n), then judged by the existing expression and relation judges); `line.limit_n` (`src/method/sequenceLimit.ts`: lim(n→+∞) lines, each value confirmed by probes along n); `tpl.sequence_basic` (`seq_basic`, `seq_terms`) and `tpl.sequence_study` (`seq_induction`, `seq_monotony`, `seq_limit`, `seq_lines`) in `src/method/templatesSequence.ts`. Every argument is checked at build (a false claim, a wrong ratio, a wrong limit throw). Shared files touched with small edits: `exprLine.ts`, `relationLine.ts`, `limitLine.ts` (one `terms` / `sequence` branch each), `graph.ts` (the pad notation), `library.ts` (one import), `lesson/worksheet/pieces.ts` + `LineEntry.tsx` (term chips), `lesson/lines/editor.ts` (w and S as name letters), i18n `method.sequenceNode.*` (derja `reviewed: false`). Tests: `src/method/packE.test.ts` (23, with the pilot 4sab-sui-2 played through `evaluateLine`).
- `comp.SequenceExplorer`: mockup only, 3 options (A points (n, uₙ) + ε-band, B cobweb, C induction stepper); not built, waits for the owner's choice.
- Changed for the student: nothing in the existing exercises (no exercise uses the new templates yet).
- Left: Σ typed term by term; an index other than n (u_k, telescoping lines); sequence letters other than u, v, w, S (a, b, c, d, t, I, K, T: the content renames or waits); a heredity whose bound has n (|uₙ − 2| ≤ (1/3)ⁿ, uₙ ≥ α + n f(α)) or whose recurrence uses n; claims on an explicit uₙ in n (`have:line.letters` in n may play them); a free real u₀ = α; printed functions f, g inside a sequence line; integral sequences (pack D); trig closed forms (pack F); the letter ℓ (the fixed point is solved in x); the lim key still shows «x→» under lim (an editor change); Android subscript font for the chips needs a device check.
- Maps (not written: `gaps.py --write` is the coordinator's): ids `have:engine.sequences` (engine row 1.9), `have:line.sequence`, `have:line.limit_n`, `have:tpl.sequence_basic`, `have:tpl.sequence_study`. Rows to flip to `ok` (109 of the 190 rows with an E need): 2s-suar-1 3a, 3b, 3d, 5a, 5b, 5d; 2s-suar-3 1a, 1b, 2a, 2b, 3a; 2s-suge-1 2a.i, 2b, 2d, 3a, 3b, 4a; 2s-suge-2 1a, 1b, 3a, 3b, 4a; 2s-suge-3 1a, 1b, 2a, 2b, 3a, 3b, 5a; 3sab-sui-1 A2b, B1a, B2, B3a, B3b, B4a, B4b; 3sab-sui-2 1a, 1b, 3a, 4a; 3sab-sui-3 1a, 1b, 2a, 2b; 3sab-lsu-1 2a, 3, 4; 3sab-lsu-2 1a, 1c, 2a, 2b, 2d, 3b; 3sab-lsu-3 1a, 1b, 2a, 2b, 2c, 3, 4a, 4b; 3sab-stsi-s-1 A3, B1a, B1b, B1d, B2a, B2b; 3sab-stsi-s-2 1a, 1b, 2a, 2b, 2c, 3a, 3c, 5; 4s-aa-bac-se-2023c4 II1a, II1b, II1c, II2c; 4sab-int-4 A3b; 4sab-sui-1 1, 2, 3a, 3b, 4; 4sab-sui-2 1a, 1b, 2a, 2b, 2c, 3a, 3b; 4sab-bac-se-sui 1a, 1b, 1c, 2a, 2b, 2d, 3c; 4sab-bac-st-sui 1a, 1b, 1c, 2a, 2b, 2c, 3; 4sab-bac-si-sui 1a, 3a, 3b. Buildable after the flip (if their other rows are ok): 4sab-sui-2 (the pilot, all 7 rows), 4sab-sui-1, 4sab-bac-st-sui, 3sab-lsu-3; most of 3sab-sui-1, 3sab-stsi-s-2, 3sab-lsu-2.

**D integrals** (12.5)
- `line.integral` (M; 23, 75): ∫ₐᵇ, the value by a primitive. `analysis.ts` already has an unused Simpson integral to check values.
- `comp.AreaUnderCurve` (M; 18, 23): mockup first.
- `tpl.ipp` (M; 11, 14): integration by parts.
- `tpl.integral_bounds` (M; 9, 14): bounds, the mean value.
- `tpl.integral_function` (M; 2, 10): F(x) = ∫ₐˣ f(t) dt.

**Pack D result (2026-12-10), built, not committed:**
- Plan: `docs/content/D_PACK_PLAN.md` (what he types, the args, the engine functions, the rows, the choices).
- Built: engine `src/engine/integral.ts` (adaptive Simpson `quad` with a rounding floor and an evaluation budget, `checkIntegral` primitive + quadrature agreeing to 10⁻⁹, `checkParts`, `holdsOnSegment`, `meanValue`, `boundFunction` for F(x) = ∫ₐ^u(x) f); `line.integral` (`src/method/integralLine.ts`: integrals named I, J, K, L put in as their values before the expression and relation judges read the line; F(b) − F(a) with an F(□) chip); templates in `src/method/templatesIntegral.ts`: `int_value` + `int_steps` (`tpl.integral_value`, the value by a primitive, linearity and Chasles between named integrals, an area in cm²), `int_parts` (`tpl.ipp`), `int_bounds` (`tpl.integral_bounds`: positivity, order and encadrement, mean value), `int_function` (`tpl.integral_function`: F′ by the theorem, values, G = F(…) and a constant H). Integral sequences Iₙ = ∫ f(x, n) are a new pack E kind (`{integral, from, to, exact}` in `src/engine/sequences.ts`: I(n), I(n+1) chips, the terms, lim probes along n). Every arg is checked at build (a wrong primitive, value, bound or claim throws). Shared files touched with small edits: `exprLine.ts`, `relationLine.ts` (one `integrals` branch each), `graph.ts` (the pad notation), `library.ts` (one import), `lesson/lines/editor.ts` (I J K L symbols, F G I J K name letters), `sequences.ts`, `sequenceTerms.ts`, `sequenceLimit.ts`, `templatesSequence.ts` (I J K as sequence letters), i18n `method.integralNode.*` (one derja string, `reviewed: false`). Tests: `src/method/packD.test.ts` (30, with the pilot 4sab-int-5 1a–2b, 3b's computation and 4).
- `comp.AreaUnderCurve`: mockups only, `docs/content/mockups/area-under-curve-mockups.html` (A «Les quatre bords», recommended; B «Hachurer d'un doigt»; C «L'aire qui grandit, A(λ)»); not built, waits for the owner's choice.
- Choices: no ∫ key and no [F]ₐᵇ bracket (the value is written F(b) − F(a): an ∫ editor node would touch about 15 shared files); A, B, C, D cannot be integral names (A and C are counting keys); a primitive is judged up to a constant, the value exactly; an integral with no closed form is known by quadrature only (10⁻⁹).
- Changed for the student: nothing in the existing exercises (no exercise uses the new templates yet).
- Left: an encadrement of Iₙ written as a line for every n (pack E claims read «free» only: with a parameter the encadrement sentence is a pick, its bounds checked by the engine); bounds mixing n and the terms (4sab-int-3 B5a, 4s-aa-bac-se-2025p4 II3b); integration by parts with n (`param` whole) and the monotony Iₙ₊₁ − Iₙ as one integral are untested; `tpl.trig` integrands (4sab-int-6 A2, B3a, B3c).
- Maps (not written: `gaps.py --write` is the coordinator's): ids `have:line.integral`, `have:tpl.integral_value` (new, no map uses it), `have:tpl.ipp`, `have:tpl.integral_bounds`, `have:tpl.integral_function`. Rows to flip to `ok` (41 of the 77 rows with a D need, their other needs all `have:`): 4sab-int-5 1a, 1b, 1c, 1d, 2a, 2b, 4; 4sab-int-1 1a, 1b, 2a, 2b; 4sab-int-2 A1, A2, A3b; 4sab-int-3 A1, A2, A3, A4, B1, B3a, B4a; 4sab-int-4 B1, B3a; 4sab-int-6 A1, B1, B2, B3b, B4, B5b; 4sab-int-7 C1, C3; 4sab-bac-se-int 1a, 1d; 4sab-bac-se-ln 7a; 4sab-bac-se-exp II5a; 4sab-bac-si-ln II4a; 4s-aa-bac-st-2023p4 B5b; 4s-aa-bac-st-2026p4 8c; 4s-aa-bac-se-2022p4 B6b; 4s-aa-ed-3 B3a, B3b. With pack E's ids also flipped (tested): 4sab-int-3 B2a, B2b, B4b, B5b; 4sab-int-4 B2b, B4b, B4c. The 23 rows with `need:comp.AreaUnderCurve` stay missing. Buildable after the flip: 4s-aa-ed-3 and 4s-aa-bac-se-2022p4 (all rows); the pilot 4sab-int-5 has only 3b left (its computation plays with `int_value` `area`; the shaded figure waits on AreaUnderCurve, or 3b is narrowed to the computation); 4sab-int-2, 4sab-int-7, 4sab-bac-se-ln, 4s-aa-bac-st-2023p4, 4s-aa-bac-st-2026p4 have one AreaUnderCurve row left each.

**AreaUnderCurve result (2026-12-11), built, not committed:**
- The owner's mockup A «Les quatre bords», with B's tap-to-hatch as a mode (C, A(λ) as it grows, later). Screen `src/components/analysis/AreaUnderCurve.tsx` (props `areaSchema.ts`, registered as a `task`, lesson-only for the tutor's catalogue like GridPlacer); engine `src/engine/area.ts` (the region as one line `haut=P; bas=D; x=0..2`, `judgeRegion`, `aboveOn` / `positionOn` for the sign of top − bottom on a segment, `regionAt` for a tap, the unit square in cm²); board `src/method/areaLine.ts` (judged by its borders, never by value; the notes `area_swapped`, `area_top`, `area_bottom`, `area_bounds`, `area_open` name the border or lines) and `src/method/templatesArea.ts`.
- On the board: `int_value` takes `region` as its first card (the figure, `top`, `bottom`, `from`, `to`, `unit`, `mode`; checked at build: the top is above the bottom on [from, to], the integrand is top − bottom and the bounds are the region's), and `area_region` (cards `look`, `region1` … `region3`, `conclude`) plays a «hachurer» question alone. The screen replaces the pad on that card, as GridPlacer does; «Vérifier» sends his region as his line.
- What he sees: chips «en haut», «en bas» (the curves and «l'axe») and «de … à …» (the vertical lines); the region fills and is hatched once the four borders close it; then the engine's sentence (above, below, the borders cross, a border not defined) with the sign as its own math line, «x ∈ [0 ; 2] : (−x² + 3x) − x ≥ 0», and 𝒜 = ∫ (top − bottom) dx u.a. set up from his picks; the unit square on the figure and «1 u.a. = 2 cm × 2 cm = 4 cm²». Hatch mode: a tap is resolved once, on release; an open part is said, not hatched. Nothing is computed while a finger moves.
- Tests: `src/method/areaRegion.test.ts` (12: the engine, `int_value` with a region on 4sab-int-5 3b, `area_region` in hatch mode, the content mistakes refused at build), `src/components/analysis/AreaUnderCurve.test.tsx` (10: picks, sign, integral, unit, tap, task mode, replay, solution, fallback). Demo: two entries in `AnalysisDemoScreen`.
- i18n `analysis.area.*`, `method.neutral.area_*`, `method.integralNode.region` (fr, ar-TN; the derja is `reviewed: false`, for teacher reading; simple math nouns kept in French, D122).
- Maps: `have:comp.AreaUnderCurve` in `B1_CAPABILITIES.md`. 11 of the 23 rows flipped to `ok` (their pack D `need:line.integral` read as built): 4s-aa-bac-se-2025p4 II2a (hachurer, α drawn at a sample), 4s-aa-bac-st-2023p4 B5c, 4s-aa-bac-si-2022p4 5b, 5e (hachurer), 4sab-int-1 3b, 4sab-int-5 3b, 4sab-bac-se-ln 7c, 4sab-bac-se-exp II5b, 4sab-bac-si-ln II4c, 4sab-bac-si-exp 6, 4s-ct-con-1 A5. The 12 others keep `need:comp.AreaUnderCurve` with a note: a bound or a line in a letter (A(λ), A(n), A(α), I_α, β): the region can be drawn at a sample value with `area_region`, but `int_value`'s `region` takes no parameter, and that pairing is untested. `gaps.py --write`: ok rows 1121 → 1132, fully buildable exercises 53 → 57 (4s-aa-bac-st-2023p4, 4sab-int-5, 4sab-bac-se-ln, 4sab-bac-si-exp).
- Choices for the owner (defaults built): the axis is always a chip (`axis: false` hides it); a third vertical line replaces the older of the two; the sign line is shown as soon as the four borders are chosen, before «Vérifier» (it is a fact about his own choice, as in the mockup); in hatch mode there is no «about how many unit squares?» estimate pick (mockup B's) yet; a region in a parameter is drawn at a sample value.

**Pack G0 result (2026-12-11), built, not committed:**
- Plan: `docs/content/PACK_G_PLAN.md` (G0 «Sans figure» and `engine.geo2d`; `comp.GeometryCanvas` and the G1 templates are not built).
- `engine.geo2d` (`src/engine/geo2d.ts`, pure TS, no eval): a figure as a list of points, each built from earlier ones (free, midpoint, intersection, along, parallel or perpendicular through a point, foot, translate, rotate, polar, second point on a circle, centroid); 6 positions of a free figure (the paper's drawing first, then random ones with no flat or tiny triangle); lengths, angles in degrees, areas; claims (∥, ⟂, aligned, ∈ a line, a segment or a circle, equal lengths, midpoint, equal angles) decided always / never / sometimes with a tolerance scaled to the figure; a value that moves with the figure is refused. Tests `src/engine/geo2d.test.ts` (16) replay `check_ch01.py` and `check_ch02.py` (300 random triangles, the clock dial, the losange, the thirds and the centroid…). No template uses it yet.
- `comp.PointPlacer` (`src/components/geometry/`): a graduated line (he taps a graduation, tap again to remove; about ten labels; `\u2212` minus) or, with `axis: "plane"`, GridPlacer's grid with points only. Zod schema (`pointPlacerSchema.ts`: at most 40 graduations, unique ids, a target needs its point), events (`place_point`, `remove`, `select`, `restart`, `submitted`), readonly and replay. On the board: `curve_draw` takes `axis {from, to, step}` instead of `grid` (his line `A(2,5) B(-1)`, right within half a graduation, `src/engine/placement.ts`) and a point `term: "u"` with `sequences` takes y = uₙ from `engine.sequences`. `placeComponentOf` (`src/method/placeLine.ts`) picks GridPlacer or PointPlacer for StepCard. Registered (task, lesson-only for the tutor), a demo entry in `AnalysisDemoScreen`, i18n `analysis.grid.axisHint` / `axisA11y` (derja `reviewed: false`), plot tokens `axisStripHeight`, `tickHalf`, `tickHalfLabelled`. Tests: `PointPlacer.test.tsx` (8), `src/method/packG0.test.ts` (10: the graduated line, 2s-suar-1 4a, 3sab-sui-1 A1b, the cards).
- `proof.reasons_lower` part 1: 19 order and algebra cards (`src/content/reasons/lowerCards.json`, subject `algebra`, classes 1s–3s): French card and short, derja `say` with its French twin, `reviewed: false`; the reason library serves them with the 229 bac cards (`reasonById`, `reasonsOf('algebra')`, `searchReasons`, `reasonSay`). Two cards have no use yet (adding and multiplying two inequalities).
- Pilot `1s-num2-3`, registered, `check:exercise` «Ready»: 1.a (`num_exact`), 2.a (`num_claim` + a 4-step proof), 3.a and 3.b (`letter_lines` + proofs of 5 and 4 steps, the case of equality); 1.b, 1.c, 2.b, 3.c are `soon`. Play test 13, tutor notes, plan and the séries/devoirs read in `docs/exercises/1S-NUM2-3.md`. A proof step whose claim is his line can carry reasons (2.a s2).
- Shared files touched with small edits: `GridPlacer.tsx` (`emitAs`), `contract.ts`, `registry.ts`, `ComponentHost.tsx`, `catalogMeta.ts`, `catalogAi.ts`, `tokens.ts`, `StepCard.tsx` (one line: `placeComponentOf`), `templatesDraw.ts`, `placeLine.ts`, `placement.ts`, `reasons/index.ts` and `schema.ts`, `AnalysisDemoScreen.tsx`, i18n, `src/ai/packs/notes.ts`.
- Maps (`gaps.py` not written): ids `have:engine.geo2d`, `have:comp.PointPlacer`, `have:proof.reasons_lower` in `B1_CAPABILITIES.md`. 11 rows flipped to `ok`: 1s-repere-1 1a.ii, 1s-repere-3 1, 1s-num2-3 1a, 2a, 3a.ii, 3b.ii, 2s-t1-ch01-3 4a, 2s-gen-1 5b.ii, 2s-suar-1 4a, 3sab-etu-2 1b, 3sab-sui-1 A1b. 12 rows keep `missing` but their reasons are now `have:` (only `tpl.numbers` is left): 1s-num2-1 2c, 3a, 3c, 3d, 5a, 5b; 1s-num2-2 2c; 1s-num2-3 2b; 2s-t1-ch01-1 3a, 5a, 5b, 6b. `gaps.py`: 1143 ok, 1697 missing, 57 exercises buildable, unchanged: no exercise is complete with G0 alone. The 9 of the plan's G0 slice also wait on `tpl.numbers` (1s-num2-1, 1s-num2-2, 1s-num2-3, 2s-t1-ch01-1, 2s-t1-ch01-3), `tpl.absolute_value` (3sab-etu-2), `tpl.variation_no_derivative` (2s-gen-1) and pack E leftovers (2s-suar-1, 3sab-sui-1).
- Left for G1: `tpl.geo_values` and `tpl.geo_claims` on `engine.geo2d` (a value or a claim checked on the 6 positions), reasons part 2 (geometry, with their conditions), `comp.GeometryCanvas` (mockup A), pilot 1s-thales-2; the 541 rows that list `need:engine.geo2d` keep it until a template uses the engine.

**B2 algebra templates** (16.5)
- `tpl.polynomial` (M; 28, 65).
- `line.system` (M; 26, 62).
- `tpl.absolute_value` (S; 16, 24).
- `comp.TableBuilder` (M; 7, 10): mockup first.
- `tpl.variation_no_derivative` (M; 6, 9).
- `tpl.affine_function` (S; 5, 15).
- `tpl.ref_curves` (S; 3, 8).
- `comp.IntervalBuilder` (M; 2, 2): mockup first.
- `num.long_division` (S; 2, 3).

**Pack B2 plan (2026-12-11); `line.system` built 2026-12-11 (uncommitted), the rest not built:** `docs/content/PACK_B2_PLAN.md`, mockups `docs/content/mockups/table-builder-mockups.html` and `interval-builder-mockups.html` (owner 2026-12-11: A for both, every default kept; build started with B2.1). Five slices: B2.1 systèmes (`line.system` + a new `line.capital_letters`, S: X = x², X, Y in systems; the pilot needs it), B2.2 polynômes + TableBuilder (pilot `2s-t1-ch02-1`), B2.3 valeur absolue, B2.4 fonctions de 2ème, B2.5 IntervalBuilder on G0's graduated line. Proposed: `num.long_division` moves to pack K (its 2 exercises need `engine.arith`); the size stays 16.5. Read live from the maps: 144 of the 192 B2 rows flip, 31 exercises become playable (1ère 11, 2ème 10, 3ème 4, Bac 6), and 2 more in 1ère with G0.

**Pack B2.1 result (2026-12-11), built, not committed:** `line.system` (engine `linearSystem.ts`, judge `systemLine.ts`, template `sys_solve`), and the pilot `1s-sys-1`: registered in 1s.systemes, `check:exercise` stages 1 to 3 done, stage 4 all green but the app-wide lexicon test, which fails on another exercise (bac2023p-st-ex4, «جوج»). 8 questions on the board, none «Bientôt» (Q1 substitution, Q2 elimination, Q3a equivalent system, Q3b, Q4a no solution, Q4b a family, Q5a two lines and K drawn on GridPlacer with `curve_draw`, Q5b the system of K); play test 20, plan and séries/devoirs in `docs/exercises/1S-SYS-1.md`. Two fixes found by the pilot: «show me» of a family now gives the set line that finishes (`S={(x;−x/2+2),x∈ℝ}`, `systemLine.ts`), and a right working line of a system in a similar question counts (`frame.ts` `reviewLine`, credit with no step; it used to be «other» and called the AI). Maps (`gaps.py` not written): `have:line.system` in `B1_CAPABILITIES.md`; 22 rows flipped to `ok` (1s-sys-1 1, 2, 3a, 3b, 4a, 4b, 5b; 1s-sys-2 1, 4a, 4b, 6a; 1s-sys-3 1; 2s-gan-2 1a; 3s-aa-lim-2 2; 3sab-stsi-f-3 1b; 3s-discret-sys-3 2, 3; 3s-discret-sys-5 2a, 2c; 4sab-bac-si-ln I2a; 4s-ea-matrices-2 3a; 4s-ea-bac-si-2025p-3 4a); 25 rows have `have:line.system` but wait on other pieces; 1s-sys-3 2.i to 2.iii now list `new:line.capital_letters`; 15 rows keep `need:line.system` because the judge has no parameter m, Cramer's named D lines, f(x) as an unknown, or parameters α, β, t (1s-sys-3 3a, 3b; 2s-gan-3 1b, 3c; 3s-aa-gen-2 1b; 3s-discret-sys-3 1; 3s-discret-sys-4 1, 3; 3s-discret-sys-5 1a, 1b, 1c; 3s-esp-vec-3 6b, 6c; 3s-esp-dp-2 2b, 4b). `gaps.py`: 1165 ok, 1675 missing, 61 exercises buildable (was 57): 1s-sys-1 (built), 3s-aa-lim-2, 3sab-stsi-f-3, 4sab-bac-si-ln.

**Pack F plan and slice F1 (2026-12-12), built, not committed:** `docs/content/PACK_F_PLAN.md`, mockups `docs/content/mockups/trig-circle-mockups.html` (A recommended; the owner chooses). F1 built with no screen: `tpl.trig` in radians (`trig_exact`, `trig_solve` in `src/method/templatesTrig.ts`, engine `src/engine/trig.ts`, judge `src/method/trigLine.ts`, 8 slips) and `line.angle` (`angle_measure`, numbers and the exercise's vectors). 50 rows flipped to `ok`; 6 exercises fully ready (3s-gp-tr-6, tr-7, tr-8, 3sab-trf-2, trf-3, trf-4). Left: F3 inequations and letters s, θ, F4 degrees with G1.

**Pack F2 (2026-12-12), built, not committed:** `comp.TrigCircle` from mockup A (graduations π/2, π/6, π/12, named or unnamed points, task and replay modes, events in DATA.md, registry + ComponentHost + demo), template `trig_circle` on the board (the circle replaces the pad; judge `src/method/circleLine.ts`), keys ≡ [ ] and ℤ, and up to three pair chips. 11 rows flipped to `ok` (2s-trig-1 1a, 1b, 4a, 4b, 4c; 2s-trig-3 4b; 3s-gp-tr-3 1; 3s-gp-tr-4 2b; 3s-gp-ao-1 1b, 1c; 3s-gp-ao-3 2).

**Map refresh after packs G1, B2, J and F (2026-12-12 to 12-14), maps only (`gaps.py --write` is the coordinator's):** 109 rows edited by hand judgement against what each piece does, notes tagged «G1/B2/J/F refresh». 31 rows flipped to `ok`. ok 1588 → 1619, buildable 100 → 102 (new: 1s-thales-1, 4s-ct-bac-st-2023p-1). By piece: `tpl.geo_claims` / `tpl.geo_values` / `tpl.areas` flipped where the claim is a kind the reader knows (nature, ∥, ⊥, aligned, midpoint, on a circle, médiatrice, bissectrice, centroid) or the value is a number on a fixed figure, also in vector, transformation and analytic exercises (those stay blocked by `line.vector`, `tpl.transformations`, `tpl.analytic_geometry`); `line.angle` / `tpl.trig` dropped on 6 complex rows written as `line.complex` lines (arg ≡ [2π], θ sampled); `tpl.trig` flipped on 2 exact values (cos π/12). Kept as `need:`: trig in degrees (1s-trigo-1/2/3, 2s-trig-2/3: radians only, F4 not built; `geo_values` has no trig of a degree angle); oriented angles of a figure (3s-gp-ao-*: `angle_measure` takes no figure, `geo_values` is degrees); letters in a figure value (x, a, θ, R); volumes (1s-sect); scalar products and radian angles in `geo_values`; orthocentre (no claim kind); `proof.reasons_lower` wherever the reason is about vectors, translations, rotations, homothéties, barycentres, the scalar product or space (no such lower card), and cas d'égalité, théorème de la médiane, Al-Kashi (no card); π/15 and π/24 points (not TrigCircle graduations); every row of space, transformations, arithmetic or statistics exercises left as it was. Greedy order by 2-per-chapter slots filled (101 slots below 2, 21 filled by what is buildable now): `tpl.polynomial` extension (letters m, y, a; identification) 25, `tpl.matrix` 27, `tpl.absolute_value` extension 28, `tpl.trig` degrees/letters 29, `line.angle` on a figure 30, `comp.LocusTracer` 32, then the geometry extensions with `tpl.transformations` 36, `line.vector` 39, vector/transformation reason cards 44, `tpl.analytic_geometry` 47.

**Pack V slice V1 (2026-12-14), built, not committed:** owner's mockup A «Flèche sur le pad». `have:line.vector` (engine `src/engine/vectors.ts`, judge `src/method/vectorLine.ts`, templates `vec_lines` / `vec_claim` in `src/method/templatesVector.ts`, 4 named slips `mut.vec_*` in `methodMutations.vectors.misconceptions.json`), `have:key.vector` (the → key and →0, taps on the pinned figure), his arrows drawn on the pinned GeometryCanvas after «Vérifier» (prop `vectors`, a wrong link opposite and dashed, a legend in words), 5 vector reason cards in `lowerCards.json`. Tests `src/engine/vectors.test.ts` (13), `src/method/packV1.test.ts` (16). Pilot `1s-somvec-1`: 11 of 12 questions built (2 «Construire E» stays «Bientôt»). Map rows (maps only, `gaps.py --write` is the coordinator's): 43 rows edited, notes tagged «V1 (2026-12-14)», 31 flipped to `ok`: 1s-somvec-1 (11), 1s-somvec-2 (5), 1s-somvec-3 (6), 2s-t1-ch05-1 1 to 4 (7), 2s-t1-ch06-2 4c, 2s-t1-ch07-3 1a. `line.vector` also flipped on 1s-transl-1/2/3 (11 rows, still blocked by the translation reasons) and 3s-gp-rot-2 3c (rotation reason). Kept as `need:line.vector`: coordinates (2s-t1-ch05-1 5a/5b, 2s-t1-ch05-3, every `tpl.analytic_geometry` row), scalar product and determinant (3s-gp-ps-*, 3s-gp-ao-1), transformations (1s-transl-2 4a), barycentres, space, and 1s-somvec-1 2 (a construction).

**Pack V slice V4 (2026-12-14), built, not committed:** `have:tpl.ps_values` (engine `src/engine/scalarProduct.ts`, judge `src/method/psLine.ts`, templates `ps_values` / `set_cards` in `src/method/templatesPs.ts`, 3 named slips `mut.ps_*` in `methodMutations.scalar.misconceptions.json`), `have:tpl.set_cards` (a set of points named among cards, tested by sampling), `have:key.scalar` (·, ‖□‖, cos⁻¹ on scalar-product steps only), 3 cards in `lowerCards.json` (`gl.al-kashi`, `gl.mediane`, `gl.projete-produit-scalaire`), and the ‖ delimiter in the math renderer subset. Tests `src/engine/scalarProduct.test.ts`, `src/method/packV4.test.ts`. Pilot `3s-gp-ps-3` (11 questions on the board, A3 «Bientôt» until V2). Rows flipped: 3s-gp-ps-1 (9 of 11 now ok; 5b, 5c wait on V2), 3s-gp-ps-3 (11 of 12), 3s-gp-ps-2 (line.vector only: every row waits on V2), 4s-ct-cpx-4 5 and 4s-ct-cpx-5 1, 2b, 2c (LocusTracer → set cards), 1s-ang-2 3c (LocusTracer only; it still needs `tpl.geo_claims`). Not made playable by V4 although the plan's table names them: 3s-gp-ao-1/2 (oriented angles, `need:line.angle`), 4s-aa-pri-3 and 4s-aa-rec-3 (tan⁻¹ lines and `tpl.primitive` / `tpl.reciprocal`, not arccos).

**Pack V slice V2 «Dans un repère» (2026-12-14), built, not committed:** owner's mockup A, every default (components as a column, «A(−2 ; 1)», «;» and «,» read). `have:tpl.analytic_geometry` (engine `src/engine/repere.ts`, judge `src/method/repLine.ts` dispatched from `exprLine.ts` as `ExprSpec.geo.rep`, templates `repere_values` / `repere_equations` in `src/method/templatesRepere.ts`, 5 named slips `mut.rep_*` in `methodMutations.repere.misconceptions.json`): components, coordinates, midpoint, distance, det, a point from a condition D(x ; y) (identities in x and y checked at 7 samples), equations of a line and a circle judged as sets of points, then G1 claims. The editor's column key «(⋮)» (`col(a;b)`, drawn as a column), the repère row of the pad (column, «;», det, √, x, y), GeometryCanvas `grid` with each vector's staircase «+4 →, +2 ↑» after «Vérifier». Skills `repere-coordinates`, `line-circle-equations`. Tests `src/engine/repere.test.ts` (11), `src/method/packV2.test.ts` (11), `src/components/geometry/GeometryCanvasGrid.test.tsx` (2). Pilot `1s-repere-3`: 7 of 7 questions on the board (1 placing on the grid with `curve_draw`). Map rows (maps only; `gaps.py --write` is the coordinator's): 58 rows edited, notes tagged «V2 (2026-12-14)», 46 flipped to `ok`: 1s-repere-1 (8), 1s-repere-2 (7), 1s-repere-3 (6), 2s-t1-ch05-2 (5), 2s-t1-ch05-3 (3), 2s-t1-ch06-2 5a/5b, 2s-gan-1 (9), 2s-gan-2 1b, 2s-gan-3 2a/3d, 3s-gp-ps-2 1c/3c, 4s-ct-con-1 A3b/A4b. Flipped but still blocked: 1s-repere-1 5b, 6b; 1s-repere-2 2b, 3b, 5b; 1s-qdt-1 1b, 2b, 3b, 3c, 4a (reasons, transformations); 2s-gan-1 3c (`tpl.geo_claims`); 4s-ct-con-1 A2b (`tpl.conics`). Kept as `need:tpl.analytic_geometry`: intersections and systems, families Δ_m, fixed points, the distance from a point to a line, tangents, loci and sets of points, positions against a circle, parameters beside x and y (1s-repere-1 6a, 1s-repere-2 6a/6b, 2s-gan-2 5b), the scalar product in coordinates (3s-gp-ps-2 2a, 4a; 3s-gp-ps-3 A3), transformations (1s-qdt-1). Later the same day, 2s-t1-ch05-1 5a/5b (the repère (A, →AB, →AC)) were flipped to `ok` with no new piece: the content judges that repère on A(0 ; 0), B(1 ; 0), C(0 ; 1), as coordinates, det and alignment are affine-invariant. And for 2s-gan-1 (same day) the intersection of two lines (`meet`) and the distance from a point to a line (a nameless value) were added to V2 with tests (`src/method/packV2.test.ts`): rows 3a, 3c, 4a, 5b, 5c are built on the board.

**Pack H transformations (2026-12-17), built, not committed:** owner's answer «A, keep defaults». `have:tpl.transformations` (engine `src/engine/transformations.ts`, judge `src/method/transformLine.ts` called from `judgeGeoClaimLine`, templates `tr_claims` / `tr_maps`, slips `mut.tr_inverse`, `mut.tr_line_segment`, `mut.tr_angle_sign`, 14 lower transformation cards), oriented angles of a figure and the complex writing z′ = az + b (H2), `have:comp.LocusTracer` (H3, mockup A) with locus lines and cards «Γ = 𝒞′ ∖ {A}», `have:tpl.conics` (H4: `src/engine/conics.ts`, `conic_values` on V2's repère lines, GeometryCanvas `conic`). Pilot `2s-t1-ch07-3` registered, play test green. Map rows: 186 edited, notes «H (2026-12-17)», 178 flipped to `ok`; kept: barycentre rows (V3), an arc (3s-gp-ao-2 4a), a, b, c, e as named numbers (4s-ct-con-1 B1), a homothety in space. The exercises the other AI can build and the notes for it: `docs/content/PACK_H_PLAN.md` (i) and (j).

**F trigonometry** (7.5)
- `tpl.trig` (M; 31, 114).
- `line.angle` (M; 22, 66).
- `comp.TrigCircle` (M; 7, 12): built in pack F2 (2026-12-12).

**G plane geometry** (28)
- `engine.geo2d` (L; 63, 541).
- `comp.GeometryCanvas` (L; 57, 85): mockup first.
- `proof.reasons_lower` (M; 73, 394).
- `line.vector` (M; 66, 363): slice V1 built (pack V, 2026-12-14): plane vectors, Chasles, k·→u, colinearity; V2 built (2026-12-14): coordinates, components, det, equations in a repère (`tpl.analytic_geometry`); space left.
- `tpl.geo_claims` (L; 53, 207).
- `tpl.geo_values` (M; 39, 148).
- `tpl.areas` (S; 35, 61).
- `comp.PointPlacer` (S; 17, 21): mockup first.
- `tpl.analytic_geometry` (M; 17, 111).
- `tpl.barycentre` (S; 5, 27).

**H transformations** (7.5)
- `tpl.transformations` (M; 27, 173).
- `comp.LocusTracer` (M; 15, 25): mockup first.
- `tpl.conics` (M; 1, 6).

**J complex** (15)
- `engine.complex` (L; 17, 139).
- `line.complex` (M; 17, 128).
- `tpl.complex_geometry` (M; 16, 82).
- `tpl.complex_equation` (M; 15, 57).
- `comp.ComplexPlane` (M; 3, 3): mockup first.

**K arithmetic** (16)
- **Built 2026-12-17, not committed** (`docs/content/PACK_K_PLAN.md` (h) to (j)): `engine.arith`, `line.congruence`, `tpl.integers_basic` / `tpl.residues` / `tpl.euclid_bezout` (one template `ar_lines`), `comp.ArithBoards` (version A); pilot `3s-discret-ari-1`. 118 rows ok, 32 left (primality, bases, criteria and digits, récurrence, parity and Gauss arguments); 9 exercises fully ok.
- `engine.arith` (M; 24, 150).
- `tpl.integers_basic` (S; 13, 57).
- `tpl.residues` (M; 13, 39).
- `line.congruence` (M; 8, 48).
- `tpl.euclid_bezout` (M; 6, 20).
- `comp.ArithBoards` (L; 5, 6): mockup first.

**I space** (12.5)
- `engine.space` (L; 33, 308).
- `tpl.space` (M; 33, 300).
- `comp.SolidViewer` (L; 20, 31): mockup first.

**L statistics** (8.5)
- `engine.stats` (M; 14, 84).
- `comp.StatsDistribution` (M; 12, 23): mockup first.
- `tpl.stats_two` (M; 9, 44).
- `tpl.stats_one` (S; 7, 48).

**N matrices and logic** (3.5)
- `tpl.matrix` (M; 5, 23).
- `tpl.logic` (S; 1, 8).

Plumbing, not a question capability: the app has no subject tag for statistics, algebra or matrices (`EXERCISE_SUBJECTS`). It is added with the first pack that needs it (B2, L, N).

## 5. Corrections to older plans

- `docs/CAPABILITIES_PLAN.md`, «Where the app stands», predates phase 0. Today `subject` has six values and the proof chain is built (`src/proof/`, 229 reason cards).
- `docs/exercises/COMPONENTS_NEEDED.md` says the analysis engine only knows functions listed in code. Templates now take `expr`.
- D126/D127 (`WAVE1_BATCH.md`) match the code: most of C10 and part of C23 are built. The rest of C23 is `line.param` (pack B1).
- `B1_CAPABILITIES.md` had `have:` entries that do less than they said. They are corrected there:
  - `line.calc` has no √ or powers;
  - `real_value` takes a fraction only;
  - `fn_variation` needs a fraction at the top;
  - `fn_tangent` needs f(a) to be a fraction;
  - `fn_relation` handles one relation;
  - `fn_encadrement` handles α only;
  - `proof.reasons` covers Bac level only.

## 6. Questions for you (B4)

Each has a default; «OK» keeps it.

1. **The order.** Bac first (section 3), or cheapest unlocks first? *Default: Bac first.*
2. **Pack 0 before pack A,** with the `fn_derivative` bug fixed first? *Default: yes.*
3. **A variation table with two extrema:** may the student pick it as a card, instead of building it, until TableBuilder exists? This makes 7 questions `ok` now. *Default: yes.* Answered 2026-12-07 (yes). Pack 0 went further: both extrema are now value lines (`top2`), and only the table stays a card.
4. **Trigonometric equations in radians** (the solution sets with + 2kπ): may they stay picks (choose the right set) after the proof chain, until `line.angle` is built? *Default: yes.*
5. **Rounding.** When the paper says «à 10⁻² près», should the student type the rounded value (checked by `line.rounded`), or is reading it on the calculator and picking it enough? *Default: type it (`line.rounded`, in pack A).*
6. **Mockups.** The 13 new screens get a canvas before they are built, one at a time, in pack order. The first is the curve-drawing step (pack C). *Default: yes.*
