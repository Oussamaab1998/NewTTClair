# Batch 1: verification (2026-12-16)

The coordinator ran these checks on the five exercises already registered in the app: 2s-t1-ch01-2, 2s-t1-ch02-2, 3s-complexes-ex2, 3s-complexes-ex3 and 3s-si-systemes-ex3.

## Passed

| Check | Result |
|---|---|
| `npm run check:exercise -- <id>` (stages 1 to 4, app-wide rules included) | «Ready» for all 5 |
| Chapters against the plan index slots | exact match (1, 1, 3, 3 and 1 chapters) |
| Questions «Bientôt» | none (55 questions) |
| `reviewed: false` | yes, all 5 |
| Plan docs `docs/exercises/<ID>.md` | present for all 5 |
| Source check scripts (`check_t1_ch01`, `check_t1_ch02`, `check_t2_ch04`, `check_info_logique_numeration_systemes`) | 4,763 + 9,770 + 5,425 + 83 checks pass |
| Statement numbers against the bank source | same data in all 5 |
| Answers against the corrigé | all equal. Examples: A = √3, B = √3 + 1, B − A = 1; maximum area 450, x = 8 or 22, bounds 8.29 and 21.71, d_min = 12√5; z_D = 2 + 4i, Ω = (3 + 5i)/2, y = 3x − 2, z_K = 2i; arg(ab) = −π/12, arg(a/b) = 5π/12, a² = 2 + 2√3 i; S = {(2, 1)}, 24 and 21 tickets |
| Answers computed by the engine (hard rule 1) | yes. In 2s-t1-ch02-2, 38 of 75 values are statement numbers typed through `expr:x`; every answer is a computed expression |
| Shared files touched | registration only (imports, catalogue entries, chapter links, a curriculum test per chapter). No engine or component code |
| lint, tsc | 0 errors, clean |
| Play tests (all 144 in the app) | 3,525 pass |
| French twins | every derja sentence has one (1,217 sentences) |

## Gaps (not blockers)

1. **The play tests never check that a mistake is named.** None of the 102 own mistakes appears in the play tests. Our builders' play tests call `namedAtOnce` for each slip. The generic tests check only that a wrong line or card leaves the step open.
2. **10 own mistakes are wired to nothing:** `c22_middle`, `mut.en2_rad`, `cp2_half`, `cp3_arg_quotient`, `cp3_square_argument`, `cp3_denom`, `sy3_compare`, `sy3_free`, `sy3_sub`, `sy3_price`. A student can never get them.
3. **Twins that drift from the derja** (teacher):
   - 3s-si-systemes-ex3, route of 1.a: «نوحّدو الجهة اليسار» against «Comparer les deux lignes». It also names a physical side.
   - 2s-t1-ch02-2, B3b feedback k_bad2: «قارن بالحدود المضبوطة قبل ما تختار عرض» against «Les arrondis peuvent sortir de l'intervalle exact…».
   - 3s-complexes-ex3, B1a/B1b right card: «الطول» is used for the module.
4. **Not done:** the simulator pass, and the teacher reading.

## Fixes made on 2026-12-16 (gaps 1 and 2)

1. **Named mistakes are now tested.** `board.testHelper.ts` got two pieces:
   - `checkBoards(…, { namedSlips: true })`: on the help-and-mistakes trip, every wrong card with a mistake id must be refused with its own feedback, and every known wrong line of the question must be named («slip_…», counted under `mut.<id>`). On for 2s-t1-ch01-2, 3s-complexes-ex2 and 3s-si-systemes-ex3.
   - `namedSlipsOn(raw, q, rightLines)`: the same walk for tests that do not use `checkBoards`. Added as one test per question in 2s-t1-ch02-2 and 3s-complexes-ex3.
   - Covered: 208 wrong cards and 28 known wrong lines, 96 distinct mistakes. All pass.
2. **The 10 «unwired» mistakes, looked at again:**
   - `en2_rad` is wired (a known wrong line, `mut.en2_rad`); the first count missed the `mut.` prefix.
   - `c22_middle`, `cp2_half`, `cp3_arg_quotient`, `cp3_square_argument`, `cp3_denom` are named by help questions («Des questions ?»), so they are used. Kept.
   - `sy3_compare`, `sy3_free`, `sy3_sub`, `sy3_price` were used nowhere (exercise, help, AI). **Removed** from `3s-si-systemes-ex3.misconceptions.json` (16 → 12).
3. Later the same day, the check was widened. A known wrong line now has to be named on **some** written step of its question, not on the first one only (a line often belongs to step 2). The same check now runs in all 20 other-AI exercises.
4. Re-checked: `check:exercise` «Ready» for all 5; the 15 play test files that use the helper pass (389 tests); tsc and eslint clean.

## Seen outside batch 1

`src/app/exerciseCoverage.test.ts` fails for the five batch 2 exercises (3s-suites-reservoir, 4s-etude-ex1, 4s-ct-cpx-2/3/4). They are registered, but their play tests do not exist.
