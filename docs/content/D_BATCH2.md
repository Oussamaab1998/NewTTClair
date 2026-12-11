# Batch D2: the 22 exercises buildable after packs C, M and E (D128, phase D)

The owner chose this batch on 2026-12-08 («start D2»). The gap map (`docs/content/b1/GAPS.json`) marks these 22 exercises buildable, with no missing piece, now that packs C (analysis), M (probability) and E (sequences) are built. Their three pilots are built and Ready, committed in 1963223:
- `4s-primitives-ex1` (pack C);
- `4s-probabilites-ex2` (pack M);
- `4s-suites-ex1` (pack E).

Each exercise is built by its own session (Opus, medium effort) in this shared folder. Builders follow `docs/NEW_EXERCISE.md`, including its «Building several exercises at once» rules. Rounds are about nine sessions at once.

## For every builder

The rules of `docs/content/D_BATCH1.md` «For every builder» hold, word for word, with these changes:

- **Read:**
  - your row below and your exercise in its source file (with its corrigé and its check script);
  - your rows in the gap map: `docs/content/b1/<unit>.json`, field `exercise` = your index id.
- **The new pieces:** packs C, M and E. Their args are in `docs/content/B1_CAPABILITIES.md`. Their notes are in the shared notes folder `/Users/oussama/Library/Application Support/Claude/side-session-notes/local_4afab80b-d00f-4728-b799-285844bf3e86/`:
  - `C_PACK_RESULT.md` (primitive, diffeq, reciprocal, curve_read, analysis_small, curve_draw);
  - `M_PACK_RESULT.md`;
  - `E_PACK_RESULT.md`.
- **Read before you start (lessons from the pilots):** in that folder, `pr1/NOTE.md`, `pm2/NOTE.md` and `su2/NOTE.md`. They hold what the line judge refused and how to get round it. Examples:
  - `+ k` needs `constant: "k"`;
  - a function name is one plain letter;
  - a constant card takes the bare value.
- **Copy structure from these finished exercises:**
  - the pilots above, by subject;
  - `3s-derivee-ex3`, `3s-probabilites-ex3`, `4s-ln-ex2`.
