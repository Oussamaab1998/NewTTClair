# Retest of «Logarithme, asymptote et tangente» (4s-m-ln-ex1), 2026-11-25

The owner tried the exercise on his phone and said:
- he did not understand how the limit is calculated;
- the derja was very hard to understand;
- in the last step («other example»), the keys were not the ones of the exercise: no limit, and other inputs missing.

He asked whether the content is the problem, or something else.

How I tested:
- question 1.a at 0⁺ was played as a first-time student on the iPhone 16e simulator, with every help level opened, then the recipe, then the similar question;
- question 1.a at +∞ was opened;
- the help and the content were read for 1.a and 1.b.

There was no AI ($0.0000), so «Demande au prof» was not part of this test. Screens are in `screens/`.

**Short answer: both.**
- The missing keys are a **code bug**: it affects 46 similar questions, in ln and in exp.
- A second code gap: **the function is never shown pinned** in these two exercises.
- The «I don't understand how we calculate the limit» part is the **content**:
  - the one fact that decides the limit comes last (help level 3);
  - it is never shown;
  - the +∞ example never reads its own result.
- The hard derja is mostly **content style**: the math is said in French words inside Arabic sentences, instead of being shown as math.

---

## 1. Code bugs (sure, fixable without touching the content)

### K1. The similar questions lose the step's special keys

Screens: `06` (the question) next to `08` (its similar question).

| | Question 1.a, limit line | Its similar question (g(x) = ln x + x² − 3) |
|---|---|---|
| Tiles | φ(x), ln(x), 0 | ln(x), 0 (no g(x)) |
| Extra row | `lim ∞ 0` | none |

The student cannot write «lim» at all on the similar question. Relations lose `< ≤ > ≥ ⇔` and encadrements lose `α` the same way.

- **Where:** in `StepCard.tsx`, the similar frame calls `sheet(null, null)`, so `notationOf(null)` is null. `SimilarKeys` (`useHybridSession.ts`) carries the letters and the printed pieces, but not the notation.
- **Scope:** 46 of the 48 similar questions of the two new analysis exercises: 22 in ln and 24 in exp. That is every limit, relation, equivalence and encadrement question. Exercise 4 is not affected.
- **Why the tests missed it:** the play tests send each line straight to the engine and never use the keypad. The screen tests use a probability exercise, whose similar questions need no special keys.
- **Fix (small):**
  - give `SimilarKeys` the notation of the similar question's own graph: the union over its line nodes (limits, relations, α, the name tiles such as g(x), and the lim long-press points);
  - add a screen test per template.

### K2. φ(x) (and f(x), g(x)) is never pinned on screen

Screens: `02`, `06`, `09`.

- The card that pins «f(x) = …» (and «BUT» for a «Montrer que») reads only the exercise-level `statement.math`.
- ln and exp define their functions in Partie A and Partie B, so they have none. The student writes lim φ(x) without φ(x) = ln x − x + 1 anywhere on screen. It is only in the «L'exercice» sheet.
- The card is also shown only on writing steps. A pick that asks «where does each piece go» (screen `02`) does not show the pieces.
- **Fix (small):**
  - take the question's function from its method graph, which already holds the name and the expression: «φ(x) = ln x − x + 1»;
  - show it on picks too.

---

## 2. Content: why «how do we calculate the limit» is not understood

### C1. The fact that decides the limit at 0⁺ comes last, and is never shown

Screens: `02` to `05`.

The whole answer is: **ln x → −∞ when x → 0⁺**, and −x + 1 → 1. So the sum → −∞. Here is when the student gets each piece:

| Where | What he gets |
|---|---|
| The first step (a pick) | «choose the sentence that says where the pieces go». The pieces are not named and φ is not on screen (K2). |
| Help 1, «L'idée» | «look at each piece alone; if one goes to infinity and the others to numbers, the result reads directly». Still no pieces, and no fact about ln. |
| Help 2, «Un exemple résolu» | g(x) = 5 − ln x, «lim(−ln x) = +∞». Stated, not explained. It also goes the other way (+∞) from the question (−∞). |
| Help 3, «La méthode» | **only here**: the rule lim ln x = −∞ at 0⁺, as a box to accept. |

**Fix:**
- name the two pieces with their math at level 1;
- put the ln curve near 0 next to it: the picture of «ln x falls without end along the y-axis» (visuals audit F2/F4, a `FunctionPlot` of ln with the line x = 0).

### C2. At +∞ the factorisation is a ritual: its «why» is missing

Screen `09`; help in `content/help/4s-m-ln-ex1.json`.

- **The first act is the hardest line.** It asks «write the limit and change the writing: factor out «la variable»», and it expects `lim(x→+∞)(ln x − x + 1) = lim(x→+∞) x(ln x/x − 1 + 1/x)` typed in one go.
- **∞ − ∞ is only in words.** It is said («one piece grows, the other falls»), never written as (+∞) + (−∞).
- **The example never reads its own result.** It writes 3x − ln x = x(3 − ln x/x) and stops. It never says 3 − ln x/x → 3, then x → +∞, so the product → +∞. That reading is exactly the «how we calculate the limit» the student asked about.

