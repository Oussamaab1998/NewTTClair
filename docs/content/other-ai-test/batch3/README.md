# Batch 3 — Five exercises for 2ème and 1ère

**Integrated and play-tested on 2026-12-15.** All five exercises pass stages 1–4. The chapter lists show the complete exercises in all eight intended placements across five programme chapters. Every board has a lesson map, bilingual help and hybrid tutor notes.

The linked plans and saved replies record the authoring stage before registration. Each set of replies reproduces its plan and four content files.

- [Exercise 1 · Généralités sur les fonctions](../../../exercises/2S-GEN-2.md) has seven boards, bilingual help for 21 steps and 14 practice questions. [Saved replies](1_2s-gen-2/replies/) · [23 tests](../../../../src/content/help/2s-gen-2.test.ts) · [16 play tests](../../../../src/hybrid/conductor/2s-gen-2.play.test.ts)
- [Exercise 2 · Calcul vectoriel](../../../exercises/2S-T1-CH05-3.md) has eight boards, bilingual help for 30 steps and 16 practice questions. [Saved replies](2_2s-t1-ch05-3/replies/) · [30 tests](../../../../src/content/help/2s-t1-ch05-3.test.ts) · [18 play tests](../../../../src/hybrid/conductor/2s-t1-ch05-3.play.test.ts)
- [Exercise 3 · Géométrie analytique](../../../exercises/2S-GAN-4.md) has eight boards, bilingual help for 32 steps and 16 practice questions. [Saved replies](3_2s-gan-4/replies/) · [32 tests](../../../../src/content/help/2s-gan-4.test.ts) · [18 play tests](../../../../src/hybrid/conductor/2s-gan-4.play.test.ts)
- [Exercise 4 · Somme de vecteurs](../../../exercises/1S-SOMVEC-2.md) has six boards, bilingual help for 24 steps and 12 practice questions. [Saved replies](4_1s-somvec-2/replies/) · [31 tests](../../../../src/content/help/1s-somvec-2.test.ts) · [14 play tests](../../../../src/hybrid/conductor/1s-somvec-2.play.test.ts)
- [Exercise 5 · Angles](../../../exercises/1S-ANG-1.md) has eleven boards, bilingual help for 42 steps and 22 practice questions. [Saved replies](5_1s-ang-1/replies/) · [39 tests](../../../../src/content/help/1s-ang-1.test.ts) · [24 play tests](../../../../src/hybrid/conductor/1s-ang-1.play.test.ts)

All 90 automated play tests and 155 authoring tests pass. The play tests use the registered catalogue, lesson maps and bilingual help without AI calls. They complete 40 boards, 149 guided steps and 80 practice questions. A second pass checks all three levels of help, incorrect choices, wrong written answers and corrections.

The five exercises also have individual checks for equality at the minimum, substitution before submitting a pair, the two forms of a circle equation, the calculation before the doubled vector, and the names of two equal angles. Simulator testing and teacher review remain pending.

## Selection

Every selected chapter already has one exercise. Adding a second to five different chapters gives the largest possible increase in the number of chapters at the target for five exercises in these years. Sciences and Technologies de l’informatique share the 2ème programme. Each 2ème exercise appears in both sections and counts once toward the target. All five exercise files should omit the section field.

| # | Start here | Year and chapter | App ID and question prefix | Paper items | Boards | Accepted lines |
|---|---|---|---|---:|---:|---:|
| 1 | [A square inside a square](1_2s-gen-2/0_PROMPT.txt) | 2ème · Généralités sur les fonctions | `2s-gen-2` · `ge2` | 5 | 7 | 9 |
| 2 | [A basis and two vectors with a parameter](2_2s-t1-ch05-3/0_PROMPT.txt) | 2ème · Calcul vectoriel | `2s-t1-ch05-3` · `c53` | 8 | 8 | 15 |
| 3 | [Diameter, perpendicular bisector and tangent](3_2s-gan-4/0_PROMPT.txt) | 2ème · Géométrie analytique | `2s-gan-4` · `gan4` | 8 | 8 | 16 |
| 4 | [Chasles and two parallelograms](4_1s-somvec-2/0_PROMPT.txt) | 1ère · Somme de deux vecteurs et vecteurs colinéaires | `1s-somvec-2` · `sv2` | 5 | 6 | 12 |
| 5 | [An angle bisector, parallel lines and a rhombus](5_1s-ang-1/0_PROMPT.txt) | 1ère · Angles | `1s-ang-1` · `an1` | 10 | 11 | 20 |
| | **Total** | | | **36** | **40** | **72** |

