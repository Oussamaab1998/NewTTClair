# Bac des années précédentes · Section Mathématiques (2018 to 2026)

Preparation for the app's « Bac » section, Math branch first. Nothing is built yet. This folder holds one note file per exam session plus this index, so a later build session can turn any official exercise into an app exercise without re-reading the scans.

- Written 2026-11-29 from the PDFs in `~/Downloads` (`math-<yy>-<c|p>.pdf`, `correction-math-<yy>-<c|p>.pdf`). The papers are scans with no text layer. Their pages were rendered to images and read one by one.
- Every file is `reviewed: false`. The transcriptions must be checked against the PDF, and the derja later by a teacher.
- Each note file has: the full wording in French (math in LaTeX), a table of every sub-question (type of answer, method, expected answer, what the app needs), notes (difficulty, links, classic pattern), and, where a correction exists, the method in our own words plus the errors found in it.
- Answers marked « non vérifié » were computed by the note writer (python checks) because no correction exists. At build time they come from the engine, as always (hard rule 1).

## The 18 sessions

| Year | Principale | Contrôle | Correction |
|---|---|---|---|
| 2026 | [2026-principale](2026-principale.md) | [2026-controle](2026-controle.md) | none |
| 2025 | [2025-principale](2025-principale.md) | [2025-controle](2025-controle.md) | none |
| 2024 | [2024-principale](2024-principale.md) | [2024-controle](2024-controle.md) | none |
| 2023 | [2023-principale](2023-principale.md) | [2023-controle](2023-controle.md) | none |
| 2022 | [2022-principale](2022-principale.md) | [2022-controle](2022-controle.md) | both |
| 2021 | [2021-principale](2021-principale.md) | [2021-controle](2021-controle.md) | both |
| 2020 | [2020-principale](2020-principale.md) | [2020-controle](2020-controle.md) | none |
| 2019 | [2019-principale](2019-principale.md) | [2019-controle](2019-controle.md) | both |
| 2018 | [2018-principale](2018-principale.md) | [2018-controle](2018-controle.md) | **none**: the two « correction-math-18 » files are the exam retyped, with no solutions |

Only 6 sessions out of 18 have a real correction (2019, 2021, 2022). The 2018 "corrections" are still useful: they give a clean typed copy of the wording.

## How a Bac Maths paper is built (what 18 papers show)

**Shape.** 4 exercises for 20 points, 4 hours (2019 contrôle has 5). The paper always has one big analysis exercise and one plane-transformations exercise. The other two slots are filled like this:

| Slot | Principale (9 papers) | Contrôle (9 papers) |
|---|---|---|
| Analysis (ln, exp or integrals), 6 to 7.5 pts | 9 of 9 (2021 has two) | 9 of 9 |
| Transformations (similitudes, déplacements), 4.5 to 6 pts | 9 of 9 | 9 of 9 (2019 has two) |
| Arithmetic (divisibilité, Bézout), 3 to 5.5 pts | 9 of 9 | 7 of 9 |
| Complex numbers, 3 to 5 pts | 7 of 9 | 3 of 9 |
| **Probability**, 3 to 5 pts | **0 of 9** | **8 of 9** |
| Space geometry | 1 (2019) | 0 |

So: **in 9 years, probability never came in the session principale, and it came in every contrôle except 2021.** The principale's fourth slot is complex numbers (7 times), or space geometry (2019) or a second analysis exercise (2021). Statistics, coniques (as a main topic), équations différentielles: never.

**Questions.** About 800 sub-questions in all. Their types: « Montrer que » 43 %, a value to find 24 %, a justification 14 %, a set or equation to solve 6 %, a construction on the figure 5 %, a curve to draw 3 %, a probability law 2 %, a variation table 2 %. A student must mostly *prove* things. An app that only checks final values would cover about a quarter of the paper.

**The analysis exercise** (19 exercises: ln 8, exp 7, integrals 4). It is almost always in three steps:
1. Study a function f (sometimes after an auxiliary g that gives a sign or an inequality): limits, asymptotes, derivative, variation table, tangent, α by the intermediate value theorem, a curve to draw (often on the annexe).
2. A reciprocal function f⁻¹ (8 of 19) or a function defined by an integral F(x) = ∫ f (most of the others), then an area.
3. A sequence: almost always integrals Iₙ = ∫ fⁿ or ∫ tⁿ…, with monotony, a bound, integration by parts, induction, and a final limit (often of n·Iₙ, a sum, or a Riemann sum).

