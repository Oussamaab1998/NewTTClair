# 1ère · Activités dans un repère · De la droite au losange

**1s-repere-1** · analysis · exercise 1 · 1s-repere-1-0.1.0 · reviewed false

[Paper and correction](1s/CH06_ACTIVITES_REPERE.md) · [Exact chapter checker](1s/check_ch06.py) · [Authoring package](../content/other-ai-test/batch4/1_1s-repere-1/2_SOURCE.md)

## Stage 0

Common programme for 1ère, chapter `1s.activites-dans-un-repere`. Omit the section field. No engine or registry changes are needed. Use the batch defaults. The warm-up covers abscissas, midpoint, components and distance. Work in units of OI on the line. Begin again in an orthonormal plane for Part B. No determinant or line equation is needed.

Split 1.a between computation and PointPlacer, 2.a between signed coefficients and their ratio, and 5.a between sides and diagonals. H denotes Ω on the keypad. Keep the four vertices in cyclic order. Figures omit S and H until the corresponding calculation is done. The first and last choices frame each written calculation.

## Exercice 1 — Abscisses, coordonnées, composantes, distances

### Partie A

La droite Δ est munie d'un repère cartésien (O, vec(OI)) tel que OI = 1. On considère les points A, B et C de Δ définis par :

    x_A = −3,     vec(AB) = 4 vec(OI),     vec(BC) = −(3/2) vec(AB)

1. a) Calculer les abscisses x_B et x_C, puis placer les points A, B et C.
   b) Calculer les distances AB, AC et BC. Le point A appartient-il au segment [BC] ?
2. On note K le milieu du segment [BC].
   a) Calculer l'abscisse de K. Exprimer vec(KA) et vec(KB) en fonction de vec(OI), puis déterminer le réel k tel que vec(KA) = k vec(KB).
   b) Déterminer les points M de Δ tels que KM = 3. Que remarque-t-on ?

### Partie B

Le plan est muni d'un repère orthonormé (O, vec(OI), vec(OJ)). On considère les points

    P(−1, −2),   Q(3, −1),   R(4, 3)

3. Calculer les composantes des vecteurs vec(PQ) et vec(QR). Ces vecteurs sont-ils colinéaires ? Les points P, Q et R sont-ils alignés ?
4. a) Déterminer les coordonnées du point S tel que PQRS soit un parallélogramme.
   b) Calculer les coordonnées du centre Ω de ce parallélogramme.
5. a) Calculer les distances PQ, QR, PR et QS.
   b) En déduire que PQRS est un losange, et que ce n'est pas un carré.
   c) Calculer l'aire du losange PQRS.
6. Soit x un réel et T le point de coordonnées (x, 8).
   a) Déterminer x pour que les points P, R et T soient alignés.
   b) Pour cette valeur de x, montrer que R est le milieu de [PT].

## Boards and dependencies

