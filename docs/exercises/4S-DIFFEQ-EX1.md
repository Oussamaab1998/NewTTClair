# 4s-diffeq-ex1

- Chapter: `4s-m.equations-differentielles` (Équations différentielles, year 4s, mathematiques)
- Also for: `4s-se.equations-differentielles` (D128 sharing: the exercise has no `section`; the coordinator links both chapters at registration)
- Subject: analysis
- Source: our own exercise, `4s-aa-ed-1` in `docs/exercises/4s/4s-analyse-a/EQUATIONS_DIFFERENTIELLES.md` (Exercice 1). Its check: `docs/exercises/4s/4s-analyse-a/check_equations_differentielles.py`.
- Batch: D3 (`docs/content/D_BATCH3.md`), round 1. Question-id prefix: `dq1`.
- Model in the app: `4s-primitives-ex1` (pack C pilot, same generator shape), `4s-ln-ex2` (limit without a forme indéterminée), `3s-derivee-ex4` (`fn_rewrite`).
- Stage: 3 done (`check:exercise -- 4s-diffeq-ex1 --stage 3 --fast` passes); waits for registration.

## Stage 0: the plan

### The exercise, as printed

1) On considère l'équation différentielle (E₁) : y′ + 3y = 2.
   a) Résoudre (E₁).
   b) Déterminer la solution f de (E₁) telle que f(0) = 1.
   c) Calculer lim f(x) quand x → +∞.
2) Répondre par vrai ou faux en justifiant.
   a) La fonction x ↦ cos 2x + sin 2x est la solution de l'équation y″ + 4y = 0 qui vérifie y(0) = 1 et y′(0) = 2.
   b) La fonction x ↦ cos 2x − sin 2x est la solution de l'équation y″ + 4y = 0 qui vérifie y(0) = 1 et y′(0) = 2.
   c) La fonction x ↦ 3 cos(x/2) est une solution de l'équation 4y″ + y = 0.
   d) Pour tout réel x, cos 2x + sin 2x = √2 cos(2x − π/4).

In the JSON: no `statement` (the paper starts with «1)»). Part 1's `intro` is «On considère l'équation différentielle (E₁) :» with the math line `y' + 3y = 2`. Part 2's `intro` is «Répondre par vrai ou faux en justifiant. En a), b) et c), les équations sont de la forme» with `y'' + \omega^{2} y = 0`. Neither line defines a function, so the board pins each question's own first math line (`pinnedMath`): the equation in 1a/1b, the limit in 1c, the candidate function `y(x) = …` in 2a to 2c, the identity in 2d. `x ↦` is written `y(x) =` because the renderer does not draw `\mapsto` (pr1 note).

### The questions: one app question per paper question (7, none «Bientôt»)

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1a | `dq11a` | `diffeq` (pack C) | form, general, conclude | form: (E₁) is y′ = −3y + 2, so a = −3, b = 2 (pick); the general solution y(x) = k e^{−3x} + 2/3 (line with x and k); the conclusion «les solutions sont les fonctions x ↦ k e^{−3x} + 2/3, k ∈ ℝ» (pick) | — |
| 1b | `dq11b` | `diffeq` + `initial`, `constantValues`, `target` | form, general, initial, solution, conclude | form: replace x by 0 in the general solution and solve for k (pick); the general solution again (line, from 1a); k = 1/3 (bare value line: «k =» printed, pr1 note); f(x) = (1/3)e^{−3x} + 2/3 (line); conclusion (pick) | dq11a |
| 1c | `dq11c` | `fn_limit_lines` at +∞ | rewrite, limit, interpret | no forme indéterminée: e^{−3x} → 0 (pick); lim f(x) = 2/3 (lim line); y = 2/3 horizontal asymptote at +∞ (pick; the paper does not ask it, as in `4s-ln-ex2` B1b) | dq11b |
| 2a | `dq12a` | `diffeq` `ask: "check"`, order 2, ω² = 4, `initial` with slope | substitute, value, slope, conclude | y″ + 4y down to 0 (line; y″ is in the hints); y(0) = 1 (bare value); y′(0) = 2 (bare value); «Vrai»: it solves, meets both conditions, and that solution is unique (pick) | — |
| 2b | `dq12b` | same, `claim: false` | substitute, value, slope, conclude | y″ + 4y = 0 (line); y(0) = 1; y′(0) = −2; «Faux»: y′(0) = −2 ≠ 2 (pick) | dq12a (same equation) |
| 2c | `dq12c` | `diffeq` `ask: "check"`, order 2, ω² = 1/4, no condition | form, substitute, conclude | form: compute y″ and replace in 4y″ + y (pick; the template gives two cards, a third pick on the unused key `form`, as su2 did); 4y″ + y down to 0 (line: −3cos(x/2) + 3cos(x/2) = 0 and y″ + y/4 are both credited, the ref is 0 for every x); «Vrai» (pick) | — |
| 2d | `dq12d` | `fn_rewrite` (given) | idea, rewrite, conclude | idea: expand cos(a − b) (pick); √2 cos(2x − π/4) = √2(cos 2x cos(π/4) + sin 2x sin(π/4)) = cos 2x + sin 2x (line, a chain from the left side; the target alone is a copy); «Vrai» (pick) | — |

