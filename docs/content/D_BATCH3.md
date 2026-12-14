# Batch D3: the exercises buildable after pack D (D128, phase D)

The owner chose this batch on 2026-12-11 («start batch D3 too»). It has 6 exercises:
- **2 fully `ok` in the gap map** after pack D (integrals): `4s-aa-ed-3` and `4s-aa-bac-se-2022p4`.
- **4 whose only open rows are `extend`** (a workaround with pieces we have):
  - `4s-aa-rec-1` and `4s-aa-ed-1`: their proper pieces `tpl.reciprocal` and `tpl.diffeq` now exist (pack C), so use those rather than the workaround.
  - `4s-aa-etu-2` and `4s-ps-proba-1`: the workarounds in the row notes.

`3s-aa-nd-6` is also buildable, but it is already in the app as `3s-si-derivabilite-ex6`, so it is left out. The exercises that wait only on the area under a curve (`4sab-int-2`, `4sab-int-7`, `4sab-bac-se-ln`, `4s-aa-bac-st-2023p4`, `4s-aa-bac-st-2026p4`) join as round 2 once session pack-d-area has built `comp.AreaUnderCurve` and flipped their rows. The pilot `4sab-int-5` is built by pack-d-area itself.

Each exercise is built by its own session (Opus, medium effort) in this shared folder. Builders follow `docs/NEW_EXERCISE.md`, including «Building several exercises at once».

## For every builder

The rules of `docs/content/D_BATCH1.md` and `docs/content/D_BATCH2.md` «For every builder» hold, word for word, with these changes:

- **The new pieces:** packs C, M, E and D. Their args are in `docs/content/B1_CAPABILITIES.md`, and their notes are in the shared notes folder `/Users/oussama/Library/Application Support/Claude/side-session-notes/local_4afab80b-d00f-4728-b799-285844bf3e86/`: `C_PACK_RESULT.md`, `M_PACK_RESULT.md`, `E_PACK_RESULT.md` and `D_PACK_RESULT.md` (integral lines and templates: int_value, int_steps, int_parts, int_bounds, int_function). Read `pr1/NOTE.md`, `pm2/NOTE.md` and `su2/NOTE.md` there too, for what the line judge refused in the pilots.
- **`extend` rows:**
  - Build the question with the proper piece if one now exists, else with the workaround written in the row's note. Say which in your plan.
  - If neither works on the board, the question is «Bientôt»; report it.
- **Copy structure** from finished exercises of the same chapter: `4s-reciproques-ex2`, `4s-derivabilite-ex3`, `4s-exp-ex3`, `4s-probabilites-ex2`, `4s-primitives-ex1`, `bac2022p-sc-ex2`.
- **Real bac papers** (app id starting with `bac`) keep their own section and are not shared.
- **Not built yet:** the area under a curve (being built now by session pack-d-area) and the SequenceExplorer. Don't use them.
- **Other sessions work beside you,** including pack-d-area (a new component and gap-map edits) and pack-b2-prep (docs only):
  - A failure in a file you did not touch is someone else's work in progress. Run your check again a minute later, and report the failure if it stays.
  - Never run git, the full `npm run check`, `gaps.py --write` or the simulator.
- **The disk is nearly full:** no large temporary files.
- **Done for you:** `npm run check:exercise -- <app id> --stage 3 --fast` passes and the «Tutor notes» are written. Then report «ready to register» with the check lines, deviations from the plan, «Bientôt» questions, words you were unsure of, and anything in the pieces that did not work as its note says. Then stop. The coordinator registers the exercise and sends you stage 4.

## The exercises

