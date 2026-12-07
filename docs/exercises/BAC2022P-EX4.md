# bac2022p-ex4

- Chapter: `4s-m.fonction-logarithme` (Fonction logarithme népérien, year 4s, mathematiques)
- Subject: analysis
- Source: Examen du baccalauréat, session principale 2022, section Mathématiques, Exercice 4 (6,5 points). Wording from `docs/bac/maths/2022-principale.md` (never the scan).
- Model in the app: `bac2022c-ex4` (a part A, later parts «Bientôt»), `4s-m-ln-ex1` (ln limits, derivative, table, sketch), `bac2024c-ex4` 2c (unique solution of f(x) = x by g = f − x and a proof chain).
- Wave 1 of the bac Maths plan (`docs/bac/maths/WAVE1_BATCH.md`), question-id prefix `b22p4`.
- Generators (outside the repo): `side-session-notes/<coordinator>/b22p4/` (`gen_ex.py`, `gen_trips.py`, `gen_help.py`; edit the .py, never the JSON).
- Stage: see «Stage log» at the end.

## Stage 0: the plan

### The exercise, as printed

**Partie A.** Soit f la fonction définie sur ]1, +∞[ par f(x) = 1/ln x. On note (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).
1. Calculer lim f(x) quand x → +∞ et lim f(x) quand x → 1⁺. Interpréter graphiquement.
2. a) Montrer que pour tout x > 1, f′(x) = −1/(x ln²x). b) Dresser le tableau de variation de f. c) Tracer (C).
3. Montrer que l'équation f(x) = x possède sur ]1, +∞[ une unique solution α et que α < e.

**Partie B** (F(x) = ∫_α^x (f(t))ⁿ dt, H(x) = ∫_{ln α}^{ln x} eᵗ/tⁿ dt, Uₙ = ∫_α^e (f(t))ⁿ dt, Sₙ = Σ (k − 2)Uₖ): on the paper with its full wording, status «Bientôt» (wave 2: integral and sequence lines).

