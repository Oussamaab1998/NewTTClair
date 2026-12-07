# Wave 1, Bac Maths 2022 to 2026 (stage 6 of D125)

The owner chose this batch on 2026-12-04: the content batch of `docs/HELP_KINDS_PLAN.md` stage 6 starts with wave 1 of the bac Maths plan (`README.md`, «Build plan»), last five years only. There are 13 exercises: 4 probability exercises (the whole exercise) and part A of 9 analysis exercises (parts B and C stay on the paper as «Bientôt», as in `bac2022c-ex4`). Each one is built in its own session, following `docs/NEW_EXERCISE.md` and its «Building several exercises at once» rules. The help is written in three kinds from the start; the check refuses a step without them.

Model in the app: `bac2022c-ex2` for probability, `bac2022c-ex4` for an analysis part A. Source: the session note `docs/bac/maths/<year>-<principale|controle>.md` (its wording, table and correction errors), never the scan.

| Round | Id | Paper | Subject | Chapter | Prefix |
|---|---|---|---|---|---|
| 1 | `bac2026c-ex2` | 2026 C Ex2 | probability | `4s-m.probabilites` | `b26c2` |
| 1 | `bac2026c-ex4` | 2026 C Ex4 | analysis, part A | `4s-m.fonction-logarithme` | `b26c4` |
| 1 | `bac2026p-ex4` | 2026 P Ex4 | analysis, part A | `4s-m.integrales` | `b26p4` |
| 1 | `bac2025c-ex1` | 2025 C Ex1 | probability | `4s-m.probabilites` | `b25c1` |
| 1 | `bac2025c-ex2` | 2025 C Ex2 | analysis, part A | `4s-m.fonction-exponentielle` | `b25c2` |
| 1 | `bac2025p-ex4` | 2025 P Ex4 | analysis, part A | `4s-m.fonction-logarithme` | `b25p4` |
| 1 | `bac2024c-ex3` | 2024 C Ex3 | probability | `4s-m.probabilites` | `b24c3` |
| 2 | `bac2024c-ex4` | 2024 C Ex4 | analysis, part A | `4s-m.fonction-exponentielle` | `b24c4` |
| 2 | `bac2024p-ex3` | 2024 P Ex3 | analysis, part A | `4s-m.fonction-logarithme` | `b24p3` |
| 2 | `bac2023c-ex2` | 2023 C Ex2 | probability | `4s-m.probabilites` | `b23c2` |
| 2 | `bac2023c-ex3` | 2023 C Ex3 | analysis, part A | `4s-m.fonction-exponentielle` | `b23c3` |
| 2 | `bac2023p-ex4` | 2023 P Ex4 | analysis, part A | `4s-m.fonction-logarithme` | `b23p4` |
| 2 | `bac2022p-ex4` | 2022 P Ex4 | analysis, part A | `4s-m.fonction-logarithme` | `b22p4` |

Round 2 starts when round 1 has reported «ready to register». Registering, the play test, the tutor notes and the simulator pass are done one exercise at a time, by the coordinator's call.

## Progress

