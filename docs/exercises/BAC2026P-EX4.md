# bac2026p-ex4

- Chapter: `4s-m.integrales` (Intégrales, year 4s, mathematiques)
- Subject: analysis
- Source: Examen du baccalauréat, session principale 2026, Mathématiques, Exercice 4 (6,5 points). Notes: `docs/bac/maths/2026-principale.md`, never the scan.
- Model in the app: `bac2022c-ex4` (a part built, the rest «Bientôt») and `4s-m-exp-ex1` (exponential limits, monotone table).
- Question-id prefix: `b26p4` (wave 1 batch, `docs/bac/maths/WAVE1_BATCH.md`).
- Stage: 1 to 3 pass (`check:exercise --stage 3 --fast`, 2026-12-04); ready to register. Generators: side-session notes folder, `b26p4-gen/`.

## Stage 0: the plan

### The exercise, in French as printed

Soit f la fonction définie sur ℝ par f(x) = √(1 + eˣ). On désigne par Γ la courbe représentative de f dans le plan rapporté à un repère orthonormé (O, i⃗, j⃗).

1. a) Calculer lim_{x→−∞} f(x). Interpréter graphiquement le résultat.
   b) Calculer lim_{x→+∞} f(x) et lim_{x→+∞} f(x)/x. Interpréter graphiquement le résultat.
2. a) Dresser le tableau de variation de f.
   b) Tracer, sur votre copie, la courbe Γ.

Dans la suite on pose, pour x ∈ ]1, +∞[, F(x) = ∫₀^{ln(x²−1)} g(t) dt où g(t) = √(1 + (f′(t))²).

3. Vérifier que g(t) = (2 + eᵗ)/(2√(1 + eᵗ)).
4. a) to f) (F′(x), F(√2), F(x), L = ∫₀^{ln 3} g, f = g + f′, an area).
5. a) to e) (g′(t), rectangle sums L_n, lim L_n = L).

The paper has no «Partie» headings. «Part A» here is questions 1 and 2 (the study of f, before «Dans la suite»). Questions 3 to 5 go on the paper with their wording and status «soon», under a heading «Suite : la fonction F» whose intro is the definition of F, as `bac2022c-ex4` does with its parts B and C.

### What is built (part A: questions 1 and 2)

The paper's question 1.b asks two limits, and 2.a needs f′(x), which the paper does not print. Each is split into app questions with the same label, as `4s-m-exp-ex1` does with its 1.a:

| App id | Label | Asked | Template | Uses | Cards (line = he writes, pick = he chooses) |
|---|---|---|---|---|---|
| `b26p4_1a` | 1.a | lim_{x→−∞} f(x), interpret | `fn_limit_lines` (expr `sqrt(1+e^x)`, name f, at −∞, value 1) | — | rewrite (pick: no forme indéterminée, 1 + eˣ → 1), limit (line), interpret (pick: asymptote y = 1 at −∞) |
| `b26p4_1b1` | 1.b | lim_{x→+∞} f(x) | `fn_limit_lines` (at +∞, value +∞) | — | rewrite (pick: no FI), limit (line), interpret (pick: the values grow without bound; the shape is read after f(x)/x) |
| `b26p4_1b2` | 1.b | lim_{x→+∞} f(x)/x, interpret | `fn_limit_lines` (body `f(x)/x`, goal `(e^(x/2)/x)*sqrt(e^(-x)+1)`, lemma `e^(x/2)/x`) | 1b1 | rewrite (line: the forme indéterminée ∞/∞ is lifted by √(1+eˣ) = e^{x/2}·√(e^{−x}+1) for x > 0), limit (line), interpret (pick: branche parabolique de direction (O, j⃗)) |
| `b26p4_2a1` | 2.a | f′(x) (first step of the table) | `fn_derivative` (target `e^x/(2sqrt(1+e^x))`, inner `e^x` of `1+e^x`) | — | rule (pick: (√u)′ = u′/(2√u)), inner (line u′(x)), derive (line f′(x)) |
| `b26p4_2a2` | 2.a | the table | `fn_variation` (no top: f is monotone) | 1a, 1b1, 2a1 | sign (pick f′ > 0), ends (pick: 1 at −∞, +∞ at +∞), table (pick) |
| `b26p4_2b` | 2.b | draw Γ | `fn_sketch` (no top) | 1a, 1b2, 2a2 | asymptote (pick: y = 1 at −∞), branch (pick, card key `symmetry` as in `4s-m-ln-ex1` ln1B5: the branche parabolique), curve (pick, card key `top`: the shape through (0 ; √2)), then the plot of Γ as an extra |

