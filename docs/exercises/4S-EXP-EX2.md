# 4s-exp-ex2

- Chapter: `4s-se.fonction-exponentielle` (Fonction exponentielle, year 4s)
- Also for: `4s-m.fonction-exponentielle`, `4s-st.fonction-exponentielle`, `4s-si.fonction-exponentielle` (D128 sharing: no `section` line, no sin/cos/tan)
- Subject: analysis
- Source: our own exercise, `4sab-exp-1` in `docs/exercises/4s/4s-analyse-b/EXPONENTIELLE.md` (Exercice 1), batch D1 round 3 (`docs/content/D_BATCH1.md`).
- Model in the app: `4s-ln-ex2` (pack A pilot, same year, shared by the four sections), `4s-m-exp-ex1` (exp limits, `fn_rewrite`), `3s-limites-ex4` (`fn_equiv` `set: true`, pack B1).
- Question-id prefix: `xp1` (`xp11a`, `xp12d3`).
- Stage: 4 Ready (`npm run check:exercise -- 4s-exp-ex2`, 2026-12-08): registered by the coordinator in the four exponentielle chapters; play test 31/31; TUTOR_NOTES 14. Parallel batch: nothing new, defaults used.

## Stage 0: the plan

### The exercise, as printed

1. Résoudre dans ℝ : a) e^{2x} − 3eˣ + 2 = 0 ; b) eˣ ≤ 3e⁻ˣ.
2. Soit f la fonction définie sur ℝ par f(x) = x − 1 + 2e⁻ˣ, et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
   a) Calculer lim_{x→+∞} f(x), puis montrer que la droite Δ : y = x − 1 est une asymptote à (C) au voisinage de +∞. Préciser la position de (C) par rapport à Δ.
   b) Vérifier que pour tout réel x, f(x) = e⁻ˣ(2 + (x − 1)eˣ). En déduire lim_{x→−∞} f(x).
   c) Calculer lim_{x→−∞} f(x)/x et interpréter graphiquement.
   d) Calculer f′(x) et dresser le tableau de variation de f.
   e) En déduire que pour tout réel x, x − 1 + 2e⁻ˣ ≥ ln 2.
   f) Écrire une équation de la tangente T à (C) au point d'abscisse 0.
   g) Tracer Δ, T et (C) (on donne ln 2 ≈ 0,69).

In the JSON: no `statement`; part 1 (equations) has no function, so its intro is the sentence «Résoudre dans ℝ :» with each equation as a `math` line; part 2's intro pins f as a `math` line (D113 rule 1).

### The questions: one app question per board step (14)

