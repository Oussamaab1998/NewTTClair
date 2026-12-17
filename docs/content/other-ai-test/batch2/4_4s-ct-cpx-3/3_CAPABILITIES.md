# 3. What the app can do today (templates, line kinds, keys, components) and notes on the pieces this exercise uses

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/content/B1_CAPABILITIES.md =====
# B1 capabilities: the shared list of ids

Step B1 of `docs/CONTENT_PLAN.md` (D128). Mappers use this list for every question of every exercise. Each id says either what the app does today (`have:`) or what is known to be missing (`need:`). B2 merges all the maps and ranks the `need:` ids (`tools/content/gaps.py` reads the ids from this file: every id is written in backticks).

Written 2026-12-07 from the code on `probability-v2` (after commit 5fc1149). Part 1 was read from the code, not from the plans. Where a plan says something different, the code wins (see «Plans checked against the code» at the end).

## How to use (mappers)

1. **Pick ids from this list only.** A question usually needs several: a line kind, a template, the keys, sometimes a picture or a proof tool. List each one, even when it is `have:`.
2. **`have:` means it works today with content only** (template args, wording, cards), with no code change. A question that is pure writing with a known template is `have:`. Example: «Montrer que f′(x) = …» is `have:tpl.fn_derivative` + `have:line.expr_x` + `have:key.fx` + `have:key.functions`.
3. **A `have:` piece that needs a small addition** (one more arg, one more slip, one more key): keep the `have:` ids, set status `extend`, and say what is missing in `note` (see `B1_BRIEF.md`).
4. **When something is missing, use the `need:` id that names it.** Example: «Montrer que les points A, B, C sont alignés» (vectors) needs `need:engine.geo2d` + `need:line.vector` + `need:tpl.geo_claims`, and `need:comp.GeometryCanvas` only by the rule in point 9.
5. **When nothing fits, write `new:<short-id>`** with a one-line description in `note`. Reuse the same `new:` id for the same thing; the coordinator merges them in B2.
6. **Correctness is computed** (hard rule 1). A value line is `have:` only when a template computes that value from the exercise's data. A card can say a sentence, but it cannot be the only check of a value. If no engine can compute the answer, the question is `missing`.
7. **Do not list what every method step has anyway** (plan cards, the read frame, two similar questions, help). List `have:generic.plan` or `have:generic.read` only when that frame is the point of the question.
8. **Functions given by the exercise are fine today.** Every analysis template takes the function as an expression in x (`expr`), and FunctionPlot (and the other analysis components) accept an `expr:` function. The old maps' «exercise-defined functions» gap is closed.
9. **When a figure is a component (`need:comp.GeometryCanvas`, `need:comp.SolidViewer`, `need:comp.PointPlacer`):** only when the student must DO something with the figure: build it («Construire», «Faire une figure», «Placer»), read a position or a measure off it, or move a point to see a property. A figure that only illustrates the statement is the exam picture drawn from data: count it once per exercise, on its first question, as `need:comp.GeometryCanvas` (or `need:comp.SolidViewer`), not on every question.
10. **`type` follows what the student must produce in the end.** «Calculer AB puis en déduire la nature de ABC» is `geo2d.nature` (the nature is the answer); «Calculer AB» alone is `geo2d.length`. Use `proof.*` only when the answer is a whole argument with no value or named object at its end (a récurrence, an absurd, «montrer que pour tout n…»).
11. **Split questions:** a question the paper numbers once but whose parts need different things is split as `3.i`, `3.ii`; a construction printed before the sub-questions («3. Construire E…», then 3a, 3b) is its own object `q: "3"`.
12. **Degrees and radians:** the parser's sin/cos/tan work in radians. 1ère and 2ème work in degrees (with the calculator's arccos). A question in degrees needs `need:tpl.trig` (which covers degrees), never `have:` analysis lines.
13. **Engine ids:** list a `need:engine.*` on a question when a value or claim of that question can only be computed by that engine (geometry, sequences, complex, arithmetic, space, stats). Do not add engine ids for analysis or probability: those engines exist.
14. **One question may use two method steps** (for example a limit then a relation). List the ids of both.
15. **A workaround through another template is `extend`, not `ok`,** with the workaround in `note`.
16. **Domains and «S = …» may stay picks** when the ⇔ chain before them is checked; the pick alone does not make the question `missing`.
17. **«Tracer (C)» is `have:tpl.fn_sketch`, status `ok`,** as in the built bac exercises: the facts are checked, the drawing is the student's on paper. Use `need:tpl.curve_draw` only when the paper asks to READ or PLACE something on a curve that the board must check (a point, a tangent, a solution read graphically).
18. **Letters:** keep the paper's letters (t, λ, a, b): content never renames them to x. Use `need:line.param` when x and another letter share a line (fₙ(x), x and λ); use `need:line.letters` when the other letter stands alone (a polynomial in t, an identity in a and b).
19. **Values that are not fractions** (2 − 2 ln 2, e − 1 − 1/e, √3, 27π, ln(3/2)): `have:line.real_value` refuses them (it only accepts values close to a fraction with denominator ≤ 1000). Pack A built it: use `have:line.exact_real` (with `fn_value`, `num_exact`, `fn_variation` `topExact`, `fn_tangent` `valueExact` / `slopeExact`).
20. **Sequences:** every limit of a sequence (gendarmes, comparison, suites adjacentes) is `need:line.limit_n`; monotony, bounds, monotone convergence and the nature of a sequence are `need:tpl.sequence_study`; a récurrence claim on a sequence also lists `need:engine.sequences`.

---

# Part 1: what the app can do today

The exercise is played on the **board** (hybrid lesson: `src/hybrid/`, `src/method/`, `src/lesson/`, screens in `src/app/screens/hybrid/`). Each question is a `method` step (`src/content/schema.ts`): plan cards, a read frame, one lines frame per plan card, picks, extras, proof chains, a recipe and two similar questions. A **template** (`src/method/templates*.ts`) turns the question's args into the solution graph: its nodes are the values or forms the student must write, each one computed or checked by the engine when the exercise loads.

Exercise `subject` values (`EXERCISE_SUBJECTS`): `analysis`, `probability`, `arithmetic`, `complex`, `geometry`, `space`. The last four exist as tags only (C2): no engine, no template behind them.

## 1.1 Board frames and generic tools