Every template above was built by the engine before writing (scratch run of `templateOf(...).build`): all six accept these arguments.

### The numbers (engine)

- lim_{x→−∞} f(x) = 1: `fn_limit_lines` confirms value `1`.
- lim_{x→+∞} f(x) = +∞: `fn_limit_lines` confirms `+inf`.
- lim_{x→+∞} f(x)/x = +∞: confirmed, with the goal `(e^(x/2)/x)*sqrt(e^(-x)+1)` equal to f(x)/x near +∞ and free of forme indéterminée, and the lemma lim e^{x/2}/x = +∞.
- f′(x) = eˣ/(2√(1 + eˣ)): `fn_derivative` checks it against the numeric derivative at five points; f′(x) > 0 for every x.
- f(0) = √2 ≈ 1,4142: not a fraction, so it cannot be a `\val` (`fnAt` gives exact fractions only). It is printed in the sketch's card and copy as √(1 + e⁰) = √2, as `4s-m-ln-ex1` prints its points.
- The official correction gives the same results for part A (1; asymptote y = 1; +∞; +∞, branche parabolique de direction (O, j⃗); f increasing from 1 to +∞). No difference with the engine in part A.

### Similar questions (sim_same, sim_twist)

- 1a: h(x) = √(4 + eˣ) at −∞ (→ 2); twist h(x) = √(1 + e^{−x}) at −∞ (→ +∞, no asymptote).
- 1b1: h(x) = √(4 + eˣ) at +∞ (→ +∞); twist h(x) = √(1 + e^{−x}) at +∞ (→ 1).
- 1b2: h(x)/x with h(x) = √(4 + eˣ) (→ +∞); twist h(x) = √(1 + x²), h(x)/x → 1 (no branche parabolique).
- 2a1: h(x) = √(4 + eˣ); twist h(x) = √(1 + e^{2x}).
- 2a2 and 2b: none (as the monotone table and the sketch of `4s-m-exp-ex1` / `4s-m-ln-ex1`).

### Clear for a medium student

- 1a: the fact that decides is eˣ → 0 at −∞, so 1 + eˣ → 1 and √ of it → 1. Picture: the curve of eˣ near −∞ (a model g(x) = eˣ + 3 in the help, never f).
- 1b1: eˣ → +∞, √ of a large number is large. Picture: √ grows without stop.
- 1b2: the forme indéterminée ∞/∞ is written as math; transform first (factor e^{x/2} out of the root), then read (e^{x/2}/x → +∞, √(e^{−x}+1) → 1). Picture: two models, one with h(x)/x → +∞ (branche parabolique verticale), one with a slanted direction.
- 2a1: chain rule for √u, u′ = eˣ; the √ two is the known slip.
- 2a2: the sign of a quotient of positives; the ends are 1a and 1b1.
- 2b: asymptote y = 1 on the left, steep rise on the right, through (0 ; √2).

### New for the app

Nothing. Parallel batch: nothing new, defaults used.

Questions 3 to 5 need wave 2 lines (F(x) = ∫ with a composed bound, primitives, integrals, rectangle sums): status «soon». Question 3 alone (a «Vérifier que» on g = √(1 + f′²)) could be a `fn_rewrite`, but it belongs to the F part and its g is defined through the integral's setting; left «soon» with the rest (default).

- The owner's answer: parallel batch: nothing new, defaults used (2026-12-04).

## Decisions

- 1.b split in two app questions (f at +∞, then f(x)/x), 2.a split in two (f′(x), then the table): one hard thing per step (D113 rule 7).
- The interpretation of 1.b is asked once, after f(x)/x (the paper asks it once for both limits).

