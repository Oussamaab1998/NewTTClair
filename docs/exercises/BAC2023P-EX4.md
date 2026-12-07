# bac2023p-ex4

- Chapter: `4s-m.fonction-logarithme` (Fonction logarithme népérien, year 4s, mathematiques)
- Subject: analysis
- Source: Examen du baccalauréat, session principale 2023, section Mathématiques, Exercice 4 (6,5 points). Notes: `docs/bac/maths/2023-principale.md`.
- Model in the app: bac2022c-ex4 (part A built, B and C «Bientôt»), bac2025p-ex4 (same batch, an ln function prolonged in 0).
- Question-id prefix: `b23p4`.
- Stage: 3 passed, waiting to register (parallel batch, wave 1).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur [0, +∞[ par f(x) = √x (1 − ln x) si x > 0 et f(0) = 0. On désigne par ξ sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

**Partie A.**
1. a) Montrer que f est continue à droite en 0.
   b) Montrer que lim_{x→0⁺} f(x)/x = +∞ et interpréter graphiquement.
2. Calculer lim_{x→+∞} f(x) et lim_{x→+∞} f(x)/x. Interpréter graphiquement.
3. a) Montrer que pour tout x > 0, f′(x) = −(1 + ln x)/(2√x).
   b) Dresser le tableau de variation de f.
4. Soit le point I(e, 0) et T la tangente à ξ en I.
   a) Montrer qu'une équation de T est y = −(x − e)/√e.
   b) On donne le tableau de variation de f′ sur ]0, +∞[ (f′ décroît de +∞ à −1/√e en x = e, puis croît vers 0). Montrer que f(x) ≥ −(x − e)/√e si et seulement si x ≥ e.
5. Figure 2 de l'annexe (la courbe de ln).
   a) Placer le point K(1/e, 2/√e).
   b) Tracer dans le même repère T et ξ.

**Partie B** (G_n, H_n, U_n = ∫₁ᵉ √t (1 − ln t)ⁿ dt, S_k, T_k): integrals and sequences, wave 2. On the paper with its wording, status «soon».

### What is built, what is «soon»

