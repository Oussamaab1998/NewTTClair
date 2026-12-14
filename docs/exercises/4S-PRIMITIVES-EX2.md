# 4s-primitives-ex2

- Chapters: `4s-m.primitives`, `4s-se.primitives`, `4s-st.primitives`, `4s-si.derivation-primitives` (shared, D128: no `section` line)
- Index id: `4s-aa-pri-2`; question prefix `pr2`
- Subject: analysis
- Source: our own exercise, `docs/exercises/4s/4s-analyse-a/PRIMITIVES.md#exercice-2` (check `check_primitives.py`: all 1393 checks pass)
- Models in the app: `4s-primitives-ex1` (tpl.primitive, pack C), `1s-sys-1` (sys_solve), `4s-derivabilite-ex2` dv2Q2a (fn_variation picks + proof chain), `3s-stsi-fonctions-ex3` (letter_lines with x and a, b, c)
- Builder scripts: shared notes folder, `pr2/` (`./run.sh <stage>`)
- Stage: 3 passes (2026-12-12), waits for registration (batch D5)

## Stage 0: the plan

### The exercise, as printed in the app

No `statement` (the paper starts with the function). One part, its opening:

> Soit f la fonction définie sur ]−1, +∞[ par f(x) = x²/√(x + 1).

1) Soit F la fonction définie sur ]−1, +∞[ par F(x) = (ax² + bx + c)√(x + 1), où a, b et c sont des réels.
   a) Montrer que pour tout x > −1, F′(x) = [5ax² + (4a + 3b)x + 2b + c] / (2√(x + 1)).
   b) Déterminer a, b et c pour que F soit une primitive de f sur ]−1, +∞[.
2) Soit H la primitive de f sur ]−1, +∞[ qui s'annule en 0.
   a) Exprimer H(x) en fonction de x.
   b) Sans calculer H(x), déterminer le sens de variation de H, puis le signe de H(x) suivant les valeurs de x.