**The transformations exercise** (19). A figure is given, often on an annexe page to return. It starts with a rotation, often written as two reflections, then a direct similitude defined by two points and their images: find the angle, the ratio, the centre (by fixed points or with complex numbers). It ends with an indirect similitude or a glide reflection: its centre and axis, and constructions on the figure. Images of lines, circles or triangles are asked along the way.

**The arithmetic exercise** (16). Solve au − bv = c in ℤ² (a particular solution, then Gauss), a table of residues (squares or cubes mod 7, mod 5…), Fermat's little theorem, a system of congruences solved modulo a product (209, 265, 145, 377…), last digits of a big power, a gcd that depends on n.

**The complex-numbers exercise** (10, 3 to 5 pts). A 2nd-degree equation (one root given, or a parameter e^{iθ} or m), the exponential form, points on the unit circle with a parameter θ, constructions on the annexe, a locus (circle or line), the half-angle factorisation e^{iθ} − 1 = 2i sin(θ/2) e^{iθ/2}, a right or isosceles triangle condition.

**The probability exercise** (8, contrôle only). An urn with numbered balls drawn at the same time (law of the sum or the product), a tree, conditional probability or Bayes, a repetition (binomial law), « the smallest n such that… » solved with ln, sometimes a geometric rank or an expectation read on a graph.

## Chapter map

Main chapter first; the note file lists the other chapters each exercise uses. ★ = already in the app.

### Analysis (19)
| Chapter | Exercise | Pts | Theme |
|---|---|---|---|
| fonction-logarithme | [2026 C Ex4](2026-controle.md) | 7 | ln(x+1) − ln x − 1/x, areas Aₙ, nAₙ → 1, Sₙ/ln n → 1 |
| fonction-logarithme | [2025 P Ex4](2025-principale.md) | 6 | ln x/(1 − ln x) extended at 0, inflection, Uₙ = ∫fⁿ → 0 |
| fonction-logarithme | [2024 P Ex3](2024-principale.md) | 7 | x − (x − 1) ln(x + 1), α ≈ 1.346, area by parts, aₙ = ∫fⁿ |
| fonction-logarithme | [2023 P Ex4](2023-principale.md) | 6.5 | √x(1 − ln x), tangent, Gₙ = Hₙ, Uₙ, sum Sₖ |
| fonction-logarithme | [2022 P Ex4](2022-principale.md) | 6.5 | 1/ln x, fixed point α ≈ 1.763, Uₙ, induction on Sₙ |
| fonction-logarithme | [2021 P Ex3](2021-principale.md) | 6 | (1 + ln x)/x, translated curves, αₙ → 1/e |
| fonction-logarithme | [2020 C Ex4](2020-controle.md) | 6 | x ln(1 + x)/(1 + x), integrals G and Fₙ, nVₙ |
| fonction-logarithme | [2018 C Ex3](2018-controle.md) | 7 | auxiliary g, 1/(1 + x ln x), integral F, αₙ/n → 1 |
| fonction-exponentielle | [2025 C Ex2](2025-controle.md) | 7 | x eˣ/(1 + x), reciprocal, αₙ = f⁻¹(n), Iₙ |
| fonction-exponentielle | [2024 C Ex4](2024-controle.md) | 7 | e^{1−√x}, reciprocal, area 2e − 4, Fₙ, Lₙ = e·n! |
| fonction-exponentielle | [2023 C Ex3](2023-controle.md) | 7 | e^{−1/(x+1)}, right derivative, reciprocal, n·uₙ → 1/e |
| fonction-exponentielle | [2022 C Ex4](2022-controle.md) ★ part A | 7 | eˣ/(1 + e²ˣ), F = tan⁻¹ − π/4, area, Iₙ (app: `bac2022c-ex4`, parts B and C not built) |
| fonction-exponentielle | [2021 C Ex4](2021-controle.md) | 7.5 | g = x eˣ read on a graph, f = g − g², area by parts, Jₙ |
| fonction-exponentielle | [2020 P Ex4](2020-principale.md) | 7 | 1/√(1 + e²ˣ), reciprocal, ∫fᵏ, telescoping sum |
| fonction-exponentielle | [2019 C Ex5](2019-controle.md) | 5.5 | e^{−1/(2x²)}, reciprocal, inflections, volume V(n) |
| integrales | [2026 P Ex4](2026-principale.md) | 6.5 | √(1 + eˣ), F by an integral (arc length), Riemann sums |
| integrales | [2021 P Ex4](2021-principale.md) | 4.5 | F, G with e^{−√t}, by parts, area 6/e − 2 |
| integrales | [2019 P Ex4](2019-principale.md) | 6 | √(1 − e^{−x}), reciprocal −ln(1 − x²), uₙ → ln(3/2) |
| integrales | [2018 P Ex3](2018-principale.md) | 7 | x ln x, area, uₙ and vₙ by parts, αₙ → 1 |

