# Pack D «integrals»: build plan

Pack D of `docs/content/MISSING_PIECES.md` (D128, phase B, Bac-first order). Shared pieces only, no exercise. Written 2026-12-10 from the code on `probability-v2` (packs 0, A, B1, C, M, E built; batch D2 finishing in the same folder).

The map rows each piece must serve are the **77 rows** of `docs/content/b1/*.json` whose `needs` hold one of the pack's ids, in 23 exercises: `line.integral` (75), `comp.AreaUnderCurve` (23), `tpl.ipp` (14), `tpl.integral_bounds` (14), `tpl.integral_function` (10). They sit in the Bac year: `4sab-int-1` … `4sab-int-7`, `4sab-bac-*`, `4s-aa-bac-*`, `4s-aa-ed-3`, and one 4ème technique row (`4s-ct-con-1` A5). Section 8 says which rows each piece serves and which stay missing.

Every truth below comes from `src/engine`; no LLM judges a line, and no content value is trusted. Every template argument is checked when the graph is built: a wrong primitive, a wrong value, a false bound throws (EngineError) and cannot reach a student. Every new argument and field is optional, so existing exercises build the same graph.

## 0. The idea: an integral is a number the engine knows two ways

An integral ∫ₐᵇ f(x) dx is, for the board, **a number** (or an expression in a parameter λ, k). The engine knows it two ways, and a template is built only when they agree:

1. **By the primitive** the content gives: F′ = f is checked by differentiating (pack C `checkPrimitive`), then F(b) − F(a) is computed.
2. **By quadrature**: adaptive Simpson on [a, b] (new `src/engine/integral.ts`, error below 10⁻¹¹ on the smooth integrands of the programme). The old `simpson` of `analysis.ts` stays as it is.

The two must agree to 10⁻⁹ (relative). So a primitive that is right up to a sign, a bound swapped, a value text that is wrong: each throws at build.

**What the student writes.** Nothing new on the pad structure: no ∫ node, no bracket [F(x)]ₐᵇ node. The integral is printed by the question; his lines are the calculation:

