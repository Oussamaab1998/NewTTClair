# 2ème · Généralités sur les fonctions · Un carré dans un carré

**2s-gen-2** · analysis · exercise 2 · 2s-gen-2-0.1.0 · reviewed false

[Paper and correction](2sc/T2_CH03_GENERALITES_FONCTIONS.md#exercice-2--un-carré-dans-un-carré) · [Exact calculations](2sc/check_t2_ch03.py) · [Board checks](../../src/content/help/2s-gen-2.test.ts)

## Stage 0

The shared 2ème programme covers Sciences and Technologies de l’informatique. Omit section and reserve `2s-sc.generalites-sur-les-fonctions` for registration. The five paper items use seven boards. Split 1.b between calculating the corners and explaining the partition. Split 3.a between proving the minimum and interpreting the ratio. These are the only splits. All steps fit existing templates.

Warm up with the hypotenuse, the area of a right triangle, the double product and the sign of a product. Keep S and T on the paper. The keypad uses S for sets, so students work with expressions in 1 and use f for S from 2 onward. Polynomial identities hold for all real inputs. Lengths only make sense on the closed segment. The proof uses the definition of variation.

## Exercice 2 — Un carré dans un carré

ABCD est un carré de côté 6 cm. Pour un réel x de [0, 6], on place :

- M sur [AB] tel que AM = x ;
- N sur [BC] tel que BN = x ;
- P sur [CD] tel que CP = x ;
- Q sur [DA] tel que DQ = x.

On admet que MNPQ est un carré (pour x = 0 et x = 6, c'est le carré ABCD lui-même). On note S(x) l'aire du carré MNPQ et T(x) la somme des aires des quatre triangles AMQ, BNM, CPN et DQP, en cm².

1. a) Exprimer AQ en fonction de x, puis montrer que S(x) = 2x² − 12x + 36.
   b) Montrer que T(x) = 12x − 2x². Vérifier que S(x) + T(x) = 36 et expliquer ce résultat.
2. a) Montrer que pour tous réels a et b :

       S(a) − S(b) = 2(a − b)(a + b − 6)

   b) En déduire le sens de variation de S sur [0, 3] et sur [3, 6]. Résumer les variations de S dans un tableau.
3. a) Montrer que pour tout réel x, S(x) − 18 = 2(x − 3)². En déduire le minimum de S sur [0, 6]. Quelle est alors la position des points M, N, P et Q ? Comparer l'aire de MNPQ à celle de ABCD.

## From paper to boards

| Board | Paper | Template | Steps in order |
|---|---|---|---|
| ge2Q1a | 1.a | fn_rewrite | Choose AM and AQ. Use Pythagoras for interior positions and expand MQ². At either endpoint choose coincidence with ABCD and check the formula directly. |
| ge2Q1b | 1.b (i) | fn_rewrite | Reuse AQ. Choose base times height divided by two, expand four times this area, then justify equality by the same perpendicular lengths. |
| ge2Q1c | 1.b (ii) | fn_rewrite | Choose the sum of the two previous results. Cancel like terms. Choose complete coverage without overlap to explain the constant. |
| ge2Q2a | 2.a | letter_lines | Substitute into the polynomial from 1.a and choose the correct signs for the subtracted image. Factor the difference of squares. Choose the two cases where the product is zero. |
| ge2Q2b | 2.b | fn_variation_def | For a ≤ b the first factor is nonpositive. On the left a + b ≤ 6 gives a nonnegative difference. On the right a + b ≥ 6 gives a nonpositive difference. Choose the complete table with inputs 0, 3, 6 and heights 36 ↘ 18 ↗ 36. |
| ge2Q3a | 3.a (i) | fn_relation | From 1.a subtract 18, factor the perfect square and give its weak inequality. Choose equality at 3 cm, the minimum of 18 cm² and the four midpoints in order. |
| ge2Q3b | 3.a (ii) | num_exact | Use the two areas from 3.a and 1.b. Choose inner over total, reduce the ratio and explain why the four corners together occupy the same area as the inner square. |

Each board has three plan cards, a recipe and two independent exercises. The table uses one compact line for the inputs and the corresponding directed sequence of heights. The app's formula renderer does not accept a LaTeX array. Proof targets marked as given require working. A student who only copies the printed form receives no credit.

## Computed values

Each `values` entry uses `countExpr`. The paper checker agrees on both area formulas, their sum, the difference, the two directions, the endpoint values and equality at the minimum. The graph templates check the algebra and the exact fraction. Warm-up numbers and independent models remain separate.