In the JSON: no `statement` (the paper starts with the function inside Partie A's intro); Partie A's `intro` holds f as a `math` line (pinned on the board); each question its `wording`.

### What is built

| Paper | Id | Template | Steps (cards) | Uses |
|---|---|---|---|---|
| 1 (lim +∞) | `b22p4A1a` | `fn_limit_lines` at +∞, value 0 | terms (pick: ln x → +∞, no forme indéterminée), limit (line), meaning (pick: asymptote y = 0 at +∞) | — |
| 1 (lim 1⁺) | `b22p4A1b` | `fn_limit_lines` at 1, right, value +∞ | terms (pick: ln x → 0⁺), limit (line), meaning (pick: asymptote x = 1) | — |
| 2.a | `b22p4A2a` | `fn_derivative` target −1/(x ln²x), inner 1/x of ln x | rule (pick: (1/v)′ = −v′/v²), v′ (line), f′ (line) | — |
| 2.b | `b22p4A2b` | `fn_variation` (no top: picks) | sign of f′, ends (+∞ at 1⁺, 0 at +∞), table | 1, 2.a |
| 2.c | `b22p4A2c` | `fn_sketch` (picks) | the two asymptotes, position (f > 0: above the x-axis, point (e ; 1)), the curve | 1, 2.b |
| 3 | `b22p4A3` | `fn_variation` on g(x) = 1/ln x − x (no top: picks) + a proof chain (C1/D115) | sense of g (pick), ends of g (pick), the proof (continuity, strictly decreasing, bijection onto ℝ ∋ 0 ⇒ unique α; g(e) = 1 − e < 0 = g(α) ⇒ α < e) | 1, 2.b |

Partie A needs no integral or sequence line: everything is built. Partie B (B1, B2, B3) is «Bientôt».

### The numbers (engine)

Every graph above was built by the engine (`buildGraphFor`, probe 2026-12-04): lim_{+∞} 1/ln x = 0 (no forme indéterminée), lim_{1⁺} 1/ln x = +∞, f′ = −1/(x ln²x) confirmed (inner 1/x), fn_variation/fn_sketch of f and of g build. The similar questions also build (2/ln x and 1 + 1/ln x at +∞; 2/ln x at 1⁺ and 1/ln x at 1⁻; derivatives of 2/ln x and 1/(1 + ln x)).

Computed in Python for the record (never shown as a fact on the board): α ≈ 1,7632 (α ln α = 1), g(e) = 1 − e ≈ −1,718, f(e) = 1.

Errors of the official correction (the app does not repeat them):
- A1: «la droite x = 0 est une asymptote»: wrong, it is x = 1 (limit at 1⁺). A wrong card in A1b names x = 0 with that slip.
- A2b: the table starts at x = 0; it must start at 1 (domain ]1, +∞[), with a double bar at 1. A wrong card in A2b shows the table from 0.
- The correction calls the curve (ζ); the paper says (C). The app says (C).

### The fact that decides, the picture, the split (D113)

- A1a: ln x → +∞, so 1/ln x → 0 (1 over a huge number). Picture: the ln curve going up (model g), and a model 2/x → 0 with its asymptote y = 0 drawn on another model.
- A1b: ln 1 = 0 and ln x > 0 for x > 1, so 1/0⁺ = +∞. Picture: ln near 1 (model g, point at 1), a model 3/(x − 2) near 2⁺ (asymptote x = 2, never x = 1).
- A2a: f = 1/v with v = ln x; (1/v)′ = −v′/v². Picture: `TangentSlope` on a model 1/x² or 2/ln-free model (h(x) = 1/(x + 1)), never f.
- A2b: x > 0 and ln²x > 0 on ]1, +∞[, so f′ < 0; ends from A1. Picture: a negative model derivative −2/(x + 1)² (colorBySign) and a decreasing model 1 + 2/(x − 2) between its asymptotes.
- A2c: two asymptotes, f > 0, f(e) = 1. Picture: a model 2/(x − 2) (asymptotes x = 2 and y = 0). The curve of f itself only after the last card (every fact found).
- A3: g = f − x is strictly decreasing (f decreasing and −x decreasing), from +∞ to −∞: one zero only. α < e because g(e) = 1 − e < 0 = g(α). Picture: a model k(x) = 2/(x − 2) − x (decreasing, crosses 0 once) with the sign coloured.

### New for the app

None. Parallel batch: nothing new, defaults used.

### Owner's answer

parallel batch: nothing new, defaults used.

## Decisions

- A1 is two board questions with the same paper label «1» (as `bac2026c-ex4` 1.a), one per limit, each with its own interpretation.
- A3 is built like `bac2024c-ex4` 2c: g(x) = f(x) − x, picks for its sense and its ends, then the proof chain. The value g(e) = 1 − e is irrational, so it is a pick claim of the proof (a `top` line needs a rational value); the engine checks no line in A3. No similar questions on the two picks-only questions (A2b, A2c, A3), as in `bac2025p-ex4` I.3b and I.5b.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Tutor notes (stage 4, for `TUTOR_NOTES['bac2022p-ex4']`, hybridOnly)

- **b22p4A1a** (lim at +∞, then interpret): the deciding fact is ln x → +∞ while the numerator stays 1, so 1/ln x → 0; no forme indéterminée (1/∞). Slips: copying the ∞ of ln x (`mut.b22p4_ln_inf_kept`), calling 1/∞ indeterminate, a vertical asymptote. Picture: `FunctionPlot` of ln x (name g) going past a horizontal line y = 3, and a model g(x) = 2 + 3/x with an `asymptote` marker at y = 2 (never f, never y = 0). Interpretation: y = 0 (the x-axis) is a horizontal asymptote at +∞.
- **b22p4A1b** (lim at 1⁺, then interpret): ln 1 = 0 and ln x > 0 for x > 1, so 1/0⁺ = +∞. Slips: 0⁻ (sign), 0/0, and the asymptote x = 0 (the official correction's own slip, `b22p4_asymptote_x0`): the vertical asymptote is x = 1. Picture: `FunctionPlot` of ln x near 1 with a point at 1 and `hline` y = 0; a model g(x) = 3/(x − 2) with a `vline` at x = 2.
- **b22p4A2a** (f′ = −1/(x ln²x)): f = 1/v with v = ln x, (1/v)′ = −v′/v², v′ = 1/x, then the 1/x goes to the denominator. Slips: the minus forgotten (`mut.b22p4_inverse_sign`), v′ forgotten (−1/ln²x, `mut.b22p4_inner_forgotten`), 1/v′ (gives x), denominator not squared. Picture: `TangentSlope` on a model h(x) = 1/(x + 1) or 1/(2 + ln x) (negative slope), and `TangentSlope` on ln x at 3 and 5 (slope 1/x). Never plot f.
- **b22p4A2b** (variation table): x > 0 and ln²x > 0, the minus in front makes f′ < 0; ends +∞ at 1⁺ and 0 at +∞ (from 1); f strictly decreasing on ]1, +∞[, double bar at 1. Slips: f′ > 0 (minus forgotten), f(1) = 0 written as a value (f is not defined at 1), the table starting at 0 (the official correction's slip, `b22p4_table_from_zero`). Picture: `FunctionPlot` of a negative model derivative −2/(x + 1)² (colorBySign) and a decreasing model 1 + 2/(x − 2) between its asymptotes x = 2 and y = 1.
- **b22p4A2c** (sketch of (C)): asymptotes x = 1 and y = 0; f > 0 so (C) stays above the x-axis and never cuts it; f(e) = 1/ln e = 1 gives A(e ; 1); (C) comes down from +∞ along x = 1, through A, towards the x-axis. Slips: asymptote x = 0, one asymptote only, a cut of the x-axis at (e ; 0) (ln e = 1, not 0). Picture: the model 1 + 2/(x − 2) with a point at 4; after the last card the board shows f itself (`FunctionPlot`, point A at e, asymptote y = 0).
- **b22p4A3** (unique α with f(α) = α, and α < e): g(x) = f(x) − x; g is continuous and strictly decreasing as a sum of two decreasing functions (f by 2.b, and −x), g → +∞ at 1⁺ and −∞ at +∞ (0 − ∞ is not indeterminate), so g is a bijection of ]1, +∞[ onto ℝ and 0 has one antecedent α. Then g(e) = 1 − e < 0 = g(α) and g decreasing give α < e (α ≈ 1,763, never shown as a fact). Slips: the TVI alone for uniqueness (`proof.tvi_for_unique`), g increasing (`b22p4_sum_monotone`), the order reversed (`b22p4_alpha_side`: g(e) < 0 read as α > e). Picture: `FunctionPlot` of h(x) = 3/x − x and k(x) = 2/(x − 2) − x (colorBySign, `hline` y = 0, a point at 4 below the axis).

## Stage log

- 2026-12-04: stages 1 to 3 pass (`npm run -s check:exercise -- bac2022p-ex4 --stage 3 --fast`), French twins 610/610 (exercise), 366/366 (help). Own help test `src/content/help/bac2022p-ex4.test.ts` 3/3. 6 board questions, 18 help steps with kinds, 54 prepared questions, 11 own misconceptions. Partie B «Bientôt». Waits for the coordinator (register, play test, TUTOR_NOTES, full check, simulator).
- 2026-12-04, stage 4: registered by the coordinator. Play test `src/hybrid/conductor/bac2022p-ex4.play.test.ts` 11/11; `TUTOR_NOTES['bac2022p-ex4']` written (6 questions); `npm run -s check:exercise -- bac2022p-ex4` (full) says Ready, no ✗, no ⚠. Simulator rules applied: pick cards rebalanced so the true card is never the longest; the French twins of hints 1 and 2 hold no digit; Partie B's long formulas (B1 F and H, B2b the two bounds) are split into two lines; the A3 read step no longer names «unique» in its why; the α-side error's why holds no digit. Not done: `npm run check` (full), the simulator (stage 5).