3) En déduire une primitive sur ]−1, +∞[ de la fonction k définie par k(x) = (x² − 2)/√(x + 1).

### The questions (5), one board step each

| id | label | asks | uses | template | plan cards |
|---|---|---|---|---|---|
| `pr21a` | 1.a | F′(x) to the printed form | — | `letter_lines` (letters x on ]−1, +∞[, a, b, c; `derivativeOf`, `given`) | idea (pick: product rule) → compute (lines) → conclude (pick) |
| `pr21b` | 1.b | a, b, c | 1.a | `sys_solve` (unknowns a, b, c) | method (pick: F′ = f ⟺ numerators equal, identification) → solve (lines, to S = {(2/5 ; −8/15 ; 16/15)}) → conclude (pick: F(x)) |
| `pr22a` | 2.a | H(x) | 1.b | `primitive` (known: true, name H, condition H(0) = 0) | form (pick) → constant (line, bare value) → result (line) → conclude (pick) |
| `pr22b` | 2.b | sens de variation and signe of H, without H(x) | definition of H | `fn_variation` (no top: picks only) + proof chain | sign (pick: H′ = f ≥ 0) → ends (pick: H(0) = 0, from the statement) → table (proof chain, 3 steps) |
| `pr23` | 3 | a primitive of k | 1.b | `primitive` (name K, no constant: the paper asks for «une primitive», and the letter k is the function's name) | form (pick: k = f − 2/√(x + 1)) → primitive (line) → conclude (pick) |

### The numbers (engine probe of 2026-12-12, `pr2/c1.json`)

- 1.a `letter_lines`: ref (2ax + b)√(x + 1) + (ax² + bx + c)/(2√(x + 1)) is the x-derivative of (ax² + bx + c)√(x + 1) at sampled a, b, c (`derivativeOf` checked); the target equals the ref. «F′(x) = (2ax+b)sqrt(x+1)+…» support, then the target credit; (2ax + b)/(2√(x + 1)) and the root's ½ lost are named slips.
- 1.b `sys_solve` {5a = 2, 4a + 3b = 0, 2b + c = 0}: expect (2/5, −8/15, 16/15), the engine's. «a = 2/5», «3b = −8/5», «c = −2b» support; «S={(2/5;−8/15;16/15)}» credit; «b = 8/15» a slip.
- 2.a `primitive`: F₀ = (2/15)(3x² − 4x + 8)√(x + 1), F₀′ = f checked; F₀(0) = 16/15 (`fnAt`), so k = −16/15 and H(x) = (2/15)(3x² − 4x + 8)√(x + 1) − 16/15; +16/15 a named slip.
- 2.b: no line. H′ = f = x²/√(x + 1) ≥ 0, zero only at 0; H(0) = 0.
- 3 `primitive`: k = f − 2/√(x + 1), K(x) = F(x) − 4√(x + 1) = (2/15)(3x² − 4x − 22)√(x + 1); any constant credited; −2√(x + 1) a named slip.

### Known slips (own file, `mut.pr2_*`)

`pr2_product_as_product` ((uv)′ = u′v′), `pr2_sqrt_half` ((√(x + 1))′ = 1/√(x + 1)), `pr2_coef_sign` (b = 8/15), `pr2_constant_sign` (H = F + 16/15), `pr2_root_half` (primitive of 2/√(x + 1) = 2√(x + 1)); pick-card slips `pr2_no_identification`, `pr2_condition_on_f`, `pr2_sign_from_f`, `pr2_increasing_positive`.

### Facts and pictures (D113)

- 1.a: product rule; picture `TangentSlope` on a model in its own numbers.
- 1.b: two polynomials equal for every x ⟺ same coefficients; picture `FunctionPlot` of two model curves that coincide.
- 2.a: the condition picks one curve of the family; `FunctionPlot` with a `point` marker at the condition.
- 2.b: a function that climbs and passes through 0 at x₀ is negative before, positive after; `FunctionPlot` of a model increasing function through (x₀, 0) with its point.
- 3: k = f − 2·1/√(x + 1): the primitive of a difference; `TangentSlope` on a model.

### The «J'écris seul» sheet

1.a, 1.b, 2.a, 3 are lines; 2.b is picks and a proof («Ma copie» sentences from the cards' `copy`).

### New for the app

Nothing. 2.b has no similar questions (picks only, as dv2Q2a).

### Owner's answer

Parallel batch: nothing new, defaults used.

## Decisions

- 1.a uses `letter_lines` with `derivativeOf` (pack B1, `have:line.param`) instead of `fn_derivative`: the line holds x and a, b, c.
- 1.b's system is not printed: the method pick names the identification, then he writes the equations himself (each is a support line).
- 3 is named K and has no `constant`, because the only constant letter the board reads (k) is the paper's function name.

## Tutor notes

One per question (English, for the model): the picture that helps and the component that draws it.

- `pr21a` (1.a, F′ with the letters a, b, c): `TangentSlope` on a model w(x) = (x² + 3)√x (name w, x₀ = 1): the product rule, then everything over 2√x gives (5x² + 3)/(2√x). The letters a, b, c are numbers: never derive them, never give them values here. Watch for (uv)′ = u′v′ and for (√(x + 1))′ = 1/√(x + 1) (the one half lost). «Montrer que» means the calculation: the printed form copied alone is not credited. Do not say F is a primitive yet (a, b, c unknown).
- `pr21b` (1.b, a, b, c by identification): `FunctionPlot` of a model p(x) = 3x² − 7 (name p): two expressions equal for every x have the same coefficients. The fact: F′ = f with f written over 2√(x + 1), so the numerators 5ax² + (4a + 3b)x + 2b + c and 2x² are equal for all x > −1, which gives three equations. Watch for x² instead of 2x² (denominators not made equal), for one value of x only, and for b = +8/15. The final line is the triplet S = {(2/5 ; −8/15 ; 16/15)}.
- `pr22a` (2.a, H(0) = 0): `FunctionPlot` of a model W(x) = (x + 5)√(x + 1) (value 5 at 0) and of W − 5 (name V, value 0 at 0), marker `point` at 0: the condition picks one curve of the family. F(0) = 16/15 (√1 = 1, 8 × 2/15), so k = −16/15. Watch for H = F (F(0) is not 0), k = +16/15, and k added to f. The constant line takes the bare value («−16/15»), not «k = …».
- `pr22b` (2.b, variation and sign without H(x)): `FunctionPlot` of a model g(x) = x³ − 8 (name g, `colorBySign`, point at 2): it climbs and crosses zero once, negative before, positive after. The facts: H′ = f because H is a primitive (no derivative to compute), x² ≥ 0 and √(x + 1) > 0, zero only at 0, so H strictly increasing; H(0) = 0 from the statement. Watch for deriving H(x) again, for x² read as negative when x < 0, for f(0) = 0 confused with H(0) = 0, and for «increasing, so positive».
- `pr23` (3, a primitive of k): `TangentSlope` on a model w(x) = 6√(x + 2) (name w, x₀ = 2): its slope is 3/√(x + 2). The fact: k(x) = f(x) − 2/√(x + 1) (each term of the numerator keeps the denominator), and a primitive of 1/√(x + 1) is 2√(x + 1), so K = F − 4√(x + 1). Watch for k = f − 2, the primitive of the numerator over the primitive of the denominator, and 2√(x + 1) instead of 4√(x + 1). Any constant is fine (the paper asks «une primitive»); the letter k is the function, so the primitive is named K.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
