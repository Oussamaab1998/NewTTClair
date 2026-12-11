# bac2025p-si-ex4

- Index id: `4s-aa-bac-si-2025p4` (D128 batch D2, round 3). Question prefix `b25si4`.
- Chapters: `4s-si.continuite` (first), `4s-si.limites-de-fonctions`. A real bac paper: it keeps its section `sciences-informatique` and is not shared.
- Subject: analysis
- Source: Bac Sciences de l'informatique 2025, session principale, exercice 4 (6 points). Statement transcribed in `docs/bac/sciences-informatique/2025-principale-ex4.md`; our corrigé `docs/exercises/4s/4s-analyse-a/BAC_SI.md#exercice-b-si1` (checked by `check_bac_si.py`).
- Models in the app: `4s-m-ln-ex1` (limits, derivative, α encadrement), `bac2022p-ex4` A3 (unique solution by bijection, proof chain), `bac2024p-ex3` A3b (sign from monotony and α), `4s-exp-ex2` 2.b (vérifier une écriture), `3s-nombre-derive-ex4` 3a (letter lines), pack C `curve_draw` (no exercise uses it yet).
- Stage: 0 written; parallel batch, nothing new, defaults used.

## Stage 0: the plan

### The exercise, as printed

1) Soit g la fonction définie sur ]0, +∞[ par g(x) = 1 + 1/x − x − ln x.
 a) Calculer lim g(x) en 0⁺ et en +∞. b) Montrer que g est strictement décroissante sur ]0, +∞[. c) Montrer que l'équation g(x) = 0 admet dans ]0, +∞[ une unique solution α. Vérifier que 1,3 < α < 1,4. d) Déduire le tableau de signe de g sur ]0, +∞[.
2) f(x) = (x + ln x)e^(−x) sur ]0, +∞[, courbe 𝒞. a) lim f en 0⁺, interpréter. b) Vérifier que f(x) = (1 + ln x / x)/(eˣ/x). c) En déduire lim f en +∞, interpréter.
3) a) Montrer que f′(x) = e^(−x) g(x). b) Tableau de variation de f.
4) a) Montrer que f(α) > 0. b) f(x) = 0 a une unique solution β. c) Montrer que ln β = −β. d) Déduire que f′(β) = 1 + β.
5) Figure 2: A (abscisse α) and B (abscisse β) on 𝒞, and u⃗(1 ; 1 + β). T the tangent at B. Tracer T et 𝒞.

`statement`: none (the paper starts with «1)»). Part 1 opening pins g, part 2 opening pins f (D113 rule 1). Parts 3 to 5 are in part 2 (same function).

### The numbers (engine)

| value | engine | result |
|---|---|---|
| g(1,3), g(1,4) | `fn_encadrement` g = 1+1/x−x−ln(x), interval [1.3, 1.4] (builds only when the signs differ and g is monotone there) | ≈ 0,207 > 0 ; ≈ −0,022 < 0 |
| α | `rootValue` (lineLetters.ts) of g on [1.3, 1.4] | ≈ 1,390 |
| f(α) | `fn_variation` top read on f | ≈ 0,43 (written f(α) in the table: no closed form) |
| β | `rootValue` of x + ln x on [0.1, 1] | ≈ 0,567 |
| f′(β) | `letter_lines` constants β: e^(−β)(1+1/β−β−ln β) → 1+β checked at β | 1 + β ≈ 1,567 |
| T | `curve_draw` `tangentAt: "β"`, slope `1+β` checked against f′(β) | y = (1+β)(x−β), crosses Oy near −0,89 |

The corrigé values agree with the engine (no official correction read).

### Questions (16 board questions)

