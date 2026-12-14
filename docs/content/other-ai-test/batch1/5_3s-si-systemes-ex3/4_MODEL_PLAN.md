# 4. The finished plan doc of 1s-sys-3, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/1S-SYS-3.md =====
# 1s-sys-3

- Chapter: `1s.systemes` (Systèmes de deux équations à deux inconnues, year 1s)
- Subject: analysis (as `1s-sys-1`: the templates `sys_solve` and `sys_change` have domain analysis)
- Source: our own exercise, `docs/exercises/1s/CH15_SYSTEMES.md#exercice-3` (values checked by `docs/exercises/1s/check_ch15.py`)
- Pilot of pack B2.1 for `line.capital_letters` (X, Y), the parameter m and `sys_change` (`docs/content/PACK_B2_PLAN.md`)
- Model in the app: `1s-sys-1` (same chapter, same shape: method pick → lines → conclude pick)
- Question ids: prefix `s3` (`s3Q1` … `s3Q3b`)
- Stage: 3 done (`check:exercise -- 1s-sys-3 --stage 3 --fast` passes); waits for registration (stage 4)
- Generator: `sys3/` in the wave's shared notes folder (`./run.sh <stage>` rebuilds the four JSON files and runs the check)

## Stage 0: the plan

The owner said yes to pack B2 (2026-12-11, «yes start with defaults»). This pilot uses only B2.1 pieces built in the same wave (capitals X, Y on a step that declares them; the parameter m; `sys_change`): **parallel batch: nothing new beyond B2.1, defaults used.**

### The exercise, as printed

1. Résoudre dans ℝ × ℝ le système (Σ) : 2x + 3y = 13 ; 3x − 2y = 0.
2. En déduire les solutions dans ℝ × ℝ de chacun des systèmes suivants.
   (Σ1) : 2|x| + 3y² = 13 ; 3|x| − 2y² = 0.
   (Σ2) : 2/(x − 1) + 3√y = 13 ; 3/(x − 1) − 2√y = 0 (on cherche x ≠ 1 et y ≥ 0).
   (Σ3) : 2(x + y) + 3(x − y) = 13 ; 3(x + y) − 2(x − y) = 0.
3. Soit m un réel. On considère le système (Tm) : 2x + 3y = 13 et mx − 2y = 0.
   a) Montrer que (Tm) équivaut à : y = (m/2)x et (m/2 + 2/3)x = 13/3.
   b) Pour quelle valeur de m le système (Tm) n'a-t-il pas de solution ? Interpréter graphiquement.

Question 2 is three questions in the app (`s3Q2a`, `s3Q2b`, `s3Q2c`), one per system, each with its own label «2.(Σ1)», «2.(Σ2)», «2.(Σ3)».

### The numbers (engine)

Every claim is checked when the graph is built (`src/method/templatesSystem.ts`, `templatesSystemChange.ts`, exact fractions; the non-linear way back by `src/engine/separable.ts` + `src/method/systemBack.ts`):

| Question | Engine | Result |
|---|---|---|
| 1 | `sys_solve` `expect ['2','3']` | unique (2 ; 3) |
| 2 (Σ1) | `sys_change` X = \|x\|, Y = y²: system in X, Y unique (2 ; 3); back \|x\| = 2, y² = 3 by `rootsOf` | S = {(2 ; √3) ; (2 ; −√3) ; (−2 ; √3) ; (−2 ; −√3)} |
| 2 (Σ2) | X = 1/(x − 1), Y = √y; back 1/(x − 1) = 2, √y = 3 | S = {(3/2 ; 9)} |
| 2 (Σ3) | X = x + y, Y = x − y; back is linear: x + y = 2, x − y = 3 | S = {(5/2 ; −1/2)} |
| 3a | `sys_solve` `param {m, except ['-4/3']}` `equivalentTo`: D(m) = −4 − 3m interpolated, its only root −4/3 named; each line judged at 8 sample values of m | equivalent for every m ≠ −4/3 (and the two printed equations are reached) |
| 3b | `sys_solve` `param {m, at '-4/3'}` `expect 'none'` | m = −4/3: S = ∅ |

