# Bac · Étude de fonctions · Fonction rationnelle et asymptotes

## Stage 0

`4s-etude-ex1` · `analysis` · exercise 1 · `4s-etude-ex1-0.1.0` · `reviewed: false`

[Original exercise and correction](4s/4s-analyse-a/ETUDE_FONCTIONS.md) · [Independent checks](4s/4s-analyse-a/check_etude_fonctions.py) · [Engine and figure tests](../../src/content/help/4s-etude-ex1.test.ts)

The [B4 sharing rule](../content/SHARING.md) covers Bac Sciences expérimentales, Sciences techniques and Sciences de l’informatique. Leave the section field out for `4s-se.etude-de-fonctions`, `4s-st.etude-de-fonctions` and `4s-si.etude-de-fonctions`. The paper needs only algebra, limits and differentiation.

The seven printed questions use 16 boards of three to five steps. Four boards isolate the limits. Two identities let the engine verify the numerator and quotient before the student identifies the three coefficients. Each end of the oblique asymptote and each side of the comparison get their own board. This leaves the last board free to grade all five horizontal line counts in order. Every printed question is covered with existing templates.

The warm-up reviews a difference of squares, the sign of a quotient, the derivative of a square plus a constant and the limit of a fixed numerator divided by x.

## Exercice 1 — Une fonction rationnelle : asymptotes, centre de symétrie, tracé (niveau : basic)

Soit f la fonction définie sur ℝ \ {−1} par f(x) = (x² + 3)/(x + 1), et 𝒞_f sa courbe dans un repère orthonormé.

1) Calculer les limites de f en −∞, en +∞, à gauche et à droite en −1. Interpréter graphiquement les limites en −1.
2) a) Déterminer les réels a, b et c tels que pour tout x ≠ −1, f(x) = ax + b + c/(x + 1).
   b) En déduire que la droite Δ : y = x − 1 est une asymptote à 𝒞_f en −∞ et en +∞.
   c) Étudier la position relative de 𝒞_f et Δ.
3) a) Montrer que pour tout x ≠ −1, f′(x) = (x² + 2x − 3)/(x + 1)².
   b) Dresser le tableau de variation de f.
4) Montrer que le point I(−1 ; −2) est un centre de symétrie de 𝒞_f.
5) Donner une équation de la tangente T à 𝒞_f au point d'abscisse 0.
6) Tracer Δ, T et 𝒞_f.
7) Discuter graphiquement, suivant les valeurs du réel m, le nombre de solutions de l'équation f(x) = m.

## Guided work

| Board | Paper | Template | Steps and result |
|---|---|---|---|
| `eu1Q1a` | 1 (i) | `fn_limit_lines` | Choose the dominant quotient x²/x. Factor x outside the remaining quotient, then give −∞. |
| `eu1Q1b` | 1 (ii) | `fn_limit_lines` | Choose the dominant quotient x²/x. Rewrite at +∞, then give +∞. |
| `eu1Q1c` | 1 (iii) | `fn_limit_lines` | Pick the negative side of zero for the denominator. Give −∞ and choose the downward branch. |
| `eu1Q1d` | 1 (iv) | `fn_limit_lines` | Pick the positive side of zero. Give +∞ and identify the vertical asymptote x = −1. |
| `eu1Q2a1` | 2.a (i) | `fn_rewrite` | Choose conjugate factors, write x² + 3 = (x − 1)(x + 1) + 4 and identify the remainder. |
| `eu1Q2a2` | 2.a (ii) | `fn_rewrite` | Exclude −1, write f(x) = x − 1 + 4/(x + 1) and select (1, −1, 4). |
| `eu1Q2b1` | 2.b (i) | `fn_limit_lines` | Choose the gap 4/(x + 1). Give its limit 0 at −∞ and identify the oblique asymptote. |
| `eu1Q2b2` | 2.b (ii) | `fn_limit_lines` | Repeat at +∞. Both ends now justify the same oblique asymptote. |
| `eu1Q2c1` | 2.c (i) | `fn_relation` | Reduce the gap, show it is negative to the left of −1 and choose the curve below Δ. |
| `eu1Q2c2` | 2.c (ii) | `fn_relation` | Reduce the gap, show it is positive to the right of −1 and choose the curve above Δ. |
| `eu1Q3a` | 3.a | `fn_derivative` | Choose the quotient rule. Write 2x and expand both products to prove the given derivative. |
| `eu1Q3b` | 3.b | `fn_variation` | Pick the signs +, −, break, −, +. Write f(−3) = −6 and f(1) = 2. Place the two limits at −1 and choose the arrows. |
| `eu1Q4` | 4 | `fn_rewrite` | Check that reflection preserves the domain. Write the sum of reflected heights as −4 and compare with twice the centre ordinate. |
| `eu1Q5` | 5 | `fn_tangent` | Give slope −3 and contact height 3. Reduce the tangent to y = −3x + 3. |
| `eu1Q6` | 6 | `fn_sketch` | Choose I, the three reference lines and the separated branches with horizontal tangents. Draw on paper and compare with the completed figure. |
| `eu1Q7` | 7 | `curve_read` | Enter 2, 1, 0, 1, 2 for m below −6, at −6, between −6 and 2, at 2 and above 2. |

