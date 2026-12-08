# 3s-continuite-ex2

- Chapter: `3s-se.continuite` (Continuité, year 3s, sciences-experimentales)
- Also for (D128 sharing, linked by the coordinator at registration): `3s-m.continuite`. Shared exercise: no `"section"` in the JSON.
- Subject: analysis
- Source: our own exercise, `3s-aa-cont-2` in `docs/exercises/3se/T1_CH02_CONTINUITE.md` (Exercice 2), with its corrigé.
- Models in the app (structure only): `3s-se-continuite-ex1` `ct1A3` (a question of picks on `fn_sketch`), `4s-ln-ex2` `lxA2` (`fn_value`), `bac2023c-ex3` `b23c3_4b` (`fn_encadrement` with the closing pick), `4s-m-ln-ex1` `ln1B1c` (`fn_equiv`). Words follow `4s-ln-ex2` and `bac2022c-ex4`.
- Question-id prefix: `ct2` (batch D1, round 2).
- Stage: 3 (stages 1 to 3 pass with `--fast`, 2026-12-08); waits for registration (stage 4) in batch D1.
- Generator: `ct2/` in the batch's side-session notes folder (edit the .py, never the JSON by hand).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ℝ par f(x) = x³ + x − 1.

1. Justifier que f est continue sur ℝ.
2. Montrer que f est strictement croissante sur ℝ.
3. a) Calculer f(0) et f(1).
   b) Montrer que l'équation f(x) = 0 admet une unique solution α dans ℝ et que 0 < α < 1.
4. Déterminer le signe de f(x) suivant les valeurs du réel x.
5. a) Déterminer f([0, 1]) et f([−1, 2]).
   b) En déduire que l'équation x³ + x = 5 admet une unique solution β dans ℝ et que 1 < β < 2.

In the JSON: no `statement` (the paper starts with «1.»); one paper part whose `intro` is «Soit f la fonction définie sur ℝ par» + the `math` line f(x) = x³ + x − 1 (pinned on every step, D113 rule 1).

### The questions: one app question per board step (11, none «Bientôt»)

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1 | `ct2Q1` | `fn_sketch` (no line: three picks) | kind, rule, conclude | f is a polynôme (pick); a polynôme is continuous on ℝ (pick); f continue sur ℝ (pick) | — |
| 2 | `ct2Q2` | `fn_sketch` (three picks) | cube, affine, sum | x ↦ x³ strictly increasing (pick); x ↦ x − 1 strictly increasing, slope 1 > 0 (pick); the sum of two strictly increasing functions is strictly increasing (pick) | — |
| 3.a | `ct2Q3a1` | `fn_value` at 0, target −1 | replace, value, conclude | substitution (pick); f(0) = −1 (line); conclusion (pick) | — |
| 3.a | `ct2Q3a2` | `fn_value` at 1, target 1 | replace, value, conclude | substitution (pick); f(1) = 1 (line); conclusion (pick) | — |
| 3.b | `ct2Q3b` | `fn_encadrement` g = x³ + x − 1 on [0, 1], amplitude 1, printed 0 < α < 1 | tvi, signs, frame, conclude | the theorem (pick); the signs f(0) < 0, f(1) > 0 (line); 0 < α < 1 (line); unique on ℝ because f is strictly increasing (pick) | ct2Q1, ct2Q2, ct2Q3a1-2 |
| 4 | `ct2Q4` | `fn_sketch` (three picks) | fact, sides, table | f strictly increasing and f(α) = 0 (pick); x < α ⇒ f(x) < 0, x > α ⇒ f(x) > 0 (pick); the sign table (pick) | ct2Q2, ct2Q3b |
| 5.a | `ct2Q5a1` | `fn_sketch` (picks) | rule, ends, image | continuous + strictly increasing on [0, 1] ⇒ f([0, 1]) = [f(0), f(1)] (pick); the ends from 3.a (pick); f([0, 1]) = [−1, 1] (pick) | ct2Q1, ct2Q2, ct2Q3a1-2 |
| 5.a | `ct2Q5a2` | `fn_value` at −1, target −3 | replace, value, conclude | substitution (pick); f(−1) = −3 (line); conclusion (pick) | — |
| 5.a | `ct2Q5a3` | `fn_value` at 2, target 9 | replace, value, conclude | substitution (pick); f(2) = 9 (line); f([−1, 2]) = [−3, 9] (pick) | ct2Q5a2 |
| 5.b | `ct2Q5b1` | `fn_equiv` start x³ + x = 5, goal x³ + x − 1 = 4 | rewrite, solve, conclude | subtract 1 on both sides (pick); the ⇔ line; «l'équation s'écrit f(x) = 4» (pick) | — |
| 5.b | `ct2Q5b2` | `fn_encadrement` g = x³ + x − 5 on [1, 2], amplitude 1, printed 1 < β < 2, `constant: "β"` (pack B1) | tvi, signs, frame, conclude | the theorem (pick); the signs g(1) < 0, g(2) > 0 (line); 1 < β < 2 (line); unique because f is strictly increasing (pick) | ct2Q5b1, ct2Q2 |

