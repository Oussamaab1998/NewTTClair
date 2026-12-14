# Pack B2, algebra templates: plan for the owner (D128)

Written 2026-12-11. The owner kept every default the same day (mockup A for both screens) and the build started with B2.1. Build order stays D → B2 → F → G. The two new screens have mockups:
- `docs/content/mockups/table-builder-mockups.html` (comp.TableBuilder: sign, variation and values tables);
- `docs/content/mockups/interval-builder-mockups.html` (comp.IntervalBuilder: an interval or a solution set on a graduated line).

Sources:
- the 14 maps in `docs/content/b1/*.json`, read live (not `GAPS.json` of 2026-12-08), and `B1_CAPABILITIES.md`;
- the exercises in `docs/exercises/1s/`, `2sc/` and `3s/` (statements and corrections);
- the board code on `probability-v2`: `src/engine/intervals.ts` and `relation.ts` (pack B1 sets), `src/engine/expression/` (`abs`, `canonical`, `exactValue`), `src/method/templatesFunction.ts` (`fn_rewrite` with `given: false`, `fn_variation`), `templatesRelation.ts` (`fn_equiv` with `set: true`), `templatesLetters.ts` (`letter_lines`, `num_claim`), `lineLetters.ts`, `placeLine.ts` + `templatesDraw.ts` (pack C: a component step whose answer arrives as one line), `src/components/analysis/VariationTableBuilder.tsx` + `variation.ts` (the old tap-to-cycle table);
- Tunisian séries and devoirs read online for these chapters (section (h)).

The counts treat packs A, B1, C, M, E and D as built, the same way `tools/content/packs.py` does.

**In short:**
- Pack B2 touches 73 exercises (1ère 18, 2ème 22, 3ème 20, Bac 13) and 192 map rows. 144 of those rows become `ok`.
- **31 exercises become fully playable** (1ère 11, 2ème 10, 3ème 4, Bac 6). 1ère goes from 2 to 13 playable exercises, 2ème from 4 to 14.
- B2 also prepares G: of the exercises playable after G, 50 need a B2 piece too.
- Five slices, B2.1 to B2.5. **B2.1 (systems) needs no new screen and can start as soon as the integrals work has landed.** B2.2 holds the pilot and the table screen. B2.5 (the interval screen) sits on G0's graduated line and, with G0, adds 2 more 1ère exercises.
- Two changes to the pack's list, both questions for you: add `line.capital_letters` (S; the pilot needs it: X = x²), and move `num.long_division` (S) to pack K, because its two exercises need the arithmetic engine anyway. The size stays 16.5.

---

## Build log

**2026-12-11, B2.1 part 1: `line.system` built (uncommitted).**

- Engine `src/engine/linearSystem.ts` (exact fractions): the row of an equation (read by evaluation at rational points, confirmed affine at others; null for xy, x², 1/x), row reduction, rank, «is a consequence» (a combination of the rows; for a system with no solution, a part of it with solutions, or 0 = b), solve (unique / none / infinite), 2×2 and 3×3 determinants, Cramer's D and Dᵢ. Tests `linearSystem.test.ts`.
- Judge `src/method/systemLine.ts`: one equation per line in the paper's letters (a chain `5x+2(3x−7)=11x−14=8` checked link by link, statements joined by ⇔ each checked); finished by `S={(2;−1)}` (or «,», or `(x;y)=(2;−1)`), `S=∅`, or a family `S={(x;−x/2+2),x∈ℝ}` (checked at sampled values, and as many directions as free unknowns); a couple alone that satisfies is a line on the way. «Montrer que (Σ) équivaut à …» (`equivalentTo`): finished when each printed equation is reached in its printed form; a printed equation copied first finishes nothing (D99). Named slips: `sys_sign_moved`, `sys_rhs_not_multiplied`, `sys_combination_sign`, `sys_couple_swapped` (words in `methodMutations.analysis.misconceptions.json`, new skill `linear-systems`, reviewed: false). «Show me» gives the engine's set. Tests `systemLine.test.ts` (1s-sys-1 Q1 to Q4b, a 3×3 Gauss).
- Template `sys_solve` (`src/method/templatesSystem.ts`, cards `method`, `solve`, `conclude`; args `unknowns` (2 or 3 line letters, default x, y), `equations`, `equivalentTo`, `expect` (the couple, "none" or "infinite", checked against the engine)). Board wiring: `GraphNode.system` (graph.ts: line node, keys = the unknowns + the set keys), `frame.ts` (evaluateLine, reviewLine), `route.ts` (show me), `mistakes/named.ts`, `ai/packs/build.ts` (the step for the tutor, never the solution), i18n `systemNode.system`. Tests `packB2.test.ts`.
- Fix found on the way, for B1 too: `lineLatex` now draws a set's braces (`S = \{(2;−1)\}`); KaTeX used to swallow them as a group.
- **Not done yet:** `line.capital_letters`. `Y` is an internal placeholder in three places (the editor's held names, the line renderer's held names, α on relation lines), so capitals need an editor change and a simulator pass; it blocks 1s-sys-3 (X, Y) and B2.2's X = x². The pilot exercise `1s-sys-1` is not written: by `docs/NEW_EXERCISE.md` it is one fresh session (`--subject analysis` for now; the `algebra` subject of section (f) is not added). Parameter m (discussion) and Cramer's named D lines are not in the judge yet (3ème Info rows).

