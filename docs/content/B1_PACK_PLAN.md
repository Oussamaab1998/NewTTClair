# Pack B1 «letters and sets»: build plan

Pack B1 of `docs/content/MISSING_PIECES.md` (D128, phase B). Shared pieces only, no exercise. Written 2026-12-07 from the code on `probability-v2` (Pack 0 and pack A built, uncommitted).

The map rows each piece must serve are the rows of `docs/content/b1/*.json` whose `needs` hold the piece's id (262 rows for letters, 97 for sets, 65 for param, 19 for relation_const), plus the `extend` rows on β and on claims between constants.

Every truth below comes from `src/engine`; no LLM judges a line. Every new argument is optional: an exercise that does not use it builds the same graph as before.

## 0. What all four pieces share

Today a line has one real letter, x (`ExprSpec.variable: 'x'`), or whole-number letters n, k, m. The parser reads only single ASCII letters, so it cannot read α, β, λ, θ.

- **Parser** (`src/engine/expression/parse.ts`): a Greek letter may be a variable when the caller names it (α β γ δ θ λ μ ω; never π). `toLatex` writes it `\lambda`.
- **Sampling** (`equivalence.ts`, `checkEquivalence`): already takes `variables`. New, optional: `ranges` (a sample range per letter), `whole` (a letter that takes whole values only) and `cases` (the values of the exercise's constants: every sample is read in every case).
- **Expression lines** (`src/method/exprLine.ts`): `ExprSpec` gets, all optional:
  - `vars`: the line's letters, as the paper writes them: `[{ name: 'a' }, { name: 'b' }]`, `[{ name: 'x' }, { name: 'm' }]`, `[{ name: 't', on: … }]`, `[{ name: 'n', whole: { min: 1, max: 12 } }]`. Absent: x, as today.
  - `names`: printed functions (`{ f: 'x^2/(x^2+1)' }`), so `f(a) − f(b)` reads.
  - `constants`: the exercise's constants (section 1).
- **Keys**: a line's letters replace the x key on the «f(x)» layer (one letter), or go on their own row (two or more). New editor symbols a b c d p q r s t y z h and α β θ λ μ, each with its spoken name (fr, ar-TN). The pad shows only the letters of the step.
- **One new template, `letter_lines`**: the idea (a pick), the lines from `ref` down to `target` / `goals` in the step's letters and constants (an expr node), the conclusion (a pick). Args `letters`, `constants`, `names`, `ref`, `target`, `goals`, `given`, `knownWrong`, `label`, `derivativeOf`.

## 1. `line.relation_const` (with β)

**What he types:** lines on a constant the exercise defines: «α³ + 4α = 2, so α = 2/(α² + 4)», «f′(β) = e^(−β) g(β) = … = 1 + β», «1/φ² = 2 − φ», «a² + b² = (a + b)² − 2ab = 19». And claims between numbers with no x: «0 < 3/2 − √2 < 0,1».

**Args:**
- `constants` on `letter_lines` (and on the ⇔ / claim templates): `{ "α": { "g": "x^3+4x-2", "interval": [0, 1] } }` (the one zero of g on [a, b], `rootIn`), `{ "φ": "(1+sqrt(5))/2" }` (an exact value), or `cases: [{ "a": "(5+sqrt(13))/2", "b": "(5-sqrt(13))/2" }, { "a": …, "b": … }]` when the paper knows a and b only by their sum and product. A line is right only when it holds in every case, so a − b = √13 is refused there (it holds in one case only).
- New template **`num_claim`**: a claim between numbers, `claim: "0 < 3/2 - sqrt(2) < 0,1"` (one or two relations), with optional `constants`. Its line is a chain of numbers joined by = < ≤ > ≥; each link is decided by `numbersRelate` (exact on rationals, else floats decided only beyond 10⁻⁹; too close is «undetermined»). It is finished when his chains show every relation of the claim.
- β (Pack 0, 0.7): `fn_encadrement` takes `constant: "β"` (default α). The β key replaces α on that step's pad; «a < β < b» is judged as α is today.

**Judged by:** `checkEquivalence` with `cases` (expr lines), `numbersRelate` (claims), `rootIn` / `sideOfRoot` (β).

## 2. `line.letters`

**What he types:** lines in the paper's letters: an identity in a and b («f(a) − f(b) = 2(a − b)(a + b)/((a² + 1)(b² + 1))»), a polynomial in t, a ⇔ chain in one letter («15e^(−k) = 9 ⇔ k = ln(5/3)», «4m − 8 = 4 ⇔ m = 3»), a claim for every t of I.

**Args:**
- `letter_lines` with `letters` (one or several real letters, each with an optional `on`).
- `fn_equiv` and `fn_relation` take `variable: "k"` (one real letter in place of x). The relation engine already takes a variable; the reader and the content checks now pass it on.

**Keys:** the letters of the step (section 0).

**Judged by:** samples in every letter (`checkEquivalence`), `sameTruthSet` / `holdsOn` in the letter.

**Left out on purpose:** capital letters as unknowns (L, X, Y, I, J): the line reader keeps capitals for its own use; those rows stay `missing`. Claims in two letters under a condition (0 ≤ a < b ≤ 3 ⇒ …) need sampling under a constraint: not in this pack.

## 3. `line.solution_set`

**What he types:** the end of a ⇔ chain as a set: «x = 0 ou x = 6», «x ≤ −2 ou x ≥ 4», «x ∈ [−3 ; 1]», «S = {−6 ; 0 ; 6}», «S = ]−∞ ; −3] ∪ [0 ; +∞[», «S = ∅».

**Engine:** new `src/engine/intervals.ts`. It reads the set notation (braces with «;», intervals with ]…[ and «;», ∪, ∅, ℝ, ℝ \ {…}) into a finite union of intervals and points in the line's letter, and gives it to the truth-set engine as a statement «x ∈ S». `sameTruthSet` takes, besides a chain, a statement «P ou Q ou …» (true where one part is true; boundaries of every part). So each ⇔ to a set, or to «… ou …», is checked like any ⇔ today.

**Args:** `fn_equiv` gets `set: true`: the chain is finished when his last statement is a solved form (a set, «x ∈ set», «S = set», or «x = a ou x = b» with numbers a, b), with the truth set of the start. Its `goals` may also be written in set notation.

**Keys:** a row «ou ∈ { } ; [ ] ∪ ∅ ℝ S» on a step with `set: true`, nowhere else. The editor treats these as plain symbols (no new structure), and intervals use «;» as Tunisian books do (the comma stays the decimal comma).

**Left out:** «D = ℝ \ {…}» as a domain line (its check is the complement of a truth set): it stays a pick after the checked chain (rule 16).

## 4. `line.param`

**What he types:** x and a parameter on one line: «f′(x) = 3ax² + b», «F(x) = (ax² + bx + c)√(x + 1)», «xˢ − 1 = (x − 1)(…)» with s whole, and a limit in x whose value has the parameter: «lim(x→4⁻) (mx − 8) = 4m − 8» (the pilot `3s-aa-lim-4`).

**Args:**
- `letter_lines` with `letters: [{ "name": "x" }, { "name": "m" }]` (or `{ "name": "n", "whole": { "min": 1, "max": 12 } }`), sampled in both. `derivativeOf`: the ref is checked to be the derivative in x of that expression at sampled values of the parameters.
- `fn_limit_lines` takes `param: { "name": "m", "values": [ … ] }` (default: three values chosen away from 0 and ±1): the graph builds one limit spec per value (each confirmed by the limit engine), and his line is judged at each value with m replaced by it. It is right only when it is right at every value; the verdicts that disagree are his line being right for one m only, reported as wrong.

**Keys:** x and the parameter's key; lim keys as today.

## Order and checks

Order: relation_const (with β), letters, solution_set, param. After each: `npm run typecheck`, `npm run lint` on the files touched, `npx jest src/method src/engine src/lesson src/content`.

## Screen changes

None beyond keys on the pad: new letter keys, the β key, and the set keys. As built, the set keys are two rows (six keys each fit a row: «ou» ∈ S ∅ ℝ ∞, then [ ] { } ; ∪) under the relations row of «f(x)», on a `set: true` step only; ℝ \ {…} reads but has no key. No exercise uses any of them until content asks for it.

Built 2026-12-07 as planned, plus `fn_limit_lines` `variable` (a lim line in λ or h, same pattern as `param`). Result and what was left: MISSING_PIECES.md section 4, «Pack B1 result».
