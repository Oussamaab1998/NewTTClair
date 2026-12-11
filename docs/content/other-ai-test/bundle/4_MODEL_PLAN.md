# 4. A finished plan doc of another exercise (4s-ln-ex2), as a model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/4S-LN-EX2.md =====
# 4s-ln-ex2

- Chapter: `4s-m.fonction-logarithme` (Fonction logarithme népérien, year 4s, mathematiques)
- Also for: `4s-se.fonction-logarithme`, `4s-st.fonction-logarithme`, `4s-si.fonction-logarithme` (D128 sharing; these three chapters have no exercise yet)
- Subject: analysis
- Source: our own exercise, `4sab-ln-2` in `docs/exercises/4s/4s-analyse-b/LOGARITHME.md` (Exercice 2), written in phase A of D128 after reading the séries and devoirs of this chapter (shape from `docs/content/sources/4s-m.md`: auxiliary g, then f, asymptote, tangent, plot). Its check: `docs/exercises/4s/4s-analyse-b/check_logarithme.py`.
- Model in the app: `4s-m-ln-ex1` (the same shape: an auxiliary function, then f with an oblique asymptote and a tangent), `bac2022c-ex4`
- Pilot of pack A (`docs/content/MISSING_PIECES.md`): the first exercise with `fn_value` (A2) and a tangent at e with an exact f(e) (B3b).
- Question-id prefix: `lx` (`lxA1a`, `lxB3b`). `ln2` is already taken.
- Stage: 4 done 2026-12-07 (registered in the four ln chapters; play test and `TUTOR_NOTES` written; `check:exercise` says «Ready»); stage 5 (full check, simulator) next

## Stage 0: the plan

### The exercise, as printed

**Partie A.** Soit g la fonction définie sur ]0, +∞[ par g(x) = x² − 1 + ln x.
1. Dresser le tableau de variation de g (on ne demande pas les limites).
2. Calculer g(1), puis en déduire le signe de g(x) sur ]0, +∞[.

**Partie B.** Soit f la fonction définie sur ]0, +∞[ par f(x) = x − 1 − (ln x)/x, et (C) sa courbe dans un repère orthonormé (O, i⃗, j⃗).
1. a) Calculer lim f(x) quand x → 0⁺ et interpréter graphiquement.
   b) Calculer lim f(x) quand x → +∞.
   c) Montrer que la droite Δ : y = x − 1 est une asymptote à (C) au voisinage de +∞.
   d) Étudier la position relative de (C) et Δ.
2. a) Montrer que pour tout x > 0, f′(x) = g(x)/x².
   b) Dresser le tableau de variation de f.
   c) En déduire que pour tout réel x > 0, ln x ≤ x² − x.
3. a) Montrer que (C) admet une seule tangente T parallèle à Δ, au point d'abscisse e.
   b) Écrire une équation de T.
4. Tracer Δ, T et (C).

In the JSON: no `statement` (the paper starts with «Partie A»); each part's `intro` holds its function as a `math` line (pinned on the board, D113 rule 1); each question its `wording`.

### The questions: one app question per board step

