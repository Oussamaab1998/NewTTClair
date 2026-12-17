# Batch 5 progress — 17 December 2026

All five exercises have complete drafts. The four new exercises add 41 boards, 82 practice questions, 139 help ladders and 417 prepared questions. Across the batch there are 51 boards, 102 practice questions, 173 help ladders and 519 prepared questions.

| Plan | Replies | Boards | Practices | Help ladders | Prepared questions | Tests |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| [4s-ea-espace-2](../../../exercises/4S-EA-ESPACE-2.md) | [13](1_4s-ea-espace-2/replies) | 10 | 20 | 34 | 102 | [Play](../../../../src/hybrid/conductor/4s-ea-espace-2.play.test.ts) · [Content](../../../../src/content/help/4s-ea-espace-2.test.ts) |
| [4s-ea-espace-1](../../../exercises/4S-EA-ESPACE-1.md) | [11](2_4s-ea-espace-1/replies) | 8 | 16 | 30 | 90 | [Play](../../../../src/hybrid/conductor/4s-ea-espace-1.play.test.ts) · [Content](../../../../src/content/help/4s-ea-espace-1.test.ts) |
| [bac2022p-st-ex1](../../../exercises/BAC2022P-ST-EX1.md) | [14](3_bac2022p-st-ex1/replies) | 11 | 22 | 38 | 114 | [Play](../../../../src/hybrid/conductor/bac2022p-st-ex1.play.test.ts) · [Content](../../../../src/content/help/bac2022p-st-ex1.test.ts) |
| [bac2026p-st-ex2](../../../exercises/BAC2026P-ST-EX2.md) | [14](4_bac2026p-st-ex2/replies) | 11 | 22 | 36 | 108 | [Play](../../../../src/hybrid/conductor/bac2026p-st-ex2.play.test.ts) · [Content](../../../../src/content/help/bac2026p-st-ex2.test.ts) |
| [3s-esp-pv-3](../../../exercises/3S-ESP-PV-3.md) | [14](5_3s-esp-pv-3/replies) | 11 | 22 | 35 | 105 | [Play](../../../../src/hybrid/conductor/3s-esp-pv-3.play.test.ts) · [Content](../../../../src/content/help/3s-esp-pv-3.test.ts) |

## Verification

- The three chapter scripts passed 47, 622 and 4,145 reference checks. These counts cover the full chapter sources.
- Stages 1–3 passed for all five drafts. The four new reply folders also passed `check_reply.sh`. Each set of numbered replies assembles to the same four JSON files and plan, byte for byte.
- The play suites exercise the real conductor, all three levels of help, wrong answers, corrections, the recipe and both practice paths. The content suites check the geometry, figures, wording links and accepted conclusions.
- The four new exercises passed all 139 tests in their eight suites. The suites also passed ESLint, Prettier and targeted TypeScript checks.

- Running the ten Batch 5 suites together passed all 178 tests, including a run with open-handle detection.
- A scratch registration of the four new exercises used all nine chapter placements and loaded the tutor notes from the plans. Each exercise passed all 41 checks through Stage 4. The registered play tests used the catalogue directly.

## Shared regression results

The scratch catalogue run passed 3,089 of 3,090 tests in 25 suites. The sole failure concerned an older copy of `4s-ps-stat-1`. After refreshing that file from the workspace, the reading check passed on rerun. The scratch catalogue predates the arithmetic library changes.

The workspace run of `src/mistakes/words.test.ts` reported four arithmetic explanations containing disallowed numerals in `src/content/methodMutations.arith.misconceptions.json`. The affected IDs are `mut.ar_rest_too_big`, `mut.ar_rest_negative`, `mut.ar_exponent_mod_n` and `mut.ar_divisors_count`. These entries are outside Batch 5.

## Release status

The shared catalogue, curriculum and tutor registries have no Batch 5 edits from this work. Each plan lists its chapter placements and English tutor notes. Keep `reviewed: false` until a teacher reads the content. A simulator pass remains outstanding.

## Notation on the board

- In the 2022 paper, type `n` for the printed vector N.
- In the 2026 paper, `W` represents Ω on the board. The difference of the sphere equations must be paired with a sphere equation.
- In the 3ème exercise, type `M0` for M₀. The final substitution is constant and equal to 4 for every parameter.
- The viewer shows points and segments. Equations and the written solution describe planes, spheres and section circles.
