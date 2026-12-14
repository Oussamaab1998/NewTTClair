# Content plan: 3 exercises per chapter, every class (D128)

Owner's direction, 2026-12-06:
- List 3 exercises for every chapter of every class.
- See what the app can and cannot do for them.
- Build the missing engine pieces and components.
- Then build all of those exercises.
- More exercises come later, as needed.

**Launch target (owner, 2026-12-12): 2 exercises per chapter slot, every class and section; the 3rd per chapter comes after every chapter has 2 (D128 note in DECISIONS.md).** Build order: fill the empty chapters first, then bring every chapter with 1 up to 2.

Next, in this order (2026-12-12):
1. Finish batch D5 (`docs/content/D_BATCH5.md`) and pack F's TrigCircle; then the 5 trig exercises behind it.
2. Refresh the gap map: flip to `have:` every row the G1, B2, J and F pieces now cover, then `gaps.py --write`. The map still counts them as missing.
3. List a second exercise for the 7 slots that have only one (D128 note of 2026-12-12).
4. Build the packs that block the most 2-per-chapter exercises (about 114 picked, list from the map): vectors and analytic geometry (~49), space + solid viewer (~19), transformations (~18), arithmetic (~14), statistics (~9), sequences (~6), matrices (~3). Each with a plan, a mockup for any new screen (owner's yes), a pilot, then a batch.

Exercises are shared between sections wherever the programme allows it. Every list is checked against what Tunisian teachers really give: the séries and devoirs available online for that class and section.

Each step says who does it, what comes out of it, and when it is done. **You:** marks a step where the owner reads, answers or approves. Steps are ticked here as they finish.

## The size of it

| Year | Chapter slots (all sections) | Different chapters | Chapters in two sections or more |
|---|---|---|---|
| 1ère | 16 | 16 | none (one class) |
| 2ème | 19 | 19 | none (one programme for Sciences and Info) |
| 3ème | 77 (M 23, Sc. exp 20, Tech 19, Info 15) | 42 | 19 |
| Bac | 66 (M 19, Sc. exp 17, Tech 16, Info 14) | 33 | 16 |
| **Total** | **178** | **110** | |

- At 3 per slot, that is 534 exercises with no sharing. With sharing it is about 300 (A1, `docs/content/SHARING.md`).
- Sharing has limits. The same chapter title can be deeper in Maths than in Sc. exp. A shared exercise must stay inside the programme of every section it is tagged for.
- Playable today: 33 exercises in 16 chapter slots (3ème Sc. exp, Bac Maths, Bac Sc. exp).
- Already written as exercise lists, not yet built:
  - 1ère: 32 exercises (2 per chapter);
  - 2ème Sc.: 38 exercises;
  - 3ème Sc. exp: 40 exercises.
  - Their gap map: `docs/exercises/COMPONENTS_NEEDED.md`.
- Bac Maths: 18 papers noted in `docs/bac/maths`, with their own capability plan (`CAPABILITIES_PLAN.md`).

## Rules for every exercise in this plan

1. **Follow the Tunisian way of teaching.** Before writing a chapter's exercises, read what is given for that chapter in that class and section:
   - the CNP textbook and the official programme (`curriculumMap.json` → `sources`, sigmaths.net);
   - séries and devoirs (contrôle, synthèse) on devoir.tn, sigmaths.net and tadris.tn, for that class and section;
   - for the Bac, the official papers.

   Write down which ones were read (title and link) in the chapter's file.
2. **Our own text.** Online séries and devoirs show the question types, the order, the notation and the level. Our exercises are written by us, never copied. A bac exercise keeps the official statement, but its explanation is ours.
3. **The 3 exercises of a chapter cover its question types.** One basic, one classic devoir, one bac-style (or end-of-term style below the Bac), and together they cover every question type the séries and devoirs ask in that chapter. If the 3 cannot cover them all, the gap map lists the question types left out, so the engine is built for them anyway.
4. **Shared first.** An exercise is written once and tagged for every section whose programme contains all of it. A section gets its own exercise only where its programme differs.
5. **Every answer is checked by a script** (`check_*.py`, as in the existing lists), and later by the engine (hard rule 1).
6. **`reviewed: false`** until a Tunisian maths teacher reads it.

## Phase A: the lists (exercises on paper, nothing in the app yet)

| Step | What | Who | Done when |
|---|---|---|---|
| A1 | **Chapter-sharing table.** For each year, which chapters of which sections share a programme, and where Maths goes further. Built from `curriculumMap.json` and the programmes. | me | one table per year in `docs/content/SHARING.md` (done) |
| A2 | **You:** read the sharing table (10 minutes); say if a pair should not share. | owner | yes, or corrections |
| A3 | **Sources per chapter.** For every chapter, a short list of séries and devoirs found online for that class and section (title, link, question types seen). Also collect the bac papers 2022–2026 of SE, ST and SI (the M papers are in `docs/bac/maths`), and settle the «To check» list of `SHARING.md`. | parallel sessions, one per class | a sources section in each chapter file |
| A4 | **Write the missing exercises, by topic, not by class.** For each topic of `SHARING.md`, the 3 per chapter by its filling rule: shared exercises written once and tagged for every section in the share, plus each deeper section's own one. Bac year: 2 shared + 1 from each section's own bac paper per chapter (our own where a chapter has no bac exercise, such as coniques). With check scripts. | parallel sessions, one per year and family of topics (for example 3ème analysis, 3ème geometry, Bac analysis…) | `docs/exercises/<year>/<topic>.md`, every `check_*.py` passes |
| A5 | **Top up the existing lists** to 3 per chapter (1ère and 2ème have 2 per chapter), with the same online check as A3. | parallel sessions | 3 per chapter everywhere |
| A6 | **One question per exercise is checked by an independent solver** (another session solves from the statement alone), as was done for 1ère. | sessions | no wrong answer left |
| A7 | **You:** read one chapter per class (about 6 chapters). Do they feel like real Tunisian devoirs? | owner | yes, or what to change |

## Phase B: the gap map (what the app can and cannot do)

| Step | What | Who | Done when |
|---|---|---|---|
| B1 | **Question types.** Every question of every exercise gets a type ("limit at a point", "sign table", "vector equality", "Bézout equation", …) and the line/component it needs. Same format as `docs/exercises/component_maps/`. | parallel sessions | one map per class |
| B2 | **Merge into one list of missing pieces** (engine modules, line templates, components), each with the number of exercises and chapters it unlocks. | me | `docs/content/MISSING_PIECES.md`, ranked |
| B3 | **Build order.** Pieces in the order that unlocks the most chapters, each with a pilot exercise. Pieces that need new screens are marked "mockup first". | me | an order table in the same file |
| B4 | **You:** approve the list and the order. | owner | yes, or a new order |

Expected (to be confirmed by B2), from the existing maps and the Bac Maths plan:
- functions given by the exercise;
- intervals and sign tables;
- sequences;
- integrals;
- vectors and plane geometry (GeometryCanvas);
- space geometry;
- complex numbers;
- arithmetic;
- statistics.

## Phase C: build the missing pieces (rolling, one piece at a time)

For each piece, in the B3 order:

| Step | What | Who | Done when |
|---|---|---|---|
| C1 | **Mockup**, only for a piece with a new screen (GeometryCanvas, for example). | me | a canvas link |
| C2 | **You:** say yes to the mockup. | owner | yes |
| C3 | **Build the piece** with its tests (engine first, then lines, then the component), like D126. | one session | tests green, `npm run check` green |
| C4 | **Pilot exercise** built on it, from stage 0 to stage 5 of `docs/NEW_EXERCISE.md`, then checked on the simulator. | one writer session + me | the pilot plays end to end |
| C5 | **Its batch starts** (phase D) while the next piece is built. | | |

Pieces do not wait for each other unless one needs another (the transformations need complex numbers, for example).

## Phase D: build the exercises (batches, behind each piece)

| Step | What | Who | Done when |
|---|---|---|---|
| D1 | **A batch** = every exercise that the finished pieces now make fully buildable. One writer session per exercise (as in wave 1), stages 0 to 4. | writer sessions | each one «ready to register» |
| D2 | **Register, one at a time**, and do the simulator pass. | me | registered, Ready, sim-checked |
| D3 | **Shared exercise:** tagged for all its sections in `curriculumMap.json`; it shows in each class. | me | it appears in every class it belongs to |
| D4 | **Full check, log, commit.** One commit per batch. | me, commit on your word | committed |
| D5 | **You:** play 2 or 3 exercises of the batch (15 minutes). | owner | yes, or bugs sent back |

## Phase E: before launch

| Step | What | Who |
|---|---|---|
| E1 | Teacher reading of the derja and of the exercises (start as early as phase A: it is slow). | owner finds the teacher |
| E2 | Each class shows only chapters that have exercises; the others show «Bientôt». | me |
| E3 | The launch list (accounts, payment codes, the AI server, privacy pages, store accounts): see `launch-and-pricing-plan`. | owner + me |

## Where we are

- [x] A1 sharing table: `docs/content/SHARING.md` (2026-12-06)
- [x] A2 owner reads it: filling rule and sharing table OK; the 11 faded chapters get 1 exercise each, built last (2026-12-06)
- [x] A3 sources per chapter: `docs/content/sources/` (10 classes, about 500 documents) + corrections in SHARING.md (2026-12-06)
- [x] A4 + A5 (2026-12-07): 14 writers, `python3 -I tools/content/coverage.py --run` = 178/178 slots, 0 errors, every check script passes. 332 index entries (254 own, 41 real bac exercises, 37 app exercises), 34 new bac transcriptions in `docs/bac/sciences-*`. Brief `docs/content/A4_BRIEF.md`, split `A4_UNITS.json`, indexes `docs/exercises/index/`. Owner questions: `docs/content/A4_QUESTIONS.md`.
- [x] A5 done with A4 (above)
- [x] A6 (2026-12-07): 8 units re-solved from the statements alone (the other 6 had been during A4/A5) and the 34 bac transcriptions read against the PDF pages. 1 wrong value (a drawing hint), 0 transcription errors that change an answer; 37 fixes applied by the writers (`docs/content/a6/FIXES.md`, reports in `docs/content/a6/`). `coverage.py --run` = 178/178, 0 errors; 336 index entries. READMEs of `docs/exercises/` now generated by `tools/content/list.py`. New owner questions ★5 and ★6 in `docs/content/A4_QUESTIONS.md`.
- [ ] A7 owner reads one chapter per class
- [x] B1 (2026-12-07): 14 maps in `docs/content/b1/` (2866 questions, 299 exercises; 613 ok, 93 extend, 2160 missing; 13 buildable today), capability ids in `docs/content/B1_CAPABILITIES.md`, checked by `python3 -I tools/content/gaps.py`
- [x] B2 (2026-12-07): 77 missing pieces in 15 packs, plus Pack 0 (quick fixes, one bug in `fn_derivative`): `docs/content/MISSING_PIECES.md`, `tools/content/packs.py`
- [x] B3 (2026-12-07): Bac-first order with a pilot per pack; 13 new screens marked mockup first; 6 questions for B4 in section 6 of MISSING_PIECES.md
- [x] B4 (2026-12-07): owner approved the Bac-first order and the 6 defaults of MISSING_PIECES.md section 6 («Yes, start Pack 0»)
- [x] C, Pack 0 (2026-12-07): quick fixes to existing pieces, one bug (the derivative load check passed on NaN); 63 of 93 `extend` rows now `ok` (MISSING_PIECES.md section 2)
- [x] C, pack A exact values (2026-12-07): exact lines, `fn_value`, `num_exact`, rounding, tan⁻¹ / log / E(x), `topExact`; 754 rows ok, 18 exercises buildable (MISSING_PIECES.md section 4)
- [x] C, pack B1 letters and sets (2026-12-07): `letter_lines`, `num_claim`, β, `fn_equiv` `variable` / `constants` / `set: true`, `fn_limit_lines` `param` / `variable`, `src/engine/intervals.ts`; 830 rows ok, 22 exercises buildable (MISSING_PIECES.md section 4). Pilot `3s-aa-lim-4` not built yet
- [x] C, pilot `4sab-ln-2` = app exercise `4s-ln-ex2` (2026-12-07): stage 0 approved («Yes, all four»), stages 1 to 4 «Ready», in the ln chapters of M, SE, ST and SI (first shared exercise: no `section`, D128 note in DECISIONS.md); `npm run check` green apart from the known timeouts. Left: stage 5 on the simulator, teacher reading
- [x] D, batch D1 (2026-12-08): the B1 pilot `3s-limites-ex4` and 20 more exercises behind packs A and B1 (1ère 1, 3ème 17, Bac 3), all stage 4 «Ready», simulator spot-check with the AI off; log `docs/content/D_BATCH1.md`; committed 0b43e55 with Pack 0, A, B1. Left: owner plays 2 or 3 (D5), teacher reading, «Bientôt» généralités ex4 Q4
- [x] C, pack C analysis completion (pilot `4s-aa-pri-1` → `4s-primitives-ex1`; `curve_draw` from mockups A + C), committed 1963223
- [x] C, pack M probability additions (pilot `4s-ps-proba-2` → `4s-probabilites-ex2`), committed 1963223
- [x] C, pack E sequences (pilot `4sab-sui-2` → `4s-suites-ex1`), committed 1963223; `SequenceExplorer` waits for the owner's mockup choice
- [x] D2, batch of the 22 exercises packs C, M and E made buildable (`docs/content/D_BATCH2.md`): all 22 stage 4 «Ready» 2026-12-11, full check green apart from the known ExamPaper timeouts; engine `equals` fix for powers of decimals; not committed, simulator pass not done
- [x] D3, batch of 9 exercises packs C, M, E and D made buildable (`docs/content/D_BATCH3.md`: 6 in round 1, 3 bac papers with the area screen in round 2): all 9 stage 4 «Ready» 2026-12-11, with the pilots `4sab-int-5`, `1s-num2-3`, `1s-sys-1`; full `npm run check` green apart from the known ExamPaper timeouts (one clash fixed: `src/content/reasons/lower.json` renamed `lowerCards.json`); not committed, simulator pass not done
- [ ] C, pack D integrals: built 2026-12-11, AreaUnderCurve included (owner's mockup A with B's tap as a mode, 2026-12-11; C later); 48 + 11 rows flipped, 57 exercises buildable; pilot `4sab-int-5` built to stage 4 «Ready» and registered in `4s-m.integrales` and `4s-se.integrales` (9 questions, 3.b on the AreaUnderCurve screen; `docs/exercises/4SAB-INT-5.md`; see «AreaUnderCurve result» in `MISSING_PIECES.md`)
- [ ] C, pack B2 algebra templates: plan + mockups done 2026-12-11; owner 2026-12-11 «yes start with defaults»: mockup A for TableBuilder and IntervalBuilder, the 10 defaults of PACK_B2_PLAN.md (e) kept; build started with B2.1: `line.system` BUILT 2026-12-11 (engine `src/engine/linearSystem.ts`, judge `src/method/systemLine.ts`, template `sys_solve`, 4 named slips; uncommitted; see PACK_B2_PLAN.md «Build log»), `line.capital_letters` not yet; pilot `1s-sys-1` «Ready» 2026-12-11 (8 questions, 22 rows flipped); plan `docs/content/PACK_B2_PLAN.md` (slices B2.1 systèmes → B2.2 polynômes + TableBuilder, pilot `2s-t1-ch02-1` → B2.3 valeur absolue → B2.4 fonctions de 2ème → B2.5 IntervalBuilder on G0's line; 31 exercises: 1ère 11, 2ème 10, 3ème 4, Bac 6, + 2 in 1ère with G0), mockups `docs/content/mockups/table-builder-mockups.html` and `interval-builder-mockups.html` (A chosen in both)
- [ ] C, pack G plane geometry: plan + 3 mockups done 2026-12-11 (slices G0-G3, 40 exercises: 1ère 18, 2ème 15, 3ème 6, Bac 1; 7 owner questions in PACK_G_PLAN.md (e)); preparation started 2026-12-10 (owner «Yes, start it»): plan `docs/content/PACK_G_PLAN.md` + mockups `docs/content/mockups/geometry-canvas-mockups.html`, no code; build after D and B2; mockup A chosen 2026-12-11, the other 6 questions keep their defaults; owner 2026-12-11 «Yes, start G0 + engine»: G0 + engine.geo2d + pilot 1s-num2-3 started (session pack-g0), canvas after pack-d-area; **G0 built 2026-12-11** (not committed): `engine.geo2d` (engine only), `comp.PointPlacer` (+ `curve_draw` `axis` / `term`), lower reasons part 1 (19 order and algebra cards), pilot 1s-num2-3 «Ready» (4 of 8 questions, 4 `soon`), 11 rows flipped, 0 new fully buildable exercises (they wait on `tpl.numbers`, B2 and pack E leftovers; MISSING_PIECES.md «Pack G0 result»); next G1: `tpl.geo_values`, `tpl.geo_claims`, reasons part 2, GeometryCanvas, pilot 1s-thales-2
- [ ] C/D pieces and batches (one line each, added after B4)
- [ ] E launch