### Variation table

The denominator of f′ is positive throughout the domain. The numerator factors as (x + 3)(x − 1). Keep the pole as a break even though the sign stays negative across it.

| x | −∞ | | −3 | | −1 | | 1 | | +∞ |
|---|---|---|---|---|---|---|---|---|---|
| f′ | | + | 0 | − | ‖ | − | 0 | + | |
| f | −∞ | ↗ | −6 | ↘ | −∞ ‖ +∞ | ↘ | 2 | ↗ | +∞ |

## Engine values

The `fnAt` calls use the expressions below with the `expr:` prefix. The engine checks the remaining identities, signs, limits, tangent and solution counts when it builds the graphs. The [reference script](4s/4s-analyse-a/check_etude_fonctions.py) agrees with the correction.

| Key | Call | Result |
|---|---|---:|
| `maxLeft` | `fnAt(expr:(x^2+3)/(x+1), -3)` | -6 |
| `minRight` | `fnAt(expr:(x^2+3)/(x+1), 1)` | 2 |
| `contact` | `fnAt(expr:(x^2+3)/(x+1), 0)` | 3 |
| `slope` | `fnAt(expr:(x^2+2x-3)/(x+1)^2, 0)` | -3 |
| `residue` | `fnAt(expr:x^2+3, -1)` | 4 |
| `n2` | `countExpr(1+1)` | 2 |
| `n12` | `countExpr(12)` | 12 |
| `n16` | `countExpr(16)` | 16 |
| `n3` | `countExpr(3)` | 3 |
| `n25` | `countExpr(25)` | 25 |
| `n4` | `countExpr(3+1)` | 4 |
| `n6` | `countExpr(6)` | 6 |
| `n8` | `countExpr(8)` | 8 |
| `n0` | `countExpr(0)` | 0 |
| `n1` | `countExpr(1)` | 1 |

## Written practice solutions

A uses (x² + 12)/(x + 2), with pole −2 and extrema (−6, −12) and (2, 4). B uses (x² + 16)/(x − 3), with pole 3 and extrema (−2, −4) and (8, 16). Each limit of the gap is asked directly on the remaining fraction. For board 6 students calculate the tangent needed for a new paper sketch at a different abscissa. The engine checks the slope, contact and equation. The freehand drawing itself stays on paper.

These are the complete typed submissions in the order used by the practice reviewer.

| Board | A | B |
|---|---|---|
| `eu1Q1a` | `lim(x→-∞)f(x)=lim(x→-∞)x*(1+12/x^2)/(1+2/x)`<br>`lim(x→-∞)x*(1+12/x^2)/(1+2/x)=-∞` | `lim(x→-∞)f(x)=lim(x→-∞)x*(1+16/x^2)/(1-3/x)`<br>`lim(x→-∞)x*(1+16/x^2)/(1-3/x)=-∞` |
| `eu1Q1b` | `lim(x→+∞)f(x)=lim(x→+∞)x*(1+12/x^2)/(1+2/x)`<br>`lim(x→+∞)x*(1+12/x^2)/(1+2/x)=+∞` | `lim(x→+∞)f(x)=lim(x→+∞)x*(1+16/x^2)/(1-3/x)`<br>`lim(x→+∞)x*(1+16/x^2)/(1-3/x)=+∞` |
| `eu1Q1c` | `lim(x→-2⁻)f(x)=-∞` | `lim(x→3⁻)f(x)=-∞` |
| `eu1Q1d` | `lim(x→-2⁺)f(x)=+∞` | `lim(x→3⁺)f(x)=+∞` |
| `eu1Q2a1` | `x^2+12=x^2-4+16=(x-2)(x+2)+16` | `x^2+16=x^2-9+25=(x+3)(x-3)+25` |
| `eu1Q2a2` | `(x^2+12)/(x+2)=x-2+16/(x+2)` | `(x^2+16)/(x-3)=x+3+25/(x-3)` |
| `eu1Q2b1` | `lim(x→-∞)16/(x+2)=0` | `lim(x→-∞)25/(x-3)=0` |
| `eu1Q2b2` | `lim(x→+∞)16/(x+2)=0` | `lim(x→+∞)25/(x-3)=0` |
| `eu1Q2c1` | `(x^2+12)/(x+2)-(x-2)=16/(x+2)`<br>`16/(x+2)<0` | `(x^2+16)/(x-3)-(x+3)=25/(x-3)`<br>`25/(x-3)<0` |
| `eu1Q2c2` | `(x^2+12)/(x+2)-(x-2)=16/(x+2)`<br>`16/(x+2)>0` | `(x^2+16)/(x-3)-(x+3)=25/(x-3)`<br>`25/(x-3)>0` |
| `eu1Q3a` | `2x`<br>`(2x(x+2)-(x^2+12))/(x+2)^2=(2x^2+4x-x^2-12)/(x+2)^2=(x^2+4x-12)/(x+2)^2` | `2x`<br>`(2x(x-3)-(x^2+16))/(x-3)^2=(2x^2-6x-x^2-16)/(x-3)^2=(x^2-6x-16)/(x-3)^2` |
| `eu1Q3b` | `-12`<br>`4` | `-4`<br>`16` |
| `eu1Q4` | `((-4-x)^2+12)/(-2-x)+(x^2+12)/(x+2)=-8` | `((6-x)^2+16)/(3-x)+(x^2+16)/(x-3)=12` |
| `eu1Q5` | `-15`<br>`13`<br>`-15(x+1)+13=-15x-2` | `-24`<br>`-20`<br>`-24(x-2)-20=-24x+28` |
| `eu1Q6` | `-3`<br>`-14`<br>`-3(x+4)-14=-3x-26` | `-24`<br>`32`<br>`-24(x-4)+32=-24x+128` |
| `eu1Q7` | `2`<br>`1`<br>`0`<br>`1`<br>`2` | `2`<br>`1`<br>`0`<br>`1`<br>`2` |

