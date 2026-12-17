# Batch 4 · 1ère and 2ème

**Integrated and play-tested on 16 December 2026.** All five exercises passed stages 1–4. The catalogue now contains 148 exercises. All seven year and section placements show the complete exercise and advance to the next board when the first is marked done.

The 50 boards have [lesson maps](../../../../src/hybrid/tour/tour.ts), [bilingual help](../../../../src/content/help/help.ts) and [hybrid tutor notes](../../../../src/ai/packs/notes.ts). They cover 174 guided steps, 522 prepared questions and 100 practice questions. The plans and saved replies below record the authoring stage before registration.

## Automated play tests

All 115 play tests passed using the registered catalogue, lesson maps and help, with no AI calls. Each board has a complete run through the recipe and both practices. A second run opens all three help levels on every step, tries both incorrect choices on each of the 100 choice steps and corrects a wrong answer on each of the 74 written or placement steps.

| Exercise | Play tests | Additional cases |
|---|---:|---|
| 1 · Activités dans un repère | [33](../../../../src/hybrid/conductor/1s-repere-1.play.test.ts) | B shares the tick at I. Repeating the calculation of PQ cannot earn credit for QR. |
| 2 · Notion de polynômes | [15](../../../../src/hybrid/conductor/2s-t1-ch03-2.play.test.ts) | Verify the root by substitution before the quotient. Include all roots for the non-strict inequality. |
| 3 · Vecteurs et translations | [17](../../../../src/hybrid/conductor/1s-transl-2.play.test.ts) | Place E exactly one BC beyond C. Use BC as the intermediate vector in the proof. |
| 4 · Notion de polynômes | [25](../../../../src/hybrid/conductor/2s-t1-ch03-1.play.test.ts) | Keep the pole at −3 open and exclude the cancelled root at 3 from the antecedents of zero. |
| 5 · Vecteurs et translations | [25](../../../../src/hybrid/conductor/1s-transl-3.play.test.ts) | Prove membership before the midpoint. Express CG using AC before changing the reference to CO. |

The focused run passed all 323 tests across ten suites, including the 208 authoring tests. The three chapter checkers passed all 24,556 checks. Simulator testing and teacher review remain pending.

## Authoring progress

[Exercise 1 · Activités dans un repère](../../../exercises/1S-REPERE-1.md) has 15 boards, 54 guided steps, 162 prepared questions in Tunisian Arabic and simple French, and 30 practices. All [58 authoring tests](../../../../src/content/help/1s-repere-1.test.ts) passed. The [saved replies](1_1s-repere-1/replies/) reproduce the plan and all four content files exactly.

[Exercise 2 · Notion de polynômes](../../../exercises/2S-T1-CH03-2.md) has six boards, 20 guided steps, 60 bilingual prepared questions and 12 practices. All [34 authoring tests](../../../../src/content/help/2s-t1-ch03-2.test.ts) passed. The [saved replies](2_2s-t1-ch03-2/replies/) reproduce the plan and all four content files exactly.

[Exercise 3 · Vecteurs et translations](../../../exercises/1S-TRANSL-2.md) has seven boards, 22 guided steps, 66 bilingual prepared questions and 14 practices. All [22 authoring tests](../../../../src/content/help/1s-transl-2.test.ts) passed, including checks on the placement target in all three figures. The [saved replies](3_1s-transl-2/replies/) reproduce the plan and all four content files exactly.

[Exercise 4 · Notion de polynômes](../../../exercises/2S-T1-CH03-1.md) has 11 boards, 36 guided steps, 108 bilingual prepared questions and 22 practices. All [51 authoring tests](../../../../src/content/help/2s-t1-ch03-1.test.ts) passed, including checks on the sign tables, interval endpoints and original domain after cancellation. The [saved replies](4_2s-t1-ch03-1/replies/) reproduce the plan and all four content files exactly.

[Exercise 5 · Vecteurs et translations](../../../exercises/1S-TRANSL-3.md) has 11 boards, 42 guided steps, 126 bilingual prepared questions and 22 practices. All [43 authoring tests](../../../../src/content/help/1s-transl-3.test.ts) passed, including checks on the translated circle, the midpoint proof and the shared centre of gravity. The [saved replies](5_1s-transl-3/replies/) reproduce the plan and all four content files exactly.

## Selection and sequence

[Exercise 1](1_1s-repere-1/0_PROMPT.txt) fills the only one-exercise gap in these two years. The other four papers form two pairs. Each pair takes an empty chapter to two exercises. This completes the maximum of three chapters with five new papers in the selected years.

