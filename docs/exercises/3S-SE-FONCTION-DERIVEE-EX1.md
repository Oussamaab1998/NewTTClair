# 3s-se-fonction-derivee-ex1

- Chapter: `3s-se.fonction-derivee` (Fonction dérivée, year 3s, sciences-experimentales)
- Subject: analysis
- Source: «Exercice 1 — Calcul de dérivées, sens de variation, extrema locaux», `docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md` (our own bank exercise; values checked by `check_t1_ch06.py`, 8525 checks passed on 2026-11-29)
- Model in the app: `bac2022c-ex4`, `4s-m-exp-ex1` (shape and wording)
- Question id prefix: `fd1`
- Stage: 1 to 3 pass (`--stage 3 --fast`, 2026-11-29); ready to register (stages 4 and 5 wait for their turn)

## Stage 0: the plan

### The exercise as printed

Partie A.
1. Pour chacune des fonctions suivantes, justifier qu'elle est dérivable sur l'intervalle I indiqué et calculer sa fonction dérivée.
   a) f₁(x) = x⁴ − 2x³ + 5x − 1, I = ℝ ; b) f₂(x) = (3x − 1)⁴, I = ℝ ; c) f₃(x) = (2x + 1)/(x − 3), I = ]3, +∞[ ;
   d) f₄(x) = √(x² − 2x + 5), I = ℝ ; e) f₅(x) = x√x, I = ]0, +∞[ ; f) f₆(x) = 1/(x² + 1)², I = ℝ.
2. a) En déduire le sens de variation de f₃ sur ]3, +∞[. b) Étudier le sens de variation de f₄ sur ℝ. La fonction f₄ admet-elle un minimum sur ℝ ?

Partie B. Soit a et b deux réels et f définie sur ℝ par f(x) = x³ + ax² + b … (1.a f′(x) en fonction de a ; 1.b a = −3, b = 1). Dans la suite, f(x) = x³ − 3x² + 1. 2. Signe de f′(x). 3.a Limites en −∞ et +∞. 3.b Tableau de variation. 3.c Extrema locaux, maximum / minimum sur ℝ. 4.a f(−1), f(1), f(3). 4.b Trois solutions α, β, γ. 5.a Deux identités. 5.b Discussion de f(x) = m.

### How the paper is cut (the board pins one function per paper part)

The board pins the first `math` line of a paper part's intro. Partie A has six functions, so each function gets its own paper part, headed «Partie A · 1.a» … «Partie A · 1.f», then «Partie A · 2.a» (f₃) and «Partie A · 2.b» (f₄), each opening with «Soit fₖ la fonction définie sur I par» + its math line. Partie B is cut in two: «Partie B» (f(x) = x³ + ax² + b, questions 1.a, 1.b) and «Partie B · suite» (f(x) = x³ − 3x² + 1, questions 2 to 5). The printed order is kept. No `statement` (the paper starts with «1.»).

### The questions (built: 12; «soon»: 7)