## (a) Every kind of step the algebra exercises ask for

These are the rows of the maps that need a B2 piece. «Exercises» is split as 1ère / 2ème / 3ème / Bac. Each example comes from our own exercises.

| # | Kind of step | Piece | Exercises (1è/2è/3è/Bac) | Rows | Example |
|---|---|---|---|---|---|
| 1 | **Solve a system** of 2 or 3 linear equations (substitution, elimination, Cramer, Gauss), write a system from a text, discuss by a parameter m | `line.system` | 26 (4/4/14/4) | 62 | 1s-sys-1 Q1: 3x − y = 7 and 5x + 2y = 8, by substitution: S = {(2 ; −1)} |
| 2 | **Polynomials and the trinôme**: expand, factor (identités remarquables), Δ and roots, factor by a known root, sum and product, change of variable X = x², identification of coefficients | `tpl.polynomial` | 28 (5/15/4/4) | 65 | 2s-t1-ch02-1 Q2a: Δ = 49, x₁ = −1/2, x₂ = 3 |
| 3 | **Absolute value**: drop the bars by the sign, \|A\| = k, \|A\| ≤ k, \|A\| = \|B\|, a distance, cases | `tpl.absolute_value` | 16 (5/5/1/5) | 24 | 2s-t1-ch01-2 Q3a: \|2x − 3\| = 5 ⇔ 2x − 3 = 5 ou 2x − 3 = −5 |
| 4 | **Build a table**: signs of a product or a quotient (‖ at a forbidden value), a variation table without f′, a table of values | `comp.TableBuilder` | 7 (2/4/1/0) | 10 | 2s-t1-ch02-1 Q3b: the table of (2x² − 5x − 3)/(x − 1) |
| 5 | **Draw an interval** on a graduated line | `comp.IntervalBuilder` | 2 (2/0/0/0) | 2 | 1s-num2-1 Q6a: [1 ; 7/4] on a graduated line |
| 6 | **Affine and linear functions**: from two images or two points, f(x) − f(x′) = a(x − x′), a family h_m | `tpl.affine_function` | 5 (5/0/0/0) | 15 | 1s-aff-1 Q1a: a = (f(4) − f(−2))/(4 − (−2)) = −3/2, b = 4 |
| 7 | **Sens de variation without f′** (2ème): the sign of f(a) − f(b), composition with √ or a square, a table by symmetry or by pieces | `tpl.variation_no_derivative` | 6 (0/6/0/0) | 9 | 2s-gen-2 Q2b: S decreasing on [0 ; 3], increasing on [3 ; 6] |
| 8 | **Reference curves**: vertex and axis of a parabola, centre and asymptotes of a hyperbola, a curve as the image of another (translation, symmetry) | `tpl.ref_curves` | 3 (0/3/0/0) | 8 | 2s-fref-3 Q1c: centre (1 ; 2), asymptotes x = 1 and y = 2 |
| 9 | **«Poser la division»** of two whole numbers, the repeating block | `num.long_division` | 2 (2/0/0/0) | 3 | 1s-num1-1 Q4a: 9 ÷ 14, the remainder 6 comes back |
| — | Change of variable in capital letters (X = x², X = √x, X = \|x\|, a length L) | `line.capital_letters` (new id, was `new:` in the maps) | 3 (0/3/0/0) + 1s-sys-3 | 5 + 3 | 2s-t1-ch02-1 Q4b: X = √x, X = −1/2 refused, x = 9 |

Kinds 1, 2 and 6 make up most of 1ère's algebra. Kinds 2, 3, 7 and 8 make up most of 2ème. In 3ème and the Bac, B2 is mostly systems (identification of a, b, c) and the trinôme inside analysis exercises.

---

## (b) How the app checks each piece

