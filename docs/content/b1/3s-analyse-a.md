# B1 map: 3s-analyse-a (3ème: généralités, continuité, limites, asymptotes, nombre dérivé; four sections)

Written 2026-12-07 against the board on `probability-v2` (after 5fc1149). Index: `docs/exercises/index/3s-analyse-a.json`. Mapped: the 20 entries whose source is not `app:` (the 6 `app:` entries are skipped). Map: `docs/content/b1/3s-analyse-a.json`, 167 questions. `python3 -I tools/content/gaps.py` reports no error for this file.

How I judged `have:`: I read `templatesFunction.ts`, `templatesLimit.ts`, `templatesRelation.ts`, the value-line keys in `src/lesson/worksheet/keys.ts`, the parser README, and the template args of the built 3ème exercises `3s-se-generalites-ex1`, `3s-se-continuite-ex1`, `3s-se-limites-continuite-ex1`, `3s-se-asymptotes-ex1`/`-ex2`, `3s-se-etude-fonctions-ex1`, `3s-se-fonction-derivee-ex1` and `3s-se-nombre-derive-ex1`/`-ex2`. When one of these built exercises already plays a question shape the same way, I marked it `have:`. The notes name the exercise.

## Counts by status

| status | questions |
|---|---|
| ok | 98 |
| extend | 18 |
| missing | 51 |
| **total** | **167** |

By exercise:

| exercise | ok | extend | missing | missing ids |
|---|---|---|---|---|
| 3s-aa-gen-2 | 5 | 1 | 3 | new:key.floor, line.system |
| 3s-aa-gen-3 | 2 | 0 | 9 | tpl.curve_read, line.solution_set |
| 3s-aa-gen-4 | 4 | 0 | 0 | none |
| 3s-aa-gen-5 | 6 | 1 | 5 | line.letters, line.solution_set, tpl.curve_read |
| 3s-aa-cont-2 | 4 | 3 | 0 | none (plain values, β) |
| 3s-aa-cont-3 | 3 | 1 | 6 | tpl.curve_read, line.relation_const, line.letters |
| 3s-aa-cont-4 | 4 | 0 | 0 | none |
| 3s-aa-cont-5 | 4 | 2 | 3 | line.param, line.letters |
| 3s-aa-lim-2 | 5 | 1 | 4 | line.param, line.letters, line.system |
| 3s-aa-lim-3 | 5 | 0 | 0 | none |
| 3s-aa-lim-4 | 6 | 0 | 2 | line.param, line.letters |
| 3s-aa-lim-5 | 3 | 0 | 4 | new:key.floor, line.param, line.letters |
| 3s-aa-asy-3 | 0 | 3 | 6 | tpl.curve_read |
| 3s-aa-asy-4 | 8 | 0 | 0 | none |
| 3s-aa-asy-5 | 9 | 1 | 0 | none (f(0) as a plain value) |
| 3s-aa-asy-6 | 9 | 1 | 0 | none (rewriting valid only for x < 0) |
| 3s-aa-nd-3 | 1 | 3 | 3 | tpl.curve_read, line.letters |
| 3s-aa-nd-4 | 7 | 0 | 1 | line.letters |
| 3s-aa-nd-5 | 4 | 0 | 5 | line.letters, line.solution_set, tpl.fn_value |
| 3s-aa-nd-6 | 9 | 1 | 0 | none (a, b, c by identification) |

The analysis board covers this unit well. Limits, conjugates, asymptotes, positions, one-sided rates, half-tangents, TVI and parity are `ok` almost everywhere. What is missing comes from four things:
- graph-reading exercises (gen-3, cont-3 A, asy-3, nd-3);
- a parameter m or a inside a limit;
- 3ème proofs written with general letters a, b, h («Soit a < b», «en revenant à la définition en a»);
- the partie entière.

## The missing ids used most

| id | questions | exercises |
|---|---|---|
| `need:tpl.curve_read` | 21 | 5 |
| `need:line.letters` | 16 | 9 |
| `need:line.param` | 9 | 4 |
| `new:key.floor` | 5 | 2 |
| `need:line.solution_set` | 5 | 3 |
| `need:line.system` | 2 | 2 |
| `need:line.relation_const` | 2 | 1 |
| `need:tpl.fn_value` | 1 | 1 |

`new:key.floor`: the partie entière E(x) in the parser, the pad and the engine (lines, limits and cases with E). Used by gen-2 3b, 3c and lim-5 3a, 3b, 3c.

Why there are so many `need:line.letters`: 3ème proves monotony by the rate (f(b) − f(a))/(b − a) in a and b, and «dérivable en a» with general a and h, because there is no derivative yet. The paper's letters are kept (rule 18). Where the paper does not impose a letter (nd-5 3a, nd-6 5a), I mapped the question in x, so it is `ok`.