| Key | Expression | Result |
|---|---|---:|
| `n0` | `6-6` | 0 |
| `n1` | `1` | 1 |
| `n2` | `2` | 2 |
| `n3` | `6/2` | 3 |
| `n4` | `4` | 4 |
| `n5` | `5` | 5 |
| `n6` | `6` | 6 |
| `n7` | `7` | 7 |
| `n8` | `8` | 8 |
| `n9` | `3*3` | 9 |
| `n10` | `10` | 10 |
| `n12` | `2*6` | 12 |
| `n15` | `15` | 15 |
| `n16` | `2*8` | 16 |
| `n18` | `36/2` | 18 |
| `n24` | `24` | 24 |
| `n32` | `64/2` | 32 |
| `n36` | `6*6` | 36 |
| `n41` | `41` | 41 |
| `n45` | `45` | 45 |
| `n50` | `50` | 50 |
| `n64` | `8*8` | 64 |

## Accepted written lines

Each cell lists submissions in order. The practice prompts give their own data. In 2.b the second practice reverses both directions. In 3.b the second practice asks for the fraction left over.

| Board | Paper | Same structure | Twist |
|---|---|---|---|
| ge2Q1a | `x^2+(6-x)^2=x^2+36-12x+x^2=2x^2-12x+36` | `x^2+(8-x)^2=2x^2-16x+64` | `(x+2)^2+(8-x)^2=2x^2-12x+68` |
| ge2Q1b | `4*x*(6-x)/2=2x(6-x)=12x-2x^2` | `4*x*(8-x)/2=16x-2x^2` | `2*x*(10-x)/2=10x-x^2` |
| ge2Q1c | `(2x^2-12x+36)+(12x-2x^2)=36` | `(2x^2-16x+64)+(16x-2x^2)=64` | `x*(10-x)+(x^2-10x+50)=50` |
| ge2Q2a | `2(a^2-b^2)-12(a-b)=2(a-b)(a+b-6)` | `2(a^2-b^2)-16(a-b)=2(a-b)(a+b-8)` | `-(a^2-b^2)+10(a-b)=(a-b)(10-a-b)` |
| ge2Q2b | `f(a)-f(b)>=0`<br>`f(a)-f(b)<=0` | `f(a)-f(b)>=0`<br>`f(a)-f(b)<=0` | `f(a)-f(b)<=0`<br>`f(a)-f(b)>=0` |
| ge2Q3a | `2x^2-12x+36-18=2(x-3)^2`<br>`2(x-3)^2>=0` | `2x^2-16x+64-32=2(x-4)^2`<br>`2(x-4)^2>=0` | `x^2-10x+41-16=(x-5)^2`<br>`(x-5)^2>=0` |
| ge2Q3b | `18/36=1/2` | `24/64=3/8` | `(45-15)/45=2/3` |

## Authoring checks

The three stages cover the exercise, misconceptions, maps, and all 21 help ladders. There are 63 prepared questions and six glossary entries. The exercise tests check every written answer, both practices, the signs and equality case, the table, the offsets in the figure and six named errors. The first three boards carry a schematic drawing. The help drawings use a separate model with side 14. Keep GeometryCanvas in the figure and help views because the mistake pop-up accepts only picture components.

Registration, play tests, simulator checks and teacher review of the Tunisian Arabic are pending.

## Tutor notes

- **ge2Q1a.** On GeometryCanvas follow D to Q and then A. The four equal marks run in the same direction. Show the model triangle with legs 5 and 9. Its hypotenuse is a side of the inner square. At the endpoints use coincidence instead of a triangle argument.
- **ge2Q1b.** On GeometryCanvas complete a rectangle around the highlighted corner. Rotate that corner by a quarter turn. The perpendicular lengths repeat, so count the triangle four times after halving.
- **ge2Q1c.** Use GeometryCanvas to trace the boundary between the center and the four corners. Slide the divider in the rectangle model mentally to see why gaining area on one side costs the same area on the other.
- **ge2Q2a.** On FunctionPlot for g(x) = (x − 7)² + 11 compare the equal heights at 1 and 13. Return to the product to distinguish identical inputs from different inputs giving the same image.
- **ge2Q2b.** Read FunctionPlot from left to right. Compare 3 and 6 on the model, then 8 and 11. Keep the earlier height first in each subtraction. Transfer the sign argument to the paper before selecting the table.
- **ge2Q3a.** On FunctionPlot point to the lowest point of g. Separate its horizontal coordinate from its height. Ask where the square term vanishes, then identify the equal halves on all four sides of the paper square.
- **ge2Q3b.** On GeometryCanvas use a rectangle with widths 5 and 9 and height 7. Divide the colored area by the whole area. The common units cancel. Return to the two paper areas and compare the center with the remainder.
