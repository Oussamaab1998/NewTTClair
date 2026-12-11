# bac2022c-st-ex3

- Real bac paper: Bac Sciences techniques 2022, session de contrôle, exercice 3 (4 points). Section `sciences-techniques`, not shared; one chapter `4s-st.suites-reelles`.
- Index id `4sab-bac-st-sui`; source `docs/exercises/4s/4s-analyse-b/BAC_ST.md#exercice-b1` (our corrigé, checked by `check_bac_st.py`); statement `docs/bac/sciences-techniques/2022-controle-ex3.md`.
- Subject: analysis. Question-id prefix `b22st3`. Batch D2, round 2.
- Models: `4s-suites-ex2` (√ recurrence, récurrence bound, monotone convergence, ℓ = f(ℓ)) and the pack E pilot `4s-suites-ex1` (geometric vₙ, general term, sum, limits). Generators in the shared notes `b22st3/` (copied from `su1/`).
- Stage: 3 passes with `--fast` (2026-12-10). Not registered; no play test, no `TUTOR_NOTES` entry yet (stage 4).

## Stage 0: the plan

### The exercise, as printed

On considère la suite (uₙ) définie sur ℕ par u₀ = 3/2 et uₙ₊₁ = √(3uₙ² + 4)/2 pour tout n ∈ ℕ.
1. a) Montrer par récurrence que pour tout n ∈ ℕ, 0 < uₙ < 2.
   b) Montrer que pour tout n ∈ ℕ, uₙ₊₁² − uₙ² = (4 − uₙ²)/4.
   c) En déduire que la suite (uₙ) est convergente et calculer lim uₙ.
2. Soit (vₙ) la suite définie sur ℕ par vₙ = uₙ² − 4.
   a) Montrer que (vₙ) est une suite géométrique de raison 3/4.
   b) Exprimer vₙ en fonction de n.
   c) En déduire que pour tout n ∈ ℕ, uₙ = √(4 − (7/4)(3/4)ⁿ).
3. Pour tout n ∈ ℕ, on pose Sₙ = Σₖ₌₀ⁿ uₖ². Montrer que Sₙ = −7(1 − (3/4)ⁿ⁺¹) + 4(n + 1), puis calculer lim Sₙ/n.

In the JSON: no `statement`; three paper parts. Part 1's `intro` is the recurrence (a `math` line, pinned); part 2's is vₙ = uₙ² − 4; part 3's is Sₙ = Σ uₖ².

### The questions: one app question per board step

1.c and 3 each have two verbs: two app questions each. 9 app questions, none «Bientôt».

