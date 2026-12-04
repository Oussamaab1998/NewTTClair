# Help in three kinds, chosen by what helps him (D125)

Owner decision D125 (2026-12-03), from the canvas «MathClair · Comment il comprend (aide adaptée)»:
https://claude.ai/artifact/VhbKoAhaeFBY9b9vVpmCos

## What the student gets

- Levels 1 and 2 of «Je ne sais pas» each come in three kinds: **Dessin** (a picture), **Exemple** (small numbers), **Règle** (the rule in clean lines).
- The kind that has helped **him** most opens first. He sees the three tabs and can switch with one tap.
- Level 3 (the method on the exercise's numbers, with the line to fill) is the same for everyone.
- «Explique autrement» (the AI) starts with his kind.
- His profile shows «Ce qui t'aide», with «Commencer toujours par: Automatique».
- The warm-up asks once: «Quand tu bloques en maths, qu'est-ce qui t'aide le plus ?».

## How the app learns his kind

- A kind **helped** on a step when his next try on that step is right with no more help opened. The engine judges it, never the AI.
- The profile keeps one count per kind: shown, helped.
- A kind leads once its «helped» count is ahead of each other kind by **2**. Until then the order is his warm-up answer first, then Dessin → Exemple → Règle.
- He can fix the first kind in his profile; then the counts are kept but do not change the order.

## What one step carries (the content format)

Today a step's ladder has `idea` (level 1), `example` (level 2) and `method` (level 3). Two of the six kind slots already exist:

| | Dessin | Exemple | Règle |
|---|---|---|---|
| Level 1 | `kinds.idea.picture` (new) | `kinds.idea.example` (new) | `idea` (today's words + legend) |
| Level 2 | `kinds.example.picture` (new) | `example` (today's solved example) | `kinds.example.rule` (new) |

So each step needs **four new pieces**. Level 1 pieces are short (one sentence, a small picture or one or two number lines); level 2 pieces are full.

- `picture`: a registry component drawn read-only (`figure`), one or two sentences saying what to look at (`say`), an optional legend.
- `example` (level 1): one or two number lines (`lines`, each `math` with an optional `say`), an optional sentence after.
- `rule` (level 2): one to three lines (`lines`), an optional note.

All three kinds are written by us for now (owner, choice 6), so the help works with no AI. Every text has its derja and simple-French twins, `reviewed: false`.

## Checks (`src/content/help/checks.ts`, run by `check:exercise` stage 3 and `help.test.ts`)

- `kinds`: every step of every exercise has the four pieces (`KINDS_PENDING`, the 20 built before D125, emptied during stage 5 and then removed).
- The rules that already read the ladder also read the kinds: no question, no banned word, every formula drawable, no copy of a card step's right card, no value of a similar question.
- Every picture is a component the registry draws.
- Every number line is true: `=` sides are equal (exact), and a `≈` line is right to the decimals it shows (the engine computes the left side, ln and exp included).

## Stages

1. **Format and checks.** Schema (`kinds` optional on a ladder), the checks above, `KINDS_PENDING` with the 20 built exercises, `docs/NEW_EXERCISE.md` stage 3. No screen changes.
2. **Screens.** The three tabs in levels 1 and 2 (LadderView), his kind first, one line saying why; events `help_kind_shown` and `help_kind_switched` (docs/DATA.md). A step with no kinds shows today's levels.
3. **Learning his kind.** Per-kind counts in the profile (`src/ai/profile`), the «helped» signal from the board, the lead rule, the warm-up question, «Ce qui t'aide» in the profile, «Commencer toujours par», the tutor digest line and «Explique autrement» starting with his kind.
4. **Pilot: the ln exercise (`4s-m-ln-ex1`).** All its steps get their four pieces. Checked on the simulator in derja and French; the owner plays it.
5. **Migrate the other 19 exercises**, in parallel sessions, one exercise each; each one leaves `KINDS_PENDING` when its check is green.
6. **The content batch** builds new exercises in this format from day one.

## Progress

- 2026-12-03: D125 recorded; this plan written.
- 2026-12-03, **stage 1 done** (uncommitted):
  - `src/content/help/schema.ts`: `EXPLANATION_KINDS`, `KindsSchema` (level 1 short: one sentence, at most two number lines), `kinds` optional on a ladder.
  - `src/content/help/checks.ts`: the `kinds` rule with `KINDS_PENDING` (the 20 built exercises); texts, formulas, figures and number lines of the pieces go through the existing rules; `latexToReal` and `approxIssue` check a «≈» line to the decimals it shows. In the kind pieces an uncheckable «≈» line is refused; in older examples an approximation with letters (k(x) ≈ 3 + x) still passes.
  - `src/content/help/kinds.test.ts` (7 tests); `docs/NEW_EXERCISE.md` stage 3 asks for the four pieces.
  - Type check and lint clean; `src/content/help`, `__tests__` and `tools` tests green (828). No screen changed.
- 2026-12-03, **stage 2 done** (uncommitted):
  - `LadderView.tsx`: levels 1 and 2 of a step with `kinds` show the tabs «Dessin», «Exemple», «Règle» (`KindTabs`), open on the first kind of `kindOrder` (default Dessin → Exemple → Règle, no why line), one tap switches; level 2 is titled «Pour comprendre». Level 3 unchanged. A step without kinds is drawn as before.
  - `help_kind` event (`shown` once per level, `switched` with `from`), logged through `useAiHelp().kindEvent`; `docs/DATA.md`.
  - «Je ne sais pas : explique-moi plus» on level 1 when the step has kinds; the i18n keys for the tabs and the three «why» lines (used from stage 3).
  - Pilot content: `4s-m-ln-ex1` / `ln1A1a1` / `mln1A1a1.c_rewrite` has its four pieces (derja + French).
  - `LadderKinds.test.tsx` (4 tests); type check, lint, the hybrid/telemetry/i18n/help/`__tests__` suites green (975 tests).
  - Checked on the iPhone 17 Pro simulator ($0.0000): both levels, all three tabs, the engine markers of the level 2 picture.
  - The tabs always read left to right, «Dessin» on the left, in derja too (owner, 2026-12-03).
- 2026-12-03: the step card and the help card inside it have narrower sides (16 → 10 pt and 12 → 8 pt): about 20 pt more width for the help text on a phone (owner: «we are losing some spaces without a reason»). The screen's 16 pt gutter is unchanged.
- 2026-12-03, **stage 3 done** (uncommitted):
  - `src/ai/profile/kinds.ts` (pure): per-kind counts in the profile (`explain.counts`: shown, helped), the lead by 2, the order (his choice > the kind that leads > his warm-up answer > Dessin → Exemple → Règle), the «helped» signal from two board states (`kindOutcome`: the step settled → helped; a wrong try or the next level → missed), the tutor's digest line. `kinds.test.ts` (7 tests).
  - The board (`useAiHelp`): a reading per step and level, from `shown` / `switched` to his next act; the result goes into the profile and the log (`help_kind` `helped` / `missed`). The ladder takes his order once when it opens on a step, so a level never changes kind under him.
  - «Explique autrement» starts with his kind when one is known (`startWith` in the help request, one line in the prompt); the profile digest carries the counts for every AI call.
  - The warm-up question (`WarmupKindScreen`), once in his life, before the first warm-up he meets; «Je ne sais pas encore» counts as asked. `explain_pref` event.
  - «Ce qui t'aide» and «Commencer toujours par» in his profile (`HelpKindsCard`), as in the mockup.
  - Tests: `LadderKinds.test.tsx` (8), `HelpKindsCard.test.tsx` (3), `WarmupGate.test.tsx` (+2). Every changed suite green; in a full run the only failures not explained by load timeouts are `cardShapes` and `treeContent`, which test content files this work does not touch.
- 2026-12-03, **stage 4 content done** (uncommitted; the owner has not played it yet):
  - `src/content/help/4s-m-ln-ex1.json`: all 53 steps have their four pieces (Dessin and Exemple for level 1, Dessin and Règle for level 2), in derja and simple French, `reviewed: false`. Written by four writers on one brief, merged after; `4s-m-ln-ex1` left `KINDS_PENDING`. `check:exercise` all four stages ✓ (French twins 1 182 of 1 182; the clear-words ⚠ lists only older text).
  - One piece redone before the merge: ln1A1a1 «c_interpret» drew ln x with its asymptote at x = 0, the step's own answer; it now uses ln(x − 2), asymptote x = 2.
  - `TangentSlope` gets an optional `name` (as `FunctionPlot`), so a help picture's model reads «g'(x)», not the exercise's «f'(x)»; content only (not offered to the AI). In Partie B, where f is the exercise's function, every model plot is named: g, or h where the curve is a difference such as g(x) − 3x.
  - Simulator (iPhone 17 Pro, $0.0000): derja ln1B2a (TangentSlope, Exemple), French ln1A1a1 (Exemple, Dessin). Level 2 pieces not looked at on screen; the check draws every figure.
  - For the teacher's reading: new words «la pente», «le coefficient directeur», «بلا صفر», «خطّ»; a few generic rules sit close to the student's line (ln1A1a2 c_limit «a < 0», ln1A1c1 c_rule (u+v)' = u'+v', ln1B1c c_solve); FunctionPlot draws one curve, so oblique asymptotes and parallel lines are shown in words only.
- 2026-12-03/04, **stage 5 done** (uncommitted; brief `docs/HELP_KINDS_MIGRATION.md`):
  - The 19 other built exercises got their four pieces, one writer session each: 801 steps across the 20 exercises have `kinds`. For each help file, HEAD and the new file are identical once `kinds` is removed. `KINDS_PENDING` is gone: `kindIssues` refuses a step without kinds in every exercise. All 20 exercises: `check:exercise` 0 ✗, «Ready».
  - Read-only means a picture. `EventAreaModel`, `PartWholeBar`, `SlotsPattern` and `ComplementView` drawn read-only without a snapshot (a help «Dessin») show no instruction and no dead button: the events are lit and listed with their parts, the part is placed with its calculation («الجزء:» / «La part :»), one pattern is marked (the first k), the outcomes toggle is hidden. A past card (read-only with its snapshot) is unchanged. One test per component.
  - `EventAreaModel` labels the student reads can have spaces, accents, ∪, ∩ and = (`ShownLabel`, 12 characters; ids keep `Label`). The help pictures now read «M3 seul», «L et E», «M3 ∪ M5», «k = 0», «0 b»… This also fixes four boards of `3s-se-probabilites-ex1` («F seul», «A ∪ B»), which the old rule refused, so the student saw the fallback.
  - Picture components used: FunctionPlot 965, TangentSlope 176, EventAreaModel 107, ProbabilityTree 78, ChoiceProduct 71, GroupBoxes 61, OutcomeSpace 60, LawChart 25, SecantToTangent 23, SlotsPattern 13, Urn 9, ComplementView 8, PartWholeBar 6.
  - Simulator (iPhone 17 Pro, $0.0000): 3s-se-denombrement-ex1 1.c, level 1, derja (Exemple, then the EventAreaModel Dessin). The other three pictures are checked by their tests only.
  - Writers' findings: `latexToReal` cannot read braces inside `\frac` (`\frac{3e^{8}}{e^{8}+4}`) or a `\sqrt` in a denominator, and the writers worked around it; `\omega`, `\subset`, `\sim` are not drawn. The doubtful steps and new words are listed in each writer's report (sessions «Kinds: <id>»). Example: bac2022c-ex4 A4 `c_sym` (an even model shows the symmetry the right card names) and the new noun «أختو».
  - Full suite: the only failures not caused by load are `cardShapes` and `treeContent` (bac2022p-sc-ex2 cards and slips), on files stage 5 does not touch; they fail the same way at HEAD.