### What each adds

1. [Area and variation](1_2s-gen-2/2_SOURCE.md) complements the rational function in this chapter. Compare two areas on a closed interval, prove the minimum without derivatives and interpret it geometrically. Keep the two endpoints.
2. [Coordinates and a parameter](2_2s-t1-ch05-3/2_SOURCE.md) complements the existing geometric proof with basis coordinates, a system and two conditions on m. Use the determinant for collinearity and the coordinate criterion for orthogonality.
3. [The circle problem](3_2s-gan-4/2_SOURCE.md) is an [original exercise](../batch3_sources/CERCLE.md) with an [exact checker](../batch3_sources/check_cercle.py). It builds on the chapter’s existing straight-line exercise. Students find the circle in two forms, identify a perpendicular bisector and distinguish a point on a tangent from a point on the circle.
4. [Vector sums](4_1s-somvec-2/2_SOURCE.md) gives an accessible route into a chapter that already has a longer centroid problem. The engine checks intermediate equalities, vector directions, vertex order and the passage to lengths.
5. [Angles](5_1s-ang-1/2_SOURCE.md) covers construction, alternate interior and corresponding angles, and the converse used to prove parallelism. The construction is guided on paper. The engine checks the calculations and geometric claims. The diagram builds F from the given angle so it does not assume the parallelism students must prove.

## Progress toward two exercises per chapter

These figures count distinct registered exercises with usable catalogue summaries in each programme chapter. The counts compare the [curriculum map](../../../../src/content/curriculumMap.json) and [catalogue](../../../../src/app/catalogIndex.generated.json) immediately before and after registration.

| Measure | Before Batch 3 | After Batch 3 |
|---|---:|---:|
| 2ème chapters at target | 3/19 | 6/19 |
| 1ère chapters at target | 7/16 | 9/16 |
| Both years at target | 10/35 (28.57%) | 15/35 (42.86%) |
| All years at target | 103/178 (57.87%) | 108/178 (60.67%) |
| All years with one exercise | 13 | 8 |
| All years with no exercises | 62 | 62 |
| Placements still needed | 137 | 132 |
| Catalogue exercises | 138 | 143 |

The only chapter in these years with exactly one exercise is now 1ère, Activités dans un repère. The 19 empty chapters across the two years still need two exercises each.

## Authoring and checks

1. Start with the numbered folder for one exercise. In a fresh authoring chat, attach files 1 through 7 and paste `0_PROMPT.txt`. The same workflow applies when building directly in this repository.
2. Review the plan first. The final block of `2_SOURCE.md` gives the current engine inputs in paper order. Repeated question numbers split a long item across boards. Each row includes the plan keys, sample answers and a rejected first answer. Use the examples to guide tests and the focus note to design meaningful choices.
3. Keep all three levels of help, separate examples, French and Tunisian Arabic, and two new practices per board. The final plan should include both sets of practice answers and English tutor notes naming the picture and its registered component.
4. Save successive replies as `replies/01.txt`, `replies/02.txt` and so on inside that folder. After the head and first question, check the partial build with the command below. Run stages 1–3 before registration. Follow [NEW_EXERCISE.md](../../../NEW_EXERCISE.md) for the later checks.

The [batch builder](../batch3_sources/batch.py) checks the existing chapter links and model IDs, compares the four bank exercises with the paper item lists and runs all five maths checkers. The [route tests](../batch3_sources/routes.js) build 40 graphs, validate the supplied geometry reasons, credit 72 written submissions on the intended steps and reject 40 deliberately wrong answers. The tests linked above check the finished boards and their practices.

Run from the repository root. The original preparation command checks for occupied IDs and prefixes, so it will stop once an exercise has been authored. Use the second command to check exercise 1 from its replies.

```sh
python3 -I docs/content/other-ai-test/make_batch.py --batch 3
docs/content/other-ai-test/check_reply.sh batch3/1_2s-gen-2 --fast
```
