# 4s-ln-ex3

- Chapter: `4s-se.fonction-logarithme` (Fonction logarithme népérien, year 4s)
- Also for: `4s-m.fonction-logarithme`, `4s-st.fonction-logarithme`, `4s-si.fonction-logarithme` (D128 sharing: no `section` line, no sin/cos/tan)
- Subject: analysis
- Source: our own exercise, `4sab-ln-1` in `docs/exercises/4s/4s-analyse-b/LOGARITHME.md` (Exercice 1), batch D2 round 1 (`docs/content/D_BATCH2.md`). Its check: `docs/exercises/4s/4s-analyse-b/check_logarithme.py`.
- Model in the app: `4s-exp-ex2` (the same shape: equations, then f with limits, table, tangent, plot), `4s-ln-ex2` (ln limits at 0⁺), `bac2024p-ex3` (f(x)/x and the branche parabolique).
- Question-id prefix: `lg1` (`lg11a`, `lg12b2`).
- Stage: 3 (stages 1 to 3 pass with `--fast`); waits to be registered.

## Stage 0: the plan

### The exercise, as printed

1. Résoudre dans ℝ : a) ln(x + 1) + ln(x − 1) = ln 3 ; b) ln(3 − x) ≤ ln(x + 1) ; c) (ln x)² − ln x − 2 = 0.
2. Soit f la fonction définie sur ]0, +∞[ par f(x) = x − 2 ln x, et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
   a) Calculer lim_{x→0⁺} f(x) et interpréter graphiquement le résultat.
   b) Montrer que lim_{x→+∞} f(x) = +∞, puis calculer lim_{x→+∞} f(x)/x et lim_{x→+∞} (f(x) − x). Interpréter graphiquement.
   c) Calculer f′(x) et dresser le tableau de variation de f.
   d) En déduire que pour tout réel x > 0, 2 ln x < x.
   e) Écrire une équation de la tangente T à (C) au point d'abscisse 1.
   f) Tracer T et (C) (on donne 2 − 2 ln 2 ≈ 0,61).
   g) Discuter, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

In the JSON: no `statement`; part 1 (equations) has no function, so its intro is «Résoudre dans ℝ :» with the three equations as one `math` line (as `4s-exp-ex2` part 1); part 2's intro pins f as a `math` line (D113 rule 1).

### The questions: one app question per board step (13)

