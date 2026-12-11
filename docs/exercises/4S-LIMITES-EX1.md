# 4s-limites-ex1

- Chapter: `4s-se.continuite-et-limites` (Continuité et limites, year 4s)
- Also for: `4s-m.continuite-et-limites`, `4s-st.continuite-et-limites`, `4s-si.limites-de-fonctions`, `4s-si.continuite` (D128 sharing: no `"section"` in the JSON)
- Subject: analysis
- Source: our own exercise, `4s-aa-lim-1` in `docs/exercises/4s/4s-analyse-a/LIMITES_CONTINUITE.md` (Exercice 1, basic), checked by `check_limites_continuite.py`. Batch D2 round 2 (`docs/content/D_BATCH2.md`).
- Models in the app: `3s-asymptotes-ex3` (the same reading of an annex curve with `curve_read`), `3s-nombre-derive-ex3` (`fn_limit_lines` on a hidden f), `4s-ln-ex2` (words).
- Question-id prefix: `lc1` (`lc11ai` … `lc15b`). The other builder of this source file writes `4s-limites-ex2` with `lc2`.
- Stage: 3 (stages 1 to 3 pass with `--fast`); waits to be registered.

## Stage 0: the plan

### The exercise, as printed

Dans l'annexe, on a tracé la courbe 𝒞_f d'une fonction f définie et continue sur ℝ ∖ {1}, ainsi que les droites D : x = 1 et Δ : y = x − 1. 𝒞_f passe par A(0 ; −2), B(2 ; 2) et E(3 ; 5/2) ; les tangentes en A et B sont horizontales ; D et Δ sont asymptotes à 𝒞_f.

1) a) Déterminer lim f en −∞, en +∞, en 1⁻ et en 1⁺. b) Déterminer lim f(x)/x et lim [f(x) − (x − 1)] en +∞. c) Dresser le tableau de variation de f.
2) Déterminer f(]1, +∞[), f([2, 3]) et f(]−∞, 1[).
3) Discuter suivant m le nombre de solutions de f(x) = m.
4) a) Justifier que f(x) = 1 n'a pas de solution ; en déduire D_{f∘f}. b) Calculer lim f(1/x) en +∞, lim f(1 + x²) en 0 et lim f(f(x)) en 1⁺.
5) h = 1/f. a) Justifier que h est définie et continue sur ℝ ∖ {1}. b) Montrer que h est prolongeable par continuité en 1 et préciser ce prolongement.

