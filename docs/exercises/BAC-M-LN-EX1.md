# bac-m-ln-ex1

- Chapter: `4s-m.fonction-logarithme` (Fonction logarithme népérien, year 4s, mathematiques); the chapter has no exercise yet
- Subject: analysis
- Source: our own exercise, `docs/exercises/4s-m/BAC_M_LN_EX1.md` (statement and corrigé in French), verified by `docs/exercises/4s-m/check_bac_m_ln_ex1.py` (142 checks pass, 2026-11-22). No paper or published correction is copied.
- Model in the app: bac2022c-ex4 (`fn_derivative`, `fn_variation`, the domain / conclusion / interpretation / table / curve cards); the limit and relation templates of `docs/LIM_RELATION_LINES_PLAN.md` (`fn_limit_lines`, `fn_relation`, `fn_equiv`, `fn_encadrement`; planned, not built)
- Stage: 0, the plan (the owner says yes before stage 1)
- Build order: after milestone B of `LIM_RELATION_LINES_PLAN.md` (relations and limits built). First of the two 4ème Mathématiques exercises: its existing pieces build today, while `BAC-M-EXP-EX1.md` needs a fix in `fn_derivative`.

## Stage 0: the plan

### The statement, in French

**Exercice (6,5 points)**

**Partie A.** Soit φ la fonction définie sur ]0, +∞[ par φ(x) = ln x − x + 1.

1. a) Calculer lim_{x→0⁺} φ(x) et lim_{x→+∞} φ(x).
   b) Montrer que lim_{x→1} φ(x)/(x − 1) = 0. Interpréter graphiquement ce résultat.
   c) Calculer φ′(x) pour tout x > 0, puis dresser le tableau de variation de φ.
   d) En déduire que pour tout réel x > 0, ln x ≤ x − 1.
2. Montrer que pour tout réel x > 0, x² − ln x > 0.

**Partie B.** Soit f la fonction définie sur ]0, +∞[ par f(x) = x − 1 + (1 + ln x)/x. On note (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

1. a) Calculer lim_{x→0⁺} f(x). Interpréter graphiquement le résultat.
   b) Calculer lim_{x→+∞} f(x), puis montrer que la droite Δ : y = x − 1 est une asymptote à (C) au voisinage de +∞.
   c) Étudier la position relative de (C) et Δ.
2. a) Montrer que pour tout réel x > 0, f′(x) = (x² − ln x)/x².
   b) Dresser le tableau de variation de f.
3. Montrer que l'équation f(x) = 0 admet dans ]0, +∞[ une unique solution α, et que 0,47 < α < 0,48.
4. a) Montrer que la tangente T à (C) au point A d'abscisse 1 est parallèle à Δ, et que T a pour équation y = x.
   b) Vérifier que pour tout réel x > 0, f(x) − x = φ(x)/x. En déduire la position relative de (C) et T.
5. Tracer Δ, T et (C).

### The questions, one line each

One app question is one method block with one template. `fn_limit_lines` holds one limit (one point), so a printed question that asks two limits is two app questions; A.1.c (a derivative, then a table) is two, as bac2022c-ex4 splits A3a and A3b (open question 1). The paper keeps the printed numbering.

| id | asked | uses | template |
|---|---|---|---|
| ln1A1a1 | lim φ at 0⁺ | — | `fn_limit_lines` (at 0, right) |
| ln1A1a2 | lim φ at +∞ | — | `fn_limit_lines` (at +∞, a forme indéterminée) |
| ln1A1b | lim_{x→1} φ(x)/(x − 1) = 0, interpret | φ(1) = 0 | `fn_limit_lines` (at 1, both sides, `given`) |
| ln1A1c1 | φ′(x) | — | existing `fn_derivative` (builds today) |
| ln1A1c2 | the table of φ | 1c1, 1a, φ(1) | existing `fn_variation` (builds today) |
| ln1A1d | ln x ≤ x − 1 | 1c2 (maximum 0 at 1) | `fn_relation` (claim on ]0, +∞[, `given`) |
| ln1A2 | x² − ln x > 0 | 1d | `fn_relation` (a chain ≥ = >, `given`) |
| ln1B1a | lim f at 0⁺, interpret | — | `fn_limit_lines` (at 0, right) |
| ln1B1b1 | lim f at +∞ | — | `fn_limit_lines` (at +∞) |
| ln1B1b2 | Δ asymptote at +∞ | 1b1's rewrite | `fn_limit_lines` (expression f(x) − (x − 1), at +∞, value 0, `given`) |
| ln1B1c | position of (C) and Δ | 1b2's f(x) − (x − 1) | `fn_equiv` on ]0, +∞[ |
| ln1B2a | f′(x) = (x² − ln x)/x² | — | existing `fn_derivative` (builds today) |
| ln1B2b | the table of f | 2a, A.2, 1a, 1b1 | existing `fn_variation` **without a top value** (additive, «What is new» 4) |
| ln1B3 | unique α, 0,47 < α < 0,48 | 2b | `fn_encadrement` |
| ln1B4a | T ∥ Δ and T : y = x | 2a, the slope of Δ | **new** small `fn_tangent`, or cards (open question 4) |
| ln1B4b | f(x) − x = φ(x)/x, position of (C) and T | A.1.d | `fn_relation` (its `rewrite` card is the «vérifier», its `compare` card the sign) |
| ln1B5 | the curve | everything above | cards; `fn_sketch` with its cards from the arguments (additive) |