### Plane transformations (19)
| Chapter | Exercise | Pts | Theme |
|---|---|---|---|
| similitudes | [2026 C Ex1](2026-controle.md) | 6 | glide reflection, g = h(A,2)∘f, locus of the centre Ω |
| similitudes | [2026 P Ex1](2026-principale.md) | 5.5 | rotation, glide reflection, similitude centre O (π/6, (1 + √3)/2) |
| similitudes | [2025 P Ex1](2025-principale.md) | 5 | rhombus, similitude (π/2, √3), indirect g = S(AF)∘f |
| similitudes | [2024 P Ex2](2024-principale.md) | 5 | S = h∘R, S∘S∘S, indirect g, equilateral KEF |
| similitudes | [2023 P Ex2](2023-principale.md) | 6 | rotation π/3, S∘f⁻¹ is a homothety, centre of S |
| similitudes | [2023 C Ex1](2023-controle.md) | 5 | rectangle with angle π/8, R, S, h, indirect S′ |
| similitudes | [2022 P Ex2](2022-principale.md) | 5 | similitude of angle −5π/6, centre by complex numbers |
| similitudes | [2022 C Ex1](2022-controle.md) | 5.5 | R = S(OE)∘S(OB), f = h∘R, indirect g |
| similitudes | [2020 C Ex1](2020-controle.md) | 5 | equilateral triangle, centre B, σ = S∘S(AB) |
| similitudes | [2019 P Ex1](2019-principale.md) | 5 | circles, rhombus, centre H, conjugated similitude |
| similitudes | [2019 C Ex2](2019-controle.md) | 4.5 | indirect similitude in complex form, sequence of points |
| similitudes | [2018 P Ex1](2018-principale.md) | 5 | right triangle, f = h∘R, images of lines |
| similitudes | [2018 C Ex1](2018-controle.md) | 5 | rotation, glide reflection, φ = g∘h∘f |
| deplacements | [2025 C Ex3](2025-controle.md) | 5 | rotation −π/6 and its centre, g = f∘S(AC) |
| deplacements | [2024 C Ex2](2024-controle.md) | 5 | anti-displacements in a rectangle, rotation −5π/8 |
| deplacements | [2021 P Ex1](2021-principale.md) | 5.5 | rectangle, rotation π/6, f⁻¹∘g = S(OA) |
| deplacements | [2021 C Ex2](2021-controle.md) | 5 | two equilateral triangles, r₁, r₂, glide reflection |
| deplacements | [2020 P Ex1](2020-principale.md) | 5 | rotations π/2, square, glide reflections |
| isometries-du-plan | [2019 C Ex1](2019-controle.md) | 3 | true/false on compositions |

