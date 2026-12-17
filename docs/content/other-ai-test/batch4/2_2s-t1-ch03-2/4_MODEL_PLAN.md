# 4. The finished plan doc of 2s-t1-ch02-1, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/2S-T1-CH02-1.md =====
# 2s-t1-ch02-1

- Chapter: `2s-sc.premier-et-second-degre` (Problèmes du premier degré et problèmes du second degré, year 2s, sciences)
- Subject: analysis
- Source: our own exercise, `docs/exercises/2sc/T1_CH02_PREMIER_SECOND_DEGRE.md#exercice-1` (check script `docs/exercises/2sc/check_t1_ch02.py`)
- Model in the app: `1s-sys-1` (pack B2.1 pilot, same builder scripts); words from `4s-m-ln-ex1`
- Pilot of pack B2.2 (`tpl.polynomial` + `comp.TableBuilder`), session b2-tables, 2026-12-12
- Stage: 3 (stages 1 to 3 with `--fast`), then «ready to register»

## Stage 0: the plan

### The exercise, as printed

On considère le trinôme f(x) = 2x² − 5x − 3.

1. a) Écrire f(x) sous forme canonique.
   b) En déduire que pour tout réel x, f(x) ≥ −49/8. Pour quelle valeur de x a-t-on f(x) = −49/8 ?
2. a) Résoudre dans ℝ l'équation f(x) = 0.
   b) Factoriser f(x).
3. a) Étudier le signe de f(x) suivant les valeurs du réel x. En déduire les solutions de l'inéquation f(x) ≤ 0.
   b) Résoudre dans ℝ l'inéquation (2x² − 5x − 3) / (x − 1) ≥ 0.
4. Résoudre dans ℝ : a) 2x⁴ − 5x² − 3 = 0 ; b) 2x − 5√x − 3 = 0 ; c) 2x⁴ − 5x² − 3 < 0.
5. a) Sans calculer de discriminant, vérifier que 1 est une racine de l'équation 3x² + 7x − 10 = 0, puis déterminer l'autre racine.
   b) Déterminer deux réels dont la somme est 7 et le produit est 11.
   c) Existe-t-il deux réels dont la somme est 7 et le produit est 13 ?

The paper starts with «On considère le trinôme», so `statement` holds that line and f; each part's `intro` repeats f as a `math` line (rule 1).

### The numbers (engine)

All from `src/engine/polynomial.ts` (`trinomialOf`, `canonicalText`, `factoredTexts`, `sumProductTrinomial`) and the graphs built in the probe (`b2-tables/c1.json`, `c2.json` in the side-session notes):

