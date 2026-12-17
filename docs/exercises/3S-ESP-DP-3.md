# 3s-esp-dp-3 — Exercice 4 : une famille de plans P_m contenant une même droite

Batch 6, exercise 4. Version `3s-esp-dp-3-0.1.0`. Subject `analysis`. Paper number 4. Teacher review remains pending.

3ème année, tome 2 — Droites et plans, Mathématiques, Sciences expérimentales et Sciences techniques

- Chapter: `3s-m.droites-plans-sphere`
- All chapter placements — `3s-m.droites-plans-sphere`, `3s-se.droites-et-plans`, `3s-st.droites-et-plans-de-l-espace`
- Section — shared across the listed tracks, with the section field omitted

## Stage 0 — Paper and board plan

The [reference script](3se/check_t2_ch07.py) passed 25,110 checks across its source file. The worked solutions below agree with the reference. The printed parameters α and β may be entered as a and b in the value lines. U and V mark D at zero and one. F and H mark Δ at zero and one. Board 2.b keeps a and m free. Split 3.b before dividing by m + 2. One board verifies the quotient by substitution for the regular case. The other substitutes the exceptional value first. The final plane accepts nonzero multiples.

## Exercice 4 — Une famille de plans contenant une même droite

L'espace est muni d'un repère cartésien (O, i, j, k). Pour tout réel m, on note P_m l'ensemble des points M(x, y, z) tels que

    (1 + m)x + (1 − m)y + mz − 2 = 0

1. Montrer que, pour tout réel m, P_m est un plan.
2. On considère les plans Q₁ : x + y − 2 = 0 et Q₂ : x − y + z = 0.
   a) Montrer que Q₁ et Q₂ sont sécants suivant une droite D, et que D admet la représentation paramétrique x = α, y = 2 − α, z = 2 − 2α (α ∈ ℝ).
   b) Montrer que, pour tout réel m, la droite D est contenue dans le plan P_m.
   c) Montrer que le plan Q₂ contient D mais n'est aucun des plans P_m.
3. Soit Δ la droite de représentation paramétrique x = 1 + β, y = β, z = 1 + β (β ∈ ℝ).
   a) Montrer que les droites D et Δ ne sont pas coplanaires.
   b) Selon les valeurs de m, déterminer l'intersection de Δ et de P_m.
4. Soit E(1, 0, 3).
   a) Vérifier que E n'appartient pas à D.
   b) Déterminer m pour que P_m passe par E. En déduire une équation cartésienne du plan contenant la droite D et le point E.

## Student work

Each board includes a reading prompt, a plan, worked steps, a final check, a recipe and two independent practice questions. The table shows one accepted path.

| Paper | Question | Template | Ordered choices and lines |
| --- | --- | --- | --- |
| 1 | dp3Q1 | `sp_values` | `Pick (1+m;1-m;m)` → `Write (1+m)+(1-m)=2` → `Pick C’est un plan pour tout réel m.` |
| 2.a | dp3Q2a | `sp_equations` | `Pick Les triplets ne sont pas proportionnels.` → `Write (2-a)-a-(2-2*a)=0` → `Write x=α ; y=2-α ; z=2-2*α` → `Pick V(1;1;0)` |
| 2.b | dp3Q2b | `sp_values` | `Pick (x+y-2)+m(x-y+z)` → `Write (1+m)*a+(1-m)*(2-a)+m*(2-2*a)-2=0` → `Pick D⊂P_m` |
| 2.c | dp3Q2c | `sp_values` | `Pick O∈Q_2` → `Write (1+m)*0+(1-m)*0+m*0-2=-2` → `Pick Q₂ contient D et reste distinct de tous les P_m.` |
| 3.a | dp3Q3a | `sp_values` | `Pick Les directions ne sont pas proportionnelles.` → `Write b=1/2` → `Write a=3/2` → `Write 2-2*(3/2)-(1+1/2)=-5/2` → `Pick Les droites ne sont pas coplanaires.` |
| 3.b (1) | dp3Q3b1 | `sp_values` | `Pick (m+2)b+2m-1` → `Write 0-2=-2` → `Write (m+2)*((1-2*m)/(m+2))+2*m-1=0` → `Pick β=(1-2m)/(m+2)` |
| 3.b (2) | dp3Q3b2 | `sp_values` | `Pick m=-2` → `Write (-2+2)*b+2*(-2)-1=-5` → `Pick Δ est strictement parallèle à P₋₂.` |
| 4.a | dp3Q4a | `sp_values` | `Pick a=1` → `Write 2-1=1` → `Pick E est hors de D.` |
| 4.b | dp3Q4b | `sp_equations` | `Pick 4m-1=0` → `Write m=1/4` → `Write 5*x+3*y+z-8=0` → `Pick 5x+3y+z-8=0` |

