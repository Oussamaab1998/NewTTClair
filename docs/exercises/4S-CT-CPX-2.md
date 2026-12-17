# Bac · Équation du troisième degré, rectangle et cercle

## Stage 0

`4s-ct-cpx-2` · `analysis` · exercise 2 · version `4s-ct-cpx-2-0.1.0` · `reviewed: false`

[Original paper and correction](4s/4s-complexes-transformations/COMPLEXES.md) · [Exact calculation](4s/4s-complexes-transformations/check_complexes.py) · [Grading and diagram tests](../../src/content/help/4s-ct-cpx-2.test.ts)

Under [B11](../content/SHARING.md) this exercise belongs to `4s-si.nombres-complexes`, `4s-se.equations-a-coefficients-complexes` and `4s-st.equations-a-coefficients-complexes`. The section field is omitted. Algebraic forms, conjugates, moduli and distances keep the entire paper accessible to Sciences de l’informatique.

The eight printed subquestions use 14 boards. Four boards in 1.b separate coefficient identification, the remaining consistency check and the identity in a complex variable. In 1.c the square requires a worked line, the quadratic uses the formula and the cubic brings back the first root. In 3.a the numerical work precedes the choice of locus. Every question uses existing templates. No engine changes are needed.

The warm-up checks the square of i, opposite, conjugate and modulus.

## Exercice 2 — Équation du troisième degré, rectangle et cercle (niveau : devoir)

On considère dans ℂ l'équation (E) : z³ − (3 + 4i)z² + (−1 + 10i)z + 3 − 6i = 0. On note P(z) le premier membre.

1) a) Vérifier que 1 est une solution de (E).
   b) Déterminer les nombres complexes a et b tels que, pour tout z de ℂ, P(z) = (z − 1)(z² + az + b).
   c) Vérifier que (2 − 2i)² = −8i, puis résoudre (E).
2) Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les points A, B et C d'affixes respectives z_A = 1, z_B = 2 + i et z_C = 3i.
   a) Calculer (z_C − z_B)·conj(z_A − z_B). En déduire la nature du triangle ABC.
   b) Déterminer l'affixe du point D tel que ABCD soit un rectangle.
   c) Calculer l'aire du rectangle ABCD.
3) Soit Γ l'ensemble des points M d'affixe z tels que |2z − 1 − 3i| = √10.
   a) Montrer que Γ est le cercle de diamètre [AC]. Préciser son centre et son rayon.
   b) Vérifier que les points B et D appartiennent à Γ.

## Guided work

| Board | Paper | Template | Student work and deciding fact |
|---|---|---|---|
| `cx2Q1a` | 1.a | `cx_lines` | Choose P(1) = 0 as the test. Substitute, simplify to zero and identify the factor z − 1. |
| `cx2Q1b1` | 1.b (i) | `cx_lines` | Choose the full expansion z³ + (a − 1)z² + (b − a)z − b. Solve a − 1 = −3 − 4i, giving a = −2 − 4i. Check the coefficient. |
| `cx2Q1b2` | 1.b (ii) | `cx_lines` | Compare the constants. Write −(3 − 6i) = −3 + 6i for b and verify by evaluating at zero. |
| `cx2Q1b3` | 1.b (iii) | `cx_lines` | Identify b − a as the linear coefficient, compute −1 + 10i and compare with P. |
| `cx2Q1b4` | 1.b (iv) | `cx_lines` | Choose the quadratic and write P(z) = (z − 1)(z² − (2 + 4i)z − 3 + 6i). Confirm that the identity holds throughout ℂ. |
| `cx2Q1c1` | 1.c (i) | `cx_lines` | Choose the double product, expand (2 − 2i)² through 4 − 8i + 4i² and explain cancellation of the real terms. |
| `cx2Q1c2` | 1.c (ii) | `cx_equation` | Choose the discriminant formula. Compute Δ = −8i, give δ = 2 − 2i and solve for 2 + i and 3i. Check the sum 2 + 4i. |
| `cx2Q1c3` | 1.c (iii) | `cx_equation` | Apply the zero product rule. Submit S = {1, 2 + i, 3i} and count three distinct roots. |
| `cx2Q2a` | 2.a | `cx_geometry` | Choose the conjugate −1 + i. Compute (−2 + 2i)(−1 + i) = −4i. Write “ABC rectangle en B” and justify the vanishing scalar product. |
| `cx2Q2b` | 2.b | `cx_geometry` | Use the common diagonal midpoint. Find z_D = z_A + z_C − z_B = −1 + 2i. Write “ABCD rectangle” and reuse the right angle. |
| `cx2Q2c` | 2.c | `cx_lines` | Choose BA and BC, multiply their moduli for area 4 and check the lengths √2 and 2√2. |
| `cx2Q3a1` | 3.a (i) | `cx_geometry` | Divide the whole condition by 2. Write the midpoint affix (1 + 3i)/2 and radius √10/2, then interpret the modulus as MΩ. |
| `cx2Q3a2` | 3.a (ii) | `cx_geometry` | Use the midpoint and radius together. Choose the circle of diameter [AC] and verify AC = √10. |
| `cx2Q3b` | 3.b | `cx_geometry` | Substitute B and D separately. The inner values are 3 − i and −3 + i. Both moduli equal √10, so both vertices belong to Γ. |

