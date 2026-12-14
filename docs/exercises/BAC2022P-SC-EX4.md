# bac2022p-sc-ex4

- Chapter: `4s-se.derivabilite` (Dérivabilité, year 4s, sciences-experimentales). Real bac paper: keeps its section, not shared (D_BATCH3).
- Index id `4s-aa-bac-se-2022p4`, batch D3, question prefix `b22se4`.
- Subject: analysis
- Source: Bac Sciences expérimentales 2022, session principale, exercice 4 (7 points). Statement: `docs/bac/sciences-experimentales/2022-principale-ex4.md`; our corrigé: `docs/exercises/4s/4s-analyse-a/BAC_SE.md#exercice-b-se1` (checked by `check_bac_se.py`).
- Model in the app: `bac2022c-ex4`, `bac2022p-ex4` (bac analysis on the board), `4s-exp-ex3` (f″, inflection), `4s-m-ln-ex1` (fn_relation).
- Stage: 0 to 3 (parallel batch D3).

## Stage 0: the plan

### The exercise, as printed

A) 1. Donner le sens de variation de la fonction u définie sur ℝ par u(x) = 1 + xeˣ.
   2. En déduire que pour tout réel x, 1 + xeˣ > 0.

B) On considère la fonction f définie sur ℝ par f(x) = −x + ln(1 + xeˣ) et on désigne par (ζ) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).
1. a) Montrer que lim f(x) = +∞ quand x → −∞. b) Montrer que la droite Δ : y = −x est une asymptote à (ζ) au voisinage de −∞. c) Étudier la position relative de (ζ) et Δ.
2. a) Montrer que pour tout réel x, f(x) = ln(x + e⁻ˣ). b) Calculer lim f(x) en +∞ et montrer que lim f(x)/x = 0 en +∞. Interpréter les résultats.
3. a) Montrer que pour tout réel x, f′(x) = (eˣ − 1)/(1 + xeˣ). b) Dresser le tableau de variation de f.
4. On donne le tableau de variation de h(x) = x + 2 − eˣ (croît de −∞ à 1 sur ]−∞, 0], décroît de 1 à −∞ sur [0, +∞[).
   a) Montrer que l'équation h(x) = 0 admet exactement deux solutions α < β. b) Montrer que f″(x) = h(x)eˣ/(1 + xeˣ)². c) En déduire que A(α, f(α)) et B(β, f(β)) sont deux points d'inflexion de (ζ).
5. Dans la figure 2 (annexe), on a tracé (T_A), (T_B) et Δ, et placé α et β sur l'axe des abscisses. a) Placer A et B. b) Tracer (ζ).
6. Pour λ > 1, 𝒜_λ est l'aire limitée par (ζ), l'axe des abscisses et les droites x = 1 et x = λ.
   a) Montrer que pour tout x ∈ [1, +∞[, ln x ≤ f(x) ≤ ln x + ln(1 + e⁻¹). b) Déterminer lim 𝒜_λ et lim 𝒜_λ/(λ ln λ) quand λ → +∞.

In the JSON: no `statement` (the paper starts with «A) 1.»); Partie A's intro pins u, Partie B's intro pins f.

### The questions on the board (20), one template each

The map rows (`docs/content/b1/4s-analyse-a.json`, 16 rows, all `ok`) are split where one board question cannot hold two lines of different kinds. Every value below was built by the template (probe `buildGraphFor`, 2026-12-11): the engine confirms it when the graph is built.

