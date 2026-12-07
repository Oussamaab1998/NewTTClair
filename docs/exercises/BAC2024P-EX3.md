# bac2024p-ex3

- Chapter: `4s-m.fonction-logarithme` (Fonction logarithme népérien, year 4s, mathematiques)
- Subject: analysis
- Source: Examen du baccalauréat, session principale 2024, Mathématiques, Exercice 3 (7 points). Wording from `docs/bac/maths/2024-principale.md`.
- Model in the app: `bac2022c-ex4` (part A built, B and C «Bientôt»), `4s-m-ln-ex1` (ln1B3: the proof chain for «unique α»), `bac2025p-ex4` (same generator shape).
- Question-id prefix: `b24p3`.
- Stage: 4 passed (registered by the coordinator; play test 12/12; full check «Ready», 2026-12-04). Next: stage 5 (npm run check, simulator).
- Generator: `side-session-notes/.../b24p3-gen/` (gen_ex.py, gen_trips.py, gen_help.py; run from the repo root). They rewrite the four JSON files: edit the .py, never the JSON.

## Stage 0: the plan

### The exercise, as printed

**A/** Soit f la fonction définie sur ]−1, +∞[ par f(x) = x − (x − 1) ln(x + 1). On désigne par (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

1. a) Montrer que lim f(x) = −∞ quand x → +∞ et déterminer lim f(x)/x quand x → +∞. Interpréter graphiquement.
   b) Montrer que la droite d'équation x = −1 est une asymptote à (C).
2. Montrer que pour tout x ∈ ]−1, +∞[, f′(x) = 2/(x + 1) − ln(x + 1).
3. On donne le tableau de variation de f′ (f′ décroît de +∞ en −1⁺ à −∞ en +∞).
   a) Montrer que l'équation f′(x) = 0 admet dans ]−1, +∞[ une unique solution α telle que 1,3 < α < 1,4.
   b) En déduire le signe de f′(x).
   c) Dresser le tableau de variation de f. (On précisera f(0) et f(1).)
4. Tracer la courbe (C) (on prendra α = 1,35).
5. a) Montrer que pour tout x > −1, ∫₀ˣ (t − 1) ln(t + 1) dt = ½(x² − 2x − 3) ln(x + 1) + ¼(6x − x²).
   b) Calculer l'aire 𝒜 de la partie du plan limitée par (C) et les droites x = 0, x = 1 et y = 0.

**B/** aₙ = ∫₀¹ (f(x))ⁿ dx (n ≥ 2): 1.a, 1.b, 2.a to 2.d.

### What is built, what is «Bientôt»

| Paper | Board question | Built? |
|---|---|---|
| A 1.a (lim f) | `b24p3A1a1` | yes |
| A 1.a (lim f/x, interpréter) | `b24p3A1a2` | yes |
| A 1.b | `b24p3A1b` | yes |
| A 2 | `b24p3A2` | yes |
| A 3.a | `b24p3A3a` | yes |
| A 3.b | `b24p3A3b` | yes |
| A 3.c | `b24p3A3c` | yes |
| A 4 | `b24p3A4` | yes |
| A 5.a, 5.b | `b24p3A5` | «Bientôt»: an integral by parts and an area need integral lines (wave 2 of the bac plan) |
| B (all) | `b24p3B1`, `b24p3B2` | «Bientôt», as `bac2022c-ex4` parts B and C |

### The numbers (engine)

Probed with `probe.ts` (buildGraphFor) and Python:

- `fn_limit_lines` f at +∞ = −∞ (forme ∞ − ∞, goal x(1 − (1 − 1/x) ln(x + 1))): built, accepted.
- `fn_limit_lines` f(x)/x at +∞ = −∞ (goal 1 − (1 − 1/x) ln(x + 1)): built. Branche parabolique de direction (O, j⃗).
- `fn_limit_lines` f at −1⁺ = −∞ (no forme indéterminée: (x − 1) → −2, ln(x + 1) → −∞): built.
- `fn_derivative` target 2/(x + 1) − ln(x + 1), inner ((x − 1) ln(x + 1))′ = ln(x + 1) + (x − 1)/(x + 1): built (exclude −2, out of the domain).
- `fn_encadrement` g = 2/(x + 1) − ln(x + 1) on [1,3 ; 1,4], amplitude 1/10, printed «1,3<α<1,4»: built. Python: α ≈ 1,34575, f′(1,3) ≈ 0,0367 > 0, f′(1,4) ≈ −0,0421 < 0. (No `name`: a name must be one letter, f′ is not; the line reads the expression itself.)
- `fn_variation` with top f(1) = 1 (forms «1-0»): built. f(0) = 0 (`values.f0`), f(1) = 1 (`values.f1`). f(α) ≈ 1,0510 (Python; irrational, never a `\val`).
- f(x) = 0 for x = 0 and x ≈ 3,244 (Python; not asked by the paper, used only in the picture).
- Not built (5.b): 𝒜 = 2 ln 2 − 3/4 ≈ 0,636 u.a. (Python).

The official correction is not in the source note; the table's «non vérifié» values (−∞, −∞, −∞) are confirmed by the engine. No difference found.

### Each question's steps

- **A1a1** (Montrer, lim f at +∞): c_rewrite (line: f(x) = x(1 − (1 − 1/x) ln(x + 1)), after the forme ∞ − ∞ is named), c_limit (line), c_interpret (pick: «pas encore de conclusion: une limite infinie en +∞ demande f(x)/x»). Picture: `FunctionPlot` of a model, a term-by-term table in the skeleton.
- **A1a2** (lim f/x and interpretation): c_rewrite (line: f(x)/x = 1 − (1 − 1/x) ln(x + 1)), c_limit (line), c_interpret (pick: branche parabolique de direction (O, j⃗)). Extra: `FunctionPlot` of f on [−0,9 ; 8] after the pick.
- **A1b** (asymptote x = −1): c_rewrite (pick: the terms near −1⁺, no forme indéterminée), c_limit (line), c_interpret (pick: asymptote verticale x = −1).
- **A2** (Montrer f′): c_rule (pick: product rule), c_inner (line: ((x − 1) ln(x + 1))′), c_derive (line to the given f′).
- **A3a** (unique α): c_tvi (the proof chain, as ln1B3: continue, strictement décroissante (given table), bijection onto ℝ, signs, encadrement), c_signs (line: f′(1,3) > 0 > f′(1,4)), c_frame (line: 1,3 < α < 1,4).
- **A3b** (sign of f′): picks only on `fn_variation` keys: c_table («on lit le tableau donné»: f′ strictement décroissante), c_ends (f′(α) = 0), c_sign (f′ > 0 on ]−1, α[, < 0 on ]α, +∞[).
- **A3c** (table of f): c_sign (pick: from 3.b, f croissante then décroissante), c_top (line: f(1) = 1), c_ends (pick: the two −∞ limits and f(0) = 0), c_table (pick).
- **A4** (Tracer): c_asym (pick: x = −1 asymptote verticale, branche parabolique (O, j⃗)), c_points (pick: O(0 ; 0), (1 ; 1), maximum at α ≈ 1,35), c_curve (pick); extra `FunctionPlot` of f.

### Anything new for the app

None. parallel batch: nothing new, defaults used. (A3b uses the card keys of `fn_variation` for three picks; no new template.)

### Clear for a medium student

The function is pinned in the part's intro. Each limit is read term by term; the forme indéterminée is written as math ((+∞) − (+∞)). One hard thing per step (factorise, then read). Every pick card has a math line.

- The owner's answer: parallel batch: nothing new, defaults used (2026-12-04).

## Tutor notes (stage 4, for `TUTOR_NOTES['bac2024p-ex3']`, hybridOnly)

- **b24p3A1a1** (lim f at +∞, given): (+∞) − (+∞) is a forme indéterminée; factor x out: f(x) = x(1 − (1 − 1/x) ln(x + 1)), then the bracket → −∞ (1 − 1/x → 1, ln(x + 1) → +∞), so x × (−∞) = −∞. Picture: `FunctionPlot` of a model g(x) = 2x − x ln x (rises a little, then falls), never f. Interpretation card: an infinite limit at +∞ alone does not give the shape; f(x)/x is needed (next question). Slip: «(+∞) − (+∞) = 0» (`mut.fi_as_value`).
- **b24p3A1a2** (lim f(x)/x, then interpret): f(x)/x = 1 − (1 − 1/x) ln(x + 1) → −∞, so (C) has a branche parabolique de direction (O, j⃗) (the y-axis) at +∞, not an oblique asymptote. Picture: `FunctionPlot` of h(x) = x − x²/4 (a parabola, slope grows without bound). Slips: f(x)/x = 1 «because x/x» (`mut.b24p3_ratio_one`), the x-axis instead of the y-axis (`b24p3_parabolic_axis_swap`). The board's extra plots f itself after the last card.
- **b24p3A1b** (lim at −1⁺, asymptote): x + 1 → 0⁺ so ln(x + 1) → −∞; (x − 1) → −2, product → +∞, f = x − product → −∞. Not a forme indéterminée. Vertical asymptote x = −1. Picture: `FunctionPlot` of ln x near 0⁺ (hline y = 0) and of g(x) = 1 + (x − 2) ln x near 0⁺ (vertical asymptote). Slip: wrong sign of the infinity (`mut.inf_sign`).
- **b24p3A2** (f′ given): product rule on v(x) = (x − 1) ln(x + 1): v′ = ln(x + 1) + (x − 1)/(x + 1); f′ = 1 − v′, the minus applies to both terms; 1 − (x − 1)/(x + 1) = 2/(x + 1). Picture: `TangentSlope` on the model g(x) = x ln x at x = 2 (g′ = ln x + 1), `FunctionPlot` of h(x) = x − x ln x (h′ = −ln x). Slips: «derivative of each factor, multiplied» (`mut.b24p3_product_rule_apart`), minus kept only on the first term (`mut.b24p3_minus_bracket`).
- **b24p3A3a** (unique α, 1,3 < α < 1,4): f′ continuous and strictly decreasing (given table) from +∞ to −∞, so a bijection onto ℝ and a unique zero; at the calculator f′(1,3) ≈ 0,0367 > 0 and f′(1,4) ≈ −0,0421 < 0. The proof chain (step reasons an.continuite-usuelles, given:tableau, an.bijection, an.tvi / an.monotone-ordre) comes after the frame card. Picture: `FunctionPlot` of k(x) = 2 − x − ln x with hline y = 0 and points at 1,5 and 1,6 (k changes sign between them). Slip: TVI alone for uniqueness (`proof.tvi_for_unique`).
- **b24p3A3b** (sign of f′): read from the given table plus f′(α) = 0, no calculation: f′ > 0 on ]−1, α[, < 0 on ]α, +∞[. Picture: `FunctionPlot` of m(x) = 1 − x − ln x with `colorBySign` and a point at its zero x = 1. Slip: «decreasing so negative» (`b24p3_sign_without_alpha`).
- **b24p3A3c** (table of f, with f(0) and f(1)): f increases on ]−1, α], decreases on [α, +∞[; f(0) = 0, f(1) = 1 (the factor 1 − 1 kills the ln), both on the rising arrow since 1 < 1,3 < α; ends −∞ and −∞ from question 1; maximum f(α) ≈ 1,051. Picture: `FunctionPlot` of h(x) = 2x − x ln x with a point at its top e. Slips: arrow from f′'s own arrow (`sign_arrow_mismatch`), extremum without sign change (`extremum_without_sign_change`).
- **b24p3A4** (sketch, α = 1,35): asymptote x = −1, branche parabolique (O, j⃗), points (0, 0), (1, 1), top (α, f(α)); the curve cuts the x-axis again near x ≈ 3,24 (not asked). Picture: `FunctionPlot` of g(x) = 1 + (x − 2) ln x (vertical asymptote x = 0, point (1, 1)). Slip: a curve that misses the origin (`b24p3_curve_misses_point`). The board's extra plots f itself.
- A5 (integration by parts, area 2 ln 2 − 3/4 ≈ 0,636) and Partie B are «Bientôt»: no tutor note.

## Decisions

- 1.a is two board questions (`A1a1`, `A1a2`), both labelled «1.a», as `4s-m-ln-ex1` does with its 1.a.
- 3.b is its own board question with three picks (no line: the sign is read from the given table and α).
- The interpretation of 1.a sits on `A1a2` (it needs both limits); `A1a1` closes with a pick that says it is too early to interpret.

## Open questions

None.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Check

`npm run -s check:exercise -- bac2024p-ex3 --stage 3 --fast` (2026-12-04): stages 1, 2 and 3 all ✓; «Stages 1 to 3 are done. Next: stage 4».

Stage 4 (2026-12-04): `npm run -s check:exercise -- bac2024p-ex3` → «Ready». Play test `src/hybrid/conductor/bac2024p-ex3.play.test.ts`: 12 tests, all pass. Simulator findings applied: long paper formulas (A5.a, B2.a, B2.b) split in two display lines; pick choices evened so the right one is not the biggest; two read-step headers no longer name the word to find.