### Arithmetic (16)
| Chapter | Exercise | Pts | Theme |
|---|---|---|---|
| divisibilite | [2026 P Ex3](2026-principale.md) | 4 | Uₙ₊₁ = 3Uₙ² − 1 mod 10, 2x − 5y = 1 |
| divisibilite | [2025 P Ex3](2025-principale.md) | 4.5 | 5u − 29v = 16, Fermat, a³ ≡ 3 mod 145 |
| divisibilite | [2023 C Ex4](2023-controle.md) | 4 | squares mod 7, Pₙ(x) ≡ 0 mod 7 |
| divisibilite | [2022 P Ex3](2022-principale.md) | 5.5 | 19u + 11v = 1, x² ≡ x mod 209 |
| divisibilite | [2022 C Ex3](2022-controle.md) | 4 | x³ ≡ 1 mod p, mod 43 |
| divisibilite | [2021 P Ex2](2021-principale.md) | 4 | 21ⁿ ≡ 1 + 20n mod 100, last digits of 2021²⁰²¹ |
| divisibilite | [2021 C Ex1](2021-controle.md) | 3 | mod 6, a³ ≡ a, induction, system |
| divisibilite | [2020 P Ex3](2020-principale.md) | 4 | 2·5ⁿ + 7 mod 8 and 1000, gcd |
| divisibilite | [2020 C Ex2](2020-controle.md) | 4 | cubes mod 7, x³ + y³ = 9990 |
| divisibilite | [2019 P Ex3](2019-principale.md) | 5 | 29x − 13y = 6, Fermat, system mod 29 and 13 |
| divisibilite | [2018 P Ex4](2018-principale.md) | 5 | 2^{2m} + 3^{2n} = q², mod 8 and 16 |
| identite-de-bezout | [2026 C Ex3](2026-controle.md) | 3 | 13x − 9y = 4, gcd by k mod 4 |
| identite-de-bezout | [2025 C Ex4](2025-controle.md) | 4 | 5u − 3v = 1, parabola with no integer point |
| identite-de-bezout | [2024 P Ex4](2024-principale.md) | 3.5 | 5u − 53v = 24, x ≡ 133 mod 265 |
| identite-de-bezout | [2023 P Ex3](2023-principale.md) | 3 | (a² + a − 1)x − (a + 2)y = 1, inverse mod |
| identite-de-bezout | [2019 C Ex4](2019-controle.md) | 4 | line of two planes, its integer points |

### Complex numbers (10)
| Exercise | Pts | Theme |
|---|---|---|
| [2026 P Ex2](2026-principale.md) | 4 | roots m and 1/m, tangents meet on the x-axis |
| [2025 P Ex2](2025-principale.md) | 4.5 | equation, rotation of centre B, FA + FB + FC = EC |
| [2024 P Ex1](2024-principale.md) | 4.5 | root 2/√3, points with θ, MNQ right-angled |
| [2024 C Ex1](2024-controle.md) | 4 | equation, indirect similitude in complex form, image of a circle |
| [2023 P Ex1](2023-principale.md) | 4.5 | z′ = (iz + 2)/(z − i), sets of points |
| [2022 P Ex1](2022-principale.md) | 3 | z = ±2 + e^{iθ}, largest area at θ = π/2 |
| [2021 C Ex3](2021-controle.md) | 4.5 | z² + z + 1/3 = 0, z³, collinear vectors |
| [2020 P Ex2](2020-principale.md) | 4 | point on a circle, projection, locus of N |
| [2018 P Ex2](2018-principale.md) | 3 | equation in e^{iθ}, isosceles triangle |
| [2018 C Ex4](2018-controle.md) | 5 | z′ = (z + i)/(z − i), Q on an ellipse |

### Probability (8, all contrôle)
| Exercise | Pts | Theme |
|---|---|---|
| [2026 C Ex2](2026-controle.md) | 4 | binomial, rank of first success, E(Y) by a derivative, limit 9/8 |
| [2025 C Ex1](2025-controle.md) | 4 | urn −1, −1, 0, 0, 1, sum, conditional, smallest n = 21 |
| [2024 C Ex3](2024-controle.md) | 4 | replacement depends on the colour, Bayes, independence when 2n = 3m |
| [2023 C Ex2](2023-controle.md) | 4 | die then 2 or 3 cards, P(A\|B) = 15/19, E(X) |
| [2022 C Ex2](2022-controle.md) ★ | 3.5 | urn −1, 0, 0, 1, 2, product, binomial (app: `bac2022c-ex2`, complete) |
| [2020 C Ex3](2020-controle.md) | 5 | two urns, a ball moves, tree, geometric law |
| [2019 C Ex3](2019-controle.md) | 3 | defective parts, tree, binomial |
| [2018 C Ex2](2018-controle.md) | 3 | fair and biased coins, law of Xₙ, max of E read on a graph |

### Space geometry (1)
[2019 P Ex2](2019-principale.md), 4 pts: sphere, circle in z = 1, family S_λ, homotheties.

## Errors found in the corrections

