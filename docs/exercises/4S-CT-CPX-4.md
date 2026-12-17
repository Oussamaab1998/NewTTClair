# Bac · Un carré et les valeurs exactes de cos(π/12) et sin(π/12)

## Stage 0

`4s-ct-cpx-4` · `analysis` · exercise 4 · version `4s-ct-cpx-4-0.1.0` · `reviewed: false`

[Original paper and correction](4s/4s-complexes-transformations/COMPLEXES.md) · [Exact calculation](4s/4s-complexes-transformations/check_complexes.py) · [Grading and diagram tests](../../src/content/help/4s-ct-cpx-4.test.ts)

Under [B11](../content/SHARING.md) this exercise is shared by `4s-m.nombres-complexes`, `4s-se.nombres-complexes` and `4s-st.nombres-complexes`. The section field is omitted. Exponential notation is shared by Maths, Sciences expérimentales and Techniques.

The nine printed tasks use thirteen boards. Question 1 gives each affix a separate calculation. In 3.b the algebraic sum comes before the geometric argument for the exponential form. Questions 3.c and 3.d each have two boards to check sine and cosine independently. All tasks use existing templates and are available. The warm-up checks modulus, the real axis, unit circle coordinates and powers.

The main diagrams follow the answers in 3.a and 5. They keep the exact coordinates until the drawing step. The last diagram shows the whole line through O and C, with H the midpoint of [AB].

## Exercice 4 — Un carré et la valeur exacte de cos(π/12) (niveau : devoir)

Le plan est rapporté à un repère orthonormé direct (O, u⃗, v⃗). On considère les points A et B d'affixes respectives a = 1 + i√3 et b = √3 − i.

1) Écrire a et b sous forme exponentielle.
2) a) Vérifier que b = −i·a.
   b) En déduire la nature du triangle OAB.
3) Soit C le point d'affixe c = a + b.
   a) Montrer que OACB est un carré.
   b) Écrire c sous forme algébrique, puis montrer que c = 2√2 e^(iπ/12).
   c) En déduire les valeurs exactes de cos(π/12) et de sin(π/12).
   d) En déduire les valeurs exactes de cos(7π/12) et de sin(7π/12).
4) Montrer que c⁶ est un imaginaire pur que l'on calculera.
5) Déterminer l'ensemble E des points M d'affixe z tels que |z − a| = |z − b|.

## Guided work

| Board | Paper | Template | Student work and deciding fact |
|---|---|---|---|
| `cx4Q1a` | 1 (i) | `cx_lines` | Choose quadrant I. Write modulus 2, argument π/3 modulo 2π and a = 2e^(iπ/3). |
| `cx4Q1b` | 1 (ii) | `cx_lines` | Choose quadrant IV. Write modulus 2, argument −π/6 modulo 2π and b = 2e^(−iπ/6). |
| `cx4Q2a` | 2.a | `cx_lines` | Choose i² = −1. Expand −i(1 + i√3) = √3 − i and select −ia = b. |
| `cx4Q2b` | 2.b | `cx_geometry` | Write b/a = −i. Choose a clockwise quarter turn, write OAB rectangle isocèle en O and justify it by equal perpendicular sides from O. |
| `cx4Q3a` | 3.a | `cx_geometry` | Choose c − a = b. Write OACB carré. Justify with two equal perpendicular adjacent sides in the parallelogram. |
| `cx4Q3b1` | 3.b (i) | `cx_geometry` | Choose the abscissa 1 + √3. Write z_A + z_B = 1 + √3 + i(√3 − 1) and check the ordinate √3 − 1. |
| `cx4Q3b2` | 3.b (ii) | `cx_lines` | Choose quadrant I. Write the diagonal length 2√2, argument −π/6 + π/4 = π/12 and c = 2√2 e^(iπ/12). |
| `cx4Q3c1` | 3.c (i) | `trig_exact` | Match the real coordinate to 2√2 cos(π/12). Write (√6 + √2)/4 and locate the result between one half and one. |
| `cx4Q3c2` | 3.c (ii) | `trig_exact` | Match the imaginary coefficient to 2√2 sin(π/12). Write (√6 − √2)/4 and locate the result between zero and one half. |
| `cx4Q3d1` | 3.d (i) | `trig_exact` | Use cos(π/2 + π/12) = −sin(π/12). Write (√2 − √6)/4 and check the negative sign in quadrant II. |
| `cx4Q3d2` | 3.d (ii) | `trig_exact` | Use sin(π/2 + π/12) = cos(π/12). Write (√6 + √2)/4 and check the positive sign in quadrant II. |
| `cx4Q4` | 4 | `cx_lines` | Choose (2√2)⁶ e^(i6π/12). Write 512i. Confirm the direction with e^(iπ/2) = i. |
| `cx4Q5` | 5 | `cx_geometry` | Choose MA = MB. Write (z_A + z_B)/2 = (1 + √3 + i(√3 − 1))/2. Choose perpendicular diagonals with a common midpoint, then the entire line (OC). |

