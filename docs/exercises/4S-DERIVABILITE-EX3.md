# 4s-derivabilite-ex3

- Chapters: `4s-se.derivabilite` (first), `4s-m.derivabilite`, `4s-st.derivabilite` (D128 sharing: no `section` line; SI does not share it, so tan, cos and sin are allowed; f″ and the inflection point are in all three sections' chapter)
- Subject: analysis
- Source: our own exercise, `4s-aa-der-3` in `docs/exercises/4s/4s-analyse-a/DERIVABILITE.md` (Exercice 3). Gap map rows: `docs/content/b1/4s-analyse-a.json`, `exercise` = `4s-aa-der-3` (9 rows, all `ok`, no `extend`).
- Models in the app: `4s-derivabilite-ex1` (fn_limit_lines, fn_derivative of f′ into f″, analysis_small inflection, fn_tangent, fn_rewrite on an interval), `4s-derivabilite-ex2` (proof chain on a first card, fn_value), `3s-etude-ex3` (fn_equiv).
- Batch D2, round 3 (`docs/content/D_BATCH2.md`). Question-id prefix: `dv3`.
- Stage: 4 on 2026-12-11: registered; play test 30/30, 11 tutor notes in `notes.ts`; the only open check line is `derjaWords` on `src/i18n/ar-TN.json:848` (not this exercise).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ℝ par f(x) = x / √(1 + x²), et 𝒞_f sa courbe dans un repère orthonormé.

1) a) Calculer lim f en −∞ et en +∞. Interpréter graphiquement.
   b) Montrer que pour tout réel x, f′(x) = 1/((1 + x²)√(1 + x²)). Dresser le tableau de variation de f.
2) a) Montrer que pour tout réel x, f″(x) = −3x/((1 + x²)²√(1 + x²)).
   b) Montrer que O est un point d'inflexion de 𝒞_f et que la tangente en O a pour équation y = x.
   c) Étudier la position de 𝒞_f par rapport à cette tangente.
3) Soit g la fonction définie sur ]−π/2, π/2[ par g(x) = f(tan x).
   a) Justifier que g est dérivable sur ]−π/2, π/2[ et montrer que g′(x) = cos x.
   b) En déduire que pour tout x ∈ ]−π/2, π/2[, g(x) = sin x.
   c) Retrouver ce résultat directement, en utilisant 1 + tan²x = 1/cos²x.

In the JSON: no `statement`; two paper parts. Part 1 (questions 1 and 2) opens with f as a `math` line; part 2 (question 3) opens with g(x) = f(tan x) = tan x/√(1 + tan²x) as a `math` line (pinned on the board, D113 rule 1).