The annex is drawn read-only as the exercise `figure` (a `GridPlacer` spec, as in `3s-asymptotes-ex3`): the curve, D, Δ, A, B and E (E as the «placed» object GridPlacer needs). The hidden formula (author's note) is f(x) = x − 1 + 1/(x − 1); it only checks his lines and is never printed or offered as chips.

### The questions: one app question per board step (≤ 3 reads per question)

| id | label | what | template | uses |
|---|---|---|---|---|
| lc11ai | 1.a.i | lim at −∞ and +∞ | `curve_read` 2 limit reads | — |
| lc11aii | 1.a.ii | lim at 1⁻ and 1⁺ | `curve_read` 2 limit reads | — |
| lc11b | 1.b | lim [f(x) − (x − 1)] and lim f(x)/x at +∞ | `curve_read` 2 limit reads with `body`, fact asymptote Δ | — |
| lc11c | 1.c | table: f(0), f(2), then the table as a pick | `curve_read` 2 value reads + fact `variations` | 1.a |
| lc12a | 2.a | f(]1, +∞[) and f(]−∞, 1[) | `curve_read` 2 `image` reads (one finite end each) | 1.c |
| lc12b | 2.b | f([2, 3]) | `curve_read` 1 `image` read (both ends) | 1.c |
| lc13a | 3.i | m < −2, m = −2, −2 < m < 2 | `curve_read` count cases (3 reads) | 1.c |
| lc13b | 3.ii | m = 2, m > 2 | `curve_read` count cases (2 reads) | 1.c |
| lc14a | 4.a | f(x) = 1: 0 solutions, then D_{f∘f} = ℝ ∖ {1} as the closing pick | `curve_read` count m = 1 | 3 |
| lc14bi | 4.b.i | lim f(1/x) at +∞ = −2 | `fn_limit_lines` hidden, body `f(1/x)` | 1.c |
| lc14bii | 4.b.ii | lim f(1 + x²) at 0 = +∞ | `fn_limit_lines` hidden, body `f(1+x^2)` | 1.a.ii |
| lc14biii | 4.b.iii | lim f(f(x)) at 1⁺ = +∞ | `fn_limit_lines` hidden, body `f(f(x))` | 1.a |
| lc15a | 5.a | f(x) = 0: 0 solutions, so h defined and continuous (closing pick) | `curve_read` count m = 0 | 3 |
| lc15b | 5.b | lim h at 1⁻ and 1⁺ = 0, H(1) = 0 | `analysis_small` `ask: "extension"`, `sides: "each"`, hidden | 1.a.ii |

Gap-map rows (`docs/content/b1/4s-analyse-a.json`, `4s-aa-lim-1`): all 9 `ok`, none `extend`. No «Bientôt».

### The numbers (engine; probed with `src/method` templates, all credited)

- Limits: −∞ at −∞, +∞ at +∞, −∞ at 1⁻, +∞ at 1⁺; f(x) − (x − 1) → 0, f(x)/x → 1 at +∞ (`limitOf`).
- Values: f(0) = −2, f(2) = 2 (`curve_read` value reads); variations up on ]−∞, 0], down on [0, 1[ and ]1, 2], up on [2, +∞[ (fact checked).
- Images (`rangeOn`): f(]1, +∞[) = [2, +∞[, f([2, 3]) = [2, 5/2], f(]−∞, 1[) = ]−∞, −2].
- Counts (`countForCase`): m < −2: 2; m = −2: 1; −2 < m < 2: 0; m = 2: 1; m > 2: 2; f(x) = 1: 0; f(x) = 0: 0.
- Composites (`fn_limit_lines`, `limitOf` on the substituted body): f(1/x) → −2 at +∞; f(1 + x²) → +∞ at 0; f(f(x)) → +∞ at 1⁺.
- Extension: h = 1/f written `(x-1)^2/((x-1)^3+x-1)` (undefined at 1, equal to 1/f elsewhere); lim at 1⁻ and 1⁺ = 0, H(1) = 0.
- The corrigé agrees with the engine everywhere.

### Steps, facts, pictures (D113)

- Reading questions (1 to 3, 4.a, 5.a): plan look → read(s) → conclude (pick with its `copy`). The fact that decides: where x goes on the drawing (a bout, near D), then where the curve goes. Picture: the annex itself is on screen; help pictures are `FunctionPlot` models (other letters, other numbers) with `vline`/`hline`.
- 1.c: the table is a closing pick (cards drawn as math lines of arrows and values); the two reads are its key values.
- 2: image of an interval = the lowest and highest y reached on it (monotone piece: the ends). Picture: a model curve with the interval's piece.
- 3: a horizontal line y = m moved up; counts per case. Picture: `FunctionPlot` of a model with an `hline`.
- 4.a / 5.a: «1 (or 0) is between −2 and 2, the gap where no line meets the curve», so no solution; closing pick: D_{f∘f} = ℝ ∖ {1} / h defined and continuous on ℝ ∖ {1}.
- 4.b: rewrite card is a pick (the inner limit: 1/x → 0, 1 + x² → 1⁺, f(x) → +∞), then the lim line, then the interpret pick (the outer limit read on the curve). One hard thing per step: the inner limit first, then the line.
- 5.b: the two one-sided limits of h (f → ±∞ so 1/f → 0), then H(1) = 0, then the conclusion pick.

### « J'écris seul »

No `curve_draw` step: the solo sheet shows the keypad as for every line step.

### New for the app

Nothing new. Every template (`curve_read`, `fn_limit_lines` hidden, `analysis_small` extension), component and slip exists; new slips go in our own misconceptions file.

### Owner's answer

parallel batch: nothing new, defaults used.

## Tutor notes (stage 4, for `TUTOR_NOTES['4s-limites-ex1']`, hybridOnly)

All pictures are in the help file (`src/content/help/4s-limites-ex1.json`, kinds `idea.picture` and `example.picture`), drawn by `FunctionPlot` (one `GridPlacer` for the oblique asymptote). The exercise's own steps carry the hidden curve of f through pack C (`curve_read` with `hidden: true`, `fn_limit_lines`, `analysis_small`). Every plot uses a help model, never f: p(x) = −3x, v(x) = −3/(x − 5), m(x) = 3x − 5 + 4/x, r(x) = x + 25/x (max −10 at −5, min 10 at 5), s(x) = x² − 6x + 14 or x² + 5, q(x) = 1/x, k(x) = 1/v(x).

- **lc11ai (1.a.i, limits at ±∞).** Read the two ends of the curve: f(x) → −∞ at −∞ and +∞ at +∞ (it follows the oblique asymptote). Picture: `FunctionPlot` of p(x) = −3x (it rises on the left and falls on the right). Watch for a value read in place of a limit and for the two sides swapped.
- **lc11aii (1.a.ii, limits at 1).** Each side of the vertical line: 1⁻ → −∞, 1⁺ → +∞; the line x = 1 is an asymptote verticale. Picture: `FunctionPlot` of v(x) = −3/(x − 5) with its vertical line. Watch for «f(1)» read, one side only, and a wrong sign of ∞ (known slip `mut.inf_sign`).
- **lc11b (1.b, oblique asymptote Δ: y = x − 1).** Two limits at +∞: f(x) − (x − 1) → 0 (the vertical gap shrinks) and f(x)/x → 1 (the coefficient directeur). Pictures: `GridPlacer` of m(x) with its line y = 3x − 5; `FunctionPlot` of the gap 4/x going down to 0. Watch for f(x)/x → b (−1) and for «the gap tends to ∞ like f».
- **lc11c (1.c, tableau de variation).** Cut at the maximum A, the valeur interdite 1 (double bar) and the minimum B; read f(0) = −2 and f(2) = 2; ends from 1.a. Picture: `FunctionPlot` of r(x) with its two turning points and the vertical line. Watch for the forgotten valeur interdite and arrows in the wrong direction.
- **lc12a (2.a, images of the two branches).** f(]1, +∞[) = [2, +∞[ (minimum reached, closed bracket) and f(]−∞, 1[) = ]−∞, −2]. Pictures: `FunctionPlot` of s(x) for «look at the y, not the x», then r(x) on each branch. Watch for f(I) = I, images taken at the ends only, and an open bracket at a reached value.
- **lc12b (2.b, f([2, 3])).** f is continuous and increasing on [2, 3], so the image is [f(2), f(3)] = [2, 5/2]. Picture: `FunctionPlot` of r(x) on the right branch, rising from its minimum. Watch for the x-value 3 written in place of f(3).
- **lc13a (3.i, f(x) = m for m < 2).** A horizontal line y = m moved up the curve: m < −2 two solutions, m = −2 one, −2 < m < 2 none. Pictures: `FunctionPlot` of r(x) with a horizontal line below, at and between the turning points. Watch for a branch not counted.
- **lc13b (3.ii, m = 2 and m > 2).** One solution at the minimum, two above it (right branch only). Same pictures. Watch for «two at the minimum».
- **lc14a (4.a, f(x) = 1 has no solution; domain of f(f(x))).** 1 lies between −2 and 2, so the line y = 1 misses the curve; the second condition f(x) ≠ 1 removes nothing, so the domain is ℝ ∖ {1}. Picture: `FunctionPlot` of r(x) with the line y = 3 between its branches. Watch for the second condition forgotten.
- **lc14bi (4.b.i, lim f(1/x) at +∞).** 1/x → 0, f is continuous at 0, so the limit is f(0) = −2. Pictures: `FunctionPlot` of 1/x (the inside), then s(x) = x² + 5 (continuous at 0). Watch for 0 written (the inside's limit, known slip `mut.lc1_comp_inner_only`).
- **lc14bii (4.b.ii, lim f(1 + x²) at 0).** 1 + x² → 1⁺ (x² ≥ 0), so the limit is f's limit at 1⁺: +∞. Picture: `FunctionPlot` of v(x) on the right of its vertical line. Watch for the left side used (−∞, known slip `mut.lc1_comp_side`).
- **lc14biii (4.b.iii, lim f(f(x)) at 1⁺).** f(x) → +∞ at 1⁺, then f → +∞ at +∞: +∞. Picture: `FunctionPlot` of q(x) = 1/x (q(q(x)) as the model). Watch for −∞ (sign slip `mut.inf_sign`) and for f's limit at 1 reused as the answer.
- **lc15a (5.a, h = 1/f defined and continuous on ℝ ∖ {1}).** f(x) = 0 has no solution (0 between −2 and 2), so h is a quotient of continuous functions with a non-zero denominator. Picture: `FunctionPlot` of r(x) and the x-axis between its branches. Watch for 1 left in the domain.
- **lc15b (5.b, extension of h at 1).** h → 0 on both sides (1 over ∞), so H(1) = 0 extends h. The extend card takes the bare number. Picture: `FunctionPlot` of k(x) = 1/v(x) with its hole at 5 closed. Watch for «h(1)» computed and for «not prolongeable because f is infinite».

## Decisions

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
