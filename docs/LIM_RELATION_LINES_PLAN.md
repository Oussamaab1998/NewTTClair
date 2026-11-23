# Limit lines and relation lines (plan)

Status: **approved by the owner 2026-11-23 («Yes, build it», every default of §6; order: relations, then limits; screenshots at each milestone instead of a stop)**. Plan written 2026-11-22. Nothing is built and no source file changed. The owner chose items 1 and 2 of « Next notation » in `docs/WRITING_KEYPAD_PLAN.md`:
- « Relations and chains: <, ≤, >, ≥, ⇔ »;
- « lim with x → a and ±∞ ».

The rule from that plan holds throughout: **a key is shown only when the engine can judge a line that uses it.** So each key below comes with its judge. The keys appear only on the steps whose graph node has that judge.

Read with: `CLAUDE.md`, D97 (keypad), D98 (voice), D99 (a known goal needs its calculation), D100 (« Ma copie »), D107 (the read-back of a right line), `src/method/exprLine.ts`, `src/lesson/lines/editor.ts`.

---

## 0. What exists today, and what it means for this plan

- **The editor.** `editor.ts` has `sym`, `frac`, `pow`, `group` (optionally `fn`), `choose` and `hole`.
  - `=` lives at the top level only: typed in a slot, it leaves every structure. `serialize` keeps every slot in parentheses (`C((n),(r))`, `ln(…)`, `^(…)`). `toLine` is the engine's string. `deserialize` reads back only what the editor wrote.
- **The safe parser** (`src/engine/expression/parse.ts`) refuses all the new notation today. Probe run 2026-11-22:
  - `lim(x→+∞)x` gives `unknown_identifier`;
  - `+∞`, `x<1`, `x≤1`, `⇔`, `α` and `→` give `invalid_char`.
  - So a judge that does not know the new notation answers "unreadable". It never answers "right". The new readers take `lim`, `∞`, `α` and the relations apart **before** the parser, as the counting notation does today (`normalizeCounting`, the held letters in `lineChain.ts`). The parser itself does not change.
- **The evaluator is generic** (`evaluateWith(node, NumberSystem<T>, scope)`). So "∞-arithmetic" is one more number system over the same safe AST: the student's `1/(0 + ∞)` or `∞/∞`.
- **Line judges.**
  - `judgeExprLine`: each side equals the side before it at 12 nice points and 24 seeded random points in [−10, 10]. The relative tolerance is 1e-9, at least 6 points must be defined, and points within 1e-3 of `exclude` are skipped.
  - Its verdicts are `accepted{final, jumped}`, `skipped` (D99), `mismatch{at}`, `wrong{slip, where, parentheses}`, `undetermined`, `unchanged` and `unreadable`.
  - `frame.ts` maps them onto `LineOutcome`: `credit`, `support`, `mutation`, `expr_wrong`, `skipped`, `mismatch`, `unreadable`, `repeat`. The new judges reuse these outcomes, so the board, the solo sheet and «Mes erreurs» need almost no new branches.
- **Today's limit step (`fn_limit`, ex4 A2).**
  - Card `rewrite`: lines with x that rewrite f into a goal form, with no `lim`.
  - Card `limit`: a number line such as `0/(0+1)`, the parts' limits put in by hand.
  - Card `interpret`: a pick.
  - At build time the template checks the limit with one sample, f(40).
  - `src/engine/analysis.ts` already has `limitProbe`, `signChangeOf` (grid then bisection) and `toRational`. They are tied to registry ids (`FnId`), not to a parsed expression.
- **Rendering is already there.**
  - `src/lesson/math/latexSubset.ts` reads `\lim` with its limits under it, `\infty`, `\leq`, `\geq`, `\Leftrightarrow`, `<` and `>`.
  - `spoken.ts` says «limite».
  - The A2 « BUT » strip already shows `\lim_{x \to +\infty} f(x) = 0`.

---

## 1. How the student writes them

### 1.1 New editor pieces

| Piece | Node | Drawn | Where it may sit |
|---|---|---|---|
| `<` `≤` `>` `≥` `⇔` | `{ k: 'sym', v }` (`v` is one character: `<`, `≤`, `>`, `≥`, `⇔`) | as is, with wide spacing like `=` | **top level only**, like `=`: typed inside a slot, it leaves every structure first |
| `∞` | `{ k: 'sym', v: '∞' }` | ∞ | in a lim subscript, or in a side (a value `+∞`, or a form `∞/∞`) |
| `lim` | `{ k: 'lim', at: Node[], lock?: true }` | « lim » upright, with « x → » + `at` under it (smaller), as on paper | **first atom of a side only** |
| `α` (encadrement steps only) | `{ k: 'sym', v: 'α' }` | α | anywhere a number can be |
| `f(…)` name (open question 1) | `{ k: 'group', body, name: 'f' }` (a group with a name, like `fn`) | f(x), f(1,2) | anywhere a factor can be, only on steps whose function is printed |

**A lim covers the rest of its side.** This is how a student reads `lim f(x) = lim e⁻ˣ/(e⁻²ˣ+1) = 0`, and it needs no invisible "body" slot to edit:
- `lim e⁻ˣ/(e⁻²ˣ+1)` is the limit of the whole side.
- `2 lim f(x)` and `lim u + lim v` are not readable lines. `diagnoseLine` points at the lim with a new issue `lim_not_at_start`. Its derja sentence (« la limite » comes at the start of the side) is still to write, reviewed: false.

**One-sided limits** are written as on Tunisian copies: `x → 1⁺` and `x → 1⁻`. The marks are the superscript characters `⁺` and `⁻`, so they are symbols inside the subscript, not an attribute of the node.
- **Rule:** in the `at` slot, `+` or `−` typed **after** a number or a `)` writes `⁺` or `⁻`.
- `+` or `−` at the start of the slot is the sign of the point: `+∞`, `−1`.

**Other editor rules:**
- `→` leaves the subscript.
- ⌫ removes a lim in one piece, like a power, with a new change `remove_limit` for the undo chip.
- The relations are term and side edges, like `=`: `TERM_EDGE` and the side splitting in `sideOf` get them, so widen, wrap and the fraction key never cross them.

### 1.2 Serialize / toLine / deserialize

Both strings keep one shape: the head `lim(x→AT)` followed by the side.
- **`serialize`** (exact round trip, every slot in parentheses): `lim(x→` + `serialize(at)` + `)` + the rest of the side.
- **`toLine`** (what the engine reads): the same head with `toLine(at)`.
- The letter after `lim(` is the line's variable (`x`; later `n` for sequences, notation item 3).
- **`deserialize`** reads `lim(` + a letter + `→` before the symbols. This matches how `tan(` is read before t, a, n.
- `fromExpression(…, {line: true})` (copy the previous line, chips) holds a lim head aside, as `fromSide` holds `C(…)` and `!` aside today. It splits the line on every relation, not only on `=`.

