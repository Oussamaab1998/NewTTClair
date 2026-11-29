# What the app needs to cover every Bac Maths exercise and chapter

Written 2026-11-29 from the 18 session notes in this folder (73 exercises, about 800 sub-questions) and from what the app has today. This is a plan only. Each capability gets its own plan file and the owner's yes before it is built (`docs/NEW_EXERCISE.md` rule 3: anything new for the whole app is approved once, built once).

## The idea: capabilities first, then exercises in bulk

The owner's proposal: build everything the app needs first, then build all the exercises. I agree, with three adjustments.

1. **Every capability ends with one real pilot exercise, fully built.** Never an engine without an exercise driving it. The limit and relation lines (D109) worked because ln and exp were built with them. A capability is "done" when its pilot plays on the simulator.
2. **Build in order of coverage, not chapter order.** The written proof is needed in every chapter, so it comes first.
3. **Bulk building starts per subject as soon as that subject's capabilities are done.** Parallel batches only work when nothing new is needed: batch rule 3 stops a session on anything new. So the 19 analysis exercises can go to a batch while the arithmetic engine is being built.

Why build first:
- About 75 % of the sub-questions need something the app does not have.
- An exercise built before its capability is built twice. `bac2022c-ex4` still shows parts B and C as « Bientôt ».
- Most of these capabilities also serve the other sections (Sc. exp., Tech, Info share ln, exp, integrals, complexes, probability, sequences) and the lower classes (`docs/exercises/COMPONENTS_NEEDED.md` already asks for GeometryCanvas, SequenceExplorer, ComplexPlane, InductionStepper…). So one build serves many exercises across sections and classes.

## Where the app stands

| Area | Today |
|---|---|
| Expression parser | Real numbers, `ln exp sqrt abs sin cos tan`, one-letter variables. No `i`, no ∫, no Σ, no ≡, no indices uₙ. |
| Analysis | `limit.ts`, `relation.ts`, `analysis.ts`; lines `fn_limit_lines`, `fn_relation`, `fn_equiv`, `fn_encadrement`, `fn_rewrite`, `fn_tangent`, `fn_derivative`; components FunctionPlot, LimitExplorer, VariationTableBuilder, TangentSlope, SecantToTangent, PointOnCurve, FoldSymmetry. |
| Probability | Complete for laws, trees, counting, binomial (many templates, ProbabilityTree, LawBuilder, BinomialExplorer…). |
| Complex numbers | `src/engine/complex.ts` is an empty stub. |
| Sequences | `src/engine/sequences.ts` is an empty stub. |
| Arithmetic, geometry, space | Nothing. `ExerciseSchema.subject` allows only `analysis` and `probability`. |
| Proofs | «Ma copie» sentence picks (D100), PlanCards, CardsPick. No proof chain. |

## What the papers ask (sub-questions by family)

| Family | Exercises | Share of sub-questions | Can be built today |
|---|---|---|---|
| Analysis (ln, exp, integrals) | 19 | ~38 % | the study of f in part A only |
| Transformations (similitudes, déplacements, isométries) | 19 | ~26 % | nothing |
| Arithmetic (divisibilité, Bézout) | 16 | ~17 % | nothing |
| Complex numbers | 10 | ~12 % | nothing |
| Probability | 8 | ~6 % | almost all |
| Space | 1 | ~1 % | nothing |

Across all families: «Montrer que» is 43 % of the questions, justifications 14 %, and constructions or curve drawing 8 %.

## The capabilities

Size is a rough guess in build sessions: S = 1, M = 2 to 3, L = 4 to 6, XL = 8 or more. Every new component also goes in the AI tool catalogue: the tutor drives components as tools, and the pinned catalogue hash changes on purpose.

### Foundations (every subject)

