# 3s-fonctions-trigo-ex2

- Index id: `3sab-trf-2` (batch D5, `docs/content/D_BATCH5.md`, trig row 3). Question prefix `tf2`.
- Chapters (shared, no `section` line): `3s-m.fonctions-trigonometriques`, `3s-se.fonctions-trigonometriques`. The `3s-st.fonctions-circulaires` link was dropped at registration (coordinator, 2026-12-12): question 3 is «Maths et Sc. exp. seulement», and a shared exercise stays inside the programme of every section it is tagged for (D128).
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH08_FONCTIONS_TRIGONOMETRIQUES.md#exercice-2` (level devoir), values checked by `docs/exercises/3se/check_t1_ch08.py`.
- Model in the app: `3s-se-fonctions-trigo-ex1` (same chapter, same kinds of questions: period, axis, derivative, table, equation, sketch); pack F's `3s-gp-tr-6` for the trig pieces.
- Stage: registered (M, SE); stage 4: play test + tutor notes

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ℝ par f(x) = 2 cos(2x + π/3) + 1. On note 𝒞 sa courbe représentative dans un repère orthonormé (O, i, j).

1. a) Montrer que f est périodique de période π.
   b) Montrer que la droite d'équation x = π/3 est un axe de symétrie de 𝒞.
2. a) Montrer que f est dérivable sur ℝ et calculer f'(x).
   b) Étudier le signe de f'(x) pour x ∈ [0, π], puis dresser le tableau de variation de f sur [0, π].
   c) Préciser les points de 𝒞 d'abscisses dans [0, π] en lesquels la tangente est parallèle à l'axe des abscisses.
3. a) Résoudre dans ℝ l'équation f(x) = 0, puis donner ses solutions dans [0, π].
   b) En déduire le signe de f(x) pour x ∈ [0, π].
4. Tracer la restriction de 𝒞 à [0, π], puis 𝒞 sur [−π, π].

### The questions, their templates and the engine's numbers