| On paper | `toLine` (engine string) |
|---|---|
| lim_{x→+∞} f(x) = lim_{x→+∞} e⁻ˣ/(e⁻²ˣ+1) = 0 | `lim(x→+∞)f(x)=lim(x→+∞)e^(-x)/(e^(-2x)+1)=0` |
| lim_{x→1⁺} (2x+1)/(x−1) = +∞ | `lim(x→1⁺)(2x+1)/(x-1)=+∞` |
| lim_{x→+∞} eˣ/(1+e²ˣ) = ∞/∞ (F.I.) | `lim(x→+∞)e^(x)/(1+e^(2x))=∞/∞` |
| x ≥ 0 ⇔ eˣ ≥ 1 | `x≥0⇔e^(x)≥1` |
| f(x) − (2x − 1) = e⁻ˣ > 0 | `f(x)-(2x-1)=e^(-x)>0` (with the name group; without it, the expression of f) |
| 1,2 < α < 1,3 | `1,2<α<1,3` |

**Why these characters:**
- **Relations and `∞` are single characters** that the parser rejects, so no older judge can read them by accident.
- **`→` is not a relation character,** so a splitter on `< > ≤ ≥ = ⇔` never cuts a lim head. (`->` would have cut it at `>`.)
- **The splitter works at depth 0.** It cuts only outside parentheses, and every lim head is parenthesized.
- **Unicode in code:** these characters are written as `\u` escapes in TypeScript sources, as `√` is today. The bidi and special-space test only bans bidi controls and special spaces, but escapes keep the style uniform.

### 1.3 What a line is to the engine

A line is a list of **statements** joined by `⇔`. A statement is a list of **sides** joined by relations from `= < ≤ > ≥`. A side is one of:
- **lim side:** `lim(x→AT)` + a body in x. The body may be `f(x)`, read as the printed function.
- **expression side:** in x, read by the safe parser.
- **value side:** no x: a number expression, `e`, `ln(2)`, `+∞` or `−∞`.
- **form side:** ∞-arithmetic with no defined value: `∞/∞`, `+∞ − ∞`, `0 × ∞`, `0/0`.

**Limits on the mix (version 1):**
- A limit line uses only `=`.
- A ⇔ statement holds no lim.
- In one statement the inequality directions do not mix (`a < b > c` reads nothing; the note says so). `=` may sit between them.

### 1.4 The function name `f(…)` (open question 1)

Without a name, the first side of a limit chain is the whole expression of f again, because the pad has no `f`.
- **With a name group,** `lim f(x)` and `f(1,2) < 0` read as on the exam copy.
- **How the judges read it:** they put the printed expression in its place before parsing. `f(u)` becomes `(expr)` with x replaced by `(u)`, the same substitution as `negated()` in `templatesFunction.ts`.
- **Where it may appear:** only on steps whose `graph.printed` holds the function. A name is not an answer, so hard rule 6 holds.
- **Later uses:** item 3 of « Next notation » (f′, uₙ) reuses the same group.

---

## 2. How the engine judges them

Each judge returns a verdict. It never grades and never writes a value shown as a fact (hard rule 1). Where the engine cannot decide, it says `undetermined`: the board asks for another writing, and that is never counted as a mistake.

### 2.1 New engine module `src/engine/limit.ts`

**Values.** `LimVal` is one of:
- `finite` (a float, plus an exact `Fraction` when the engine knows one, plus the side a zero is approached from: `0⁺`, `0⁻` or both);
- `+∞` or `−∞`;
- `none` (no limit: sin at ∞, or two sides that differ);
- `fi` with its form (`∞−∞`, `0×∞`, `∞/∞`, `0/0`);
- `unknown`.

**Layer 1: the rules (`limitByRules(ast, point)`).** A recursive walk over the safe AST that applies the theorems the student uses:
- **Sums, products and quotients** with the extended-real table. `k/0⁺ = ±∞` by the sign of k. The side of a 0 comes from sampling that sub-expression near the point on the right side.
- **Leaf limits:**
  - exp(+∞) = +∞, exp(−∞) = 0⁺;
  - ln(0⁺) = −∞, ln(+∞) = +∞;
  - √(+∞) = +∞;
  - integer powers keep their sign;
  - sin and cos are "bounded": 0 × bounded = 0, and sin(+∞) = `none`.
- **Continuity:** a body defined and continuous at a finite point gets its value there. The value is exact when rational (`evaluateExact` with x := a, a small extension).
- **When an operation meets an indeterminate form,** the walk returns `fi` and its form. The top-level form is what the board compares with a written `∞/∞` (2.3).
- **This layer is the proof.** When it finds no indeterminate form, the result follows from the operation theorems and from continuity. It is as exact as its leaf table.

**Layer 2: the numbers (`limitByNumbers(ast, point)`).**
- **Points:**
  - toward ±∞: x = ±10^(k/4)·(1 + small jitter) for k = 4 … 28, so 10 to 10⁷;
  - toward a finite a: a ± 10^(−k/4) for k = 4 … 24, so 0.1 to 10⁻⁶, on the asked side or on both.
- **Guards:**
  - Keep the longest defined run before an overflow. A value that becomes +Infinity after a positive increasing run counts toward +∞. NaN never counts.
  - Cut at the rounding-noise floor (increments that grow again after shrinking), but **only after the increments were shrinking**. The probe showed that a cut relative to |f| misfires on eˣ − x³.
- **Classification:**
  - `converges(v ± err)`: the last 6 increments shrink at least geometrically (ratio ≤ 0.85), and the tail error is at most 1e-4 · max(1, |v|);
  - `diverges(±)`: monotone on the tail, and |f| > 10⁶ or the increments do not decay;
  - otherwise `unclear`.

**How the two layers combine (`limitOf`):**

| Rules say | Numbers say | Result |
|---|---|---|
| determinate L | agree, or `unclear` | L (the rules are the proof) |
| determinate L | clearly another value / sign | `unknown`, plus a dev warning (a hole in the leaf table) |
| `fi` | `converges` or `diverges` | the numbers' result (a float, `toRational` for an exact candidate) |
| `fi` | `unclear` | `unknown` |
| `none` | anything | `none` |

