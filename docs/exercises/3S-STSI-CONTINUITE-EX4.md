# 3s-stsi-continuite-ex4

- Chapter: `3s-st.continuite` (Continuité, year 3s, Sc. tech.), shared with `3s-si.limites-continuite` (Sc. info.), D128: no `section` in the JSON, no sin/cos/tan.
- Index id `3s-aa-cont-4`, batch D1 round 2, question prefix `ct4`.
- Subject: analysis
- Source: our own exercise, `docs/exercises/3s/3s-analyse-a/T3_CONTINUITE_ST_SI.md`, «Exercice 1 — QCM avec justification» (values checked by `check_t3_continuite_st_si.py`).
- Model in the app: `3s-se-limites-continuite-ex1` (lc1A1a, lc1A2r/l, lc1B1: structure), `3s-se-nombre-derive-ex2` nd2q1 (a piece's one-sided limit, its piece chosen by a pick); words from `3s-derivee-ex3`, `4s-ln-ex2`.
- Stage: 1 to 3 pass, ready to register (see «Progress»).

## Stage 0: the plan

### The exercise, as printed

Pour chaque question, une seule des trois réponses est exacte. L'indiquer, en justifiant.

1. Soit f la fonction définie sur ℝ par f(x) = (x² − 1)/(x − 1) si x ≠ 1 et f(1) = 2. Alors :
   a) f est continue en 1   b) f n'est pas continue en 1   c) f n'a pas de limite en 1
2. Soit g la fonction définie sur ℝ par g(x) = x + |x|/x si x ≠ 0 et g(0) = 1. Alors :
   a) g est continue en 0   b) g est continue à droite en 0 seulement   c) g est continue à gauche en 0 seulement
3. Le plus grand ensemble sur lequel la fonction h : x ↦ √(x − 2)/(x − 5) est continue est :
   a) [2, +∞[   b) ]5, +∞[   c) [2, 5[ ∪ ]5, +∞[
4. Soit k la fonction définie sur ℝ par k(x) = x² + 1 si x ≤ 1 et k(x) = 3x − 1 si x > 1. Alors :
   a) k est continue sur ℝ   b) k est continue sur ℝ \ {1} seulement   c) k n'est pas continue à droite en 1

`statement`: «Pour chaque question, une seule des trois réponses est exacte. L'indiquer, en justifiant.» (shared by all four). Each paper question is its own paper part, its function as the part's `math` intro line (rule 1), the three answers in the intro too.

### The questions: 5 app questions, none «Bientôt»

| id | paper | template | cards (line or pick) | uses |
|---|---|---|---|---|
| ct4Q1 | 1 | `fn_limit_lines` expr `(x^2-1)/(x-1)`, name f, at 1, value 2, goals `x+1` | rewrite (line: factorise x² − 1, simplify, inside lim) · limit (line) · conclude (pick: lim = 2 = f(1), so «a) f est continue en 1», with «Ma copie») | — |
| ct4Q2r | 2 (à droite) | `fn_limit_lines` expr `x+abs(x)/x`, name g, at 0 right, value 1, goals `x+1` | rewrite (line: x > 0, \|x\| = x, g(x) = x + 1) · limit (line) · interpret (pick: = g(0), so continue à droite) | — |
| ct4Q2l | 2 (à gauche) | same g, at 0 left, value −1, goals `x-1` | rewrite (line) · limit (line) · conclude (pick: −1 ≠ g(0) = 1, so «b) continue à droite seulement») | ct4Q2r |
| ct4Q3 | 3 | `fn_equiv` expr `x-2`, start `x-2>=0`, goals `x>=2` | conditions (pick: x − 2 ≥ 0 and x − 5 ≠ 0) · solve (line chain ⇔) · conclude (pick: «c) [2, 5[ ∪ ]5, +∞[», √ of a positive affine function and a denominator that is never 0) | — |
| ct4Q4 | 4 | `fn_limit_lines` expr `3x-1`, name u, at 1 right, value 2 (no forme indéterminée: rewrite is a pick, as nd2q1) | rewrite (pick: à droite de 1, u(x) = 3x − 1) · limit (line) · conclude (pick: = u(1), u continue à gauche (polynôme sur ]−∞, 1]), polynômes ailleurs, so «a) u continue sur ℝ») | — |

