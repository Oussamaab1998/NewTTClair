# 3s-fonctions-trigo-ex4

- Index id: `3sab-trf-4` («Étude de x ↦ sin² x + cos x»), batch D6.
- Chapters: `3s-m.fonctions-trigonometriques`, `3s-se.fonctions-trigonometriques`, `3s-st.fonctions-circulaires` (shared: no `section` line).
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH08_FONCTIONS_TRIGONOMETRIQUES.md#exercice-4` (check script `docs/exercises/3se/check_t1_ch08.py`).
- Model in the app: `3s-fonctions-trigo-ex3` (fn_parity, fn_rewrite, fn_sketch picks, fn_derivative, fn_variation), `3s-fonctions-trigo-ex2` (trig_solve `inR: false`), `3s-se-fonctions-trigo-ex1` tr1a5b (limit of a rate by the nombre dérivé), `3s-asymptotes-ex3` (curve_read count by cases on m), `4s-limites-ex1` (analysis_small extension).
- Generator: shared notes folder, `tf4/` (`./run.sh <stage>`), copied from `tf3/`.
- Question prefix: `tf4`.

## Stage 0: the plan

Parallel batch: nothing new, defaults used (no new template, component, engine function or schema field).

### Sciences techniques programme, question by question (the reason for the ST link)

The 3ème ST programme (`docs/content/sources/3s-st.md`: GF, LI, CO, DE, EF, FC, FT) has every tool this exercise uses:

| Q | Tool | ST chapter |
|---|---|---|
| 1 | parity, period 2π, reduced domain by period + parity | FC («reduced domain (period plus parity)») |
| 2.a | derivative of sin², cos (composite f(sin x)) | DE («composite derivative (sin³(4x+5), f(sin x))»), FC |
| 2.b | sign of f′ on [0, π], variation table | DE, EF, FC |
| 3.a | sin² x = 1 − cos² x | FT |
| 3.b | cos x = 0 or cos x = 1 on [0, π]; the sign of a product | ET, FC |
| 4 | a limit read as a nombre dérivé, tangent slope | DE («limit g(x)/(3x−π) as a derivative», «interpréter graphiquement») |
| 5.a | number of solutions of f(x) = m from the table | EF («discussion in m») |
| 5.b | curve by symmetry and translations | FC |
| 6.a-b | trig quotient, limits at a point | LI, CO («(1−cos x)/(3x)») |
| 6.c | prolongement par continuité | CO («prolongement par continuité» S15, 1/12 devoirs) |

**No question is «Maths et Sc. exp. seulement»: the ST link stays.**

### The exercise, as printed

Soit f la fonction définie sur ℝ par f(x) = sin² x + cos x. On note 𝒞 sa courbe représentative dans un repère orthonormé.

1. Montrer que f est paire et périodique de période 2π. En déduire qu'il suffit d'étudier f sur [0, π].
2. a) Montrer que pour tout réel x : f'(x) = sin x (2 cos x − 1). b) Dresser le tableau de variation de f sur [0, π].
3. a) Vérifier que pour tout réel x : f(x) − 1 = cos x (1 − cos x). b) Résoudre dans [0, π] l'équation f(x) = 1, puis étudier le signe de f(x) − 1 sur [0, π].
4. En utilisant un nombre dérivé, calculer lim_{x→0} (f(x) − 1)/x et lim_{x→π/2} (f(x) − 1)/(x − π/2). Interpréter graphiquement la deuxième.
5. a) Discuter, suivant les valeurs du réel m, le nombre de solutions dans [0, π] de l'équation f(x) = m. b) Tracer 𝒞 sur [−π, 3π].
6. Soit g la fonction définie sur ]0, π[ par g(x) = (f(x) − 1)/sin x. a) Montrer que pour tout x de ]0, π[ : g(x) = cos x × sin x/(1 + cos x). b) En déduire que g admet une limite finie à droite en 0, que l'on précisera, et une limite à gauche en π. c) Montrer que g est prolongeable par continuité en 0, et préciser ce prolongement.

Paper: one part «Étude de f» (intro: f(x) = sin² x + cos x, pinned), one part «La fonction g» (intro: f, then g(x) = (f(x) − 1)/sin x on ]0, π[, both pinned). No `statement`.

