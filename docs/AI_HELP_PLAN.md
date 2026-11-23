# «Demande au prof» on every help level (plan)

Status: **owner: "Yes, use defaults" (2026-11-22); stages 0 to 5 built 2026-11-22/23, uncommitted.** Stages 6 (live measurement), 7 (teacher review) and 8 (the proxy) are not done. See Progress at the end.

The owner's choices (2026-11-22, after the first discussion):
- two buttons, «Un autre exemple» and «Explique autrement», on each help level and on the full solution; a wrong line («Pourquoi c'est faux ?») comes later;
- Haiku first, Sonnet when the request is complex;
- **$8 a month per student** for now: "we need to enter the market with the best solution";
- the AI may use **any component of any chapter** the app teaches.

Mockup (approved, "Yes, write the plan"): canvas «MathClair · Aide du prof», https://claude.ai/artifact/PkQc4vJ5MXeMvWz7QtPYtP, boards A to G. The open points on that canvas take their defaults (§11) until the owner says otherwise.

Read with: `CLAUDE.md`, D83 and D84 (warm-up), D86 to D92 (the student test: paper first, solo sheet, the three help levels, the teacher, text selection), D94 («Mes erreurs»), D95 (accounts, Firebase), D96 (French labels), D106 and D107 (the help boxes today).

---

## 0. Why the AI left the exercise, and what we reuse

**Why.** No single decision removed it; four took a piece each.
- The cost plan of 2026-10-30: about 90% of acts get a prepared reply (`INSTANT_REASONS` in `src/hybrid/conductor/types.ts`).
- D88: «Je ne sais pas» opens three prepared levels with no AI call. Every step now has its levels, so the `stuck_again` branch is never reached (`src/hybrid/conductor/conductor.ts`, the `dont_know` act).
- D87: a line on the solo sheet never calls the AI.
- D89: the chat drawer was deleted, so the board sends no free text.

What still calls the AI in step mode is a wrong line the engine cannot name, a slip seen a second or third time, small-example lines and similar questions. The student does not notice these as "the AI". In analysis, the AI can't show any component (`src/ai/move/promptAnalysis.ts`).

**What exists and is reused:**
- **The teacher's call** (`src/ai/teacher/teacher.ts`): one stateless request, one tool, every answer checked (`verify.ts`), one retry with the reasons, never throws, its own allowance, a canned mode (`-devTeacher canned`). The help call follows the same shape.
- **The teacher's context** (`teacherContext` in `src/ai/teacher/context.ts`): the statement, the question, the step, his credited lines, his earlier results, and the values he has not found yet.
- **The tutor message checks** (`src/ai/verify/message.ts`):
  - right-to-left runs and math that parses;
  - no words inside math;
  - where each number comes from;
  - unearned values refused;
  - components resolve in the registry and reveal nothing unearned;
  - the banned words.
- **The compute tools** (`src/ai/tools/compute.ts`): engine values the AI may then show.
- **The profile digest** (`src/ai/profile/digest.ts`): his year, the question's skills and older prerequisites, the warm-up of this exercise, and the tutors' notes.
- **The component registry** (`src/components/registry.ts`):
  - 29 components with zod schemas;
  - `aiSchema` (narrower props for the model);
  - `reveals` (what a component shows by construction);
  - `offeredToPlanner`;
  - `usesExperiment`.
- **Components inside an AI message:** `src/app/screens/tutor/TutorMessage.tsx` already does it through `ComponentHost`.
- **Misconceptions know their skill:** `MisconceptionSchema.skillId` in `src/content/schema.ts`.

**Gaps:**
1. «Mes erreurs» (`mistakes.v1`) is read by no AI call.
2. The teacher answers in text and formulas only; the mover's components are limited (none in analysis, only prepared cases on a tree).
3. Analysis components draw only the 18 functions of `FUNCTION_REGISTRY` (`FnIdSchema`), so "another function" is impossible today.
4. The 11 probability2 components are kept out of the AI's menu (`offeredToPlanner: false`). Six probability components fall back on the exercise's urn (`usesExperiment`), which in an example would show the exercise.
5. There is no monthly budget. There are three separate daily ones: `hybrid.spend.v1`, `hybrid.questions.v1` and `teacher.spend.v1`.
6. The app calls Anthropic directly with a key bundled in debug builds. Hard rule 3 needs our proxy before release (D95: Cloud Functions, not built). A budget kept on the phone resets on a reinstall.
7. The board does not log the teacher's events yet.

## 1. What the student sees (boards A to F)

- **A, the buttons.** Under each open level card (L'idée, Un exemple résolu, La méthode sur nos nombres) and under the full solution:
  - the label «Pas encore clair ? Demande au prof :»;
  - two tile buttons, «Un autre exemple» and «Explique autrement».

  The «Je ne sais pas» button and its levels do not change (D88, D106, D107). A press never uses up a level.
- **B, the wait.**
  - The answer card opens under the level with its title, three dots and placeholder bars.
  - The rest of the board is disabled and visibly dimmed (B9).
  - «Annuler» stops the wait. A call already sent is still charged.
- **C, D, E, the answer.** A card under the level it came from:
  - its tile, its title («Autrement dit» or «Un autre exemple») and the subtitle «Le prof · pour toi»;
  - the chips «Tient compte de : Ton échauffement · Mes erreurs», showing only what was actually sent;
  - the blocks (derja, French, math), with at most one component;
  - «Je reprends ma ligne», which folds the card and puts the cursor in his line;
  - «Ça t'a aidé ? Oui · Non». «Non» shows the two buttons again, and a second press goes to Sonnet (§5).
- **Several presses.** An earlier answer on the same level folds to its title line, and a tap reopens it. There are at most 3 presses per level per step (open question 5). Answers stay in memory like the D106 exchanges; after a relaunch they are gone.
- **F, no answer.** The buttons are replaced by a line, never greyed without a reason:
  - the month is spent: «Le prof revient le 1er décembre.» «Les trois aides de l'exercice restent là.»;
  - offline: «Pas de connexion» with «Réessayer»;
  - refused twice by the checks: «Le prof n'a pas trouvé mieux ici», with the next level's «Je ne sais pas» button when there is one.
- **Not in v1:**
  - the solo sheet, which has no help levels («تعطّلت؟» hands over);
  - the old hint path of a step without levels;
  - «Pourquoi c'est faux ?» on a wrong line.
- **A correction to the mockup.** The chip «Mes erreurs · 1» shows a count, and D8 and D94 say no count. The chip is just «Mes erreurs».

**Words** (French labels in both `ar-TN.json` and `fr.json`, D96; the derja is written by the AI):
- `hybrid.aiHelp.ask` «Pas encore clair ? Demande au prof :»;
- `hybrid.aiHelp.example` «Un autre exemple» and `hybrid.aiHelp.explain` «Explique autrement»;
- `hybrid.aiHelp.waitExample` «Le prof prépare un autre exemple» and `hybrid.aiHelp.waitExplain` «Le prof prépare une autre explication»;
- `hybrid.aiHelp.cancel` «Annuler»;
- `hybrid.aiHelp.titleExplain` «Autrement dit» and `hybrid.aiHelp.forYou` «Le prof · pour toi»;
- `hybrid.aiHelp.basedOn` «Tient compte de :», with `hybrid.aiHelp.warmup` «Ton échauffement» and `hybrid.aiHelp.errors` «Mes erreurs»;
- `hybrid.aiHelp.back` «Je reprends ma ligne»;
- `hybrid.aiHelp.helped` «Ça t'a aidé ?», with `hybrid.aiHelp.yes` «Oui» and `hybrid.aiHelp.no` «Non»;
- `hybrid.aiHelp.spent` «Le prof revient le {{date}}.» and `hybrid.aiHelp.spentKeep` «Les trois aides de l'exercice restent là.»;
- `hybrid.aiHelp.offline` «Pas de connexion» and `hybrid.aiHelp.retry` «Réessayer»;
- `hybrid.aiHelp.failed` «Le prof n'a pas trouvé mieux ici».

## 2. The call: `src/ai/help/`

A new module on the teacher's pattern. The pieces both share move to one place, with no copy:
- the block schema (`TeacherBlockSchema`) moves to `src/ai/blocks.ts`;
- the answer checks become functions both verifiers call.

| File | What it does |
|---|---|
| `types.ts` | `HelpRequest`: `kind` (`example` or `explain`), `level` (1, 2, 3 or `solution`), `press` (1 to 3), the exercise, question and frame ids. `HelpResult`: `ok` with blocks, an optional component, the model and its cost; or `spent`, `offline`, `failed`, `cancelled`. |
| `context.ts` | The user message: `teacherContext`; the text of the level he just read (`ladderFor`, as plain text); the earlier help answers on this step (so a new press is different); his tries on this step (wrong lines, «Je ne sais pas» count); `profileDigest` (warm-up first); `errorsDigest` (§3); the component menu (§4). |
| `prompt.ts` | The rules (cached for 1 hour). Give, never ask, and end without a question (D88). Never a value of this question he has not found (rule 6). Derja with French maths terms (D107 words, `lexicon.ts`), math in its own blocks. At most 8 blocks. «Explique autrement»: the same step from another angle, built on his errors and warm-up. «Un autre exemple»: a new example with its own numbers or function, solved fully, then one sentence back to his step. A component only when acting on it helps him. |
| `tool.ts` | `help_answer` {`blocks`, `example?` {`givens`}, `component?` {`name`, `props`}}, plus the compute tools and `component_schema` (§4). |
| `help.ts` | The call: the model from §5, effort low, an `AbortSignal`, never throws. A refused answer goes back once with the reasons (a Haiku answer is retried on Sonnet), then `failed`. |
| `verify.ts` | The checks of §6. |
| `canned.ts` | `-devHelp canned` (a fixed answer per kind, no call), `-devHelp slow` (shows the wait), `-devHelp off` (no buttons). For the simulator and screenshot passes. |

## 3. What the AI knows about him

- **Warm-up:** already in `profileDigest(profile, notes, exerciseId)`.
- **«Mes erreurs»:** a new `errorsDigest(log, { skills, exerciseId, frameId })` in `src/mistakes/aiDigest.ts`. It is pure, deterministic and at most about 1,000 characters.
  - It covers errors whose `skillId` is in the question's skills and their prerequisites (`prerequisiteClosure`), newest first, at most 5.
  - Each error gives its French `title`, its status (Nouvelle, En cours, Réussie), his line, his fixed line when there is one, and whether it was this exercise or another.
- **This step:** his wrong lines here, his «Je ne sais pas» presses, and the level he is on (from the conductor state).
- **The chips** are computed from what the request actually carried. A digest that is empty shows no chip.
- **Never sent:** a name, a phone number, an e-mail, or free text other than his maths lines and the button he pressed (rule 8).

## 4. Components: any chapter

The owner: "the AI can use any component of any chapter we are working on". **The menu** is every registry component of a chapter the app has exercises in: probability, dénombrement and analysis, with the limits, which is all 29 today.
- The question's domain and the generic components (CompareTwo, PredictReveal, StepThrough, NumericTwin, ExampleGenerator) go in the cached prefix with their JSON schemas, as `src/planner/llm/catalog.ts` does.
- Other chapters are listed by name with one line on when to use each. Their schema comes from `component_schema(name)` (one tool step), so the prompt stays small.

**The work:**
- **4a, probability2.** Write an `aiSchema` for each of the 11 components (narrow props the model can fill). A new flag, `offeredToHelp`, opens them to the help call without changing the old planner's menu. Their `reveals` rules already exist.
- **4b, no exercise fallback.** In a help answer, Urn, OutcomeSpace, EventPicker, ComplementView, LawBuilder and LawChart must receive their own `balls`, `draw` and `k`. Without them they are refused, so an example never shows the exercise's urn.
- **4c, analysis functions.** Default B (open question 8): `fn` may also be `{ expr }`, read by our own safe parser (`src/engine/expression`, hard rule 2: no `eval`).
  - Allowed: the variable x, exp, ln, sqrt, abs, powers and fractions, with a size cap.
  - The schema checks it like a registered function: defined at enough points of the domain, finite, and markers verified by the engine (`checkMarkers` and `limitProbe` taught to read an expression).
  - Order: FunctionPlot, FoldSymmetry, PointOnCurve first; LimitExplorer, TangentSlope, SecantToTangent and VariationTableBuilder after.
  - Option A (more functions registered by hand) stays possible, but it limits the AI.
- **4d, the card.** It hosts the component through `ComponentHost` in a box of fixed height. Its events are logged as `component_event` with `source: 'ai_help'`, and a replay is read-only. Every number it draws is computed by the component from its props, never typed by the AI.

## 5. Haiku or Sonnet

**Decided 2026-11-23** (owner, after the stage 6 measurement: "Yes, switch to Sonnet"): **Sonnet 5.5 answers every press.** Past 75% of the month the model stays Sonnet and the days are paced instead (owner, 2026-11-23: "Keep Sonnet past 75% of the month"; Haiku-only would have refused most answers).

Why the first rule was dropped:
- The first rule sent the first «Explique autrement» to Haiku and the complex presses to Sonnet.
- Haiku's own answer passed the checks about 30% of the time, so most «Explique autrement» presses paid for Haiku, then waited for Sonnet: 12 to 14 s at p50 against 4 to 9 s.
- Counting the retries, Haiku-first cost about the same as Sonnet alone ($0.007 to $0.011 against $0.008 to $0.016).

| The press | Model |
|---|---|
| Every press (either button, any level) | Sonnet 5.5 |
| An answer refused by the checks | asked again on Sonnet 5.5 (three answers at most) |
| The month is past 75% | still Sonnet 5.5; the day's ceiling becomes what is left of the month shared over the days left (at least $0.05, about three presses) |

Expected cost: about $0.015 a press, so $8 is about 500 presses a month.

## 6. Checks before he sees it

On top of the teacher's checks and `message.ts` (runs, math that parses, no words in math, banned words, French runs apart, no final question):

- **Rule 6, nothing given away.** No value of this question he has not found (`forbiddenValues`) and, on a tree, no calculation leading to one. This applies to the text, the math blocks and what the component reveals (`reveals`).
- **Rule 1, every number has a source.** Each number is one of:
  - from the statement or his lines;
  - an engine result of this call (the compute tools);
  - a given the AI declared in `example.givens`.

  A result worked out from the example's givens must be an engine result: the AI never types 0,18, the engine gives it. Every "=" in a math block is checked by the engine.
- **The example is not the exercise.** Its givens are not the exercise's, and none of its results equals a value of this question or of its similar questions. This is the same rule as the help content's (D93).
- **The component** resolves in the registry, its props pass its schema (zod) with no exercise fallback, and it reveals nothing unearned. Otherwise the answer is refused with the reason (rule 4: never a crash).
- **Size:** at most 8 blocks and about 900 Arabic characters.
- **Refused:** one retry with the reasons (Haiku goes to Sonnet), then the «Le prof n'a pas trouvé mieux ici» card.

## 7. Money: one pot a month

- **The ledger:** `src/ai/budget/monthly.ts`, store key `ai.month.v1` = { `month` (the calendar month in Tunisia time), `usd` }. It is pure apart from load and save, and charged with the real cost of each call (`aiChargeUsd`).
- **One pot** (open question 1): every AI call of the student is charged to it (this help, the teacher, the step moves).
  - The teacher's $0.20 a day and the board's daily cap are replaced by the pot and a soft ceiling of $1 a day (open question 6).
  - The board's per-question cap stays for the step moves only. The help call has its own limit: 3 presses per level per step.
- **The steps:**
  - under 75%: §5 as written;
  - from 75%: the same models, the days paced (what is left ÷ the days left, at least $0.05 a day, at most $1);
  - at 100% until the 1st: the buttons give way to board F, the teacher says it is back on the 1st, and the step moves take the prepared replies, as they do today when a cap is hit.
- **Words:** the student never sees an amount or a buying word (D95).
- **On the server:** the phone ledger is the first version only.
  - With the accounts (D95), the proxy holds the key and the pot per account, and it refuses calls past the limit; the app shows `spent` from the proxy's answer.
  - This is required before release (hard rule 3), and it belongs to the accounts plan, `docs/ACCOUNTS_PLAN.md`.
  - Guests (3 open exercises, no account) get the same buttons with $1 a month per phone (open question 7).

## 8. Events (hard rule 5)

New schemas in `src/telemetry/events.ts`, listed in `docs/DATA.md`. Ids and numbers only, no text:
- `ai_help_asked` {exercise, question, frame, `level`, `kind`, `press`, `model`};
- `ai_help_shown` {…, `model`, `ms`, `usd`, `component?`, `refusals`};
- `ai_help_failed` {…, `reason`: `refused` | `offline` | `timeout` | `spent` | `cancelled`};
- `ai_help_feedback` {…, `helped`};
- `component_event` with `source: 'ai_help'`.

**The profile learns from it.** «Oui» and «Non» count per skill and per kind (`helpPrefs` in the profile). The digest then says, for example, "examples helped him on this skill", and later calls lean that way.

## 9. Stages, order, size

| Stage | Content | Size |
|---|---|---|
| 0 | Shared pieces with no behaviour change: `src/ai/blocks.ts` and shared checks; the monthly ledger; the routing function of §5; `errorsDigest`; the event schemas. All pure and unit-tested. | S |
| 1 | The help call with text only (both buttons; examples through the compute tools): `src/ai/help/*`, the prompt, the checks including the example's sources, the canned mode. Tests with a fake transport, as `teacher.test.ts`. | M |
| 2 | The board: buttons on each level and on the solution, the wait, the answer card, the feedback, the F states, i18n, events, `-devHelp`. Checked on my own iPhone 17 Pro simulator (by UDID) with `-devHelp canned`, screenshots. | M |
| 3 | Components, probability and dénombrement: the `aiSchema` of the 11 probability2 components, `offeredToHelp`, no exercise fallback, the card's host, the `reveals` guard. | M to L |
| 4 | Components, analysis: `fn: { expr }` through the safe parser, FunctionPlot, FoldSymmetry and PointOnCurve, then the other four. | L |
| 5 | The pot wired into the teacher and the board's moves; the 75% and 100% behaviour; the old daily caps replaced. | S to M |
| 6 | Measure with live calls: `npm run tutor -- help` in the harness, personas owner and weak, every exercise of the app, each level times both buttons. Refusal rate, cost per press, wait p50 and p90, components used. Needs the owner's OK to spend about $5 to $10. | M |
| 7 | A Tunisian maths teacher reviews a sample of answers (everything stays `reviewed: false` until then). The prompt's wording is tuned from it. | S |
| 8 | With the accounts: the proxy holds the key and the pot per account. Required before release, planned in `docs/ACCOUNTS_PLAN.md`. | L |

Stages 3 and 4 touch different files and can run in parallel once stage 2 is in.

**Tests at each stage:**
- unit tests: routing, ledger, digest, example sources, `{ expr }` schemas;
- screen tests: the buttons on every level, everything disabled while waiting, chips only for what was sent, the F states;
- one fake-transport run per subject;
- `npm run check`;
- the regression set after shared-code edits.

No live call without the owner's OK. Simulator passes run with `-devHelp canned` and `-devLlm off`.

## 10. Risks

- **A wrong sentence in words.** Numbers and "=" are the engine's, but a false claim in prose can pass. Mitigations: Sonnet for proofs and examples, the «Non» button, the teacher's review of a sample.
- **A spoiler through a component** (the exercise's tree or urn): no exercise fallback, the "example is not the exercise" check, and `reveals`.
- **The wait.** The tutor's Sonnet calls took about 6 seconds at p50 in October, and help answers are longer. The loader and «Annuler» cover it; stage 6 measures it.
- **Haiku's derja.** The October measurement found it weaker than Sonnet's. If «Explique autrement» on Haiku reads badly, moving it to Sonnet costs about $0.015 a press.
- **The prompt's size** with 29 schemas: domain first, others on request, cached prefix.
- **The phone ledger can be reset** until the proxy exists (stage 8).

## 11. Open questions (each with a default)

1. Does the $8 cover all of one student's AI (Le prof, the step replies, this button) or this button only? **Default: all of it, one pot.**
2. The month: the calendar month in Tunisia time, with the buttons off until the 1st? **Default: yes.**
3. The chips «Tient compte de : Ton échauffement · Mes erreurs» on each answer? **Default: yes, with no count (D8).**
4. «Ça t'a aidé ? Oui · Non» under each answer? **Default: yes.**
5. Presses per level per step? **Default: 3**, then the buttons rest on that level.
6. A ceiling per day inside the month, so one day can't use the month? **Default: $1 a day.**
7. Guests (no account, D95)? **Default: the same buttons, $1 a month per phone.**
8. Analysis functions: safe expressions (B) or functions registered by hand (A)? **Default: B.**
9. «Un autre exemple» on level 3 (La méthode sur nos nombres): a full similar problem with a line to fill? **Default: not in v1** (text and component only); a fill line later.

## Progress

- 2026-11-22: mockup approved; plan written; the owner said "Yes, use defaults" (every default of §11).
- 2026-11-22/23: **stages 0 to 5 built**, uncommitted. Type check clean; the new tests pass (156 in the help, budget, teacher, board-allowance, digest, event and panel suites).

**What was built:**
- **Stage 0.**
  - `src/ai/budget/monthly.ts`: the month in Tunisia time, a $1 day ceiling, the days paced from 75% (Haiku only until 2026-11-23).
  - `src/ai/help/route.ts`: the Haiku/Sonnet rule of §5.
  - `src/mistakes/aiDigest.ts`.
  - One `ai_help` event (`asked`, `shown`, `failed`, `cancelled`, `feedback`) in `src/telemetry/events.ts` and `docs/DATA.md`.
- **Stage 1.** `src/ai/help/` holds the request builder, the prompt, the tools (`help_answer`, `component_schema`), the checks, the call and the canned stand-in. `-devHelp canned|slow|off` is in `src/app/dev/launch.ts`.
- **Stage 2.**
  - `src/app/screens/hybrid/aihelp/useAiHelp.ts` is the state, the request and the events. `AiHelpPanel.tsx` is the buttons, the wait, the answer card, the fold, «Oui · Non», and the spent, offline and refused lines.
  - The panel sits under the open level (`LadderView`) and under the full solution (`StepCard`). The board dims while it waits (`HybridLessonScreen`). The words are `hybrid.aiHelp.*` in both language files.
- **Stage 3.** The menu is every registered component with a catalog description (29). The question's family and the generic ones come with their props, the other family by name. Each answer's component is resolved with no exercise urn.
- **Stage 4.**
  - An `expr:` function (our safe parser, never eval) works in all 7 analysis components through the engine's one function lookup (`src/engine/analysis.ts`).
  - A help answer must draw its own `expr:` function; the registry's are the exercises'.
  - The planner's and the old tutor's prompts do not see the `expr:` choice (`helpOnly` meta, `dropHelpOnly` in `src/planner/llm/catalog.ts`).
- **Stage 5.**
  - One budget per student: `storeBudget` in `LiveHybridLessonScreen` and `MainTabs`. It is $8, or $1 for a guest when the account lock is on.
  - It charges the board's moves: `budgetedAllowance`. Their own day cap is off; the per-question limits stay; the deep calls stay past 75% (the days are paced).
  - It charges the teacher: `budgetTeacherAllowance`. Its own $0.20 a day is off; it stays on Sonnet past 75%.
  - It charges the help buttons.

**Changes from the plan:**
- **No compute tools in the help call.** As in the teacher's checks, the engine checks every "=" and refuses any value of his question he has not found. An example's numbers are its own: any number in a component's props that equals one of those values is refused.
- **No `src/ai/blocks.ts`.** The help reuses the teacher's block schema and checks by importing them; nothing was copied.
- **One `ai_help` event** with an action, instead of four events (the file's style, like `error_review`).
- **No `offeredToHelp` flag.** The help menu reads the registry and the catalog itself, so the planner's menu is unchanged. The probability2 components get their full schemas, with no `aiSchema` written yet; stage 6 will show whether the model fills them.
- **The answer card's actions.** «Je reprends ma ligne» takes its own full-width line and «Ça t'a aidé ?» sits under it. Beside each other, the button wrapped on the phone.

**Seen on the simulator** (own iPhone 17 Pro, iOS 26.0, `-devHelp canned` then `slow`, `-devLlm off`, tree question 1). Shots are in `docs/screens/aihelp/`:
- the buttons under «L'idée»;
- the wait, with the board dimmed;
- «Autrement dit»;
- «Un autre exemple» with its chips;
- «Non», which brings the buttons back;
- the fold.

**Not seen:**
- a component inside an answer on the device (the stand-in has none);
- the analysis stand-in;
- the spent and offline lines on the device (only in tests);
- Android.

**Stage 6, live measurement, 2026-11-23** (the owner: "Yes, measure live"; a new key in `.env.llm.local`).
- **How:** `npm run tutor -- help` (`tools/tutor-harness/help.ts`). It sends the real help call through the harness's money gate.
  - The sample: per question, its first step with a ladder; levels 1 and 3; both buttons.
  - Two students: a new one, and a weak one (warm-up all «je ne sais pas», the 11 seeded errors).
  - Reports are in `tools/tutor-harness/out/help-*.md` (every answer as text) and `help-summary.csv` (gitignored).
- **Spent:** $9.30 in all.
  - The full run cost $7.43 for 612 presses on 8 exercises; the cap stopped it 4 presses before the end.
  - Three small checks cost $1.87.
- **Full run, before the fixes:** 61% of the presses got an answer (374 of 612).
  - Per exercise, from 37% (`4s-m-exp-ex1`) to 84% (the tree).
  - Haiku's own first answer passed 30% of the time; Sonnet's first answer also 30%; one retry brought it to about 60%.
  - Wait p50: 7.3 s for «Un autre exemple», 11.8 s for «Explique autrement» (Haiku, then often Sonnet).
  - Cost per press: $0.015 for «Un autre exemple», $0.007 for «Explique autrement».
  - No component was shown.
- **Why answers were refused:**
  - more than 8 blocks (106);
  - digits inside Arabic (82);
  - x, n, E, C, f inside Arabic (about 190);
  - «l'exponentielle» and «l'exposant» refused by our own check (89, a bug shared with the teacher);
  - non-Tunisian words (اثنين, جوج, زوج, لكن);
  - formulas that do not parse (31).
- **Fixes:**
  - the French-word check takes an elided article (`l'`, `d'`), as D107 wants; the teacher gains it too;
  - 12 blocks at most;
  - blocks sent as a JSON string are read;
  - prompt lines on event letters, digits, one-letter symbols, one equality per math block, Tunisian words, LaTeX in fr blocks (now also refused by a check), and components for «Un autre exemple»;
  - a checked props example each for ProbabilityTree, FoldSymmetry, FunctionPlot and PointOnCurve;
  - known non-Tunisian words swapped (`repairWords`) instead of refused;
  - three answers at most, the third on Sonnet;
  - after the last check, a rule never to say which card or sentence is right on a pick step (seen twice in the answers; no check can see it; not measured).
- **The same slice** (new student, level 1) **after the fixes:**
  - `bac2022c-ex4`: 40% to 90%;
  - `3s-se-denombrement-ex1`: 50% to 79%;
  - `4s-m-exp-ex1`: 33% to 67% (after the first fixes only).
  - Components now show: FoldSymmetry and FunctionPlot. A tree has not been used yet.
  - A press now costs about $0.013 to $0.017.
- **Owner decisions, 2026-11-23:** Sonnet answers every press (§5); then "Keep Sonnet past 75% of the month": no Haiku switch anywhere (help, teacher, board moves); past 75% the days are paced instead (`src/ai/budget/monthly.ts`, `PACE_FROM`, `PACE_MIN_DAY_USD`). The model is `HELP_MODEL` in `src/ai/help/route.ts`.

**Android APK for the owner's student test, 2026-11-23:** `~/Desktop/MathClair-AI-my-phone-only-2026-11-23.apk` (48 MB, release build, `INCLUDE_KEY_IN_RELEASE=1`).
- It holds the Claude key, but not the OpenAI key (checked in the bundle).
- The help strings are in it.
- It started on the Pixel 8 emulator to the home screen with no JS error. No help button was pressed there, so it made no paid call.
- It also carries the other sessions' uncommitted work of that moment (the 4s-m exercises).

**Not done:**
- A full re-run after the fixes (not paid for: the measurement stayed under $10).
- Stage 7, the teacher's review.
- Stage 8, the proxy.

**Known:**
- The teacher's spent message still says «Le prof revient demain» even when the month is spent.
- A yellow LogBox warning toast shows at launch on the simulator. Its source is unknown: Metro belonged to another session, and a test render of the new pieces logs no warning.
- Two tests that pin the old prompts' bytes (`catalog.test.ts`, `golden.scEx2.test.ts`) fail because of `g_exp1`, a function another session added to the registry. It is not this work.
- The full check on 2026-11-23:
  - lint passes;
  - the whole Jest suite has 372 of 374 suites passing, the two above failing;
  - `tsc` stops only on two new test files of another session (`4s-m-exp-ex1.play.test.ts` and `4s-m-ln-ex1.play.test.ts` both declare a top-level `ID`).
- The planner's strict schemas reject unknown keywords. `zodToJsonSchema` therefore drops the help-only choices by default, and only the help menu keeps them.