**Checking a written value (`checkLimit(ast, point, written)`):**
- Answers `yes`, `no` or `unknown`.
- When both values are rational, it compares exactly. Otherwise a written finite value must lie inside the error bar.
- A written ±∞ must match the sign.

**Probe on about 40 distinct bac-type limits** (two runs of a `numericLimit` prototype on the repo's safe parser, 2026-11-22; throwaway scripts outside the repo):
- **Clear by numbers alone** (each also passes the rules):
  - at ±∞: eˣ/(1+e²ˣ) (it overflows past x ≈ 355; the guard keeps the run before), √(x²+x) − x → 1/2, ln x / x, x e⁻ˣ, x¹⁰e⁻ˣ, eˣ/x⁵ → +∞, x − √x, x(e^{1/x} − 1);
  - at 0: (eˣ−1)/x on both sides, (√(x+1)−1)/x, ln(1+x)/x, sin x / x;
  - at finite points: (x³−8)/(x−2) at 2, 1/(x−1) at 1± (+∞ and −∞), e^{1/x} at 0⁻ and 0⁺.
- **Slow but within the error bar:** x ln x at 0⁺ gives −1.4·10⁻⁵ ± 1.8·10⁻⁵. Written 0 passes. A value within 10⁻⁴ of the truth would also pass (the residual risk, below).
- **Numbers unclear, the rules decide:** 1/ln x at +∞ (the rules give 1/(+∞) = 0), x sin(1/x) at 0⁺ (0 × bounded), sin x at +∞ (`none`).
- **Numbers unclear and the rules give an indeterminate form, so `unknown`** (the content is refused at build, and a line is `undetermined`): (ln x)⁵/x at +∞ (the first estimate claimed 0.11 ± 0.17), and (1 − cos x)/x² at 0 (the error cancels out at small h). The second could be judged later with a coarser window (h ≥ 10⁻⁴), not in version 1.

### 2.2 New engine module `src/engine/relation.ts`

**`holdsOn(left, rel, right, I)`:** does the relation hold for every x of the interval I?
- **Samples:**
  - the 12 nice points that lie in I;
  - the closed ends;
  - points near each end (end ± 10^(−k));
  - a grid of 400 midpoints: geometric toward an infinite end, up to ±10⁶;
  - 24 seeded random points;
  - the content's `exclude`.
- **Steps:**
  - If any sample breaks the relation, the claim is `false` with the counterexample. It is exact when the point is rational and both sides read exactly.
  - Otherwise, refine the local minima of d = left − right (or of right − left) from the grid by golden section, and test d there.
  - For a strict relation, if a refined minimum has |d| ≤ 10⁻¹² · scale: the claim is `false` when the exact check at `toRational(x*)` gives 0, and `undetermined` otherwise.
  - The probe shows why this step is needed: x² − 2√2x + 2 > 0 has a grid minimum of 2.4·10⁻⁵, missing the zero at √2. Golden section reaches d = 0.
- **Result:** `sampled` (true on the evidence), `false` with x, or `undetermined`. A later `proved` (interval enclosure on a bounded I, R3) adds a stronger level without changing the API.

**`sameTruthSet(P, Q, D)`:** are two statements true at the same x of the domain D? This is the check for ⇔.
- **Boundary points:**
  - the zeros of each statement's differences, from `signChangeOf` over windows of D;
  - touching zeros from the local minima of |d|;
  - each one with `toRational` for an exact candidate.
- **Truth is compared:**
  - at the samples of D;
  - just left and right of each boundary point;
  - **at** each boundary point, with "equality" meaning |d| ≤ 10⁻¹² · scale or exactly 0 by rationals.
- **Verdicts:**
  - `same`;
  - `complement` (opposite at every non-boundary sample: **the direction was not flipped**);
  - `boundary` (they differ only at boundary points: **strict instead of large**, for example `x > 0 ⇔ eˣ ≥ 1` at x = 0, which the probe confirms);
  - `implies` (P ⊂ Q strictly: an implication, not an equivalence, for example squaring);
  - `different` with x;
  - `undetermined`.
- **⇒ is free:** the same machinery checks P ⊂ Q, so a ⇒ key later is one catalog entry (open question 3).

**Relations on numbers** (no x: `e^{1,2} − 3,4 < 0`):
- exact rationals when possible;
- otherwise floats with a margin (decided only when |d| > 10⁻⁹ · max(1, |a|, |b|));
- otherwise `undetermined`.

**A constant α the exercise defines (`rootIn(g, [a, b])`):**
- **At build:** α exists and is unique on [a, b] when `signChangeOf` finds exactly one sign change and no undefined point.
- **Finding it:** bisection to 10⁻¹².
- **Comparing a written bound with α:**
  - `c < α` is decided by the **sign of g(c)** against the sign of g(a), not by comparing floats;
  - g(c) is exact when g reads exactly at the rational c (polynomials, rational functions);
  - otherwise a float decides only with |c − α| > 10⁻⁹.

### 2.3 Limit lines: `src/method/limitLine.ts`

`judgeLimitLine(spec, accepted, raw)` mirrors `judgeExprLine`.

**What the spec holds (`LimitSpec`):**
- the function `ref` and its `name` (`f`);
- the `point` (`at`: a number, +∞ or −∞; `side`: both, right or left);
- the `value` (from the content, checked at build);
- `given` (the statement prints the value);
- `needsWork`: computed at build. It is true when the rules give an indeterminate form at the point.
- `knownWrong` rewritings, `valueSlips`, `lemmaSlips` and `exclude`.

**The chain walk.** `prev` is his last accepted lim body on this step, or `ref`.

| Side after… | is | Judged by | Verdict |
|---|---|---|---|
| start | lim side | point/side equal to the step's? body equal to `prev` **near the point**? | rewriting goes on. Body not equal to f: a **lemma** line (a part's limit), see below. Other point: slip `lim_wrong_point` |
| lim side | lim side | same point; body equal to the previous body near the point | rewriting (support) |
| lim side | expression side, no lim | equal to the previous body near the point? | slip **`lim_dropped`** (right expression, lim gone); else wrong |
| lim side | form side (`∞/∞`) | does `limitByRules` find an indeterminate form at the top of the previous body? | **`form`**: a right step named «forme indéterminée» (support, F.I. tag). A written form when the rules find none: slip **`not_indeterminate`** |
| lim side | value side | `checkLimit(previous body, point, value)` | right: the value. `no`: a `valueSlips` match (`value_at_0_vs_limit`), the sign of ∞ (**`inf_sign`**), or an unnamed wrong value. `unknown`: `undetermined` |
| value side | value side | equal by exact or extended-real evaluation (`0/(0+1) = 0`, `1/(0+∞) = 0`) | support or mismatch |
| form side | value side | a form has no value | mismatch, why `fi_not_a_value` |

