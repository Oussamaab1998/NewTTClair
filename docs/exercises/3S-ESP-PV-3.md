# 3s-esp-pv-3 — Exercice 3 : équation d'un plan par AB ∧ AC, projeté, volume et ensemble de points

Batch 5, exercise 5. Version `3s-esp-pv-3-0.1.0`. Subject `analysis`. Paper number 3. Teacher review remains pending.

3ème année — Géométrie dans l’espace, Mathématiques et Sciences techniques

- Chapter: `3s-st.produit-vectoriel-mixte`
- All chapter placements — `3s-st.produit-vectoriel-mixte`, `3s-m.droites-plans-sphere`
- Section — shared across the listed tracks, with the section field omitted

## Stage 0 — Paper and board plan

The [reference script](3s/3s-espace/check_produit_vectoriel.py) passed 4,145 checks across its source file. The worked solutions below agree with the reference. M₀ is written M0 in input. The cross product is bilinear. Subtracting the particular solution gives a line through M₀. The board accepts a new parameter or the opposite direction. The final substitution leaves the nonzero constant 4.

## Exercice 3 — Équation d'un plan, distance et ensemble de points

L'espace est muni d'un repère orthonormé direct (O, i, j, k). On considère les points

    A(1, 1, 0)      B(2, 0, 1)      C(0, 3, 1)

1. a) Calculer vec(AB) ∧ vec(AC). En déduire que A, B et C définissent un plan.
   b) Calculer l'aire du triangle ABC.
2. On pose n = vec(AB) ∧ vec(AC).
   a) Montrer qu'un point M appartient au plan (ABC) si et seulement si n·vec(AM) = 0.
   b) En déduire qu'une équation cartésienne du plan (ABC) est 3x + 2y − z − 5 = 0.
3. Soit E(2, 3, −1).
   a) Vérifier que E n'appartient pas au plan (ABC).
   b) Déterminer les coordonnées du projeté orthogonal K de E sur le plan (ABC), puis la distance EK.
   c) Calculer le volume du tétraèdre ABCE.
4. Soit w le vecteur w(1, 2, 1) et Γ l'ensemble des points M de l'espace tels que vec(AB) ∧ vec(AM) = w.
   a) Vérifier que vec(AB)·w = 0.
   b) Montrer que le point M₀(1, 2, −2) appartient à Γ.
   c) Montrer que M ∈ Γ ⟺ vec(AB) ∧ vec(M₀M) = 0. En déduire la nature de Γ et en donner une représentation paramétrique.
   d) Montrer que Γ est strictement parallèle au plan (ABC).

## Student work