- the primitive, as in pack C: «F(x) = x³ − x² + x» (any primitive);
- the value, with the primitive as a **printed name** (the pack B1 `names` mechanism, the F(□) chip): «F(2) − F(0) = (8 − 4 + 2) − 0 = 6», or straight «(2³ − 2² + 2) − 0 = 6»;
- the integrals of the question by **their names** when a line relates them («I + J = π/2», «K = π/2 − 1», «(ln 2)/3 ≤ J»): the names I, J, K, L are keys on the step (new `ExprSpec.integrals` / `RelationSpec` `integrals`, put in before the line is read, like pack E's `terms`).

Why not a ∫ key: the editor would need a new node with three slots (two bounds and a body), drawn, moved through, spoken, replayed and read back; that touches about 15 shared files while 8 builders work in the folder. The bracket is the same. Both are the copy's notation; what the board checks is the primitive and the value, which the lines above carry. This is choice 1 in section 9.

## 1. The engine: `src/engine/integral.ts`

| function | what it says |
|---|---|
| `quad(fn, a, b, tol?)` | ∫ₐᵇ fn by adaptive Simpson (recursion depth 40, tolerance 10⁻¹² by default), a > b gives the opposite; NaN when the integrand is undefined at an inner point (a pole) |
| `integralOf(f, v, a, b, scope?)` | the same for an expression (safe parser AST) in the letter v, the other letters in `scope` (λ, n, k) |
| `checkIntegral({f, F, v, a, b, scope})` | F′ = f on ]a, b[ (`checkPrimitive`, 24 inner points), and F(b) − F(a) equal to the quadrature to 10⁻⁹: `{ok, value}` or why not |
| `checkParts({u, dv, du, V, v, a, b, scope})` | u′ = du and V′ = dv (`checkPrimitive`), the boundary term [u V]ₐᵇ, the rest ∫ du·V, and ∫ u·dv = [u V]ₐᵇ − ∫ du·V by quadrature |
| `holdsOnSegment(lower, f, upper, a, b)` | lower ≤ f ≤ upper at 401 points of [a, b] and every sample of the letters (a bound of an integrand) |
| `meanValue(f, v, a, b)` | (1/(b − a)) ∫ₐᵇ f |
| `boundFunction({f, lower, upper})` | F(x) = ∫ from lower(x) to upper(x) of f(t) dt: its value at x by quadrature, and F′(x) = upper′(x) f(upper(x)) − lower′(x) f(lower(x)) (the theorem, the bounds differentiated numerically) |

**Correctness.** Floats everywhere, at 10⁻⁹ relative for a content check, the line judges' own tolerances for his lines (10⁻¹² on exact lines, 10⁻¹⁰ with constants). An integrand undefined inside [a, b] throws at build.

## 2. `line.integral`: the value by a primitive (template `int_value`)

**What he types.** Card `primitive`: a primitive of the integrand (judged up to a constant, pack C's `upToConstant`). Card `value`: the value line, «F(b) − F(a) = … = value». Optional card `area`: the area in cm² («𝒜 = (4/3) × 4 = 16/3»). Picks: `form` (the form u′uⁿ, u′/u², u′e^u, the rule), `conclude`.

**Args.** `expr` (f), `from`, `to` (numbers, `"pi/2"`, `"e"`, a parameter's letter, an expression in it), `primitive` (F₀), `value` (text; must equal the engine's), `forms`, `knownWrong` (value slips), `primitiveGoals`, `primitiveWrong`, `primitiveName` (default F), `variable` (x, t), `known: true` (the primitive is printed or found earlier: no primitive card), `name` (the integral's name, I, J, K, L: a key on the value line), `integrals` (other named integrals of the question: `{ "I": {expr, from, to} }`, their values computed), `param` (`{name: "λ", on}` or `{name: "n", whole: {min, max}}`: the bounds or f use it, the value is a line in it), `area` (`true`: f ≥ 0 on [a, b] is checked, or `{between: "g"}` for the area between two curves, f − g ≥ 0 checked), `unit` (`{cm2: "4"}`: the cm² card).

**Judged by.** `primitive`: `judgeExprLine`, `upToConstant`. `value`: an exact line (`line.exact_real`, no x) with `names: {F: F₀}` and the integral names put in; ref = the value computed by the engine. With `param`, a line in λ (pack B1 `vars`), ref = F(b(λ)) − F(a(λ)). `area`: an exact line, ref = value × unit.

**Linearity and Chasles** (I + J = ln 2, I − J = 0, then J = ln(4/3); F(2) = 0 then Chasles): template **`int_steps`**, cards `step1` … `step8` like `seq_lines`: each step `kind: "value"` (an exact line whose ref is written with the named integrals: `"I+J"`, goals the printed value), `"line"` (an expression line in x: the integrand rewritten, «cos²x − sin²x = cos 2x»), or `"claim"` (a claim between numbers with the integrals' names, «(ln 2)/3 ≤ J»). `integrals` names every integral of the question; each value is computed by quadrature (and by its primitive when given).

## 3. `tpl.ipp`: integration by parts (template `int_parts`)

**What he types or picks.** `choice` (pick: which is u, which is v′; content's words), `du` (u′(x) = …, an expression line), `v` (v(x) = …, any primitive of v′: up to a constant), `boundary` ([u v]ₐᵇ written «u(b)v(b) − u(a)v(a) = …», an exact line with the printed names u and v), `rest` (the remaining ∫ u′v, as an `int_value` value line with its own primitive as G), `result` (the value: «K = π/2 − 1», an exact line; K by its name), `conclude` (pick).

**Args.** `u`, `dv`, `du` (checked: u′), `v` (checked: a primitive of dv), `from`, `to`, `value` (checked by quadrature of u·dv), `boundary` (text, checked), `rest: {primitive, value}` (checked as in `int_value`), `name`, `param` (as above: «∫₀^λ», x and λ in one line), `knownWrong` on each card (`duWrong`, `vWrong`, `boundaryWrong`, `restWrong`, `resultWrong`).

**Judged by.** `checkParts` at build; on the board, the same line judges as `int_value`. Two integrations by parts in a row (K = 2 − 5/e) are two `int_parts` steps, the second one's `name` used by the first one's `rest` line (`integrals`).

## 4. `tpl.integral_bounds`: positivity, order, encadrement, mean value (template `int_bounds`)

| `ask` | cards | he writes | judged by |
|---|---|---|---|
| `positivity` | `sign`, `conclude` | «pour x ∈ [0, 1], xⁿ/(1 + x) ≥ 0» | `fn_relation`'s claim node on [a, b] (built through `templateOf`), the conclusion «I ≥ 0» a pick the engine confirms (the value ≥ 0) |
| `order` | `lower`, `upper`, `integrate1`, `integrate2`, `bound`, `conclude` | the bounds of the integrand on [a, b] (one claim per card), the integrals of the bounds (value lines, their primitives as names), the encadrement of the integral «(ln 2)/3 ≤ J ≤ (ln 2)/2» | `fn_relation` claims, `int_value` value lines, and a claim between numbers (`num_claim` with the integral's name put in) |
| `mean` | `mean`, `conclude` | μ = (1/(b − a)) (F(b) − F(a)) = 2/π | an exact line, ref `meanValue`, names {F} |

**Args.** `expr`, `from`, `to`, `lower` / `upper` (expressions in x: the bounds of the integrand; checked by `holdsOnSegment`), `lowerValue` / `upperValue` (their integrals' values, checked), `lowerPrimitive` / `upperPrimitive`, `claim` (the encadrement as he writes it, checked numerically, the integral by `name`), `primitive` and `value` for `mean`, `param` (λ or n: the bounds hold for every sample).

## 5. `tpl.integral_function`: F(x) = ∫ₐ^{v(x)} f(t) dt (template `int_function`)

**What he types or picks.** `continuity` (pick: f continue sur I, donc F dérivable: the reason), `derivative` (F′(x) = …, an expression line in x; for ∫_{1/x}^{x}, the two bound terms), `value1` … `value4` (F(1) = 0, F(1) = π/4, F(2) = 0: value lines, the engine's values), `compose1` … `compose3` (φ(x) = F(x) + F(−x), G(x) = F(tan x), H(x) = F(x) + F(1/x): their derivative as a line with the printed name F′), `conclude` (pick: increasing, constant, odd).

**Args.** `integrand` (f in t), `lower`, `upper` (numbers or expressions in x), `on` (where x lives), `derivative` (text; checked against the theorem and against the numeric derivative of F), `derivativeGoals`, `values: [{at, value}]` (each checked by quadrature), `compose: [{name, expr, derivative, goals}]` (expr written with F: «F(x)+F(-x)»; its derivative checked numerically, his line read with F′ as a printed name), `constant` (a composed function's derivative is 0: its value at a point, checked).

## 6. Integral sequences Iₙ (pack E, now within reach)

A new sequence kind in `src/engine/sequences.ts`: `{ "integral": "x^n/(1+x)", "from": 0, "to": 1 }` (Iₙ = ∫ₐᵇ f(x, n) dx, n whole), with **I, J, K** as sequence names (`SEQUENCE_NAMES`, the editor's name letters: I(n) is typed from the term chips Iₙ, Iₙ₊₁). Its terms are computed by quadrature (`quad`), exact only where content gives a closed form that the engine confirms (`exact: {"0": "ln(2)"}`). Then pack E does the rest unchanged: «terms» lines (Iₙ + Iₙ₊₁ = 1/(n + 1), Iₙ₊₁ = e²/2 − ((n + 1)/2)Iₙ), lim lines (lim Iₙ = 0, lim n·Iₙ = 1/2 by `confirmsLimit`), monotony by the sign of Iₙ₊₁ − Iₙ (the integrand's sign a claim in x and n).

Within reach this way: 4sab-int-3 B2a, B2b, B3b, B4b, B5b; 4sab-int-4 B2a, B3b; 4sab-bac-se-int 1b, 2a. Not within reach: an encadrement whose bounds mix n and the terms (4sab-int-3 B5a, «2Iₙ ≥ Iₙ + Iₙ₊₁»: a «terms» relation, which pack E's relation judge does not read), and Iₙ with a real letter beside n.

## 7. `comp.AreaUnderCurve`: mockup only

*2026-12-11, owner «Yes, A for both»: build mockup A «Les quatre bords», with B's tap-to-hatch as a mode; C later (DECISIONS, D128 notes).*

A new screen (the shaded region between a curve, the axis or another curve, and two vertical lines; its sign, its unit square). Not built: three options in one static HTML file, `docs/content/mockups/area-under-curve-mockups.html`, on real exercises, for the owner's yes. Until then the area's **value** is played by `int_value` with `area` and `unit` (the computation lines); the region itself is the screen's job.

## 8. Shared files touched (small, targeted edits)

- `src/method/exprLine.ts`: `ExprSpec.integrals` and a three-line hook at the top of `judgeExprLine` and `equalsRef` (like `terms`).
- `src/method/relationLine.ts`: `integrals` on `Common`, the hook at the top of `judgeRelationLine`.
- `src/method/graph.ts`: `notationOf` gives the integral names as keys (`constants`) and the printed names (F, u, v) as chips on an exact line.
- `src/lesson/lines/editor.ts`: I, J, K, L join `SYMBOLS` (keys on a step that names them); F, G, I, J, K join `NAME_LETTERS` (F(2), I(n)).
- `src/engine/sequences.ts`: the `integral` kind, I, J, K as sequence names.
- `src/method/library.ts`: one import line. i18n: node names (fr, ar-TN; derja marked for teacher reading).

New: `src/engine/integral.ts`, `src/method/integralLine.ts` (the names put in), `src/method/templatesIntegral.ts`, `src/method/packD.test.ts`.

## 9. Rows served, and choices

Served after the pack (the result note lists them row by row): every row whose D needs are a value by a primitive (also with a parameter λ, k), a linearity / Chasles relation between named integrals, an integration by parts (also with λ), a positivity or an encadrement of an integral, a mean value, the derivative and values of F(x) = ∫ₐ^{v(x)} f, and the integral-sequence rows of section 6.

Stays missing: every row with `need:comp.AreaUnderCurve` (23 rows) until the screen is built, unless the coordinator narrows a row to its computation (section 7); `tpl.trig` and `tpl.absolute_value` needs (pack F, B2); the encadrements of section 6 that mix n and the terms.

Choices (for the owner):
1. No ∫ key and no bracket [F]ₐᵇ on the pad: the primitive is written as a name F(b) − F(a), and the integrals by their names (I, J, K, L). The copy («J'écris seul») keeps the full notation.
2. Integral names A, B, C, D cannot be keys: A and C are the counting keys A(n, p), C(n, p). A line about A writes its value, not its name.
3. A primitive is judged up to a constant (as in pack C); the value is judged exactly (10⁻¹²).
4. An integral with no closed form the engine knows (F(1) = π/4 from arctan) is valued by quadrature only, at 10⁻⁹; the content's exact text must agree.
