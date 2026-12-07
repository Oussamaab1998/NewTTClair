# bac2025c-ex2

- Chapter: `4s-m.fonction-exponentielle` (Fonction exponentielle, year 4s, mathematiques)
- Subject: analysis
- Source: Examen du baccalauréat, Mathématiques, session de contrôle 2025, Exercice 2 (7 points). Wording from `docs/bac/maths/2025-controle.md` (never the scan).
- Model in the app: `4s-m-exp-ex1` (exp limits, derivative, table, eˣ ≥ x + 1, relation lines), `bac2022c-ex4` (a part built, the rest «Bientôt»), `4s-m-ln-ex1` (tangent, position by a ⇔ chain)
- Stage: 0 done (parallel batch: nothing new, defaults used)

## Stage 0: the plan

### The exercise, in French as printed

Soit f la fonction définie sur ]−1, +∞[ par f(x) = x eˣ / (1 + x). On désigne par ζ sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

**I)**
1. a) Calculer lim_{x→−1⁺} f(x). Interpréter graphiquement.
   b) Calculer lim_{x→+∞} f(x) et lim_{x→+∞} f(x)/x. Interpréter graphiquement.
2. a) Montrer que pour tout x ∈ ]−1, +∞[, f′(x) = (x² + x + 1)eˣ / (1 + x)².
   b) Dresser le tableau de variation de f.
3. a) Montrer qu'une équation de la tangente T à ζ au point d'abscisse 0 est y = x.
   b) Montrer que pour tout réel x, eˣ ≥ 1 + x.
   c) Etudier la position relative de ζ et T.
4. a) Montrer que f admet une fonction réciproque f⁻¹ définie sur un intervalle que l'on déterminera.
   b) Tracer la courbe ζ de f et la courbe ζ′ de f⁻¹.
5. Soit λ ∈ ]−1, 0[. A(λ) l'aire de la partie du plan limitée par ζ, T et les droites x = λ et x = 0.
   a) Vérifier que pour tout x ∈ ]−1, 0], f(x) ≤ (1/e)(1 − 1/(1 + x)).
   b) En déduire que A(λ) ≥ −½λ² + (1/e)λ − (1/e)ln(1 + λ).
   c) Déterminer lim_{λ→−1⁺} A(λ).

**II)** Pour tout entier naturel non nul n, on pose αₙ = f⁻¹(n). (1, 2a-c, 3a-d: limits of αₙ, αₙ/ln n, the integrals Iₙ.)

### What is built, what waits («Bientôt»)

The paper has no «Partie A»: part **I, questions 1 to 3** is the study of f and is built. The rest goes on the paper with its wording and status `soon`, as `bac2022c-ex4` does:

- **I.4** (a: f⁻¹ and its interval; b: draw ζ and ζ′): reciprocal function lines (wave 2). Note: I.4a could be done today with the proof chain (C1) and the reason `an.bijection`, but there is no template for a question that is a proof only; left for wave 2.
- **I.5** (a, b, c): the area A(λ) is an integral (wave 2). I.5a alone is an inequality the relation lines could check, but it only serves the integral, so it stays with 5.
- **II** (all): sequences αₙ = f⁻¹(n) and integrals Iₙ (wave 2).

### The app questions (prefix `b25c2`)