Paper A.1 asks for g′ and the table: two app questions, as in `4s-m-ln-ex1` (A1c1, A1c2). Every other paper question is one app question. All 13 are built; none is «Bientôt».

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| A.1 | `lxA1a` | `fn_derivative` | rule, inner, derive | rule: a sum (pick); (ln x)′ = 1/x (line); g′(x) down to 2x + 1/x (line) | — |
| A.1 | `lxA1b` | `fn_variation`, no top | sign, ends, table | g′(x) > 0 because x > 0 (pick, with math on every card); ends: ‖ at 0 and +∞ with no limit written, as the paper says (pick); the table, g increasing (pick) | lxA1a |
| A.2 | `lxA2` | `fn_value` (new in pack A) | replace, value, conclude | replace x by 1 (pick); g(1) = 1 − 1 + ln 1 = 0 (line); the sign: g < 0 on ]0, 1[, g(1) = 0, g > 0 on ]1, +∞[ because g increases (pick) | lxA1b |
| B.1a | `lxB1a` | `fn_limit_lines` at 0⁺ | rewrite, limit, interpret | no forme indéterminée (pick: x − 1 → −1, (ln x)/x → −∞); the value +∞ (lim line); the meaning: x = 0 vertical asymptote (pick) | — |
| B.1b | `lxB1b` | `fn_limit_lines` at +∞ | rewrite, limit, interpret | no forme indéterminée (pick: (ln x)/x → 0, a course limit); +∞ (lim line); interpret (pick: no horizontal asymptote, see c) | — |
| B.1c | `lxB1c` | `fn_limit_lines`, body f(x) − (x − 1), `given` | rewrite, limit, interpret | f(x) − (x − 1) = −(ln x)/x (line); its limit 0 (lim line); Δ asymptote at +∞ (pick) | — |
| B.1d | `lxB1d` | `fn_equiv` on ]0, +∞[ | rewrite, solve, conclude | the sign of f(x) − (x − 1) = −(ln x)/x is that of −ln x (pick); −(ln x)/x > 0 ⇔ x < 1 (⇔ lines); the three cases: above on ]0, 1[, they meet at (1 ; 0), below on ]1, +∞[ (pick) | lxB1c |
| B.2a | `lxB2a` | `fn_derivative`, target g(x)/x² | rule, inner, derive | rule: a difference with a quotient (pick); ((ln x)/x)′ = (1 − ln x)/x² (line); f′(x) down to (x² − 1 + ln x)/x² (line) | — |
| B.2b | `lxB2b` | `fn_variation`, top at 1 | sign, top, ends, table | f′ has the sign of g, x² > 0 (pick); f(1) = 1 − 1 − 0 = 0 (line); ends +∞ and +∞ from B.1a, B.1b (pick); the table (pick) | lxA2, lxB1a, lxB1b, lxB2a |
| B.2c | `lxB2c` | `fn_relation` on ]0, +∞[, `given` | rewrite, compare, conclude | f(x) ≥ 0 because its minimum is f(1) = 0 (pick); x − 1 − (ln x)/x ≥ 0, multiplied by x > 0 (relation lines); ln x ≤ x² − x (pick) | lxB2b |
| B.3a | `lxB3a` | `fn_equiv` on ]0, +∞[ | rewrite, solve, conclude | T ∥ Δ means f′(x) = 1, the slope of Δ (pick); 1 − (1 − ln x)/x² = 1 ⇔ ln x = 1 ⇔ x = e (⇔ lines); one solution, so one tangent (pick) | lxB2a |
| B.3b | `lxB3b` | `fn_tangent` at e, `valueExact` (new in pack A) | slope, parallel, value, line, conclude | f′(e) = 1 (line); T ∥ Δ (pick); f(e) = e − 1 − 1/e (exact line, pad with e); y = 1·(x − e) + e − 1 − 1/e down to y = x − 1 − 1/e (line); T is below Δ, 1/e under it (pick) | lxB3a |
| B.4 | `lxB4` | `fn_sketch` | asymptote, top, symmetry | the two asymptotes (pick); the minimum (1 ; 0) on Δ (pick); the curve with T (pick; «symmetry» is the card «no symmetry to use», as in `4s-m-ln-ex1` B5) | all |

### The numbers (engine)

Every graph above was built on 2026-12-07 with the templates' own checks (a scratch build of the 13 graphs: all 13 build).

- `limitOf(x − 1 − ln(x)/x, 0⁺)` → +∞ (rules). `fn_limit_lines` at +∞ confirms +∞; f(x) − (x − 1) = −ln(x)/x → 0.
- `fn_derivative` confirms g′(x) = 2x + 1/x and f′(x) = (x² − 1 + ln x)/x² = 1 − (1 − ln x)/x² (the Pack 0 check: at about 36 points where f is defined).
- g(1) = 0 (`fn_value`, exact). f(1) = 0 (`fn_variation` top, a fraction).
- `fn_equiv`: −ln(x)/x > 0 ⇔ x < 1 on ]0, +∞[; 1 − (1 − ln x)/x² = 1 ⇔ x = e.
- `fn_tangent` at e: f′(e) = 1, f(e) = e − 1 − 1/e ≈ 1,3504 (checked at 10⁻¹²), T: y = x − 1 − 1/e (−1/e ≈ −0,3679).
- The corrigé in LOGARITHME.md agrees with the engine on every value.

### Steps, facts, pictures (D113)

- **lxA1a** Fact: (ln x)′ = 1/x, (x²)′ = 2x. Picture: `TangentSlope` on ln x (slope 1/x). Slip: g′ = 2x + ln x (`mut.ln_not_derived`, new words in our misconceptions file).
- **lxA1b** Fact: on ]0, +∞[, 2x > 0 and 1/x > 0, so g′ > 0. Picture: `FunctionPlot` of g′ with `colorBySign`. The ends card says the paper asks no limit: the table starts with ‖ at 0.
- **lxA2** Fact: ln 1 = 0, and an increasing function that is 0 at 1 is below 0 before and above 0 after. Picture: `FunctionPlot` of g with its point (1 ; 0). Slip: g(1) = 1 (ln 1 read as 1), as `ln_one_is_one` of `4s-m-ln-ex1`.
- **lxB1a** Fact: (ln x)/x → −∞ at 0⁺ (−∞ over 0⁺), so −(ln x)/x → +∞. Small table «terme | limite» in the help. Picture: `LimitExplorer` near 0⁺.
- **lxB1b** Fact: (ln x)/x → 0 at +∞ (x grows faster, croissance comparée). Picture: ln x under x.
- **lxB1c** Transform first (f(x) − (x − 1) = −(ln x)/x), then read its limit: two cards, one hard thing each (rule 7). Picture: the curve and Δ getting close.
- **lxB1d** Fact: x > 0, so −(ln x)/x has the sign of −ln x, and ln x < 0 ⇔ x < 1. Picture: the curve and Δ crossing at (1 ; 0).
- **lxB2a** Quotient rule on (ln x)/x, u = ln x, v = x. Slip: the sign of u′v − uv′ swapped (an existing slip in the library).
- **lxB2b** Fact: x² > 0, so f′ has the sign of g, read in A.2. Picture: `FunctionPlot` of f′ with `colorBySign`.
- **lxB2c** Fact: the minimum of f is 0, so f(x) ≥ 0; multiply by x > 0 (the sign stays). Picture: the curve above the x-axis touching at 1.
- **lxB3a** Fact: parallel lines have the same slope; Δ has slope 1. Picture: `TangentSlope` moving on (C) until the slope is 1.
- **lxB3b** Fact: y = f′(a)(x − a) + f(a) with a = e. f(e) stays exact: e − 1 − 1/e, never 1,35 (the board marks 1,35 wrong as an exact value). Picture: T and Δ, parallel.
- **lxB4** The curve after the last card: every fact is found by then, so the exercise's own curve is fine here.

Similar questions: one same-structure and one twist per line question (other g = x² − a + ln x, f = x − a − (ln x)/x; for B.3b a tangent at e or 1/e of another ln function).

### New for the app

Nothing new. Pack A gave the two pieces this exercise needed (`fn_value`, `fn_tangent` at e with an exact value). Every template, component and slip already exists, apart from new slip words in our own misconceptions file.

### Questions for the owner (with a default)

- **Q1. Which classes see it?** It is shared by the four sections. In Maths it is close to `4s-m-ln-ex1` (the same shape). **Default: in all four ln chapters (SE, ST, SI get their first ln exercise; Maths gets a 7th).** Otherwise: only SE, ST and SI.
- **Q2. The words.** Derja with French class words and the simple-French twin for every sentence, `reviewed: false`, read by the teacher before release. **Default: yes, as in `4s-m-ln-ex1`.**

### Owner's answer

2026-12-07: «Yes, all four». Q1: in the four ln chapters (M, SE, ST, SI). Q2: the default (derja + simple-French twins, `reviewed: false`).

## Tutor notes (stage 4, for `TUTOR_NOTES['4s-ln-ex2']`, hybridOnly)

- **lxA1a** (g′): g is a sum of three terms, so it is derived term by term: (x²)′ = 2x, (−1)′ = 0, (ln x)′ = 1/x, g′(x) = 2x + 1/x on ]0, +∞[. Picture: `TangentSlope` and `FunctionPlot` of a model h(x) = x³ + 2 ln x (slope of a sum), `TangentSlope` of ln x at 4 for (ln x)′ = 1/x. Slips: ln x kept as it is (`mut.ln_not_derived`), the constant kept (`constant_derivative_kept`). The board accepts the line with its step shown (g′(x) = 2x − 0 + 1/x = 2x + 1/x).
- **lxA1b** (table of g): both terms of g′ are positive because x > 0, so g′ > 0 and g is croissante on ]0, +∞[; the table starts at 0 with a double bar and no limits are asked. Picture: `FunctionPlot` of a model h(x) = x + 3 ln x (always rising) and of ln(x − 2) (the domain starts at the bound). Slip: arrow drawn down for a positive sign (`lx_arrow_sign`).
- **lxA2** (g(1), sign of g): g(1) = 1 − 1 + ln 1 = 0 (engine value), and g croissante gives g < 0 on ]0, 1[, g > 0 on ]1, +∞[. Picture: `FunctionPlot` of a model h(x) = x³ − 8 with `colorBySign` (croissante, zero at 2), and of ln x (where it cuts the axis). Slip: ln 1 = 1 (`mut.ln_one_is_one`).
- **lxB1a** (lim at 0⁺, interpret): x − 1 → −1 and ln x / x = ln x × 1/x → −∞, so f → +∞ (the minus sign turns it), no forme indéterminée; interpretation: vertical asymptote x = 0. Picture: `FunctionPlot` of a model h(x) = 2 + ln x / x near 0⁺ (the fraction pulls down), and of g(x) = 1/(x − 2) with a `vline` at 2 for the asymptote (never f near 0). Slips: sign of ∞ (`mut.inf_sign`), ln x → 0 near 0 (`lx_ln_zero`).
- **lxB1b** (lim at +∞, interpret): x − 1 → +∞ and ln x / x → 0 (course limit), so f → +∞; no horizontal asymptote. Picture: `FunctionPlot` of a model h(x) = x/2 + 4 ln x / x, and of g(x) = 3 + 1/x with an `hline` at 3 to show when a horizontal asymptote does exist. Slips: «ln x → +∞ so the fraction → +∞» (`lx_growth`), «∞ − ∞» (`mut.not_indeterminate`).
- **lxB1c** (oblique asymptote): f(x) − (x − 1) = −ln x / x → 0 at +∞, so Δ: y = x − 1 is an asymptote oblique at +∞. Picture: `FunctionPlot` of a model h(x) = 3x − 2 + 5/x (its line y = 3x − 2), never the line of f. Slip: horizontal/vertical confusion (`lx_asym_kind`).
- **lxB1d** (position of C and Δ): the sign of f(x) − (x − 1) = −ln x / x is the sign of −ln x (x > 0): C above Δ on ]0, 1[, below on ]1, +∞[, they meet at (1 ; 0). Picture: `FunctionPlot` of a model difference (x − 4)/x² with `colorBySign`, and of ln x with `colorBySign` for the sign of ln. Slips: sign of the quotient (`mut.quotient_sign`), which one is above (`lx_position`).
- **lxB2a** (f′ = g/x²): quotient rule on ln x / x: ((1/x)·x − ln x)/x² = (1 − ln x)/x², so f′(x) = 1 − (1 − ln x)/x² = (x² − 1 + ln x)/x² = g(x)/x². Picture: `TangentSlope` and `FunctionPlot` of a model h(x) = x²/(x + 3) and k(x) = x − x²/(x + 3) (one denominator). Slips: plus sign in the rule (`mut.quotient_sign`), denominator not squared (`mut.den_not_squared`).
- **lxB2b** (table of f): sign of f′ = sign of g (x² > 0): decreasing on ]0, 1], increasing on [1, +∞[, minimum f(1) = 0 (engine value `f1`), +∞ at both ends (questions B1a, B1b). Picture: `FunctionPlot` of a model h(x) = x + 4/x (minimum 4 at 2, +∞ at both ends). Slips: ln 1 = 1 in f(1), arrow direction.
- **lxB2c** (ln x ≤ x² − x): f(x) ≥ f(1) = 0 for x > 0, and ln x − x² + x = −x f(x) ≤ 0; equality only at x = 1. Picture: `FunctionPlot` of h(x) = x + 4/x with an `hline` at its minimum 4 (the curve never goes below). Slips: strict instead of large (`mut.ineq_strict`), sense changed when multiplying by x > 0 (`mut.ineq_false_somewhere`).
- **lxB3a** (tangent parallel to Δ): parallel means f′(x) = 1 (slope of Δ); 1 − (1 − ln x)/x² = 1 ⇔ ln x = 1 ⇔ x = e, one point. Picture: `TangentSlope` of a model h(x) = x² − 3x at 2 (slope 1), and `FunctionPlot` of ln x with an `hline` at 1 (one solution). Slip: using the intercept, or the slope of the wrong line (`lx_parallel_slope`).
- **lxB3b** (tangent at e, compare with Δ): f′(e) = 1, f(e) = e − 1 − 1/e (exact, engine `valueExact`), T: y = x − 1 − 1/e, so T is parallel to Δ and below it by 1/e. Picture: `TangentSlope` of h(x) = x² − 3x at 2 (T: y = x − 4, Δ-like line y = x + 5). Slips: f(e) taken from f′ (`mut.x_not_replaced`), sign in y = f′(a)(x − a) + f(a) (`tangent_sign`), T below/above (`lx_position`).
- **lxB4** (sketch): asymptotes x = 0 (the y-axis) and Δ: y = x − 1; minimum (1 ; 0), which lies on Δ; C above Δ before 1 and below after; the tangent at e parallel to Δ. Picture: `FunctionPlot` of a model h(x) = x + 1 + 4/(x − 1) (asymptotes x = 1 and y = x + 1, minimum at (3 ; 6) marked with a `point`). The board's extra after the last card plots f itself.

## Decisions

- 2026-12-07 (stages 1 to 3): `LimitExplorer` has no 0⁺ direction, so the pictures near 0⁺ are `FunctionPlot`s. B4 uses the `fn_sketch` keys as in the model (the curve card on `symmetry`). Own misconceptions added beyond the plan (`lx_ln_zero`, `lx_arrow_sign`, `lx_asym_kind`, `lx_growth`, `lx_position`, `lx_parallel_slope`, and a titled copy of `mut.den_not_squared`), with the matching `knownWrong` / `valueSlips` / `topSlips`. Similar questions in part B use g and h (`fn_limit_lines` refuses k).

## Open questions

- Register puts an exercise in one chapter; the other three sections' chapters are added by hand in `src/content/curriculumMap.json` at stage 4 (the first shared exercise of D128).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

