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

Limits of these lines: a set is read only at a ⇔ chain with `set: true`; «D = ℝ \ {…}» as a domain line stays a pick (rule 16); capital letters are never line letters (L, X, Y, I, J: the readers keep them); claims in two letters under a condition (0 ≤ a < b ≤ 3 ⇒ …) are not built; a limit with a parameter in the point (x → m) is not built.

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
| `have:tpl.curve_draw` | placing on the paper's figure, checked by the engine (`src/method/templatesDraw.ts`, `src/engine/placement.ts`, component `GridPlacer`; pack C, the owner's mockups A + C, D128): one card per `place` step (`place1` … `place6`), each with points (he taps a grid crossing; right within half a grid step on each axis, and the note names the coordinate that is off) and lines (a point, then «avance r, monte m» carreaux: a tangent at a point `tangentAt`, a line `through` + `slope` (a text such as `1+β`, `1-1/e`), `anchor: "any"` for any point of the line, `vertical: a`); then reads as `curve_read` makes them (`read1` …: a value, a solution set S read on the drawing, a count). Targets: a point's y is the curve's value or a text checked against it, a tangent's slope the engine's derivative. Args `expr` or `pieces` (optional), `name`, `grid {x, y, step | stepX, stepY}` (at most 40 squares per axis), `curves`, `lines`, `points` (the printed figure), `constants`, `place`, `reads`, `facts` | «Placer les points A(2, f(2)) et B …», «Tracer la tangente (T) à (C) au point d'abscisse 1» (its position checked), «Tracer D1 et D2 et lire leur point d'intersection», «Résoudre graphiquement f(x) ≥ g(x)» |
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
| `have:comp.PredictReveal` | predict first, then the inner component reveals | any «guess first» moment |
| `have:comp.CompareTwo` | two components side by side | two cases compared |
| `have:comp.ExampleGenerator` | another engine-checked example of a rule | quotient rule, parity |
| `have:comp.NumericTwin` | numbers in place of the letters, both sides compared | checking an identity before proving it |
| `have:comp.StepThrough` | a computation revealed one step at a time | a worked calculation |

Reserved names with no component behind them: AreaUnderCurve, CurveCompare, SequenceExplorer, InverseMirror, ParameterPlayground, CounterexampleHunt, WorkedExample. They are listed in Part 2 when a question needs them.

## 1.9 Engine modules (for reference; see rule 13 for `need:engine.*`)

| Module | State |
|---|---|
| `expression/` (safe parser, equivalence by samples, counting notation, LaTeX) | real; real numbers only |
| `limit.ts`, `extendedReal.ts`, `relation.ts`, `exactValue.ts`, `constantPoint.ts` (π points) | real: limits by rules and numbers, formes indéterminées, relations on intervals, ⇔ truth sets, roots |
| `analysis.ts` | real: function registry + `expr:` functions, numeric derivative, parity, sign changes, limit probe, numeric ∫ (Simpson, used by no line yet) |
| `rational.ts`, `rationalFormat.ts`, `combinatorics.ts`, `intSets.ts` | real: exact fractions, n!, A, C, sets of multiples |
| `probability.ts`, `tree.ts`, `distribution.ts`, `binomialSafe.ts`, `atLeastOnce.ts`, `urnVariants.ts`, `grouping.ts`, `stagedCount.ts`, `runs.ts`, `partWhole.ts`, `spreadChecks.ts`, `coincidence.ts` | real: everything probability and counting |
| `sequences.ts` (`have:engine.sequences`) | real (pack E): recurrent (with n), explicit, «of» another sequence, sums; exact terms (u₀ … u₁₂, a formula in n up to 60), float terms, nature (exact q or r), monotony, heredity of a bound, limit probe and confirmation, fixed points |
| `complex.ts` | **empty stub** |
| arithmetic, plane geometry, transformations, space, statistics, intervals, matrices, conics, differential equations | **absent** |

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
| `need:line.system` | linear systems of 2 or 3 equations: substitution and elimination lines, the solution couple or triple, the three cases | line + template | M | LinearSystemBoard |
| `need:key.more_functions` | **pack A built tan⁻¹ and log (`have:key.rare_functions`); arccos, arcsin (degrees) and ⁿ√ are left.** arctan (and arccos, arcsin in degrees for 1ère/2ème), ⁿ√, log₁₀ in the parser and the pad, inside the existing lines (limits, derivatives, values) | keys | S | C7 (arctan) |
| `need:comp.CounterexampleHunt` | «try to break this claim»: the student proposes x, n or a bound and the engine says if the claim survives | component | S | reserved name |
| `need:comp.ParameterPlayground` | sliders for a, b, m with the linked curve and live engine values; also the old maps' SituationToGraph (a moving figure linked to its graph) | component | M | reserved name, SituationToGraph |

