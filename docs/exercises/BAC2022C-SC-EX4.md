# bac2022c-sc-ex4

- Chapter: `4s-se.fonction-logarithme` (Fonction logarithme népérien, year 4s, sciences-experimentales). A real bac paper: it keeps its section and is not shared (D_BATCH3 round 2).
- Index id: `4sab-bac-se-ln`. Question prefix: `b22cse4`.
- Subject: analysis
- Source: Bac Sciences expérimentales 2022, session de contrôle, exercice 4 (7 points). Statement transcribed in `docs/bac/sciences-experimentales/2022-controle-ex4.md`; our corrigé in `docs/exercises/4s/4s-analyse-b/BAC_SE.md#exercice-b2`, checked by `check_bac_se.py`.
- Model in the app: `bac2022p-sc-ex4` (same section, built the same day with the same generators), `4sab-int-5` (the area screen), `bac2022c-ex4` (words).
- Generators: shared notes folder, `b22cse4/` (`run.sh <stage>`).
- Stage: 3 (stages 1 to 3 pass with `--fast`), waiting to be registered.

## Stage 0: the plan

### The exercise, as printed

On considère la fonction f définie sur ]0, +∞[ par f(x) = x ln x − ½ ln²x. On désigne par (ζ) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

1. a) Montrer que lim_{x→0⁺} f(x) = −∞. Interpréter le résultat. b) Montrer que lim_{x→+∞} f(x) = +∞. c) Montrer que (ζ) admet, au voisinage de +∞, une branche parabolique de direction (O, j⃗).
2. a) Montrer que pour tout x > 0, f′(x) = 1 + (x − 1) ln x / x. b) Montrer que pour tout x > 0, (x − 1) ln x ≥ 0. c) Dresser le tableau de variation de f.
3. Montrer que la tangente (T) à (ζ) au point d'abscisse 1 a pour équation y = x − 1.
4. On pose g(x) = f(x) − x + 1 (x > 0); son tableau de variation est donné (g croissante de −∞ à +∞). a) Calculer g(1) et en déduire le signe de g(x). b) En déduire que A(1, 0) est un point d'inflexion de (ζ). c) Montrer que g(x) = 1 admet une unique solution α et que α ∈ ]3,3 ; 3,4[.
5. Δ : y = x. a) Montrer que Δ coupe (ζ) uniquement au point d'abscisse α. b) Tracer (T), Δ et (ζ).
6. a) Montrer que f réalise une bijection de ]0, +∞[ sur ℝ. b) Tracer la courbe (Γ) de f⁻¹.
7. 𝒜 = aire de la partie limitée par (Γ) et les droites y = 1, y = e et x = 0. a) Montrer que ∫₁ᵉ x ln x dx = (e² + 1)/4. b) Montrer que u(x) = x ln²x − 2x ln x + 2x est une primitive de ln²x. c) Montrer que 𝒜 = (e² − 2e + 5)/4.

In the JSON: no `statement`; the opening (f and (ζ)) is the part's `intro`, with f as a `math` line (rule 1). Two parts: «Partie 1» (questions 1 to 6), «Partie 2: l'aire» (question 7, intro repeats f and adds 𝒜). Question 4's opening (g and its table, in words) is in the 4.a wording.

### The numbers (engine)

Every value is checked when the graph is built (`buildGraphFor`, probe `b22cse4/probe.ts`):