| id | asks | template | uses |
|---|---|---|---|
| fd1A1a | f₁′(x) | `fn_derivative` expr `x^4-2x^3+5x-1`, target `4x^3-6x^2+5`, inner `4x^3` of `x^4` | — |
| fd1A1b | f₂′(x) | `fn_derivative` `(3x-1)^4` → `12(3x-1)^3`, inner `3` of `3x-1` | — |
| fd1A1c | f₃′(x) | `fn_derivative` `(2x+1)/(x-3)` → `-7/(x-3)^2`, inner `1` of `x-3`, exclude 3 | — |
| fd1A1d | f₄′(x) | `fn_derivative` `sqrt(x^2-2x+5)` → `(x-1)/sqrt(x^2-2x+5)`, inner `2x-2` | — |
| fd1A1e | f₅′(x) | `fn_derivative` `x*sqrt(x)` → `3/2*sqrt(x)`, inner `1/(2sqrt(x))` of `sqrt(x)` | — |
| fd1A1f | f₆′(x) | `fn_derivative` `1/(x^2+1)^2` → `-4x/(x^2+1)^3`, inner `2x` | — |
| fd1A2a | sens de variation de f₃ | `fn_variation` `(2x+1)/(x-3)` (no top): sign, table picks | fd1A1c `deriv` |
| fd1A2b | variation and minimum of f₄ | `fn_variation` `sqrt(x^2-2x+5)`, at 1, top 2 (forms `sqrt(4)`, `sqrt(1-2+5)`) | fd1A1d `deriv` |
| fd1B2 | signe de f′(x) | `fn_rewrite` ref `3x^2-6x`, target `3x(x-2)`: idea pick, the factorised line, conclude pick (sign table) | f′(x) = 3x² − 6x (given by «Dans la suite») |
| fd1B3a1 | lim f at −∞ | `fn_limit_lines` `x^3-3x^2+1`, −∞ → −∞ (no FI: rewrite is a pick) | — |
| fd1B3a2 | lim f at +∞ | `fn_limit_lines`, +∞ → +∞, goal `x^3(1-3/x+1/x^3)` (FI +∞ − ∞, factorise by x³) | — |
| fd1B3b | tableau de variation | `fn_variation` `x^3-3x^2+1`, at 2, top −3 (forms `8-12+1`) | fd1B2, fd1B3a1, fd1B3a2 |
| fd1B1a, fd1B1b | f′(x) with a; a = −3, b = 1 | «soon» | a function with letters a, b is not in the engine |
| fd1B3c | extrema, max/min on ℝ | «soon» | no template reads extrema from a table (picks only would be a new shape) |
| fd1B4a, fd1B4b | f(−1), f(1), f(3); three solutions | «soon» | 4.b fits `fn_encadrement` three times; left for a second pass |
| fd1B5a, fd1B5b | identities; discussion in m | «soon» | 5.a fits `fn_rewrite`; 5.b (count by m) has no template |

### The numbers (engine)

- Each `fn_derivative` graph checks its target against the numeric derivative at 5 points (built OK on 2026-11-29 for the six targets above and their similar questions).
- `values`: `f4min` = `fnAt(sqrt(x^2-2x+5), 1)` = 2; `f0` = `fnAt(x^3-3x^2+1, 0)` = 1; `f2` = `fnAt(x^3-3x^2+1, 2)` = −3.
- Limits by `fn_limit_lines` (−∞ → −∞, +∞ → +∞), judged by the engine.
- The official correction agrees with the engine on every value (f₃′ = −7/(x − 3)², f₄ min 2 at 1, f(0) = 1, f(2) = −3).

### Steps and the fact that decides