| # | Capability | What it does | Needed by | Size |
|---|---|---|---|---|
| C1 | **Proof chain** | Builds «Montrer que» answers as a chain of steps. Each step is a claim plus a reason. The claim is a written line checked by an engine (as today) or a picked sentence. The reason is a card: a theorem, a property, or « d'après la question 2a ». The engine checks the claims; each question lists its accepted reasons. It writes the copy in French, like «Ma copie». It extends D100 picks, PlanCards and CardsPick. | ~165 proof rows plus ~115 justifications, in every chapter | L |
| C2 | **New subjects in the app** | `subject` gets `arithmetic`, `complex`, `geometry`, `space`. Domain labels in picker and home (fr, ar-TN). Per-subject help and AI prompts, misconception files, `new-exercise --subject …`, `check:exercise` rules, play-test helpers. | every new subject | M |
| C3 | **Keypad, parser and renderer additions** | Done per subject, as each subject arrives: ∫ₐᵇ, Σ, n!, uₙ and indices, ⁿ√; ≡ [n], ℤ; `i`, z̄, \|z\|, arg, e^{iθ}; ∘, S₍AB₎, h(A,k), vectors. Each is a new parser node, a keypad row shown only on the steps that need it (like the lim rows), and LaTeX output. | all new lines | M, spread over phases |
| C4 | **Bac paper mode** | A « Bac » entry per branch, then year, then session, then the paper: 4 exercises with points, annexe pages drawn from data (not the scans), « Bientôt » on unbuilt exercises, progress per paper. Later: a timed exam simulation. Home already groups `bac<year><p\|c>` ids. Needs a mockup first. | all 73 | M |

### Analysis completion (19 exercises, plus the analysis chapters)

| # | Capability | What it does | Size |
|---|---|---|---|
| C5 | **Integrals** | Engine: numeric ∫ (Simpson), and a primitive checked by its derivative (F′ = f, never a symbolic integrator). Lines:<br>• primitive;<br>• integral value;<br>• integration by parts (pick u and v′, then lines);<br>• linearity;<br>• integrating an inequality (positivity, order) into a bound;<br>• area between two curves (position first);<br>• F(x) = ∫ₐˣ f(t)dt with F′ = f;<br>• a change of the bound (∫₀^{ln x}).<br>Components: AreaUnderCurve (shaded, a sweep of the bound) and RiemannSteps (2026 P). | L |
| C6 | **Sequences** | Fills the `sequences.ts` stub. Sequences given explicitly, by recurrence, by an integral (Iₙ = ∫fⁿ) or implicitly (αₙ with f(αₙ) = n). Probes for monotony, bounds and limits. Lines:<br>• uₙ₊₁ − uₙ sign;<br>• bound;<br>• limit by comparison or squeeze;<br>• Σ and telescoping;<br>• geometric sum;<br>• limits like n·Iₙ.<br>Induction as a guided proof (C1 + InductionStepper). Components: SequenceExplorer (points, cobweb) and InductionStepper. | L |
| C7 | **Reciprocal function** | A bijection from a continuous, strictly monotone f onto an image interval. f⁻¹ values; the explicit f⁻¹ by solving y = f(x); (f⁻¹)′ = 1/f′(f⁻¹); the symmetric curve about y = x (extends FoldSymmetry). | M |
| C8 | **Drawing and reading curves** | « Tracer (C) »: the student places key points, asymptotes and tangents on FunctionPlot, checked by those features. Reading a value or a sign off a given curve (2021 C, 2018 C). Extends FunctionPlot and PointOnCurve. | M |
| C9 | **Small analysis additions** | One-sided derivative and continuity, extension by continuity, f″ and inflection, α by the intermediate value theorem with a BisectionStepper. Mostly existing lines plus small templates. | S to M |

### Probability (8 exercises)

| # | Capability | What it does | Size |
|---|---|---|---|
| C10 | **Probability additions** | Conditional probability and Bayes lines, independence (also with parameters n, m as in 2024 C), the rank of the first success (geometric law), « smallest n such that » with ln. | S |

### Arithmetic (16 exercises, chapters divisibilité and Bézout)

| # | Capability | What it does | Size |
|---|---|---|---|
| C11 | **Arithmetic engine** | Integers (BigInt), gcd and Euclid steps, Bézout coefficients. Solves ax + by = c in ℤ² (general solution). Congruences mod n, residue tables, powers mod n and their cycle, Fermat, inverse mod n, systems mod a product (CRT), last digits, case split by residue. Every answer set is also brute-forced in a box, so the engine checks itself. | M |
| C12 | **Arithmetic lines and components** | Lines:<br>• a ≡ b [n] chain;<br>• residue table;<br>• Euclid ladder;<br>• the solution set (x = x₀ + bk, y = y₀ + ak, k ∈ ℤ);<br>• « si x ≡ r [n] alors … » cases.<br>Components: ModClock (residues on a circle, powers cycling), CongruenceTable, EuclidLadder, IntegerLattice (integer points on a line or a parabola, as in 2019 C and 2025 C). | L |

### Complex numbers (10 exercises, and 2 transformations exercises done in complex form)