1ère follows the common programme. In 2ème, Sciences and Technologies de l’informatique share the same programme. Each polynomial exercise serves both sections and counts once. Omit the section field for all five.

| # | Authoring package | Year and chapter | Level | App ID · prefix | Paper items | Boards | Written steps |
|---|---|---|---|---|---:|---:|---:|
| 1 | [Abscissas, vectors and a rhombus](1_1s-repere-1/0_PROMPT.txt) | 1ère · Activités dans un repère | Devoir | `1s-repere-1` · `rp1` | 13 | 15 | 24 |
| 2 | [A cubic with an obvious root](2_2s-t1-ch03-2/0_PROMPT.txt) | 2ème · Notion de polynômes | Basic | `2s-t1-ch03-2` · `p32` | 5 | 6 | 8 |
| 3 | [One translation and two parallelograms](3_1s-transl-2/0_PROMPT.txt) | 1ère · Vecteurs et translations | Basic | `1s-transl-2` · `tl2` | 7 | 7 | 8 |
| 4 | [A parameter and a rational function](4_2s-t1-ch03-1/0_PROMPT.txt) | 2ème · Notion de polynômes | Devoir | `2s-t1-ch03-1` · `p31` | 10 | 11 | 14 |
| 5 | [Two translations, circles and centroids](5_1s-transl-3/0_PROMPT.txt) | 1ère · Vecteurs et translations | Hard | `1s-transl-3` · `tl3` | 11 | 11 | 20 |
| | **Total** | | | | **46** | **50** | **74** |

## Progress toward two exercises per chapter

The counts compare the [curriculum map](../../../../src/content/curriculumMap.json) and [live catalogue](../../../../src/app/catalogIndex.generated.json) immediately before and after registration. Each chapter contributes up to two distinct usable exercises, respecting any restricted question list.

| Measure | Before Batch 4 | After Batch 4 |
|---|---:|---:|
| 1ère chapters at target | 9/16 | 11/16 |
| 2ème chapters at target | 6/19 | 7/19 |
| Both years at target | 15/35 (42.86%) | 18/35 (51.43%) |
| Missing placements in both years | 39 | 34 |
| All years at target | 108/178 (60.67%) | 111/178 (62.36%) |
| All years with exactly one exercise | 8 | 7 |
| All years with no exercises | 62 | 60 |
| Missing placements across all years | 132 | 127 |
| Catalogue exercises | 143 | 148 |

All 17 remaining chapters in these two years are empty. Each needs a pair.

## Teaching points

1. [Coordinates](1_1s-repere-1/2_SOURCE.md) starts on a graduated line. B coincides with I. Keep directed displacements separate from lengths. In the plane compare component ratios, find the fourth vertex and rule out a square using the diagonals. Avoid determinants and line equations.
2. [First cubic](2_2s-t1-ch03-2/2_SOURCE.md) connects a zero value to a factor. Require the quotient coefficients, recover all three factors and include all three zeros for the non-strict inequality.
3. [First translation](3_1s-transl-2/2_SOURCE.md) guides construction of D on paper. The engine checks the parallelogram and the placement of E beyond C on the full line. Distinguish the order in which images are requested from the order of the triangle vertices.
4. [Second cubic](4_2s-t1-ch03-1/2_SOURCE.md) introduces a parameter, a strict inequality and cancellation. Keep both original exclusions. The table checks the reduced expression. Require a separate domain choice and intersection with the original domain, including the missing point at 3.
5. [Two translations](5_1s-transl-3/2_SOURCE.md) guides both constructions on paper and checks the defining vector equalities. Require the translated circle’s centre and radius. Locate G on the correct half of the median before applying the centroid criterion. Both translation papers stay within chapter 4, before vector sums or coordinates.

## Checks and workflow

Before registration, the [builder](../batch4_sources/batch.py) verified the three chapter gaps, the five source index entries, paper order, model references, IDs and prefixes. The three chapter checkers passed 24,556 checks across the source chapters. The [engine checks](../batch4_sources/routes.js) built 50 graphs, credited 74 correct submissions on their intended steps and rejected 74 wrong submissions. The focused regression run passed 241 tests in 17 suites.

Each exercise folder contains the original prompt, seven numbered references and the saved replies. The last block of `2_SOURCE.md` contains the graph, plan order, accepted submissions and checked errors for each board. The package generator protects IDs already in use. Keep the saved replies when checking an integrated exercise.

To repeat the engine checks and verify an exercise package in a scratch copy, run these commands from the project root.

```sh
node --import tsx docs/content/other-ai-test/batch4_sources/routes.js > /dev/null
docs/content/other-ai-test/check_reply.sh batch4/1_1s-repere-1 --fast
```