| App id | Paper | Template and engine result | Cards (line = he writes, pick = he chooses) |
|---|---|---|---|
| b22se4A1 | A1 | `fn_derivative` is not needed: `fn_variation` u = 1 + xeˣ, at −1, `topExact` 1 − e^(−1) (engine: u(−1) = 1 − 1/e ≈ 0,632) | sign (pick: u′(x) = (1 + x)eˣ has the sign of 1 + x), top (line u(−1) = 1 − e⁻¹), ends (pick), table (pick) |
| b22se4A2 | A2 | `fn_relation` 1 + xeˣ > 0 on ℝ, `given` | rewrite (pick: the minimum of A1), compare (line: the relation), conclude (pick) |
| b22se4B1a | B1a | `fn_limit_lines` f at −∞ = +∞ | rewrite (pick: xeˣ → 0, no forme indéterminée), limit (line), interpret (pick) |
| b22se4B1b | B1b | `fn_limit_lines` body f(x) − (−x) at −∞ = 0 | rewrite (line f(x) + x = ln(1 + xeˣ)), limit (line), interpret (pick: Δ asymptote) |
| b22se4B1c | B1c | `fn_equiv` ln(1 + xeˣ) > 0 ⇔ xeˣ > 0 ⇔ x > 0 | rewrite (pick: f(x) − (−x) = ln(1 + xeˣ)), solve (⇔ line), conclude (pick: above for x > 0, below for x < 0, common point O) |
| b22se4B2a | B2a | `fn_rewrite` f → ln(x + e⁻ˣ), goals ln(e⁻ˣ) + ln(1 + xeˣ), ln(e⁻ˣ(1 + xeˣ)) | idea (pick: −x = ln e⁻ˣ), rewrite (line), conclude (pick) |
| b22se4B2b1 | B2b (1st half) | `fn_limit_lines` ln(x + e⁻ˣ) at +∞ = +∞ | rewrite (pick), limit (line), interpret (pick: no horizontal asymptote, f(x)/x next) |
| b22se4B2b2 | B2b (2nd half) | `fn_rewrite` f(x)/x = ln x/x + (1/x) ln(1 + e⁻ˣ/x) on ]0, +∞[ | idea (pick: factorise x inside ln), rewrite (line), conclude (pick: limit 0 and branche parabolique de direction (O, i⃗)) |
| b22se4B3a | B3a | `fn_derivative` f′ = (eˣ − 1)/(1 + xeˣ), inner (1 + xeˣ)′ = (1 + x)eˣ, `given` | rule (pick: (ln v)′ = v′/v), inner (line), derive (line) |
| b22se4B3b | B3b | `fn_variation` f, at 0, top 0 | sign (pick: sign of eˣ − 1), top (line f(0) = 0), ends (pick: +∞ and +∞), table (pick) |
| b22se4B4a | B4a | `fn_variation` h, at 0, top 1 + a proof chain on the table card | sign (pick: read on the given table), top (line h(0) = 1), ends (pick), table → proof chain (bijection on each side, 0 in each image, α < 0 < β) |
| b22se4B4b | B4b | `fn_derivative` of f′ with `derivative: "f''"`, target h(x)eˣ/(1 + xeˣ)², `given` | rule (pick: quotient rule), inner (line (1 + xeˣ)′), derive (line) |
| b22se4B4c | B4c | `fn_equiv` f″(x) > 0 ⇔ x + 2 − eˣ > 0, then a proof chain | rewrite (pick: eˣ > 0, the square > 0), solve (⇔ line), conclude → proof chain (sign of h from 4.a, f″ vanishes and changes sign at α and β) |
| b22se4B5a | B5a | `curve_draw` grid x ∈ [−3, 3], y ∈ [−1, 4], step 0,5; Δ, T_A, T_B drawn, α and β marked; place A on f at α, B on f at β (α, β: constants, zeros of x + 2 − eˣ in [−2, −1] and [1, 2]) | look (pick), place1 (the grid), conclude (pick) |
| b22se4B5b | B5b | `fn_sketch` f, top f(0) = 0 | symmetry (pick: none), asymptote (pick: Δ at −∞, branche parabolique at +∞), top (line f(0) = 0) |
| b22se4B6a | B6a | `fn_relation` ln x ≤ f(x) ≤ ln x + ln(1 + e⁻¹) on [1, +∞[ (`lower`), `given` | rewrite (pick: f(x) = ln(x + e⁻ˣ), ln increasing), compare (line upper half), bound (line lower half), conclude (pick) |
| b22se4B6b1 | B6b (step) | `int_value` ∫₁^λ ln x dx, `param` λ, primitive x ln x − x, value λ ln λ − λ + 1 | form (pick: par parties, u = ln x, v′ = 1), primitive (line), value (line F(λ) − F(1)), conclude (pick) |
| b22se4B6b2 | B6b (step) | `int_bounds` ask order, `param` λ: ln x ≤ f ≤ ln x + ln(1 + e⁻¹) integrated on [1, λ] | lower (pick, f ≥ ln x ≥ 0 so 𝒜_λ = ∫ f), upper (pick), integrate1 (line λ ln λ − λ + 1), integrate2 (line λ ln λ − λ + 1 + (λ − 1) ln(1 + e⁻¹)), conclude (pick: the encadrement) |
| b22se4B6b3 | B6b (1st limit) | `fn_limit_lines` in λ: λ ln λ − λ + 1 → +∞ (forme indéterminée, goal λ(ln λ − 1) + 1) | rewrite (line), limit (line), interpret (pick: 𝒜_λ ≥ it, so 𝒜_λ → +∞) |
| b22se4B6b4 | B6b (2nd limit) | `fn_limit_lines` in λ: 1 − 1/ln λ + 1/(λ ln λ) → 1 | rewrite (pick: divide the encadrement by λ ln λ > 0), limit (line), interpret (pick: the upper bound also → 1, so the quotient → 1) |

Engine checks (values): α ≈ −1,84, β ≈ 1,15 (bisection of x + 2 − eˣ); f(α) ≈ 1,496, f(β) ≈ 0,38; f′(α) ≈ −1,19; f′(β) ≈ 0,47; u(−1) = 1 − e⁻¹; f(0) = 0; h(0) = 1. Our corrigé (`check_bac_se.py`) agrees; no official correction was read.

### Deviations from the gap map (say which)

1. **B4c**: the map names `analysis_small` (ask inflection). It needs the point's value f(α) as a number with no letter (`answerNode`: «an answer with a constant (α) must be a number with no letter»), and f(α) has no closed form. Built instead with `fn_equiv` (f″(x) > 0 ⇔ h(x) > 0, a judged line) + a proof chain, as the map's other needs (proof.chain, proof.reasons) allow.
2. **B2b, second half**: `fn_limit_lines` refuses lim f(x)/x (the engine cannot confirm it: indeterminate, even with the rewritten body). Built with `fn_rewrite` (the line f(x)/x = ln x/x + (1/x) ln(1 + e⁻ˣ/x) is judged), the limit 0 and the interpretation are picks.
3. **B6b**: the map row is one question; on the board it is four (∫₁^λ ln x, the encadrement of 𝒜_λ, each limit). ∫₁^λ ln x is `int_value` (5-card plan max; `int_parts` has 7 cards): the «par parties» idea is the form pick and the help; the primitive x ln x − x is a judged line.
4. **B2b**, **A1**: B2b is split in two board questions (labels «2.b»); A1 has the minimum's line u(−1) = 1 − e⁻¹ (the map note said no top line; A2 needs it).
5. **B5a** has no similar question (stage 4): the board does not review placed points in a similar question (`reviewSimilar` gives «other»), as in `bac2025p-si-ex4` 5.a.

### The «J'écris seul» sheet

B5a is a placement step: the board shows the grid; the solo sheet shows the keypad there (`C_PACK_RESULT.md`, «Left»). Nothing else is different.

### Clear for a medium student

Each part opening pins u (Partie A) or f (Partie B, then f(x) = ln(x + e⁻ˣ) after 2.a). The fact that decides comes in level 1 (xeˣ → 0 at −∞, ln 1 = 0, ln x/x → 0, e⁻ˣ ≤ e⁻¹ for x ≥ 1). Pictures: FunctionPlot of a model curve with its oblique asymptote, a model curve with an inflection point, a model ln curve; TangentSlope for f′; GridPlacer only on the board.

### New for the app

Nothing new: parallel batch, defaults used.

- The owner's answer: parallel batch: nothing new, defaults used (batch D3 approved 2026-12-11).

## Tutor notes

For `TUTOR_NOTES['bac2022p-sc-ex4']` at stage 4 (English, for the model, `hybridOnly: true`). Every picture is drawn with a model of its own numbers, never the question's.

- **b22se4A1 (variations of u = 1 + xeˣ).** u′(x) = (1 + x)eˣ by the product rule (slip: forgetting the eˣ·1 term, `mut.b22se4_product_rule`); eˣ > 0 so the sign is that of 1 + x: u decreases then increases, minimum at −1. The top line is u(−1) = 1 − e⁻¹ (1 − 1/e is accepted as support only). Slip on the sign of the top value (`mut.b22se4_top_sign`). Picture: `FunctionPlot` of a model v(x) = (x − 2)eˣ with its minimum marked.
- **b22se4A2 (1 + xeˣ > 0).** The minimum of u is 1 − e⁻¹ > 0, so u(x) ≥ 1 − e⁻¹ > 0 for every x; a minimum that is only ≥ 0 would not be enough (`b22se4_min_not_positive`). Picture: `FunctionPlot` of w(x) = 2 + (x − 1)eˣ, its minimum above the axis.
- **b22se4B1a (lim f at −∞).** −x → +∞ and xeˣ → 0 (cours), so ln(1 + xeˣ) → ln 1 = 0: no forme indéterminée, the limit is +∞ (slip: −x → −∞, `mut.b22se4_b1_minus_x_sign`). No horizontal asymptote. Picture: `FunctionPlot` of eˣ (model h) close to y = 0 on the left, and of g(x) = 2x + eˣ.
- **b22se4B1b (Δ : y = −x asymptote at −∞).** f(x) − (−x) = ln(1 + xeˣ) → ln 1 = 0 (slip: ln 1 = 1, `mut.b22se4_b1_ln_one`). Picture: `FunctionPlot` of k(x) = 2x + 3 + eˣ with its oblique asymptote; ln x model m for ln 1 = 0.
- **b22se4B1c (position of (ζ) and Δ).** Sign of f(x) + x = ln(1 + xeˣ): > 0 ⇔ 1 + xeˣ > 1 ⇔ xeˣ > 0 ⇔ x > 0. Above for x > 0, below for x < 0, common point O. Picture: `FunctionPlot` with `colorBySign` of d(x) = ln(x + 2); ln is positive after 1.
- **b22se4B2a (f(x) = ln(x + e⁻ˣ)).** −x = ln(e⁻ˣ), then ln a + ln b = ln(ab), and e⁻ˣ(1 + xeˣ) = e⁻ˣ + x. The student starts from −x + ln(1 + xeˣ) or from f(x). Picture: `FunctionPlot` of p(x) = −2x + ln(3 + e²ˣ).
- **b22se4B2b1 (lim f at +∞).** x + e⁻ˣ → +∞ so f → +∞; no horizontal asymptote, so f(x)/x is next. Picture: `FunctionPlot` of q(x) = ln(x + 1 + e⁻ˣ).
- **b22se4B2b2 (f(x)/x at +∞).** Factorise x inside ln: f(x)/x = ln x/x + (1/x) ln(1 + e⁻ˣ/x) → 0 (ln x/x → 0, cours): branche parabolique de direction (O, i⃗). Pictures: `FunctionPlot` of m(x) = ln(x + 1) and of m(x)/x.
- **b22se4B3a (f′).** (ln v)′ = v′/v with v = 1 + xeˣ, v′ = (1 + x)eˣ; f′(x) = −1 + (1 + x)eˣ/(1 + xeˣ) = (eˣ − 1)/(1 + xeˣ). Picture: `TangentSlope` of p(x) = −x + ln(2 + eˣ).
- **b22se4B3b (variations of f).** 1 + xeˣ > 0 (A2), so f′ has the sign of eˣ − 1: negative before 0, positive after; minimum f(0) = 0; +∞ at both ends. Pictures: `FunctionPlot` of r(x) = eˣ − x with its minimum, and of eˣ − 1 coloured by sign.
- **b22se4B4a (h(x) = 0 has exactly two solutions α < 0 < β).** Read the given table of h: increasing then decreasing, maximum h(0) = 1 (the value line is 0 + 2 − e⁰ = 1). Proof chain: split ℝ at 0; on each side h is continuous and strictly monotone (bijection), 0 is in each image, so one zero each side; h(0) ≠ 0. Picture: `FunctionPlot` of v(x) = 3 − x², a hump crossing the axis once on each side.
- **b22se4B4b (f″(x) = h(x)eˣ/(1 + xeˣ)²).** Quotient rule on f′ = (eˣ − 1)/(1 + xeˣ); the derive line must end on the stated f″. Slips: denominator not squared (`mut.b22se4_b4_den_not_squared`), wrong sign in u′v − uv′ (`mut.b22se4_b4_quotient_sign`). Picture: `FunctionPlot` of w(x) = x/(1 + x²) and of its derivative coloured by sign.
- **b22se4B4c (inflection points at α and β).** eˣ > 0 and the square > 0, so f″(x) > 0 ⇔ x + 2 − eˣ > 0; the proof chain uses 4.a: h vanishes and changes sign at α and β, so f″ does, so (ζ) has two inflection points. Picture: `FunctionPlot` of 1 − x² coloured by sign with points at ±1, and x³ for an inflection point.
- **b22se4B5a (place A and B).** `curve_draw` on the board, Δ, T_A, T_B and α, β drawn; the student places A at (−2 ; 1,5) and B at (1 ; 0,5) on the grid (snap). Picture: `FunctionPlot` of x²/2 − 1 with a point and a vertical line at 2, and x³ for «the curve crosses its tangent».
- **b22se4B5b (trace (ζ)).** `fn_sketch`: no symmetry, Δ at −∞ only, branche parabolique at +∞, minimum f(0) = 0 (slip `b22se4_b5_min_misplaced`). Picture: `FunctionPlot` of e⁻ˣ + x − 2 (oblique asymptote, lowest point marked) and of ln.
- **b22se4B6a (ln x ≤ f(x) ≤ ln x + ln(1 + e⁻¹) on [1, +∞[).** ln is increasing: compare what is inside. Lower: x ≤ x + e⁻ˣ. Upper: x ≥ 1 gives e⁻ˣ ≤ e⁻¹ ≤ xe⁻¹, so x + e⁻ˣ ≤ x(1 + e⁻¹), and ln of a product is a sum. Slip: ln(x + e⁻ˣ) = ln x + ln e⁻ˣ (`mut.b22se4_b6_ln_sum`). Picture: `FunctionPlot` of the model k(x) = ln(x + 3) with ln x ≤ k(x) ≤ ln x + ln 4 on [1, +∞[.
- **b22se4B6b1 (∫₁^λ ln x dx).** Integration by parts with u = ln x, v′ = 1: F(x) = x ln x − x (slip: 1/x, the derivative, `mut.b22se4_b6_primitive_ln`), then F(λ) − F(1) = λ ln λ − λ + 1 (F(1) = −1, subtracting gives +1). The student-facing text calls the method «IPP» (the words «partie(s)» are refused by the word check). Picture: `FunctionPlot` of q(x) = xeˣ and its primitive p(x) = (x − 1)eˣ.
- **b22se4B6b2 (encadrement of 𝒜_λ).** f ≥ ln x ≥ 0 on [1, λ], so 𝒜_λ = ∫₁^λ f (slip: no sign check, `b22se4_b6_area_sign`); integrate the encadrement (1 < λ keeps the order): λ ln λ − λ + 1 ≤ 𝒜_λ ≤ λ ln λ − λ + 1 + (λ − 1) ln(1 + e⁻¹). Picture: `FunctionPlot` of g(x) = 2 + e⁻ˣ between y = 1 and y = 3 (rectangles).
- **b22se4B6b3 (lim 𝒜_λ).** λ ln λ − λ is a forme indéterminée: factorise λ(ln λ − 1) + 1 → +∞, then 𝒜_λ is above it (comparison). Picture: `FunctionPlot` of r(x) = x ln x − 2x.
- **b22se4B6b4 (lim 𝒜_λ/(λ ln λ)).** Divide the encadrement by λ ln λ > 0: lower bound 1 − 1/ln λ + 1/(λ ln λ) → 1, upper bound → 1 as well (the extra term (λ − 1) ln(1 + e⁻¹)/(λ ln λ) → 0): gendarmes, limit 1 (`b22se4_b6_squeeze`). Picture: `FunctionPlot` of s(x) = 1 − 2/ln x approaching y = 1.

## Decisions

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