## Engine checks and values

Each displayed integer key uses `countExpr` as listed below. The complex line graphs check the operations and the polynomial identity. The equation graphs use `formula` for the second degree and `chain` for the full cubic. The geometry graphs verify the ordered claims and the three locus candidates. The exact chapter calculation agrees with the correction.

| Key | Expression | Result |
|---|---|---:|
| `n0` | `1-1` | 0 |
| `n1` | `1` | 1 |
| `n2` | `2` | 2 |
| `n3` | `3` | 3 |
| `n4` | `2^2` | 4 |
| `n5` | `5` | 5 |
| `n6` | `2*3` | 6 |
| `n7` | `7` | 7 |
| `n8` | `2*2*2` | 8 |
| `n10` | `1+3^2` | 10 |
| `n11` | `11` | 11 |
| `n12` | `12` | 12 |
| `n16` | `16` | 16 |
| `n18` | `18` | 18 |
| `n20` | `2^2+4^2` | 20 |
| `n22` | `22` | 22 |

## Practice submissions

A has linear factor z − 2 and quadratic roots 3 + 2i and −1 + 4i. B has linear factor z + 1 and quadratic roots −i and −3 − 4i. These roots give the first three vertices in each geometry set. Board 3.a (ii) tests the diameter and the distance from B to the centre. Board 3.b supplies independent points, with only B on the first circle and only D on the second. The different moduli let the practice reviewer distinguish the two submissions. The main board still checks B and D separately against the original circle.

| Board | A | B |
|---|---|---|
| `cx2Q1a` | `2^3-(4+6i)*2^2+(-7+22i)*2+22-20i=0` | `(-1)^3+(4+5i)*(-1)^2+(-1+8i)*(-1)-4+3i=0` |
| `cx2Q1b1` | `2-(4+6i)=-2-6i` | `(4+5i)-1=3+5i` |
| `cx2Q1b2` | `-(22-20i)/2=-11+10i` | `(-4+3i)/1=-4+3i` |
| `cx2Q1b3` | `(-11+10i)-2*(-2-6i)=-7+22i` | `(-4+3i)+(3+5i)=-1+8i` |
| `cx2Q1b4` | `z^3-(4+6i)z^2+(-7+22i)z+22-20i=(z-2)*(z^2-(2+6i)z-11+10i)` | `z^3+(4+5i)z^2+(-1+8i)z-4+3i=(z+1)*(z^2+(3+5i)z-4+3i)` |
| `cx2Q1c1` | `(4-2i)^2=16-16i+4i^2=12-16i` | `(3+3i)^2=9+18i+9i^2=18i` |
| `cx2Q1c2` | `Δ=(2+6i)^2-4*(-11+10i)=12-16i`<br>`δ=4-2i`<br>`S={3+2i;-1+4i}` | `Δ=(3+5i)^2-4*(-4+3i)=18i`<br>`δ=3+3i`<br>`S={-i;-3-4i}` |
| `cx2Q1c3` | `S={2;3+2i;-1+4i}` | `S={-1;-i;-3-4i}` |
| `cx2Q2a` | `(z_C-z_B)*conj(z_A-z_B)=-10i`<br>`ABC rectangle en B` | `(z_C-z_B)*conj(z_A-z_B)=6i`<br>`ABC rectangle en B` |
| `cx2Q2b` | `z_A+z_C-z_B=-2+2i`<br>`ABCD rectangle` | `z_A+z_C-z_B=-4-3i`<br>`ABCD rectangle` |
| `cx2Q2c` | `abs(-1-2i)*abs(-4+2i)=10` | `abs(-1+i)*abs(-3-3i)=6` |
| `cx2Q3a1` | `(z_A+z_C)/2=(1+4i)/2`<br>`abs(z_C-z_A)/2=5/2` | `(z_A+z_C)/2=-2-2i`<br>`abs(z_C-z_A)/2=sqrt(5)` |
| `cx2Q3a2` | `abs(z_C-z_A)=5`<br>`abs(z_B-(z_A+z_C)/2)=5/2` | `abs(z_C-z_A)=sqrt(20)`<br>`abs(z_B-(z_A+z_C)/2)=sqrt(5)` |
| `cx2Q3b` | `abs(2*z_B-1-4i)=5`<br>`abs(2*z_D-1-4i)=3` | `abs(2*z_B+4+4i)=6`<br>`abs(2*z_D+4+4i)=sqrt(20)` |

