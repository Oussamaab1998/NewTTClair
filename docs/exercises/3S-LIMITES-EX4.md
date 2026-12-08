# 3s-limites-ex4

- Chapter: `3s-se.limites-et-continuite` (Limites et continuité, year 3s).
- Also for (D128 sharing, linked by the coordinator at registration): `3s-m.limites-et-continuite`, `3s-st.continuite`, `3s-si.limites-continuite`. Shared exercise: no `"section"` in the JSON. No sin, cos or tan (SI rule).
- Subject: analysis
- Source: our own exercise, `3s-aa-lim-4` in `docs/exercises/3se/T1_CH03_LIMITES_ET_CONTINUITE.md` (Exercice 4), with its corrigé.
- Models in the app (structure only): `3s-se-continuite-ex1` (ct1A1, ct1A2, ct1A3: a piecewise f with a parameter m), `3s-se-limites-continuite-ex1` (lc1B1 to lc1B5: √x, conjugate, limit after a rewriting, continuity by picks). Words follow `4s-ln-ex2` and `bac2022c-ex4`.
- Question-id prefix: `lm4` (batch D1, pilot of engine pack B1).
- Generator: `lm4/` in the batch's side-session notes folder (`gen.py` writes the exercise, its misconceptions, the trips and the help; edit the .py, never the JSON by hand). Probes: `probe.ts` + `cases.json` (graphs), `judge.ts` + `jcases*.json` (his lines).
- Stage: 3 (stages 1 to 3 pass with `--fast`); waits for registration (stage 4) in batch D1.

## Stage 0: the plan

### The exercise, as printed

Soit m un réel et f la fonction définie sur ℝ par f(x) = mx − 8 si x ≤ 4 ; f(x) = (x − 4)/(√x − 2) si x > 4.

1. Justifier que f est bien définie sur ℝ.
2. a) Montrer que pour tout x > 4 : f(x) = √x + 2. b) En déduire lim(x→4⁺) f(x).
3. a) Montrer que f est continue à gauche en 4, quel que soit m. b) Déterminer m pour que f soit continue en 4. c) Dans cette question, m = 1. f est-elle continue en 4 ? Justifier.
4. Dans la suite, m = 3. a) Montrer que f est continue sur ℝ. b) Résoudre dans ℝ l'équation f(x) = 7.

