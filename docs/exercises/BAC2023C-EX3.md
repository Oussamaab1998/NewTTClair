# bac2023c-ex3

- Chapter: `4s-m.fonction-exponentielle` (Fonction exponentielle, year 4s, mathematiques)
- Subject: analysis
- Source: Examen du baccalauréat, session de contrôle 2023, section Mathématiques, Exercice 3 (7 points). Notes: `docs/bac/maths/2023-controle.md`, never the scan.
- Model in the app: `bac2022c-ex4` (a first part built, the rest «Bientôt»), `4s-m-exp-ex1` (exponential, `fn_encadrement`), `4s-m-ln-ex1` ln1B3 (proof chain, C1/D115).
- Question-id prefix: `b23c3`.
- Stage: 3 passes with --fast (stage 0: parallel batch: nothing new, defaults used).

## Stage 0: the plan

### The exercise, as printed

Soit f la fonction définie sur [−1, +∞[ par f(x) = e^(−1/(x+1)) si x > −1, et f(−1) = 0. On désigne par ζ sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

1. Montrer que f est continue à droite en −1.
2. Montrer que lim_{x→−1⁺} f(x)/(x + 1) = 0. Interpréter le résultat.
3. a) Vérifier que pour tout x > −1, f′(x) = f(x)/(x + 1)².
   b) Dresser le tableau de variation de f.