Cross-question values: none is carried as an engine input. Earlier results are recalled on cards («D'après A.1.d : ln x ≤ x − 1») and in the paper skeleton; each line is judged against φ, f and the engine.

### The numbers

Computed 2026-11-22 two ways: (1) the app's engine, by a throwaway jest probe (deleted after) calling `parseExpression` then `evaluateReal` (floats) and `evaluateExact` (exact fractions), `checkEquivalence` for the rewritten forms, `buildGraphFor` for the existing templates and `judgeExprLine` for the existing lines; (2) `check_bac_m_ln_ex1.py`, written apart. They agree on every row. The limit and relation engines (`limitOf`, `holdsOn`, `sameTruthSet`, `rootIn`) are not built: their rows come from `evaluateReal` probes and the script.

**Engine finding:** `evaluateExact` returns null for any expression with `ln` or `e` (even `ln(1)-1+1`, exact value 0): the rational system has no `ln` and no `e`. Every value below with ln or e comes from `evaluateReal`; only the rows written without them have an exact fraction.

| value | expression (safe parser) | engine `evaluateReal` | `evaluateExact` | script |
|---|---|---|---|---|
| φ(1) | `ln(1)-1+1` | 0 | null | 0 |
| φ(1), ln 1 written as 0 | `0-1+1` | 0 | 0 | — |
| f(1) | `1-1+(1+ln(1))/1` | 1 | null | 1 |
| f(1), ln 1 written as 0 | `1-1+(1+0)/1` | 1 | 1 | — |
| f′(1) | `(1^2-ln(1))/1^2` | 1 | null | 1 |
| f(0,47) | `0.47-1+(1+ln(0.47))/0.47` | −0.008771455910708159 | null | −0.008771 |
| f(0,48) | `0.48-1+(1+ln(0.48))/0.48` | 0.0342308852495824 | null | 0.034231 |
| f(0,4), f(0,5) (to 10⁻¹) | same form | −0.39072682968538747, 0.11370563888010943 | null | −0.3907, 0.1137 |
| f(0,46), f(0,49) (one step off) | same form | −0.054193020649991985, 0.07500022882150048 | null | same sign as their neighbour (checked) |
| α | bisection on `x-1+(1+ln(x))/x` over [0.4, 0.5], `evaluateReal` | 0.4719962637344134 | — | 0.4719962637 |
| 1/e | `e^(-1)` | 0.36787944117144233 | null | 0.367879 |
| f(1/e) | `e^(-1)-1+(1+ln(e^(-1)))/e^(-1)` | −0.6321205588285577 | null | −0.632121 |
| 1/e − 1 (on Δ) | `e^(-1)-1` | −0.6321205588285577 | null | equal to f(1/e) |
| f(e) (curve) | `e-1+(1+ln(e))/e` | 2.4540407108019298 | null | 2.4540 |
| 3/4 (A.2) | `3/4` | 0.75 | 3/4 | 3/4 |
| (not asked) min of x² − ln x | `(1+ln(2))/2` | 0.8465735902799727 | null | 0.846574 |

Limits, probed with `evaluateReal` (the script probes further, to 10⁻¹² and 10¹²):

| limit | engine values | value |
|---|---|---|
| φ at 0⁺ | φ(10⁻³), φ(10⁻⁶), φ(10⁻⁹) = −5.909, −12.816, −19.723 | −∞ |
| φ at +∞ | φ(10³), φ(10⁶), φ(10⁹) = −992.09, −999985.18, −999999978.28 | −∞ |
| φ(x)/(x − 1) at 1 | at 1 − 10⁻⁴ and 1 + 10⁻⁴: 5.0003e−5, −4.9997e−5 | 0 |
| f at 0⁺ | f(10⁻³), f(10⁻⁶), f(10⁻⁹) = −5908.75, −1.2816e7, −1.9723e10 | −∞ |
| f at +∞ | f(10³), f(10⁶) = 999.008, 999999.00001 | +∞ |
| f(x) − (x − 1) at +∞ | at 10³, 10⁶: 0.0079078, 1.4815e−5 (at 10⁹ the float difference is lost: 0; the rewritten `1/x+ln(x)/x` keeps it) | 0 |
| (slip) f(x) − x at +∞ | script: −1 + 1/x + ln x / x → −1 | −1 |

Rewritten forms, `checkEquivalence` (36 sample points, x ≤ 0 skipped as undefined): all «equivalent»: `ln(x)-x+1` and `x(ln(x)/x-1+1/x)`; `(ln(x)-x+1)/(x-1)` and `ln(x)/(x-1)-1` (1 excluded); `f(x)-(x-1)`, `1/x+ln(x)/x` and `(1+ln(x))/x`; `1+((1/x)*x-(1+ln(x)))/x^2` and `(x^2-ln(x))/x^2`; `f(x)-x` and `(ln(x)-x+1)/x`; `x^2-x+1` and `(x-1/2)^2+3/4`; `1*(x-1)+1` and `x`.

Existing templates on these functions (`buildGraphFor`): `fn_derivative` for φ (target `(1-x)/x`, inner `1/x` of `ln(x)`) builds; for f (target `(x^2-ln(x))/x^2`, goal `1-ln(x)/x^2`, inner `1/x` of `1+ln(x)`) builds; `fn_variation` for φ (at 1, top 0, forms `0-1+1`, `0`) builds. Today's `fn_limit` on f(x) − (x − 1) at +∞ is **refused** («f does not tend to 0/1»): it checks f(40) only, and (1 + ln 40)/40 = 0.117. `fn_limit_lines` (probing to 10⁷) replaces it here.

### Known wrong values and typical mistakes

«exists»: the board names it today (an `exprLine` `knownWrong`, probed with `judgeExprLine`). Slip ids in `code` style from `LIM_RELATION_LINES_PLAN.md` § 3.5 are reused as planned there (`inf_sign`, `lim_dropped`, `not_indeterminate`, `ineq_false_somewhere`, `ineq_direction`, `ineq_strict`, `strict_needed`, `alpha_outside`; the notes `fi_not_a_value`, `alpha_wide`). Other new ids get an English description and derja at stage 1.

| q | wrong | where it comes from | how it is detected |
|---|---|---|---|
| 1a1 | `= +∞` | ln x → +∞ near 0 | `fn_limit_lines` value check: `inf_sign` (engine −∞) |
| 1a1 | `= 1` | ln 0 taken as 0, φ «at 0» (`ln_domain_forgotten`, new value slip) | value check: ≠ −∞ |
| 1a2 | `= 0` or `= 1` | «+∞ − ∞» taken as a value (`fi_as_value`, new value slip) | value check: ≠ −∞; written after a form side it is the note `fi_not_a_value` |
| 1a2 | `= +∞` | ln x taken as the winner (`dominant_term_wrong`, new value slip) | value check: `inf_sign`; script: φ(10⁶) < −9·10⁵ |
| 1a2 | `ln(x) − x + 1 = 0` (the lim gone) | the rewriting written without lim | `lim_dropped` |
| 1b | `= 1` | the known limit used for the whole quotient, −1 forgotten (`known_limit_misused`, new value slip) | value check: ≠ 0 |
| 1b | `0/0 = 0` | the right value by a wrong road | **coincidence**: `given` and `needsWork` (the rules find 0/0): a bare value is `skipped` until a rewriting is written |
| 1b | «asymptote horizontale y = 0», «tangente verticale» | the interpretation reversed | card |
| 1c1 | `1/x + 1` | a sign lost (`sign_lost`, new) | exists (`knownWrong`; script: differs at x = 0.5) |
| 1c1 | `1/x` | (1)′ taken as 1, so −1 + 1 (`constant_derivative_kept`, new) | exists |
| 1c1 | `1/x^2 - 1` | (ln x)′ wrong (`ln_derivative_wrong`, new) | exists |
| 1c2 | top `1 - 1 + 1 = 1` | ln 1 taken as 1 (`ln_one_is_one`, new) | exists (`topSlips`) |
| 1c2 | φ increasing on ]0, +∞[ | the sign of (1 − x)/x misread | card |
| 1d | `ln(x) ≥ x - 1` | reversed | `ineq_false_somewhere`, counterexample x = 2 (script) |
| 1d | `ln(x) ≤ x + 1` | a sign slip: true, but not the asked claim | `fn_relation`: holds, but the last side is not in the form of `rhs` (`x-1`), so nothing finishes |
| 2 | `x^2 - ln(x) ≤ x^2 - x + 1` | not reversed when multiplied by −1 | `ineq_false_somewhere`, x = 2 (3.307 > 3, script) |
| 2 | `(x - 1/2)^2 + 1/4` | the canonical form wrong | the «=» link fails on the interval (mismatch) |
| 2 | `… ≥ 0` at the end | «> 0» asked, «≥» shown | `strict_needed` |
| B1a | `= +∞` | the sign of (−∞) × (+∞) | `inf_sign` |
| B1a | «asymptote horizontale», «x = 0 au voisinage de +∞» | the interpretation misplaced (`interpretation_misplaced`, EX4 seed list) | card |
| B1b1 | `x − 1 + 1/x + ln(x)/x = +∞` | the lim gone | `lim_dropped` |
| B1b2 | `= +∞` or `= 1` | ln x / x read as ∞/∞ = 1 or +∞ | value check: ≠ 0 |
| B1b2 | the gap written f(x) − x | Δ written y = x (−1 forgotten) | its body differs from f(x) − (x − 1) near +∞ (by 1): not a rewriting; its limit is −1 (script) |
| B1c | `1 + ln(x) > 0 ⇔ x > e` | the threshold e instead of 1/e (`ln_threshold_e`, new) | `fn_equiv`: `different`, `ineq_false_somewhere` with x = 1 (value 1 > 0, script) |
| B1c | `ln(x) > −1 ⇔ x < e^(−1)` | the direction swapped | `fn_equiv`: `complement`, `ineq_direction` |
| B1c | «au-dessous sur ]−∞, 1/e[» | ln's domain forgotten (`ln_domain_forgotten`) | card (the ⇔ chain is judged on ]0, +∞[ only; script: undefined at −0.5 and 0) |
| B1c | above ↔ below | the position reversed | card |
| B2a | `(x^2+2+ln(x))/x^2` | the quotient rule with + (`quotient_sign`, existing id) | exists (probe: `1+((1/x)*x+(1+ln(x)))/x^2` named `quotient_sign`) |
| B2a | `(x-ln(x))/x` | the denominator not squared (`den_not_squared`, existing id) | exists |
| B2a | `-ln(x)/x^2` | the derivative of x − 1 dropped (`linear_term_dropped`, new) | exists |
| B2a | `(x^2+x-ln(x))/x^2` | (1 + ln x)′ = 1 + 1/x (`constant_derivative_kept`) | exists |
| B3 | `0,46 < α < 0,47` or `0,48 < α < 0,49` | one step off | `alpha_outside`: f(0,46) = −0.0542 and f(0,47) = −0.0088 have the same sign (f(0,48), f(0,49) = 0.0342, 0.0750) |
| B3 | `0,4 < α < 0,5` | true, to 10⁻¹ | note `alpha_wide` (not credited, not counted) |
| B3 | `f(0,47) > 0` | a sign read wrong | the sign line on numbers is false (−0.0088) |
| B3 | «f continue et f(0,47) × f(0,48) < 0» alone | existence only, uniqueness (strict monotony) missing | card (`tvi`) |
| B4a | `1(x-1) - 1 = x - 2` | y = f′(1)(x − 1) − f(1) (`tangent_sign`, new) | exists (probe: named) |
| B4a | y = f(1)(x − 1) + f′(1) | f(1) and f′(1) swapped | **coincidence**: f(1) = f′(1) = 1, the same line; not detectable here, said in the help |
| B4a | f′(1) = 0, «T horizontale» | ln 1 taken as 1 (`ln_one_is_one`) | the value line (≠ 1) |
| B4b | `(x+1+ln(x))/x` | the sign of −x lost on the common denominator (`common_denominator_sign`, new) | exists in `exprLine` (probe: named, `where: numerator`); a `knownWrong` of `fn_relation`'s rewrite |
| B4b | `(ln(x) − x + 1)/x ≥ 0` | the position reversed | `ineq_false_somewhere` (script); card |

### Each question's steps

Plan cards in French here; derja on the board at stage 1 (`reviewed: false`). His lines carry no label in front: he writes the expression, also under lim (`lim_{x→+∞} (1/x + ln(x)/x) = 0`), unless `LIM_RELATION_LINES_PLAN.md`'s name group `f(…)` is built (its open question 1), which would also read `lim_{x→+∞} (f(x) − (x − 1))`. `ln` needs its brackets (`ln(x)`; `ln x` is unreadable, probe). The cards avoid «partie»: «D'après A.1.d», never «la partie A».

Kinds: **[existing]** an `exprLine` line the board judges today; **[limit]** a limit line, **[relation]** a relation line (claim, ⇔, encadrement or a sign on numbers), both from `LIM_RELATION_LINES_PLAN.md`; **[card]** a pick among sentences.

**ln1A1a1 — limite de φ en 0⁺.** `fn_limit_lines` `{expr: "ln(x)-x+1", at: "0", side: "right", value: "-inf", valueSlips: [{value: "1", id: "ln_domain_forgotten"}]}` (no forme indéterminée: one line finishes).
- Cards: 1 `rewrite` «En 0⁺ : ln x → −∞ et −x + 1 → 1, pas de forme indéterminée» [card, open question 3] · 2 `limit` «La limite» [limit] · 3 `interpret` «φ(x) devient très négatif près de 0» [card].
- Line: `lim_{x→0⁺} (ln(x) − x + 1) = −∞`.

**ln1A1a2 — limite de φ en +∞.** `fn_limit_lines` `{expr: "ln(x)-x+1", at: "+inf", value: "-inf", goals: ["x(ln(x)/x-1+1/x)"], valueSlips: [fi_as_value 0 and 1, dominant_term_wrong +inf]}`. Board: FunctionPlot of φ on [0.05, 6] (registry entry, «What is new» 6).
- Cards: 1 `rewrite` «« +∞ − ∞ » est une forme indéterminée : on met x en facteur» [limit] · 2 `limit` «ln x / x → 0, la parenthèse tend vers −1» [limit] · 3 `interpret` «φ(x) devient très négatif pour x grand» [card].
- Line: `lim_{x→+∞} (ln(x) − x + 1) = lim_{x→+∞} x(ln(x)/x − 1 + 1/x) = −∞` (one line may finish both cards; `lim … = +∞ − ∞` on the way is a right form line).

**ln1A1b — limite en 1, interprétation.** `fn_limit_lines` `{expr: "(ln(x)-x+1)/(x-1)", at: "1", side: "both", value: "0", given: true, goals: ["ln(x)/(x-1)-1"], valueSlips: [{value: "1", id: "known_limit_misused"}]}`.
- Cards: 1 `rewrite` «φ(1) = 0, « 0/0 » : on sépare, φ(x)/(x − 1) = ln x/(x − 1) − 1» [limit] · 2 `limit` «La limite usuelle ln x/(x − 1) → 1» [limit] · 3 `interpret` «φ(x)/(x − 1) est le taux de variation de φ en 1 : φ′(1) = 0, tangente horizontale au point (1, 0)» [card, against «asymptote horizontale y = 0», «tangente verticale», «φ s'annule en 1»].
- Line: `lim_{x→1} (ln(x) − x + 1)/(x − 1) = lim_{x→1} (ln(x)/(x − 1) − 1) = 0`.

**ln1A1c1 — φ′(x).** `fn_derivative` `{expr: "ln(x)-x+1", target: "(1-x)/x", inner: "1/x", innerOf: "ln(x)", knownWrong: [sign_lost, constant_derivative_kept, ln_derivative_wrong]}`.
- Cards: 1 `rule` «On dérive terme à terme : (ln x)′, puis (−x + 1)′» [card] · 2 `inner` «(ln x)′» [existing] · 3 `derive` «φ′(x), au même dénominateur» [existing].
- Lines: `1/x` · `1/x − 1 = (1 − x)/x` (a «Calculer»: `(1-x)/x` is the only goal, so `1/x − 1` is a step and the chain ends it; the goal alone is a copy, `skipped`).

**ln1A1c2 — tableau de variation de φ.** `fn_variation` `{expr: "ln(x)-x+1", at: 1, top: [0, 1], topForms: ["0-1+1", "0"], topSlips: [{expr: "1-1+1", id: "ln_one_is_one"}]}`.
- Cards: 1 `sign` «x > 0 : φ′(x) a le signe de 1 − x» [card; an `fn_equiv` line `(1 − x)/x > 0 ⇔ x < 1` later, open question 7] · 2 `top` «La valeur en 1» [existing number line] · 3 `ends` «Les limites de 1.a aux bornes» [card] · 4 `table` «Le tableau» [card: three tables].
- Line: `0 − 1 + 1 = 0` (ln 1 = 0 written first: a number line with `ln(1)` is not exact today, open question 6).

**ln1A1d — ln x ≤ x − 1.** `fn_relation` `{expr: "ln(x)-x+1", lhs: "ln(x)", rel: "≤", rhs: "x-1", on: {from: "0", to: "+inf"} (0 excluded), given: true}`.
- Cards: 1 `rewrite` «Le maximum de φ est φ(1) = 0» [card] · 2 `compare` «Donc φ(x) ≤ 0, puis on isole ln x» [relation] · 3 `conclude` «Pour tout x > 0, ln x ≤ x − 1 (égalité en 1 seulement)» [card].
- Lines: `ln(x) = (ln(x) − x + 1) + x − 1 ≤ 0 + x − 1 = x − 1` (a chain from `lhs` to `rhs`, as `fn_relation` composes it), or the copy's two lines `ln(x) − x + 1 ≤ 0` then `ln(x) ≤ x − 1` (the first is a true claim of another form: accepted as the work only if `fn_relation` takes it, open question 5).

**ln1A2 — x² − ln x > 0.** `fn_relation` `{lhs: "x^2-ln(x)", rel: ">", rhs: "0", on: ]0, +∞[, given: true}`.
- Cards: 1 `rewrite` «D'après A.1.d : −ln x ≥ −x + 1 (multiplier par −1 change le sens)» [card] · 2 `compare` «On ajoute x², puis la forme canonique de x² − x + 1» [relation] · 3 `conclude` «Pour tout x > 0, x² − ln x > 0» [card].
- Line: `x^2 − ln(x) ≥ x^2 − x + 1 = (x − 1/2)^2 + 3/4 > 0` (≥, =, > in one direction: composed «>»).

**ln1B1a — limite de f en 0⁺.** `fn_limit_lines` `{expr: "x-1+(1+ln(x))/x", at: "0", side: "right", value: "-inf"}`.
- Cards: 1 `rewrite` «(1 + ln x)/x = (1 + ln x) × 1/x : (−∞) × (+∞)» [card] · 2 `limit` «La limite» [limit] · 3 `interpret` «x = 0 est une asymptote verticale» [card, against «y = 0 asymptote horizontale», «x = 0 au voisinage de +∞»].
- Line: `lim_{x→0⁺} (x − 1 + (1 + ln(x))/x) = −∞`.

**ln1B1b1 — limite de f en +∞.** `fn_limit_lines` `{expr: "x-1+(1+ln(x))/x", at: "+inf", value: "+inf", goals: ["x-1+1/x+ln(x)/x"]}`.
- Cards: 1 `rewrite` «On écrit f(x) = x − 1 + 1/x + ln x / x» [limit] · 2 `limit` «x − 1 → +∞, 1/x → 0, ln x / x → 0» [limit] · 3 `interpret` «f(x) devient très grand» [card].
- Line: `lim_{x→+∞} (x − 1 + (1 + ln(x))/x) = lim_{x→+∞} (x − 1 + 1/x + ln(x)/x) = +∞`.

**ln1B1b2 — asymptote Δ.** `fn_limit_lines` `{expr: "x-1+(1+ln(x))/x-(x-1)", at: "+inf", value: "0", given: true, goals: ["1/x+ln(x)/x"]}`.
- Cards: 1 `rewrite` «Δ est asymptote si f(x) − (x − 1) tend vers 0 ; f(x) − (x − 1) = 1/x + ln x / x» [limit] · 2 `limit` «La limite» [limit] · 3 `interpret` «Δ : y = x − 1 est asymptote oblique à (C) au voisinage de +∞» [card].
- Line: `lim_{x→+∞} (1/x + ln(x)/x) = 0` (its body equals f(x) − (x − 1) near +∞: a rewriting of the step's expression, so the work D99 asks is there).

**ln1B1c — position de (C) et Δ.** `fn_equiv` `{expr: "(1+ln(x))/x", start: "(1+ln(x))/x>0", on: ]0, +∞[, goals: ["x>e^(-1)", "x>1/e"]}`. Board: FunctionPlot of f with Δ after the last card.
- Cards: 1 «f(x) − (x − 1) = (1 + ln x)/x, du signe de 1 + ln x car x > 0» [card] · 2 «Résoudre (1 + ln x)/x > 0» [relation, ⇔] · 3 «Au-dessous sur ]0, 1/e[, au-dessus sur ]1/e, +∞[, ils se coupent en B(1/e, 1/e − 1)» [card].
- Line: `(1 + ln(x))/x > 0 ⇔ 1 + ln(x) > 0 ⇔ ln(x) > −1 ⇔ x > e^(−1)`.

**ln1B2a — f′(x).** `fn_derivative` `{expr: "x-1+(1+ln(x))/x", target: "(x^2-ln(x))/x^2", goals: ["1-ln(x)/x^2"], inner: "1/x", innerOf: "1+ln(x)", knownWrong: [quotient_sign, den_not_squared, linear_term_dropped, constant_derivative_kept]}`.
- Cards: 1 `rule` «(x − 1)′ = 1 ; pour (1 + ln x)/x : (u′v − uv′)/v² avec u = 1 + ln x, v = x» [card] · 2 `inner` «u′(x)» [existing] · 3 `derive` «f′(x)» [existing].
- Lines: `1/x` · `1 + ((1/x)·x − (1 + ln(x)))/x^2 = 1 − ln(x)/x^2 = (x^2 − ln(x))/x^2` (probe: accepted, final; with `f'(x) =` in front it is read too).

**ln1B2b — tableau de variation de f.** `fn_variation` without a top value (additive).
- Cards: 1 `sign` «D'après A.2, x² − ln x > 0 : f′(x) > 0» [card] · 2 `ends` «Les limites de 1.a et 1.b» [card] · 3 `table` «Le tableau» [card: three tables, one with a maximum].

**ln1B3 — α.** `fn_encadrement` `{g: "x-1+(1+ln(x))/x", interval: [0.4, 0.5], name: "α", amplitude: "1/100", printed: "0,47<α<0,48"}` (one sign change on [0.4, 0.5]: script and probe).
- Cards: 1 `tvi` «f est continue et strictement croissante sur ]0, +∞[, et f(]0, +∞[) = ℝ contient 0 : une solution unique» [card, against the existence-only sentence] · 2 `signs` «Le signe de f en 0,47 et en 0,48» [relation on numbers] · 3 `frame` «L'encadrement» [relation].
- Lines: `f(0,47) < 0` and `f(0,48) > 0` (with the name group; else the expression `0,47 − 1 + (1 + ln(0,47))/0,47 < 0`, decided by floats: |d| = 0.0088) · `0,47 < α < 0,48`. The calculator values (f(0,47) ≈ −0,0088) stay in the help: no «≈» key in version 1 (`LIM_RELATION_LINES_PLAN.md` open question 8).

**ln1B4a — tangente T.** `fn_tangent` (new, small) or cards (open question 4).
- Cards: 1 «f′(1)» [value line] · 2 «f′(1) = 1 = le coefficient directeur de Δ : T ∥ Δ» [card] · 3 «f(1)» [value line] · 4 «T : y = f′(1)(x − 1) + f(1)» [existing expression line].
- Lines: `(1 − 0)/1 = 1` · `1 − 1 + (1 + 0)/1 = 1` · `1(x − 1) + 1 = x` (probe: accepted, final; `1(x-1)-1 = x-2` named). «T : y =» is in the paper skeleton: `y = x` alone is unreadable today (probe: `y` is not a variable of the parser).

**ln1B4b — f(x) − x = φ(x)/x, position de (C) et T.** `fn_relation` `{lhs: "x-1+(1+ln(x))/x-x", rel: "≤", rhs: "0", on: ]0, +∞[, rewriteGoals: ["(ln(x)-x+1)/x"], knownWrong: [{expr: "(x+1+ln(x))/x", id: "common_denominator_sign"}]}`.
- Cards: 1 `rewrite` «On réduit au même dénominateur : f(x) − x = φ(x)/x» [existing-style `=` lines inside `fn_relation`] · 2 `compare` «D'après A.1.d, φ(x) ≤ 0 et x > 0» [relation] · 3 `conclude` «(C) au-dessous de T, A(1, 1) seul point commun» [card].
- Lines: `x − 1 + (1 + ln(x))/x − x = −1 + (1 + ln(x))/x = (−x + 1 + ln(x))/x = (ln(x) − x + 1)/x` (probe with `judgeExprLine`: accepted, final; written `f(x)-x = …` it is **unreadable** today: a label with an operation is not stripped) · `(ln(x) − x + 1)/x ≤ 0` on ]0, +∞[.

**ln1B5 — la courbe.** Board: FunctionPlot of f with x = 0, Δ, T, A, B and α.
- Cards: 1 «Les asymptotes : x = 0 et Δ» [card] · 2 «La tangente T en A(1, 1), (C) au-dessous» [card] · 3 «Le point B(1/e, 1/e − 1) et α ≈ 0,47» [card] · 4 «La courbe» [card: three sketches].

**Warm-up** (`docs/WARMUP.md`, 3 or more main questions, once before the exercise): «ln x / x en +∞» (0, +∞ or 1?); «signe de ln x» (négatif sur ]0, 1[); «forme indéterminée» (which of «+∞ − ∞», «+∞ + ∞», «0 × (+∞)», «(−∞) × (+∞)» are indéterminées); «tangente» (y = f′(a)(x − a) + f(a)). Topics: «limite usuelle», «signe de ln x», «forme indéterminée», «tangente».

### What is new for the app (each needs its own yes)

1. **Limit lines** (`LIM_RELATION_LINES_PLAN.md`, the main dependency). This exercise asks for exactly these:
   - `lim_{x→0⁺} (ln(x) − x + 1) = −∞` (a⁺, no forme indéterminée);
   - `lim_{x→+∞} (ln(x) − x + 1) = lim_{x→+∞} x(ln(x)/x − 1 + 1/x) = −∞` («+∞ − ∞», a factor, the known limit ln x / x → 0);
   - `lim_{x→1} (ln(x) − x + 1)/(x − 1) = lim_{x→1} (ln(x)/(x − 1) − 1) = 0` (a limit at a number, «0/0», the known limit ln x/(x − 1) → 1);
   - `lim_{x→0⁺} (x − 1 + (1 + ln(x))/x) = −∞` (a⁺, a product (−∞) × (+∞));
   - `lim_{x→+∞} (x − 1 + (1 + ln(x))/x) = lim_{x→+∞} (x − 1 + 1/x + ln(x)/x) = +∞`;
   - `lim_{x→+∞} (1/x + ln(x)/x) = 0`, its body checked equal to f(x) − (x − 1) near +∞ (the oblique asymptote).
2. **Relation lines.** Exactly these:
   - `fn_relation` claims on ]0, +∞[: `ln(x) ≤ x − 1` (from a function's study); the chain `x^2 − ln(x) ≥ x^2 − x + 1 = (x − 1/2)^2 + 3/4 > 0`; `(ln(x) − x + 1)/x ≤ 0` after the rewriting of f(x) − x (a curve and its tangent);
   - `fn_equiv` on ]0, +∞[: `(1 + ln(x))/x > 0 ⇔ 1 + ln(x) > 0 ⇔ ln(x) > −1 ⇔ x > e^(−1)` (a curve and its asymptote; a goal bound written with e);
   - `fn_encadrement`: `f(0,47) < 0`, `f(0,48) > 0`, `0,47 < α < 0,48` (amplitude 10⁻², f increasing).
3. **What this exercise needs from `LIM_RELATION_LINES_PLAN.md` that it does not say yet** (for its author and the owner):
   - **The known limits as leaves of the rules layer** (`limitByRules`): ln(x)/x → 0 at +∞ and ln(x)/(x − 1) → 1 at 1 here (and eˣ/x → +∞ at +∞ in the exp exercise). Without them the rules still see «∞/∞» or «0/0» inside the bac rewrites `x(ln(x)/x − 1 + 1/x)` and `ln(x)/(x − 1) − 1`: the builder refuses them as `goals` («each goal … has no indeterminate form»), and `rewrite` never finishes by the computed rule. The numbers layer alone gives the value, not the end of `rewrite`.
   - **A limit question with nothing to interpret** (1.a, 1.b1): `interpret` is a fixed pick of `fn_limit_lines`. Default: its pick says what the limit means for the curve (as above); or the card made optional.
   - **A true claim of another form as the work** of a `given` claim (1.d: `ln(x) − x + 1 ≤ 0`, then `ln(x) ≤ x − 1`). Default: the chain from `lhs` to `rhs` is the line (accepted as designed); the two-line road if `fn_relation` takes it.
   - **`fn_relation`'s `rewrite` with its own goal** (4.b: «vérifier que f(x) − x = φ(x)/x» is the rewrite card's end): a `rewriteGoals` argument, or the rewrite ends on the first form whose sign reads. Default: `rewriteGoals`.
   - The slow ln limits need the far probe (the gap is 0.0079 at 10³, 1.5·10⁻⁵ at 10⁶), as § 2.1 plans; f(x) − (x − 1) is lost in floats at 10⁹, so the probe reads the body as written, not f − (x − 1) recomputed.
   - Today a line starting `lim(x) = …` is **taken as a label and dropped** by `exprLine` (probe: `lim(x) = 1` judged as the line `1`); the new reader must run before `exprSides` on these steps.
4. **`fn_variation` without a top value** (additive): f is strictly increasing, and `topNode` throws without `top`. Cards `sign`, `ends`, `table` when `top` is absent. No change for bac2022c-ex4. Shared with the exp exercise.
5. **`fn_tangent`** (small; or cards, open question 4): value lines f′(a) and f(a), the parallel card, the expression line `f′(a)(x − a) + f(a)` with numbers. Why: no template has a tangent, and `y = …` is unreadable.
6. **Number lines with ln and e**: `evaluateExact` is null for any `ln`/`e` expression (probe), so a `valueNode` (an exact fraction) cannot take `(1^2 − ln(1))/1^2 = 1`. Default (open question 6): value lines read real values (`evaluateReal`, 1e−9), as the relation lines on numbers do (§ 2.2); until then he writes ln 1 = 0 first. Also pictures (small, engine data, optional): `FUNCTION_REGISTRY` entries for φ and f (`src/engine/analysis.ts`; FunctionPlot reads registered ids only) and a line marker for Δ and T (FunctionPlot has `point`, `hline`, `vline` and a horizontal `asymptote` only).
7. **The keypad**: the lim / ∞ and relation rows of `LIM_RELATION_LINES_PLAN.md` § 4, plus `ln(` and `e^` (the « f(x) » rows have them).
8. Not used: `VariationTableBuilder` (one finite scan, no open bound at 0, finite end values only): the tables are picks among three tables.

### What earlier exercises taught

1. **Every node named in `graph.names`.** Otherwise the «سطر مليح» note falls back on general words. Names: «φ′(x)», «la limite de φ en +∞», «f(x) − (x − 1)», «f′(1)», «l'encadrement de α», «la tangente T»…; the play test checks every node is named.
2. **No label in front of a line.** `f(x) =`, `p =` cannot be read: he writes the expression. Probe: `f(x)-x = …` is unreadable (only a bare name with brackets followed by «=» is stripped, like `f'(x) =`); `T : y = x` and `y = x` are unreadable. Under lim too, until the name group exists.
3. **Derja at stage 1.** Plan cards in French here; the board's sentences in derja, with the French math words (la fonction, la limite, la tangente, forme indéterminée, l'asymptote) in their own `fr` runs (D107: «la fonction», never «الدالة»), «forme indéterminée» as one run.
4. **Never the full answer before the 3-level help ends** (CLAUDE.md rule 6). Level 3 gives the method on our numbers with a line to fill; a card step's level 3 never copies the right card.
5. **The method-word scan** (`src/method/words.ts`) refuses «partie(s)» and «combiner» in every text a method block shows: the cards say «D'après A.1.d», the statement and the paper keep «Partie A». Header strings (now / why / next) have no digit and no math.
6. **A pick placed before the line that writes its value is a plain `pick`**, never a card that shows the engine's value (Dénombrement Ex1, 1.b).
7. **A coincidence is handled by «work first», not by a slip**: 1.b's «0/0 = 0» (`needsWork`), 4.a's f(1) = f′(1).

### The owner's answer

2026-11-23: **yes, build it**, with every default: ids `4s-m-ln-ex1` / `4s-m-exp-ex1` (not `bac-m-*`: «bac» ids are for real papers); a printed question with two limits, or a derivative plus a table, becomes two app questions; the tangent by a small `fn_tangent` (the line `1(x − 1) + 1 = x`, «T : y =» in the paper skeleton); α by sign lines then the encadrement, no ≈ key; `fn_derivative` gets an `exclude` argument; ln and e read as reals in value lines; shown only in the `4s-m` chapter lists. Built on `probability-v2` after the limit and relation lines (`docs/LIM_RELATION_LINES_PLAN.md`), with every one of that plan's defaults.

## Content (stages 1 to 4, 2026-11-23)

Written on `probability-v2`, uncommitted, every text `reviewed: false`. The JSON was written by a throwaway generator (scratchpad, not in the repo); the files are the source from now on.

**Files.** `src/content/exercises/4s-m-ln-ex1.json` (17 questions `ln1A1a1` … `ln1B5`, method ids `m<question>`; the paper in Partie A / Partie B with each part's opening as its `intro`, no `statement`; the split questions keep the printed label: two «1.a», two «1.c», two «B.1.b»; warm-up of 4 questions: «limite usuelle», «signe de ln x», «forme indéterminée», «tangente»; `values` φ(1), f(1), f′(1) by `fnAt`), `4s-m-ln-ex1.misconceptions.json`, `src/content/trips.4s-m-ln-ex1.json`, `src/content/help/4s-m-ln-ex1.json` (53 ladders, 25 of them with a line to fill, 11 glossary entries) and its test `4s-m-ln-ex1.test.ts`, the play test `src/hybrid/conductor/4s-m-ln-ex1.play.test.ts`, `TUTOR_NOTES['4s-m-ln-ex1']` (`hybridOnly`). Registered with `npm run new-exercise -- 4s-m-ln-ex1 --register`: `src/app/exercises.ts`, `tour.ts`, `help.ts`, chapter `4s-m.fonction-logarithme`, `catalogIndex.generated.json`.

**As planned, with these choices.**
- Limits with no forme indéterminée (1.a at 0⁺, B.1.a): the `rewrite` card is a pick («pas de forme indéterminée», B.1.a «(−∞) × (+∞)»), then one lim line. Every limit question keeps its `interpret` pick (open item 3.2's default), 1.a included.
- 1.d: the copy's two lines (`ln(x) − x + 1 ≤ 0`, then `ln(x) ≤ x − 1`) count, and so does one chain; the claim alone is a copy.
- B.2.b (no top value) and 5 are picks only, so they have no similar questions. 5 uses `fn_sketch`'s three keys for the asymptotes (`asymptote`), the positions (`symmetry`) and the curve (`top`).
- B.4.a: `fn_tangent` with the cards slope, parallel, value, line (no closing pick); «T : y =» is in the paper skeleton, he writes `1(x − 1) + 1 = x`.
- Pictures: FunctionPlot of φ after 1.a (+∞) and after the table 1.c, of f with A after 5, on `expr:` functions (below), no line marker.
- Similar questions: two per question where a node exists (15 questions, 30 graphs), each built and solved in the play test.

**Slips.** In the exercise's own file: `ln_domain_forgotten`, `fi_as_value`, `known_limit_misused`, `ln_one_is_one`, a worded copy of `den_not_squared` (the library entry has no words; `fi_as_value` and `den_not_squared` carry the exp exercise's words, so «Mes erreurs» says one thing), and the pick misconceptions `interpretation_misplaced`, `sign_arrow_mismatch`, `extremum_without_sign_change`. In the shared analysis library (`src/method/exprSlips.test.ts` wants every slip of a line in x there): `constant_derivative_kept`, `ln_derivative_wrong`, `common_denominator_sign`, `tangent_sign`. The plan's `sign_lost` is the library's `linear_term_sign` (the same mistake, worded by the exp exercise). Not used: `dominant_term_wrong` (the judge names +∞ `inf_sign`), `ln_threshold_e` (the ⇔ judge names x > e `ineq_false_somewhere` with x = 1).

**Outside the content.**
- `fnAt` (`src/engine/calls.ts`) also takes an exercise's own `expr:` function (the safe parser, like the help's pictures), so φ, f and f′ are not `FUNCTION_REGISTRY` entries: a registry entry is printed in the AI catalogue and moves the pinned prompt bytes (`golden.scEx2.test.ts`, the catalog snapshot). Test in `src/engine/analysis.test.ts`.
- The chapter `4s-m.fonction-logarithme` got `skills` in `curriculumMap.json` (a chapter with exercises and no skills broke the JSON type in `curriculum.test.ts`).
- Two app tests read the data instead of a fixed list: `__tests__/App.test.tsx` opens an exercise a guest can open (`defaultOpen`), `chapters.test.ts` lists the 4s-m chapters whose exercises load.

**Checks.** `npm run check:exercise -- 4s-m-ln-ex1 --stage n`: stage 1, 2, 3 ✓ (the fixes on the way: a `\val` read as a skeleton blank, three pairs of French runs side by side, `\nearrow` not drawn, a help level that quoted a right card, three examples that gave the step's own result or a similar question's function); stage 4 «Ready» (play test 39 tests, help test 9). `npm run check` (2026-11-23): lint and types clean; 6235 tests pass, 2 fail, 11 todo (376 suites). The two failures are the AI catalogue snapshot (`src/planner/llm/catalog.test.ts`) and the pinned core-prompt hash (`src/ai/move/golden.scEx2.test.ts`), both moved by the exp exercise's registry entry `g_exp1` (the snapshot's diff is that id only), not by this exercise.

**For the owner (each with a default).**
1. The guest's open list (`defaultOpen`: his class's first 3 exercises in programme order) is now, for 4ème Maths, `4s-m-ln-ex1`, `bac2022c-ex4`, `4s-m-exp-ex1`: Exercice 2 (probabilités, a real paper) is closed to a guest. Default: keep the rule; or put the real papers first.
2. `fi_as_value` and `den_not_squared` are worded in both 4ème exercises' own files. Default: move them to the shared library at the next cleanup.