| Board question | Label | Template | Cards (L = line, P = pick) | Values (engine, at graph build) |
|---|---|---|---|---|
| `tf4Q1a` | 1 | `fn_parity` even | domain P, rewrite L, conclude P | f(−x) = sin² x + cos x |
| `tf4Q1b` | 1 | `fn_rewrite` | idea P, rewrite L, conclude P | sin²(x + 2π) + cos(x + 2π) = f(x) |
| `tf4Q1c` | 1 | `fn_sketch` (no top) | period P, parity P, conclusion P | reduction to [0, π] |
| `tf4Q2a` | 2.a | `fn_derivative` (u = sin x) | rule P, inner L, derive L | u′ = cos x; f′(x) = sin x (2 cos x − 1); slips 2 sin x cos x + sin x, 2 cos x − sin x |
| `tf4Q2b` | 2.b | `fn_variation` at π/3 | sign P, top L, ends P, table P | f(π/3) = 5/4; f(0) = 1, f(π) = −1 |
| `tf4Q3a` | 3.a | `fn_rewrite` | idea P, rewrite L, conclude P | sin² x + cos x − 1 = cos x (1 − cos x) |
| `tf4Q3b1` | 3.b | `trig_solve` `cos(x)=0\|cos(x)=1`, `inR: false` | reduce P, interval L, conclude P | S = {0 ; π/2} |
| `tf4Q3b2` | 3.b | `fn_relation` f(x) − 1 > 0 on ]0, π/2[ | rewrite L, compare L, conclude P (the whole sign on [0, π]) | cos x (1 − cos x) > 0 on ]0, π/2[ |
| `tf4Q4a` | 4 | `fn_limit_lines` body (f(x) − f(0))/(x − 0) at 0 | rewrite P, limit L, interpret P | f′(0) = 0 |
| `tf4Q4b` | 4 | `fn_limit_lines` body at π/2 | rewrite P, limit L, interpret P (tangent of slope −1) | f′(π/2) = −1 |
| `tf4Q5a` | 5.a | `curve_read` count by cases on [0, π] | read1 … read5 L (counts) | m < −1: 0; −1 ≤ m < 1: 1; m = 1: 2; 1 < m < 5/4: 2; m = 5/4: 1 (m > 5/4: 0 in the recipe) |
| `tf4Q5b` | 5.b | `fn_sketch` + FunctionPlot extra | points P, symmetry P, translations P | (0;1), (π/3;5/4), (π/2;1), (π;−1) |
| `tf4Q6a` | 6.a | `fn_rewrite` on ]0, π[ | idea P, rewrite L, conclude P | (f(x) − 1)/sin x = cos x sin x/(1 + cos x) |
| `tf4Q6b1` | 6.b | `fn_limit_lines` g at 0⁺ | (no FI pick) limit L … | 0 |
| `tf4Q6b2` | 6.b | `fn_limit_lines` g at π⁻ | … | −∞ |
| `tf4Q6c` | 6.c | `analysis_small` extension at 0 | limit L, extend L, conclude P | G(0) = 0 |

The final card set of each template is the one the engine builds; any change is recorded under «Deviations».

## Deviations

- **5.a is split in two questions** (`tf4Q5a1`, `tf4Q5a2`): a `curve_read` plan holds at most 5 cards, and the discussion has 6 cases. `tf4Q5a1` reads m < −1, m > 5/4 and m = 5/4; `tf4Q5a2` reads −1 ≤ m < 1 (the end point m = −1 is said in its conclusion pick), m = 1 and 1 < m < 5/4. The counts are the engine's, on [0, π].
- **3.b is split** into `tf4Q3b1` (solve f(x) = 1 on [0, π]: cos x(1 − cos x) = 0) and `tf4Q3b2` (sign of f(x) − 1 on [0, π], from the 3.a form).
- **6.b is split** into `tf4Q6b1` (limit at 0⁺, from the 6.a form) and `tf4Q6b2` (limit at π⁻). `tf4Q6b2` uses the 3.a form cos x(1 − cos x)/sin x, not the 6.a form, because the 6.a form gives 0/0 at π.
- **The variation table is not drawn as a table**: the board line is `f(0) = 1 ↗ f(π/3) = 5/4 ↘ f(π) = −1` (`fn_variation`).
- **No similar question** for `tf4Q5a1`, `tf4Q5a2` and `tf4Q5b` (curve reading and sketch on this curve only).
- Similar-question function names `k` were renamed `u`/`v` (fn_limit_lines and fn_relation accept f, g, h, u, v, φ, ψ only).
- **No «Bientôt» question.** Every question is on the board.
- **Board gaps from stage 3, settled at stage 4** (pinned in the play test, «lines a student writes naturally»):
  - tf4Q2a: fixed on the exercise side. The expanded form `2sin(x)cos(x)-sin(x)` was a goal, so writing it alone was read as copying the statement. It is no longer a goal: alone it is a right step on the way, and `… = sin(x)(2cos(x)-1)` finishes the step.
  - tf4Q4a / tf4Q4b: fixed on the exercise side. The graph's body is now the printed limit (`(f(x)-1)/x`, `(f(x)-1)/(x-π/2)`), so the rate written with `f(0)` / `f(π/2)` earns credit. The printed limit copied with its value alone shows no work (D99): no credit, no mistake. A line holding «f′(0)» is not read (no reader for f′(a) in a limit line).
  - tf4Q3b2: **not fixed** (shared code). `f(x)-1=cos(x)(1-cos(x))` is unreadable because `src/method/templatesRelation.ts` (buildRelation, the `relation_rewrite` node) passes `names` to the line reader only when the step's letter is not x (`...(names && lo.variable !== undefined && { names })`). The expanded forms are credited. Pinned as a known limit.
- **Similar questions of 4 are at 0** (4.a: cos² x + sin x and sin x cos x; 4.b: 3 sin x + 1 and sin² x − 2 sin x): a rate at π or π/2 has no rewriting that the board's limit rules accept without 0/0, so a similar question there could never be finished. At 0, sin x/x and the like are known limits.
- The twist of 1 (k(x) = sin x cos x, odd) accepts `−sin x cos x` as its goal form (goal added).

## Tutor notes

Draft notes in English for the tutor; one per question. Pictures name the component that draws them.

- **tf4Q1a (parity)**: domain ℝ symmetric, then f(−x): (−sin x)² = sin² x and cos(−x) = cos x. Watch the slip −sin² x (the square sign). Picture: FunctionPlot of f with its mirror axis.
- **tf4Q1b (period)**: sin and cos are 2π-periodic, so f(x + 2π) = f(x). Students may propose π (true for sin², not for cos). Picture: TrigCircle, one full turn.
- **tf4Q1c (reduce the study)**: even + 2π-periodic → study on [0, π], then axis symmetry and translation by 2π i. Picks: symmetry axis (not centre O), translation 2π i (not π i).
- **tf4Q2a (derivative)**: (sin² x)′ = 2 sin x cos x (chain rule), (cos x)′ = −sin x; factor sin x(2 cos x − 1). Slips: forgotten inner derivative, wrong sign of (cos x)′.
- **tf4Q2b (variations)**: sign of sin x (≥ 0 on [0, π]) times sign of 2 cos x − 1 (zero at π/3); maximum f(π/3) = 3/4 + 1/2 = 5/4. Slip: sin²(π/3) = 1/4. Picture: TrigCircle at π/3 + FunctionPlot.
- **tf4Q3a (rewrite)**: sin² x = 1 − cos² x, so f(x) − 1 = cos x − cos² x = cos x(1 − cos x). Slip: 1 + cos² x (Pythagoras sign).
- **tf4Q3b1 (solve f(x) = 1)**: cos x = 0 or cos x = 1 on [0, π] → 0 and π/2. Watch solutions outside the interval. Picture: TrigCircle with the two values.
- **tf4Q3b2 (sign)**: 1 − cos x ≥ 0 always, so f(x) − 1 has the sign of cos x: positive on ]0, π/2[, negative on ]π/2, π]. Above / below the line y = 1. Picture: FunctionPlot with the line y = 1.
- **tf4Q4a (derivable at 0)**: rate (f(x) − f(0))/x → f′(0) = 0: horizontal tangent at (0 ; 1). Slip: the value f(0) = 1 given as the limit.
- **tf4Q4b (derivable at π/2)**: rate → f′(π/2) = −1; tangent of slope −1. Picture: FunctionPlot with the tangent.
- **tf4Q5a1 / tf4Q5a2 (discussion with the curve)**: number of solutions of f(x) = m on [0, π] = number of intersection points of the arc with the horizontal line y = m. Cases: m < −1 or m > 5/4: none; m = 5/4: one (π/3); −1 ≤ m < 1: one; m = 1: two (0 and π/2); 1 < m < 5/4: two. Picture: FunctionPlot with a moving horizontal line.
- **tf4Q5b (sketch)**: arc on [0, π] from the table and the tangents, then the axis symmetry and the 2π translation. Picture: FunctionPlot on [−π, 3π].
- **tf4Q6a (rewrite g)**: multiply by (1 + cos x)/(1 + cos x) on ]0, π[ (1 + cos x ≠ 0 there): g(x) = cos x sin x/(1 + cos x). Slip: cancelling cos x across the fraction.
- **tf4Q6b1 (limit at 0⁺)**: with the 6.a form, numerator → 0, denominator → 2: limit 0, no 0/0.
- **tf4Q6b2 (limit at π⁻)**: with the 3.a form, numerator → −2, sin x → 0⁺: limit −∞, so x = π is a vertical asymptote. Slip: +∞ (sign of the numerator).
- **tf4Q6c (extension)**: the limit at 0 is finite (0), so g extends by continuity with G(0) = 0. Slip: G(0) = f(0) = 1.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