| App id | Paper | Template | What he writes / picks | Uses |
|---|---|---|---|---|
| `b25c2I1a` | I.1.a | `fn_limit_lines` at −1, right, value −∞ (no forme indéterminée: the term card is a pick) | pick: the terms (x eˣ → −e⁻¹, 1 + x → 0⁺); line: the limit; pick: asymptote x = −1 | — |
| `b25c2I1b1` | I.1.b | `fn_limit_lines` at +∞, value +∞, goals eˣ/(1 + 1/x) | line: the new writing (∞/∞ → divide by x); line: the limit | — |
| `b25c2I1b2` | I.1.b | `fn_limit_lines` body f(x)/x, value +∞, goals (eˣ/x)·1/(1 + 1/x), lemma eˣ/x | lines: f(x)/x rewritten, its limit; pick: branche parabolique de direction (O, j⃗) | I1b1 |
| `b25c2I2a` | I.2.a | `fn_derivative` target (x² + x + 1)eˣ/(1 + x)², inner (x + 1)eˣ = (x eˣ)′ | pick: the rule (quotient); line: (x eˣ)′; line: f′(x) | — |
| `b25c2I2b` | I.2.b | `fn_variation` (monotone, no top) | picks: sign of f′ (x² + x + 1 > 0, Δ = −3), the ends (−∞ at −1⁺, +∞ at +∞), the table | I2a, I1a, I1b1 |
| `b25c2I3a` | I.3.a | `fn_tangent` at 0, target x | lines: f′(0), f(0), the equation; pick: what it means | I2a |
| `b25c2I3b` | I.3.b | `fn_relation` eˣ ≥ 1 + x on ℝ, given, name g = eˣ − 1 − x | pick: g decreases then increases, minimum g(0); line: the inequality; pick: conclusion | — |
| `b25c2I3c` | I.3.c | `fn_equiv` start f(x) − x ≥ 0 on ]−1, +∞[, goal x ≥ 0 | pick: the sentence (position = sign of f(x) − x); chain of ⇔ lines; pick: the conclusion | I3a, I3b |

### Numbers (engine)

- f(0) = 0 (`fnAt`, `expr:x*e^x/(1+x)` at 0), f′(0) = 1 (the template checks slope and value forms against the engine).
- g(0) = 0 for g(x) = eˣ − 1 − x (`fnAt`).
- Every limit is judged by `fn_limit_lines`, which refuses a value the engine cannot confirm: −∞ at −1⁺ (x eˣ → −1/e ≈ −0,368, 1 + x → 0⁺), +∞ at +∞, f(x)/x → +∞.
- The derivative target is checked against the engine's derivative at −2, −0,7, 0, 0,4, 1,3.
- f(x) − x = x(eˣ − 1 − x)/(1 + x): the ⇔ chain to x ≥ 0 is checked by `sameTruthSet` on ]−1, +∞[.
- The source's «réponses attendues» marked «non vérifié» (−∞ and asymptote x = −1; +∞ and branche parabolique (O, j⃗); f increasing; ζ under T on ]−1, 0], above on [0, +∞[) all agree with the engine. No correction error found for I.1 to I.3.

### Clear for a medium student

- I1a: the fact that decides is 1 + x → 0⁺ while x eˣ → −1/e (negative number over a small positive number). Picture: a model g with a vertical asymptote elsewhere (x = 2), never f near −1.
- I1b1: ∞/∞; divide top and bottom by x, then eˣ → +∞ and 1 + 1/x → 1. Picture: eˣ grows past every line.
- I1b2: f(x)/x = eˣ/(1 + x); eˣ beats x (croissances comparées). Picture: a model with a parabolic branch.
- I2a: quotient rule, the numerator's derivative is a product (x eˣ)′ = (x + 1)eˣ. Split: (x eˣ)′ first, then f′.
- I2b: the sign of f′ is the sign of x² + x + 1 (Δ < 0); eˣ and (1 + x)² are positive.
- I3a: y = f′(0)(x − 0) + f(0).
- I3b: the study of g(x) = eˣ − 1 − x: g′(x) = eˣ − 1, minimum at 0.
- I3c: f(x) − x = x(eˣ − 1 − x)/(1 + x): the bracket is ≥ 0 by I3b, 1 + x > 0, so the sign is the sign of x.

### New for the app

Nothing. Parallel batch: nothing new, defaults used.

- The owner's answer: parallel batch: nothing new, defaults used (2026-12-04).

## Tutor notes

For `TUTOR_NOTES['bac2025c-ex2']` (English, `hybridOnly: true`), written at stage 3. Each note names the picture (an own model, never f) and the component that helps.

- **b25c2I1a** (lim at −1⁺) — The numerator x eˣ tends to −1/e < 0, and the denominator 1 + x tends to 0⁺ because x > −1 on the right. Negative over small positive gives −∞, so x = −1 is a vertical asymptote. Common slips: the wrong side (0⁻), replacing x by −1, and calling it a horizontal asymptote. Picture: FunctionPlot of `expr:(x-5)/(x-2)` (k) on [2.05, 5], diving near 2⁺. Component: the `fn_limit_lines` board line, then the interpret pick.
- **b25c2I1b1** (lim at +∞) — The form is ∞/∞. Divide top and bottom by x to get eˣ/(1 + 1/x); then eˣ → +∞ and 1/x → 0, so the limit is +∞. It is not a number, so there is no horizontal asymptote yet, and the next step is f(x)/x. Slips: «∞/∞ = 1», writing the indeterminate form as the value, claiming an oblique asymptote without proof. Picture: FunctionPlot of `expr:e^x` (u) on [0, 4], outgrowing every line.
- **b25c2I1b2** (lim f(x)/x, branch) — After simplifying, f(x)/x = eˣ/(1 + x). Divide by x to get (eˣ/x)/(1/x + 1) → +∞ by croissances comparées, which gives a parabolic branch in the direction of (O, j). Slips: eˣ/x → 0, swapping the axis (direction (O, i)), an oblique asymptote. Picture: FunctionPlot of `expr:e^x/x` (u) on [0.5, 6], then `expr:e^x/4` (h) for the shape of a vertical-direction branch.
- **b25c2I2a** (f′) — Use the quotient rule with u = x eˣ (a product: u′ = (x + 1)eˣ) and v = 1 + x (v′ = 1). Factor eˣ to get (x² + x + 1)eˣ/(1 + x)². Slips: u′/v′, treating the quotient as a product, (x eˣ)′ = eˣ, dropping the square, the sign of the minus. Picture: FunctionPlot of `expr:e^x` with a point at 0 (slope = value). Component: the `fn_derivative` lines (rule pick, inner line, derive line).
- **b25c2I2b** (variation table) — eˣ > 0 and (1 + x)² > 0, so the sign of f′ is the sign of x² + x + 1, where Δ = −3 < 0 and a > 0, so f′ > 0. The table has one rising arrow from −∞ (at −1⁺) to +∞. Slips: thinking the trinôme has roots, reading the sign of x, swapping the end limits, a minimum without a sign change. Picture: FunctionPlot of `expr:x^2+2x+3` (p, colorBySign) always above the axis, and `expr:x-1/(x-2)` (k) rising on ]2, +∞[. Component: the `fn_variation` picks (sign, ends, table).
- **b25c2I3a** (tangent at 0) — f′(0) = 1 (e⁰ = 1, not 0) and f(0) = 0, so T: y = x, which passes through the origin. Slips: e⁰ = 0, swapping slope and value, calling T horizontal or vertical. Picture: FunctionPlot of `expr:(x+1)*e^x` (k) with a point at 0 (own tangent y = 2x + 1). Component: the `fn_tangent` lines plus the conclude pick.
- **b25c2I3b** (eˣ ≥ 1 + x) — Study g(x) = eˣ − 1 − x. g′(x) = eˣ − 1 is negative then positive, so g has its minimum g(0) = 0 and g ≥ 0 on ℝ. Then eˣ = g(x) + 1 + x ≥ 1 + x for every real x, with equality at 0 (not strict). Slips: reading a maximum, one value for all x, «only for x ≥ 0», a strict sign. Picture: FunctionPlot of `expr:x^2-2*x+1` (h, own min at 1) and `expr:e^x-1-x` (g, the function the question defines, no answer drawn). Component: the `fn_relation` picks and line.
- **b25c2I3c** (position of ζ and T) — f(x) − x = x(eˣ − 1 − x)/(1 + x). The bracket is ≥ 0 (by I3b) and 1 + x > 0 on ]−1, +∞[, so the sign is the sign of x: ζ is below T on ]−1, 0[, above it on ]0, +∞[, and they meet at O. Slips: forgetting the factor x, misreading the denominator's sign, reversing above and below. Picture: FunctionPlot of `expr:x^2/(x+1)-x` (u, colorBySign) for an own position study. Component: the `fn_equiv` chain plus the conclude pick.

## Decisions

- I.1.b is two app questions (f, then f/x), as `4s-m-exp-ex1` splits 1.a.
- I.3.c uses `fn_equiv` (the ⇔ chain), like `4s-m-ln-ex1` B1c.
- I.3.a twist similar question: h(x) = (x + 2)eˣ/(1 + x) at 0 (T: y = x + 2), changed at stage 4 from eˣ/(1 + x), whose tangent y = 1 equals h(0) = 1, so the board could not credit h(0) apart from T.
- I.1.b's second paper card says «Calculer lim f(x)/x», so it stands alone (stage 4).
- I.3.c help line to fill is `f(x)-x>0⇔{}>0`: the engine refuses the factored middle link `x(e^x-1-x)/(1+x)>0` (reason slip_first), see the report.

## Open questions

- I.4a with a proof chain now, or in wave 2 (default: wave 2).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
