# Batch 2 — Five exercises for the two-per-chapter target

**Integrated on 2026-12-15.** All five exercises are in the catalogue. All 59 questions have lesson maps, help and hybrid tutor notes. The app displays the complete exercises in all 16 intended placements across 13 chapters.

Stages 1–3 and the registration checks pass. Stage 4 still requires an automated play test for each exercise. Simulator testing and teacher review remain pending.

- [Reservoir plan](../../../exercises/3S-SUITES-RESERVOIR.md) · [Exercise #1 replies](1_3s-suites-reservoir/replies/)
- [Rational function plan](../../../exercises/4S-ETUDE-EX1.md) · [Exercise #2 replies](2_4s-etude-ex1/replies/)
- [Cubic equation, rectangle and circle plan](../../../exercises/4S-CT-CPX-2.md) · [Exercise #3 replies](3_4s-ct-cpx-2/replies/)
- [Complex powers and a rhombus plan](../../../exercises/4S-CT-CPX-3.md) · [Exercise #4 replies](4_4s-ct-cpx-3/replies/)
- [Square and exact trigonometric values plan](../../../exercises/4S-CT-CPX-4.md) · [Exercise #5 replies](5_4s-ct-cpx-4/replies/)

| # | First message | Year and sections | Chapter | Before → after this exercise |
|---|---|---|---|---|
| 1 | [Reservoir and geometric sequence](1_3s-suites-reservoir/0_PROMPT.txt) | 3ème Maths, Sc. exp., Tech, Info | Limites de suites réelles in Maths and Sc. exp., Suites réelles in Tech and Info | 1 → 2 in four sections |
| 2 | [Rational function and asymptotes](2_4s-etude-ex1/0_PROMPT.txt) | Bac Sc. exp., Tech, Info | Étude de fonctions | 1 → 2 in three sections |
| 3 | [Cubic equation, rectangle and circle](3_4s-ct-cpx-2/0_PROMPT.txt) | Bac Sc. exp., Tech, Info | Équations à coefficients complexes in Sc. exp. and Tech, Nombres complexes in Info | 1 → 2 in three sections |
| 4 | [Complex powers and a rhombus](4_4s-ct-cpx-3/0_PROMPT.txt) | Bac Maths, Sc. exp., Tech | Nombres complexes | 0 → 1 in three sections |
| 5 | [Square and exact trigonometric values](5_4s-ct-cpx-4/0_PROMPT.txt) | Bac Maths, Sc. exp., Tech | Nombres complexes | 1 → 2 in the same three sections |

## Original authoring workflow

1. Open a fresh chat for that exercise. Upload the seven files numbered `1_` through `7_` from its folder.
2. Paste the entire text of `0_PROMPT.txt`. The first response should contain only `plan.md`.
3. Return the response with its Batch 2 number. Save successive replies as `replies/01.txt`, `replies/02.txt` and so on in that exercise's folder. Keep the file markers and fences intact.
4. Review the plan, then check the JSON as it arrives. The exercise author handles stages 1–3. Follow [NEW_EXERCISE.md](../../../NEW_EXERCISE.md) for registration, play tests, tutor notes and final review.

## Verified coverage

The [launch target](../../../CONTENT_PLAN.md) counts each curriculum chapter once per programme. One shared exercise contributes to each eligible chapter, up to the target of two.

| Measure | After Batch 1 | After Batch 2 |
|---|---:|---:|
| Catalogue exercises | 133 | 138 |
| Chapters with no exercises | 65 | 62 |
| Chapters with one exercise | 23 | 13 |
| Chapters with at least two | 90/178 (50.56%) | 103/178 (57.87%) |
| Placements still needed | 153 | 137 |

The first three exercises brought ten chapters from one exercise to two. The last two brought three empty chapters to two exercises each. All 16 placements count toward the target under [T8, B4 and B11](../../SHARING.md). Info students use algebraic complex numbers in #3. The exponential forms in #4 and #5 belong to the other three sections.

## What was checked

- #1 is a new problem for the shared 3ème programme. Its [solution](../batch2_sources/RESERVOIR.md) proves the results and its [checker](../batch2_sources/check_reservoir.py) compares the recurrence and closed forms with exact fractions for ranks 0–100.
- #2–#5 use the repository’s existing statements, solutions and maths checks. The [engine checks](../batch2_sources/routes.js) cover 42 paper items across the batch. They build 59 graphs and verify 85 sample student lines. The remaining choice-only graphs cover the sketch and two loci.
- For #2, derive the decomposition by rewriting the numerator. For #3, calculate the two coefficients separately and verify the product in complex z. For #4, guide the construction with exact geometry instead of rounding √3 to a grid point. Solve sin(x) = 0 with x = nπ/6, then select the nonnegative multiples of six. File 2 contains the tested inputs for each item.
- For #5, use a clockwise quarter turn to prove the square, then use its diagonal to obtain the exact trigonometric values. The checks cover both forms of each radical answer and the full perpendicular bisector in question 5.
- The stage checks cover the lessons, maps and bilingual help. The [curriculum tests](../../../../src/content/curriculum.test.ts) check which programmes receive each full exercise. Coverage was verified against the chapter lists before and after registration, counting the shared 2ème programme once.

## Local commands

Run these checks from the repository root.

```sh
node --import tsx tools/exercise/catalogIndex.ts --check
node ./node_modules/jest/bin/jest.js --runInBand --runTestsByPath src/content/curriculum.test.ts src/app/catalogSummary.test.ts
```

The original authoring packages are archived above. To check a saved reply, use the folder name for the relevant exercise.

```sh
docs/content/other-ai-test/check_reply.sh batch2/1_3s-suites-reservoir --fast
```