- **Real bac papers** (app id starting with `bac`) keep their own section and are not shared. Their chapters are all in one section.
- **The SequenceExplorer is not built** (it waits for the owner's choice of mockup). Draw sequence pictures with what exists.
- **`curve_draw` and the « J'écris seul » sheet:** a placement step shows the grid on the board, but the solo sheet still shows the keypad there (`C_PACK_RESULT.md`, «Left»). Say in your plan what the sheet does for such a step.
- **Other builders work beside you:** a failure in a file you did not touch is someone else's work in progress. Run your check again a minute later, and report the failure if it stays. Never run git. Never run the full `npm run check`, and don't use the simulator.
- **The disk is nearly full:** no large temporary files.
- **Done for you:** `npm run check:exercise -- <app id> --stage 3 --fast` passes and the «Tutor notes» are written. Then report «ready to register» with:
  - the check lines;
  - deviations from the plan;
  - «Bientôt» questions;
  - words you were unsure of;
  - anything in the pack C/M/E pieces that did not work as its note says.

  Then stop. The coordinator registers the exercise and sends you stage 4.

## The exercises

| Round | App id | Index id | Prefix | Subject | Chapters (first one for `--chapter`) | Source |
|---|---|---|---|---|---|---|
| 1 | `4s-variables-ex1` | `4s-ps-va-1` | `va1` | probability | `4s-se.variables-aleatoires`, `4s-m.probabilites`, `4s-st.variables-aleatoires` | `docs/exercises/4s/4s-probabilites-statistiques/VARIABLES_ALEATOIRES.md#exercice-3` |
| 1 | `4s-variables-ex2` | `4s-ps-va-2` | `va2` | probability | `4s-se.variables-aleatoires`, `4s-m.probabilites`, `4s-st.variables-aleatoires`, `4s-si.variables-aleatoires` | `docs/exercises/4s/4s-probabilites-statistiques/VARIABLES_ALEATOIRES.md#exercice-4` |
| 1 | `3s-denombrement-ex4` | `3s-discret-den-4` | `dn4` | probability | `3s-se.denombrement`, `3s-m.denombrement`, `3s-st.denombrement`, `3s-si.denombrement` | `docs/exercises/3se/T2_CH08_DENOMBREMENT.md#exercice-4` |
| 1 | `4s-suites-ex2` | `4sab-sui-1` | `su1` | analysis | `4s-se.suites-reelles`, `4s-m.suites-reelles`, `4s-st.suites-reelles`, `4s-si.suites-reelles` | `docs/exercises/4s/4s-analyse-b/SUITES.md#exercice-1` |
| 1 | `3s-limites-suites-ex3` | `3sab-lsu-3` | `ls3` | analysis | `3s-se.limites-de-suites-reelles`, `3s-m.limites-de-suites-reelles`, `3s-st.suites-reelles`, `3s-si.suites-reelles` | `docs/exercises/3se/T1_CH10_LIMITES_DE_SUITES.md#exercice-3` |
| 1 | `3s-asymptotes-ex3` | `3s-aa-asy-3` | `as3` | analysis | `3s-se.limites-et-asymptotes`, `3s-m.limites-et-asymptotes`, `3s-st.notion-de-limite`, `3s-si.limites-continuite` | `docs/exercises/3se/T1_CH04_LIMITES_COMPORTEMENTS_ASYMPTOTIQUES.md#exercice-3` |
| 1 | `3s-generalites-ex3` | `3s-aa-gen-3` | `gn3` | analysis | `3s-se.generalites-sur-les-fonctions`, `3s-m.generalites-sur-les-fonctions`, `3s-st.generalites-sur-les-fonctions`, `3s-si.generalites-sur-les-fonctions` | `docs/exercises/3se/T1_CH01_GENERALITES_FONCTIONS.md#exercice-3` |
| 1 | `4s-derivabilite-ex1` | `4s-aa-der-1` | `dv1` | analysis | `4s-se.derivabilite`, `4s-m.derivabilite`, `4s-st.derivabilite`, `4s-si.derivation-primitives` | `docs/exercises/4s/4s-analyse-a/DERIVABILITE.md#exercice-1` |
| 1 | `4s-ln-ex3` | `4sab-ln-1` | `lg1` | analysis | `4s-se.fonction-logarithme`, `4s-m.fonction-logarithme`, `4s-st.fonction-logarithme`, `4s-si.fonction-logarithme` | `docs/exercises/4s/4s-analyse-b/LOGARITHME.md#exercice-1` |
| 2 | `3s-probabilites-ex4` | `3s-discret-pro-4` | `pb4` | probability | `3s-se.probabilites`, `3s-m.probabilites`, `3s-st.probabilites`, `3s-si.probabilites` | `docs/exercises/3se/T2_CH10_PROBABILITES.md#exercice-4` |
| 2 | `bac2026c-st-ex3` | `4s-ps-bac-st-2026c-3` | `b26st3` | probability | `4s-st.variables-aleatoires` (a real bac paper: section `sciences-techniques`) | `docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md#exercice-b5` |
| 2 | `bac2022c-st-ex3` | `4sab-bac-st-sui` | `b22st3` | analysis | `4s-st.suites-reelles` (a real bac paper: section `sciences-techniques`) | `docs/exercises/4s/4s-analyse-b/BAC_ST.md#exercice-b1` |
| 2 | `3s-nombre-derive-ex3` | `3s-aa-nd-3` | `nd3` | analysis | `3s-se.nombre-derive`, `3s-m.nombre-derive`, `3s-si.derivabilite` | `docs/exercises/3se/T1_CH05_NOMBRE_DERIVE.md#exercice-3` |
| 2 | `3s-etude-ex3` | `3sab-etu-3` | `et3` | analysis | `3s-se.etude-de-fonctions`, `3s-m.etude-de-fonctions`, `3s-st.etude-de-fonctions`, `3s-si.etude-fonctions-polynomes` | `docs/exercises/3se/T1_CH07_ETUDE_DE_FONCTIONS.md#exercice-3` |
| 2 | `3s-derivee-ex4` | `3sab-fd-4` | `fd4` | analysis | `3s-se.fonction-derivee`, `3s-m.fonction-derivee` | `docs/exercises/3se/T1_CH06_FONCTION_DERIVEE.md#exercice-4` |
| 2 | `3s-stsi-etude-ex4` | `3sab-stsi-f-4` | `sf4` | analysis | `3s-st.etude-de-fonctions`, `3s-si.etude-fonctions-rationnelles` | `docs/exercises/3s/3s-analyse-b/ST_SI_FONCTIONS.md#exercice-4` |
| 2 | `4s-limites-ex1` | `4s-aa-lim-1` | `lc1` | analysis | `4s-se.continuite-et-limites`, `4s-m.continuite-et-limites`, `4s-st.continuite-et-limites`, `4s-si.limites-de-fonctions`, `4s-si.continuite` | `docs/exercises/4s/4s-analyse-a/LIMITES_CONTINUITE.md#exercice-1` |
| 2 | `4s-limites-ex2` | `4s-aa-lim-2` | `lc2` | analysis | `4s-se.continuite-et-limites`, `4s-m.continuite-et-limites`, `4s-st.continuite-et-limites`, `4s-si.limites-de-fonctions`, `4s-si.continuite` | `docs/exercises/4s/4s-analyse-a/LIMITES_CONTINUITE.md#exercice-2` |
| 3 | `4s-derivabilite-ex3` | `4s-aa-der-3` | `dv3` | analysis | `4s-se.derivabilite`, `4s-m.derivabilite`, `4s-st.derivabilite` | `docs/exercises/4s/4s-analyse-a/DERIVABILITE.md#exercice-3` |
| 3 | `4s-reciproques-ex2` | `4s-aa-rec-2` | `rc2` | analysis | `4s-se.fonctions-reciproques`, `4s-m.fonctions-reciproques`, `4s-st.fonction-strictement-monotone` | `docs/exercises/4s/4s-analyse-a/RECIPROQUES.md#exercice-2` |
| 3 | `4s-exp-ex3` | `4sab-exp-2` | `xp2` | analysis | `4s-se.fonction-exponentielle`, `4s-m.fonction-exponentielle`, `4s-st.fonction-exponentielle`, `4s-si.fonction-exponentielle` | `docs/exercises/4s/4s-analyse-b/EXPONENTIELLE.md#exercice-2` |
| 3 | `bac2025p-si-ex4` | `4s-aa-bac-si-2025p4` | `b25si4` | analysis | `4s-si.continuite`, `4s-si.limites-de-fonctions` (a real bac paper: section `informatique`; check the section id the curriculum uses) | `docs/exercises/4s/4s-analyse-a/BAC_SI.md#exercice-b-si1` |

Round 2 starts as round 1 sessions report «ready to register»; round 3 when there is room. At most about ten sessions run at once.

## Progress

- 2026-12-08: batch written; round 1 started (9 builders, Opus medium).
- 2026-12-08: round 1: 8 of 9 «ready to register» and registered in their D_BATCH2 chapters (31 chapter links): `4s-variables-ex1` (3), `3s-denombrement-ex4` (4), `4s-suites-ex2` (4), `3s-limites-suites-ex3` (4), `3s-asymptotes-ex3` (4), `3s-generalites-ex3` (4), `4s-derivabilite-ex1` (4), `4s-ln-ex3` (4). Stage 4 sent. `4s-variables-ex2` was blocked: A.2 lines ((19/20)^10) threw «integer out of safe range» in `checkEquivalence`. Fixed in the shared engine: `equals` (`src/engine/rational.ts`) now compares reduced parts with no cross product (test `src/engine/expression/equivalencePower.test.ts`; one old test in `rationalFormat.test.ts` that expected the throw now expects `true`). The owner chose «wait for the fix», so no «Bientôt».
- 2026-12-08 to 12-10: all 9 sessions stopped on the weekly usage limit in the middle of stage 4 (play tests partly written, no TUTOR_NOTES yet). Resumed 2026-12-10 after the reset. Round 2 waits until round 1 is Ready, to spread usage over the week.
- 2026-12-10: round 1 stage 4 done for 8: `4s-variables-ex1` (play 19, notes 9), `3s-denombrement-ex4` (27, 12), `4s-suites-ex2` (18, 6), `3s-limites-suites-ex3` (28, 9), `3s-asymptotes-ex3` (35, 11), `3s-generalites-ex3` (31, 13), `4s-derivabilite-ex1` (30, 13), `4s-ln-ex3` (29, 13). `4s-variables-ex2` «ready to register» (10 questions, A.1 folded into A.2.a, none «Bientôt»), registered in its 4 chapters, stage 4 running. The app-wide rules now fail only on its own read step (va2a2c hint 2 names «près»), which it fixes in stage 4.
- 2026-12-10: round 1 all Ready (stage 4): `4s-variables-ex2` too (play 20, notes 10); app-wide rules 80/80. Round 2 started: `3s-probabilites-ex4` (d2-pb4), `bac2026c-st-ex3` (d2-b26st3), `bac2022c-st-ex3` (d2-b22st3), `3s-nombre-derive-ex3` (d2-nd3), `3s-etude-ex3` (d2-et3). The app runs at most 5 sessions started without a new owner message; `3s-derivee-ex4`, `3s-stsi-etude-ex4`, `4s-limites-ex1`, `4s-limites-ex2` wait for a slot.
- 2026-12-10: round 2, first 5 «ready to register» (all with nothing new for the app, none «Bientôt») and registered: `3s-probabilites-ex4` (4 chapters), `bac2026c-st-ex3` (1, 4 q), `bac2022c-st-ex3` (1, 9 q), `3s-nombre-derive-ex3` (3, 8 q), `3s-etude-ex3` (4). Stage 4 sent to the five. The other 4 of round 2 started: `3s-derivee-ex4` (d2-fd4), `3s-stsi-etude-ex4` (d2-sf4), `4s-limites-ex1` (d2-lc1), `4s-limites-ex2` (d2-lc2). Round 3 (4 exercises) next.
- 2026-12-10: stage 4 done for `3s-etude-ex3` (Ready, play 31, notes 14), `3s-nombre-derive-ex3` (32, 8), `3s-probabilites-ex4` (24, 10), `bac2026c-st-ex3` (16, 4), `bac2022c-st-ex3` (25, 9); the last four were blocked only by et3, now Ready. Owner «Round 3 and pack D»: round 3 started (`4s-derivabilite-ex3` d2-dv3, `4s-reciproques-ex2` d2-rc2, `4s-exp-ex3` d2-xp2, `bac2025p-si-ex4` d2-b25si4), and pack D (integrals, session pack-d) builds beside them. B2 preparation not started (owner chose round 3 + D only).
- 2026-12-11: round 2 and 3 «ready to register» and registered: `4s-limites-ex1` (14 q, 5 chapters), `4s-limites-ex2` (14 q, 5), `3s-derivee-ex4` (17 q, 2), `3s-stsi-etude-ex4` (17 q, 2), `4s-derivabilite-ex3` (11 q, 3), `4s-exp-ex3` (17 q, 4), `bac2025p-si-ex4` (2, section sciences-informatique); none «Bientôt». Stage 4 sent to the seven. `4s-reciproques-ex2` stopped when the computer slept; resumed. Pack D built (session pack-d): 48 map rows flipped to ok (41 + 7 with pack E ids), `gaps.py --write`: 0 errors, ok 1121, buildable 53; new fully buildable: `4s-aa-ed-3`, `4s-aa-bac-se-2022p4`.
- 2026-12-11: stage 4 Ready (check:exercise «Ready», 0 ✗): `4s-limites-ex1` (play 44, notes 14), `4s-limites-ex2` (20, 14), `3s-derivee-ex4` (35, 17), `3s-stsi-etude-ex4` (33, 17), `4s-derivabilite-ex3` (30, 11), `4s-exp-ex3` (32, 17), `bac2025p-si-ex4` (24, 16); also re-checked Ready: `bac2026c-st-ex3`, `bac2022c-st-ex3`, `3s-nombre-derive-ex3`, `3s-probabilites-ex4`. The only shared blocker was pack D's ar-TN `method.integralNode.compose` in derja («الدالة»), now French («la dérivée de la fonction composée», D122). `4s-reciproques-ex2` «ready to register», registered in its 3 chapters, stage 4 running: the last of the 22.
- 2026-12-11: `4s-reciproques-ex2` stage 4 Ready (play 33, notes 12): **all 22 exercises of D2 are Ready.** Full `npm run check`: lint and typecheck clean; 7 of 10711 tests failed, fixed or explained: `curriculum.test.ts` and `chapters.test.ts` (×2) assumed one exercise in the variables chapter, now check their bac paper only; `teacher.test.ts`: the stand-in teacher's example value 3/7 equals pb4a2A's answer, so the guard refused it; the example class now has 11 pupils with glasses (3/11; one derja word changed, `reviewed: false`); `LessonScreen.test.tsx` passes alone (load timeout); `ExamPaperScreen` ×2 are the known 5 s timeouts. Not run: the simulator pass.
