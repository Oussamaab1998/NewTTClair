# 4s-primitives-ex1

- Chapter: `4s-se.primitives` (Primitives, year 4s)
- Also for: `4s-m.primitives`, `4s-st.primitives`, `4s-si.derivation-primitives` (D128 sharing, `docs/content/SHARING.md` B5: SHARE ALL; no `section` line, no sin/cos/tan, no ln/exp)
- Subject: analysis
- Source: our own exercise, `4s-aa-pri-1` in `docs/exercises/4s/4s-analyse-a/PRIMITIVES.md` (Exercice 1, values checked by `check_primitives.py`). Pack C pilot (`docs/content/C_PACK_PLAN.md`, the `primitive` template).
- Model in the app: `4s-exp-ex2` (structure and words; same year, shared by the four sections), `fn_derivative` steps of `4s-exp-ex2` (xp12d1) for 3.a.
- Question-id prefix: `pr1` (`pr11a`, `pr13b`).
- Stage: 3 passes (`npm run check:exercise -- 4s-primitives-ex1 --stage 3 --fast`, 2026-12-08); ready to register. Parallel batch: nothing new, defaults used.

## Stage 0: the plan

### The exercise, as printed in the app

The source names the functions f₁ … f₆ and the primitive of 3 «G». The board's line judge reads a label `F(x) =` but not `F₁(x)` / `F_1(x)` (unreadable), and `fn_derivative` names a derivative only with a small letter (f, g, h, k, u, v). So the app's paper renames the functions (our own exercise, nothing else changes):

