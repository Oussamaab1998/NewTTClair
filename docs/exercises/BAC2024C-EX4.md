# bac2024c-ex4

- Chapter: `4s-m.fonction-exponentielle` (Fonction exponentielle, year 4s, mathematiques)
- Subject: analysis
- Source: Examen du baccalauréat, session de contrôle 2024, section Mathématiques, Exercice 4 (7 points). Notes: `docs/bac/maths/2024-controle.md`, never the scan.
- Model in the app: `bac2022c-ex4` (part A built, the rest «Bientôt»), `4s-m-exp-ex1` (exponential lines), `4s-m-ln-ex1` ln1B3 (proof chain, C1/D115).
- Question-id prefix: `b24c4`.
- Stage: 4 done (registered by the coordinator; play test 16 tests green; TUTOR_NOTES written; `check:exercise` says Ready, 2026-12-04). Next: stage 5 (simulator), by the coordinator.

## Stage 0: the plan

### The exercise, as printed

**A/** Soit f la fonction définie sur [0, +∞[ par f(x) = e^(1−√x) et (C) sa courbe représentative dans un repère orthonormé (O, i⃗, j⃗).

1. a) Vérifier que la droite d'équation y = 0 est une asymptote à la courbe (C).
   b) Montrer que lim_{x→0⁺} (f(x) − e)/x = −∞. Interpréter graphiquement le résultat.
2. a) Calculer f′(x) pour tout x > 0.
   b) En déduire que f est strictement décroissante sur [0, +∞[.
   c) Montrer que le réel 1 est l'unique solution dans [0, +∞[ de l'équation f(x) = x.
3. a) Dresser le tableau de variation de f.
   b) Tracer (C).
4. a) Montrer que f réalise une bijection de [0, +∞[ sur un intervalle J que l'on déterminera. On note f⁻¹ la fonction réciproque de f et (C′) sa courbe représentative dans le repère (O, i⃗, j⃗).
   b) Tracer la courbe (C′).
5. a) Montrer que pour tout x ∈ J, f⁻¹(x) = (1 − ln x)².
   b) Montrer que ∫₁^e (1 − ln x)² dx = 2e − 5.
   c) Calculer l'aire 𝒜 de la partie du plan limitée par la courbe (C) et les droites d'équations x = 0, x = 1 et y = 0.

**B/** Fₙ(x) = ∫₀ˣ tⁿ f(t²) dt (questions 1 to 4: F₁, a recurrence by parts, Fₙ ≤ e·n!, Lₙ = e·n!). Printed in full on the paper, status «soon».

### What is built

Part A, questions 1 to 5.a: ten board questions. Not built, on the paper with «Bientôt»: A.5.b and A.5.c (integrals: wave 2, no integral line yet) and all of part B (integrals, integration by parts, induction: wave 2). As in `bac2022c-ex4`, a built question is «available» and the rest «soon».

| App id | Paper | Template | Cards (L = line, P = pick, Pr = proof chain) | Uses |
|---|---|---|---|---|
| `b24c4_1a` | 1.a | `fn_limit_lines` at +∞, value 0 (no forme indéterminée) | terms P (1 − √x → −∞, so e^X → 0), limit L, interpret P (y = 0 at +∞) | — |
| `b24c4_1b` | 1.b | `fn_limit_lines` body (f(x) − e)/x at 0⁺, value −∞, `given`, goal e·(e^(−√x) − 1)/(−√x)·(−1/√x), lemma (e^(−√x) − 1)/(−√x) → 1 | rewrite L, limit L, interpret P (demi-tangente verticale at (0, e)) | — |
| `b24c4_2a` | 2.a | `fn_derivative`, target −e^(1−√x)/(2√x), inner (1 − √x)′ = −1/(2√x), exclude 0 | rule P (eᵘ)′ = u′eᵘ, inner L, derive L | — |
| `b24c4_2b` | 2.b | `fn_variation` (no top) | sign P (f′ < 0 on ]0, +∞[), ends P (f continue en 0), conclusion P (strictement décroissante sur [0, +∞[) | 2a |
| `b24c4_2c` | 2.c | `fn_variation` of g(x) = f(x) − x, top g(1) = 0 | sign P (g strictly decreasing: sum of two), top L (g(1) = 0), proof Pr (unique solution) | 2b |
| `b24c4_3a` | 3.a | `fn_variation` (no top) | sign P, ends P (f(0) = e, limit 0 at +∞), table P | 1a, 2b |
| `b24c4_3b` | 3.b | `fn_sketch`, top f(1) = 1 | asymptote P (y = 0), point L (f(1) = 1), shape P (vertical half-tangent at (0, e), decreasing, above the axis), then the plot (extra) | 1a, 1b, 2c, 3a |
| `b24c4_4a` | 4.a | `fn_variation` (no top) | sign P (continue et strictement décroissante), ends P (J = ]0, e]), proof Pr (the bijection, C22 `an.bijection`) | 1a, 2b, 3a |
| `b24c4_4b` | 4.b | `fn_sketch` of f⁻¹ (picks only) | symmetry P ((C′) is the image of (C) by the symmetry about y = x), asymptote P (x = 0 for (C′)), points P ((e, 0) with a horizontal half-tangent, (1, 1), (0, e) excluded), then the plot (extra) | 1a, 1b, 2c, 3b, 4a |
| `b24c4_5a` | 5.a | `fn_equiv` 1 − ln x ≥ 0 ⇔ x ≤ e on ]0, +∞[ | rewrite P (why the sign matters), solve L, proof Pr (shape `equiv`: f(y) = x ⇔ 1 − √y = ln x ⇔ √y = 1 − ln x ⇔ y = (1 − ln x)²) | 4a |

### Numbers (engine)

Every template above was built by the engine (`buildGraphFor`, 2026-12-04, probe in the scratchpad):
- 1a: lim_{+∞} f = 0, no forme indéterminée.
- 1b: (f(x) − e)/x at 0⁺ is 0/0; the goal e·(e^(−√x) − 1)/(−√x)·(−1/√x) has none; lemma (e^(−√x) − 1)/(−√x) → 1 is confirmed; limit −∞.
- 2a: f′(x) = −e^(1−√x)/(2√x) on ]0, +∞[, inner −1/(2√x).
- 2c: g(1) = e⁰ − 1 = 0 (the top node).
- 3b: f(1) = 1 (the top node).
- 5a: 1 − ln x ≥ 0 on ]0, e].
- Values not shown as `\val` because they are irrational: f(0) = e, J = ]0, e] (written as math, as `bac2026c-ex4` does for ln 2 − 1).
- Official correction: only «non vérifié» values; the engine (and Python) agree on all: −∞ in 1.b, f′, J = ]0, e]. Not built, checked in Python only: ∫₁^e (1 − ln x)² dx = 2e − 5 ≈ 0,4366 (agrees); 𝒜 = 2e − 4 ≈ 1,4366 u.a. (agrees). No correction error found.

### The fact that decides, the picture, the split (D113)

- 1a: 1 − √x → −∞, and e^X → 0 when X → −∞. Picture: a model exponential with its asymptote y = 2 (never y = 0).
- 1b: 0/0; write e^(1−√x) − e = e(e^(−√x) − 1) and divide by −√x to meet (eʰ − 1)/h → 1, the rest −e/√x → −∞. Picture: chords of a model curve getting steep near its first point (`SecantToTangent` or `FunctionPlot` of √ near 0). Split: rewrite, then read.
- 2a: (eᵘ)′ = u′eᵘ, (√x)′ = 1/(2√x). Picture: `TangentSlope` on a model e^(2−x/3).
- 2b: e^(…) > 0 and 2√x > 0, so f′ < 0; f continuous at 0 keeps 0 in. Picture: a model decreasing curve with its negative slope.
- 2c: g = f − x is a sum of two strictly decreasing functions, g(1) = 0, so 1 is the only zero. Picture: a decreasing model crossing the axis once.
- 3a: ends f(0) = e and 0 at +∞. Picture: a model decreasing curve with its two ends marked.
- 3b: asymptote y = 0, half-tangent vertical at (0, e), the point (1, 1) on y = x. Plot of f only after the last pick (extra).
- 4a: continuous + strictly monotone ⇒ bijection onto [lim, f(0)], open where the limit is not reached. Picture: a model decreasing curve and its image interval on the y-axis.
- 4b: (C′) is the mirror of (C) about y = x: asymptote y = 0 becomes x = 0, a vertical half-tangent becomes a horizontal one. Picture: `FoldSymmetry` or a model pair (eˣ and ln x) with y = x.
- 5a: solve f(y) = x for y; √y = 1 − ln x needs 1 − ln x ≥ 0, true because x ≤ e. Picture: the ln curve under y = 1 up to e.

### Owner's answer

Parallel batch: nothing new, defaults used (2026-12-04). The proof chain (C1), the reason library (C22) and every template are already in the app.

## Decisions

- 1.b keeps the class method (factor e, meet (eʰ − 1)/h with h = −√x) on the lim lines in x.
- 2.b and 3.a are two board questions on the same `fn_variation` graph (the paper asks both); 2.b stops at «strictement décroissante sur [0, +∞[», 3.a writes the table.
- 2.c uses g(x) = f(x) − x; uniqueness by a proof chain (g continuous, strictly decreasing, g(1) = 0), with the reasons `an.somme-monotones`, `an.solution-unique`/`an.monotone-ordre`.
- 5.a: the lines judge the condition 1 − ln x ≥ 0 on J (what makes √y = 1 − ln x legal); the solving chain is a proof of shape `equiv` with picked claims (the board's lines read one letter, x, so f(y) = x cannot be a line).

## Open questions

None.

## Tutor notes

- **1.a** (`b24c4_1a`): the exponent 1 − √x goes to −∞, so e^X goes to 0. Picture: a `FunctionPlot` of a model exponential with its horizontal asymptote marked (the help kinds). Component: `FunctionPlot` with an `asymptote` marker. The board's limit line checks the value 0, and −∞ is a named slip.
- **1.b** (`b24c4_1b`): this is the 0/0 rate at 0⁺. Factor out e and meet (eʰ − 1)/h → 1 with h = −√x; the rest is −e/√x → −∞. Picture: `SecantToTangent` on a √-like curve, where the chords get steep at the first point. Interpretation: a vertical half-tangent at A(0 ; e). The lim line is read only when the lemma fraction sits in its own brackets.
- **2.a** (`b24c4_2a`): (eᵘ)′ = u′eᵘ with u = 1 − √x, so u′ = −1/(2√x). Picture: `TangentSlope` on a model e^(2 − x/3). The derivative line must be a chain that ends at the target, because the product form alone is not credited.
- **2.b** (`b24c4_2b`): an exponential is > 0 and 2√x > 0, so f′ < 0 on ]0, +∞[. f is continuous at 0, so 0 stays in. Picture: a `FunctionPlot` of a decreasing model curve. All three steps are picks.
- **2.c** (`b24c4_2c`): g = f − x is a sum of two strictly decreasing functions, and g(1) = e⁰ − 1 = 0. Picture: `FunctionPlot` with `colorBySign`, a decreasing model that crosses the axis once. Proof chain (C1) with reasons `an.somme-monotones` and `an.solution-unique`/`an.monotone-ordre`; `an.tvi` is the trap.
- **3.a** (`b24c4_3a`): the table has f(0) = e and limit 0 at +∞. Picture: a model decreasing curve with both ends marked (`FunctionPlot` points). All steps are picks.
- **3.b** (`b24c4_3b`): asymptote y = 0, f(1) = 1 (a line: the point lies on y = x), and a vertical half-tangent at (0, e). The `FunctionPlot` of f comes only after the last pick (extra `x_plot`).
- **4.a** (`b24c4_4a`): continuous and strictly monotone give a bijection onto ]lim, f(0)] = ]0, e]. The bound is open where it is only a limit. Picture: a `FunctionPlot` of a decreasing model h(x) = 3/(x + 1) + 1 whose images fill ]1, 4]. The proof chain uses `an.bijection` and `q:1.a`; `an.tvi` is the trap.
- **4.b** (`b24c4_4b`): (C′) is the mirror of (C) about y = x. The asymptote y = 0 becomes x = 0, the vertical half-tangent at (0, e) becomes a horizontal one at (e, 0), and (1, 1) stays. Pictures: `FunctionPlot` pairs (eˣ / ln x, x² / √x) as one-curve models; there is no y = x mirror component. The plot of (1 − ln x)² comes after the last pick.
- **5.a** (`b24c4_5a`): solve f(y) = x for y. ln removes exp; √y = 1 − ln x needs 1 − ln x ≥ 0, and this is true on J because x ≤ e. Picture: a `FunctionPlot` of ln x under the line y = 1 up to e, and x² to show that squaring loses the sign. The board line is `fn_equiv`; the proof is shape `equiv` (picked claims, reasons `an.reciproque-caracterisation`, `an.exp-ln-reciproques`, `an.racine-carree`).

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