| Paper | Id | Template | Cards | What he writes or picks |
|---|---|---|---|---|
| 1.a | `lg11a` | `fn_equiv` `set: true`, `on` ]1, +∞[ | rewrite, solve, conclude | the domain first: x + 1 > 0 and x − 1 > 0, so x > 1 (pick); ⇔ lines ln((x + 1)(x − 1)) = ln 3 ⇔ x² − 1 = 3 ⇔ x = 2 on ]1, +∞[, S = {2} (set line; S = {−2 ; 2} is the slip `set_outside_domain`); conclusion (pick) |
| 1.b | `lg11b` | `fn_equiv` `set: true`, `on` ]−1, 3[ | rewrite, solve, conclude | the domain ]−1, 3[ (pick); ⇔ lines 3 − x ≤ x + 1 ⇔ x ≥ 1, S = [1 ; 3[ (set line; S = [1 ; +∞[ is `set_outside_domain`); conclusion (pick) |
| 1.c | `lg11c` | `fn_equiv` `set: true`, `on` ]0, +∞[ | rewrite, solve, conclude | the trick: X = ln x, a second-degree equation (pick); ⇔ lines (ln x − 2)(ln x + 1) = 0 ⇔ ln x = 2 ou ln x = −1 ⇔ x = e² ou x = e⁻¹, S = {e⁻¹ ; e²} (set line); conclusion (pick) |
| 2.a | `lg12a` | `fn_limit_lines` at 0⁺ | rewrite, limit, interpret | no forme indéterminée: x → 0, −2 ln x → +∞ (pick); +∞ (lim line); x = 0 asymptote verticale (pick) |
| 2.b | `lg12b1` | `fn_limit_lines` at +∞, `given`, goal x(1 − 2 ln x / x) | rewrite, limit, interpret | the written form (line: the forme indéterminée (+∞) − (+∞) removed by factorising by x); +∞ (lim line); no conclusion yet, see the next two (pick) |
| 2.b | `lg12b2` | `fn_limit_lines`, body f(x)/x | rewrite, limit, interpret | f(x)/x = 1 − 2 ln x / x (line); 1 (lim line); the direction y = x is possible, look at f(x) − x (pick) |
| 2.b | `lg12b3` | `fn_limit_lines`, body f(x) − x | rewrite, limit, interpret | f(x) − x = −2 ln x (line); −∞ (lim line); branche parabolique de direction la droite y = x (pick) |
| 2.c | `lg12c1` | `fn_derivative`, target (x − 2)/x | rule, inner, derive | a sum (pick); (ln x)′ = 1/x (line); f′(x) = 1 − 2/x = (x − 2)/x (line) |
| 2.c | `lg12c2` | `fn_variation`, `at: 2`, `topExact: "2-2ln(2)"` | sign, top, ends, table | f′ has the sign of x − 2 since x > 0 (pick); f(2) = 2 − 2 ln 2 (exact line); ends +∞, +∞ from 2.a, 2.b (pick); the table (pick) |
| 2.d | `lg12d` | `fn_relation` on ]0, +∞[, lhs 2 ln x < x, `given` | rewrite, compare, conclude | the minimum of f is 2 − 2 ln 2 > 0 (pick); 2 ln x = x − f(x) ≤ x − (2 − 2 ln 2) < x (relation line); conclusion (pick) |
| 2.e | `lg12e` | `fn_tangent` at 1 | slope, parallel, value, line, conclude | f′(1) = −1 (line); f(1) = 1 (line); y = −x + 2 (line); picks |
| 2.f | `lg12f` | `fn_sketch` | symmetry, asymptote, top | the asymptote x = 0 and the branche (pick); the minimum (2 ; 2 − 2 ln 2) (pick); the curve with T (pick) |
| 2.g | `lg12g` | `curve_read` (pack C), count by cases | look, read1, read2, conclude | the method: the horizontal line y = m against the table (pick); m < 2 − 2 ln 2: 0 solution (count line); m = 2 − 2 ln 2: 1 solution (count line); the whole discussion, m > 2 − 2 ln 2: two solutions, one in ]0, 2[ and one in ]2, +∞[ (pick) |

None is «Bientôt»; no «extend» row (all ten map rows are `ok`).

### The numbers (engine, probe of 2026-12-08)

All 13 graphs build (`buildGraphFor`, scratch probe in the notes folder `lg1/`):
- `fn_equiv` set: ln(x + 1) + ln(x − 1) = ln 3 on ]1, +∞[ ⇔ S = {2}; ln(3 − x) ≤ ln(x + 1) on ]−1, 3[ ⇔ S = [1 ; 3[; (ln x)² − ln x − 2 = 0 on ]0, +∞[ ⇔ S = {e⁻¹ ; e²}. The board names S = {−2 ; 2} and S = [1 ; +∞[ `set_outside_domain`.
- `fn_limit_lines`: f → +∞ at 0⁺; f → +∞ at +∞ (goal x(1 − 2 ln x / x)); f(x)/x → 1; f(x) − x → −∞.
- `fn_derivative`: f′(x) = 1 − 2/x = (x − 2)/x.
- `fn_variation` top: f(2) = 2 − 2 ln 2 ≈ 0,6137 (exact, checked at 10⁻¹²).
- `fn_relation`: 2 ln x < x on ]0, +∞[; the chain 2 ln x = x − f(x) ≤ x − (2 − 2 ln 2) < x is credited.
- `fn_tangent` at 1: f′(1) = −1, f(1) = 1, T: y = −x + 2.
- `curve_read` count: m < 2 − 2 ln 2 → 0, m = 2 − 2 ln 2 → 1 (`countForCase`).
- The corrigé in LOGARITHME.md agrees on every value.

**Engine limit met (pack C).** `curve_read` refuses the case `{above: 2 − 2 ln 2}`: `caseValues` tries m up to the minimum + 1000, whose left solution is x ≈ e⁻⁵⁰⁰, closer to the open end 0 than the grid's first point. So the case m > 2 − 2 ln 2 is in the closing pick (two solutions), not a count line. The count 2 for m in ]2 − 2 ln 2 ; 20[ is checked by the engine in our help test.

### Facts and pictures (D113)

- 1.a/1.b: ln a and ln b exist only for a > 0, b > 0: the domain comes first. ln a + ln b = ln(ab); ln is strictly croissante, so ln a = ln b ⇔ a = b, ln a ≤ ln b ⇔ a ≤ b. Picture: the curve of ln with a horizontal line.
- 1.c: X = ln x turns it into X² − X − 2 = 0; ln x = k ⇔ x = eᵏ. Picture: ln x with two horizontal lines.
- 2.a: ln x → −∞ at 0⁺, so −2 ln x → +∞. Picture: ln near 0⁺ (a model, never f).
- 2.b: (+∞) − (+∞) written as math; ln x / x → 0 at +∞ (croissance comparée). Picture: ln x under x.
- 2.c: (ln x)′ = 1/x; x > 0 so f′ has the sign of x − 2.
- 2.d: a minimum gives an inequality for all x; 2 − 2 ln 2 > 0 because ln 2 < 1.
- 2.e: y = f′(a)(x − a) + f(a).
- 2.g: the solutions of f(x) = m are the meeting points of (C) and the line y = m; read on the table.

### New for the app

Nothing new: every template exists (packs 0, A, B1, C). New slips go in our own misconceptions file.

### Owner's answer

Parallel batch: nothing new, defaults used (shared in the four ln chapters, derja + simple-French twins, `reviewed: false`).

## Decisions

- Parallel batch D2: nothing new for the app, defaults used (owner's answer above). No question built as «Bientôt».
- 3.(b) «Discuter suivant m» is `curve_read` with two read cards (m below the minimum → 0, m at the minimum → 1). The third case (m above → 2) is the right card of the conclusion pick, because `curve_read` refuses `{above: a}` on this function: `caseValues` tries m = a + 1000, whose left solution x ≈ e^(−500) is closer to 0 than the counting grid, so the engine counts 1. The help test checks the engine count of 2 at m = 3 and at m = min + 0,01.
- The count steps' level-3 line is `({})` with chips 0, 1, 2: the help schema refuses a template under 3 characters (`{}`, as in 3s-asymptotes-ex3, no longer parses) and `N={}` / `n={}` are unreadable for the count node.
- The similar question h(x) = 2 ln x − x reads `{above: a}` (its maximum): that direction works, only the minimum with a log branch at 0 fails.
- Glossary: domaine, asymptote, branche parabolique, tableau de variation, tangente, discuter (6 entries, all matched in the paper or the cards).
- Help examples: k(x) = x − 5 ln x, 3x − 5 ln x, 3x − 4 ln x; m(x) = 3x − ln x, 2x − ln x; g(x) = x − ln(x − 2) for the vertical asymptote (x = 2, not the answer x = 0); part 1 uses ln(x+5)+ln(x−5) = ln 11, ln(9−x) < ln(x+1), (ln x)² − ln x − 6 = 0.
- Stage 4: 3.(b)'s line is a chain from 2 ln x to x (`2ln(x)=x-f(x)≤x-(2-2ln(2))<x`): `fn_relation` with lhs 2 ln x and rhs x credits only a chain that starts on the lhs and ends on the rhs, so a line starting from f(x) ≥ … gets only a note. The help's level-3 line was changed to that chain.
- Stage 4: the curve_read graph of 4.c got names for read1 and read2; the read header of 2.b no longer says «montrer» (the word to find).

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Tutor notes

One per question: what the board picture shows and which component draws it.

- `lg11a` (1.a, ln(x+1) + ln(x−1) = ln 3): no board picture; the help draws g(x) = ln(x+5) + ln(x−5) with a `vline` at 5 (the domain starts there) and an `hline` at ln 11 (one meeting point) (`FunctionPlot`). Watch for the domain of one log only, and for S = {−2 ; 2} (the root outside the domain kept).
- `lg11b` (1.b, ln(3−x) ≤ ln(x+1)): help picture ln(x+1) − ln(9−x) coloured by sign on ]−1 ; 9[ (`FunctionPlot`, `colorBySign`): positive on one side only, cut by the domain. Watch for the sense flipped «because ln» and for S = [1 ; +∞[ (domain forgotten at the end).
- `lg11c` (1.c, (ln x)² − ln x − 2 = 0): help pictures X² − X − 6 by sign (two roots for the letter) and ln x with two `hline`s (each level meets ln once) (`FunctionPlot`). Watch for (ln x)² read as 2 ln x, the letter values kept as solutions, and the negative X dropped.
- `lg12a` (2.a, lim at 0⁺): help picture ln x near 0 diving down (`FunctionPlot`), then 3x − 4 ln x climbing; the asymptote step draws x − ln(x − 2) with its `vline` x = 2. Watch for «ln x → 0» and the lost minus (−∞ instead of +∞).
- `lg12b1` (2.b, lim at +∞, (+∞) − (+∞)): help picture ln x / x flattening to 0 with `hline` 0 (`FunctionPlot`), the course limit that removes the forme indéterminée; then x − 5 ln x climbing. Watch for «∞ − ∞ = 0» (`mut.fi_as_value`).
- `lg12b2` (2.b, f(x)/x → 1): help picture 3 − 5 ln x / x with `hline` 3 (`FunctionPlot`). Watch for the whole quotient sent to 0 and for «y = 1 asymptote».
- `lg12b3` (2.b, f(x) − x → −∞, branche parabolique y = x): board picture after the interpretation: x + 2√x (`FunctionPlot`), a curve that follows a direction while moving away from it; help draws −5 ln x diving. Watch for «asymptote y = x» and the axis swap.
- `lg12c1` (3.a, f′(x) = (x − 2)/x): help pictures ln x (rising, so a positive derivative) and 1/x (its slope) (`FunctionPlot`). Watch for ln x kept in the derivative and the lost minus.
- `lg12c2` (3.a, table, minimum 2 − 2 ln 2): board picture after the table: x − 4 ln x (`FunctionPlot`) with its minimum; help draws (x − 5)/x by sign and x − 5 ln x with a `vline` at its minimum. Watch for ln 2 read as 1 (minimum 0) and the arrows reversed.
- `lg12d` (3.b, 2 ln x < x): help picture 2x − ln x with a `vline` at its minimum 1/2, always above the axis (`FunctionPlot`). The fact: a positive minimum makes the whole function positive.
- `lg12e` (4.a, T : y = −x + 2): help picture 3x − ln x with a `point` at 1 (`FunctionPlot`). Watch for y = −x (f(1) forgotten).
- `lg12f` (4.b, sketch): board picture after the pick: the curve of f itself (`FunctionPlot`), the drawn answer; help draws 3x − 5 ln x with a `vline` at its minimum 5/3. Watch for the minimum placed at the tangent point (1 ; 1).
- `lg12g` (4.c, discuter f(x) = m): board picture after the method card: x − 4 ln x (`FunctionPlot`), a model curve to slide a horizontal line on; help draws x − 5 ln x with `hline`s below, at and above its minimum. Watch for counting on the x-axis, one branch only above the minimum, and the cases swapped.