Paper 2 is split into one app question per side (as lc1A2r/l): each side is one limit line, then the left side's pick gives the QCM answer. Paper 4 is one question (as nd2q1): u(1) and the left side use the same polynomial, so only the right limit is computed. Paper 3 only needs one inequality: x − 5 = 0 ⇔ x = 5 is read in the pick (one hard thing per step).

### The numbers (engine)

- `values.f1 = fnAt(expr:x+1, 1)` = 2 = f(1) (also the template's `value`, checked when the graph is built).
- `values.gr = fnAt(expr:x+1, 0)` = 1 = g(0); `values.gl = fnAt(expr:x-1, 0)` = −1.
- `values.kv = fnAt(expr:x^2+1, 1)` = 2 = u(1); `values.kr = fnAt(expr:3x-1, 1)` = 2.
- `fn_equiv` checks x − 2 ≥ 0 ⇔ x ≥ 2 (same truth set).
- The source's correction agrees with every value (answers a, b, c, a).

### Steps, facts, pictures (D113)

- Q1: fact «x = 1 gives 0/0: x − 1 divides x² − 1». Picture: `FunctionPlot` of x + 1 with markers x = 1, y = 2 (the point (1 ; 2) is f(1), so the curve has no hole).
- Q2: fact «|x|/x is 1 for x > 0 and −1 for x < 0». Picture: `FunctionPlot` of g on [−2, 2] with `hline` y = 1 and y = −1 (two half-lines, a jump at 0, g(0) = 1 on the right one).
- Q3: fact «√u needs u ≥ 0, a denominator is never 0». Picture: `FunctionPlot` of √(x − 2) (nothing left of 2) and a `vline` x = 5.
- Q4: fact «at the joint, each side uses its own formula». Picture: `FunctionPlot` of u on [−1, 3] (the parabola then the line, meeting at (1 ; 2)).
- Help examples use their own functions (joints at 2 or −1, values in thirds/sevenths), never 1, 2, −1 at the exercise's points.

### Misconceptions (own file)

`ct4_value_enough` (f(1) given, so continue), `ct4_no_limit_00` (0/0 so no limit), `ct4_one_side` (one side is enough), `ct4_side_swapped` (the right formula on the left), `ct4_abs_over_x` (|x|/x = 1 everywhere), `ct4_sqrt_strict` (x − 2 > 0, 2 lost), `mut.domain_den_forgotten` (5 kept, copied from lc1), `ct4_union_cut` (only ]5, +∞[), `ct4_poly_only` (ℝ \ {1} only), `ct4_two_formulas`, `ct4_wrong_piece`, `ct4_right_fail`, `mut.ct4_square_factor`, `mut.ct4_constant_dropped`.

### Warm-up

From lc1: `w_zero` (0/0 is a forme indéterminée), `w_abs` (|x| for x < 0), `w_sides` (two different one-sided limits: no limit); own: `w_sqrt` (√(x − 3) needs x − 3 ≥ 0).

### New for the app

Nothing.

### Owner's answer

parallel batch: nothing new, defaults used (2026-12-08).

## Decisions

Taken by default (parallel batch), for the owner to judge:

1. **k is called u in the app.** The board's templates accept only f, g, h, u, v, φ, ψ as a function name, and f, g, h are taken by questions 1 to 3. The source file (`T3_CONTINUITE_ST_SI.md`) still says k. Default: u in the app; rename the source too if the owner prefers.
2. **Question 4 is one app question, not two** (the plan first said ct4Q4l + ct4Q4r): u(1) is computed with x² + 1, the expression of x ≤ 1, so u is continue à gauche without a limit line (as nd2q1). The pick says so («polynôme sur ]−∞, 1]»).
3. **Each QCM answer is a pick with three cards, a) b) c)**, each card with its reason (rule 9), and its «Ma copie» sentence ends with «Réponse a)» etc. Question 2's answer is on its left-side question (ct4Q2l), after both sides are known.
4. **The paper is four parts «Question 1 … 4»**, each with its function as a math line and its three answers as a French line.
5. **Help examples use their own functions:** (x² − 25)/(x² − 3x − 10) at 5 (limit 10/7) for Q1; (x² + 4|x|)/x named w for Q2; √(x − 6)/(x − 8) named w for Q3 (the help refuses φ as a plot name); the nd2 piecewise examples (values 11, 15) for Q4. The model's example (x² − 25)/(x² − 5x) was dropped: its limit is 2, our f(1).
6. Skills: only ids already in `src/content/skillMap.json` (same as lc1).

