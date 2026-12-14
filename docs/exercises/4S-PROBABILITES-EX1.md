# 4s-probabilites-ex1

- Index id: `4s-ps-proba-1` (batch D3, `docs/content/D_BATCH3.md`), question prefix `pf1`.
- Chapters: `4s-m.probabilites` (first), `4s-se.probabilites-ensemble-fini`, `4s-st.probabilites-ensemble-fini`. Shared exercise (D128): no `section` in the JSON.
- Subject: probability
- Source: our own exercise, `docs/exercises/4s/4s-probabilites-statistiques/PROBABILITES.md#exercice-1` (check script `check_probabilites.py`: all 35 checks pass).
- Structure copied from `4s-probabilites-ex2` (pack M pilot, generators of session pm2).
- Stage: 0 to 3.

## Stage 0: the plan

### The exercise, as printed

Une usine fabrique des pièces sur deux chaînes A et B. La chaîne A produit 70 % des pièces et la chaîne B produit le reste. On sait que 4 % des pièces fabriquées par la chaîne A sont défectueuses et que 6 % des pièces fabriquées par la chaîne B sont défectueuses.

On prélève au hasard une pièce dans la production d'une journée. On note les événements : A : « la pièce provient de la chaîne A » ; B : « la pièce provient de la chaîne B » ; D : « la pièce est défectueuse ».

1) Recopier et compléter l'arbre pondéré.
2) a) Calculer la probabilité que la pièce provienne de la chaîne A et soit défectueuse. b) Montrer que p(D) = 0,046.
3) La pièce prélevée est défectueuse. Quelle est la probabilité qu'elle provienne de la chaîne B ? (valeur exacte puis arrondi à 10⁻³)
4) Les événements A et D sont-ils indépendants ? Justifier.
5) Calculer p(A/D̄). On donnera l'arrondi à 10⁻³.

`statement` = the two first paragraphs (the factory and the events). No part intro.

### The questions: one app question per board step

