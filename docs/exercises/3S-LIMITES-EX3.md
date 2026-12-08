# 3s-limites-ex3

- Chapter: `3s-se.limites-et-continuite` (Limites et continuité, year 3s)
- Also for (D128 sharing, linked by the coordinator at registration): `3s-m.limites-et-continuite`, `3s-si.limites-continuite`. Shared exercise: no `"section"` in the JSON; no sin, cos or tan (SI rule).
- Subject: analysis
- Source: our own exercise, `3s-aa-lim-3` in `docs/exercises/3se/T1_CH03_LIMITES_ET_CONTINUITE.md` (Exercice 3), with its corrigé.
- Model in the app (structure only): `3s-se-limites-continuite-ex1` (`lc1A1a` factorise, `lc1A1b` quantité conjuguée, `lc1A2r`/`lc1A2l` one-sided limit with |·|, `lc1A2c` and `lc1B4` questions of picks on `fn_sketch`). Words follow `4s-ln-ex2`, `bac2022c-ex4` and the D1 pilots.
- Question-id prefix: `lm3` (batch D1, round 2).
- Stage: 3 (stages 1 to 3 pass with `--fast`, 2026-12-08); waits for registration (stage 4) in batch D1.
- Generator: `lm3/` in the batch's side-session notes folder (edit the .py, never the JSON by hand).

## Stage 0: the plan

### The exercise, as printed

1. Étudier les limites suivantes.
   a) lim(x→3) (x² − 2x − 3)/(x² − 9)  b) lim(x→−2) (x³ + 8)/(x + 2)
   c) lim(x→5) (√(x + 4) − 3)/(x − 5)  d) lim(x→1) (x² + x − 2)/|x − 1|
2. Soit a un réel et g la fonction définie sur ℝ par g(x) = (x³ + 8)/(x + 2) si x ≠ −2, g(−2) = a.
   Déterminer a pour que g soit continue en −2.

In the JSON: no `statement` (the paper starts with «1.»). Part 1's `intro` is «1. Étudier les limites suivantes.» with the four limits as math lines; part 2's `intro` pins g as a `math` line (D113 rule 1).

### The questions: one app question per board step (7, none «Bientôt»)

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `lm3Q1a` | `fn_limit_lines` expr `(x^2-2x-3)/(x^2-9)`, at 3, goals `(x+1)/(x+3)` | rewrite, limit, interpret | the factorised and simplified limit (line), the limit 2/3 (line), the meaning on the curve: an empty point (2 ; …) (pick) | — |
| 1.b | `lm3Q1b` | expr `(x^3+8)/(x+2)`, at −2, goals `x^2-2x+4` | rewrite, limit, interpret | the same, with x³ + 8 = (x + 2)(x² − 2x + 4); limit 12 | — |
| 1.c | `lm3Q1c` | expr `(sqrt(x+4)-3)/(x-5)`, at 5, goals `1/(sqrt(x+4)+3)` | rewrite, limit, interpret | quantité conjuguée (line), limit 1/6 (line), meaning (pick) | — |
| 1.d | `lm3Q1dr` | expr `(x^2+x-2)/abs(x-1)`, at 1, side right, goals `x+2` | rewrite, limit, interpret | x > 1 so \|x − 1\| = x − 1, the quotient is x + 2 (line); limit 3 (line); meaning (pick) | — |
| 1.d | `lm3Q1dl` | same, side left, goals `-(x+2)` | rewrite, limit, interpret | x < 1 so \|x − 1\| = −(x − 1), the quotient is −(x + 2) (line); limit −3 (line); meaning (pick) | — |
| 1.d | `lm3Q1dc` | `fn_sketch` (three picks) | compare, limit, curve | 3 ≠ −3 (pick); «pas de limite en 1» (pick); the curve jumps at 1 (pick) | lm3Q1dr, lm3Q1dl |
| 2 | `lm3Q2` | `fn_sketch` (three picks) | limit, rule, value | lim(x→−2) g(x) = 12 from 1.b (pick); g continue en −2 ⟺ lim = g(−2) (pick); a = 12 (pick) | lm3Q1b |

