# 3s-si-derivabilite-ex6

- Chapter: `3s-si.derivabilite` (Dérivabilité d'une fonction, year 3s, sciences-informatique). One chapter: the exercise keeps its section `sciences-informatique`.
- Subject: analysis
- Source: our own exercise, `3s-aa-nd-6` in `docs/exercises/3s/3s-analyse-a/T4_DERIVABILITE_SI.md` (Exercice 1, «Une fonction recollée en 0»), with its corrigé.
- Models in the app (structure only; the words follow `4s-ln-ex2`, `bac2022c-ex4` and the round 2 exercises): `3s-se-nombre-derive-ex2` (continuity and one-sided derivatives of a piecewise f, nombre dérivé by the definition), `3s-se-asymptotes-ex1` `la1B1` (a, b, c by rewriting), `3s-asymptotes-ex5` (oblique asymptote, position), `3s-m-asymptotes-ex6` `as6Q3a` (a rewrite for x < 0 with √x² = −x), `3s-derivee-ex3` (tangents).
- Question-id prefix: `nd6` (batch D1, round 3).
- Stage: 0.

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur ℝ par f(x) = √(4 − 2x) si x < 0, f(x) = (x² + 2)/(x + 1) si x ≥ 0. On note 𝒞 sa courbe dans un repère orthonormé.

1. Montrer que f est continue en 0.
2. a) Montrer que pour tout x > 0 : (f(x) − f(0))/x = (x − 2)/(x + 1). En déduire que f est dérivable à droite en 0 et calculer f′_d(0).
   b) Montrer que pour tout x < 0 : (f(x) − f(0))/x = −2/(√(4 − 2x) + 2). En déduire que f est dérivable à gauche en 0 et calculer f′_g(0).
   c) f est-elle dérivable en 0 ? Interpréter graphiquement et donner des équations des demi-tangentes à 𝒞 au point d'abscisse 0.
3. a) Déterminer les réels a, b et c tels que pour tout x ≥ 0 : f(x) = ax + b + c/(x + 1).
   b) Calculer lim(x→+∞) f(x). Montrer que la droite D : y = x − 1 est une asymptote à 𝒞 au voisinage de +∞ et préciser la position de 𝒞 par rapport à D sur [0, +∞[.
4. a) Calculer lim(x→−∞) f(x) et lim(x→−∞) f(x)/x.
   b) Interpréter graphiquement.
5. a) Montrer, en revenant à la définition, que f est dérivable en 1 et que f′(1) = 1/4.
   b) Donner une équation de la tangente à 𝒞 au point d'abscisse 1.

In the JSON: no `statement` (the paper starts with «1.»); one paper part whose `intro` is «Soit f la fonction définie sur ℝ par» with the two-line `math` (cases) of f, pinned on every step (D113 rule 1). The exercise is SI-only (no sin/cos/tan; √ is taught in 3ème SI).

### The questions: one app question per board step (14, none «Bientôt»)

Paper 2.c asks two half-tangents: two app questions (the «dérivable en 0 ? point anguleux» pick in the first). Paper 3.b asks three things: three app questions. Paper 4.a asks two limits; the second (f(x)/x at −∞) is a slow forme indéterminée the engine cannot confirm in one go, so it is split «transform first, then read» (D113 rule 7): a rewrite for x < 0, then the limit. Paper 4.b (interpret) is the interpret pick of that last limit.

The function on each board is the piece that holds there (as `nd2`): v(x) = √(4 − 2x) for x ≤ 0, u(x) = (x² + 2)/(x + 1) for x ≥ 0. Only the two half-tangents (2.c) name the pieces u and v on the board, because `fn_tangent` prints «f′(0)» and f′(0) does not exist here: the line he writes reads u′(0) = −2 (= f′_d(0)) and v′(0) = −1/2 (= f′_g(0)). The text step of 2.c says it in one sentence.