## 2.2 Numbers and algebra (1ère, 2ème, Info)

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:tpl.numbers` | **pack A built the exact radicals, π and powers (`have:tpl.num_exact`) and approximations (`have:line.rounded`); scientific notation, percentages / proportionality and encadrements are left.** exact numbers: radicals in simplest form (√2400 = 20√6), π, powers and scientific notation, fractions, percentages and proportionality, encadrements and approximations (the old BoundsRuler). The exact values themselves inside lines (√3, 27π) are `need:line.exact_real`; this template is the 1ère/2ème number skills built on it | template | S | 1ère/2ème maps, PartWholeBar percent mode |
| `need:tpl.polynomial` | polynomials and the trinôme: expand / factor (identités remarquables), Δ and roots, factor by a known root, division and Horner, sign of a trinôme, discussion by a parameter, coefficients by identification (also f(x) = ax + b + c/(x − 2) in analysis); the old ProductGrid as its picture | template | M | Worksheet, ProductGrid, E.equiv |
| `need:tpl.absolute_value` | \|x − a\| as a distance, dropping \| \| by cases, equations and inequations with \| \| | template | S | 1ère/2ème/3ème maps |
| `need:comp.IntervalBuilder` | build a domain or a solution set on a number line (open / closed ends, unions, isolated points) | component | M | IntervalBuilder (25 exercises) |
| `need:comp.TableBuilder` | build a sign table or a variation table as a graded board step: roots, factor signs, the product row, arrows, values, limits, forbidden values (‖) | component | M | SignTableBuilder + VariationTableBuilder (extend) |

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
| `need:comp.AreaUnderCurve` | **pack D: three mockups only, `docs/content/mockups/area-under-curve-mockups.html`; waits for the owner's choice.** shaded area under a curve or between two, a sweep of the bound, Riemann steps | component | M | C5, reserved name |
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
| `need:tpl.trig` | radians and principal measure, exact values, formulas (cos(a + b), cos 2a, cos 3x…), equations and inequations like cos x = c with solutions + 2kπ and on an interval, a cos x + b sin x; 1ère/2ème in DEGREES with the calculator's arccos/arcsin/arctan (right-triangle ratios, angle from a ratio) | template + engine + keys | M | 2ème/3ème maps |
| `need:comp.TrigCircle` | the trigonometric circle: place an angle, read cos / sin / tan, solve on arcs | component | M | TrigCircle |
| `need:comp.RightTriangleTrig` | a right triangle: opposite, adjacent, hypotenuse, ratios that do not change with scale | component | S | RightTriangleTrig |

## 2.6 Plane geometry and transformations

| id | what it would do | kind | size | from |
|---|---|---|---|---|
| `need:engine.geo2d` | the figure engine: points from exact coordinates, vectors, lines, circles, angles, random instances of a free figure; transformations as complex maps (compose, classify, elements, images, fixed points) | engine | L | C15, `geometry2d.ts` |
| `need:comp.GeometryCanvas` | the exam figure from data, labels, live readouts, an animated transformation, a composition step by step; construction mode (order the construction steps, later compass tools); weighted points (BarycentreBalance) | component | L (XL in the plan) | C16, GeometryCanvas (36 exercises) |
| `need:line.vector` | vectors in the plane and in space: AB→ = …, Chasles, coordinates (x ; y ; z), colinearity, determinant, scalar product and norms; vector and mixed products in space | line + keys | M | C25, Worksheet |
| `need:line.angle` | oriented angles (u→, v→) ≡ θ [2π], Chasles for angles, an angle equation modulo π kept in an interval | line + keys | M | C25 |
| `need:tpl.geo_claims` | figure CLAIMS checked by the engine: parallel, perpendicular, collinear, concyclic, midpoint, médiatrice, centre de gravité, nature of a triangle or quadrilateral, Thalès and Pythagore (and their converses) as reasons; usable as proof-chain claims | template | L | C15 growth, C22 |
| `need:tpl.geo_values` | figure VALUES computed by the engine: a length (Thalès, Pythagore, relations métriques), an angle in degrees (angle sum, inscribed angle, alternes-internes), a ratio; exact √ answers need `need:tpl.numbers` too | template | M | 1ère pilot (B1) |
| `need:tpl.areas` | perimeters and areas of plane figures (triangle, trapezium, disc, circular sector), volumes of usual solids, the effect of a scale k on lengths, areas (k²) and volumes (k³) | template | S | 1ère pilot (B1) |
| `need:comp.PointPlacer` | the student places points on a graduated line or in a repère (or reads their coordinates) and the board checks them | component | S | 1ère pilot (B1) |
| `need:proof.reasons_lower` | reason cards for 1ère to 3ème: alternes-internes and correspondants (and converses), non-oriented bisector, vector Chasles, parallelogram rule, AB→ = CD→ ⟺ AC→ = BD→, images by translation and quart de tour, sin² + cos² = 1, sections planes, volumes, the algebra rules of equations and inequalities | content | M | 1ère pilot (B1) |
| `need:tpl.analytic_geometry` | in a repère: equation of a line or a circle, distance, midpoint, intersection, distance from a point to a line, sets of points MA·MB = k | template | M | 2ème/3ème maps |
| `need:tpl.barycentre` | barycentre of weighted points, regrouping, reduction of Σ αᵢ MAᵢ→, sets of points | template | S | BarycentreBalance |
| `need:tpl.transformations` | image of a point or a figure, nature and elements (translation, homothety, rotation, quart de tour, reflection, déplacement, similitude), composition, the map from two points and their images | template | M | C17 |
| `need:comp.LocusTracer` | drag M and see whether it meets a condition; the trace; name the set (line, circle, arc, half-line); geometric or complex conditions | component | M | LocusTracer, C14 |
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
| `need:engine.complex` | fills the stub: algebraic, trigonometric and exponential forms, modulus, argument mod 2π, conjugate, roots of a 2nd-degree equation with complex coefficients, maps z′ = f(z) | engine | L | C13 |
| `need:line.complex` | `i`, z̄, \|z\|, arg, e^{iθ} in the parser (a complex number system) and the pad; lines judged on complex values, a parameter θ by sampling | line + keys | M | C3, C13 |
| `need:tpl.complex_equation` | forms and conversions, Δ and its square roots, equations in z and z̄, a 2×2 system in z and z̄, roots of unity | template | M | C13 |
| `need:tpl.complex_geometry` | affixes of points and vectors, alignment and right angles from a quotient, sets of points (\|z − a\| = r, arg conditions), z′ = f(z) and its nature | template | M | C13, C14 |
| `need:comp.ComplexPlane` | points with their affixes, M dragged on a circle with θ, z′ moving with it, loci traced | component | M | C14, ComplexPlane |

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
