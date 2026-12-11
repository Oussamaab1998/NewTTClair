# 4s-derivabilite-ex1

- Chapters: `4s-se.derivabilite` (first), `4s-m.derivabilite`, `4s-st.derivabilite`, `4s-si.derivation-primitives` (D128 sharing: no `section` line; no sin/cos/tan, as SI shares it; f″ and inflexion are in every section's B2 chapter, `docs/content/SHARING.md`)
- Subject: analysis
- Source: our own exercise, `4s-aa-der-1` in `docs/exercises/4s/4s-analyse-a/DERIVABILITE.md` (Exercice 1). Gap map rows: `docs/content/b1/4s-analyse-a.json`, `exercise` = `4s-aa-der-1` (12 rows, all `ok`, no `extend`).
- Models in the app: `3s-asymptotes-ex5` (√ function, conjugate rewrite, asymptote limit + relation, sketch), `4s-derivabilite-ex2` (fn_derivative, fn_relation), `bac2023c-ex3` (limit of a rate at a bound, variation table), `3s-nombre-derive-ex5` nd5Q5b2 (tangent to a √ curve), pack C `analysis_small` (inflection).
- Batch D2, round 1 (`docs/content/D_BATCH2.md`). Question-id prefix: `dv1`.
- Stage: 0 (parallel batch: nothing new, defaults used).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur [2, +∞[ par f(x) = 2 + √(x² − 4), et 𝒞_f sa courbe dans un repère orthonormé (O, i⃗, j⃗).

1) a) Montrer que pour tout x > 2, (f(x) − f(2))/(x − 2) = √((x + 2)/(x − 2)).
   b) f est-elle dérivable à droite en 2 ? Interpréter graphiquement le résultat.
2) a) Justifier que f est dérivable sur ]2, +∞[ et calculer f′(x).
   b) Dresser le tableau de variation de f.
3) a) Montrer que pour tout x ≥ 2, f(x) − (x + 2) = −4 / (√(x² − 4) + x).
   b) En déduire que la droite Δ : y = x + 2 est une asymptote à 𝒞_f au voisinage de +∞, et préciser la position de 𝒞_f par rapport à Δ.
4) Donner une équation de la tangente T à 𝒞_f au point d'abscisse 5/2.
5) a) Montrer que pour tout x > 2, f″(x) = −4 / ((x² − 4)√(x² − 4)). 𝒞_f admet-elle un point d'inflexion ?
   b) Montrer que pour tout x ≥ 2, f(x) − ((5/3)x − 2/3) = −4(2x − 5)² / [3(3√(x² − 4) + 5x − 8)].
   c) En déduire la position de 𝒞_f par rapport à T.
6) Tracer Δ, T et 𝒞_f.

In the JSON: no `statement`; one paper part whose `intro` holds the function as a `math` line (pinned on the board, D113 rule 1).