| # | Capability | What it does | Size |
|---|---|---|---|
| C13 | **Complex engine** | A complex NumberSystem in the parser (`i`). Algebraic, trigonometric and exponential forms; modulus; argument mod 2π; conjugate. 2nd-degree equations with complex coefficients (square root of Δ). Maps z′ = f(z). Sets of points: \|z − a\| = r is a circle, arg conditions give half-lines, real or imaginary conditions. Alignment and right angles from a quotient, half-angle factorisation. A parameter θ or m is checked by sampling, like x today. | L |
| C14 | **ComplexPlane** | Points with their affixes, M dragged on a circle with a θ slider, z′ = f(z) moving with it, and loci traced (the LocusTracer mode). It shares the drawing core with C16. | M |

### Plane transformations (19 exercises, chapters isométries, déplacements, similitudes)

| # | Capability | What it does | Size |
|---|---|---|---|
| C15 | **Transformations engine** | Every figure is defined by exact coordinates. Every transformation is a complex map z ↦ az + b or a z̄ + b (it reuses C13). The engine:<br>• composes them;<br>• classifies them: translation, rotation, homothety, reflection, glide reflection, direct or indirect similitude;<br>• gives their elements: angle, ratio, centre, axis, vector;<br>• finds the map from two points and their images;<br>• gives images of lines and circles, and fixed points.<br>So a claim like « f est une rotation d'angle −π/6 » is computed, never trusted. | M |
| C16 | **GeometryCanvas** | Draws the exam figure from coordinates, with labels, and animates a transformation (the triangle moves to its image). It shows a composition step by step and highlights equal angles and lengths. Construction mode: the student builds « construire le point Ω » with simple tools, or picks the right construction steps. The lower classes need it for 36 exercises too. It is the largest UI piece, so it needs a mockup first. | XL |
| C17 | **Transformation reasoning** | Claims (f(B) = C, R = S₍OE₎∘S₍OB₎, « g est une similitude indirecte de rapport … ») checked by C15. A library of reason cards for C1: « un déplacement qui fixe un point est une rotation ou l'identité », « composée de deux symétries d'axes sécants », and so on. | M |

### Chapters with no bac exercise in 2018 to 2026 (needed for our own chapter exercises)

The launch bar is about 6 exercises in every chapter, so these chapters need their tools too.

| # | Chapter | Capability | Size |
|---|---|---|---|
| C18 | Géométrie dans l'espace (1 bac exercise) | Space engine: plane equations, parametric lines, spheres, intersections, distances, homotheties in space. Component: SolidViewer. | L |
| C19 | Équations différentielles | y′ = ay, y′ = ay + b, y″ + ω²y = 0. A solution is checked by substitution and the initial condition. Component: solution curves with an initial-condition slider (a slope field later). | M |
| C20 | Statistiques | Two-variable series, scatter plot, covariance, correlation, least-squares line, estimates. Components: ScatterPlot and StatsDistribution (both listed in COMPONENTS_NEEDED). | M |
| C21 | Coniques (inside 2 bac exercises) | Parabola, ellipse and hyperbola: focus, directrix, eccentricity, reduced equation, tangent. Component: ConicPlot. | M |

Primitives come with C5. Continuité, limites and dérivabilité are existing work plus C9. Suites réelles is C6. Isométries is C15 to C17.

## Added after the coverage audit (2026-11-29)

The audit ([audit/REPORT.md](audit/REPORT.md)) mapped all 803 sub-questions to the pieces above. With C1 to C21 alone, only 21 of 73 exercises had no gap, and 154 sub-questions (19 %) had none of the pieces able to handle them well. These new pieces and extensions close the gaps.

### New pieces

| # | Piece | What it does | Gap | Size | Before building |
|---|---|---|---|---|---|
| C22 | **Reason library** | One shared list of reason cards for C1, each with its French wording, the derja twin and the subject:<br>• analysis: TVI, bijection theorem, sum of continuous functions, mean value inequality…;<br>• arithmetic: Gauss, Fermat, «53 est premier»…;<br>• transformations: «un déplacement qui fixe un point…»;<br>• synthetic geometry: Thalès, Pythagore, inscribed angle, midpoint theorem, bisector, concyclic points.<br>A teacher reads it once. It is used in 180 sub-questions and 47 exercises. | X.reasons, G1 | M | a doc (the list) |
| C23 | **Integer parameters in lines** | n, k, m, p, a and d as declared integer parameters with their domain (n ≥ 2, p prime with p ≡ 2 [3], a ∈ ]0, 1[). A line is checked by sampling the function variable *and* the parameter, so xⁿ, t²ⁿ, Fₙ(x), C(n,k)·pᵏ, a sum with n terms, a congruence with a symbolic exponent, and limits like n·aⁿ → 0 all work. Nearly every part B or C of an analysis exercise needs it. | G5 | L | a doc |
| C24 | **Checking under a relation** | A named constant defined by its relation (α with f(α) = α, α e^α = 1), computed by the engine and used inside lines. Identities that only hold on a constraint (a² + b² = 1 + 2b) are checked on points that satisfy it. | G6 | M | a doc |
| C25 | **Oriented-angle and vector lines** | The notation (u⃗, v⃗) ≡ θ [2π], Chasles for angles and for vectors, the scalar product, and an angle equation modulo π kept in an interval. Lines are checked from the figure's coordinates (C15). | G2 | M | a small mockup (keypad row, how a line reads) |

