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

#### Probability pieces (D126), built 2026-12-04

These are shared templates for the wave 1 probability writers. Every ask has 3 to 5 cards, as a method step needs; a test runs each one through the schema and the expander. All values come from the engine, and every content mistake throws when the graph is built. Tests: `src/method/d126Pieces.test.ts`. New slip words are in `methodMutations.law` and `methodMutations.draws` (`reviewed: false`).

**Trees**

- **`draw_tree`, `ask: "first"`**: the colour of the first ball. Cards `event` (a pick), `first` (node `first_r` or `first_b`) and `check` (node `first_sum`: the two branches of the first draw add up to 1, written as a sum; slips `colours_ratio`, `one_ball_for_colour`). Args are those of `draw_tree`, plus `event` (the paper's letter, default `B`). Accepted forms are the branch, 1 − the other colour, or the sum of the outcomes that start with that colour. Slips: `colours_ratio`, `one_ball_for_colour`, `one_path_only`. Example, 2026 C Ex2 1: `{ask:"first", value:0, reds:2, blacks:1, replacement:true, event:"B"}` gives 1/3.
- **`tree_from_urn`**: one ball is marked (A), and the second draw (F) is a ball of the same kind.
  - Args:
    - `ask`: `branches`, `total` or `bayes`;
    - `marked` and `others`: the ball counts;
    - `putBack`: `after_a`, `after_na`, `always` or `never`;
    - `events`: the paper's letters, default `["A","B"]`.
  - Labels use the bac notation `p(B/A)` and `p(\overline{A} \cap B)`.
  - Cards and nodes:
    - `branches`: cards `first`, `after_a`, `after_na`, `tree`; nodes `a`, `f_given_a`, `f_given_na`.
    - `total`: cards `a_and_f`, `na_and_f`, `f`.
    - `bayes`: cards `which` (a pick), `formula` and `result`, node `a_given_f`.
  - Slips:
    - the urn: `colours_ratio`, `one_ball_for_colour`;
    - putting balls back: `removal_assumed`, `replacement_assumed`, `colour_not_removed`, `total_not_reduced`, `marked_ball_removed`;
    - paths: `adds_along_path`, `branch_for_path`, `first_branch_for_path`, `lower_branch_like_upper`;
    - the total: `one_path_only`, `adds_branches_for_total`, `multiplies_paths`;
    - Bayes: `condition_for_reverse`, `reverses_condition`, `intersection_for_conditional`, `quotient_upside_down`, `multiplies_instead_of_divides`.
  - Example, 2024 C Ex3: `{marked:2, others:8, putBack:"after_a", ask:"bayes"}` gives p(A/B) = 9/49, from p(A) = 1/5, p(B/A) = 1/5, p(B/Ā) = 2/9 and p(B) = 49/225.
  - Limit: B is always the same kind of ball as A.

**Laws** (numbered-ball urn, args as in `num_law`: `balls`, `k`, `valueFn`)

- **`num_law_event`**: an event of X read on its law.
  - Args: `values` (the values of X in the event) and `label`.
  - Cards: `compare` (a pick: where the bound, E(X) = −0,4, sits among the values on the line), `values` (a pick: which values are in the event), then `sum`, node `event`. The engine's `probability` cross-checks the result.
  - Slips: `law_event_extra_value`, `law_event_missing_value`, `confuses_event_and_complement`.
  - Example, 2025 C Ex1 2c: `{balls:[-1,-1,0,0,1], valueFn:"sum", values:[-2,-1], label:"p(X \\le E(X))"}` gives 1/2.
- **`num_conditional`**: P(A/B) = P(A ∩ B)/P(B).
  - Args:
    - `event` and `given`: engine events;
    - `reuseGiven`: true when P(B) was found earlier;
    - `eventName` and `givenName`: the names shown in labels.
  - Cards: `inter`, `given`, `quotient`.
  - Slips: `event_for_intersection`, `multiplies_instead_of_divides`, `quotient_upside_down`, `reverses_condition`, `intersection_for_conditional`.
  - Example, 2025 C Ex1 3: `{event:{id:"value_eq",args:{value:0}}, given:{id:"all_equal"}, reuseGiven:true, eventName:"(X = 0)", givenName:"M"}` gives 1/2.
- **`num_repeat_mean`, `ask: "mean"`**: E(X) = np asked alone.
  - Args: `p` (a line in n). Cards: `type` (a pick: binomial), `p` (node `p_trial`, one trial's success; slip `p_of_complement`) and `mean`, node `mean_n`. Example, 2026 C Ex2 2b: `{p:[8,9], ask:"mean"}` gives 8n/9.
  - Slips: `variance_for_mean`, `swaps_success_failure`, `mean_of_one_trial_for_n`.

**Lines in n**

- **`num_repeat_law`, `k: "at_least_one"`**: computes qⁿ, then 1 − qⁿ.
  - Args: `p`, `nMin` (default 1) and `label` (default `p_n`).
  - Cards: `p`, `opposite` (a pick), `none` and `result`, nodes `p_trial`, `none_n` and `at_least_n`.
  - Slips:
    - on qⁿ: `swaps_success_failure`, `adds_instead_of_multiplies`;
    - on 1 − qⁿ: `forgot_one_minus`, `complement_of_all`, `all_instead_of_at_least`, `exactly_instead_of_at_least`.
  - Example, 2025 C Ex1 4a: `{p:[1,5], k:"at_least_one"}` gives 1 − (4/5)ⁿ.
- **`num_repeat_smallest`**: the smallest n with 1 − qⁿ ≥ c.
  - Args: `p`, `target` (c) and `nMin`.
  - Cards:
    - `inequation`: ⇔ lines down to qⁿ ≤ 1 − c;
    - `flip`: a pick, because ln q < 0;
    - `solve`: ⇔ lines with ln, until n stands alone;
    - `smallest`: the whole-number answer.
  - The answer comes from the engine call `smallestNAtLeastOnce {p, target, nMin?}`, exact with BigInt.
  - The ⇔ lines are judged on whole numbers n: `n ≥ 20,6` counts.
  - Slips:
    - on the ⇔ lines: `ineq_direction` (sign not turned), `ineq_strict`, `iff_only_implies`, `ineq_false_somewhere`;
    - on the answer: `smallest_n_rounds_down`.
  - Example, 2025 C Ex1 4b: `{p:[1,5], target:[99,100], nMin:2}` gives n = 21.
- **`num_repeat_law`, `k: "any"`**: P(X = k) = C(n,k)·pᵏ·qⁿ⁻ᵏ in both letters n and k.
  - Args: `p` and `nMin`. Cards: `type` (a pick), `p`, `law`, node `law_any`.
  - Slips: `forgets_count`, `failures_power_n`, `swaps_success_failure`, `law_n_for_count`.
  - Example, 2026 C Ex2 N2: `{p:[8,9], k:"any"}`.
- **`num_repeat_rank`**: the rank of the first success, qᵏ⁻¹·p.
  - Args: `p`, `goal` (the printed form in k, for a « Montrer que ») and `label`.
  - Cards: `meaning` (a pick), `p` (node `p_trial`; slip `p_of_complement`) and `rank`, node `rank_k`.
  - Slips: `rank_k_failures`, `swaps_success_failure`, `rank_forgets_success`.
  - Example, 2026 C Ex2 3b: `{p:[8,9], goal:"8*(1/9)^k"}`.

**Two whole-number letters** (`src/method/intLetters.ts`)

- **`int_lines`**: lines in n, k or m, checked on a grid of small whole values.
  - Args:
    - `letters`: one or two of `{name: n|k|m, min, max?}`. `max` can be a number or an earlier letter, as in k ≤ n.
    - `cards`: some of `step1` to `step8`, in route order;
    - `steps`, each either:
      - `{card, kind:"line", label, ref, goals?, given?, knownWrong?:[{expr,id}]}`;
      - `{card, kind:"equiv", start, goals, isolated?, label?}`.
  - A card with no step is a pick. The last step is the result. A method step needs 3 to 5 plan cards, so give `cards` 3 to 5 keys.
  - Slips: a line's `knownWrong`, plus the ⇔ slips listed under `num_repeat_smallest`.
  - Example, 2024 C Ex3 part 2:
    - `letters:[{name:"n",min:1},{name:"m",min:2}]`;
    - step1 is a line with `ref:"(m+2)/(n+m+5)"`;
    - step4 is an equiv from `2/(n+m+5)=(m+2)/(n+m+5)*5/(n+m+5)` to `2*n=3*m`.
- **Line judges**: `ExprSpec.letters` and `EquivSpec.letters` (plus `isolated`) do the same check for any template.
- **Pad**: the `k` and `m` keys appear beside n. On n ⇔ steps, the pad also shows ln and the keys < ≤ > ≥ ⇔.

**Defaults changed from the writers' plans**

- 2026 C Ex2 N2 uses `num_repeat_law {k:"any"}`, not a separate `num_repeat_law_k`.
- 2025 C Ex1 N4 uses a new `num_repeat_smallest`, not `fn_equiv` in n.
- 2024 C Ex3 part 2 is the generic `int_lines` with keys `step1` to `step8`.
- Plan slip names mapped to existing ids:
  - `replacement_ignored` → `removal_assumed`;
  - `removal_ignored` → `replacement_assumed`;
  - `bayes_reversed` → `condition_for_reverse`;
  - `ab_for_a_given_b` → `intersection_for_conditional`;
  - `total_forgets_path` → `one_path_only`.

#### Probability pieces (D127), built 2026-12-04

Two more shared pieces for 2023 C Ex2 (`docs/exercises/BAC2023C-EX2.md`, N1 and N2). Every ask has 3 to 5 cards. Tests: `src/method/d127Pieces.test.ts`, including the schema + expander check of every ask.

**N1, `tree_from_urn` with given branches**: the same template, when the two stages are different experiments (a die, then cards).
- Args:
  - `branches: {a, bGivenA, bGivenNA}`: fractions `[n, d]`, in place of `marked`, `others` and `putBack` (giving both is refused);
  - `reads` (optional): one line per branch, such as `{bGivenA: "C(2,2)*C(3,1)/C(5,3)", bGivenNA: "C(2,2)/C(5,2)"}`. The engine checks each line equals its branch. A branch with a reading needs that line written; its value alone is «unexplained». A branch without one is read as its value;
  - `events`: as before, and the second may be an event of X: `["A", "(X = 0)"]` gives `p((X = 0)/A)`, `p(\overline{A} \cap (X = 0))` and `p(X = 0)`;
  - `first: true` (optional): keeps the `first` card when p(A) is not an earlier answer.
- Cards:
  - `branches`: `after_a`, `after_na`, `tree` (with `first: true`: `first`, `after_a`, `after_na`, `tree`);
  - `total`: `a_and_f`, `na_and_f`, `f`;
  - `bayes`: `which`, `formula`, `result`.
- Values come from the engine's `tree` call.
- Slips:
  - the D126 path, total and Bayes slips;
  - on a given branch: `swap_numerator_denominator`;
  - the urn slips (put back, removed) do not apply.
- Example, 2023 C Ex2 1b: `{branches:{a:[5,9], bGivenA:[3,10], bGivenNA:[1,10]}, reads:{bGivenA:"C(2,2)*C(3,1)/C(5,3)", bGivenNA:"C(2,2)/C(5,2)"}, ask:"total"}` gives p(B) = 19/90. With `ask:"bayes"` it gives p(A/B) = 15/19.

**N2, `law_given`**: the law of X when its probabilities come from earlier questions.
- Args:
  - `values`: the values of X, for example `[0, 20, 40]`;
  - `known`: a list of `{value, p:[n,d]}` or `{value, input:"<input name>"}`. An `input` names a cross-question input of the method step; given both, the two must agree. Exactly one value is left, found by 1 minus the others;
  - `variable`: default `X`;
  - `ask`: `law` or `mean`.
- Ask `law`: cards `values` (a pick), `reuse` (nodes `p_<v>`, the earlier answers written again), `others` (the last value, by 1 minus the known ones, reduced), `check` (node `sum`, the law adds up to 1).
  - Slips: `confuses_event_and_complement` (1 − p for a known value; the known ones added instead of taken from 1) and `law_sum_not_one` (one known value left out of 1 − …, or a value left out of the sum).
- Ask `mean`: cards `formula` (a pick: E(X) = Σ xᵢ p(X = xᵢ)), `products` (nodes `xp_<v>`, each xᵢ·p(X = xᵢ) that is not 0), `mean` (their sum, reduced). E(X) comes from the engine's `expectation`.
  - Slips: `mean_of_values_unweighted` (the values averaged, or added without their p) and `mean_drops_signs` (when a value is negative).
- Example, 2023 C Ex2 3b and 3c: `{values:[0,20,40], known:[{value:0, p:[17,90]}, {value:40, p:[19,90]}], ask:"law"}` gives p(X = 20) = 3/5. With `ask:"mean"` it gives E(X) = 184/9.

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