| Paper | Id | Template | Cards (plan) | What he writes or picks | Uses |
|---|---|---|---|---|---|
| 1.a | `b22st3Q1a` | `seq_induction` `claim 0<u(n)<2` | init, heredity (uₙ₊₁ < 2), heredity2 (uₙ₊₁ > 0) | 0 < u₀ = 3/2 < 2 (line); uₙ₊₁ = √(3uₙ² + 4)/2 < √16/2 = 2 (relation line); uₙ₊₁ = √(3uₙ² + 4)/2 > 0 (relation line) | — |
| 1.b | `b22st3Q1b` | `seq_lines`, step2 line ref `u(n+1)^2-u(n)^2`, goal `(4-u(n)^2)/4`, `given`, free on ]0, 2[ | square (pick step1), line (step2), same denominator (pick step3) | uₙ₊₁² = (3uₙ² + 4)/4 (pick); uₙ₊₁² − uₙ² = (3uₙ² + 4)/4 − uₙ² = (4 − uₙ²)/4 (line; known slip (3uₙ² + 4)/2 − uₙ²); uₙ² = 4uₙ²/4 (pick) | b22st3Q1a |
| 1.c (convergente) | `b22st3Q1c` | `seq_lines`, step2 claim `u(n+1)^2-u(n)^2>0`, step3 claim `u(n+1)-u(n)>0`, on ]0, 2[ | sign (pick step1), squares (step2), difference (step3), theorem (pick step4) | 4 − uₙ² > 0 since 0 < uₙ < 2 (pick); uₙ₊₁² − uₙ² = (4 − uₙ²)/4 > 0 (claim line); uₙ₊₁ − uₙ = (uₙ₊₁² − uₙ²)/(uₙ₊₁ + uₙ) > 0 (claim line); croissante et majorée par 2, donc convergente (pick) | b22st3Q1a, b22st3Q1b |
| 1.c (limite) | `b22st3Q1d` | `fn_equiv` start `sqrt(3x^2+4)/2=x` on [3/2, 2], goal `x=2` | ℓ = f(ℓ) (pick `rewrite`), the equation (`solve`), conclude (pick `conclude`) | f continue, ℓ = f(ℓ) (pick); √(3x² + 4)/2 = x ⇔ 3x² + 4 = 4x² ⇔ x² = 4 ⇔ x = 2 (⇔ chain, x for ℓ as in su1); −2 out, lim uₙ = 2 (pick) | b22st3Q1c |
| 2.a | `b22st3Q2a` | `seq_basic` geometric, ratio 3/4, `ask [relation, first]` | start (pick, borrowed key `term`), relation, first | vₙ₊₁ = uₙ₊₁² − 4 (pick); vₙ₊₁ = (3uₙ² + 4)/4 − 4 = (3uₙ² − 12)/4 = (3/4)vₙ (free line, `given`; slip (4/3)vₙ); v₀ = 9/4 − 4 = −7/4 (line) | b22st3Q1b |
| 2.b | `b22st3Q2b` | `seq_basic` `ask [general, term]`, `k: 1` | formula (pick, borrowed key `relation`), general, check (v₁) | vₙ = v₀qⁿ (pick); vₙ = (−7/4)(3/4)ⁿ (line); v₁ = −21/16 (line) | b22st3Q2a |
| 2.c | `b22st3Q2c` | `seq_lines`, step2 line ref `sqrt(4-(7/4)(3/4)^n)`, goal `u(n)`, `given`, terms | uₙ² = vₙ + 4 (pick step1), the line (step2), uₙ > 0 (pick step3) | uₙ² = vₙ + 4 (pick); uₙ = √(vₙ + 4) = √(4 − (7/4)(3/4)ⁿ) (terms line); uₙ > 0 so the positive root (pick) | b22st3Q1a, b22st3Q2b |
| 3 (Sₙ) | `b22st3Q3a` | `seq_lines`, step3 line ref `S(n)`, goal printed, `given`, terms; w = u², S = Σ w | split (pick step1), the two sums (pick step2), the line (step3) | uₖ² = 4 + vₖ (pick); n + 1 terms: Σ 4 = 4(n + 1), Σ vₖ = v₀(1 − qⁿ⁺¹)/(1 − q) (pick); Sₙ = 4(n + 1) + v₀(1 − (3/4)ⁿ⁺¹)/(1 − 3/4) = 4(n + 1) − 7(1 − (3/4)ⁿ⁺¹) (line; slip n terms) | b22st3Q2a, b22st3Q2b |
| 3 (limite) | `b22st3Q3b` | `seq_lines`, two limit steps | the fact (pick step1), lim (3/4)ⁿ⁺¹ (step2), lim Sₙ/n (step3) | 0 < 3/4 < 1 (pick); lim (3/4)ⁿ⁺¹ = 0 (lim line); lim Sₙ/n = lim(−7(1 − (3/4)ⁿ⁺¹)/n + 4 + 4/n) = 0 + 4 = 4 (lim line; value slip 1, «∞/∞ = 1») | b22st3Q3a |

### The numbers (engine)

All 27 graphs (9 questions × main, same, twist) built on 2026-12-10 with the templates' own checks (probe in the shared notes `b22st3/`):

- `seq_induction` 0 < uₙ < 2: init 0 < u(0) = 3/2 < 2, heredity lines credited.
- 1.b: the full line is credited, the bare goal copy is `skipped`, (3uₙ² + 4)/2 − uₙ² is the mutation.
- 1.c claims on ]0, 2[ credited (f(x) − x > 0 ⇔ x < 2).
- `fn_equiv` √(3x² + 4)/2 = x on [3/2, 2] ⇔ x = 2; x = −2 is a mutation.
- 2.a vₙ₊₁ = (3/4)vₙ credited with its work, bare copy skipped, (4/3)vₙ a mutation; v₀ = −7/4.
- 2.b vₙ = (−7/4)(3/4)ⁿ, v₁ = −21/16.
- 2.c uₙ = √(vₙ + 4) = √(4 − (7/4)(3/4)ⁿ) credited (both directions).
- 3: Sₙ = 4(n + 1) + v₀(1 − (3/4)ⁿ⁺¹)/(1 − 3/4) = 4(n + 1) − 7(1 − (3/4)ⁿ⁺¹) credited; −7(1 − (3/4)ⁿ) + 4n a mutation; lim Sₙ/n = 4 confirmed by probes, value 1 a slip.
- The corrigé in BAC_ST.md agrees (ℓ = 2, q = 3/4, v₀ = −7/4, lim Sₙ/n = 4).

Similar questions (same, twist), each with its own system:
- A (same): u₀ = 1, uₙ₊₁ = √(5uₙ² + 36)/3, 0 < uₙ ≤ 3, uₙ₊₁² − uₙ² = (36 − 4uₙ²)/9, ℓ = 3, vₙ = uₙ² − 9 (q = 5/9, v₀ = −8), Sₙ = −18(1 − (5/9)ⁿ⁺¹) + 9(n + 1), lim Sₙ/n = 9.
- B (twist, decreasing): u₀ = 6, uₙ₊₁ = √(uₙ² + 27)/2, 3 ≤ uₙ ≤ 6, uₙ₊₁² − uₙ² = (27 − 3uₙ²)/4 < 0, ℓ = 3, vₙ = uₙ² − 9 (q = 1/4, v₀ = 27), Sₙ = 36(1 − (1/4)ⁿ⁺¹) + 9(n + 1), lim Sₙ/n = 9. (A first B had lim Sₙ/n = 1, which the build refused: the value slip 1 equals the limit.)
- A and B use ≤ at the limit side (pack E finding 1 of su1).
- Help examples use their own sequence h₀ = 0, hₙ₊₁ = √(7hₙ² + 50)/3 (0 ≤ hₙ < 5, wₙ = hₙ² − 25 géométrique de raison 7/9) and plain numbers, never a value of the question or its similar questions.

### Steps, facts, pictures (D113)

- **Q1a** Fact: √ is croissante: uₙ² < 4 gives 3uₙ² + 4 < 16, then √ and /2. Picture: `FunctionPlot` of the model h(x) = √(7x² + 50)/3 on [0, 6] with the line y = 5.
- **Q1b** Fact: (√A/2)² = A/4; same denominator. Picture: `FunctionPlot` of y = x² (the square card) and `NumericTwin` comparing (7a² + 50)/9 − a² with (50 − 2a²)/9.
- **Q1c** Fact: sign of 4 − uₙ² from 1.a; a² − b² = (a − b)(a + b) with a + b > 0; croissante et majorée ⇒ convergente. Picture: `FunctionPlot` of the model 5 − 4(1/2)ˣ climbing under y = 5.
- **Q1d** Fact: ℓ = f(ℓ), keep the root in [3/2, 2]. Picture: h and the line y = x crossing at 5.
- **Q2a/2b** Fact: vₙ₊₁ written with uₙ₊₁², factor 3/4; vₙ = v₀qⁿ. Picture: `FunctionPlot` of the geometric model g(x) = 6(1/2)ˣ with its points. Help numbers: wₙ = hₙ² − 25, ratio 7/9, w₀ = −25.
- **Q2c** Fact: uₙ² = vₙ + 4 and uₙ > 0. Picture: `FunctionPlot` of y = x² (two roots, keep the positive one).
- **Q3a** Fact: uₖ² = 4 + vₖ; n + 1 terms; geometric sum. Picture: `FunctionPlot` of the sum model 10(1 − (1/2)ˣ⁺¹) with its asymptote.
- **Q3b** Fact: qⁿ → 0 when 0 < q < 1; (n + 1)/n → 1. Picture: `FunctionPlot` of (1/2)ˣ → 0 and of (x + 1)/x → 1.

### Solo sheet

No `curve_draw` step: the solo sheet shows its keypad lines and the picks' copy sentences.

### New for the app

Nothing. parallel batch: nothing new, defaults used.

- The owner's answer: parallel batch: nothing new, defaults used (2026-12-10).

## Pack E findings

1. 2.c: `seq_lines` line with ref = the formula in n, goal `u(n)`, `given`, `terms` mode: the bare copy «u(n) = √(4 − (7/4)(3/4)ⁿ)» is **credited** (not `skipped` as the free-mode line of 1.b is). The work is asked only by the step prompt.
2. As su2 finding 2: vₙ is unreadable in that line until a `knownWrong` with v(n) brings v in; the slip √(vₙ − 4) is never reached (negative under the root, `not_a_number`).
3. `valueSlips` of a limit step cannot be +∞: «lim Sₙ/n = +∞» and «= +inf» are `unreadable`. The slip used is 1 («∞/∞ = 1»).
4. As su1/su2: `seq_basic` gives 2 cards (borrowed keys `term`, `relation`); the lim ℓ line of 1.c is not judged (`fn_equiv`).

## Tutor notes

All pictures are in the help file (`src/content/help/bac2022c-st-ex3.json`, kinds `idea.picture` and `example.picture`); the exercise's own steps carry no component. Every plot uses the help sequence h₀ = 0, hₙ₊₁ = √(7hₙ² + 50)/3 (limit 5, wₙ = hₙ² − 25 of ratio 7/9) or a plain model (g = 6(1/2)ˣ, sum 10(1 − (1/2)ˣ⁺¹), (1/2)ˣ, (x + 1)/x), never the question's values.

- **b22st3Q1a (1.a, 0 < uₙ < 2 by récurrence).** Init 0 < u₀ = 3/2 < 2; heredity up: 0 < uₙ < 2 gives uₙ² < 4 (squaring keeps the order on positives), 3uₙ² + 4 < 16, √ is croissante, so uₙ₊₁ < √16/2 = 2; heredity down: 3uₙ² + 4 > 0 so uₙ₊₁ > 0. Picture: `FunctionPlot` of h(x) = √(7x² + 50)/3 on [0, 7] with the line y = 5 (in under the line, out under the line). Watch for squaring an inequality without saying uₙ > 0, for forgetting the /2, and for «16» not explained.
- **b22st3Q1b (1.b, the identity).** (√A/2)² = A/4, so uₙ₊₁² = (3uₙ² + 4)/4; then uₙ² = 4uₙ²/4 and subtract: (4 − uₙ²)/4. Picture: `FunctionPlot` of y = x² for the square card; `NumericTwin` comparing (7a² + 50)/9 − a² with (50 − 2a²)/9 for a = 1, 2, 5 (a check, not a proof). The bare copy of the goal is skipped. Watch for (3uₙ² + 4)/2 (the 2 not squared, known slip line), the square put under the root, and uₙ² subtracted from the numerator without the common denominator.
- **b22st3Q1c (1.c, croissante and convergente).** From 1.a, uₙ² < 4 so 4 − uₙ² > 0; with 1.b, uₙ₊₁² − uₙ² > 0; uₙ₊₁ − uₙ = (uₙ₊₁² − uₙ²)/(uₙ₊₁ + uₙ) with a positive sum, so > 0; croissante and majorée by 2, so convergente with 3/2 ≤ ℓ ≤ 2. Pictures: `FunctionPlot` of h with y = 5 (the sign card), y = x² on [−6, 6] (squares and order need positives), g(x) = 5 − 4(1/2)ˣ climbing under its asymptote 5 (the theorem). Watch for «a minus, so negative», «croissante so +∞» and «majorée by 2 so the limit is 2».
- **b22st3Q1d (1.c, the limit).** f(x) = √(3x² + 4)/2 is continue and uₙ₊₁ = f(uₙ), so ℓ = f(ℓ); on the board in x: √(3x² + 4)/2 = x ⇔ 3x² + 4 = 4x² ⇔ x² = 4 ⇔ x = 2 on [3/2, 2]; −2 is out, so lim uₙ = 2. Picture: `FunctionPlot` of h with its point at 5 and the lines y = 5, x = 5 (the fixed point). Watch for ℓ = f(u₀), keeping both roots, and keeping −2.
- **b22st3Q2a (2.a, vₙ géométrique).** vₙ₊₁ = uₙ₊₁² − 4 (change n into n + 1, the square stays); replace uₙ₊₁² from 1.b: (3uₙ² + 4)/4 − 4 = (3uₙ² − 12)/4 = (3/4)(uₙ² − 4) = (3/4)vₙ; v₀ = 9/4 − 4 = −7/4. Picture: `FunctionPlot` of g(x) = 6(1/2)ˣ with its points (each point the one before times the same number). Watch for vₙ₊₁ = uₙ₊₁ − 4, the ratio upside down (4/3, known slip line), and v₀ computed without squaring u₀.
- **b22st3Q2b (2.b, vₙ in n).** vₙ = v₀qⁿ = −(7/4)(3/4)ⁿ; check v₁ = −21/16. Picture: `FunctionPlot` of g(x) = 6(1/2)ˣ with its points. Watch for the exponent n + 1, the arithmetic formula v₀ + nq, and the minus of v₀ put inside the power.
- **b22st3Q2c (2.c, uₙ in n).** uₙ² = vₙ + 4; uₙ > 0 (1.a) so uₙ = √(vₙ + 4) = √(4 − (7/4)(3/4)ⁿ). Picture: `FunctionPlot` of y = x² with the points at −5 and 5 (two numbers, one square; keep the positive one). Watch for uₙ² = vₙ − 4, uₙ = √vₙ + 2, and ± kept. The bare copy of the formula is credited by the board (pack E finding), so ask for the √(vₙ + 4) step.
- **b22st3Q3a (3, Sₙ).** uₖ² = 4 + vₖ, so Sₙ = Σ4 + Σvₖ; from 0 to n there are n + 1 terms: Σ4 = 4(n + 1), Σvₖ = v₀(1 − (3/4)ⁿ⁺¹)/(1 − 3/4) = −7(1 − (3/4)ⁿ⁺¹). Picture: `FunctionPlot` of the sum model s(x) = 10(1 − (1/2)ˣ⁺¹) with its asymptote 10 and points. Watch for n terms instead of n + 1 (known slip line), the 4 dropped or counted once, and the arithmetic sum formula.
- **b22st3Q3b (3, lim Sₙ/n).** 0 < 3/4 < 1 so (3/4)ⁿ⁺¹ → 0; Sₙ/n = −7(1 − (3/4)ⁿ⁺¹)/n + 4 + 4/n; term by term: 0 + 4 + 0, so lim Sₙ/n = 4. Pictures: `FunctionPlot` of (1/2)ˣ going to 0 (the power), and of (x + 1)/x going to 1 (dividing by n). Watch for «∞/∞ = 1» (value slip), a power of 3/4 that «grows», and the limit of Sₙ (+∞) given instead of Sₙ/n.
