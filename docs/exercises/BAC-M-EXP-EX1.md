# bac-m-exp-ex1

- Chapter: `4s-m.fonction-exponentielle` (Fonction exponentielle, year 4s, mathematiques), listed after bac2022c-ex4
- Subject: analysis
- Source: our own exercise, `docs/exercises/4s-m/BAC_M_EXP_EX1.md` (statement and corrigé in French), verified by `docs/exercises/4s-m/check_bac_m_exp_ex1.py` (122 checks pass, 2026-11-22). No paper or published correction is copied.
- Model in the app: bac2022c-ex4 (`fn_parity`, `fn_derivative`, `fn_variation`, the domain / conclusion / interpretation / table / curve cards); the limit and relation templates of `docs/LIM_RELATION_LINES_PLAN.md` (`fn_limit_lines`, `fn_relation`, `fn_encadrement`; planned, not built)
- Stage: 0, the plan (the owner says yes before stage 1)
- Build order: after milestone B of `LIM_RELATION_LINES_PLAN.md`, and after `BAC-M-LN-EX1.md` (it shares `fn_variation` without a top value). Needs the `fn_derivative` fix first (below).

## Stage 0: the plan

### The statement, in French

**Exercice (6 points)**

**Partie A.** Soit g la fonction définie sur ℝ par g(x) = eˣ − x − 1.

1. a) Calculer lim_{x→−∞} g(x) et lim_{x→+∞} g(x).
   b) Dresser le tableau de variation de g.
   c) En déduire que pour tout réel x, eˣ ≥ x + 1.

**Partie B.** Soit f la fonction définie sur ℝ* par f(x) = (eˣ + 1)/(eˣ − 1) − x. On note (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

1. a) Montrer que f est impaire.
   b) Calculer lim_{x→0⁻} f(x) et lim_{x→0⁺} f(x). Interpréter graphiquement les résultats.
2. a) Vérifier que pour tout réel x ≠ 0, f(x) = 1 − x + 2/(eˣ − 1).
   b) Calculer lim_{x→+∞} f(x).
   c) À l'aide de la partie A, montrer que pour tout réel x > 0, 0 < f(x) + x − 1 ≤ 2/x.
   d) Montrer que la droite Δ : y = −x + 1 est une asymptote à (C) au voisinage de +∞, et préciser la position de (C) par rapport à Δ sur ]0, +∞[.
   e) En déduire lim_{x→−∞} f(x), puis que la droite Δ′ : y = −x − 1 est une asymptote à (C) au voisinage de −∞ ; préciser la position de (C) par rapport à Δ′ sur ]−∞, 0[.
3. a) Montrer que pour tout réel x ≠ 0, f′(x) = −(e²ˣ + 1)/(eˣ − 1)².
   b) Dresser le tableau de variation de f.
4. Montrer que l'équation f(x) = 0 admet dans ]0, +∞[ une unique solution α, et que 1,54 < α < 1,55. En déduire les solutions dans ℝ* de l'équation f(x) = 0.
5. Tracer Δ, Δ′ et (C).

### The questions, one line each

One app question is one method block with one template; `fn_limit_lines` holds one limit (one point). So A.1.a, B.1.b (two limits each) and B.2.e (two limits and a position) are split: 18 app questions for the 14 printed lines (open question 1). The paper keeps the printed numbering.