**Equal "near the point".** The same idea as `checkEquivalence`, on points in the right place:
- for a finite a: a ± h, with 24 points of h from 10⁻⁶ to 0.5, only on the asked side;
- for ±∞: 30 points from 2 to 10⁶;
- the same tolerance as today (1e-9), at least 6 defined points, `exclude` honoured.
- Two elementary expressions equal on an interval are equal on the whole connected piece where both are analytic. So interval sampling is strong. The exception is a kink of abs or √: |x − 100| equals 100 − x on [2, 50]. This is why samples go out to 10⁶ and down to 10⁻⁶.

**Two bodies that differ but have the same limit** (`lim eˣ/(1+e²ˣ) = lim eˣ/e²ˣ`): the line is not a rewriting, so it is a mismatch with `why: 'same_limit_other_function'`. The note says the limit is the same but the function changed. This records no slip (like `unexplained`).

**Lemma lines** (`lim e⁻ˣ = 0`, `lim (1 + e²ˣ) = +∞`):
- judged on their own by `checkLimit`;
- right: `support` (a right line on the way, not the end);
- wrong: a `lemmaSlips` match (`exp_neg_limit_wrong` for e⁻ˣ → −∞ or 1) or unnamed;
- `unknown`: `undetermined`.

**When the step finishes.** The last side is a value equal to L, and the chain is about f (not a lemma). Two rules from D99 apply:
- if `given` or `needsWork`, some work comes before the value: a rewriting (a lim body not in the same form as `ref`), a form line, or a substitution side, on this line or on an earlier accepted line of the step. Without it the verdict is `skipped`;
- if neither, `lim (x²+1) = 2` at x → 1 finishes in one line.
- **`needsWork` is computed, not authored:** the work is needed exactly when the direct rules give an indeterminate form.

**Today's two cards stay** (ex4 A2 keeps its help content):
- **`rewrite`** finishes when a lim body is reached **whose rules give no indeterminate form**. This is computed, so the content's `goals` become optional.
- **`limit`** finishes on the value.
- **One line can finish both.** It credits `rewrite` and marks the `limit` node as `worked` (the existing `MatchInput.worked`), so the value can be written once. This must be checked in the conductor (risk 4).