The correction in `CH15_SYSTEMES.md` writes (2, 3), the four couples, (3/2, 9), (5/2, −1/2), m = −4/3 and the parallel lines y = −(2/3)x + 13/3, y = −(2/3)x: all agree with the engine. The app writes couples with «;» (B2 default 8).

Probed on the board before writing (`sys3/c3.json`, `c3b.json` in the notes folder): every line of the correction is a step on the way; `4x + 6y = 13` is `mut.sys_rhs_not_multiplied`; `(X ; Y) = (2 ; 3)` finishes the solve step of each (Σk); `y = √3` alone is `mut.sys_root_lost`; `S = {(2 ; 3)}` on (Σ3)'s way back is wrong and `S = {(−1/2 ; 5/2)}` is `mut.sys_couple_swapped`; in 3a `y = −(m/2)x` is `mut.sys_sign_moved`, `y = (2/m)x` is wrong; 3a finishes when both printed equations are reached after work (`y = (m/2)x` written first is «skipped», D99, so the hint starts from `2y = mx`).

### Questions, cards and what he does

| Id | Template | Cards (plan) | He does |
|---|---|---|---|
| s3Q1 | `sys_solve` | method (pick: ×2 and ×3) → solve (lines) → conclude (pick: check in both equations) | 4x + 6y = 26, 9x − 6y = 0, 13x = 26, x = 2, y = 3, S = {(2 ; 3)} |
| s3Q2a | `sys_change` | pose (pick: X = \|x\|, Y = y²) → solve ((X ; Y)) → back (lines) → conclude (pick: four couples) | (X ; Y) = (2 ; 3); \|x\| = 2, x = 2 ou x = −2, y² = 3, y = √3 ou y = −√3, S = {…4 couples…} |
| s3Q2b | `sys_change` | pose (pick: X = 1/(x − 1), Y = √y) → solve → back → conclude (pick: x ≠ 1 and y ≥ 0 hold) | (X ; Y) = (2 ; 3); 1/(x − 1) = 2, x − 1 = 1/2, x = 3/2, √y = 3, y = 9, S = {(3/2 ; 9)} |
| s3Q2c | `sys_change` | pose (pick: X = x + y, Y = x − y) → solve → back → conclude (pick: the couple in x, y) | (X ; Y) = (2 ; 3); x + y = 2, x − y = 3, 2x = 5, x = 5/2, y = −1/2, S = {(5/2 ; −1/2)} |
| s3Q3a | `sys_solve` `param` `equivalentTo` | method (pick: y = (m/2)x) → solve → conclude (pick: each step goes both ways, for every m) | 2y = mx, y = (m/2)x, 2x + 3(m/2)x = 13, (m/2 + 2/3)x = 13/3 |
| s3Q3b | `sys_solve` `param at` | method (pick: m/2 + 2/3 = 0 ⇔ m = −4/3) → solve → conclude (pick: parallel distinct lines) | m/2 + 2/3 = 0, 0x = 13/3, S = ∅ |

Nothing is «Bientôt»: every question plays on the board. The pad shows X and Y beside x and y on the steps of `sys_change` (`notationOf` → `realLetters`), and m on the steps of question 3.

### Clear for a medium student

- The system is always on screen: each part's `intro` prints its systems as `math` lines, and the step's node label pins it.
- The fact that decides, first: 1 «opposite coefficients disappear when you add»; 2 «with X and Y the system is (Σ), already solved: (X ; Y) = (2 ; 3) with no new calcul»; 2a «|x| = a and y² = a give two opposite values each, every x goes with every y»; 2b «invert the inverse, square the root, then the conditions»; 2c «(2 ; 3) is (X ; Y), not (x ; y)»; 3a «m is a letter: calculate with it, never try one value»; 3b «a zero coefficient of x gives 0 = 13/3».
- Pictures: `GridPlacer` read-only (the lines of the system in X, Y meeting at (3 ; 1); four points for four couples; two parallel lines for m = −3) and `FunctionPlot` (y = |x| and y = x² cut by a horizontal line in two points; y = √x and y = 1/(x + 2) in one). Examples use their own systems.
- One hard thing per step: X and Y chosen on a card, (X ; Y) one line, the way back line by line, the count / conditions / couple on a card.

