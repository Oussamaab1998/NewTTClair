# 3s-fonctions-trigo-ex3

- Index id: `3sab-trf-3` («Périodes, parité et étude de 3 sin 2x»), batch D5.
- Chapters: `3s-m.fonctions-trigonometriques`, `3s-se.fonctions-trigonometriques`, `3s-st.fonctions-circulaires` (shared: no `section` line).
- Subject: analysis
- Source: our own exercise, `docs/exercises/3se/T1_CH08_FONCTIONS_TRIGONOMETRIQUES.md#exercice-3` (check script `docs/exercises/3se/check_t1_ch08.py`).
- Model in the app: `3s-se-fonctions-trigo-ex1` (fn_derivative, fn_variation, fn_tangent, fn_sketch on a trig function), `3s-gp-tr-6` (trig_exact with `more`), `3s-generalites-ex4` (fn_parity).
- Generator: shared notes folder, `tf3/` (`./run.sh <stage>`): q.py (8 questions), mis.py (16 errors), help_a.py / help_b.py / help_c.py (27 ladders), gen_ex.py, gen_trips.py, gen_help.py.
- Question prefix: `tf3`.

## Stage 0: the plan

Parallel batch: nothing new, defaults used (no new template, component, engine function or schema field).

The exercise, as printed:

1. Donner la période de chacune des fonctions suivantes, définies sur ℝ : f₁(x) = sin 3x ; f₂(x) = cos(−2x + π/3) ; f₃(x) = cos(πx/2).
2. Soit g la fonction définie sur ℝ par g(x) = 3 sin 2x, et Γ sa courbe dans un repère orthonormé.
   a) Montrer que g est impaire et périodique de période π.
   b) Expliquer pourquoi il suffit d'étudier g sur [0, π/2] pour tracer Γ.
   c) Calculer g'(x), puis dresser le tableau de variation de g sur [0, π/2].
   d) Donner une équation de la tangente à Γ au point O.
   e) Tracer Γ sur [−π, π].

Paper parts: «Question 1» (intro: the three functions as math), «Question 2» (intro: g(x) = 3 sin 2x, pinned). No `statement`.

| Board question | Label | Template | Cards (L = line, P = pick) | Values (engine, at graph build) |
|---|---|---|---|---|
| `tf3Q1` | 1 | `trig_exact` + `more` (2) | idea P, compute L, compute2 L, compute3 L, conclude P | 2π/\|3\| = 2π/3; 2π/\|−2\| = π; 2π/(π/2) = 4; slips 6π, −π, 4π |
| `tf3Q2a1` | 2.a | `fn_parity` odd | domain P, rewrite L, conclude P | g(−x) = −3 sin 2x |
| `tf3Q2a2` | 2.a | `fn_rewrite` | idea P, rewrite L, conclude P | 3 sin(2(x + π)) = 3 sin 2x; slip 3 sin(2x + π) |
| `tf3Q2b` | 2.b | `fn_sketch` (no top: all picks) | period P, parity P, conclusion P | — (reasoning only) |
| `tf3Q2c1` | 2.c | `fn_derivative` | rule P, inner L, derive L | g′(x) = 6 cos 2x; slips 3 cos 2x, −6 cos 2x |
| `tf3Q2c2` | 2.c | `fn_variation` at π/4 | sign P, top L, ends P, table P | g(π/4) = 3; slip 3√2/2 |
| `tf3Q2d` | 2.d | `fn_tangent` at 0 | slope L, value L, line L | g′(0) = 6, g(0) = 0, y = 6x; slip y = 3x |
| `tf3Q2e` | 2.e | `fn_sketch` (all picks) + FunctionPlot extra | points P, symmetry P, translations P | (0;0), (π/4;3), (π/2;0); min −3 at −π/4 |

All the values match the source's corrigé (and its check script's figures); the templates check them when the graph is built.

Deviations:
- The paper's 2.a and 2.c are each split into two board questions with the same label (parity / period; derivative / table), as `3s-etude-ex2` does.
- 2.b (pure reasoning) uses `fn_sketch` with three picks (its cards symmetry, asymptote, top), since no template is pick-only; its similar questions add the `top` line.
- `tf3Q2e`'s drawing is on paper (rule 17 of B1_CAPABILITIES); the board checks the facts by picks and shows the curve (FunctionPlot) after the last card.
- No TrigCircle and no `trig_solve`/`line.angle`: the exercise has no equation or angle measure; pack F's piece used is `trig_exact` with `more`.