**Fix:**
- end the example with its reading line;
- write the indeterminate form as math;
- split the step: first the factored expression alone (no lim), then the reading.

### C3. The right card stands out

Screen `02`.
- On the «pieces» pick, only the right card has a math line (ln x → −∞, −x + 1 → 1), and that card states the whole answer.
- The wrong cards are words only, so a student can pick by shape.
- **Fix:** a math line on every card (the wrong ones: ln 0 = 0, «−∞ with a number = forme indéterminée»).

### C4. The derja is hard: math said in French words inside Arabic sentences

Counts over the exercise, its help and its trip:

| What is written | Times | What a student reads in class |
|---|---|---|
| «la variable» (for x) | 141 | x |
| «le logarithme» (for ln x) | 91 | ln x |
| «moins / plus l'infini» | 60 | −∞, +∞ |
| بلا حدّ («without limit», for → ±∞) | 34 | → −∞ |
| ما لا نهاية / لا نهاية (MSA) | 33 | l'infini |
| كتيبة («writing», for a form or an expression) | 61 | écriture, forme |
| عامل مشترك (MSA, «common factor») | 6 | facteur commun |
| الشكل موش غامض (a word-for-word «form not indeterminate») | 6 | pas une forme indéterminée |

Example of what the student reads, from screen `02`:

> le logarithme يهبط بلا حدّ، والباقي يقرب لعدد: هذا موش forme indéterminée.

The same thing as math is one line: ln x → −∞ and −x + 1 → 1.

Every sentence switches direction 2 to 4 times, and the facts are in the words, not in the math.

**Why it is written this way:**
- the rule «no math inside an Arabic sentence» (CLAUDE.md) pushes authors to say x in words;
- the 2026-11-22 replacement المتغيّر → «la variable» spread that word everywhere.

**Proposal** (needs the owner and the teacher):
- one short derja sentence with no math in it, then its math on its own line;
- the screen `02` card already does this well for its last line;
- French for the nouns students hear in class;
- no MSA (ما لا نهاية, عامل مشترك).

This is a rewrite of the explanations, not of the engine.

### Smaller

- **The recipe adds an abstract task** (screen `07`): choose 3 to 5 sentences in order, with trap sentences. It comes right before the similar question. Owner's choice whether it stays every time.
- **Not a bug:** a full stop after a French word at the end of an Arabic sentence shows at the far left («.forme indéterminée»). That is correct right-to-left punctuation.

---

## 3. Fixes, in order

| # | Fix | Kind | Size |
|---|---|---|---|
| 1 | K1: the similar questions get the step's keys (lim ∞, ≤ ≥ ⇔, α, g(x) tiles) | code | S |
| 2 | K2: φ(x) / f(x) pinned on every step of ln and exp | code | S |
| 3 | C1 + C2: level 1 names the pieces with math; the ln curve near 0; the +∞ example reads its result; ∞ − ∞ written; the +∞ step split in two | content (ln, then exp) | M |
| 4 | C3: math on every card of the analysis picks | content | S |
| 5 | C4: rewrite the explanations: short derja, math on its own line, no MSA. **Mockup of one step first**, then the teacher reads it | content + review | L |

Items 1 and 2 are pure code and can be done now. Items 3 to 5 change what the student reads. Following the mockup rule, one step (1.a at 0⁺) would be rewritten and shown first.

---

## 4. Fixed (2026-11-25, owner: «Yes, fix both»)

- **K1, fixed:**
  - A similar question now takes the keys of its own graph: `graphNotationOf` in `src/method/graph.ts` merges every line node's lim / ∞, relations, α, name tiles and lim points. It reaches the keypad through `SimilarKeys.notation`.
  - Checked: the 22 ln and 24 exp similar questions all get their keys (`AnalysisBoard.test.tsx`). The 1.a similar question shows `lim` and `∞` on screen.
  - On the simulator: tiles g(x), ln(x), 0 and the `lim ∞ 0` row (`screens/after-fix/K1-similar-keypad-lim.png`).
- **K2, fixed:**
  - The pinned card takes the function of the question's part: the first math line of its part's opening, else the exercise's. It shows on the picks too; «BUT» stays on the writing steps only.
  - ln's two part openings now put the formula on its own line, like exp's (same words).
  - On the simulator: φ(x) = ln x − x + 1 above the first pick (`K2-phi-pinned-on-pick.png`) and in the paper (`K2-paper-partie-a.png`). Partie B pins f(x) (test).
  - Exercise 4 also pins f(x) on its picks now.
- `npm run check` is green (380 suites), and `check:exercise 4s-m-ln-ex1` passes. Nothing is committed.
- Content items C1 to C4 are not started; they wait for a mockup of one rewritten step.