| App question | Label | Template | Cards | Uses |
|---|---|---|---|---|
| `pf1q1` | 1 | `tree_complete`, **`counts`** `{n: 1000, a: 700, af: 28, naf: 18}`, `events ["A","D"]`, `notFirst "B"` | not_a (p(B)), f_given_na (p(D/B)), nf_given_a (p(D̄/A)), nf_given_na (p(D̄/B)) | the statement |
| `pf1q2` | 2.a (sub 2.b) | `tree_from_urn` `ask: total`, given `branches {a 7/10, bGivenA 1/25, bGivenNA 3/50}`, `events ["A","D"]` | a_and_f (2.a), na_and_f, f (2.b) | the tree of 1 |
| `pf1q3` | 3 | `tree_from_urn` `ask: bayes`, the tree read from chain B first (`branches {a 3/10, bGivenA 3/50, bGivenNA 1/25}`, `events ["B","D"]`) | which, formula, result (9/23) | p(B ∩ D), p(D) of 2 |
| `pf1q3r` | 3 | `num_exact` `ref 9/23`, `target 9/23`, `label p(B/D)`, `round {places: 3}` (pack A) | idea, compute, approx (≈ 0,391), conclude | 9/23 of `pf1q3` |
| `pf1q4` | 4 | `tree_from_urn` `ask: independence` (pack M), same branches as 2, `events ["A","D"]` | a_and_f, product, compare (`count_claim`), conclude | p(A ∩ D), p(D) of 2 |
| `pf1q5` | 5 | `tree_reverse`, `pA 3/10, pFgA 3/50, pFgNotA 1/25`, `events ["A","D"]`, `notFirst "B"`, `swap: true` (the template's first event is chain B, printed B; its complement printed A) | not_f (p(D̄)), na_and_nf (p(A ∩ D̄)), na_given_nf (p(A/D̄) = 112/159) | p(D) of 2, the tree of 1 |
| `pf1q5r` | 5 | `num_exact` `ref 112/159`, `target 112/159`, `label p(A/D̄)`, `round {places: 3}` | idea, compute, approx (≈ 0,704), conclude | 112/159 of `pf1q5` |

**The two `extend` rows (3 and 5):** no proper piece exists (`round` is not inside the tree templates), so the workaround is used: the tree template gives the exact value, and a **second board step with the same label** (a `num_exact` question with `round`, pack A `line.rounded`) reads the rounding asked. Same pattern as `4s-probabilites-ex2` 3.b (two app questions labelled 3.b).

**Why `counts` for question 1 (deviation from the gap row):** probed: with `pFgNotA` the node `f_given_na` of `tree_complete` is a proof node computed from p(B ∩ D)/p(B), so the given p(D/B) = 0,06 is `unexplained` whatever he writes. Counted on 1000 pieces of a day (700 from A, 28 of them defective; 18 defective from B), the same four nodes take the same values and the bare reading is credited (0,3 and 1 − 0,7 = 0,3 both credit; 1 − 0,04 = 0,96 on p(D̄/B) is the slip `complement_across_nodes`). The counts are only the engine's way to hold the percentages; he never sees them.

**Label note (2.b):** `tree_from_urn` prints p(Ā ∩ D) for the paper's p(B ∩ D) (no `notFirst` there). The wording, cards and help say B = Ā once, in the read step of 2.

### The numbers (engine)

All from `runEngineCall({fn: "tree", args: {quantity, pA: [7,10], pFgA: [1,25], pFgNotA: [3,50]}})`; all agree with the corrigé and `check_probabilites.py`.

| Quantity | Engine | Corrigé |
|---|---|---|
| p(B) = not_a | 3/10 | 0,3 |
| p(D̄/A) = nf_given_a | 24/25 | 0,96 |
| p(D̄/B) = nf_given_na | 47/50 | 0,94 |
| p(A ∩ D) = a_and_f | 7/250 | 0,028 |
| p(B ∩ D) = na_and_f | 9/500 | 0,018 |
| p(D) = f | 23/500 | 0,046 |
| p(B/D) = na_given_f | 9/23 | 9/23 ≈ 0,391 |
| p(A) × p(D) (independence engine, `product`) | 161/5000 | 0,0322 |
| p(D̄) = not_f | 477/500 | 0,954 |
| p(A ∩ D̄) = a_and_nf | 84/125 | 0,672 |
| p(A/D̄) = a_given_nf | 112/159 | 112/159 ≈ 0,704 |

Rounded values: `num_exact` rounds 9/23 → 0,391 and 112/159 → 0,704 (nearest; neither is near the edge). Probed: 0,391 and 0,704 credit; 0,392, 0,39, 0,705 are refused.

### Lines the board credits (probed with `probe.ts`)

- 2: `0,7*0,04=0,028`, `0,3*0,06=0,018`, `0,028+0,018=0,046` (the value alone is `unexplained`: «Montrer que»).
- 3: `(0,3*0,06)/0,046=9/23` or with fractions; `0,018/0,046` alone is `unexplained` (a decimal of an earlier result gives no calculation), so the fill writes the product.
- 4: `0,7*0,04=0,028`, `0,7*0,046=0,0322`; compare pick (`count_claim` on m = p(A ∩ D), q = p(A) × p(D)): the true card is p(A ∩ D) < p(A) × p(D) (`relation: le`, m ≤ q holds); «égales» and «plus grande» are false per the engine.
- 5: `1-0,046=0,954`, `0,7*0,96=0,672`, `(0,7*0,96)/(1-0,046)=112/159`; `0,672/0,954` alone is `unexplained`, same as 3.

### Steps, facts, pictures (D113)

- 1: the fact: the branches leaving one node add up to 1. Picture: `ProbabilityTree` with the given branches lit.
- 2: the fact: a path's probability is the product of its branches; p(D) is the sum of the two paths ending in D. Picture: the tree with the D paths marked.
- 3 (and 3 rounded): the fact: «sachant que la pièce est défectueuse» puts D after the slash: p(B/D), not p(D/B). Picture: the tree with the two D paths, the B one lit. Rounded step: the third decimal and the next digit (a number line between 0,391 and 0,392).
- 4: the fact: independent ⇔ p(A ∩ D) = p(A) × p(D). Picture: `EventAreaModel` of A and D.
- 5 (and 5 rounded): the fact: p(D̄) = 1 − p(D), then the same quotient as 3. Picture: the tree with the D̄ paths.

### New for the app

Nothing new. Pieces used: `tree_complete` (`counts`, `events`, `notFirst`), `tree_from_urn` (given branches, asks total, bayes, independence), `tree_reverse` (`swap`, `events`, `notFirst`), `num_exact` with `round` (pack A).

### Owner's answer

Parallel batch: nothing new, defaults used. (The owner said yes to batch D3 on 2026-12-11.)

## Build notes (stages 1 to 3, 2026-12-11)

- `npm run check:exercise -- 4s-probabilites-ex1 --stage 3 --fast`: every line ✓ (French twins 640/640, 105/105, 475/475).
- 7 app questions, 25 board steps with their 3 levels, 3 kinds and 3 prepared questions each; glossary of 5.
- Help examples use their own tree (p(A) = 0,62, p(B/A) = 0,02, p(B/Ā) = 0,08) and, for rounding, 5/7 ≈ 0,714 and 5/9 ≈ 0,556.
- Misconceptions of our own (file `4s-probabilites-ex1.misconceptions.json`): `pf1_round_two_places`, `pf1_rounds_early`, `pf1_equals_for_approx`, `pf1_unequal_read_as_independent`, `pf1_decimal_compare`, `pf1_incompatible_for_independent`. The rest are library slips (`mut.*`).
- The rounding step's «Dessin» picture is an `EventAreaModel` with two labelled parts («trois» / «le reste», «0 a 4» / «5 a 9»): no component draws a number line with a rounding mark, so it is a weak picture. Its «Exemple» and «Règle» kinds carry the idea.
- Generators: shared notes folder, `pf1/` (`gen_ex.py`, `qs.py`, `gen_trips.py`, `gen_help.py`, `probe.ts` + `c1.json` to `c4.json`).

## Tutor notes (stage 4, for `TUTOR_NOTES['4s-probabilites-ex1']`, hybridOnly)

- **pf1q1 (1, complete the tree):** the fact: the branches leaving one node add up to 1, and a percentage «of the pieces of chain B» is a branch under B (a conditional probability), not a path. Picture: the paper's tree with the four missing branches blank (`ProbabilityTree`, `show: blank` on B, D/B, D̄/A, D̄/B). Typical slips: 1 − p(D/A) written under B (`complement_across_nodes`), the two D branches made to add to 1 (`sums_a_column`). The board's graph holds the tree as 1000 pieces of a day (700 from A, 28 of them defective; 18 defective from B): never show these counts as the paper's data.
- **pf1q2 (2.a and 2.b, the paths to D):** the fact: a path is the product of its branches; D is reached by two paths, so p(D) is their sum («Montrer que»: the calculation, not 0,046 alone). Picture: `ProbabilityTree` with the two D paths marked. The board's labels print p(Ā ∩ D) for the paper's p(B ∩ D): B is Ā here, say it once if the student is puzzled.
- **pf1q3 (3, p(B/D) exact):** the fact: «la pièce est défectueuse» is what we know, so D goes after the slash: p(B/D), not p(D/B). Then p(B ∩ D) over p(D), with the product written on top (0,018/0,046 alone is not credited). Picture: `ProbabilityTree` with both D paths marked and the B one highlighted (the part over the whole); `EventAreaModel` of D split into «A et D» / «B et D» for «la part sur le tout».
- **pf1q3r (3, the rounding of 9/23):** the fact: 10⁻³ means three decimals, the fourth decides, and the answer is written with ≈. Round once, at the end, from the exact fraction. Picture: none fits well (no number-line component); use worked lines with other fractions (5/7 ≈ 0,714, 5/9 ≈ 0,556).
- **pf1q4 (4, independence):** the fact: A and D are independent exactly when p(A ∩ D) = p(A) × p(D); here 0,028 and 0,0322 differ, so they are not. Compare decimals with the same number of digits (0,0280 < 0,0322). Independent is not incompatible (p(A ∩ D) is not 0). Picture: `ProbabilityTree` with the path A then D, and `EventAreaModel` of A and D with a non-empty overlap.
- **pf1q5 (5, p(A/D̄) exact):** the fact: p(D̄) = 1 − p(D), then the path A then D̄ over p(D̄); the branch D̄ under A is 0,96 from question 1. Picture: `ProbabilityTree` with the two D̄ paths marked and the A one highlighted.
- **pf1q5r (5, the rounding of 112/159):** same as pf1q3r: ≈ 0,704, the fourth decimal is small so the third stays. Picture: as pf1q3r.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