## Decisions

None yet (stage 0).

## Open questions (each with a default)

1. **One template per app question**: A.1.a and B.1.b (two limits each) and A.1.c (a derivative, then a table) become two app questions each, 17 for the 14 printed lines. Or ask `LIM_RELATION_LINES_PLAN.md` for a `limits` list (several points, one `limit` card each, in one question). Default: split (it works with that plan as written).
2. **The id `bac-m-ln-ex1`** starts with «bac», which `NEW_EXERCISE.md` keeps for real papers (`bac<year><p|c>-…`). The code only reads `^bac\d{4}[pc]` (`examSession`, `src/app/screens/home/home.ts`), so this id puts nothing in the exam sessions. Default: keep the id as asked; `4s-m-ln-ex1` if the owner prefers the rule.
3. **A limit with no forme indéterminée** (1.a1, B.1.a): `fn_limit_lines`'s `rewrite` card has nothing to rewrite. Default: its card is the pick «pas de forme indéterminée» and the one line finishes `limit`; or the template drops `rewrite` when `needsWork` is false.
4. **The tangent (4.a)**: the small `fn_tangent` (value lines and the expression line `1(x − 1) + 1 = x`, «T : y =» in the skeleton), or cards only? Default: `fn_tangent`.
5. **1.d's two-line road** (`ln(x) − x + 1 ≤ 0`, then `ln(x) ≤ x − 1`): accepted as the work of the `given` claim? Default: yes if `fn_relation` can take it; the chain from `lhs` to `rhs` meanwhile.
6. **ln 1 and e in number lines**: default: real evaluation (`evaluateReal`, 1e−9) in the value lines; until then the help writes ln 1 = 0 first. B(1/e, 1/e − 1) stays on a card (not typed).
7. **The sign of φ′ and f′** (1.c2, B.2.b): a card, or an `fn_equiv` line (`(1 − x)/x > 0 ⇔ x < 1`) feeding the table, as § 3.3 suggests? Default: the card now; `fn_equiv` once built.
8. **Where it shows** (D85): the home screen counts every exercise in its domain whatever the class. Default: only in the `4s-m` chapter lists until D85 is done.
9. **Pictures**: FunctionPlot with new registry entries and a line marker, or none? Default: the registry entries (small) and FunctionPlot after 1.a2, 1.c and the curve; the line marker later.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the French statement, the corrigé and the Arabic of stage 1.