## Checks and handoff

- Run `python3 -I docs/exercises/4s/4s-analyse-a/check_etude_fonctions.py` for the chapter calculations.
- Run `node --import tsx tools/exercise/check.ts 4s-etude-ex1 --stage 3` for the exercise, maps and help.
- Run `node ./node_modules/jest/bin/jest.js --runInBand --runTestsByPath src/content/help/4s-etude-ex1.test.ts` for the main submissions, practice, errors and plotted geometry.

The package has 27 written steps, 25 choices, 32 practice questions and 156 prepared questions across 52 help ladders. Six wrong limits have named diagnoses in addition to the choice feedback. Teacher review of the Tunisian Arabic, registration, play tests and simulator testing are pending.

## Tutor notes

The worked example g(x) = (x² + 56)/(x − 5) has centre (5, 10), vertical asymptote x = 5 and oblique asymptote y = x + 5. Its extrema are (−4, −8) and (14, 28). All grids draw the two branches on separate intervals.

- **eu1Q1a.** Use the negative tail on `FunctionPlot`. The ratio multiplying x tends to one even when x is negative. Keep the sign of x.
- **eu1Q1b.** Follow the positive tail on `FunctionPlot`. Read both reciprocal terms before concluding that the factor of x tends to one.
- **eu1Q1c.** Show the negative branch of 81/(x − 5) on `FunctionPlot`. A tiny negative denominator sends the quotient down.
- **eu1Q1d.** Use the positive branch on `FunctionPlot` and the separated curves on `GridPlacer`. Read the vertical line from the excluded abscissa.
- **eu1Q2a1.** The opposite roots of x² − 25 on `FunctionPlot` illustrate conjugate factors. Add back what was subtracted.
- **eu1Q2a2.** On `GridPlacer`, separate the model line from the residual fraction. Cancel the common factor only where it is nonzero.
- **eu1Q2b1.** The left branch of 81/(x − 5) on `FunctionPlot` approaches zero from below. Study the gap, keeping the height of the curve separate.
- **eu1Q2b2.** The right branch on `FunctionPlot` approaches zero from above. Both ends must be checked.
- **eu1Q2c1.** Use `GridPlacer` to compare heights on the same vertical to the left of the pole. A negative gap puts the curve below the line.
- **eu1Q2c2.** Use `GridPlacer` on the right. The change of side flips the denominator sign, keeping the numerator fixed.
- **eu1Q3a.** Use `FunctionPlot` for the positive quadratic and then the expanded derivative numerator. The minus sign applies to the whole second product.
- **eu1Q3b.** Read the sign of (x + 4)(x − 14) on `FunctionPlot`. Return to the main `GridPlacer` figure to verify each extremum and the double bar.
- **eu1Q4.** Pair opposite points on `GridPlacer`. Check the reflected input is allowed before cancelling the two fractions and halving the height sum.
- **eu1Q5.** Read the slope and intercept of y = 7 − 8x on `FunctionPlot`. The derivative supplies the slope and the function supplies the contact height.
- **eu1Q6.** Use the completed `GridPlacer` overlay to check both asymptotes, the tangent and the two separated branches against the paper sketch.
- **eu1Q7.** Follow the horizontal levels −9, −8, 9, 28 and 29 on the example `GridPlacer` figures. Count distinct intersections and count a tangent contact once.