`need:line.param` and `need:line.letters` come together for «déterminer m (ou a) pour que f soit continue en 1»: the lim line holds x and m, then the equation in m stands alone. `3s-se-continuite-ex1` A2 plays this today with a value card for m, which rule 6 does not accept.

## Buildable today (every question ok)

- `3s-aa-gen-4`: QCM (domain, parity, minimum, monotony)
- `3s-aa-cont-4`: QCM on continuity
- `3s-aa-lim-3`: limits at a real, a for continuity
- `3s-aa-asy-4`: limits at the bounds, asymptotes, position

Only `extend` is left in these four (no `need:`):
- `3s-aa-cont-2`: plain values f(0), f(1); β named in fn_encadrement;
- `3s-aa-asy-5`: f(0) as a plain value;
- `3s-aa-asy-6`: a rewriting valid only for x < 0;
- `3s-aa-nd-6`: a, b, c by identification.

The `extend` pieces, grouped:
- **Plain values f(a)** away from an extremum (6 questions: cont-2 3a, 5a; cont-3 B2a; cont-5 3c; asy-5 1a; and 6b of nd-5 as `need:tpl.fn_value`). Today the workaround is fn_variation `at`/`top` (`3s-se-continuite-ex1`). `need:tpl.fn_value` would make it a clean step. Most of these are the values before a TVI.
- **fn_rewrite has no interval** (`on`): gen-5 2a (x|x| − 6x = x² − 6x for x ≥ 0), asy-6 3a (a form valid for x < 0). fn_relation already checks its `rewriteGoals` on the interval, so the same arg on fn_rewrite would close both.
- **Double inequality** 0 < f(x) < c (cont-5 2b, lim-2 4b): fn_relation takes one relation.
- **A hidden annex expression** (asy-3 2a to 2c, nd-3 3, 4b, 4c): limits by operations on the read limits, and tangents from read slopes. fn_limit_lines (with `lemmas`) and fn_tangent could compute them from the teacher's expression. But the analysis templates print their function as piece chips, so a «hidden» option is needed.
- **β** (cont-2 5b): fn_encadrement writes α. The paper also argues with f(x) = 4 rather than g = x³ + x − 5.
- **Identification of a, b, c** (nd-6 3a): played by fn_rewrite to the printed form, as `3s-se-asymptotes-ex1` B1. The identification itself is in `need:tpl.polynomial`.
- **Unknown f in a functional relation** (gen-2 1a): only the substituted side can be a line.

## What does not fit the scheme, and `have:` ids that differ from the list

- **`need:tpl.analysis_small` overlaps with `have:tpl.fn_limit_lines` at 3ème.** The list puts «one-sided derivatives and demi-tangentes, continuity / derivability at a junction» under `need:tpl.analysis_small`. The built 3ème exercises already play them, as one-sided lim lines on each piece (`side`, `body: (f(x) − f(a))/(x − a)`), fn_tangent per piece for the half-tangents, and picks for «point anguleux» or «demi-tangente verticale» (`3s-se-nombre-derive-ex1`, `-ex2`, `3s-se-limites-continuite-ex1`). I mapped these as `have:` and did not use `need:tpl.analysis_small` in this unit. B2 may want to narrow that id to f″, convexity, inflection and the other infinite branches.
- **`have:line.limit` accepts limit values that are not fractions.** For example `value: "sqrt(6)"` in `3s-se-limites-continuite-ex1`. Rule 19 applies to value lines only, so a limit of √3 stays `have:`.
- **fn_variation `at` / `top` is not checked as an extremum.** Built content uses it as a plain value step at any point (f(1) = √(1 + 3) = 2 in `3s-se-continuite-ex1`). The list describes it as «the value at the top point» only.
- **The value-line pad (`have:key.reals`: e, powers, ln) has no √ key.** Built `topForms` such as `sqrt(1+3)` therefore cannot be typed. The student can only write the number. This is minor, but it matters for 3ème values written with radicals.
- **QCM questions** (gen-4, cont-4) are mapped by their justification; the answer letter is the pick.
- **Graph-reading questions:** a conjecture of parity (gen-3 2) and the rule for |f| (gen-3 8a) are sentences, so they stay `ok` with cards and FunctionPlot. Values, limits, counts and intervals read on the curve are `need:tpl.curve_read`.
- **Abstract functions** (gen-4 4, cont-3 C with φ continuous on [0, 1]): no engine can check a claim on an unknown function. gen-4 4 is a pick with reasons. cont-3 C needs `need:line.letters` for φ(0) and φ(1).