**The idea.** Each piece is an engine function that knows the exact answer (fractions and pack A's exact values, never a float shown as a fact), plus a template that checks every argument when the exercise loads. A content mistake throws (EngineError) and the exercise does not load. The student's lines are read by the readers we have; only the two components are new screens, and their answer arrives as one line, judged by the board (as pack C's placement and pack D's area).

Sizes: S = 1, M = 2.5, L = 5.

### 1. `line.system` (M): systems of equations

- **He does:** one equation per line, in the paper's letters (x, y, z; a, b, c; X, Y with the capital piece): «y = 3x − 7», «5x + 2(3x − 7) = 8», «11x = 22», «x = 2», «y = −1», then the couple «S = {(2 ; −1)}». For elimination, the line is the combined equation («−19y = 57»), and the combination itself is a pick card («L2 − (3/2)L1»). For Cramer, D, Dx, Dy are named value lines («D = 3 × 2 − (−1) × 5 = 11»). «Mettre en équation» (1s-sys-2 Q1): he writes each equation of the problem; for 3 unknowns, Gauss is a list of combined equations.
- **The engine checks** (new `src/engine/linearSystem.ts`, exact fractions): each line is a **consequence of the system** (its coefficient row is a combination of the system's rows, an exact span test), so a correct substitution or elimination passes in any order and a wrong one is caught at the line where it happens; the couple or triple is the solution; «pas de solution» / «une infinité» are picks whose truth is the rank; an infinite set «S = {(x ; −x/2 + 2), x ∈ ℝ}» is checked by sampling x. With a parameter m: the coefficients are expressions in m; D(m) is a letter line in m (pack B1), and each case (m ≠ ±1, m = 1, m = −1) is checked at that value.
- **Slips it names:** a term moved without its sign («3x − y = 7 ⇒ y = 3x + 7»); an equation multiplied but not its right side; a subtraction of two equations with the sign lost on one term; the couple swapped (y ; x); stopping at x with no y; D = ab′ + a′b; Dx with the wrong column replaced; in Gauss, the pivot not applied to the right side.
- **Rows it flips: 34.** 1s-sys-1 1, 2, 3a, 3b, 4a, 4b, 5b; 1s-sys-2 1, 4a, 4b, 6a; 1s-sys-3 1, 2.i, 2.ii, 2.iii, 3a, 3b; 2s-gan-2 1a; 3s-aa-gen-2 1b; 3s-aa-lim-2 2; 3sab-stsi-f-3 1b; 3s-discret-sys-3 1, 2, 3; 3s-discret-sys-4 1, 3; 3s-discret-sys-5 1a, 1b, 1c, 2a, 2c; 4sab-bac-si-ln I2a; 4s-ea-matrices-2 3a; 4s-ea-bac-si-2025p-3 4a. The other 28 rows also need geometry (G), space (I), complex numbers (J) or matrices (N).

### 2. `line.capital_letters` (S, new): X, Y, L as unknowns

- **He does:** «X = x²», «2X² − 5X − 3 = 0», «X = 3 ou X = −1/2», then back to x. The step declares its capitals (`letters: ["X"]`); the pad shows X in place of x.
- **The engine checks:** the X lines as lines in one letter (pack B1 `letter_lines`, `fn_equiv`); the condition X ≥ 0 and the refused value as picks whose truth is computed; the final x set by `sameTruthSet`.
- **Why it is needed:** capitals are kept today for named things (I, J, K, L integrals, F, G functions, counting keys A, C). A step may use a capital only when it does not clash with those; the loader refuses a clash.
- **Slips:** X = −1/2 kept for X = √x; x² = −1/2 «solved»; forgetting x = −√3 after x² = 3.
- **Rows it flips** (with `tpl.polynomial`): 2s-t1-ch02-1 4a, 4b, 4c, 5b; 2s-t1-ch02-2 A1b; 2s-trig-3 4a (that exercise also needs pack F); and the systems in X, Y of 1s-sys-3 2.i to 2.iii.

### 3. `tpl.polynomial` (M): polynomials and the trinôme

- **He does:** expand or factor as lines (today's `fn_rewrite` with `given: false`, the goal being the factored or expanded form); Δ as a value line, then √Δ, x₁ and x₂, then S = {…}; «1 est une racine évidente» as P(1) = 0; the quotient by (x − a) written as «P(x) = (x − 2)(x² + 3x − 2)», found by identification (a, b, c lines and a small system) or on paper; the sign of a trinôme through the table (TableBuilder); S and P of the roots, the other root c/a, two numbers of given sum and product; a discussion on m (Δ(m) as a line in m, then its sign).
- **The engine checks** (new `src/engine/polynomial.ts`): the exact coefficients of an expression in x (read by evaluation at rational points, then confirmed at others), the degree, Δ, the roots (fractions, or (−b ± √Δ)/2a with √Δ simplified by pack A), the factored form, the quotient and remainder of a division by (x − a) or by a trinôme, identification as a linear system (piece 1), S = −b/a and P = c/a.
- **Slips:** Δ = b² + 4ac; (−b ± Δ)/2a with no root; a forgotten in a(x − x₁)(x − x₂); (a − b)² = a² − b²; (a + b)² = a² + b²; a³ − b³ = (a − b)(a² + b²); the sign of a trinôme taken as the sign of a between the roots; a double root counted twice; a quotient of the wrong degree.
- **Rows it flips: 53.** 1s-alg-1 1a, 1b, 2c, 3, 5; 1s-alg-2 1, 2, 3a, 3b; 1s-alg-3 1b, 2a; 1s-eq-1 2a, 2b, 2c, 4a, 4b.i; 1s-eq-3 2a; 2s-t1-ch02-1 2a, 3a, 3b, 4a, 4b, 4c, 5a, 5b, 5c; 2s-t1-ch02-2 B3a, B3b, B4b; 2s-t1-ch02-3 1a, 1b, 1c, 2, 3a, 3b, 4; 2s-t1-ch03-1 2a, 2b, 4a; 2s-t1-ch03-2 1b, 2a, 2b; 2s-t1-ch03-3 2; 2s-suge-1 2a.ii; 2s-gen-3 3a; 2s-fref-1 A2b.i; 2s-fref-2 4c; 2s-trig-3 4a; 3s-gp-tr-2 2c; 3s-gp-tr-5 3b; 4s-aa-etu-1 2a; 4s-aa-pri-2 1b; 4s-aa-ed-2 A1. The other 12 rows also need G, I, J, F or K.

### 4. `comp.TableBuilder` (M): sign, variation and values tables. Mockup first

- **He does** (recommended mockup A, «Ligne par ligne»): the row of x first, typed in order (or printed when the paper gives it); then one row per factor, tapping + / − in each interval and 0 / ‖ under each value; then the last row by the rule of signs. Each row is checked before the next one opens. A variation table has an arrow row (tap ↗ / ↘) and value cells (typed). A values table has typed cells only. Then the next step is the solution set, typed (pack B1).
- **The engine checks** (new `src/engine/signTable.ts`): from the content's factors (each an expression in x, with its power and whether it is in the denominator), the sorted exact values of x (roots and forbidden values), the sign of each factor on each interval (evaluated exactly at a rational point inside), the product row, 0 and ‖; for a variation table, the monotony on each interval (sampled, as `fn_variation` does) and the exact values; for a values table, each value. His table arrives as one encoded line and is judged row by row (as pack C's placements).
- **Slips:** a forbidden value forgotten in the row of x; 0 under a forbidden value instead of ‖; a 0 in the row of the wrong factor; the sign of ax + b reversed when a < 0; the rule of signs on the last row; values out of order (−1/2 and −1/3); later, a closed bracket at a ‖ in the solution set.
- **Two more modes, same screen** (from the devoirs, section (h)): a given table, read-only, with questions on it; and a cases table whose cells hold expressions, for absolute value by cases.
- **Built from** `VariationTableBuilder.tsx` and `variation.ts` (tap-to-cycle cells and the diagnosis), the value pad and value lines of the board. It emits an event for each cell and each row check, and has a read-only replay mode.
- **Rows it flips: 9** (1s-eq-1 4c; 1s-eq-3 2b, 3b.i; 2s-t1-ch02-1 3a, 3b; 2s-t1-ch03-1 3, 5c; 2s-t1-ch03-2 3; 2s-t1-ch03-3 4), plus the tables of `tpl.variation_no_derivative` below. 3s-gp-tr-4 4a waits on pack F. Later it can replace the «table» pick card of `fn_variation` in Bac exercises (question 5).

### 5. `comp.IntervalBuilder` (M): an interval on a graduated line. Mockup first

- **He does** (recommended mockup A, «Poser les bornes»): taps a tick to put an end, taps it again for «fermé / ouvert» (a third tap removes it), «← −∞», «+∞ →», «+ morceau» for a union, ◀ ▶ to move the chosen end one tick.
- **The engine checks:** the drawing is turned into a set and read by `src/engine/intervals.ts` (pack B1), then compared with the engine's set by `sameTruthSet`. No new engine.
- **Slips:** a bracket turned the wrong way; an end on the wrong tick (7/4 drawn at 1,7); a closed bracket at ∞; a piece missing in a union.
- **Rows it flips: 2** (1s-num2-1 6a.ii, 1s-num2-2 4a.ii). Both exercises also need order reason cards («la racine carrée conserve l'ordre»), which are G0's part 1 of `proof.reasons_lower`. **G0 started on 2026-12-11** (session pack-g0) and builds the graduated line of `comp.PointPlacer`; IntervalBuilder is that line plus brackets and shaded pieces. So: built after G0 has landed, it reuses the line, and with G0 and B2.3 it makes **1s-num2-1 and 1s-num2-2 playable** (1ère +2).

### 6. `tpl.absolute_value` (S)

- **He does:** «|√3 − 2| = 2 − √3» after a sign claim («√3 < 2», pack B1 `num_claim`); «|2x − 3| = 5 ⇔ 2x − 3 = 5 ou 2x − 3 = −5»; «|x + 1| ≤ 2 ⇔ −2 ≤ x + 1 ≤ 2»; «|a| = |b| ⇔ a = b ou a = −b»; by cases (|x − 1| + |x − 3| = 4): on each interval a line without bars, then he keeps only the solutions that lie in their case.
- **The engine checks:** the parser already reads `abs`; the ⇔ chains are `fn_equiv` with `set: true` (pack B1); the new template adds the cases (one sub-step per interval, each with its own `on`), the distance reading |x − a| = d(x ; a), and the sign claims.
- **Slips:** |a − b| = a − b without the sign; |x + 1| > 2 ⇔ x + 1 > 2 only; |−x| = x; a solution kept outside its case; the «ou» turned into «et».
- **Rows it flips: 18.** 1s-num2-1 4, 6c; 1s-num2-2 3; 1s-eq-1 2c; 1s-eq-3 1b; 2s-t1-ch01-1 3b, 4a, 4b; 2s-t1-ch01-2 3a, 3c, 3d; 2s-t1-ch01-3 2a, 2b; 2s-gen-3 3a, 3c; 3sab-etu-2 1a; 4sab-int-1 1c; 4sab-bac-se-sui 3a. The other 6 rows also need G or I.

### 7. `tpl.affine_function` (S)

- **He does:** a = (f(x₂) − f(x₁))/(x₂ − x₁) as a value line, then b, then «f(x) = −3x/2 + 4»; a linear function from one image; f(103) − f(100) = 3a without f(100); a family h_m: «linéaire ⇔ 3m − 1 = 0», the fixed point («h_m(−3) = 5 pour tout m», a line in m).
- **The engine checks:** a and b exactly from the two data; the function line against the content's function (`letter_lines` in x and m for the family); the claims «parallèle», «constante», «passe par un point fixe» as picks whose truth is computed.
- **Slips:** the slope upside down (Δx/Δy); the two points mixed ((x₁ ; y₂)); b computed from the wrong point with a sign error; «linéaire» confused with «constante».
- **Rows it flips: 15.** 1s-lin-1 1a, 3a, 5b; 1s-lin-3 1a, 5a; 1s-aff-1 1a, 1d, 2, 5a; 1s-aff-2 1a; 1s-aff-3 3b, 4a, 4b, 4c, 4d.

### 8. `tpl.variation_no_derivative` (M)

- **He does** (2ème, no f′): f(a) − f(b) factored, as a line in a and b (pack B1 letters); its sign when a ≤ b in an interval, as a claim; the conclusion «S est décroissante sur [0 ; 3]» (a pick); then the table (TableBuilder, variation kind). Also: √ is increasing so √(a + 4) ≤ √(b + 4); the table of g by symmetry; the table of |f| in pieces.
- **The engine checks:** the factored form of f(a) − f(b) (sampled in a and b); the sign claim **in two letters under a constraint** (a ≤ b, both in I), sampled on that region: this is pack B1's open item `line.letters_constraint`, done here for this case; the monotony and the table.
- **Slips:** (a − b) taken positive when a ≤ b; the conclusion reversed (f(a) − f(b) ≤ 0 with a ≤ b read as decreasing); a table whose arrows disagree with the sign shown.
- **Rows it flips: 9.** 2s-gen-1 4c; 2s-gen-2 2b; 2s-gen-3 1b, 2c, 3b; 2s-fref-1 A2a, B1a.ii; 2s-fref-2 1c; 2s-fref-3 2b.

### 9. `tpl.ref_curves` (S)

- **He does:** from the canonical form (already a `fn_rewrite`), the vertex S(2 ; 2) and the axis x = 2 as value lines; for y = 10/(x − 10) + 10, the centre and the asymptotes «x = 10», «y = 10»; a translation as lines «x′ = x − 4», «y′ = y»; the equation of the image curve.
- **The engine checks:** α and β from the expression; the centre and asymptotes; the image equation by mapping sample points of the first curve and testing them in his equation.
- **Slips:** the vertex (−α ; β); the asymptote x = −α; a translation by the opposite vector; the symmetric by (x ; −y) confused with (−x ; y).
- **Rows it flips: 8.** 2s-fref-1 A1a, A1b, A1c, A2c, B1b.i; 2s-fref-2 1b, 3a; 2s-fref-3 1c.

### 10. `num.long_division` (S): moved to pack K

Its 3 rows (1s-num1-1 4a, 4b; 1s-num1-2 3b.i) also need `engine.arith`, and both exercises have many arithmetic rows (PGCD, decomposition). Built in B2, it would make nothing playable. It belongs with pack K's division boards (question 6).

**Never checked anywhere:** the paper's brace «{» of a system and the words «par substitution» (a pick card says which method), a Horner grid or a posed division of polynomials on paper (he writes the quotient; question 7), the drawing of a curve by hand (pack C's `curve_draw` places its key points), and open questions («Interpréter graphiquement», a sentence card).

---

## (c) The slices, in build order

Inside each slice the order is: the engine first, then the lines, then the templates, then the component.

### B2.1 «Systèmes»: size 3.5, no new screen

1. `src/engine/linearSystem.ts` and its tests (exact Gauss, rank, the span test, determinants, a parameter).
2. `line.system` (M): the reader of an equation in several letters, the couple and triple in set notation («{(2 ; −1)}»), the system templates.
3. `line.capital_letters` (S): X, Y, L on a step that declares them.

**Pilot: 1s-sys-1** (substitution, elimination, no solution, infinitely many, the system of a reading): all 7 of its missing rows need only this slice.

New playable (7): 1ère 1s-sys-1, 1s-sys-3; 3ème 3s-aa-gen-2, 3s-aa-lim-2, 3s-discret-sys-3, 3sab-stsi-f-3; Bac 4sab-bac-si-ln. (3s-aa-gen-2 and 3s-aa-lim-2 keep one `extend` row each, as today.)

### B2.2 «Polynômes et tableaux de signes»: size 5, the table screen

1. `src/engine/polynomial.ts` and `src/engine/signTable.ts`.
2. `tpl.polynomial` (M).
3. `comp.TableBuilder` (M): **mockup first**, after your choice.

**Pilot: 2s-t1-ch02-1** (the trinôme), as MISSING_PIECES.md says: canonical form, Δ, factorisation, the sign table with a forbidden value, X = x² and X = √x, sum and product. It needs this slice and the capitals of B2.1.

New playable (11): 1ère 1s-alg-1, 1s-alg-2, 1s-alg-3; 2ème 2s-t1-ch02-1, 2s-t1-ch02-2, 2s-t1-ch02-3, 2s-t1-ch03-1, 2s-t1-ch03-2; Bac 4s-aa-ed-2, 4s-aa-etu-1, 4s-aa-pri-2. (4s-aa-ed-2 keeps its `extend` row.)

### B2.3 «Valeur absolue»: size 1

1. `tpl.absolute_value` (S).

**Pilot: 1s-eq-3** (|2x − 5| ≤ 3 and |x + 1| > 2, a factored square, a quotient's sign table): it uses B2.2 too.

New playable (5): 1ère 1s-eq-1, 1s-eq-3; 2ème 2s-t1-ch01-2; Bac 4sab-bac-se-sui, 4sab-int-1. (2s-t1-ch01-2 keeps its `extend` row.)

### B2.4 «Fonctions de 2ème»: size 4.5

1. `tpl.affine_function` (S).
2. `tpl.variation_no_derivative` (M), with the claim in two letters under a constraint, and the variation kind of TableBuilder.
3. `tpl.ref_curves` (S).

**Pilot: 2s-fref-1** (a parabola and √(x + 4)): vertex and axis, the homothety and translation of P₀, the variations, the translation of Γ₀. Then 1s-aff-1 for the affine part.

New playable (8): 1ère 1s-aff-1, 1s-aff-2, 1s-lin-1, 1s-lin-3; 2ème 2s-fref-1, 2s-fref-2, 2s-fref-3, 2s-gen-3.

### B2.5 «La droite graduée»: size 2.5, the interval screen

1. `comp.IntervalBuilder` (M): **mockup first**, after your choice. It is built on G0's graduated line (pack-g0, started 2026-12-11), so it may come out smaller than M.

**Pilot: 1s-num2-1** (powers, radicals, order, |x − 2|, Q6a the interval on a line). New playable: none from B2 alone; **with G0 landed: 1ère 1s-num2-1, 1s-num2-2** (their order cards are G0's).

### What the slices give, and what B2 changes for the classes

| Slice | Size | Size so far | 1ère | 2ème | 3ème | Bac | New | Pilot | New screen |
|---|---|---|---|---|---|---|---|---|---|
| B2.1 systèmes | 3.5 | 3.5 | 2 | 0 | 4 | 1 | 7 | 1s-sys-1 | — |
| B2.2 polynômes + tableaux | 5 | 8.5 | 3 | 5 | 0 | 3 | 11 | **2s-t1-ch02-1** | TableBuilder |
| B2.3 valeur absolue | 1 | 9.5 | 2 | 1 | 0 | 2 | 5 | 1s-eq-3 | — |
| B2.4 fonctions de 2ème | 4.5 | 14 | 4 | 4 | 0 | 0 | 8 | 2s-fref-1 | — |
| B2.5 droite graduée | 2.5 | 16.5 | 0 (2 with G0) | 0 | 0 | 0 | 0 (2 with G0) | 1s-num2-1 | IntervalBuilder |
| **Pack B2** | **16.5** | | **11** | **10** | **4** | **6** | **31** | | |

Chapter slots with at least 1 and at least 3 playable exercises (the 37 app exercises included):

| | Before B2 | After B2 | After B2, F and G |
|---|---|---|---|
| 1ère (16 slots) | 2 and 0 | 5 and 3 | 11 and 9 |
| 2ème (19 slots) | 2 and 0 | 7 and 2 | 11 and 9 |
| 3ème (77 slots) | 41 and 35 | 42 and 37 | 51 and 50 |
| Bac (66 slots) | 43 and 32 | 43 and 39 | 43 and 40 |

**Still blocked after B2:** 42 of the 73 exercises that use a B2 piece also need another pack: G plane geometry 29, I space 10, F trigonometry 5, K arithmetic 5 (with long division moved there), N matrices 5, J complex 2, H transformations 1 (an exercise can need several). The ones G alone frees: 1s-aff-3, 1s-num2-1, 1s-num2-2, 1s-repere-1, 2s-gan-1, 2s-gan-2, 2s-gan-3, 2s-gen-1, 2s-gen-2, 2s-suge-1, 2s-t1-ch01-1, 2s-t1-ch01-3, 2s-t1-ch05-3, 3sab-etu-2.

**Why this order.** B2.1 needs no screen, so it can start while you choose the mockups, and it fills 1ère's «Systèmes» and several 3ème exercises. B2.2 is the heart of 2ème (the trinôme and polynomials) and holds the pilot. B2.3 and B2.4 are small once B2.2 exists. B2.5 comes last because it sits on G0's graduated line, which another session is building now.

---

## (d) «J'écris seul» on an algebra question

The solo sheet stays as D87, D100 and D115 made it.

- **A system:** the two equations are pinned at the top of the copy; he writes his lines in any order; «Vérifier ma preuve» marks the first line that is not a consequence of the system. The method (substitution or elimination) is a sentence card.
- **A table:** the same TableBuilder sits on the copy, filled freely (all rows open at once, as mockup B); «Vérifier ma preuve» marks the first wrong row only, so the check gives nothing away.
- **An interval on a line:** the IntervalBuilder opens in a sheet; he comes back to the copy with his drawing as a picture.
- **A solution set:** typed, as today (pack B1).

---

## (e) Questions for you

**Answered 2026-12-11 (owner «yes start with defaults»): every default is kept, so mockup A for both screens.** Each one has a default. «OK» keeps them all. Section (h) says what the Tunisian devoirs showed for questions 3, 6, 7 and 10.

1. **The table screen.** Which mockup: A «Ligne par ligne», B «Toute la grille» or C «Les signes sur la droite»? *Default: A.* It is the paper's table, it finds a mistake in the row where it happens, and nothing is computed while a finger moves.
2. **The interval screen.** Which mockup: A «Poser les bornes», B «Garder les morceaux» or C «Écrire, puis voir»? *Default: A.* It is what «représenter sur une droite graduée» asks, and placing 7/4 between 1 and 2 is part of the skill.
3. **When to build the interval screen.** G0 (started today) builds the graduated line; IntervalBuilder adds the brackets and the pieces on top of it. Build it as the last slice of B2, after G0 has landed? *Default: yes. With G0 it makes 1s-num2-1 and 1s-num2-2 playable (1ère +2).*
4. **The row of x in a sign table.** He types the values himself when finding them is the point of the question (inequations in 1ère and 2ème); the row is printed when the paper gives it («sur [0 ; 3] et sur [3 ; 6]»). *Default: yes.*
5. **Bac variation tables.** Once TableBuilder exists, new Bac exercises use it in place of the «table» pick card of `fn_variation`. The exercises already built keep their pick card until you have played one with the new table. *Default: yes.*
6. **Long division.** Move `num.long_division` to pack K (arithmetic), because its two exercises also need the arithmetic engine. *Default: yes.*
7. **Dividing polynomials.** He writes the quotient as a line («P(x) = (x − 2)(x² + 3x − 2)») and may find it by identification on the board; the paper's Horner grid or posed division stays on paper. *Default: yes. A Horner grid (a values table in TableBuilder) comes later only if teachers ask for it.*
8. **Systems on the board.** One equation per line, no brace key; the method is a pick card; the answer is written S = {(2 ; −1)}, with «;» inside the couple as in the books. *Default: yes.*
9. **Capital letters.** Add `line.capital_letters` to B2 (S, about 1 point), so that X = x², X = √x and the systems in X, Y play. *Default: yes.* Without it the pilot loses 4 of its 12 questions.
10. **«,» or «;» between the ends.** The books and handwritten corrections write [1 ; 7/4], typed sites write [1, 7/4]. The board shows «;» (the comma is the decimal comma). Should it also read «,» as a separator when no end has a decimal comma? *Default: yes, read both, show «;».*

All new derja sentences and slip notes are `reviewed: false` until the teacher reads them. The app's subject list gets an «algebra» tag with the first B2 exercise (plumbing, `EXERCISE_SUBJECTS`).

---

## (f) The shared files it would touch

**New files** (nobody else edits them): `src/engine/linearSystem.ts`, `polynomial.ts`, `signTable.ts`; `src/method/systemLine.ts`, `tableLine.ts`, `templatesSystem.ts`, `templatesPolynomial.ts`, `templatesAlgebra.ts` (absolute value, affine functions, variation without f′, reference curves); `src/components/algebra/TableBuilder.tsx`, `IntervalBuilder.tsx`, `tableSchema.ts`, `intervalSchema.ts`; `src/content/methodMutations.algebra.misconceptions.json`; tests `src/method/packB2.test.ts`, `src/components/algebra/*.test.tsx`.

**Shared files, small edits** (the same files packs C, D and E touched):

| File | What changes | Slice |
|---|---|---|
| `src/method/graph.ts` | the pad notation for a system step, `table` and `interval` boards | B2.1, B2.2, B2.5 |
| `src/method/library.ts` | three imports, one misconception file | B2.1, B2.2, B2.4 |
| `src/method/lineLetters.ts` | capitals on a step that declares them | B2.1 |
| `src/lesson/lines/editor.ts` | the X, Y keys, the couple «(x ; y)» | B2.1 |
| `src/engine/intervals.ts` | couples and triples in a set | B2.1 |
| `src/method/exprLine.ts`, `relationLine.ts` | one `system` branch each | B2.1 |
| `src/app/screens/hybrid/StepCard.tsx` | the table and the line replace the pad, as the grid and the area do | B2.2, B2.5 |
| `src/components/registry.ts`, `ComponentHost.tsx`, `catalogMeta.ts`, `contract.ts`, `src/ai/prompt/catalogAi.ts` | the two components | B2.2, B2.5 |
| `src/method/note.ts`, `replies.ts` | the words for a wrong row or a wrong end | B2.2, B2.5 |
| `src/i18n/fr.json`, `ar-TN.json` | `method.systemNode.*`, `method.tableNode.*`, `component.intervalBuilder.*` (derja `reviewed: false`) | all |
| `src/content/schema.ts` | the «algebra» subject | B2.1 |
| `docs/DATA.md` | the new events (a cell set, a row checked, an end placed) | B2.2, B2.5 |

**Timing:** the AreaUnderCurve work (pack D) is editing `graph.ts`, `library.ts`, `StepCard.tsx`, `ComponentHost.tsx`, `registry.ts`, `catalogMeta.ts`, `note.ts`, `replies.ts` and the i18n files right now. B2 starts after that work has landed. B2.1 touches the fewest of these files and no component, so it goes first.

---

## (g) What later packs reuse

- **G plane geometry:** the line of intersection of two lines and the analytic-geometry rows use `line.system` (10 rows: 1s-repere-1, 2s-t1-ch05-3, 2s-gan-1 to 3, 3s-gp-ps-2). The other way round, IntervalBuilder is built on G0's graduated line.
- **I space and N matrices:** 3×3 systems, the span test (coplanar, «famille liée»), Gauss.
- **J complex:** a 2×2 real system for z = x + iy; identification of a and b in (z − 1)(z² + az + b).
- **F trigonometry:** a trinôme in cos x (3s-gp-tr-2, 3s-gp-tr-5) and a sign table on [0 ; 2π[ (3s-gp-tr-4).

---

## (h) Tunisian séries and devoirs read for this plan

Read on 2026-12-11 on devoir.tn and sigmaths (sigmaths online exercises, its uploaded devoirs, and the official programme PDFs). tadris.tn now sends to a video and lesson platform, so nothing was read there. Only question types and notation were noted. Nothing was copied, no PDF was kept, and teacher names are left out.

**Documents (about 40):**
- 1ère: devoir.tn séries on systems (2011-12), on first-degree equations and inequations (2021-22), on produits remarquables, on activités numériques I (2019-20), série n°4 (2020-21), a révision de synthèse (2021-22); sigmaths DC1, DC3, DC4, DS1 (2019-20), DC2 (2017-18), a série (2018-19), and about 25 online exercises (équations, fonctions affines, systèmes, activités numériques II).
- 2ème Sciences: sigmaths DC1, DC2, DS1 (2019), DC2 and DS2 (2018), DC1 (2015), DS2 (2016); devoir.tn séries n°2 and n°3 (2019-20) and a série on polynomial functions; about 25 sigmaths online exercises (second degré, polynômes, fonctions).
- 3ème: devoir.tn 3ème Sc. de l'informatique DC2 and DS2 (2009 to 2018, 20 scanned, 5 with systems); sigmaths 3ème Info DS1 (2016), 3ème Maths DC1/DS1 (2019 to 2021), 3ème Sc. exp. DC1 (2016), the online «généralités» exercises; the official programmes of 1ère–2ème and 3ème–4ème.

**Most frequent question types** (number of documents):
- 1ère: factorise with the identités remarquables (cubes too), then produit nul (8); first-degree inequations answered as an interval (6); absolute value, «écrire sans valeur absolue» then solve (6); systems by substitution, elimination, graphically, with a change of variable (1/(a − 1), z²) and word problems (4, and 6 online); affine functions from two images, a point on the line with a parameter (4); sign tables of products and quotients with up to 4 factors (3); encadrements (3); a distance on a graduated line (1).
- 2ème: Δ, roots, a(x − x₁)(x − x₂) (9); the sign of a trinôme, inequations with quotients (6); degree 3 or 4: «vérifier que 2 est racine», then identification (x − 2)(ax² + bx + c) (5); absolute value, including |A| ≤ |B| by squaring (5); reference curves: vertex and axis from the canonical form, coefficients from three points or from a hyperbola's centre, the curve of g(|x|) (5, and 8 online); sum and product of the roots (4); bicarrées through X = x² (3); irrational equations (3); reading a **given** sign table (2).
- 3ème: in Maths and Sc. exp., sign tables only as a tool inside analysis; f(b) − f(a) factored for the variations (1); identification ax + b + c/(x − 1) (1). Systems only in **3ème Sc. de l'informatique** (Gauss on 3×3 with «matrice complète» 4, Cramer as «méthode des déterminants» 3, substitution 3, «aucune / une infinité / un couple» 2, a parameter 1, X = x², Y = y² 1).

**Notation:** «Résoudre dans IR» and «dans IR × IR» (IR and ℝ both); S = {…} or S_IR = {…}, ∅; French brackets, ∪, IR \ {…} or IR − {1}. The separator is mixed: typed sites use «,» (]−∞, −2/3]), handwritten corrections and many devoirs use «;», sometimes both in one correction. Couples: (36 ; 25) in 1ère, (2, −1) later, lists {(7, 0) ; (2, 5)}; systems named (S), (S₁) with a brace. Sign tables: x from −∞ to +∞, one row per factor, the last row, 0 under a root, a double bar at a forbidden value. Absolute value by cases: one row per |…| with its expression on each interval, then «1er cas : x ∈ ]−∞ ; −1]». Δ, x₁ and x₂ (x′, x″ not seen), «forme canonique», Δ′ sometimes, «racine évidente» in séries. Horner and posed polynomial division were never named.

**What it changes in this plan:**
1. **Systems are mostly 1ère and 3ème Info.** 3ème Maths, Sc. exp. and Technique have no systems chapter; Gauss, Cramer and a discussion by m are 3ème Info (and Économie-gestion). Our own systems exercises already sit there (`3s-discret-sys-*` are 3ème Info slots); in the Maths and Sc. exp. exercises a system only appears inside analysis (identification of a, b, c). The slice B2.1 stays as it is; in 1ère it must also play a change of variable (1/(a − 1)) and word problems, which it does.
2. **TableBuilder gets two more modes** (no new screen, same component): a **given table**, read-only, with questions on it (the sign of a, of Δ, of f(−7), then an inequation); and a **cases table** whose cells hold expressions (|x + 1| written x + 1 or −x − 1 on each interval), for absolute value by cases. Both are cell kinds of mockup A.
3. **Drawing an interval on a line is rare in devoirs.** They want interval notation; the line is used for distances (AM < 2). This supports keeping IntervalBuilder last (question 3), and C's drawing under a typed set stays a later idea.
4. **The separator «,» or «;»** in intervals and couples: question 10.
5. **No Horner and no posed division** of polynomials: the usual chain is P(a) = 0, identification, Δ, the table, the inequation. This supports question 7.
6. **No «poser la division»** of numbers in recent 1ère devoirs (the arithmetic is a = bq + r, Euclide, «est-il décimal ?»). This supports moving `num.long_division` to pack K (question 6).