Paper 1.d is three app questions (right, left, conclusion), as `lc1A2r`/`lc1A2l`/`lc1A2c`. Paper 2 is picks only (gap map note: «a = lim = 12 from 1b: the value is the limit already computed, the rule picked»).

### The numbers (engine)

Every graph was built by its template (probe `lm3/probe.ts` + `lm3/cases.json`, 2026-12-08); `fn_limit_lines` checks the value and that each goal equals the expression near the point.

- 1.a: form 0/0 at 3; goal (x + 1)/(x + 3); limit 2/3.
- 1.b: form 0/0 at −2; goal x² − 2x + 4; limit 12.
- 1.c: form 0/0 at 5; goal 1/(√(x + 4) + 3); limit 1/6.
- 1.d: right of 1: goal x + 2, limit 3; left of 1: goal −(x + 2), limit −3. The two differ: no limit at 1.
- 2: lim(x→−2) g(x) = 12 (1.b), so a = 12.
- Values shown with `\val{}`: `l1a` = fnAt((x+1)/(x+3), 3), `l1b` = fnAt(x^2-2x+4, −2), `l1c` = fnAt(1/(sqrt(x+4)+3), 5), `l1dr` = fnAt(x+2, 1), `l1dl` = fnAt(-(x+2), 1).
- The corrigé agrees with the engine on every value.

Similar questions (each probed):
- 1.a: (x² − x − 2)/(x² − 4) at 2 → 3/4; twist (x² + 3x + 2)/(x² − 1) at −1 → −1/2.
- 1.b: (x³ − 1)/(x − 1) at 1 → 3; twist (x − 1)/(x³ − 1) at 1 → 1/3.
- 1.c: (√(x + 5) − 2)/(x + 1) at −1 → 1/4; twist (x − 2)/(√(x + 7) − 3) at 2 → 6.
- 1.d right: (x² − 3x + 2)/|x − 1| at 1⁺ → −1; twist (x² − 4)/|x − 2| at 2⁺ → 4.
- 1.d left: the same functions at 1⁻ → 1 and 2⁻ → −4.
- Questions of picks (`lm3Q1dc`, `lm3Q2`) have no similar questions (no node to judge), as `lc1A2c`.

### Steps, facts, pictures (D113)

- **lm3Q1a, lm3Q1b** Fact: x = 3 (−2) makes the numerator and the denominator 0: the factor (x − 3) (x + 2) is in both. Level 1 names it with math. Picture: `FunctionPlot` of the simplified fraction with `vline`/`hline` markers through the point. Split: rewrite line (no limit value), then the limit line. Slips: a wrong factorisation (x² − 2x − 3 = (x − 3)(x − 1); x³ + 8 = (x + 2)(x² + 2x + 4)), «0/0 = 0».
- **lm3Q1c** Fact: the root is in the numerator: multiply by the quantité conjuguée √(x + 4) + 3. Picture as above. Slip: the conjugate with the wrong sign.
- **lm3Q1dr, lm3Q1dl** Fact: right of 1, x − 1 > 0 so |x − 1| = x − 1; left, |x − 1| = −(x − 1). Picture: `FunctionPlot` of the quotient (two half-lines with a jump). Slip: the sides swapped.
- **lm3Q1dc** Fact: a limit at 1 exists only when the right and left limits are equal. Picture: the same plot with `hline` at 3 and −3.
- **lm3Q2** Fact: g continue en −2 ⟺ lim(x→−2) g(x) = g(−2). Picture: `FunctionPlot` of x² − 2x + 4 with the point (−2 ; 12). Slips: a = 0 (0/0), «g is not defined at −2», a = g value of another point.

### New for the app