- 2026-12-04: batch chosen by the owner; round 1 started (7 sessions, Opus 5.5 medium, shared folder).
- 2026-12-04, shared fix for `bac2025p-ex4`: a limit point written `e` prints «e» on the board, not 2,718… (`pointNameOf` in `src/method/templatesLimit.ts`, test in `src/method/trigPoints.test.ts`). Its writer leaves I.4a/b/c (inflection, convexity, tangent at 1/e), I.5a and part II «Bientôt».
- 2026-12-04: the three probability writers stopped at stage 0 (the engine built 3/10, 3/7 and 0/5 of their questions). The owner approved the four shared pieces → D126; one session builds them («Build the bac probability pieces (D126)»). The writers build what works today and wait for «pieces ready». 2026 C Ex2 question 4 stays «Bientôt» (wave 2).
- 2026-12-04: the D126 pieces are built and verified (typecheck, lint, method/engine/lesson/content tests green apart from the two failures already at HEAD, `cardShapes` and `treeContent` on `bac2022p-sc-ex2`). «Pieces ready» sent to the three probability writers. Ready to register: `bac2026p-ex4`, `bac2025p-ex4`, `bac2026c-ex4`, `bac2025c-ex2`.
- 2026-12-04: round 2 started: `bac2024c-ex4`, `bac2024p-ex3`, `bac2023c-ex2` (with the D126 pieces), `bac2023c-ex3` (questions 1 to 5; 6 and 7 «Bientôt»), `bac2023p-ex4`. `bac2022p-ex4` waits for a free slot (the app runs five started sessions at once).
- 2026-12-04: `bac2026p-ex4` registered (coordinator); its writer does stage 4 (play test, its TUTOR_NOTES, full check). Next to register, one at a time: `bac2025p-ex4`, `bac2026c-ex4`, `bac2025c-ex2`.
- 2026-12-04: the `bac2026c-ex2` writer found three D126 asks with only 2 plan cards (`draw_tree` first, `num_repeat_mean` mean, `num_repeat_rank`); the schema needs 3. The pieces session adds a real third card to each (schema unchanged) and a test that every D126 ask passes the schema and the expander. 1b, 2b, 3b stay «soon» until the new keys are sent.
- 2026-12-04: the pieces session gave every D126 ask 3 cards or more (`draw_tree` first: event, first, check; `num_repeat_mean` mean: type, p, mean; `num_repeat_rank`: meaning, p, rank; `num_law_event`: compare, values, sum), with a schema + expander test over all 12 asks. Keys sent to the `bac2026c-ex2` and `bac2025c-ex1` writers. `bac2022p-ex4` started.
- 2026-12-04: ready to register (in waiting order): `bac2025p-ex4`, `bac2026c-ex4`, `bac2025c-ex2`, `bac2024c-ex3`, `bac2024c-ex4`, `bac2024p-ex3`, `bac2023c-ex3`, `bac2023p-ex4`. `bac2023c-ex2` stopped at stage 0: it needs two more shared pieces (N1 a tree with branches given by the paper, N2 a law built from earlier results); only 1a builds today. Waits for the owner.
- 2026-12-04: `bac2025c-ex1` (all 7 questions), `bac2026c-ex2` (6 questions; question 4 «Bientôt» until wave 2) and `bac2022p-ex4` (part A, 6 questions) ready to register. 11 exercises now wait to register; `bac2023c-ex2` waits for the owner (N1, N2).
- 2026-12-04: `bac2026p-ex4` stage 4 done (play test 12/12, TUTOR_NOTES, full check Ready after the coordinator reworded `mut.rank_forgets_success` «why», which used the refused word «partie»). Simulator pass: 1a, 1b1, 2a1, 2b render, help kinds and the FR switch work, $0.0000. Its writer splits the wording of the two «2.a» cards. `bac2025p-ex4` registered, its writer on stage 4.
- 2026-12-04: `bac2025p-ex4` stage 4 done (play test 11/11, full check Ready). Simulator: 1 and 5.b render, «x → e⁻» printed with e. Fix sent: «demi-tangente» wraps at its hyphen inside a derja card (non-breaking hyphen `‑`). `bac2026c-ex4` registered, its writer on stage 4.
- 2026-12-04: `bac2025p-ex4` uses `‑` in «demi‑tangente» (sim-checked: one line, the glyph renders on iOS); full check Ready. `bac2026c-ex4` stage 4 done (play test 14/14, Ready); simulator: 1.a and 3.b fine; fix sent: the «Bientôt» integral of question 4 is clipped at the right edge. `bac2025c-ex2` registered, its writer on stage 4.
- 2026-12-04: `bac2026c-ex4` long formulas on two lines (sim-checked: question 4 shows whole). `bac2025c-ex2` stage 4 done (play test 23/23, Ready); simulator: I.1a renders, steps fine, $0.0000. `bac2024c-ex3` registered, its writer on stage 4.
- Noted for the owner, app-wide (not this batch): the statement repeats f(x) inline («f(x) = x eˣ / (1 + x)») above the same formula as a display, and the paper's «Donnée» marker underlines a digit inside that inline formula (the «1» of «(1 + x)»). The model `bac2022c-ex4` does the same.

- 2026-12-04 — bac2024c-ex3 simulator pass (iPhone 17 Pro, AI off, $0.0000): 1b urn tree (A/Ā, B/B̄, a line to fill) renders; 2b goal «2n = 3m», steps Maintenant / Pourquoi / Ensuite, p(E∩F) written with n and m, keypad with n/m chips: all good. Passed.
  - App-wide note (shared code, not this exercise): the paper's «Donné par l'énoncé» list shows every given result without its question label, so in part 2 (new urn) it still shows «◇ p(B) = 49/225» from 1.b. Fix once in `ResultTag` / `ExerciseTab` (show «1.b» before the result). Put to the owner at the end.
