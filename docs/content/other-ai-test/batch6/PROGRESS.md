# Batch 6 — 3ème space

Five exercises cover 46 printed questions in 52 boards. Each board includes two independent practice questions. The 203 help ladders contain 609 prepared questions with answers.

| Plan | Reply files | Boards | Practices | Help ladders | Tests |
| --- | ---: | ---: | ---: | ---: | --- |
| [3s-esp-vec-2](../../../exercises/3S-ESP-VEC-2.md) | [12](1_3s-esp-vec-2/replies) | 9 | 18 | 41 | [Play](../../../../src/hybrid/conductor/3s-esp-vec-2.play.test.ts) · [Content](../../../../src/content/help/3s-esp-vec-2.test.ts) |
| [3s-esp-vec-3](../../../exercises/3S-ESP-VEC-3.md) | [17](2_3s-esp-vec-3/replies) | 14 | 28 | 55 | [Play](../../../../src/hybrid/conductor/3s-esp-vec-3.play.test.ts) · [Content](../../../../src/content/help/3s-esp-vec-3.test.ts) |
| [3s-esp-dp-1](../../../exercises/3S-ESP-DP-1.md) | [9](3_3s-esp-dp-1/replies) | 6 | 12 | 22 | [Play](../../../../src/hybrid/conductor/3s-esp-dp-1.play.test.ts) · [Content](../../../../src/content/help/3s-esp-dp-1.test.ts) |
| [3s-esp-dp-3](../../../exercises/3S-ESP-DP-3.md) | [12](4_3s-esp-dp-3/replies) | 9 | 18 | 32 | [Play](../../../../src/hybrid/conductor/3s-esp-dp-3.play.test.ts) · [Content](../../../../src/content/help/3s-esp-dp-3.test.ts) |
| [3s-esp-dp-4](../../../exercises/3S-ESP-DP-4.md) | [17](5_3s-esp-dp-4/replies) | 14 | 28 | 53 | [Play](../../../../src/hybrid/conductor/3s-esp-dp-4.play.test.ts) · [Content](../../../../src/content/help/3s-esp-dp-4.test.ts) |

## Board choices

- The moving tetrahedron uses a free parameter for the identities and six positions for the underlying solid. The drawing illustrates one position. The algebra keeps the parameter free until the question asks for its value.
- In 6.b the board checks the vector expansion for independent a, b and t, then asks the student to select the three equations. In 6.c the compatibility condition gives t = 2/3. A second board verifies the midpoint at that ratio.
- The family of planes separates the regular case from m = −2. The exceptional equation has no solution.
- The cube has side length two in the native coordinates. The board hides K until the projection has been calculated. The third altitude provides a separate check on the orthocentre.

## Checks

The [chapter 5 script](../../../exercises/3se/check_t2_ch05.py) passed 19,043 checks and the [chapter 7 script](../../../exercises/3se/check_t2_ch07.py) passed 25,110. These totals cover the chapter sources.

All five exercises passed Stages 1–3 in the workspace. All ten exercise suites passed, with 174 tests covering completed boards, the three help levels, wrong answers, corrections and both practice variants. Formatting, lint and targeted TypeScript diagnostics passed for the ten test files.

All five folders passed `check_reply.sh`. The 67 replies rebuilt all 20 JSON files and the five plans byte for byte. The temporary catalogue used all 15 chapter placements and 52 tutor notes. The exercise checker passed 205 checks through Stage 4 with no warnings. The test setup uses the catalogue directly whenever an exercise is registered.

The reading test caught a hint that repeated « Selon ». The revised step asks for « déterminer ». Another step now asks for « appartiennent-ils » instead of the article « Les ». The reading check and both exercises’ play and content suites passed all 53 tests on rerun.

## Shared regression results

The initial run passed 745 of 747 tests in the temporary catalogue. After correcting the reading targets and rerunning the affected suites, 746 of 747 tests passed across 22 suites. The six-suite rerun passed 483 of 484 tests. All five Batch 6 exercises passed their individual mistake checks.

One library-wide assertion in [words.test.ts](../../../../src/mistakes/words.test.ts) still fails. The [arithmetic library](../../../../src/content/methodMutations.arith.misconceptions.json) uses the digit `0` in the explanation for `mut.ar_divisors_count` (line 324). Changing « de 0 à e » to « de zéro à e » in memory cleared the wording check for the whole arithmetic file. The unrelated file was left untouched.

## Release status

The plans list the three chapter placements per exercise and the English tutor notes. All five drafts omit the section field because they are shared by the three tracks. Registration was tested in a temporary copy. The shared catalogue remains unchanged by this batch. Teacher review and a simulator pass remain pending.
