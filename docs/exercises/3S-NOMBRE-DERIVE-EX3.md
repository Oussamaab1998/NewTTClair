# 3s-nombre-derive-ex3

- Index id: `3s-aa-nd-3`; question prefix `nd3`; D128 batch D2 (round 2).
- Chapters: `3s-se.nombre-derive` (first), `3s-m.nombre-derive`, `3s-si.derivabilite`: a shared exercise, no `section`.
- Subject: analysis
- Source: `docs/exercises/3se/T1_CH05_NOMBRE_DERIVE.md#exercice-3` (our own statement, «de base», lecture graphique).
- Models in the app: `3s-asymptotes-ex3` (`curve_read` on an annex curve drawn by GridPlacer), `3s-nombre-derive-ex4` (`fn_tangent`), `3s-se-fonctions-trigo-ex1` tr1a5b (a limit read as a rate: the rewrite is a pick, the limit a line).
- Generator (outside the repo): the shared notes folder, `nd3/` (`run.sh <stage>` = gen_ex.py, gen_trips.py, gen_help.py, then the check).
- Stage: 3 passed (`--fast`, 2026-12-10); waits for registration.

## Stage 0: the plan

### The exercise, as printed

La courbe 𝒞 ci-dessous est celle d'une fonction f définie et continue sur [−3, 3]. On a placé les points A(−1, −2), B(0, −1), C(2, −1), D(1, −3/2) et E(3, 0). En A et en D, la tangente à 𝒞 est horizontale. En B, 𝒞 a deux demi-tangentes tracées, Δ₁ (à gauche) et Δ₂ (à droite). La tangente T à 𝒞 en C passe par E.

1. Par lecture graphique, donner f(−1), f(0), f(2), puis f′(−1), f′(1) et f′(2).
2. a) Donner f′_g(0) et f′_d(0). b) f est-elle dérivable en 0 ? Comment appelle-t-on le point B ?
3. Donner une équation de la tangente T en C, puis des deux demi-tangentes en B.
4. En déduire : a) lim(h→0) (f(2 + h) + 1)/h ; b) lim(x→−1) (f(x) + 2)/(x + 1) ; c) lim(x→0⁺) (f(x) + 1)/x.

The annex curve (hidden from the student, used by the engine): f(x) = x² + 2x − 1 on [−3, 0], f(x) = (x² − 2x − 2)/2 on [0, 3]. Drawn as one expression `x^2+2x-1-(x+6)(x+abs(x))/4` (equal to both pieces; no division, so no gap at 0).

### App questions (8; the board has at most 3 reads per question and no picks-only question)

| app id | paper | template | cards (lines ✎ / picks ☐) | engine values |
|---|---|---|---|---|
| nd31a | 1 (values) | `curve_read` | ☐ look, ✎ read1 f(−1), ✎ read2 f(0), ✎ read3 f(2), ☐ conclude | −2, −1, −1 |
| nd31b | 1 (slopes) | `curve_read` `of: "f'"` | ☐ look, ✎ f′(−1), ✎ f′(1), ✎ f′(2), ☐ conclude | 0, 0, 1 |
| nd32 | 2.a + 2.b | `curve_read` `of: "f'"`, `side` | ☐ look, ✎ f′_g(0), ✎ f′_d(0), ☐ conclude (not derivable, point anguleux) | 2, −1 |
| nd33a | 3 (T) | `fn_tangent` `hidden: true` (right piece at 2) | ✎ slope, ✎ value, ✎ line, ☐ conclude | 1, −1, y = x − 3 |
| nd33b | 3 (half-tangents) | `analysis_small` `half_tangents` (left/right pieces, angular) | ✎ slope_left, ✎ line_left, ✎ slope_right, ✎ line_right, ☐ conclude | 2, 2x − 1, −1, −x − 1 |
| nd34a | 4.a | `fn_limit_lines` `variable: "h"`, `hidden` | ☐ rewrite (the rate), ✎ limit, ☐ interpret | 1 |
| nd34b | 4.b | `fn_limit_lines` `hidden`, body (f(x)+2)/(x+1) | ☐ rewrite, ✎ limit, ☐ interpret | 0 |
| nd34c | 4.c | `fn_limit_lines` `hidden`, side right | ☐ rewrite, ✎ limit, ☐ interpret | −1 |

Every value above is the engine's (probe of each graph in `nd3/cases.json`, `c2.json`, `c3.json`): `curve_read` reads the hidden pieces; `oneSidedSlope` gives 2 and −1 at 0 and `analysis_small` confirms the point is angular; `fn_tangent` checks f′(2) = 1, f(2) = −1, y = x − 3; `limitOf` confirms 1, 0 and −1. The corrigé's values agree.

Lines the board credits (probed): a read is the bare number («−2»); the tangent line `(x-2)-1=x-3`; a half-tangent `2(x-0)+(-1)=2x-1`; a limit line written on the rate, `lim(x→-1)(f(x)-f(-1))/(x-(-1))=0`, `lim(x→0⁺)(f(x)-f(0))/x=-1`, `lim(h→0)(f(2+h)-f(2))/h=1`. The limit written on the paper's own fraction (`lim(x→-1)(f(x)+2)/(x+1)=0`) is «unexplained»: so the rewrite pick comes first and the skeleton prints f(a) = …, then the rate.

Uses: nd33a uses nd31a (f(2)) and nd31b (f′(2)); nd33b uses nd32; nd34a/b/c use nd31a, nd31b, nd32.