- **1.a–f** (cards rule → inner → derive): the rule pick carries «dérivable sur I» in its `copy` (polynôme; uⁿ; quotient, denominator ≠ 0 on I; √u with u > 0 since u = (x − 1)² + 4 ≥ 4; product with √x on ]0, +∞[; 1/u² with u ≠ 0). The fact first: the form of fₖ decides the rule. Help level 2: a solved example with other numbers.
- **2.a**: (x − 3)² > 0 and −7 < 0 ⇒ f₃′ < 0. Picture: the curve of f₃ on ]3, +∞[ going down (level 2 `figure` / extras where it fits).
- **2.b**: the denominator is positive, so f₄′ has the sign of x − 1. Minimum f₄(1) = 2.
- **B2**: factorise 3x² − 6x = 3x(x − 2), then sign of a trinôme (+ 0 − 0 +).
- **B3a**: −∞: (−∞) + (−∞), not a forme indéterminée. +∞: (+∞) + (−∞) is one, factorise by x³; read term by term in a small table.
- **B3b**: sign of f′, f(2) = −3 (one line), ends from B3a, table pick.

### New for the app

Parallel batch: nothing new, defaults used. The questions that would need something new (B1: letters a, b; B3c; B5b) are «soon»; B4 and B5a fit existing templates and are left «soon» to keep this build to the chapter's point (derivatives and variation).

Known behaviour, not changed: `fn_derivative` marks its target `given` (a «Montrer que» form), so on a «Calculer» question a line that is only the final f′(x) is «skipped»; he writes the rule's line first (4 × 3(3x − 1)³ = 12(3x − 1)³), as the correction does.

- The owner's answer: parallel batch: nothing new, defaults used (2026-11-29).

## Decisions

- Second pass (2026-11-29, coordinator's message on the owner's default): 4.a, 4.b and 5.a built with existing templates. Now 20 questions available, 4 «soon» (B1a, B1b, B3c, B5b).
  - 4.a, as three questions `fd1B4a1..3` (f(−1), f(1), f(3)): `fn_variation` used only for its value line (top at −1, 1, 3 = −3, −1, 1). Its sign and table cards are two picks: «replace in f, not in f′», then «the sign of the value». No template has several value lines in one step.
  - 4.b, as three `fn_encadrement` questions `fd1B4b1..3`, intervals [−1, 0], [0, 1], [2, 3], amplitude 1. The line editor only knows α, so the β and γ questions write α on the board. The wording says «(Au tableau, cette solution s'écrit α.)», and a prepared question explains it.
  - 5.a, as two `fn_rewrite` questions `fd1B5a1..2`: start from f(x) + 3 (or f(x) − 1), simplify, factorise. The conclude pick reads f(x) = −3 at −1 and 2, and f(x) = 1 at 0 and 3 (for 5.b).

- Built as planned: 12 questions available, 7 «soon» (B1a, B1b, B3c, B4a, B4b, B5a, B5b).
- `fn_limit_lines` needs 3 plan cards, so both limit questions keep the `interpret` pick (no horizontal asymptote: the limit is infinite). `fn_variation` needs 3 cards, so 2.a has an `ends` pick (lim at 3⁺ = +∞, at +∞ = 2): these two values are not graph nodes, so `src/content/help/3s-se-fonction-derivee-ex1.test.ts` checks them with the engine (`limitOf`), with f(0), f(2), the limits of f and f₄'s minimum.
- A template's `name` must be one letter, so the graphs of 2.a and 2.b read their lines back as «f(1) = …», not «f₄(1)»; `fn_derivative` reads «f'(x) = …» for every fₖ. The cards and the paper say fₖ.
- The six derivative questions use `fn_derivative`, which marks its target `given`: the right line alone is «skipped», he writes the rule's line first (the level-3 fill shows it: «4 × 3(3x − 1)³ = 12(3x − 1)³»).
- Curves (`FunctionPlot` extras, after the table pick): 2.a f₃ on ]3, 12], 2.b f₄ with its minimum marked, B2 the parabola of f′, 3.b f with f(0) and f(2) marked. Level 2 of the table/sign steps also has a figure of its own example.

## Open questions

- Owner: build B4 (three `fn_encadrement`) and B5a (`fn_rewrite`) in a second pass? Default: yes, after this exercise is registered.

## Tutor notes

(English, for `TUTOR_NOTES['3s-se-fonction-derivee-ex1']` in `src/ai/packs/notes.ts` at stage 4; each `hybridOnly: true`.)