### The questions: one app question per board step (11)

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `dv3Q1a1` | `fn_limit_lines` at +∞, value 1 | rewrite, limit, interpret | lim f = lim 1/√(1/x² + 1) (x > 0, so √(x²) = x) (line); = 1 (line); y = 1 is an asymptote horizontale at +∞ (pick) | — |
| 1.a | `dv3Q1a2` | `fn_limit_lines` at −∞, value −1 | rewrite, limit, interpret | lim f = lim x/(−x√(1/x² + 1)) = lim −1/√(1/x² + 1) (x < 0, so √(x²) = −x) (line); = −1 (line); y = −1 asymptote at −∞ (pick) | dv3Q1a1 |
| 1.b | `dv3Q1b1` | `fn_derivative`, given | rule, inner, derive | the quotient rule (u/v)′ = (u′v − uv′)/v² (pick); v′(x) = x/√(1 + x²) (line); f′(x) = (√(1 + x²) − x·x/√(1 + x²))/(1 + x²) = … = 1/((1 + x²)√(1 + x²)) (line) | — |
| 1.b | `dv3Q1b2` | `fn_variation` | sign, ends, table | f′(x) > 0 on ℝ (pick); the ends −1 and 1, not reached (pick); the table: strictly increasing from −1 to 1 (pick) | dv3Q1a1, dv3Q1a2, dv3Q1b1 |
| 2.a | `dv3Q2a` | `fn_derivative` of f′, `derivative: "f''"`, given | rule, inner, derive | (1/u)′ = −u′/u² with u = (1 + x²)√(1 + x²) (pick); u′(x) = 2x√(1 + x²) + (1 + x²)·x/√(1 + x²) = 3x√(1 + x²) (line); f″(x) = −3x√(1 + x²)/((1 + x²)√(1 + x²))² = −3x/((1 + x²)²√(1 + x²)) (line) | dv3Q1b1 |
| 2.b | `dv3Q2b1` | `analysis_small`, `ask: "inflection"`, at 0 | sign, point, conclude | f″(x) has the sign of −x: it changes sign at 0 (pick); f(0) = 0, so the point is O (line); O is a point d'inflexion (pick) | dv3Q2a |
| 2.b | `dv3Q2b2` | `fn_tangent` at 0, given | slope, value, line | f′(0) = 1/((1 + 0)√(1 + 0)) = 1 (line); f(0) = 0 (line); 1(x − 0) + 0 = x (line) | dv3Q1b1 |
| 2.c | `dv3Q2c` | `fn_equiv` | rewrite, solve, conclude | the idea: study the sign of f(x) − x, factor x (pick); x/√(1 + x²) − x > 0 ⇔ x(1/√(1 + x²) − 1) > 0 ⇔ x < 0 (⇔ line); 𝒞_f above the tangent on ]−∞, 0[, below on ]0, +∞[, crossing at O (pick) | dv3Q2b2 |
| 3.a | `dv3Q3a` | `fn_derivative` on ]−π/2, π/2[, `derivative: "g'"`, given | rule, inner, derive | the rule (f∘tan)′ = tan′ × f′(tan) (pick, with «tan dérivable on ]−π/2, π/2[, f dérivable on ℝ»); tan′(x) = 1 + tan²x (line); g′(x) = (1 + tan²x)·1/((1 + tan²x)√(1 + tan²x)) = 1/√(1 + tan²x) = √(cos²x) = cos x (line, cos x > 0 on the interval) | dv3Q1b1 |
| 3.b | `dv3Q3b` | `fn_value` of h(x) = g(x) − sin x at 0, + proof chain | replace (the proof), value, conclude | the proof: h dérivable on ]−π/2, π/2[, h′ = cos − cos = 0, so h is constant on the interval (reasons `q:3.a`, `an.derivees-usuelles`, `an.signe-derivee`); h(0) = tan 0/√(1 + tan²0) − sin 0 = 0 (line); so h = 0 and g(x) = sin x (pick) | dv3Q3a |
| 3.c | `dv3Q3c` | `fn_rewrite` on ]−π/2, π/2[, given | idea, rewrite, conclude | idea: 1 + tan²x = 1/cos²x and √(cos²x) = \|cos x\| = cos x on the interval (pick); g(x) = tan x/√(1/cos²x) = tan x·\|cos x\| = tan x·cos x = sin x (line); conclusion (pick) | — |

### Pack C pieces

`analysis_small` (inflection) in `dv3Q2b1`, at 0 with `value: "0"`. Its three cards are its own (sign, point, conclude): the point card is a line f(0) = 0. `curve_draw` is not used (no drawing question), so the « J'écris seul » sheet question does not arise.

### The numbers (engine, probed on 2026-12-10 with `buildGraphFor` and `evaluateLine`)

- `fn_limit_lines` +∞: `lim(x→+∞)f(x)=lim(x→+∞)1/sqrt(1/x^2+1)` credit, then `=1` credit. −∞: `lim(x→-∞)f(x)=lim(x→-∞)x/(-x*sqrt(1/x^2+1))=lim(x→-∞)-1/sqrt(1/x^2+1)` credit; the slip `1/sqrt(1/x^2+1)` (√(x²) = x for x < 0) caught as `mut.dv3_root_sign`; `=-1` credit.
- `fn_derivative` f′: target confirmed; `v'(x)=x/sqrt(1+x^2)` and the chain to 1/((1 + x²)√(1 + x²)) credit.
- `fn_variation` builds (monotone: no top card).
- `fn_derivative` f″: target confirmed; `u'(x)=2x*sqrt(1+x^2)+(1+x^2)*x/sqrt(1+x^2)=3x*sqrt(1+x^2)` credit; the chain to −3x/((1 + x²)²√(1 + x²)) credit.
- `analysis_small` inflection: f″ checked against the numeric second derivative; sign change at 0; f(0) = 0.
- `fn_tangent` at 0: f′(0) = 1 (engine), f(0) = 0, T : y = x; `1(x-0)+0=x` credit (a line written with «y =» is unreadable).
- `fn_equiv`: `x/sqrt(1+x^2)-x>0 ⇔ x(1/sqrt(1+x^2)-1)>0 ⇔ x<0` credit.
- `fn_derivative` g′ on ]−π/2, π/2[: target cos x confirmed; `tan'(x)=1+tan(x)^2` credit; the chain ending `sqrt(cos(x)^2)=cos(x)` credit.
- `fn_value` h(0) = 0: `tan(0)/sqrt(1+tan(0)^2)-sin(0)=0` credit (a line with g(0) written as a letter is unreadable).
- `fn_rewrite` on ]−π/2, π/2[: `tan(x)/sqrt(1+tan(x)^2)=tan(x)/sqrt(1/cos(x)^2)=tan(x)*abs(cos(x))=tan(x)*cos(x)=sin(x)` credit.
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **Q1a1** Fact: for x > 0, √(1 + x²) = x√(1/x² + 1). Picture: `FunctionPlot` of a model 2x/√(9 + x²)-like curve with its hline. Slip: limit 1 read as a vertical asymptote (own `dv3_asym_kind`).
- **Q1a2** Fact: for x < 0, √(x²) = −x, not x. Picture: `FunctionPlot` of |x| next to x. Slip: √(x²) = x kept for x < 0 (own `mut.dv3_root_sign`, a line slip).
- **Q1b1** Fact: (u/v)′ = (u′v − uv′)/v², v = √(1 + x²), v′ = x/√(1 + x²). Picture: `FunctionPlot` + `TangentSlope` on a model. Slips: `quotient_sign` (library), (√u)′ without u′ (own `dv3_sqrt_inner`).
- **Q1b2** Fact: f′ > 0 everywhere; the ends are limits, not values. Picture: f between the hlines y = −1 and y = 1. Slip: −1 and 1 written as reached values (own `dv3_bound_reached`).
- **Q2a** Fact: f′ = 1/u, (1/u)′ = −u′/u², and u′ by the product rule. Picture: `FunctionPlot` of f′ (up then down). Slip: `quotient_sign` (library).
- **Q2b1** Fact: f″ changes sign at 0, so the curve changes its bending at O. Picture: `FunctionPlot` of f near O. Slip: «f″(0) = 0 is enough» (own `dv3_inflection_zero_only`).
- **Q2b2** Fact: T : y = f′(0)(x − 0) + f(0). Picture: `TangentSlope` at a model point. Slip: `tangent_sign` (library).
- **Q2c** Fact: f(x) − x = x(1/√(1 + x²) − 1) and the bracket is < 0 for x ≠ 0. Picture: f and the line y = x crossing at O. Slip: «above everywhere» (own `dv3_position_one_side`).
- **Q3a** Fact: composition: (f∘tan)′ = tan′ × f′(tan); √(cos²x) = |cos x| = cos x because cos x > 0 on ]−π/2, π/2[. Picture: `FunctionPlot` of cos on the interval (positive). Slip: √(cos²x) = −cos x or |cos x| kept (own `dv3_abs_cos`).
- **Q3b** Fact: a function with derivative 0 on an interval is constant. Picture: `FunctionPlot` of h = 0 (flat). Slip: «g′ = cos means g = sin directly, without the value at 0» (own `dv3_constant_forgotten`).
- **Q3c** Fact: 1 + tan²x = 1/cos²x, tan x · cos x = sin x. Picture: `FunctionPlot` of cos on ]−π/2, π/2[. Slip: `dv3_abs_cos`.

Similar questions: one same-structure and one twist per question with other functions g, h (values checked by the engine at build time); `dv3Q3b` has none (its proof is the whole answer, as dv2Q2a).

### New for the app

Nothing new. Every template, line kind, reason card and component exists (pack 0, A, B1 and C). New slips and their «Mes erreurs» words go in our own misconceptions file.

### Owner's answer

parallel batch: nothing new, defaults used (in the three chapters of the row; derja + simple-French twins, `reviewed: false`).

## Decisions

Taken by the builder with the defaults (parallel batch, nothing new for the app):

- 1.a is two app questions (lim in +∞, lim in −∞), 1.b is two (f′, then the table), 2.b is two (inflection point, then tangent): one board step each, as in the plan table.
- No similar question («sim») on `dv3Q1b2` (table), `dv3Q2b1` (inflection point) and `dv3Q3b` (g = sin by a constant): the same as `4s-derivabilite-ex1`, whose table and inflection have none either; the plan named only `dv3Q3b`.
- 3.b's proof chain gives the reasons `q:3.a`, `an.derivees-usuelles` and `an.signe-derivee` (h′ = 0 on an interval, so h constant); `in.deux-primitives` was not used, it belongs to the primitives chapter.
- The tangent line is written without «y =» (`fn_tangent` reads the right-hand side only); «f′(0) = 1» as a line is not read, the slope card takes the bare value or the chain.
- The value line of 3.b is written h(0) = tan 0/√(1 + tan² 0) − sin 0 = 0; the short form «h(0) = g(0) − sin(0)» is not read by `fn_value`.
- Limit in −∞ goal is −1/√(1/x² + 1) only (x/(−x√(1/x² + 1)) is still a forme indéterminée for the line judge).
- 2.b's twist similar question is h(x) = (x + 2)/√(1 + x²) (tangent y = x + 2), not (x + 1)/√(1 + x²): there h(0) = h′(0) = 1, so the slope line was always credited as the value (found by the stage 4 play test).
- Plot markers: no line marker on `FunctionPlot`, so the tangent y = x is drawn with `TangentSlope` at x0 = 0 (2.b, 2.c); asymptotes y = 1 and y = −1 use `asymptote` markers.

## Tutor notes (stage 4, for `TUTOR_NOTES['4s-derivabilite-ex3']`, hybridOnly)

One note per question (stage 4 copies them into `TUTOR_NOTES` in `src/ai/packs/notes.ts`).

- `dv3Q1a1` (lim in +∞ = 1): f(x) = x/√(1 + x²); for x > 0, √(1 + x²) = x√(1/x² + 1), so f(x) = 1/√(1/x² + 1) → 1: asymptote y = 1 near +∞. Picture: the curve of f with the asymptote y = 1, `FunctionPlot` with an asymptote marker (help: model 3x/√(x² + 7) and |x|, `FunctionPlot`). Watch for «∞/∞ = 1» said without the factor and for a vertical asymptote named.
- `dv3Q1a2` (lim in −∞ = −1): for x < 0, √(x²) = |x| = −x, so f(x) = −1/√(1/x² + 1) → −1: asymptote y = −1 near −∞. Same picture with y = −1. Watch for √(x²) = x kept for x < 0 (limit 1 instead of −1; slip `mut.dv3_root_sign`).
- `dv3Q1b1` (f′(x) = 1/((1 + x²)√(1 + x²))): quotient rule with (√u)′ = u′/(2√u), u = 1 + x²; the numerator √(1 + x²) − x²/√(1 + x²) = 1/√(1 + x²). Picture: the curve of f always going up, `FunctionPlot` (help: models √(x² + 5) and x/√(x² + 9)). Watch for (√u)′ = 1/(2√u) without u′ and for the minus sign of the quotient lost.
- `dv3Q1b2` (table): f′ > 0 on ℝ, so f strictly increasing from −1 (in −∞) to 1 (in +∞), the ends never reached. Picture: `FunctionPlot` of f between y = −1 and y = 1 (help: model 3x/√(x² + 7)). Watch for −1 and 1 written as values reached (`dv3_bound_reached`) and for the limit signs swapped (`mut.dv3_limit_sign`).
- `dv3Q2a` (f″(x) = −3x/((1 + x²)²√(1 + x²))): f′ = (1 + x²)^(−3/2) seen as 1/u with u = (1 + x²)√(1 + x²), u′ = 3x√(1 + x²). Picture: `FunctionPlot` of f (help: model 9/((x² + 9)√(x² + 9)) and (1 + x²)√(1 + x²)). Watch for the factor 3 (only 2x or x kept) and for the sign of the result.
- `dv3Q2b1` (inflection point O(0 ; 0)): f″ has the sign of −x, so it changes sign in 0, and f(0) = 0. Picture: `FunctionPlot` of f, bending the other way at O (help: model x³ − 3x + 1). Watch for «f″(0) = 0 so inflection» without the change of sign (`dv3_inflection_zero_only`).
- `dv3Q2b2` (tangent at O: y = x): f′(0) = 1, f(0) = 0. Picture: `TangentSlope` of f at x0 = 0 (help: model √x, `TangentSlope`). Watch for f′(0) taken as f(0) and the line y = 1.
- `dv3Q2c` (position): f(x) − x has the sign of x(1 − √(1 + x²))/√(1 + x²), so f(x) > x ⇔ x < 0: C above T on ]−∞ ; 0[, below on ]0 ; +∞[, crossing at O. Picture: `TangentSlope` of f at 0 (help: models x³ and x³ + x). Watch for «C always on one side» (`dv3_position_one_side`) and for the sign of x forgotten.
- `dv3Q3a` (g′(x) = cos x): g = f ∘ tan on ]−π/2 ; π/2[, g′ = (1 + tan² x)·f′(tan x) = (1 + tan² x)/(1 + tan² x)^(3/2) = 1/√(1 + tan² x) = |cos x| = cos x there. Picture: `FunctionPlot` of cos on the interval (help: cos and tan, `FunctionPlot`). Watch for the inner derivative 1 + tan² x forgotten (`dv3_chain_inner`) and for |cos x| kept or −cos x (`mut.dv3_abs_cos`).
- `dv3Q3b` (g(x) = sin x): h = g − sin has h′ = cos − cos = 0 on an interval, so h is constant (proof chain: 3.a, derivatives of the usual functions, sign of the derivative), and h(0) = 0. Picture: `FunctionPlot` of g, which is the sine curve (help: sin, and the flat model sin² + cos²). Watch for «h′ = 0 so h = 0» without the value in 0 (`dv3_constant_forgotten`).
- `dv3Q3c` (direct): on ]−π/2 ; π/2[, cos x > 0, so √(1 + tan² x) = 1/cos x and g(x) = tan x · cos x = sin x. Picture: `FunctionPlot` of cos, positive on the interval (help: cos and sin). Watch for √(1/cos² x) = 1/cos x said without cos x > 0.

## Open questions

Words to check by the teacher (all `reviewed: false`):

- «تقصّ» for «traverse» (the curve crosses its tangent), «الانحناء» for the courbure / the way the curve bends, «تتنحّى» for f″ changing sign, «تولّي» in «h تولّي constante».
- «la composée» and «constante» kept in French inside derja sentences.
- «l'infini» in French inside derja («قدّام l'infini»).
- No «Bientôt» question in this exercise.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