Each one is in its session file, with the right value checked in Python. The big ones:
- 2022 C Ex2: V(X) printed 8.9, right value 0.89 (already known).
- 2022 C Ex4 C2b: a false equality, π/(4(n+1)) = F(e)/(n+1); the conclusion is still right.
- 2022 P Ex4: vertical asymptote given as x = 0, it is x = 1; the variation table starts at 0 instead of 1.
- 2021 C Ex3: z_D written i/√3 instead of i/(3√3). 2021 C Ex1: the solution set reuses one k for x and y.
- 2021 P Ex1: OD = ½OA is false. 2021 P Ex3: "φ strictly decreasing on ]0, +∞[" is false (only on [1, +∞[).
- 2019 C Ex5 5d: V(n) ≤ π(n − √n) is false; the right bound is V(n) ≤ πn.
- 2019 P Ex2 3c: the two homothety centres are swapped.

So a correction is a hint, never a source of values: the engine decides (hard rule 1).

## What the app can do with them today

The app has lines for analysis (limits, derivatives, variation tables, relations, tangents) and for probability (laws, trees, counting). Nothing yet for integrals, sequences, complex numbers, arithmetic, transformations, or constructions on a figure.

| Family | Exercises | Buildable now | Missing |
|---|---|---|---|
| Probability | 8 (1 done) | the 7 others, almost fully | Bayes / conditional pick, geometric rank, read a max on a graph (2018) |
| Analysis | 19 (1 part done) | part A of each (the study of f) | integrals (by parts, bounds), reciprocal function, sequences (induction, limits), drawing a curve |
| Arithmetic | 16 | none | a new subject: congruence tables, Bézout / Gauss solving, Fermat, systems mod a product |
| Complex numbers | 10 | none | a new subject: algebraic and exponential forms, equations, loci, points on a figure |
| Transformations | 19 + 1 space | none | a geometry board: points, rotation / similitude elements (angle, ratio, centre, axis), constructions |

## Build plan (to start when the current exercise batch is finished)

The full list of engines and components needed, in phases with pilot exercises, is in [CAPABILITIES_PLAN.md](CAPABILITIES_PLAN.md). The waves below are the content order.

Ids follow `docs/NEW_EXERCISE.md`: `bac<year><p|c>-ex<n>` (for example `bac2024p-ex3`). The home screen already groups `bac2024p…` ids into an exam session. Each exercise is built in its own session, as usual.

1. **Wave 1, no new engine (about 26 exercises).**
   - The 7 probability exercises left.
   - Part A of the 19 analysis exercises, with parts B and C shown on the paper as « Bientôt », the way `bac2022c-ex4` does today.
   - Order: 2026 → 2022 first (the owner's launch bar is the last 5 years), then 2021 → 2018.
2. **Wave 2, integral and sequence lines.** Integration by parts, bounding an integral, F(x) = ∫, f⁻¹ and its derivative, sequence monotony, induction, limits of sequences. This finishes parts B and C of all 19 analysis exercises. It is the biggest share of the paper's points (6 to 7.5 out of 20 every time).
3. **Wave 3, arithmetic (16 exercises).** It is the easiest new subject for the engine: every answer can be checked by brute force, with no figure. It is in 16 of 18 papers.
4. **Wave 4, complex numbers (10).** An algebra engine plus a simple figure (points on a circle, a θ slider).
5. **Wave 5, transformations (19 + space).** It is the hardest: a geometry board with constructions. It is also in every paper, so it can't stay out for long. It needs a mockup and the owner's yes first.

Size: 73 exercises and about 800 sub-questions. At today's rate (17 to 18 app questions per exercise, one session each), the whole section is roughly 1,200 to 1,400 app questions.

## Questions for the owner (each with a default)

1. **Show a full paper even when some exercises are not built?** Default: yes. The session page shows all 4 exercises; unbuilt ones say « Bientôt ».
2. **Order: wave 1 first (probability + part A), or finish whole papers (2026 P first, all 4 exercises)?** Default: wave 1. Whole papers need three new subjects first.
3. **Keep the PDFs out of git?** Default: yes. About 30 MB of scans; the notes here are enough for building, and the source path is in each file.
4. **Which new subject comes first after analysis: arithmetic or transformations?** Default: arithmetic (simpler engine, no figure, in 16 of 18 papers).
5. **Annexe constructions** (« construire le point… » on the returned page, 44 sub-questions): default for now: the app shows the finished construction step by step and asks the student to pick the right step, until the geometry board exists.