## Open questions

- 2.a1 asks f′(x) though the paper does not print it as a question. Default: keep it (the table needs it on the copy).

## Tutor notes

English, for the AI teacher (`TUTOR_NOTES['bac2026p-ex4']`, `hybridOnly: true`), one per question; the coordinator copies them into `src/ai/packs/notes.ts` at stage 4.

- `b26p4_1a`: f(x) = √(1 + eˣ) at −∞. Decisive fact: eˣ → 0, so the radicand → 1 and the root → 1; no forme indéterminée. Typical slips: thinks eˣ grows at −∞, or forgets the 1 and answers 0 (`mut.b26p4_root_of_zero`), or calls y = 1 a vertical asymptote. Picture: `FunctionPlot` of a model k(x) = √(9 + eˣ) on [−6, 2] with an `asymptote` marker at 3 (never plot f itself near −∞), or of k(x) = eˣ on [−6, 2] for the decisive fact.
- `b26p4_1b1`: f at +∞. The radicand → +∞, so √ → +∞; no forme indéterminée (both terms positive). Slip: «the root slows it down to a number» (`b26p4_root_slows`). The shape at the right is read only after f(x)/x. Picture: `FunctionPlot` of k(x) = √x on [0, 16] with an `hline` it crosses, or k(x) = √(3 + eˣ).
- `b26p4_1b2`: f(x)/x at +∞, forme indéterminée ∞/∞. Transform first (one hard thing per step): for x > 0, √(1 + eˣ) = e^{x/2}·√(e^{−x} + 1), so f(x)/x = (e^{x/2}/x)·√(e^{−x} + 1); then read: e^{x/2}/x = ½·e^X/X with X = x/2 → +∞ and the root → 1. Conclusion with 1b1: branche parabolique de direction (O, j⃗). Slips: √(eˣ) = eˣ (`mut.b26p4_root_exp_half`), «x wins» (0), ∞/∞ = 1, direction (O, i⃗), oblique asymptote. Pictures: `FunctionPlot` of k(x) = √(eˣ) on [−1, 5] (root halves the exponent), k(x) = eˣ/x on [0.5, 6] (exponential beats x), k(x) = x² on [0, 4] (vertical-direction branch).
- `b26p4_2a1`: f′(x) (the paper does not print it; the table needs it). Rule (√u)′ = u′/(2√u) with u = 1 + eˣ > 0, u′ = eˣ, so f′(x) = eˣ/(2√(1 + eˣ)). Slips: forgetting the 2 (`mut.b26p4_sqrt_two_forgotten`), forgetting u′ (`mut.b26p4_chain_forgotten`), keeping the constant (`mut.constant_derivative_kept`). The derive line is a «given» line: the board wants the substitution written before the simplified result. Picture: `TangentSlope` of k(x) = √x at x0 = 4 or 1, and of k(x) = √(x² + 3) at x0 = 1 or 2.
- `b26p4_2a2`: the table. f′ > 0 on ℝ (eˣ > 0, root > 0): one arrow up from 1 (at −∞) to +∞ (at +∞), no value in the middle, no minimum. Slips: f′(0) = 0 (`b26p4_exp_can_vanish`), swapped ends (`mut.lim_wrong_point`), 0 at −∞. Picture: `FunctionPlot` of k(x) = eˣ on [−5, 2] (always above the axis) and of k(x) = √(9 + eˣ) on [−6, 4] (one rising arrow between its limits).
- `b26p4_2b`: drawing Γ. Asymptote y = 1 at −∞ only (Γ above it since 1 + eˣ > 1), branche parabolique (O, j⃗) at +∞, point (0 ; √2) since e⁰ = 1 (slip: f(0) = 1, `mut.exp_zero_is_zero`). Picture: the board's own extra plots f (`FunctionPlot` expr:sqrt(1+e^x) on [−6, 3] with the asymptote y = 1 and the point at 0) after the last card; in help use the model k(x) = √(9 + eˣ) with its asymptote at 3, and k(x) = x² for the branch.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