## Stage 5: the simulator (2026-11-23, iPhone 17 Pro 27978103, AI off, $0.0000)

Played by script (`-devHybridActs`) on the lesson board; screenshots in the session:
- ln A1a2: `lim(x→+∞)(ln(x)−x+1) = lim(x→+∞)x(ln(x)/x−1+1/x)` then `−∞`, both credited; the docked keypad shows the limit row `lim ∞ 0` and the chips φ(x), ln(x); a long press on lim gives «x tend vers…» with x→+∞, x→−∞, x→□.
- exp A1c: `e^x−x−1 > 0` is named (strict where it should be large), with «جرّب بالعدد هذا:» and `x = 0` on its own line; the relation row `< ≤ > ≥ ⇔ 0` shows.
- ln B3: `f(0,47) < 0`, `f(0,48) > 0` credited under the pinned BUT `0,47 < α < 0,48`; the keypad offers f(□), 47, 48.

Fixed during the pass (all exercises): a folded step drew a step's two lines glued into one formula («f(0,47) < 0f(0,48) > 0») and clipped a long lim chain on the left (`CollapsedStep.tsx`: two lines side by side, a long line one size smaller); a lone Greek name in a sentence («متاع α») read as «a» in the bold UI face (`RichText.tsx`: drawn in the maths face, italic; `RichText.test.tsx`).

Not played on the device: every other question (the play test plays each to its end with no AI), the help ladders on screen, the solo sheet, the similar questions.
