# bac2023p-st-ex4

- Chapter: `4s-st.fonction-strictement-monotone` (first), also `4s-st.primitives` and `4s-st.continuite-et-limites` (coordinator links them). Real bac paper: keeps its section `sciences-techniques`, not shared (D_BATCH3).
- Index id `4s-aa-bac-st-2023p4`, batch D3 round 2, question prefix `b23st4`.
- Subject: analysis
- Source: Bac Sciences techniques 2023, session principale, exercice 4 (6 points). Statement: `docs/bac/sciences-techniques/2023-principale-ex4.md`; our corrigé: `docs/exercises/4s/4s-analyse-a/BAC_ST.md#exercice-b-st1` (checked by `check_bac_st.py`).
- Model in the app: `bac2022p-sc-ex4` (ln study, topExact table, relation, position, area), `4s-etude-ex2` (reciprocal bijection), `4s-reciproques-ex1` (reciprocal mirror), `4sab-int-5` (int_value with a region on `comp.AreaUnderCurve`).
- Stage: 0 to 3 (parallel batch D3, round 2).

## Stage 0: the plan

### The exercise, as printed

A) Soit g la fonction définie sur ]0, +∞[ par g(x) = x² + 2 − ln x.
1. Calculer lim g(x) quand x → 0⁺, puis montrer que lim g(x) = +∞ quand x → +∞.
2. a) Montrer que pour tout x ∈ ]0, +∞[, g′(x) = 2(x − √2/2)(x + √2/2)/x. b) Dresser le tableau de variation de g. c) En déduire que pour tout x ∈ ]0, +∞[, g(x) > 0.

B) Soit f la fonction définie sur ]0, +∞[ par f(x) = (x² − 1 + ln x)/x, C_f sa courbe dans un repère orthonormé.
1. a) Calculer lim f(x) quand x → 0⁺. Interpréter graphiquement. b) Calculer lim f(x) en +∞, puis montrer que Δ : y = x est une asymptote à C_f. c) Étudier la position relative de C_f et Δ.
2. a) Montrer que f′(x) = g(x)/x². b) Dresser le tableau de variation de f.
3. Montrer que f réalise une bijection de ]0, +∞[ dans ℝ (f⁻¹, C_{f⁻¹}).
4. Figure 2 (Δ tracée, le point de Δ d'abscisse e placé) : tracer C_f et C_{f⁻¹}.
5. a) Montrer que F : x ↦ ½x² − ln x + ½(ln x)² est une primitive de f. b) Calculer S = ∫₁ᵉ f(x) dx. c) 𝒜 = aire limitée par x = 0, x = e, l'axe des abscisses, C_f et C_{f⁻¹}. Exprimer 𝒜 en fonction de S ; en déduire 𝒜 = 2.

In the JSON: no `statement` (the paper starts with «A) 1)»); Partie A's intro pins g, Partie B's intro pins f.

### The questions on the board (17), one template each

All 14 map rows are `ok`. Rows holding two lines of different kinds are split (same label). Every value was built by its template (probe `buildGraphFor`, 2026-12-11).