1) Déterminer une primitive de chacune des fonctions suivantes sur l'intervalle I indiqué :
   a) f(x) = 3x² − 4x + 1, I = ℝ ;
   b) g(x) = (2x + 1)(x² + x + 3)³, I = ℝ ;
   c) h(x) = 1/(x − 2)², I = ]2, +∞[ ;
   d) p(x) = x/√(x² + 5), I = ℝ ;
   e) q(x) = (x + 1)/(x² + 2x + 3)², I = ℝ ;
   f) r(x) = 1/√x + 2/x³, I = ]0, +∞[.
2) Déterminer la primitive G de g sur ℝ qui s'annule en −1.
3) (Partie 2) Soit f la fonction définie sur ]−1/2, +∞[ par f(x) = 3x/√(2x + 1).
   a) Montrer que la fonction g définie sur ]−1/2, +∞[ par g(x) = (x − 1)√(2x + 1) est une primitive de f.
   b) En déduire la primitive F de f sur ]−1/2, +∞[ qui s'annule en 0.

In the JSON: no `statement`. Partie 1 (questions 1 and 2): its opening is the sentence of question 1 with the math line `F'(x) = f(x) \quad (x \in I)` (not a function definition, so each question pins its own function, `pinnedMath`). Partie 2 (question 3): its opening pins f(x) = 3x/√(2x + 1).

### The questions: one app question per board step (9)

| Paper | Id | Template | Cards | What he writes or picks |
|---|---|---|---|---|
| 1.a | `pr11a` | `primitive` | form, primitive, conclude | the rule: a polynomial, term by term, xⁿ → xⁿ⁺¹/(n + 1) (pick); F(x) = x³ − 2x² + x (line, any constant); conclusion with the interval (pick, with `copy`) |
| 1.b | `pr11b` | `primitive` | form, primitive, conclude | u′uⁿ with u = x² + x + 3, n = 3 (pick); G(x) = (x² + x + 3)⁴/4 (line); conclusion (pick) |
| 1.c | `pr11c` | `primitive`, on ]2, +∞[ | form, primitive, conclude | u′/u² (pick); H(x) = −1/(x − 2) (line); conclusion (pick) |
| 1.d | `pr11d` | `primitive` | form, primitive, conclude | u′/(2√u) with u = x² + 5 > 0 (pick); P(x) = √(x² + 5) (line); conclusion (pick) |
| 1.e | `pr11e` | `primitive` | form, primitive, conclude | (1/2)·u′/u² with u = x² + 2x + 3 > 0 (pick); Q(x) = −1/(2(x² + 2x + 3)) (line); conclusion (pick) |
| 1.f | `pr11f` | `primitive`, on ]0, +∞[ | form, primitive, conclude | two usual primitives, term by term (pick); R(x) = 2√x − 1/x² (line); conclusion (pick) |
| 2 | `pr12` | `primitive`, `constant: "k"`, `condition: {at: -1, value: "0"}` | form, primitive, constant, result, conclude | all primitives differ by a constant (pick); G(x) = (x² + x + 3)⁴/4 + k (line); k = −81/4 (value); G(x) = ((x² + x + 3)⁴ − 81)/4 (line); conclusion (pick) |
| 3.a | `pr13a` | `fn_derivative`, `derivative: "g'"` | rule, inner, derive | product rule (pick); (√(2x + 1))′ = 1/√(2x + 1) (line); g′(x) = √(2x + 1) + (x − 1)/√(2x + 1) = 3x/√(2x + 1) (line, the goal is `given`) |
| 3.b | `pr13b` | `primitive`, `known: true`, `name: "F"`, `condition: {at: 0, value: "0"}` | form, constant, result, conclude | F = g + c (pick); c = 1 (value: g(0) = −1); F(x) = (x − 1)√(2x + 1) + 1 (line); conclusion (pick) |

No «Bientôt»; no «extend» row (the 9 map rows of `4s-aa-pri-1` are all `ok`).

### The numbers (engine, probe of 2026-12-08)

All 9 graphs build (`buildGraphFor`, scratch probe):
- `checkPrimitive` confirms F₀′ = f at 31 points of I for each of 1.a–1.f: x³ − 2x² + x; (x² + x + 3)⁴/4; −1/(x − 2) on ]2, +∞[; √(x² + 5); −1/(2(x² + 2x + 3)); 2√x − 1/x² on ]0, +∞[.
- Question 2: k = 0 − (1 − 1 + 3)⁴/4 = −81/4 (template `answerNode`, exact fraction); the result ((x² + x + 3)⁴ − 81)/4 equals F₀ + k.
- 3.a: `fn_derivative` confirms (x − 1)√(2x + 1) → 3x/√(2x + 1) and (√(2x + 1))′ = 1/√(2x + 1).
- 3.b: c = 0 − g(0) = 1; F(x) = (x − 1)√(2x + 1) + 1.
- The corrigé in PRIMITIVES.md agrees on every value.

Lines probed: any primitive is credited (x³ − 2x² + x + 5; 1/(2 − x) for 1.c); the known wrong lines are named (below); in 2 the bare −81/4 is credited.

### Known slips (own misconceptions file, `mut.pr1_*`)

- `pr1_power_no_divide` 3x³ − 4x² + x (the power raised, not divided);
- `pr1_derive_instead` 6x − 4 (f′ instead of a primitive);
- `pr1_lost_quarter` (x² + x + 3)⁴ (the 1/(n + 1) lost);
- `pr1_sign_inverse` 1/(x − 2), 1/(2(x² + 2x + 3)), 2√x + 1/x² (the minus of −1/u lost);
- `pr1_sqrt_double` 2√(x² + 5); `pr1_lost_half` −1/(x² + 2x + 3); `pr1_sqrt_half` √x/2 − 1/x²;
- `pr1_sqrt_inner` (√(2x + 1))′ = 1/(2√(2x + 1)) (the u′ = 2 lost).

### Facts and pictures (D113)

- A primitive F of f on I: F′ = f on I. Two primitives differ by a constant: their curves are the same curve moved up or down. Picture: a model function's primitives, F₀ and F₀ + 1, F₀ − 2 (`FunctionPlot`, several curves), same slope at each x.
- u′uⁿ → uⁿ⁺¹/(n + 1); u′/u² → −1/u; u′/(2√u) → √u: the fact that decides is «find u, then check that u′ is in front». Picture: none needed beyond the check line «derive your answer back»: (uⁿ⁺¹)′ = (n + 1)u′uⁿ.
- Question 2: the condition fixes k: the one curve of the family through (−1, 0). Picture: the family with the point marked (model numbers).
- 3.a: product rule, (√u)′ = u′/(2√u).

### New for the app

Nothing new: `primitive` (pack C) and `fn_derivative` exist. New slips go in our own misconceptions file. Two limits found while probing, both with a workaround inside the exercise (reported, not changed):
- a label with a subscript (F₁, F_1) is unreadable on a line → the functions are renamed with plain letters;
- the constant card does not read «k = −81/4» (the label is not accepted, only the bare value) → the prompt and the skeleton say «k =» before his value.

### Owner's answer

Parallel batch: nothing new, defaults used (shared in the four primitives chapters, derja + simple-French twins, `reviewed: false`).

## Decisions

- Built as planned: 9 questions in two paper parts («Partie 1»: questions 1 and 2; «Partie 2»: question 3). No «Bientôt».
- Functions renamed for the line judge (see the plan): f, g, h, p, q, r in question 1 (primitives F, G, H, P, Q, R); in question 3 the given primitive is g (not G) so `fn_derivative` can name g′.
- Every question-1 step sets `constant: "k"`: without it, a student's «F(x) = x³ − 2x² + x + k» is unreadable (only the letter k; «+ c» or «+ C» stays unreadable).
- The constant cards (2 and 3.b) take the bare value only («−81/4», «1»): «k = −81/4» is unreadable. The card prompt and the skeleton print «k =» before his value.
- Skills: the shared skill map has no primitive skill, so every step uses `derivative-meaning` (warm-up: `powers-rules`). A `primitives` skill would help the student model (shared file, not added).
- 16 own misconceptions (`pr1_*`; the 11 line slips as `mut.pr1_*`), nothing added to shared files.
- Help: written fresh for all 30 steps. Each question has its own model (w and its primitive W): 4x³ + 6x − 2, 2x(x² + 4)⁴, 3/(3x + 1)², x/√(x² + 7), (x + 2)/(x² + 4x + 7)², 4/√x + 6/x⁴; question 2: 2x(x² + 2)³ with k = −4; 3.a: (x + 1)√x and √(3x + 5); 3.b: (x + 3)√(x + 1) with k = −3. Glossary: primitive, s'annule en, En déduire, Montrer que, intervalle.
- Generators: `side-session-notes/…/pr1/` (`./run.sh <stage>` rebuilds the exercise, the maps and the help, then runs the check).

## Tutor notes

One per question (English, for the model): the picture that helps and the component that draws it.

- `pr11a` (1.a, polynomial): `TangentSlope` on a model primitive W(x) = x⁴ + 3x² − 2x (name W): the slope read at x is w(x), so «a primitive is a function whose slope is f». Watch for the power raised without dividing (3x³ − 4x² + x) and for the derivative written instead (6x − 4). Any + k is right.
- `pr11b` (1.b, u′u³): `TangentSlope` on W(x) = (x² + 4)⁵/5. The fact: find u inside the power, check u′ in front, then u⁴/4. Watch for the lost 1/4 and for u′ kept in the answer. Suggest deriving the answer back.
- `pr11c` (1.c, u′/u² on ]2, +∞[): `TangentSlope` on W(x) = −1/(3x + 1) on [0, 3]: W climbs, so its slope (the function) is positive. Watch for 1/(x − 2) (lost minus). Explain the interval by the zero of the denominator.
- `pr11d` (1.d, u′/(2√u)): `TangentSlope` on W(x) = √(x² + 7). The numerator x is half of u′ = 2x, which the 2 of the rule absorbs. Watch for 2√(x² + 5) and √(x² + 5)/2.
- `pr11e` (1.e, (1/2)u′/u²): `TangentSlope` on W(x) = −1/(2(x² + 4x + 7)). The fact: u′ = 2(x + 1), so the numerator is half of u′ and the 1/2 stays. u = (x + 1)² + 2 > 0. Watch for the lost 1/2 and the lost minus.
- `pr11f` (1.f, 1/√x + 2/x³): `TangentSlope` on W(x) = 8√x − 2/x³ on [0.8, 4]. Term by term; 2/x³ = 2x⁻³ → 2x⁻²/(−2) = −1/x². Watch for the sign of the second term and for √x/2.
- `pr12` (2, G(−1) = 0): `FunctionPlot` of a model primitive (x² + 2)⁴/4 with its point at 0 (value 4), then the same curve moved down by 4 (`FunctionPlot`, marker `point` at 0, value 0): the condition picks one curve of the family. Watch for the condition written on g instead of G, k = +81/4, and the first primitive kept as the answer.
- `pr13a` (3.a, g′ = f): `TangentSlope` on a model (x + 1)√x (name w) and `FunctionPlot` of √(3x + 5): the product rule, then everything over √(2x + 1). Watch for (uv)′ = u′v′ and for (√(2x + 1))′ = 1/(2√(2x + 1)) (u′ = 2 lost). «Montrer que» means the calculation, not the result copied.
- `pr13b` (3.b, F(0) = 0): `FunctionPlot` of a model W(x) = (x + 3)√(x + 1) (value 3 at 0) and of W − 3 (value 0 at 0), marker `point` at 0. g(0) = −1, so k = 1. Watch for F = g (g(0) is not 0) and for k added to f.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