### The questions: one app question per board step (13)

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `dv1Q1a` | `fn_rewrite` on ]2, +∞[ (`on`, pack 0) | idea, rewrite, conclude | idea: f(2) = 2, then √((x − 2)(x + 2)) and x − 2 = √((x − 2)²) because x − 2 > 0 (pick); the line (2 + √(x² − 4) − 2)/(x − 2) = √(x² − 4)/(x − 2) = √((x + 2)/(x − 2)); conclusion «for every x > 2» (pick) | — |
| 1.b | `dv1Q1b` | `fn_limit_lines`, body (f(x) − 2)/(x − 2), at 2⁺, value +∞, goal √((x + 2)/(x − 2)) | rewrite, limit, interpret | lim(x→2⁺) of the rate = lim √((x + 2)/(x − 2)) (line); = +∞ (line); not derivable on the right, demi-tangente verticale at A(2 ; 2) (pick) | dv1Q1a |
| 2.a | `dv1Q2a` | `fn_derivative` on ]2, +∞[ | rule, inner, derive | the rule (√u)′ = u′/(2√u) with u > 0 on ]2, +∞[ (pick); u′(x) = 2x (line); f′(x) = 0 + 2x/(2√(x² − 4)) = x/√(x² − 4) (line) | — |
| 2.b | `dv1Q2b` | `fn_variation` | sign, ends, table | f′(x) > 0 on ]2, +∞[ (pick); f(2) = 2 and lim(+∞) f = +∞ (pick); the table: strictly increasing from 2 to +∞, a double bar ‖ under f′ at 2 (pick) | dv1Q1b, dv1Q2a |
| 3.a | `dv1Q3a` | `fn_rewrite` on [2, +∞[, given | idea, rewrite, conclude | idea: multiply by the conjugate √(x² − 4) + x, which is > 0 (pick); the line 2 + √(x² − 4) − (x + 2) = √(x² − 4) − x = (x² − 4 − x²)/(√(x² − 4) + x) = −4/(√(x² − 4) + x); conclusion (pick) | — |
| 3.b | `dv1Q3b1` | `fn_limit_lines`, body f(x) − (x + 2), at +∞, value 0, given | rewrite, limit, interpret | lim(f(x) − (x + 2)) = lim −4/(√(x² − 4) + x) (line); = 0 (line); Δ : y = x + 2 is an asymptote at +∞ (pick) | dv1Q3a |
| 3.b | `dv1Q3b2` | `fn_relation` f(x) − (x + 2) < 0 on [2, +∞[ | rewrite, compare, conclude | the difference written with 3.a (line); −4/(√(x² − 4) + x) < 0 (line); 𝒞_f is below Δ (pick) | dv1Q3a |
| 4 | `dv1Q4` | `fn_tangent` at 5/2 | slope, value, line | f′(5/2) = (5/2)/√(25/4 − 4) = (5/2)/(3/2) = 5/3 (line); f(5/2) = 2 + 3/2 = 7/2 (line); T : y = (5/3)(x − 5/2) + 7/2 = (5/3)x − 2/3 (line) | dv1Q2a |
| 5.a | `dv1Q5a1` | `fn_derivative` of f′ with `derivative: "f''"`, given | rule, inner, derive | the quotient rule (u/v)′ = (u′v − uv′)/v² (pick); v′(x) = (√(x² − 4))′ = x/√(x² − 4) (line); f″(x) = (1·√(x² − 4) − x · x/√(x² − 4))/(√(x² − 4))² = … = −4/((x² − 4)√(x² − 4)) (line) | dv1Q2a |
| 5.a | `dv1Q5a2` | `analysis_small`, `ask: "inflection"`, `none` (f″ < 0 on ]2, +∞[) | idea, sign, conclude | idea: an inflection point needs f″ to change sign (pick, card key `point`); f″(x) < 0 on ]2, +∞[: numerator −4, denominator > 0 (pick); no inflection point: f″ never changes sign (pick) | dv1Q5a1 |
| 5.b | `dv1Q5b` | `fn_rewrite` on [2, +∞[, given | idea, rewrite, conclude | idea: write the difference as √(x² − 4) − (5x − 8)/3, then multiply by the conjugate, 5x − 8 > 0 (pick); the line ending on −4(2x − 5)²/[3(3√(x² − 4) + 5x − 8)]; conclusion (pick) | dv1Q4 |
| 5.c | `dv1Q5c` | `fn_relation` f(x) − ((5/3)x − 2/3) ≤ 0 on [2, +∞[ | rewrite, compare, conclude | the difference written with 5.b (line); the quotient ≤ 0 (line); 𝒞_f is below T and touches it only at (5/2 ; 7/2) (pick) | dv1Q5b |
| 6 | `dv1Q6` | `fn_sketch` | start, asym, tan (card keys `symmetry`, `asymptote`, `top`) | three picks: the curve starts at A(2 ; 2) going up vertically; it goes toward Δ from below; it touches T at (5/2 ; 7/2) and stays below it. An extra shows the curve with Δ and T (`FunctionPlot`) | all |

### Pack C pieces

`analysis_small` (inflection) is used in `dv1Q5a2` with `none: {on: ]2, +∞[, sign: "-"}` and `at: 3` (the template needs a point; with `none`, no point node is made). It has only two picks (`sign`, `conclude`); a plan needs three cards, so an idea card was added on the unused card key `point` (id `c_idea`). `curve_draw` is NOT used: the paper's question 6 asks to draw the curve, and `fn_sketch` (three picks + a picture) covers it as in `3s-asymptotes-ex5`. So the « J'écris seul » sheet question does not arise (no placement step).

### The numbers (engine, probed on 2026-12-08 with `buildGraphFor` and `evaluateLine`)

- `fn_rewrite` 1.a on ]2, +∞[: `(2+sqrt(x^2-4)-2)/(x-2)=sqrt(x^2-4)/(x-2)=sqrt((x+2)/(x-2))` credit.
- `fn_limit_lines` 1.b: `lim(x→2⁺)(f(x)-2)/(x-2)=lim(x→2⁺)sqrt((x+2)/(x-2))` credit (rewrite), `lim(x→2⁺)sqrt((x+2)/(x-2))=+∞` credit.
- `fn_derivative` 2.a: target x/√(x² − 4) confirmed; `v'(x)=2x` credit; `0+2x/(2sqrt(x^2-4))=x/sqrt(x^2-4)` credit (the bare result is «skipped», a line must start from the rule).
- `fn_variation` builds; f(2) = 2 (`fnAt`).
- `fn_rewrite` 3.a: the conjugate chain credit.
- `fn_limit_lines` 3.b: `lim(x→+∞)(f(x)-(x+2))=lim(x→+∞)-4/(sqrt(x^2-4)+x)` credit, `lim(x→+∞)-4/(sqrt(x^2-4)+x)=0` credit.
- `fn_relation` 3.b: rewrite line and `-4/(sqrt(x^2-4)+x)<0` credit.
- `fn_tangent` 5/2: f′(5/2) = 5/3 (engine), f(5/2) = 7/2, T : y = (5/3)x − 2/3; `5/3(x-5/2)+7/2=5/3x-2/3` credit.
- `fn_derivative` f″ (expr = f′, `derivative: "f''"`): target −4/((x² − 4)√(x² − 4)) confirmed; `(1*sqrt(x^2-4)-x*x/sqrt(x^2-4))/(sqrt(x^2-4))^2=((x^2-4)-x^2)/((x^2-4)sqrt(x^2-4))=-4/((x^2-4)sqrt(x^2-4))` credit.
- `analysis_small` inflection: f″ checked against the numeric second derivative on ]2, +∞[; no sign change of f″ there.
- `fn_rewrite` 5.b: the chain to −4(2x − 5)²/(3(3√(x² − 4) + 5x − 8)) credit on [2, +∞[.
- `fn_relation` 5.c: `-4(2x-5)^2/(3(3sqrt(x^2-4)+5x-8))≤0` credit.
- The corrigé agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **Q1a** Fact: for x > 2, x − 2 = √((x − 2)²), so the two roots join in one. Picture: `FunctionPlot` of a model rate. Slip: √(x² − 4) split as √(x²) − √4 (own `dv1_sqrt_split`).
- **Q1b** Fact: a rate going to +∞ means no derivative, and a vertical half-tangent. Picture: `FunctionPlot` of a model √(x − 1) near its start with the vertical tangent. Slips: +∞ read as «derivable with number +∞» (own `dv1_inf_as_number`), half-tangent horizontal (own `dv1_tangent_horizontal`).
- **Q2a** Fact: (√u)′ = u′/(2√u), only where u > 0 (so ]2, +∞[, not 2). Picture: `FunctionPlot` of √x with a `TangentSlope`. Slips: the 2 forgotten (own `dv1_sqrt_half`), u′ forgotten (own `dv1_sqrt_inner`).
- **Q2b** Fact: x > 0 and the root > 0, so f′ > 0; at 2 the table has the double bar. Picture: `FunctionPlot` of f. Slip: f′(2) = 0 read in the table (own `dv1_bar_as_zero`).
- **Q3a** Fact: (a − b)(a + b) = a² − b² removes the root. Picture: none on the board (the help draws a model). Slips: the sign lost in (x² − 4) − x² (own `mut.dv1_conj_sign`, a line slip), a wrong conjugate (own `dv1_conj_wrong`).
- **Q3b1** Fact: −4 over a sum going to +∞ goes to 0. Picture: f and Δ getting close (`FunctionPlot`). Slip: the limit 0 read as «horizontal asymptote y = 0» (own `dv1_zero_as_horizontal`).
- **Q3b2** Fact: −4 < 0 and the denominator > 0. Picture: f below Δ. Slip: «below» and «above» swapped (own `dv1_position_swap`).
- **Q4** Fact: T : y = f′(a)(x − a) + f(a). Picture: `TangentSlope` at a model point. Slip: `tangent_sign` (library).
- **Q5a1** Fact: f″ = (f′)′, here a quotient. Picture: `FunctionPlot` of f′ going down. Slip: `quotient_sign` (library), v′ written 1/(2√(x² − 4)) (own `dv1_sqrt_inner`).
- **Q5a2** Fact: an inflection point needs f″ to change sign. Picture: `FunctionPlot` of f (bending one way all along). Slip: «f″ ≠ 0 means there is an inflection point» (own `dv1_inflection_nonzero`).
- **Q5b** Fact: the same conjugate as 3.a, with 3 in front. Slip: `mut.dv1_conj_sign`.
- **Q5c** Fact: a square is ≥ 0, so −4(2x − 5)² ≤ 0, equal 0 only at 5/2. Picture: f under T touching at one point. Slip: strict «<» everywhere (library `ineq_strict` as a card).
- **Q6** Fact: put together 1.b, 2.b, 3.b, 4, 5.c. Picture: the extra `FunctionPlot` of f with the points A(2 ; 2) and (5/2 ; 7/2) (FunctionPlot has no oblique-line marker, so Δ and T are not drawn).

Similar questions: one same-structure and one twist for each line question (g(x) = 1 + √(x² − 9) on [3, +∞[; h(x) = √(x² − 2x) on [2, +∞[ for 1.a/1.b/2.a, h(x) = √(x² + 9) with h(x) − x = 9/(√(x² + 9) + x) for 3.a/3.b and for the tangent and f″), values checked by the engine. Q2b, Q5a2, Q6 (picks only) have none.

### New for the app

Nothing new. Every template, line kind and component exists (pack 0, C). New slips and their «Mes erreurs» words go in our own misconceptions file.

### Owner's answer

parallel batch: nothing new, defaults used (in the four chapters of the row; derja + simple-French twins, `reviewed: false`).

## Decisions

- 13 board questions for the paper's 6: 1.b, 3.b and 5.a are each split in two (limit then position; f″ then inflection), as the plan table says.
- Q4 uses only the slope, value and line cards of `fn_tangent` (no extra cards).
- Q5a2 (`analysis_small` inflection) has an added idea card on the template key `point`; its route has three lines and its method card three steps (the template minimums).
- Q6 picture: f with points A and (5/2 ; 7/2) only; Δ and T are named in the picks, not drawn (no oblique-line marker in `FunctionPlot`).
- `curve_draw` not used; `fn_sketch` covers question 6.
- Help models never use f or the similar questions' functions: k(x) = √(x² − 16) from 4, g(x) = √(x − 1), p(x) = √(x² + 7) (tangent at 3: p(3) = 4, p′(3) = 3/4, T : y = 3/4 x + 7/4, p(x) − T = 7(x − 3)²/(4(4√(x² + 7) + 3x + 7)) ≥ 0), c(x) = x³ for the inflection idea.

## Open questions

- Words for the teacher (all `reviewed: false`): «la quantité conjuguée», «demi-tangente verticale», «point d'inflexion», «la concavité», «تتنحّى» (s'annule), «واقفة / راقدة» for vertical / horizontal, «تتلوى» (se courbe), «يتمسّو» (se touchent), «لوّج على» (cherche).
- No «Bientôt» question.

## Tutor notes (stage 4, for `TUTOR_NOTES['4s-derivabilite-ex1']`, hybridOnly)

One note per question (stage 4 copies them into `TUTOR_NOTES` in `src/ai/packs/notes.ts`).

- `dv1Q1a` (the rate as one root): f(x) = 2 + √(x² − 4) on [2, +∞[, f(2) = 2; for x > 2, (f(x) − 2)/(x − 2) = √(x² − 4)/(x − 2) = √((x + 2)/(x − 2)) because x − 2 = √((x − 2)²) when x − 2 > 0. Picture: the model rate √((x + 4)/(x − 4)), `FunctionPlot` (help). Watch for √(x² − 4) split as x − 2 and for the bound x = 2 included.
- `dv1Q1b` (limit of the rate at 2⁺, interpretation): √((x + 2)/(x − 2)) → +∞, so f is not derivable at 2 on the right and 𝒞_f has a vertical half-tangent at A(2 ; 2). Picture: the board extra `FunctionPlot` of f near 2; help: model √(x − 1) and the model rate, `FunctionPlot`. Watch for «f′(2) = +∞» said as a number and for a horizontal half-tangent.
- `dv1Q2a` (f′(x)): (√u)′ = u′/(2√u) with u = x² − 4, u′ = 2x, so f′(x) = x/√(x² − 4) on ]2, +∞[ only. Picture: `TangentSlope` on the model √(x² + 7) and `FunctionPlot` of its derivative (help). Watch for the 2 under the root forgotten and for u′ forgotten.
- `dv1Q2b` (variation table): x > 0 and the root > 0 so f′ > 0 on ]2, +∞[; f(2) = 2, f → +∞; double bar for f′ at 2. Picture: the board extra `FunctionPlot` of f; help: model k(x) = 1 + √(x² − 16). Watch for f′(2) = 0 written in the table.
- `dv1Q3a` (f(x) − (x + 2) with the conjugate): √(x² − 4) − x = ((x² − 4) − x²)/(√(x² − 4) + x) = −4/(√(x² − 4) + x), the denominator > 0 on [2, +∞[. Picture: `FunctionPlot` of the model difference 7/(√(x² + 7) + x) (help). Watch for the sign of −4 lost and for a wrong conjugate.
- `dv1Q3b1` (limit at +∞, asymptote): −4/(√(x² − 4) + x) → 0, so Δ : y = x + 2 is an oblique asymptote at +∞. Picture: the board extra `FunctionPlot` of the difference; help: the model p and its difference. Watch for the numerator sent to infinity and for «y = 0 asymptote».
- `dv1Q3b2` (position with Δ): −4 < 0 and the denominator > 0, so f(x) − (x + 2) < 0: 𝒞_f below Δ on [2, +∞[. Picture: `FunctionPlot` of the model difference (help). Watch for above/below swapped and for ≤ instead of <.
- `dv1Q4` (tangent at 5/2): f′(5/2) = (5/2)/(3/2) = 5/3, f(5/2) = 2 + 3/2 = 7/2, T : y = 5/3 (x − 5/2) + 7/2 = 5/3 x − 2/3. Picture: `TangentSlope` on the model p at 3 (help). Watch for x + a instead of x − a and for f(a) forgotten.
- `dv1Q5a1` (f″(x)): quotient rule on x/√(x² − 4), v′ = x/√(x² − 4), f″(x) = −4/((x² − 4)√(x² − 4)) on ]2, +∞[. Picture: `FunctionPlot` of the model p″ = 7/((x² + 7)√(x² + 7)) (help). Watch for u′v − uv′ swapped (sign) and v′ = 1/(2√(x² − 4)).
- `dv1Q5a2` (inflection): −4 < 0 and the denominator > 0, f″ < 0 on ]2, +∞[ and never changes sign: no inflection point. Picture: the board extra `FunctionPlot` of f; help: c(x) = x³ (an inflection) and p (none). Watch for «f″ ≠ 0 so inflection» and for confusing f′ and f″.
- `dv1Q5b` (f(x) − T with the conjugate): f(x) − (5/3 x − 2/3) = −4(2x − 5)²/(3(3√(x² − 4) + 5x − 8)), valid on [2, +∞[ since 5x − 8 > 0. Picture: `FunctionPlot` of the model gap √(x² + 7) − (3x + 7)/4 (help). Watch for the sign lost in the numerator.
- `dv1Q5c` (position with T): −4(2x − 5)² ≤ 0, zero only at 5/2, so 𝒞_f is below T and touches it only at (5/2 ; 7/2). Picture: the board extra `FunctionPlot` of the difference; help: the model gap and `TangentSlope`. Watch for the strict < and for the contact point forgotten.
- `dv1Q6` (sketch): start at A(2 ; 2) going up vertically, f increasing, below Δ and getting close at +∞, touching T at (5/2 ; 7/2) and below it. Picture: the board extra `FunctionPlot` of f with the two points (Δ and T are not drawn); help: g = √(x − 1), p with y = x and with its tangent. Watch for a horizontal start and for the curve above Δ.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
