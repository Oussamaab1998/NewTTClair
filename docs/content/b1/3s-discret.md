# B1 map: 3s-discret (3ème: counting, probability, statistics, arithmetic, Info logic, bases, systems)

Written 2026-12-07 against the board on `probability-v2` (after 5fc1149). Index: `docs/exercises/index/3s-discret.json`, 23 entries. Mapped: the 19 entries whose source is not `app:` (den-1, den-2, pro-1, pro-2 are already built and skipped). Map: `docs/content/b1/3s-discret.json`, 145 questions. `python3 -I tools/content/gaps.py` reports 0 map errors.

How I judged `have:` for counting and probability: I read `templatesCount.ts` (`count_product` modes arrangement / subset / repeat, constrained `first` places, `excluded`), `templatesUrn.ts` and `templates.ts` (`urn_exactly_j`, `urn_at_least_one`: two colours, ordered or unordered, no replacement, `ask: count`), `templatesLaw.ts` (`num_same` with groups of multiplicity ≥ k, `num_law_event`, `num_conditional`, `num_repeat_law`), `templatesEvents.ts` (`prob_events` boxes and asks), `templatesBinomial.ts` (`binomial_extreme`, n from 2 to 6), `templatesIntLines.ts` and `intLetters.ts` (letters n, k, m only), and the `EventSpec` / `Ball` schema of `src/engine/probability.ts` (a ball carries ONE value).

## Counts by status

| status | questions |
|---|---|
| ok | 36 |
| extend | 8 |
| missing | 101 |
| **total** | **145** |

By exercise:

| exercise | ok | extend | missing | missing ids |
|---|---|---|---|---|
| den-3 (code, anagrams, grids) | 7 | 3 | 0 | none |
| den-4 (two urns, double counting) | 5 | 2 | 5 | new:tpl.count_two_urns |
| pro-3 (sweets, three ways to draw) | 9 | 3 | 0 | none |
| pro-4 (colour and number, urn in n) | 8 | 0 | 1 | new:tpl.urn_two_attributes |
| sta-1 (plant) | 1 | 0 | 5 | engine.stats, tpl.stats_one, tpl.stats_two, line.exact_real, comp.PointPlacer, comp.StatsDistribution |
| sta-2 (two-way table + Partie B) | 1 | 0 | 10 | same as sta-1 |
| sta-2b (Partie B alone) | 1 | 0 | 5 | engine.stats, tpl.stats_two, comp.PointPlacer, comp.StatsDistribution |
| sta-3 (Mayer line, threshold) | 2 | 0 | 8 | same as sta-2b |
| ari-1 (Euclid, gcd, lcm) | 0 | 0 | 6 | engine.arith, tpl.integers_basic, tpl.euclid_bezout, tpl.residues, line.letters, line.solution_set |
| ari-2 (induction, remainders) | 0 | 0 | 6 | engine.arith, tpl.residues, tpl.integers_basic, line.letters, line.solution_set |
| ari-3 (Gauss, gcd of combinations) | 0 | 0 | 9 | engine.arith, tpl.euclid_bezout, line.letters, line.solution_set |
| prm-4 (primality, factorisation) | 0 | 0 | 6 | engine.arith, tpl.integers_basic |
| prm-5 (for which n) | 1 | 0 | 6 | engine.arith, tpl.integers_basic, tpl.residues, line.letters |
| prm-6 (24, Mersenne, n⁴ + 4) | 1 | 0 | 7 | engine.arith, tpl.integers_basic, tpl.residues, line.letters, line.param |
| log-1 (Info: logic) | 0 | 0 | 8 | tpl.logic, line.solution_set, engine.arith |
| num-2 (Info: bases) | 0 | 0 | 6 | engine.arith, tpl.integers_basic, line.letters, tpl.polynomial |
| sys-3 (Info: systems) | 0 | 0 | 3 | line.system, line.letters |
| sys-4 (determinants, Gauss pivot) | 0 | 0 | 4 | line.system, tpl.matrix, line.letters, line.solution_set |
| sys-5 (parameter, workshop) | 0 | 0 | 6 | line.system, tpl.matrix, line.letters, line.solution_set |