Each board includes a reading prompt, a plan, worked steps, a final check, a recipe and two independent practice questions. The table shows one accepted path.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1.a | pv3Q1a | `sp_values` | `Pick AB=(1;-1;1)` → `Write vec(AB)^^vec(AC)=(-3;-2;1)` → `Pick A, B et C définissent un plan unique.` |
| 1.b | pv3Q1b | `sp_values` | `Pick N/2` → `Write sqrt(9+4+1)/2=sqrt(14)/2` → `Pick √14/2` |
| 2.a | pv3Q2a | `sp_values` | `Pick AB, AC` → `Write n.vec(AB)=-3+2+1=0` → `Write n.vec(AC)=3-4+1=0` → `Pick A et la normale non nulle n définissent un plan unique.` |
| 2.b | pv3Q2b | `sp_equations` | `Pick (x-1;y-1;z)` → `Write -3*(x-1)-2*(y-1)+z=0 ⇔ 3*x+2*y-z-5=0` → `Pick 3x+2y-z-5=0` |
| 3.a | pv3Q3a | `sp_values` | `Pick 1` → `Write 3*2+2*3-(-1)-5=8` → `Pick E est hors du plan.` |
| 3.b | pv3Q3b | `sp_values` | `Pick (2+3k;3+2k;-1-k)` → `Write K(2/7;13/7;-3/7)` → `Write EK=sqrt(144+64+16)/7=4*sqrt(14)/7` → `Pick 4√14/7` |
| 3.c | pv3Q3c | `sp_values` | `Pick EK` → `Write sqrt(14)/2*4*sqrt(14)/7/3=4/3` → `Pick V=4/3` |
| 4.a | pv3Q4a | `sp_values` | `Pick AB·w` → `Write vec(AB).w=1-2+1=0` → `Pick AB⊥w` |
| 4.b | pv3Q4b | `sp_values` | `Pick AM₀=(0;1;-2)` → `Write vec(AB)^^vec(AM0)=(1;2;1)=w` → `Pick M₀∈Γ` |
| 4.c | pv3Q4c | `sp_equations` | `Pick Une droite par M₀ de direction AB.` → `Write x=1+t ; y=2-1*t ; z=-2+t` → `Pick AB∧M₀M=0` |
| 4.d | pv3Q4d | `sp_values` | `Pick 3-2-1` → `Write 3*(1+t)+2*(2-t)-(-2+t)-5=4` → `Pick La droite est strictement parallèle au plan.` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| pv3Q1a | On a AB = (1, −1, 1) et AC = (−1, 2, 1). Alors AB∧AC = (−1 − 2, −1 − 1, 2 − 1) = (−3, −2, 1). Ce vecteur est non nul, donc A, B et C ne sont pas alignés et définissent un plan. | the two equal displacements from U to V and from V to W and the three perpendicular segments from U and the two triangular halves of UVTW |
| pv3Q1b | Le carré de la norme vaut (−3)² + (−2)² + 1² = 14. L’aire du triangle ABC est la moitié de cette norme, soit √14 / 2. | the two triangular halves of UVTW |
| pv3Q2a | Le vecteur n est non nul, et n·AB = −3 + 2 + 1 = 0, n·AC = 3 − 4 + 1 = 0. Si M appartient à (ABC), AM est une combinaison de AB et AC, donc n·AM = 0. Réciproquement, si n·AM = 0 et M est hors du plan, AB, AC et AM forment une base. Le vecteur n serait orthogonal à toute combinaison des trois, donc à lui-même. Cela contredit ‖n‖² = 14. Ainsi M appartient à (ABC) si et seulement si n·AM = 0. | the three perpendicular segments from U |
| pv3Q2b | Pour M(x, y, z), on a AM = (x − 1, y − 1, z). La condition n·AM = 0 devient −3(x − 1) − 2(y − 1) + z = 0. En multipliant les deux membres par −1, on trouve 3x + 2y − z − 5 = 0. | the two equal displacements from U to V and from V to W and the three perpendicular segments from U |
| pv3Q3a | Avec E(2, 3, −1), le premier membre vaut 3 × 2 + 2 × 3 − (−1) − 5 = 8. Ce résultat est non nul, donc E n’appartient pas au plan (ABC). | the offset parallel segments TJ and UV |
| pv3Q3b | Écrivons EK = k(3, 2, −1). Alors K(2 + 3k, 3 + 2k, −1 − k). La substitution dans le plan donne 8 + 14k = 0, donc k = −4/7. Ainsi K(2/7, 13/7, −3/7). On vérifie (6 + 26 + 3)/7 − 5 = 0. Enfin EK = \|k\|√14 = 4√14/7. | the right triangle TUV with perpendicular leg TU |
| pv3Q3c | Le projeté K donne la hauteur EK relative à la base ABC. Le volume est (1/3) × (√14/2) × (4√14/7) = 4/3. | the base UVW and the perpendicular height UT |
| pv3Q4a | On calcule AB·w = 1 × 1 − 1 × 2 + 1 × 1 = 0. Le vecteur w est orthogonal à AB, condition nécessaire puisque AB∧AM est toujours orthogonal à AB. | the three perpendicular segments from U |
| pv3Q4b | AM₀ = (0, 1, −2). Le produit AB∧AM₀ vaut (2 − 1, 0 + 2, 1 − 0) = (1, 2, 1) = w. Donc M₀ appartient à Γ. | the two equal displacements from U to V and from V to W and the three perpendicular segments from U |
| pv3Q4c | Par bilinéarité, AB∧AM − AB∧AM₀ = AB∧(AM − AM₀) = AB∧M₀M. Puisque AB∧AM₀ = w, M appartient à Γ si et seulement si AB∧M₀M = 0. Comme AB est non nul, cela équivaut à M₀M = t AB pour un réel t. Γ est la droite passant par M₀ et parallèle à (AB), donnée par x = 1 + t, y = 2 − t, z = −2 + t avec t réel. | the offset parallel segments TJ and UV and the two equal displacements from U to V and from V to W |
| pv3Q4d | Pour un point de Γ, le premier membre du plan est 3(1 + t) + 2(2 − t) − (−2 + t) − 5 = 4. Cette constante ne s’annule jamais. La droite Γ, parallèle à (AB), ne rencontre donc pas le plan (ABC). Elle lui est strictement parallèle. | the offset parallel segments TJ and UV |

### Engine values

The following calls supply the integers in the paper, examples and practice statements. Input data use the identity function. The graphs check the expressions against their targets. Signs, division and radical notation remain in the formula.