| Question | Engine call | Result |
|---|---|---|
| 1a | `canonicalText(trinomialOf(2x²−5x−3))` | 2(x − 5/4)² − 49/8 |
| 1b | `fn_relation` f(x) ≥ −49/8 on ℝ, `given` | equality at x = 5/4 (α of the canonical form) |
| 2a | `trinomialOf` | Δ = 49, √Δ = 7, x₁ = −1/2, x₂ = 3 |
| 2b | `factoredTexts` | 2(x + 1/2)(x − 3) = (2x + 1)(x − 3) |
| 3a | `signTableOf([2x²−5x−3])`, `setOfTable(≤)` | + 0 − 0 +, S = [−1/2 ; 3] |
| 3b | `signTableOf([2x²−5x−3, x−1 (den)])` | x: −1/2, 1, 3; quotient row − 0 + ‖ − 0 +; S = [−1/2 ; 1[ ∪ [3 ; +∞[ |
| 4a | `fn_equiv` X: 2X² − 5X − 3 = 0 | X = −1/2 or X = 3, then x² = 3: S = {−√3 ; √3} |
| 4b | `fn_equiv` X on [0 ; +∞[ | X = 3 only, x = 9, S = {9} |
| 4c | `fn_equiv` x: 2x⁴ − 5x² − 3 < 0 | S = ]−√3 ; √3[ |
| 5a | `poly_other_root` 3x² + 7x − 10, known 1 | other root −10/3 (c/a) |
| 5b | `sumProductTrinomial(7, 11)` | X² − 7X + 11, Δ = 5, (7 − √5)/2 and (7 + √5)/2 |
| 5c | `sumProductTrinomial(7, 13)` | Δ = −3 < 0: no such reals |

The corrigé of the source agrees with every value.

### Questions, cards and what he does (question ids `t1c2Q…`)

| Question | Template | Cards (line = he writes; pick = he chooses) |
|---|---|---|
| 1a | `poly_rewrite` `to: canonical` | idea (pick: factor 2 out of the x terms), rewrite (lines to 2(x − 5/4)² − 49/8), conclude (pick: the form, with its copy) |
| 1b | `fn_relation` f(x) ≥ −49/8, `given` | rewrite (pick: start from the canonical form), compare (lines: f(x) + 49/8 = 2(x − 5/4)² ≥ 0), conclude (pick: equality when x = 5/4) |
| 2a | `poly_roots` | delta (line: Δ = 49), roots (lines x₁, x₂ or S), conclude (pick: S with its copy) |
| 2b | `poly_rewrite` `to: factored` | idea (pick: a(x − x₁)(x − x₂)), rewrite (line), conclude (pick) |
| 3a | `poly_sign` one factor | values (pick: the values of x in the table are the roots), table (**TableBuilder**: x row typed, then the sign row), solve (line: S = [−1/2 ; 3]), conclude (pick) |
| 3b | `poly_sign` two rows + the quotient, `exclude [1]` | values (pick: the roots and the forbidden value 1), table (**TableBuilder** with ‖), solve (line: the union), conclude (pick) |
| 4a | `fn_equiv` `variable: X` | rewrite (pick: on pose X = x², X ≥ 0), solve (lines in X), conclude (pick: x² = −1/2 impossible, x² = 3, S = {−√3 ; √3}) |
| 4b | `fn_equiv` `variable: X` on [0 ; +∞[ | rewrite (pick: x ≥ 0, X = √x), solve (lines in X: X = 3), conclude (pick: x = 9 and the check, S = {9}) |
| 4c | `fn_equiv` in x | rewrite (pick: with X = x², 3a gives −1/2 < x² < 3), solve (lines in x to ]−√3 ; √3[), conclude (pick) |
| 5a | `poly_other_root` | method (pick: replace x by 1), check (line), other (line: x₂ = c/a), conclude (pick) |
| 5b | `poly_roots` sum 7, product 11, `variable: X` | equation (pick: X² − 7X + 11 = 0), delta (line), roots (line), conclude (pick: the two reals) |
| 5c | `poly_roots` sum 7, product 13, `variable: X` | equation (pick), delta (line: Δ = −3), roots (pick: no root), conclude (pick: no such reals) |

Components on the board: the pad (Δ, a, b, c keys on poly steps, X on 4a/4b), TableBuilder on 3a and 3b. Pictures in the help: FunctionPlot (parabolas of our own trinômes), TableBuilder read-only (our own tables).

### Clear for a medium student

- f is on screen in every part's intro (rule 1); 4 and 5 show their own equations.
- The fact that decides comes first: the canonical form for 1b (a square is ≥ 0), Δ for 2a and 5c, «a outside the roots» for 3a, the forbidden value for 3b, X ≥ 0 for 4a/4b.
- One hard thing per step: the table first, then the set (3a, 3b); X first, then back to x (4a, 4b, 4c).

### Skills and slips

Skills: `polynomials` (new in pack B2.2), `sign-of-product`, `inequalities`, `radicals`, `fractions-operations`. Board slips: the shared `mut.poly_*` (Δ with plus, no √, −b forgotten, 2a forgotten, the sum and product signs). Card slips: our own `t1c2_*` in the misconceptions file.

### What is new for the app

Nothing beyond pack B2.2 (built in this session): `tpl.polynomial`, `comp.TableBuilder`, and pack B2.1 capitals. While building it, one shared change: `polyLine.ts` now reads «x₁ = … et x₂ = …» on one line (test in `packB2Poly.test.ts`).

### The owner's answer

2026-12-11: yes to pack B2 with all defaults (`PACK_B2_PLAN.md` (e)). Parallel batch: nothing new, defaults used.

## Séries and devoirs read before writing (2026-12-12)

Read online, nothing saved, no text copied (tadris.tn now needs a login; sigmaths' statements are images, so only its chapter list was read):

1. devoir.tn, Devoir de contrôle n°1, 2ème Sciences, 2010-2011: a QCM on the signs of a and of the roots from a sign table, roots with an irrational coefficient, a canonical form to pick; a trinôme with √2, then «en déduire» a bicarrée; a known root, the other one, then the inequation.
2. devoir.tn, Série n°3, 2ème Sciences, 2012-2013: vrai/faux on a canonical form and the domain of a radical equation; three canonical forms (a < 0, Δ < 0); an area problem ending in a maximum read on the canonical form.
3. devoir.tn, Série n°4, 2ème Sciences, 2010-2011: about twelve trinômes to solve and factorise (a + b + c = 0), |trinôme|, quotients, √(…) = linear; a double root by a parameter; sum and product systems; substitutions |x|, x − 3, √x, a bicarrée; expressions in the roots.
4. devoir.tn, Devoir de synthèse n°1, 2ème Sciences, 2015-2016: a, Δ, b, c read from a sign table; X = 1 − x²; a sum and product system; a cubic = (x − a) × trinôme and its inequation.
5. devoir.tn, Devoir de contrôle n°1, 2ème Sciences, 2017-2018: domains (a trinôme in a denominator, √(9 − x²)), a trinôme in |x|, |trinôme| = constant.
6. devoir.tn, Devoir de synthèse n°1, 2ème Sciences, 2018-2019: a known root then Q < 0; a, b, c of P = (ax² + bx + c)Q; a cubic with a known root; the sign of a quotient.
7. devoir.tn, 2ème Sciences, 2019-2020: a cubic factorised, then a quartic in x²; the sign table of P/Q; an area trinôme.
8. devoir.tn, Lycée pilote, 2006-2007: a trinôme then an equation in √x; two roots without Δ; |P(x)| < linear; √Q > linear; a band-width problem.
9. sigmaths.net, 2ème Sciences: two chapters, «Problèmes du 1er et du second degré» and «Notion de polynômes» (statements are images, not read).

What this exercise takes from them: canonical form then «en déduire» a minimum, Δ and the roots, the factorisation, the sign table with a quotient and its forbidden value, the substitutions x² and √x, a known root then the other, two reals of given sum and product. What it does not cover and the sheets often ask (exercises 2 and 3 of the chapter, and pack B2.3 / B2.4): expressions in the roots, a parameter m, absolute values, √(…) against a linear expression, domains, reading a, Δ from a table, cubic factorisation, word problems.

## Decisions

- One template per question; the capital X lives on the `fn_equiv` step (4a, 4b), its way back to x is a pick (no template goes from X to x).
- 4b's line step is on X ≥ 0, so «X = −1/2 ou X = 3» is on the way and «X = 3» finishes: the refusal is in the line, not only in a card.
- 4c is judged in x (√3 inside an x line); X appears in its first pick card only.
- 5c: Δ < 0, so the roots card is a pick (no root node).

## Tutor notes

One line per question for the AI tutor: what usually goes wrong and which picture or component to reach for. Help examples use our own trinômes (2x² + 12x + 7, 3x² − 7x + 2, x² + 2x − 35, x⁴ − 10x² + 9, x − 6√x + 8, 5x² − 12x + 7), never the exercise's numbers.

- **1a (forme canonique).** Students factor a out of all three terms or forget to multiply the retracted square by a. Show the FunctionPlot of x² − 2x − 8 with its lowest point marked: α and β are its coordinates. Ask them to expand their answer back.
- **1b (f(x) ≥ −49/8 pour tout x).** The trap is "proof by examples". Start from the canonical form, write f(x) + 49/8 as a square times 2; the FunctionPlot with the horizontal line at the minimum makes "never below" visible. Equality only at x = 5/4.
- **2a (Δ and roots).** Slips: (−5)² read as −25, −4ac sign when c < 0, Δ instead of √Δ, dividing by a instead of 2a. Use the parabola cutting the axis twice (Δ > 0) against one that does not (Δ < 0).
- **2b (forme factorisée).** a forgotten in front, or a root's sign kept inside x − x₁. Ask them to put a root back into the product: it must give zero. a may enter one factor only: 2(x + 1/2) = 2x + 1.
- **3a (sign of f, f(x) ≤ 0).** Use the TableBuilder figure of x² + 2x − 35 (and of −x² + 2x + 35 for a < 0): sign of a outside the roots, opposite inside. α does not belong in the table. Closed brackets because ≤ keeps zeros.
- **3b (quotient ≥ 0).** The forgotten denominator row and a 0 written at the forbidden value are the usual errors. Use the TableBuilder quotient figure (x² + 2x − 35)/(x + 4): one row per factor, ‖ under the forbidden value, open bracket there.
- **4a (bicarrée, X = x²).** After solving in X, students stop or give X values as S. Show x² = k as a horizontal line on the FunctionPlot of x²: two solutions when k > 0, none when k < 0.
- **4b (x − 6√x … with X = √x).** The negative X must be rejected (√x ≥ 0) and the return is x = X², not √X. FunctionPlot of √x shows it never goes below the axis.
- **4c (inéquation bicarrée).** Reuse the sign table of question 3: −1/2 < X < 3, then −1/2 < x² is always true, x² < 3 gives ]−√3 ; √3[ (strict, open). Watch for "x < √3" alone.
- **5a (1 is a root, other root).** No Δ allowed: substitute 1 (a + b + c = 0), then the product c/a gives the other root directly; the sum −b/a is a control, not the root.
- **5b (sum 7, product 11).** X² − SX + P = 0 with −S; Δ = 5 is not a square so √5 stays. Check with sum and product of the two numbers.
- **5c (sum 7, product 13).** Δ = −3 < 0, so no such reals. Students may take √3 or claim the double root 7/2; 7/2 × 7/2 ≠ 13 settles it. Show the parabola above the axis.

## Open questions

None.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