| value | engine | result |
|---|---|---|
| lim f in 0⁺ | `fn_limit_lines` at 0 right | −∞ |
| lim f, lim f(x)/x in +∞ | `fn_limit_lines` (rewrite x ln x(1 − ½ ln x/x), then ln x − ½ ln²x/x) | +∞, +∞ |
| f′ | `fn_derivative` (central differences) | 1 + (x − 1) ln x / x |
| (x − 1) ln x ≥ 0 on ]0, +∞[ | `fn_relation` (holdsOn) | true |
| f(1), f′(1), (T) | `fn_tangent` | 0, 1, y = x − 1 |
| g(1) | `fn_variation` on g | 0 |
| inflexion at 1 | `analysis_small` inflection `by: tangent` | f − (x − 1) changes sign at 1 |
| α | `fn_encadrement` on h(x) = g(x) − 1 = f(x) − x, [3,3 ; 3,4], amplitude 1/10 | h(3,3) ≈ −0,073 < 0 < h(3,4) ≈ 0,012; α ≈ 3,386 |
| f(x) = x ⇔ x = α | `fn_equiv` with constant α | same solution set on ]0, +∞[ |
| bijection onto ℝ | `reciprocal` bijection, ends −∞ / +∞ | confirmed |
| Γ through (0, 1) | `reciprocal` mirror, f(1) = 0 | 0 |
| ∫₁ᵉ x ln x dx | `int_parts` u = ln x, v = x²/2, boundary e²/2, rest (e² − 1)/4 | (e² + 1)/4 |
| u′ = ln²x | `fn_derivative` on u | ln²x |
| 𝒜 | `int_value` (`known`, region ζ / axe, x = 1..e) | (e² − 2e + 5)/4 ≈ 1,738 |

Our corrigé agrees everywhere; no official correction was read.

### The questions, steps and board

Each question: text step, then a method step (plan of 3 to 5 cards, read, lines and picks, paper, recipe, two similar questions).

| Q | Template, cards | He writes / picks | Uses |
|---|---|---|---|
| 1.a | `fn_limit_lines` (rewrite pick, limit line, interpret pick) | the terms (x ln x → 0, ln²x → +∞); lim line; x = 0 asymptote verticale | — |
| 1.b | `fn_limit_lines` (rewrite line, limit line, interpret pick) | f(x) = x ln x (1 − ½ ln x / x); lim line; no horizontal asymptote | — |
| 1.c | `fn_limit_lines` `body: f(x)/x` (rewrite line, limit line, interpret pick) | f(x)/x = ln x − ½ ln²x/x; lim = +∞; branche parabolique (O, j⃗) | 1.b |
| 2.a | `fn_derivative` (rule pick, inner line, derive line) | (ln²x)′ = 2 ln x / x; f′(x) to the printed form | — |
| 2.b | `fn_relation` (rewrite pick: the two cases, compare line, conclude pick) | x ≤ 1 / x ≥ 1 signs as picks; the claim line | — |
| 2.c | `fn_variation` (sign pick, top line f(1) = 0, ends pick, table pick) | f′ ≥ 1 > 0; f(1); the ends from 1.a, 1.b; the table | 1, 2.a, 2.b |
| 3 | `fn_tangent` (slope line, value line, line) | f′(1) = 1, f(1) = 0, y = x − 1 | 2.a |
| 4.a | `fn_variation` on g (top line, sign pick, table pick) | g(1) = 0; g < 0 then g > 0 | 4 table |
| 4.b | `analysis_small` inflection `by: tangent` (sign pick, point pick, conclude pick) | g = f − (x − 1) changes sign at 1: (ζ) crosses (T) | 3, 4.a |
| 4.c | `fn_encadrement` on h = g − 1 (tvi pick, signs lines, frame line, conclude pick) | h(3,3) < 0, h(3,4) > 0, 3,3 < α < 3,4 | 4 table |
| 5.a | `fn_equiv` with constant α (rewrite pick, solve line, conclude pick) | f(x) = x ⇔ g(x) = 1 ⇔ x = α | 4.c |
| 5.b | `fn_sketch` (symmetry pick «pas de symétrie», asymptote pick, top line f(1) = 0) | the facts before drawing; the drawing is on paper | 1, 3, 5.a |
| 6.a | `reciprocal` bijection (monotone pick, start / end limit lines, image pick, conclude pick) | lim in 0⁺, lim in +∞, J = ℝ | 1, 2.c |
| 6.b | `reciprocal` mirror (symmetry pick, point line f(1) = 0, conclude pick) | Γ symmetric of ζ by Δ; Γ through (0, 1); asymptote y = 0 in −∞ (pick) | 6.a |
| 7.a | `int_parts` (choice pick, du, v, boundary, rest, result lines; conclude pick off the plan) | u = ln x, v = x²/2, boundary e²/2, rest (e² − 1)/4, I = (e² + 1)/4 | — |
| 7.b | `fn_derivative` on u (rule pick, inner line, derive line) | (x ln²x)′ = ln²x + 2 ln x; u′(x) = ln²x | — |
| 7.c | `int_value` `known` + `region` (region line on `comp.AreaUnderCurve`, form pick: the symmetry, value line, conclude pick) | the region under (ζ) from x = 1 to e; 𝒜 = ∫₁ᵉ f = (e² + 1)/4 − ½(e − 2) | 6.b, 7.a, 7.b |

Pictures (help and extras, read-only): `FunctionPlot` of models (ln near 0, x ln x, ln²x), `TangentSlope` on a model, `AreaUnderCurve` read-only for 7.c (as `4sab-int-5`). Every model has its own letter and numbers.

### What is new for the app

Nothing. Parallel batch: nothing new, defaults used. Choices made with existing pieces (deviations from the gap map notes):

- 2.b: no ProofChain on the board (the board has none); the two cases are picks on the rewrite card and the claim line `(x−1)ln(x) ≥ 0` is the closing line (`given` off, since the picks carry the work).
- 4.c: the engine's encadrement compares to 0, so the line is on h(x) = g(x) − 1 = f(x) − x (the card says «g(x) = 1 ⇔ g(x) − 1 = 0»); the signs are h(3,3) < 0 < h(3,4).
- 6.b: `reciprocal` mirror features only check horizontal asymptotes of f; f's vertical asymptote x = 0 (→ Γ's y = 0 in −∞) is a pick, its truth written in content.
- 7.c: `int_value` with `known: true` (the primitive comes from 7.a and 7.b, not one F); the integral name is I in the args, 𝒜 in the words.
- The solo sheet: every line step is a keypad line; the region step of 7.c shows the AreaUnderCurve on the board (the sheet shows the keypad there, as in `4sab-int-5`).