Pictures: the paper's annex is the exercise `figure` (GridPlacer, read-only, like 3s-asymptotes-ex3): the curve, T, Δ₁, Δ₂, the points A, B, D, E and C (C given as «placé», GridPlacer needs one object). GridPlacer takes at most 4 lines: the two horizontal tangents at A and D are said in the statement, not drawn. Each similar question has its own figure.

Similar curves (our own): g(x) = f(x − 1) + 1 (`x^2-1` on [−2, 1], `(x^2-4x+3)/2` on [1, 4]) for the same-structure questions; u (`-x^2-2x+1` on [−3, 0], `(x^2-2x+2)/2` on [0, 3]: both half-tangent slopes negative) for the twists.

«J'écris seul»: no `curve_draw` step, so the solo sheet is the usual lines + picks.

Nothing new for the app.

### Owner's answer

2026-12-10: parallel batch: nothing new, defaults used.

## Decisions

- 2026-12-10: question 1 split in two (values, slopes): `curve_read` takes at most 3 reads per question.
- 2.a and 2.b are one app question: the two reads, then the conclusion pick (f′_g(0) ≠ f′_d(0), not derivable, point anguleux).
- 3 split in two app questions: T (`fn_tangent` hidden) and the half-tangents (`analysis_small`).
- 4: the rewriting into the rate is a pick (as tr1a5b); his line is the limit of the rate, = f′(a) read in 1 or 2.
- Help models of our own: k(x) = x²/2 − 2x + 3 (k(0) = 3, k(2) = 1 with a horizontal tangent, k(4) = 3, tangent at 4 through S(5 ; 5), k′(4) = 2), drawn by GridPlacer; w(x) = x + 1 then 7 − 2x (angular at M(2 ; 3), slopes 1 and −2), drawn by GridPlacer with its two half-tangents; n(x) = x² − 1 (n(3) = 8, n′(3) = 6), drawn by TangentSlope and FunctionPlot.
- Slips: `valueSlips` −1 / −2 (f(a) for the limit, `mut.nd3_rate_is_value`) and 2 on 4.c (the left number, `mut.nd3_wrong_side`); T's `knownWrong` x + 1 (`mut.tangent_sign`, library) and −x + 1 (`mut.nd3_value_slope_swapped`); the half-tangents swap sides (`mut.nd3_sides_swapped`).

## Open questions

- None for the owner.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Tutor notes

English, for the AI teacher (`hybridOnly`). The curve's formula is hidden from the student: never print it; every value is read on the annex (GridPlacer figure of the exercise).

- **nd31a** (f(−1), f(0), f(2)): f(a) is the height of the curve's point of abscissa a: A, B, C. Picture: the annex, or a model curve with its points labelled, drawn by `GridPlacer` (read-only, one point given as placed). Known mistakes: abscissa for ordinate; f(0) = 0 because «the curve passes through O» (it cuts the y-axis at B); a tangent's slope taken for the value.
- **nd31b** (f′(−1), f′(1), f′(2)): f′(a) is the slope of the tangent: horizontal at A and D (0), T rises one per step from C to E (1). Picture: `GridPlacer` with a model tangent and two points on it (rise over run). Mistakes: the ordinate read for f′(a); run over rise; E's abscissa 3 taken as the slope.
- **nd32** (f′_g(0), f′_d(0), derivable? name of B): read Δ₁ (2) and Δ₂ (−1); they differ, so f is not derivable at 0 and B is a point anguleux. Picture: `GridPlacer` with a model angular curve (w: slopes 1 and −2 at M(2 ; 3)) and its two half-tangents. Mistakes: sides swapped; «continuous, so derivable»; «point d'inflexion»; the average of the two slopes.
- **nd33a** (T at C): y = f′(2)(x − 2) + f(2) with the read values 1 and −1, so y = x − 3; check with E(3 ; 0). Picture: `GridPlacer` with a model tangent through two grid points; `TangentSlope` for the idea of a tangent. Mistakes: x + 2 for x − a (`tangent_sign`); f(a) and f′(a) swapped.
- **nd33b** (half-tangents at B): the same formula with each side's number: y = 2x − 1 (x ≤ 0), y = −x − 1 (x ≥ 0). Picture: the w model in `GridPlacer` (Δ₁, Δ₂ drawn). Mistakes: sides swapped; whole lines with no side.
- **nd34a** (lim(h→0) (f(2 + h) + 1)/h): f(2) = −1, so it is the rate (f(2 + h) − f(2))/h, whose limit is f′(2) = 1. Picture: `TangentSlope` (a secant turning into the tangent) on a model n(x) = x² − 1 at 3. Mistakes: the limit taken as f(2); 0/0 read as «no limit»; plugging h = 0.
- **nd34b** (lim(x→−1) (f(x) + 2)/(x + 1)): x + 1 = x − (−1) and f(−1) = −2: the rate at −1, limit f′(−1) = 0 (horizontal tangent at A). Picture: `TangentSlope` on the model; `FunctionPlot` with a point marker for «f(a) is the height, f′(a) the slope». Mistakes: reading a = 1; the limit taken as f(−1) = −2; «denominator → 0 so infinite».
- **nd34c** (lim(x→0⁺) (f(x) + 1)/x): the rate at 0 from the right, limit f′_d(0) = −1 (Δ₂). Picture: the w model in `GridPlacer` (right half-tangent). Mistakes: taking f′_g(0) = 2; «f is not derivable at 0, so no limit».
