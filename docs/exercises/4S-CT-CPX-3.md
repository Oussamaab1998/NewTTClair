# Bac · Triangle équilatéral, losange et puissances réelles

## Stage 0

`4s-ct-cpx-3` · `analysis` · exercise 3 · version `4s-ct-cpx-3-0.1.0` · `reviewed: false`

[Original paper and correction](4s/4s-complexes-transformations/COMPLEXES.md) · [Exact calculation](4s/4s-complexes-transformations/check_complexes.py) · [Grading and diagram tests](../../src/content/help/4s-ct-cpx-3.test.ts)

Under [B11](../content/SHARING.md) this exercise is shared by `4s-m.nombres-complexes`, `4s-se.nombres-complexes` and `4s-st.nombres-complexes`. The section field is omitted. Exponential notation is shared by Maths, Sciences expérimentales and Techniques.

All eight printed tasks are available with existing templates. Question 1 uses two boards so that each number has its own position, modulus, argument and exponential form. In 3.b the same sequence follows a written sum. Each board has three to five steps. The warm-up checks modulus, the real axis, the unit circle and powers.

In 3.c the student chooses the exact positions and completes the parallelogram on paper. The app checks the choices, the sum and the ordered claim. The final diagram uses √3 for both abscissas and has no grid placement task. In 4.b the solver checks an angle family in x. A separate choice translates it back into natural exponents, including zero.

## Exercice 3 — Formes exponentielles, triangle équilatéral et losange (niveau : basic)

Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les nombres complexes a = √3 + i et b = 2i, et les points A et B d'affixes respectives a et b.

1) Écrire a et b sous forme exponentielle.
2) a) Montrer que OA = OB.
   b) Déterminer une mesure de l'angle orienté (OA⃗, OB⃗). En déduire la nature du triangle OAB.
3) Soit C le point d'affixe c = a + b.
   a) Montrer que le quadrilatère OACB est un losange.
   b) Montrer que c = 2√3 e^(iπ/3).
   c) Construire les points A, B et C.
4) a) Montrer que a⁶ est un nombre réel que l'on calculera.
   b) Déterminer les entiers naturels n tels que aⁿ soit un nombre réel.

## Guided work

| Board | Paper | Template | Student work and deciding fact |
|---|---|---|---|
| `cx3Q1a` | 1 (i) | `cx_lines` | Choose the first quadrant. Write the module 2, an argument π/6 modulo 2π and a = 2e^(iπ/6). |
| `cx3Q1b` | 1 (ii) | `cx_lines` | Choose the positive imaginary axis. Write the module 2, an argument π/2 modulo 2π and b = 2e^(iπ/2). |
| `cx3Q2a` | 2.a | `cx_geometry` | Choose the distance as the modulus. Calculate OA and OB separately and conclude OA = OB. |
| `cx3Q2b` | 2.b | `cx_geometry` | Choose b/a. Write π/3 modulo 2π and OAB équilatéral. Justify with OA = OB and angle AOB of π/3. |
| `cx3Q3a` | 3.a | `cx_geometry` | Choose c − a = b to establish the parallelogram. Write OACB losange and select the adjacent equality OA = OB. |
| `cx3Q3b` | 3.b | `cx_lines` | Write c = √3 + 3i. Choose the first quadrant. Write the module 2√3, argument π/3 and c = 2√3 e^(iπ/3). |
| `cx3Q3c` | 3.c | `cx_geometry` | Choose radius 2 with angle π/6 for A and B(0, 2). Write z_A + z_B = √3 + 3i and OACB parallélogramme. Compare the construction with the diagram. |
| `cx3Q4a` | 4.a | `cx_lines` | Select the sixth power of the module and six times the angle. Write −64. Justify the sign using e^(iπ) = −1. |
| `cx3Q4b` | 4.b | `trig_solve` | Set x = nπ/6. Choose sin(x) = 0, write x = kπ for integer k, then select n = 6k for natural k including zero. |

## Engine checks and values

Each displayed integer key uses `countExpr` as listed below. Complex line graphs check the intermediate moduli, angles, exponential forms and power. The geometry graphs test the ordered claims. The angle solver checks the complete family for sin(x) = 0.

| Key | Expression | Result |
|---|---|---:|
| `n0` | `1-1` | 0 |
| `n1` | `1` | 1 |
| `n2` | `1+1` | 2 |
| `n3` | `3` | 3 |
| `n4` | `2^2` | 4 |
| `n5` | `5` | 5 |
| `n6` | `2*3` | 6 |
| `n7` | `7` | 7 |
| `n9` | `9` | 9 |
| `n12` | `3+3^2` | 12 |
| `n64` | `2^6` | 64 |