In the JSON: no `statement` (the paper starts with «Soit», all of it the part's opening); one paper part whose `intro` holds «Soit m un réel et f la fonction définie sur ℝ par» + the `math` line of f (pinned on every step, D113 rule 1).

### The questions (8, one app question per paper question, none «Bientôt»)

| Paper | Id | Template (B1 piece) | Cards | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1 | `lm4Q1` | `fn_relation` √x − 2 > 0 on ]4, +∞[ | rewrite, compare, conclude | each piece's condition (pick); √x − 2 > √4 − 2 = 0 (relation line); D_f = ℝ (pick) | — |
| 2.a | `lm4Q2a` | `fn_rewrite` (x − 4)/(√x − 2) → √x + 2 on ]4, +∞[ | idea, rewrite, conclude | x − 4 = (√x − 2)(√x + 2) (pick); f(x) down to √x + 2 (lines); true for every x > 4 (pick) | — |
| 2.b | `lm4Q2b` | `fn_limit_lines` at 4⁺, goal √x + 2 | rewrite, limit, interpret | lim(x→4⁺) f(x) = lim(x→4⁺)(√x + 2) (lim line); = √4 + 2 = 4 (lim line); the curve reaches (4 ; 4) from the right, f(4) is not given by it (pick) | lm4Q2a |
| 3.a | `lm4Q3a` | `fn_limit_lines` at 4⁻ with **`param: {name: "m"}`** (B1 `line.param`) | rewrite, limit, interpret | left of 4, f(x) = mx − 8 (pick); lim(x→4⁻)(mx − 8) = 4m − 8 (lim line in x and m, judged at m = 2, 3, −3); 4m − 8 = f(4), so continue à gauche for every m (pick) | — |
| 3.b | `lm4Q3b` | `fn_equiv` **`variable: "m"`** (B1 `line.letters`), start 4m − 8 = 4, goal m = 3 | rewrite, solve, conclude | continue en 4 ⇔ lim⁻ = lim⁺ = f(4) (pick); 4m − 8 = 4 ⇔ 4m = 12 ⇔ m = 3 (⇔ line in m); m = 3 (pick) | lm4Q2b, lm4Q3a |
| 3.c | `lm4Q3c` | `fn_limit_lines` at 4⁻, f = x − 8 | rewrite, limit, interpret | with m = 1 the left piece is x − 8 (pick); lim(x→4⁻) = −4 (lim line); −4 ≠ 4: continue à gauche, not à droite, so not continue en 4 (pick) | lm4Q2b |
| 4.a | `lm4Q4a` | `fn_sketch` (all picks, like ct1A3 and lc1B5) | left, right, at 4 | ]−∞, 4[: 3x − 8 affine (pick); ]4, +∞[: √x + 2 continue (pick); en 4: m = 3 from 3.b (pick) | lm4Q3b |
| 4.b | `lm4Q4b` | `fn_equiv` **`set: true`** (B1 `line.solution_set`), start √x + 2 = 7 on ]4, +∞[, goals x = 25, S = {25} | rewrite, solve, conclude | x ≤ 4: 3x − 8 = 7 ⇔ x = 5 > 4, no solution (pick); √x + 2 = 7 ⇔ √x = 5 ⇔ x = 25 (⇔ line, may end on S = {25}); S = {25} for the whole equation (pick) | lm4Q2a |

### The numbers (engine)

All 8 graphs and their 14 similar-question graphs build (probe `lm4/probe.ts`); his lines were judged with `lm4/judge.ts` on 2026-12-08.

- `fn_relation`: √x − 2 > 0 on ]4, +∞[; «√x − 2 ≥ 0» is refused (`strict_needed`).
- `fn_rewrite`: (x − 4)/(√x − 2) = √x + 2 on ]4, +∞[.
- `fn_limit_lines` 4⁺: forme indéterminée 0/0; lim(x→4⁺)(√x + 2) = 4; «… = lim(√x − 2)» is a mismatch.
- `fn_limit_lines` 4⁻ with `param` m (values 2, 3, −3): value 4m − 8; «= 4m + 8» and «= −4» (right for m = 1 only) are wrong; «lim(x→4⁺)…» is `lim_wrong_point`.
- `fn_equiv` in m: 4m − 8 = 4 ⇔ m = 3.
- `fn_limit_lines` 4⁻ with m = 1: −4.
- `fn_equiv` set: √x + 2 = 7 ⇔ x = 25 on ]4, +∞[; S = {25}.
- The corrigé agrees with the engine (no typo).

### Steps, facts, pictures (D113)

- **lm4Q1** Fact: mx − 8 exists for every x; for x > 4, √x > √4 = 2 so √x − 2 ≠ 0. Picture: `FunctionPlot` of a model g(x) = √x − 3 with an `hline` at 0, crossing at 9 (never √x − 2). Slip: `lm4_four_forbidden` (D_f = ℝ ∖ {4}).
- **lm4Q2a** Fact: x − 4 = (√x)² − 2² = (√x − 2)(√x + 2) for x ≥ 0. Picture: `FunctionPlot` of a model (x − 9)/(√x − 3) and √x + 3 (the same curve, a hole at 9). Slips: `mut.conjugate_sign` (√x − 2), `lm4_square_x` (x − 4 = (x − 2)(x + 2)).
- **lm4Q2b** Fact: 0/0 in 4, but f(x) = √x + 2 on the right, continue in 4. Rule 7: rewrite first (line), then read. Picture: `FunctionPlot` of a model √x + 3 near 9 with its point. Slips: `mut.fi_as_value`, `limit_is_value`.
- **lm4Q3a** Fact: left of 4, f is the affine mx − 8, continue: its limit is its value 4m − 8 = f(4). Picture: `FunctionPlot` of model lines 2x − 1 and −x + 5 (two values of a letter) meeting their point. Slips: `lm4_wrong_piece` (√x + 2 on the left), `mut.lim_wrong_point`.
- **lm4Q3b** Fact: continue en 4 ⇔ both limits equal f(4); 4 = 4m − 8. Picture: `FunctionPlot` of a model jump that closes. Slips: `mut.one_side_enough`, `lm4_m_sign` (4m = 4).
- **lm4Q3c** Fact: with m = 1, f(4) = −4 = left limit, right limit 4: a jump. Picture: `FunctionPlot` of x − 8 and √x + 2 with a `vline` at 4 (here f itself: the picture is shown after the answer, in the `extras`, never in a help level). Slip: `lm4_left_enough`.
- **lm4Q4a** Fact: affine and √ are continue on their intervals; at 4, 3.b. Picture: the curve of f for m = 3 (extras, after the last card). Slip: `lm4_four_forgotten`.
- **lm4Q4b** Fact: solve on each piece, keep only solutions in that piece. Picture: a model √x + 1 cut by y = 4 (help). Slips: `lm4_piece_condition` (keeps x = 5), `lm4_square_lost` (√x = 5 ⇔ x = √5).

### New for the app

Nothing new. Every template and argument exists (B1: `param`, `variable`, `set`).

### Questions for the owner (with a default)

- **Q1. Four sections.** Shared by SE, M, ST, SI (D128). **Default: in all four chapters.**
- **Q2. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

- 2026-12-08: built by a generator outside the repo (side-session notes `lm4/`: `gen.py`, `qs.py`, `qs2.py`, `mis.py`, `trips.py`, `helpgen.py`); the JSON files are its output.
- Q4a (continuity on R) has no similar questions: a sketch-type step with three picks does not make a fair solo question; the plan listed none either.
- Q4b goals are the finishing forms `x = 25` and `S = {25}` only; `sqrt(x) = 5` as a goal made the chain stop early, so it was removed.
- Q4b uses B1 `set: true` on ]4 ; +inf[; the piece before 4 (3x - 8 = 7 gives 5, refused since 5 > 4) is a card step, not a written line.
- Q3a/Q3b use B1 `param` (m in {2, 3, -3}) and `variable: 'm'`.
- Help examples use their own numbers (36, 49, 6, 1, 5) and never the question's or a similar's values; every example picture is a FunctionPlot of a model function g or h, never f.
- Q2a help fill writes the chain from the fraction (`(x-4)/(sqrt(x)-2) = ... = sqrt(x)+2`); the same line starting with `f(x) =` gets only a note on the board (no credit).

## Tutor notes

- lm4Q1 (domain): the only trap is the fraction after 4; show that sqrt(x) - 2 > 0 there because the root grows. Picture: FunctionPlot of g(x) = sqrt(x) - 6 with the line y = 0 and x = 36 (model, not f). Errors to watch: lm4_four_forbidden, lm4_root_everywhere.
- lm4Q2a (rewrite after 4): x - 4 is a difference of two squares; simplify the common factor, valid only for x > 4. Picture: FunctionPlot of g(x) = sqrt(x) + 7 after 49. Errors: mut.conjugate_sign, lm4_identity_everywhere.
- lm4Q2b (right limit at 4): 0/0 is not a value; use the 2.a form, then the root is continue at 4, limit 4; a finite limit is a point, not a vertical asymptote. Picture: FunctionPlot of g(x) = sqrt(x) + 7 with x = 49 and the point. Errors: mut.fi_as_value, interpretation_misplaced, limit_is_value.
- lm4Q3a (left limit with m): left of 4 is the affine piece; limit = 4m - 8 = f(4) for every m, no m to find. Picture: FunctionPlot of g(x) = 2x + 5 arriving at its point. Errors: lm4_m_needed, lm4_f4_missing, lm4_wrong_piece.
- lm4Q3b (continuity at 4): the condition has three equal members; left already equals f(4), so solve 4m - 8 = 4, m = 3. Picture: FunctionPlot of g(x) = x + 3 with the point and a horizontal line showing the jump. Errors: lm4_value_enough, lm4_limits_zero, lm4_m_sign.
- lm4Q3c (m = 1): replace m first; left limit -4, right limit 4, so not continue. Picture: the same jump plot (g(x) = x + 3, point and horizontal line). Errors: mut.side_swapped, lm4_m_kept, lm4_left_enough.
- lm4Q4a (continuity on R): rule of the course on each open interval (affine left, sqrt(x) + 2 right), then 4 alone by 3.b. Pictures: FunctionPlot of g(x) = 2x + 7 (affine), of h(x) = sqrt(x), and the jump plot for the point. Errors: lm4_pieces_need_limit, lm4_frac_not_cont, lm4_four_forgotten.
- lm4Q4b (f(x) = 7): solve on each interval and keep only solutions inside it; 5 is refused (5 > 4), sqrt(x) = 5 gives x = 25, S = {25}. Picture: FunctionPlot of g(x) = sqrt(x) + 5 with y = 11 and x = 36. Errors: lm4_piece_condition, lm4_one_piece, lm4_square_lost.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
