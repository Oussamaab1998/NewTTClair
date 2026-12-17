# 2ème · Géométrie analytique · Un diamètre, une médiatrice et une tangente

**2s-gan-4** · analysis · exercise 4 · 2s-gan-4-0.1.0 · reviewed false

[Original paper and correction](../content/other-ai-test/batch3_sources/CERCLE.md) · [Independent calculations](../content/other-ai-test/batch3_sources/check_cercle.py) · [Board tests](../../src/content/help/2s-gan-4.test.ts)

## Stage 0

Sciences and Technologies de l’informatique share `2s-sc.geometrie-analytique` in 2ème. Omit the section field. Each of the eight paper items fits one board with three to five steps. The engine already supports the necessary coordinate calculations, equations, claims and pictures. All questions are available.

The warm-up reviews the midpoint, distance, square of a sum and normal vector. GeometryCanvas uses the same scale on both axes. Start with just A, B and the diameter. Introduce the centre and circle on 1.b, C on 2.a and E on 3.b. Draw the tangent from the normal at C only after 3.a. Its hidden construction point H depends on C and IC alone. This lets students check E independently. No answer marks appear on the starting diagrams.

## Exercice 4 — Un diamètre, une médiatrice et une tangente

Dans le plan muni d’un repère orthonormé (O, i, j), on donne les points A(−1, −3) et B(5, 5). On note I le milieu de [AB] et Γ le cercle de diamètre [AB].

1. a) Déterminer les coordonnées de I. Calculer AB et en déduire le rayon de Γ.
   b) Écrire une équation de Γ faisant apparaître son centre et son rayon, puis la développer.
2. On considère le point C(−2, 4).
   a) Montrer que C appartient à Γ. En déduire que le triangle ACB est rectangle en C.
   b) Déterminer les composantes de vec(IC), puis une équation cartésienne de la droite (IC).
   c) Montrer que (IC) est la médiatrice de [AB]. Que peut-on en déduire pour les longueurs CA et CB ?
3. On note T la tangente à Γ en C.
   a) Déterminer une équation cartésienne de T.
   b) Vérifier que E(1, 8) appartient à T. Préciser la position de E par rapport à Γ.
   c) Calculer CE. Préciser la nature du triangle ICE en justifiant la réponse.

## Board sequence

| Board | Template | Student work and deciding fact |
|---|---|---|
| gan4Q1a | repere_values | Choose the midpoint property. Write I(2, 1), the diameter AB = 10 and the radius IA = 5 on separate steps. Check that the two halves give the full diameter. |
| gan4Q1b | repere_equations | Reuse centre and radius from 1.a. Choose the fixed-distance condition. Write the centred form with 25 on the right and expand to a zero right side. Check the expanded equation at A. |
| gan4Q2a | repere_values | Choose IC as the distance to compare with the radius from 1.a. Compute IC = 5, so C belongs to Γ. Write the right-angle claim and justify it by the diameter and the inscribed vertex. |
| gan4Q2b | repere_equations | Choose the determinant test for a point on (IC). Use I from 1.a to write the vector (−4, 3). Expand −4(y − 1) − 3(x − 2) = 0 and choose the check using both points. |
| gan4Q2c | repere_values | Choose the coordinate criterion in an orthonormal frame. Write AB as (6, 8) and combine with IC from 2.b. The sum −24 + 24 vanishes. Write perpendicularity, then use the midpoint from 1.a to conclude that (IC) is the perpendicular bisector and CA = CB. |
| gan4Q3a | repere_equations | Use the radius from 2.a and the vector from 2.b. Choose IC as the normal. Impose passage through C, write the Cartesian equation and verify it at C. |
| gan4Q3b | repere_values | Distinguish the line and circle tests. Substitute E in the equation from 3.a and show the full numerical calculation. Use 1.a to find IE = 5√2. Choose E on T and outside Γ because 50 exceeds 25. |
| gan4Q3c | repere_values | From 3.a and 3.b identify CE as the tangent direction. Choose the right angle, compute CE and compare with IC from 2.a. Write both triangle properties and select their two separate reasons. |

## Values and independent checks

Each token calls `countExpr`. The templates independently validate the coordinate pairs, equations, distances and triangle claims. The exact paper check confirms the expanded constant, both line equations, the contact and the equality of the two legs. It agrees with the original correction.