## Progress

- 2026-12-08: stages 1 to 3 pass (`npm run check:exercise -- 3s-stsi-continuite-ex4 --stage 3 --fast`), 5 questions, 15 ladders, 45 prepared questions. Built by adapting lc1A1a, lc1A2r/l, lc1B1 and nd2q1 with Python generators kept in the shared notes folder (`ct4/`). Not registered.
- 2026-12-08: stage 4: play test `src/hybrid/conductor/3s-stsi-continuite-ex4.play.test.ts` (14 tests: the 5 questions to the end with their similar questions, every node credited and named, 7 slips named at once, wrong QCM picks), `TUTOR_NOTES['3s-stsi-continuite-ex4']` (5 `hybridOnly` entries); `npm run check:exercise -- 3s-stsi-continuite-ex4` says «Ready».

## Tutor notes

For `TUTOR_NOTES['3s-stsi-continuite-ex4']` (stage 4, `hybridOnly: true`):

- **ct4Q1** (QCM 1, f(x) = (x² − 1)/(x − 1), f(1) = 2): at 1 the fraction is 0/0, a forme indéterminée, not «no limit»; factorise x² − 1 = (x − 1)(x + 1), simplify inside the limit, lim = 2 = f(1), so f is continue en 1, answer a). Slips: 0/0 read as «no limit» (answer c), «two expressions so not continuous» (answer b), x² − 1 = (x − 1)². Picture: `FunctionPlot` of x + 1 on [−1, 3] with a `point` marker at 1 (the point (1 ; 2) is on the curve: no hole, because f(1) fills it).
- **ct4Q2r** (QCM 2, right side, g(x) = x + |x|/x, g(0) = 1): for x > 0, |x| = x, so |x|/x = 1 and g(x) = x + 1; lim(x→0⁺) g(x) = 1 = g(0): continue à droite. Slips: the left formula on the right, «g(0) is given so continuous». Picture: `FunctionPlot` of x + abs(x)/x on [−2, 2] with `hline` y = 1 and y = −1 (two half-lines, a jump at 0; g(0) sits on the right one).
- **ct4Q2l** (QCM 2, left side, the answer): for x < 0, |x| = −x, |x|/x = −1, g(x) = x − 1; lim(x→0⁻) g(x) = −1 ≠ g(0) = 1: not continue à gauche; with ct4Q2r, continue à droite seulement, answer b). Slips: one side is enough (answer a), sides swapped (answer c). Picture: the same `FunctionPlot` of g with both `hline`s.
- **ct4Q3** (QCM 3, h(x) = √(x − 2)/(x − 5)): h is continue on its ensemble de définition; conditions x − 2 ≥ 0 and x − 5 ≠ 0; x − 2 ≥ 0 ⇔ x ≥ 2; so [2, 5[ ∪ ]5, +∞[, answer c). Slips: x − 2 > 0 (2 lost), the denominator forgotten (answer a), only where the denominator is positive (answer b). Picture: `FunctionPlot` of sqrt(x-2)/(x-5) on [0, 9] with `vline` x = 2 and x = 5 (starts at 2, cut at 5).
- **ct4Q4** (QCM 4, u(x) = x² + 1 if x ≤ 1, 3x − 1 if x > 1): to the right of 1 use 3x − 1 (no forme indéterminée), lim(x→1⁺) u(x) = 2 = u(1) = 1² + 1; to the left and at 1 it is one polynomial, so continue à gauche; elsewhere polynomials: u continue sur ℝ, answer a). Slips: the other side's expression, «two expressions so ℝ \ {1}» (answer b), the − 1 dropped. Picture: `FunctionPlot` of the piecewise u on [−1, 3] (expr `((x-1-abs(x-1))/2+1)^2+1+3*(x-1+abs(x-1))/2`) with a `point` marker at 1: the parabola and the line meet without a jump.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