### Skills and slips

Skills: `linear-systems` (B2.1), `absolute-value`, `radicals`, `algebraic-fractions`, `writing-domain-check` (2b), `distributivity` (2c), `fractions-operations` (3a), `writing-interpretation` (3b).
Line slips from the shared library: `mut.sys_rhs_not_multiplied`, `mut.sys_sign_moved`, `mut.sys_couple_swapped`, `mut.sys_root_lost` (new in this wave), `mut.sys_combination_sign`. Card slips are the exercise's own (`s3_*`, 17 in `1s-sys-3.misconceptions.json`).

### The owner's answer

2026-12-11: yes to pack B2 with all defaults (recorded in `PACK_B2_PLAN.md` (e)). Parallel batch: nothing new beyond B2.1, defaults used.

## Séries and devoirs

The chapter's sheets were read for `1s-sys-1` on 2026-12-11 (`docs/exercises/1S-SYS-1.md`, «Séries and devoirs read before writing»): the change of variable in 1/(a − 1), 1/(b − 3) (DS3 2011-2012), in a², |b| (DS3 2012-2013), in |x|, |y| (DS1 2009-2010), 1/(1 − x), (y − 1)², |y| (sigmaths). This exercise is the «en déduire» type those sheets ask, with our own systems and numbers; nothing copied.

## Decisions

- Question 2 is three app questions, one per system, all `sys_change`; each re-writes (X ; Y) = (2 ; 3) on one line instead of solving (Σ) again (the «En déduire»).
- The linear system in X, Y is the step «solve»; the way back is its own step «back», a system again for (Σ3) and one unknown per equation for (Σ1), (Σ2).
- (Σ2)'s conditions x ≠ 1, y ≥ 0 are a pick (the conclude card), not a line: the board's way back checks the values, the card asks for the conditions.
- 3a: the hint's first line is `2y = mx` (a `y = (m/2)x` written first is skipped as a copy of the printed equation, D99).
- 3b: the general discussion «si m ≠ −4/3, une solution» is in the model answer and the method pick; the board's lines are the case m = −4/3.
- Systems printed on one line with «et» (the renderer has no `cases`), as `1s-sys-1`.

## Tutor notes

For `TUTOR_NOTES['1s-sys-3']` in `src/ai/packs/notes.ts` (stage 4, English, `hybridOnly: true`):