| Key | Expression | Result |
|---|---|---:|
| `n0` | `1-1` | 0 |
| `n1` | `1` | 1 |
| `n2` | `2` | 2 |
| `n3` | `3` | 3 |
| `n4` | `4` | 4 |
| `n5` | `5` | 5 |
| `n6` | `5+1` | 6 |
| `n7` | `7` | 7 |
| `n8` | `5+3` | 8 |
| `n9` | `3*3` | 9 |
| `n10` | `2*5` | 10 |
| `n12` | `3*4` | 12 |
| `n16` | `4*4` | 16 |
| `n20` | `25-4-1` | 20 |
| `n24` | `4*6` | 24 |
| `n25` | `5*5` | 25 |
| `n39` | `3*5+4*6` | 39 |
| `n50` | `1+7*7` | 50 |
| `n100` | `6*6+8*8` | 100 |

## Accepted written lines

Read each cell from top to bottom. Each practice repeats the data needed for that board. The first uses I(−1, −2), radius 10 and an oblique tangent. The second uses I(−2, 3), radius 4 and a vertical tangent. The direction and normal methods both work with zero components.

| Board | Paper | Same structure | Twist |
|---|---|---|---|
| gan4Q1a | `I(2;1)`<br>`AB=sqrt(6^2+8^2)=10`<br>`IA=AB/2=5` | `I(-1;-2)`<br>`AB=20`<br>`IA=10` | `I(-2;3)`<br>`AB=8`<br>`IA=4` |
| gan4Q1b | `(x-2)^2+(y-1)^2=25`<br>`x^2+y^2-4x-2y-20=0` | `(x+1)^2+(y+2)^2=100`<br>`x^2+y^2+2x+4y-95=0` | `(x+2)^2+(y-3)^2=16`<br>`x^2+y^2+4x-6y-3=0` |
| gan4Q2a | `IC=sqrt((-4)^2+3^2)=5`<br>`ACB rectangle en C` | `IC=10`<br>`ACB rectangle en C` | `IC=4`<br>`ACB rectangle en C` |
| gan4Q2b | `vec(IC)=(-4;3)`<br>`3x+4y-10=0` | `vec(IC)=(6;8)`<br>`4x-3y-2=0` | `vec(IC)=(4;0)`<br>`y-3=0` |
| gan4Q2c | `vec(AB)=(6;8)`<br>`(IC) ⟂ (AB)` | `vec(AB)=(16;-12)`<br>`(IC) ⟂ (AB)` | `vec(AB)=(0;8)`<br>`(IC) ⟂ (AB)` |
| gan4Q3a | `-4x+3y-20=0` | `3x+4y-39=0` | `x-2=0` |
| gan4Q3b | `-4*1+3*8-20=0`<br>`IE=sqrt(1+49)=5sqrt(2)` | `3*(-3)+4*12-39=0`<br>`IE=10sqrt(2)` | `2-2=0`<br>`IE=4sqrt(2)` |
| gan4Q3c | `CE=sqrt(3^2+4^2)=5`<br>`ICE rectangle isocèle en C` | `CE=10`<br>`ICE rectangle isocèle en C` | `CE=4`<br>`ICE rectangle isocèle en C` |

## Authoring checks

The 32 steps have 32 bilingual help ladders and 96 prepared questions. The eight boards each have two practices. The tests check all 48 written submissions, a wrong answer per writing step, the equation forms, the substitution at E and the diagrams. Independent coordinate checks on all three figures confirm the circle, bisector, tangent and final triangle. Registration, play tests, simulator testing and Tunisian teacher review remain pending.

## Tutor notes

Use the separate GeometryCanvas example with J(1, −2), P(0, −6), Q(2, 2), K(5, −3) and F(6, 1). Its circle has squared radius 17.

- **gan4Q1a.** On GeometryCanvas, follow PQ through J. Compare the matching ticks and explain why halving the diameter divides its square by four.
- **gan4Q1b.** On GeometryCanvas, compare JP and JK. In the example (x − 1)² + (y + 2)² = 17 becomes x² + y² − 2x + 4y − 12 = 0. Test P to catch a missed constant.
- **gan4Q2a.** Trace the diameter PQ and the inscribed angle PKQ on GeometryCanvas. Check JK² = 17 before using the right-angle theorem.
- **gan4Q2b.** Use GeometryCanvas to read the displacement (4, −1) from J to K. Test both points in x + 4y + 7 = 0. Keep the direction separate from the coefficients of the line.
- **gan4Q2c.** On GeometryCanvas, use the right-angle mark at J and the midpoint of PQ. Then compare KP and KQ. Their squared lengths are both 34.
- **gan4Q3a.** On GeometryCanvas the vector JK now serves as the normal to KF. Substitute K into 4x − y − 23 = 0. Point to the change in role from the earlier line.
- **gan4Q3b.** On GeometryCanvas F satisfies the tangent equation while JF² = 34 exceeds 17. Ask the student to keep the line and distance tests separate.
- **gan4Q3c.** On GeometryCanvas distinguish the square at K from the equal marks on JK and KF. The contact gives the angle, the two distance calculations give equal lengths and 17 + 17 = 34 checks the result.