### Owner's answer

2026-12-11: yes to batch D3 (coordinator). Parallel batch: nothing new, defaults used.

## Tutor notes

For `TUTOR_NOTES['bac2022c-sc-ex4']` at stage 4 (English, for the model, `hybridOnly: true`). f(x) = x ln x − ½ ln²x on ]0, +∞[, curve (ζ). Every picture is drawn with a model of its own numbers, never the question's.

- **b22cse4Q1a (lim f at 0⁺).** x ln x → 0 (cours) and ln²x → +∞ (a square is positive), so f → 0 − ∞ = −∞; no forme indéterminée (slips: `mut.b22cse4_xlnx_zero`, `mut.b22cse4_square_sign`, `mut.b22cse4_fi_stop`). Interpretation: vertical asymptote x = 0. Picture: `FunctionPlot` of a(x) = x² ln x, flat near 0, and of m(x) = ln x dropping along the y-axis.
- **b22cse4Q1b (lim f at +∞).** ∞ − ∞: factor x ln x, f(x) = x ln x (1 − ½ ln x / x), and ln x / x → 0 (croissances comparées, slip `mut.b22cse4_lnx_over_x`), so f → +∞; no horizontal asymptote, f(x)/x comes next. Picture: `FunctionPlot` of b(x) = x − ln x (factor x), and of r(x) = ln x / x tending to 0.
- **b22cse4Q1c (f(x)/x at +∞).** f(x)/x = ln x − ½ ln²x / x → +∞ (ln²x / x → 0), so a branche parabolique de direction (O, j⃗) (slip: (O, i⃗), `b22cse4_branch_direction`). Pictures: `FunctionPlot` of s(x) = x² (direction (O, j⃗)) against m(x) = ln x (direction (O, i⃗)).
- **b22cse4Q2a (f′ given).** (x ln x)′ = ln x + 1 by the product rule (`mut.b22cse4_product_rule`), (ln²x)′ = 2 ln x / x (slip: 2 ln x, `mut.b22cse4_chain_ln2`), so f′(x) = ln x + 1 − ln x / x = 1 + (x − 1) ln x / x. The line must show the work (`given`). Picture: `FunctionPlot` of d(x) = x² − 2 ln x and of its derivative z(x) = 2x − 2/x coloured by sign.
- **b22cse4Q2b ((x − 1) ln x ≥ 0).** Two cases picked: x ≥ 1 (both factors ≥ 0) and 0 < x ≤ 1 (both ≤ 0); the product is ≥ 0, nul at 1 (slip: reading one factor only, `b22cse4_case_one_factor`); so f′(x) ≥ 1 > 0. Picture: `FunctionPlot` of m(x) = ln x coloured by sign, changing sign at 1 like x − 1.
- **b22cse4Q2c (variations).** f′ > 0: f strictly increasing on ]0, +∞[, from −∞ to +∞, f(1) = 0 written in the table, no extremum (slips `sign_arrow_mismatch`, `extremum_without_sign_change`, `b22cse4_table_extremum`). Pictures: `FunctionPlot` of d (decreasing then increasing) and its derivative z.
- **b22cse4Q3 (tangent (T) at 1).** Slope f′(1) = 1, value f(1) = 0, (T): y = x − 1, parallel to Δ (slip: slope and value swapped, `mut.b22cse4_tangent_swap`). Pictures: `FunctionPlot` of d with its horizontal tangent at 1; model t(x) = x² + ln x gives y = 3x − 2 in the example.
- **b22cse4Q4a (g(x) = f(x) − x + 1).** g′ = f′ − 1 = (x − 1) ln x / x ≥ 0: g increasing, g(1) = 0, so g < 0 on ]0, 1[ and g > 0 on ]1, +∞[ (slips `b22cse4_g_sign_swap`, `b22cse4_table_extremum`). Picture: `FunctionPlot` of m(x) = ln x coloured by sign (same shape of sign).
- **b22cse4Q4b (A(1, 0) inflection point).** g(x) = f(x) − (x − 1) is the gap to (T); it changes sign at 1, so (ζ) crosses (T) at A: inflection point (slip: f(1) = 0 as the reason, `b22cse4_inflexion_f_zero`). Pictures: `FunctionPlot` of w(x) = x³ − 3x with its tangent y = −3x at 0, and of the gap q(x) = x³ coloured by sign.
- **b22cse4Q4c (g(x) = 1 has one solution α, 3,3 < α < 3,4).** g continuous and strictly increasing from −∞ to +∞ (both needed, `b22cse4_tvi_no_monotone`); the engine works on h = g − 1 = f(x) − x, h(3,3) ≈ −0,073 < 0 < h(3,4) ≈ 0,012 (slip: g(x) = 0, `b22cse4_g_equals_one_zero`). Picture: `FunctionPlot` of c(x) = x³ + x − 1 with the points 0,6 and 0,7 marked, coloured by sign.
- **b22cse4Q5a (Δ ∩ (ζ) = {(α, α)}).** A common point satisfies f(x) = x ⇔ f(x) − x + 1 = 1 ⇔ g(x) = 1 ⇔ x = α (slip: f(x) = 0, `b22cse4_inter_solve_alpha`). Picture: `FunctionPlot` of s(x) = x² meeting y = x at 0 and 1.
- **b22cse4Q5b (sketch).** No symmetry (domain not symmetric, `b22cse4_sketch_symmetry`); asymptote x = 0, branche parabolique (O, j⃗); A(1, 0) on (T), (α, α) on Δ. Pictures: `FunctionPlot` of m(x) = ln x (asymptote and slow branch) and of w(x) = x³ − 3x (crossing its tangent).
- **b22cse4Q6a (bijection onto ℝ).** f continuous, strictly increasing, limits −∞ at 0⁺ and +∞ at +∞: bijection of ]0, +∞[ onto ℝ (slip: onto ]0, +∞[, `b22cse4_bij_onto_I`). Picture: `FunctionPlot` of n(x) = x + ln x, another bijection of ]0, +∞[ onto ℝ.
- **b22cse4Q6b ((Γ), curve of f⁻¹).** (Γ) is the reflection of (ζ) about Δ (slip: about an axis, `b22cse4_mirror_axis`); A(1, 0) gives (0, 1) on (Γ); x = 0 becomes the asymptote y = 0 of (Γ) at −∞ (a pick: the engine's mirror does not check vertical asymptotes). Pictures: `FunctionPlot` of h(x) = eˣ and m(x) = ln x, a reflected pair.
- **b22cse4Q7a (∫₁ᵉ x ln x dx = (e² + 1)/4).** By parts with u = ln x, v′ = x (slip: the other choice, `b22cse4_ipp_choice`): [x²/2 · ln x]₁ᵉ = e²/2, minus ∫₁ᵉ x/2 dx = (e² − 1)/4 (slip: plus, `mut.b22cse4_ipp_sign`). Pictures: `AreaUnderCurve` (read-only, borders) under p(x) = x sin x on [0, π], the model ∫₀^π x sin x dx = π.
- **b22cse4Q7b (u is a primitive of ln²x).** u(x) = x ln²x − 2x ln x + 2x; (x ln²x)′ = ln²x + 2 ln x (slip: ln²x only, `mut.b22cse4_u_product`), (2x ln x)′ = 2 ln x + 2, so u′(x) = ln²x. Picture: `FunctionPlot` of k(x) = x eˣ, the derivative of the model W(x) = x eˣ − eˣ.
- **b22cse4Q7c (𝒜 = (e² − 2e + 5)/4).** The symmetry about Δ sends the region near (Γ) (y from 1 to e, x from 0) to the region under (ζ) between x = 1 and x = e, and keeps areas (slip: integrating f⁻¹ directly, `b22cse4_area_gamma_direct`); f ≥ 0 on [1, e], so 𝒜 = ∫₁ᵉ x ln x − ½ ∫₁ᵉ ln²x = (e² + 1)/4 − ½(e − 2) (slip: plus the half, `mut.b22cse4_area_half_sign`). The region step draws `AreaUnderCurve` on the board. Pictures: `AreaUnderCurve` under h(x) = eˣ on [0, 1] and under m(x) = ln x on [1, e], a reflected pair of regions.

## Decisions

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