**2c, the `extend` row.** Built with pack C's `tpl.diffeq` (`ask: "check"`, `omega2: "1/4"`), not with the old workaround (fn_derivative twice + fn_rewrite). 4y″ + y = 0 has the form y″ + ω²y = 0 with ω² = 1/4; the template's substitute node is y″ + (1/4)y, which is 0 for every x, so his line in the paper's form, 4y″ + y = −3cos(x/2) + 3cos(x/2) = 0, is credited too (probe below).

### The numbers (engine)

Every graph was built on 2026-12-11 with the templates' own checks (scratch probe `dq1/probe.ts` in the notes folder, cases `dq1/cases.json`, `c2.json`):

- 1a: `checkGeneral(k e^{−3x} + 2/3, y′ = −3y + 2)` passes (every solution). k e^{3x} + 2/3 and k e^{−3x} − 2/3 are refused (they become the known slips).
- 1b: `constantsFor` at x = 0, y = 1 gives k = 1/3 (matches the corrigé); f(x) = (1/3)e^{−3x} + 2/3 credited.
- 1c: `fn_limit_lines` confirms lim_{+∞} f = 2/3 (corrigé: 2/3).
- 2a: second derivative −4cos 2x − 4sin 2x checked by numbers; it solves y″ + 4y = 0; y(0) = 1, y′(0) = 2; claim true (template refuses `claim: false`).
- 2b: y′(0) = −2 (template), claim false (the corrigé says Faux for the same reason).
- 2c: y″ = −(3/4)cos(x/2), it solves y″ + y/4 = 0, claim true.
- 2d: `fn_rewrite` checks √2 cos(2x − π/4) = cos 2x + sin 2x at its samples, and both steps of the chain.
- `values` (shown with `\val{}`): `f0` = fnAt((1/3)e^{−3x} + 2/3, 0) = 1; `ya0` = fnAt(cos 2x + sin 2x, 0) = 1; `yb1` = fnAt(−2sin 2x − 2cos 2x, 0) = −2.

The corrigé has no typo here: every value agrees with the engine.

### Similar questions (each built by its template)

| Q | same structure | twist |
|---|---|---|
| 1a | y′ + 2y = 6 → k e^{−2x} + 3 | 2y′ − y = 4 → k e^{x/2} − 4 |
| 1b | y′ + 2y = 6, f(0) = 1 → k = −2 | y′ − y = 1, f(0) = 1 → k = 2 |
| 1c | lim_{+∞} (−2e^{−2x} + 3) = 3 | lim_{−∞} (2e^{x} − 1) = −1 |
| 2a | cos 3x − sin 3x, y″ + 9y = 0, y(0) = 1, y′(0) = −3: Vrai | 2cos x + sin x, y″ + y = 0, y(0) = 2, y′(0) = 1: Vrai |
| 2b | cos 3x + sin 3x, y″ + 9y = 0, y(0) = 1, y′(0) = −3: Faux (y′(0) = 3) | cos 2x + sin x, y″ + 4y = 0: Faux (y″ + 4y = 3 sin x) |
| 2c | 5 sin(x/3), 9y″ + y = 0: Vrai | 2 sin 3x, y″ + 4y = 0: Faux (y″ + 4y = −10 sin 3x) |
| 2d | √2 sin(x + π/4) = sin x + cos x | 2cos(x − π/3) = cos x + √3 sin x |

### Clear for a medium student (D113)

| Q | The fact that decides | The picture | The hard step split |
|---|---|---|---|
| 1a | y′ = ay + b has the solutions k e^{ax} − b/a | `FunctionPlot` of a model family member (own numbers) with its horizontal line y = −b/a | write (E₁) as y′ = ay + b first (pick), then the line |
| 1b | the condition picks one k | `FunctionPlot` of a model solution with a `point` marker at the condition | general solution, then k (a value), then f |
| 1c | e^{−3x} → 0 at +∞ | `FunctionPlot` of e^{−2x} (a model, not e^{−3x}) going to 0 | the terms (pick), then the limit line |
| 2a, 2b | a candidate is a solution when y″ + ω²y is 0 for every x; the conditions are two numbers | `FunctionPlot` of a model candidate with a `point` marker at 0 | substitute, then each condition, then the verdict |
| 2c | 4y″ + y = 0 is y″ + (1/4)y = 0 | `FunctionPlot` of the model cos(x/3) | the form (pick), then the line |
| 2d | cos(a − b) = cos a cos b + sin a sin b, cos(π/4) = sin(π/4) = √2/2 | `FunctionPlot` of two equal model curves (√2 sin(x + π/4) and sin x + cos x) | expand first, then simplify |

### What is new for the app