Paper 3.a asks two values: two app questions (fn_value is one value). Paper 5.a: one picked image, two values (f(0), f(1) come from 3.a).

**Question 5.b (the `extend` row):** pack B1 now covers it (`fn_encadrement` `constant: "β"`, the β key in place of α): built on the board, not «Bientôt». The board works with g(x) = x³ + x − 5 = f(x) − 4 (the template reads the signs of one function at the two bounds); the tvi card and the copy say «f(x) = 4 ⟺ g(x) = 0», and the help shows f(1) = 1 < 4 < 9 = f(2) as the same fact.

### The numbers (engine)

All graphs built on 2026-12-08 with the templates' own checks (probe `ct2/probe.ts` + `ct2/cases.json`):

- `fn_value`: f(0) = −1, f(1) = 1, f(−1) = −3, f(2) = 9 (a wrong target is refused: «the final form 1 is not f(0)»).
- `fn_encadrement`: x³ + x − 1 changes sign once on [0, 1] (α ≈ 0,6823); x³ + x − 5 once on [1, 2] (β ≈ 1,516). On [1, 2] the first one is refused («changes sign 0 times»).
- `fn_equiv`: x³ + x = 5 ⇔ x³ + x − 1 = 4.
- `fn_sketch` on x³ + x − 1: no node (a question of picks only, as `ct1A3`).
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **ct2Q1** Fact: a polynôme is continuous on ℝ. Picture: `FunctionPlot` of a model polynôme g drawn without lifting the pen. Slip: «continuous only where f > 0».
- **ct2Q2** Fact: x³ and x − 1 both go up; adding two increasing functions goes up. Picture: `FunctionPlot` of x³ and of a model line. Slip: «x³ strictly increasing because x³ > 0» (false for x < 0); «the sum of increasing is decreasing».
- **ct2Q3a1/a2** Fact: replace x by the number everywhere. Picture: `FunctionPlot` of a model, the height of the point. Slip: forgetting a term (f(1) = 2 − 1 forgotten as 1³ + 1 = 2).
- **ct2Q3b** Fact: continuous on [a, b] and a change of sign ⇒ a zero in ]a, b[; strictly increasing ⇒ only one. Picture: `FunctionPlot` of a model crossing the axis once. Slips: the TVI alone for uniqueness (`proof.tvi_for_unique`-like card), signs inverted.
- **ct2Q4** Fact: strictly increasing and f(α) = 0 ⇒ negative before α, positive after. Picture: `FunctionPlot` with `colorBySign` of a model. Slip: signs inverted.
- **ct2Q5a1** Fact: continuous and strictly increasing on [a, b] ⇒ f([a, b]) = [f(a), f(b)]. Picture: model curve with the interval on each axis. Slip: [f(1), f(0)] (order inverted), the open interval.
- **ct2Q5a2/a3** Fact: substitution; (−1)³ = −1. Slip: (−1)³ = 1.
- **ct2Q5b1** Fact: subtract 1 on both sides. Slip: x³ + x − 1 = 5.
- **ct2Q5b2** Fact: as 3.b with 4 between f(1) = 1 and f(2) = 9. Slip: «4 is not between 0 and 1» confusion with [0, 1].

Similar questions: g(x) = x³ + 2x − 2 and h(x) = −x³ − x + 3 families (each graph probed before writing).

### New for the app

Nothing new. Every template (`fn_sketch`, `fn_value`, `fn_encadrement` with B1 `constant`, `fn_equiv`) and component exists. New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. Two sections.** Shared by SE and M (D128). **Default: in both chapters.**
- **Q2. Question 2 without a proof chain.** The picks carry the «Ma copie» sentences; the gap map's `proof.chain` is optional. **Default: picks only.**
- **Q3. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

- **2026-12-08, built from specs.** Every question is written from a compact spec by the generator `ct2/` in the batch's notes folder (`build.py` the method builder, `qs.py` + `qs2.py` the 11 questions, `gen_ex.py` exercise + misconceptions + warm-up, `gen_trips.py`, `gen_help.py` + `asks.py`; run `python3 gen_ex.py && python3 gen_trips.py && python3 gen_help.py`). Structure follows the models named above; no sentence is copied from an older 3ème exercise.
- **Deviations from the plan.** (1) Paper 5.b is two app questions: `ct2Q5b1` (`fn_equiv` x³ + x = 5 ⇔ x³ + x − 1 = 4, read as f(x) = 4) then `ct2Q5b2` (`fn_encadrement` on g(x) = x³ + x − 5 = f(x) − 4 with `constant: "β"`); the board reads the signs of g(1) = −3 and g(2) = 5, the tvi card and its copy say f(1) = 1 < 4 < 9 = f(2). (2) Questions of picks only (`ct2Q1`, `ct2Q2`, `ct2Q4`, `ct2Q5a1`, on `fn_sketch`, as `ct1A3`) have no similar questions (no node to judge). (3) No proof chain on question 2 (default of owner question Q2): the picks carry the «Ma copie» sentences. (4) The paper's question wordings are split across the app questions («Calculer f(0)» / «et f(1).», as `ct1B1a`/`ct1B1b`). (5) `ct2Q5a3` («Calculer f(2), puis en déduire f([−1, 2])») closes on the image pick. (6) Pictures: `FunctionPlot` of f with `colorBySign` after the sign table on the board (`ct2Q4` extras); help figures use models only (k = x³ − 3x, x³ + 2x, x³ − 2x + 8, x³ + 3x; m = x³ + 3x − 20; p = x³ + 2x − 3; u = x³; w = 6x − 11), never f. The help's model root is named c (the renderer cannot draw γ).
- **Slips:** 23 new in our misconceptions file (`ct2_*`, plus `mut.ct2_odd_power_sign` for the `knownWrong` f(−1) = −1 of `ct2Q5a2`); `mut.x_not_replaced` comes from the shared library.
- **«Bientôt»:** none; all 11 questions are on the board. Question 5b (the `extend` row) is covered by pack B1.

## Tutor notes

For `TUTOR_NOTES['3s-continuite-ex2']` in `src/ai/packs/notes.ts` (stage 4, written when it is this exercise's turn; all `hybridOnly: true`). f(x) = x³ + x − 1 on ℝ; α ≈ 0,68 (f(α) = 0), β ≈ 1,52 (f(β) = 4). Never show f's own values as a model: use another polynomial.

- **ct2Q1** (continuity, fn_sketch, three picks): f is a polynôme; a polynôme is continuous on ℝ; conclusion. Confusions: f taken for a rational function (ct2_poly_as_quotient), «continuous only where f ≥ 0» (ct2_cont_where_positive), «compute every limit». Picture: FunctionPlot of a model polynôme k = x³ − 3x, drawn without lifting the pen.
- **ct2Q2** (strictly increasing, fn_sketch, three picks): x ↦ x³ strictly increasing on ℝ, x ↦ x − 1 strictly increasing (coefficient 1 > 0), the sum of two strictly increasing functions is strictly increasing. Confusions: «x³ > 0» (ct2_cube_positive), cube like the square (ct2_cube_like_square), the sign of −1 read as the slope (ct2_affine_constant_sign), «nothing can be said on the sum» (ct2_sum_monotony), two values compared. Picture: FunctionPlot of u = x³, of a line w = 6x − 11, then of k = x³ + 2x.
- **ct2Q3a1 / ct2Q3a2** (fn_value at 0 and at 1): f(0) = −1 (negative), f(1) = 1 (positive). Confusions: x replaced in one term only (mut.x_not_replaced), x³ read as 3x (ct2_power_as_product), f(0) = 0 (ct2_value_at_zero_is_zero), the −1 forgotten (ct2_forgot_term). Picture: FunctionPlot of k = x³ − 2x + 8, the height of the point.
- **ct2Q3b** (fn_encadrement g = f on [0, 1], amplitude 1): tvi pick (continuous + change of sign ⇒ a solution, strictly increasing ⇒ only one, on all ℝ); signs f(0) < 0 < f(1); 0 < α < 1; conclusion pick. Confusions: change of sign alone for uniqueness (ct2_tvi_gives_unique), monotony alone for existence (ct2_increasing_gives_root), α = 0,5 (ct2_alpha_midpoint), α a bound (ct2_bounds_as_solutions). Picture: FunctionPlot of m = x³ + 3x − 20 on [2, 3] with colorBySign, crossing the axis once.
- **ct2Q4** (sign, fn_sketch, three picks): f strictly increasing and f(α) = 0 ⇒ f(x) < 0 for x < α, f(x) > 0 for x > α; the sign table − 0 +. Confusions: signs reversed (ct2_sign_reversed), sign changing at 0 or 1 (ct2_sign_from_0_1), «always positive». Picture: FunctionPlot of f with colorBySign (the board's extra after the table); in help, m with colorBySign.
- **ct2Q5a1** (image of [0, 1], fn_sketch, three picks): continuous + strictly increasing ⇒ f([0, 1]) = [f(0), f(1)]; f(0) = −1, f(1) = 1; f([0, 1]) = [−1, 1]. Confusions: [f(1), f(0)] (ct2_image_reversed), the interval itself (ct2_image_is_interval), open brackets (ct2_image_open). Picture: FunctionPlot of k = x³ + 3x on [2, 3], the image read on the vertical axis.
- **ct2Q5a2** (fn_value at −1): f(−1) = −3. Confusion: (−1)³ = 1, giving f(−1) = −1 (knownWrong mut.ct2_odd_power_sign). Picture: the same k, at −3 under the axis.
- **ct2Q5a3** (fn_value at 2, then the image pick): f(2) = 9, f([−1, 2]) = [−3, 9]. Confusions as ct2Q5a1. Picture: the same image picture.
- **ct2Q5b1** (fn_equiv x³ + x = 5 ⇔ x³ + x − 1 = 4): pick «subtract 1 on both sides», the ⇔ line, conclusion «f(x) = 4». Confusions: one side only (ct2_one_side, f(x) = 5), f(x) = 0. Picture: FunctionPlot of p = x³ + 2x − 3 and a horizontal level.
- **ct2Q5b2** (fn_encadrement g = x³ + x − 5 on [1, 2], constant β): tvi pick (g = f − 4, f(1) = 1 < 4 < 9 = f(2), strictly increasing ⇒ unique); signs g(1) < 0 < g(2); 1 < β < 2; conclusion. Confusions: [0, 1] reused (ct2_wrong_interval), β = α (ct2_beta_is_alpha), β = 1,5 (ct2_alpha_midpoint). Picture: as ct2Q3b, m crossing the axis once.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
