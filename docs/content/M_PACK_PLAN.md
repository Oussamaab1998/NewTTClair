# Pack M «probability additions»: build plan

**State (2026-12-08): built, not committed.** Every piece below is in the code with its tests (`src/method/packM.test.ts`, 40); the result is in `MISSING_PIECES.md` section 4, «Pack M result».

Pack M of `docs/content/MISSING_PIECES.md` (D128, phase B, section 4). Shared pieces only, no exercise. Written 2026-12-08 from the code on `probability-v2` (packs 0, A, B1 committed in 0b43e55; packs C and E run at the same time in this folder).

The map rows each piece must serve are the rows of `docs/content/b1/*.json` whose `needs` hold the piece's id: 13 rows for `prob_continuous`, 4 for `law_general`, 5 for `count_two_urns`, 1 for `urn_two_attributes` (23 rows, 8 exercises).

Every truth below comes from `src/engine`; no LLM judges a line, nothing is `eval`ed. Every new argument is optional: an exercise that does not use it builds the same graph as before. All slips are computed from their expressions; a slip that lands on the right value is a trap, never a credit (the rule of every law template).

## 0. Where each piece goes

| Piece | Where | Why there |
|---|---|---|
| `tpl.law_general`, independence | new ask `independence` of `tree_from_urn` (`templatesUrnTree.ts`) | both rows are trees already built with `tree_from_urn` (D127 given branches); the tree's own values feed the product |
| `tpl.law_general`, a game with gains | new optional arg `gain` of `num_law` (`templatesLaw.ts`), and `ask: "values"` | the urn and the draws are `num_law`'s; only X is an affine image of the count of reds |
| `tpl.prob_continuous` | new template `prob_continuous` (`templatesContinuous.ts`), engine `src/engine/continuous.ts` | no continuous law exists yet; the exact line, the rounding and the ⇔ chain are reused from `num_exact` (pack A) and `fn_equiv` (pack B1), not rewritten |
| `tpl.count_two_urns` | new template `count_two_urns` (`templatesTwoUrns.ts`), engine `src/engine/twoUrns.ts` | `count_product` and the `urn_*` templates read one pool; the forms reuse `chooseForms` and the product helpers of `templatesCount.ts` |
| `tpl.urn_two_attributes` | new template `urn_two_attributes` (same file), engine `src/engine/twoUrns.ts` | a `Ball` carries one value per colour (`validateUrn`); the engine schema is not changed, the template enumerates its own balls |

## 1. `tpl.law_general`

### 1a. Independence (4s-ps-proba-1 Q4, 4s-ps-proba-2 3b.ii, the pilot)

**What he types:** p(E ∩ M) = p(E) × p(M/E) = 1/3 × 2/5 = 2/15 (a line), then p(E) × p(M) = 1/3 × 2/5 = 2/15 (a line); he picks «égales» or «différentes», then «indépendants» or «pas indépendants».

**Args:** `tree_from_urn` with `ask: "independence"` and the tree as today (urn or given `branches`, `events`). Cards `a_and_f` (line), `product` (line, node `a_times_f`), `compare` (pick, a `count_claim` card: `predicts: "q"`, `actual: "m"`), `conclude` (pick).

**Judged by:** the tree's values from `solveTwoEventTree` (engine), and the new `independence(pA, pB, pAandB)` in `src/engine/independence.ts` (exact product, equal or not). The graph's named values `m` = p(A ∩ B), `q` = p(A) × p(B) let the loader check the authored truth of the compare card against the engine.

**Slips:** p(A) + p(B) for the product; p(A) × p(B/A) for p(A) × p(B) when they differ (`branch_for_path` family); the existing path slips on `a_and_f`.

### 1b. A game with gains (4s-ps-va-1 Q1, Q2)

**What he types:** Q1, one line per value: 0 rouge: X = 0 × 5 − 3 = −3; 1 rouge: 5 − 3 = 2; 2 rouges: 10 − 3 = 7. Q2: p(X = −3) = C(4,2)/C(6,2) = 6/15, …, then the sum is 1 (the cards of `num_law`).