| Id | Question | Template (engine) | Lines and picks | Uses |
|---|---|---|---|---|
| `tf2Q1a` | 1.a period π | `fn_rewrite` ref `2cos(2(x+pi)+pi/3)+1` → `2cos(2x+pi/3)+1` (given) | idea pick, rewrite line, conclusion pick; slip `period_shift_once` (2x + π + π/3) | f |
| `tf2Q1b` | 1.b axis x = π/3 | `fn_rewrite` ref `2cos(2(2pi/3-x)+pi/3)+1` → same (given), goals `2cos(5pi/3-2x)+1`, `2cos(2x-5pi/3)+1` | idea pick (the point 2π/3 − x), rewrite line, conclusion pick; slip `axis_point_wrong` (π/3 − x) | f |
| `tf2Q2a` | 2.a f'(x) | `fn_derivative` expr `2cos(2x+pi/3)+1` → `-4*sin(2x+pi/3)`, inner 2 | rule pick, u' line, f' line; slips `chain_factor_missing`, `cos_derivative_sign` | f |
| `tf2Q2b` | 2.b table on [0, π] | `fn_variation` top f(π/3) = −1, top2 f(5π/6) = 3 (pack 0) | sign pick (−, +, −), two value lines, ends pick f(0) = f(π) = 2, table pick | 2a |
| `tf2Q2c` | 2.c horizontal tangents | `trig_solve` `sin(2x+pi/3)=0` on [0, π], `inR: false`, engine points {π/3, 5π/6} | reduce pick (f'(x) = 0 ⇔ sin(2x + π/3) = 0), the line `S = {π/3 ; 5π/6}`, conclusion pick (the points (π/3, −1) and (5π/6, 3)) | 2a, 2b |
| `tf2Q3a` | 3.a f(x) = 0 in ℝ, then in [0, π] | `trig_solve` `cos(2x+pi/3)=-1/2` on [0, π]; engine families π/6 + kπ, −π/2 + kπ; points {π/6, π/2} (pack F's own test case) | reduce pick (f(x) = 0 ⇔ cos(2x + π/3) = −1/2), families line, `S = {π/6 ; π/2}`, conclusion pick | f |
| `tf2Q3b` | 3.b sign of f on [0, π] | `fn_value` f(π/4) = 1 − √3 (a test point between the zeros) | idea pick, value line, sign pick (+ on [0, π/6[ ∪ ]π/2, π], − on ]π/6, π/2[) | 2b, 3a |
| `tf2Q4` | 4 sketch on [0, π], then [−π, π] | `fn_sketch` expr `2cos(2x+pi/3)+1` (picks) | points pick, axis and tangents pick, translation pick; FunctionPlot extra | 1a, 1b, 2b, 3a |

Engine values (`values`): f(0) = 2, f(π/3) = −1, f(5π/6) = 3, f(π) = 2, f(π/6) = f(π/2) = 0, f(π/4) = 1 − √3 (fnAt). They agree with the corrigé and `check_t1_ch08.py`.

### Similar questions (engine-checked)

- 1a: g(x) = 3 cos(4x − π/4) + 2, period π/2; h(x) = cos(3x) − 1, period 2π/3.
- 1b: g(x) = 2 cos(2x − π/2), axis x = π/4; h(x) = 3 cos(x − π/4), axis x = π/4 (as in ex1).
- 2a: g(x) = 3 cos(4x + π/6) − 2; h(x) = 5 sin(3x − π/4).
- 2b: g(x) = 2 cos(2x − π/6) − 1 on [0, π] (min/max); h(x) = 3 cos(x + π/4).
- 2c: sin(2x − π/6) = 0 on [0, π] → {π/12, 7π/12}; cos(x + π/4) = 0 on [0, 2π] → {π/4, 5π/4}.
- 3a: cos(2x − π/6) = 1/2 on [0, π]; sin 2x = √3/2 on [0, π].
- 3b: g(π/2) = −√3 − 1 for g(x) = 2 cos(2x − π/6) − 1; h(3π/2) = −1 for h(x) = 2 sin x + 1.
- 4: as ex1 (g(x) = 2 cos(2x − π/2), h(x) = 3 sin x).

### New for the app

Nothing new: parallel batch, defaults used. First content use of `trig_solve` (pack F) in an analysis exercise.

- The owner's answer: parallel batch: nothing new, defaults used.

## Decisions

- 2.c is a `trig_solve` on the interval (the zeros of f') instead of a pick only: he writes `S = {π/3 ; 5π/6}`, then picks the two points.
- 3.b reads the sign from the table and the zeros of 3.a; the line is a test value f(π/4) = 1 − √3 < 0 between the zeros (the board needs a line), the sign table is the conclusion pick.
- Question 3 is «Maths et Sc. exp. seulement» in the source; the exercise is shared with `3s-st.fonctions-circulaires` as the index says, so ST students see 3.a and 3.b too (the coordinator dropped the ST link at registration, D128).

## Open questions

- (Coordinator) Keep the `3s-st.fonctions-circulaires` link although question 3 is not ST's programme at this point of the year? Answered: dropped (coordinator, 2026-12-12, D128).

## Built (stages 1 to 3)

- Generator: shared notes folder `tf2/` (`./run.sh <stage>`): `q1.py`, `q2.py`, `q4.py` adapt ex1's questions by paths (`common.adapt`, et4 kit); `q3.py` writes 2.c, 3.a, 3.b with the tr6 kit (`lib.build_q`); `mis.py` (10 own errors + 20 copied from ex1, words fixed); `gen_trips.py`; `gen_help.py` (ex1's ladders adapted for 1.a, 1.b, 2.a, 2.b, 4 with our fills; `help_new.py` for 2.b top2, 2.c, 3.a, 3.b: 10 new ladders, examples in eighths and sixteenths).
- 8 questions, 27 ladders, 81 prepared questions, 30 errors.
- `npm run check:exercise -- 3s-fonctions-trigo-ex2 --stage 3 --fast`: stages 1 to 3 pass.

## Tutor notes

- `tf2Q1a` (period π): f(x + π) = 2 cos(2x + 2π + π/3) + 1 = f(x). Picture: `FunctionPlot` of a cosine with two vertical lines one period apart (the level 1 picture, cos 4x). Watch the slip 2x + π + π/3 (π not multiplied by 2, `period_shift_once`).
- `tf2Q1b` (axis x = π/3): the symmetric point is 2π/3 − x; the inside 5π/3 − 2x is −(2x + π/3) + 2π, so cos even AND 2π-periodic are both needed. Picture: `FunctionPlot` of a cosine with its vertical axis at a top. Common slip: π/3 − x (the axis value instead of twice it).
- `tf2Q2a` (f'): f'(x) = −4 sin(2x + π/3); the + 1 disappears. Picture: `TangentSlope` or `FunctionPlot` of a cos(ax + b) model, never f itself. Slips: −2 sin (inner derivative forgotten), + 4 sin (sign of cos'), the + 1 kept (`tf2_constant_kept`).
- `tf2Q2b` (table on [0, π]): u = 2x + π/3 runs over [π/3, 7π/3]; f' < 0, > 0, < 0; minimum f(π/3) = −1, maximum f(5π/6) = 3, f(0) = f(π) = 2. Picture: `TrigCircle` with u on the circle to read the sign of sin u, or `FunctionPlot` of a model cos with its two tops. Slip: the + 1 forgotten at a top (−2 or 2, `tf2_plus_one_lost`).
- `tf2Q2c` (horizontal tangents): f'(x) = 0 ⇔ sin(2x + π/3) = 0, S = {π/3 ; 5π/6} on [0, π] (`trig_solve`, interval only), then the points (π/3 ; −1) and (5π/6 ; 3) read from the table. Picture: `TrigCircle` (division 4) with the two points of sine zero, and `FunctionPlot` with horizontal lines at the tops. Mistakes: solving f(x) = 0 instead, ordinate 0.
- `tf2Q3a` (f(x) = 0): isolate the cosine, cos(2x + π/3) = −1/2 = cos(2π/3), families π/6 + kπ and −π/2 + kπ (`trig_solve`, the engine judges the families and the set S = {π/6 ; π/2}). Picture: `TrigCircle` showing the two points with the same cosine (angle and opposite). Slips named by the judge: a family forgotten, 2kπ not divided, a point outside the interval.
- `tf2Q3b` (sign on [0, π]): a test value f(π/4) = 1 − √3 < 0 between the zeros, then the sign pick (+ on [0, π/6[ ∪ ]π/2, π], − on ]π/6, π/2[). Picture: `FunctionPlot` of a model with one zero (2 cos x + √2) and `TrigCircle` (division 6) with 5π/6 on the left half. Mistakes: sign from f(0) alone, sign of f' taken for f.
- `tf2Q4` (sketch): points (0 ; 2), (π/6 ; 0), (π/3 ; −1), (π/2 ; 0), (5π/6 ; 3), (π ; 2), axis x = π/3, horizontal tangents at the tops, then [−π, 0] by the translation −π i. Picture: `FunctionPlot` of f on [−π, π] (the step's extra). Mistakes: a full turn 2π instead of the period π.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
