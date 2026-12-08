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