**Args:** `num_law` with `balls` (0 for white, 1 for red), `valueFn: "sum"` and `gain: { "per": 5, "stake": 3 }` (X = per × valueFn − stake; `per` ≠ 0, whole numbers). `ask: "values"` gives only the card `values` with one line node per value (`v_m3`, `v_2`, `v_7`; «Montrer que»: the value alone is not credited). Without `ask`, the law as today, on X's values.

**Judged by:** `law` and `enumerateOutcomes` (engine) on the draws, then the affine map, computed exactly.

**Slips:** the stake forgotten (5 × c), the stake added (5 × c + 3) on the values; on the law, the slips of `num_law` (balls instead of pairs, ordered draws, upside down).

## 2. `tpl.prob_continuous`

One template, `prob_continuous`, `law: "uniform"` with `on: [a, b]`, or `law: "exponential"` with `lambda` (an exact text: `"0.15"`, `"-1/2*ln(0.8)"`). `variable` is the paper's capital letter (X by default; T, D). Events are intervals `{ "from"?: c, "to"?: d }` (open or closed does not matter for these laws).

| Ask | Cards | Rows |
|---|---|---|
| `prob` | `formula` (pick), `value`, `approx` (exponential with `round`) | va-1 5a, 5b; 2025c-1 4a, 4b; va-2 B2; 2026c-3 Q1 |
| `conditional` | `formula` (pick), `meet` (pick: (X > 5) ∩ (X > 3) = (X > 5)), `inter`, `given`, `quotient`, `approx` | va-1 5c; 2025c-1 4c; va-2 B3; 2026c-3 Q3 |
| `parameter` (exponential) | `formula` (pick), `equation` (a ⇔ chain in λ), `approx` | va-2 B1 |
| `threshold` (exponential) | `formula` (pick), `equation` (a ⇔ chain in t, λ a constant), `approx`, `months` | va-2 B4; 2026c-3 Q2 |

**What he types:**
- uniform: p(3 ≤ T ≤ 5) = (5 − 3)/(6 − 0) = 1/3, an exact fraction (a value node, reduced); the conditional (1/3)/(1/2) = 2/3 in three lines.
- exponential: exact lines on the calculator pad with √ e ln and the λ key (pack A `exact`, pack B1 `constants`): p(D ≤ 4) = 1 − e^(−4λ) = 1 − 0,8² = 0,36; e^(−5λ)/e^(−3λ) = e^(−2λ) = 0,8; e^(−0,45) then ≈ 0,638.
- parameter: e^(−2λ) = 0,8 ⇔ −2λ = ln 0,8 ⇔ λ = −(1/2) ln 0,8 (a `fn_equiv` node in λ), then λ ≈ 0,112.
- threshold: 1 − e^(−0,15t) = 0,5 ⇔ … ⇔ t = ln 2/0,15 (a `fn_equiv` node in t with the constant λ), then ≈ 4,621, then 55 months.

