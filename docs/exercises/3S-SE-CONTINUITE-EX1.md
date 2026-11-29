# 3s-se-continuite-ex1

- Chapter: `3s-se.continuite` (Continuité, year 3s, sciences-experimentales)
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH02_CONTINUITE.md`, «Exercice 1 — Continuité en un réel, à droite et à gauche» (values checked by `check_t1_ch1_ch2.py`, all 8264 checks pass on 2026-11-29)
- Model in the app: bac2022c-ex4, 4s-m-ln-ex1 (structure and wording style)
- Question id prefix: `ct1`
- Stage: 1 to 3 pass (`--stage 3 --fast`, 2026-11-29); ready to register (stages 4 and 5 wait for their turn)

## Stage 0: the plan

### The exercise, in French as printed

**Partie A.** Soit m un réel et f la fonction définie sur ℝ par
f(x) = x² + mx − 1 si x < 1 ; f(x) = √(x + 3) si x ≥ 1.

1. Montrer que f est continue à droite en 1.
2. Déterminer la valeur de m pour laquelle f est continue en 1.
3. Dans cette question, m = 2. Montrer que f est continue sur ℝ.

**Partie B.** Soit g la fonction définie sur ℝ par
g(x) = (x² − 4) / |x − 2| si x ≠ 2 ; g(2) = 4.

1. Montrer que g(x) = x + 2 pour tout x > 2, et g(x) = −x − 2 pour tout x < 2.
2. Montrer que g est continue à droite en 2.
3. a) Montrer que pour tout x de ]1, 2[ : |g(x) − g(2)| > 7.
   b) En déduire que g n'est pas continue à gauche en 2. La fonction g est-elle continue en 2 ?
4. Représenter g dans un repère orthonormé.

No `statement` (the paper starts with «Partie A»): each part's opening is its paper `intro`, with the function as a `math` line (rule 1, cases).

### The questions and their steps

Chapter note: «Continuité» comes before «Limites» in 3ème, so no question writes a `lim` line (no `fn_limit_lines`). Continuity is read from the known continuous functions (polynôme, √u with u continue et positive, a function equal to an affine one on an interval) and, in B3, from |g(x) − g(2)| that stays big.

| Part | Paper | Template (existing) | Cards: line or pick | Uses |
|---|---|---|---|---|
| ct1A1 | A.1 | `fn_relation` lhs `x+3` ≥ `4` on [1, +∞[ | rewrite (pick: à droite de 1, f(x) = √(x + 3)) · compare (line: x + 3 ≥ 4) · conclude (pick: √u continue, so f continue à droite en 1) | — |
| ct1A2 | A.2 | `fn_variation` expr `sqrt(x+3)`, at 1, top 2 (topSlip `1+sqrt(3)`: √ split) | sign (pick: continue en 1 ⇔ à droite et à gauche; à gauche ⇔ P(1) = f(1)) · top (line: f(1) = √4 = 2) · ends (pick: P(1) = 1 + m − 1 = m) · table (pick: m = 2) | A1 (à droite acquise) |
| ct1A3 | A.3 | `fn_sketch`, no node | symmetry (pick: ]−∞, 1[ polynôme) · asymptote (pick: ]1, +∞[ √ of x + 3 > 0) · top (pick: en 1 by A2, so continue sur ℝ) | A2 |
| ct1B1a | B.1 (x > 2) | `fn_rewrite` ref `(x^2-4)/(x-2)` → `x+2` | idea (pick: x > 2 so \|x − 2\| = x − 2) · rewrite (lines: (x − 2)(x + 2)/(x − 2) = x + 2) · conclude (pick) | — |
| ct1B1b | B.1 (x < 2) | `fn_rewrite` ref `(x^2-4)/(2-x)` → `-x-2` | idea (pick: x < 2 so \|x − 2\| = −(x − 2)) · rewrite (lines) · conclude (pick) | — |
| ct1B2 | B.2 | `fn_variation` expr `x+2`, name g, at 2, top 4 | top (line: 2 + 2 = 4) · sign (pick: = g(2), so g(x) = x + 2 on [2, +∞[) · table (pick: affine, so continue à droite en 2) | B1a |
| ct1B3a | B.3.a | `fn_relation` lhs `x+6` > `7` on ]1, 2[ | rewrite (pick: \|g(x) − g(2)\| = \|−x − 6\| = x + 6) · compare (line: x + 6 > 7) · conclude (pick) | B1b |
| ct1B3b | B.3.b | `fn_sketch`, no node | top (pick: what «continue à gauche» means) · symmetry (pick: \|g(x) − g(2)\| > 7 près de 2 à gauche, so not continue à gauche) · asymptote (pick: so not continue en 2) | B3a, B2 |
| ct1B4 | B.4 | `fn_sketch`, no node | symmetry (pick: demi-droite y = x + 2 from (2, 4), point plein) · asymptote (pick: demi-droite y = −x − 2 up to (2, −4), point vide) · top (pick: the curve jumps, the pencil lifts) | B1, B2 |

Card keys of `fn_variation` / `fn_sketch` are reused with our own texts, as `4s-m-ln-ex1` ln1B5 does (`c_pos` on key `symmetry`); the keys drive nothing on the board.

### The numbers (engine)

- `values.f1 = fnAt(expr:sqrt(x+3), 1)` = 2 (also the `top` of ct1A2, checked by the template).
- `values.p1 = fnAt(expr:x^2+2x-1, 1)` = 2 (P(1) with m = 2: equals f(1)).
- `values.gr2 = fnAt(expr:x+2, 2)` = 4 = g(2) (the `top` of ct1B2).
- `values.gl2 = fnAt(expr:-x-2, 2)` = −4 (the left half-line's open end, B4).
- `fn_relation` checks x + 3 ≥ 4 on [1, +∞[ and x + 6 > 7 on ]1, 2[ (sampled).
- `fn_rewrite` checks (x − 2)(x + 2)/(x − 2) and x + 2 against (x² − 4)/(x − 2), and −(x + 2), −x − 2 against (x² − 4)/(2 − x).
- m = 2 is not an engine value (the parser has one variable, x): it is a pick card, and `p1 = f1` above proves it. The official correction and the check script agree (m = 2).

### Pictures (rule 3)

- A1, A2, A3: FunctionPlot in level 2 examples of their own (√(x + 5) right of 2, a piecewise of their own), level 3 on f with m = 2 where it helps (`expr:` functions, help only).
- B3b, B4: FunctionPlot of a jump of its own in level 2; the curve of g in level 3 of B4 (domain avoiding a marker at 2, where the formula is 0/0).

### Misconceptions (own file)

`ct1_wrong_piece` (the formula of the other side), `ct1_value_enough` (f(1) exists, so continue), `ct1_one_side` (one side is enough), `ct1_sqrt_split` (√(1 + 3) = 1 + √3), `ct1_abs_sign` (|x − 2| = x − 2 for every x), `ct1_m_value` (P(1) read as 1 + m), `ct1_jump_joined` (the two half-lines joined), `ct1_sqrt_forgotten` (f(1) = 1 + 3), `ct1_gap_small` (the gap read as shrinking near 2).

### Warm-up

Picks: `w_poly` (un polynôme est continu sur ℝ), `w_sqrt` (√4), `w_abs` (|x − 2| when x > 2), `w_right` (à droite de 1 means x ≥ 1).

### New for the app

Nothing.

- The owner's answer: parallel batch: nothing new, defaults used (2026-11-29).

## Decisions

- **Piecewise functions on one math line.** The app's formula renderer has no `\begin{cases}` (`src/lesson/math/latexSubset.ts`), and the board pins only the first math line of a part's opening. So each function is one line: `f(x) = x² + mx − 1 si x < 1   f(x) = √(x + 3) si x ≥ 1`, and `g(x) = (x² − 4)/|x − 2| si x ≠ 2   g(2) = 4`.
- **B3a: the absolute value is removed by a pick, not a line.** A rewritten line is judged equal to the start at sample points over all reals (`src/engine/expression/equivalence.ts`, x in [−10, 10]), so |−x − 6| = x + 6 (true only for x > −6) is refused as a line. The line he writes is x + 6 > 7; the pick shows |g(x) − g(2)| = |−x − 6| = x + 6. B1 does the same (the sign of x − 2 by a pick, then the factorisation as lines from (x² − 4)/(x − 2)).
- **B2's line is labelled g(2)**: `fn_variation` names its value line `g(2)`, while he computes 2 + 2 (the right expression at 2). The value is right (4 = g(2)); the label reads as if g(2) were computed.
- **Skills**: no continuity skill exists in `src/content/skillMap.json` (a shared file); the steps use `inequalities`, `writing-conclusion`, `order-of-operations`, `sign-of-product`, `algebraic-fractions`, `writing-interpretation`, `writing-domain-check`.
- **No `lim` anywhere**: «Continuité» comes before «Limites» in 3ème; continuity is read from the known continuous functions and, in B3, from the gap |g(x) − g(2)| that stays above 7 (as the source correction does).
- **Help test**: `src/content/help/3s-se-continuite-ex1.test.ts` reads the JSON files directly (the ln/exp help tests read `CATALOG`, which this exercise joins only at `--register`). 58 tests pass (`npx jest` on that file).

## Open questions (owner, plain words, each with a default)

1. **Show piecewise functions as two stacked lines («cases»)?** Today the function is written on one line with «si … si …». A two-line brace needs a renderer change for the whole app. Default: keep one line for now.
2. **A «continuité» skill in the skill map?** The student profile would then track continuity on its own. It is a shared file, so one session adds it for every exercise that needs it. Default: no, use the existing skills.
3. **B2's line label.** The board names his line «g(2)» while he computes 2 + 2. Default: keep it (the value is right); a template option for the label would fix it later.

## Tutor notes

For `TUTOR_NOTES['3s-se-continuite-ex1']` (English, `hybridOnly: true`), written at stage 4:

- **ct1A1** — Right of 1 the only expression is √(x + 3); its inside x + 3 is affine (continuous) and ≥ 4 for x ≥ 1, so the square root is continuous on [1, +∞[ and f is continuous on the right at 1. Common slip: using x² + mx − 1 on the right, or saying «f(1) exists, so continuous». Picture: FunctionPlot of `expr:sqrt(x+5)` (own example) with a point marker at its start, to show an unbroken curve starting at a point.
- **ct1A2** — Continuous at 1 ⇔ continuous on both sides; the right side is done (A1). Left: P(x) = x² + mx − 1 must reach f(1) = √4 = 2, and P(1) = m, so m = 2. Slips: √(1 + 3) = 1 + √3, forgetting the −1 in P(1), thinking one side is enough. Picture: FunctionPlot of an own piecewise-free pair, e.g. `expr:2x` on [5, 8] and `expr:x+5` on [2, 5], to show two pieces meeting at one value.
- **ct1A3** — Three places: ]−∞, 1[ (a polynomial, continuous), ]1, +∞[ (√ of a positive continuous expression), and the point 1 (A2 with m = 2). Slip: skipping the point where the expression changes. Picture: FunctionPlot of `expr:x^3-x` and `expr:sqrt(x+5)` (own examples) for the two known continuous types.
- **ct1B1a / ct1B1b** — Remove |x − 2| by the sign of x − 2 (x − 2 for x > 2, −(x − 2) for x < 2), then factor x² − 4 = (x − 2)(x + 2) and simplify. The result holds only on its own side. Slip: removing the absolute value with the wrong sign (or changing the sign of each term). Picture: FunctionPlot of `expr:abs(x-5)` (own example) to show the V shape and its two formulas.
- **ct1B2** — x + 2 at 2 gives 4 = g(2), so g(x) = x + 2 on [2, +∞[ including 2; affine, so continuous on the right at 2. Slip: using the left expression, or claiming continuity at 2. Picture: FunctionPlot of `expr:x+5` on [5, 10] (own example), a ray starting at a filled point.
- **ct1B3a** — On ]1, 2[: g(x) − g(2) = −x − 2 − 4 = −(x + 6), so |g(x) − g(2)| = x + 6 > 7 since x > 1. Slip: keeping −x − 6 (a negative absolute value), or using x + 2. Picture: FunctionPlot of the own jump `expr:(x^2-25)/abs(x-5)` on [0, 10], to show the gap staying big just left of 5.
- **ct1B3b** — Continuous on the left means the gap can be made as small as we want; here it stays above 7, so g is not continuous on the left at 2, hence not continuous at 2 (both sides are needed, even though the right side holds). Slips: «g(2) exists», «the gap shrinks near 2», «the right side is enough». Picture: the same own jump `expr:(x^2-25)/abs(x-5)`.
- **ct1B4** — Two half-lines: y = x + 2 from (2 ; 4), filled point, and y = −x − 2 up to (2 ; −4), empty point; the curve jumps at 2, the pencil lifts. Slip: joining them with a vertical segment. Picture: FunctionPlot of `expr:(x^2-4)/abs(x-2)` on [−2, 6] (the exercise's own curve, level 3 only), or the own jump `expr:(x^2-25)/abs(x-5)` for an example.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