| Round | App id | Index id | Prefix | Subject | Chapters (first one for `--chapter`) | Source |
|---|---|---|---|---|---|---|
| 1 | `4s-diffeq-ex3` | `4s-aa-ed-3` | `dq3` | analysis | `4s-m.equations-differentielles` | `docs/exercises/4s/4s-analyse-a/EQUATIONS_DIFFERENTIELLES.md#exercice-3` |
| 1 | `bac2022p-sc-ex4` | `4s-aa-bac-se-2022p4` | `b22se4` | analysis | `4s-se.derivabilite` (a real bac paper: section `sciences-experimentales`) | `docs/exercises/4s/4s-analyse-a/BAC_SE.md#exercice-b-se1` |
| 1 | `4s-diffeq-ex1` | `4s-aa-ed-1` | `dq1` | analysis | `4s-m.equations-differentielles`, `4s-se.equations-differentielles` | `docs/exercises/4s/4s-analyse-a/EQUATIONS_DIFFERENTIELLES.md#exercice-1` |
| 1 | `4s-reciproques-ex1` | `4s-aa-rec-1` | `rc1` | analysis | `4s-m.fonctions-reciproques`, `4s-se.fonctions-reciproques`, `4s-st.fonction-strictement-monotone`, `4s-si.continuite` | `docs/exercises/4s/4s-analyse-a/RECIPROQUES.md#exercice-1` |
| 1 | `4s-probabilites-ex1` | `4s-ps-proba-1` | `pf1` | probability | `4s-m.probabilites`, `4s-se.probabilites-ensemble-fini`, `4s-st.probabilites-ensemble-fini` | `docs/exercises/4s/4s-probabilites-statistiques/PROBABILITES.md#exercice-1` |
| 1 | `4s-etude-ex2` | `4s-aa-etu-2` | `eu2` | analysis | `4s-se.etude-de-fonctions`, `4s-st.etude-de-fonctions`, `4s-si.etude-de-fonctions` | `docs/exercises/4s/4s-analyse-a/ETUDE_FONCTIONS.md#exercice-2` |
| 2 | `bac2023p-st-ex4` | `4s-aa-bac-st-2023p4` | `b23st4` | analysis | `4s-st.fonction-strictement-monotone`, `4s-st.primitives`, `4s-st.continuite-et-limites` (a real bac paper: section `sciences-techniques`) | `docs/exercises/4s/4s-analyse-a/BAC_ST.md#exercice-b-st1` |
| 2 | `bac2022c-sc-ex4` | `4sab-bac-se-ln` | `b22cse4` | analysis | `4s-se.fonction-logarithme` (a real bac paper: section `sciences-experimentales`) | `docs/exercises/4s/4s-analyse-b/BAC_SE.md#exercice-b2` |
| 2 | `bac2023p-si-ex4` | `4sab-bac-si-exp` | `b23si4` | analysis | `4s-si.fonction-exponentielle` (a real bac paper: section `sciences-informatique`) | `docs/exercises/4s/4s-analyse-b/BAC_SI.md#exercice-b3` |

The check scripts are named in `docs/exercises/index/4s-analyse-a.json` and `4s-probabilites-statistiques.json` (field `check`).

## Progress log

- 2026-12-11: batch written; round 1 started. The app allows 5 sessions started without a new owner message, so `4s-etude-ex2` starts at the owner's next word.
- 2026-12-11: all 6 builders running: `4s-diffeq-ex3` (d3-dq3), `bac2022p-sc-ex4` (d3-b22se4), `4s-diffeq-ex1` (d3-dq1), `4s-reciproques-ex1` (d3-rc1), `4s-probabilites-ex1` (d3-pf1), `4s-etude-ex2` (d3-eu2). Beside them: pack-d-area, pack-b2-prep, and pack-g0 (owner «Yes, start G0 + engine»).
- 2026-12-11: round 1 all «ready to register» and registered (14 chapter links); stage 4 sent to the six. pack-d-area done: `comp.AreaUnderCurve` built, pilot `4sab-int-5` Ready (registered in 4s-m and 4s-se integrales). `gaps.py --write` (with pack G0's flips): 52 buildable with no extend. Round 2 = the 3 not built: `bac2023p-st-ex4`, `bac2022c-sc-ex4`, `bac2023p-si-ex4`, started. Round 2 builders may use `comp.AreaUnderCurve` (its note: `area-int5/` in the notes folder; the pilot `4sab-int-5` is the model).
- 2026-12-11: round 1 stage 4 done by all six (play tests: rc1 23, dq1 24, eu2 40, dq3 30, pf1 18, b22se4 27); `bac2022p-sc-ex4` «Ready», the other five wait only on the app-wide rules, which now fail only on round 2's lines. Round 2 «ready to register», registered (`bac2023p-st-ex4` 3 chapters, `bac2022c-sc-ex4` 1, `bac2023p-si-ex4` 1); stage 4 sent with their read-step and worded-error fixes. B2 pilot `1s-sys-1` (session b2-sys1) built and registered, 8 questions; `gaps.py --write` after its 22 flips.
- 2026-12-11: round 2 all «Ready» (play tests: b23si4 34, b22cse4 24, b23st4 35). Rechecked «Ready» (0 ✗): the five round 1 exercises that waited, `1s-sys-1`, `4sab-int-5`, `1s-num2-3`. **All 9 D3 exercises are Ready.** Full `npm run check`: lint clean (1 warning in an older play test), typecheck clean; 3 of 11331 tests failed: the 2 known ExamPaper timeouts, and `moduleNames.test.js` (pack G0's `src/content/reasons/lower.json` beside `lower.ts`): renamed `lowerCards.json`, references updated, the 4 suites concerned pass. Not done: the simulator pass, commit.