- 2026-12-04 — bac2025c-ex1 stage 4 done (play test 15/15, check Ready, 43 checks). Simulator: 4.b (num_repeat_smallest, first time on screen) renders well: inequation step, keypad n / □ⁿ / ln, chips 0,99 1 0 2 5, $0.0000. Bug sent back: raw «p_n» with an underscore in student text (4.a wording + 38 hits in derja runs) → math run. Rule added to every later brief.
- 2026-12-04 — bac2026c-ex2 registered; its writer on stage 4 (brief includes the p_n rule).
- 2026-12-04 — bac2025c-ex1 p_n fixed (paper wording: math run; derja/steps: «pₙ», U+2099, sim-checked in 4.a «Ensuite pₙ»); check Ready. Passed.
- 2026-12-04 — bac2026c-ex2 stage 4 done (play test 18/18, check Ready). Simulator: 3.b (num_repeat_rank, first time on screen) paper + steps render; 4.a/4.b «Bientôt»; $0.0000. Passed.
- 2026-12-04 — bac2024c-ex4 registered; its writer on stage 4.
- 2026-12-04 — owner: «Yes, build both» → D127 (N1 tree with given branches, N2 `law_given`). proba-pieces session builds them; bac23c2 builds 1a meanwhile, 1b to 3c after «pieces ready».
- 2026-12-04 — D127 pieces ready (tree_from_urn given branches + law_given; d127Pieces.test.ts 21 tests; bac2024c-ex3 and bac2025c-ex1 still Ready). bac23c2: 1a ready; sent the template names and card keys for 1b to 3c.
- 2026-12-04 — `npx jest src/method` has 3 failures (cardShapes m3a.c_type length; treeContent t2/c_other hint digit; tree slip text differs between methodMutations.tree.misconceptions.json and bac2022p-sc-ex2.json). They also fail on HEAD efd843b (checked in a temporary worktree), so they are older than the batch. Fix before the final npm run check.
- 2026-12-04 — bac2024c-ex4 stage 4 done (play test 16/16, Ready). Simulator: 2.b renders; one fix sent: the true choice of the first pick is the only one with three formulas (guessable by size). New rule in every later brief.
- 2026-12-04 — bac2024p-ex3 registered; its writer on stage 4.
- 2026-12-04 — the 3 older method-test failures fixed (owner: «Yes, fix them»): two tree slips in `methodMutations.tree.misconceptions.json` now match their picks in `bac2022p-sc-ex2.json` (the D122 French-run form); four French twins of early hints in `bac2022p-sc-ex2.json` say «un» instead of «1»; `bac2022c-sc-ex2` m3a.c_type distractor «au moins une … : وحدة ولا أكثر» so the true card is no longer the longest. `npx jest src/method` 1216/1216; both exercises Ready.
- 2026-12-04 — bac2024c-ex4 cards fixed (play test 18/18, Ready; its red line was a race). bac2024p-ex3 stage 4 done (12/12, Ready); simulator: 1.a split cards carry different sentences, steps + analysis keypad render, $0.0000. Both passed.
- 2026-12-04 — bac2023c-ex3 registered; its writer on stage 4.
- 2026-12-04 — bac2023c-ex3 stage 4 done (play test 11/11, Ready). Simulator: 4.a paper + steps render (f(x) = e^(−1/(x+1)), choices of similar size), question 6 «Bientôt», $0.0000. «[0.4, 0.6]» with points is as printed on the paper (kept, see docs/bac/maths/2023-controle.md). Passed.
- 2026-12-04 — bac2023c-ex2 all 7 app questions built with the D127 pieces (stage 3 green). Registered together with bac2023p-ex4; both writers on stage 4 at once (told to re-run once on a red line naming the other).
- 2026-12-04 — bac2022p-ex4 registered (the last of wave 1); three writers on stage 4 at once (bac2023p-ex4, bac2023c-ex2, bac2022p-ex4).
- 2026-12-04 — stage 4 done for bac2023p-ex4 (15/15), bac2023c-ex2 (19/19), bac2022p-ex4 (11/11); re-run alone, all three Ready (the red lines were the writers running at once).
- 2026-12-04 — simulator, bac2023c-ex2: given-branches tree (5/9, 4/9, «?» on the asked branch) and law_given (values of X, three cards of similar size) render, $0.0000. Two findings: (1) the branch step asked for «les combinaisons» but the keypad had no C key → fixed in the shared piece (tree_from_urn with `reads` sets countingKeys; test in d127Pieces.test.ts; sim-checked: ! C A □ⁿ row); (2) 1.b split into two paper cards with the same sentence «Montrer que p(B) = 19/90» → sent back to its writer (owner's choice: one app question, two method steps).
- 2026-12-04 — simulator, bac2023p-ex4 (3.a product rule, cards of equal size) and bac2022p-ex4 (2.b sign of f′, true card not the longest): passed, $0.0000. App-wide fix: a long «Donné par l'énoncé» result pushed its tag off the left edge → `ResultTag` (src/lesson/feed/paperParts.tsx) capped at the full width, its text wraps (sim-checked on bac2022p-ex4).
- 2026-12-04 — bac2023c-ex2 1.b fixed (19/19, Ready): the split stays, each card has its own sentence («D'abord, calculer p(B/A) et p(B/Ā)», then «Montrer que p(B) = 19/90»); sim-checked. **All 13 exercises of wave 1: registered, stage 4 Ready, simulator passed.** `npm run catalog:index`: up to date.

## Full check, 2026-12-04 (end of wave 1)
- The 13 exercises are linked to their bac papers (`appId` in src/content/bac/papers.json): the «Bac» tab now offers «Commencer» on them.
- Three tests updated for the batch: bac.test (links), chapters.test (break every probabilités exercise, not only bac2022c-ex2), BacFlow.test (2026 principale: 3 «Bientôt» + 1 «Commencer»).
- `npm run check`: lint and tsc green; tests all green except timeouts under load. Run alone, the only red tests are ExamPaperScreen.test and ExamPaperScreen.bac2022p.test (5 s timeout), which also fail at HEAD efd843b: not from this batch.