## Mathematical checks and pictures

| Question | Deciding fact from the reference | SolidViewer example |
| --- | --- | --- |
| dp3Q1 | Les coefficients de x, y et z sont 1 + m, 1 − m et m. La somme des deux premiers vaut toujours 2. Ils ne peuvent donc pas être tous nuls. P_m est un plan pour tout réel m. | the common edge UV of the triangles UVW and UVT |
| dp3Q2a | Les triplets de coefficients ne sont pas proportionnels, donc les plans sont sécants. En posant x = α, on obtient y = 2 − α puis z = y − x = 2 − 2α. Leur intersection D est donnée par x = α, y = 2 − α et z = 2 − 2α pour α réel. | the three perpendicular segments from U and the common edge UV of the triangles UVW and UVT and the two equal displacements from U to V and from V to W |
| dp3Q2b | Sur D, x + y − 2 et x − y + z sont tous deux nuls. Le membre de gauche de P_m est (x + y − 2) + m(x − y + z). Il est donc nul pour tout α et tout m. D est contenue dans chaque P_m. | the common edge UV of the triangles UVW and UVT and the offset parallel segments TJ and UV |
| dp3Q2c | Par définition, D est dans Q₂. Le point O vérifie x − y + z = 0. Dans P_m, le membre de gauche en O vaut toujours −2. Donc Q₂ contient D mais ne coïncide avec aucun P_m. | the common edge UV of the triangles UVW and UVT and the offset parallel segments TJ and UV |
| dp3Q3a | Les directions (1, −1, −2) et (1, 1, 1) ne sont pas proportionnelles. Avec a = α et b = β, un point commun imposerait a = 1 + b et 2 − a = b, soit b = 1/2 et a = 3/2. Les cotes −1 et 3/2 diffèrent. Les droites ne sont ni sécantes ni parallèles, donc elles ne sont pas coplanaires. | the opposite edges UV and WT of the tetrahedron and the base UVW and the perpendicular height UT |
| dp3Q3b1 | Sur Δ on obtient (1 + m)(1 + β) + (1 − m)β + m(1 + β) − 2 = (m + 2)β + 2m − 1. Si m ≠ −2, il y a un unique point commun (1 + β, β, 1 + β) avec β = (1 − 2m)/(m + 2). | the segment JT crossing the model plane at U |
| dp3Q3b2 | Pour m = −2, la condition devient 0 × β − 5 = 0, impossible. La droite Δ est strictement parallèle à P₋₂. Il n’y a aucun point commun. | the segment JT crossing the model plane at U and the offset parallel segments TJ and UV |
| dp3Q4a | Pour x = 1, on doit avoir α = 1. Le point correspondant est V(1, 1, 0). Son ordonnée diffère de celle de E(1, 0, 3), donc E est hors de D. | the two equal displacements from U to V and from V to W and the offset parallel segments TJ and UV |
| dp3Q4b | En E, l’équation donne 1 + m + 3m − 2 = 0, soit m = 1/4. On multiplie toute l’équation par 4. Le plan 5x + 3y + z − 8 = 0 contient D et E. Il est unique puisque E est hors de D. | the offset parallel segments TJ and UV and the base UVW and the perpendicular height UT and the common edge UV of the triangles UVW and UVT and the three perpendicular segments from U |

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
| n8 | `fnAt(expr:2*4, 0)` | 8 |
| n20 | `fnAt(expr:x, 20)` | 20 |
| n21 | `fnAt(expr:x, 21)` | 21 |
| n22 | `fnAt(expr:x, 22)` | 22 |
| n23 | `fnAt(expr:x, 23)` | 23 |
| n24 | `fnAt(expr:x, 24)` | 24 |
| n26 | `fnAt(expr:x, 26)` | 26 |
| n28 | `fnAt(expr:x, 28)` | 28 |
| n33 | `fnAt(expr:x, 33)` | 33 |
| n34 | `fnAt(expr:x, 34)` | 34 |
| n35 | `fnAt(expr:x, 35)` | 35 |
| n36 | `fnAt(expr:x, 36)` | 36 |
| n37 | `fnAt(expr:x, 37)` | 37 |
| n38 | `fnAt(expr:x, 38)` | 38 |
| n39 | `fnAt(expr:x, 39)` | 39 |
| n41 | `fnAt(expr:x, 41)` | 41 |