| id | paper | template | what he does | uses |
|---|---|---|---|---|
| b25si41a1 | 1.a (0⁺) | `fn_limit_lines` at 0 right, +∞, no FI | pick the reading (1/x → +∞, −ln x → +∞), line lim = +∞, interpret pick | – |
| b25si41a2 | 1.a (+∞) | `fn_limit_lines` at +∞, −∞, no FI | same: −x → −∞, −ln x → −∞, 1/x → 0 | – |
| b25si41b | 1.b | `fn_derivative` (inner 1/x of ln x) + closing pick | line g′(x) = 0 − 1/x² − 1 − 1/x = …, then the pick «three negative terms, so g′(x) < 0, g strictly decreasing» | – |
| b25si41c | 1.c | `fn_encadrement` (proof chain: continuous, strictly decreasing, bijection onto ℝ, 0 ∈ ℝ, signs at 1,3 and 1,4) | picks + the sign lines + 1,3 < α < 1,4 | 1a, 1b |
| b25si41d | 1.d | `fn_variation` on g (sign table read from monotony and g(α) = 0) | picks | 1b, 1c |
| b25si42a | 2.a | `fn_limit_lines` 0⁺ → −∞, interpret x = 0 (pick) | x + ln x → −∞, e^(−x) → 1 | – |
| b25si42b | 2.b | `fn_rewrite` `given` | lines from f(x) to the printed form (divide top and bottom by x) | – |
| b25si42c | 2.c | `fn_limit_lines` at +∞, value 0, `goals` = the 2.b form, interpret y = 0 | ln x / x → 0, eˣ/x → +∞ | 2b |
| b25si43a | 3.a | `fn_derivative` `given` (product rule; inner (x + ln x)′ = 1 + 1/x) | lines to e^(−x)(1 + 1/x − x − ln x) | – |
| b25si43b | 3.b | `fn_variation` on f, top f(α) | picks (sign of f′ = sign of g, ends −∞ and 0) | 1d, 2a, 2c, 3a |
| b25si44a | 4.a | `num_claim` (α + ln α)e^(−α) > 0, constant α | idea pick (α > 1 so ln α > 0), chain (α + ln α)e^(−α) > αe^(−α) > 0 | 1c |
| b25si44b | 4.b | `fn_variation` on f + proof chain (bijection of ]0, α] onto ]−∞, f(α)], 0 inside; on [α, +∞[ f > 0) | picks | 3b, 4a |
| b25si44c | 4.c | `letter_lines` constant β, ref ln β → −β | idea pick (e^(−β) ≠ 0 so β + ln β = 0), line ln β = −β | 4b |
| b25si44d | 4.d | `letter_lines` constant β, ref e^(−β)(1 + 1/β − β − ln β) → 1 + β | lines: replace ln β by −β, then e^(−β) by β | 3a, 4c |
| b25si45a | 5 (T) | `curve_draw` (pack C) grid x [−1, 4], y [−3, 3], step 0,5; place T: `tangentAt: "β"`, slope 1 + β | look pick, the grid placement, conclusion pick | 4b, 4d |
| b25si45b | 5 (𝒞) | `fn_sketch` | picks (asymptote x = 0, max at A, B on Ox, curve) | all |

«J'écris seul» on b25si45a: the solo sheet shows the keypad, not the grid (pack C «Left»); he writes the two points of T as a line «(T):(0,5;0)(1;1)», which the same judge reads.

### Pictures (help)

FunctionPlot of a model function near 0⁺ / +∞ (limits), TangentSlope for the derivatives, a sign line for the tables, FunctionPlot with a marked crossing for α and β (models with their own numbers), the grid (GridPlacer is the task itself).

### New for the app

Nothing. Owner's answer: parallel batch: nothing new, defaults used (2026-12-10).

## Decisions

Built 2026-12-10/11 (parallel batch, defaults, nothing new for the app). Generators: `b25si4/` in the batch's shared notes folder.

1. 1.a is two board questions (1.a1 at 0⁺, 1.a2 at +∞), like the ln model. 1.a2 has no asymptote: its interpret card says so.
2. 1.b: `fn_derivative` for g′, then a two-step proof chain (`p_dec`: g′ < 0, so g strictly decreasing) after the derivative card, instead of a `fn_relation` node.
3. 1.c: `fn_encadrement` (amplitude 1/10, printed «1,3 < α < 1,4») with the TVI proof; 1.d: `fn_variation` on g, picks only.
4. 2.b: `fn_rewrite` from the question's writing to f(x); 2.c uses that writing as the `goals` of `fn_limit_lines`.
5. 4.a: `num_claim` «(α + ln α)e^(−α) > 0» with α as a constant; the credited line is the chain «(α+ln(α))e^(-α) > α·e^(-α) > 0».
6. 4.b: picks + proof chain (bijection on ]0, α], f(α) > 0, f > 0 on [α, +∞[); no similar questions (the bac2022p model has none).
7. 4.c and 4.d: `letter_lines` with the constant β (g = x + ln x on [0,1 ; 1]); 4.d names g so «e^(-β)g(β)» reads.
8. 5 is two questions: 5.a places T on the grid (`curve_draw`, pack C: `tangentAt: β`, slope 1 + β), 5.b the curve (`fn_sketch`, picks + a FunctionPlot of f with A and B marked).
9. Help: 35 ladders written fresh (the copied ln/exp ladders did not fit a product with e^(−x), a maximum, or limits at +∞); 14 kept from the models with our own level 3.
10. Stage 4: question 5.a has no similar questions. The board cannot review a placement line in a similar question (`reviewLine` in src/method/frame.ts has no place branch), so a right tangent came back as «other». Put them back once that branch exists. Tutor notes moved to `TUTOR_NOTES['bac2025p-si-ex4']` (src/ai/packs/notes.ts).

## Tutor notes

English, for the AI teacher (copy into `TUTOR_NOTES['bac2025p-si-ex4']` at registration).

- **1.a1** lim g at 0⁺ = +∞: 1/x and −ln x both go to +∞, no indeterminate form. Picture: FunctionPlot of a model like 5 − ln x near 0⁺; the asymptote is x = 0.
- **1.a2** lim g at +∞ = −∞: −x and −ln x both go down, 1/x → 0. No asymptote. Picture: FunctionPlot of k(x) = 5 − 3x − ln x to the right.
- **1.b** g′(x) = −1/x² − 1 − 1/x < 0 (three negative terms), so g strictly decreasing. Common slips: (1/x)′ written +1/x², the minus before ln x lost. Picture: FunctionPlot of a decreasing model (m(x) = 2 − 3x − ln x).
- **1.c** TVI + strictly decreasing ⇒ unique α; g(1,3) > 0 > g(1,4). Picture: FunctionPlot of g's sign change with points at 1,3 and 1,4 (never print α's decimals beyond the paper).
- **1.d** g > 0 on ]0, α[, g < 0 on ]α, +∞[ (decreasing through zero). Picture: FunctionPlot with colorBySign on a model.
- **2.a** lim f at 0⁺ = −∞: x + ln x → −∞ and e^(−x) → 1 (not 0). Asymptote x = 0. Picture: FunctionPlot of (3 − ln x)e^(2x) near 0.
- **2.b** Verify the writing: dividing by eˣ/x is multiplying by x/eˣ. Valid for x > 0 only. No picture needed; show the lines.
- **2.c** lim f at +∞ = 0 via (1 + ln x/x)/(eˣ/x): top → 1, bottom → +∞. Asymptote y = 0 (zero is a number). Picture: FunctionPlot of 2 + 1/x with y = 2.
- **3.a** Product rule: f′ = (1 + 1/x)e^(−x) − (x + ln x)e^(−x) = e^(−x)g(x). Slips: one-term product derivative, (e^(−x))′ = +e^(−x). Picture: FunctionPlot of a product model.
- **3.b** sign f′ = sign g (e^(−x) > 0): f increases on ]0, α], decreases after; ends −∞ and 0; maximum f(α). Picture: FunctionPlot of (3 − x)eˣ with its maximum marked.
- **4.a** f(α) > 0: α > 1 so ln α > 0, and e^(−α) > 0. Do not use g(α) = 0 for f. Picture: FunctionPlot of ln with the point (1 ; 0).
- **4.b** Unique β: bijection of ]0, α] onto ]−∞, f(α)] containing 0; on [α, +∞[ f > 0. TVI alone is not enough. Picture: FunctionPlot of (1 + ln x)/x (same shape, root 1/e).
- **4.c** f(β) = 0 and e^(−β) ≠ 0 ⇒ β + ln β = 0 ⇒ ln β = −β (and β = e^(−β)). Picture: FunctionPlot of e^(−x) (never zero).
- **4.d** f′(β) = e^(−β)g(β); with ln β = −β, g(β) = 1 + 1/β and e^(−β) = β, so f′(β) = 1 + β. Exact equality: no calculator value.
- **5.a** T through B(β ; 0) with slope 1 + β ≈ 1,6: on the grid (step 0,5) place B near (0,5 ; 0), then advance 0,5 and rise about 0,8. GridPlacer is the board's own screen; TangentSlope on x² at 1 for another example.
- **5.b** Curve: asymptotes x = 0 and y = 0, max A(α ; f(α)) ≈ (1,4 ; 0,43), crosses Ox at B touching T, stays above Ox after A. Picture: FunctionPlot of 2 + ln(x − 1)/(x − 1) (asymptotes x = 1, y = 2).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