Nothing new. `fn_limit_lines` and `fn_sketch` with picks, `FunctionPlot`. New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. Three sections.** Shared by SE, M and SI (D128). **Default: in the three chapters.**
- **Q2. Question 2 as picks.** a = 12 is picked, not typed (the gap map's note). **Default: picks.**
- **Q3. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

- **2026-12-08, built from the model by flat paths.** Every question adapts a question of `3s-se-limites-continuite-ex1` (lc1) with our numbers and words (generator `lm3/` in the batch's notes folder: `q1.py` 1.a–1.c, `q2.py` 1.d right/left, `q3.py` 1.d conclusion and 2, `gen_ex.py` exercise + misconceptions + warm-up, `gen_trips.py`, `gen_help.py` with `help1.py`–`help3.py`; run `python3 gen_ex.py && python3 gen_trips.py && python3 gen_help.py`). No sentence is copied from the older 3ème exercises' words; lc1's words already passed the clarity and twin checks (its «النقطة» is written «le point» here).
- **Deviations from the plan.** (1) The task verb is «Étudier» (as printed), not lc1's «Calculer»; the read step's target is «Étudier». (2) 1.d's question has no function name (the paper names none): the board says «la fraction» / «le quotient». (3) The third pick of `lm3Q1dc` is «la courbe en 1» (a jump, not a single empty point, not an asymptote) instead of lc1's «prolongement», which the paper does not ask. (4) `lm3Q2` keeps lc1B4's card ids (`c_limit`, `c_extend`, `c_define`) with new texts: the limit from 1.b, the condition lim = g(−2), the value a = 12. (5) The 1.d help examples use g(x) = (x² + 5|x|)/x at 0 (±5), not lc1's ±4, which equal the 1.d similar question values. (6) All slips are our own (`lm3_…`, `mut.lm3_…`), so no id is shared with lc1.
- **No help test file** (`src/content/help/3s-limites-ex3.test.ts`): the general checks cover the values; nothing story-specific to test.

## Tutor notes

English, for `TUTOR_NOTES['3s-limites-ex3']` at registration (`hybridOnly: true`).

- **lm3Q1a** (lim x→3 of (x² − 2x − 3)/(x² − 9)): 3 makes both parts 0, so (x − 3) is a factor of both; factorise, simplify to (x + 1)/(x + 3), then replace. Picture: `FunctionPlot` of a model with a hole, e.g. (x² − 25)/(x² − 5x) on [2, 8] with a `vline` at the point and an `hline` at the limit; name it g. Common slip: x² − 2x − 3 = (x − 3)(x − 1).
- **lm3Q1b** (lim x→−2 of (x³ + 8)/(x + 2)): sum of cubes a³ + b³ = (a + b)(a² − ab + b²); the fraction becomes a polynomial, replace x by −2 with care for signs. Picture: `FunctionPlot` of a model polynomial with an empty point (vline + hline markers). Slip: the middle sign kept (x² + 2x + 4).
- **lm3Q1c** (lim x→5 of (√(x + 4) − 3)/(x − 5)): the root is on top, so multiply by the quantité conjuguée √(x + 4) + 3; the numerator becomes x − 5 and simplifies. Picture: `FunctionPlot` of a model such as 1/(√(x + 9) + 4) near its point with markers. Slip: multiplying by √(x + 4) − 3.
- **lm3Q1dr / lm3Q1dl** (one-sided limits at 1 of (x² + x − 2)/|x − 1|): right of 1, |x − 1| = x − 1; left, |x − 1| = −(x − 1); factor x² + x − 2 = (x − 1)(x + 2) and simplify. Picture: `FunctionPlot` of a model with |x| such as (x² + 5|x|)/x (two half-lines, `hline` markers at ±5). Slip: the sides swapped.
- **lm3Q1dc** (does the limit at 1 exist?): the two one-sided limits differ (3 and −3), so no limit; the curve jumps at 1, it is not one empty point and not an asymptote. Picture: `FunctionPlot` of the question's own fraction with `hline` markers at 3 and −3 (shown after the picks), or the model (x² + 5|x|)/x. Slips: «opposite numbers are equal», «one side is enough», «not defined so no limit».
- **lm3Q2** (a for g continuous at −2): near −2, g(x) is the fraction of 1.b, so lim g = 12 (reuse 1.b); continuity at −2 means lim(x→−2) g(x) = g(−2) = a; so a = 12. Picture: `FunctionPlot` of a model k(x) = (x² − 16)/(x − 4), k(4) = b, with `vline` 4 and `hline` 8: the point (4 ; b) must sit on the line to close the hole. Slips: a = 0 (0/0), «defined means continuous», replacing x by 2 instead of −2.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