## Engine checks and values

Each displayed integer key uses `countExpr` as listed below. The complex line graphs verify the moduli, arguments, exponential forms, product and power. The geometry graphs verify the quotient, ordered claims, sum, midpoint and three candidate sets. Each trig_exact calculation accepts both the rationalized form and the equivalent quotient with denominator 2√2. The four results follow from the two coordinates and the direct quarter turn (x, y) ↦ (−y, x).

| Key | Expression | Result |
|---|---|---:|
| `n0` | `1-1` | 0 |
| `n1` | `1` | 1 |
| `n2` | `1+1` | 2 |
| `n3` | `3` | 3 |
| `n4` | `2^2` | 4 |
| `n5` | `5` | 5 |
| `n6` | `2*3` | 6 |
| `n7` | `1+6` | 7 |
| `n8` | `2^3` | 8 |
| `n11` | `11` | 11 |
| `n12` | `3*4` | 12 |
| `n17` | `17` | 17 |
| `n512` | `8^3` | 512 |

## Practice submissions

Each column lists the accepted lines for a fresh set of data. In 2.b the direction changes from a clockwise turn to a direct turn. In 3.d the angles reach quadrants II and III. In 5 each practice asks for the midpoint and MA − MB. This gives a single distance test even when the distances agree. The first point lies on the perpendicular bisector and the second lies off it.

| Board | A | B |
|---|---|---|
| `cx4Q1a` | `abs(sqrt(3)+i)=2`<br>`arg(sqrt(3)+i)≡π/6[2π]`<br>`sqrt(3)+i=2*e^(i*(π/6))` | `abs(-1+sqrt(3)*i)=2`<br>`arg(-1+sqrt(3)*i)≡2π/3[2π]`<br>`-1+sqrt(3)*i=2*e^(i*(2π/3))` |
| `cx4Q1b` | `abs(1-sqrt(3)*i)=2`<br>`arg(1-sqrt(3)*i)≡-π/3[2π]`<br>`1-sqrt(3)*i=2*e^(i*(-π/3))` | `abs(-sqrt(3)-i)=2`<br>`arg(-sqrt(3)-i)≡-5π/6[2π]`<br>`-sqrt(3)-i=2*e^(i*(-5π/6))` |
| `cx4Q2a` | `-i*(2+3i)=3-2i` | `-i*(-4-2i)=-2+4i` |
| `cx4Q2b` | `z_B/z_A=-i`<br>`OAB rectangle isocèle en O` | `z_B/z_A=i`<br>`OAB rectangle isocèle en O` |
| `cx4Q3a` | `z_A+z_B=5+i`<br>`OACB carré` | `z_A+z_B=-5-3i`<br>`OACB carré` |
| `cx4Q3b1` | `z_A+z_B=5+i` | `z_A+z_B=-5-3i` |
| `cx4Q3b2` | `abs(2+2i)=2*sqrt(2)`<br>`arg(2+2i)≡π/4[2π]`<br>`2+2i=2*sqrt(2)*e^(i*(π/4))` | `abs(3-3i)=3*sqrt(2)`<br>`arg(3-3i)≡-π/4[2π]`<br>`3-3i=3*sqrt(2)*e^(i*(-π/4))` |
| `cx4Q3c1` | `cos(5pi/12)=(sqrt(6)-sqrt(2))/4` | `cos(-pi/12)=(sqrt(6)+sqrt(2))/4` |
| `cx4Q3c2` | `sin(5pi/12)=(sqrt(6)+sqrt(2))/4` | `sin(-pi/12)=(sqrt(2)-sqrt(6))/4` |
| `cx4Q3d1` | `cos(11pi/12)=-(sqrt(6)+sqrt(2))/4` | `cos(17pi/12)=(sqrt(2)-sqrt(6))/4` |
| `cx4Q3d2` | `sin(11pi/12)=(sqrt(6)-sqrt(2))/4` | `sin(17pi/12)=-(sqrt(6)+sqrt(2))/4` |
| `cx4Q4` | `(1+i)^2=2i` | `(1-i)^6=8i` |
| `cx4Q5` | `(z_A+z_B)/2=1`<br>`abs(z_M-z_A)-abs(z_M-z_B)=0` | `(z_A+z_B)/2=1-i`<br>`abs(z_M-z_A)-abs(z_M-z_B)=-4` |