**What can never be judged** (the step stays a pick, today's `card`):
- limits with a parameter (m), limits of sequences defined by recurrence (later), and squeeze arguments other than "0 × bounded";
- a function the engine cannot confirm at build (`limitOf` is `unknown`). The builder throws, so no student meets it;
- a lemma or a rewriting the engine cannot decide: `undetermined`, he writes it another way, and the teacher button is there.

### 2.4 Relation lines: `src/method/relationLine.ts`

`judgeRelationLine(spec, accepted, raw)` covers three step kinds with one walk.

**(a) A claim for every x of I** (`fn_relation`: « Montrer que pour tout x ∈ I, lhs rel rhs »):
- **Links:** each `=` must hold on I (equality samples restricted to I, `exprLine`'s guarantees). Each inequality link is checked with `holdsOn`.
- **What the chain shows:** the composed relation from the first side (equal to `lhs`, or to his last accepted side) to the last one. It is strict when any link is strict. Mixed directions read nothing.
- **When it finishes:** the last side is in the form of `rhs` (`sameForm`), and the composed relation is at least as strong as the asked one:
  - proving `>` when `≥` is asked is accepted;
  - proving `≥` when `>` is asked is slip **`strict_needed`** (open question 11).
- **Named failures:**
  - **`ineq_false_somewhere`**: a link fails at some x of I. The counterexample is an engine value, shown as its own math line («جرّب بالعدد هذا» + `x = −1`);
  - a `knownWrong` match (`exp_negative_sign`: e⁻ˣ < 0).
- **`given: true`:** the claim alone (`f(x) − (2x−1) > 0` copied from the statement) is `skipped`, as in D99.

**(b) Chains of ⇔** (`fn_equiv`: the sign of f′, an inequation):
- Each ⇔ step must have the same truth set on D (`sameTruthSet`).
- **Named failures:**
  - `complement`: **`ineq_direction`** (multiplied by a negative, or applied a decreasing function, and kept the direction);
  - `boundary`: **`ineq_strict`**;
  - `implies`: **`iff_only_implies`**;
  - `different`: **`ineq_false_somewhere`**, with x.
- **When it finishes:** the last statement is in one of the content's goal forms (x alone on one side: `x < 0`, `x > ln(2)`; checked by truth set **and** form), with the same truth set as the start.

**(c) An encadrement of α** (`fn_encadrement`):
- `a < α < b`, or `a ≤ α ≤ b`, which is also true because α is irrational in general. Each bound is decided by the sign of g (2.2).
- **When it finishes:** both bounds hold and b − a equals the asked amplitude. Bounds on the grid of the amplitude are not required, though the usual reading wants them (open question 8).
- **Named failures:**
  - **`alpha_outside`**: a bound is on the wrong side; the note sends him to the sign of g at that bound;
  - **`alpha_wide`**: right, but wider than the amplitude. Not credited, not counted;
  - reversed bounds (`1,3 < α < 1,2`): the chain is false by itself, a mismatch.
- **Sign lines on numbers** (`f(1,2) < 0` with the name group, or the expression itself): relation lines on numbers, credited for the `bound_lo` / `bound_hi` nodes.

**Where the numeric checks can be fooled, and the guards** (the counterpart of `src/engine/expression/README.md` « Known limits »):

| Can be fooled by | Guard | What happens when the guard is not enough |
|---|---|---|
| A rewriting equal near the point, false further out (abs or √ kinks) | samples down to 10⁻⁶ and up to 10⁶; analyticity on each piece | a wrong rewriting is accepted (as `exprLine` can accept a line equal only on [−10, 10]) |
| A written limit within 10⁻⁴ of the true one but different | rules first; exact rationals; the error bar must be tight | accepted. Students write nice values (0, 1, 1/2, e), so this is mostly theoretical |
| Very slow convergence (ln-type) | the rules decide whenever they find no indeterminate form | `undetermined`, never "wrong" |
| Rounding noise near a point | stop at the noise floor; h ≥ 10⁻⁶ | `unclear`, then `undetermined` |
| Overflow (e^{2x} past 355) | keep the defined run; Infinity after an increasing run counts; NaN never counts | `unclear` |
| A strict inequality touching 0 between samples | golden-section refinement of the minima; an exact zero test at rational candidates | `undetermined` |
| A truth set that differs on a tiny interval | boundary points from sign changes and from touching minima | wrongly `same` (rare at bac level). Interval enclosure (R3) closes this on bounded I |

---

## 3. Templates and graph nodes

A content author writes only template ids and arguments. **Every argument is checked by the engine when the graph is built**, as `templatesFunction.ts` does today. A content mistake throws `EngineError` and `npm run check:exercise` fails, so it cannot reach a student.

### 3.1 `fn_limit_lines` (it replaces `fn_limit` once the owner agrees)

Its arguments are a superset of `fn_limit`, so ex4 A2 can switch by changing the id and adding `at`:

```json
{ "template": "fn_limit_lines",
  "args": {
    "expr": "e^x/(1+e^(2x))", "name": "f",
    "at": "+inf", "side": "both",
    "value": "0", "given": true,
    "goals": ["e^(-x)/(e^(-2x)+1)", "e^(-x)/(1+e^(-2x))"],
    "knownWrong": [{ "expr": "e^x/(e^(-2x)+1)", "id": "multiplies_one_part" }],
    "valueSlips": [{ "value": "1/2", "id": "value_at_0_vs_limit" }],
    "lemmas": [{ "expr": "e^(-x)", "slips": [{ "value": "-inf", "id": "exp_neg_limit_wrong" }, { "value": "1", "id": "exp_neg_limit_wrong" }] }]
  } }
```

**What the builder checks:**
- the expression reads;
- `value` equals `limitOf(expr, point)`, and `unknown` throws;
- each goal is equal to `expr` near the point and has no indeterminate form;
- each `knownWrong` differs near the point;
- each value slip differs from `value`;
- each lemma slip differs from the engine limit of its lemma;
- `needsWork` is computed from the rules.

**Cards and nodes:**
- `rewrite`: node `limit_form` (`main`, `limit` spec, label `\lim_{x \to +\infty} f(x)`);
- `limit`: node `limit` (value);
- `interpret`: a pick, unchanged.

**The `finalWithout`-like rules:**
- `rewrite` ends at the first lim body with no indeterminate form;
- `limit` ends on the value, after the work when `given` or `needsWork`.

`printed`: `[expr]`, plus the point for the lim variants (4.2).

### 3.2 `fn_relation`

```json
{ "template": "fn_relation",
  "args": { "expr": "2x-1+e^(-x)", "name": "f",
            "lhs": "f(x)-(2x-1)", "rel": ">", "rhs": "0",
            "on": { "from": "-inf", "to": "+inf" }, "given": true,
            "knownWrong": [{ "expr": "-e^(-x)", "id": "exp_negative_sign" }] } }
```

- **The builder checks** `holdsOn(lhs, rel, rhs, on)` is `sampled` (never `false` or `undetermined`), and that each `knownWrong` differs.
- **Cards:** `rewrite` (lines: `=` down to a form whose sign the student can read), `compare` (the relation line), `conclude` (a pick: «(C) est au-dessus de D»).
- **Node:** `relation` with `RelationSpec { kind: 'claim', lhs, rel, rhs, on, given, knownWrong }`.

### 3.3 `fn_equiv`

```json
{ "template": "fn_equiv",
  "args": { "expr": "(1-e^(2x))e^x/(1+e^(2x))^2", "start": "(1-e^(2x))e^x/(1+e^(2x))^2>0",
            "on": "R", "goals": ["x<0", "0>x"] } }
```

- **The builder checks** that each goal has the same truth set as `start` on `on`.
- **Node:** `equiv` (`RelationSpec { kind: 'equiv', … }`).
- **Its outcome feeds the variation table's pick:** the sign of f′ is no longer only a card.

### 3.4 `fn_encadrement`

```json
{ "template": "fn_encadrement",
  "args": { "g": "x^3+x-3", "interval": [1, 2], "name": "α", "amplitude": "1/10",
            "printed": "1,2<α<1,3" } }
```

- **The builder checks:**
  - one sign change and no undefined point on the interval;
  - α found by bisection;
  - when the statement prints the encadrement (`printed`), it holds α with the right amplitude.
- **Nodes:** `bound_lo` and `bound_hi` (sign lines on numbers) and `alpha` (the encadrement line).
- **Cards:** `tvi` (a pick: continuity and strict monotonicity, already a card kind), `signs` (lines), `frame` (the line).

### 3.5 The slips each knows

The slips go in `methodMutations.analysis.misconceptions.json`, each with French `title` and `why` for «Mes erreurs». The derja `feedback` drafts are all `reviewed: false`.

The words follow the rules of `src/mistakes/words.ts`:
- no number but 1;
- no question in the French title or why;
- no banned word: **«partie» is banned**, hence «pour certains x seulement»;
- a title has no full stop; a why ends with one.

| id | Kind | French title | French why |
|---|---|---|---|
| `mut.lim_dropped` | limit | La limite oubliée | Tant que x n'est pas remplacé, on écrit encore lim devant l'expression. |
| `mut.lim_wrong_point` | limit | Le mauvais point | Sur toute la ligne, x tend vers le point de la question. |
| `mut.inf_sign` | limit | Le signe de l'infini | Une limite infinie a un signe : plus l'infini ou moins l'infini. |
| `mut.not_indeterminate` | limit | Une forme déterminée | Ce calcul donne déjà une limite : ce n'est pas une forme indéterminée. |
| `mut.ineq_direction` | relation | Le sens de l'inégalité | Multiplier par un nombre négatif, ou appliquer une fonction décroissante, change le sens. |
| `mut.ineq_strict` | relation | Stricte ou large | Les deux écritures ne sont pas vraies aux mêmes points : il y a un cas d'égalité. |
| `mut.ineq_false_somewhere` | relation | Vraie pour certains x seulement | L'inégalité est fausse pour au moins un x de l'intervalle. |
| `mut.iff_only_implies` | relation | Une implication, pas une équivalence | Le retour n'est pas vrai : on ne peut pas écrire équivaut. |
| `mut.strict_needed` | relation | Une inégalité trop faible | La question demande une inégalité stricte : il faut montrer qu'il n'y a pas d'égalité. |
| `mut.alpha_outside` | encadrement | L'encadrement de α | α n'est pas entre ces bornes : regarde le signe de la fonction à chaque borne. |

**Notes, not slips** (outcome `unexplained` or `skipped`, never in «Mes erreurs»):
- `form` (a right forme indéterminée);
- `same_limit_other_function`;
- `fi_not_a_value`;
- `alpha_wide`;
- ∞ without a sign («+∞ ولا −∞؟»);
- `undetermined`.

### 3.6 The «سطر مليح» note and the read-back (D107)

- **A right line on the way:** «سطر مليح. كمّل.», as today.
- **Lemma lines** are read back as he wrote them.
- **A right form line** adds «forme indéterminée» (a French run) and the form, as its own math line.
- **The node labels** (`GraphNode.label`) are `\lim_{x \to +\infty} f(x)`, `f(x) - (2x - 1)`, `\alpha`.
- **A value alone on the `limit` card** of a non-given limit is read back as `lim_{x→+∞} f(x) = 0`, the D107 pattern.

---

## 4. Keys

### 4.1 In the catalog (`src/lesson/worksheet/keys.ts`)

| Key id | Label | Spoken (fr, i18n `worksheet.key.*`) | Shown on |
|---|---|---|---|
| `lim` | lim | limite | steps whose node has a `limit` spec |
| `inf` | ∞ | infini | the same steps |
| `lt` `le` `gt` `ge` | < ≤ > ≥ | inférieur à, inférieur ou égal à, supérieur à, supérieur ou égal à | steps whose node has a `relation` spec (claim, equiv, encadrement) |
| `iff` | ⇔ | équivaut à | `equiv` steps (also `claim` steps: a claim may be shown through ⇔) |
| `alpha` | α | alpha | `encadrement` steps |

**How the board knows which keys to show:**
- `padLayers(options)` gets `notation?: readonly ('lim' | 'rel' | 'alpha')[]`.
- The board computes it from the graph node of the step, as `lettersOf` does in `useHybridSession.ts`. A new `notationOf(cardKey)` returns the node's spec kinds. `LineEntry` and `SoloSheet` pass it through.
- **Parity, derivative, Formules and warm-up lines get none**, because their judges cannot read them.
- **Probability calculators get none** either. `evalChain` keeps refusing relations.

**Rows:**
- **The two existing rows of « f(x) » do not change.** These steps get a **third row**:
  - limit steps: `[lim] [∞] [0]`;
  - relation steps: `[<] [≤] [>] [≥] [⇔] [0]`;
  - `0` sits there because limits and signs end in 0 (`= 0`, `> 0`, `0/(0+1)`).
- **Encadrement steps** have no x, so they keep the calculator (`calc`) with an extra row `[<] [≤] [>] [≥] [α]`, like `COUNTING_ROW` today.
- **The cost:** a third row makes the dock about 50 pt taller, about one line of the page less on a 390 pt phone. Open question 2 has the alternative.

### 4.2 Long-press variants (`VARIANT_KEYS` gets `lim` and `inf`)

- **lim:**
  - x → +∞, x → −∞;
  - then, for each finite point a of the step (from the node's spec, which the statement prints): x → a⁺, x → a⁻, x → a;
  - last, x → □ (empty subscript, cursor in it).
  - A variant inserts exactly the nodes typing it would (the D97 rule). With a filled subscript the cursor lands after the lim, ready for the body.
- **∞:** +∞ and −∞.
- **The popups' titles** (French, `worksheet.variantsLim` and `worksheet.variantsInf`, beside today's « Puissances de e »): « x tend vers… » and « L'infini ». Hints: « Appui long : les limites de la question » and « Appui long : plus ou moins l'infini ».
- **No other variants.** All four relations are visible, because ≤ and ≥ are too frequent to hide.
- **The key trace** (DATA.md): `lim`, `inf`, `lt`, …, `variant:lim:+∞`, `variant:lim:1⁺`, `variant:inf:-∞`.

### 4.3 Mockups (French labels, D96; the tutor's notes in derja, reviewed: false)

**Board, limit step (ex4 A2 with lim lines), docked keys, long press on lim open:**

```
┌──────────────────────────────────────────────┐
│ ‹   Question 2                      Le prof ◐│
│ [ L'exercice ]  [ Le chemin ]  [ Trouvé ]    │
├──────────────────────────────────────────────┤
│ f(x) = eˣ / (1 + e²ˣ)                        │  pinned (D106)
│ BUT    lim  f(x) = 0                         │  printed target (D97)
│       x→+∞                                   │
├──────────────────────────────────────────────┤
│ La réécriture                                │
│                                              │
│  ✓   lim     eˣ             lim     e⁻ˣ      │
│     x→+∞  ────────   =     x→+∞  ─────────   │
│           1 + e²ˣ                e⁻²ˣ + 1    │
│      سطر مليح. كمّل.                          │
│                                              │
│  ✓   lim   e⁻ˣ  =  0                          │  a lemma line
│     x→+∞                                     │
│      سطر مليح. كمّل.                          │
╞══════════════════════════════════════════════╡  the dock
│   lim     e⁻ˣ                                │
│  x→+∞  ─────────  = ▏             [ Valider ]│
│        e⁻²ˣ + 1                              │
│ ( e⁻ˣ )  ( e²ˣ )  ( 1 + e²ˣ )                │  piece chips
│ [ f(x) ] [ 123 ] [ Fonctions ]          [ ⌫ ]│
│ [ x ] [ e ] [▭⁄▭] [ □ⁿ ] [ ( ) ] [ ) ]        │
│ [ + ] [ − ] [ × ] [ = ] [ 1 ] [ 2 ]          │
│     ┌──────────────────────────────┐         │
│     │ x tend vers…                 │         │  long press on lim
│     │  lim     lim     lim         │         │
│     │ x→+∞    x→−∞    x→□          │         │
│     └──────────────────────────────┘         │
│ [lim] [ ∞ ] [ 0 ]                            │  new row (limit steps)
└──────────────────────────────────────────────┘
```

At a finite point (« Calculer lim f(x) quand x → 1⁺ »), the lim variants are `x→1⁺  x→1⁻  x→1  x→□`, and ∞ gives `+∞  −∞`.

**Board, relation step (position of the curve), docked keys:**

```
┌──────────────────────────────────────────────┐
│ f(x) = 2x − 1 + e⁻ˣ                          │
│ BUT   f(x) − (2x − 1) > 0                    │
├──────────────────────────────────────────────┤
│ La comparaison                               │
│  ✓  f(x) − (2x − 1) = 2x − 1 + e⁻ˣ − 2x + 1  │
│                     = e⁻ˣ                    │
│  ✓  e⁻ˣ > 0                                   │
│     سطر مليح.                                 │
╞══════════════════════════════════════════════╡
│ e⁻ˣ > 0 ▏                         [ Valider ]│
│ ( f(x) )  ( e⁻ˣ )  ( 2x − 1 )                │  f(x): open question 1
│ [ f(x) ] [ 123 ] [ Fonctions ]          [ ⌫ ]│
│ [ x ] [ e ] [▭⁄▭] [ □ⁿ ] [ ( ) ] [ ) ]        │
│ [ + ] [ − ] [ × ] [ = ] [ 1 ] [ 2 ]          │
│ [ < ] [ ≤ ] [ > ] [ ≥ ] [ ⇔ ] [ 0 ]          │  new row (relation steps)
└──────────────────────────────────────────────┘
```

**The sheet with an ⇔ chain, a direction slip and a forme indéterminée:**

```
│ Le signe de f′(x)                                          │
│  ✓  (1 − e²ˣ)eˣ / (1 + e²ˣ)² > 0   ⇔   1 − e²ˣ > 0         │
│  ✗  1 − e²ˣ > 0   ⇎   e²ˣ > 1                               │  ⇎ marks the link
│     الإشارة: كي نعدّيو للجيهة الأخرى، le sens يتبدّل؟        │
│     Mes erreurs : « Le sens de l'inégalité »               │
│                                                            │
│ La réécriture                                              │
│  ✓   lim     eˣ        =   ∞ / ∞      F.I.                 │
│     x→+∞  ────────                                         │
│           1 + e²ˣ                                          │
│      سطر مليح: forme indéterminée. بدّل الكتيبة.            │
│  ✗   lim     eˣ        =   e⁻ˣ / (e⁻²ˣ + 1)                │
│     x→+∞  ────────          « La limite oubliée »          │
│           1 + e²ˣ                                          │
```

**Encadrement step (numbers: calculator plus a relation row):**

```
│ 1,2 < α < 1,3 ▏                        [ Valider ] │
│ [ 7 ] [ 8 ] [ 9 ] [ ( ) ] [ ) ] [ ⌫ ]               │
│ [ 4 ] [ 5 ] [ 6 ] [ × ] [ ÷ ] [ ← ]                 │
│ [ 1 ] [ 2 ] [ 3 ] [ + ] [ − ] [ → ]                 │
│ [ 0 ] [ , ] [ = ]                                   │
│ [ < ] [ ≤ ] [ > ] [ ≥ ] [ α ]                       │
```

---

## 5. Order of work, sizes, risks, tests, other screens

Sizes: S is up to half a day, M one to two days, L three days or more. Each step ends with `npm run check` green. After any step that touches shared code, the sanity set and the until-* checks run again (regression rule), plus `npm run check:exercise -- bac2022c-ex4 --fast`.

**Relations first:** the owner listed them first, they are simpler, and lim lines reuse their splitter and their top-level symbols.

| # | Step | Size | What |
|---|---|---|---|
| 0 | Line reader | S–M | A depth-0 relation splitter; side classification (lim, expression, value, form); `∞` and `α` held aside as letters for the safe parser; an extended-real `NumberSystem`; name substitution `f(u)` (open question 1). `src/method/lineSides.ts` |
| R1 | Relation engine | M | `src/engine/relation.ts`: `holdsOn`, `sameTruthSet` (with ⇒ as a subset), relations on numbers, `rootIn` |
| R2 | Relation judge | M | `src/method/relationLine.ts`; `GraphNode.relation`; `frame.ts` (`evaluateLine`, `exprOutcome`-like mapping, `reviewLine`); the ≮ ≰ ≯ ≱ ⇎ marks in `mismatch.shown` |
| E1 | Editor notation | M | relation, ∞ and α symbols; the `lim` node; the name group; the `+`/`−` → `⁺`/`⁻` subscript rule; drawing; `serialize`/`toLine`/`deserialize`/`fromExpression`; `diagnoseLine` issues (`misplaced_relation`, `lim_not_at_start`, `lim_without_body`, `empty subscript`); `scaffold.ts` keeps a lim locked; `pieces.ts` splits on relations and skips lim heads |
| K1 | Keys | M | `keys.ts` notation rows; `notationOf` in `useHybridSession`, and `lettersOf` returns `x` for limit and relation nodes so their lines dock; `LineEntry` and `SoloSheet` props; lim and ∞ variants; a11y names; `fr.json` and `ar-TN.json` |
| T1 | Relation templates | M | `fn_relation`, `fn_equiv`, `fn_encadrement` with build checks; the relation slips with their words; a play test on a small authored question (a similar question, not a new exercise) |
| — | **Milestone A** | — | The owner tries relations on the simulator |
| L1 | Limit engine | L | `src/engine/limit.ts`: the rules (with 0⁺/0⁻ by sampling), the numbers (windows, guards), `limitOf`, `checkLimit`, the extended-real forms |
| L2 | Limit judge | M | `src/method/limitLine.ts`; `GraphNode.limit`; one line crediting `rewrite` and marking `limit` as worked; outcomes |
| T2 | `fn_limit_lines` | M | builder and checks; the limit slips; the ex4 A2 similar question (`sim`) switched first; then A2 itself on the owner's yes (open question 7) |
| — | **Milestone B** | — | The owner tries limits |
| X | Words and screens | S–M | `lineLatex` and `sideLatex` (`\lim_{x \to +\infty}`, `\leq`, `\Leftrightarrow`, `\infty`); `latexSubset.ts` gains `\nless` `\nleq` `\ngtr` `\ngeq` `\nLeftrightarrow` (the marks); «Mes erreurs» error cards; the AI prompt (below); `docs/DATA.md`; D108 in DECISIONS; « Keypad v4 » in `docs/EDITOR.md` |
| V | Voice (later) | S–M | see below |
| S | Simulator | S | iPhone 17 Pro by its UDID, `-devLlm off`: a limit step and a relation step written to the end; the variants; one slip of each kind; regression on ex4 A1 and A3a, a Formules drill, ex2 1.a and the urn's question 1 |

**Tests to write:**
- **Engine:**
  - the extended-real table, every cell including the 4 forms;
  - the rules on about 40 bac limits with expected results, including the probe's `unclear` cases (expected `unknown`, never a wrong value);
  - `checkLimit` yes, no and unknown; one-sided limits and `none` (1/x at 0); the overflow guard (eˣ/(1+e²ˣ)); the noise cut (it must not misfire on eˣ − x³);
  - `holdsOn`: `sampled`, `false` with x, and `undetermined` for the touching x² − 2√2x + 2 > 0;
  - `sameTruthSet`: `same`, `complement` (−2x > 4 ⇔ x > −2), `boundary` (x > 0 ⇔ eˣ ≥ 1), `implies` (x > 2 ⇔ x² > 4), `different`;
  - relations on numbers at their margins; `rootIn` and the bound signs (exact for polynomials).
- **Line judges:** a table per verdict, as in `exprLine.test.ts`: the A2 chain, a lemma, a form, `lim_dropped`, a wrong point, `value_at_0_vs_limit`, the value with no work (`skipped`), the value on a step with no indeterminate form (it finishes), `same_limit_other_function`; for relations, a claim chain, `strict_needed`, a direction slip, a ⇔ to its goal, the encadrement good, wide and outside.
- **Editor round trip:** every new piece goes through `serialize`, `deserialize` and back unchanged; `toLine` is read by the new reader; `fromExpression(line)` reads lim heads and relations; the `diagnoseLine` issues; the key rules (a relation leaves an exponent; `+` after the point gives ⁺; ⌫ removes a lim in one piece).
- **Keypad (RNTL):**
  - a limit step shows the lim row; a relation step shows the relation row; a parity step shows neither;
  - a long press on lim gives the variants from the step's point, and choosing one gives the same nodes as typing it;
  - the probability calculators are unchanged (the existing tests stay as they are).
- **Template play tests** (`playKit.ts`):
  - the A2 similar question with lim lines, act by act, to the interpretation pick;
  - one `fn_relation` and one `fn_equiv` question;
  - `check:exercise` on bac2022c-ex4.
- **Words and AI:** `words.test.ts` passes with the new slips; the `promptAnalysis` length test (10,000 characters at most); `derjaWords.test.js`.

**Other screens that change:**
- **Help ladders:**
  - the authored per-step content of new questions;
  - level 3 (the line to fill) comes from his credited line by `scaffold.ts`, which must keep the lim and the relations locked (`lim □/□ = □`, `□ > 0`);
  - the ex4 A2 ladders stay, because the cards stay (3.1).
- **«Mes erreurs»:** the new slip titles (3.5); the error card draws his line through `lineLatex`; «Revoir» replays it.
- **«Ma copie» (D100):** the calculation part shows lim and relation lines through `lineLatex`; nothing else changes.
- **The AI tutor's analysis prompt** (`src/ai/move/promptAnalysis.ts`, version `ma1` → `ma2`; the cached prefix changes once):
  - ROLE: the pad also has lim, ∞, < ≤ > ≥ ⇔;
  - DIAGNOSIS: `form`, `lim_dropped`, `lemma`, `ineq_false_somewhere at x`, `direction`, `strictness`, `only_implies`, `undetermined`;
  - MOVES: the checks «Is it still the same function near the point?», «Multiplied by a negative: what happens to the direction?», «Try x = …» (only an engine value);
  - the rule «never the next line» also covers the next rewriting and the form to reach.
- **Voice (D98):** out of scope at first (open question 9).
  - **Later**, the reader's phrase table gets «limite quand x tend vers plus l'infini de», «limite en … de», «à droite / à gauche», «plus l'infini», «moins l'infini», «inférieur (ou égal) à», «supérieur (ou égal) à», «strictement», «équivaut à», «si et seulement si» and «alpha».
  - Statements are read one by one at the relation words, so readings never merge across a relation.
  - The recognizer hints get the same words.
- **Events (`docs/DATA.md`):** the new key names; the line outcomes carry the new verdicts and misconception ids (`error_noted` already carries `misconceptionId`). The board still keeps no event log (gap from D97), and this plan does not close it.

**Risks:**
1. **The editor gets its first piece that is a prefix,** not a slot: lim covers the rest of its side. Widen, wrap and the fraction key must treat a lim as a side start. The editor's tests are many; budget time for them.
2. **Dock height** with a third row (about 50 pt). It is measured on the simulator in step S; open question 2 is the fallback.
3. **The numeric limit layer.** Guarded by the two-layer rule and by the build-time refusal, but slow FI limits stay `undetermined`. Content authors must be told (`docs/NEW_EXERCISE.md` gets a line).
4. **One line finishing two cards** (`rewrite` and `limit`) relies on the conductor's `worked` path. It must be checked against D99's chain rule.
5. **Arabic notes and their French runs** need the teacher's review (`reviewed: false`). Two French runs with only a space between them swap on screen (D107), so «forme indéterminée» is one run.
6. **Parallel content:** another agent is writing BAC-M analysis exercises. These template ids are a contract only once built; until then their limit and inequality steps stay picks.

---

## 6. Open questions (each has a default)

1. **A name group `f(…)`** (chip « f(x) », and f(□) for f(1,2)) on limit, relation and encadrement steps, read as the printed function? *Default: yes, only where the statement prints the function.*
2. **Where the new keys sit:** a third row on « f(x) » for those steps only, or a fourth chip « lim / < » layer that keeps the dock at two rows? *Default: the third row; switch if the simulator shows the page too short.*
3. **⇒ (implies):** the engine supports it from day one (P ⊂ Q). Should its key show now? *Default: no key until you say; you named ⇔ only.*
4. **Forme indéterminée lines** (`lim … = ∞/∞`): accept as a right step on the way, with an « F.I. » tag, when the engine finds that form? *Default: yes, never the end of a step. Writing a form where there is none is the slip « Une forme déterminée ».*
5. **Substituting the parts' limits** (`1/(0 + ∞) = 0`), as today's `0/(0+1)`: accept as a step on the way? *Default: yes.*
6. **A value alone on a limit the statement does not print:** finish the step only when the direct rules give no forme indéterminée (computed)? *Default: yes. With an F.I., «اكتب كيفاش لقيتها» as D99.*
7. **ex4 A2:** move it to lim lines? *Default: after milestone B, first its similar question, then A2 itself on your yes. Its cards and help stay.*
8. **Encadrement:** a « ≈ » key for calculator values (`f(1,2) ≈ −0,07`), and must the bounds sit on the amplitude's grid? *Default: no ≈ now (sign lines are exact expressions or f(1,2) < 0); any bounds with the right amplitude are accepted.*
9. **Voice for the new lines:** *Default: not in the first build; added after you try the typed lines.*
10. **Proof by intervals** (relation claims on a bounded I proved, not only sampled): *Default: not in version 1. Sampling, refined minima and exact boundary checks, at the level of `exprLine`; R3 later if a case slips through.*
11. **Strictness:** `>` shown when `≥` is asked is accepted (stronger), and `≥` shown when `>` is asked is the slip « Une inégalité trop faible »? *Default: yes.*
12. **∞ without a sign as a value:** a note («+∞ ولا −∞؟»), not a slip? *Default: yes.*
13. **« La limite oubliée » in «Mes erreurs»:** teachers take points off for it. *Default: it counts.*
