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
| `have:engine.space` | (pack I, slices I1 and I3, 2026-12-17; `src/engine/space.ts`, reader `src/engine/spaceRead.ts`, claims `src/engine/spaceClaims.ts`) points in 3-D: the preset solids with the paper's letters (cube, pavé a × b × c, tetrahedron, pyramid on a square base; `names` for other letters), built points (midpoint, k of a segment, centre, a combination of vectors, the foot on a plane or a line, where a line meets a plane, `hidden`), points with coordinates, a repère (A, →AB, →AD, →AE) or (O, i, j, k); vectors, ·, ∧, norms, det of three vectors, lengths, areas, volumes, distance to a plane, plane by three points or a point and a normal, line and plane, two planes, sphere and plane (the circle's centre and radius); claims (aligned, coplanar, ∥ and ⊥ for lines and planes, ∈ ∉ ⊂, midpoint, the same point, equal lengths, secant, non coplanar lines, the nature of a face or a triangle) checked on 6 positions of a free tetrahedron («pas toujours vrai»). | →AG = →AB + →AD + →AE in a cube; n·u = 3; (IJK) ∥ (BDE); d(A, P′) = √3 |
| `have:tpl.space` | (pack I, 2026-12-17; templates `sp_values`, `sp_equations`, `sp_claims` in `src/method/templatesSpace.ts`, judge `src/method/spaceLine.ts`, slips `methodMutations.space.misconceptions.json`) the space line on a solid or in a repère: a vector chain through the solid (Chasles, checked link by link, finished on a combination of the content's base), coordinates «G(1 ; 1 ; 1)» and components «(0 ; 0 ; 1)» (a row: no 3-row column key), x_A, the midpoint, ·, ∧ (key only where the content sets `cross`), norms, √, det, named vectors u, n, n′ (primes read), letters he solves for (`known`: a, b, k, t, λ; `free` for a parameter s or m on the same lines); up to 3 value steps (`given`, `nameless`, `label`, `knownWrong`), up to 2 equation steps (a plane, a sphere centre-radius or expanded, judged as a set of points, «M ∈ P ⟺ …»), a parametric line step judged as a set (any letter), then up to 3 claim steps and «vrai ou faux» claim cards whose truth the engine computes. Named slips `mut.sp_order`, `mut.sp_cross_sign`, `mut.sp_cross_order`, `mut.sp_mid_half`, `mut.sp_no_root`, `mut.sp_plane_d`. After «Vérifier» the pinned SolidViewer draws his vectors head to tail and a point's coordinates as a staircase. **Not covered:** space reason cards for 1ère to 3ème (`need:proof.reasons_lower`, slice I2), the section polygon drawn on the solid, planes and spheres drawn (SolidViewer), keys for ⊂, ∉ and «non», a cone or a cylinder as a preset solid. | pilot `3s-esp-vec-1`; every line of `4s-ea-espace-2` and the claims of `2s-par-1` in `src/method/packI*.test.ts` |
| `have:comp.SolidViewer` | (pack I, 2026-12-17, owner's mockup A «Papier, puis tourner par crans», `src/components/space/`) the solid in the paper's view (cavalière), turned by steps with a finger (24 turns × 3 tilts) and «Comme sur la feuille»; hidden edges dashed with a legend in words; its letters and built points; segments and shaded polygons the content adds; a tap on a point writes its letter on his line; pinned as the board's strip; his vectors and the coordinate staircase after «Vérifier». Events `fold_toggled`, `pick`, `view_turned`, `view_reset`. **Not yet:** planes as patches, spheres and section circles, the section polygon after a right pick. | the cube of 3s-esp-vec-1 |
| `have:tpl.set_cards` | (pack V4, 2026-12-14, `src/method/templatesPs.ts`) a set of points M given by a condition on the figure («vec(AB)*vec(AM)=6», «MI^2=19»), picked among cards (the line (PQ), the perpendicular or the parallel to (QR) through P, the médiatrice of [PQ], a circle by centre and radius or point, the circle of diameter [PQ], a point, the empty set), each card's truth tested by sampling, as pack J3 does for M(z) (`tpl.complex_geometry` set cards). A step may come before the card (the identity in M). **Not covered:** a set minus some points (the card's words say it, the sampling does not see it), an arc, a set in a repère. | Δ₁ = {M : AB·AM = 6} is the height from C; Γ = {M : MI² = 19} is the circle of centre I and radius √19 |
| `have:tpl.transformations` | (pack H, 2026-12-17; engine `src/engine/transformations.ts`, judge `src/method/transformLine.ts`, templates `tr_claims` and `tr_maps` in `src/method/templatesTransform.ts`, slips `methodMutations.transformations.misconceptions.json`) the maps of the plane on a figure of `engine.geo2d`, each stored as z ↦ az + b or az̄ + b in the 6 positions: t(vec(IJ)), h(A; −1/2), r(O; π/2) (R(O, π/2) reads too), s(O; k; θ), S(O), S((AB)) (S_O, S_(AB) read), id, ∘, ^-1, and maps given by two points and their images (`{ from, to, direct }`). Lines: images of points, lines, segments, half-lines, circles (𝒞, 𝒞′, 𝒞(J; AB/2)) and polygons («t(B) = K», «t((AB)) = (JK)», «t⟨[IB]⟩ = [JK]», «r(OAB) = OBC», «K ∈ t(𝒞)»), map equalities («f ∘ f = S(O)», «h = r(D; π/2)»), the nature («f est une rotation», déplacement, antidéplacement, similitude directe / indirecte, symétrie glissante…), oriented angles of the figure («(→AB, →BC) ≡ π/2 [2π]», Chasles, modulo 2π or π), the complex writing «f : z′ = −(i/2)z + i» (compared with the map on the content's drawing), the locus «Γ = 𝒞′ ∖ {A}» (`locus: { name, on, map, minus }`). Each line checked always / never / «pas toujours vrai»; right when it says the step's claim. Up to 3 claim steps, with claim cards whose truth the engine computes and `gl.*` reasons (14 lower transformation cards). Slips found by the judge: the inverse map (`tr_inverse`), a segment for a line (`tr_line_segment`), the angle's sign (`tr_angle_sign`), plus the content's `knownWrong`. Pad: the map chips, ∘ and «;», the circle keys, π and ≡ on an angle step. After «Vérifier» the pinned figure draws his images as arrows (a wrong one dashed). **Not covered:** maps in space, an arc as a set, «la composée de deux réflexions d'axes …» as a picked rule with no line, the construction of an image (use `tpl.geo_place`). | pilot `2s-t1-ch07-3`; t(I) = J; t⟨(AB)⟩ = (JK); f ∘ f = S(O); (→HB, →HA) ≡ −π/2 [2π]; s : z′ = −(i/2)z + i |
| `have:comp.LocusTracer` | (pack H3, 2026-12-17, owner's mockup A «Je bouge, ça trace»; `src/components/geometry/LocusTracer.tsx`, model `locusModel.ts`) he drags M along a circle, a segment or a line of the figure (steps of 6°, 1/24, 1/12 computed once by the engine) and N = f(M) by the exercise's map leaves its trace; a bar shows how much of the path is covered, past `cover` (80 %) the board's cards ask him to name the set; points taken away from the path (`minus`) are never reached and their images are empty rings with a line in words. Events trace_moved, trace_completed, trace_reset, fold_toggled; readonly and replay draw the recorded trace. The set itself is named on `tr_claims` locus cards or lines. **Not covered:** an arc as a path, a condition (not a map) as the rule of N, a complex M(z). | M on 𝒞 privé de A, N = r(M): Γ = 𝒞′ ∖ {A} |
| `have:tpl.conics` | (pack H4, 2026-12-17; engine `src/engine/conics.ts`, template `conic_values` in `src/method/templatesConic.ts`) a conic from its equation A·x² + C·y² + D·x + E·y + F = 0 (no xy): kind, vertex or centre, p, a, b, c, foci, directrices, e, asymptotes, the tangent at a point. The template puts the engine's points on the figure (`elements: { F: 'focus', S: 'vertex', Ω: 'centre' }`) and proves the content's equations (`is: directrix, asymptote, tangent (at), curve`), then the board judges V2's repère lines: «F(1 ; 0)», «x = −1» or «x + 1 = 0» as sets, «x − 2y + 4 = 0», «y_A² = 16 = 4x_A». GeometryCanvas `conic` draws the curve on the grid. **Not covered:** a, b, c, e and p as named numbers («e = c/a = √3/2»), the reduced form as a final form of its own, a conic in a non-orthonormal repère or with an xy term. | y² = 4x: F(1 ; 0), x = −1, tangent at A(4 ; 4): x − 2y + 4 = 0 |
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
| `need:line.vector` | **slice V1 built (2026-12-14): plane vectors, Chasles, k·→u, colinearity on a figure are `have:line.vector`; slice V4 built (2026-12-14): the scalar product, norms, Al-Kashi, the median and the projection on a figure are `have:tpl.ps_values` (with `have:line.vector`); slice V2 built (2026-12-14): coordinates, components, the determinant and the equations of a line and a circle in a repère are `have:tpl.analytic_geometry` (with `have:line.vector`); space is built in pack I (2026-12-17): `have:tpl.space`.** vectors in the plane and in space: AB→ = …, Chasles, coordinates (x ; y ; z), colinearity, determinant, scalar product and norms; vector and mixed products in space | line + keys | M | C25, Worksheet |
| `need:line.angle` | **built in pack F (2026-12-12) for measures of a number or of the exercise's vectors: use `have:line.angle`; pair chips and ≡ / ℤ keys built in F2; oriented angles of a figure built in pack H2 (2026-12-17, `tr_claims` / `tr_maps` angle lines).** Left: an «ou» of two congruences (complex), angle equations modulo π kept in an interval. oriented angles (u→, v→) ≡ θ [2π], Chasles for angles, an angle equation modulo π kept in an interval | line + keys | M | C25 |
| `need:tpl.geo_claims` | figure CLAIMS checked by the engine: parallel, perpendicular, collinear, concyclic, midpoint, médiatrice, centre de gravité, nature of a triangle or quadrilateral, Thalès and Pythagore (and their converses) as reasons; usable as proof-chain claims | template | L | C15 growth, C22 |
| `need:tpl.geo_values` | figure VALUES computed by the engine: a length (Thalès, Pythagore, relations métriques), an angle in degrees (angle sum, inscribed angle, alternes-internes), a ratio; exact √ answers need `need:tpl.numbers` too | template | M | 1ère pilot (B1) |
| `need:tpl.areas` | perimeters and areas of plane figures (triangle, trapezium, disc, circular sector), volumes of usual solids, the effect of a scale k on lengths, areas (k²) and volumes (k³) | template | S | 1ère pilot (B1) |
| `need:comp.PointPlacer` | **built in pack G0 (2026-12-11): use `have:comp.PointPlacer` (with `tpl.curve_draw` `axis` or `term`).** the student places points on a graduated line or in a repère (or reads their coordinates) and the board checks them | component | S | 1ère pilot (B1) |
| `need:proof.reasons_lower` | **part 1 built in pack G0 (2026-12-11): the algebra rules of equations and inequalities are `have:proof.reasons_lower`; the rest of this list (geometry, vectors, transformations, trigonometry, space) is part 2.** reason cards for 1ère to 3ème: alternes-internes and correspondants (and converses), non-oriented bisector, vector Chasles, parallelogram rule, AB→ = CD→ ⟺ AC→ = BD→, images by translation and quart de tour, sin² + cos² = 1, sections planes, volumes, the algebra rules of equations and inequalities | content | M | 1ère pilot (B1) |
| `need:tpl.analytic_geometry` | **slice V2 built (2026-12-14): coordinates, components, midpoint, distance, det, a point from a condition and the equations of a line and a circle are `have:tpl.analytic_geometry`; left: intersection, families Δ_m, fixed point, distance from a point to a line, tangents, loci, positions, parameters.** in a repère: equation of a line or a circle, distance, midpoint, intersection, distance from a point to a line, sets of points MA·MB = k | template | M | 2ème/3ème maps |
| `need:tpl.barycentre` | barycentre of weighted points, regrouping, reduction of Σ αᵢ MAᵢ→, sets of points | template | S | BarycentreBalance |
| `need:tpl.transformations` | **built in pack H (2026-12-17): `have:tpl.transformations` (plane only).** image of a point or a figure, nature and elements (translation, homothety, rotation, quart de tour, reflection, déplacement, similitude), composition, the map from two points and their images | template | M | C17 |
| `need:comp.LocusTracer` | **built in pack H3 (2026-12-17): `have:comp.LocusTracer`; left: an arc as a path or a set.** Earlier: a set of points NAMED among cards is built: `have:tpl.set_cards` (geometric conditions, pack V4) and the set cards of `have:tpl.complex_geometry` (M(z), pack J3); the drag-and-trace component itself is not built.** drag M and see whether it meets a condition; the trace; name the set (line, circle, arc, half-line); geometric or complex conditions | component | M | LocusTracer, C14 |
| `need:tpl.conics` | **built in pack H4 (2026-12-17): `have:tpl.conics`; left: a, b, c, e, p as named numbers.** parabola, ellipse, hyperbola: focus, directrix, eccentricity, reduced equation, tangent, with a ConicPlot picture | template + engine + component | M | C21 |

## 2.7 Space geometry

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:engine.space` | **Built in pack I (2026-12-17): `have:engine.space`; homotheties in space and a cone or a cylinder are left.** points, vectors, planes, parametric lines, spheres; intersections, distances, positions, volumes; homotheties in space; a hidden exact frame for 2ème synthetic figures | engine | L | C18, `space.ts` |
| `need:tpl.space` | **Built in pack I (2026-12-17): `have:tpl.space`; the space reasons of 1ère to 3ème are `need:proof.reasons_lower`.** plane equations, parametric lines, sphere and plane, relative positions, distance, volume, orthogonality and parallelism proofs | template | M | C18, 2ème/3ème maps |
| `need:comp.SolidViewer` | **First version built in pack I (2026-12-17): `have:comp.SolidViewer`; planes, spheres, sections and a parameter slider are left.** a solid or free points in a 3-D frame from a few preset views: planes as sections, lines, normals, projections, a parameter slider | component | L | SolidViewer (14 exercises) |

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

===== FILE: docs/content/PACK_I_PLAN.md =====
# Pack I, space geometry: plan for the owner (D128)

Written 2026-12-17 by the pack-I side session of the coordinator. The mockup of the new screen is `docs/content/mockups/solid-viewer-mockups.html`. The owner approved the plan and version A on 2026-12-17; the build notes are at the end.

Sources:
- the maps `docs/content/b1/*.json`, read live on 2026-12-17 (every row that lists `engine.space`, `tpl.space` or `comp.SolidViewer`);
- `src/content/curriculumMap.json` (the slots) and `docs/exercises/index/*.json` (which exercise fills which slot);
- the exercise files `docs/exercises/1s/CH08_SECTIONS_PLANES.md`, `2sc/T2_CH07` to `T2_CH09`, `3se/T2_CH05` to `T2_CH07`, `3s/3s-espace/`, `4s/4s-espace-arithmetique/ESPACE.md` and `BAC_ESPACE_ARITHMETIQUE.md`, and their `check_*.py` scripts;
- the code of packs G1 and V (`src/engine/geo2d.ts`, `geoClaims.ts`, `vectors.ts`, `repere.ts`, `scalarProduct.ts`, `src/components/geometry/GeometryCanvas.tsx`).

The script is in the session scratchpad (`space.py`). A piece counts as built when `B1_CAPABILITIES.md` lists it as `have:`.

## In short

- **33 exercises** have a question that needs a space piece, in 316 questions: 1ère 2, 2ème 9, 3ème 14, Bac 8.
- **19 chapter slots are empty today and only pack I can fill them**: 1ère sections planes; 2ème droites et plans, parallélisme, orthogonalité; 3ème M, SE and ST vecteurs, produit scalaire (and vectoriel), droites et plans (and sphère); Bac M, SE and ST géométrie dans l'espace (5 slots). Every one of them has 2 or more space exercises in the bank, so **pack I can take all 19 slots from 0 to 2: 38 places**, the most of any pack left.
- **Pack I makes about 29 exercises fully playable** (1ère 2, 2ème 9, 3ème 11, Bac 7). Four keep one or two questions «Bientôt»; they are listed in (f).
- **Size: about 13.5 points** in three slices. The map's 12.5 (engine L, template M, viewer L) did not count the space reason cards and the 3-D side of the vector line; they are added here.
- **The new screen, SolidViewer, uses no 3-D library.** It draws the solid with react-native-svg, like GeometryCanvas, from a few precomputed views. Section (d) says what it costs.

## (a) What the student writes and chooses

Counts are questions (rows of the maps) and exercises.

| What he does | Questions | Exercises | Example |
|---|---|---|---|
| **Vector lines on a solid, coordinates, components**: Chasles through a cube, the coordinates of a vertex in (A, →AB, →AD, →AE), a midpoint, alignment, a base, coplanarity | 43 | 16 | 3s-esp-vec-1 1a: →AG = →AB + →BC + →CG = →AB + →AD + →AE |
| **Scalar product and produit vectoriel**: u·v, u ∧ v, orthogonality, an angle by cos⁻¹, a normal vector | 28 | 10 | 4s-ea-espace-1 1b: →AB ∧ →AC = (2 ; 3 ; 6) ≠ →0, so A, B, C are not aligned |
| **Lengths, distances, areas, volumes**: AG in a pavé, the area ½‖u ∧ v‖, the volume of a tetrahedron, d(M, P), the projected point | 69 | 22 | 4s-ea-espace-1 2c: V = ⅓ × 7/2 × 7 = 49/6 |
| **Equations**: a plane «x + 2y − 2z + 3 = 0», a parametric line «x = 1 + 2t, y = …, z = …», a point on a line or in a plane, a family P_m | 40 | 17 | 4s-ea-bac-se-2025p-2 1b: (ABC): x + 2y − 2z + 3 = 0 |
| **Relative positions and intersections**: a line and a plane, two lines, two planes; the point or the line where they meet | 35 | 16 | 3s-esp-dp-1 3: the line meets P at K(2 ; 1 ; 1) |
| **Spheres**: the centre and the radius, a tangent plane, the circle cut by a plane, two spheres | 36 | 8 | 4s-ea-bac-se-2025p-2 5: r = √((3t + 3)² − (3t − 3)²) = 6√t |
| **Proofs without a repère** (1ère, 2ème): two planes parallel, a line orthogonal to a plane, coplanar points, the nature of a face, with a reason | 51 | 14 | 2s-par-1 1b: (IJ) ∥ (BD) and (IK) ∥ (BE), so (IJK) ∥ (BDE) |
| **Sections of a solid** (1ère, 2ème): the polygon a plane cuts, its nature and its area | 10 | 3 | 1s-sect-1 2a: the section by (JKL) is a 9 × 8 rectangle, area 72 |

The other 4 questions belong to other packs: a homothety of space (pack H), and three algebra lines inside a sphere question (covered by the parameter letters, see (b)).

## (b) How the engine checks it

**The idea is pack G1's, in three dimensions: a hidden frame behind every solid.**

Each exercise describes its solid as a short list of points, in its method block:
- either a preset solid with its numbers: `cube` (edge a), `pave` (a × b × c), `tetraedre` (four points, or regular), `pyramide` (a base and an apex), `prisme`, `cone`, `boule`. The letters are the paper's (ABCDEFGH for a cube: ABCD at the bottom, E above A);
- or points with coordinates «A(1 ; 1 ; 1)» in a repère;
- then the points built from them, as in G1: a midpoint, the centre of a face, the point at k of a segment, the image by a vector, the foot on a line or a plane, where a line meets a plane, the centre of a sphere.

The engine computes every point. The `check_*.py` scripts already do this for our exercises, and they are the blueprint of each figure.

**Free solids.** «ABCD est un tétraèdre» (2ème, 3ème vecteurs) is drawn like the paper, but checked in 6 random positions, as G1 does for a free triangle. A claim true only on the drawing shows «pas toujours vrai». A cube or a figure in a repère has one position.

**When the exercise loads**, the engine computes every target and checks every claim card, every position card and every reason's conditions. If the content is wrong, the exercise does not load. A value written in the content is never trusted.

| What he does | How it is checked | What stays a card |
|---|---|---|
| A vector line «→AG = →AB + →BC + →CG» | Each vector is computed on the solid; each link must hold in every position (V1's judge, with 3 components). A Chasles slip is named | — |
| Coordinates and components «G(1 ; 1 ; 1)», «→KJ(0 ; 0 ; 1)», the column with 3 rows | The numbers of the model, in the exercise's repère (also a non-orthonormal one such as (A, →AB, →AC, →AD): coordinates and alignment are read in that base) | — |
| u·v, u ∧ v, ‖u‖, an angle | Computed from the components. Named slips: the middle component of u ∧ v without its minus, the order of u ∧ v reversed, the root forgotten in a norm | — |
| A distance, an area, a volume | The engine's number, exact (√, fractions, π). Volume formulas (⅓ B h, a b c, ⁴⁄₃ π r³, ⅓ π r² h) are cards he picks, then the value line | Which formula: a card |
| A plane «x + 2y − 2z + 3 = 0» | Judged as a set of points, never as a string: right when his four numbers are proportional to the target's. A plane through A, B, C also checks that A, B, C are in it, so a slip names the point that fails | — |
| A parametric line | Judged as a set: his direction is proportional to the target's and his point (t = 0) is on the line. Any letter t, k, α, λ | — |
| A sphere | The same centre and radius, expanded or not | — |
| A point where things meet: «On note K(x ; y ; z)» | As in V2: his equations in x, y, z must hold at the true point; the last line gives K | — |
| A relative position (sécantes, parallèles, strictement parallèles, incluse, non coplanaires, sécants suivant une droite) | Position cards: their truth is computed. The line before it (a scalar product = 0, a determinant ≠ 0, a vector not proportional) is a value line | The position word: a card |
| A claim without a repère «(IJK) ∥ (BDE)», «(AE) ⊥ (ABC)», «A, C, G, E coplanaires» | G1's claim reader, with planes: (d) ∥ (P), (P) ∥ (Q), (d) ⊥ (P), (d) ⊂ (P), M ∈ (P), coplanaires, (P) ∩ (Q) = (d). Checked on the model in every position | The reason: a space reason card (about 25 new cards, `reviewed: false`), its conditions checked on the model at load |
| A section | He picks the polygon among 2 or 3 drawn on the solid (the engine computes which one the plane cuts), then its nature (claim) and its area (value lines) | The polygon: a pick |
| A parameter m or t (S_m, P_m, the sphere S_t) | Lines in m are checked at several values of m, as `tpl.complex_geometry` does with θ. An equation in m («|m − 3| = 9», «3 − 3α = 0») is solved by the engine; his set must be its set | — |

**Never checked:** the paper drawing of the solid (it stays on paper), the words of a written justification (sentence cards on «Ma copie», D100), open questions.

## (c) The pieces and their size

Sizes as in `MISSING_PIECES.md`: S = 1, M = 2.5, L = 5. Inside each slice: the engine, then the lines, then the templates, then the screen.

### I1 «Vecteurs et repère de l'espace»: 5.5

1. **`engine.space`, core (2.5):** `src/engine/space.ts`. Points in 3-D, the preset solids, built points, the 6 positions of a free solid; vectors, ·, ∧, norms, det of three vectors (coplanarity), alignment; coordinates in any base; distance from a point to a line or a plane (by projection); areas and volumes.
2. **The 3-D line reader (1):** `src/method/spaceLine.ts`. V2's reader (`repere.ts`) with z, triples «(1 ; 2 ; 3)», the column with 3 rows, `∧`, and point names of the solid. V1's vector judge reused with 3 components. No change to V1 or V2 files beyond one dispatch line in `exprLine.ts`, as V2 did.
3. **Template `sp_values` (1):** up to 3 value steps (a vector chain, coordinates, components, u·v, u ∧ v, a length, an area, a volume, an angle with cos⁻¹, a normal vector as a value), then up to 3 claim steps (aligned, coplanar, a nature of a face). Named slips `mut.sp_*`.
4. **SolidViewer, first version (1):** the solid or the repère, its letters, hidden edges dashed; the paper view and turning by steps (d); a tap on a vertex writes its letter; after «Vérifier» his vectors drawn head to tail in 3-D, and a point's coordinates as a staircase along the three axes (like V2's «+4 →, +2 ↑»).

Pilot: **3s-esp-vec-1** «Vrai ou faux dans un cube» (9 questions: Chasles in the cube, coplanar or not, the midpoint O, the coordinates in (A, →AB, →AD, →AE), AEJK a parallelogram, M(a ; 1 ; b) on (AO)). It is the pilot `MISSING_PIECES.md` named.

### I3 «Droites, plans et sphères»: 4

1. **`engine.space`, equations (1):** planes (by a point and a normal, by three points), parametric lines, spheres; intersections (line and plane, two planes, a sphere and a plane: the circle's centre and radius, two spheres); tangency; the parameter letters sampled, and an equation in one letter solved.
2. **Template `sp_equations` (1.5):** a plane, a line or a sphere judged as a set of points; «On note K(x ; y ; z)» for an intersection; position cards with their computed truth; d(M, P) by the formula |ax + by + cz + d|/√(a² + b² + c²).
3. **SolidViewer, planes and spheres (1.5):** a plane drawn as a shaded patch with its name, a line through it, a sphere as an outline with its equator, the section circle as an ellipse; after a right line, the point where they meet is drawn.

Pilot: **4s-ea-espace-2** «Droite et plans, sphère et cercle de section» (10 questions; Bac M, SE and ST slots).

### I2 «Sans repère : positions, sections, volumes»: 4

1. **The claim reader in space (1):** G1's reader with planes and the new claim kinds of (b); «pas toujours vrai» on a free tetrahedron.
2. **Space reason cards (1.5):** about 25 cards in 2ème words, each with its conditions: a line parallel to a line of a plane; two secant lines of a plane parallel to another plane; the théorème du toit; two parallel planes cut by a third plane; a line orthogonal to two secant lines of a plane; two lines orthogonal to the same plane; the plan médiateur; the droite des milieux in a face; the volume formulas. French card + derja + French twin, `reviewed: false`.
3. **Template `sp_claims` and sections (1):** claim and position steps with their reasons; the section step (pick the polygon, then its nature and area); volumes and «un solide coupé en deux».
4. **SolidViewer, sections (0.5):** the section polygon shaded on the solid after a right pick.

Pilot: **2s-par-1** «Droites et plans parallèles dans un cube» (11 questions; 2ème parallélisme).

### Order

1. **I1 first:** the others need its engine, reader and screen.
2. **Then I3:** Bac and 3ème droites et plans, 8 slots, the classes people pay for.
3. **Then I2:** 1ère and 2ème, 4 slots. Its reason cards need the teacher's reading more than the others.

If two sessions are free after I1, I2 and I3 can run at the same time: they touch different files.

| Slice | Size | Slots 0 → 2 | Places | Pilot | Exercises it makes playable |
|---|---|---|---|---|---|
| **I1 Vecteurs et repère** | 5.5 | 7 | 14 | 3s-esp-vec-1 | 8 |
| **I3 Droites, plans, sphères** | 4 | 8 | 16 | 4s-ea-espace-2 | 10 |
| **I2 Sans repère** | 4 | 4 | 8 | 2s-par-1 | 11 |
| **Pack I** | **13.5** | **19** | **38** | | **29** |

## (d) SolidViewer, and what it costs

Mockup: `docs/content/mockups/solid-viewer-mockups.html` (open it in a browser; the cubes turn with the mouse).

**What the student sees.** The same pinned strip as G1's figure (your choice A of pack G): the solid drawn as in the textbook, in perspective cavalière, with its letters. Hidden edges are dashed, never shown by colour alone. A tap opens it full size.

**How it turns: version A «Papier, puis tourner par crans»** (recommended).
- It opens in the paper's view.
- A finger dragged sideways turns the solid by steps of 15° around its vertical axis; dragged up or down, it tilts between three heights (low, medium, from above).
- A button «Comme sur la feuille» puts the paper's view back.
- Only a whole step redraws the picture: there are at most 24 × 3 = 72 views, computed once when the exercise opens.

**Version B «Trois vues fixes»:** no dragging; three buttons «Feuille», «De face», «De dessus». It is simpler, but a student cannot see for himself that (IJK) and (BDE) never meet.

**What it never does:** it never shows a value the question asks. The coordinates of a vertex appear only once the content gives them or the student has found them.

**After «Vérifier»** (as in V1 and V2):
- his vectors are drawn head to tail on the solid; a wrong link is drawn dashed, the other way, with a legend in words;
- a point's coordinates are drawn as a staircase along the three edges of the repère («+1 along →AB, +1 along →AD, +1 along →AE»);
- a right plane is shaded and named, a right section polygon is shaded, the point where a line meets a plane is drawn.

**What it costs.**
- No new dependency: react-native-svg, already used by GeometryCanvas. About 600 lines of code; a few kB in the bundle.
- Each view projects at most about 40 points (9 multiplications each) and draws at most about 80 SVG elements: the same size as a G1 figure. A turn step redraws only the strip, never the feed; the step changes only when the finger crosses a 15° mark (rule 10 of `COMPONENTS_CONTRACT.md`), and the turn is logged once, on release.
- **Why not a 3-D library** (three.js in a WebView, or expo-gl): it adds several hundred kB of JavaScript and a GL context, it starts slower, and on cheap Android phones WebGL is the first thing that stutters or fails. Its gains (smooth free rotation, shading of curved surfaces) do not help here: our solids have straight edges, and a sphere reads well as an outline with its equator. We would only reconsider it if students ask to turn a sphere freely.
- To measure on the cheap Android phone once built: the time of one turn step (target under 16 ms) and that dragging stays smooth.

## (e) The pilots

| Slice | Pilot | Why |
|---|---|---|
| I1 | **3s-esp-vec-1** (9 q) | a cube, Chasles, coplanarity, coordinates in a repère made of the cube's edges, a parameter pair (a ; b); fills the three 3ème «vecteurs de l'espace» slots |
| I3 | **4s-ea-espace-2** (10 q) | a parametric line, a plane, their intersection, parallelism, d(M, P), perpendicular planes, a sphere and its section circle; fills Bac M, SE and ST |
| I2 | **2s-par-1** (11 q) | a cube with midpoints, two pairs of parallel planes, a section line, the théorème du toit; fills 2ème parallélisme |

Each pilot goes through `npm run new-exercise` and `npm run check:exercise` to «Ready», play test included (`checkBoards(…, { namedSlips: true })`).

## (f) The exercises unlocked

**I1 (8):** 3s-esp-vec-1, 3s-esp-vec-2, 3s-esp-ps-1, 3s-esp-ps-2, 3s-esp-ps-3, 3s-esp-pv-1, 3s-esp-pv-2, 4s-ea-espace-1.

**I3 (10):** 3s-esp-dp-1, 3s-esp-dp-3, 3s-esp-dp-4, 3s-esp-pv-3, 4s-ea-espace-2, 4s-ea-espace-3, 4s-ea-bac-se-2024p-4, 4s-ea-bac-se-2025p-2, 4s-ea-bac-st-2022p-1, 4s-ea-bac-st-2026p-2.

**I2 (11):** 1s-sect-1, 1s-sect-2, 2s-dpe-1, 2s-dpe-2, 2s-dpe-3, 2s-par-1, 2s-par-2, 2s-par-3, 2s-orth-1, 2s-orth-2, 2s-orth-3.

**Playable except one or two questions «Bientôt» (4):**
- 3s-esp-vec-3 6b, 6c: a system in a and b with a parameter t (a `line.system` leftover);
- 3s-esp-dp-2 2b, 4b: eliminating two parameters α and β (the same leftover);
- 3s-esp-sph-1 1b, 3b: the sign of a trinôme in m (a `tpl.polynomial` leftover);
- 4s-ea-bac-m-2019p-2 3c: the homotheties of space (pack H, being built now; added after it).

**The 19 slots** (each reaches 2 or more): 1s sections planes (1s-sect-1, 1s-sect-2); 2s-sc droites et plans (2s-dpe-1/2/3), parallélisme (2s-par-1/2/3), orthogonalité (2s-orth-1/2/3); 3s-m, 3s-se, 3s-st vecteurs (3s-esp-vec-1/2/3); 3s-m produit scalaire et vectoriel (ps-1, ps-3, pv-1, pv-2), 3s-se produit scalaire (ps-1/2/3), 3s-st produit scalaire (ps-1/2/3, dp-4), 3s-st produit vectoriel (pv-1/2/3); 3s-m droites, plans, sphère (dp-1, dp-3, dp-4, pv-3), 3s-se droites et plans (dp-1, dp-3, dp-4), 3s-st droites et plans (dp-1, dp-3); 4s-m géométrie dans l'espace (espace-1/2/3), 4s-se produit scalaire et vectoriel (espace-1, espace-3, bac-se-2024p-4, bac-se-2025p-2), 4s-se droites, plans, sphères (espace-2, espace-3, the two bac-se), 4s-st both slots (espace-1/2/3, bac-st-2022p-1, bac-st-2026p-2).

After each slice the other AI can write more exercises for these slots; the list for its batch prompt is added here when the slice is built.

## (g) Questions for you

**Answered 2026-12-17 (owner «OK, A and defaults»):** version A «Papier, puis tourner par crans», and every default below.

Each one has a default. «OK» keeps them all.

1. **How the solid turns.** Version A (the paper's view, and a finger turns it by steps of 15°) or version B (three fixed views, no dragging)? *Default: A.*
2. **No 3-D library.** The viewer is drawn with the same tool as the plane figures; a sphere is an outline with its equator. *Default: yes.*
3. **Order of the slices:** I1, then I3 (Bac and 3ème droites et plans), then I2 (1ère and 2ème). *Default: yes.*
4. **Notation.** Points «A(1 ; 2 ; 3)», with «;» or «,»; components as a column of 3 numbers, as in V2; a ∧ key for the produit vectoriel, shown only in M and ST and in the Bac; a parametric line typed as three lines «x = 1 + 2t», with t, k, α or λ. *Default: yes.*
5. **Positions and volume formulas as cards.** The position word (sécantes, parallèles, non coplanaires…) and the volume formula are picked among cards whose truth the engine computes; the calculation before them is typed. *Default: yes.*
6. **Sections (1ère, 2ème).** He picks the section among 2 or 3 polygons drawn on the solid, then types its nature and area. There is no drawing tool. *Default: yes.*
7. **Parameters m and t** (a family of spheres or planes): the lines in m are checked at several values of m, and an equation in m is solved by the engine. Without this, those questions show «Bientôt». *Default: yes.*

The new reason cards and every derja sentence are `reviewed: false` until the teacher reads them.

## (h) Build notes (2026-12-17)

**Built (slice I1 whole, I3 engine and templates, I2 claims):**

- `engine.space`: `src/engine/space.ts` (solids, built points, positions of a free tetrahedron, claims always / never / sometimes, planes, lines, spheres, sections, distances, areas, volumes), `src/engine/spaceRead.ts` (the 3-D line reader: triples «(1 ; 1 ; 1)», x_A, →AB, named vectors u, n, n′, ·, ∧, ‖ ‖, det, √, letters to solve for and parameters, equations of planes and spheres, the six slips), `src/engine/spaceClaims.ts` (the claim reader: ∥ //, ⊥, ∈ ∉, ⊂, coplanaires / non coplanaires, alignés, milieu, sécantes, the nature of a face or a triangle). Tests `src/engine/space.test.ts` (12).
- `tpl.space`: `sp_values`, `sp_equations`, `sp_claims` (`src/method/templatesSpace.ts`), judged by `src/method/spaceLine.ts` through one dispatch line in `exprLine.ts` and one in `geoLine.ts`. Slips `mut.sp_order`, `mut.sp_cross_sign`, `mut.sp_cross_order`, `mut.sp_mid_half`, `mut.sp_no_root`, `mut.sp_plane_d` (`src/content/methodMutations.space.misconceptions.json`, derja + French twins, `reviewed: false`). Pad: a space row «; · ∧ ‖‖ det √ xⁿ» and x, y, z with the step's letters; ∧ only where the content sets `cross`. Tests `src/method/packI.test.ts` (22: the pilot's every line, slips, pad, arrows) and `packI3.test.ts` (every line of 4s-ea-espace-2 and the 15 claims of 2s-par-1).
- `comp.SolidViewer` (mockup A): `src/components/space/`, registered, pinned as the board's strip, his vectors head to tail and the coordinate staircase after «Vérifier» (`src/hybrid/vectorArrows.ts`), a demo in AnalysisDemoScreen, events in `docs/DATA.md`. Tests `SolidViewer.test.tsx` (9).
- The pilot **3s-esp-vec-1** (10 parts, 42 help ladders, registered in `3s-se.vecteurs-de-l-espace`): `check:exercise` «Ready», play test 24/24 (`checkBoards` with `namedSlips`), tutor notes written; not yet on the simulator. Generator in the side-session notes `pack-i/vec1/` (`run.sh`, `gen_help.py`, `tutor_notes.py`).

**Deviations from the plan:** a triple is typed as a row «(1 ; 1 ; 1)», not as a 3-row column (the editor's column has 2 slots); no keys yet for ⊂, ∉ and «non» (typed as words or picked); SolidViewer does not draw planes, spheres, section circles or section polygons yet (I3.3, I2.4); a named vector may carry primes (n′), which the plan did not say.

**Not built:** the space reason cards for 1ère to 3ème (I2.2: about 25 cards, each needs a 3-D witness so the loader can check its conditions, like the plane cards' `WITNESS`). The gap map shows they are the one piece most 2ème and 3ème space exercises still wait on (`need:proof.reasons_lower` in 2s-dpe, 2s-par, 2s-orth, 3s-esp-*). Then the SolidViewer planes and sections.

## (i) What the other AI can build now

Fully «ok» in the gap map (every question):

| Index id | Chapter slots | Source |
|---|---|---|
| 4s-ea-espace-1 | 4s-m.geometrie-dans-l-espace, 4s-se.produit-scalaire-vectoriel-espace, 4s-st.produit-scalaire-vectoriel-mixte | docs/exercises/4s/4s-espace-arithmetique/ESPACE.md#exercice-1 |
| 4s-ea-espace-2 | 4s-m.geometrie-dans-l-espace, 4s-se.droites-plans-spheres, 4s-st.droites-et-plans-dans-l-espace | docs/exercises/4s/4s-espace-arithmetique/ESPACE.md#exercice-2 (every line checked in `src/method/packI3.test.ts`: copy them) |
| 4s-ea-bac-st-2022p-1 | 4s-st.produit-scalaire-vectoriel-mixte, 4s-st.droites-et-plans-dans-l-espace | docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md#exercice-b6 |
| 4s-ea-bac-st-2026p-2 | 4s-st.droites-et-plans-dans-l-espace, 4s-st.produit-scalaire-vectoriel-mixte | docs/exercises/4s/4s-espace-arithmetique/BAC_ESPACE_ARITHMETIQUE.md#exercice-b7 |

Second wave, **approved by the owner on 2026-12-17** («Claim lines, like pilot»): their «car …» steps are written as claim lines (`sp_claims` / the `claim` cards of `sp_values`) and «vrai ou faux» picks, as the pilot does, never as reason cards. Their 29 map rows in `docs/content/b1/3s-espace.json` are now «ok» (the reasons need dropped, with a note), so the gap map counts them buildable. The six: 3s-esp-vec-2, 3s-esp-vec-3 (3s-m / 3s-se / 3s-st vecteurs de l'espace), 3s-esp-dp-1, 3s-esp-dp-3, 3s-esp-dp-4 (droites et plans), 3s-esp-pv-3 (3s-st produit vectoriel, 3s-m droites, plans, sphère). Sources: `docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md`, `T2_CH07_DROITES_ET_PLANS.md`, `docs/exercises/3s/3s-espace/PRODUIT_VECTORIEL.md`.

## (j) What the other AI must know about these pieces (for its batch prompt)

- **Templates.** `sp_values` (values, then claims), `sp_equations` (planes, spheres, a parametric line, then values and claims), `sp_claims` (claims only, no repère). Read the header of `src/method/templatesSpace.ts`. At most 5 plan cards: `idea` and `conclude` are picks, then one line card per value (`coords`, `coords2`, `coords3`), equation (`equation`, `equation2`), `line`, claim (`claim`, `claim2`, `claim3`).
- **The figure.** In a repère: `points: [{id, at: [x, y, z]}]`, `named: {u: [1, 1, 2], n: [2, -1, 1], "n'": [1, 1, -1]}` (small letters, primes allowed). On a solid: `solid: {kind: 'cube'}` (A(0;0;0) … G(1;1;1)), `pave` (a, b, c), `tetra`, `pyramid`, `names` for other letters; built points `mid`, `along` + `k`, `centre`, `combo`, `foot`, `meet`; `hidden: true` for a point the engine needs and the student must find; `frame` for (A, →AB, →AD, →AE); `show` = the letters the figure and the pad show.
- **His lines.** Vectors `vec(AB)`, points `G(1 ; 1 ; 1)`, components `(0 ; 0 ; 1)` (never a column), `x_A`, `n.u` or `n·u`, `u^^v` or `u ∧ v` (needs `cross: true`), `norm(u)`, `sqrt(…)`, `abs(…)`. A letter he solves for is `known: {t: '-1'}` (value or engine expression, e.g. `k: 'AM/AO'`); a parameter on every line is `free: ['s']`. A plane or a sphere is judged as a set, in any multiple; a parametric line in any letter. A `nameless` value needs a `label`; `given` stops a bare copy of a «Montrer que» goal from finishing the step.
- **Slips.** Use the pack's `mut.sp_*` as they are; the content's own `knownWrong` slips go in the exercise's misconceptions file as `mut.<id>`.
- **Pick card ids.** Name the three cards of every pick `k_ok`, `k_w1`, `k_w2`, so the play test can run `checkBoards(raw, solutions, ['k_ok', 'k_w1', 'k_w2'], { namedSlips: true })`.
- **The figure component.** `{"component": "SolidViewer", "props": {"solid": …, "points": […], "segments": [{"segment": ["A","G"], "style": "dashed"}], "polygons": [{"polygon": ["A","C","G","E"]}], "frame": …, "pick": true}}`; in a repère with no solid, `points` with `at` only (a plane or a sphere is not drawn yet: say it in words).
- **«Car …» steps (owner, 2026-12-17):** a reason is written as a claim line («A, C, G, E coplanaires», «(IJ) // (BD)») or a «vrai ou faux» pick whose cards the engine checks (`cards: [{text, truth}]`), as in the pilot 3s-esp-vec-1; never as a reason card.
- **Not available:** reason cards in space for 1ère to 3ème, ⊂ / ∉ keys, a 3-row column, cones and cylinders, homotheties in space, drawn planes, spheres and sections. A question that needs one stays a pick or waits.

===== FILE: session note pack-i/NOTE.md (hand-over note of the session that built pack I (space)) =====
# Pack I (space geometry): hand-over note

Session: pack I builder (2026-12-17). Plan: `docs/content/PACK_I_PLAN.md` (approved «OK, A and defaults»).

## Files of the pack (new, untracked)

- `src/engine/space.ts`, `spaceRead.ts`, `spaceClaims.ts`, `space.test.ts`
- `src/method/spaceLine.ts`, `templatesSpace.ts`, `packI.test.ts`, `packI3.test.ts`
- `src/components/space/` (SolidViewer.tsx, solidView.ts, solidViewerSchema.ts, SolidViewer.test.tsx)
- `src/content/methodMutations.space.misconceptions.json`
- the pilot `3s-esp-vec-1`: `src/content/exercises/3s-esp-vec-1.json` (+ `.misconceptions.json`), `src/content/trips.3s-esp-vec-1.json`, `src/content/help/3s-esp-vec-1.json`, `src/hybrid/conductor/3s-esp-vec-1.play.test.ts`, `docs/exercises/3S-ESP-VEC-1.md`; its generator in `pack-i/vec1/` here
- `docs/content/PACK_I_PLAN.md`, `docs/content/mockups/solid-viewer-mockups.html`

## Shared files touched (additive lines only)

- `src/method/exprLine.ts` (ExprSpec.space, dispatch, equalsRef), `src/method/geoLine.ts` (GeoFigureArg.space, dispatch)
- `src/method/library.ts` (space slips library, `./templatesSpace` import), `src/mistakes/named.ts` (SPACE_SLIPS)
- `src/method/graph.ts` (notationOf: `n.expr.space` branch), `src/lesson/worksheet/keys.ts` (SPACE_ROW, ∧ a11y), `src/lesson/lines/editor.ts` (∧ symbol), `src/engine/geoWords.ts` (« coplanaires», « non coplanaires»)
- `src/i18n/fr.json`, `ar-TN.json` (worksheet key `cross`, block `analysis.space`)
- `src/components/contract.ts`, `registry.ts`, `ComponentHost.tsx`, `catalogMeta.ts` (SolidViewer)
- `src/hybrid/figure.ts` (SolidViewer pinned like GeometryCanvas), `src/hybrid/vectorArrows.ts` (space arrows, SolidViewer branch)
- `src/app/screens/AnalysisDemoScreen.tsx` (one demo), `docs/DATA.md` (SolidViewer events line)
- `src/content/skillMap.json` (skill `space-geometry`)
- `docs/content/B1_CAPABILITIES.md` (have:engine.space, have:tpl.space, have:comp.SolidViewer + notes on the need rows), `docs/content/b1/{1s-geometrie,2s-tome2,3s-espace,4s-espace-arithmetique}.json` (space rows), `docs/content/b1/GAPS.json` (regenerated)

## Known, not mine

- `src/method/exprSlips.test.ts` fails on `mut.tr_line_segment` (`latin_in_ar_run`): pack H's library entry.

## Left for later (see the plan's build notes)

- I2: space reason cards for 1ère to 3ème (each with a 3-D witness check), the section polygon on the solid. Most 2ème/3ème space exercises wait only on these cards.
- I3: SolidViewer planes, spheres, section circles (the engine and templates are done; the pilot 4s-ea-espace-2 plays in `packI3.test.ts`).
- Keys ⊂, ∉, «non»; the 3-row column for triples.

===== FILE: session note pack-i/vec1/BUILD_BRIEF.md (the brief the builder of the pilot 3s-esp-vec-1 worked from: template args and checked lines) =====
# Build 3s-esp-vec-1, stages 1 and 2: brief for the builder

Folder (G): `<side-session notes>/pack-i/vec1`
Repo: `<repo>` (a shared checkout: other sessions edit it at the same time)

You build the exercise `3s-esp-vec-1` («Vrai ou faux dans un cube», 3ème année sciences expérimentales, chapter slot
`3s-se.vecteurs-de-l-espace`) of a Tunisian math-learning app, by writing a Python generator in G that writes the
repo's JSON. Stages 1 (the exercise) and 2 (the trips) must pass. Stage 3 (help ladders) is NOT yours.

## Model: a finished sibling, copied into G

G holds a copy of the generator of `2s-gan-1` (a plane repère exercise built on templates `repere_values` /
`repere_equations`, the same card system as yours): `lib.py` (already set: ID '3s-esp-vec-1', prefix P 'ev1'),
`q.py`, `mis.py`, `gen_ex.py`, `gen_trips.py`, `run.sh`, `flat.py`.
**Read `lib.py`, then `q.py` (two or three parts are enough to learn the style: 1.a, 3.b, 5.b), then `gen_ex.py`,
`mis.py`, `gen_trips.py`.** You rewrite q.py, mis.py, gen_ex.py (title, number, statement/paper, FIGS, warm-up,
results, parts) and gen_trips.py (overview, INFO) for 3s-esp-vec-1, keeping the structure, helpers and style.
Ignore gen_help.py and help_*.py (stage 3, someone else). Do not edit lib.py, flat.py, hlib.py.

Run after each part you write:
```bash
"<side-session notes>/pack-i/vec1/run.sh" 1 80   # later: run.sh 2 80
```
The checker names each problem and what to change. A problem in a file that is not 3s-esp-vec-1's belongs to another
session: ignore it. The plan of the exercise (read it first): `docs/exercises/3S-ESP-VEC-1.md` in the repo.

## The exercise (our own; source `docs/exercises/3se/T2_CH05_VECTEURS_ESPACE.md`, «Exercice 3»)

Read the statement there. Write our own explanations; never copy a corrigé's sentences. `statement` (before 1.):
«ABCDEFGH est un cube : ABCD et EFGH sont deux faces opposées et [AE], [BF], [CG], [DH] sont des arêtes. On admet
que (→AB, →AD, →AE) est une base de l'ensemble des vecteurs de l'espace.» Title «Exercice 3 : Vrai ou faux dans un
cube», number 3, points 8 (gen_ex writes no `section` key: keep it so; the new-exercise skeleton wrote
`section: sciences-experimentales` in the JSON, your generator overwrites the file: check what the skeleton JSON has
with `python3 -I -c` and keep its `section`). The paper's wordings: 1.a → 1.e «Vrai ou faux, en justifiant : …»,
2 «Dans le repère (A, →AB, →AD, →AE), donner les coordonnées de B, C, D, E, F, G, H et O.», 3 «K milieu de [BC],
J milieu de [FG] : a) coordonnées de K et J ; b) montrer que AEJK est un parallélogramme.», 4 «Soit M(a ; 1 ; b).
Déterminer a et b pour que A, O et M soient alignés. Quel est le point M obtenu ?»

The cube in the engine: A(0;0;0), B(1;0;0), C(1;1;0), D(0;1;0), E(0;0;1), F(1;0;1), G(1;1;1), H(0;1;1).

## The template `sp_values` (src/method/templatesSpace.ts; read its header comment)

Args: `solid` ({kind:'cube'} | {kind:'pave', a, b, c, names:'IJKLMNPQ'} | {kind:'cube', names:'…8 letters…'} |
{kind:'tetra', at, names} | {kind:'pyramid', a, h, names}), `points` (built points: {id, mid:[X,Y]}, {id, along:[X,Y], k},
{id, centre:[…]}, `hidden: true` = the engine knows it but the figure never shows it), `frame`
({origin, axes:[[A,B],[A,D],[A,E]]}), `show` (the letters the pinned figure and the pad show), `values` (≤ 3, cards
coords, coords2, coords3: {ref, goal | goals, given, known, label, knownWrong:[{expr, id}]}), `claims` (≤ 3, cards
claim, claim2, claim3: {claim, knownWrong:[{claim, id}]}), `cards` ([{text, truth}] checked by the engine).
The template makes `idea` and `conclude` (PICK cards: 3 picks, one right, each wrong pick with its feedback and a
misconception) plus one LINE card per value and claim, in the order coords, coords2, coords3, claim, claim2, claim3.
At most 5 cards. A bad goal throws when the graph is built (the checker shows it).

Common args (every main part): `CUBE = {'solid': {'kind': 'cube'}, 'points': [{'id':'O','mid':['A','G']},
{'id':'K','mid':['B','C']}, {'id':'J','mid':['F','G']}, {'id':"O'", 'mid':['D','F'], 'hidden':True},
{'id':'M','along':['A','O'],'k':2,'hidden':True}], 'frame': {'origin':'A','axes':[['A','B'],['A','D'],['A','E']]}}`
plus `show` per part (the cube's 8 letters, then O / K / J only from the part where they exist).

## The 10 parts (every line below is checked on the board by src/method/packI.test.ts: use args and lines as they are)

| id | label | args (besides CUBE + show) | his lines (checked) |
|---|---|---|---|
| ev1Q1a | 1.a | `values: [{ref:'vec(AG)', goal:'vec(AB) + vec(AD) + vec(AE)', given:True}]`; conclude pick: Vrai | `vec(AG) = vec(AB) + vec(BC) + vec(CG) = vec(AB) + vec(AD) + vec(AE)` |
| ev1Q1b | 1.b | `values: [{ref:'vec(DF)', goal:'vec(AB) - vec(AD) + vec(AE)', given:True}]`; Vrai | `vec(DF) = vec(DA) + vec(AF) = vec(DA) + vec(AB) + vec(AE)` then `= vec(AB) - vec(AD) + vec(AE)` |
| ev1Q1c | 1.c | `values: [{ref:'vec(AE)', goal:'vec(CG)'}], claims: [{claim:'ACGE parallélogramme'}, {claim:'A, C, G, E coplanaires'}]`; Vrai | `vec(AE) = vec(CG)`; `ACGE parallélogramme`; `A, C, G, E coplanaires` |
| ev1Q1d | 1.d | `values: [{ref:'vec(AF)', goal:'vec(AB) + vec(AE)'}], claims: [{claim:'A, B, C, F non coplanaires'}], cards: [{text:'A, B, C, F coplanaires', truth:'false'}, {text:'A, B, C, F non coplanaires', truth:'true'}]`; Faux | `vec(AF) = vec(AB) + vec(BF) = vec(AB) + vec(AE)`; `A, B, C, F non coplanaires` (F is above the plane (ABC): →AE is not a combination of →AB and →AD) |
| ev1Q1e | 1.e | `values: [{ref:'vec(AO)', goals:['1/2(vec(AB) + vec(AD) + vec(AE))', '1/2vec(AB) + 1/2vec(AD) + 1/2vec(AE)']}, {ref:"vec(AO')", goals: same}], claims: [{claim:"O = O'"}]`, the paper names the midpoint of [DF] O′; Vrai | `vec(AO) = 1/2 vec(AG) = 1/2(vec(AB) + vec(AD) + vec(AE))`; `vec(AO') = 1/2(vec(AD) + vec(AF)) = 1/2(vec(AD) + vec(AB) + vec(AE))`; `O = O'` |
| ev1Q2a | 2 | `values: [{ref:'C', goal:'(1;1;0)'}, {ref:'F', goal:'(1;0;1)'}, {ref:'G', goal:'(1;1;1)'}]`; the idea pick: a point's coordinates are the numbers of →AM on the base (B(1;0;0), D(0;1;0), E(0;0;1) read at once) | `vec(AC) = vec(AB) + vec(AD)`, `C(1 ; 1 ; 0)`; `F(1 ; 0 ; 1)`; `G(1 ; 1 ; 1)` |
| ev1Q2b | 2 (suite) | `values: [{ref:'H', goal:'(0;1;1)'}, {ref:'O', goal:'(1/2;1/2;1/2)'}]` | `H(0 ; 1 ; 1)`; `O((0 + 1)/2 ; (0 + 1)/2 ; (0 + 1)/2)`, `O(1/2 ; 1/2 ; 1/2)` |
| ev1Q3a | 3.a | `values: [{ref:'K', goal:'(1;1/2;0)'}, {ref:'J', goal:'(1;1/2;1)'}]`; the slip `mut.sp_mid_half` (the sum without /2: J(2 ; 1 ; 2)) is in the pack library | `K((1 + 1)/2 ; (0 + 1)/2 ; (0 + 0)/2) = K(1 ; 1/2 ; 0)`; `J(1 ; 1/2 ; 1)` |
| ev1Q3b | 3.b | `values: [{ref:'vec(AE)', goal:'(0;0;1)'}, {ref:'vec(KJ)', goal:'(0;0;1)'}], claims: [{claim:'AEJK parallélogramme'}]`; slip `mut.sp_order` (→KJ = K − J) | `vec(AE) = (0 ; 0 ; 1)`; `vec(KJ) = (1 - 1 ; 1/2 - 1/2 ; 1 - 0) = (0 ; 0 ; 1)`; `AEJK parallélogramme` |
| ev1Q4 | 4 | `values: [{ref:'M', goal:'(1;1;1)', known:{a:'x_M', b:'z_M', k:'AM/AO'}}], claims: [{claim:'M = G'}]` (M is a hidden point; show has no M) | `vec(AM) = k vec(AO)`, `(a ; 1 ; b) = (k/2 ; k/2 ; k/2)`, `1 = k/2`, `k = 2`, `a = 1`, `b = 1`, `M(1 ; 1 ; 1)`; `M = G` |

Pack slips usable as they are (with their «Mes erreurs» words already in the library): `mut.sp_order`,
`mut.sp_mid_half`, `mut.sp_no_root`, `mut.sp_cross_sign`, `mut.sp_cross_order`, `mut.sp_plane_d`, and the plane
slips `mut.rep_order`, `mut.rep_swap`. Cards' misconception ids of your own: `ev1_*` in mis.py.

Card hints end with `LINE + ' ‖ ' + <the start of his line in LaTeX> + ' = \\ldots'` as in the model. LaTeX: a vector
`\overrightarrow{AB}`, a point `G(1\,;\,1\,;\,1)`, ½ as `\dfrac{1}{2}`. A triple is typed as a row «(1 ; 1 ; 1)»
(there is no 3-row column key): never write `\binom` for a 3-D vector; write `(0\,;\,0\,;\,1)`.

The figure of every part (FIGS in gen_ex): the component `SolidViewer`:
`{'spec': {'component': 'SolidViewer', 'props': {'solid': {'kind': 'cube'}, 'points': [<the built points shown in
this part, never O' or M>], 'segments': [...], 'frame': FRAME (parts 2 to 4 only), 'pick': True}}}`. Segments that
help: [AG] in 1.a and 1.e, [DF] in 1.b and 1.e, [AC] and [EG] in 1.c, [AF] in 1.d, [AK], [EJ], [KJ] in 3.b, [AG] in 4.
`segments` items are `{'segment': ['A','G'], 'style': 'dashed'|'thick'}`. `polygons` ({'polygon': ['A','C','G','E']}) in
1.c (and ['A','E','J','K'] in 3.b).

Similar questions: 2 per part (`same_structure`, `twist`), same template and kind of step, each on its own solid
with other letters: a cube with `names` (8 capitals, e.g. 'MNPQRSTU': M N P Q the bottom face, R above M, S above
N, …) or a pavé `{'kind':'pave','a':2,'b':1,'c':1,'names':'IJKLMNPQ'}`, its own built points and frame. Compute each
goal (the engine refuses a false one when the graph is built).

## Misconceptions (mis.py, ids `ev1_*`)

At least: ev1_chasles_chain (a chain whose links do not meet: →AB + →CG), ev1_vecteur_oppose (→DA taken as →AD),
ev1_coplanaire_toujours (4 points are always coplanar), ev1_face_diagonale (A, C, G, E is not a face so not coplanar),
ev1_milieu_somme (the midpoint as the sum: a slip line already named by mut.sp_mid_half; your card's id may reuse it),
ev1_coord_ordre (the coordinates in the wrong order of the base), ev1_parallelogramme_ordre (AEKJ instead of AEJK),
ev1_alignes_colineaires (aligned without the common point), ev1_k_fixe (taking k = 1 or k = 1/2).

## Words (checked)

- Every sentence is `'derja ‖ simple French'` or `'derja ‖ simple French ‖ math'` (LaTeX), as in the model.
- In the derja, French math words are their own runs in «»: «le cube», «la face», «l'arête», «le vecteur», «la
  relation de Chasles», «coplanaires», «colinéaires», «alignés», «la base», «le repère», «les coordonnées», «le
  milieu», «le parallélogramme», «la diagonale», «vrai», «faux». Math and digits never inside the Arabic. Points in
  «»: «G».
- Headers (`h` triples), route and planHints: no digits, none of `= + × ÷ ! \``.
- No «؟» except in a card's prompt question where the model has one. Banned: نجمعو/نجمع (say نزيدو), جزء, لكن.
  LaTeX: no `\overset`, `\leftarrow`, `\uparrow`. A misconception's French title/why holds no number other than 1.
- A read step's `why` and hints never contain the token word (Calculer, Déterminer, Montrer, Vérifier, …). For the
  «Vrai ou faux» parts the token is «Vrai».
- Skills: `vectors-chasles` and `space-geometry`.
- Everything stays `reviewed: false` (lib does it).

## Rules

- Write only in G. The generator writes the repo's `src/content/exercises/3s-esp-vec-1.json`, `.misconceptions.json`
  and `src/content/trips.3s-esp-vec-1.json`: never edit other repo files. Never run git, `--register`, `npm run
  check`, jest, tsc or the simulator. Read content files only with short python prints, never whole.

## Done

When `run.sh 2 80` prints «Stages 1 to 2 are done» (or only stage 3 problems remain), report briefly: the parts
written, anything you changed from this brief and why, and the derja words you are unsure of.

===== FILE: session note pack-i/vec1/HELP_BRIEF.md (the brief for the help ladders of the pilot) =====
# Help ladders for 3s-esp-vec-1 (stage 3): brief for the helper agents

Folder (call it F): `<side-session notes>/pack-i/vec1`
Repo: `<repo>` (shared: other sessions edit it at the same time)

The exercise `3s-esp-vec-1` («Vrai ou faux dans un cube», 3ème sciences, vectors of space) passes stages 1 and 2.
Stage 3 needs, for each plan card of each question, a help ladder: 3 levels, 4 «kinds», 3 prepared questions.

**Read first:** `docs/NEW_EXERCISE.md` lines 116-160 (Stage 3) in the repo. Then the model: the finished sibling
`F/../../pack-v2/gan1/help_a.py` (2s-gan-1, a plane repère, same `lad` helper; read two or three of its ladders
whole: one line card, one pick card). Then `F/hlib.py`: the docstring of `lad` gives every argument; `rsol`
(a read-only SolidViewer picture) and `tri` (a 3-D point in LaTeX) are at its end; `V`, `seg` are there too.
The exercise's own source is `F/q.py` (read only), its plan `docs/exercises/3S-ESP-VEC-1.md`.

The cube: ABCDEFGH, ABCD the bottom face, E above A, F above B, G above C, H above D; base (→AB, →AD, →AE);
A(0;0;0), B(1;0;0), C(1;1;0), D(0;1;0), E(0;0;1), F(1;0;1), G(1;1;1), H(0;1;1); O the midpoint of [AG] (and of
[DF]) = (1/2;1/2;1/2); K the midpoint of [BC] = (1;1/2;0); J the midpoint of [FG] = (1;1/2;1); M(a ; 1 ; b) on (AO)
gives k = 2, M = G. Questions: 1a →AG = →AB + →AD + →AE; 1b →DF = →AB − →AD + →AE; 1c A, C, G, E coplanaires
(→AE = →CG, ACGE parallélogramme); 1d A, B, C, F not coplanaires (faux); 1e O midpoint of [DF] too; 2 coordinates;
3a K and J; 3b AEJK parallélogramme; 4 M on (AO).

## Your file

You write ONE file, `F/help_<x>.py` (your letter and your questions are in your task), with `from hlib import *`
and a dict `L` keyed `(question id, card id)` (card ids `c_idea`, `c_coords`, `c_coords2`, `c_coords3`, `c_claim`,
`c_claim2`, `c_conclude`: print a question's cards, below), each value `lad(...)`. Never edit any other file.
Another agent writes the other help file at the same time.

## See a question

```bash
cd "F" && python3 -c "
import json; E=json.load(open('src/content/exercises/3s-esp-vec-1.json'))
p=[x for x in E['parts'] if x['id']=='ev1Q1c'][0]; m=p['groups'][0]['steps'][1]
print(json.dumps({'goal':p['goal'],'cards':m['plan']['cards'],'picks':m['picks'],'graph':m['graph'],'similar':m['similar']},ensure_ascii=False,indent=1))"
```

## What a ladder holds

- idea (level 1): 1-2 sentences; example (level 2): a small example with ITS OWN solid and numbers, solved in front
  of him; method (level 3): the method on our cube.
- **Examples and pictures use their own solid**, never the cube ABCDEFGH and never a value of the question or of
  its similar questions (the check prints the values it refuses). The similar questions use a cube MNPQRSTU and a
  pavé 2 × 1 × 1 named IJKLMNPQ: prefer a pavé of other sizes, e.g. `rsol({'kind': 'pave', 'a': 3, 'b': 2, 'c': 4,
  'names': 'RSTUVWXY'}, …)` (R S T U the bottom face, V above R, W above S, X above T, Y above U), with coordinates
  in a repère of its own made of other numbers (halves and thirds clash less: try 3, 2, 4, 3/2 …).
- A LINE card (`c_coords…`, `c_claim…`): `method = (text, (template, chips, answer))`, a line to fill in editor
  syntax with `{}` slots; the board checks the filled line. The lines the board accepts on our cube (checked):
  - 1a `vec(AG) = vec(AB) + vec(BC) + vec(CG) = vec(AB) + vec(AD) + vec(AE)`
  - 1b `vec(DF) = vec(DA) + vec(AF) = vec(DA) + vec(AB) + vec(AE)` then `= vec(AB) - vec(AD) + vec(AE)`
  - 1c `vec(AE) = vec(CG)`; claims `ACGE parallélogramme`, `A, C, G, E coplanaires`
  - 1d `vec(AF) = vec(AB) + vec(BF) = vec(AB) + vec(AE)`; claim `A, B, C, F non coplanaires`
  - 1e `vec(AO) = 1/2 vec(AG) = 1/2(vec(AB) + vec(AD) + vec(AE))`; `vec(AO') = 1/2(vec(AD) + vec(AF)) = 1/2(vec(AD) + vec(AB) + vec(AE))`; claim `O = O'`
  - 2 `vec(AC) = vec(AB) + vec(AD)` then `C(1 ; 1 ; 0)`; `F(1 ; 0 ; 1)`; `G(1 ; 1 ; 1)`; `H(0 ; 1 ; 1)`; `O((0 + 1)/2 ; (0 + 1)/2 ; (0 + 1)/2)` then `O(1/2 ; 1/2 ; 1/2)`
  - 3a `K((1 + 1)/2 ; (0 + 1)/2 ; (0 + 0)/2) = K(1 ; 1/2 ; 0)`; `J(1 ; 1/2 ; 1)`
  - 3b `vec(AE) = (0 ; 0 ; 1)`; `vec(KJ) = (1 - 1 ; 1/2 - 1/2 ; 1 - 0) = (0 ; 0 ; 1)`; claim `AEJK parallélogramme`
  - 4 `vec(AM) = k vec(AO)`, `(a ; 1 ; b) = (k/2 ; k/2 ; k/2)`, `1 = k/2`, `k = 2`, `a = 1`, `b = 1`, `M(1 ; 1 ; 1)`; claim `M = G`
  A fill has one slot per missing piece. A triple is a row «(1 ; 1 ; 1)», never a column or `\binom`.
- A PICK card (`c_idea`, `c_conclude`): `method = (text, None)`; no level and no prepared question copies the right
  card's derja words (the check compares the squashed Arabic text). Its cards are `k_ok`, `k_w1`, `k_w2`.
- kinds: picture (one sentence + a read-only figure), example lines, picture with 1-2 sentences, rule lines.
  Pictures: `rsol(solid, points, segments, arrows, stairs, frame, polygons)`: arrows `('R','S','ok')` solid or
  `'off'` dashed (at most 6), drawn head to tail; `stairs='X'` draws X's coordinates as a staircase (needs `frame`);
  `polygons=[['R','T','X','V']]` shades a flat quadrilateral; `seg('R','X','dashed')`. A picture never draws the
  step's answer on our cube.
- 3 prepared questions per step: `(id, misconception|None, ask, answer, math|None)`. The ask is derja ending with
  «؟». The best ones name a known mistake: ids `ev1_*` from `F/mis.py` (bare id), or the pack slips
  `mut.sp_order`, `mut.sp_mid_half`.

## Words (checked)

- Every sentence is `'derja ‖ simple French'` or `'derja ‖ simple French ‖ math'`: the derja first, its French twin,
  then its math (LaTeX: `V('AB')` → \overrightarrow{AB}, `tri('G','1','1','1')`, `\\dfrac{1}{2}`) on its own.
- In the derja, French math words are their own runs in «»: «le cube», «la face», «l'arête», «le vecteur», «la
  relation de Chasles», «coplanaires», «alignés», «la base», «le repère», «les coordonnées», «le milieu», «le
  parallélogramme», «la diagonale», «vrai», «faux». Math and digits never inside the Arabic. Points in «»: «G».
  Use the same derja as F/q.py.
- No «؟» except in the prepared questions' ask; no rhetorical questions in a level or an answer.
- Banned or unclear (the check names them): نجمعو/نجمع (say نزيدو), جزء, لكن (say أما), زوج / اثنين for two
  (say زوز). LaTeX: no `\overset`, `\leftarrow`, `\uparrow`, `\mathcal`, `\widehat`. Inside a Python single-quoted
  string, never a bare apostrophe: write `\'`.

## Run (after each question you write)

```bash
cd "F" && python3 gen_help.py && ./chk.sh 3 'ev1Q1a|ev1Q1b'
```
(your own ids in the pattern). It prints every problem in full; «no ladder yet» lines are hidden. Never run run.sh,
gen_ex.py, gen_trips.py, git, jest, npm run check, npx tsc or the simulator. A line about a question that is not
yours belongs to the other agent: ignore it. Never read or print `src/config/llmLocal.generated.ts` or `.env.llm.local`.

## Done

When the check prints no line with your question ids: report the ladders written, anything you could not make pass,
and the derja words you are unsure of. Keep it short.

