# 4. The finished plan doc of 3s-limites-suites-ex3, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/3S-LIMITES-SUITES-EX3.md =====
# 3s-limites-suites-ex3

- Chapters (D128, shared, no `section`): `3s-se.limites-de-suites-reelles` (first, given to `--chapter`), `3s-m.limites-de-suites-reelles`, `3s-st.suites-reelles`, `3s-si.suites-reelles`. SHARING.md T8: u(n+1) = a·u(n) + b with an auxiliary geometric sequence, the sum of a geometric sequence and its limit are CORE in all four sections. No récurrence, no ln, no trig.
- Subject: analysis
- Source: our own exercise, `3sab-lsu-3` in `docs/exercises/3se/T1_CH10_LIMITES_DE_SUITES.md` (Exercice 3), check `docs/exercises/3se/check_t1_ch10.py` (all checks pass, 2026-12-08).
- Model in the app: the pack E pilot `4s-suites-ex1` (structure and generators copied from its notes `su2/`).
- Question-id prefix: `ls3`. Batch D2, round 1.
- Stage: 4 (2026-12-10): registered by the coordinating session; play test 28/28; `TUTOR_NOTES` 9 entries. The full check:exercise has one ✗ in an app-wide test that names only another exercise (4s-ln-ex3). Stage 5 (full check, simulator) not done. Generators in the shared notes `ls3/` (`./run.sh <stage>`).

## Stage 0: the plan

### The exercise, as printed

Soit (uₙ) la suite définie par u₀ = 1 et, pour tout n ∈ ℕ, uₙ₊₁ = (1/2)uₙ + 3.
1. a) Calculer u₁ et u₂.
   b) Montrer que la suite (uₙ) n'est ni arithmétique ni géométrique.
2. Pour tout n ∈ ℕ, on pose vₙ = uₙ − 6.
   a) Montrer que (vₙ) est une suite géométrique ; préciser sa raison et son premier terme.
   b) Exprimer vₙ puis uₙ en fonction de n.
   c) En déduire lim vₙ et lim uₙ.
3. Montrer que pour tout n ∈ ℕ, uₙ₊₁ − uₙ = 5 × (1/2)ⁿ⁺¹. En déduire le sens de variation de (uₙ).
4. Pour tout n ∈ ℕ, on pose Sₙ = v₀ + v₁ + … + vₙ et wₙ = u₀ + u₁ + … + uₙ.
   a) Exprimer Sₙ en fonction de n et calculer lim Sₙ.
   b) En déduire wₙ en fonction de n, puis lim wₙ.
5. Déterminer le plus petit entier n tel que uₙ > 5,99.

Changed from the source: the source's S'ₙ is named **wₙ** (the pad names a sequence with one plain letter among u, v, w, S; pack E note). In the JSON: no `statement`; part 1's `intro` holds the recurrence as a `math` line (pinned on the board), parts 2 and 4 add vₙ, Sₙ and wₙ in their intro.

### The questions: one app question per board step