| App id | Paper | Template and engine result | Cards |
|---|---|---|---|
| b23st4A1a | A1 (1st) | `fn_limit_lines` g at 0⁺ = +∞ | rewrite (pick: −ln x → +∞), limit (line), interpret (pick) |
| b23st4A1b | A1 (2nd) | `fn_limit_lines` g at +∞ = +∞, body x²(1 + 2/x² − ln x/x²) | rewrite (pick: factorise x²), limit (line), interpret (pick) |
| b23st4A2a | A2a | `fn_derivative` g′ = 2(x − √2/2)(x + √2/2)/x, inner (ln x)′ = 1/x, exclude 0 | rule (pick), inner (line), derive (line) |
| b23st4A2b | A2b | `fn_variation` g at √2/2, `topExact` 5/2 + ln(2)/2 (engine ≈ 2,847) | sign (pick), top (line g(√2/2) = 5/2 + ln 2/2), ends (pick), table (pick) |
| b23st4A2c | A2c | `fn_relation` x² + 2 − ln x > 0 on ]0, +∞[, `given` | rewrite (pick: the minimum), compare (line), conclude (pick) |
| b23st4B1a | B1a | `fn_limit_lines` f at 0⁺ = −∞ | rewrite (pick: −1 + ln x → −∞ over x → 0⁺), limit (line), interpret (pick: x = 0 asymptote) |
| b23st4B1b1 | B1b (1st) | `fn_limit_lines` f at +∞ = +∞ | rewrite (pick: f(x) = x − 1/x + ln x/x), limit (line), interpret (pick: f(x) − x next) |
| b23st4B1b2 | B1b (2nd) | `fn_limit_lines` body f(x) − x at +∞ = 0, goal ln x/x − 1/x | rewrite (line), limit (line), interpret (pick: Δ asymptote at +∞) |
| b23st4B1c | B1c | `fn_equiv` (ln x − 1)/x > 0 ⇔ ln x > 1 ⇔ x > e on ]0, +∞[ | rewrite (pick: f(x) − x = (ln x − 1)/x), solve (⇔ line), conclude (pick: below on ]0, e[, above on ]e, +∞[, common point (e ; e)) |
| b23st4B2a | B2a | `fn_derivative` f′ = (x² + 2 − ln x)/x², inner (ln x/x)′ = (1 − ln x)/x² | rule (pick), inner (line), derive (line) |
| b23st4B2b | B2b | `fn_variation` f, monotone (no top) | sign (pick: g > 0, x² > 0), ends (pick: −∞, +∞), table (pick) (top card: pick, rc1 note) |
| b23st4B3 | B3 | `reciprocal` ask bijection, ends −∞, +∞ | monotone (pick), start (line lim at 0⁺), end (line lim at +∞), image (pick ℝ), conclude (pick) |
| b23st4B4 | B4 | `reciprocal` ask mirror, point 1, value 0 (f(1) = 0) | symmetry (pick: about Δ), point (line: the bare value 0), image (pick: x = 0 becomes y = 0), conclude (pick: (0 ; 1) and (e ; e) on C_{f⁻¹}, x-axis asymptote at −∞) |
| b23st4B5a | B5a | `fn_derivative` of F, target f, inner ((ln x)²/2)′ = ln x/x | rule (pick), inner (line), derive (line «F′(x) = … = f(x)» is credited) |
| b23st4B5b | B5b | `int_value` f on [1, e], `known` F, value e²/2 − 1 (≈ 2,695), `region` C_f over the axis, x = 1 to x = e, on `comp.AreaUnderCurve` | region (the figure), form (pick), value (line F(e) − F(1) = e²/2 − 1), conclude (pick) |
| b23st4B5c1 | B5c (1st) | `area_region` region1: under Δ, x = 0 to x = e (the triangle, e²/2); region2: under C_f, x = 1 to x = e (S) | look (pick: Δ cuts the region in two equal pieces), region1 (the figure), region2 (the figure), conclude (pick: 𝒜 = 2(e²/2 − S) = e² − 2S) |
| b23st4B5c2 | B5c (2nd) | `int_steps` I = ∫₁ᵉ f = e²/2 − 1, step value e² − 2I = 2 | idea (pick: replace S by its value), step1 (line e² − 2(e²/2 − 1) = 2), conclude (pick: 𝒜 = 2 u.a.) |

Engine values: g(√2/2) = 5/2 + ½ ln 2 ≈ 2,847 > 0; f(1) = 0; f(e) = e; f′(1) = 3; S = e²/2 − 1 ≈ 2,695; 𝒜 = e² − 2S = 2. Our corrigé agrees; no official correction was read.

### Deviations from the gap map (say which)

1. **A1, B1b** are split in two board questions each (two limits of different kinds).
2. **B5c**: C_{f⁻¹} has no formula, so no region or integral can name it. The engine sees the paper's way: 𝒜 = 2 × piece (symmetry about Δ), piece = triangle under Δ on [0, e] minus S. B5c1 (`area_region`, two regions on `comp.AreaUnderCurve`) closes the triangle and the region of S, then the student picks 𝒜 = e² − 2S; B5c2 (`int_steps`, I = S) writes e² − 2(e²/2 − 1) = 2. B5c1 has no similar questions (the board cannot review a region in a similar question, area-int5 note).
3. **B5b**: the region card (from 5.c's «S is an area») is first, on `comp.AreaUnderCurve`, as in the pilot.
4. **B5a**: `fn_derivative` takes only small letters as the derivative's name; F′ is the paper's, and the line «F′(x) = x − 1/x + ln x/x = (x² − 1 + ln x)/x» is credited (probe).

### The «J'écris seul» sheet

B5b and B5c1 have an area step: the board shows `comp.AreaUnderCurve`; the solo sheet shows the keypad there (same as the pilot). Nothing else differs.

### Clear for a medium student

Partie A pins g, Partie B pins f. The fact that decides comes first: −ln x → +∞ at 0⁺, ln x/x → 0 at +∞, the minimum of g is positive, g > 0 so f′ > 0, symmetry about y = x, F′ = f, an area is F(b) − F(a). Pictures: FunctionPlot of model ln curves (name h, k), a model curve with its oblique asymptote, a model curve and its mirror about y = x, AreaUnderCurve read-only for the areas.

### New for the app

Nothing new: parallel batch, defaults used.

- The owner's answer: parallel batch: nothing new, defaults used (batch D3 approved 2026-12-11).

## Tutor notes

Written after stage 3 (2026-12-11), one per question, for the AI tutor. Pictures in the help use model functions only: r(x) = x − ln x (Partie A), q(x) = x + 2 ln x/x (Partie B), eˣ and ln (mirror), W(x) = x ln x + x²/2, 1/x on [1, 3], √x and x² on [0, 1] (area).

- **A1a** lim g at 0⁺ = +∞: not an indeterminate form; −ln x → +∞ decides. Picture: FunctionPlot of ln near 0, then r. Watch: ln x taken positive near 0 (b23st4_ln_zero_sign), stopping at «FI».
- **A1b** lim g at +∞ = +∞: factorise x², ln x/x² → 0. Picture: FunctionPlot of r to the right. Interpret: no horizontal asymptote.
- **A2a** g′ = 2x − 1/x = (2x² − 1)/x = 2(x − √2/2)(x + √2/2)/x. Picture: TangentSlope on r and on ln. Watch: (ln x)′ = x (mut.b23st4_lnx_derivative); the student must type sqrt(2), the keypad does.
- **A2b** table of g: sign of x − √2/2 only (the other factors are positive); min g(√2/2) = 5/2 + ½ ln 2 ≈ 2,85. Picture: FunctionPlot of r′ = 1 − 1/x coloured by sign, r with its minimum point. Watch: ln(√2/2) taken positive (mut.b23st4_ln_half_sign).
- **A2c** g(x) ≥ min > 0. Picture: r with its minimum point. Watch: a minimum read without its sign (b23st4_min_not_positive).
- **B1a** lim f at 0⁺ = −∞ (numerator → −∞, denominator → 0⁺), so x = 0 is a vertical asymptote. Picture: FunctionPlot of q. Watch: «∞/0 is FI» or +∞ (b23st4_quotient_zero).
- **B1b1** f(x) = x − 1/x + ln x/x → +∞; no horizontal asymptote, look for an oblique line. Picture: q to the right.
- **B1b2** f(x) − x = ln x/x − 1/x → 0: Δ asymptote at +∞ only (b23st4_asym_wrong_side). Picture: FunctionPlot of 2 ln x/x tending to 0.
- **B1c** f(x) − x = (ln x − 1)/x: below Δ on ]0, e[, above on ]e, +∞[, common point (e ; e). Picture: the difference coloured by sign. Watch: position swapped (b23st4_position_swap), ln x = 1 at x = 1 (b23st4_ln_equals_one).
- **B2a** f′ = 1 + 1/x² + (1 − ln x)/x² = g(x)/x². Picture: TangentSlope on q. Watch: quotient rule order (mut.b23st4_lnx_over_x).
- **B2b** f′ > 0 because g > 0 (Partie A); f increases from −∞ to +∞, no extremum. Picture: q′ above the axis. Watch: a minimum at 1 or at e (b23st4_sign_from_g, extremum_without_sign_change).
- **B3** continuous + strictly increasing, image ]−∞, +∞[ = ℝ, so a bijection of ]0, +∞[ onto ℝ. Picture: q. Watch: image written ]0, +∞[ or closed (b23st4_image_closed).
- **B4** C_{f⁻¹} = mirror of C_f about Δ (orthonormal frame); f(1) = 0 gives (0 ; 1); (e ; e) stays; x = 0 becomes y = 0 at −∞; position swaps. Picture: eˣ and ln with a marked point. Watch: mirror about O or the x-axis (b23st4_mirror_axis).
- **B5a** F′ = x − 1/x + ln x/x = f. Picture: TangentSlope on W. Watch: ((ln x)²/2)′ without u′ (mut.b23st4_lnsq_derivative).
- **B5b** S = F(e) − F(1) = (e²/2 − 1/2) − 1/2 = e²/2 − 1 ≈ 2,69, the area under C_f on [1, e]. Board: the region card first on AreaUnderCurve. Picture: AreaUnderCurve of 1/x on [1, 3]. Watch: bounds swapped (mut.b23st4_bounds_swapped).
- **B5c1** Δ cuts the region in two equal pieces; one piece = triangle (e²/2) minus S; 𝒜 = e² − 2S. Board: AreaUnderCurve, two regions. Picture: √x and x² on [0, 1] (area 1/3 = 2(1/2 − 1/3)). Watch: 𝒜 = S or 2S (b23st4_area_one_curve), the factor 2 forgotten (b23st4_area_half).
- **B5c2** 𝒜 = e² − 2(e²/2 − 1) = 2 u.a.; f⁻¹ has no formula, so never integrate it. Picture: same as B5c1.

## Decisions

- B5c1 uses two regions (triangle, then the region of S) instead of the triangle alone in the stage 0 plan: the student sees what is taken away.
- No «Bientôt» question: all 17 are on the board.

## Open questions

Words to check by the teacher: «دراسة «g»» for «Partie A» (the word partie is banned), «الأطراف» for the bounds, «morceau» for each half of the region, «la région» for «la partie du plan», «L'idée» kept French in the B5c2 card.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