Nothing. Pieces used: `tpl.diffeq` (pack C), `tpl.fn_limit_lines`, `tpl.fn_rewrite`, `FunctionPlot`. Skills: `chain-rule-exp` (1a, 1b), `exp-limits` (1c), `derivative-meaning` (2a to 2c), `distributivity` (2d): `skillMap.json` has no differential-equation or trigonometry skill.

### The «J'écris seul» sheet

No placement step: every step is a line or a pick, so the sheet shows its keypad as usual.

### Owner's answer

Parallel batch: nothing new, defaults used (the owner said yes to batch D3 on 2026-12-11).

## Tutor notes

For `TUTOR_NOTES['4s-diffeq-ex1']` at stage 4 (English, for the model, `hybridOnly: true`). Every picture is drawn with a model of its own numbers, never the question's.

- **dq11a (Résoudre y′ + 3y = 2).** The decisive move is writing (E₁) as y′ = ay + b: moving 3y across flips its sign, so a = −3 (the common slip is a = 3, `mut.dq1_sign_a`). Then y(x) = k e^{ax} − b/a; −b/a is the constant solution (slips: +b/a `mut.dq1_sign_ba`, b alone `mut.dq1_b_not_ba`). k stays free: no condition. Picture: `FunctionPlot` of a model member such as w(x) = 7e^{−x} + 5 (solution of w′ = −w + 5) with an `asymptote` marker at the constant solution, to show every solution settling on y = −b/a.
- **dq11b (f(0) = 1).** Write the general solution, replace x by 0 (e⁰ = 1), solve k + 2/3 = 1, so k = 1/3; then f(x) = (1/3)e^{−3x} + 2/3. Students swap point and value (`dq1_condition_swapped`), put the condition in the equation (`dq1_condition_on_equation`), add instead of subtract (`mut.dq1_k_sum`) or keep k = 1 (`mut.dq1_k_one`). The k line takes the bare value only («k =» is printed). Picture: `FunctionPlot` of a model solution with a `point` marker at x = 0 showing its value: the condition picks the one curve through that point.
- **dq11c (lim f at +∞).** No forme indéterminée: −3x → −∞ so e^{−3x} → 0, and the limit is 2/3. Slips: +∞ (exponent sign ignored, `mut.dq1_exp_inf`), 1 (the value at 0, `mut.dq1_lim_f0`). The interpret card: y = 2/3 is a horizontal asymptote at +∞, the curve stays above it. Picture: `FunctionPlot` of g(x) = 6e^{−x/2} + 5 with an `asymptote` marker at 5.
- **dq12a (cos 2x + sin 2x, y″ + 4y = 0, y(0) = 1, y′(0) = 2: Vrai).** Three computations: y″ + 4y = 0 for every x (y″ = −4cos 2x − 4sin 2x; the slip is losing the minus, `mut.dq1_second_sign`), y(0) = 1, y′(0) = 2 (cos 0 = 1, sin 0 = 0). «Vrai» needs all three plus the uniqueness of the solution with y(0), y′(0) given. Picture: `FunctionPlot` of w(x) = cos 4x + sin 4x with a `point` marker at 0 (its value and its rising slope).
- **dq12b (cos 2x − sin 2x: Faux).** Same equation and conditions: y″ + 4y = 0 and y(0) = 1 hold, but y′(0) = −2 ≠ 2, so «Faux»; one failed condition is enough (`dq1_conditions_forgotten` when he answers «vrai» from the equation alone). Picture: `FunctionPlot` of v(x) = cos 4x − sin 4x with a `point` marker at 0: it descends there, the slope is negative.
- **dq12c (3cos(x/2), 4y″ + y = 0: Vrai).** No condition: only the equation, for every x (`dq1_one_point` if he checks x = 0 only). The factor 1/2 comes out at each derivative: y″ = −(3/4)cos(x/2) (`mut.dq1_chain_half` if it comes out once); then 4y″ + y = −3cos(x/2) + 3cos(x/2) = 0. The 4 in front does not break the form: divide by 4 to get y″ + (1/4)y = 0 (`dq1_coefficient_four`). Picture: `FunctionPlot` of u(x) = 2cos(x/4), a solution of 16u″ + u = 0.
- **dq12d (cos 2x + sin 2x = √2 cos(2x − π/4): Vrai).** Start from the side with cos of a difference, expand cos(a − b) = cos a cos b + sin a sin b (a plus in the middle, `mut.dq1_cos_diff_sign`; never cos a − cos b, `dq1_cos_linear`), cos(π/4) = sin(π/4) = √2/2, and √2 · √2/2 = 1 (`mut.dq1_lost_root`). An identity is proved by the calculation for every x, not by trying one x. His line is one chain from √2 cos(2x − π/4) to cos 2x + sin 2x (the target alone is a copy). Picture: `FunctionPlot` of h(x) = cos(x − π/6) with a `point` marker at π/6 (its maximum), the same curve as (√3/2)cos x + (1/2)sin x.

## Decisions

- 2026-12-11 (builder): built as planned; no deviation from the stage 0 table. Part 2's intro math is written `y'' + ω^{2} y = 0` with the Unicode ω: the renderer does not draw `\omega`.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
