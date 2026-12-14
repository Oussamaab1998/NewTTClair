# bac2026c-si-ex4

- Chapter: `4s-si.fonction-logarithme` (Logarithme népérien, year 4s, sciences-informatique). A real bac paper: it keeps its section and is not shared (D128).
- Subject: analysis
- Source: Bac Sciences de l'informatique 2026, session de contrôle, exercice 4 (7 points). Statement: `docs/bac/sciences-informatique/2026-controle-ex4.md`; our corrigé: `docs/exercises/4s/4s-analyse-b/BAC_SI.md` (Exercice B2), checked by `check_bac_si.py` (all 72 checks pass, 2026-12-12). Index id `4sab-bac-si-ln`, wave 4 (`docs/content/D_BATCH4.md`), session d4-b26csi4.
- Models in the app: `bac2022c-sc-ex4` (ln, limits, `int_parts`, `int_value` with `region`), `bac2023p-si-ex4` (same section, area), `3s-derivee-ex4` (a and b from conditions with `letter_lines`, `curve_read` of an annex curve), `1s-sys-1` (`sys_solve`), `4sab-int-5` (area pilot).
- Question-id prefix: `b26csi4` (`b26csi4I1`, `b26csi4II4c2`).
- Generator scripts: shared notes folder, `b26csi4/` (`./run.sh <stage>`).
- Stage: 0 (plan).

## Stage 0: the plan

### The exercise, as printed

I. Soit f la fonction définie sur ]−3, +∞[ par f(x) = (ax + b) ln(x + 3) où a et b deux nombres réels que l'on se propose de les déterminer. On désigne par (𝒞) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).
1) Montrer que f est dérivable sur ]−3, +∞[ et que f′(x) = a ln(x + 3) + (ax + b)/(x + 3).
2) Sachant que (𝒞) passe par le point O et que la tangente T à (𝒞) au point d'abscisse −2 a pour équation y = −2x − 4 :
   a) Montrer que f(x) = x ln(x + 3).
   b) Calculer lim_{x→+∞} f(x) et montrer que lim_{x→+∞} f(x)/x = +∞. Interpréter graphiquement les résultats obtenus.
   c) Calculer lim_{x→−3⁺} f(x) et interpréter graphiquement le résultat.

II. Dans l'annexe : (Γ) est la courbe de f′ ; A est l'unique point d'intersection de (Γ) avec l'axe des abscisses, d'abscisse α ; B(α, f(α)).
1) Par lecture graphique : a) Déterminer f′(α) et interpréter graphiquement le résultat. b) Déterminer le signe de f′(x) selon les valeurs de x.
2) Dresser le tableau de variation de f.
3) Tracer (𝒞) et la tangente T.
4) 𝒜 est l'aire de la partie du plan limitée par 𝒞, l'axe des abscisses et les droites x = −2 et x = 0.
   a) Montrer à l'aide d'une intégration par parties que ∫_{−2}^{0} f(x) dx = −½ ∫_{−2}^{0} x²/(x + 3) dx.
   b) Montrer que pour tout x ∈ ]−3, +∞[, x²/(x + 3) = x − 3 + 9/(x + 3).
   c) Déduire que 𝒜 = (9/2) ln 3 − 4.