Counting and probability are almost covered (29 ok, 8 extend and 6 missing out of 43 questions). Statistics, arithmetic, logic, bases and systems are missing as whole chapters. The only `ok` questions there are an equation solved with `fn_equiv` (the statistics thresholds), a «Factoriser» or «Vérifier que» in n with `int_lines`, and one interpretation card.

## The 10 missing ids used most

| id | questions | exercises |
|---|---|---|
| `need:engine.arith` | 45 | 8 |
| `need:engine.stats` | 24 | 4 |
| `need:tpl.stats_two` | 21 | 4 |
| `need:tpl.integers_basic` | 20 | 6 |
| `need:line.letters` | 16 | 9 |
| `need:line.system` | 12 | 3 |
| `need:tpl.logic` | 8 | 1 |
| `need:tpl.euclid_bezout` | 7 | 2 |
| `need:tpl.residues` | 7 | 4 |
| `need:line.solution_set` | 6 | 6 |

Then: `new:tpl.count_two_urns` 5 q, `need:comp.StatsDistribution` 5, `need:comp.PointPlacer` 4, `need:tpl.matrix` 3, `need:tpl.stats_one` 2, `need:line.exact_real` 2, `new:tpl.urn_two_attributes` 1, `need:line.param` 1, `need:tpl.polynomial` 1.

The two `new:` ids:
- `new:tpl.count_two_urns`: a draw from two urns at the same time (C(7,2) × C(6,2)), with cases by the reds of each urn, the complement, and sums of earlier cases (den-4 A1a to A1e). `count_product` and the `urn_*` templates read one pool.
- `new:tpl.urn_two_attributes`: balls with a colour AND a number, so that events read either one (A «même couleur», B «même numéro», A ∩ B). A `Ball` has one `value` today, with one value per colour (pro-4 A2b). A2a, A3b and A4 are played by describing the urn twice: once by colour, once by number.

The 8 `extend`:
- **No subtraction card for counts with repetition** (den-3 1d, 3c): `count_product` repeat mode gives 10⁴ and 9⁴ (with `excluded: 1`) or 2⁸, but «tout moins aucun» exists only for subsets (`count_complement_named`) or for urns without replacement (`urn_at_least_one`).
- **Repeated letters** (den-3 2c, ANANAS): C(6,3) × C(3,2). `count_choose_then_fill` fills the rest with a power or «une seule façon». It needs a second choose step.
- **A probability from a constrained count** (pro-3 2b, 2d): `count_product` with constrained places gives 24 and 112 (place 3 constrained, the others free), but it has no total or ratio card. `draw_tree` asks `second` on two draws only.
- **An event that no template asks** (pro-3 1b.B, «deux à deux différents»): an `EventSpec` can say it (an `and` of `any_value` 1, 2, 3), but `num_same` and `num_at_least` take no `event` argument. A general «p(E) = fav / total for this event» step would close it.
- **Vandermonde** (den-4 B3, B4): `binomial_identity` has only Σ bᵏ C(n,k) = (1 + b)ⁿ. Σ C(n,k)² = C(2n,n) is a double-counting argument (claims as picked sentences, no Σ in lines), and its check for n = 4.

## Exercises buildable today (every question `ok`)

None. The nearest:
- **3s-discret-den-3**: 7 ok, 3 extend, nothing missing (the subtraction card, plus a second choose step for ANANAS).
- **3s-discret-pro-3**: 9 ok, 3 extend, nothing missing (a ratio after `count_product`, plus an event argument).
- **3s-discret-pro-4**: 8 ok, 1 missing (A2b, colour and number on one ball).
- **3s-discret-den-4**: Partie B and A2 are ok/extend. Partie A1 needs `new:tpl.count_two_urns`.