### Pieces that grow

| Piece | Grows by | Gap |
|---|---|---|
| C1 proof chain | Proof by contradiction («supposons… absurde»), analyse then synthèse, double inclusion; an open question that accepts any right chain among several | G4 |
| C15 transformations engine | It becomes a **figure engine**. It also checks plain figure claims: midpoint, lengths, the nature of a triangle or quadrilateral, parallel, perpendicular, collinear, concyclic, inscribed angle, bisector, centroid, incentre. Figures with a non-special angle or a free width are checked on random instances; a claim can hold « for every position of A » | G1 (53 sub-questions, the biggest gap) |
| C16 GeometryCanvas | A construction toolkit: compass circle, transfer a length, copy an angle, a ray at a given angle, a bisector, divide a segment in a ratio, line ∩ circle, a free point dragged on a circle | G3 |
| C8 curves | Given curves used as rulers on an annexe, a curve sliding to y = φ(x + n), picking a region before computing an area (D120). After the second mapping: the ruler moves may borrow GeometryCanvas tools (length transfer, midpoint, ratio) when the question needs them (2018 C Ex3 4a, 2019 C Ex5 3b), and « tracer » also checks an infinite branch's direction, such as a parabolic branch towards (Ox) (2020 C Ex4 A2e) | G3, G8, G11 |
| C9 / E.limit | A change-of-variable step, the usual limits ln(1+h)/h and (eᵘ − 1)/u, branch readings (parabolic branch, vertical half-tangent) with their interpretation cards | G8 |
| C7 reciprocal | arctan as a named function in the parser (values, limits, derivative) | G7 |
| C13 complex | Equations in z and z̄, a 2×2 system in z and z̄ | G7 |
| C11 / C12 arithmetic | A residue table in two variables, two congruences in two unknowns, moduli that are not coprime, divisors of a prime power | G9 |
| E.equiv | Finding coefficients a, b, c by identification | G9 |
| C10 probability | An urn whose replacement depends on the first ball, the integer maximiser read from a graph | G10 |
| C5 integrals | An area by symmetry about y = x | G11 |
| C18 space | A family with a parameter λ, homotheties between two spheres | G12 |

## Order, pilots and what each phase unlocks

The four pilots are the four exercises of **2024 principale**, so the first complete paper in the app comes out of the pilots themselves.

| Phase | Capabilities | Pilot exercise | Exercises fully buildable after it (of 73) |
|---|---|---|---|
| 0 | C2 (plumbing), C1 with all its proof shapes, C22 reason library (analysis and arithmetic part), C4 mockup | C1 on an analysis «Montrer que» already in the app (`4s-m-ln-ex1`) | 7 (probability) |
| 1 | C5, C6, C7, C8, C9, C10, **C23** (integer parameters), **C24** (relations) | 2024 P Ex3 (ln, area by parts, aₙ = ∫fⁿ); C10 on 2024 C Ex3 (Bayes) | 27: all analysis and probability |
| 2 | C11, C12 with their extensions (+ C3 rows) | 2024 P Ex4 (5u − 53v = 24, system mod 265) | 43 |
| 3 | C13, C14 (+ z z̄ equations, C3 rows) | 2024 P Ex1 (complex numbers, θ on the unit circle) | 53 |
| 4 | C15 as the figure engine, C16 with its construction tools, C17, **C25** (angle and vector lines), C22 geometry reasons | 2024 P Ex2 (S = h∘R, indirect similitude) → **first complete paper**; then 2023 P Ex2 (the exercise with the most synthetic geometry) as a second pilot | 72 |
| 5 | C18, C19, C20, C21, C4 build | 2019 P Ex2 (space); one own exercise each for C19 to C21 | 73, plus every 4s-m chapter |