| Key | Engine call | Integer |
| --- | --- | ---: |
| n0 | `fnAt(expr:x, 0)` | 0 |
| n1 | `fnAt(expr:x, 1)` | 1 |
| n2 | `fnAt(expr:x, 2)` | 2 |
| n3 | `fnAt(expr:x, 3)` | 3 |
| n4 | `fnAt(expr:x, 4)` | 4 |
| n5 | `fnAt(expr:x, 5)` | 5 |
| n6 | `fnAt(expr:x, 6)` | 6 |
| n7 | `fnAt(expr:x, 7)` | 7 |
| n8 | `fnAt(expr:3*2+2*3+1-5, 0)` | 8 |
| n9 | `fnAt(expr:x, 9)` | 9 |
| n12 | `fnAt(expr:3*4, 0)` | 12 |
| n13 | `fnAt(expr:3*7-2*4, 0)` | 13 |
| n14 | `fnAt(expr:9+4+1, 0)` | 14 |
| n21 | `fnAt(expr:x, 21)` | 21 |
| n22 | `fnAt(expr:x, 22)` | 22 |
| n23 | `fnAt(expr:x, 23)` | 23 |
| n24 | `fnAt(expr:x, 24)` | 24 |
| n25 | `fnAt(expr:x, 25)` | 25 |
| n26 | `fnAt(expr:2*13, 0)` | 26 |
| n27 | `fnAt(expr:x, 27)` | 27 |
| n28 | `fnAt(expr:x, 28)` | 28 |
| n29 | `fnAt(expr:x, 29)` | 29 |
| n30 | `fnAt(expr:x, 30)` | 30 |
| n31 | `fnAt(expr:x, 31)` | 31 |
| n34 | `fnAt(expr:x, 34)` | 34 |
| n35 | `fnAt(expr:7*5, 0)` | 35 |
| n36 | `fnAt(expr:x, 36)` | 36 |
| n37 | `fnAt(expr:x, 37)` | 37 |
| n38 | `fnAt(expr:x, 38)` | 38 |
| n39 | `fnAt(expr:x, 39)` | 39 |
| n40 | `fnAt(expr:x, 40)` | 40 |
| n41 | `fnAt(expr:x, 41)` | 41 |
| n42 | `fnAt(expr:x, 42)` | 42 |
| n43 | `fnAt(expr:x, 43)` | 43 |
| n44 | `fnAt(expr:x, 44)` | 44 |
| n49 | `fnAt(expr:x, 49)` | 49 |
| n224 | `fnAt(expr:144+64+16, 0)` | 224 |

### Board computations

| Question | Engine expressions and targets |
| --- | --- |
| pv3Q1a | `vec(AB)^^vec(AC) → (-3;-2;1)` |
| pv3Q1b | `norm(vec(AB)^^vec(AC))/2 → sqrt(14)/2` |
| pv3Q2a | `n.vec(AB) → 0` · `n.vec(AC) → 0` |
| pv3Q2b | `plane → 3*x+2*y-z-5=0` |
| pv3Q3a | `3*2+2*3-(-1)-5 → 8` |
| pv3Q3b | `K → (2/7;13/7;-3/7)` · `EK → 4*sqrt(14)/7` |
| pv3Q3c | `norm(vec(AB)^^vec(AC))*EK/6 → 4/3` |
| pv3Q4a | `vec(AB).w → 0` |
| pv3Q4b | `vec(AB)^^vec(AM0) → w` |
| pv3Q4c | `x=1+t ; y=2-t ; z=-2+t` |
| pv3Q4d | `3*(1+t)+2*(2-t)-(-2+t)-5 → 4` |

## Teaching decisions and engine boundaries

Use SolidViewer for points and segments only. The explanatory models use their own points and remain read-only. The actual board permits point selection. The equations and the written solution describe the planes and any curved surfaces or sections.

The space engine evaluates expressions and supported geometric claims. Where the claim grammar cannot parse a sentence, the board uses a multiple-choice conclusion backed by the calculation and separate mathematical tests. No new component or deferred question is needed.

## Review

The play suite checks wrong answers, recovery, the help path and both practice variants. The content suite checks models, prepared questions, misconception links and reference calculations. Registration in the shared catalogue, a simulator run and a teacher’s reading remain separate.

## Tutor notes

- **pv3Q1a** — A direct orthonormal frame fixes the signs. Nonzero is the only property needed for the last inference. Use SolidViewer to show the two equal displacements from U to V and from V to W and the three perpendicular segments from U and the two triangular halves of UVTW.

- **pv3Q1b** — Distinguish the square of the norm from the norm, then halve the area of the parallelogram. Use SolidViewer to show the two triangular halves of UVTW.

- **pv3Q2a** — Check the converse separately. A vector orthogonal to an entire basis must vanish. Use SolidViewer to show the three perpendicular segments from U.

- **pv3Q2b** — Multiplication by minus one affects the constant as well as the normal. Use SolidViewer to show the two equal displacements from U to V and from V to W and the three perpendicular segments from U.

- **pv3Q3a** — The residual is signed. It is not the distance to the plane. Use SolidViewer to show the offset parallel segments TJ and UV.

- **pv3Q3b** — Accept intermediate equations for k. Its negative sign locates K but never makes EK negative. Use SolidViewer to show the right triangle TUV with perpendicular leg TU.

- **pv3Q3c** — The two roots multiply to fourteen. The factor one half is already in the base area. Use SolidViewer to show the base UVW and the perpendicular height UT.

- **pv3Q4a** — The dot product is a necessary check. The next item supplies a witness. Use SolidViewer to show the three perpendicular segments from U.

- **pv3Q4b** — M0 is the board spelling of M₀. Check both the direction and the sign of the product. Use SolidViewer to show the two equal displacements from U to V and from V to W and the three perpendicular segments from U.

- **pv3Q4c** — A cross product of zero allows any scalar multiple, including zero. Keep one shared parameter. Use SolidViewer to show the offset parallel segments TJ and UV and the two equal displacements from U to V and from V to W.

- **pv3Q4d** — A vanished coefficient only proves parallelism in direction. The remaining nonzero constant excludes inclusion. Use SolidViewer to show the offset parallel segments TJ and UV.