| Board | Earlier boards | Template and student actions | Deciding fact |
|---|---|---|---|
| rp1Q1ai | — | `num_power` · Pick Relier déplacement et départ → Write Passer de A à B → Write Repartir de B → Pick Contrôler le sens | Use directed displacements. Multiply by AB in units of OI before adding the displacement to the abscissa of B. |
| rp1Q1aii | 1ai | `curve_draw` · Pick Lire la graduation → Write Marquer les trois points → Pick Vérifier la position commune | Use the graduated line. B falls on I. Identify the left-to-right order. |
| rp1Q1b | 1ai | `num_power` · Pick Choisir la règle de distance → Write Mesurer AB → Write Mesurer AC → Write Mesurer BC → Pick Comparer les distances | Use larger minus smaller for each distance. Check AB + AC = BC before deciding whether A lies on the segment. |
| rp1Q2ai | 1ai | `num_power` · Pick Identifier les extrémités → Write Prendre la moyenne → Write Aller de K à A → Write Aller de K à B → Pick Revenir aux deux vecteurs | Find K, then the signed coefficients of KA and KB along OI. Keep their opposite signs. |
| rp1Q2aii | 2ai | `fn_equiv` · Pick Remplacer les deux vecteurs → Write Isoler le multiplicateur → Pick Tester dans l’égalité | Read −1 = 3k from the last two coefficients. Check the sign and the order of the ratio. |
| rp1Q2b | 2ai, 1ai | `fn_equiv` · Pick Traduire la distance → Write Explorer les deux sens → Pick Identifier les points | Read both directions from K. Identify the two solutions as C and B. |
| rp1Q3 | — | `repere_values` · Pick Ordonner les soustractions → Write Lire le déplacement de P à Q → Write Lire le déplacement de Q à R → Pick Comparer les multiplicateurs | Start a new figure. Compare both scale factors from PQ to QR, 1/4 and 4. Conclude non-collinearity and non-alignment. |
| rp1Q4a | 3 | `repere_values` · Pick Choisir le côté orienté → Write Ajouter le déplacement → Pick Vérifier avec l’autre paire | Use PS = QR as vectors. Require x + 1 = 1 and y + 2 = 4 before giving S. |
| rp1Q4b | 4a | `repere_values` · Pick Choisir une diagonale → Write Faire les deux moyennes → Pick Contrôler sur l’autre diagonale | Call Ω H on the board. Take the midpoint of PR and cross-check with QS. |
| rp1Q5ai | 3 | `repere_values` · Pick Relier longueur et composantes → Write Mesurer le côté PQ → Write Mesurer le côté QR → Pick Comparer les longueurs | Use the two component pairs separately. Keep the name of each side on its own line. |
| rp1Q5aii | 4a | `repere_values` · Pick Repérer les deux déplacements → Write Mesurer PR → Write Mesurer QS → Pick Classer les diagonales | Compute the two diagonal lengths in exact form. Compare them. |
| rp1Q5b | 5ai, 5aii | `geo_claims` · Pick Choisir un critère sur les côtés → Write Nommer la figure → Pick Écarter le cas particulier | Use adjacent equal sides in a parallelogram. Rule out the square by the unequal diagonals. |
| rp1Q5c | 5b, 5aii | `num_exact` · Pick Choisir la formule d’aire → Write Simplifier le produit → Pick Préciser l’unité | Use half the product of the diagonals. Give square units. |
| rp1Q6a | — | `fn_equiv` · Pick Comparer les composantes verticales → Write Passer à la composante horizontale → Pick Contrôler la proportionnalité | Compare PT = (x+1,10) with PR = (5,5). Require k = 2 from the second component before solving the first. |
| rp1Q6b | 6a | `repere_values` · Pick Fixer les extrémités → Write Obtenir la paire de coordonnées → Write Écrire la relation de milieu → Pick Justifier la conclusion | Check both coordinates of the midpoint of PT and identify it with R. |

## Exact checks

The engine evaluates integer entries with `countExpr`. The board templates check the signed expressions, pairs, fractions and radicals. The independent chapter checker uses rational arithmetic and tests the possible positions on the line.

| Quantity | Calculation | Result |
|---|---|---|
| B, C | −3 + 4 and 1 − (3/2) × 4 | 1 and −5 |
| Lengths | 1 − (−3), −3 − (−5), 1 − (−5) | 4 + 2 = 6 |
| Midpoint and coefficients | (1 − 5)/2, −3 + 2, 1 + 2 | −2, −1, 3 |
| Ratio and level set | 3k = −1 and x = −2 ± 3 | −1/3 and {−5, 1} |
| Components | Q − P and R − Q | (4, 1) and (1, 4), scale factors 1/4 and 4 |
| S and H | P + QR and midpoint of PR | (0, 2) and (3/2, 1/2) |
| Sides | √(16 + 1), √(1 + 16) | √17 each |
| Diagonals | √(25 + 25), √(9 + 9) | 5√2 and 3√2 |
| Area | 5√2 × 3√2 / 2 | 15 square units |
| Collinearity | (8 + 2)/(3 + 2) = 2, x + 1 = 10 | x = 9 |
| Midpoint | ((−1 + 9)/2, (−2 + 8)/2) | (4, 3) = R |

## Written submissions