## Decisions

- Prefix `tf3`, app id `3s-fonctions-trigo-ex3` (chosen free; `3sab-trf-2` is another builder's).
- Help examples use our own functions (7 sin 4x, 5 sin 10x, 4 sin 7x, sin 10x, 2 sin 6x, 5 sin 7x, cos 7x, sin(−9x + 1), cos(πx/5)), off the exercise's and its similar questions' values.

## Tutor notes

(English, for the AI teacher; to go in `TUTOR_NOTES['3s-fonctions-trigo-ex3']` at stage 4, `hybridOnly: true`.)

- `tf3Q1`: The period of x ↦ sin(ax + b) or cos(ax + b) is 2π/|a|; b never matters. Traps: multiplying (6π), keeping the sign of a (−π), reading a = 1/2 in cos(πx/2) and forgetting π (4π; the right answer 4 has no π). Picture: FunctionPlot of sin x next to sin 7x (same arc, seven times shorter), or cos(πx/5) whose arc ends at x = 10.
- `tf3Q2a1`: Oddness: ℝ is symmetric, then g(−x) = 3 sin(−2x) = −3 sin 2x = −g(x) because sin(−u) = −sin u. Trap: calling it even, or letting the minus vanish as with cos. Picture: FunctionPlot of an odd model (h(x) = 5 sin 7x) — a half-turn around O gives the same curve.
- `tf3Q2a2`: Period π: g(x + π) = 3 sin(2x + 2π) = 3 sin 2x; the 2 multiplies π too (slip 3 sin(2x + π)). A check at two points proves nothing. Picture: FunctionPlot of p(x) = 2 sin 6x showing the arc repeating every π/3; check with 2π/|a|.
- `tf3Q2b`: Period π → an interval of length π centred at 0, [−π/2, π/2]; oddness → half of it, [0, π/2]; complete Γ by the symmetry of centre O, then translations kπ i. Traps: axis (Oy) instead of centre O (that is for even), [0, π] or [0, π/4]. Picture: FunctionPlot of k(x) = sin 10x on a few periods, pointing at the arc on [0, π/10].
- `tf3Q2c1`: (sin u)′ = u′ cos u with u = 2x, u′ = 2: g′(x) = 3 × 2 cos 2x = 6 cos 2x. Traps: forgetting the inner 2 (3 cos 2x), a minus taken from the cosine rule (−6 cos 2x). Picture: FunctionPlot of sin with its slope read as cos; the line y = 4x for the inner derivative.
- `tf3Q2c2`: For x ∈ [0, π/2], 2x ∈ [0, π]: cos 2x > 0 then < 0, zero at π/4. g(0) = 0, g(π/4) = 3 sin(π/2) = 3, g(π/2) = 3 sin π = 0; g increases then decreases. Trap: g(π/4) = 3 sin(π/4) (angle not doubled). Picture: FunctionPlot of cos on [0, π] (colorBySign) for the sign; FunctionPlot of q(x) = 5 sin 10x on [0, π/10] with its top point S.
- `tf3Q2d`: Tangent at O: slope g′(0) = 6 cos 0 = 6, value g(0) = 0, so y = 6(x − 0) + 0 = 6x. Trap: slope 3 (the coefficient of sin, not the derivative). Picture: FunctionPlot of k(x) = 4 sin 7x with the point O marked, its tangent y = 28x.
- `tf3Q2e`: Plot on [0, π/2] the points (0;0), (π/4;3), (π/2;0) with the tangent y = 6x; the symmetry of centre O gives [−π/2, 0] with the minimum −3 at −π/4; translations of ±π i give [−π, −π/2] and [π/2, π]. Traps: translating by 2π, axis symmetry. Picture: the step's own FunctionPlot of 3 sin 2x on [−π, π] (extra after the last card) or the model q(x) = 5 sin 10x.

## Open questions

- None for the owner. Unsure words for the teacher: «الطلعة والهبطة» (montée/descente, in a 2.c help picture sentence), «يزحّق» (décale), «نسخة» (copie), «تتمسّو» (se touchent).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
