# A6, Job 1: re-solve of unit `2s-tome1` (2ème Sciences / Technologie de l'informatique, tome 1)

Index: `docs/exercises/index/2s-tome1.json`. 27 exercises (9 chapters x 3), all `source: own`, none skipped. Date: 2026-12-07. Every statement was solved first without reading the corrigé, then compared. Numeric claims that were not obvious were recomputed in Python (exact fractions or floats, in the scratch folder).

## Counts per kind

| Kind | Count |
|---|---|
| WRONG | 0 |
| GAP | 2 |
| TOOL | 0 |
| STATEMENT | 4 |
| LEVEL | 2 |

Exercises with no finding: 20 of 27. All values, signs, sets and conclusions of the 27 corrigés agree with the independent solution (including the traps: the root 3 of P that is not in the domain, x = 30 refused in the enclosure diagonal, -2 removed from the domain of the square root, 8.29 and 21.71 not usable as limits, the two solutions of the digit questions).

---

## 2s-t1-ch01-1 (devoir) Radicaux, valeur absolue, comparaison, encadrements

nothing found

## 2s-t1-ch01-2 (basic) Radicaux et valeur absolue

nothing found

## 2s-t1-ch01-3 (hard) Radicaux emboîtés, équations, nombre d'or

STATEMENT: Q4b. «Calculer φ + 1/φ et vérifier le résultat de a) dans ce cas» does not say which x and y of Q4a to use. The expected link is x = φ, y = 1 (φ + 1/φ = φ/1 + 1/φ); a student can as well read x = φ, y = 1/φ (which gives φ² + 1/φ², another quantity). Suggested fix: «avec x = φ et y = 1».

## 2s-t1-ch02-1 (devoir) Trinôme : forme canonique, racines, signe, équations qui s'y ramènent

nothing found

## 2s-t1-ch02-2 (hard) Un enclos le long d'un mur

nothing found

(Borderline only: the exercise is long and fully guided, but optimisation is what A3 counts as «hard» for this chapter, so the level is kept.)

## 2s-t1-ch02-3 (basic) Équations, inéquation, somme et produit des racines

LEVEL: Q3b, third item (x₁³ + x₂³ without Δ, no hint). The A3 reading of the devoirs puts «Vérifier sans Δ, then x₁² + x₂², x₁³ + x₂³» at devoir level (5 of 16 papers); a basic exercise should not ask for the S³ − 3PS identity unaided. Borderline, not clear-cut. Suggested fix: give the identity as a hint, or keep the exercise and re-tag it devoir.

## 2s-t1-ch03-1 (devoir) Racine, factorisation, signe, fonction rationnelle

nothing found

## 2s-t1-ch03-2 (basic) Racine évidente, factorisation, signe

nothing found

## 2s-t1-ch03-3 (hard) Racines communes, fonction rationnelle, domaine d'une racine carrée

GAP: Q2 (corrigé). «P et Q sont divisibles par (x − 2)(x + 2) = x² − 4» is stated, not justified. A teacher asks for it: P = (x − 2)P₁, then P(−2) = 0 and −2 − 2 ≠ 0 give P₁(−2) = 0, so P₁ = (x + 2)P₂ (the manual only gives factorisation by one (x − α)). Same for Q.

## 2s-t1-ch04-1 (devoir) Critères de divisibilité, restes, diviseurs communs

STATEMENT: Q2b. «Déterminer les chiffres a et b» reads as one answer, but there are two pairs: (a, b) = (7, 2) and (3, 6). The corrigé gives both. Suggested fix: «Déterminer tous les couples (a, b)».

## 2s-t1-ch04-2 (basic) Chiffres inconnus, restes, divisibilité

STATEMENT: Q1. Same as ch04-1 Q2b: «Déterminer les chiffres a et b» but there are two pairs, (7, 0) and (2, 5).

## 2s-t1-ch04-3 (hard) Un diviseur de 17, n⁵ − n, restes imposés

GAP: Q1b (corrigé). The parenthesis «(avec n ≥ 4, puisque n − 4 = 6a − 17(n + 2) est un multiple de 17 et que n − 4 ≥ −4)» states n ≥ 4 as if it were a premise. The valid reasoning is: n − 4 is a multiple of 17 and n − 4 ≥ −4 > −17, so n − 4 ≥ 0, hence n − 4 = 17k with k ≥ 0. The result is right; the wording runs backwards.

## 2s-t1-ch05-1 (hard) Règles du calcul vectoriel, parallélisme, alignement

LEVEL: tagged hard, but every step is guided and uses the standard toolbox (Chasles, definition of E and F by a vector relation, midline, parallelogram rule, coordinates and determinants). It is long (5 questions, 10 parts) rather than hard, and not harder than 2s-t1-ch05-2 (devoir). Suggested fix: re-tag devoir, or leave one step open. Soft finding.

## 2s-t1-ch05-2 (devoir) Dans un repère orthonormé : carré, orthogonalité, point d'intersection

nothing found

## 2s-t1-ch05-3 (basic) Base, composantes, colinéarité et orthogonalité avec un paramètre

nothing found

## 2s-t1-ch06-1 (hard) Barycentre de deux points, réduction, ensembles de points

nothing found

## 2s-t1-ch06-2 (devoir) Concours et alignement dans un triangle

nothing found

## 2s-t1-ch06-3 (basic) Construire un barycentre, puis deux ensembles de points

nothing found

## 2s-t1-ch07-1 (devoir) Images de points et de droites, reconnaître une translation

nothing found

## 2s-t1-ch07-2 (hard) Lieu géométrique et construction à l'aide d'une translation

nothing found

## 2s-t1-ch07-3 (basic) Images d'un point, d'une droite et d'un cercle

nothing found

## 2s-t1-ch08-1 (hard) Image d'un triangle, centre d'une homothétie, application définie par un barycentre

nothing found

## 2s-t1-ch08-2 (basic) Rapport d'une homothétie, images d'un triangle

nothing found

## 2s-t1-ch08-3 (devoir) Application définie par une relation vectorielle, lieux géométriques

nothing found

## 2s-t1-ch09-1 (devoir) Radians, images par une rotation, carré inscrit dans un carré

STATEMENT: Q2c. The «On rappelle que…» defines rotations only for an angle α of ]0, π[, but the rotation that sends A to C has angle π (it is the central symmetry, and «sens direct or indirect» has no meaning for it). The corrigé relies on the manual's remark «l'angle π donne la symétrie centrale», which the statement does not recall. Suggested fix: add «pour α = π, la rotation est la symétrie centrale» to the recall, or reword Q2c («Quelle transformation envoie A sur C ?»).

## 2s-t1-ch09-2 (hard) Deux triangles équilatéraux : longueurs égales, triangle des milieux, lieu géométrique

nothing found

## 2s-t1-ch09-3 (basic) Images dans un hexagone régulier

nothing found

---

## Side notes (not findings, outside the five kinds)

- `docs/exercises/2sc/README.md` is out of date: it still says «38 exercices… 2 par chapitre» and lists the old second exercises («Un terrain triangulaire», «Codes à trois chiffres», «Deux cercles tangents», and so on) that A5 replaced; its «Relecture» line describes the old set.
- Notation for the image of a figure is not uniform: ch07-3 introduces t⟨𝓕⟩ (the form found in the devoirs), but ch07-1 corrigé writes t((AB)) and ch07-2 corrigé t(𝒞); ch09-3 corrigé uses r⟨…⟩. Cosmetic.