**Args:** `event`, `given` (conditional), `from: { event, p }` (parameter: p(X > 2) = 0,8 → λ), `p` and `side: "le" | "gt"` (threshold), `round: { places }`, `months: true` (threshold: the nearest whole number of months, «à un mois près»), `target` / `goals` (the final forms of an exact step; default: the engine's canonical form), `knownWrong`.

**Judged by:** `src/engine/continuous.ts`: `uniformProbability` (exact fraction of the overlap over b − a), `exponentialProbability` (1 − e^(−λt) and e^(−λt), floats, with the canonical exact text), `exponentialParameter` (λ = −ln S/t), `exponentialThreshold` (t = −ln S/λ). The exact steps are `expr` nodes with `exact: true` and the constant λ (exprLine, 10⁻¹⁰); the chains are `fn_equiv` nodes (relation engine, `sameTruthSet`); the rounded values are `roundedValue` (pack A).

**Slips (uniform):** divided by b instead of b − a (a trap when a = 0); the length of the wrong side (p(T > 4) as (4 − 0)/6); upside down; the conditional as p(A) alone, as p(A ∩ B) alone, as p(B)/p(A ∩ B). **(exponential):** the side swapped (e^(−λt) for 1 − e^(−λt)); λ in place of −λ; the rounded λ used for the months (74 for 75); the floor for the nearest month.

## 3. `tpl.count_two_urns` (3s-discret-den-4 A1a to A1e)

**What he types:** 1a: C(7,2) × C(6,2) = 21 × 15 = 315 («Montrer que»). 1b: C(4,2) × C(2,2) = 6. 1c: one product per case (2 + 0, 1 + 1, 0 + 2 reds) then their sum 36 + 96 + 3 = 135. 1d: 315 − C(3,2) × C(4,2) = 297. 1e: the cases 0 = 0, 1 = 1, 2 = 2, then 18 + 96 + 6 = 120.

**Args:** `urns: [{ "reds": 4, "others": 3, "k": 2 }, { "reds": 2, "others": 4, "k": 2 }]`, `ask`:
- `total`: cards `first` (C(7,2)), `second` (C(6,2)), `product` (their product, «Montrer que»);
- `reds` with `count: j` (exactly j reds in all; j = 4 is «4 rouges»): cards `split` (pick: the cases by the reds of U₁; only when there are two cases or more), `cases` (one line node per case, `case_<r1>_<r2>`), `sum` (when two cases or more);
- `at_least`: cards `none` (C(3,2) × C(4,2)), `result` (total − none; the total is printed or an earlier answer);
- `same`: as `reds`, the cases r₁ = r₂.

**Judged by:** `src/engine/twoUrns.ts`: every pair of draws (one draw from each urn, `enumerateOutcomes`) is listed and counted; each case's product of `choose` must agree with the listing.

**Slips:** added instead of multiplied (21 + 15); one urn of 13 balls (C(13,4), C(13,2)); a case forgotten (the sum without it); the reds alone in a case (the whites of the urn forgotten); at least one as total − 1.

## 4. `tpl.urn_two_attributes` (3s-discret-pro-4 A2b)

**What he types:** he picks what A ∩ B is (same colour and same number: the two red 1, or two of the three white 2), then card(A ∩ B) = C(2,2) + C(3,2) = 4, p(A ∩ B) = 4/21, then p(A ∪ B) = 9/21 + 9/21 − 4/21 = 2/3.

**Args:** `urn_two_attributes` with `balls: [["R", 1], ["R", 1], ["R", 2], ["B", 1], ["B", 2], ["B", 2], ["B", 2]]` (a colour letter and a number), `k: 2`, `ask: "and"` (cards `describe` pick, `fav`, `ratio`, then `union` when `union: true`). The two events are «same colour» (A) and «same number» (B), the names `events: ["A", "B"]`.

**Judged by:** `twoAttributeCounts` in `src/engine/twoUrns.ts`: the draws listed, each event counted on the listing; the forms are the sums over the (colour, number) groups of `choose`.

**Slips:** A ∩ B taken as A (every same-colour pair), as p(A) × p(B) (independence assumed); the union without the intersection taken away (18/21).

## Order and checks

Order: engine files with their tests, then independence (the pilot's missing row), gains, the two-urn pieces, the continuous laws. After each: `npx tsc --noEmit`, `npx eslint` on the files touched, `npx jest src/method/packM.test.ts`, and at the end `npx jest src/method src/engine src/content`.

## Screen changes

None. New slips get their texts in `methodMutations.law.misconceptions.json` (derja `reviewed: false`, for the teacher). The λ and t keys are pack B1's; the calculator pad is pack A's. No exercise uses any of this until content asks for it.

## Left out on purpose

- A die's law with gains (the description's «a die»): no mapped row needs it beyond what `prob_events` (a loaded die) and `tree_from_urn` (D127 given branches) already do.
- The rounding inside the tree templates (the `extend` rows of 4s-ps-proba-1 Q3 and Q5): not in this pack.
- The «p(D/A) ≠ p(D)» route to independence: accepted as a second road only if a teacher asks; the product route is the one the corrigés write.
