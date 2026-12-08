# Pack E «sequences»: build plan

Pack E of `docs/content/MISSING_PIECES.md` (D128, phase B). Shared pieces only, no exercise. Written 2026-12-08 from the code on `probability-v2` (packs 0, A, B1 committed in 0b43e55; packs C and M are built at the same time in the same folder).

The map rows each piece must serve are the 190 rows of `docs/content/b1/*.json` whose `needs` hold one of the pack's ids: `engine.sequences` (118), `line.sequence` (127), `tpl.sequence_basic` (87), `tpl.sequence_study` (31), `line.limit_n` (32), `comp.SequenceExplorer` (1). They sit in 31 exercises: 2ème (`2s-suar-*`, `2s-suge-*`), 3ème (`3sab-sui-*`, `3sab-lsu-*`, `3sab-stsi-s-*`) and Bac (`4sab-sui-*`, `4sab-bac-*`, `4s-aa-bac-*`, `4sab-int-*`). Section 8 says which rows each piece serves and which stay missing.

Every truth below comes from `src/engine`; no LLM judges a line, and no content value is trusted. Every template argument is checked when the graph is built: a wrong term, a false induction claim, a wrong ratio throws (EngineError) and cannot reach a student. Every new argument and field is optional, so existing exercises build the same graph.

## 0. The idea: a sequence line is read as a line the board already judges

A student writes uₙ, uₙ₊₁, vₙ, u₀ in his lines. On the pad and in the text of a line, a term is a **named group with its index**: `u(n)`, `u(n+1)`, `v(n)`, `u(0)`. The editor already has named groups (f(x)), and `u` and `v` are already name letters; `w` and `S` are added. So the pad needs no new structure: the step's terms are chips (`u(n)`, `u(n+1)`, `v(n)` …) like the f(x) chip, and n takes the x key's place.

Before a line is judged, its terms are **put in** (`src/method/sequenceTerms.ts`, `expandTerms`), in one of two readings chosen per step:

- **«free»** (the recurrence substituted, any identity or bound proved «pour tout n»): uₙ is a real letter x sampled on the set where uₙ lives (`on`: the bound proved before, e.g. ]0 ; +∞[; default the hull of the first 60 terms). uₙ₊₁ is f(x), uₙ₊₂ is f(f(x)), vₙ = g(uₙ) is g(x), vₙ₊₁ is g(f(x)). An explicit sequence in n puts its formula in, with n a whole letter. So «uₙ₊₁ − 2 = (2 − uₙ)/(uₙ + 1)» becomes an expression line in x, judged by `judgeExprLine` exactly as today, and «uₙ₊₁ > 0 for uₙ > 0» becomes a relation claim on I, judged by `holdsOn`.
- **«terms»** (formulas in n: a general term, a sum, uₙ in terms of vₙ): each term with an index n + c becomes a constant letter whose value, at each n of the grid (n₀ … n₀ + 8), is the engine's term. The line is checked at each of those n (`checkEquivalence` with `cases`, the B1 mechanism of constants).

A term with a whole-number index (u₀, u₁, v₀) is put in as its exact value in both readings: the engine composes f's text (`u₂ = f(f(3))`), so √ and fractions stay exact.

The hook in shared code is one optional field on each spec, `terms`, and three lines at the top of each judge: `judgeExprLine` (exprLine.ts), `judgeRelationLine` (relationLine.ts), `judgeLimitLine` (limitLine.ts). With no `terms`, nothing changes.

## 1. `engine.sequences` (fills `src/engine/sequences.ts`)

A **system** of named sequences, as content writes it (all optional except what a name needs):

```json
"sequences": {
  "u": { "u0": "3", "f": "(x+4)/(x+1)" },
  "v": { "of": "(x-2)/(x+2)" },
  "S": { "sum": "v" },
  "w": { "expr": "2n+3", "start": 1 }
}
```

- `f` in x (and n for uₙ₊₁ = e^(−n)uₙ), `u0` its first term (at `start`, default 0);
- `expr` an explicit formula in n;
- `of` a sequence defined from u (`vₙ = g(uₙ, n)`, x is uₙ; `base` names another sequence than u);
- `sum` the partial sums Sₙ = Σ from `from` to n of another sequence.

What the engine gives (pure functions, no React, no content):

