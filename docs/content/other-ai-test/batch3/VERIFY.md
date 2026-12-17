# Batches 3 and 4 — verification (2026-12-16/17)

Batch 3: 2s-gen-2, 2s-t1-ch05-3, 2s-gan-4, 1s-somvec-2, 1s-ang-1. Batch 4 (see ../batch4): 1s-repere-1, 2s-t1-ch03-2, 1s-transl-2, 2s-t1-ch03-1, 1s-transl-3. `reviewed: false` on all ten.

## Verdict

**All ten are ready for the app, waiting only for the simulator pass and the teacher reading.** No wrong answer found.

## Checks

| Check | Result |
|---|---|
| `npm run check:exercise -- <id>` | «Ready» for all 10 |
| Chapters against the plan slots | exact for the 9 in the index. 2s-gan-4 is an own exercise (CERCLE.md) on 2s-sc géométrie analytique |
| Source check scripts | `check_cercle.py` (8 parts exact), `check_t2_ch03` 18,277, `check_ch01` 2,608, `check_ch04` 20,087, `check_ch05` 14,700, `check_ch06` 2,052, `check_t1_ch03` 2,417, `check_t1_ch05` 9,461: all pass |
| Answers against the corrigé | all ten MATCH (read one by one; figures rebuilt numerically for the angles and the translations). No paper question without a board, no statement number changed |
| French twins | every derja sentence has one (589 to 1,483 per exercise) |
| Play tests | already written by the other AI (they passed). **Added 2026-12-16:** the named-mistake check (`{ namedSlips: true }`) in all ten: every wrong card with a mistake gets its own feedback, every known wrong line is named on its step. 205 tests, all pass. Before, 7 of the 10 never checked a named mistake |
| lint, tsc, full suite | lint 0 errors; tsc clean; 149 + 490 suites pass |

## Small notes (not errors)

- 2s-gen-2 ge2Q3b: the minimum 18 is typed (`18/36`) instead of computed as S(3).
- 1s-repere-1: S(0;2), H(3/2;1/2), T(9;8) are typed coordinates, not built from the figure, so their reads check nothing; rp1Q6a starts from `x+1=10`.
- 2s-t1-ch03-1 p31Q4b writes P(3) = 0 as a literal; after question 1, the second intro still shows P with the letter «a» (the source writes the cubic out).

## Not done

Simulator pass; teacher reading.