## Verification and handoff

- `python3 -I docs/exercises/4s/4s-complexes-transformations/check_complexes.py` checks the reference calculations.
- `node --import tsx tools/exercise/check.ts 4s-ct-cpx-2 --stage 3` checks the exercise, maps and bilingual help.
- `node ./node_modules/jest/bin/jest.js --runInBand --runTestsByPath src/content/help/4s-ct-cpx-2.test.ts` checks the submissions, error diagnoses, figures and locus.

There are 19 written steps, 28 choices, 28 independent practice submissions and 47 help ladders with 141 prepared questions. The 37 feedback entries cover the choices and nine named calculation mistakes. Registration, play tests, simulator checks and teacher review of the Tunisian Arabic are pending.

## Tutor notes

Every help diagram is a read-only `ComplexPlane` with its own data. The auxiliary rectangle uses X(4, 5), Y(10, 5), Z(10, 13), T(4, 13) and midpoint W(7, 9). The original figures follow the corresponding answers.

- **cx2Q1a.** On `ComplexPlane`, use the origin to show why both components must vanish. Link the proposed root to its linear factor.
- **cx2Q1b1.** Use the horizontal displacement on `ComplexPlane` to isolate a. Adding a real number preserves the imaginary coordinate.
- **cx2Q1b2.** The opposite points on `ComplexPlane` show the sign change in both coordinates. Check the constant by evaluating at zero.
- **cx2Q1b3.** Use the horizontal segment on `ComplexPlane` to illustrate a difference. Trace bz and −az before subtracting.
- **cx2Q1b4.** Compare the two roots of the quadratic on `ComplexPlane` with the three roots of the product. The initial factor must remain present.
- **cx2Q1c1.** On `ComplexPlane`, the example square of 4 + 4i lands at 32i. Show the double product before cancelling real terms.
- **cx2Q1c2.** The two model roots on `ComplexPlane` have midpoint 7 + 5i. The two signs in the formula give points equally distant from their midpoint.
- **cx2Q1c3.** The third point on the real axis of `ComplexPlane` restores the solution lost by dividing by a factor.
- **cx2Q2a.** Use the horizontal and vertical sides meeting at Y on `ComplexPlane`. In the actual figure both vectors start at B. Conjugation is on BA.
- **cx2Q2b.** Show the auxiliary diagonals on `ComplexPlane`. Reveal the original rectangle only after D has been constructed and the claim justified.
- **cx2Q2c.** Use the six-by-eight model on `ComplexPlane` to distinguish adjacent sides from diagonals. Take both moduli before multiplying.
- **cx2Q3a1.** On `ComplexPlane`, compare XZ with WY. The factor outside the module also divides the right-hand side.
- **cx2Q3a2.** The centre of the `ComplexPlane` circle lies halfway along XZ. Require both the midpoint and the length test before identifying a diameter.
- **cx2Q3b.** The two opposite corners on `ComplexPlane` are equidistant from W. Check each original vertex by substitution before showing the completed circle.