| Paper | Id | Template | Cards | What he writes or picks |
|---|---|---|---|---|
| 1.a | `xp11a` | `fn_equiv` `set: true` | rewrite, solve, conclude | the trick: put X = eˣ, a second-degree equation (pick); ⇔ lines (eˣ − 1)(eˣ − 2) = 0 ⇔ eˣ = 1 ou eˣ = 2 ⇔ x = 0 ou x = ln 2, S = {0 ; ln 2} (set line); conclusion (pick) |
| 1.b | `xp11b` | `fn_equiv` `set: true` | rewrite, solve, conclude | multiply by eˣ > 0, the sense stays (pick); ⇔ lines e^{2x} ≤ 3 ⇔ 2x ≤ ln 3 ⇔ x ≤ ln(3)/2, S = ]−∞ ; ln(3)/2] (set line); conclusion (pick) |
| 2.a | `xp12a1` | `fn_limit_lines` at +∞ | rewrite, limit, interpret | no forme indéterminée: x − 1 → +∞, 2e⁻ˣ → 0 (pick); +∞ (lim line); no horizontal asymptote (pick) |
| 2.a | `xp12a2` | `fn_limit_lines`, body f(x) − (x − 1), `given` | rewrite, limit, interpret | f(x) − (x − 1) = 2e⁻ˣ (line); its limit 0 (lim line); Δ asymptote oblique at +∞ (pick) |
| 2.a | `xp12a3` | `fn_relation` on ℝ, `rewriteGoals` 2e⁻ˣ | rewrite, compare, conclude | f(x) − (x − 1) = 2e⁻ˣ (line); 2e⁻ˣ > 0 (relation line); (C) above Δ on ℝ (pick) |
| 2.b | `xp12b1` | `fn_rewrite`, target e⁻ˣ(2 + (x − 1)eˣ) | idea, rewrite, conclude | develop the printed form (pick: start from the right side); e⁻ˣ·2 + e⁻ˣ(x − 1)eˣ = 2e⁻ˣ + x − 1 (lines); conclusion (pick) |
| 2.b | `xp12b2` | `fn_limit_lines` at −∞, goal e⁻ˣ(2 + xeˣ − eˣ) | rewrite, limit, interpret | the written form (line, the forme indéterminée (−∞) + (+∞) removed); +∞ (lim line); interpret (pick) |
| 2.c | `xp12c` | `fn_limit_lines`, body f(x)/x at −∞ | rewrite, limit, interpret | f(x)/x = 1 − 1/x + 2e⁻ˣ/x (line); −∞ (lim line); branche parabolique de direction (O, j⃗) (pick) |
| 2.d | `xp12d1` | `fn_derivative`, target 1 − 2e⁻ˣ | rule, inner, derive | a sum (pick); (e⁻ˣ)′ = −e⁻ˣ (line); f′(x) = 1 − 2e⁻ˣ (line) |
| 2.d | `xp12d2` | `fn_equiv` | rewrite, solve, conclude | f′(x) > 0 is the question (pick); 1 − 2e⁻ˣ > 0 ⇔ eˣ > 2 ⇔ x > ln 2 (⇔ lines); sign of f′ (pick) |
| 2.d | `xp12d3` | `fn_variation`, `at: "ln(2)"`, `topExact: "ln(2)"` | sign, top, ends, table | sign from 2.d (pick); f(ln 2) = ln 2 − 1 + 2e^{−ln 2} = ln 2 (exact line); ends +∞, +∞ from 2.a, 2.b (pick); the table (pick) |
| 2.e | `xp12e` | `fn_relation` on ℝ, `given` | rewrite, compare, conclude | the minimum of f is ln 2 (pick); x − 1 + 2e⁻ˣ ≥ ln 2 (relation line); conclusion (pick) |
| 2.f | `xp12f` | `fn_tangent` at 0 | slope, parallel, value, line, conclude | f′(0) = −1, f(0) = 1, y = −x + 1 |
| 2.g | `xp12g` | `fn_sketch` | symmetry, asymptote, top | the asymptote Δ and the branche (pick); the minimum (ln 2 ; ln 2) (pick); the curve with T (pick) |

None is «Bientôt»; no «extend» row.

### The numbers (engine, probe of 2026-12-08)

All 14 graphs build (`buildGraphFor`, scratch probe):
- `fn_equiv` set: e^{2x} − 3eˣ + 2 = 0 ⇔ S = {0 ; ln 2}; eˣ ≤ 3e⁻ˣ ⇔ S = ]−∞ ; ln(3)/2].
- `fn_limit_lines`: f → +∞ at +∞; f(x) − (x − 1) → 0 at +∞; f → +∞ at −∞ (the goal e⁻ˣ(2 + (x − 1)eˣ) itself is refused as «still a forme indéterminée», so the goal is written e⁻ˣ(2 + xeˣ − eˣ)); f(x)/x → −∞ at −∞.
- `fn_derivative`: f′(x) = 1 − 2e⁻ˣ. `fn_equiv`: 1 − 2e⁻ˣ > 0 ⇔ x > ln 2.
- `fn_variation` top: f(ln 2) = ln 2 (exact, checked at 10⁻¹²).
- `fn_relation`: x − 1 + 2e⁻ˣ ≥ ln 2 on ℝ; 2e⁻ˣ > 0 on ℝ.
- `fn_tangent` at 0: f′(0) = −1, f(0) = 1, T: y = −x + 1.
- The corrigé in EXPONENTIELLE.md agrees on every value.

### Facts and pictures (D113)

- 1.a: X = eˣ > 0 turns it into X² − 3X + 2 = 0; eˣ = k ⇔ x = ln k for k > 0. Picture: the curve of eˣ with a horizontal line.
- 1.b: eˣ > 0, so multiplying keeps the sense; ln is croissante. Picture: eˣ under a line.
- 2.a: e⁻ˣ → 0 at +∞; the difference 2e⁻ˣ → 0 and is > 0. Picture: a model curve near its oblique line.
- 2.b: at −∞, x − 1 → −∞ and 2e⁻ˣ → +∞: (−∞) + (+∞) written as math; xeˣ → 0 (course limit).
- 2.c: e⁻ˣ/x → −∞ at −∞ (put t = −x, eᵗ/t → +∞). Picture: a model with a branche parabolique.
- 2.d: (e^{u})′ = u′e^{u}; the sign by solving.
- 2.e: a minimum gives an inequality for all x.
- 2.f: y = f′(a)(x − a) + f(a).

### New for the app

Nothing new: every template exists (packs 0, A, B1). New slips go in our own misconceptions file.

### Owner's answer