- **s3Q1**: (Σ) 2x + 3y = 13, 3x − 2y = 0, by elimination. Method (pick): multiply the first by 2 and the second by 3 so that 6y and −6y cancel. Solve (lines): 4x + 6y = 26, 9x − 6y = 0, 13x = 26, x = 2, y = 3, S = {(2 ; 3)}. Slips: 4x + 6y = 13 (mut.sys_rhs_not_multiplied), equal instead of opposite coefficients (s3_same_sign_coeffs). Conclude (pick): check in both equations (s3_check_one, s3_no_check). Picture: two crossing lines on a read-only `GridPlacer` (own example 3x + 2y = 16, 5x − 3y = 14 meeting at P(4 ; 2)).
- **s3Q2a**: (Σ1) 2|x| + 3y² = 13, 3|x| − 2y² = 0. Pose (pick): X = |x|, Y = y² gives (Σ) again; Y = y (s3_pose_half) and X = x (s3_pose_plain) are the confusions. Solve: one line (X ; Y) = (2 ; 3) from question 1, no new calcul. Back (lines): |x| = 2 so x = 2 or x = −2, y² = 3 so y = √3 or y = −√3; keeping one root is mut.sys_root_lost. Conclude (pick): four couples, every x with every y (s3_signs_paired keeps only matching signs). Pictures: `FunctionPlot` of y = |x| and of y = x² cut by a horizontal line in two points; a `GridPlacer` with four points for four couples; the lines of 2X + Y = 7, X − Y = 2 meeting at (3 ; 1) for the system in X, Y.
- **s3Q2b**: (Σ2) 2/(x − 1) + 3√y = 13, 3/(x − 1) − 2√y = 0, x ≠ 1, y ≥ 0. Pose (pick): X = 1/(x − 1) (not x − 1: s3_pose_inverse), Y = √y. Solve: (X ; Y) = (2 ; 3). Back: 1/(x − 1) = 2 so x − 1 = 1/2, x = 3/2; √y = 3 so y = 9 (y = √3 is s3_sqrt_inverse). Conclude (pick): x = 3/2 ≠ 1 and y = 9 ≥ 0, S = {(3/2 ; 9)} (s3_no_condition). Pictures: `FunctionPlot` of y = 1/(x + 2) and y = √x, each cut once by a horizontal line.
- **s3Q2c**: (Σ3) 2(x + y) + 3(x − y) = 13, 3(x + y) − 2(x − y) = 0. Pose (pick): X = x + y, Y = x − y (swapped: s3_pose_swapped). Solve: (X ; Y) = (2 ; 3). Back: a new linear system x + y = 2, x − y = 3, add: 2x = 5, x = 5/2, y = −1/2. Conclude (pick): S = {(5/2 ; −1/2)}; S = {(2 ; 3)} gives (X ; Y) as the answer (s3_capitals_as_answer); (−1/2 ; 5/2) is mut.sys_couple_swapped. Developing first (5x − y = 13, x + 5y = 0) also works on the board. Picture: `GridPlacer` with x + y = 3 and x − y = 1 meeting at (2 ; 1), beside the X, Y picture.
- **s3Q3a**: (Tm) 2x + 3y = 13, mx − 2y = 0, m a real. Show it is equivalent to y = (m/2)x and (m/2 + 2/3)x = 13/3. Method (pick): isolate y in the second equation, y = (m/2)x (y = (2/m)x is s3_isolate_divide; y = −(m/2)x is mut.sys_sign_moved). Solve (lines judged at eight sample values of m): 2y = mx, y = (m/2)x, 2x + 3(m/2)x = 13, (m/2 + 2/3)x = 13/3; the step finishes when both printed equations are reached after work. Conclude (pick): each step (replace y, divide by 3 ≠ 0) goes both ways, for every m; trying one value (s3_one_value_proof) or solving (s3_solved_not_equiv) are the confusions. Picture: `GridPlacer` with y = −3x + 5 and y = 2x meeting at (1 ; 2) (own example with m = 2).
- **s3Q3b**: For which m has (Tm) no solution? Method (pick): the coefficient of x vanishes, m/2 + 2/3 = 0, m = −4/3 (4/3 is mut.sys_sign_moved; m = 0 is s3_m_zero: then y = 0, x = 13/2). Solve (lines with m = −4/3): m/2 + 2/3 = 0, 0x = 13/3, S = ∅. Conclude (pick): y = −(2/3)x + 13/3 and y = −(2/3)x, same coefficient directeur, different ordonnée à l'origine: parallel and distinct (s3_parallel_same, s3_lines_cross). Picture: `GridPlacer` with two parallel lines y = −3x + 5 and y = −3x (own example, m = −3).

## Open questions

1. Question 2 as three app questions instead of one. Default: three (one board step set per system).
2. (Σ2)'s conditions asked on a card, not as a line. Default: keep the card.
3. 3a: a first line `y = (m/2)x` is «skipped» as a copy (D99). Default: keep D99, the hint starts from `2y = mx`.
4. 3b: the case m ≠ −4/3 is not written as lines. Default: keep it in the method pick and the model answer.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