| id | what it checks / shows | the question shapes it serves |
|---|---|---|
| `have:generic.plan` | PlanCards: order or pick 3 to 5 plan cards of the route | «quelle méthode», multi-step plans (existence then uniqueness, plan d'étude) |
| `have:generic.read` | StatementTap: tap the word(s) of the French statement that decide the method | «avec / sans remise», «au moins», «simultanément», «strictement» |
| `have:generic.cards` | CardsPick (`pick` evaluator): 2 to 5 sentence cards, one true; the truth is written in content | a reason, a rule, an interpretation, a conclusion, a definition, choosing a formula |
| `have:generic.cards_checked` | claim cards the engine tests on numbers (`count_claim`, `groups_claim`, `formula` evaluators) | «toujours ×2?», «quelle formule donne ce nombre», comparing earlier results |
| `have:generic.copy` | «Ma copie» / «J'écris seul»: each picked card carries its French sentence for the exam copy (D100) | writing the final sentence of an answer as on the copy |
| `have:generic.inputs` | a value found in an earlier question reused as an input of a later one | «en déduire», «à l'aide de la question 2a» |
| `have:generic.repair` | a repair detour: show, list the groups with chips, a line on a twin graph, cards, a picture | a stuck student on a counting or probability step |
| `have:generic.picture` | a registered component shown on a step (extras), or under a known mistake (F1 mistake pictures) | any question where a picture helps; it does not grade |
| `have:generic.figure_tree` | the paper's figure drawn from data, live with the values found; only a probability tree | «compléter l'arbre», reading the tree in later questions |

## 1.2 Proof tools (C1, D115: `src/proof/`, `ProofChain` screen)

A proof step is a **claim plus its reasons**. A claim is either a line (one of the line kinds below, judged by its engine) or a picked sentence (its truth is written in content). Reasons are picked from the reason library; each step lists its accepted reason sets.

| id | what it checks / shows | the question shapes it serves |
|---|---|---|
| `have:proof.chain` | a straight chain of steps, each with its reasons | «Montrer que», «en déduire», TVI / bijection arguments |
| `have:proof.equiv` | a chain of ⇔ steps with their links | «Montrer que … si et seulement si …» |
| `have:proof.cases` | a split into cases | «disjonction de cas», even / odd, x < a and x ≥ a |
| `have:proof.induction` | base case, heredity (uses the induction hypothesis), conclusion | «Montrer par récurrence que» (its claims still need lines: see `need:line.sequence`) |
| `have:proof.contradiction` | suppose the negation, reach a contradiction | «Raisonnement par l'absurde» |
| `have:proof.analysis_synthesis` | analysis then synthesis | «analyse-synthèse» (existence and uniqueness of a decomposition) |
| `have:proof.true_false` | «vrai ou faux»: justified by a counterexample or a proof | «Répondre par vrai ou faux en justifiant» |
| `have:proof.reasons` | the reason library: 229 cards (analysis 55, transformations 38, geometry 38, complex 25, arithmetic 24, integrals 16, probability 15, space 10, sequences 8), French + derja, `reviewed: false`. **Bac level only:** the geometry cards speak of oriented angles and π. For 1ère to 3ème reasons use `need:proof.reasons_lower`. | the «car …» of a Bac proof step |
| `have:proof.reasons_lower` | **part 1 (pack G0, 2026-12-11): order and algebra.** 19 lower cards, subject `algebra`, in `src/content/reasons/lowerCards.json`: a square is positive or zero, a zero square, the sign of a product and of a quotient, passing to inverses, the root and the square keep the order of positives, adding a number, multiplying by a positive or a negative, adding or multiplying inequalities, comparing by the difference, a zero product, transitivity, the identities, powers of a product, two inverse numbers, a number and its absolute value. French card + derja `say` + French twin, `reviewed: false`. **Part 2 (pack G1, then pack V1 2026-12-14):** 34 geometry cards, then 5 vector cards (`gl.regle-parallelogramme`, `gl.vecteurs-egaux-parallelogramme`, `gl.milieu-vecteurs`, `gl.colineaires-paralleles`, `gl.colineaires-alignes`), then 3 scalar-product cards (pack V4: `gl.al-kashi`, `gl.mediane`, `gl.projete-produit-scalaire`); Chasles itself is the vector line, not a card. **Still not:** translations, transformations, space. Earlier note: the geometry reasons of 1ère to 3ème (alternes-internes, Thalès converse, vectors, transformations, space) | «x/y + y/x ≥ 2 car un carré est positif», «0 < b < 1/4 par passage aux inverses» |

Important: in geometry, complex, arithmetic and space, a claim can only be a **picked sentence** today. No engine checks it. Map such proofs with the `need:` engine of that subject.

## 1.3 Line kinds: what a student can type and have checked

| id | what it checks / shows | the question shapes it serves |
|---|---|---|
| `have:line.calc` | numbers only, evaluated exactly (fractions; no powers, no √: use `have:line.real_value` or `need:tpl.numbers`); each side equals the one before; checked against a template node | a probability, a count, any numeric result of a template |
| `have:line.count` | counting notation C(n,k), A(n,k), n! and powers, read as the product it stands for (arguments ≤ 60) | dénombrement counts, binomial terms |
| `have:line.real_value` | a value line with e, ln and powers read as reals (`ln(1)-1+1`, `f(1)`), **only when the value is a fraction** (denominator ≤ 1000); 2 − 2 ln 2 or √3 are refused: `need:line.exact_real` | f(a), f′(a), the value at the top of a table |
| `have:line.exact_real` | an exact value with no x that need not be a fraction (2 − 2 ln 2, e − 1 − 1/e, 4√3, 27π, π/2), each side compared to the engine's value at a relative 10⁻¹², ending on one of the content's final forms; a decimal is wrong; pad: the calculator + √ π e power ln (pack A) | f(a), f′(a), a top value, a tangent value, an exact number |
| `have:line.rounded` | a rounded value the paper asks for: `round: {places, by}` (nearest, `down` par défaut, `up` par excès) on `fn_value` / `num_exact`, its own card `approx`, checked against the engine's value; a value too close to the rounding edge is refused at build (pack A). Not inside the tree / law templates | «à 10⁻³ près», «en donner une valeur approchée» |
| `have:line.expr_x` | an expression in x; each side equals the one before at sample points (not a proof; the domain is only reported); finishes on the goal's form | «Vérifier que», derivatives, f(−x), rewriting, factorising to a known form |
| `have:line.expr_n` | a formula in n (exact at n = 2 to 12), or in n, k, m on a grid of small whole values (D126) | P(X = k) in n, p(E) in n and m, (n+2)!/n! simplified, uₙ given explicitly in n |
| `have:line.limit` | lim lines: `lim(x→a) … = … = value`, ±∞, one-sided a⁺ / a⁻, formes indéterminées named, lemmas, rewritings; every limit comes from `src/engine/limit.ts` | limits at a point and at ±∞, asymptotes, a rate (f(x) − f(a))/(x − a) |
| `have:line.relation` | a claim for every x of an interval: a chain of = < ≤ > ≥ from the left side to the right side | «Montrer que pour tout x ∈ I, f(x) ≤ …», a difference f(x) − (ax + b) and its sign |
| `have:line.equiv_x` | a chain of ⇔ in x on a domain D, each step keeps the truth set, down to ONE goal form (`x > e^(−1)`, `1 < x < 2`) | solving an equation or inequation in x when the answer is one condition |
| `have:line.equiv_n` | a chain of ⇔ on whole numbers n (and k, m), ln allowed | «le plus petit entier n tel que», «E et F indépendants ⇔ 2n = 3m» |
| `have:line.encadrement` | the sign of g at two numbers, then `a < α < b` with the asked amplitude (α the one zero of g on [a, b]) | TVI: «Montrer que 0,47 < α < 0,48» |
| `have:line.sequence` | lines with sequence terms (pack E, `src/method/sequenceTerms.ts`): uₙ, uₙ₊₁, vₙ, Sₙ, u₀ typed as named groups `u(n+1)` (letters u, v, w, S; pad chips uₙ uₙ₊₁ in place of x), put in before an existing judge reads the line. «free»: uₙ is x on the interval where it lives, uₙ₊₁ is f(x), vₙ is g(x) (an identity, the recurrence substituted, uₙ₊₁ − uₙ, a heredity claim through `fn_relation`). «terms»: the terms are the engine's values for n = start … start + 8 (a general term, a sum Sₙ, uₙ from vₙ). A term with a whole index is its exact value (u₂ = 23/11, U₂₀ of a formula in n). Σ is not typed: Sₙ is a named sum | the recurrence substituted, vₙ₊₁ = q vₙ, uₙ₊₁ − uₙ, vₙ = v₀qⁿ, Sₙ by the geometric or arithmetic sum, uₙ = 2(1 + vₙ)/(1 − vₙ), a heredity line |
| `have:line.limit_n` | `lim(n→+∞) …` lines on a sequence (pack E, `src/method/sequenceLimit.ts`): each lim side is the asked sequence or a rewriting of it (compared along n), each value is confirmed by numeric probes along n = 2⁵ … 2¹⁴ ((−1/3)ⁿ, qⁿ, n·e⁻ⁿ, Sₙ/n), ±∞ with its sign, a wrong value or a dropped lim named | lim uₙ = 2, lim Sₙ = 3/20, lim (1 − (n + 1)e⁻ⁿ) = 1, a comparison or gendarmes conclusion as a lim line |
| `have:line.integral` | the value of ∫ₐᵇ f by a primitive (pack D, `src/engine/integral.ts`, `src/method/integralLine.ts`): there is no ∫ key and no [F]ₐᵇ bracket: he writes F(b) − F(a) with an F(□) chip (F named in the step) and its value as an exact line (`have:line.exact_real`); the value is known two ways (a primitive checked by F′ = f, and adaptive Simpson) and they must agree to 10⁻⁹; integrals named by the paper's capitals I, J, K, L (keys on an integral step only) are put in as their values before the line is judged, so «I + J = 2», «K = J − I», «2/3 ≤ J ≤ 1» are judged lines; a parameter bound (∫₁^λ) is sampled like `have:line.param`; integral sequences Iₙ = ∫ f(x, n) dx are pack E sequences (`{integral, from, to}`: I(n), I(n+1) chips, terms, lim along n) | ∫₀¹ (2x + 1) dx = 2, ∫₁^λ 1/x² dx = 1 − 1/λ, I + J, an area in cm², Iₙ + Iₙ₊₁ = 1/(n + 1), lim Iₙ = 0 |

| `have:line.letters` | lines in the paper's own letters (rule 18): one or several real letters (a, b, c, d, h, k, m, n, p, q, r, s, t, y, z, α β γ δ θ λ μ φ ω), each sampled on its interval (`on`), printed functions applied to them (f(a) − f(b)); a ⇔ chain or a claim «pour tout t ∈ I» in one letter (`fn_equiv`, `fn_relation` `variable`) (pack B1) | an identity in a and b, a polynomial in t, «15e^(−k) = 9 ⇔ k = ln(5/3)», «4m − 8 = 4 ⇔ m = 3» |
| `have:line.param` | x and a parameter on one line, sampled in both: a real letter (m, a, b, λ) or a whole-number one (`whole: {min, max}`: xˢ − 1 with s whole); a derivative in x with parameters checked as one (`derivativeOf`); a limit whose value has the parameter (`fn_limit_lines` `param`: confirmed by the limit engine at each value, his line judged at every value, right for one value only is wrong) (pack B1) | f′(x) = 3ax² + b, F(x) = (ax² + bx + c)√(x + 1), «lim(x→4⁻) (mx − 8) = 4m − 8» |
| `have:line.relation_const` | lines on a constant the exercise names: α the one zero of g on [a, b], φ = (1 + √5)/2, or a and b known only by a + b and ab (`cases`: a line must hold in every case); claims between numbers with no x (`num_claim`: «0 < 3/2 − √2 < 0,1», each link decided by the engine, finished when his chains show the claim); a ⇔ chain ending on x = α; an encadrement of β (`fn_encadrement` `constant`) (pack B1) | «α³ + 4α = 2 donc α = 2/(α² + 4)», «ln β = −β», «1/φ² = 2 − φ», «a² + b² = 19», «Montrer que 0 < 3/2 − √2 < 0,1» |
| `have:line.solution_set` | the end of a ⇔ chain as a set: «x = 0 ou x = 6», «x ≤ −2 ou x ≥ 4», «x ∈ [−3 ; 1]», «S = {−6 ; 0 ; 6}», «S = ]−∞ ; −3] ∪ [0 ; +∞[», «S = ∅», «S = ℝ», «S = ℝ \ {−1 ; 1}» (intervals and lists with «;»), each ⇔ to a set checked as a truth set (`src/engine/intervals.ts`): a lost or added solution, a bracket the wrong way are named; `fn_equiv` `set: true` (pack B1) | «Résoudre dans ℝ», the solutions of an inequation as a union of intervals |
| `have:line.system` | a linear system of 2 or 3 equations in the paper's line letters (`sys_solve`, pack B2.1, `src/method/systemLine.ts` on `src/engine/linearSystem.ts`): each line is one equation (or a chain, or statements joined by ⇔) checked as a consequence of the system; substitution, elimination, Gauss pass in any order; finished by `S={(2;−1)}`, `S=∅` or a family `S={(x;−x/2+2),x∈ℝ}`; «Montrer que (Σ) équivaut à …» (`equivalentTo`) finished when each printed equation is reached after his work; named slips (a moved sign, a right side not multiplied, a sign lost in a combination, the couple swapped). 2026-12-12: a parameter m (`param: {name: "m", at: "1"}` one case; `param: {name: "m", except: ["1", "-1"]}` the general case, lines judged at 8 sample values of m, the content's excluded values checked to be every real root of D(m)); Cramer's named lines «D = 3 × 2 − (−1) × 5 = 11», «Dx = …», «x = Dx/D» (`cramer: true`, the D key; slips: a sum for the difference, the wrong column); `sys_change` (src/method/templatesSystemChange.ts): «on pose X = |x|, Y = y²», the system in X, Y then back to x, y, a linear system again or each unknown's roots combined (|u|, u², √u, k/u, affine), finished by the set of couples; slip: a root lost. Not yet: f(x) and f(−x) as unknowns, parameters α, β eliminated, the letters u, v, w as unknowns (printed-name letters, no key) | «Résoudre par substitution / élimination», a system written from a text, identification of a, b, c, «n'a pas de solution», «une infinité de solutions» |
| `have:line.capital_letters` | a step's own capital unknowns, X, Y, Z, L, M, P (pack B2.1, 2026-12-12, `CAPITAL_LETTERS` in `src/method/lineLetters.ts`): declared by the step (`letters: ["X"]`, `fn_equiv` / `fn_relation` `variable: "X"`, `sys_solve` `unknowns: ["X", "Y"]`), their keys on that step only (X takes x's key); the loader refuses a capital that is already a name of the step (an integral L, a constant). The readers' held names are private-use characters no one types, so a typed Y is never α or a held f(…). A, C (counting), S (sets), E, F, G, I, J, K (names, integrals) and D (Cramer) are never declared. Sets of couples `{(2 ; √3) ; (−2 ; √3)}` read (`readTupleSet`, `src/engine/intervals.ts`). Not built: a rewrite in X (`fn_rewrite` is in x only), a claim «for every M» | 2X² − 5X − 3 = 0 ⇔ X = −1/2 ou X = 3; 6L + 54 < 7,5L ⇔ L > 36; a system in X, Y |
| `have:tpl.polynomial` | the trinôme and polynomials, checked by the engine (pack B2.2, 2026-12-12, `src/method/templatesPolynomial.ts` on `src/engine/polynomial.ts`, judge `src/method/polyLine.ts`): `poly_roots` (Δ or Δ′ as a line with the letters a, b, c, the roots x₁, x₂, x′, x″, x₀ or the set, «pas de racine» when Δ < 0; also two reals of given sum and product, `sum` + `product`); `poly_other_root` (a known root, the other by the product or the sum); `poly_rewrite` (`to`: canonical, factored, expanded; degree 3 or 4 factored forms from the content's `goals`, each checked equal); `poly_divide` (P(a) = 0 then P(x) = (x − a)Q(x)); `poly_set` (⇔ down to the set). Variable x, X or t. Named slips: Δ = b² + 4ac, a root without √, −b forgotten, 2a forgotten, the sum or product sign. Not yet: another letter (m, y, a, q, cos x), a parameter in the coefficients (discussion by m), identification with letter coefficients (m, n, p from an expanded product), expressions in x₁, x₂ (1/x₁ + 1/x₂) | Δ = 49, x₁ = −1/2, x₂ = 3; f(x) = 2(x − 5/4)² − 49/8; X² − 7X + 11 = 0; x³ − 27 = (x − 3)(x² + 3x + 9) |
| `have:tpl.affine_function` | (pack B2.4, 2026-12-12, session b2-functions; `src/method/templatesFunctions2.ts`, result note B24_PACK_RESULT.md) template `aff_function`: an affine function from two points, a slope and a point, or a table; a and b as value lines (b a value line, not a «f(0) = b» claim); slips slope inverted, intercept sign, difference order. Not yet: a family h_m (parameter), irrational coefficients such as c√2 | f(x) = 2x − 3 from f(1) = −1 and f(4) = 5 |
| `have:tpl.variation_no_derivative` | (pack B2.4, same file, relation kind `region` in `src/method/regionLine.ts`) template `fn_variation_def`: variations from the definition, «si a ≤ b dans I alors f(a) ≤ f(b)» as a claim in two letters sampled on the region; slips inequality direction, false somewhere, strict needed. The variation table stays a pick (engine-checked) unless a TableBuilder step is used | x² + 1 croissante sur [0 ; +∞[ |
| `have:tpl.ref_curves` | (pack B2.4, same file, relation kind `image` in `src/method/curveImageLine.ts`) template `ref_curve`: parabola vertex and axis, √(x + a), 1/x; a curve as the image of another by a translation, a homothety or a symmetry (x′, y′ written X, Y); vertex/centre as two value lines, axis/asymptotes as `x = …`, `y = …` | P image of P₀ by the translation of vector 2i⃗ − 3j⃗ |
| `have:comp.TableBuilder` | a sign, variation or values table as a board step (pack B2.2, 2026-12-12, mockup A «Ligne par ligne», `src/components/algebra/TableBuilder.tsx`, engine `src/engine/signTable.ts`, board judge `src/method/tableLine.ts`; templates `poly_sign`, `tbl_variation`, `tbl_values` in `src/method/templatesTable.ts`): the x row typed (or printed, `typedX: false`), one row per factor of degree ≤ 2 then the product or quotient row, 0 and the forbidden value ‖, arrows and values; each row checked before the next opens; `poly_sign` then solves the inequation by `fn_equiv` down to the set read from the table (`exclude` for a domain). Not yet: factors in sin x or cos x on [0, 2π[, limits typed at the ends of a variation table | 2x² − 5x − 3 ≤ 0; (2x² − 5x − 3)/(x − 1) ≥ 0 with ‖ at 1 |
| `have:tpl.trig` | (pack F, 2026-12-12, session pack-f-prep; `src/method/templatesTrig.ts` on `src/engine/trig.ts`, judge `src/method/trigLine.ts`, slips `methodMutations.trig.misconceptions.json`) three templates in RADIANS: `trig_exact` an exact value down to a form with no cos, sin or tan (multiples of π/12 and π/5, π/8, π/10 known exactly; formulas cos(a + b), cos 2a, associated angles; `angle` = the paper's angle a from one ratio and its interval, a constant of the lines; `sign` the sign claim as a pick checked by the engine; `keepTrig` for a line like 8cos³(π/9) − 6cos(π/9) − 1 = 0); `trig_solve` cos u = c, sin u = c, tan u = c, cos u = cos v (sin, tan; cos = sin turned), u, v affine in x, an «ou» of them (`cos(x)=0|cos(x)=1` after a produit nul): the families + 2kπ / + kπ / + 2kπ/n judged as sets of residues, then the points of an interval (`S={…}`); slips: family forgotten, kπ for 2kπ, period not divided, π − θ forgotten for sin, a point outside the interval. sin, cos, tan keys on the calculator when a node has trig | cos(π/12) = (√6 + √2)/4; a ∈ ]π/2, π[, sin a = 3/5 ⇒ cos a = −4/5, sin 2a = −24/25; cos(2x + π/3) = −1/2 on [0, π]; cos 4x = cos(π/2 − x) |
| `have:line.angle` | (pack F, 2026-12-12, same files, template `angle_measure`, `kind: 'angle'`) a measure of an angle with π: a number (29π/3) or a pair of the exercise's vectors by Chasles, opposite and scaled vectors ((−u, v), (2v, −5w)); `=` exact, `≡ … [2π]` or `[π]` modulo; the principal measure in ]−π, π] by default; slips: not principal, opposite vector forgotten, = for ≡. Pack F2 (2026-12-12): ≡ [ ] keys on the calculator, ℤ beside k on an equation step, and the pairs (the asked one, then the given ones, at most three) as chips (`src/lesson/worksheet/pairTiles.ts`). Not yet: angles of a figure (needs `tpl.geo_values`) | 29π/3 ≡ −π/3 [2π]; −43π/4 → −3π/4; 2026π/3 → −2π/3 |
| `have:engine.complex` | (pack J, 2026-12-12, session pack-j-prep; `src/engine/complex.ts`, reader `src/engine/complexExpr.ts`) exact complex numbers over sums of rationals times √k: sums, products, quotients, conjugates, whole powers (i²⁰²⁶), modulus exact when \|z\|² is rational, argument exact on multiples of π/12 (else floats), cis/e^{iθ}, δ with δ² = Δ, az² + bz + c = 0, polynomial roots up to degree 6 (floats), nth roots, and triangle nature / alignment / perpendicular / parallelogram / midpoint from affixes. The real parser still refuses `i`. | engine |
| `have:line.complex` | (pack J, 2026-12-12, same session; judge `src/method/complexLine.ts`, template `cx_lines` in `src/method/templatesComplex.ts`, slips `methodMutations.complex.misconceptions.json`, 9 `mut.cx_*`) a chain of `=` in i, z̄, \|z\|, √, π, e^{iθ}, conj/Re/Im/arg (typed), the step's one-letter names (z_A is not a chip yet) and letters (z complex sampled at 8 points; x, y, θ real); exact compare at 10⁻¹², letters at 10⁻⁹; arguments `≡ … [2π]` modulo 2π; forms required per step (algebraic, exponential with r > 0, trigonometric, real, imaginary); solution sets `S = {…}` or «z = … ou z = …», each root checked against the step's equation. Up to 6 steps per question (`cx_lines`). Pad: COMPLEX_ROW (i, \|□\|, √, π, e, power) only on a complex step. **Not covered:** Δ → δ → roots as cards, ⇔ chains, geometry claims, the plane (still `need:tpl.complex_equation`, `need:tpl.complex_geometry`, `need:comp.ComplexPlane`). | line |
| `have:line.vector` | (pack V, slice V1, 2026-12-14, owner's mockup A «Flèche sur le pad»; engine `src/engine/vectors.ts`, judge `src/method/vectorLine.ts`, templates `vec_lines` and `vec_claim` in `src/method/templatesVector.ts`) plane vectors on a figure of `engine.geo2d`: →AB as a named object (and small-letter vectors `named: {u: ["A", "B"]}`), sums, differences, k·→u with fractions, →0; a chain «→a = →b = …» where each link is checked on the 6 positions of the figure (always / never / «pas toujours vrai» with the failing position); finished on one of the content's final forms (`goal`, `goals`) or on a combination of a `basis` (decompose); a lone side «= …» continues the line before; `given` (D99) so a copied goal finishes nothing. Named slips: →BA for →AB, Chasles reversed, Chasles without the common point, the double of the midpoint forgotten (`mut.vec_*`), plus the content's `knownWrong`. `vec_claim` adds G1 claim steps after the vector steps («C = D*E», «(AB) // (ED)», «B, G, E alignés») with their `gl.*` reasons. After «Vérifier» the pinned figure draws his arrows head to tail; a wrong link is drawn opposite and dashed, with a legend in words. Up to 3 vector steps and 3 claim steps. **Not covered:** coordinates and components, determinant, space (slice V2 and the space pack; the scalar product and norms are `have:tpl.ps_values`, slice V4); a construction («Construire E tel que →BE = …») is not a vector line (`tpl.geo_place` when the point is on a drawn object). | →ED = →EC + →CD = →AB + →AB = 2→AB; →AB + →AC = →AD = 2→AI; →AG = (2/3)→AI = (1/3)→AD; →GA + →GB + →GC = →0; →BG = (1/3)→BE, so B, G, E alignés |
| `have:tpl.ps_values` | (pack V, slice V4, 2026-12-14; engine `src/engine/scalarProduct.ts`, judge `src/method/psLine.ts`, templates in `src/method/templatesPs.ts`, slips `methodMutations.scalar.misconceptions.json`) the scalar product on a figure of `engine.geo2d`: →AB·→AC, u·v with named vectors, ‖u‖ and ‖u + v‖, cos θ and θ (with the cos⁻¹ key) for a named angle `angles: {θ: [u, v]}`, lengths (AB, BC², AK) and `cos(ang(BAC)*pi/180)` in one line; a chain checked on the 6 positions of the figure, so an identity in a free point M («AB·AM = 6 + AB·CM») holds for every M; finished on one of the content's final forms (a number such as 6, √13, 2π/3, or an expression in M), `given` so a copied goal finishes nothing. Up to 3 value steps, then up to 3 G1 claim steps («(AH) ⊥ (BC)»), each with its `gl.*` reason card (Al-Kashi, la médiane, le projeté orthogonal). Named slips: lengths without the cosine, the sign in Al-Kashi, the square kept for the length (`mut.ps_*`), plus the content's `knownWrong`. **Not covered:** coordinates in a repère (slice V2: `tpl.analytic_geometry`), the determinant, space, the paper's drawing. | →AB·→AC = 4 × 3 × cos(π/3) = 6; BC² = 16 + 9 − 12 = 13, BC = √13; cos θ = −3/6 = −1/2, θ = cos⁻¹(−1/2) = 2π/3; ‖u + v‖² = 4 − 6 + 9 = 7; AB·AM = AB·(AC + CM) = 6 + AB·CM |
| `have:tpl.analytic_geometry` | (pack V, slice V2 «Dans un repère», 2026-12-14, owner's mockup A; engine `src/engine/repere.ts`, judge `src/method/repLine.ts`, templates `repere_values` and `repere_equations` in `src/method/templatesRepere.ts`, slips `methodMutations.repere.misconceptions.json`) a figure of `engine.geo2d` with fixed coordinates (a repère: every point `at`, or built from such points): the components of →AB as a column «(⋮)» or a pair «(4 ; 2)», points written «A(−2 ; 1)» («;» and «,» both read), x_A / y_A, the midpoint, the distance √((x_B − x_A)² + (y_B − y_A)²) and its square, det(→u, →v), sums and k·→u in components, a point from a condition («On note D(x ; y)»: a link in x and y is an identity checked at 7 fixed samples, the equations then hold at the true point), the equation of a line (cartesian, reduced, by det(→AM, →AB) = 0) and of a circle (centre-radius or expanded) in a free point M(x ; y), judged as a set of points (one equation is k times the other); each step finished on one of the content's final forms (`goal`, `goals`), `given` so a copied goal finishes nothing, `nameless` for a quantity he cannot name (the midpoint of [BD]). Up to 3 value steps or 2 equation steps, then up to 3 G1 claim steps («ABC rectangle isocèle en B», «ABCD carré») with their `gl.*` reasons. Named slips: start minus end (`mut.rep_order`), x and y swapped, the midpoint without dividing by two, the distance without its root, the determinant with a + (`mut.rep_*`), plus the content's `knownWrong`. After «Vérifier» the pinned figure (GeometryCanvas `grid`) draws his vectors with their staircase «+4 →, +2 ↑». Keys: the column key, «;», det, √, x and y. **Added 2026-12-14 (2s-gan-1):** the point where two lines meet («On note L(x ; y)», value step `unknown` + `meet`: an equation in x and y is a step when it is linear and true at the point, «y = 3x − 3», «x − 2(3x − 3) + 4 = 0»; also a pair, E(x ; 0) with «→AE = (x + 2 ; −1)»), and the distance from a point to a line as a nameless value (`ref: 'abs(det(vec(AB), vec(AC)))/AB'`, his line |ax + by + c|/√(a² + b²); a chain ending on a content `knownWrong` value names that slip). **Not covered:** a family of lines Δ_m, a fixed point, a pad key for d(C, (AB)), a tangent, sets of points and loci, a point's position against a circle, a parameter beside x and y (E(a ; a/2), k), the scalar product in coordinates (V4), a distance or an angle in a non-orthonormal repère, space. **A repère (A, →AB, →AC)** (2s-t1-ch05-1, 2026-12-14) needs no new piece: coordinates, det and alignment do not change under an affine map, so the content judges it on A(0 ; 0), B(1 ; 0), C(0 ; 1) and pins the ordinary triangle beside it. | →AB(4 ; 2), →BC(2 ; −4); AB = √(4² + 2²) = √20 = 2√5; K((−2 + 4)/2 ; (1 + (−1))/2) = (1 ; 0); →AD(x + 2 ; y − 1) = (2 ; −4), x = 0, D(0 ; −3); M ∈ (AB) ⟺ det(→AM, →AB) = 0 ⟺ x − 2y + 4 = 0; (x − 1)² + y² = 10 |
| `have:tpl.set_cards` | (pack V4, 2026-12-14, `src/method/templatesPs.ts`) a set of points M given by a condition on the figure («vec(AB)*vec(AM)=6», «MI^2=19»), picked among cards (the line (PQ), the perpendicular or the parallel to (QR) through P, the médiatrice of [PQ], a circle by centre and radius or point, the circle of diameter [PQ], a point, the empty set), each card's truth tested by sampling, as pack J3 does for M(z) (`tpl.complex_geometry` set cards). A step may come before the card (the identity in M). **Not covered:** a set minus some points (the card's words say it, the sampling does not see it), an arc, a set in a repère. | Δ₁ = {M : AB·AM = 6} is the height from C; Γ = {M : MI² = 19} is the circle of centre I and radius √19 |
| `have:tpl.complex_equation` | (pack J2, 2026-12-12, session pack-j-prep; `src/method/templatesComplex.ts`, judge `complexLine.ts`) two templates. `cx_lines`: up to 6 steps of complex lines (forms algebraic / trigonometric / exponential, modulus, argument ≡ [2π], conjugate, powers, a verified identity or root, lines in z or in a parameter θ sampled, true/false values). `cx_equation`: an equation in z, road `formula` (degree 2: cards delta Δ = b² − 4ac, sqrt « δ = 1 + 5i » or « Δ = (1 + 5i)² », roots « z₁ = … », « z₂ = … » or S = {…}) or road `chain` (any polynomial equation up to degree 7, a real parameter θ sampled: a ⟺ chain down to « z = … ou z = … », root lines, or S); solutions checked = the engine's roots at load; slips: lost root, opposite, i² = +1, √(−9) (`cx_sqrt_negative`). Pad: the conj key (z̄) on the complex row. **Not covered:** equations in z and z̄ or with z = x + iy (a 2×2 real system), rational equations (z′ = i with z′ = (z − a)/(z − b)), systems in two complex unknowns, the family z_k = e^(2ikπ/n) of nth roots as one line. | template |
| `have:tpl.complex_geometry` | (pack J3, 2026-12-12, session pack-j-prep; `src/method/templatesComplexGeo.ts`, template `cx_geometry`) points given by their affixes (`points: { A: '2+3i', … }`, each gives the name z_A): up to 4 steps of complex lines (lengths, affixes of points and vectors, midpoints, the quotient or the product (z_C − z_B)·conj(z_A − z_B), images z′ = f(z_P), a point on a set, lines in z or in a parameter θ / b sampled); up to 3 claims judged by pack G1's `geo_claims` on the figure the affixes draw (nature of a triangle or quadrilateral, ⊥, //, alignés, milieu; claim cards checked); set cards for a condition on M(z) (|z − a| = |z − b|, |z − a| = r, arg(z − a) ≡ θ [2π], Re or Im of a quotient = 0) tested by sampling against the line, médiatrice, half-line, segment, circle (centre + radius or point), circle of diameter. **Not covered:** a claim that depends on a parameter θ (it stays a reason card), «z = z′ ⟺ …» with a rational or θ equation (distinct points), the nature of a map (`tpl.transformations`), drawing or tracing (`comp.ComplexPlane`, `comp.LocusTracer`). | template |

Limits of these lines: a set is read only at a ⇔ chain with `set: true`; «D = ℝ \ {…}» as a domain line stays a pick (rule 16); capital letters are line letters only where a step declares them (`have:line.capital_letters`; I, J, S, A, C never); claims in two letters under a condition (0 ≤ a < b ≤ 3 ⇒ …) are not built; a limit with a parameter in the point (x → m) is not built.

## 1.4 Keys (what the pad can write)

The pad shows only the keys a step's judge can read (`src/lesson/worksheet/keys.ts`).

| id | what it checks / shows | the question shapes it serves |
|---|---|---|
| `have:key.calc` | digits, comma, + − × ÷, brackets, fraction, = | every numeric line |
| `have:key.counting` | !, C(n,k), A(n,k), power | dénombrement, binomial |
| `have:key.fx` | x, e, fraction, power, brackets | every line in x |
| `have:key.functions` | ln, √, \|x\| (abs), sin, cos, tan, π (and exp as e^) | analysis lines, trigonometric functions |
| `have:key.relations` | < ≤ > ≥ ⇔ | relation and ⇔ lines |
| `have:key.limit` | lim, ∞, x→a, a⁺ / a⁻ | limit lines |
| `have:key.alpha` | α | encadrement lines |
| `have:key.int_letters` | n, k, m (with power, C, or ln on a ⇔ chain) | lines in n, k, m |
| `have:key.exact` | √, π, e, power, ln next to the calculator, on an exact line (`have:line.exact_real`) | f(e), √2400, 27π |
| `have:key.rare_functions` | tan⁻¹ (never written arctan), log (log₁₀), E(x) (partie entière): in the parser, the values, the limit engine (tan⁻¹ → ±π/2 at ±∞, E(x) one-sided at an integer) and LaTeX; their keys show only on a step whose own function uses them (pack A) | f(x) = tan⁻¹ x, log, E(x) questions |
| `have:key.reals` | e, power, ln on a value line (no √, no π key) | f(a) with e and ln |
| `have:key.letters` | the step's own letters: the first takes the x key's place on « f(x) », the others and the constants get a row; on the calculator, the constants' row (α, φ, a, b); β replaces α on a β encadrement (pack B1) | lines in t, a and b, x and m, α, β |
| `have:key.sets` | two rows under the relations on a `set: true` step only: «ou» ∈ S ∅ ℝ ∞, then [ ] { } ; ∪ (ℝ \ {…} reads but has no key) (pack B1) | solution sets |
| `have:key.vector` | the → key: a vector group over two points (or a named small letter), typed on the pad or by taps on the pinned figure; →0 beside it; the row shows only on a vector step (pack V1, 2026-12-14) | →AB, 2→AI, →0 |
| `have:key.scalar` | the scalar-product row (pack V4, 2026-12-14): «·», ‖□‖ (norm), cos, cos⁻¹ (written arccos, shown cos⁻¹ like tan⁻¹), √, the power, π, and the exercise's named angles (θ); the row shows only on a scalar-product step, in place of the ∠ row | →AB·→AC, ‖u + v‖², θ = cos⁻¹(−1/2) |

The parser has no `i`, ∫, Σ, ≡, uₙ, vectors, arccos, arcsin, ⁿ√ (x^(1/n) works) (`src/engine/expression/README.md`). It reads a Greek letter only when the step names it (pack B1). Sets and intervals are read by `src/engine/intervals.ts` on a `set: true` ⇔ step.

## 1.5 Analysis templates (`templatesFunction.ts`, `templatesLimit.ts`, `templatesRelation.ts`)

All take the function as `expr` (an expression in x) and check every arg when the exercise loads.

| id | what it checks / shows | the question shapes it serves |
|---|---|---|
| `have:tpl.fn_parity` | domain symmetric (pick), f(−x) written down to ±f(x) (lines), conclusion (pick). Args `expr`, `parity` | «Montrer que f est paire / impaire» |
| `have:tpl.fn_limit` | older limit template: rewrite (lines), the limit as a number line, interpretation (pick) | a limit at ±∞ with a simple rewriting (kept for old content) |
| `have:tpl.fn_limit_lines` | lim lines (`have:line.limit`): rewriting when the engine finds a forme indéterminée, the value, the interpretation (pick). Args `expr`, `at`, `side`, `goals`, `lemmas`, `knownWrong`, `limitSlips`; `hidden: true` when f is only drawn (an annex curve: its formula checks the lines, no chips; Pack 0); `param: { name, values }` for a parameter in the function and the value (`have:line.param`; default values 2, 3, −3; every value must give the same steps) (pack B1) | every limit question; asymptotes (horizontal, vertical, oblique via f(x) − (ax + b)); a derivative by the rate's limit |
| `have:tpl.fn_derivative` | the rule (pick), the inner derivative (lines), f′ written down to the «Montrer que» form (lines). Args `expr`, `deriv`, `inner`, `target`, `exclude` (poles), `on` (the interval where f is studied), `derivative` (`f''`, `(f^-1)'`: the name his line ends on; Pack 0) | «Montrer que f′(x) = …»; also «F est une primitive de f» (derive F down to f) |
| `have:tpl.fn_variation` | sign of f′, the ends, the table: picks; the value at the top point: a line. Args `expr`, `top`, `toward`; a second extremum `top2`, `at2` (and `expr2` on another piece) on its own card `top2` (Pack 0). `top` a fraction, or `topExact` (`top2Exact`) for a top value with ln, e or √ (2 − 2 ln 2): an exact line (pack A); `at` may be a constant (`"ln(2)"`) | «Dresser le tableau de variation» (the table is chosen, not built) |
| `have:tpl.fn_sketch` | symmetry, asymptote: picks; top value: a line | the facts needed before «Tracer la courbe» (the drawing itself is not checked) |
| `have:tpl.fn_rewrite` | the idea (pick), f written down to the printed form (lines), conclusion (pick). Args `expr` or `ref`, `target`, `goals`, `knownWrong`, `on` (a form true only on an interval: x\|x\| = x² for x ≥ 0), `given: false` (a form he finds, not printed: «Mettre sous forme canonique») (Pack 0) | «Vérifier que f(x) = …», «Montrer que … = …» for all x, factorising to a printed form |
| `have:tpl.fn_tangent` | `at` a number or a constant (`"e"`), f′(a) and f(a) fractions or exact (`slopeExact`, `valueExact`: exact lines, pack A); f′(a) (value line), optional «parallel to Δ» pick, f(a) (value line), y = f′(a)(x − a) + f(a) down to the equation (line in x). Args `expr`, `at`, slope / value forms and slips; `hidden: true` for a tangent from given values (any g with those values as `expr`, never shown) (Pack 0) | «Équation de la tangente au point d'abscisse a» |
| `have:tpl.fn_value` | a plain value step f(a) (or f′(a), f″(a) with `name`): the substitution (pick), the value (an exact line down to `target` / `goals`), optional `round` (card `approx`), conclusion (pick). Args `expr`, `at` (number or constant), `name`, `target`, `goals`, `given`, `knownWrong`, `round`, `approxSlips`, `hidden` (pack A) | «Calculer f(2)», «Montrer que f(e) = …», «M ∈ C ?», u₀…u₄ from f(n), the value of the tangent at a point |
| `have:tpl.num_exact` | an exact number with no function: the idea (pick), the computation (an exact line from `ref` down to `target`, e.g. √2400 = 20√6, 27π, a power), optional `round`, conclusion. Args `ref`, `target`, `goals`, `label`, `knownWrong`, `round` (pack A; part of `need:tpl.numbers`) | radicals in simplest form, a value given by a formula, σ = √V ≈ … |
| `have:tpl.numbers` | the 1ère/2ème number skills (pack B2-line, 2026-12-12, `src/method/templatesNumbers.ts`, with `num_exact`, `num_claim` and `letter_lines` before it): `num_power` (rules of powers; `constants` for letters such as a = √5 + 2; huge exponents a²⁰²⁶ checked on a log scale, `src/engine/logScale.ts`), `num_radical` (`form: simplest` or `rationalised`: no √ left in a denominator), `num_sci` (a × 10ⁿ with 1 ≤ a < 10; `order: true` adds the ordre de grandeur on card `approx`), `num_percent` (`kind: of`, `increase`, `decrease`, `base`, `rate` as a decimal; slips: /100 forgotten, the rate added, the part only), `num_bounds` (an encadrement from a given one, 2,236 < √5 < 2,237: `given`, `constants`, `claim` or two `claims` with `via`; every inequality written with the given number must hold for the whole given interval; a tighter true encadrement is a step, not the end). Not yet: a % key (he types 0,19 or 19/100), «decimal or not» as a property, a parameter letter other than x in `num_*` | A = 4 by the rules of powers; B = 1,8 × 10⁶, ordre 2 × 10⁶; 3/(√2 + 1) = 3√2 − 3; 12 % de 1000; 0,236 < √5 − 2 < 0,237 |
| `have:tpl.absolute_value` | \|…\| (pack B2-line, 2026-12-12, `src/method/templatesAbs.ts` on `src/engine/absValue.ts`): `abs_number` (the sign of each inside, then the bars dropped: \|√3 − 2\| = 2 − √3; slip: the sign kept), `abs_on` (an expression with bars on an interval, `on`, then optional `bounds` 1/4 ≤ \|x − 2\| ≤ 1), `abs_solve` (\|ax + b\| rel k, the distance reading centre/radius, the set computed by the engine; `other` for \|A\| = \|B\|), `abs_cases` (several bars: one ⇔ chain per case, 2 to 4 cases covering ℝ, then the union). Variable x only. Not yet: a parameter (\|m − 3\| = 9 in m, t), \|…\| in a piecewise definition of a function, sequences \|uₙ − ℓ\| | \|x − 1\| ≤ 3 ⇔ S = [−2 ; 4]; \|x + 1\| > 2; \|x − 1\| + \|x − 3\| = 4 |
| `have:comp.IntervalBuilder` | an interval or a union drawn on G0's graduated line as a board step (pack B2-line, 2026-12-12, mockup A «Poser les bornes», `src/components/algebra/IntervalBuilder.tsx`, engine `src/engine/intervalDrawing.ts`, board judge `src/method/intervalLine.ts`, template `interval_draw` in `src/method/templatesInterval.ts`): taps put ends on graduations, a second tap opens the bracket, ±∞ buttons, up to 3 pieces, a lone point {2}; the engine says what is off (count, end, bracket, ∞), never the right end. `start` checks the set is exactly the solutions of an inequation; `solve: { goals }` puts the ⇔ chain first. Not yet: ends that are not graduations (√3 on the line), an intersection drawn as two layers (write it as the computed set) | [1 ; 7/4] on a line in quarters; ]−∞ ; −3[ ∪ ]1 ; +∞[ |
| `have:tpl.fn_relation` | one claim for all x of an interval, or a double inequality «a ≤ … ≤ b» (`lower`, `lowerRel`: the lower half on its own card `bound`, Pack 0), with an optional «vérifier que» rewriting first. Args `lhs`, `rel`, `rhs`, `on`, `rewriteGoals`, `given`; `variable` (one real letter instead of x: «pour tout t ∈ I») and `constants` (pack B1). An equality on an interval is `fn_rewrite` with `on` | «Montrer que pour tout x ∈ I, …», position of a curve and a line |
| `have:tpl.fn_equiv` | a chain of ⇔ on D to a goal form; reads \|…\|, √2 coefficients and an empty truth set (x² = −1, 2 = 0), tested in Pack 0. Args `start`, `goals`, `on`; `variable` (k, m, t…), `constants` (a chain ending on x = α), `set: true` (his last statement may be a set or «… ou …», `have:line.solution_set`; goals may be written as sets) (pack B1) | solving an equation or inequation to one condition, or to its solution set |
| `have:tpl.fn_encadrement` | the theorem (pick), the signs at the bounds, `a < α < b`, an optional closing pick. Args `g`, `interval`, `amplitude`, `printed`; `constant: "β"` for a root named otherwise (β, γ, θ…; its key replaces α, pack B1) | TVI: «Montrer que l'équation admet une unique solution α et que a < α < b» |
| `have:tpl.letter_lines` | the idea (pick), lines from `ref` down to `target` / `goals` in the step's letters and constants (an expr node), conclusion (pick). Args `letters` (`["a", "b"]`, `{name, on}`, `{name, whole: {min, max}}`), `constants` (`{"α": {g, interval}}`, `{"φ": "(1+sqrt(5))/2"}`, or `{cases: [...]}`), `names` (`{f: "x^2/(x^2+1)"}`), `ref`, `target`, `goals`, `knownWrong`, `exclude`, `given`, `label`, `derivativeOf` (pack B1) | `have:line.letters`, `have:line.param`, `have:line.relation_const` |
| `have:tpl.num_claim` | the idea (pick), chains of numbers showing a claim with no x (`have:line.relation_const`), conclusion (pick). Args `claim` (one or two relations), `constants` (one case) (pack B1) | «Montrer que 0 < 3/2 − √2 < 0,1», «ln β < 0» |
| `have:tpl.curve_read` | graded reading of a drawn curve whose formula is hidden (`src/method/templatesCurve.ts`, pack C): one read per card (`read1` … `read12`): `value` (f(a), or a slope `of: "f'"`, one side with `side`), `limit` (a limit line read, no rewriting asked; `body` f(x) − (x + 2), f(x)/x), `count` (solutions of f(x) = m for one m, or by `cases` on m: below, at, between, above; each case confirmed to give one count), `solutions` (a set read, `fn_equiv` `set: true`), `image` (the finite ends of f(I) as values; brackets a pick), `domain`; `facts` confirm the picks: `signs`, `variations`, `asymptote` (x = a, y = L, y = ax + b), `continuity`. Args `expr` or `pieces` (a jump allowed), `name`, `constants` (a point may be α), `reads`, `facts` | reading a value, a slope, a limit, an asymptote, a table or a sign on an annex curve; «discuter graphiquement le nombre de solutions de f(x) = m»; f(I) read; S read on the curve |
| `have:tpl.analysis_small` | narrowed (pack C; one-sided derivability is `have:tpl.fn_limit_lines` on the rate): `ask: continuity` (lim at a⁻ of the left formula, lim at a⁺ of the right one, f(a), the claim confirmed), `extension` (the limit, both sides or `sides: each`, the extension's value), `half_tangents` (the slope on each side, each half-tangent's equation, «point anguleux» confirmed), `inflection` (`second` checked as f″, the sign change at a and the point's ordinate, `at2`; `none: {on, sign}`; `by: tangent` when the curve crosses its tangent). Args `left` / `right` or `expr`, `at`, `value`, `leftLimit`, `rightLimit`, `limit`, `slopes`, `lines`, `continuous`, `angular` | continuity at a junction of two formulas, prolongement par continuité, demi-tangentes at a corner, point d'inflexion |
| `have:tpl.reciprocal` | (`src/method/templatesCalculus.ts`, pack C) f strictly monotone on I confirmed (`direction`), then `ask`: `bijection` (the ends of J: a value at a closed end, a limit line at an open one), `value` (f⁻¹(b), found by bisection), `formula` (f⁻¹(x) as a line on J, checked by f(g(x)) = x; the ⇔ chain in x and y stays on the copy), `derivative` (f⁻¹(b), f′(a), (f⁻¹)′(b), the tangent to C′; or a formula `(f⁻¹)′(y) = 1/(1 + y²)` in the paper's letter), `mirror` (a symmetric point, C′'s vertical tangent and swapped asymptote confirmed). Args `expr`, `on`, `direction`, `ends`, `at`, `value`, `antecedent`, `slope`, `image`, `target`, `formula`, `variable`, `tangent`, `point`, `features` | «f réalise une bijection de I sur J», f⁻¹(b), the formula of f⁻¹, (f⁻¹)′(b), «tracer C′» facts |
| `have:tpl.primitive` | a primitive, judged up to a constant (`ExprSpec.upToConstant`: any primitive finishes; `constant: "k"` lets him write + k), checked by F₀′ = f (`src/engine/primitive.ts`, never a symbolic integrator); with `condition: {at, value}` the constant k (a value) and THE primitive asked (a line, exact); `known: true` when F₀ is printed by an earlier question; `variable` t (pack C). Args `expr`, `primitive`, `on`, `goals`, `knownWrong`, `condition`, `constantValue`, `target`, `name` | «Déterminer une primitive de f sur I», «la primitive qui s'annule en a», «en déduire une primitive de k» |
| `have:tpl.diffeq` | y′ = a y + b(x) or y″ + ω²y = 0 (`src/engine/diffeq.ts`, pack C): `ask: solve`: the general solution as a line in the variable, the constant letter(s) and the parameters (the content's family confirmed to be every solution: solves for every constant, affine, independent), the constant(s) from `initial` (a value, or a line in the parameters: C = −3/k), the solution asked; `ask: check`: the substitution written down to its value, y(x₀) and y′(x₀), «vrai / faux» confirmed. Args `order`, `a`, `b`, `omega2`, `variable` (t), `params` (k > 0), `constants`, `general`, `initial`, `constantValues`, `target`, `candidate`, `deriv`, `second`, `substituteGoal`, `claim` | «Résoudre y′ = ay + b», the solution with y(0) = …, «vrai ou faux: f est solution de y″ + 4y = 0 avec …» |
| `have:tpl.curve_draw` | placing on the paper's figure, checked by the engine (`src/method/templatesDraw.ts`, `src/engine/placement.ts`, component `GridPlacer`; pack C, the owner's mockups A + C, D128): one card per `place` step (`place1` … `place6`), each with points (he taps a grid crossing; right within half a grid step on each axis, and the note names the coordinate that is off) and lines (a point, then «avance r, monte m» carreaux: a tangent at a point `tangentAt`, a line `through` + `slope` (a text such as `1+β`, `1-1/e`), `anchor: "any"` for any point of the line, `vertical: a`); then reads as `curve_read` makes them (`read1` …: a value, a solution set S read on the drawing, a count). Targets: a point's y is the curve's value or a text checked against it, a tangent's slope the engine's derivative. Args `expr` or `pieces` (optional), `name`, `grid {x, y, step | stepX, stepY}` (at most 40 squares per axis), `curves`, `lines`, `points` (the printed figure), `constants`, `place`, `reads`, `facts` | «Placer les points A(2, f(2)) et B …», «Tracer la tangente (T) à (C) au point d'abscisse 1» (its position checked), «Tracer D1 et D2 et lire leur point d'intersection», «Résoudre graphiquement f(x) ≥ g(x)», «Placer les points d'abscisses −3, 1/2 et 2 sur une droite graduée», «Placer A₀ … A₄ (n ; uₙ)». **Pack G0 (2026-12-11):** `axis {from, to, step}` instead of `grid` places points on a graduated line (component `PointPlacer`, his line `A(2) B(-1)`, right within half a graduation), and a point `term: "u"` with `sequences` takes y = uₙ from `engine.sequences` (x a whole index) |
| `have:tpl.sequence_basic` | (`src/method/templatesSequence.ts`, pack E) `seq_basic`: v arithmetic or geometric, confirmed by the engine (`nature`, `ratio` / `difference` checked); `ask` among `relation` (vₙ₊₁ = q vₙ from the definitions, the bare answer is not his work), `first` (v₀ as an exact value line), `general` (vₙ in n, «terms»), `sum` (Sₙ = …, a named sum `{"sum": "v"}`; `sumKnownWrong` for the count of terms), `term` (a term, up to index 60 for a formula in n). `seq_terms`: up to 4 terms, each an exact value line. Args `sequences` (`{u0, f}`, `{expr, start}`, `{of, base}`, `{sum, from}`), `name`, `nature`, `ratio`, `difference`, `ask`, `k`, `generalGoals`, `sumGoals`, `knownWrong`, `on`, `base`, `mode` | the first terms, «vₙ est géométrique de raison q», v₀, vₙ en fonction de n, a far term, Sₙ |
| `have:tpl.sequence_study` | (`templatesSequence.ts`, pack E) `seq_induction`: a bound by récurrence on uₙ₊₁ = f(uₙ) (one or two relations with numbers: `u(n)>0`, `1<=u(n)<=3`), the init (a claim between numbers) and the heredity (a claim on uₙ₊₁ for uₙ in the bound, `heredity2` for the lower half); the whole proof checked first (init, f maps the bound into itself, the terms). `seq_monotony`: uₙ₊₁ − uₙ (or `by: ratio`) down to its form, its sign for every uₙ (recurrent); `direction` confirmed on the terms. `seq_limit`: f(x) = x solved on I (`fn_equiv`; the one fixed point and the limit confirmed), and the lim line. `seq_lines`: free steps `step1` … `step8` of kind `line`, `value`, `claim`, `limit` | «Montrer par récurrence que 0 ≤ uₙ < 2», «étudier la monotonie», «en déduire que (uₙ) converge et calculer sa limite», an identity with uₙ, a limit by comparison as a lim line |
| `have:tpl.integral_value` | (`src/method/templatesIntegral.ts`, pack D) `int_value`: the primitive (up to a constant, `tpl.primitive` judge), F(b) − F(a) down to the value (exact line), optional area in cm² (`area: true`, `unit: {cm2}`: the value times the unit, in u.a. then cm²). Args `expr`, `from`, `to`, `primitive`, `value`, `forms`, `knownWrong`, `primitiveGoals`, `primitiveWrong`, `primitiveName` (F, G), `variable` (t), `known` (F printed earlier), `name` (I, J, K, L), `integrals` (earlier integrals as values), `param` (`{name, on}` or `{name, whole}`), `on`, `area`, `unit`, `areaValue`, `areaForms`, `areaWrong`. `int_steps`: free steps `step1` … `step8` (kind `value`, `line`, `claim` between integrals named in `integrals`: linearity, Chasles, «I + J = …», «K = J − I») | «Calculer ∫₀¹ (x² + 1) dx», «Calculer I + J puis en déduire I et J», «l'aire du domaine en cm²» (the computation; the shaded figure is `need:comp.AreaUnderCurve`) |
| `have:tpl.ipp` | (pack D) `int_parts`: the choice of u and v′ (pick), u′ (line in x), v (a primitive of v′, up to a constant), the bracket [u v]ₐᵇ written u(b)v(b) − u(a)v(a) with u(□), v(□) chips, down to its value (exact line), the integral that remains (primitive G and value), the result (exact line). Checked by `checkParts`: u′, v′ = dv, and boundary − rest equal to the quadrature. Args `u`, `dv`, `du`, `v`, `from`, `to`, `boundary`, `rest` (`{primitive, value}`), `value`, `name`, `param`, `on`, `duGoals`, `duWrong`, `vGoals`, `vWrong`, `boundaryGoals`, `boundaryWrong`, `forms`, `knownWrong` | «À l'aide d'une intégration par parties, calculer ∫₁^e x ln x dx», ∫₁^λ ln x dx |
| `have:tpl.integral_bounds` | (pack D) `int_bounds`: `ask: positivity` (the sign of f on [a, b] confirmed at 401 points, a pick; ∫ ≥ 0 a claim), `ask: order` (lower ≤ f ≤ upper on [a, b] confirmed, each bound integrated by a primitive (lines), the encadrement «… ≤ K ≤ …» a claim decided by the engine), `ask: mean` (the mean value 1/(b − a)·∫ as a line). With a parameter the sign is a pick and the claim is refused at build. Args `expr`, `from`, `to`, `ask`, `rel`, `lower`, `upper`, `lowerPrimitive`, `lowerValue`, `upperPrimitive`, `upperValue`, `name`, `value`, `claim`, `primitive`, `mean`, `param`, `on` | «Montrer que ∫ ≥ 0», «Montrer que pour tout x ∈ [0, 1], 1 − x ≤ e^(−x) ≤ 1 puis en déduire un encadrement de K», «la valeur moyenne de f sur [a, b]» |
| `have:tpl.integral_function` | (pack D) `int_function`: F(x) = ∫ₐ^u(x) f(t) dt: continuity of f (pick), F′(x) = u′(x) f(u(x)) as a line (checked by the theorem, `boundFunction`), values of F (F(a) = 0, a value known by a primitive), and composed functions G(x) = F(…) whose derivative uses F′ (G′(x) a line with F′ printed), or a G constant shown by G′ = 0 and one value. Args `integrand` (in t), `lower`, `upper` (a or u(x)), `on`, `name` (F, G, H), `derivative`, `derivativeGoals`, `derivativeWrong`, `integrandName`, `given`, `values` (`[{at, value}]`), `compose` (`[{name, expr, derivative, goals, on, given, knownWrong, constant}]`) | «F(x) = ∫₁ˣ e^t/t dt: montrer que F est dérivable et calculer F′(x)», «G(x) = F(2x) − F(x)», «montrer que H est constante» |

## 1.6 Probability and counting templates

| id | what it checks / shows | the question shapes it serves |
|---|---|---|
| `have:tpl.urn_exactly_j` | total, favourable, ratio for «exactly j of a colour among k drawn» (j = 0: none), ordered or not; `ask: count` gives the count only | urn / committee draws, «exactement», «aucun» |
| `have:tpl.urn_at_least_one` | «au moins un» through the opposite event | «au moins une boule rouge», «au moins un garçon» |
| `have:tpl.binomial_term` | a sequence's probability, the count of sequences, P(X = k) | binomial law, one term |
| `have:tpl.binomial_moments` | E(X) and V(X) for one trial, then n trials | «Calculer E(X) et V(X)» of a binomial |
| `have:tpl.binomial_extreme` | n independent games: all won, at least one won (3-level tree, no X) | 3ème repeated games |
| `have:tpl.tree_other_path` | p(Ā ∩ F) from the tree, then p(F) split by paths | total probability |
| `have:tpl.tree_conditional` | p(Ā), the rule, p(F/Ā) | a missing conditional branch |
| `have:tpl.tree_complete` | every missing branch of a two-event tree | «Compléter l'arbre» |
| `have:tpl.tree_reverse` | p(F̄), p(Ā ∩ F̄), p(Ā/F̄) | Bayes on a given tree |
| `have:tpl.draw_tree` | two draws from an urn with or without replacement; asks `paths`, `same`, `at_least_one`, `second`, `first` | 3ème urn tree, «la deuxième boule est rouge» |
| `have:tpl.compare_results` | earlier results compared with engine-checked claim cards | «quelle façon de tirer est la plus favorable» |
| `have:tpl.tree_from_urn` | the bac tree p(B/A), p(A ∩ B): asks `branches`, `total`, `bayes`; urn with put-back rule, or given branches with optional reads (D126, D127) | bac trees, total probability, Bayes, two different experiments |
| `have:tpl.num_same` | numbered balls: the k balls carry the same number | «les boules portent le même numéro» |
| `have:tpl.num_at_least` | numbered balls: at least one ball carries a value | «au moins une boule porte 0» |
| `have:tpl.num_law` | law of X read on numbered balls (sum, product…): values, reuse, others, sum = 1 | «Déterminer la loi de X» (urn of numbers) |
| `have:tpl.num_moments` | E(X), E(X²), V(X) | expectation and variance from a law |
| `have:tpl.num_law_event` | an event of X read on its law (`p(X ≤ E(X))`) | probability of an event of X |
| `have:tpl.num_conditional` | P(A/B) = P(A ∩ B)/P(B) on engine events | a conditional probability on an urn |
| `have:tpl.num_repeat_law` | n repeated trials: P(X = k) for a number k, for any k (in n and k), or «at least one» 1 − qⁿ | Bernoulli repetition, pₙ in n |
| `have:tpl.num_repeat_mean` | E(X) = np (`ask: mean`), bound and smallest n | mean of a binomial in n |
| `have:tpl.num_repeat_rank` | rank of the first success qᵏ⁻¹p | geometric-law questions |
| `have:tpl.num_repeat_smallest` | smallest n with 1 − qⁿ ≥ c: ⇔ lines with ln, the whole-number answer | «le plus petit entier n tel que» |
| `have:tpl.law_given` | the law of X from earlier results (1 − the others), and E(X) | law built from tree results, gains |
| `have:tpl.prob_events` | finite law with weights (loaded die) or a group in boxes; asks `unknown`, `event`, `union`, `neither`, `compare`, `only_one` | p(A ∪ B), complement, loaded die, «ni … ni» |
| `have:tpl.count_product` | stages multiplied (shrinking, repeated, a part chosen at once) | bureaux, seatings 10!, votes 3¹⁰, comités |
| `have:tpl.count_choose_then_fill` | choose who takes one option, the others fill the rest | C(10,4) × 2⁶ |
| `have:tpl.count_block` | a group sits side by side | 5 × 6! × 4! |
| `have:tpl.count_complement_named` | all minus those holding two named members | C(10,4) − C(8,2) |
| `have:tpl.set_union` | card(A), card(B), card(A ∩ B), card(A ∪ B), neither, for multiples in {1…n} | inclusion–exclusion |
| `have:tpl.count_formula` | n!, A(n,p), C(n,p) and p!·C(n,p) = A(n,p) | computing the formulas |
| `have:tpl.count_simplify` | (n + s)!/n! written without «!» (lines in n) | «Simplifier» factorial quotients |
| `have:tpl.choose_solve` | C(n,k) = value: the formula in n, the table, the check | «Déterminer n tel que C(n,2) = 45» |
| `have:tpl.pascal_step` | C(n−1,p−1), C(n−1,p), then C(n,p) by Pascal | Pascal's rule |
| `have:tpl.choose_symmetry` | C(n,p) = C(n,n−p) without calculation | symmetry of C |
| `have:tpl.binomial_expand` | (ax + b)ⁿ expanded (lines in x) | binôme de Newton |
| `have:tpl.binomial_coefficient` | the coefficient of xᵏ in (ax + b)ⁿ | one coefficient |
| `have:tpl.binomial_identity` | Σ bᵏ C(n,k) = (1 + b)ⁿ: proof by cards, or its value for one n | sum identities |
| `have:tpl.parts_count` | parts of a set: all, exactly / fewer than / at least `size` elements | «nombre de parties» |
| `have:tpl.law_general` | (pack M) two pieces: independence on a tree, `tree_from_urn` `ask: independence` (p(A ∩ B) as a line, p(A) × p(B) as a line, «égales / différentes» a `count_claim` pick on the named values `m` = p(A ∩ B) and `q` = p(A) × p(B), the conclusion a pick; urn or given `branches`); a game with gains, `num_law` `gain: {per, stake}` (X = per × valueFn − stake), with `ask: values` the «Montrer que X prend les valeurs …» lines alone, without `ask` the law on X's values | «A et B sont-ils indépendants ?» on a tree; «on gagne 5 D par boule rouge, la mise est 3 D: loi de X» |
| `have:tpl.prob_continuous` | (pack M, `src/method/templatesContinuous.ts`, engine `src/engine/continuous.ts`) `law: {uniform, on: [a, b]}` or `{exponential, lambda}` (a number or `"λ"`), `variable`, `ask`: `prob` (p(X ≤ t), p(t ≤ X ≤ u), p(X > t): the formula pick, the value line, exact with e^(−λt) for the exponential law; optional `round`), `conditional` (`given`, optional `meet: true` for the intersection pick; p(A ∩ B), p(B), the quotient; the memoryless form accepted), `parameter` (`from: {event, p}`: the ⇔ chain to λ = −ln(s)/t, rounded), `threshold` (`p`, `side`: t with p(X ≤ t) = p, rounded; `months: true` the nearest whole month). Args `event`, `given`, `meet`, `from`, `p`, `side`, `round`, `months`, `target`, `goals`, `knownWrong` | «X suit la loi uniforme sur [0, 10]: p(2 ≤ X ≤ 5)», «loi exponentielle de paramètre λ: p(X > 3), p(X > 5 / X > 2), λ tel que p(X > 2) = 0,8, la durée médiane à un mois près» |
| `have:tpl.count_two_urns` | (pack M, `src/method/templatesTwoUrns.ts`, engine `src/engine/twoUrns.ts`) k₁ balls from urn U₁ and k₂ from U₂: `urns: [{reds, others, k}, {…}]`, `ask`: `total` (each urn, then the product), `reds` with `count` (the split of the reds between the urns, each case's product, the sum; one case alone when only one split exists), `same` (both draws the same colour), `at_least` (all minus none) | «on tire 2 boules de U₁ et 2 de U₂: nombre de tirages, tirages contenant exactement 2 rouges, au moins une rouge» |
| `have:tpl.urn_two_attributes` | (pack M, same file) balls with a colour and a number (`balls: [["R", 1], …]`, `k`): «same colour» A and «same number» B, `ask: and` (the meaning pick, card(A ∩ B) as a sum of C(size, k) over the colour-number groups, p(A ∩ B) reduced), `union: true` adds p(A ∪ B) = p(A) + p(B) − p(A ∩ B) | «les boules tirées ont la même couleur et le même numéro», then «… ou …» |

## 1.7 Generic template

| id | what it checks / shows | the question shapes it serves |
|---|---|---|
| `have:tpl.int_lines` | steps of lines in n, k, m on a grid (`kind: line` with a ref, or `kind: equiv` to a goal), the other cards picks; keys `step1` to `step8` | any question whose answers are formulas or ⇔ chains in whole-number letters |

## 1.8 Components (registry, built)

Built and registered (`src/components/registry.ts`). On the board they are pictures (`have:generic.picture`), the paper's tree, or repair stages; the graded tasks (EventPicker, LawBuilder, VariationTableBuilder) come from the old guided lesson and are not used as board steps.

| id | what it checks / shows | the question shapes it serves |
|---|---|---|
| `have:comp.GeometryCanvas` | (pack G1, 2026-12-12, the owner's mockup A «Figure épinglée»; `src/components/geometry/GeometryCanvas.tsx`, model `src/engine/geo2d.ts`) the plane figure drawn from the engine's model (one scale across and up): points with their names, segments, lines, rays, circles, polygons, and the paper's marks (right-angle square, equal-length ticks, parallel arrows, equal-angle arcs, a text such as «6 m»), every mark a claim checked in the 6 positions before the props are accepted. Pinned above the board as a strip that a tap opens (an exercise's or a question's `figure` whose component is `GeometryCanvas`); a tap on a point or a segment writes its name on his line. Placing (`place`): he taps the marked segment, line or circle, the point snaps to 1/12 (15° on a circle); on the board through `tpl.geo_place`, in task mode (`check`) judged against the model's hidden point. Construction steps one by one (`steps`). Events, readonly and replay. Not built: a compass tool (plan (e) 4), animated transformations and LocusTracer (pack H), weighted points (G3) | «Construire», «Faire une figure», «Placer le point P sur [BD] tel que BP = BD/3», the exercise's figure while he writes |
| `have:tpl.geo_place` | (pack G1, 2026-12-12, `src/method/templatesGeoPlace.ts`) placing points on a plane figure, checked by the engine: one card per entry of `place` (`place1` … `place4`), each with 1 to 4 points `{id, on: {segment} / {line} / {circle: {centre, through / radius}}, n?, label?}`; the point is a hidden point of `figure` built by its construction (a third of a segment `along`, an intersection, a meeting with a circle `cut` / `circles`, a rotation…), so its place is the engine's. His line `P[BD]4/12`; right within half a snap step; notes: counted from the other end, off, not placed. Args `figure` (the exercise's list of points, as `tpl.geo_values` / `tpl.geo_claims`), `objects`, `marks`, `labels`, `place`. The screen never gets the points still to place | «Placer l'anneau P sur [BD] tel que BP = BD/3», «Construire le point E tel que C = B*E», «Construire Ω» (after the plan cards in order) |
| `have:tpl.geo_values` | (pack G1, 2026-12-12, session g1-claims; `src/method/templatesGeo.ts`, line judge `src/method/geoLine.ts`, engine `src/engine/geoClaims.ts` on `geo2d.ts`) value lines with segment and angle names: a point-name reader, the ∠ key (∠ABC; ang(ABC), ABC^ and \\widehat also read), ° and 𝒜; one calculator layer with the point rows under it; a value line is final only when it names the asked quantity and ends on a number form; each step may carry a `gl.*` reason card (34 geometry cards in `src/content/reasons/lowerCards.json`, conditions checked on the figure). Not yet: trig of a degree angle, unknowns, letter parameters in a value line | BD = √(AB² + AD²) ≈ 10,82 (Pythagore); OD/OB = OC/OA (Thalès); ∠AOI = 60 (correspondants) |
| `have:tpl.geo_claims` | (pack G1, 2026-12-12, session g1-claims; same files) claim lines and cards on a plane figure: the claim reader (∥, ⊥, ∈, =, «I = A*C», nature words as picks), claim cards whose truth the engine computes in the 6 positions, the loader's check of each reason's conditions, «pas toujours vrai» with `figureAt` (the failing position, for the canvas). Value cards come before claim cards inside one step; split the step for «claim, then value». Not yet: nature words as keys (losange… stay picks), volumes and 3D | (PQ) ∥ (AD) by the converse of Thalès; (OI) ∥ (BC) (two perpendiculars); [BD) bissectrice |
| `have:tpl.areas` | (pack G1, 2026-12-12, session g1-claims; same files) areas of plane figures as value lines with 𝒜, checked on the figure model | 𝒜(ABC) = AB × AC / 2 |
| `have:comp.PointPlacer` | task (pack G0, 2026-12-11, `src/components/geometry/PointPlacer.tsx`): he taps graduations of a graduated line to place labelled points (tap again to remove), or, in `axis: "plane"`, places points in a repère (GridPlacer's grid). Events, readonly and replay, judged on the board by `curve_draw` | «Placer sur une droite graduée», «Placer les points A(−2 ; 1)…», the points (n ; uₙ) of a sequence |
| `have:comp.ComplexPlane` | task (pack J4, 2026-12-12, mockup A «Repère + affixes», `src/components/complex/ComplexPlane.tsx`): a repère with Re and Im axes and its grid, the paper's points, segments, lines, half-lines, circles and polygons drawn; he taps a crossing to place each point and its affix is written under the plane (z_A = 2 + 3i); his line `A(2;3) B(1;-2)` is judged by `placeLine.ts`. On the board: `cx_geometry` arg `place: { grid: { re, im, step? }, points, show? }` (each affix must be a crossing). Pad: the step's names z_A, z_B as chips. **Not covered:** drawing a set (a half-line or a circle by two taps), a point dragged on a set with its image moving. | component |
| `have:comp.Urn` | the urn's balls (select mode draws k) | making a draw concrete |
| `have:comp.OutcomeSpace` | every outcome as chips, coloured by value or event, with the count | ordered vs unordered, listing outcomes |
| `have:comp.EventPicker` | task: tap every favourable outcome (old lesson) | listing an event |
| `have:comp.ComplementView` | P(E) and P(Ē) as one split bar | «au moins un» |
| `have:comp.LawBuilder` | task: fill the law of X (old lesson) | law of X |
| `have:comp.LawChart` | the law as bars, sum 1, E(X), E(X²), V(X) step by step | after the law |
| `have:comp.GroupBoxes` | ordered draws grouped in boxes of k! | A(n,k) = k!·C(n,k) |
| `have:comp.ChoiceProduct` | two stages of choice as rows × columns or end to end | product vs sum |
| `have:comp.SlotsPattern` | mark k of n slots, list the patterns, Pascal row | C(n,k), Pascal |
| `have:comp.PartWholeBar` | a value placed on a bar from 0 to the whole | a probability above 1, a fraction of a quantity |
| `have:comp.SpreadSlider` | Bernoulli slider: distances, squares, contributions | variance |
| `have:comp.RepeatedRuns` | N runs as N cells, stages, a tally (S / N = E(X)) | frequency meaning of p and E(X) |
| `have:comp.VariableTable` | outcomes of S/F patterns grouped by the value of X, with checks | law of a variable on patterns |
| `have:comp.BinomialExplorer` | bars of P(X = k) for n and p, the term written with numbers | the binomial law |
| `have:comp.EventAreaModel` | a sample space as a bar of slices; complement, ∩, ∪, conditional | events on a finite set |
| `have:comp.UrnTemplate` | a worked example on a fresh urn | after an answer was shown |
| `have:comp.ProbabilityTree` | a two-event tree as the exam prints it, values found, «?» elsewhere | trees |
| `have:comp.FunctionPlot` | curves with engine-placed points, asymptotes and guide lines (registry or `expr:` functions) | reading a curve, shape, behaviour at ∞ |
| `have:comp.PointOnCurve` | f(x) and f(−x) live for a dragged x | parity |
| `have:comp.FoldSymmetry` | fold the left half over the y-axis | parity as a picture |
| `have:comp.LimitExplorer` | numerator, denominator and f(x) as x goes to ±∞ | limits at infinity |
| `have:comp.SecantToTangent` | a secant whose second point slides to the first | f′(a) as a limit |
| `have:comp.TangentSlope` | the tangent and the sign of its slope as x moves | sign of f′ and variations |
| `have:comp.VariationTableBuilder` | task: choose signs and arrows (old lesson; f continuous on the scan only) | tableau de variation |
| `have:comp.AreaUnderCurve` | (pack D, 2026-12-11, the owner's mockup A «Les quatre bords» with B's tap-to-hatch as a mode; `src/components/analysis/AreaUnderCurve.tsx`, `src/engine/area.ts`, `src/method/templatesArea.ts`) the region of an area: he picks the border on top, the border below (a curve or the axis) and two vertical lines, or (`mode: "hatch"`) taps inside the region; the engine says where the top is against the bottom on his segment (the sign of top − bottom, as math), sets up 𝒜 = ∫ (top − bottom) dx from his picks, and draws the unit square with 1 u.a. in cm². On the board: the `region` card of `int_value` (`region: {window, curves, axis, cuts, top, bottom, from, to, unit, mode}`; the integrand must be top − bottom and the bounds the region's), or `area_region` (`region` / `regions`, cards `region1` … `region3`) for «hachurer». Checked at build: top ≥ bottom on [from, to], the lines on the figure, a tap finds the region in hatch mode. Not built: a bound in a parameter (A(λ), mockup C, later) | «Calculer en cm² l'aire de la partie limitée par 𝒫 et D», «Hachurer la partie limitée par (C), l'axe et x = 0, x = 1» |
| `have:comp.PredictReveal` | predict first, then the inner component reveals | any «guess first» moment |
| `have:comp.CompareTwo` | two components side by side | two cases compared |
| `have:comp.ExampleGenerator` | another engine-checked example of a rule | quotient rule, parity |
| `have:comp.NumericTwin` | numbers in place of the letters, both sides compared | checking an identity before proving it |
| `have:comp.StepThrough` | a computation revealed one step at a time | a worked calculation |
| `have:comp.TrigCircle` | (pack F2, 2026-12-12, mockup A «Toucher les graduations»; `src/components/trig/TrigCircle.tsx`, engine `src/engine/trigCircle.ts`) the trigonometric circle graduated by π/2, π/6 or π/12: he taps graduations to place named points (A, B, C…) or unnamed ones (the solutions of an equation), a tap on a point removes it; judged by the engine (principal measures, congruent). On the board: template `trig_circle` (points + optional `measures: true`, one `angle_measure` line per point first; `check` a sin/cos value verified), the circle replaces the pad on the step | 47π/6, −22π/3, 1001π/4 placed on 𝒞; the solutions of sin x = 1/2 shown on the circle |

Reserved names with no component behind them: CurveCompare, SequenceExplorer, InverseMirror, ParameterPlayground, CounterexampleHunt, WorkedExample. They are listed in Part 2 when a question needs them.

## 1.9 Engine modules (for reference; see rule 13 for `need:engine.*`)

| Module | State |
|---|---|
| `expression/` (safe parser, equivalence by samples, counting notation, LaTeX) | real; real numbers only |
| `limit.ts`, `extendedReal.ts`, `relation.ts`, `exactValue.ts`, `constantPoint.ts` (π points) | real: limits by rules and numbers, formes indéterminées, relations on intervals, ⇔ truth sets, roots |
| `analysis.ts` | real: function registry + `expr:` functions, numeric derivative, parity, sign changes, limit probe, numeric ∫ (Simpson, used by no line yet) |
| `rational.ts`, `rationalFormat.ts`, `combinatorics.ts`, `intSets.ts` | real: exact fractions, n!, A, C, sets of multiples |
| `probability.ts`, `tree.ts`, `distribution.ts`, `binomialSafe.ts`, `atLeastOnce.ts`, `urnVariants.ts`, `grouping.ts`, `stagedCount.ts`, `runs.ts`, `partWhole.ts`, `spreadChecks.ts`, `coincidence.ts` | real: everything probability and counting |
| `sequences.ts` (`have:engine.sequences`) | real (pack E): recurrent (with n), explicit, «of» another sequence, sums; exact terms (u₀ … u₁₂, a formula in n up to 60), float terms, nature (exact q or r), monotony, heredity of a bound, limit probe and confirmation, fixed points |
| `geo2d.ts` (`have:engine.geo2d`, pack G0, 2026-12-11; the figure model of pack G1, 2026-12-12) | real (pack G1 adds: a point free on a segment, a line or a circle, a line meeting a circle, two circles meeting, helper points on a perpendicular and a bisector; the canvas's objects and marks, each mark checked in the 6 positions; placing on an object with a snap, `tpl.geo_place` and `comp.GeometryCanvas` use it): a figure as points built from earlier ones (free, midpoint, intersection, along, parallel and perpendicular through a point, foot, translate, rotate, polar, second point on a circle, centroid), 6 positions of a free figure; lengths, angles in degrees, areas; claims (parallel, perpendicular, aligned, on a line, segment or circle, equal lengths, midpoint, equal angles) decided always / never / sometimes with a scaled tolerance; a value that moves with the figure is refused. Its tests replay `check_ch01.py` and `check_ch02.py` |
| `complex.ts` | **built in pack J (2026-12-12): see `have:engine.complex`** |
| arithmetic, transformations, space, statistics, intervals, matrices, conics, differential equations | **absent** |

---

# Part 2: what is missing (known so far)

Kind: **engine** (a module in `src/engine`), **line** (a line kind, with its parser nodes and its pad keys), **template** (a solution-graph template; usually needs its family's engine and line), **keys** (keys or parser additions to an existing line), **component** (a screen component). Size: S = about 1 build session, M = 2 to 3, L = 4 or more. «From» names the source: a C number of `docs/bac/maths/CAPABILITIES_PLAN.md`, or a component name of `docs/exercises/COMPONENTS_NEEDED.md` (the older maps of 1ère, 2ème Sc. and 3ème Sc. exp.).

A `need:line.*` includes its own keys. Do not add a key id beside it.

## 2.1 Foundations (every subject)

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:line.param` | **built in pack B1 (2026-12-07): use `have:line.param`** (`letter_lines` `letters` with x and the parameter, `whole` letters, `derivativeOf`; `fn_limit_lines` `param`). Left: a parameter in the limit point (x → m), sums with n terms, uₙ. lines with x **and** a parameter together: fₙ(x), xⁿ, t²ⁿ, a real m or θ, sums with n terms, limits like n·aⁿ; checked by sampling both | line + engine | L | C23 (only n, k, m alone are built) |
| `need:line.relation_const` | **built in pack B1 (2026-12-07): use `have:line.relation_const`** (`letter_lines` `constants`, `num_claim`, `fn_equiv` `constants`, `fn_encadrement` `constant: "β"`). Left: identities in two letters under a constraint. a constant defined by a relation (α with f(α) = α, αe^α = 1) used inside lines; identities that hold only on a constraint | line + engine | M | C24 |
| `need:line.solution_set` | **built in pack B1 (2026-12-07): use `have:line.solution_set`** (`fn_equiv` `set: true`, `src/engine/intervals.ts`). Left: «D = ℝ \ {…}» as a domain line (rule 16: a pick). Was: write a solution set: «x = a ou x = b», S = {…}, intervals and unions ]−∞, 2[ ∪ [3, +∞[, ∈, ∅; checked as a set by an intervals engine | line + engine + keys | M | Worksheet extension, `intervals.ts` |
| `need:line.letters` | **built in pack B1 (2026-12-07): use `have:line.letters`** (`letter_lines` `letters`, `fn_equiv` / `fn_relation` `variable`). Left: capital letters, f(x, y) in two letters under a constraint. lines in other or several real letters (a, b, y, t, θ…): literal calculation, identities in a and b, f(x, y) | line | S | Worksheet extension |
| `need:line.exact_real` | **built in pack A (2026-12-07): use `have:line.exact_real`.** exact values that are not fractions inside lines: √ and radicals, π, ln and e closed forms (2 − 2 ln 2, ln(3/2), 27π, 4√3), checked exactly, with √ and π keys | line + engine + keys | M | B1 pilots |
| `need:line.rounded` | **built in pack A (2026-12-07): use `have:line.rounded` (not inside the tree / law templates).** a line that checks an approximation the paper asks for («à 10⁻³ près», r ≈ 0,997, «à un mois près») against the value the engine computed, with the rounding rule stated | line | S | B1 (4s-probabilites-statistiques) |
| `need:tpl.fn_value` | **built in pack A (2026-12-07): use `have:tpl.fn_value`.** a plain value step: f(a), f′(a), A(e), «G ∈ (T)», with an exact form | template | S | B1 pilot (4s-analyse-b) |
| `need:line.system` | **built in pack B2.1 (2026-12-11): use `have:line.system` (`sys_solve`).** Left (2026-12-12): f(x) as an unknown, α, β eliminated; m, Cramer and capitals are built. linear systems of 2 or 3 equations: substitution and elimination lines, the solution couple or triple, the three cases | line + template | M | LinearSystemBoard |
| `need:key.more_functions` | **pack A built tan⁻¹ and log (`have:key.rare_functions`); pack V4 built cos⁻¹ in radians on scalar-product steps (`have:key.scalar`); arcsin, arccos in degrees and ⁿ√ are left.** arctan (and arccos, arcsin in degrees for 1ère/2ème), ⁿ√, log₁₀ in the parser and the pad, inside the existing lines (limits, derivatives, values) | keys | S | C7 (arctan) |
| `need:comp.CounterexampleHunt` | «try to break this claim»: the student proposes x, n or a bound and the engine says if the claim survives | component | S | reserved name |
| `need:comp.ParameterPlayground` | sliders for a, b, m with the linked curve and live engine values; also the old maps' SituationToGraph (a moving figure linked to its graph) | component | M | reserved name, SituationToGraph |

## 2.2 Numbers and algebra (1ère, 2ème, Info)

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:tpl.numbers` | **built in pack B2-line (2026-12-12): use `have:tpl.numbers`.** Left: a % key, «decimal or not», a parameter letter. **pack A built the exact radicals, π and powers (`have:tpl.num_exact`) and approximations (`have:line.rounded`); scientific notation, percentages / proportionality and encadrements are left.** exact numbers: radicals in simplest form (√2400 = 20√6), π, powers and scientific notation, fractions, percentages and proportionality, encadrements and approximations (the old BoundsRuler). The exact values themselves inside lines (√3, 27π) are `need:line.exact_real`; this template is the 1ère/2ème number skills built on it | template | S | 1ère/2ème maps, PartWholeBar percent mode |
| `need:tpl.polynomial` | **built in pack B2.2 (2026-12-12): use `have:tpl.polynomial`.** Left: another letter (m, y, a, q, cos x), a parameter in the coefficients, identification with letter coefficients, expressions in x₁, x₂. polynomials and the trinôme: expand / factor (identités remarquables), Δ and roots, factor by a known root, division and Horner, sign of a trinôme, discussion by a parameter, coefficients by identification (also f(x) = ax + b + c/(x − 2) in analysis); the old ProductGrid as its picture | template | M | Worksheet, ProductGrid, E.equiv |
| `need:tpl.absolute_value` | **built in pack B2-line (2026-12-12): use `have:tpl.absolute_value`.** Left: a parameter (m, t), bars in a piecewise function, sequences. \|x − a\| as a distance, dropping \| \| by cases, equations and inequations with \| \| | template | S | 1ère/2ème/3ème maps |
| `need:comp.IntervalBuilder` | **built in pack B2-line (2026-12-12): use `have:comp.IntervalBuilder`.** Left: ends that are not graduations, intersections as layers. build a domain or a solution set on a number line (open / closed ends, unions, isolated points) | component | M | IntervalBuilder (25 exercises) |
| `need:comp.TableBuilder` | **built in pack B2.2 (2026-12-12): use `have:comp.TableBuilder`.** Left: factors in sin x, cos x; limits at the ends. build a sign table or a variation table as a graded board step: roots, factor signs, the product row, arrows, values, limits, forbidden values (‖) | component | M | SignTableBuilder + VariationTableBuilder (extend) |

## 2.3 Analysis

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:tpl.curve_draw` | **built in pack C (2026-12-08, the owner chose mockups A + C): `have:tpl.curve_draw`, except a point defined from another constant (t₀ with F(t₀) = F(α), 4s-aa-bac-se-2025p4 II2d).** «Tracer (C)»: the student places key points, asymptotes, tangents and branches on FunctionPlot, checked against those features | template + component | M | C8 |
| `need:tpl.curve_read` | **built in pack C (2026-12-08): `have:tpl.curve_read`.** Graded reading of a given curve: a value, a sign, the number of solutions of f(x) = m (HorizontalLineSweep), the position of two curves (CurveCompare), a root by halving (BisectionStepper), a region before an area | template + component | M | C8, HorizontalLineSweep, CurveCompare, BisectionStepper |
| `need:tpl.analysis_small` | **built in pack C, narrowed (2026-12-08): `have:tpl.analysis_small`; one-sided derivatives are `have:tpl.fn_limit_lines`.** One-sided derivatives and demi-tangentes, extension by continuity, continuity / derivability at a junction (PiecewiseJoin picture), f″, convexity and inflection, infinite branches other than the branche parabolique, which `have:tpl.fn_limit_lines` already plays with `body: f(x)/x` and a pick (bac2024p-ex3) (branche parabolique) | template + component | M | C9, PiecewiseJoin |
| `need:tpl.reciprocal` | **built in pack C (2026-12-08): `have:tpl.reciprocal`, except tan⁻¹ inside lines of a function defined as a reciprocal (4s-aa-rec-3 3b, 5a).** f bijection onto an image interval, f⁻¹ values and formula, (f⁻¹)′, the symmetric curve (InverseMirror) | template + component | M | C7, InverseMirror |
| `need:tpl.primitive` | **built in pack C (2026-12-08): `have:tpl.primitive`, except a primitive known only by F′ = f inside a composite (4s-aa-pri-3).** Find a primitive (any constant), the one with F(a) = b, checked by F′ = f, never by a symbolic integrator | template | S | C5 |
| `need:line.integral` | **built in pack D (2026-12-10): `have:line.integral` + `have:tpl.integral_value`; no ∫ key and no [F]ₐᵇ bracket: the value is written F(b) − F(a).** ∫ₐᵇ in the parser and the pad, and the value of an integral by a primitive (with linearity and Chasles); numeric check by Simpson | line + engine + keys | M | C5 |
| `need:tpl.ipp` | **built in pack D (2026-12-10): `have:tpl.ipp`.** integration by parts: pick u and v′, then lines | template | M | C5 |
| `need:tpl.integral_bounds` | **built in pack D (2026-12-10): `have:tpl.integral_bounds`; an encadrement of Iₙ mixing n and the terms is left.** integrating an inequality into a bound (positivity, order), the mean value, encadrements of Iₙ | template | M | C5 |
| `need:tpl.integral_function` | **built in pack D (2026-12-10): `have:tpl.integral_function`; the sign and variations of F are the analysis templates on F′.** F(x) = ∫ₐˣ f(t) dt: F′ = f, sign and variations of F, F defined with bounds in x | template | M | C5 |
| `need:comp.AreaUnderCurve` | **built in pack D (2026-12-11, the owner's mockup A with B's tap as a mode): `have:comp.AreaUnderCurve`; a bound in a parameter (A(λ), mockup C) is left.** shaded area under a curve or between two, a sweep of the bound, Riemann steps | component | M | C5, reserved name |
| `need:tpl.diffeq` | **built in pack C (2026-12-08): `have:tpl.diffeq`, except a ⇔ between claims on unknown functions (4s-aa-ed-2 A2).** y′ = ay, y′ = ay + b, y″ + ω²y = 0: a solution checked by substitution and the initial condition, with a solution-curves picture | template + engine + component | M | C19 |

## 2.4 Sequences

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:engine.sequences` | **built in pack E (2026-12-08): `src/engine/sequences.ts`; implicit sequences (αₙ with f(αₙ) = n) are left; integral-defined sequences built in pack D (`{integral, from, to}`).** fills the stub: explicit, recurrent, integral-defined and implicit sequences; probes for monotony, bounds and the limit | engine | M | C6 |
| `need:line.limit_n` | **built in pack E (2026-12-08): `have:line.limit_n`; suites adjacentes are two lim lines and a pick.** lim lines with n → +∞ on an explicit formula in n (qⁿ, n·e⁻ⁿ, n·Iₙ), comparison and gendarmes theorems for sequences, suites adjacentes | line + engine | M | B1 pilot (4s-analyse-b) |
| `need:line.sequence` | **built in pack E (2026-12-08): `have:line.sequence`, except Σ typed term by term, an index other than n (u_k), letters other than u v w S, and a heredity with n on both sides.** uₙ, uₙ₊₁ and indices, Σ, in the parser and the pad; lines that substitute the recurrence, uₙ₊₁ − uₙ, uₙ₊₁/uₙ; induction claims | line | M | C3, C6 |
| `need:tpl.sequence_basic` | **built in pack E (2026-12-08): `have:tpl.sequence_basic`.** arithmetic and geometric sequences: nature, general term, a term, the sum of terms | template | S | 2ème suites |
| `need:tpl.sequence_study` | **built in pack E (2026-12-08): `have:tpl.sequence_study`, except telescoping Σ, n·Iₙ (pack D), αₙ with f(αₙ) = n, claims on an explicit uₙ in n.** monotony, bounds, limit by comparison or squeeze, monotone convergence, telescoping, vₙ = uₙ − ℓ geometric, n·Iₙ, αₙ defined by f(αₙ) = n | template | M | C6 |
| `need:comp.SequenceExplorer` | **pack E: mockup only (3 options), waits for the owner's choice.** points (n, uₙ) and a table, threshold and ε-band; cobweb mode for uₙ₊₁ = f(uₙ); an induction stepper mode | component | M | C6, reserved name, CobwebDiagram, InductionStepper |

## 2.5 Trigonometry

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:tpl.trig` | **built in pack F (2026-12-12) for radians: use `have:tpl.trig`.** Left: DEGREES (1ère, 2ème triangle ratios, arccos), inequations (arcs, unions), a cos x + b sin x as its own template, identities in a letter θ, equations in θ or in a non-remarkable value, factors in sin x / cos x in TableBuilder, the trinôme in cos x. radians and principal measure, exact values, formulas (cos(a + b), cos 2a, cos 3x…), equations and inequations like cos x = c with solutions + 2kπ and on an interval, a cos x + b sin x; 1ère/2ème in DEGREES with the calculator's arccos/arcsin/arctan (right-triangle ratios, angle from a ratio) | template + engine + keys | M | 2ème/3ème maps |
| `need:comp.TrigCircle` | **built in pack F2 (2026-12-12): use `have:comp.TrigCircle` for placing points.** Left: reading cos / sin / tan off a dragged point, arcs for inequations (F3). the trigonometric circle: place an angle, read cos / sin / tan, solve on arcs | component | M | TrigCircle |
| `need:comp.RightTriangleTrig` | a right triangle: opposite, adjacent, hypotenuse, ratios that do not change with scale | component | S | RightTriangleTrig |

## 2.6 Plane geometry and transformations

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:engine.geo2d` | **built in pack G0 (2026-12-11) for points, values and claims: `have:engine.geo2d`; transformations as complex maps are left.** the figure engine: points from exact coordinates, vectors, lines, circles, angles, random instances of a free figure; transformations as complex maps (compose, classify, elements, images, fixed points) | engine | L | C15, `geometry2d.ts` |
| `need:comp.GeometryCanvas` | **built in pack G1 (2026-12-12, the owner's mockup A): `have:comp.GeometryCanvas`, with `have:tpl.geo_place` for placing on the board; animated transformations, compositions and LocusTracer (pack H), weighted points (G3) and a compass tool are left.** the exam figure from data, labels, live readouts, an animated transformation, a composition step by step; construction mode (order the construction steps, later compass tools); weighted points (BarycentreBalance) | component | L (XL in the plan) | C16, GeometryCanvas (36 exercises) |
| `need:line.vector` | **slice V1 built (2026-12-14): plane vectors, Chasles, k·→u, colinearity on a figure are `have:line.vector`; slice V4 built (2026-12-14): the scalar product, norms, Al-Kashi, the median and the projection on a figure are `have:tpl.ps_values` (with `have:line.vector`); slice V2 built (2026-12-14): coordinates, components, the determinant and the equations of a line and a circle in a repère are `have:tpl.analytic_geometry` (with `have:line.vector`); space is left (the space pack).** vectors in the plane and in space: AB→ = …, Chasles, coordinates (x ; y ; z), colinearity, determinant, scalar product and norms; vector and mixed products in space | line + keys | M | C25, Worksheet |
| `need:line.angle` | **built in pack F (2026-12-12) for measures of a number or of the exercise's vectors: use `have:line.angle`; pair chips and ≡ / ℤ keys built in F2.** Left: angles of a figure (with `tpl.geo_values`), an «ou» of two congruences (complex), angle equations modulo π kept in an interval. oriented angles (u→, v→) ≡ θ [2π], Chasles for angles, an angle equation modulo π kept in an interval | line + keys | M | C25 |
| `need:tpl.geo_claims` | figure CLAIMS checked by the engine: parallel, perpendicular, collinear, concyclic, midpoint, médiatrice, centre de gravité, nature of a triangle or quadrilateral, Thalès and Pythagore (and their converses) as reasons; usable as proof-chain claims | template | L | C15 growth, C22 |
| `need:tpl.geo_values` | figure VALUES computed by the engine: a length (Thalès, Pythagore, relations métriques), an angle in degrees (angle sum, inscribed angle, alternes-internes), a ratio; exact √ answers need `need:tpl.numbers` too | template | M | 1ère pilot (B1) |
| `need:tpl.areas` | perimeters and areas of plane figures (triangle, trapezium, disc, circular sector), volumes of usual solids, the effect of a scale k on lengths, areas (k²) and volumes (k³) | template | S | 1ère pilot (B1) |
| `need:comp.PointPlacer` | **built in pack G0 (2026-12-11): use `have:comp.PointPlacer` (with `tpl.curve_draw` `axis` or `term`).** the student places points on a graduated line or in a repère (or reads their coordinates) and the board checks them | component | S | 1ère pilot (B1) |
| `need:proof.reasons_lower` | **part 1 built in pack G0 (2026-12-11): the algebra rules of equations and inequalities are `have:proof.reasons_lower`; the rest of this list (geometry, vectors, transformations, trigonometry, space) is part 2.** reason cards for 1ère to 3ème: alternes-internes and correspondants (and converses), non-oriented bisector, vector Chasles, parallelogram rule, AB→ = CD→ ⟺ AC→ = BD→, images by translation and quart de tour, sin² + cos² = 1, sections planes, volumes, the algebra rules of equations and inequalities | content | M | 1ère pilot (B1) |
| `need:tpl.analytic_geometry` | **slice V2 built (2026-12-14): coordinates, components, midpoint, distance, det, a point from a condition and the equations of a line and a circle are `have:tpl.analytic_geometry`; left: intersection, families Δ_m, fixed point, distance from a point to a line, tangents, loci, positions, parameters.** in a repère: equation of a line or a circle, distance, midpoint, intersection, distance from a point to a line, sets of points MA·MB = k | template | M | 2ème/3ème maps |
| `need:tpl.barycentre` | barycentre of weighted points, regrouping, reduction of Σ αᵢ MAᵢ→, sets of points | template | S | BarycentreBalance |
| `need:tpl.transformations` | image of a point or a figure, nature and elements (translation, homothety, rotation, quart de tour, reflection, déplacement, similitude), composition, the map from two points and their images | template | M | C17 |
| `need:comp.LocusTracer` | **a set of points NAMED among cards is built: `have:tpl.set_cards` (geometric conditions, pack V4) and the set cards of `have:tpl.complex_geometry` (M(z), pack J3); the drag-and-trace component itself is not built.** drag M and see whether it meets a condition; the trace; name the set (line, circle, arc, half-line); geometric or complex conditions | component | M | LocusTracer, C14 |
| `need:tpl.conics` | parabola, ellipse, hyperbola: focus, directrix, eccentricity, reduced equation, tangent, with a ConicPlot picture | template + engine + component | M | C21 |

## 2.7 Space geometry

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:engine.space` | points, vectors, planes, parametric lines, spheres; intersections, distances, positions, volumes; homotheties in space; a hidden exact frame for 2ème synthetic figures | engine | L | C18, `space.ts` |
| `need:tpl.space` | plane equations, parametric lines, sphere and plane, relative positions, distance, volume, orthogonality and parallelism proofs | template | M | C18, 2ème/3ème maps |
| `need:comp.SolidViewer` | a solid or free points in a 3-D frame from a few preset views: planes as sections, lines, normals, projections, a parameter slider | component | L | SolidViewer (14 exercises) |

## 2.8 Complex numbers

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:engine.complex` | **built in pack J (2026-12-12): use `have:engine.complex`.** fills the stub: algebraic, trigonometric and exponential forms, modulus, argument mod 2π, conjugate, roots of a 2nd-degree equation with complex coefficients, maps z′ = f(z) | engine | L | C13 |
| `need:line.complex` | **built in pack J (2026-12-12): use `have:line.complex`.** Left: conj/arg keys, name chips (z_A). `i`, z̄, \|z\|, arg, e^{iθ} in the parser (a complex number system) and the pad; lines judged on complex values, a parameter θ by sampling | line + keys | M | C3, C13 |
| `need:tpl.complex_equation` | **built in pack J2 (2026-12-12): use `have:tpl.complex_equation`.** Left: z and z̄ / z = x + iy systems, rational equations, 2 unknowns, nth-root families. forms and conversions, Δ and its square roots, equations in z and z̄, a 2×2 system in z and z̄, roots of unity | template | M | C13 |
| `need:tpl.complex_geometry` | **built in pack J3 (2026-12-12): use `have:tpl.complex_geometry`.** Left: θ-dependent claims, rational «distinct points» equations. affixes of points and vectors, alignment and right angles from a quotient, sets of points (\|z − a\| = r, arg conditions), z′ = f(z) and its nature | template | M | C13, C14 |
| `need:comp.ComplexPlane` | **built in pack J4 (2026-12-12) for placing points by their affixes: use `have:comp.ComplexPlane`.** Left: two-tap sets (half-line, circle), a dragged point and its image. points with their affixes, M dragged on a circle with θ, z′ moving with it, loci traced | component | M | C14, ComplexPlane |

## 2.9 Arithmetic

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:engine.arith` | integers (BigInt): divisors, primes, factorisation, gcd and lcm, Euclid's steps, Bézout coefficients, ax + by = c in ℤ², congruences, powers mod n and their cycle, inverse mod n, systems mod a product, bases; every answer set brute-forced in a box | engine | M | C11 |
| `need:line.congruence` | a ≡ b [n] chains, ℤ, «k ∈ ℤ», case lines «si x ≡ r [n] alors …» | line + keys | M | C12 |
| `need:tpl.euclid_bezout` | Euclid ladder and gcd, Bézout coefficients, Gauss, the solution set of ax + by = c (x = x₀ + bk, y = y₀ − ak) | template | M | C12 |
| `need:tpl.residues` | residue tables (one or two variables), case split by residue, powers mod n, Fermat, last digits, systems of congruences | template | M | C12 |
| `need:comp.ArithBoards` | ModClock (residues on a circle), CongruenceTable, EuclidLadder, IntegerLattice (integer points on a line or a curve) | component | L | C12 |
| `need:tpl.integers_basic` | 1ère/2ème/Info: divisibility criteria, prime factorisation (FactorTree), gcd / lcm, number of divisors, numeration bases (Info) | template + component | S | FactorTree, DivisibilityChecker, Info programme |

## 2.10 Statistics

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:engine.stats` | one variable: mean, variance, σ, median and quartiles (rule per year), classes, cumulative frequencies; two variables: mean point, covariance, correlation, least-squares and Mayer lines, estimates | engine | M | C20, `statistics.ts` |
| `need:tpl.stats_one` | one-variable questions: parameters from a table, box plot, affine change of the values, reading a diagram | template | S | 1ère/2ème/3ème maps |
| `need:tpl.stats_two` | two-variable questions: cloud, G, covariance, r, regression line, an estimate | template | M | C20 |
| `need:comp.StatsDistribution` | a series as bars, sorted dots, σ-bands, quartiles and box plot; TwoWayTable and ScatterPlot (G1, G2, fitted line) as modes | component | M | StatsDistribution, TwoWayTable, ScatterPlot |

## 2.11 Probability additions

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:tpl.law_general` | **built in pack M (2026-12-08): `have:tpl.law_general` (independence on a tree; a game with gains on `num_law`); a die with gains is `prob_events` + `law_given`, not a new template.** The law of X for an experiment that is not a numbered-ball urn (a game with gains, a die, a table of outcomes), and independence of events with numbers | template | S | C10 remainder |
| `need:tpl.prob_continuous` | **built in pack M (2026-12-08): `have:tpl.prob_continuous` with the closed forms (b − a over the length, e^(−λt)); p(X ≤ t) written as an integral and the mean as an integral still wait on `need:line.integral` (pack D).** Continuous laws (uniform on [a, b], exponential): densities, P(X ≤ t) as an integral, the mean | template | M | programme (needs `need:line.integral`) |

## 2.12 Matrices and logic (Info)

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:tpl.matrix` | matrices 2×2 and 3×3: sum, product, determinant (expansion along a column), inverse, AX = B, Gauss pivot; a matrix input on the pad; engine included | template + engine + keys | M | Info programme, DeterminantExpander |
| `need:tpl.logic` | propositions, connectives, truth tables, negation of a quantified statement | template + component | S | Info programme (3s-si.logique) |

## 2.13 Added from the B1 maps (`new:` ids promoted)

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:tpl.affine_function` | a linear or affine function from two images or two points, f(x) − f(x′) = a(x − x′), families h_m (linear, constant, parallel, through a fixed point) | template | S | 1s-numerique |
| `need:tpl.variation_no_derivative` | «sens de variation» without f′ (2ème): sign of f(a) − f(b), composition with √ or squares, a table by pieces or by symmetry | template | M | 2s-tome2 |
| `need:tpl.ref_curves` | reference curves: vertex and axis of a parabola, centre and asymptotes of a hyperbola, a curve as the image of another by a translation, homothety or symmetry | template | S | 2s-tome2 |
| `need:key.floor` | **built in pack A (2026-12-07): use `have:key.rare_functions`.** the partie entière E(x) in the parser, the pad and the limit engine | keys + engine | S | 3s-analyse-a |
| `need:tpl.count_two_urns` | **built in pack M (2026-12-08): `have:tpl.count_two_urns`.** Draws from two urns at once (C(7,2) × C(6,2)) with cases | template | S | 3s-discret |
| `need:tpl.urn_two_attributes` | **built in pack M (2026-12-08): `have:tpl.urn_two_attributes`.** A ball with a colour and a number (two attributes per ball) | template + engine | S | 3s-discret |
| `need:num.long_division` | «poser la division» digit by digit, the repeating block, the digit of rank n, decimal or not | template | S | 1s-numerique |
| `need:tpl.affine_approx` | f(a + h) ≈ f(a) + f′(a)h and a numeric estimate | template | S | 3s-analyse-b |

---

## Counts

- `have:` ids: 134 (generic 9, proof 8, lines 17, keys 13, templates 58, components 29); pack A added 6, pack B1 added 8, pack C added 6, pack E added 4 (`line.sequence`, `line.limit_n`, `tpl.sequence_basic`, `tpl.sequence_study`; the engine is listed in 1.9), pack D added 5 (`line.integral`, `tpl.integral_value` (no map row names it: maps say `need:line.integral` for the same questions), `tpl.ipp`, `tpl.integral_bounds`, `tpl.integral_function`).
- `need:` ids: 77 after the B1 maps (4 built in pack A, 2 in part, 4 built in pack B1, 6 built in pack C (four with a small rest), 4 built in pack D (`comp.AreaUnderCurve` left, mockups only): see their rows) (engines 6, lines 14, keys 2, number tools 1, proof 1, templates 41, components 12). Grouped into packs and ordered in `MISSING_PIECES.md`.

## Plans checked against the code

- `CAPABILITIES_PLAN.md`, table «Where the app stands», is older than phase 0. Today `subject` has six values (not two), and the proof chain is built (`src/proof/`, seven shapes, reason library of 229 cards in `src/content/reasons/reasons.json`). The «Ma copie» picks, PlanCards and CardsPick are as described.
- D126 and D127 (`WAVE1_BATCH.md`) match the code: `draw_tree` ask `first`, `tree_from_urn` (urn and given branches), `num_law_event`, `num_conditional`, `num_repeat_mean` ask `mean`, `num_repeat_law` with `k: at_least_one` and `k: any`, `num_repeat_smallest`, `num_repeat_rank`, `int_lines` and `law_given` are all registered. So most of C10 and the small part of C23 (n, k, m) are built. The rest of C23 (x and a parameter together) is `need:line.param`.
- C3 is partly done: the pad has k, m, and ln on n lines. The rest (∫, Σ, uₙ, i, ≡, vectors) is inside the `need:line.*` ids above.
- `COMPONENTS_NEEDED.md` says the analysis engine only knows functions listed in code. That is no longer true: templates take `expr`, and components accept `expr:` functions.
- `analysis.ts` already has a numeric integral (Simpson). Pack D did not use it: `src/engine/integral.ts` has its own adaptive Simpson (`quad`), used by the integral lines and templates.
- The app has no subject tag for statistics, algebra or matrices (`EXERCISE_SUBJECTS`). This is a small piece of plumbing for B2, not a question capability.

===== FILE: docs/content/PACK_J_PLAN.md =====
# Pack J, complex numbers: plan for the owner (D128)

Written 2026-12-12 by session pack-j-prep (wave 4, `docs/content/D_BATCH4.md`). Build order stays B2 → F → G → H → **J** → K. The screen `comp.ComplexPlane` has three mockups in `docs/content/mockups/complex-plane-mockups.html` and waits for your choice. The two pieces with no screen, `engine.complex` and `line.complex`, are built (see the build log).

Sources:
- the maps in `docs/content/b1/*.json`, read live on 2026-12-12 (139 rows in 17 exercises need a J piece);
- the exercises in `docs/exercises/4s/4s-complexes-transformations/` (COMPLEXES.md, BAC_COMPLEXES.md, the `check_*.py` scripts) and `docs/exercises/3s/3s-geometrie-plan/` (3s-gp-cx-1 to 4);
- the board code: `src/engine/expression/` (the real parser, which keeps `i` out), `src/method/exprLine.ts`, `systemLine.ts`, `trigLine.ts` (pack F, built in parallel), `src/engine/geo2d.ts` (pack G0), `GridPlacer` (pack C);
- Tunisian séries and devoirs on nombres complexes read online for this plan (section (h)).

The counts treat packs A, B1, C, M, E, D and G0 as built, the same way `tools/content/packs.py` does.

**In short:**
- Pack J touches **17 exercises** (3ème Maths 4, Bac 13) and **139 map rows**. 108 of those rows need only J pieces.
- **On its own, J makes 5 exercises playable:** 3s-gp-cx-1 to 4 (3ème Maths) and the pilot 4s-ct-cpx-1. The 12 others also wait on F (`line.angle`, `tpl.trig`: 7 exercises), G1 (the canvas, areas, claims: 8), H (transformations, LocusTracer: 4) or B2 (`tpl.polynomial`: 1). Built in the planned order (after B2, F, G, H), J makes all 17 playable.
- Four slices, J1 to J4. **J1 (the engine, the complex line, its board wiring and the `cx_lines` template) is built.** J2 (equations) and J3 (geometry) need no new screen. J4 is the plane, the only new screen.
- One thing we learned while building J1: complex lines need their own reader, beside the real parser, so that `i`, `z̄`, `|z|` and `arg` never appear on a real step's pad.

---

## Build log

**2026-12-12, J1: `engine.complex` and `line.complex` built (uncommitted, no simulator run).**
- `src/engine/complex.ts`: floats `C`, and exact numbers `CEx` whose real and imaginary parts are sums q₁ + q₂√2 + q₃√3 + q₆√6 + … over the rationals (`Rad`). Sums, products, quotients, conjugates and whole powers are exact (i²⁰²⁶ = −1). A modulus is exact when |z|² is rational (√26, 2√2). An argument is exact when it is a multiple of π/12 (an exact table of cos(kπ/12) and sin(kπ/12)). Other arguments, such as π/5, are floats. Also: δ with δ² = Δ, az² + bz + c = 0, polynomial roots (degree up to 6, floats), nth roots, and the geometry tests (the triangle's nature from (c − a)/(b − a), alignment, perpendicular lines, parallelogram, midpoint).
- `src/engine/complexExpr.ts`: the reader of complex lines, a sibling of the real parser, not a change to it. It reads `i`, `π`, `e^(iθ)`, `√`, `|…|`, `z̄` (a combining bar), `conj Re Im arg`, the step's letters (z complex; x, y, θ, r real) and names (z_A, z₁, z′, Δ). It evaluates over floats and exactly.
- `src/method/complexLine.ts`: the judge, with the rules of section (b).
- Tests: `src/engine/complex.test.ts` (26) and `src/method/complexLine.test.ts` (27), on lines of 4s-ct-cpx-1 to 5, 3s-gp-cx-1 to 3 and the Bac papers.

**2026-12-12 (after the restart), the board wiring and the first template.**
- The wiring is built, with small edits: a `complex` step on the graph (`graph.ts`: `complex?: ComplexSpec`, `isLineNode`, `notationOf`, `StepNotation.complex`), its judge in `frame.ts`, its reveal in `route.ts`, its slips in `named.ts`, the AI pack's note in `build.ts`, and the pad's row `COMPLEX_ROW` in `keys.ts` (i, |□|, √, π, e, power), shown only on a step that declares `complex`. `i` is typed as a letter key; `editor.ts` is not changed.
- `src/method/templatesComplex.ts`: template `cx_lines`, up to 6 steps of complex lines (cards idea, step1 … step6, conclude). Each step declares its ref, form, goals, angle, `given`, solutions (with the `equation` each one must satisfy), known wrong lines. Everything is checked at build; a wrong goal or root throws.
- 9 named slips in `src/content/methodMutations.complex.misconceptions.json` (`reviewed: false`): i² = +1, a modulus without its root, a modulus with i inside, the sign of an argument, an argument off by π, the opposite, the conjugate, a negative modulus, a missing root.
- Tests: `src/method/packJ.test.ts` (9): the pilot's steps through the board's `evaluateLine`, slips named, build errors, the pad's row only on a complex step.
- Checks: 62 J tests, the 7 app-wide rule suites, keys/graph/methodLoader/packF, and `tsc --noEmit`, all green.

**2026-12-12, J2 `tpl.complex_equation` built (owner: «A, keep defaults»).**
- `cx_equation` in `src/method/templatesComplex.ts`: road `formula` (cards delta, sqrt, roots) and road `chain` (card solve: a ⟺ chain, root lines or S), a real parameter θ sampled (`params`). The solutions are checked against the engine's roots at load.
- The judge (`complexLine.ts`) reads labels (« δ = », « z₁ = »), δ by « δ = 1 + 5i » or « Δ = (1 + 5i)² », one root per line (the step ends when every root is written), and ⟺ chains by the solution set of each statement (polynomials up to degree 7, roots by the engine).
- Default 2: the conj key (z̄, a bar over its group) on the complex row (`editor.ts` FN_KEYS, `MathEditor.tsx`, `keys.ts`, i18n `conj`). Default 3: √(−9) is refused with its own slip `cx_sqrt_negative`.
- Tests: `src/method/packJ2.test.ts` (12). 54 rows flipped, 45 now ok.

**2026-12-12, J3 `tpl.complex_geometry` built.**
- `src/method/templatesComplexGeo.ts`, template `cx_geometry`: points by their affixes (names z_A), up to 4 complex line steps, up to 3 claims judged by G1's `geo_claims` on the figure the affixes draw (O added, hidden), and set cards for a condition on M(z) tested by sampling (line, médiatrice, half-line, segment, circle, circle of diameter).
- Tests: `src/method/packJ3.test.ts` (8), on the pilot's questions 2 to 4. 80 rows flipped, 56 now ok.

**2026-12-12, J4 `comp.ComplexPlane` built (mockup A, the owner's choice).**
- `src/components/complex/ComplexPlane.tsx` + `complexPlaneSchema.ts` (zod): a repère with Re and Im axes, the paper's points and objects, points placed on the crossings with their affixes written under the plane; task mode with `targets`; readonly and replay; events in `docs/DATA.md`. Registered (contract, registry, host, catalog, lesson-only for the AI), demo in `AnalysisDemoScreen`.
- On the board: `placeLine.ts` `PlaceBoard.complex` puts the plane in place of the pad; `cx_geometry` arg `place` builds that step; his line `A(2;3)` is judged by the G0 judge.
- z_A chips: a complex step's names z_A, z_B are pad chips (`src/lesson/worksheet/complexTiles.ts`, `LineEntry.tsx`); they type zA, which the complex reader reads as z_A.
- Tests: `src/components/complex/ComplexPlane.test.tsx` (5), `packJ3.test.ts` (+4). 4 placing rows flipped and ok.

**2026-12-12, pilot `4s-ct-cpx-1` registered by the coordinator, stage 4 «Ready»** (play test 28/28, tutor notes; `reviewLine` now credits a placing line on a similar question; 4a has no similar questions).
- 9 questions on `cx_lines`, `cx_equation`, `cx_geometry` (place, steps, a G1 claim, a set card, the plane chain), 18 similar questions, 15 misconceptions, 9 maps, 33 help steps with ComplexPlane pictures. Plan and tutor notes: `docs/exercises/4S-CT-CPX-1.md`.
- Built for it: `ComplexSpec.plane` (a ⟺ chain in x and y with z = x + iy: each statement is L − R, or |A|² − |B|² when both sides are moduli or a modulus and r ≥ 0; a link holds when the two are proportional at 8 samples; the goal written after a statement of his own finishes the step), the `plane` step arg of `cx_geometry` (checked at load), and `place` optional in `ComplexPlane` (read-only pictures).

**Not built:** the z/z̄ systems and rational equations of J2, θ-dependent claims of J3, the plane's two-tap sets (half-line, circle) and dragged point, the arg/Re/Im keys (typed text reads them; the pad has no key yet), chips for names of more than one letter (z_A; v1 uses one-letter names), and the notebook's LaTeX of an accepted line with i (it shows the typed text). No simulator run.

---

## (a) Every kind of step the complex exercises ask for

The map's row types, grouped. «Ex.» counts exercises (3ème / Bac); one row can need several pieces.

| # | Kind of step | Rows | Ex. (3è/Bac) | Example |
|---|---|---|---|---|
| 1 | **Algebraic form**: a + ib of a product, a quotient (multiply by the conjugate), a power of i, z′ written with x and y | 11 | 3/3 | 3s-gp-cx-1 1a: i²⁰²⁶ = −1; 4s-ct-cpx-5 2a: z′ = (z − i)/(z + 1) in x and y |
| 2 | **Verify a value or an identity**: (1 + 5i)² = −24 + 10i, P(1) = 0, (z − 2i)(…) expanded | 12 | 0/9 | 4s-ct-cpx-1 1a; Bac st 2023p 2b |
| 3 | **Modulus and argument**, lengths |z_B − z_A| | 9 | 2/5 | 4s-ct-cpx-1 2b: BA = \|1 + 5i\| = √26 |
| 4 | **Trigonometric form** r(cos θ + i sin θ) | 6 | 2/0 | 3s-gp-cx-1 3a: a = 2(cos π/3 + i sin π/3) |
| 5 | **Exponential form** re^{iθ}, Moivre, a⁶, cⁿ | 11 | 0/7 | 4s-ct-cpx-3 1: a = √3 + i = 2e^{iπ/6}; 4a: a⁶ = −64 |
| 6 | **Exact cos and sin by two writings** (cos π/12 = (√2 + √6)/4) | 3 | 1/2 | 4s-ct-cpx-4 3c |
| 7 | **Equations**: z² = −9, degree 2 with complex coefficients (Δ, δ² = Δ, the roots), the canonical form, degree 3 with a given root, the other root by the product, a family (E_θ) | 17 | 2/9 | 4s-ct-cpx-1 1b: Δ = (1 + 5i)², z₁, z₂; Bac st 2025c I.2: S = {1 + e^{−iθ} ; 1 − e^{−iθ}} |
| 8 | **True or false** on a computation (a conjugate, a modulus, a power of i) | 5 | 1/0 | 3s-gp-cx-3 A1 to A5 |
| 9 | **Points and vectors**: an affix z_D, z_Ω, the midpoint, aff(AB→) | 13 | 2/5 | 4s-ct-cpx-1 3: z_D = z_A + z_C − z_B = −3 + 4i |
| 10 | **The nature of a figure**: right angle (a quotient that is imaginary pure), isosceles, equilateral, square, rhombus, rectangle, alignment, (AD) ⟂ (BC), orthocentre | 17 | 2/8 | 4s-ct-cpx-1 2c: (z_C − z_B)·conj(z_A − z_B) = 26i, so rectangle isocèle en B |
| 11 | **Sets of points**: \|z − a\| = \|z − b\| (médiatrice), \|z − a\| = r (cercle), arg z ≡ θ (demi-droite), Re z′ = 0 or Im z′ = 0 with z = x + iy | 25 | 4/5 | 3s-gp-cx-4 3: Im z′ = 0 ⟺ y = 2x + 2, the line (AB) minus A |
| 12 | **Areas** of a triangle or rhombus from moduli | 4 | 0/4 | Bac st 2023p 4.ii: aire = AD × BC/2 = 4√3 |
| 13 | **Maps** z′ = az + b or az̄ + b: write it, its fixed point, an image | 8 | 0/3 | 4s-ct-sim-1 5b: z = −(i/2)z + i ⟺ z = (2 + 4i)/5 |
| 14 | **Place or draw** in the plane: points from their affixes, a half-line, a moving point M on a circle | 3 | 2/1 | 3s-gp-cx-1 4a: arg z ≡ π/3, the half-line [OA) without O |
| 15 | **A parameter θ** in a family (e^{iθ} − 1 = 2i sin(θ/2)e^{iθ/2}, «imaginary pure ⟺ θ = −2π/3») | 4 | 0/3 | Bac m 2024p 3a, 3c |

**nth roots** (zⁿ = a, racines de l'unité): no mapped row asks for them, but the séries for 4ème Maths do (section (h)). The engine already has them (`nthRoots`). The template adds them as one more kind of equation when an exercise needs them.

**What other packs serve inside these exercises:** oriented angles (u→, OM→) ≡ θ [2π] are `line.angle` (pack F); cos(π/12) as a trig value is `tpl.trig` (F); the figure with its marks is `comp.GeometryCanvas` (G1); the similitudes are `tpl.transformations` (H).

---

## (b) How the app checks each kind

**The idea.** Every complex value of a step comes from the engine, exactly. The content writes texts (`1+5i`, `sqrt(3)+i`, `2e^(iπ/6)`) and the template reads them with the exact reader when the exercise loads. A wrong goal, a wrong root or a wrong claim throws, so the exercise does not load (as in packs D and B2).

**The line, `line.complex` (built).** He writes chains as on paper:

    (1 + 5i)² = 1 + 10i + 25i² = −24 + 10i
    |z_A − z_B| = |1 + 5i| = √26
    a = √3 + i = 2(√3/2 + i/2) = 2e^(iπ/6)
    arg(ab) ≡ arg a + arg b ≡ π/6 + π/2 ≡ 2π/3 [2π]

- **Each side must equal the one before it.** The first side must equal his last line on the step, or the quantity the step asks.
- **How sides are compared:**
  - a line with no letter is compared at 10⁻¹², like pack A's exact lines;
  - a line in z is compared at 8 complex sample points, and a line in x, y or θ at real samples on the letter's interval (θ ∈ ]0, π[ for Bac st 2025c).
  - An argument line (`angle`, or a line written with ≡ … [2π]) is compared modulo 2π.
- **The form finishes the step.** The last side must be written in the step's form:
  - algebraic: one real term and one i term, so 1 + 10i − 25 is not finished;
  - exponential: re^{iθ} with r > 0 at every sample, so −2e^{iπ/6} is not finished;
  - trigonometric: r(cos θ + i sin θ), the same θ twice;
  - real or imaginary pure;
  - or one of the content's written goals (√26, 2√2).
- **«Montrer que»:** the printed result written with no work is `skipped` (D99).
- **Named slips** (`mut.cx_*`):
  - i² read as +1 (the previous side computed with i² = 1);
  - a modulus with no root;
  - |a + ib| = √(a² − b²);
  - an argument with the wrong sign, or off by π (arctan without the quadrant);
  - the opposite, or the conjugate in place of the number;
  - a missing root in S;
  - and the content's own `knownWrong`.

**The kinds, one by one:**

| Kind | What the student does | What the engine computes and checks | What cannot be checked, and what we do |
|---|---|---|---|
| 1, 2, 3, 5 values and identities | Complex lines | The exact value of the asked quantity; the form of the last side | — |
| 4, 5 forms | Lines down to r(cos θ + i sin θ) or re^{iθ}; the step can ask r and θ first («\|a\| = 2», «arg a ≡ π/6 [2π]») | \|a\| exact; arg a exact on the π/12 grid, else a float at 10⁻⁹ | — |
| 6 cos π/12 | Two writings of the same number, then identification | Pack F's `tpl.trig` for the trig value; the complex lines for the two writings | — |
| 7 equations | Δ (a line), δ with δ² = Δ (a line, «δ = 1 + 5i»), z₁ and z₂ (lines from the formula), then S = {…} or «z = … ou z = …» | Δ, the two δ, the roots, exactly; S compared as a set; a missing root is named. A ⇔ chain (canonical form, «a² = b² ⟺ a = b ou a = −b») is judged by the solution set of each statement | A δ found by the system x² − y² = a, 2xy = b can be written as lines in x and y (`line.system`, pack B2), or picked from cards; default: lines |
| 8 true or false | The pick, then the justification as a complex line | The truth is computed | — |
| 9 points | Lines with the names z_A, z_B («z_D = z_A + z_C − z_B = −3 + 4i») | The affixes from the content, checked | — |
| 10 nature | (i) the computation (a quotient or (z_C − z_B)·conj(z_A − z_B)) as lines; (ii) the claim, picked or typed («imaginaire pur»); (iii) the reason card («(AB) ⟂ (AC)», «AB = AC») | The engine decides the nature exactly (`triangleAt`, `aligned`, `perpendicular`, `parallelogram`). The truth of a claim card is computed | The written sentence stays a card (D100) |
| 11 sets of points | (i) the ⇔ chain in x and y (`line.letters`, pack B1); (ii) the set, picked from cards (médiatrice of [AB], cercle de centre Ω et de rayon r, demi-droite, droite privée d'un point) | Each card is tested by sampling: points of the set satisfy the condition, points off it do not. «Privé de A» is checked at A | Drawing the set: J4's plane, or the paper (rule 17) |
| 12 areas | Value lines from moduli | Exact, from the affixes | — |
| 13 maps | Lines for a and b («a = (z_C − i)/(z_A − i)»), the fixed point as an equation | The map from two images; its fixed point | The classification (rotation, similitude) is pack H |
| 14 place or draw | Places points on the plane, or the half-line | Half a grid step, as `curve_draw` | Until J4: the plane of pack C (GridPlacer) for points; a half-line is a pick card |
| 15 parameter θ | Lines in θ, sampled on its interval | The writing holds at every sample; «r > 0» is checked on the interval (the 2cos(θ/2) factor) | «θ = −2π/3 in ]−π, π[» is a pack F angle line |

**Never checked anywhere:** a drawing on paper, the words of a justification (sentence cards, D100), and the student's own choice of method (by the conjugate or by the exponential form: both pass, since only values are compared).

---

## (c) The pieces to build, in order

Sizes: S = 1, M = 2.5, L = 5, as in `MISSING_PIECES.md`. The total stays 15.

### J1 «Calculs»: size 7.5, no new screen. **Built 2026-12-12.**
1. `engine.complex` (L).
2. `line.complex` (M), and its board wiring. The wiring is small edits:
   - a `complex` step on the graph;
   - its judge in `frame.ts`, its reveal in `route.ts`, its slips in `named.ts`;
   - the AI pack;
   - the pad's complex row, shown only on a step that declares it: i, |□|, √, π, e^□ (built); z̄ and arg (not yet, question 2).
3. `cx_lines` (built): the first part of J2's template, usable now for steps of computations.

### J2 «Équations»: size 2.5, no new screen
1. **`tpl.complex_equation` (M).**
   - `cx_lines` (built in J1): steps of complex lines, each declared with its ref, names, letters, form, goals and «Montrer que».
   - B2's pieces serve here: δ by the system x² − y² = a, 2xy = b is `line.system`; the factor of a degree-3 P(z) by identification is `tpl.polynomial` with complex coefficients only after J (B2 reads real coefficients).
   - `cx_equation`: degree 2 as cards Δ → δ → z₁, z₂ → S, with the canonical form as another road; degree 3 with a given root (P(z₀) = 0, the factor by identification, then degree 2); the other root by the product or the sum; zⁿ = a; families in θ.

   Every value is checked at build.

**Pilot of J2: 3s-gp-cx-3** (true or false, forms, a²), which needs nothing else. Then 4s-ct-cpx-1 Q1.

### J3 «Géométrie»: size 2.5, no new screen
1. **`tpl.complex_geometry` (M):**
   - affixes of points and vectors;
   - lengths;
   - the nature of a triangle or a quadrilateral, with claim cards whose truth is computed;
   - (AB) ⟂ (CD) and alignment;
   - sets of points as ⇔ chains in x and y with set cards tested by sampling;
   - z′ = az + b, its fixed point and an image.
   It reuses G1's claim reader where it fits (`readGeoClaim` in `src/engine/geoClaims.ts`: «A, B, C alignés», «(AB) ⊥ (CD)», «ABC isocèle en A», «I milieu de [AC]») and its reason cards: the claim's truth comes from the affixes (complex.ts `triangleAt`, `aligned`, `perpendicular`) instead of G1's six positions, since a complex figure is fixed. Oriented angles (u→, AB→) ≡ θ [2π] are pack F's `line.angle`, with the same «≡ … [2π]» writing that the complex judge already reads for arguments.

**Pilot: 4s-ct-cpx-1** (second-degree equation, then the square ABCD and the médiatrice), as `MISSING_PIECES.md` says. All of its rows are J1 + J2 + J3, plus `comp.PointPlacer` (G0, built) for placing A, B, C.

### J4 «Le plan complexe»: size 2.5, the only new screen
1. **`comp.ComplexPlane` (M): mockup first.** Three versions are in `docs/content/mockups/complex-plane-mockups.html`:
   - **A «Repère + affixes» (recommended):** G1's `GeometryCanvas` in repère mode, with axes Re and Im. Its figure is a G1 `PointDef` list whose points are fixed affixes; its objects and marks (`FigObject`: segment, line, ray, circle; `Mark`: right angle, ticks, arc) are G1's, and a tap on a point writes its letter as G1's canvas does. Placing a point uses G1's `snapOn`/`judgeOn` on the grid's crossings (the G0 placing): its affix is written in the line as he would write it (2 + 3i). A half-line or a circle is two taps (its origin or centre, then one of its points). Nothing is computed while a finger moves.
   - **B «Vecteur vivant»:** z is an arrow from O that he drags. Its modulus and argument show live, and a slider turns θ. It is good for exponential forms, but heavier on cheap phones.
   - **C «Carte de lecture»:** a fixed figure drawn by the engine; he taps answers on it (which point has this affix, which set is drawn). Nothing to place.

**What J4 unlocks:** 3 rows (3s-gp-cx-1 4a, 4s-ct-cpx-5 4a, Bac m 2024p 3c). It also serves the complex geometry rows that the maps sent to `comp.GeometryCanvas` (8 Bac exercises) if you choose A, because A is the same canvas in repère mode.

---

## (d) «J'écris seul» on a complex question

As the other packs: the solo sheet stays as D87, D100 and D115 made it.
- Complex lines are judged in any order.
- The final form finishes a part. For «Montrer que a = 2e^{iπ/6}», the printed result alone is skipped.
- Equations: «Ma copie» reads Δ, δ, z₁, z₂, then S, in the exam's order.
- Geometry: the computation lines, then the claim card, then the reason card, read as one sentence: «(z_C − z_B)·conj(z_A − z_B) = 26i est imaginaire pur, donc (BA) ⟂ (BC) ; et BA = BC ; donc ABC est rectangle isocèle en B.»
- Sets of points: the ⇔ chain, then the set card.

---

## (e) Questions for you

**Answered 2026-12-12 (owner «A, keep defaults»): mockup A, and every default below.**

Each one has a default. «OK» keeps them all.

1. **The screen.** A «Repère + affixes», B «Vecteur vivant» or C «Carte de lecture»? *Default: A.* It is G1's `GeometryCanvas` in repère mode, with the grid placing you chose for pack C and G0. Being the same canvas, so the 8 Bac exercises mapped to GeometryCanvas need no second figure. Nothing is computed while a finger moves.
2. **The conjugate on the pad.** z̄ as a bar key over the last atom, or as conj(□) shown with a bar? *Default: the bar key; it writes conj(□) underneath, and shows z̄.*
3. **√ of a negative number.** Tunisian copies never write √(−9). Should √(−9) = 3i be refused with a named note («√ n'existe que pour un réel positif»)? *Default: yes.*
4. **δ with δ² = Δ.** Should the student be able to find δ by the system x² − y² = Re Δ, 2xy = Im Δ written as lines, or should δ be given when the exercise gives it? *Default: lines when the exercise asks for δ; when the paper gives Δ = (1 + 5i)², the check is one line.*
5. **Arguments.** Accept any measure (π/6 + 2π) on an «argument» line, and the principal one only when the paper says «la mesure principale». *Default: yes.*
6. **Exact arguments.** The engine is exact on multiples of π/12 (every mapped exercise). Others (π/5 in the nth roots of 4ème Maths) are compared at 10⁻⁹. *Default: yes, no change.*
7. **The 3ème Maths chapter.** Its exercises stop at the trigonometric form (no e^{iθ}). Should the exponential key be hidden on 3ème steps? *Default: yes: a step's keys come from its form, and a 3ème step never declares e^{iθ}.*

---

## (f) The shared files it touches

**New files** (nobody else edits them):
- engine: `src/engine/complex.ts` (it was a 7-line stub), `complexExpr.ts`;
- lines and templates: `src/method/complexLine.ts`, `templatesComplex.ts` (J2, J3);
- slips: `src/content/methodMutations.complex.misconceptions.json`;
- the screen: `src/components/complex/ComplexPlane.tsx` (J4);
- tests: `src/engine/complex.test.ts`, `src/method/complexLine.test.ts`, `src/method/packJ.test.ts`.

**Shared files, small edits** (the same ones packs B2 and F touch):
- `src/method/graph.ts`: `complex?: ComplexSpec` on a node, `isLineNode`, `notationOf`, `StepNotation.complex`;
- `src/method/frame.ts`: the judge, in the `system || trig || poly` branches;
- `route.ts`: the reveal;
- `src/mistakes/named.ts`: `COMPLEX_SLIPS`;
- `src/method/library.ts`: the slips file and the template;
- `src/ai/packs/build.ts`: the step's note;
- `src/lesson/lines/editor.ts`: conj, arg, Re, Im in FN_KEYS (not done yet; `i` already types as a letter key, so J1 needed no edit there);
- `src/lesson/worksheet/keys.ts`: COMPLEX_ROW (done);
- `MathEditor.tsx` and `latexSubset.ts`: the labels z̄, arg, Re, Im;
- i18n: the key names and the step names;
- `docs/content/B1_CAPABILITIES.md`: `have:engine.complex`, `have:line.complex`.

**Never touched:** `src/engine/expression/parse.ts`. The real parser keeps refusing `i` (its README says so), so no real step can read a complex value by mistake.

**Timing:** pack F (`trigLine.ts`) and B2 (`polyLine`, tables) are editing the same branches of `frame.ts`, `graph.ts` and `keys.ts` today. J's wiring adds one more name to the same conditions, with the Edit tool only.

---

## (g) The count

| Slice | Size | Size so far | 3ème | Bac | New | Pilot |
|---|---|---|---|---|---|---|
| J1 calculs | 7.5 | 7.5 | 0 | 0 | 0 | — (built; 1 row alone: 3s-gp-cx-3 A4) |
| J2 équations | 2.5 | 10 | 1 | 0 | 1 | 3s-gp-cx-3 |
| J3 géométrie | 2.5 | 12.5 | 2 | 1 | 3 | **4s-ct-cpx-1** |
| J4 le plan | 2.5 | 15 | 1 | 0 | 1 | 3s-gp-cx-1 (4a draws the half-line) |
| **J alone** | **15** | | **4** | **1** | **5** | |
| after F, G1, H, B2 | | | | +12 | +12 | |

- **J alone:** 3s-gp-cx-3 (J2); 3s-gp-cx-2, 3s-gp-cx-4, 4s-ct-cpx-1 (J3); 3s-gp-cx-1 (J4).
- **They also wait on another pack:**
  - F (`line.angle`, `tpl.trig`): 4s-ct-cpx-3, 4s-ct-cpx-4, 4s-ct-bac-se-2026p-3, 4s-ct-bac-st-2025c-2, 4s-ct-bac-m-2024p-1;
  - G1 (canvas, areas, claims): 4s-ct-bac-se-2023p-2, 4s-ct-bac-si-2025p-1, 4s-ct-bac-st-2023p-1, 4s-ct-cpx-2 (with B2's `tpl.polynomial`);
  - H: 4s-ct-cpx-5 (LocusTracer), 4s-ct-sim-1 and 4s-ct-sim-2 (transformations).
- **With J4 version A,** the 8 rows mapped to `comp.GeometryCanvas` in complex exercises can move to `comp.ComplexPlane`. 4s-ct-bac-se-2023p-2 would then need only J.

**Chapter slots:** J fills «Nombres complexes» in 3ème Maths (4 exercises) and in 4ème Maths, Sc. exp., Techniques and Info, which share the 4s-complexes-transformations unit. These are the Bac Maths core.

---

## (h) The Tunisian séries and devoirs read for this plan

Read online on 2026-12-12 (listings and the search engine's snippets; the documents are PDFs, which were not opened, not copied and not saved). Teachers are not named.

**What happened with each site:**
- **devoir.tn** answered.
- **sigmaths.net** timed out.
- **tadris.tn** redirects to a host that does not resolve.

**4ème Mathématiques** (devoir.tn, `4-ème-années/Mathématiques/Mathématiques/Séries/Séries-liste-1.html`, 10 complex items out of about 97; «Séries corrigées / complexe»):
- «Série n°03 cours complex»: a degree-2 equation with complex coefficients, and the nth roots of unity.
- «Complexes et isométrie», «Complexes et similitudes», «QCM nombres complexes» (2017): maps z ↦ az + b, and a multiple-choice sheet.
- Devoir de contrôle n°1 (2016-2017): an equation with the parameter θ, and δ² = Δ.
- sigmaths, «DevContr1_4M 2011-2012» (seen only in the search engine): a rotation as z ↦ az + b, the exponential form of an image, and a degree-2 equation.

**4ème Sciences expérimentales** (devoir.tn, Séries 2014-2015 to 2019-2020, devoirs de contrôle n°1):
- trigonometric and exponential forms of affixes, then alignment;
- a rhombus with a parameter for its area;
- a set of points with a collinearity condition;
- a degree-2 equation whose coefficients contain e^{iθ}, then the triangle's nature;
- a compilation of Bac exercises from 2008 to 2019;
- devoirs: exponential form then tan(7π/12); exponential form then a rectangle; degree 2 then concyclic points; degree 2 then an isosceles triangle.

**4ème Sciences techniques** (thin):
- devoir de contrôle n°1 2015-2016: exponential form of powers and quotients;
- a 2016-2017 summary sheet: conjugate, argument, exponential form, square roots.
- The Techniques séries listing did not load.

**4ème Sciences de l'informatique** (devoirs de synthèse only):
- factorising a degree-3 polynomial with complex coefficients and a given root, solving in ℂ, the modulus;
- a cubic in ℂ and a right isosceles triangle;
- checking that a value is a root, then finding the coefficients;
- Bac 2012 Info exercise 1: complex numbers and geometry.

**3ème Mathématiques** (devoir.tn, Séries 2009-2010 and 2010-2011; devoirs de contrôle n°2 and n°3):
- real and imaginary parts of products and quotients;
- the modulus and argument of three affixes;
- the trigonometric form, then geometry with several points.
- No exponential form, no nth roots, and no equations with complex coefficients were seen. devoir.tn also files complexes under 3ème Sciences techniques: true or false on the modulus and argument, and u/v in algebraic and trigonometric form.

**What the séries ask most** (about 22 items with visible content):

| What is asked | Items |
|---|---|
| exponential or trigonometric form | about 11 |
| the nature of a figure | about 9 |
| degree 2 in ℂ (about 3 of them with θ) | about 7 |
| modulus and argument | about 6 |
| algebraic form, conjugate, quotient | about 5 |
| degree 3 with a root | about 3 |
| transformations (4ème Maths) | about 3 |
| sets of points | about 2 |
| nth roots | about 1 |

This matches the maps (section (a)) and gives three answers:
- J2 must handle the θ families (question 4's default);
- nth roots are a 4ème Maths item that J2 must cover even though no mapped row asks for one;
- 3ème Maths stays without e^{iθ} (question 7).

===== FILE: docs/content/PACK_F_PLAN.md =====
# Pack F, trigonometry: plan for the owner (D128)

Written 2026-12-12 by session pack-f-prep (wave 4, `docs/content/D_BATCH4.md`). The two pieces with no screen are **built and tested, not committed**. The screen (`comp.TrigCircle`) is **not built**: you choose a mockup first, in `docs/content/mockups/trig-circle-mockups.html`.

Sources:
- the maps in `docs/content/b1/` (read live 2026-12-12) and `tools/content/packs.py`;
- our own exercises in `docs/exercises/2sc/`, `3se/T2_CH03_TRIGONOMETRIE.md`, `3s/3s-geometrie-plan/`, `4s/`;
- the board code (`src/engine/expression/`, `src/method/templates*.ts`, `frame.ts`, `graph.ts`, `keys.ts`);
- the Tunisian séries and devoirs found online, listed in (h) (never copied; most are scanned PDFs, seen by title and excerpt only).

**In short:**
- Pack F has three pieces: `tpl.trig` (exact values, formulas, equations), `line.angle` (a measure with π, the principal measure) and `comp.TrigCircle` (the circle as a board step).
- **Built now** (slice F1): `tpl.trig` in radians and `line.angle` for numbers and the exercise's vectors. 50 rows of the maps are flipped to `ok`, and **6 exercises become fully ready**: 3s-gp-tr-6, 3s-gp-tr-7, 3s-gp-tr-8, 3sab-trf-2, 3sab-trf-3, 3sab-trf-4.
- **Left:** the circle (F2, needs your mockup choice), inequations and the paper's own letters (F3), and degrees for 1ère and 2ème (F4, with G1's ° key).
- No simulator pass and no pilot yet, as the brief says: the pilot waits for your mockup choice.

---

## (a) Every kind of step the trigonometry exercises ask for

The rows of the maps that need a pack F piece (172 rows in 46 exercises; 1ère 19 rows, 2ème 28, 3ème 91, Bac 34). Each example comes from our own exercises.

| # | Kind of step | Where | Example |
|---|---|---|---|
| 1 | **Principal measure** of an angle written with π | 3ème (ao-1, ao-3, ao-5, tr-3) | 29π/3 → −π/3; 2026π/3 → −2π/3 |
| 2 | **Oriented angles of vectors** by Chasles, opposite and scaled vectors | 3ème, Bac (complexes, rotations) | (−u, v) = π + (u, v); (2v, −5w) ≡ (v, w) + π |
| 3 | **Oriented angles in a figure** (equilateral, isosceles, square; the sign from the figure) | 3ème (ao-1 to ao-5), Bac (isométries, similitudes) | (EA, EO) ≡ π/6 [π] in an isosceles triangle |
| 4 | **Exact values**: remarkable angles, associated angles, addition and duplication formulas | 2ème, 3ème, Bac | cos(π/12) = (√6 + √2)/4; cos(7π/12) = −sin(π/12) |
| 5 | **From one ratio and the interval** to the others (Pythagore on the circle, the sign from the quadrant) | 2ème, 3ème | a ∈ ]π/2, π[, sin a = 3/5 ⇒ cos a = −4/5, sin 2a = −24/25 |
| 6 | **Equations** cos u = c, sin u = c, tan u = c, cos u = cos v, a produit nul: the families in ℝ | 3ème, Bac | cos 4x = cos(π/2 − x) ⇔ x = π/10 + 2kπ/5 ou x = −π/6 + 2kπ/3 |
| 7 | **The solutions in an interval** | 2ème, 3ème | cos(2x + π/3) = −1/2 on [0, π] |
| 8 | **Placing points on the circle** and reading cos, sin on it | 2ème, 3ème | the points of ordinate 1/2; 47π/6 placed |
| 9 | **Inequations** (an arc, a union of arcs, a sign table in sin x) | 3ème | f(x) ≤ −1 ⇔ π/2 ≤ x ≤ 7π/6 on [0, 2π[ |
| 10 | **a cos x + b sin x** = r cos(x − φ) | 3ème | √3 cos x − sin x = 2cos(x + π/6) |
| 11 | **Identities and polynomial roots** in cos x (cos 3x, the trinôme in cos x, the paper's letter s or θ) | 3ème, Bac | 4cos²(π/5) − 2cos(π/5) − 1 = 0 |
| 12 | **Degrees**: ratios in a right triangle, the angle from a ratio with the calculator, degrees ↔ radians | 1ère, 2ème | arccos 0,6 ≈ 53,13°; 15° = π/12 |
| 13 | **Periods** of cos(ax + b) | 3ème | the period of cos(3x) is 2π/3 |

Kinds 1, 4 to 7 and 13 are built (F1). Kind 2 is built for the engine and the judge, but the pad still has no pair chips (F2). Kind 8 is the circle (F2). Kinds 9 to 11 are F3. Kind 12 is F4. Kind 3 needs G1's figure values (F4 or G).

---

## (b) How the app checks each kind

**The rule stays: the engine computes, the AI never says what is right.** Everything is in `src/engine/trig.ts` (new) and the judge `src/method/trigLine.ts` (new).

- **An angle is a fraction of π.** 29π/3 is stored as 29/3. The principal measure, a congruence modulo 2π or π, and the turns are exact fraction arithmetic. No decimal, no rounding.
- **Exact values.** The engine knows cos, sin and tan of every multiple of π/12 exactly, plus π/5, π/8, π/10. A value line («cos(π/12) = (√6 + √2)/4») is checked like any exact line: each side equals the engine's value at a relative 10⁻¹². A line is final only when it reaches a form with no cos, sin or tan.
- **The paper's angle a.** «a ∈ ]π/2, π[ et sin a = 3/5» makes a a constant of the lines; the engine finds the one angle in the interval with that ratio and refuses the exercise if there are two or none. The sign claim («cos a < 0») is a pick card whose truth the engine checks when the exercise loads.
- **Equations: families as sets.** The answer «x = π/6 + 2kπ ou x = 5π/6 + 2kπ» is read as a set of families. Two answers are the same when they give the same residues modulo the common period, so «x = π/6 + kπ» against «x = π/6 + 2kπ ou x = 7π/6 + 2kπ» is judged right. Each ⇔ line must keep the same solutions (compared on the interval or on [−2π, 2π]).
- **The solutions in an interval:** a final `S = {…}` is compared with the engine's points. A point outside the interval makes the set wrong.
- **Named slips** (each has its own «Mes erreurs» page, `reviewed: false`):
  - a family forgotten;
  - kπ written for 2kπ;
  - 2kπ not divided by the coefficient of x;
  - π − θ forgotten for sin;
  - a point outside the interval;
  - a measure that is not the principal one;
  - the opposite vector forgotten (+ π);
  - «=» written where only «≡ … [2π]» holds.
- **«Montre-moi»** gives the finishing line (`x = π/6 + 2kπ ∨ x = 5π/6 + 2kπ`, `S = {π/6 ; 5π/6}`, `29π/3 ≡ −π/3 [2π]`), only at the end of the hint ladder.
- **The circle (F2, not built):** a tap lands on a graduation of the exercise's step (π/6, π/4, π/12…), so a point is exact and the engine says right or wrong; nothing is computed while the finger moves.

---

## (c) The slices

| Slice | What | Size | State | Ready exercises it adds |
|---|---|---|---|---|
| **F1 «Valeurs et équations»** | `tpl.trig` in radians (`trig_exact`, `trig_solve`), `line.angle` (`angle_measure`), sin cos tan keys, 8 slips | 4 | **built 2026-12-12, not committed** | 6: 3s-gp-tr-6, tr-7, tr-8, 3sab-trf-2, trf-3, trf-4 |
| **F2 «Le cercle»** | `comp.TrigCircle` (your mockup), points and arcs as a board step; the ≡ and ℤ keys and chips for the pairs (u, v) on the pad | 2.5 | waits for your mockup choice | +1: 3s-gp-tr-3; 2s-trig-1, 2s-trig-3, 3s-gp-tr-4 and 3s-gp-ao-3 come down to 1 or 2 rows each |
| **F3 «Inéquations et lettres»** | inequations as an arc or a union (TrigCircle arc mode, or a set line); a cos x + b sin x; the trinôme in cos x (B2's `tpl.polynomial` with the letter cos x); sign tables with sin x factors (B2's TableBuilder); the paper's letters s and θ | 2 | not started | +2: 3s-gp-tr-1, 3s-gp-tr-5; 2s-trig-1 when 4d is done |
| **F4 «Degrés»** | 1ère and 2ème in degrees: ratios in a right triangle on G1's figure, the angle from a ratio (arccos with the calculator, rounded), degrees ↔ radians, Al-Kashi; G1's ∠ and ° keys | 1.5 | not started | the 1s-trigo and 2s-trig exercises, with G1's `tpl.geo_values` |

`packs.py` counts 13 new exercises for the whole pack; the maps have moved since (other packs flipped rows), so the live count is 6 now, 9 after F2 and F3, and the 1ère and 2ème ones after F4.

**The pilot:** `3s-gp-tr-6` (sin a = 3/5), as MISSING_PIECES planned. Every row of it is ready now, so it needs no screen. It is not built yet: the brief says no pilot until you choose the mockup. If you choose quickly, the pilot can be `3s-gp-tr-3` instead, which uses all three pieces (principal measures, the circle, equations on an interval).

**The classes it fills:** 3ème Maths and Sc. exp. «Trigonométrie» and «Angles orientés» first (F1, F2), then 3ème analysis (periods, trig equations in a function study), Bac complexes (exact values of π/12), then 2ème «Trigonométrie» (F2, F4) and 1ère «Trigonométrie» (F4).

---

## (d) «J'écris seul» on a trigonometry question

Nothing new in the solo sheet. The lines are judged as on the board:
- an exact value is a value line;
- an equation is a ⇔ chain ending on the families, then `S = {…}`;
- a measure is one line `… ≡ … [2π]`.

On the circle (F2), «J'écris seul» opens the circle in a sheet, as G1 does with the figure.

---

## (e) Questions for you

Each one has a default. «OK» keeps it. The session used every default (D_BATCH4: no questions mid-way).

**Answered 2026-12-12 (owner «A, keep defaults»): mockup A, and every default below.**

1. **The circle screen.** A «Toucher les graduations», B «La droite du cosinus» or C «Faire tourner le rayon»? *Default: A.* Taps land on graduations, so every point is exact, and nothing is computed while a finger moves (cheap Android phones). B is good only for cos x ≥ c. C is nice for one measure but hard to stop on 29π/3.
2. **The pilot.** 3s-gp-tr-6 now (needs no screen), or 3s-gp-tr-3 after the circle? *Default: 3s-gp-tr-6, then 3s-gp-tr-3 as the circle's own test.*
3. **Keys.** Add ≡, ℤ and the chips (u, v), (−u, v)… on the pad in F2, with a simulator pass. *Default: yes.* Until then the pair rows (3s-gp-ao-1 1b, 1c; ao-3 2) stay `need:`.
4. **The sign of cos a from the interval** is a pick card checked by the engine, not a typed line. *Default: yes* (the typed claim would be the copied one, D99).
5. **Equations with a value that is not remarkable** (cos x = 1/3) stay «Bientôt»; the board solves remarkable values only. *Default: yes.* Our exercises and the séries read use remarkable values only.
6. **Inequations:** read on the circle (A's arc mode), then written as a set. *Default: yes.* B2's IntervalBuilder cannot put π/5 on a line yet.
7. **Degrees (1ère, 2ème)** wait for F4 with G1's ° key. *Default: yes.*

Every derja sentence and the 8 «Mes erreurs» pages are `reviewed: false` until the teacher reads them.

---

## (f) The shared files touched (small edits only)

New files:
- `src/engine/trig.ts`, `src/engine/trig.test.ts`;
- `src/method/trigLine.ts`, `src/method/templatesTrig.ts`;
- `src/method/packF.test.ts`, `src/method/packFWords.test.ts`;
- `src/content/methodMutations.trig.misconceptions.json`;
- `docs/content/mockups/trig-circle-mockups.html`, this file.

Small edits in shared files:
- `src/method/frame.ts`: the trig judge next to the system and poly judges.
- `src/method/graph.ts`: the `trig` field, `isLineNode`, the notation (`trig: true` turns on the sin cos tan keys; a solve node writes x and k).
- `src/lesson/worksheet/keys.ts`: the `TRIG_ROW` sin, cos, tan.
- `src/method/route.ts`: «Montre-moi» for a trig node.
- `src/mistakes/named.ts`: the trig slips.
- `src/ai/packs/build.ts`: the tutor's line for a trig node (never the answer).
- `src/method/library.ts`: the import and the slips library.
- `src/i18n/fr.json`, `ar-TN.json`: `method.trigNode`.
- `src/content/skillMap.json`: the skill `trigonometry`.
- the maps: 50 rows flipped; `B1_CAPABILITIES.md`: `have:tpl.trig`, `have:line.angle`.

---

## (g) What pack F reuses

- **B2:** `tpl.polynomial` for the trinôme in cos x (3s-gp-tr-2 3a, 2s-trig-1 4d: needs the letter cos x, F3); TableBuilder for the sign of 1 − 2 sin x on [0, 2π[ (3s-gp-tr-4 4a: needs sin x factors, F3); the set lines of B1 for `S = {…}`; IntervalBuilder only when it can put π/5 on its line.
- **G1:** the ∠ and ° keys and `tpl.geo_values` for the 1ère and 2ème ratios, Al-Kashi and the angle from a ratio (F4); GeometryCanvas and `tpl.geo_claims` for oriented angles in a figure (3s-gp-ao-1 to ao-5); `tpl.geo_place` as the model for placing on the circle (F2).
- **Pack A:** `line.exact_real` and the rounded line for arccos values.

---

## (h) The séries and devoirs read

Read online on 2026-12-12 (sigmaths.net, devoir.tn, tadris.tn). Listed only: no text copied, no PDF saved or opened. Almost all devoir.tn and tadris.tn files are scanned PDFs, so for them only the title and the search engine's short excerpt were seen. The only pages read in full are 7 sigmaths exercise pages for 2ème Sciences. Treat the rest as signals of which kinds of step appear, not as full lists.

**1ère** (degrees, right triangle):
- devoir.tn, teacher sheets «trigonométrie 3», «trigonométrie 4», «trigonométrie 6», «d4trigo» (`…/1-ère-année/Mathématiques/Cours/Pour-les-professeurs/`): excerpts only;
- devoir.tn, Devoir de contrôle n°3 2015-2016: title only;
- sigmaths, «Rapports trigonométriques», 67 exercises (`exercices.php?classe=1s&type=10`): image only.
- Steps seen: pick the ratio (opposite, adjacent, hypotenuse); a side from 30°, 45°, 60°; sin and tan from cos with cos² + sin² = 1, positive because acute; complementary angles; the table of remarkable values built from a square and an equilateral triangle. → F4 with G1.

**2ème Sciences** (sigmaths «Trigonométrie», `exercices.php?classe=2sc&type=11`, 24 exercises; pages 1, 2, 4, 6, 9, 12, 21 read; devoir.tn séries 9 (2018-2019) and 13 (2008-2009), excerpts):
- exact values with no calculator, π/12 and 5π/12 found from a figure, then 7π/12 and 11π/12 by associated angles;
- identities (tan² − sin² = tan² sin², cos⁴ − sin⁴ = 1 − 2 sin²);
- f(x) = k on ]0, π[ or [0, π], the sign of sin x deciding which root to keep;
- the sine rule, Al-Kashi, an area.
- **2ème Sciences works in radians** (π/3, ]0, π[), so 2ème is mostly F1 and F2. Degrees stay for the triangle angles read with the calculator.

**3ème Maths, Sc. exp., Techniques** (devoir.tn, excerpts only):
- série n°6, Khnis Monastir 2010-2011 (3M): inequations cos x < a, sin x > a on an interval, then on [0, 2π[;
- angles orientés, 2012-2013 (3M): principal measures, a rectangle and a médiatrice;
- Série N°3 angle orienté, 2016-2017 (3M): principal measure, cos and sin of π/8;
- Devoir de contrôle n°1, 2019-2020 (3M): principal measures;
- séries n°3 and n°5 «Formules trigonométriques», 2002-2003 (3SE): linearising cos⁴ x, sums of cosines at multiples of π/8, identities with cos 2x and sin 2x;
- angles orientés 2002-2003 (3SE): an isosceles triangle, a principal measure;
- série 15 «fonction trig», 2006-2007 (3SE): study of cos 2x − x on [0, 2π];
- trigonométrie, Bembla Monastir 2010-2011 (3ST): solve on [−π, π] and **place the solutions on the circle**;
- série n°7 «équ trig», Sidi Bouzid 2003-2004 (3ST): an equation in cos 2x and sin 2x on ℝ then on [−π, π]; 2cos x + √3 = 0;
- sigmaths «Angles orientés», 67 exercises (`classe=3eme&type=3`): image only; sigmaths 3°M série angles orientés (`up_docs/details.php?doc_id=432`) and tadris «préparation DS n°1 A.orienté/trig 3ème sc»: PDF, not read.

**4ème** (devoir.tn, 4ème Sc. exp. séries on complexes 2014-2015 and 2019-2020, excerpts): trigonometric and exponential forms, modulus and argument, the argument brought back to a principal measure. → pack J with `line.angle`.

**What this changes in the plan:**
- Every kind in (a) shows up in the séries.
- The steps that are not a plain computation are: placing solutions on the circle; picking the values of k inside an interval; inequations read as arcs; the orientation sign in a figure. These confirm F2 (the circle, arc mode) and F3.
- Two kinds were missing from (a), and both go to F3:
  - linearising (cos⁴ x from cos 2x);
  - identities in x (2ème). They are lines in x, which `line.expr_x` already checks by sampling. Only the sin, cos, tan keys are needed on those nodes, and F1 adds them.
- All equations seen use remarkable values (question 5's default holds).

---

## Build log

- 2026-12-12, F1 built (session pack-f-prep):
  - `src/engine/trig.ts`, judge `src/method/trigLine.ts`, templates `src/method/templatesTrig.ts` (`trig_exact`, `trig_solve`, `angle_measure`), 8 slips.
  - Tests: `trig.test.ts` 23, `packF.test.ts` 22, plus `packFWords.test.ts` and the app-wide word rules (lexicon, derjaWords, words: 108 passed). `tsc --noEmit` clean.
  - Rows flipped (status `ok`):
    - 2s-t1-ch09-1 1a;
    - 2s-trig-1 2a, 2b, 3a, 3b, 3c, 5c; 2s-trig-2 2b, 5b; 2s-trig-3 1, 2a, 2b;
    - 3sab-trf-2 3a; 3sab-trf-3 1; 3sab-trf-4 3b; 3sab-sui-3 3c;
    - 3s-gp-ao-1 1a; 3s-gp-ao-3 1;
    - 3s-gp-tr-1 1a, 1b, 1c, 2b, 3c, 4b.i; tr-2 2a, 2b, 2d; tr-3 3a, 3b, 3c, 4a, 4b, 4c, 4d; tr-4 2a, 3b; tr-5 1a, 1b, 2a, 3c; tr-6 A3, B1, B2, B3; tr-7 4b, 4c; tr-8 2a, 2b, 2c;
    - 4s-ct-cpx-4 3d.
  - Not flipped: rows that also need the circle, another pack, degrees, the letters s or θ, inequations, or the pair chips. `gaps.py --write` is the coordinator's.

