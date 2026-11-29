# Visuals audit: where a picture would help and why it is not there (2026-11-24)

The owner asked for this after the UX test (docs/ux-test-2026-11-24/REPORT.md §5). The curves and the other components are very important to explain, but the exercises barely use them. Note every place where one would help, then find why it is missing and how to fix it.

Scope:
- the 9 playable exercises, every question and every step;
- their help ladders and warm-ups;
- the 28 registered components;
- every road a picture can take to a step.

Method: read the code and the content. Nothing was changed.

---

## 1. In one paragraph

**Analysis is almost empty.**
- In 3 exercises with about 60 steps, the student meets a curve 4 times. Each time it is a read-only `FunctionPlot`, and it comes after he has already answered.
- The exponential exercise (4s-m-exp-ex1) has no picture at all. Its question «Tracer (C)» has no curve either.
- 6 of the 7 analysis components have never been used by any exercise: `LimitExplorer`, `FoldSymmetry`, `PointOnCurve`, `SecantToTangent`, `TangentSlope`, `VariationTableBuilder`.

**Probability is mostly covered.**
- The tree exercise and the 3ème exercises are mostly covered.
- bac2022c-ex2 has nothing, and a few steps of the others have nothing.

**The causes are structural, not missing ideas.**
- Known mistakes already name a picture (8 in «Étude d'une fonction», 11 in bac2022c-ex2, 16 in bac2022c-sc-ex2), but the board never showed one. Correction (2026-11-25, while building F1): these are component *names* only. The props (which function, which range) came from step variants in the old lesson, and only sc-ex2 has a few. So each picture still has to be written.
- The board's AI is given no component on any analysis question except three on the ln exercise.
- The help AI is told that words are enough for «Explique autrement».
- The warm-up, «L'idée», «La méthode» and «Des questions ?» have no place for a picture at all.

---

## 2. Every road a picture can take to a step, and whether it works

| Road | Where it is defined | Works on the board? | Used by |
|---|---|---|---|
| **R1. An extra on the route.** A frame with a component, placed `after` a card, a pick, `plan` or `read`. | exercise JSON `methods[].extras`; `src/method/expand.ts:408-428` | yes; every student sees it | analysis: 4 (all `FunctionPlot`, all after the answer); probability: about 12 |
| **R2. The exercise / question `figure`.** Drawn beside the step, live. | exercise JSON; `src/hybrid/figure.ts` | yes, for a `ProbabilityTree` only | bac2022p-sc-ex2, 3s-se-probabilites-ex2 |
| **R3. A help level 2 example `figure`.** Read-only. | `src/content/help/schema.ts:56` | yes | bac2022p-sc-ex2 only (15 trees) |
| **R4. A known mistake's `repairComponent`.** | `*.misconceptions.json`; `src/content/schema.ts:1026` | **no.** Only the old lesson's planner reads it (`src/planner/rules.ts` via `src/method/repairRoute.ts`), and only with a step variant drawn with that component. The board never does. | names only: ex4 ×8, bac2022c-ex2 ×11, sc-ex2 ×16 |
| **R4b. A method's `mistakePictures` (F1, built 2026-11-25).** | exercise JSON `methods[].mistakePictures`; `src/method/replies.ts` `withMistakePicture` | **yes**, under the mistake's message, the first time on a step (instant, no AI) | ex4 question 2 ×1 |
| **R5. The board's AI move.** The components listed for the question. | `src/ai/packs/notes.ts` (`components`) | only when the AI is called (an undiagnosed line); on most acts it is not | analysis: ln ×3 (copies of R1); ex4, exp: none |
| **R6. «Demande au prof» (D110).** May show any registered component. | `src/ai/help/menu.ts`, `prompt.ts` | yes, but rarely: see cause C4 | — |
| **R7. Old variants / deep dive.** | sc-ex2 `variants`, `dd_count_draws` | no, excluded from the board by design (`conductor.ts:15-18`) | — |

There is no road for a picture in these places:
- a **warm-up** question (`schema.ts:1206-1238`);
- help **level 1** «L'idée» or **level 3** «La méthode»;
- a **«Des questions ?»** answer;
- a **wrong pick**'s feedback (text only, `schema.ts:455`);
- the **full solution** card.

---

## 3. Why the pictures are missing (ranked by how much they block)

**C1. Prepared visuals for mistakes never show (R4).**
- «Étude d'une fonction» already maps its mistakes to components:
  - `value_at_0_vs_limit` → `LimitExplorer`;
  - `exp_neg_limit_wrong` → `LimitExplorer`;
  - `parity_odd_even_confusion` → `FoldSymmetry`;
  - `sign_arrow_mismatch` and `extremum_without_sign_change` → `TangentSlope`;
  - `prime_notation_unknown` → `SecantToTangent`;
  - `cancel_leaves_zero` and `exponent_rules_gap` → `NumericTwin`.
- In the UX test the student made `value_at_0_vs_limit`. That mistake names `LimitExplorer`, and nothing could appear: the board was built after the old lesson and never took over `repairComponent` (which, besides, holds no props).
- One more check is needed. The board names its mistakes `mut.<id>` (the `methodMutations.*` libraries), while the exercise's own files use plain ids. The two must be matched, by id or by a small map.

**C2. Content puts almost no picture on the analysis route (R1).**
- Only 4 extras, all `after` the answer: ln 1.a (+∞), ln 1.c, ln 5 and ex4 «Tracer».
- None uses `after: read`/`plan` (before he answers).
- None comes after a *wrong* answer: there is no such hook, see C5.

**C3. The board's AI has nothing to show, and could not draw it anyway (R5).**
- `notes.ts` lists no component for any question of ex4 or exp, and for only 3 of the ln questions.
- Even if listed, the AI can only name functions from the registry. That registry holds the `f_ex4` family and some demos (`engine/analysis.ts:31-78`). φ (ln), g and f (exp), and f (ln part B) are not in it, and `expr:` functions are reserved to «Demande au prof» (`analysis/schemas.ts:28-30`).

**C4. «Demande au prof» is steered away from pictures (R6).**
- `src/ai/help/prompt.ts:49`: «Explique autrement: words and formulas are usually enough». That is the button pressed in the UX test, and the answer was text only.
- `prompt.ts:47`: never the exercise's own function. So the help can never show φ's curve, which is often the very picture the step is about.

**C5. Missing slots.**
- There is no picture field in the warm-up, levels 1 and 3, «Des questions ?», wrong-pick feedback or the solution card.
- There is no "after a wrong answer" hook on the route: extras always show to everyone.

**C6. What the components cannot draw today (props limits).** Analysis:
- **`FunctionPlot`:**
  - one curve, and no line y = ax + b, although `PlotCanvas` already supports a second curve (`FunctionPlot.tsx:29-32`). So Δ, Δ′, T, y = x − 1 and y = x + 1 cannot be drawn, and «Tracer Δ et T» shows neither line;
  - the asymptote marker is horizontal only (`schemas.ts:64`), and `vline` must sit inside the domain, so ln curves start at 0.05 and the fall near 0 is cut off;
  - every `expr:` curve is titled «f(x)», even for φ.
- **`LimitExplorer`:**
  - ±∞ only: no 0⁺, 0⁻ or x → 1;
  - it describes a quotient only, not a ∞ − ∞ difference;
  - no asymptote line for slow limits (ln x / x).
- **`FoldSymmetry`:** about the y-axis only, so no symmetry about O for an odd function.
- **`VariationTableBuilder`:** no pole and no 0⁺ end.
- **`SecantToTangent`:** from the right only.

Probability:
- **outcome components:** at most 60 outcomes, so none can draw 120 draws, 210 comités or 720 bureaux;
- **`SlotsPattern`:** n ≤ 7;
- **`ProbabilityTree`:** at most 3 levels and 8 paths;
- **`EventAreaModel`:** cannot hide a count, so on a complement question it can only come after the answer;
- **`BinomialExplorer`:** has no target line.

Components no exercise uses at all:
- `LawBuilder`, `LawChart`, `UrnTemplate`, `ExampleGenerator`, `NumericTwin`, `StepThrough`;
- the 6 analysis components above.

---

## 4. Where a picture would help (the "yes" moments)

"After the pick" means the picture confirms what he chose. "After a wrong answer" needs the C1/C5 hook. "Before" means `after: read`/`plan` today.

### Analysis

**bac2022c-ex4 «Étude d'une fonction»**

| Step | Picture | When |
|---|---|---|
| A1 parity (`mA1`) | `FoldSymmetry` of f on [−3, 3]: the curve folds onto itself | end of the step |
| A2 rewrite (`mA2.c_rewrite`) | `LimitExplorer` of f with its numerator and denominator at +∞: why ∞/∞ must be rewritten | before he writes (the value 0 is printed in the question) |
| A2 meaning (`mA2.c_interpret`) | `FunctionPlot` of f on [0, 8] with the asymptote y = 0 | after the pick |
| A3b sign of f′ (`mA3b.c_sign`) | `TangentSlope` of f with its sign table | after a wrong pick |
| A4 symmetry pick (`c_sym`) | `FoldSymmetry` | after a wrong pick (axis vs origin) |

**4s-m-ln-ex1 «Logarithme, asymptote et tangente»**

| Step | Picture | When |
|---|---|---|
| 1.a 0⁺ meaning (`ln1A1a1.c_interpret`) | `FunctionPlot` of φ from 0, with x = 0 drawn | after the pick |
| 1.b meaning (`ln1A1b.c_interpret`) | `SecantToTangent` of φ at x = 1: the quotient is the secant's slope | after the pick |
| 1.d (`ln1A1d`) | φ ≤ 0 with equality at 1 (ideally ln next to y = x − 1, needs C6) | end |
| B1a meaning (`ln1B1a.c_interpret`) | `FunctionPlot` of f from 0 with x = 0 | after the pick |
| B1b2 (`ln1B1b2`) | `LimitExplorer` of (1 + ln x)/x at +∞ (the gap shrinks), then f with Δ (needs C6) | before the rewrite; Δ after the pick |
| B1c position (`ln1B1c`) | `FunctionPlot` of the gap, by sign, with B marked | end |
| B3 α (`ln1B3`) | f with y = 0, then a zoom on [0.45, 0.5] with points 0.47 and 0.48 | after `c_tvi`, zoom after `c_frame` |
| B4a tangent (`ln1B4a`) | `TangentSlope` of f at 1 (and T, Δ once lines exist) | after `c_parallel` |
| B4b position (`ln1B4b`) | the gap's sign, touching at 1 | end |
| 5 Tracer | the existing plot plus Δ, T, x = 0 (needs C6) | same place |
| 1.a +∞ (existing curve) | fix the cut-off fall near 0; label it φ | — |

**4s-m-exp-ex1** (nothing today)

| Step | Picture | When |
|---|---|---|
| A1a1 (`exp1A1a1`) | help level 2 figure: `LimitExplorer` of eˣ at −∞; then g on [−5, 3] | help / after the pick |
| A1a2 (`exp1A1a2`) | `LimitExplorer` of eˣ/x at +∞: the exponential beats x | after a wrong meaning |
| A1b sign (`exp1A1b`) | `TangentSlope` of g with its table (minimum at 0) | after a wrong sign / end |
| A1c (`exp1A1c`) | g ≥ 0 touching at 0 (ideally eˣ next to y = x + 1, C6) | end |
| B1a odd (`exp1B1a`) | `PointOnCurve` of f with its mirror (FoldSymmetry cannot do O, C6) | end |
| B1b1/b2 (`exp1B1b*`) | eˣ − 1 by sign (help); f with x = 0 | help / after the B1b2 pick |
| B2d, B2e2, B2e3 | `LimitExplorer` of the gaps 2/(eˣ − 1) and 2eˣ/(eˣ − 1); C above or below Δ, Δ′ | after the picks |
| B3b table (`exp1B3b`) | f on [−4, 4] with x = 0: two branches | end |
| B4 α, −α (`exp1B4`) | zoom with 1.54 and 1.55; f with y = 0: two symmetric roots | after `c_frame` / `c_conclude` |
| B5 «Tracer (C)» | the curve itself (like ex4's «Tracer») | after the last pick |

**Warm-ups.** These need a slot first (C5); show after his answer.
- ex4: lim e^(−x) (curve of e^(−x) with y = 0); sign of e^(−3) (eˣ by sign).
- ln: where ln x < 0 (ln by sign).
- exp:
  - lim eˣ at −∞ (eˣ with y = 0);
  - sign of eˣ − 1 for x < 0;
  - an odd function (x³ with its mirror).

### Probability and counting

| Exercise | Step | Picture | When |
|---|---|---|---|
| bac2022c-ex2 (nothing today) | 1a | `Urn` select (0 and 0′ are two balls), then `EventPicker` «same number» | before / after a wrong favourable count |
| | 1b | `ComplementView` «at least one 0» from its complement | after the pick |
| | 2a law of the product | `OutcomeSpace` coloured by product (7 of 10 give 0), `LawBuilder` | after the values pick / after a wrong line |
| | 3a binomial | `OutcomeSpace` lit for B; a small tree with n = 3 | help |
| | 3b smallest n | `BinomialExplorer`, n slider, p = 7/10 | after a wrong answer |
| bac2022c-sc-ex2 | 1 favourable | `ChoiceProduct` 4 reds × 15 pairs of blacks | after the reason pick |
| | 3a C(n,k) places | `SlotsPattern` twin n = 5, k = 3 | help level 2 |
| bac2022p-sc-ex2 | t4 backwards | `EventAreaModel` with the conditional overlay | after a wrong answer |
| 3s-se-denombrement-ex1 | 1b / 1c | `EventAreaModel` M4 / M6 (union, then complement) | after the pick / after a wrong answer |
| | 3b C(10,6) = C(10,4) | `SlotsPattern` bridge twin | help level 2 |
| | 5b at least 2 | `EventAreaModel` slices by size | after a wrong answer |
| 3s-se-denombrement-ex2 | 1c no boy | `ChoiceProduct` from the girls only | after a wrong answer |
| | 2c / 2d | `EventAreaModel` «at least 1»; `GroupBoxes` Rim / Omar | end |
| | 3d, 4b, 4c | `ChoiceProduct` strips (the 2⁶ part, the block, the pinned chairs) | after a wrong answer |
| 3s-se-probabilites-ex2 | 2a / 2b | `Urn` without replacement; `EventPicker` | before / after the pick |

Probability warm-ups:
- **bac2022p:** the node / the F/A branch.
- **probabilités:** the path with 1/3 and 1/2.

---

## 5. How to fix it (cheapest and widest first)

| # | Fix | Effect | Size |
|---|---|---|---|
| **F1** ✓ | **A picture under a known mistake's message** (built 2026-11-25, see §7): the method's `mistakePictures` gives the component and its props; the board shows it after the message. The board's `mut.<id>` and the exercise's ids both match. | Every mistake the engine names can now show its picture, after a wrong answer. Each picture is a few lines of content: the 35 names say which component, the props are still to write. | M (done) + S per picture |
| **F2** | **Content: add extras at the "yes" moments** (§4), starting with: ex4 A1 and A2 meaning; ln 1.a 0⁺ and B1a meaning; exp «Tracer (C)» and B1b. Use `after: <pick>`, or `read` before the answer. | The analysis steps show their curve. Each one is checked by the existing content tests. | M (content) |
| **F3** | **`FunctionPlot` upgrades:** a second curve or a line y = ax + b; a vertical asymptote marker; a domain open at a pole (from 0); the function's own name (φ, g). | «Tracer Δ et T» becomes possible; ln curves stop being cut off; no more «f» for φ. | M |
| **F4** | **Slots for a picture:** warm-up questions (shown after his answer, with B7's feedback); help level 1; «Des questions ?» answers. Plus an "after a wrong answer" hook on picks. | The e^(−x) misconception from the test gets its curve. | M |
| **F5** | **«Demande au prof»:** allow a component for «Explique autrement»; allow the exercise's own curve where the step is about reading it, once he has answered. | The AI help starts using the graphs. | S (prompt + tests) |
| **F6** | **Register φ, g, f (ln B), f (exp)** so the board's AI can draw them; then list components in `notes.ts` for the analysis questions. | The board's AI can use curves too. | S–M |
| **F7** | **Other component limits:** `LimitExplorer` at 0⁺ / 0⁻; `FoldSymmetry` about O; probability twins for big counts. | Rarer cases. | L, later |

Suggested order:
1. F1 (the biggest effect for the least work);
2. F2 on the top moments, with F3 in the same pass because several moments need the axis at 0 or a line;
3. F4 with group 4 (the warm-up);
4. F5 and F6;
5. F7 later.

---

## 6. Questions for the owner (with a default if no answer)

1. **When should a picture come: before he answers or after?** A curve shown before a «meaning» pick gives the answer away.
   *Default:* after his answer (it confirms) or after a wrong answer (it explains); before only for a picture of the situation (an urn, a tree) that does not show the result.
2. **May «Demande au prof» draw the exercise's own function?**
   *Default:* yes, once he has answered the step or after a wrong answer; never on a step where the picture is the answer.
3. **Mockups before building:** F1 and F2 change what the student sees.
   *Default:* show three mockups first, then build:
   - ln 1.a 0⁺: the curve after the meaning pick;
   - ex4 A2: the `LimitExplorer` after the «value at 0» mistake;
   - warm-up lim e^(−x): the curve after a wrong answer.

---

## 7. Built

**F1, 2026-11-25** (owner: «Start with 2 (F1)», after the mockups).

- **Content:** a method step can list `mistakePictures`: `{ on, prompt?, component }`. `on` is the mistake's id, with or without `mut.`. The loader checks that the id is known and the props are valid.
- **Board:** the first time a mistake is explained on a step (a line or a pick), its picture comes last in the reply, after the message and the notes. It is live (slider, taps) while it is the newest answer, and a picture to look at after. It is instant: no AI call, and it is kept over a template rewording.
- **Record:** when he acts again, the picture goes into the question's record with its final state (`source: 'content'`), like the content's other pictures.
- **`LimitExplorer`:** gets `startX`, so the slider can start at x = 0, where his answer came from. `startX` is hidden from the AI's component list, so the AI prompts are unchanged.
- **First picture:** exercise 4, question 2, `value_at_0_vs_limit`. It shows f with eˣ and 1 + e²ˣ from x = 0, with the prompt «في الصفر، الكسر يعطي اللي كتبت. حرّك لليمين…». The prompt is unreviewed.
- **Not covered:** the solo sheet («J'écris seul») shows the message but not the picture. The other 34 mistake names have no props yet.
- **Checked:**
  - tests in `bac2022cEx4.test.ts`, `HybridLessonScreen.test.tsx` and `components.test.tsx`; full check green;
  - iPhone 16e with no AI ($0.0000): `visuals-audit/F1-value-at-0-picture-x0.png`, and the slider moved to x = 7 in `F1-value-at-0-picture-x7.png`.

## Sources

Two read-only audits, of analysis and of probability, plus checks of the code cited above (the extras hook, the `repairComponent` reader, the props schemas, the help prompt, the tutor notes). The detailed per-step tables, with props for each moment, are kept in the session and can be added here on request.