Parallel batch: nothing new, defaults used (shared in the four exp chapters, derja + simple-French twins, `reviewed: false`).

## Decisions

- Built as planned: 14 questions, two paper parts («Partie 1»: the equation and the inequation; «Partie 2»: f). Part 1 has no function, so its opening pins both printed lines as one `math` line («Résoudre dans ℝ :»), which the «each part pins its function» check accepts.
- 2.b «En déduire»: the goal line is written e^(−x)(2 + xeˣ − eˣ) (the parenthesis developed), because the engine refuses the printed form e^(−x)(2 + (x − 1)eˣ) as «still a forme indéterminée». The student still uses the printed form; the hint says «develop the parenthesis».
- Help (stage 3): written fresh for all 43 steps (the ln model's ladders spoke of ln). Every example and picture uses its own function k(x) = x + 2 + 4e^(−x) (asymptote y = x + 2, minimum at ln 4, tangent at 0: y = −3x + 6), or e^{2x} − 9eˣ + 20 = 0 and eˣ ≥ 6e^(−x) for part 1. Glossary: lim, forme indéterminée, asymptote, voisinage, position, Vérifier que (from `4s-m-exp-ex1`, the lim entry reworded) plus our branche parabolique, tableau de variation, tangente.
- 16 own misconceptions (`xp1_*`), 9 renamed copies; nothing added to shared files.

## Tutor notes

One per question: what the board picture shows and which component draws it.

- `xp11a` (1.a, e^{2x} − 3eˣ + 2 = 0): no picture on the board; the help draws eˣ with horizontal lines y = 4 and y = 6 (`FunctionPlot`, markers `hline`): each positive level meets the curve once, so each positive value of the letter X = eˣ gives one x. Watch for ln applied term by term and for S = {1 ; 2} (values of X kept).
- `xp11b` (1.b, eˣ ≤ 3e^(−x)): help picture e^{2x} − 6 coloured by sign (`FunctionPlot`, `colorBySign`): negative on the left, so «inférieur» is an interval from −∞. Watch for the sense flipped «because of the minus» and the lost division by 2.
- `xp12a1` (2.a, lim at +∞): help picture k on [−1,2 ; 7] (`FunctionPlot`): it climbs, the exponential term fades; a second picture 3 + e^(−x) with `hline` y = 3 shows what a horizontal asymptote would need.
- `xp12a2` (2.a, Δ asymptote): help pictures k and the difference 4e^(−x) going to 0 (`FunctionPlot`). Watch for «the limit is 2» (the coefficient taken for the limit).
- `xp12a3` (2.a, position): board picture after the conclusion: 3e^(−x/2) coloured by sign with `hline` 0 (`FunctionPlot`), a difference that never touches the axis; help draws 4e^(−x).
- `xp12b1` (2.b, Vérifier): help picture k on the left (`FunctionPlot`); the key fact e^(−x)·eˣ = 1.
- `xp12b2` (2.b, lim at −∞): help picture x·eˣ on [−6 ; 1] (`FunctionPlot`) flattening to 0, the course limit that removes the forme indéterminée; then k climbing on the left.
- `xp12c` (2.c, f(x)/x): board picture g(x) = x + 3e^(−x) on [−3 ; 2] (`FunctionPlot`) climbing like a vertical line; help draws the quotient 4e^(−x)/x diving to −∞. Watch for the axis swap (abscisses vs ordonnées).
- `xp12d1` (2.d, f′): help pictures e^(−x) (decreasing, so its derivative is negative) and k′ = 1 − 4e^(−x) by sign (`FunctionPlot`). Watch for the lost minus of u′.
- `xp12d2` (2.d, sign of f′): help picture k′ coloured by sign, crossing at ln 4 (`FunctionPlot`, `colorBySign`). Watch for «always positive because the exponential is positive».
- `xp12d3` (2.d, tableau): board picture after the table: g(x) = x + 4e^(−x) with its minimum point at ln 4 (`FunctionPlot`, marker `point`); help draws k with its minimum marked. Watch for e^(−ln 2) = 2 and arrows against the sign.
- `xp12e` (2.e, ≥ ln 2): help picture k with the horizontal line of its minimum (`FunctionPlot`, `hline`), touched at one point only.
- `xp12f` (2.f, tangent at 0): help picture k with its tangent at 0 (`TangentSlope`, x0 = 0), slope −3 so it goes down.
- `xp12g` (2.g, tracé): board picture after the curve: f itself with the minimum (ln 2 ; ln 2) marked (`FunctionPlot`), the only place f is drawn, after he has chosen the curve; help draws k with its minimum.

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