| id | label | what is asked | template (cards) | uses |
|---|---|---|---|---|
| ls3Q1a | 1.a | u₁, u₂ | `seq_terms` ask [1, 2]; pick `term3` (the rule for n = 0) + `term1`, `term2` | — |
| ls3Q1b | 1.b | neither arithmetic nor geometric | `seq_lines`: `step1` value u₁ − u₀, `step2` value u₂ − u₁, `step3` value u₂/u₁, `step4` pick (the conclusion) | r_terms |
| ls3Q2a | 2.a | v geometric, q = 1/2, v₀ = −5 | `seq_basic` ask [relation, first] (relation `given`: a bare copy is skipped); pick `term` (what «géométrique» asks) first | — |
| ls3Q2b | 2.b | vₙ then uₙ in n | `seq_lines`: `step1` pick (the formula v₀qⁿ), `step2` line vₙ, `step3` line uₙ | r_geo |
| ls3Q2c | 2.c | lim vₙ, lim uₙ | `seq_lines`: `step1` pick (0 < 1/2 < 1), `step2` limit vₙ = 0, `step3` limit uₙ = 6 | r_vn |
| ls3Q3 | 3 | uₙ₊₁ − uₙ = 5(1/2)ⁿ⁺¹, croissante | `seq_lines`: `step1` line (ref uₙ₊₁ − uₙ, goal given, «terms»), `step2` claim uₙ₊₁ − uₙ > 0 (base u on [1, 6[), `step3` pick (the sens de variation) | r_un |
| ls3Q4a | 4.a | Sₙ, lim Sₙ | `seq_lines`: `step1` pick (n + 1 terms, the formula), `step2` line Sₙ, `step3` limit (1/2)ⁿ⁺¹ = 0, `step4` limit Sₙ = −10 | r_geo |
| ls3Q4b | 4.b | wₙ, lim wₙ | `seq_lines`: `step1` pick (uₖ = vₖ + 6, so n + 1 sixes), `step2` line wₙ, `step3` limit wₙ = +∞ | r_sum |
| ls3Q5 | 5 | smallest n with uₙ > 5,99 | `int_lines`: `step1` pick (start from uₙ in n), `step2` equiv chain to n ≥ 9, `step3` pick (2⁸ = 256 < 500 < 512 = 2⁹) | r_un |

Every graph-step a student writes is judged by the engine; the picks carry the sentences of the copy («Ma copie»).

### The numbers (engine)

All 27 graphs (main + same + twist) built on 2026-12-08 with the templates' own checks (probe in the shared notes `ls3/`):

- `seq_terms`: u₁ = 7/2, u₂ = 19/4.
- `seq_lines` values: u₁ − u₀ = 5/2, u₂ − u₁ = 5/4 (≠: not arithmetic), u₂/u₁ = 19/14 ≠ u₁/u₀ = 7/2 (not geometric).
- `natureOf(v)`: geometric, q = 1/2 exact; v₀ = −5.
- lines in «terms» mode, equal to the engine's terms for n = 0…8: vₙ = −5(1/2)ⁿ, uₙ = 6 − 5(1/2)ⁿ, uₙ₊₁ − uₙ = 5(1/2)ⁿ⁺¹, Sₙ = −10(1 − (1/2)ⁿ⁺¹), wₙ = 6n − 4 + 10(1/2)ⁿ⁺¹.
- claim uₙ₊₁ − uₙ > 0 in «free» on [1, 6[ (the terms live there): holds. (On the template's default hull the claim was refused at x = 7.25: the hull is wider than the terms, so `on` is given.)
- `confirmsLimit`: lim vₙ = 0, lim uₙ = 6, lim (1/2)ⁿ⁺¹ = 0, lim Sₙ = −10, lim wₙ = +∞.
- `int_lines`: 6 − 5(1/2)ⁿ > 599/100 ⇔ n ≥ 9 on the whole numbers (n ≥ 8 is refused as a known wrong line). «5.99» typed with a point is read too.
- The corrigé and `check_t1_ch10.py` agree with the engine on every value.
- Values shown as facts: `fnAt` on `x/2+3` at 1 (7/2) and on its composition at 1 (19/4) (no engine `values` call for a sequence term, pack E finding 7).

Similar questions: **A** (same): u₀ = 2, uₙ₊₁ = (1/3)uₙ + 4, vₙ = uₙ − 6, q = 1/3, v₀ = −4, uₙ = 6 − 4(1/3)ⁿ ↑ 6, uₙ₊₁ − uₙ = 8(1/3)ⁿ⁺¹, Sₙ = −6(1 − (1/3)ⁿ⁺¹) → −6, wₙ = 6n + 6(1/3)ⁿ⁺¹, uₙ > 5,99 ⇔ n ≥ 6. **B** (twist, decreasing): u₀ = 5, uₙ₊₁ = (1/4)uₙ + 3, vₙ = uₙ − 4, q = 1/4, v₀ = 1, uₙ = 4 + (1/4)ⁿ ↓ 4, uₙ₊₁ − uₙ = −3(1/4)ⁿ⁺¹, Sₙ = (4/3)(1 − (1/4)ⁿ⁺¹) → 4/3, wₙ = 4n + 16/3 − (4/3)(1/4)ⁿ⁺¹, uₙ < 4,01 ⇔ n ≥ 4.

Help examples use their own sequences: hₙ₊₁ = (2/3)hₙ + 4 with h₀ = 9 (fixed point 12, kₙ = hₙ − 12 = −3(2/3)ⁿ, Kₙ = −9(1 − (2/3)ⁿ⁺¹)); a plain geometric g with first term 8 and ratio 3/4 (partial sums climbing to 32); powers of 2 against 100. So no example value is one of the question or of its similar questions (the stage 0 idea, ratio 1/3, was the ratio of similar question A, so it was changed).

### Steps, facts, pictures (D113)

- **ls3Q1a** Fact: uₙ₊₁ is computed from uₙ: n = 0 gives u₁ from u₀. Picture: `FunctionPlot` of the model h(x) = (2/3)x + 4 with its point at x = 9. Slip: u₂ computed from u₀.
- **ls3Q1b** Fact: one counter-example is enough: two differences not equal, two ratios not equal. Picture: `FunctionPlot` of 12 − 3(2/3)ˣ with its first points (the steps shrink); for the ratio, the geometric model 8(3/4)ˣ (same ratio every time). Slip: «u₁ − u₀ = u₂ − u₁ checked once, so arithmetic» / a single ratio.
- **ls3Q2a** Fact: geometric means vₙ₊₁ = q vₙ for every n: write vₙ₊₁ with uₙ₊₁, replace, factor until vₙ appears. Picture: `FunctionPlot` of 8(3/4)ˣ with its points. Slip: q inverted (2vₙ).
- **ls3Q2b** Fact: vₙ = v₀qⁿ, then uₙ = vₙ + 6 (back from v to u). Picture: same model. Slips: qⁿ⁺¹; uₙ = vₙ − 6.
- **ls3Q2c** Fact: 0 < 1/2 < 1 so (1/2)ⁿ → 0; small table «terme | limite». Picture: `FunctionPlot` of (2/3)ˣ going down to 0. Slip: lim vₙ = v₀.
- **ls3Q3** Fact: subtract the two explicit forms, factor 5(1/2)ⁿ; a positive difference means croissante. Picture: 12 − 3(2/3)ˣ climbing toward its asymptote 12. Slip: uₙ − uₙ₊₁ (the order of the difference).
- **ls3Q4a** Fact: n + 1 terms, q ≠ 1: v₀(1 − qⁿ⁺¹)/(1 − q); then the power → 0. Picture: partial sums of 8(3/4)ˣ, 32(1 − (3/4)ˣ⁺¹), climbing to 32. Slips: qⁿ instead of qⁿ⁺¹; lim Sₙ = 0.
- **ls3Q4b** Fact: uₖ = vₖ + 6 for each of the n + 1 terms, so wₙ = Sₙ + 6(n + 1); 6n → +∞ while the rest has a limit. Picture: the line 12x + 3 (a sum that grows like a line). Slip: Sₙ + 6n.
- **ls3Q5** Fact: transform to a power of 2 against a number (no ln: SI and ST); 2ⁿ grows. Picture: `FunctionPlot` of 2ˣ crossing the line 100 between 6 and 7. Slip: n = 8 (2⁸ = 256 read as enough).

### «J'écris seul» sheet

No `curve_draw` step: the sheet shows the keypad for every line, as on the board.

### New for the app

Nothing. parallel batch: nothing new, defaults used.

- The owner's answer: parallel batch: nothing new, defaults used (2026-12-08).

## Pack E notes met (for the pack E owner)

- The `seq_lines` line step has no `names`: «uₙ = vₙ + 6», «Sₙ = v₀(…)», «wₙ = Sₙ + 6(n + 1)» were unreadable until a known wrong line that writes vₙ / v₀ / Sₙ brought the name in (as su2 finding 2). Each such slip is a real one (uₙ = vₙ − 6, the count slip in formula form, Sₙ + 6n).
- A free claim on a recurrent sequence uses a hull wider than its terms (the claim uₙ₊₁ − uₙ > 0 failed at x = 7.25 for terms in [1, 6[): `on` given by hand.
- A line with a non-final but equal form (uₙ = −5(1/2)ⁿ + 6) is `support` unless `finals: [[]]`.

## Tutor notes

All pictures are in the help file (`src/content/help/3s-limites-suites-ex3.json`, kinds `idea.picture` and `example.picture`), drawn by `FunctionPlot`; the exercise's own steps carry no component. Every plot uses a help model (h₀ = 9, hₙ₊₁ = (2/3)hₙ + 4; g = 8(3/4)ˣ; 2ˣ), never the question's values.

- **ls3Q1a (1.a, u₁ and u₂).** The next term is half the term before plus 3: replace uₙ by u₀, then by u₁; multiply before adding. Picture: `FunctionPlot` of the model h(x) = (2/3)x + 4 with its point at x = 9 (the next term is the function's value at the term before). Watch for uₙ replaced by n, u₂ computed from u₀, and 3 not written over the common denominator (u₂ = 7/4 + 3).
- **ls3Q1b (1.b, neither arithmetic nor geometric).** Three values, one counter-example each way: u₁ − u₀ ≠ u₂ − u₁, and u₁/u₀ ≠ u₂/u₁ (a fraction divided by a fraction: multiply by the inverse). Picture: `FunctionPlot` of 12 − 3(2/3)ˣ with points at 0, 1, 2 (the steps shrink, so not arithmetic); for the quotient, `FunctionPlot` of 8(3/4)ˣ (what a geometric looks like: same ratio every time). Watch for «I must compute many terms» and «it grows, so arithmetic».
- **ls3Q2a (2.a, vₙ geometric).** Write vₙ₊₁ = uₙ₊₁ − 6, replace uₙ₊₁, and factor 1/2: (1/2)uₙ − 3 = (1/2)(uₙ − 6) = (1/2)vₙ; then v₀ = u₀ − 6. A bare «vₙ₊₁ = (1/2)vₙ» is not credited (the steps are needed). Picture: `FunctionPlot` of 8(3/4)ˣ with points at 0 to 3 (each term is the one before times the ratio). Watch for the ratio inverted (2vₙ, a known slip line) and for one ratio v₁/v₀ offered as a proof.
- **ls3Q2b (2.b, vₙ then uₙ).** vₙ = v₀qⁿ (n as the exponent), then uₙ = vₙ + 6. Pictures: the same geometric model for vₙ; `FunctionPlot` of 12 − 3(2/3)ˣ for uₙ (the explicit form gives every point). Watch for qⁿ⁺¹ and for uₙ = vₙ − 6 (both known slip lines).
- **ls3Q2c (2.c, the limits).** 0 < 1/2 < 1 so (1/2)ⁿ → 0; lim vₙ = 0; then read uₙ = 6 − 5(1/2)ⁿ term by term in a small table «terme | limite»: lim uₙ = 6 − 5 × 0. Picture: `FunctionPlot` of (2/3)ˣ going down to its asymptote 0; for uₙ, 12 − 3(2/3)ˣ settling at its asymptote 12. Watch for lim vₙ = v₀ (known value slip), «the power grows», «the power stays 1/2».
- **ls3Q3 (3, uₙ₊₁ − uₙ and the sens de variation).** Subtract the two explicit forms (the 6s cancel), factor 5(1/2)ⁿ, get 5(1/2)ⁿ⁺¹ (the goal is printed: a bare copy is not credited); then write uₙ₊₁ − uₙ > 0 and pick «croissante». Picture: `FunctionPlot` of 12 − 3(2/3)ˣ with its points rising (each step is the difference, always positive). Watch for uₙ − uₙ₊₁ (known slip line), «the difference shrinks, so décroissante», «it tends to 0, so constante».
- **ls3Q4a (4.a, Sₙ and its limit).** n + 1 terms from v₀ to vₙ, q = 1/2 ≠ 1: Sₙ = v₀(1 − qⁿ⁺¹)/(1 − q) = −10(1 − (1/2)ⁿ⁺¹); then (1/2)ⁿ⁺¹ → 0, so lim Sₙ = −10. Picture: `FunctionPlot` of 32(1 − (3/4)^{x+1}), the partial sums of 8(3/4)ⁿ climbing to their asymptote 32; (2/3)ˣ for the power. Watch for qⁿ instead of qⁿ⁺¹ (known slip line, in both forms), the arithmetic-sum formula, and lim Sₙ = 0 (known value slip).
- **ls3Q4b (4.b, wₙ and its limit).** Each uₖ = vₖ + 6, so wₙ = Sₙ + 6(n + 1) = 6n − 4 + 10(1/2)ⁿ⁺¹; then term by term: 6n − 4 → +∞, 10(1/2)ⁿ⁺¹ → 0, so lim wₙ = +∞ (no forme indéterminée). wₙ is our name for the source's S'ₙ (the pad takes one plain letter). Picture: `FunctionPlot` of the line 12x + 3 (a sum that grows like a line). Watch for Sₙ + 6n (known slip line) and Sₙ + 6.
- **ls3Q5 (5, first n with uₙ > 5,99).** Start from uₙ = 6 − 5(1/2)ⁿ (not the recurrence, not the limit); ⇔ chain: 5(1/2)ⁿ < 1/100 ⇔ 2ⁿ > 500; then 2⁸ = 256 < 500 < 512 = 2⁹ and 2ⁿ grows, so n = 9 (no ln: ST and SI). The student may type 5.99 or 599/100. Picture: `FunctionPlot` of 2ˣ crossing the line 100 between 6 and 7 (help model). Watch for the inequality not reversed when multiplying by −1 or inverting, n = 8 (2⁸ read as enough) and n = 10 (≥ read as >).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

