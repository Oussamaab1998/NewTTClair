# bac2025p-ex4

- Chapter: `4s-m.fonction-logarithme` (Fonction logarithme népérien, year 4s, mathematiques)
- Subject: analysis
- Source: Examen du baccalauréat, session principale 2025, Mathématiques, Exercice 4 (6 points). Wording from `docs/bac/maths/2025-principale.md` (never the scan).
- Model in the app: `bac2022c-ex4` (a part A, later parts «Bientôt»), `4s-m-ln-ex1` (ln limits, derivative, table, sketch)
- Wave 1 of the bac Maths plan (`docs/bac/maths/WAVE1_BATCH.md`), question-id prefix `b25p4`.
- Stage: 1 to 4 pass (`check:exercise`, full, 2026-12-04: Ready); play test and TUTOR_NOTES written; waits for the coordinator (npm run check, simulator).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur [0, e[ par f(x) = ln x / (1 − ln x) si 0 < x < e, et f(0) = −1.

**I)** On désigne par ζ la courbe représentative de f dans un repère orthonormé (O, i⃗, j⃗).
1. Calculer lim f(x) quand x → e⁻ et interpréter graphiquement le résultat.
2. a) Montrer que f est continue à droite en 0. b) Montrer que lim (f(x) + 1)/x = +∞ quand x → 0⁺ et interpréter graphiquement le résultat.
3. a) Montrer que pour tout x ∈ ]0, e[, f′(x) = 1 / (x(1 − ln x)²). b) Dresser le tableau de variation de f.
4. Soit I le point de ζ d'abscisse 1/e. On donne le tableau de variation de f′. a) Justifier que I est un point d'inflexion de ζ. b) Montrer qu'une équation de la tangente T à ζ au point I est y = (e/4)x − 3/4. c) Étudier la position relative de ζ et T.
5. a) Construire le point I. b) Tracer la courbe ζ (préciser le point d'intersection de ζ et l'axe des abscisses).

**II)** U₀ = √e − 1 and Uₙ = ∫₁^√e (f(x))ⁿ dx: monotony, integration by parts, a recurrence, the limit (wave 2: integral and sequence lines).