### Board computations

| Question | Engine expressions and targets |
| --- | --- |
| dp3Q1 | `(1+m)+(1-m) → 2` |
| dp3Q2a | `(2-a)-a-(2-2*a) → 0` · `x=α ; y=2-α ; z=2-2*α` |
| dp3Q2b | `(1+m)*a+(1-m)*(2-a)+m*(2-2*a)-2 → 0` |
| dp3Q2c | `(1+m)*0+(1-m)*0+m*0-2 → -2` |
| dp3Q3a | `b → 1/2` · `a → 3/2` · `2-2*(3/2)-(1+1/2) → -5/2` |
| dp3Q3b1 | `0-2 → -2` · `(m+2)*((1-2*m)/(m+2))+2*m-1 → 0` |
| dp3Q3b2 | `(-2+2)*b+2*(-2)-1 → -5` |
| dp3Q4a | `2-1 → 1` |
| dp3Q4b | `m → 1/4` · `plane → 5*x+3*y+z-8=0` |

## Teaching decisions and engine boundaries

SolidViewer shows the solid when given, the named points and the relevant segments. The explanatory models use their own points and remain read-only. The actual board permits point selection. The equations and the written solution describe the planes and intersections.

The space engine evaluates expressions and supported geometric claims. Where the claim grammar cannot parse a sentence, the board uses a multiple-choice conclusion backed by the calculation and separate mathematical tests. No new component or deferred question is needed.

## Review

The play suite checks wrong answers, recovery, the help path and both practice variants. The content suite checks models, prepared questions, misconception links and reference calculations. Registration in the shared catalogue, a simulator run and a teacher’s reading remain separate.

## Tutor notes

- **dp3Q1** — Adding the first two coefficients avoids a case split. U and V are sample points common to the family. Use SolidViewer to show the common edge UV of the triangles UVW and UVT.

- **dp3Q2a** — The auxiliary points U and V correspond to zero and one. Any equivalent parametrisation describes the same line. Use SolidViewer to show the three perpendicular segments from U and the common edge UV of the triangles UVW and UVT and the two equal displacements from U to V and from V to W.

- **dp3Q2b** — Use a and m as independent letters. A numerical example cannot prove inclusion. Use SolidViewer to show the common edge UV of the triangles UVW and UVT and the offset parallel segments TJ and UV.

- **dp3Q2c** — A single point common to one plane and absent from every other plane separates them. Use SolidViewer to show the common edge UV of the triangles UVW and UVT and the offset parallel segments TJ and UV.

- **dp3Q3a** — Use separate parameters. The diagram labels the two lines UV and FH. Use SolidViewer to show the opposite edges UV and WT of the tetrahedron and the base UVW and the perpendicular height UT.

- **dp3Q3b1** — The engine checks the residual after substitution. The restriction on the denominator is explicit. Use SolidViewer to show the segment JT crossing the model plane at U.

- **dp3Q3b2** — A zero coefficient is insufficient for inclusion. Inspect the remaining constant. Use SolidViewer to show the segment JT crossing the model plane at U and the offset parallel segments TJ and UV.

- **dp3Q4a** — One incompatible coordinate settles nonmembership. Use SolidViewer to show the two equal displacements from U to V and from V to W and the offset parallel segments TJ and UV.

- **dp3Q4b** — All terms scale together, including the offset. Use the earlier exclusion of E from D for uniqueness. Use SolidViewer to show the offset parallel segments TJ and UV and the base UVW and the perpendicular height UT and the common edge UV of the triangles UVW and UVT and the three perpendicular segments from U.