| id | asked | uses | template |
|---|---|---|---|
| exp1A1a1 | lim g at −∞ | — | `fn_limit_lines` (at −∞) |
| exp1A1a2 | lim g at +∞ | — | `fn_limit_lines` (at +∞, a forme indéterminée) |
| exp1A1b | the table of g | 1a, g(0) | existing `fn_variation` (builds today) |
| exp1A1c | eˣ ≥ x + 1 | 1b (minimum 0 at 0) | `fn_relation` (claim on ℝ, `given`) |
| exp1B1a | f odd | — | existing `fn_parity`, `parity: "odd"` (builds today) |
| exp1B1b1 | lim f at 0⁻, interpret | — | `fn_limit_lines` (at 0, left) |
| exp1B1b2 | lim f at 0⁺, interpret | — | `fn_limit_lines` (at 0, right) |
| exp1B2a | f(x) = 1 − x + 2/(eˣ − 1) | — | **new** tiny `fn_rewrite` (existing expression lines) |
| exp1B2b | lim f at +∞ | 2a | `fn_limit_lines` (at +∞) |
| exp1B2c | 0 < f(x) + x − 1 ≤ 2/x on ]0, +∞[ | A.1.c, 2a | `fn_relation` (claim on ]0, +∞[, `given`) |
| exp1B2d | Δ asymptote at +∞, position on ]0, +∞[ | 2c (or 2a) | `fn_limit_lines` (expression f(x) − (−x + 1), at +∞, value 0, `given`) |
| exp1B2e1 | lim f at −∞ | 1a (odd), 2b | `fn_limit_lines` (at −∞) |
| exp1B2e2 | Δ′ asymptote at −∞ | 2d, 1a | `fn_limit_lines` (expression f(x) − (−x − 1), at −∞, value 0, `given`) |
| exp1B2e3 | position of (C) and Δ′ on ]−∞, 0[ | 2e2 | `fn_relation` (claim on ]−∞, 0[) |
| exp1B3a | f′(x) = −(e²ˣ + 1)/(eˣ − 1)² | — | existing `fn_derivative` **after a fix** (refused today: the pole at 0, «What is new» 4) |
| exp1B3b | the table of f | 3a, 1b, 2b, 2e1 | existing `fn_variation` **without a top value** (additive, shared with the ln exercise) |
| exp1B4 | unique α in ]0, +∞[, 1,54 < α < 1,55, solutions −α and α | 3b, 1a | `fn_encadrement` + a closing pick (open question 5) |
| exp1B5 | the curve | everything above | cards; `fn_sketch` (`symmetry`, `asymptote`, …) with its cards from the arguments (additive) |

Cross-question values: none carried as an engine input; earlier results are recalled on cards («D'après A.1.c : eˣ ≥ x + 1», «f est impaire») and in the paper skeleton.

### The numbers

Computed 2026-11-22 two ways: (1) the app's engine, by a throwaway jest probe (deleted after) calling `parseExpression` then `evaluateReal` and `evaluateExact`, `checkEquivalence` for the rewritten forms, `buildGraphFor` for the existing templates and `judgeExprLine` for the existing lines; (2) `check_bac_m_exp_ex1.py`, written apart. They agree on every row. The limit and relation engines are not built: their rows come from `evaluateReal` probes and the script.

**Engine finding:** `evaluateExact` returns null for any expression with `e` (even `e^0-0-1`, exact value 0). Every value with e comes from `evaluateReal`; only the rows written without e have an exact fraction.

| value | expression (safe parser) | engine `evaluateReal` | `evaluateExact` | script |
|---|---|---|---|---|
| g(0) | `e^0-0-1` | 0 | null | 0 |
| g(0), e⁰ written as 1 | `1-0-1` | 0 | 0 | — |
| f(1,54) | `(e^1.54+1)/(e^1.54-1)-1.54` | 0.005763605779785186 | null | 0.005764 |
| f(1,55) | `(e^1.55+1)/(e^1.55-1)-1.55` | −0.01112998310445068 | null | −0.011130 |
| f(1,5), f(1,6) (to 10⁻¹) | same form | 0.07443383357773659, −0.09405929795629353 | null | 0.0744, −0.0941 |
| f(1,53), f(1,56) (one step off) | same form | 0.022764582337013284, −0.027918299496934473 | null | same sign as their neighbour (checked) |
| α | bisection on `(e^x+1)/(e^x-1)-x` over [1.5, 1.6], `evaluateReal` | 1.5434046384182083 | — | 1.5434046384 |
| −α | f(−α) = −f(α) | — | — | f(−α) = 0 (checked) |
| f(ln 2) (curve) | `(e^(ln(2))+1)/(e^(ln(2))-1)-ln(2)` | 2.3068528194400555 | null | 3 − ln 2 = 2.3069 |
| 3 − ln 2 | `3-ln(2)` | 2.3068528194400546 | null | equal |
| f′(ln 2) (curve) | `-(e^(2ln(2))+1)/(e^(ln(2))-1)^2` | −5.000000000000003 | null | −5 |
| f(1) = 2/(e − 1) (curve; f(−1) = −f(1)) | `(e+1)/(e-1)-1` | 1.163953413738653 | null | 1.1640 |

Limits, probed with `evaluateReal` (the script probes further):

| limit | engine values | value |
|---|---|---|
| g at −∞ | g(−10), g(−100) = 9.0000454, 99 | +∞ |
| g at +∞ | g(10), g(50), g(100) = 22015.47, 5.18e21, 2.69e43 | +∞ |
| f at 0⁻ | f(−10⁻³), f(−10⁻⁶) = −1999.999, −2.0e6 | −∞ |
| f at 0⁺ | f(10⁻³), f(10⁻⁶) = 1999.999, 2.0e6 | +∞ |
| f at +∞ | f(10), f(50) = −8.99991, −49 | −∞ |
| f(x) − (−x + 1) = 2/(eˣ − 1) at +∞ | at 5, 10, 20: 0.013567, 9.0804e−5, 4.1223e−9 | 0 |
| f(x) − (−x − 1) = 2eˣ/(eˣ − 1) at −∞ | at −5, −10, −20: −0.013567, −9.0804e−5, −4.1223e−9 | 0 |
| f at −∞ | by oddness; script: f(−t) > t − 1.01 for t = 10 … 300 | +∞ |
| (slip) f(x) + x at +∞ | script: 1 | 1 |
| (slip) f(x) − (x + 1) at −40 | script: 78 | not 0 |

Rewritten forms, `checkEquivalence` (36 points, 0 excluded where f is undefined): all «equivalent»: `e^x-x-1` and `x(e^x/x-1-1/x)`; `(e^(-x)+1)/(e^(-x)-1)+x`, `(1+e^x)/(1-e^x)+x` and `-((e^x+1)/(e^x-1)-x)`; `(e^x+1)/(e^x-1)-x`, `(e^x-1+2)/(e^x-1)-x` and `1-x+2/(e^x-1)`; `-2e^x/(e^x-1)^2-1` and `-(e^(2x)+1)/(e^x-1)^2`; `f(x)-(-x-1)`, `2+2/(e^x-1)` and `2e^x/(e^x-1)`.

Existing templates on these functions (`buildGraphFor`): `fn_parity` `{expr: "(e^x+1)/(e^x-1)-x", parity: "odd", goals: ["x-(e^x+1)/(e^x-1)"], knownWrong: …}` builds; `fn_variation` for g (at 0, top 0, forms `1-0-1`, `0`, slip `0-0-1` `exp_zero_is_zero`) builds; `fn_derivative` for g (target `e^x-1`) builds; today's `fn_limit` on f(x) − (1 − x) at +∞ (goal `2/(e^x-1)`, limit 0) builds. `fn_derivative` for f (target `-(e^(2x)+1)/(e^x-1)^2`, inner `e^x` of `e^x-1`) is **refused**: «the target is not f′ at 0». It checks the derivative at the fixed points −2, −0.7, 0, 0.4, 1.3, and 0 is the pole of f.

### Known wrong values and typical mistakes

«exists»: the board names it today (probed with `judgeExprLine`). Slip ids from `LIM_RELATION_LINES_PLAN.md` § 3.5 are reused as planned there (`inf_sign`, `lim_dropped`, `not_indeterminate`, `ineq_false_somewhere`, `ineq_strict`, `strict_needed`, `alpha_outside`; the notes `fi_not_a_value`, `alpha_wide`). Other new ids get an English description and derja at stage 1.

| q | wrong | where it comes from | how it is detected |
|---|---|---|---|
| A1a1 | `= −∞` | the sign of −x at −∞ | `fn_limit_lines` value check: `inf_sign` |
| A1a2 | `= 0` | «+∞ − ∞» taken as a value (`fi_as_value`, new value slip) | value check: ≠ +∞; after a form side, the note `fi_not_a_value` |
| A1a2 | `= −∞` | −x taken as the winner (`dominant_term_wrong`, new value slip) | `inf_sign` |
| A1b | top `0 − 0 − 1 = −1` | e⁰ taken as 0 (`exp_zero_is_zero`, existing id) | exists (`topSlips`, probe: builds) |
| A1b | minimum at 1, or g increasing | g′(x) = eˣ − 1 misread | card |
| A1c | `e^x > x + 1` for every x | strict instead of large | `ineq_false_somewhere` at x = 0 (equality, script); `holdsOn` samples the nice point 0 |
| A1c | `e^x ≤ x + 1` | reversed | `ineq_false_somewhere`, x = 1 (script) |
| A1c | `e^x > x` | true, but not the asked claim | `fn_relation`: holds, but the last side is not in the form of `rhs` (`x+1`) |
| B1a | `(e^x-1)/(e^x+1)+x` | e⁻ˣ read as −eˣ (`exp_negative_sign`, existing id) | exists (probe: named) |
| B1a | `(1+e^x)/(e^(-x)-1)+x` | only the numerator multiplied by eˣ (`multiplies_one_part`, existing id) | exists (`knownWrong`; script: differs) |
| B1a | `(e^(-x)+1)/(e^(-x)-1)-x` | x not replaced in −x (`x_not_replaced`, new) | exists (`knownWrong`; script: differs) |
| B1a | the line equal to f(x) | the other parity (`odd_for_even`, existing id) | exists (built in by `fn_parity`) |
| B1a | «ℝ» as the domain | 0 forgotten | card |
| B1b | 0⁻ → +∞, 0⁺ → −∞ | the sign of eˣ − 1 near 0 swapped | `inf_sign` on each side (script: f(−10⁻⁶) < 0 < f(10⁻⁶)) |
| B1b | `= ∞` (no sign) | the side not studied | the note «+∞ ولا −∞؟» (§ 6, open question 12 there) |
| B1b | «y = 0 asymptote horizontale» | the interpretation reversed | card |
| B2a | `1-x+1/(e^x-1)` | the remainder 1 instead of 2 (`remainder_wrong`, new) | exists (probe: named) |
| B2b | `= 1` | the fraction's limit only, −x forgotten (`term_dropped`, new value slip) | value check: ≠ −∞ |
| B2c | `2/(e^x - 1) ≥ 2/x` | the inverses not reversed | `ineq_false_somewhere`, x = 1 (1.164 < 2, script) |
| B2c | the claim on ℝ* | x > 0 forgotten | the claim is on ]0, +∞[ only; on ℝ*, `0 < 2/(e^x − 1)` is false at x = −1 (script): a card |
| B2c | `… ≤ 2/x` reached, «0 <» missing | the left part not shown | card (it is immediate: 2 > 0, eˣ − 1 > 0) |
| B2d | Δ written y = −x | +1 forgotten | its body is not f(x) − (−x + 1) near +∞; its limit is 1 (script) |
| B2d | «au-dessous de Δ» | the position reversed | card (2c gives the sign) |
| B2e1 | `= −∞` | the oddness read as «the same limit» | `inf_sign` |
| B2e2 | Δ′ : y = x + 1 | an axial symmetry instead of the centre O | its body differs near −∞, the gap does not tend to 0 (script: f(−40) − (−39) = 78); card |
| B2e3 | `2e^x/(e^x − 1) > 0` | the central symmetry keeps the side (it swaps it) | `ineq_false_somewhere` on ]−∞, 0[ (script); card |
| B3a | `2e^(2x)/(e^x-1)^2-1` | the quotient rule with + (`quotient_sign`, existing id) | exists (`knownWrong`; script: differs) |
| B3a | `-2e^x/(e^x-1)-1` | the denominator not squared (`den_not_squared`, existing id) | exists |
| B3a | `-2e^x/(e^x-1)^2` | the derivative of −x dropped (`linear_term_dropped`, new) | exists (probe: named, `where: numerator`) |
| B3a | `-2e^x/(e^x-1)^2+1` | the sign of (−x)′ lost (`linear_term_sign`, new) | exists (`knownWrong`; script: differs) |
| B3b | «f décroissante sur ℝ*» | ℝ* is not an interval | card; script: f(−1) ≈ −1.164 < f(1) ≈ 1.164 |
| B4 | `1,53 < α < 1,54` or `1,55 < α < 1,56` | one step off | `alpha_outside`: f(1,53) = 0.0228 and f(1,54) = 0.0058 have the same sign (f(1,55), f(1,56) = −0.0111, −0.0279) |
| B4 | `1,5 < α < 1,6` | true, to 10⁻¹ | note `alpha_wide` |
| B4 | `f(1,54) < 0` | f taken as increasing (the signs swapped) | the sign line on numbers is false (0.0058 > 0) |
| B4 | the theorem applied on ℝ* | ℝ* is not an interval | card (`tvi`: «sur l'intervalle ]0, +∞[») |
| B4 | only α, or 0 as a solution | oddness not used, or f(0) taken as defined | card (the closing pick) |

### Coincidences on the board (no slip, but the board must know)

1. **lim f at −∞ and at 0⁺ are both +∞**, at +∞ and at 0⁻ both −∞: a right value at the wrong place. Each limit line carries its point (x → 0⁺, x → −∞); a wrong point is `lim_wrong_point`.
2. **Δ and Δ′ differ by 2**: at −∞, a body equal to f(x) − (−x + 1) = 2/(eˣ − 1) tends to −2, not 0, and it is not a rewriting of f(x) − (−x − 1) near −∞: the two are told apart.
3. **2.d by the squeeze or directly**: both roads end at the same limit 0 (open question 3).

### Each question's steps

Plan cards in French here; derja on the board at stage 1 (`reviewed: false`). His lines carry no label in front: he writes the expression, also under lim (`lim_{x→+∞} 2/(e^x − 1) = 0`), unless the name group `f(…)` of `LIM_RELATION_LINES_PLAN.md` is built. The cards avoid «partie»: «D'après A.1.c», never «la partie A».

Kinds: **[existing]** an `exprLine` line the board judges today; **[limit]** a limit line, **[relation]** a relation line (claim, encadrement or a sign on numbers), both from `LIM_RELATION_LINES_PLAN.md`; **[card]** a pick among sentences.

**exp1A1a1 — limite de g en −∞.** `fn_limit_lines` `{expr: "e^x-x-1", at: "-inf", value: "+inf"}` (no forme indéterminée).
- Cards: 1 `rewrite` «eˣ → 0 et −x − 1 → +∞ : pas de forme indéterminée» [card, as in the ln exercise's open question 3] · 2 `limit` «La limite» [limit] · 3 `interpret` «g(x) devient très grand vers −∞» [card].
- Line: `lim_{x→−∞} (e^x − x − 1) = +∞`.

**exp1A1a2 — limite de g en +∞.** `fn_limit_lines` `{expr: "e^x-x-1", at: "+inf", value: "+inf", goals: ["x(e^x/x-1-1/x)"], valueSlips: [fi_as_value 0, dominant_term_wrong -inf]}`.
- Cards: 1 `rewrite` «« +∞ − ∞ » est une forme indéterminée : on met x en facteur» [limit] · 2 `limit` «La limite usuelle eˣ/x → +∞» [limit] · 3 `interpret` «g(x) devient très grand vers +∞» [card].
- Line: `lim_{x→+∞} (e^x − x − 1) = lim_{x→+∞} x(e^x/x − 1 − 1/x) = +∞`.

**exp1A1b — tableau de variation de g.** `fn_variation` `{expr: "e^x-x-1", at: 0, top: [0, 1], topForms: ["1-0-1", "0"], topSlips: [{expr: "0-0-1", id: "exp_zero_is_zero"}]}`.
- Cards: 1 `sign` «g′(x) = eˣ − 1 > 0 ⟺ x > 0» [card; an `fn_equiv` line `e^x − 1 > 0 ⇔ x > 0` later] · 2 `top` «La valeur en 0» [existing number line] · 3 `ends` «Les limites de 1.a» [card] · 4 `table` «Le tableau» [card: three tables].
- Line: `1 − 0 − 1 = 0` (e⁰ = 1 written first: `e^0-0-1` is not exact today).

**exp1A1c — eˣ ≥ x + 1.** `fn_relation` `{expr: "e^x-x-1", lhs: "e^x", rel: "≥", rhs: "x+1", on: ℝ, given: true}`.
- Cards: 1 `rewrite` «Le minimum de g est g(0) = 0» [card] · 2 `compare` «Donc g(x) ≥ 0, puis on isole eˣ» [relation] · 3 `conclude` «Pour tout réel x, eˣ ≥ x + 1 (égalité en 0 seulement)» [card].
- Lines: `e^x = (e^x − x − 1) + x + 1 ≥ 0 + x + 1 = x + 1` (a chain from `lhs` to `rhs`), or the copy's two lines `e^x − x − 1 ≥ 0` then `e^x ≥ x + 1` (as the ln exercise's 1.d, its open question 5).

**exp1B1a — f impaire.** `fn_parity` `{expr: "(e^x+1)/(e^x-1)-x", parity: "odd", goals: ["x-(e^x+1)/(e^x-1)"], knownWrong: [exp_negative_sign, multiplies_one_part, x_not_replaced]}`.
- Cards: 1 `domain` «ℝ* est symétrique par rapport à 0» [card] · 2 `rewrite` «f(−x), en multipliant haut et bas par eˣ» [existing] · 3 `conclude` «f(−x) = −f(x) : f est impaire, (C) est symétrique par rapport à O» [card].
- Line: `(e^(−x) + 1)/(e^(−x) − 1) + x = (1 + e^x)/(1 − e^x) + x = −((e^x + 1)/(e^x − 1) − x)` (probe: accepted, final, also with `f(-x) =` in front; `e^(-x)` needs its brackets, `e^-2x` reads as e⁻²·x).

**exp1B1b1 — limite en 0⁻.** `fn_limit_lines` `{expr: "(e^x+1)/(e^x-1)-x", at: "0", side: "left", value: "-inf"}`.
- Cards: 1 `rewrite` «eˣ + 1 → 2 ; x < 0 donc eˣ < 1 : eˣ − 1 → 0⁻» [card] · 2 `limit` «La limite» [limit] · 3 `interpret` «x = 0 est une asymptote verticale» [card].
- Line: `lim_{x→0⁻} ((e^x + 1)/(e^x − 1) − x) = −∞`.

**exp1B1b2 — limite en 0⁺.** The same with `side: "right"`, `value: "+inf"`; card 1 «x > 0 donc eˣ > 1 : eˣ − 1 → 0⁺». Line: `lim_{x→0⁺} ((e^x + 1)/(e^x − 1) − x) = +∞`.

**exp1B2a — f(x) = 1 − x + 2/(eˣ − 1).** `fn_rewrite` (new, tiny) `{ref: "(e^x+1)/(e^x-1)-x", target: "1-x+2/(e^x-1)", exclude: [0], knownWrong: [{expr: "1-x+1/(e^x-1)", id: "remainder_wrong"}]}`.
- Cards: 1 «eˣ + 1 = (eˣ − 1) + 2» [card] · 2 «On sépare la fraction» [existing] · 3 «f(x) = 1 − x + 2/(eˣ − 1)» [card].
- Line: `(e^x − 1 + 2)/(e^x − 1) − x = 1 + 2/(e^x − 1) − x = 1 − x + 2/(e^x − 1)` (probe: accepted, final; the target alone is a copy, `skipped`).

**exp1B2b — limite de f en +∞.** `fn_limit_lines` `{expr: "(e^x+1)/(e^x-1)-x", at: "+inf", value: "-inf", goals: ["1-x+2/(e^x-1)"], valueSlips: [{value: "1", id: "term_dropped"}]}`.
- Cards: 1 `rewrite` «On prend l'écriture de 2.a» [limit] · 2 `limit` «2/(eˣ − 1) → 0 et 1 − x → −∞» [limit] · 3 `interpret` «f(x) devient très négatif» [card].
- Line: `lim_{x→+∞} ((e^x + 1)/(e^x − 1) − x) = lim_{x→+∞} (1 − x + 2/(e^x − 1)) = −∞` (the road `lim_{x→+∞} (1 + e^(−x))/(1 − e^(−x)) − x` is a rewriting too).

**exp1B2c — 0 < f(x) + x − 1 ≤ 2/x.** `fn_relation` `{lhs: "(e^x+1)/(e^x-1)-x+x-1", rel: "≤", rhs: "2/x", on: ]0, +∞[, given: true, rewriteGoals: ["2/(e^x-1)"]}`.
- Cards: 1 `rewrite` «D'après 2.a : f(x) + x − 1 = 2/(eˣ − 1)» [`=` lines] · 2 «D'après A.1.c, pour x > 0 : eˣ − 1 ≥ x > 0 ; les inverses changent l'ordre» [card] · 3 `compare` «2/(eˣ − 1) ≤ 2/x» [relation] · 4 `conclude` «Et 2/(eˣ − 1) > 0 : 0 < f(x) + x − 1 ≤ 2/x» [card].
- Lines: `(e^x + 1)/(e^x − 1) − x + x − 1 = (e^x + 1)/(e^x − 1) − 1 = 2/(e^x − 1)` · `2/(e^x − 1) ≤ 2/x` on ]0, +∞[ (the double inequality «0 < … ≤» in one line is not in `fn_relation`'s one relation: the left part is the closing card, open question 4).

**exp1B2d — asymptote Δ, position.** `fn_limit_lines` `{expr: "(e^x+1)/(e^x-1)-x-(1-x)", at: "+inf", value: "0", given: true, goals: ["2/(e^x-1)"]}`.
- Cards: 1 `rewrite` «f(x) − (−x + 1) = 2/(eˣ − 1)» (or «par encadrement, 2.c», open question 3) [limit] · 2 `limit` «La limite» [limit] · 3 `interpret` «Δ est asymptote oblique au voisinage de +∞, et (C) est au-dessus de Δ sur ]0, +∞[ (2.c)» [card].
- Line: `lim_{x→+∞} 2/(e^x − 1) = 0` (its body equals f(x) − (−x + 1) near +∞).

**exp1B2e1 — limite de f en −∞.** `fn_limit_lines` `{expr: "(e^x+1)/(e^x-1)-x", at: "-inf", value: "+inf", goals: ["1-x+2/(e^x-1)"]}`.
- Cards: 1 `rewrite` «f impaire : lim_{x→−∞} f(x) = −lim_{t→+∞} f(t) ; ou l'écriture de 2.a» [card] · 2 `limit` «La limite» [limit] · 3 `interpret` «f(x) devient très grand vers −∞» [card].
- Line: `lim_{x→−∞} (1 − x + 2/(e^x − 1)) = +∞` (2/(eˣ − 1) → −2 and 1 − x → +∞).

**exp1B2e2 — asymptote Δ′.** `fn_limit_lines` `{expr: "(e^x+1)/(e^x-1)-x-(-x-1)", at: "-inf", value: "0", given: true, goals: ["2e^x/(e^x-1)", "2+2/(e^x-1)"]}`.
- Cards: 1 `rewrite` «Le symétrique de Δ par rapport à O est Δ′ : y = −x − 1 ; f(x) − (−x − 1) = 2eˣ/(eˣ − 1)» [limit] · 2 `limit` «eˣ → 0 et eˣ − 1 → −1» [limit] · 3 `interpret` «Δ′ est asymptote oblique au voisinage de −∞» [card].
- Line: `lim_{x→−∞} 2e^x/(e^x − 1) = 0`.

**exp1B2e3 — position de (C) et Δ′.** `fn_relation` `{lhs: "(e^x+1)/(e^x-1)-x-(-x-1)", rel: "<", rhs: "0", on: ]−∞, 0[, rewriteGoals: ["2e^x/(e^x-1)"]}`.
- Cards: 1 `rewrite` «f(x) − (−x − 1) = 2eˣ/(eˣ − 1)» [`=` lines] · 2 `compare` «x < 0 : 2eˣ > 0 et eˣ − 1 < 0» [relation] · 3 `conclude` «(C) au-dessous de Δ′ sur ]−∞, 0[ (le symétrique de « au-dessus de Δ »)» [card].
- Lines: `(e^x + 1)/(e^x − 1) − x + x + 1 = 2 + 2/(e^x − 1) = 2e^x/(e^x − 1)` · `2e^x/(e^x − 1) < 0` on ]−∞, 0[.

**exp1B3a — f′(x).** `fn_derivative` `{expr: "(e^x+1)/(e^x-1)-x", target: "-(e^(2x)+1)/(e^x-1)^2", inner: "e^x", innerOf: "e^x-1", knownWrong: [quotient_sign, den_not_squared, linear_term_dropped, linear_term_sign], exclude: [0]}` after the fix. The middle form `-2e^x/(e^x-1)^2-1` is a step, not a goal (the target is the «Montrer que» form).
- Cards: 1 `rule` «(u/v)′ avec u = eˣ + 1, v = eˣ − 1, et (−x)′ = −1» [card] · 2 `inner` «v′(x)» [existing] · 3 `derive` «f′(x), au même dénominateur» [existing].
- Lines: `e^x` · `(e^x(e^x − 1) − (e^x + 1)e^x)/(e^x − 1)^2 − 1 = −2e^x/(e^x − 1)^2 − 1 = −(e^(2x) + 1)/(e^x − 1)^2` (probe: accepted, final, with the spec built by hand; `-2e^x/(e^x-1)^2` named `linear_term_dropped`).

**exp1B3b — tableau de variation de f.** `fn_variation` without a top value.
- Cards: 1 `sign` «e²ˣ + 1 > 0 et (eˣ − 1)² > 0 : f′(x) < 0 sur ℝ*» [card] · 2 `ends` «Les limites de 1.b, 2.b et 2.e» [card] · 3 `table` «Le tableau, avec la double barre en 0» [card: three tables; one says «décroissante sur ℝ*»].

**exp1B4 — α et −α.** `fn_encadrement` `{g: "(e^x+1)/(e^x-1)-x", interval: [1.5, 1.6], name: "α", amplitude: "1/100", printed: "1,54<α<1,55"}` (one sign change on [1.5, 1.6]: script and probe), plus a closing pick.
- Cards: 1 `tvi` «Sur l'intervalle ]0, +∞[, f est continue et strictement décroissante, et f(]0, +∞[) = ℝ contient 0 : une solution unique α» [card, against «sur ℝ*»] · 2 `signs` «Le signe de f en 1,54 et en 1,55» [relation on numbers] · 3 `frame` «L'encadrement» [relation] · 4 «f impaire : f(−α) = 0 ; les solutions sont −α et α» [card, open question 5].
- Lines: `f(1,54) > 0` and `f(1,55) < 0` (with the name group; else the expression, decided by floats: |d| = 0.0058 and 0.0111) · `1,54 < α < 1,55`.

**exp1B5 — la courbe.** Board: FunctionPlot of f (registry entry with `exclude: [0]`), x = 0, Δ, Δ′, α and −α.
- Cards: 1 `symmetry` «(C) est symétrique par rapport à O» [card] · 2 `asymptote` «x = 0, Δ en +∞ (au-dessus), Δ′ en −∞ (au-dessous)» [card] · 3 «α ≈ 1,54 et −α» [card] · 4 «La courbe» [card: three sketches].

**Warm-up** (`docs/WARMUP.md`): «eˣ / x en +∞» (+∞, 0 or 1?); «signe de eˣ − 1» (négatif pour x < 0); «fonction impaire» (f(−x) = −f(x): symmetric about O, not about the y-axis); «asymptote oblique» (y = ax + b is an asymptote when f(x) − (ax + b) → 0). Topics: «limite usuelle», «signe de eˣ − 1», «fonction impaire», «asymptote oblique».

### What is new for the app (each needs its own yes)

1. **Limit lines** (`LIM_RELATION_LINES_PLAN.md`). This exercise asks for exactly these:
   - `lim_{x→−∞} (e^x − x − 1) = +∞` (−∞, no forme indéterminée);
   - `lim_{x→+∞} (e^x − x − 1) = lim_{x→+∞} x(e^x/x − 1 − 1/x) = +∞` («+∞ − ∞», a factor, the known limit eˣ/x → +∞);
   - `lim_{x→0⁻} ((e^x + 1)/(e^x − 1) − x) = −∞` and `lim_{x→0⁺} ((e^x + 1)/(e^x − 1) − x) = +∞` (a⁻ and a⁺ with opposite infinities: k/0⁻ and k/0⁺);
   - `lim_{x→+∞} ((e^x + 1)/(e^x − 1) − x) = lim_{x→+∞} (1 − x + 2/(e^x − 1)) = −∞` (or through `(1 + e^(−x))/(1 − e^(−x))`, «∞/∞» and a factor eˣ);
   - `lim_{x→+∞} 2/(e^x − 1) = 0`, its body checked equal to f(x) − (−x + 1) near +∞ (an oblique asymptote);
   - `lim_{x→−∞} (1 − x + 2/(e^x − 1)) = +∞`;
   - `lim_{x→−∞} 2e^x/(e^x − 1) = 0`, its body checked equal to f(x) − (−x − 1) near −∞ (the second oblique asymptote).
2. **Relation lines.** Exactly these:
   - `fn_relation` on ℝ: `e^x ≥ x + 1` (from a function's study; the equality at 0 must be sampled, so a strict «>» is caught);
   - `fn_relation` on ]0, +∞[: `2/(e^x − 1) ≤ 2/x` after the rewriting of f(x) + x − 1 (an inequality from A.1.c);
   - `fn_relation` on ]−∞, 0[: `2e^x/(e^x − 1) < 0` after the rewriting of f(x) − (−x − 1) (a curve and its asymptote);
   - `fn_encadrement`: `f(1,54) > 0`, `f(1,55) < 0`, `1,54 < α < 1,55` (amplitude 10⁻², f decreasing: the signs are + then −).
3. **What this exercise needs from `LIM_RELATION_LINES_PLAN.md` that it does not say yet** (same list as `BAC-M-LN-EX1.md` § What is new 3): the known limit eˣ/x → +∞ at +∞ as a leaf of the rules layer (else `x(e^x/x − 1 − 1/x)` still holds «∞/∞» for the rules and the builder refuses it as a goal); `fn_relation`'s `rewrite` with its own goal (`rewriteGoals`: 2.c, 2.e3); a closing pick after `fn_encadrement` (the solutions −α and α, open question 5); a double inequality `0 < A ≤ B` (open question 4).
4. **`fn_derivative` fix** (additive): it checks f′ at the fixed points −2, −0.7, 0, 0.4, 1.3 and refuses f because 0 is its pole (probe). Add an `exclude` argument (points skipped, as `ExprSpec.exclude`), or skip the points where f or the target is not finite. No change for bac2022c-ex4 (`exclude` absent). Needed before 3.a can be written.
5. **`fn_variation` without a top value** (shared with the ln exercise) and **`fn_rewrite`** (tiny, «Vérifier que A(x) = B(x)»: one `exprLine` node with `given: true`; why: `fn_parity`'s ref is fixed to f(−x), `fn_derivative` needs a derivative, and 2.a has no relation for `fn_relation`).
6. **Number lines with e**: `evaluateExact` is null for `e^0-0-1` (probe); as in the ln exercise, value lines read real values, else he writes e⁰ = 1 first. Pictures (small, engine data, optional): `FUNCTION_REGISTRY` entries for g and f (f with `exclude: [0]` and a `safeAbsX`, as `f_ex4`), a line marker for Δ and Δ′ (FunctionPlot has a horizontal `asymptote` only), and a picture of a central symmetry (FoldSymmetry folds about the y-axis, for an even f).
7. **The keypad**: the lim / ∞ and relation rows of `LIM_RELATION_LINES_PLAN.md` § 4 (with the variants x → 0⁻, x → 0⁺), plus `e^`.
8. Not used: `VariationTableBuilder` (no excluded point inside its scan, finite ends): the tables are picks among three tables.

### What earlier exercises taught

1. **Every node named in `graph.names`** («f(−x)», «la limite en 0⁺», «f(x) − (−x + 1)», «f′(x)», «l'encadrement de α»…); the play test checks every node is named.
2. **No label in front of a line**: `f(x) + x − 1 =` cannot be read (only a bare name with brackets followed by «=» is stripped, like `f(-x) =`); under lim, the expression too, until the name group exists. `y = −x + 1` is unreadable: Δ and Δ′ stay in the cards and the skeleton.
3. **Derja at stage 1**, French math words in their own `fr` runs (D107: «la fonction», «l'exposant», never «الدالة», «الأُس»).
4. **Never the full answer before the 3-level help ends** (CLAUDE.md rule 6).
5. **The method-word scan** (`src/method/words.ts`) refuses «partie(s)» and «combiner» in method texts: the statement keeps «À l'aide de la partie A», the cards say «D'après A.1.c».
6. **A pick before the line that writes its value is a plain `pick`**, never a card that shows the engine's value (Dénombrement Ex1).
7. **A coincidence needs the place, not a slip** (the equal limits at −∞ and 0⁺ above).

### The owner's answer

2026-11-23: **yes, build it**, with every default: ids `4s-m-ln-ex1` / `4s-m-exp-ex1` (not `bac-m-*`: «bac» ids are for real papers); a printed question with two limits, or a derivative plus a table, becomes two app questions; the tangent by a small `fn_tangent` (the line `1(x − 1) + 1 = x`, «T : y =» in the paper skeleton); α by sign lines then the encadrement, no ≈ key; `fn_derivative` gets an `exclude` argument; ln and e read as reals in value lines; shown only in the `4s-m` chapter lists. Built on `probability-v2` after the limit and relation lines (`docs/LIM_RELATION_LINES_PLAN.md`), with every one of that plan's defaults.

## Content (stages 1 to 4, 2026-11-23)

Written by a generator kept outside the repo (scratch), then checked with `npm run check:exercise -- 4s-m-exp-ex1 --stage n` after each stage; every stage passes, then «Ready».

- **Files**: `src/content/exercises/4s-m-exp-ex1.json` (18 questions `exp1A1a1` … `exp1B5`, method ids `mA1a1` … `mB5`; paper in two parts, Partie A and Partie B with their openings, no `statement`; warm-up of 4 main questions + 1 easier one; `values.g0 = fnAt(g_exp1, 0)`), `4s-m-exp-ex1.misconceptions.json` (33 entries: 8 slips, 25 pick traps), `src/content/trips.4s-m-exp-ex1.json`, `src/content/help/4s-m-exp-ex1.json` (57 ladders, 10 glossary entries) and its test `4s-m-exp-ex1.test.ts`, `src/hybrid/conductor/4s-m-exp-ex1.play.test.ts`, `TUTOR_NOTES['4s-m-exp-ex1']` (`hybridOnly`). Registered (`npm run new-exercise -- … --register`): `src/app/exercises.ts`, the help and trip registries, `4s-m.fonction-exponentielle` after `bac2022c-ex4`, the catalog index.
- **Graphs, as built** (every argument checked by the engine when the graph is built): the table of «Each question's steps» above, with these choices: every graph has `name` (`g`, `f`; `h` in the similar questions) so a line may write `f(x)`; A1a2 also has the lemma `e^x/x` with the slip `exp_over_x_zero`; A1c is `fn_relation` with `lhs: e^x`, `rhs: x+1`; B2c is `lhs: f(x)+x-1`, `rewriteGoals: [2/(e^x-1)]`; B2e3 is `lhs: f(x)-(-x-1)`, `rewriteGoals: [2e^x/(e^x-1), 2+2/(e^x-1)]`; B3a adds the middle form `-2e^x/(e^x-1)^2-1` as a goal; B4 is `fn_encadrement` with `name: f`, `printed: 1,54<α<1,55`.
- **Cards that are picks**: every card with no node (no forme indéterminée, interpretation, domain, idea, rule, theorem, sign, ends, table, symmetry, asymptotes, points, conclusions), each with one true card and two traps, every card with its French sentence for «Ma copie». B2c's «les inverses changent l'ordre» is a pick after the rewriting (`p_inverse`, not a plan card: `fn_relation` has three keys). B3b and B5 have no line at all (three picks each, no similar question).
- **Similar questions**: two per question except B3b and B5 (same structure, then a twist: another sign, an even function, a reflected asymptote, another root), all built and checked by the engine; their encadrements 1,79 < α < 1,80 and 1,04 < α < 1,05 come from the engine (bisection with `evaluateReal`, then `judgeRelationLine` on the printed line).
- **Slips with «Mes erreurs» words**: in the exercise's own file `fi_as_value`, `dominant_term_wrong`, `exp_over_x_zero`, `term_dropped`, and copies of `odd_for_even`, `exp_negative_sign`, `multiplies_one_part`, `den_not_squared` (the shared library has no title for them) with their French title and why; 25 pick traps. The four slips of lines written with x (`x_not_replaced`, `remainder_wrong`, `linear_term_dropped`, `linear_term_sign`) are appended to the shared `src/content/methodMutations.analysis.misconceptions.json` (`src/method/exprSlips.test.ts` wants every such slip there), with their words.
- **One app test made to count from `CATALOG`**: `src/app/screens/home/home.test.ts` «a domain card lists its exercises» listed `bac2022c-ex4` alone.
- **Play test** (40 tests, no AI): every question from the trip to the recipe and its two similar questions; the plan's wrong lines named (the strict «>» of eˣ ≥ x + 1 caught at x = 0, the reversed one at x = 1, `inf_sign`, `lim_wrong_point`, `fi_as_value`, `dominant_term_wrong`, `exp_over_x_zero`, `exp_zero_is_zero`, the three B1a slips, `remainder_wrong`, `term_dropped`, the inverses kept at x = 1, the symmetric side at x = −1, `strict_needed`, the four B3a slips, `alpha_outside` both ways, «1,5 < α < 1,6» a note); «ما نعرفش» to the reveal on seven steps; every node named.
- **Not detected as a slip** (the plan's «its body differs» rows): Δ written y = −x (`lim(x→+∞)(f(x)+x)=1`) and Δ′ by an axial symmetry (`lim(x→-∞)(f(x)-(x+1))=+∞`) are «support» lines, never credited, never named. Owner question: a named slip for them (a known wrong body of `fn_limit_lines`)? Default: leave them, the interpretation cards name the axial symmetry.

## Decisions

None yet (stage 0).

## Open questions (each with a default)

1. **One template per app question**: A.1.a, B.1.b and B.2.e are split, 18 app questions for 14 printed lines; or a `limits` list in `fn_limit_lines` (0⁻ and 0⁺ in one question keeps the contrast in one place). Default: split, as in the ln exercise.
2. **The id `bac-m-exp-ex1`** starts with «bac» while `NEW_EXERCISE.md` keeps it for papers; the code reads only `^bac\d{4}[pc]`. Default: keep the id as asked; `4s-m-exp-ex1` if the owner prefers the rule.
3. **2.d, the asymptote**: the statement does not say «en déduire», so both roads are right. Default: the direct limit line `lim_{x→+∞} 2/(e^x − 1) = 0`; the squeeze (2.c) is the other `rewrite` card text. A squeeze line (`lim 2/x = 0`) is not judged in version 1 (§ 2.3 «squeeze arguments other than 0 × bounded»).
4. **2.c's double inequality** `0 < f(x) + x − 1 ≤ 2/x`: one `fn_relation` claim (`≤ 2/x`) plus a closing card for «0 <», or two claims in one line? Default: the claim and the card.
5. **4's closing pick** (−α and α): an optional `conclude` card added to `fn_encadrement` (additive), or a separate pick question? Default: the optional card.
6. **`fn_derivative` fix**: an `exclude` argument, or skip non-finite samples silently? Default: `exclude` (explicit, like `ExprSpec.exclude`).
7. **The picture of the central symmetry** (1.a): FunctionPlot with a point and its image, or none? Default: none at first; FunctionPlot after the curve card.
8. **Where it shows** (D85): default only in the `4s-m` chapter list until D85 is done.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the French statement, the corrigé and the Arabic of stage 1.

## Stage 5: the simulator (2026-11-23, iPhone 17 Pro 27978103, AI off, $0.0000)

Played by script (`-devHybridActs`) on the lesson board; screenshots in the session:
- ln A1a2: `lim(x→+∞)(ln(x)−x+1) = lim(x→+∞)x(ln(x)/x−1+1/x)` then `−∞`, both credited; the docked keypad shows the limit row `lim ∞ 0` and the chips φ(x), ln(x); a long press on lim gives «x tend vers…» with x→+∞, x→−∞, x→□.
- exp A1c: `e^x−x−1 > 0` is named (strict where it should be large), with «جرّب بالعدد هذا:» and `x = 0` on its own line; the relation row `< ≤ > ≥ ⇔ 0` shows.
- ln B3: `f(0,47) < 0`, `f(0,48) > 0` credited under the pinned BUT `0,47 < α < 0,48`; the keypad offers f(□), 47, 48.

Fixed during the pass (all exercises): a folded step drew a step's two lines glued into one formula («f(0,47) < 0f(0,48) > 0») and clipped a long lim chain on the left (`CollapsedStep.tsx`: two lines side by side, a long line one size smaller); a lone Greek name in a sentence («متاع α») read as «a» in the bold UI face (`RichText.tsx`: drawn in the maths face, italic; `RichText.test.tsx`).

Not played on the device: every other question (the play test plays each to its end with no AI), the help ladders on screen, the solo sheet, the similar questions.