## Verification and handoff

- `python3 -I docs/exercises/4s/4s-complexes-transformations/check_complexes.py` checks the reference calculations.
- `node --import tsx tools/exercise/check.ts 4s-ct-cpx-4 --stage 3` checks the exercise, maps and bilingual help.
- `node ./node_modules/jest/bin/jest.js --runInBand --runTestsByPath src/content/help/4s-ct-cpx-4.test.ts` checks the submissions, error diagnoses, figures and locus.

The thirteen boards contain 20 written steps, 24 choices, 26 independent practices and 44 help ladders with 132 prepared questions. The 39 feedback entries cover the choices and 15 named mistakes. Integration, play tests, simulator checks and teacher review of the Tunisian Arabic remain pending.

## Tutor notes

The help pictures use independent read-only examples.

- **cx4Q1a.** Use the equal coordinates on `ComplexPlane` as a reference. A has a larger ordinate than abscissa. Check the order of sine and cosine.
- **cx4Q1b.** On `ComplexPlane` show a positive abscissa and a negative ordinate. Keep the sign of the argument when switching to exponential notation.
- **cx4Q2a.** Trace the image of 3 + 6i on `ComplexPlane`. The minus sign on i² changes the real coordinate to a positive number.
- **cx4Q2b.** Follow the clockwise rotation on `ComplexPlane`. The modulus of the multiplier gives equal sides. Its argument gives the right angle at O.
- **cx4Q3a.** Walk around OUWV on `ComplexPlane`. In OACB the vertex across from O is C. The parallelogram inherits equal perpendicular sides at O.
- **cx4Q3b1.** On `ComplexPlane` add the horizontal and vertical displacements separately. The ordinate of B subtracts one unit.
- **cx4Q3b2.** Show the vertical bisector in the example square on `ComplexPlane`. Start the actual bisector at −π/6 and add half a right angle.
- **cx4Q3c1.** The horizontal leg on `ComplexPlane` gives the numerator of the cosine. Divide the abscissa by the length of the diagonal.
- **cx4Q3c2.** The vertical leg on `ComplexPlane` gives the numerator of the sine. The small positive angle puts this result below one half.
- **cx4Q3d1.** On `ComplexPlane` a direct quarter turn turns the old ordinate into a negative abscissa. Negate the entire previous sine value.
- **cx4Q3d2.** Trace the horizontal coordinate to the new vertical coordinate on `ComplexPlane`. The previous cosine stays positive.
- **cx4Q4.** Use the power example on `ComplexPlane` to separate magnitude from direction. The new modulus is 8³ and the direction is straight up.
- **cx4Q5.** Compare the equal distances to two fixed endpoints on `ComplexPlane`. The perpendicular bisector extends past both vertices of the square.