## Practice submissions

Each column gives the accepted written lines in order for a fresh set of data. The second set changes signs, reverses the orientation in 2.b and shifts the angular family in 4.b. In 3.c the student draws the construction on paper and submits the sum and the type of quadrilateral.

| Board | A | B |
|---|---|---|
| `cx3Q1a` | `abs(1+sqrt(3)*i)=2`<br>`arg(1+sqrt(3)*i)≡π/3[2π]`<br>`1+sqrt(3)*i=2*e^(i*(π/3))` | `abs(-sqrt(3)+i)=2`<br>`arg(-sqrt(3)+i)≡5π/6[2π]`<br>`-sqrt(3)+i=2*e^(i*(5π/6))` |
| `cx3Q1b` | `abs(5i)=5`<br>`arg(5i)≡π/2[2π]`<br>`5i=5*e^(i*(π/2))` | `abs(-3i)=3`<br>`arg(-3i)≡-π/2[2π]`<br>`-3i=3*e^(i*(-π/2))` |
| `cx3Q2a` | `abs(z_A)=5`<br>`abs(z_B)=7` | `abs(z_A)=13`<br>`abs(z_B)=4` |
| `cx3Q2b` | `arg(z_B/z_A)≡π/3[2π]`<br>`OAB équilatéral` | `arg(z_B/z_A)≡-π/3[2π]`<br>`OAB équilatéral` |
| `cx3Q3a` | `z_A+z_B=7+7i`<br>`OACB losange` | `z_A+z_B=-4+8i`<br>`OACB losange` |
| `cx3Q3b` | `(2+i)+(1+2i)=3+3i`<br>`abs(3+3i)=3*sqrt(2)`<br>`arg(3+3i)≡π/4[2π]`<br>`3+3i=3*sqrt(2)*e^(i*(π/4))` | `(-3+i)+(1+i)=-2+2i`<br>`abs(-2+2i)=2*sqrt(2)`<br>`arg(-2+2i)≡3π/4[2π]`<br>`-2+2i=2*sqrt(2)*e^(i*(3π/4))` |
| `cx3Q3c` | `z_A+z_B=2+5i`<br>`OACB parallélogramme` | `z_A+z_B=-1+i`<br>`OACB parallélogramme` |
| `cx3Q4a` | `(1+i)^4=-4` | `(1-sqrt(3)*i)^3=-8` |
| `cx3Q4b` | `x=kπ/2` | `x=π/2+kπ` |

## Verification and handoff

- `python3 -I docs/exercises/4s/4s-complexes-transformations/check_complexes.py` checks the reference calculations.
- `node --import tsx tools/exercise/check.ts 4s-ct-cpx-3 --stage 3` checks the exercise, maps and bilingual help.
- `node ./node_modules/jest/bin/jest.js --runInBand --runTestsByPath src/content/help/4s-ct-cpx-3.test.ts` checks the submissions, error diagnoses, figures and real exponents.

The nine boards contain 19 written steps, 15 choices, 18 independent practice tasks and 34 help ladders with 102 prepared questions. The 26 feedback entries cover the choices and 11 named mistakes. Integration, play tests, simulator checks and teacher review of the Tunisian Arabic remain pending.

## Tutor notes

The help diagrams use separate, read-only examples. The original construction appears after the last answer on 3.c.

- **cx3Q1a.** Use U(4, 4) on `ComplexPlane` to show the quadrant. Compare the two normalized coordinates of A to distinguish π/6 from π/3.
- **cx3Q1b.** Use the downward radius on `ComplexPlane` to illustrate the role of the sign. Locate B by the sign of the coefficient of i.
- **cx3Q2a.** Compare the radii through U(6, 8) and V(−8, 6) on `ComplexPlane`. Equal moduli allow different directions.
- **cx3Q2b.** Follow the rotation from U to V on `ComplexPlane`. Keep the starting affix in the denominator. Share the remaining angle equally between the base angles.
- **cx3Q3a.** On `ComplexPlane` follow OUWV around the boundary. A repeated displacement gives a parallelogram. Equal adjacent sides give a rhombus.
- **cx3Q3b.** Trace the diagonal to the sum on `ComplexPlane`. Add the coordinates before normalizing. Compare the signs with those for C.
- **cx3Q3c.** On `ComplexPlane` use the directions at O to draw parallels through A and B. Check that C lies vertically above A.
- **cx3Q4a.** Use the fourth power of √2 + i√2 on `ComplexPlane` to show how a positive module can give a negative real result.
- **cx3Q4b.** Both ends of the diameter on `ComplexPlane` have zero imaginary coordinate. Count half-turns. Check n = 0 and n = 6 before accepting the family.