In the JSON: no `statement` (the paper starts with «I. Soit f…», which is Part I's intro). Part I's intro pins f(x) = (ax + b) ln(x + 3); Part II's intro pins f(x) = x ln(x + 3) and names (Γ), A, α, B (D113 rule 1).

### The questions: one app question per board step (14)

| Paper | Id | Template | Cards | What he writes or picks |
|---|---|---|---|---|
| I.1 | `b26csi4I1` | `letter_lines`, letters x on ]−3, +∞[, a, b; `derivativeOf` (ax+b)ln(x+3), `given` | idea, compute, conclude | (uv)′ = u′v + uv′ and (ln u)′ = u′/u (pick); f′(x) = a ln(x+3) + (ax+b)·1/(x+3) (line); dérivable as a product (pick) |
| I.2a | `b26csi4I2a1` | `letter_lines`, letters a, b, ref f′(−2) | idea, compute, conclude | T gives f′(−2) = −2 (its slope), O gives f(0) = 0 (pick); a ln 1 + (−2a + b)/1 = −2a + b (line); so −2a + b = −2 (pick) |
| I.2a | `b26csi4I2a2` | `sys_solve` {b = 0, −2a + b = −2}, unknowns a, b | method, solve, conclude | f(0) = b ln 3 = 0 and ln 3 ≠ 0, so b = 0; substitution (pick); −2a = −2, a = 1, S = {(1 ; 0)} (lines); f(x) = x ln(x+3) (pick) |
| I.2b | `b26csi4I2b1` | `fn_limit_lines` at +∞ | rewrite, limit, interpret | no forme indéterminée: x → +∞, ln(x+3) → +∞ (pick); +∞ (lim line); look at f(x)/x (pick) |
| I.2b | `b26csi4I2b2` | `fn_limit_lines`, body f(x)/x at +∞, goals ln(x+3) | rewrite, limit, interpret | f(x)/x = ln(x+3) (lim line); +∞ (lim line); branche parabolique de direction (O, j⃗) (pick) |
| I.2c | `b26csi4I2c` | `fn_limit_lines` at −3⁺ | rewrite, limit, interpret | x → −3, ln(x+3) → −∞, no forme indéterminée (pick); +∞ (lim line); asymptote x = −3 (pick) |
| II.1a | `b26csi4II1a` | `curve_read` of (Γ) (expr f′, name f′, constant α), read f′(α) | look, read1, conclude | A is on the axis (pick); 0 (value read); tangente horizontale to 𝒞 at B (pick) |
| II.1b | `b26csi4II1b` | `curve_read`, facts `signs` (no read node) | look, conclude | (Γ) below the axis left of A, above right of A (pick); the sign of f′ (pick) |
| II.2 | `b26csi4II2` | `fn_variation` (picks only, the minimum kept as the symbol f(α)) | sign, ends, table | the sign from II.1b (pick); ends +∞ at −3⁺ (I.2c) and +∞ at +∞ (I.2b) (pick); the table, minimum f(α) (pick) |
| II.3 | `b26csi4II3` | `fn_sketch` (picks only) | symmetry, asymptote, top | the points O, (−2 ; 0) with T, B (pick); asymptote x = −3 and the branche (pick); the curve and T (pick) |
| II.4a | `b26csi4II4a` | `int_parts` u = ln(x+3), v′ = x, name I, `integrals` {J} | du, v, boundary, result (choice and conclude off the plan) | u = ln(x+3), v′ = x (pick); u′(x) = 1/(x+3); v(x) = x²/2; [uv] = 0 − 2 ln 1 = 0; I = 0 − ½J (lines); conclusion (pick) |
| II.4b | `b26csi4II4b` | `fn_rewrite` x²/(x+3) = x − 3 + 9/(x+3) on ]−3, +∞[ | idea, rewrite, conclude | same denominator (pick); ((x−3)(x+3) + 9)/(x+3) = (x² − 9 + 9)/(x+3) = x²/(x+3) (line); conclusion (pick) |
| II.4c | `b26csi4II4c1` | `int_value` x²/(x+3) on [−2, 0], name J | form, primitive, value, conclude | use II.4b's form (pick); x²/2 − 3x + 9 ln(x+3) (line); F(0) − F(−2) = 9 ln 3 − 8 (line); conclusion (pick) |
| II.4c | `b26csi4II4c2` | `int_value` −x ln(x+3) on [−2, 0], `known`, `region` (axis on top, 𝒞 below), name K, `integrals` {I, J} | region, form, value, conclude | the four borders on `comp.AreaUnderCurve`; f ≤ 0 on [−2, 0] so 𝒜 = −I (pick); K = −I = ½J = (9/2) ln 3 − 4 (line); conclusion (pick) |

Named integrals (the app's notation; the paper writes the integrals in full): I = ∫_{−2}^{0} f(x) dx, J = ∫_{−2}^{0} x²/(x+3) dx, and K = ∫_{−2}^{0} −f(x) dx = 𝒜 on the area board (int_value names are I, J, K, L only; 𝒜 cannot be a line name). The wordings of II.4a and II.4c say so.

None is «Bientôt». All 11 gap-map rows of `4sab-bac-si-ln` are `ok`; no `extend` row.

### The numbers (engine, probes of 2026-12-12, notes folder `b26csi4/c1.json` to `c4.json`)

All 14 graphs build (`buildGraphFor`) and the right lines are credited:
- `letter_lines` I.1: «f′(x) = a ln(x+3) + (ax+b)/(x+3)» credited (derivative checked by `derivativeOf`).
- `letter_lines` I.2a1: «a ln(1) + (−2a+b)/1 = −2a + b» credited.
- `sys_solve`: {b = 0, −2a + b = −2} → (a ; b) = (1 ; 0); «−2a = −2», «a = 1» support, «S = {(1;0)}» credited.
- `fn_limit_lines`: f → +∞ at +∞; f(x)/x = ln(x+3) → +∞; f → +∞ at −3⁺ (ln(x+3) → −∞, x → −3, product of signs).
- `curve_read`: f′(α) = 0 (α root of ln(x+3) + x/(x+3) in [−1,2 ; −1,1], α ≈ −1,1555); signs of f′ confirmed: − on ]−3, α[, + on ]α, +∞[.
- `fn_variation`: f decreasing then increasing, minimum at α (f(α) = −α²/(α+3) ≈ −0,724, kept as a symbol, as the paper).
- `int_parts`: u′ = 1/(x+3), v = x²/2, [uv]_{−2}^{0} = 0, I = 0 − ½J = 4 − (9/2) ln 3 ≈ −0,9438 (credited).
- `fn_rewrite`: ((x−3)(x+3) + 9)/(x+3) = … = x²/(x+3) credited in both directions.
- `int_value` J: primitive x²/2 − 3x + 9 ln(x+3); J = 9 ln 3 − 8 ≈ 1,8875.
- `int_value` K (area): region axis above 𝒞 on [−2, 0] (checked by `regionOf`); K = −I = ½J = (9/2) ln 3 − 4 ≈ 0,9438; the slip «𝒜 = I = 4 − (9/2) ln 3» (sign forgotten) is named.
- The corrigé in BAC_SI.md agrees on every value.

### Facts and pictures (D113)

- I.1: (ln u)′ = u′/u with u = x + 3 > 0 on ]−3, +∞[. Picture: the curve of ln(x+3) with its domain.
- I.2a: the slope of T is f′(−2); a point on 𝒞 gives a value of f. Picture: a model curve with a tangent and its slope.
- I.2b: x → +∞ and ln(x+3) → +∞, a product of two +∞; f(x)/x → +∞ means a vertical direction. Picture: a model with a vertical branche parabolique.
- I.2c: ln(x+3) → −∞ near −3⁺, times x → −3 (negative): +∞. Picture: ln(x+3) near −3.
- II.1: a point of (Γ) on the axis means f′ = 0 there; (Γ) under the axis means f′ < 0. Picture: (Γ) with A, drawn by `FunctionPlot`.
- II.2: the sign of f′ gives the arrows; the ends come from I.2b and I.2c.
- II.4a: in ∫ x ln(x+3), ln(x+3) is the part we derive (its derivative is simpler), x the part we integrate.
- II.4c: f ≤ 0 on [−2, 0] (x ≤ 0 and ln(x+3) ≥ 0), so the area is −∫f. Picture: the region under the axis on `comp.AreaUnderCurve`.

### The board and the solo sheet

- II.4c2 opens on `comp.AreaUnderCurve` (mode borders): the axis on top, 𝒞 below, x = −2 and x = 0, as `bac2022c-sc-ex4` Q7c.
- II.1a, II.1b and II.3 show (Γ) or 𝒞 with a `FunctionPlot` extra; no curve drawing on the board.
- II.4a: the choice and the conclusion picks are off the plan (int_parts has 6 cards), as in the pilot `4sab-int-5`.

### Deviations from the paper

- I.2a is two board steps (f′(−2) in a and b, then the system).
- I.2b is two board steps (lim f, then lim f(x)/x with the interpretation of both).
- II.4c is two board steps (J, then the area); the integrals are named I, J, K on the board.
- II.1b is two picks with the engine confirming the signs (a solution set read needs a one-letter function name, and (Γ) is f′).
- II.2 keeps the minimum as the symbol f(α) (no value line, as the paper).

## Tutor notes (stage 4, for TUTOR_NOTES['bac2026c-si-ex4'])

- `b26csi4I1`: f(x) = (ax + b) ln(x + 3) is a product; a and b are plain numbers. (uv)′ = u′v + uv′ with (ln(x + 3))′ = 1/(x + 3), not 1/x. Picture: the curve of a model h(x) = x ln(x + 5) and of ln(x + 5) (FunctionPlot, named h, g) to show the domain x > −5 and that ln needs a positive inside.
- `b26csi4I2a1`: the slope of T is f′(−2) (the number in front of x), the point O gives f(0) = 0. ln 1 = 0 kills the first term. Picture: a model curve h(x) = x²/4 with its tangent at x = 2 (FunctionPlot with a point marker).
- `b26csi4I2a2`: f(0) = b ln 3 and ln 3 ≠ 0, so b = 0; then substitution gives a = 1; the couple is (a ; b). Picture: ln(x + 5) above the axis at 0 (FunctionPlot) to show ln of a number other than 1 is not zero.
- `b26csi4I2b1`: x → +∞ and ln(x + 3) → +∞: a product, no forme indéterminée (only 0 × ∞ is). Picture: h(x) = x ln(x + 5) for large x (FunctionPlot).
- `b26csi4I2b2`: f(x)/x = ln(x + 3) after simplifying by x ≠ 0; → +∞ means a branche parabolique de direction (O, j⃗), not (O, i⃗), no oblique asymptote. Picture: ln(x + 5) growing slowly but without bound, and h rising faster than any line (FunctionPlot).
- `b26csi4I2c`: near −3⁺, x → −3 (negative) and ln(x + 3) → −∞: rule of signs gives +∞; asymptote x = −3, vertical (not y = −3). Picture: ln(x + 5) diving near −5 and h(x) = x ln(x + 5) rising near −5 (FunctionPlot).
- `b26csi4II1a`: (Γ) is the curve of f′, not of f: A on the axis means f′(α) = 0, hence a horizontal tangent to 𝒞 at B (not to (Γ) at A). Picture: (Γ) itself (FunctionPlot of ln(x + 3) + x/(x + 3), no name), and a model u = h′ = ln(x + 5) − 1 crossing the axis.
- `b26csi4II1b`: below the axis f′ < 0, above f′ > 0; read position, not whether (Γ) rises. Picture: (Γ) or the model u crossing the axis once (FunctionPlot).
- `b26csi4II2`: arrows follow the sign of f′; the ends are the limits of I.2b and I.2c (+∞ both); minimum kept as f(α) ≈ −0,72. Picture: 𝒞 with its lowest point near α (FunctionPlot of x ln(x + 3)), model h(x) = (x + 5)ln(x + 5) − (x + 5) with minimum at −4.
- `b26csi4II3`: points O, (−2 ; 0) where T touches 𝒞, B under the axis; asymptote x = −3, branche (O, j⃗); f′ increasing so 𝒞 stays above T. Picture: 𝒞 with the point (−2 ; 0) (FunctionPlot), model x²/4 above its tangent.
- `b26csi4II4a`: u = ln(x + 3) (derive it), v′ = x (integrate it: x²/2); [uv] from −2 to 0 is 0 (v(0) = 0, ln 1 = 0); I = 0 − ½J, the minus sign of the formula. Picture: x ln x on [1, 2] (FunctionPlot), x²/2 for v.
- `b26csi4II4b`: start from the right side, same denominator x + 3, (x − 3)(x + 3) = x² − 9, the 9 stays. Picture: x²/(x + 4) (FunctionPlot), the same curve for both writings.
- `b26csi4II4c1`: with 4.b, J = ∫ (x − 3 + 9/(x + 3)) = [x²/2 − 3x + 9 ln(x + 3)] = 9 ln 3 − 8; F(0) first. Picture: x²/(x + 4) and ln x (FunctionPlot).
- `b26csi4II4c2`: on [−2, 0], x ≤ 0 and ln(x + 3) ≥ 0, so 𝒞 is under the axis: the axis is the top border, 𝒜 = −I = ½J = (9/2) ln 3 − 4 ≈ 0,94 u.a. (board name K). Picture: the region between the axis and 𝒞 on comp.AreaUnderCurve; model w(x) = x² − 3x under the axis on [0, 3] (AreaUnderCurve read-only).

## Owner's answer

Parallel batch: nothing new, defaults used (2026-12-12).

## Decisions

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