In the JSON: no `statement` (the paper starts with the function inside part I's intro); part I's `intro` holds the function as a `math` line (pinned on the board); each question its `wording`.

### What is built, what is «Bientôt»

| Paper | Id | Status | Template | Why |
|---|---|---|---|---|
| I.1 | `b25p4I1` | built | `fn_limit_lines` at `e`, side left, value +∞; rewrite card = pick «pas de forme indéterminée»; interpret pick (asymptote x = e) | see N1 |
| I.2a | `b25p4I2a` | built | `fn_rewrite` (idea pick, rewrite line f(x) = 1/(1/ln x − 1) on ]0, 1[, conclude pick) | the engine cannot confirm lim ln x/(1 − ln x) at 0⁺ (slow ∞/∞), so the limit is not a lim line (NEW_EXERCISE: «make it a pick») |
| I.2b | `b25p4I2b` | built | `fn_limit_lines` body (f(x)+1)/x at 0⁺, value +∞, given, goal 1/(x − x ln x); interpret pick (demi-tangente verticale) | |
| I.3a | `b25p4I3a` | built | `fn_derivative` target 1/(x(1 − ln x)²), inner 1/x of ln x | |
| I.3b | `b25p4I3b` | built | `fn_variation` with no top (picks: sign, ends, table) | |
| I.4 a, b, c | `b25p4I4` | «Bientôt» | — | N2, N3 |
| I.5a | `b25p4I5a` | «Bientôt» | — | constructing I needs I.4 |
| I.5b | `b25p4I5b` | built | `fn_sketch` (picks: asymptote and demi-tangente, the x-axis point, the curve) | |
| II.1, II.2 | `b25p4II1`, `b25p4II2` | «Bientôt» | — | wave 2 (integral and sequence lines) |

Uses: I.3b uses I.1, I.2a, I.3a. I.5b uses I.1, I.2b, I.3b.

### The numbers (engine)

- I.1: `limitOf(ln(x)/(1-ln(x)), e⁻)` → +∞ (rules). Built with `fn_limit_lines` (OK).
- I.2a: `limitOf(ln(x)/(1-ln(x)), 0⁺)` → unknown (∞/∞, slow). `limitOf(1/(1/ln(x)-1), 0⁺)` → −1 by rules; `fn_rewrite` checks 1/(1/ln x − 1) = f on ]0, e[ minus 1 (OK). f(0) = −1 is given.
- I.2b: `limitOf((f(x)+1)/x, 0⁺)` → +∞; goal 1/(x − x ln x) has no forme indéterminée (x ln x → 0 by rules). The goal 1/(x(1 − ln x)) is refused by the engine (0 × ∞ inside), so the help leads to x − x ln x.
- I.3a: `fn_derivative` confirms f′ = 1/(x(1 − ln x)²) (OK).
- I.3b: f′ > 0 on ]0, e[; ends −1 (f(0), I.2a) and +∞ (I.1). No extremum.
- I.5b: f(x) = 0 ⇔ ln x = 0 ⇔ x = 1: value `f1` = `fnAt(f, 1)` = 0.
- Not built, computed in Python for the record: f(1/e) = −1/2, f′(1/e) = e/4 ≈ 0,6796, T: y = (e/4)x − 3/4 cuts the x-axis at 3/e ≈ 1,1036. The official table «non vérifié» values (I.1 +∞, I.3b −1 to +∞, I.5b point (1, 0)) agree with the engine. No correction error found in part I.

### New for the app (each needs the owner's yes; defaults in bold)

- **N1. The limit point «e» on the board.** `fn_limit_lines` takes `at: "e"` (a constant), but the board prints the point as «2,718281828459045» (`pointNameOf` in `src/method/templatesLimit.ts` names only points written with π). Change: name any constant point by its text (e, 1/e), one line in shared code. **Default: the coordinator makes that one-line change; I.1 is built with `at: "e"` and waits for it. Without it, I.1 goes «Bientôt».**
- **N2. A tangent at an irrational point** (I.4b, at 1/e, slope e/4): `fn_tangent` refuses «f′ at 0,3678… is not a rational the engine can confirm». **Default: I.4b «Bientôt» until `fn_tangent` takes exact constants.**
- **N3. Convexity and inflection** (I.4a: f″ changes sign at 1/e read on the given table of f′; I.4c: position of ζ and T from the concavity): no template. **Default: I.4a and I.4c «Bientôt» (a later «convexité» line).**

Nothing else is new: the rest uses existing templates and components (`FunctionPlot`, `TangentSlope`, `LimitExplorer`).

### Steps, cards, pictures (D113)

- **I.1** Fact: 1 − ln x → 0⁺ while ln x → 1, so 1/0⁺. Cards: «pas de forme indéterminée» (pick), the value (lim line, a term | limite table in help), the meaning (pick: vertical asymptote x = e). Picture: a model g(x) = 1/(2 − x) near 2⁻ (asymptote x = 2), never f near e.
- **I.2a** Fact: continuity at 0 to the right means lim at 0⁺ = f(0); ∞/∞ by ln x, so divide by ln x. Cards: the idea (pick: lim f = f(0)), the rewrite (line f(x) = 1/(1/ln x − 1)), the conclusion (pick: 1/ln x → 0, lim = −1 = f(0)). Picture: the curve of 1/ln x near 0⁺ (goes to 0), model letter g.
- **I.2b** Fact: f(x) + 1 = 1/(1 − ln x), then 0 × ∞ in x(1 − ln x): expand to x − x ln x, x ln x → 0. Cards: rewrite (lim lines), limit (value), meaning (pick: demi-tangente verticale at the point (0, −1)). Picture: x ln x near 0⁺ (model h), and a model curve with a vertical half-tangent (√x).
- **I.3a** Quotient rule, u = ln x, v = 1 − ln x. Cards: the rule (pick), u′ (line), f′ down to the printed form (line). Picture: `TangentSlope` on a model g = ln x.
- **I.3b** Cards: sign of f′ (pick: x > 0 and a square), the ends (pick: −1 at 0 from I.2a, +∞ at e⁻ from I.1), the table (pick). Picture: a model increasing curve.
- **I.5b** Cards: asymptote and half-tangent (pick), the x-axis point (pick: x = 1, since ln 1 = 0), the curve (pick). Extra: the curve of f on ]0, e[ after the last card (the exercise's own curve is fine here: every fact is found).

Similar questions: one same-structure and one twist per line question (limits and derivative: other ln quotients such as 2 ln x/(1 − ln x), ln x/(2 − ln x)).

### Owner's answer

parallel batch: nothing new, defaults used for N2 and N3 («Bientôt»). N1 done by the coordinator on 2026-12-04 (`pointNameOf` names e points; the board reads «lim_{x→e⁻} f(x)»).

## Tutor notes (stage 4, for `TUTOR_NOTES['bac2025p-ex4']`, hybridOnly)

- **b25p4I1** (lim at e⁻, then interpret): the deciding fact is ln x → 1 and 1 − ln x → 0⁺ before e (ln x < 1 there), so 1/0⁺ = +∞, no forme indéterminée. Picture: `FunctionPlot` of a model g(x) = 3/(2 − x) with a `vline` at x = 2 (the pole, never f near e), and `FunctionPlot` of ln x with an `hline` at y = 1 to show ln x < 1 before e. Interpretation: vertical asymptote x = e (not horizontal, not «at +∞»).
- **b25p4I2a** (continuity at 0⁺): continuity = lim at 0⁺ equals f(0) = −1 (given), not «f(0) exists». ∞/∞ (ln x over 1 − ln x): divide numerator and denominator by ln x (x in ]0, 1[) to get 1/(1/ln x − 1), then 1/ln x → 0 (slowly: numbers do not show it, the rule does). Picture: `FunctionPlot` of ln x near 0 (both terms grow) and of h(x) = 1/ln x near 0⁺ with `hline` y = 0. Common slip: 1/(1 − 1/ln x) (`mut.b25p4_split_order`).
- **b25p4I2b** (rate at 0⁺, then interpret): f(x) + 1 = 1/(1 − ln x), so (f(x) + 1)/x = 1/(x − x ln x); the 0 × ∞ in x(1 − ln x) is removed by expanding; x ln x → 0 (course limit). Picture: `FunctionPlot` of h(x) = x ln x near 0⁺ with `hline` y = 0, and the model g(x) = √x for a vertical half-tangent. Interpretation: f not dérivable à droite en 0, demi-tangente verticale at (0 ; −1), not an asymptote (f itself has a value at 0).
- **b25p4I3a** (f′ given): quotient rule, u = ln x, v = 1 − ln x, v′ = −1/x; numerator (1/x)(1 − ln x) + (ln x)/x = 1/x, ln x cancels. Picture: `TangentSlope` on a model g = ln x (slope 1/x) or g = ln x/(3 + ln x). Slips: plus sign in the rule (`mut.quotient_sign`), denominator not squared (`mut.den_not_squared`).
- **b25p4I3b** (table): f′ > 0 on ]0, e[ (x > 0, a square), ends f(0) = −1 (closed, continuous) and +∞ at e⁻ (question 1); strictly increasing, no extremum. Picture: `FunctionPlot` of a model derivative 1/(x(x + 1)²) with `colorBySign`, and a model g(x) = 1/(2 − x) + 2 with a point at 0 and a `vline` at 2 for the closed and open ends.
- **b25p4I5b** (sketch): asymptote x = e, half-tangent vertical at (0 ; −1), ζ cuts the x-axis where ln x = 0, at (1 ; 0) (engine value `f1`), increasing everywhere. Picture: `FunctionPlot` of a model g(x) = √x/(2 − x) (vertical start, vertical asymptote at 2) and of g(x) = ln x − 2 for «f(x) = 0 ⇔ numerator = 0». The board's extra after the last card plots f itself (every fact is found by then).

## Decisions

## Open questions

- I.2a with `fn_rewrite`: its rewrite line is marked as a printed goal (a line that only writes 1/(1/ln x − 1) is a copy and needs the step before), and the board gives piece chips of that form. A real «limit at 0⁺ of a ln quotient» line needs the engine to confirm the slow ∞/∞ (new).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
