# Phase 0 build plan: proof chain (C1), reason library (C22), new subjects (C2), Bac tab (C4)

Approved designs: D115 (C1), D116 (C22, C23, C24), D117 (C4, with the owner's change), D118 to D120. Plan: [CAPABILITIES_PLAN.md](CAPABILITIES_PLAN.md). Written 2026-11-29 from a read-only map of the code (file:line references below are from that map).

## Constraint: the exercise batch is still running

Ten sessions are building 3ème Sc. exp. exercises in this same folder (rules: `docs/NEW_EXERCISE.md`, «Building several exercises at once»). Phase 0 changes shared files: the schema, `expand.ts`, the conductor, `StepCard.tsx`, events, i18n and the tab bar. Changing them now could break the batch's checks, and the full `npm run check` is paused while the batch runs. So phase 0 goes in two stages:

- **Stage A, now: new files only.** The proof engine, the reason library in the app, the ProofChain component with its demo data, and their tests. No shared file changes, and each new file type-checks on its own.
- **Stage B, after the batch is registered:** the wiring into shared files, the pilot exercise, C2 and C4, the full check and the simulator.

## Stage A · new files only

### A1. Reason library in the app (C22)
- `src/content/reasons/reasons.json`: a copy of `docs/bac/maths/C22_REASONS.json` (229 cards, 5 shapes). The docs copy stays the teacher's source, and a test keeps the two equal.
- `src/content/reasons/schema.ts`: zod `ReasonCardSchema {id, subject, short, card, used, count, check?}` and `ReasonLibrarySchema`.
- `src/content/reasons/index.ts`: `reasonById(id)` and `reasonsOf(subject)`.
- `src/content/reasons/reasons.test.ts`: the file parses, ids are unique and match `^[a-z]{2}\.[a-z0-9-]+$`, and the app copy equals the docs copy.

### A2. Proof engine (C1), pure TypeScript
`src/proof/` holds no UI and no React.

- **`schema.ts`, the zod `ProofSpec`** that an exercise will declare:
  - `shape`: `chain | equiv | cases | induction | contradiction | analysis_synthesis | true_false`;
  - `goal`, a Rich sentence shown at the bottom;
  - `steps[]`. Each step has:
    - `claim`: either `{kind:'line', node}`, a node of the question's graph judged by the existing judges (`judgeRelationLine` relationLine.ts:797, `judgeExprLine` exprLine.ts:249, `judgeLimitLine` limitLine.ts:648 through `evaluateLine` frame.ts:142), or `{kind:'pick', cards}` (the existing `CardOptionSchema` schema.ts:495);
    - `reasons {accept: id[], all?: boolean, partial: {id, missing: 'kind'}[], distractors: id[]}`. An id is a C22 card, `q:<question>` (an earlier question) or `step:<n>` (an earlier step);
    - `copy`: the French sentence for «Ma copie».
  - Per shape:
    - `equiv`: `links[]` (each `⇔` or `⇒`, he sets it, D115 choice 6);
    - `cases`: `cases[] {label, claim}` (the count is shown, choice 7);
    - `induction`: `init`, `hypothesis`, `heredity[]` (one step must use `HR`);
    - `contradiction`: `negation {cards}` as its own step (choice 8) and `contradicts {accept, distractors}`;
    - `analysis_synthesis`: `analysis[]`, `synthesis[]`; the conclusion is locked until the synthesis is right;
    - `true_false`: `verdict`, and `justify` as `counterexample` or `proof`;
    - every shape: optional `routes[]` (other accepted step lists, choice 9).
- **`judge.ts`, pure functions:**
  - `judgeReasons(step, picked) → ok | not_enough{missingKind} | wrong{misconceptionId}`;
  - `judgeLink(link, prev, next, domain)`: ⇔ is checked both ways by `sameTruthSet` (relation.ts:733), and a ⇔ that only holds one way gives `iff_only_implies`, the existing slip;
  - `casesCovered(cases, answered)`;
  - `inductionUsesHR(heredity)`;
  - `synthesisDone(state)`;
  - `matchRoute(steps, routes)`.
  - The claim of a line step is **not** re-judged here: the board's existing `evaluateLine` gives its verdict, and the proof engine only receives it.
- **`state.ts`:** `ProofState` (steps done, reasons picked, links, cases), and `nextSlot(spec, state)` for «Pas à pas» (D115 choices 1 and 2: slots shown, conclusion at the bottom). `soloCheck(spec, state)` returns the first weak step only (choice 5).
- **`copy.ts`:** `copyOf(spec, state)` gives «Ma copie»: the French paragraph built from his steps and reasons, numbered, with the same `SoloPart` shape the solo sheet already renders (types.ts:180).
- **`slips.ts`:** the new misconception ids, each with its «Mes erreurs» `title` and `why`:
  - `proof.reason_wrong`, `proof.reason_not_enough`;
  - `proof.case_missing`, `proof.hr_unused`, `proof.synthesis_missing`;
  - `proof.negation_wrong`, `proof.link_one_way`.
- **Tests (`*.test.ts`):** the seven shapes, each on its real mockup question as fixture data:
  - ln B3 (α);
  - 2024 P Ex4 2b (≡ chain), 2023 P Ex1 3 (⇔), 2024 P Ex4 2a (cases);
  - 2021 C Ex1 3a (induction), 2025 C Ex4 4b (contradiction), 2024 P Ex4 1b (analyse-synthèse);
  - 2019 C Ex1 3 (true/false), 2019 C Ex1 1 (two routes).

  Line claims in these fixtures use stub verdicts, because the line judges are already tested.

### A3. ProofChain component (UI, its own folder)
- `src/app/screens/hybrid/proof/ProofChain.tsx`: the ladder of steps (numbered rail, a claim card, «car» chips, the conclusion at the bottom), as on canvas boards 1 to 15.
- `ReasonSheet.tsx`: the «Pourquoi ?» sheet, with the step's own cards, then «Autre raison…» opening the subject's list with a search box.
- `LinkChip.tsx` (⇔ / ⇒), `CasesTable.tsx` (with the «x sur n cas» counter), `InductionBlocks.tsx`, `NegationStep.tsx`.
- Readonly or replay mode (CLAUDE.md), and all text from i18n keys. The keys are added in stage B, so stage A uses a local fallback map, never hardcoded French in a shipped path.
- A storybook-like demo with fixtures, `proofDemo.tsx`, rendered by a test only (React Native Testing Library), with no route until stage B.
- Tests: rendering, picking a reason, «Vrai, mais pas assez», the cases counter, the conclusion locked until the synthesis is done.

## Stage B · after the batch is registered (shared files)

### B1. Wire C1 into the board
- `src/content/schema.ts`: `MethodStepSchema` gets an optional `proof: ProofSpec` (:750), and `MethodFrameSchema` (:799) gets a `proof` frame.
- `src/method/expand.ts`: a method block with `proof` expands into one `proof` frame after its plan.
- The conductor (`conductor.ts:528ff`):
  - its act switch gains `proof_pick_claim`, `proof_pick_reason`, `proof_link` and `proof_case`, plus line acts routed to the proof's current step;
  - it records the outcome in its reasons (`types.ts:16–82`);
  - `soloParts` (:1162) takes `copyOf` for a proof frame.
- `StepCard.tsx`: the `FrameInput` switch (:810–950) gets a `proof` case → ProofChain. `FrameView['type']` (types.ts:202) and `board.ts` StepKind (:33) follow, and `CollapsedStep.tsx` folds a finished proof to «Preuve · 4 étapes ✓».
- **Help:** ladders are already keyed by frame id (`help/schema.ts:151`), so each proof step gets its own three levels (`frameId = <proofId>.<step>`). `checks.ts` requires a ladder for every step.
- **Events (hard rule 5):** `proof_step {questionId, step, action: claim|reason|link|case, result, misconceptionId?}` is added to `src/telemetry/events.ts` and `docs/DATA.md`, and emitted through the board's `EventLog` (useHybridSession.ts:478). It is the board's first per-act event; the other acts keep their current state.
- **Errors:** the `proof.*` slips go into `src/mistakes/named.ts` and `words.ts`; `fromBoard.ts` collects them with `source:'proof'`.
- **`tools/exercise/check.ts`:** every reason id exists in C22, every step has `accept`, a ⇔ link's direction is right, and the cases cover the domain.
- **AI:** ProofChain is a lesson screen, not an AI component, so nothing is added to `CATALOG_META` and the golden hashes (`golden.scEx2.test.ts`) do not move.

### B2. Pilot: `4s-m-ln-ex1` question B3 (`ln1B3`)
«Montrer que l'équation f(x) = 0 admet dans ]0, +∞[ une unique solution α, et que 0,47 < α < 0,48.» Its steps:
1. f continuous;
2. f strictly increasing (from B2);
3. bijection onto ℝ, so a unique α;
4. f(0,47) < 0 < f(0,48), as lines.

The values come from the engine (f(0,47) ≈ −0,0088, f(0,48) ≈ 0,0342; α ≈ 0,4720). Done means:
- `check:exercise 4s-m-ln-ex1` says «Ready»;
- the simulator pass (UDID 27978103, `-devLlm off -devMover slow`) is made in derja and in French: Pas à pas, J'écris seul, a wrong reason, «Vrai, mais pas assez», «Ma copie».

### B3. C2, new subjects
- `subject` gets `arithmetic | complex | geometry | space` (schema.ts:1329);
- their labels in `picker.subject.*`, `home.domain.*` (fr, ar-TN) and colours in `theme.color.subject` (tokens.ts:150);
- `home.ts` domain counts (:178,197), `catalogSummary.ts`, and `tools/exercise/new.ts` `SUBJECTS` and `MODEL` (:34,36);
- `clarity.ts` word lists per subject.
- A test fails when a subject has no label.

### B4. C4, the Bac tab (D117 as changed)
- `MAIN_TABS` gets `bac` (`MainTabs.tsx:43`), between Accueil and Formules.
- New screens in `src/app/screens/bac/`:
  - `BacPaper`: one paper; the tab opens on the last paper worked, else the newest;
  - `BacAll` («Tous les sujets»: by year, by chapter);
  - `BacChapter`;
  - `BacSoon`: an unbuilt exercise, readable, with «Me prévenir».
- **Paper data:** `src/content/bac/papers.json`, one record per session: header, 4 exercises with points, main chapter, app exercise id or null, and wording for unbuilt exercises. It is made from the 18 note files by a script, and the wording is checked against the PDFs (reviewed: false).
- `examSession` (home.ts:41) stays the link between an app exercise and its paper.

### B5. Full check
`npm run check` (lint, types, every test), then the simulator pass for the pilot and the Bac tab, on iOS first.

## Not in phase 0
C23 and C24 (phase 1), the arithmetic, complex and geometry engines (phases 2 to 4), and the «Mode examen».

## Order of work
A1 → A2 → A3 (now) · wait for the batch · B1 → B2 (pilot) → B3 → B4 → B5. Each stage ends with its tests green; nothing is committed until the owner asks.

## Progress

- **2026-11-29, stage A done (new files only, nothing shared touched).**
  - A1, the reason library: `src/content/reasons/` (schema, loader, search), 4 tests.
  - A2, the proof engine: `src/proof/`.
    - Files: `schema.ts`, `judge.ts`, `state.ts`, `copy.ts`, `solo.ts`, `slips.ts`, plus `fixtures.ts` with the 8 real mockup questions.
    - 16 tests cover all seven shapes, « Vrai, mais pas assez », « J'écris seul » and the two routes.
  - A3, the screen component: `src/app/screens/hybrid/proof/` (`ProofChain.tsx`, `ReasonSheet.tsx`, `labels.ts`), 7 tests in React Native Testing Library.
  - Lint and type check are clean on these files, and the repo-wide guards (`__tests__`, 82 tests) pass.
  - The French labels live in `labels.test-fr.ts` until stage B moves them to i18n.
- **Stage B** waits for the exercise batch to be finished, because it edits shared files.
- **2026-11-29, stage B built (owner: "Yes, start stage B"; nothing committed).**
  - B1, the wiring:
    - schema: `proofs[]` on a method block (`ProofFrameSchema`, with `copy.title`) and a `proof` frame;
    - `expand.ts`: a proof is placed in his route by `after`. It is validated like a pick (unique id, a known place, its wording scanned);
    - the loader checks every reason id against C22, every line claim against a main node of its plan-card key, and every error id;
    - the conductor: Pas à pas (`proof_ok`, `proof_wrong`, `proof_not_enough`, `proof_done`). Line claims fill from his credited lines;
    - the screen: `ProofFrame` in `StepCard`; i18n keys under `proof.*`;
    - help: a proof frame needs its 3 levels like a cards step (`checks.ts` `HELPED`).
  - B1, « J'écris seul »: a proof is its own part of the solo sheet. All slots are open, his acts are kept (`solo_proof`), and « Vérifier ma preuve » marks only the first weak slot (`weakOutcome`: empty, wrong with its error, or « vrai, mais pas assez » with what is missing). A right proof writes its numbered sentences and the conclusion into « Ma copie ».
  - Events (DATA.md): `proof_step` for every act. On the sheet an act is `kept`, and the check is `act: "check"`. Errors go to « Mes erreurs » with `source: "proof"`.
  - The question map: a proof whose id is a plan card's works that card (`tour.ts` `worksCard`).
  - B2, the pilot `4s-m-ln-ex1` B.3: the `c_tvi` pick became the proof `c_tvi`, after `c_frame`. Its 5 steps:
    1. f continue (2 accepted reason sets);
    2. f strictement croissante (B.2.b, or f′ with A.2 and the sign theorem);
    3. the bijection onto ℝ (s1, s2, the theorem, B.1; the TVI is the named trap);
    4. the signs line;
    5. the encadrement (s4, s2 and the order of a monotone function, or s4, s3 and the TVI).

    `check:exercise` says « Ready ». The play test plays it, and `proofSolo.test.ts` covers the sheet.
  - B3, C2: `EXERCISE_SUBJECTS` (analysis, probability, arithmetic, complex, geometry, space) with picker and home labels, colours (day and night) and the home chapter colours. `new-exercise` names the phase that builds each new subject's engine, and `subjects.test.ts` fails when a subject has no label or colour.
  - B4, C4: the « Bac » tab between Accueil and Formules.
    - Data: `src/content/bac/papers.json` is made by `docs/bac/maths/papers.py` (`--check`) from the 18 notes: 73 exercises, each paper 20 points, all 2,605 formulas drawn by KaTeX.
    - Screens (`src/app/screens/bac/`):
      - the paper, which opens on the last one worked, else 2026 principale;
      - « ← Tous les sujets », by year or by chapter;
      - a chapter;
      - an unbuilt exercise: its wording, « Bientôt dans MathClair », « Me prévenir »;
      - « Voir le sujet »;
      - « Changer », where other sections say « Bientôt ».
    - A built exercise opens in the lesson on its first question not done, and closing it returns to « Bac » (`LessonScreen.openRequest`).
    - Every act is a `bac` event.
  - Not done yet: the simulator pass (B5), and the ⇔-direction and cases-coverage rules of `check.ts`, which need the arithmetic and complex engines (phases 2 and 3).