4. a) Montrer que f réalise une bijection de [−1, +∞[ sur un intervalle J que l'on précisera.
   b) Montrer que l'équation f(x) = x admet une unique solution α qui appartient à [0.4, 0.6].
5. Dans l'annexe jointe, on a représenté la courbe ζ et les droites y = 1 et y = x. Représenter la courbe ζ′ de f⁻¹ dans le même repère.
6. (the area A(λ): a, b, c) and 7. (the sequence uₙ of integrals: a to e): printed in full on the paper, status «soon» (wave 2: integral and sequence lines).

The paper has no part label: one part, no heading, questions 1 to 5 «available», 6 and 7 «soon» (as `bac2022c-ex4` shows its parts B and C).

### What is built

| App id | Paper | Template | Cards (L = lines, P = pick, Pr = proof) | Uses |
|---|---|---|---|---|
| `b23c3_1` | 1 | `fn_limit_lines` at −1, right, value 0 | rewrite P (no forme indéterminée: −1/(x+1) → −∞, e^X → 0), limit L, interpret P (lim = f(−1): continue à droite) | — |
| `b23c3_2` | 2 | `fn_limit_lines` body f(x)/(x+1), at −1 right, value 0, `given` | rewrite P (X = 1/(x+1) → +∞, f(x)/(x+1) = X e^(−X)), limit P (X e^(−X) → 0), interpret P (dérivable à droite, f′_d(−1) = 0, demi-tangente horizontale) | 1 |
| `b23c3_3a` | 3.a | `fn_derivative` target e^(−1/(x+1))/(x+1)², inner 1/(x+1)² = (−1/(x+1))′ | rule P ((eᵘ)′ = u′eᵘ), inner L, derive L | — |
| `b23c3_3b` | 3.b | `fn_variation` (monotone, no top) | sign P (f > 0, (x+1)² > 0), ends P (f(−1) = 0, lim_{+∞} f = 1), table P | 1, 2, 3a |
| `b23c3_4a` | 4.a | `fn_limit_lines` at +∞, value 1 | rewrite P (no forme indéterminée), limit L (the open end of J), interpret = proof chain: continue on [−1, +∞[ (q:1), strictement croissante (q:3.b), the limit line, bijection onto J = [0, 1[ (an.bijection) | 1, 3b |
| `b23c3_4b` | 4.b | `fn_encadrement` g(x) = f(x) − x on [0,4 ; 0,6], amplitude 1/5, printed 0,4 < α < 0,6 | tvi P (no solution on [−1, 0[ since f(x) ≥ 0 > x; on [0, +∞[, f′(x) = f(x)/(x+1)² < 1 so g strictly decreasing), signs L (g(0,4) > 0, g(0,6) < 0), frame L, conclude P | 3a, 3b |
| `b23c3_5` | 5 | `fn_sketch` | symmetry P (ζ′ = image of ζ by the reflection in y = x), asymptote P (y = 1 → x = 1, vertical asymptote of ζ′), top P (the point (0 ; −1) with a vertical half-tangent, image of (−1 ; 0) with its horizontal half-tangent) | 2, 3b, 4a |

Why these choices (defaults of the parallel batch, nothing new for the app):
- **Question 2's rewriting is a pick, not a line.** The limit judge reads lines in x only; the only way to lift this forme indéterminée is the change of variable X = 1/(x + 1), which no line can say (every rewriting in x keeps 0 × ∞: the engine refuses the goal (1/(x+1))·e^(−1/(x+1))). So the three cards of question 2 are picks with math on every card, and question 2 has no similar questions (a similar of the same kind would need the same change of variable). Wave 2 or a «changement de variable» line could make it a line later.
- **Question 4.a** uses `fn_limit_lines` for the open end of J (the one computation in it) and puts the bijection reasoning in a proof chain (C1), like ln1B3. The limit at +∞ appears as a pick in 3.b's ends (e⁰ = 1, no forme indéterminée), then as a written line in 4.a, where J needs it.
- **Question 4.b**: the paper asks for α ∈ [0.4, 0.6], so amplitude 1/5 and the printed line 0,4 < α < 0,6. Uniqueness on all of [−1, +∞[ is split in the tvi pick: no solution on [−1, 0[ (f ≥ 0 > x), and g strictly decreasing on [0, +∞[ (f(x) < 1 ≤ (x+1)² so f′(x) < 1). The engine checks one sign change of g on the interval.
- **Question 5** uses `fn_sketch` (all picks), the way `bac2022c-ex4` A4 and `4s-m-ln-ex1` B5 do a «tracer» question. Nothing is drawn by the student.

### The numbers (engine)

- Q1: `fn_limit_lines` e^(−1/(x+1)) at −1⁺ → 0 (built, value [0,1]). f(−1) = 0 is the statement.
- Q2: `fn_limit_lines` body f(x)/(x+1) at −1⁺ → 0 (built; the engine finds the forme indéterminée, node `limit_form`). Goal (1/(x+1))e^(−1/(x+1)) refused («still holds a forme indéterminée»).
- Q3a: `fn_derivative` target e^(−1/(x+1))/(x+1)², inner 1/(x+1)² of −1/(x+1), exclude −1: built.
- Q3b: `fn_variation` e^(−1/(x+1)): built (sign, ends, table).
- Q4a: `fn_limit_lines` at +∞ → 1: built. J = [f(−1), 1[ = [0, 1[.
- Q4b: `fn_encadrement` g = e^(−1/(x+1)) − x, [0,4 ; 0,6], amplitude 1/5, printed «0,4<α<0,6»: built (one sign change). Python: α ≈ 0,5173, g(0,4) ≈ 0,0895 > 0, g(0,6) ≈ −0,0647 < 0; max of f′ = max t²e^(−t) = 4e^(−2) ≈ 0,541 < 1.
- Q5: `fn_sketch` built.

Similar questions (all built by the engine):
- Q1: g(x) = e^(−1/x) at 0⁺ → 0; h(x) = e^(1/(x−2)) at 2⁻ → 0.
- Q3a: g(x) = e^(−2/(x+1)), g′ = 2e^(−2/(x+1))/(x+1)²; h(x) = e^(1/x), h′ = −e^(1/x)/x².
- Q4a: g(x) = e^(−1/x) at +∞ → 1; h(x) = 2 − e^(−1/(x+1)) at +∞ → 1.
- Q4b: h(x) = e^(−2/(x+1)) − x on [0,1 ; 0,2] (α ≈ 0,1849); h(x) = e^(−1/(x+1)) − 2x on [0,2 ; 0,3] (α ≈ 0,2203).

### Official correction

The session note has no official value that differs from the engine for questions 1 to 5. Its table marks J = [0, 1[ and α ≈ 0,5173 «non vérifié»: both confirmed here (engine and Python).

### Owner's answer

parallel batch: nothing new, defaults used (2026-12-04).

## Decisions

## Tutor notes

For `TUTOR_NOTES['bac2023c-ex3']` (stage 4, coordinator). English, for the model, `hybridOnly: true`.

- `b23c3_1` (f continuous at −1 from the right): as x → −1⁺, x + 1 → 0⁺, so −1/(x + 1) → −∞ and e^(−1/(x+1)) → 0 = f(−1). No forme indéterminée. Slips: the side lost (x + 1 → 0⁻ gives +∞), e^0 = 1 taken as the limit, the limit said to be −∞. Picture: the e^x curve going to 0 at −∞ (`FunctionPlot`, fn `expr:e^(x)`, name h); never plot f.
- `b23c3_2` (right derivative at −1 = 0, horizontal half-tangent): (f(x) − f(−1))/(x + 1) = f(x)/(x + 1); with X = 1/(x + 1) → +∞ this is X e^(−X) → 0 (croissance comparée). All picks (the change of variable cannot be written as a limit line). Slips: 0/0 called the answer, X e^(−X) → +∞, a vertical half-tangent. Picture: the model x²e^(−x) going to 0 (`FunctionPlot`) and `TangentSlope` on x² + 3x at 0.
- `b23c3_3a` (f′(x) = f(x)/(x + 1)², given): (e^u)′ = u′e^u with u = −1/(x + 1), u′ = 1/(x + 1)² (positive). Slips: u′ = −1/(x + 1)², the factor e^u forgotten. Picture: the model k(x) = 3e^(−2/x) with its asymptote y = 3 (`FunctionPlot`); `TangentSlope` for the derivative idea.
- `b23c3_3b` (variation table): f > 0 and (x + 1)² > 0 on ]−1, +∞[, so f′ > 0; f strictly increasing from f(−1) = 0 to the limit 1 at +∞ (from 4.a; the table may show it). Slips: a sign change, 1 taken as a maximum reached. Picture: the increasing model 3e^(−2/x) under y = 3.
- `b23c3_4a` (f bijection from [−1, +∞[ onto J = [0, 1[): limit at +∞: −1/(x + 1) → 0 so f → e^0 = 1 (line on the board); then the proof chain: continuous (q 1 + usual functions), strictly increasing (q 3.b), so bijection onto [f(−1), lim[ = [0, 1[. Slips: lim = 0 (e^0 read as 0), lim = +∞, the TVI alone taken as giving uniqueness, J closed at 1. Picture: the model k(x) = 2 + e^(−x) on [0, +∞[, J = ]2, 3] (`FunctionPlot` with asymptote y = 2 and its point at 0).
- `b23c3_4b` (f(x) = x has a unique solution α, 0,4 < α < 0,6): on [−1, 0[ f ≥ 0 > x, no solution; on [0, +∞[ g = f − x has g′ = f′ − 1 < 0 (f′ = f/(x + 1)² < 1), so g strictly decreasing; g(0,4) ≈ 0,0895 > 0, g(0,6) ≈ −0,0647 < 0. α ≈ 0,5173 (engine), never given as exact. Slips: TVI gives uniqueness, g with the same variation as f, the bounds taken as solutions, α = 0,5. Picture: the model k(x) = x³ + 2x − 5 crossing the x-axis between 1 and 2 (`FunctionPlot` with points at 1 and 2).
- `b23c3_5` (draw ζ and ζ′, the curve of f⁻¹): ζ′ is the reflection of ζ in y = x (orthonormal frame); the asymptote y = 1 becomes x = 1; the point (−1 ; 0) with a horizontal half-tangent becomes (0 ; −1) with a vertical half-tangent; ζ and ζ′ meet on y = x at the point of abscissa α. Slips: reflection in the x-axis, f⁻¹ read as 1/f, asymptote or tangent not reflected. Picture: x² with its point (2 ; 4) (`FunctionPlot`), the model 3 − e^(−x) under y = 3, `TangentSlope` on (x − 1)² + 2 at 1.
- `b23c3_6`, `b23c3_7` (A(λ) and the sequence uₙ): soon, shown on the paper only.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