| App id | Paper | Template | Steps (L = a line he writes, P = a pick) |
|---|---|---|---|
| b23p4A1a | 1.a | `fn_rewrite` (f(x) = √x − 2√x ln √x) | P définition · L l'écriture · P la conclusion |
| b23p4A1b | 1.b | `fn_limit_lines` (body f(x)/x, given, goal (1 − ln x)/√x) | L l'écriture · L la limite · P l'interprétation |
| b23p4A2a | 2 (first limit) | `fn_limit_lines` (f at +∞, −∞) | P les termes · L la limite · P ce qu'il reste à faire |
| b23p4A2b | 2 (second limit) | `fn_rewrite` (f(x)/x = 1/√x − 2 ln √x/√x, no name) | P pourquoi f(x)/x · L l'écriture · P la limite et la branche |
| b23p4A3a | 3.a | `fn_derivative` (product, inner v′ = −1/x) | P la règle · L v′ · L f′ |
| b23p4A3b | 3.b | `fn_variation` | P le signe · P le maximum · P les bornes · P le tableau |
| b23p4A4a | 4.a | `fn_rewrite` (no name, ref f(e) + f′(e)(x − e), target −(x − e)/√e) | P f(e) et f′(e) · L l'équation · P la conclusion |
| b23p4A4b | 4.b | `fn_relation` (f(x) + (x − e)/√e ≥ 0 on [e, +∞[) used as carrier, all picks | P la fonction φ · P le signe de φ′ (read the table of f′) · P la conclusion ⇔ |
| — | 5.a | «soon»: a construction on the annexe (README question 5, wave 5) | |
| b23p4A5b | 5.b | `fn_sketch` + a `FunctionPlot` extra | P les droites (T, demi-tangente) · P les points (O, K, I) · P la courbe |

Why some steps are picks:
- **A1a**: the engine cannot confirm lim √x(1 − ln x) at 0⁺ (`fn_limit_lines`: «indeterminate», √x ln x is a slow 0 × ∞). So the limit is read in a pick after the rewrite line (X = √x → 0⁺ and X ln X → 0).
- **A2b**: same for f(x)/x at +∞ (ln x/√x is a slow ∞/∞): rewrite line, then a pick.
- **A4a**: `fn_tangent` refuses an irrational point and slope (e, −1/√e). The equation is a `fn_rewrite` line (the engine checks it equals −(x − e)/√e).
- **A4b**: no template reads a given table of f′; three picks carry the reasoning (φ = f − T, φ′ = f′ + 1/√e ≥ 0, φ(e) = 0).

### The numbers (engine and Python, 2026-12-04)

- `fn_limit_lines` confirms: lim_{0⁺} f(x)/x = +∞; lim_{+∞} f = −∞.
- `fn_rewrite` confirms: f(x) = √x − 2√x ln √x on ]0, +∞[; f(x)/x = 1/√x − 2 ln √x/√x; −(1 + ln e)/(2√e)(x − e) + √e(1 − ln e) = −(x − e)/√e.
- `fn_derivative` confirms f′(x) = −(1 + ln x)/(2√x) (inner (1 − ln x)′ = −1/x).
- `fn_variation` builds; f′(1/e) = 0, f(1/e) = 2/√e ≈ 1,2131 (the maximum); f(e) = 0; f′(e) = −1/√e ≈ −0,6065 (the minimum of f′, numerically at x ≈ 2,71834).
- φ(x) = f(x) + (x − e)/√e: φ(0,5) ≈ −0,148, φ(2) ≈ −0,0017, φ(e) = 0, φ(3) ≈ 0,0001, φ(5) ≈ 0,0212.
- The official answers (limits, table, max 2/√e) agree with the engine. No correction error found for this exercise.

### New for the app

Parallel batch: nothing new, defaults used. (A tangent with an irrational slope and a limit like √x ln x at 0⁺ would each need an engine change; both are handled with picks here, see above.)

- The owner's answer: parallel batch: nothing new, defaults used (2026-12-04).

### Clear for a medium student

- The function is pinned: Partie A intro has `f(x) = √x(1 − ln x)` as math.
- A1a: the fact is X ln X → 0 when X → 0⁺ (X = √x); picture: the curve of t ln t near 0 (a model g).
- A1b: the fact is (1 − ln x) → +∞ and 1/√x → +∞; picture: a vertical half-tangent on a model.
- A2a/A2b: √x → +∞, 1 − ln x → −∞; then ln X/X → 0; picture: a model with a parabolic branch in the direction of (O, i⃗).
- A3a: the product rule (uv)′ = u′v + uv′.
- A3b: the sign of −(1 + ln x) changes at 1/e; picture: ln x crossing −1.
- A4a: y = f′(a)(x − a) + f(a); picture: `TangentSlope` on a model.
- A4b: the minimum of f′ is −1/√e, so f′ + 1/√e ≥ 0; picture: a model curve above its tangent on one side.
- A5b: everything gathered; picture: the curve and T.

## Tutor notes

One per question: what blocks a student, and the picture and component that help.

- **b23p4A1a (continuity at 0⁺).** The limit √x(1 − ln x) at 0⁺ is the form 0 × ∞, so he cannot use the value directly. The help is `FunctionPlot` of x ln x near 0: the curve goes to 0. The trick is ln x = 2 ln √x, which turns f into √x − 2√x ln √x. If he halves instead of doubling, point at the mistake `b23p4_ln_sqrt_double/half`.
- **b23p4A1b (f(x)/x at 0⁺).** Simplify first: f(x)/x = (1 − ln x)/√x. The help is `FunctionPlot` of √(x−1) + 2, a model with a vertical half-tangent. The limit is +∞, so the half-tangent at O is vertical. Say "demi-tangente verticale", not just "tangente".
- **b23p4A2a (limit at +∞).** This one is direct: 1 − ln x → −∞ and √x → +∞, so f → −∞. The help is `FunctionPlot` of 3 − ln x, a model that falls slowly.
- **b23p4A2b (f(x)/x at +∞, branche).** He must rewrite before taking the limit: 1/√x − 2 ln √x/√x. Then use lim ln X/X = 0. The help is `FunctionPlot` of ln x next to ln x/x. The conclusion is branche parabolique in the direction (O, i), not an asymptote (mistake `b23p4_ratio_as_asymptote`).
- **b23p4A3a (f′).** Use the product rule with u = √x and v = 1 − ln x. The usual slip is v′ = +1/x (`b23p4_v_sign`). The help is `TangentSlope` on a product model. The keypad line checks the inner derivative, then f′(x) = −(1 + ln x)/(2√x).
- **b23p4A3b (variations).** The sign of f′ is the sign of −(1 + ln x), which changes at x = 1/e. The maximum is f(1/e) = 2/√e. The help is `FunctionPlot` of 2 + ln x with colorBySign for the sign, and of x(1 − ln x) for the top of the table.
- **b23p4A4a (tangent at e).** Use y = f′(e)(x − e) + f(e). Here f(e) = 0 because ln e = 1, not 0 (mistake `b23p4_ln_e_zero`). So T: y = −(x − e)/√e. The help is `TangentSlope` of √x at 4.
- **b23p4A4b (position of ξ and T on [e, +∞[).** Set φ(x) = f(x) + (x − e)/√e, so φ′(x) = f′(x) + 1/√e. The f′ table from A3b shows f′ ≥ −1/√e on that interval, so φ′ ≥ 0. Then φ increases from φ(e) = 0, so φ ≥ 0 and ξ is above T. The help is `FunctionPlot` of (x−2)² − 3 and x³/8 − 1, models of "a function that increases from 0 stays ≥ 0". This one is all picks, because the reading of the f′ table is a reasoning step, not a line he types.
- **b23p4A5b (the curve).** Draw in this order: the vertical half-tangent at O, the maximum at 1/e, the point I(e, 0) with T, then the parabolic branch. The help is `TangentSlope` of 4 − (x−2)². The board's extra picture is `TangentSlope` of f at x0 = e, so he sees T touching ξ at I.

## Decisions

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