## What does not fit the scheme

- **Two index entries share questions.** `sta-2` is the whole Exercice 2 (Partie A + Partie B). `sta-2b` is Partie B alone, for Sc. techniques and Maths. Partie B is mapped twice (q `B1.i` … `B3b` and `1.i` … `3b`), so B2 will count its 6 questions twice. They are one build.
- **«Représenter le nuage»**: I mapped it `drawing.scatter_plot` with `need:comp.PointPlacer` + `need:comp.StatsDistribution` (rule 9: the student places points). Unlike «Tracer (C)», no `have:` template plays the facts before the drawing, so these are `missing`.
- **Statistics thresholds are `ok`.** «à partir de quelle année / combien d'heures» is an equation or inequation in x on the fitted line: `fn_equiv` down to one condition, then the whole rank or the rounded value as a pick (rule 16). The line itself (y = 120x + 1785) comes from an earlier `missing` question, so these are `ok` only once the earlier ones exist.
- **σ rounded to 0.01** is an approximation of a value that is not a fraction (√(35/12)). I used `need:line.exact_real`. A rounding check («arrondi à 0.01») is not named by any id. `need:tpl.numbers` mentions approximations, but it is for 1ère/2ème number skills.
- **Residuals** (sta-3 3a to 3c: e = y − (ax + b), their sum 0, the largest) are not in the list of `need:tpl.stats_two`. I used `need:tpl.stats_two` with a note.
- **Arithmetic proofs whose identity is an n line.** «2^(3(n+1)) − 1 = 8(2^(3n) − 1) + 7», «4(n + 2) − (4n + 5) = 3», n = 2k + 1 ⇒ n² = 2(2k² + 2k) + 1 can be checked today by `have:line.expr_n` (letters n, k). The divisibility claim around them needs `need:engine.arith`. The letters q, p, a, b, r, s, x, y of the papers are `need:line.letters` (rule 18). Only n, k and m are whole-number letters today.
- **Powers in arithmetic.** `have:line.calc` refuses powers. 360 = 2³ × 3² × 5 and 2¹¹ − 1 = 2047 are readable only by `have:line.count` (power key). I listed `line.count` there. The template is still `need:tpl.integers_basic`.
- **Bases**: hex digits A to F and the (…)₂ / (…)₁₆ notation are neither in the parser nor on the pad. I folded them into `need:tpl.integers_basic`, which names «numeration bases (Info)». If B2 builds it, it needs its own keys.
- **Logic**: «compléter par ⇒, ⇐ ou ⇔» could be judged by comparing truth sets of the two sides (the ⇔ engine already computes truth sets in x). I mapped it `need:tpl.logic`, plus the existing pieces each sub-question uses (`proof.true_false`, `fn_equiv`).
- **Contraposée** has no proof shape or reason card. I used `have:proof.chain` with picked claims, plus `need:tpl.logic` in the logic exercise.
- **Systems**: Cramer (D, Dx, Dy) are plain calc lines, but no template holds the system. I used `need:line.system` for all system questions and added `need:tpl.matrix` only where the paper asks for the matrice complète or the Gauss pivot.
- **No subject tag** for statistics, logic or systems (`EXERCISE_SUBJECTS`): plumbing, as the capability list says.

## `have:` ids that do not quite match the list

- `have:tpl.num_repeat_law`: «P(X = k) for a number k» covers only k = 0, 1 or 2 (`num_repeat_law: k is 0, 1 or 2`), and n is always a letter. A fixed n = 3 with «all three» or «at least one» is `binomial_extreme` instead, which takes n from 2 to 6 only.
- `have:tpl.urn_exactly_j` / `have:tpl.urn_at_least_one`: two colours only, without replacement (`order` ordered or unordered). A third colour must be folded into «the others» (pro-3: menthe against 5 others). The list does not say «two colours».
- The rest matched what the list says.