Bulk building runs behind the phases. Once phase 1's pilot passes, the other 18 analysis exercises and the probability ones go to a parallel batch, while phase 2 is being built. Each later subject's batch starts the same way. Recent years first (2026 → 2022, the launch bar), then 2021 → 2018.

## Risks and what keeps them small

- **Proofs are hard to check.** C1 never asks the engine to judge free text. The claims are lines or picks the engine can compute; the reasons are chosen from a list. A teacher reviews the reason lists.
- **GeometryCanvas can grow without end.** Start from the exam figures only (points, segments, circles, labels, one animated map). Free construction tools come after the pick-the-construction version works.
- **Parameters (θ, m, n).** They are checked by sampling, like x today. It is not a proof, which is the same known limit as today's lines (see `src/engine/expression/README.md`).
- **Corrections have errors** (see README). Values always come from the engine.
- **Every new line needs its derja and French twins and a teacher's reading**, as now.

## Questions for the owner (each with a default)

1. Start with C1 (proof chain), which is used by every chapter, before any new subject? Default: yes.
2. Use the four exercises of 2024 principale as the pilots? Default: yes. The pilots then add up to the first complete paper.
3. Let bulk batches start per subject as soon as that subject's pilot passes, rather than after every capability? Default: yes.
4. Build C18 to C21 (space, équations différentielles, stats, coniques) in phase 5, after the bac families? Default: yes. They have one bac exercise between them, but the launch bar needs their chapters.
5. Mockups to approve before building. Default: each one at the start of the phase that needs it.

## To prepare before the build starts (after the audit)

The plan is ready to build from when all of these exist and the owner has said yes to each.

| What | Kind | For | State |
|---|---|---|---|
| Proof chain, straight chain | mockup | C1 | done (canvas « MathClair · Proof chain (C1) »), waiting for the owner's yes |
| Proof chain, other shapes: ⇔, cases, induction, contradiction, analyse-synthèse, counter-example, two right routes | mockup, boards 9 to 15 on the C1 canvas | C1 | done 2026-11-29, waiting for the owner's yes (choices 6 to 9 on the canvas) |
| Reason library, all subjects (229 cards) | doc for a teacher, [C22_REASON_LIBRARY.md](C22_REASON_LIBRARY.md) + [C22_REASONS.md](C22_REASONS.md) | C22 | done 2026-11-29, waiting for the owner's yes and the teacher's reading |
| Integer parameters in lines | doc, [C23_INTEGER_PARAMETERS.md](C23_INTEGER_PARAMETERS.md) | C23 | done 2026-11-29, waiting for the owner's yes (2 questions) |
| Checking under a relation | doc, [C24_RELATIONS.md](C24_RELATIONS.md) | C24 | done 2026-11-29, waiting for the owner's yes (1 question) |
| Bac paper mode | mockup, canvas « MathClair · Bac des années précédentes (C4) », https://claude.ai/artifact/4CSqask6FoCLqpR7zBbtJx | C4 | done 2026-11-29, waiting for the owner's yes (6 choices on the canvas) |
| ComplexPlane | mockup, canvas « MathClair · Nombres complexes (C14) », https://claude.ai/artifact/U6ifLXUyhaSR3grHUfkNdx | C14 | done 2026-11-29, waiting for the owner's yes (4 choices on the canvas) |
| GeometryCanvas with the construction tools and the figure claims | mockup, canvas « MathClair · Transformations (GeometryCanvas) », https://claude.ai/artifact/6BsDfKLZE81gWYTPW5hHFV | C15, C16, C17 | done 2026-11-29, waiting for the owner's yes (5 choices on the canvas) |
| Angle and vector lines | mockup, board 4 of the GeometryCanvas canvas | C25 | done 2026-11-29 (angle lines; vector lines use the same keys), waiting for the owner's yes |
| Region picker for areas, curves as rulers | mockup, canvas « MathClair · Aires et courbes (C8) », https://claude.ai/artifact/6uePpzzjFyEPnMzwwQREcd | C8 | done 2026-11-29, waiting for the owner's yes (3 choices on the canvas) |

Then the gap rows are mapped once more with the new ids (CATALOGUE « Added after the audit »), to confirm nothing is left. **Done 2026-11-29:** 149 of 154 covered, the 5 partial ones closed by small additions the same day; every one of the 803 sub-questions now has a piece (audit/REPORT.md, « Second mapping »). Every item of this list is approved (D115 to D120): the plan is ready to build from.