| Board | Main question | Same structure | Twist |
|---|---|---|---|
| rp1Q1ai | `-3+4=1`<br>`1-3/2*4=-5` | `-4+6=2`<br>`2-1/2*6=-1` | `5-8=-3`<br>`-3+(-3/4)*(-8)=3` |
| rp1Q1aii | `A(-3) B(1) C(-5)` | `D(-6) E(-2) F(5)` | `D(4) E(0) F(-4)` |
| rp1Q1b | `1-(-3)=4`<br>`-3-(-5)=2`<br>`1-(-5)=6` | `2-(-6)=8`<br>`-1-(-6)=5`<br>`2-(-1)=3` | `4-(-3)=7`<br>`6-4=2`<br>`6-(-3)=9` |
| rp1Q2ai | `(1-5)/2=-2`<br>`-3-(-2)=-1`<br>`1-(-2)=3` | `(-3+5)/2=1`<br>`7-1=6`<br>`-3-1=-4` | `(7-1)/2=3`<br>`-4-3=-7`<br>`7-3=4` |
| rp1Q2aii | `k=-1/3` | `k=-3/2` | `k=1/3` |
| rp1Q2b | `S={-5;1}` | `S={-2;10}` | `S={-8;-4}` |
| rp1Q3 | `vec(PQ)=(3-(-1);-1-(-2))=(4;1)`<br>`vec(QR)=(4-3;3-(-1))=(1;4)` | `vec(AB)=(5;-2)`<br>`vec(BC)=(2;3)` | `vec(AB)=(-3;2)`<br>`vec(BC)=(-6;4)` |
| rp1Q4a | `S=(-1+1;-2+4)=(0;2)` | `D=(0;4)` | `D=(-3;1)` |
| rp1Q4b | `H=((-1+4)/2;(-2+3)/2)=(3/2;1/2)` | `I=(4;2)` | `I=(-3/2;-1/2)` |
| rp1Q5ai | `PQ=sqrt(4^2+1^2)=sqrt(17)`<br>`QR=sqrt(1^2+4^2)=sqrt(17)` | `AB=5`<br>`BC=5` | `AB=sqrt(13)`<br>`BC=2sqrt(5)` |
| rp1Q5aii | `PR=sqrt(5^2+5^2)=5sqrt(2)`<br>`QS=sqrt((-3)^2+3^2)=3sqrt(2)` | `AC=6`<br>`BD=4` | `AC=4sqrt(2)`<br>`BD=2sqrt(2)` |
| rp1Q5b | `PQRS losange` | `ABCD losange` | `ABCD rectangle` |
| rp1Q5c | `5sqrt(2)*3sqrt(2)/2=15` | `6*8/2=24` | `2sqrt(3)*6sqrt(3)/2=18` |
| rp1Q6a | `x=9` | `x=10` | `x=-4` |
| rp1Q6b | `R=((-1+9)/2;(-2+8)/2)=(4;3)`<br>`R = P*T` | `B=(1;4)`<br>`B = A*C` | `B=(-1;-2)`<br>`B = A*C` |

## Authoring checks

The 15 boards have 24 written or placement steps and 30 choices. All 54 steps have three levels of help in Tunisian Arabic and simple French, with three prepared questions each. The two practices per board have their own figures or inputs. The [authoring tests](../../src/content/help/1s-repere-1.test.ts) use [solution fixtures](../../src/content/fixtures/1s-repere-1.ts) to check the 72 main and practice submissions. They also check incorrect answers, error-specific feedback, links to earlier nodes, hidden points, equal lengths and independent coordinate calculations.

Stages 1–3 cover authoring only. Registration, the shared tutor notes, play tests, simulator testing and teacher review are pending.

## Tutor notes

- **rp1Q1ai** · PointPlacer shows U at −7, V at 5 and W at −13. Walk right by 12 and return by 18. Multiply the signed displacement and restart at the second point.
- **rp1Q1aii** · PointPlacer shows U, V and W at −7, 0 and 4. Count spaces from zero and explain how one graduation can carry two names. In the question B coincides with I.
- **rp1Q1b** · PointPlacer puts W between U and V. The two distances 6 and 5 add to 11. Test membership by adding lengths without requiring them to be equal.
- **rp1Q2ai** · PointPlacer shows W midway between −9 and 7, with Z to its left. Average the endpoints, then start both arrows at the midpoint. Keep the signs.
- **rp1Q2aii** · PointPlacer shows opposite displacements of −4 and 8. Compare the shorter one with the longer, then check the quotient by multiplication.
- **rp1Q2b** · PointPlacer shows positions at −9 and 3 exactly six units from −3. Start at the centre twice. Map both answers back to the original letters.
- **rp1Q3** · GeometryCanvas draws UV and VW with components (7, 2) and (−2, 7). Equal lengths can have different directions. Compare the factors needed on both axes.
- **rp1Q4a** · GeometryCanvas shows UVWZ. Carry VW from U without reversing it and verify ZW against UV. In the question solve both component equations for S.
- **rp1Q4b** · GeometryCanvas shows J at the intersection of two diagonals. Average opposite vertices, keep the half unit, and check against the other diagonal. H is the keypad name for Ω.
- **rp1Q5ai** · GeometryCanvas shows perpendicular displacements with the same sum of squares, 53. Each line needs its own side name. Distinguish the square from the length.
- **rp1Q5aii** · GeometryCanvas shows diagonal displacements (12, 12) and (−8, 8). Square the negative component with parentheses. Take a square factor out of each radical before comparing.
- **rp1Q5b** · GeometryCanvas draws a rhombus with diagonals 14 and 8. Use the parallelogram already proved and equal adjacent sides. Then show why unequal diagonals exclude a square.
- **rp1Q5c** · GeometryCanvas divides the same rhombus into four right triangles. Derive half the diagonal product and explain why multiplying the two identical radicals removes the radical sign. Give square units.
- **rp1Q6a** · GeometryCanvas shows a rise of 2 becoming 6. Apply that factor to the horizontal displacement. In the paper the factor is 2. Recover the abscissa by adding the starting abscissa.
- **rp1Q6b** · GeometryCanvas shows U, V and W with consecutive displacements (4, 5). Average both coordinates of U and W. The middle letter goes to the left of the equality in the star notation.