| function | what it says |
|---|---|
| `makeSystem(defs)` | reads and checks the definitions (every expression parses with the safe parser; a recurrence's first term is defined) |
| `termText(sys, name, k)` | the exact text of the term of index k (f composed k times, AST substitution): `u₂ = 23/11` reads exactly, `√(3√7 + 4)` stays a radical |
| `termValue` / `termExact` | the float value at any n (iterated, up to 20 000), and the fraction when it is one |
| `natureOf(sys, name)` | arithmetic (r), geometric (q) or neither, on the first 12 terms, exact on fractions |
| `monotonyOf(sys, name)` | increasing / decreasing / constant / neither, strict or not, on the first 60 terms |
| `heredity(f, hyp, claim)` | the step of an induction: f maps the hypothesis set into the claim set, checked at 200 samples of the hypothesis interval (and n on its grid when f has n); a counterexample when not |
| `limitProbe(valueAt)` | the limit of a sequence along n = 2⁵ … 2¹⁴: +∞, −∞, a finite value, or undetermined; `confirmsLimit(valueAt, L)` says if L is the limit (the error must shrink by a quarter at each doubling or be below 10⁻⁹, so 0,6667 is never taken for 2/3) |
| `fixedPoints(f, I)` | the solutions of f(ℓ) = ℓ on I (sign changes of f(x) − x, refined) |

**Correctness.** Exact rational arithmetic where the terms are fractions; floats elsewhere, compared at 10⁻⁹ relative. The probes are numeric evidence, so the template refuses content whose claim fails them; a student's line is judged by the same functions.

## 2. `line.sequence`: uₙ, uₙ₊₁, Σ in lines

**What he types.** Lines with the step's terms, from chips: «uₙ₊₁ − 2 = (uₙ + 4)/(uₙ + 1) − 2 = (2 − uₙ)/(uₙ + 1)», «vₙ₊₁ = … = −(1/3)vₙ», «vₙ = (1/5)(−1/3)ⁿ», «Sₙ = v₀(1 − qⁿ⁺¹)/(1 − q) = (3/20)(1 − (−1/3)ⁿ⁺¹)», «uₙ₊₁ − uₙ = −(uₙ² − uₙ − 4)/(uₙ + 1)».

**Args** (every line step): `ref` (what the step asks, in terms: `"v(n+1)"`, `"u(n+1)-u(n)"`), `goals` (printed forms, in terms), `finals` (the step ends when the last side is written with these terms only: `[["v(n)"]]` for «vₙ₊₁ = q vₙ», `[[]]` for a formula in n alone), `mode` (`"free"` | `"terms"`), `on` (free: where uₙ lives), `given`, `knownWrong`, `label`.

**Judged by.** `judgeExprLine` on the line with its terms put in: each side equal to the one before (`checkEquivalence`, samples in x on I or at the n of the grid). A known wrong line is its slip. Finished as said by `finals` / `goals`; with `given`, the goal copied with no calculation is `skipped` (D99), as today.

**Σ.** Sums are written through the sum sequence (Sₙ) and the closed form; the student does not type Σ (it is on the copy only). Writing «v₀ + v₁ + … + vₙ» needs `new:line.sum_terms` (pack B1 left it): not in this pack.

**Pad.** The step's term chips (`u(n)`, `u(n+1)`, `v(n)`, `v(n+1)`; `u(0)` when a line uses it), n in the x key's place, the usual « f(x) », « 123 », « Fonctions » layers; relations on a claim step, lim on a limit step. graph.ts `notationOf` gives `terms` and `realLetters: ["n"]`; `LineEntry` shows the chips (`termTiles`, pieces.ts).

## 3. `line.limit_n`: lim as n → +∞

**What he types.** «lim vₙ = 0», «lim Sₙ = lim (3/20)(1 − (−1/3)ⁿ⁺¹) = (3/20)(1 − 0) = 3/20», «lim uₙ = lim 2(1 + vₙ)/(1 − vₙ) = 2», «lim (3/4)ⁿ = 0». The lim head is the editor's lim (written `lim(x→+∞)` or `lim(n→+∞)`, or with an empty point); any other point is «Le mauvais point».

**Args.** On `seq_lines` step `kind: "limit"`: `target` (in terms or in n: `"S(n)"`, `"(1/5)(-1/3)^n"`), `value` (optional; the probe's value must equal it), `given`, `lemmas` (parts whose limit he may write), `valueSlips`.

**Judged by** a small sequence judge behind `judgeLimitLine` (`LimitSpec.sequence`): a lim side's body is read in «terms» (so uₙ, vₙ, Sₙ are the engine's values at every n); it continues the target when equal to it (or to his last body) at n = 0 … 15 and at 40, 80; another body with a limit is a lemma (right on the way, never the end). A value side after a lim side is checked by `confirmsLimit`; value sides chained by "=" must be equal; ±∞ swapped is `inf_sign`; an expression in n with no lim is `lim_dropped`. Finished on the target's value after a lim side of the target (with `given`, only after some work).

The real-variable limit engine is not used: it cannot read (−1/3)ⁿ or (−1)ⁿ, and n is whole.

**Theorems** (comparison, gendarmes, monotone convergence, suites adjacentes) are reason cards and picks, as in every proof chain; their premises are lines (claims in «free», limits here).

## 4. `tpl.sequence_basic`: arithmetic and geometric

Template **`seq_basic`**. Args: `sequences`, `name` (the sequence asked, often the auxiliary v), `nature`: `"arithmetic" | "geometric"` (confirmed by `natureOf`), `ratio` / `difference` (optional, confirmed), `ask`: a list of cards among:

| card | he types | judged by |
|---|---|---|
| `relation` | vₙ₊₁ written down to q·vₙ (or vₙ + r): «vₙ₊₁ = (uₙ₊₁ − 2)/(uₙ₊₁ + 2) = … = −(1/3)vₙ» | a free line, ref `v(n+1)`, `finals [["v(n)"]]` |
| `first` | v₀ = (3 − 2)/(3 + 2) = 1/5 | an exact line, ref the engine's v₀ |
| `general` | vₙ = (1/5)(−1/3)ⁿ | a «terms» line, ref `v(n)`, finished on a formula in n alone |
| `sum` | Sₙ = … = (3/20)(1 − (−1/3)ⁿ⁺¹) (`goal` the printed form, optional) | a «terms» line on the sum sequence, built by the template |
| `term` | a term vₖ (`k`), or the rank of a given value | an exact line |

The nature pick («géométrique de raison −1/3») and the formulas' reason cards are content.

Template **`seq_terms`** (the first terms of any sequence, also «neither» cases): `ask: [1, 2]` gives cards `term1`, `term2`… each an exact line with the earlier terms as chips («u₂ = (u₁ + 4)/(u₁ + 1) = 23/11»).

## 5. `tpl.sequence_study`: monotony, bounds, limits, récurrence

### 5.1 Récurrence (`seq_induction`)

Proofs by récurrence are written with the proof chain shape `induction` (`src/proof`, `have:proof.induction`): init, the hypothesis card `hr`, heredity steps, conclusion. Each line claim of the chain names a card of this template:

| card | he writes | judged by |
|---|---|---|
| `init` | «u₀ = 3 > 0» | a claim between numbers (`NumbersSpec`), u₀ put in exactly |
| `heredity` | from the hypothesis on uₙ to the claim on uₙ₊₁: «uₙ + 4 > 0 et uₙ + 1 > 0», «uₙ₊₁ = (uₙ + 4)/(uₙ + 1) > 0» | a relation claim in «free»: lhs uₙ₊₁ = f(x), rel and rhs from the claim, on I = the hypothesis set. Every true intermediate claim on I is a right line on the way; the claim on uₙ₊₁ ends it (after work: `given`) |
| `heredity2` | the second half of a double bound (0 ≤ uₙ < 2): the other relation | the same, second relation |

Args: `sequences`, `name`, `claim` (`"u(n) > 0"`, `"0 <= u(n) < 2"`, `"u(n) >= 1"`: one or two relations between u(n) and numbers or constants), `from` (n₀). **At build the engine checks the whole proof:** u(n₀) satisfies the claim (init), `heredity(f, I, I)` holds (f maps I into I at 200 samples; n on its grid when f has n), and the first 60 terms satisfy it. A false claim throws.

This is «checked by the engine over sampled n» and more: the heredity is checked over sampled values of uₙ in the hypothesis set, which is what the step proves.

Left out: a claim with n on both sides (uₙ ≥ α + n f(α), |uₙ − 2| ≤ (1/3)ⁿ). Its hypothesis set moves with n; the init and the trajectory are checked, but the heredity line is a «terms» relation, which the relation judge does not read yet (section 8).

### 5.2 Monotony (`seq_monotony`)

Cards `difference` (uₙ₊₁ − uₙ written down to a form whose sign is seen: a free line, `goal`), `sign` (the claim «uₙ₊₁ − uₙ ≥ 0» on I: a free relation claim), `conclusion` (pick). Args `sequences`, `name`, `direction` (`"increasing" | "decreasing"`, confirmed by `monotonyOf` and by the sign claim on I), `on`, `by: "ratio"` (uₙ₊₁/uₙ against 1 for a positive sequence), `goal`.

### 5.3 Limits (`seq_lines` step `kind: "limit"`, section 3) and the fixed point

A monotone bounded sequence: the theorem is a pick; ℓ = f(ℓ) is solved as a ⇔ chain in x on I (`fn_equiv`, f(x) = x), and the template's `fixed` card checks with `fixedPoints` that the content's ℓ is the only one on I. Writing it in the letter ℓ needs a new letter on the pad and in the parser: left for later (section 8).

As built: template **`seq_limit`** has the two cards `fixed` (args `fixed: {name, on, goals}`; the engine also checks that the sequence tends to that point) and `limit` (args `target`, `value`, `valueSlips`, `given`, as a `seq_lines` limit step).

### 5.4 Generic steps (`seq_lines`)

Like `int_lines` and `letter_lines`: cards `step1` … `step8`, each step `kind: "line" | "value" | "claim" | "limit"` with the args of sections 2 and 3. A `claim` step is a relation claim in «free» on `on` (`"u(n+1)-u(n) <= 0"`, `"0 < 1-e^(-u(n))"`). Every step is checked at build. This serves the rows whose shape no named template covers (identities of 3sab-*, the encadrements of 4sab-bac-se-sui).

## 6. `comp.SequenceExplorer`: mockup only

A new screen: not built. Two or three mockups in one static HTML file (scratchpad), for the owner's yes. Only `3sab-sui-1` B1c (cobweb) needs it.

## 7. Shared files touched (small, targeted edits)

- `src/method/exprLine.ts`: `ExprSpec.terms` and the hook in `judgeExprLine` / `equalsRef`.
- `src/method/relationLine.ts`: `terms` on `Common`, the hook in `judgeRelationLine`.
- `src/method/limitLine.ts`: `LimitSpec.sequence`, the hook in `judgeLimitLine`.
- `src/method/graph.ts`: `notationOf` gives `terms` and n for a sequence step; `StepNotation.terms`.
- `src/lesson/worksheet/pieces.ts` + `src/app/screens/hybrid/LineEntry.tsx`: the term chips.
- `src/lesson/lines/editor.ts`: `w` and `S` join the name letters.
- `src/method/library.ts`: one import line. i18n: node names (fr, ar-TN; derja marked for teacher reading).

New: `src/engine/sequences.ts`, `src/method/sequenceTerms.ts`, `src/method/sequenceLimit.ts`, `src/method/templatesSequence.ts`, `src/method/packE.test.ts`.

## 8. Rows served, and what stays missing

Served after the pack (to flip once the coordinator runs `gaps.py`): every row whose only E needs are terms, nature, general term, geometric / arithmetic sum, an identity substituting an autonomous recurrence, an induction bound with numbers, monotony by the difference, a limit of an explicit or computed sequence. The result note lists them row by row.

Stays missing, by design of this pack:
- Σ typed term by term (`new:line.sum_terms`);
- sequences defined by integrals (Iₙ, Kₙ: pack D, `line.integral`), and n·Iₙ limits;
- claims in uₙ and n together in a heredity (|uₙ − 2| ≤ (1/3)ⁿ, uₙ ≥ α + n f(α));
- the letter ℓ in lines (the fixed point is solved in x);
- relations judged along the trajectory («terms» claims);
- whole-number reasoning on factorials (4sab-sui-3 4a/4b);
- trigonometric closed forms (3sab-sui-3 3b, 4a: `tpl.trig`, pack F);
- the cobweb (SequenceExplorer, mockup first) and points (n, uₙ) placed in a repère (PointPlacer, pack G).