- **fd1A1a** (f₁ = x⁴ − 2x³ + 5x − 1): a polynomial, derivable on ℝ; derive term by term with (xⁿ)′ = n xⁿ⁻¹, constant → 0. Typical slips: keeping the exponent (4x⁴), keeping x in (5x)′, keeping the −1. No picture needed; if asked, `FunctionPlot` of a small power (expr:x^3) with its tangent is not useful here: prefer a solved line on another polynomial.
- **fd1A1b** (f₂ = (3x − 1)⁴): (uⁿ)′ = n u′ uⁿ⁻¹ with u = 3x − 1, u′ = 3 → 12(3x − 1)³. Main slip: forgetting u′ (4(3x − 1)³). Explain with another parenthesis, e.g. (2x + 7)³; no curve.
- **fd1A1c** (f₃ = (2x + 1)/(x − 3) on ]3, +∞[): quotient rule, the denominator does not vanish on I → −7/(x − 3)². Slips: u′/v′, plus sign in the numerator, denominator not squared. Picture if asked: `FunctionPlot` {fn: "expr:(2x+1)/(x-3)", domain: [3.3, 12], range: [0, 26]} with a vertical asymptote marker at 3.
- **fd1A1d** (f₄ = √(x² − 2x + 5)): u = (x − 1)² + 4 ≥ 4 > 0, so √u is derivable on ℝ; (√u)′ = u′/(2√u) → (x − 1)/√(x² − 2x + 5). Slips: forgetting the 2, forgetting u′, not checking u > 0. Picture: `FunctionPlot` of the radicand {fn: "expr:x^2-2x+5", domain: [-2, 4]} to show it stays above 4.
- **fd1A1e** (f₅ = x√x on ]0, +∞[): product rule with (√x)′ = 1/(2√x), then x/√x = √x → (3/2)√x. Slips: u′v′, a dropped term, thinking √x derivable at 0. Picture: `FunctionPlot` {fn: "expr:sqrt(x)", domain: [0, 4]} to show the vertical tangent at 0.
- **fd1A1f** (f₆ = 1/(x² + 1)²): (1/uⁿ)′ = −n u′/uⁿ⁺¹, u = x² + 1 > 0 → −4x/(x² + 1)³. Slips: missing minus, missing u′, wrong exponent. No curve needed.
- **fd1A2a** (variation of f₃): (x − 3)² > 0 and −7 < 0 ⇒ f₃′ < 0 ⇒ strictly decreasing on ]3, +∞[ (limits at the ends: +∞ at 3⁺, 2 at +∞). Picture: `FunctionPlot` {fn: "expr:(2x+1)/(x-3)", domain: [3.3, 12], range: [0, 26]} with a horizontal asymptote marker at y = 2. Slip: "a square in the denominator makes it positive".
- **fd1A2b** (variation and minimum of f₄): the denominator is positive, so f₄′ has the sign of x − 1; f₄(1) = √4 = 2 is a minimum. Picture: `FunctionPlot` {fn: "expr:sqrt(x^2-2x+5)", domain: [-3, 5], range: [0, 5], markers: [{type: "point", at: 1, showValue: true}]}. Slips: "a root makes f′ positive", min/max swapped.
- **fd1B2** (sign of f′(x) = 3x² − 6x): factorise 3x(x − 2), sign table + 0 − 0 +. Picture: `FunctionPlot` of f′ {fn: "expr:3x^2-6x", domain: [-1, 3], range: [-4, 9]}: below the axis between the roots. Slips: deciding from 3x² alone, testing a few values, forgetting the root 0.
- **fd1B3a1** (lim f at −∞): x³ → −∞ and −3x² → −∞, same side, no forme indéterminée → −∞. Slip: x³ → +∞ at −∞. Picture: `FunctionPlot` {fn: "expr:x^3-3x^2+1", domain: [-3, 1], range: [-30, 3]}.
- **fd1B3a2** (lim f at +∞): (+∞) + (−∞) is indeterminate; factorise x³(1 − 3/x + 1/x³), read term by term in a small table → +∞. Slips: taking the FI as 0, letting −3x² win. Picture: `FunctionPlot` {fn: "expr:x^3-3x^2+1", domain: [1, 5], range: [-4, 50]}.
- **fd1B3b** (table of f): signs from fd1B2, f(0) = 1, f(2) = 8 − 12 + 1 = −3, limits from fd1B3a; f ↗ ↘ ↗. Picture: `FunctionPlot` {fn: "expr:x^3-3x^2+1", domain: [-1.5, 3.5], range: [-5, 5], markers: [{type: "point", at: 0, showValue: true}, {type: "point", at: 2, showValue: true}]}. Slips: arrows reversed, 3 × 2² computed as 3 × 2 (8 − 6 + 1, the square taken as the double).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
