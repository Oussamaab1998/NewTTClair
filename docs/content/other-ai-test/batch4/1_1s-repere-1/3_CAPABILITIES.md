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

===== FILE: docs/content/PACK_V_PLAN.md =====
# Pack V, vectors and repère: plan for the owner (D128)

Written 2026-12-12 by a side session of the coordinator. This is a plan only. No code was written. The mockups are in `docs/content/mockups/vector-line-mockups.html` (owner's choice needed before any screen is built).

Note on the name: `MISSING_PIECES.md` already uses «I» for space (and A to N for the others). This pack is called **V** (vecteurs), slices V1 to V4; letter V is used nowhere else.

Sources:
- the maps in `docs/content/b1/*.json`, read live on 2026-12-12;
- `src/content/curriculumMap.json` (the exercises registered in each slot);
- the exercise files in `docs/exercises/1s/CH05_*`, `CH06_*` and `2sc/T1_CH05`, `T1_CH06`, `T2_CH06`, and `3se/T2_CH01`;
- the séries and devoirs of `docs/content/sources/1s.md` (chapters 4 to 6) and `2s-sc.md` (chapters 5, 6 and 15), read on 2026-12-06. They were not read again online for this plan.

The scripts are in the session scratchpad (`vec.py`, `net.py`, `slices.py`). A piece counts as built when `B1_CAPABILITIES.md` lists it as `have:` or as «built». So packs G1, B2, F and J count as built, even where their map rows are not flipped yet.

## In short

- **68 exercises** have a row that needs `line.vector`, `tpl.analytic_geometry` or `tpl.barycentre`, in 416 rows:
  - 44 are plane exercises (247 rows);
  - 24 are space exercises (169 rows). Those also need `engine.space` and stay for the space pack.
- **Pack V makes 30 exercises fully playable:** 1ère 7, 2ème 10, 3ème 8, Bac 5.
- **9 chapter slots can only be filled by pack V.** They have 0 exercises today, and no other exercise buildable today can fill them:
  - 1ère: `somme-de-vecteurs`, `activites-dans-un-repere`;
  - 2ème: `calcul-vectoriel`, `geometrie-analytique`, `barycentre`;
  - 3ème: produit scalaire dans le plan in M, SE, ST and SI.

  Pack V takes all 9 from 0 to 2 exercises: 18 of the «2 per chapter» places.
- Measured from `curriculumMap.json` alone, without counting the other exercises that are buildable today, pack V touches 20 slots (18 at 0, 2 at 1) and adds 32 places. The other 11 slots (3ème angles orientés and trigonometry, complex numbers, 1ère angles) can already be filled by exercises that are buildable today but not built yet.
- **Later reuse:**
  - pack H (transformations) needs `line.vector` in about 20 more exercises;
  - the space pack needs it in 24 exercises. The reader is written for 2 or 3 components so both can reuse it.
- **Size: about 11 points.**

## (a) The questions, by what the student writes (plane exercises)

| What he writes | Rows (types) | Example |
|---|---|---|
| **Vector sums with Chasles**: simplify, decompose, prove an equality | ~45 (vector_equality, vector_simplify, vector_decompose, vector_relation, vector_identity) | 1s-somvec-1 3a: →ED = →EC + →CD = →AB + →AB = 2→AB |
| **Nature of a figure, midpoint, parallel lines, from a vector line** | ~40 (nature, midpoint, parallel/perpendicular, figure_nature) | 1s-somvec-1 2b: →CD + →CE = →0, so C is the midpoint of [DE] |
| **Colinearity and alignment**: k, det = 0, a base | ~15 (collinear, determinant, basis, proof.collinear) | 2s-t1-ch05-2 1a: det(→AB, →AC) = −20 ≠ 0 |
| **Coordinates of a point or a vector**: components, the 4th vertex, a point from a condition | ~25 (coordinates, vector_components, point_from_condition) | 1s-repere-3 6a: →AD = →BC, so D(0 ; −3) |
| **Milieu and distance** | ~15 (distance, length, on_circle, area) | 1s-repere-3 3: AB = √(4² + 2²) = 2√5 |
| **Equations of lines and circles**: intersection, distance from a point to a line, positions, a family Δm, tangent | ~30 (line_equation, circle_equation, intersection*, line_family, tangent_line, distance_point_line, *_position) | 2s-gan-1 2a: x − 2y + 4 = 0 |
| **Scalar product** (3ème): the value by cos, by projection or by components; Al-Kashi, the median, an identity for every M, an angle by arccos | ~35 (scalar_product_*, length_value, angle_value, projection) | 3s-gp-ps-1 1a: →AB·→AC = 4 × 6 × cos(π/3) = 12 |
| **Barycentre**: place G, regroup the points, reduce Σαᵢ→MAᵢ | 27 (barycentre_position, vector_reduction, proof.barycentre) | 2s-t1-ch06-1 2b: 2→MA + →MB = 3→MG |
| **Sets of points** (lieux) | 19 (locus) | 2s-t1-ch06-3 4a: 6MG = 12 gives the circle of centre G and radius 2 |

## (b) Engine, line kinds, templates, keys, how a line is judged

**Engine `src/engine/vectors.ts`** (pure TS, no eval, on top of `geo2d.ts`):
- A vector expression is a sum of k·→XY, k·u→ (the exercise's named vectors u, v, w, i, j) and →0.
- The coefficients are exact: fractions, √ and letter parameters (m, t, x, y), using pack B1.
- A vector is evaluated in each of the 6 positions of the figure. For «pour tout point M», a free point M is added.
- Components can be 2 or 3 numbers. The engine computes det, the scalar product, the norm, midpoints, distances, colinearity (k, or det = 0) and orthogonality.

**Line kinds:**
- **`vector`**: a chain «→a = →b = →c».
  - Every link must hold in all 6 positions.
  - A link that holds in some positions only is «pas toujours vrai», with `figureAt`, as in G1.
  - The last side must be in the form the step asks for: one vector, or a combination of the vectors in `basis`.
- **`coords`**: «→AB(4 ; 2)», «D(0 ; −3)», «K = A*C».
- **`eq_line` and `eq_circle`**: judged as a set of points, never as a string.
  - A line is right when its coefficients are proportional to the target's.
  - A circle is right when it has the same centre and radius, expanded or not.
  - An intersection uses `line.system` (pack B2).

**Templates:**
- `vec_lines`: Chasles and decomposition steps.
- `vec_claim`: the vector line, then a G1 claim card or claim line («donc (AB) ∥ (ED)»).
- `repere_values`: components, distance, midpoint, det, scalar product.
- `repere_equations`.
- `ps_values`: the scalar product, Al-Kashi, the median.
- `bary`: the weights, «barycentre partiel», a reduction.
- `set_cards`: the J3 set cards, reused for geometric conditions. They are tested by sampling: médiatrice, circle, line, arc without points.

**Keys:**
- an **→ key** that puts an arrow over the next group, like the conj bar of J2. After →, a tap on a point of the pinned figure writes that point's letter, as G1 already does.
- →0, and u→ / v→ chips when the exercise names its vectors;
- a **components key** with two boxes, drawn as a column;
- `dét( , )`, `·`, `‖ ‖`, and arccos on scalar-product steps only.

**Named slips:**
- Chasles reversed (→AB + →BC = →CA);
- →BA written for →AB;
- the midpoint without its 2 (→AB + →AC = →AI);
- the components in the wrong order (x_A − x_B);
- x and y swapped;
- a distance without its root;
- a midpoint without /2;
- det written xy′ + x′y;
- the sign of a weight.

**Never checked:** the paper drawing, and the words of a written justification. These stay sentence cards.

## (c) Slices, ranked by the places they fill

| Slice | Size | Slots 0 → 2 | Places | Pilot | Becomes playable |
|---|---|---|---|---|---|
| **V1 Vecteurs et Chasles** (engine, `vector` line, → key, arrows drawn on the figure after a right line) | 3.5 | 1 | 2 | **1s-somvec-1** (12 q) | 1s-somvec-1/2/3. Also 3s-gp-ao-4, 3s-gp-tr-2 and 4sab-bac-se-exp, but their slots are already fillable another way |
| **V4 Produit scalaire et ensembles de points** (`ps_values`, cards Al-Kashi, médiane, projection, arccos key, `set_cards`) | 3 | **4** | **8** | **3s-gp-ps-3** (12 q; A3 waits on V2) | 3s-gp-ps-1/2/3, 1s-ang-2, 3s-gp-ao-1/2, 4s-ct-cpx-4/5, 4s-aa-pri-3, 4s-aa-rec-3 |
| **V2 Dans un repère** (`coords`, `eq_line` and `eq_circle`, `repere_*`) | 3 | 3 | 6 | **1s-repere-3** (7 q) | 1s-repere-1/2/3, 2s-t1-ch05-1/2/3, 2s-gan-1/2/3, 2s-suge-1, 4s-ct-bac-si-2025p-1 |
| **V3 Barycentre** (`bary`, weighted points shown on the canvas) | 1.5 | 1 | 2 | **2s-t1-ch06-2** (11 q) | 2s-t1-ch06-1/2/3 (ch06-3 needs V4's set cards) |
| **Pack V** | **11** | **9** | **18** | | **30** |

**Order:**
1. V1 comes first: the others need its reader.
2. Then V4 and V2 can run at the same time, in two sessions with separate files. If only one session is free, V4 goes first because it fills more slots.
3. V3 comes last.

**Small dependency:** 2s-gan-2 3b, 2s-gan-3 and 2s-t1-ch05-3 4a need `tpl.polynomial` in the letters y, m and q. This is a B2 leftover of about 0.5 point. Without it, those questions show «Bientôt». The slots still reach 2 with 2s-gan-1 + 2s-gan-2 and 2s-t1-ch05-1 + ch05-2.

## (d) Mockup: `docs/content/mockups/vector-line-mockups.html`

Each option is shown on two screens:
- 1s-somvec-1 3a: «Montrer que →ED = 2→AB», with a wrong →EC = →BA;
- 1s-repere-3 Q2 and 6a: the components, then D.

The options:
- **A «Flèche sur le pad»** (recommended):
  - The student taps →, then two letters, on the pad or on the pinned figure.
  - The line reads like the paper.
  - After «Vérifier», the figure draws the arrows of his line head to tail.
  - A wrong line shows the two arrows pointing in opposite directions.
  - In a repère, the arrow is drawn on the grid as a staircase «+4 → , +2 ↑».
- **B «Deux taps sur la figure»:** on a vector step the figure opens. Tapping A, then B writes →AB and draws the arrow. The operations come from the pad.
- **C «Puces de vecteurs»:** chips →AB, →BA, →EC… above the pad, and the components as boxes to fill «( □ − □ ; □ − □ )». This is the most guided option, but the chips give hints.

## (e) Questions for the owner (each has a default)

**Answered 2026-12-14 (owner «A, keep defaults»):** option A «Flèche sur le pad», and every default below.

1. **How the student writes a vector:** A, B or C? *Default: A.*
2. **Components:** shown as a column, as in the textbook, while points stay A(−2 ; 1); both «;» and «,» accepted. *Default: yes.*
3. **Sets of points before LocusTracer:** the student picks the set among cards that the engine tests by sampling, instead of waiting for pack H. This opens 8 more exercises. *Default: yes.*
4. **Scalar product inside this pack (V4):** it is the slice that fills the most empty slots (4 in 3ème). *Default: yes.*
5. **An arccos key,** on scalar-product steps only. *Default: yes.*
6. **Order:** V1, then V4 and V2 at the same time, then V3. *Default: yes.*

All new reason cards and derja sentences stay `reviewed: false`.

===== FILE: docs/content/C_PACK_PLAN.md =====
# Pack C «analysis completion»: build plan

Pack C of `docs/content/MISSING_PIECES.md` (D128, phase B). Shared pieces only, no exercise. Written 2026-12-08 from the code on `probability-v2` (packs 0, A and B1 committed in 0b43e55).

The map rows each piece must serve are the rows of `docs/content/b1/*.json` whose `needs` hold the piece's id: 47 rows for `curve_read`, 20 for `analysis_small`, 23 for `reciprocal`, 19 for `primitive`, 10 for `diffeq`, 14 for `curve_draw`. Section 7 lists, row by row, which ones this pack serves.

Every truth below comes from `src/engine`; no LLM judges a line, no content value is trusted. Every argument is checked when the graph is built: a content mistake throws (EngineError) and cannot reach a student. Every new argument is optional, and the one change to shared code (`ExprSpec.upToConstant`) is off unless a primitive step sets it, so existing exercises build the same graph.

## 0. What the pieces share

- **No new judge.** Each step is a node the board already judges: a value node (a fraction, `bareOk`), an exact line (`line.exact_real`), an expression line (`judgeExprLine`), a limit line (`judgeLimitLine`, built through `fn_limit_lines`), or a ⇔ chain with sets (`fn_equiv`, `set: true`). Only the primitive step adds one switch to the expression line: his first line may differ from the reference by a constant.
- **One line node per card.** A template with several reads gives each read its own card (`read1` … `read8`), as `fn_variation` does with `top2`. A template's `cardKeys` list every card; the graph keeps the ones it uses.
- **Picks the engine confirms.** A sentence that is a pick (the sign table, «continue en a», «point d'inflexion», «vrai / faux») is written by content, as today. When the template has the fact (a sign, a direction, a continuity), the content states it in the args and the engine confirms it at build: a wrong pick text cannot rest on a wrong fact.
- **Hidden functions.** A curve read from an annex has no printed formula: every template here prints nothing (no chips) unless `printed: true`.
- **Points.** `at` (and interval ends) may be a number, a constant with π, e, ln (`"pi/4"`, `"-ln(2)"`, `constantPoint`), or the name of one of the step's `constants` (`{"α": {"g": …, "interval": [a, b]}}`, as in pack B1).
- **Pieces.** A function defined in pieces is `pieces: [{expr, on}]` (`src/engine/curve.ts` `pieceFn`): its value at x is the value of the piece whose interval holds x. A jump is then legal, and the counting engine counts on each piece.

New engine modules: `src/engine/curve.ts` (reading a curve), `src/engine/primitive.ts`, `src/engine/reciprocal.ts`, `src/engine/diffeq.ts`. Templates: `src/method/templatesCurve.ts` (`curve_read`, `analysis_small`), `src/method/templatesCalculus.ts` (`primitive`, `reciprocal`, `diffeq`). Tests: `src/method/packC.test.ts`.

## 1. `tpl.curve_read`: graded reading of a given curve

**What he types or picks.** One read per card:

| read `kind` | he types | judged by |
|---|---|---|
| `value` | f(a) read on the curve, «f(−1) = 2» or «2»; `of: "f'"` for a slope read on a tangent; `side` for a half-tangent | `evaluateReal` at a (a fraction, else an exact line); the slope by `oneSidedSlope` (numeric, both sides must agree unless a side is named) |
| `limit` | «lim(x→+∞) f(x) = +∞», one side at a pole, or a body such as f(x) − (x + 2), f(x)/x | `limitOf` / `checkLimit` (`fn_limit_lines`' node with no rewriting asked: he reads, he does not compute) |
| `count` | the number of solutions of f(x) = m: for one m, or one number per case of m (`cases`: below, at, between, above the critical values) | `countSolutions` on each piece (sign changes on a dense grid, refined; a tangency found by a refined minimum of \|f − m\|); every case is sampled at 5 values of m and must give one count |
| `solutions` | S of f(x) = g(x), f(x) < 2, f(x) = 0 read on the curve: «S = {−2 ; 0 ; 2}», «S = {−2} ∪ [0 ; 2]» | the ⇔ chain of `fn_equiv` with `set: true` (truth sets in `src/engine/relation.ts` and `intervals.ts`) on the hidden formula |
| `image` | the ends of f(I): «−2» and «2» (each a value line); the brackets are a pick | `rangeOn` (inf and sup on a dense grid, refined); an infinite end goes in the pick only |
| `domain` | the ends of the drawn domain, values; brackets a pick | the content's drawn interval (data, like the statement) |

Confirmed picks, any number of them on the step (`facts`): `signs` (f's sign on each interval, zeros at the ends: `signOn`), `variations` (increasing / decreasing on each interval: `monotoneOn`), `asymptote` (x = a: f → ±∞ on a side; y = L or y = ax + b: f − (ax + b) → 0, by `limitOf`), `continuity` at a (one-sided limits of the pieces against f(a)).

**Args.** `expr` (or `pieces`), `name` (default f), `constants`, `reads: [{kind, at, side, of, expr, body, m, cases, start, goals, on, low, high, value, valueExact, count}]`, `facts: [...]`, `printed`. A read may name its own `expr` (the curve of f′ beside the curve of f, 3sab-fd-4).

**Cards.** `look` (pick: where to look on the curve), `read1` … `read8`, `conclude` (pick).

## 2. `tpl.analysis_small` (narrowed)

The pack note narrows it: **one-sided derivability is already played by `fn_limit_lines`** (the rate (f(x) − f(a))/(x − a) at a⁺ or a⁻, with a rewriting when the engine finds a forme indéterminée). Those rows become `have:tpl.fn_limit_lines` (section 7). What is left, by `ask`:

| `ask` | he types / picks | judged by |
|---|---|---|
| `continuity` | lim at a⁻ of the left piece, lim at a⁺ of the right piece (two limit lines), f(a) (a value), «continue / pas continue» (pick) | `limitOf` on each piece; the claim `continuous` is confirmed |
| `extension` | lim at a (both sides, or each side with `sides: "each"`), the extension's value F(a) = L, conclusion | `limitOf` (finite, and f not defined at a: else it is no extension) |
| `half_tangents` | the slope on each side (values), each half-tangent's equation «y = −x + 1» (a line in x), «point anguleux» (pick) | `oneSidedSlope` on each piece; the equation by samples; `angular` confirmed (two finite slopes that differ) |
| `inflection` | f″'s sign change at a (pick), the point's ordinate f(a) (value or exact line), conclusion; `at2` for a second point; `none: {on}` when f″ keeps one sign; `by: "tangent"` when the curve crosses its tangent | `second` is checked as f″ (numeric second derivative, or derivative of `first`); f″(a) = 0 and the sign change on both sides (`inflectionAt`); `keepsSign` |

**Args.** `ask`, `expr` or `left` / `right` (the pieces; f(a) is taken from `valueFrom: "left" | "right"`, else from the formula defined at a, and when both are defined there and differ the content must say which), `at`, `value` / `valueExact`, `limit`, `sides`, `slopes`, `goals`, `second`, `first`, `continuous`, `angular`, `none`, `by`, `hidden`, `name`, `constants`.

## 3. `tpl.reciprocal`

| `ask` | he types / picks | judged by |
|---|---|---|
| `bijection` | the ends of J = f(I): a value at a closed end, a limit line at an open or infinite end; «continue et strictement monotone» and J (picks) | `monotoneOn` (strict, on a dense grid) confirms `direction`; f(a) by evaluation; the limits by `limitOf` |
| `value` | f⁻¹(b) = a (an exact line or a fraction) | `inverseAt` (bisection on the monotone f; the content's value must match to 10⁻⁹) |
| `formula` | f⁻¹(x) = … (a line in x on J; the ⇔ chain f(y) = x ⇔ … stays on the copy, see «choices») | `checkInverse`: f(g(x)) = x at samples of J and g(J) ⊂ I; his line is compared to g on J |
| `derivative` | f(a) = b (value), f′(a) (value), (f⁻¹)′(b) = 1/f′(a) (value), optionally the tangent to C′ at b (a line in x); or a formula `(f⁻¹)′(y) = 1/(1 + y²)` in the letter of the paper | `inverseAt`, numeric f′; the formula against the numeric derivative of the inverse at samples of J (`inverseDerivative`) |
| `mirror` | the symmetric point of a named point (its abscissa f(a)), facts confirmed: C′ has a vertical tangent where f′ = 0, a horizontal / vertical asymptote swapped | `evaluateReal`, numeric f′, `limitOf` |

**Args.** `ask`, `expr`, `on` (I), `direction`, `ends: {from, to}` (each a value written as text, or ±inf), `at`, `value` / `valueExact`, `target`, `goals`, `variable`, `formula`, `tangent`, `point`, `features`, `name`.

## 4. `tpl.primitive`

**What he types.** A primitive of f: «F(x) = (x² + x + 3)⁴/4». Any primitive is right: his first line is compared to the content's primitive **up to a constant** (`ExprSpec.upToConstant`: f − F₀ takes one value at every sample of `on`; with a constant letter `k`, one value at every x for each sampled k). The other sides of his chain must be equal, as on any line. Any accepted primitive finishes the step. Then, with `condition: {at, value}` («la primitive qui s'annule en −1»): the constant k = b − F₀(a) (a value, or an exact line), and the primitive asked written down (a line in x, equal to F₀ + k, ending on `target`).

**Args.** `expr` (f), `primitive` (one primitive F₀, checked by F₀′ = f numerically at ≥ 4 points of `on`), `on`, `variable` (t), `constant` (a constant letter he may write), `known: true` (F₀ is printed by an earlier question: no primitive card), `condition`, `constantExact`, `target`, `goals`, `knownWrong` (the derivative instead of a primitive, a lost factor 1/4, a sign).

**Judged by.** `differByConstant` and `checkPrimitive` (`src/engine/primitive.ts`), never a symbolic integrator.

**Cards.** `form` (pick: which rule, u′uⁿ, u′/u², u′/(2√u)), `primitive`, `constant`, `result`, `conclude`.

## 5. `tpl.diffeq`

| `ask` | he types / picks | judged by |
|---|---|---|
| `solve` | the general solution «k e^(−3x) + 2/3» (a line in x and the constant letter, and the parameters), then with `initial` the constant (a value or exact line) and the solution asked (a line in x) | the content's `general` is confirmed: it solves y′ = a y + b(x) (or y″ + ω²y = 0) for every value of the constants (numeric derivatives), is affine in the constants with a coefficient that is never 0 (two independent ones for order 2): so it is every solution. His line is compared to it at samples |
| `check` | the substitution y′ − a y (or y″ + ω²y) written down to its value (a line in x), y(x₀) and y′(x₀) (values), «vrai / faux» (pick) | `deriv` / `second` checked numerically; the claim confirmed (solves and meets the conditions) |

**Args.** `ask`, `order` (1 or 2), `a`, `b` (an expression in the variable and the parameters), `omega2`, `variable` (x or t), `params` (letters with `on`, k > 0), `constants` (the constant letters, default `["k"]`; order 2 `["a", "b"]`… any pad letter), `general`, `initial: {at, value, slope}`, `constantValues` (exact text per letter), `target`, `goals`, `candidate`, `deriv`, `second`, `claim`.

**Cards.** `form` (pick), `general`, `initial`, `initial2`, `solution`, `conclude`; for `check`: `substitute`, `value`, `slope`, `conclude`.

## 6. `tpl.curve_draw`: built after the owner's yes on mockups A + C (2026-12-08)

Built as below with A (tap a grid crossing) and C (a line: a point, then «avance / monte»); B (drag along the curve) is not built. Choices made while building: a placement travels as one readable line (`A(3;3) (T):(2;0)(3;2)`), judged by `src/method/placeLine.ts` behind `evaluateLine`, so the board, the events and a replay share it; a line's direction is right when its rise over the step is STRICTLY within half a square (slope −1/2 over one square is refused both ways: he counts it over two); the screen gets the board, never the targets; the step card shows the grid in place of the pad. Not done: « J'écris seul » (the solo sheet) has no grid yet, a placement step there shows the pad.

The plan as written before the build:

«Tracer (C)» stays `have:tpl.fn_sketch` (rule 17: the facts are checked, the drawing is on paper). `curve_draw` is for the 14 questions where the paper asks to PLACE or READ something that the board must check: a point on a tangent at abscissa α (bac2022p4 B5a), the points A(2, f(2)) built from (C_F), t₀ with F(t₀) = F(α) reported on the axis, a horizontal tangent then the curve, a tangent through a point with a given direction, two lines of 1ère drawn and their intersection read, a sign or an inequation read on the drawn curve.

What the screen needs:
- **A grid board** at phone width: axes, the units of the paper, the printed curve(s) and lines (FunctionPlot already draws curves with engine-placed points).
- **Placing points.** He taps a grid node (or drags a point that snaps to the grid, or to the curve when the point must be ON the curve). The coordinates show as he moves, in French notation (2 ; 1,5).
- **Placing lines.** A tangent or a line: two points, or a point and a slope «monte de 1, avance de 2»; an asymptote: a vertical or horizontal line through a grid value.
- **Checked by the engine.** Each object has a target from the template: a point (x, f(x)) from `evaluateReal`, a line from its slope and a point (fn_tangent's numbers), an intersection from `fn_equiv`. A placed point is right within half a grid step (the drawing is read, not computed: the tolerance is the grid's). A wrong point gets feedback that names the coordinate that is off («l'abscisse est bonne, l'ordonnée non»). A line is right when both its defining points are.
- **Events.** Every placement and every check is an event (hard rule 5), with the target, the placed value and the verdict.
- **Readonly / replay.** The placed objects are stored as data (points and lines), so a replay redraws them.

Three mockup options (one static HTML page, sent with this plan's report): A. tap a grid node; B. drag on the curve with a readout; C. two-step tangent (point then slope by «avance / monte»).

## 7. The rows served

Served = `need:tpl.X` becomes `have:tpl.X`; a row becomes `ok` when it needs nothing else.

- **curve_read** (47): all get `have:tpl.curve_read`. Three still stay `missing` for another piece: 4s-aa-bac-se-2025p4 II2a and 4s-aa-bac-si-2022p4 5e need the hatching (`comp.AreaUnderCurve`, pack D), II2d needs `curve_draw`.
- **analysis_small** (20): all. Narrowed: 3sab-etu-2 3a, 3b and 3sab-stsi-f-2 2a, 2b are the rate at a⁺ / a⁻: `have:tpl.fn_limit_lines` + `have:line.limit`.
- **reciprocal** (23): all but 4s-aa-rec-3 3b and 5a (tan⁻¹ as a function inside the lines; they keep their pack-A key note). The three areas by symmetry (2026p4 A4b, 2023p4 B5c, se-ln 7c) get the reciprocal part and stay `missing` for `line.integral` (pack D).
- **primitive** (19): 4s-aa-pri-1 (8 rows), 4s-aa-pri-2 2a and 3, and the primitive part of five integral rows (they stay `missing` for `line.integral`). Not served: 4s-aa-pri-3 (5 rows: G = F(tan² x), F known only by F′ = f; t and x in one line), left as `need:tpl.primitive` with a note.
- **diffeq** (10): all but 4s-aa-ed-2 A2 (a ⇔ between «φ solution» and «φ − g solution»: a claim on unknown functions). A1 stays `missing` for `tpl.polynomial` (identification).
- **curve_draw** (14): none (not built).

## Order and checks

Order: engine modules with their tests, then `primitive` (the pilot `4s-aa-pri-1`), `diffeq`, `reciprocal`, `curve_read`, `analysis_small`. After each: `npx tsc --noEmit`, lint on the files touched, `npx jest src/method/packC.test.ts`; at the end `npx jest src/method src/engine src/content src/lesson`.

## Choices made (for the owner to judge)

1. **A primitive is judged up to a constant**, and any primitive finishes «Déterminer une primitive». The step asking for THE primitive with F(a) = b is judged exactly.
2. **The general solution of a differential equation is compared to the content's writing** (k e^(−3x) + 2/3). The same family written another way (−k e^(−3x) + 2/3) is refused as a line. The content's writing is confirmed by the engine to be every solution. Alternative: judge any family that solves the equation and is affine in k; more code in the line judge, kept for later.
3. **The formula of f⁻¹ is judged on its result** (f⁻¹(x) = √(x/(1 − x)) on J). The ⇔ chain f(y) = x ⇔ y² = x(y² + 1) ⇔ … has x and y in one line; a relation step takes one value per constant, so the chain is on the copy (cards), not judged line by line.
4. **A read on a curve is exact**: the content picks nice points (the exam does), and a value read is the engine's value of the hidden formula. A curve given only as a drawing, with no formula, cannot be read by this template (`curve_draw` would read it within a grid step).
5. **At a junction of two formulas, f(a) comes from the formula defined at a** unless the content says `valueFrom`. Found while checking 4s-aa-lim-3 1b (x + x² sin(1/x) for x < 0, √(x + 4) − 2 for x ≥ 0): taking the left formula by default gave f(0) undefined.

===== FILE: docs/content/PACK_B2_PLAN.md =====
# Pack B2, algebra templates: plan for the owner (D128)

Written 2026-12-11. The owner kept every default the same day (mockup A for both screens) and the build started with B2.1. Build order stays D → B2 → F → G. The two new screens have mockups:
- `docs/content/mockups/table-builder-mockups.html` (comp.TableBuilder: sign, variation and values tables);
- `docs/content/mockups/interval-builder-mockups.html` (comp.IntervalBuilder: an interval or a solution set on a graduated line).

Sources:
- the 14 maps in `docs/content/b1/*.json`, read live (not `GAPS.json` of 2026-12-08), and `B1_CAPABILITIES.md`;
- the exercises in `docs/exercises/1s/`, `2sc/` and `3s/` (statements and corrections);
- the board code on `probability-v2`: `src/engine/intervals.ts` and `relation.ts` (pack B1 sets), `src/engine/expression/` (`abs`, `canonical`, `exactValue`), `src/method/templatesFunction.ts` (`fn_rewrite` with `given: false`, `fn_variation`), `templatesRelation.ts` (`fn_equiv` with `set: true`), `templatesLetters.ts` (`letter_lines`, `num_claim`), `lineLetters.ts`, `placeLine.ts` + `templatesDraw.ts` (pack C: a component step whose answer arrives as one line), `src/components/analysis/VariationTableBuilder.tsx` + `variation.ts` (the old tap-to-cycle table);
- Tunisian séries and devoirs read online for these chapters (section (h)).

The counts treat packs A, B1, C, M, E and D as built, the same way `tools/content/packs.py` does.

**In short:**
- Pack B2 touches 73 exercises (1ère 18, 2ème 22, 3ème 20, Bac 13) and 192 map rows. 144 of those rows become `ok`.
- **31 exercises become fully playable** (1ère 11, 2ème 10, 3ème 4, Bac 6). 1ère goes from 2 to 13 playable exercises, 2ème from 4 to 14.
- B2 also prepares G: of the exercises playable after G, 50 need a B2 piece too.
- Five slices, B2.1 to B2.5. **B2.1 (systems) needs no new screen and can start as soon as the integrals work has landed.** B2.2 holds the pilot and the table screen. B2.5 (the interval screen) sits on G0's graduated line and, with G0, adds 2 more 1ère exercises.
- Two changes to the pack's list, both questions for you: add `line.capital_letters` (S; the pilot needs it: X = x²), and move `num.long_division` (S) to pack K, because its two exercises need the arithmetic engine anyway. The size stays 16.5.

---

## Build log

**2026-12-11, B2.1 part 1: `line.system` built (uncommitted).**

- Engine `src/engine/linearSystem.ts` (exact fractions): the row of an equation (read by evaluation at rational points, confirmed affine at others; null for xy, x², 1/x), row reduction, rank, «is a consequence» (a combination of the rows; for a system with no solution, a part of it with solutions, or 0 = b), solve (unique / none / infinite), 2×2 and 3×3 determinants, Cramer's D and Dᵢ. Tests `linearSystem.test.ts`.
- Judge `src/method/systemLine.ts`: one equation per line in the paper's letters (a chain `5x+2(3x−7)=11x−14=8` checked link by link, statements joined by ⇔ each checked); finished by `S={(2;−1)}` (or «,», or `(x;y)=(2;−1)`), `S=∅`, or a family `S={(x;−x/2+2),x∈ℝ}` (checked at sampled values, and as many directions as free unknowns); a couple alone that satisfies is a line on the way. «Montrer que (Σ) équivaut à …» (`equivalentTo`): finished when each printed equation is reached in its printed form; a printed equation copied first finishes nothing (D99). Named slips: `sys_sign_moved`, `sys_rhs_not_multiplied`, `sys_combination_sign`, `sys_couple_swapped` (words in `methodMutations.analysis.misconceptions.json`, new skill `linear-systems`, reviewed: false). «Show me» gives the engine's set. Tests `systemLine.test.ts` (1s-sys-1 Q1 to Q4b, a 3×3 Gauss).
- Template `sys_solve` (`src/method/templatesSystem.ts`, cards `method`, `solve`, `conclude`; args `unknowns` (2 or 3 line letters, default x, y), `equations`, `equivalentTo`, `expect` (the couple, "none" or "infinite", checked against the engine)). Board wiring: `GraphNode.system` (graph.ts: line node, keys = the unknowns + the set keys), `frame.ts` (evaluateLine, reviewLine), `route.ts` (show me), `mistakes/named.ts`, `ai/packs/build.ts` (the step for the tutor, never the solution), i18n `systemNode.system`. Tests `packB2.test.ts`.
- Fix found on the way, for B1 too: `lineLatex` now draws a set's braces (`S = \{(2;−1)\}`); KaTeX used to swallow them as a group.
- **Not done yet:** `line.capital_letters`. `Y` is an internal placeholder in three places (the editor's held names, the line renderer's held names, α on relation lines), so capitals need an editor change and a simulator pass; it blocks 1s-sys-3 (X, Y) and B2.2's X = x². The pilot exercise `1s-sys-1` is not written: by `docs/NEW_EXERCISE.md` it is one fresh session (`--subject analysis` for now; the `algebra` subject of section (f) is not added). Parameter m (discussion) and Cramer's named D lines are not in the judge yet (3ème Info rows).

## (a) Every kind of step the algebra exercises ask for

These are the rows of the maps that need a B2 piece. «Exercises» is split as 1ère / 2ème / 3ème / Bac. Each example comes from our own exercises.

| # | Kind of step | Piece | Exercises (1è/2è/3è/Bac) | Rows | Example |
|---|---|---|---|---|---|
| 1 | **Solve a system** of 2 or 3 linear equations (substitution, elimination, Cramer, Gauss), write a system from a text, discuss by a parameter m | `line.system` | 26 (4/4/14/4) | 62 | 1s-sys-1 Q1: 3x − y = 7 and 5x + 2y = 8, by substitution: S = {(2 ; −1)} |
| 2 | **Polynomials and the trinôme**: expand, factor (identités remarquables), Δ and roots, factor by a known root, sum and product, change of variable X = x², identification of coefficients | `tpl.polynomial` | 28 (5/15/4/4) | 65 | 2s-t1-ch02-1 Q2a: Δ = 49, x₁ = −1/2, x₂ = 3 |
| 3 | **Absolute value**: drop the bars by the sign, \|A\| = k, \|A\| ≤ k, \|A\| = \|B\|, a distance, cases | `tpl.absolute_value` | 16 (5/5/1/5) | 24 | 2s-t1-ch01-2 Q3a: \|2x − 3\| = 5 ⇔ 2x − 3 = 5 ou 2x − 3 = −5 |
| 4 | **Build a table**: signs of a product or a quotient (‖ at a forbidden value), a variation table without f′, a table of values | `comp.TableBuilder` | 7 (2/4/1/0) | 10 | 2s-t1-ch02-1 Q3b: the table of (2x² − 5x − 3)/(x − 1) |
| 5 | **Draw an interval** on a graduated line | `comp.IntervalBuilder` | 2 (2/0/0/0) | 2 | 1s-num2-1 Q6a: [1 ; 7/4] on a graduated line |
| 6 | **Affine and linear functions**: from two images or two points, f(x) − f(x′) = a(x − x′), a family h_m | `tpl.affine_function` | 5 (5/0/0/0) | 15 | 1s-aff-1 Q1a: a = (f(4) − f(−2))/(4 − (−2)) = −3/2, b = 4 |
| 7 | **Sens de variation without f′** (2ème): the sign of f(a) − f(b), composition with √ or a square, a table by symmetry or by pieces | `tpl.variation_no_derivative` | 6 (0/6/0/0) | 9 | 2s-gen-2 Q2b: S decreasing on [0 ; 3], increasing on [3 ; 6] |
| 8 | **Reference curves**: vertex and axis of a parabola, centre and asymptotes of a hyperbola, a curve as the image of another (translation, symmetry) | `tpl.ref_curves` | 3 (0/3/0/0) | 8 | 2s-fref-3 Q1c: centre (1 ; 2), asymptotes x = 1 and y = 2 |
| 9 | **«Poser la division»** of two whole numbers, the repeating block | `num.long_division` | 2 (2/0/0/0) | 3 | 1s-num1-1 Q4a: 9 ÷ 14, the remainder 6 comes back |
| — | Change of variable in capital letters (X = x², X = √x, X = \|x\|, a length L) | `line.capital_letters` (new id, was `new:` in the maps) | 3 (0/3/0/0) + 1s-sys-3 | 5 + 3 | 2s-t1-ch02-1 Q4b: X = √x, X = −1/2 refused, x = 9 |

Kinds 1, 2 and 6 make up most of 1ère's algebra. Kinds 2, 3, 7 and 8 make up most of 2ème. In 3ème and the Bac, B2 is mostly systems (identification of a, b, c) and the trinôme inside analysis exercises.

---

## (b) How the app checks each piece

**The idea.** Each piece is an engine function that knows the exact answer (fractions and pack A's exact values, never a float shown as a fact), plus a template that checks every argument when the exercise loads. A content mistake throws (EngineError) and the exercise does not load. The student's lines are read by the readers we have; only the two components are new screens, and their answer arrives as one line, judged by the board (as pack C's placement and pack D's area).

Sizes: S = 1, M = 2.5, L = 5.

### 1. `line.system` (M): systems of equations

- **He does:** one equation per line, in the paper's letters (x, y, z; a, b, c; X, Y with the capital piece): «y = 3x − 7», «5x + 2(3x − 7) = 8», «11x = 22», «x = 2», «y = −1», then the couple «S = {(2 ; −1)}». For elimination, the line is the combined equation («−19y = 57»), and the combination itself is a pick card («L2 − (3/2)L1»). For Cramer, D, Dx, Dy are named value lines («D = 3 × 2 − (−1) × 5 = 11»). «Mettre en équation» (1s-sys-2 Q1): he writes each equation of the problem; for 3 unknowns, Gauss is a list of combined equations.
- **The engine checks** (new `src/engine/linearSystem.ts`, exact fractions): each line is a **consequence of the system** (its coefficient row is a combination of the system's rows, an exact span test), so a correct substitution or elimination passes in any order and a wrong one is caught at the line where it happens; the couple or triple is the solution; «pas de solution» / «une infinité» are picks whose truth is the rank; an infinite set «S = {(x ; −x/2 + 2), x ∈ ℝ}» is checked by sampling x. With a parameter m: the coefficients are expressions in m; D(m) is a letter line in m (pack B1), and each case (m ≠ ±1, m = 1, m = −1) is checked at that value.
- **Slips it names:** a term moved without its sign («3x − y = 7 ⇒ y = 3x + 7»); an equation multiplied but not its right side; a subtraction of two equations with the sign lost on one term; the couple swapped (y ; x); stopping at x with no y; D = ab′ + a′b; Dx with the wrong column replaced; in Gauss, the pivot not applied to the right side.
- **Rows it flips: 34.** 1s-sys-1 1, 2, 3a, 3b, 4a, 4b, 5b; 1s-sys-2 1, 4a, 4b, 6a; 1s-sys-3 1, 2.i, 2.ii, 2.iii, 3a, 3b; 2s-gan-2 1a; 3s-aa-gen-2 1b; 3s-aa-lim-2 2; 3sab-stsi-f-3 1b; 3s-discret-sys-3 1, 2, 3; 3s-discret-sys-4 1, 3; 3s-discret-sys-5 1a, 1b, 1c, 2a, 2c; 4sab-bac-si-ln I2a; 4s-ea-matrices-2 3a; 4s-ea-bac-si-2025p-3 4a. The other 28 rows also need geometry (G), space (I), complex numbers (J) or matrices (N).

### 2. `line.capital_letters` (S, new): X, Y, L as unknowns

- **He does:** «X = x²», «2X² − 5X − 3 = 0», «X = 3 ou X = −1/2», then back to x. The step declares its capitals (`letters: ["X"]`); the pad shows X in place of x.
- **The engine checks:** the X lines as lines in one letter (pack B1 `letter_lines`, `fn_equiv`); the condition X ≥ 0 and the refused value as picks whose truth is computed; the final x set by `sameTruthSet`.
- **Why it is needed:** capitals are kept today for named things (I, J, K, L integrals, F, G functions, counting keys A, C). A step may use a capital only when it does not clash with those; the loader refuses a clash.
- **Slips:** X = −1/2 kept for X = √x; x² = −1/2 «solved»; forgetting x = −√3 after x² = 3.
- **Rows it flips** (with `tpl.polynomial`): 2s-t1-ch02-1 4a, 4b, 4c, 5b; 2s-t1-ch02-2 A1b; 2s-trig-3 4a (that exercise also needs pack F); and the systems in X, Y of 1s-sys-3 2.i to 2.iii.

### 3. `tpl.polynomial` (M): polynomials and the trinôme

- **He does:** expand or factor as lines (today's `fn_rewrite` with `given: false`, the goal being the factored or expanded form); Δ as a value line, then √Δ, x₁ and x₂, then S = {…}; «1 est une racine évidente» as P(1) = 0; the quotient by (x − a) written as «P(x) = (x − 2)(x² + 3x − 2)», found by identification (a, b, c lines and a small system) or on paper; the sign of a trinôme through the table (TableBuilder); S and P of the roots, the other root c/a, two numbers of given sum and product; a discussion on m (Δ(m) as a line in m, then its sign).
- **The engine checks** (new `src/engine/polynomial.ts`): the exact coefficients of an expression in x (read by evaluation at rational points, then confirmed at others), the degree, Δ, the roots (fractions, or (−b ± √Δ)/2a with √Δ simplified by pack A), the factored form, the quotient and remainder of a division by (x − a) or by a trinôme, identification as a linear system (piece 1), S = −b/a and P = c/a.
- **Slips:** Δ = b² + 4ac; (−b ± Δ)/2a with no root; a forgotten in a(x − x₁)(x − x₂); (a − b)² = a² − b²; (a + b)² = a² + b²; a³ − b³ = (a − b)(a² + b²); the sign of a trinôme taken as the sign of a between the roots; a double root counted twice; a quotient of the wrong degree.
- **Rows it flips: 53.** 1s-alg-1 1a, 1b, 2c, 3, 5; 1s-alg-2 1, 2, 3a, 3b; 1s-alg-3 1b, 2a; 1s-eq-1 2a, 2b, 2c, 4a, 4b.i; 1s-eq-3 2a; 2s-t1-ch02-1 2a, 3a, 3b, 4a, 4b, 4c, 5a, 5b, 5c; 2s-t1-ch02-2 B3a, B3b, B4b; 2s-t1-ch02-3 1a, 1b, 1c, 2, 3a, 3b, 4; 2s-t1-ch03-1 2a, 2b, 4a; 2s-t1-ch03-2 1b, 2a, 2b; 2s-t1-ch03-3 2; 2s-suge-1 2a.ii; 2s-gen-3 3a; 2s-fref-1 A2b.i; 2s-fref-2 4c; 2s-trig-3 4a; 3s-gp-tr-2 2c; 3s-gp-tr-5 3b; 4s-aa-etu-1 2a; 4s-aa-pri-2 1b; 4s-aa-ed-2 A1. The other 12 rows also need G, I, J, F or K.

### 4. `comp.TableBuilder` (M): sign, variation and values tables. Mockup first

- **He does** (recommended mockup A, «Ligne par ligne»): the row of x first, typed in order (or printed when the paper gives it); then one row per factor, tapping + / − in each interval and 0 / ‖ under each value; then the last row by the rule of signs. Each row is checked before the next one opens. A variation table has an arrow row (tap ↗ / ↘) and value cells (typed). A values table has typed cells only. Then the next step is the solution set, typed (pack B1).
- **The engine checks** (new `src/engine/signTable.ts`): from the content's factors (each an expression in x, with its power and whether it is in the denominator), the sorted exact values of x (roots and forbidden values), the sign of each factor on each interval (evaluated exactly at a rational point inside), the product row, 0 and ‖; for a variation table, the monotony on each interval (sampled, as `fn_variation` does) and the exact values; for a values table, each value. His table arrives as one encoded line and is judged row by row (as pack C's placements).
- **Slips:** a forbidden value forgotten in the row of x; 0 under a forbidden value instead of ‖; a 0 in the row of the wrong factor; the sign of ax + b reversed when a < 0; the rule of signs on the last row; values out of order (−1/2 and −1/3); later, a closed bracket at a ‖ in the solution set.
- **Two more modes, same screen** (from the devoirs, section (h)): a given table, read-only, with questions on it; and a cases table whose cells hold expressions, for absolute value by cases.
- **Built from** `VariationTableBuilder.tsx` and `variation.ts` (tap-to-cycle cells and the diagnosis), the value pad and value lines of the board. It emits an event for each cell and each row check, and has a read-only replay mode.
- **Rows it flips: 9** (1s-eq-1 4c; 1s-eq-3 2b, 3b.i; 2s-t1-ch02-1 3a, 3b; 2s-t1-ch03-1 3, 5c; 2s-t1-ch03-2 3; 2s-t1-ch03-3 4), plus the tables of `tpl.variation_no_derivative` below. 3s-gp-tr-4 4a waits on pack F. Later it can replace the «table» pick card of `fn_variation` in Bac exercises (question 5).

### 5. `comp.IntervalBuilder` (M): an interval on a graduated line. Mockup first

- **He does** (recommended mockup A, «Poser les bornes»): taps a tick to put an end, taps it again for «fermé / ouvert» (a third tap removes it), «← −∞», «+∞ →», «+ morceau» for a union, ◀ ▶ to move the chosen end one tick.
- **The engine checks:** the drawing is turned into a set and read by `src/engine/intervals.ts` (pack B1), then compared with the engine's set by `sameTruthSet`. No new engine.
- **Slips:** a bracket turned the wrong way; an end on the wrong tick (7/4 drawn at 1,7); a closed bracket at ∞; a piece missing in a union.
- **Rows it flips: 2** (1s-num2-1 6a.ii, 1s-num2-2 4a.ii). Both exercises also need order reason cards («la racine carrée conserve l'ordre»), which are G0's part 1 of `proof.reasons_lower`. **G0 started on 2026-12-11** (session pack-g0) and builds the graduated line of `comp.PointPlacer`; IntervalBuilder is that line plus brackets and shaded pieces. So: built after G0 has landed, it reuses the line, and with G0 and B2.3 it makes **1s-num2-1 and 1s-num2-2 playable** (1ère +2).

### 6. `tpl.absolute_value` (S)

- **He does:** «|√3 − 2| = 2 − √3» after a sign claim («√3 < 2», pack B1 `num_claim`); «|2x − 3| = 5 ⇔ 2x − 3 = 5 ou 2x − 3 = −5»; «|x + 1| ≤ 2 ⇔ −2 ≤ x + 1 ≤ 2»; «|a| = |b| ⇔ a = b ou a = −b»; by cases (|x − 1| + |x − 3| = 4): on each interval a line without bars, then he keeps only the solutions that lie in their case.
- **The engine checks:** the parser already reads `abs`; the ⇔ chains are `fn_equiv` with `set: true` (pack B1); the new template adds the cases (one sub-step per interval, each with its own `on`), the distance reading |x − a| = d(x ; a), and the sign claims.
- **Slips:** |a − b| = a − b without the sign; |x + 1| > 2 ⇔ x + 1 > 2 only; |−x| = x; a solution kept outside its case; the «ou» turned into «et».
- **Rows it flips: 18.** 1s-num2-1 4, 6c; 1s-num2-2 3; 1s-eq-1 2c; 1s-eq-3 1b; 2s-t1-ch01-1 3b, 4a, 4b; 2s-t1-ch01-2 3a, 3c, 3d; 2s-t1-ch01-3 2a, 2b; 2s-gen-3 3a, 3c; 3sab-etu-2 1a; 4sab-int-1 1c; 4sab-bac-se-sui 3a. The other 6 rows also need G or I.

### 7. `tpl.affine_function` (S)

- **He does:** a = (f(x₂) − f(x₁))/(x₂ − x₁) as a value line, then b, then «f(x) = −3x/2 + 4»; a linear function from one image; f(103) − f(100) = 3a without f(100); a family h_m: «linéaire ⇔ 3m − 1 = 0», the fixed point («h_m(−3) = 5 pour tout m», a line in m).
- **The engine checks:** a and b exactly from the two data; the function line against the content's function (`letter_lines` in x and m for the family); the claims «parallèle», «constante», «passe par un point fixe» as picks whose truth is computed.
- **Slips:** the slope upside down (Δx/Δy); the two points mixed ((x₁ ; y₂)); b computed from the wrong point with a sign error; «linéaire» confused with «constante».
- **Rows it flips: 15.** 1s-lin-1 1a, 3a, 5b; 1s-lin-3 1a, 5a; 1s-aff-1 1a, 1d, 2, 5a; 1s-aff-2 1a; 1s-aff-3 3b, 4a, 4b, 4c, 4d.

### 8. `tpl.variation_no_derivative` (M)

- **He does** (2ème, no f′): f(a) − f(b) factored, as a line in a and b (pack B1 letters); its sign when a ≤ b in an interval, as a claim; the conclusion «S est décroissante sur [0 ; 3]» (a pick); then the table (TableBuilder, variation kind). Also: √ is increasing so √(a + 4) ≤ √(b + 4); the table of g by symmetry; the table of |f| in pieces.
- **The engine checks:** the factored form of f(a) − f(b) (sampled in a and b); the sign claim **in two letters under a constraint** (a ≤ b, both in I), sampled on that region: this is pack B1's open item `line.letters_constraint`, done here for this case; the monotony and the table.
- **Slips:** (a − b) taken positive when a ≤ b; the conclusion reversed (f(a) − f(b) ≤ 0 with a ≤ b read as decreasing); a table whose arrows disagree with the sign shown.
- **Rows it flips: 9.** 2s-gen-1 4c; 2s-gen-2 2b; 2s-gen-3 1b, 2c, 3b; 2s-fref-1 A2a, B1a.ii; 2s-fref-2 1c; 2s-fref-3 2b.

### 9. `tpl.ref_curves` (S)

- **He does:** from the canonical form (already a `fn_rewrite`), the vertex S(2 ; 2) and the axis x = 2 as value lines; for y = 10/(x − 10) + 10, the centre and the asymptotes «x = 10», «y = 10»; a translation as lines «x′ = x − 4», «y′ = y»; the equation of the image curve.
- **The engine checks:** α and β from the expression; the centre and asymptotes; the image equation by mapping sample points of the first curve and testing them in his equation.
- **Slips:** the vertex (−α ; β); the asymptote x = −α; a translation by the opposite vector; the symmetric by (x ; −y) confused with (−x ; y).
- **Rows it flips: 8.** 2s-fref-1 A1a, A1b, A1c, A2c, B1b.i; 2s-fref-2 1b, 3a; 2s-fref-3 1c.

### 10. `num.long_division` (S): moved to pack K

Its 3 rows (1s-num1-1 4a, 4b; 1s-num1-2 3b.i) also need `engine.arith`, and both exercises have many arithmetic rows (PGCD, decomposition). Built in B2, it would make nothing playable. It belongs with pack K's division boards (question 6).

**Never checked anywhere:** the paper's brace «{» of a system and the words «par substitution» (a pick card says which method), a Horner grid or a posed division of polynomials on paper (he writes the quotient; question 7), the drawing of a curve by hand (pack C's `curve_draw` places its key points), and open questions («Interpréter graphiquement», a sentence card).

---

## (c) The slices, in build order

Inside each slice the order is: the engine first, then the lines, then the templates, then the component.

### B2.1 «Systèmes»: size 3.5, no new screen

1. `src/engine/linearSystem.ts` and its tests (exact Gauss, rank, the span test, determinants, a parameter).
2. `line.system` (M): the reader of an equation in several letters, the couple and triple in set notation («{(2 ; −1)}»), the system templates.
3. `line.capital_letters` (S): X, Y, L on a step that declares them.

**Pilot: 1s-sys-1** (substitution, elimination, no solution, infinitely many, the system of a reading): all 7 of its missing rows need only this slice.

New playable (7): 1ère 1s-sys-1, 1s-sys-3; 3ème 3s-aa-gen-2, 3s-aa-lim-2, 3s-discret-sys-3, 3sab-stsi-f-3; Bac 4sab-bac-si-ln. (3s-aa-gen-2 and 3s-aa-lim-2 keep one `extend` row each, as today.)

### B2.2 «Polynômes et tableaux de signes»: size 5, the table screen

1. `src/engine/polynomial.ts` and `src/engine/signTable.ts`.
2. `tpl.polynomial` (M).
3. `comp.TableBuilder` (M): **mockup first**, after your choice.

**Pilot: 2s-t1-ch02-1** (the trinôme), as MISSING_PIECES.md says: canonical form, Δ, factorisation, the sign table with a forbidden value, X = x² and X = √x, sum and product. It needs this slice and the capitals of B2.1.

New playable (11): 1ère 1s-alg-1, 1s-alg-2, 1s-alg-3; 2ème 2s-t1-ch02-1, 2s-t1-ch02-2, 2s-t1-ch02-3, 2s-t1-ch03-1, 2s-t1-ch03-2; Bac 4s-aa-ed-2, 4s-aa-etu-1, 4s-aa-pri-2. (4s-aa-ed-2 keeps its `extend` row.)

### B2.3 «Valeur absolue»: size 1

1. `tpl.absolute_value` (S).

**Pilot: 1s-eq-3** (|2x − 5| ≤ 3 and |x + 1| > 2, a factored square, a quotient's sign table): it uses B2.2 too.

New playable (5): 1ère 1s-eq-1, 1s-eq-3; 2ème 2s-t1-ch01-2; Bac 4sab-bac-se-sui, 4sab-int-1. (2s-t1-ch01-2 keeps its `extend` row.)

### B2.4 «Fonctions de 2ème»: size 4.5

1. `tpl.affine_function` (S).
2. `tpl.variation_no_derivative` (M), with the claim in two letters under a constraint, and the variation kind of TableBuilder.
3. `tpl.ref_curves` (S).

**Pilot: 2s-fref-1** (a parabola and √(x + 4)): vertex and axis, the homothety and translation of P₀, the variations, the translation of Γ₀. Then 1s-aff-1 for the affine part.

New playable (8): 1ère 1s-aff-1, 1s-aff-2, 1s-lin-1, 1s-lin-3; 2ème 2s-fref-1, 2s-fref-2, 2s-fref-3, 2s-gen-3.

### B2.5 «La droite graduée»: size 2.5, the interval screen

1. `comp.IntervalBuilder` (M): **mockup first**, after your choice. It is built on G0's graduated line (pack-g0, started 2026-12-11), so it may come out smaller than M.

**Pilot: 1s-num2-1** (powers, radicals, order, |x − 2|, Q6a the interval on a line). New playable: none from B2 alone; **with G0 landed: 1ère 1s-num2-1, 1s-num2-2** (their order cards are G0's).

### What the slices give, and what B2 changes for the classes

| Slice | Size | Size so far | 1ère | 2ème | 3ème | Bac | New | Pilot | New screen |
|---|---|---|---|---|---|---|---|---|---|
| B2.1 systèmes | 3.5 | 3.5 | 2 | 0 | 4 | 1 | 7 | 1s-sys-1 | — |
| B2.2 polynômes + tableaux | 5 | 8.5 | 3 | 5 | 0 | 3 | 11 | **2s-t1-ch02-1** | TableBuilder |
| B2.3 valeur absolue | 1 | 9.5 | 2 | 1 | 0 | 2 | 5 | 1s-eq-3 | — |
| B2.4 fonctions de 2ème | 4.5 | 14 | 4 | 4 | 0 | 0 | 8 | 2s-fref-1 | — |
| B2.5 droite graduée | 2.5 | 16.5 | 0 (2 with G0) | 0 | 0 | 0 | 0 (2 with G0) | 1s-num2-1 | IntervalBuilder |
| **Pack B2** | **16.5** | | **11** | **10** | **4** | **6** | **31** | | |

Chapter slots with at least 1 and at least 3 playable exercises (the 37 app exercises included):

| | Before B2 | After B2 | After B2, F and G |
|---|---|---|---|
| 1ère (16 slots) | 2 and 0 | 5 and 3 | 11 and 9 |
| 2ème (19 slots) | 2 and 0 | 7 and 2 | 11 and 9 |
| 3ème (77 slots) | 41 and 35 | 42 and 37 | 51 and 50 |
| Bac (66 slots) | 43 and 32 | 43 and 39 | 43 and 40 |

**Still blocked after B2:** 42 of the 73 exercises that use a B2 piece also need another pack: G plane geometry 29, I space 10, F trigonometry 5, K arithmetic 5 (with long division moved there), N matrices 5, J complex 2, H transformations 1 (an exercise can need several). The ones G alone frees: 1s-aff-3, 1s-num2-1, 1s-num2-2, 1s-repere-1, 2s-gan-1, 2s-gan-2, 2s-gan-3, 2s-gen-1, 2s-gen-2, 2s-suge-1, 2s-t1-ch01-1, 2s-t1-ch01-3, 2s-t1-ch05-3, 3sab-etu-2.

**Why this order.** B2.1 needs no screen, so it can start while you choose the mockups, and it fills 1ère's «Systèmes» and several 3ème exercises. B2.2 is the heart of 2ème (the trinôme and polynomials) and holds the pilot. B2.3 and B2.4 are small once B2.2 exists. B2.5 comes last because it sits on G0's graduated line, which another session is building now.

---

## (d) «J'écris seul» on an algebra question

The solo sheet stays as D87, D100 and D115 made it.

- **A system:** the two equations are pinned at the top of the copy; he writes his lines in any order; «Vérifier ma preuve» marks the first line that is not a consequence of the system. The method (substitution or elimination) is a sentence card.
- **A table:** the same TableBuilder sits on the copy, filled freely (all rows open at once, as mockup B); «Vérifier ma preuve» marks the first wrong row only, so the check gives nothing away.
- **An interval on a line:** the IntervalBuilder opens in a sheet; he comes back to the copy with his drawing as a picture.
- **A solution set:** typed, as today (pack B1).

---

## (e) Questions for you

**Answered 2026-12-11 (owner «yes start with defaults»): every default is kept, so mockup A for both screens.** Each one has a default. «OK» keeps them all. Section (h) says what the Tunisian devoirs showed for questions 3, 6, 7 and 10.

1. **The table screen.** Which mockup: A «Ligne par ligne», B «Toute la grille» or C «Les signes sur la droite»? *Default: A.* It is the paper's table, it finds a mistake in the row where it happens, and nothing is computed while a finger moves.
2. **The interval screen.** Which mockup: A «Poser les bornes», B «Garder les morceaux» or C «Écrire, puis voir»? *Default: A.* It is what «représenter sur une droite graduée» asks, and placing 7/4 between 1 and 2 is part of the skill.
3. **When to build the interval screen.** G0 (started today) builds the graduated line; IntervalBuilder adds the brackets and the pieces on top of it. Build it as the last slice of B2, after G0 has landed? *Default: yes. With G0 it makes 1s-num2-1 and 1s-num2-2 playable (1ère +2).*
4. **The row of x in a sign table.** He types the values himself when finding them is the point of the question (inequations in 1ère and 2ème); the row is printed when the paper gives it («sur [0 ; 3] et sur [3 ; 6]»). *Default: yes.*
5. **Bac variation tables.** Once TableBuilder exists, new Bac exercises use it in place of the «table» pick card of `fn_variation`. The exercises already built keep their pick card until you have played one with the new table. *Default: yes.*
6. **Long division.** Move `num.long_division` to pack K (arithmetic), because its two exercises also need the arithmetic engine. *Default: yes.*
7. **Dividing polynomials.** He writes the quotient as a line («P(x) = (x − 2)(x² + 3x − 2)») and may find it by identification on the board; the paper's Horner grid or posed division stays on paper. *Default: yes. A Horner grid (a values table in TableBuilder) comes later only if teachers ask for it.*
8. **Systems on the board.** One equation per line, no brace key; the method is a pick card; the answer is written S = {(2 ; −1)}, with «;» inside the couple as in the books. *Default: yes.*
9. **Capital letters.** Add `line.capital_letters` to B2 (S, about 1 point), so that X = x², X = √x and the systems in X, Y play. *Default: yes.* Without it the pilot loses 4 of its 12 questions.
10. **«,» or «;» between the ends.** The books and handwritten corrections write [1 ; 7/4], typed sites write [1, 7/4]. The board shows «;» (the comma is the decimal comma). Should it also read «,» as a separator when no end has a decimal comma? *Default: yes, read both, show «;».*

All new derja sentences and slip notes are `reviewed: false` until the teacher reads them. The app's subject list gets an «algebra» tag with the first B2 exercise (plumbing, `EXERCISE_SUBJECTS`).

---

## (f) The shared files it would touch

**New files** (nobody else edits them): `src/engine/linearSystem.ts`, `polynomial.ts`, `signTable.ts`; `src/method/systemLine.ts`, `tableLine.ts`, `templatesSystem.ts`, `templatesPolynomial.ts`, `templatesAlgebra.ts` (absolute value, affine functions, variation without f′, reference curves); `src/components/algebra/TableBuilder.tsx`, `IntervalBuilder.tsx`, `tableSchema.ts`, `intervalSchema.ts`; `src/content/methodMutations.algebra.misconceptions.json`; tests `src/method/packB2.test.ts`, `src/components/algebra/*.test.tsx`.

**Shared files, small edits** (the same files packs C, D and E touched):

| File | What changes | Slice |
|---|---|---|
| `src/method/graph.ts` | the pad notation for a system step, `table` and `interval` boards | B2.1, B2.2, B2.5 |
| `src/method/library.ts` | three imports, one misconception file | B2.1, B2.2, B2.4 |
| `src/method/lineLetters.ts` | capitals on a step that declares them | B2.1 |
| `src/lesson/lines/editor.ts` | the X, Y keys, the couple «(x ; y)» | B2.1 |
| `src/engine/intervals.ts` | couples and triples in a set | B2.1 |
| `src/method/exprLine.ts`, `relationLine.ts` | one `system` branch each | B2.1 |
| `src/app/screens/hybrid/StepCard.tsx` | the table and the line replace the pad, as the grid and the area do | B2.2, B2.5 |
| `src/components/registry.ts`, `ComponentHost.tsx`, `catalogMeta.ts`, `contract.ts`, `src/ai/prompt/catalogAi.ts` | the two components | B2.2, B2.5 |
| `src/method/note.ts`, `replies.ts` | the words for a wrong row or a wrong end | B2.2, B2.5 |
| `src/i18n/fr.json`, `ar-TN.json` | `method.systemNode.*`, `method.tableNode.*`, `component.intervalBuilder.*` (derja `reviewed: false`) | all |
| `src/content/schema.ts` | the «algebra» subject | B2.1 |
| `docs/DATA.md` | the new events (a cell set, a row checked, an end placed) | B2.2, B2.5 |

**Timing:** the AreaUnderCurve work (pack D) is editing `graph.ts`, `library.ts`, `StepCard.tsx`, `ComponentHost.tsx`, `registry.ts`, `catalogMeta.ts`, `note.ts`, `replies.ts` and the i18n files right now. B2 starts after that work has landed. B2.1 touches the fewest of these files and no component, so it goes first.

---

## (g) What later packs reuse

- **G plane geometry:** the line of intersection of two lines and the analytic-geometry rows use `line.system` (10 rows: 1s-repere-1, 2s-t1-ch05-3, 2s-gan-1 to 3, 3s-gp-ps-2). The other way round, IntervalBuilder is built on G0's graduated line.
- **I space and N matrices:** 3×3 systems, the span test (coplanar, «famille liée»), Gauss.
- **J complex:** a 2×2 real system for z = x + iy; identification of a and b in (z − 1)(z² + az + b).
- **F trigonometry:** a trinôme in cos x (3s-gp-tr-2, 3s-gp-tr-5) and a sign table on [0 ; 2π[ (3s-gp-tr-4).

---

## (h) Tunisian séries and devoirs read for this plan

Read on 2026-12-11 on devoir.tn and sigmaths (sigmaths online exercises, its uploaded devoirs, and the official programme PDFs). tadris.tn now sends to a video and lesson platform, so nothing was read there. Only question types and notation were noted. Nothing was copied, no PDF was kept, and teacher names are left out.

**Documents (about 40):**
- 1ère: devoir.tn séries on systems (2011-12), on first-degree equations and inequations (2021-22), on produits remarquables, on activités numériques I (2019-20), série n°4 (2020-21), a révision de synthèse (2021-22); sigmaths DC1, DC3, DC4, DS1 (2019-20), DC2 (2017-18), a série (2018-19), and about 25 online exercises (équations, fonctions affines, systèmes, activités numériques II).
- 2ème Sciences: sigmaths DC1, DC2, DS1 (2019), DC2 and DS2 (2018), DC1 (2015), DS2 (2016); devoir.tn séries n°2 and n°3 (2019-20) and a série on polynomial functions; about 25 sigmaths online exercises (second degré, polynômes, fonctions).
- 3ème: devoir.tn 3ème Sc. de l'informatique DC2 and DS2 (2009 to 2018, 20 scanned, 5 with systems); sigmaths 3ème Info DS1 (2016), 3ème Maths DC1/DS1 (2019 to 2021), 3ème Sc. exp. DC1 (2016), the online «généralités» exercises; the official programmes of 1ère–2ème and 3ème–4ème.

**Most frequent question types** (number of documents):
- 1ère: factorise with the identités remarquables (cubes too), then produit nul (8); first-degree inequations answered as an interval (6); absolute value, «écrire sans valeur absolue» then solve (6); systems by substitution, elimination, graphically, with a change of variable (1/(a − 1), z²) and word problems (4, and 6 online); affine functions from two images, a point on the line with a parameter (4); sign tables of products and quotients with up to 4 factors (3); encadrements (3); a distance on a graduated line (1).
- 2ème: Δ, roots, a(x − x₁)(x − x₂) (9); the sign of a trinôme, inequations with quotients (6); degree 3 or 4: «vérifier que 2 est racine», then identification (x − 2)(ax² + bx + c) (5); absolute value, including |A| ≤ |B| by squaring (5); reference curves: vertex and axis from the canonical form, coefficients from three points or from a hyperbola's centre, the curve of g(|x|) (5, and 8 online); sum and product of the roots (4); bicarrées through X = x² (3); irrational equations (3); reading a **given** sign table (2).
- 3ème: in Maths and Sc. exp., sign tables only as a tool inside analysis; f(b) − f(a) factored for the variations (1); identification ax + b + c/(x − 1) (1). Systems only in **3ème Sc. de l'informatique** (Gauss on 3×3 with «matrice complète» 4, Cramer as «méthode des déterminants» 3, substitution 3, «aucune / une infinité / un couple» 2, a parameter 1, X = x², Y = y² 1).

**Notation:** «Résoudre dans IR» and «dans IR × IR» (IR and ℝ both); S = {…} or S_IR = {…}, ∅; French brackets, ∪, IR \ {…} or IR − {1}. The separator is mixed: typed sites use «,» (]−∞, −2/3]), handwritten corrections and many devoirs use «;», sometimes both in one correction. Couples: (36 ; 25) in 1ère, (2, −1) later, lists {(7, 0) ; (2, 5)}; systems named (S), (S₁) with a brace. Sign tables: x from −∞ to +∞, one row per factor, the last row, 0 under a root, a double bar at a forbidden value. Absolute value by cases: one row per |…| with its expression on each interval, then «1er cas : x ∈ ]−∞ ; −1]». Δ, x₁ and x₂ (x′, x″ not seen), «forme canonique», Δ′ sometimes, «racine évidente» in séries. Horner and posed polynomial division were never named.

**What it changes in this plan:**
1. **Systems are mostly 1ère and 3ème Info.** 3ème Maths, Sc. exp. and Technique have no systems chapter; Gauss, Cramer and a discussion by m are 3ème Info (and Économie-gestion). Our own systems exercises already sit there (`3s-discret-sys-*` are 3ème Info slots); in the Maths and Sc. exp. exercises a system only appears inside analysis (identification of a, b, c). The slice B2.1 stays as it is; in 1ère it must also play a change of variable (1/(a − 1)) and word problems, which it does.
2. **TableBuilder gets two more modes** (no new screen, same component): a **given table**, read-only, with questions on it (the sign of a, of Δ, of f(−7), then an inequation); and a **cases table** whose cells hold expressions (|x + 1| written x + 1 or −x − 1 on each interval), for absolute value by cases. Both are cell kinds of mockup A.
3. **Drawing an interval on a line is rare in devoirs.** They want interval notation; the line is used for distances (AM < 2). This supports keeping IntervalBuilder last (question 3), and C's drawing under a typed set stays a later idea.
4. **The separator «,» or «;»** in intervals and couples: question 10.
5. **No Horner and no posed division** of polynomials: the usual chain is P(a) = 0, identification, Δ, the table, the inequation. This supports question 7.
6. **No «poser la division»** of numbers in recent 1ère devoirs (the arithmetic is a = bq + r, Euclide, «est-il décimal ?»). This supports moving `num.long_division` to pack K (question 6).

