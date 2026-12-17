# 3s-si-systemes-ex3 · Nombre de solutions et billets de cinéma

[Batch 1, exercise 5](../content/other-ai-test/batch1/README.md) · [Chapter](3s/3s-discret/INFO_LOGIQUE_NUMERATION_SYSTEMES.md) · [Exact checks](3s/3s-discret/check_info_logique_numeration_systemes.py)

## Stage 0

The exercise belongs to `3s-si.systemes-lineaires` in Sciences de l’informatique. It uses the existing `analysis` subject and `sys_solve` template. The brief covers stages 1–3. Teacher review is pending.

One board per system keeps the three justifications independent. The second board classifies S₂ without giving its solution before the substitution question. The last board asks for the two equations in different units before solving for a and b. Each board has two practice questions.

## Exercice 3 — Nombre de solutions ; un problème de billets

1. Pour chacun des systèmes suivants, dire, en justifiant, s'il a aucune solution, une seule solution ou une infinité de solutions.
   (S₁) { 2x − y = 3 ; −4x + 2y = 1 }
   (S₂) { x + 3y = 5 ; 2x − y = 3 }
   (S₃) { 3x − 6y = 9 ; −x + 2y = −3 }
2. Résoudre (S₂) par substitution.
3. Un cinéma a vendu 45 billets pour une recette de 228 dinars. Un billet adulte coûte 6 dinars et un billet enfant 4 dinars. Combien de billets de chaque sorte a-t-il vendus ?

## Board and exact results

All five boards use `sys_solve`. Question 1 enables the named determinant lines with `cramer`. The second system uses a choice for the result of its determinant because the line editor would otherwise require the final solution set. Question 2 uses the same two equations with substitution.

| Question | Student work | Engine result |
|---|---|---|
| `sy3Q1a` · 1 (S₁) | Choose the diagonal difference. Write D, multiply the first equation by −2 and compare right sides. Enter S = ∅ and identify the lines. | D = 4 − 4 = 0. The common left side would have to equal both −6 and 1. No solution. |
| `sy3Q1b` · 1 (S₂) | Select the signed coefficient rows, evaluate the determinant and select the geometric justification. | D = −1 − 6 = −7. One intersection. |
| `sy3Q1c` · 1 (S₃) | Find the multiplier from the second row to the first. Write D, isolate x and give the whole family. Choose the interpretation. | D = 6 − 6 = 0. Both sides scale by −3. `S={(2y+3;y),y∈ℝ}`. |
| `sy3Q2` · 2 | Reuse uniqueness from 1 (S₂). Choose x = 5 − 3y. Substitute into the other equation, solve and check the ordered pair. | 2(5 − 3y) − y = 3 gives y = 1 and x = 2. `S={(2;1)}`. |
| `sy3Q3` · 3 | Choose the count and revenue equations separately, substitute b = 45 − a, solve one unknown per line and interpret the pair. | 6a + 4(45 − a) = 228 gives 2a = 48. There are 24 adult and 21 child tickets. The checks are 24 + 21 = 45 and 144 + 84 = 228. |

The printed question lets the student choose the letters. The source correction suggests e for children. The [line editor](../../src/method/lineLetters.ts) does not allow e as a system unknown. The exercise and its two ticket variants consistently declare a for adult tickets and b for child tickets. The shared editor is unchanged.

### Values

The exercise resolves each named numeric reference through `countExpr`. Negative signs remain outside the nonnegative values. The system template checks the expected classifications and exact pairs independently of these display values. Warm-up, example and map formulas are rendered directly.

| Key | Expression | Result |
|---|---|---|
| n0 | `2*2-4` | 0 |
| n1 | `1` | 1 |
| n2 | `2` | 2 |
| n3 | `3` | 3 |
| n4 | `4` | 4 |
| n5 | `5` | 5 |
| n6 | `6` | 6 |
| n7 | `1+2*3` | 7 |
| n8 | `8` | 8 |
| n9 | `9` | 9 |
| n10 | `2*5` | 10 |
| n11 | `11` | 11 |
| n12 | `12` | 12 |
| n18 | `18` | 18 |
| n21 | `45-24` | 21 |
| n24 | `(228-4*45)/(6-4)` | 24 |
| n32 | `32` | 32 |
| n45 | `45` | 45 |
| n50 | `50` | 50 |
| n84 | `4*21` | 84 |
| n144 | `6*24` | 144 |
| n166 | `166` | 166 |
| n180 | `4*45` | 180 |
| n228 | `228` | 228 |
| n310 | `310` | 310 |

## Practice and checks

[The focused tests](../../src/content/help/3s-si-systemes-ex3.test.ts) evaluate the main equations and both practice variants of each question. They also check swapped coordinates, incorrect signs, the wrong determinant column, a missed multiplication on the right, a single example offered as a family, and incorrect ticket equations.

| Question | Same structure | Variation |
|---|---|---|
| 1 (S₁) | No solution | All (4y + 6, y) for real y |
| 1 (S₂) | (3, 4) | (−1, 3) |
| 1 (S₃) | All (3y + 4, y) for real y | No solution |
| 2 | (4, 3) | (4, −1), isolating y first |
| 3 | 14 adults and 18 children | 15 adults and 35 children |

Four warm-up questions precede the boards. All sixteen steps have three levels of help and three prepared questions. Examples use different data from the exercise. The app now offers all five questions with hybrid tutor notes in the Sciences de l'informatique track. The [automated play tests](../../src/hybrid/conductor/3s-si-systemes-ex3.play.test.ts) complete all five questions and ten practices, including the separate ticket count and revenue choices. Device checks remain pending.

## Tutor notes

- **sy3Q1a** — Use GridPlacer with two distinct parallel lines. Compare heights on the same vertical. After the determinant vanishes, scale both sides of the first equation so the conflicting constants become visible.
- **sy3Q1b** — Use GridPlacer with the two lines crossing at P. Keep the implicit minus sign in the second row. The nonzero determinant suffices for the classification. Save the ordered pair for question 2.
- **sy3Q1c** — Use GridPlacer with P, Q and R on one line. Both equations describe it. Ask the student to keep y free and write the expression for x first.
- **sy3Q2** — Use GridPlacer with a single intersection and read the horizontal coordinate first. The parentheses must contain the entire replacement for x. Check the pair against both original equations.
- **sy3Q3** — Use PartWholeBar first for the twelve example tickets, then for the forty-nine dinars. Distinguish the money collected from adults from the extra amount above the child rate. Return to the exercise and check the two totals separately.