| Paper | Id | Template | Cards | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1 | `nd6Q1` | `fn_limit_lines` √(4 − 2x) at 0⁻, value 2 | rewrite (pick), limit, interpret (pick) | f(0) = 2 from the right piece (pick); lim(x→0⁻) f(x) = 2 (lim line); lim = f(0) so f continue en 0 (pick) | — |
| 2.a | `nd6Q2a` | `fn_limit_lines` u, body (f(x) − f(0))/x at 0⁺, goal (x − 2)/(x + 1), value −2 | rewrite, limit, interpret | simplified rate (line); lim = −2 (lim line); f dérivable à droite, f′_d(0) = −2 (pick) | nd6Q1 |
| 2.b | `nd6Q2b` | `fn_limit_lines` v, body (f(x) − f(0))/x at 0⁻, goal −2/(√(4 − 2x) + 2), value −1/2 | rewrite, limit, interpret | the quantité conjuguée line; lim = −1/2; f′_g(0) = −1/2 (pick) | nd6Q1 |
| 2.c | `nd6Q2c1` | `fn_tangent` u at 0, target −2x + 2 | slope, value, line, conclude | u′(0) = −2; u(0) = 2; y = −2x + 2 (lines); f not dérivable, A(0, 2) point anguleux (pick) | nd6Q2a, nd6Q2b |
| 2.c | `nd6Q2c2` | `fn_tangent` v at 0, target −x/2 + 2 | slope, value, line, conclude | v′(0) = −1/2; v(0) = 2; y = −x/2 + 2; the two half-tangents, x ≥ 0 and x ≤ 0 (pick) | nd6Q2b, nd6Q2c1 |
| 3.a | `nd6Q3a` | `fn_rewrite` u → x − 1 + 3/(x + 1) («extend» workaround, as `la1B1`) | idea, rewrite, conclude | divide / identify (pick); f(x) = x − 1 + 3/(x + 1) (line); a = 1, b = −1, c = 3 (pick) | — |
| 3.b | `nd6Q3b1` | `fn_limit_lines` u at +∞, goal x − 1 + 3/(x + 1), value +∞ | rewrite, limit, interpret | the form of 3.a (line); +∞ | nd6Q3a |
| 3.b | `nd6Q3b2` | `fn_limit_lines` body f(x) − (x − 1) at +∞, value 0 (given), goal 3/(x + 1) | rewrite, limit, interpret | difference = 3/(x + 1) (line); 0; D asymptote oblique (pick) | nd6Q3a |
| 3.b | `nd6Q3b3` | `fn_relation` (x² + 2)/(x + 1) − (x − 1) > 0 on [0, +∞[, rewrite goal 3/(x + 1) | rewrite, compare, conclude | difference line; > 0; 𝒞 above D (pick) | nd6Q3b2 |
| 4.a | `nd6Q4a1` | `fn_limit_lines` v at −∞, value +∞ | rewrite (pick), limit, interpret | 4 − 2x → +∞ (pick); +∞ | — |
| 4.a | `nd6Q4a2` | `fn_rewrite` √(4 − 2x)/x → −√(4/x² − 2/x) on ]−∞, 0[ | idea, rewrite, conclude | factor x² under the root, √x² = −x for x < 0 (pick); the line; the form ready for the limit (pick) | nd6Q4a1 |
| 4.a, 4.b | `nd6Q4a3` | `fn_limit_lines` −√(4/x² − 2/x) at −∞, value 0 | rewrite (pick), limit, interpret | 4/x² → 0, 2/x → 0 (pick); 0; with 4.a1: branche parabolique de direction (Ox) (pick) | nd6Q4a1, nd6Q4a2 |
| 5.a | `nd6Q5a` | `fn_limit_lines` u, body (f(x) − f(1))/(x − 1) at 1, value 1/4 (given), goal (2x − 1)/(2(x + 1)) | rewrite, limit, interpret | simplified rate (line); 1/4; dérivable en 1 (pick) | — |
| 5.b | `nd6Q5b` | `fn_tangent` u at 1, target x/4 + 5/4 | slope, value, line | f′(1) = 1/4; f(1) = 3/2; y = x/4 + 5/4 | nd6Q5a |

5.a: the corrigé uses h (f(1 + h)); the board writes the rate in x, as the gap map says (the definition with x → 1 is the same definition).

### The numbers (engine)

All 14 graphs and their 28 similar-question graphs built with the templates' own checks on 2026-12-08 (probe `nd6/probe.ts` + `cases.json`, `c2.json`, `c3.json`).

- f(0) = u(0) = 2; lim(x→0⁻) v(x) = 2.
- (u(x) − 2)/x = (x − 2)/(x + 1) → −2 at 0⁺; (v(x) − 2)/x = −2/(√(4 − 2x) + 2) → −1/2 at 0⁻.
- `fn_tangent` u at 0: u′(0) = −2, u(0) = 2, y = −2x + 2; v at 0: v′(0) = −1/2, v(0) = 2, y = −x/2 + 2.
- u(x) = x − 1 + 3/(x + 1) (`fn_rewrite`, x ≠ −1); lim(+∞) = +∞; u(x) − (x − 1) = 3/(x + 1) → 0, > 0 on [0, +∞[.
- lim(−∞) v = +∞; v(x)/x = −√(4/x² − 2/x) on ]−∞, 0[ → 0.
- f(1) = 3/2; (u(x) − 3/2)/(x − 1) = (2x − 1)/(2(x + 1)) → 1/4; tangent y = x/4 + 5/4.
- The corrigé agrees with the engine on every value.
- Engine refused: lim(x→−∞) √(4 − 2x)/x in one step («cannot confirm», even with goals or lemmas), hence the split of 4.a; the intermediate goal (4 − 2x − 4)/(x(√(4 − 2x) + 2)) in 2.b (still 0/0), so the board's goal is the final form only.

### Steps, facts, pictures (D113)

- **nd6Q1** Fact: on the left f is √(4 − 2x), continuous at 0, so its limit is √4. Picture: `FunctionPlot` of a model piecewise curve joined at a point (not f). Slip: `nd6_sqrt_forgotten` (4 instead of √4).
- **nd6Q2a / Q2b** Fact: the nombre dérivé à droite / à gauche is the limit of the rate on that side, with the piece of that side. 2.b: multiply by the quantité conjuguée √(4 − 2x) + 2. Picture: `TangentSlope` on a model. Slips: `nd6_rate_is_value` (f(0) given as the answer), `nd6_conj_sign` (−2/(√(4 − 2x) − 2)), `nd6_conj_half`.
- **nd6Q2c1 / Q2c2** Fact: two different one-sided numbers ⇒ not dérivable, a point anguleux with two half-tangents, each y = f′_side(0)·x + f(0) on its side. Picture: `FunctionPlot` of a model with a corner (two half-lines). Slips: `tangent_sign`, `nd6_side_swapped` (the slope of the other side).
- **nd6Q3a** Fact: dividing x² + 2 by x + 1 gives quotient x − 1 and remainder 3. Slip: `remainder_sign`.
- **nd6Q3b1–3** Fact: 3/(x + 1) → 0 and is > 0 for x ≥ 0. Picture: `FunctionPlot` of a model with its oblique asymptote. Slips: `fi_as_one`, `inf_sign`, `remainder_as_limit`.
- **nd6Q4a1–3** Fact: √x² = |x| = −x for x < 0. Picture: `FunctionPlot` of a model √ curve flattening (branche parabolique). Slips: `nd6_abs_forgotten` (√x² = x), `nd6_ratio_inf`.
- **nd6Q5a / Q5b** Fact: f′(1) is the limit of (f(x) − f(1))/(x − 1); then y = f′(1)(x − 1) + f(1). Slips: `nd6_rate_is_value`, `tangent_sign`.

### New for the app

Nothing new. Every template and argument exists. New slips go in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. 3.a («extend»).** Built with the workaround of the gap map: he writes f(x) = x − 1 + 3/(x + 1) by division (`fn_rewrite`, as `la1B1`), then picks a = 1, b = −1, c = 3. The identification of coefficients itself waits for `tpl.polynomial`. **Default: the workaround.**
- **Q2. The words.** Derja + simple-French twins, `reviewed: false`. **Default: yes.**

### Owner's answer

2026-12-08: parallel batch: nothing new, defaults used.

## Decisions

Built 2026-12-08 in the D1 batch (stages 1 to 3, `--fast`), not registered. Deviations from the plan and choices made while building:

- **3.a «extend» row: the workaround** (owner's default): `fn_rewrite` u → x − 1 + 3/(x + 1), as `la1B1`. He writes the form, then picks a = 1, b = −1, c = 3. No engine change.
- **2.c names the pieces u and v.** `fn_tangent` prints «f′(0)», which does not exist here, so the two half-tangent questions draw u (x ≥ 0) and v (x ≤ 0); the text step says u′(0) = f′_d(0) and v′(0) = f′_g(0). The «not dérivable, point anguleux» pick sits in `nd6Q2c1`, the «two half-tangents with their sides» pick in `nd6Q2c2`.
- **4.a is three questions, not two.** The engine refuses lim(x→−∞) √(4 − 2x)/x in every form («cannot confirm»), so f(x)/x is first rewritten for x < 0 (`nd6Q4a2`, `fn_rewrite` √(4 − 2x)/x → −√(4/x² − 2/x) on ]−∞, 0[, no function name), then its limit is read (`nd6Q4a3`, value 0). Paper 4.b (the branche parabolique) is the interpret pick of `nd6Q4a3`. The paper wording of 4.a is split the same way (`montrer d'abord que pour tout x < 0, f(x)/x = −√(4/x² − 2/x)`, then `puis calculer la limite et interpréter graphiquement`).
- **2.b keeps one goal.** The intermediate line (4 − 2x − 4)/(x(√(4 − 2x) + 2)) is still 0/0, so the engine refuses it as a goal; only the final −2/(√(4 − 2x) + 2) is a goal. He may still write the intermediate line on the way.
- **5.a is written in x** (the rate (f(x) − f(1))/(x − 1), x → 1), not in h as the corrigé does: same definition, and it is what the board already reads.
- **fn_tangent with a (x + 1) or (x + 2) denominator needs `exclude`**: set on `nd6Q5b` and its similar questions.
- **Help**: written fresh for all 44 steps (the model ladders spoke of their own functions). Its examples use three models of their own, none sharing a value with the exercise or its similar questions: g(x) = √(17 − x) (x < 1), (x² + 11)/(x + 2) (x ≥ 1), so g(1) = 4, g′_g(1) = −1/8, g′_d(1) = −2/3, g′(3) = 2/5; h(x) = (x² + 7)/(x + 2) = x − 2 + 11/(x + 2); k(x) = √(1 − 3x), k(x)/x = −√(1/x² − 3/x). The exercise's own help test (`src/content/help/3s-si-derivabilite-ex6.test.ts`) bans the exercise's expressions and results from levels 1 and 2 and the prepared answers.
- «Bientôt» questions: none.

Generator (outside the repo): the shared notes folder, `nd6/` (see its NOTE.md).

## Tutor notes

One note per question (stage 4 copies them into `TUTOR_NOTES` in `src/ai/packs/notes.ts`).

- `nd6Q1` (continuity at 0): f is two pieces; at 0⁻ only √(4 − 2x) counts, and the value f(0) comes from the other piece. Picture: the left piece √(17 − x) of the model g arriving at its point, `FunctionPlot` (point marker with its value). Watch for the root forgotten (answer 4) and for comparing with the wrong piece.
- `nd6Q2a` (f′_d(0)): rate of u at 0⁺, subtract f(0) = 2, same denominator, x leaves the top, the rate is (x − 2)/(x + 1) → −2. Picture: secants turning into the tangent of the model g at 1, `TangentSlope`. Watch for the value 2 given as the nombre dérivé.
- `nd6Q2b` (f′_g(0)): rate of v at 0⁻, multiply by the quantité conjuguée √(4 − 2x) + 2, the top becomes −2x, the rate is −2/(√(4 − 2x) + 2) → −1/2. Picture: `TangentSlope` on the left piece of g. Watch for the conjugate with the wrong sign and for the root forgotten (−1/3).
- `nd6Q2c1` (not dérivable, right half-tangent): the board names the right piece u; −2 ≠ −1/2 so f is not dérivable at 0, point anguleux, y = −2x + 2 for x ≥ 0. Picture: a corner, `FunctionPlot` of k(x) = 4 − |x − 1|. Watch for «continue so dérivable» and for averaging the two slopes.
- `nd6Q2c2` (left half-tangent): the board names the left piece v; y = −x/2 + 2 for x ≤ 0, each half-tangent with its own side. Picture: the same corner `FunctionPlot`, then `TangentSlope` on the left piece of g. Watch for the slopes swapped between sides and for writing a whole line.
- `nd6Q3a` (a, b, c): x² + 2 = (x − 1)(x + 1) + 3, so f(x) = x − 1 + 3/(x + 1) for x ≥ 0. Picture: the model h(x) = (x² + 7)/(x + 2) along its oblique line, `FunctionPlot`. Watch for x cancelled inside a sum and for a, b, c copied from the numerator.
- `nd6Q3b1` (lim at +∞): ∞/∞ in the first form; with 3.a's form, x − 1 → +∞ and 3/(x + 1) → 0, so +∞. Picture: `FunctionPlot` of h climbing. Watch for ∞/∞ read as 1.
- `nd6Q3b2` (oblique asymptote): f(x) − (x − 1) = 3/(x + 1) → 0, so D : y = x − 1 is asymptote at +∞. Picture: the gap 11/(x + 2) of the model shrinking to 0, `FunctionPlot` with an hline at 0. Watch for the remainder 3 given as the limit.
- `nd6Q3b3` (position on [0, +∞[): the difference 3/(x + 1) is > 0 there, so 𝒞 is above D. Picture: the same gap curve staying above 0, `FunctionPlot`. Watch for above and below swapped and for «the curve meets D».
- `nd6Q4a1` (lim at −∞): 4 − 2x → +∞, no forme indéterminée, √ → +∞; no horizontal asymptote. Picture: `FunctionPlot` of k(x) = √(1 − 3x) rising to the left. Watch for −∞ (sign) and 0.
- `nd6Q4a2` (f(x)/x for x < 0): 4 − 2x = x²(4/x² − 2/x) and √(x²) = −x for x < 0, so f(x)/x = −√(4/x² − 2/x), only for x < 0. Picture: `FunctionPlot` of k on the left (x negative there). Watch for √(x²) = x (the sign lost) and for the equality claimed for every x.
- `nd6Q4a3` (lim f(x)/x and the branch): 4/x² → 0 and 2/x → 0, so f(x)/x → 0; with f → +∞, branche parabolique of direction (Ox). Picture: `FunctionPlot` of −√(1/x² − 3/x) creeping to 0, then k rising slowly. Watch for the limit of f taken for the quotient's, for (Oy) instead of (Ox), and for «horizontal asymptote».
- `nd6Q5a` (f′(1) by the definition): subtract f(1) = 3/2, the top factors as (x − 1)(2x − 1), the rate is (2x − 1)/(2(x + 1)) → 1/4. Picture: secants of the model g at 3, `TangentSlope`. Watch for differentiating straight away (the question says «en revenant à la définition») and for f(1) given as f′(1).
- `nd6Q5b` (tangent at 1): f′(1) = 1/4, f(1) = 3/2, y = x/4 + 5/4. Picture: `TangentSlope` on g at 3. Watch for the value forgotten in the equation.

## Open questions

- None blocking. Words to check with the teacher: «النقطة» is written «le point» (the check refuses the Arabic word), «اللي في المقام» for «the denominator's», «نصّ خطّ» for «demi-droite».

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
