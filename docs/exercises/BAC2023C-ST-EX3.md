# bac2023c-st-ex3

- Chapter: `4s-st.probabilites-ensemble-fini` (Probabilité sur un ensemble fini, year 4s, sciences-techniques)
- Index id: `4s-ps-bac-st-2023c-3`; question prefix `b23st3`; batch D1, round 3 (`docs/content/D_BATCH1.md`)
- Subject: probability
- Source: Bac Sciences techniques 2023, session de contrôle, exercice 3 (4 points). Statement: `docs/bac/sciences-techniques/2023-controle-ex3.md`; our corrigé: `docs/exercises/4s/4s-probabilites-statistiques/BAC_STATISTIQUES_PROBABILITES.md#exercice-b4`.
- Model in the app: `bac2023c-ex2` (a die, then a draw chosen by it: `tree_from_urn` with given branches and reads), `bac2022p-sc-ex2` (`tree_reverse`), `3s-probabilites-ex3` (`num_same` with `when`).
- Stage: 3 (stages 1 to 3 built; waits for registration)
- Section: `sciences-techniques` (a real bac paper, one chapter: it keeps its section). The id `bac2023c-…` puts it in the home screen's «Session de contrôle 2023».

## Stage 0: the plan

### The exercise, in French as printed

> On considère une boite contenant deux boules rouges et trois boules noires indiscernables au toucher et un dé équilibré en forme d'un tétraèdre régulier dont les quatre faces sont numérotées 1,2,2,2.
> On lance le dé : Le résultat d'un lancer est le numéro indiqué sur la face inférieure (sur laquelle repose le dé).
> - Si on obtient 1, on tire simultanément deux boules de la boite.
> - Si on obtient 2, on tire successivement et avec remise deux boules de la boite.
>
> On note les évènements : A : « la face sur laquelle repose le dé porte le numéro 1 ». B : « les deux boules tirées de la boite sont de même couleur ».
>
> 1) Donner P(A) et P(Ā).
> 2) a) Montrer que P(B/A) = 2/5 et P(B/Ā) = 13/25. b) En déduire que P(B) = 0,49.
> 3) Les deux boules obtenues sont de couleurs différentes. Déterminer la probabilité que la face sur laquelle repose le dé porte le numéro 1. On donnera le résultat sous forme de fraction.

In the JSON: `statement` = the first two paragraphs (the box, the die, the two rules); `paper.parts[0].intro` = the events A and B; each question its `wording`.

### The questions and the numbers (engine)

Every value below was computed by building the question's graph (`buildGraphFor`, scratch script) and by the exercise's `values` (engine `tree` calls), never typed.

| Q (id) | Asked | Template and args | Engine values |
|---|---|---|---|
| 1 (`b23st3q1`) | P(A), P(Ā) | `num_same`, `balls: [1,2,2,2]`, `k: 1`, `when: value_eq 1`, `event: "A"` (the die as four equally likely faces) | card(Ω) = 4, card(A) = 1, p(A) = 1/4; p(Ā) = 1 − 1/4 = 3/4 (`tree` `not_a`) |
| 2.a (`b23st3q2a`) | P(B/A) = 2/5, P(B/Ā) = 13/25 (Montrer que) | `tree_from_urn`, `branches: {a: 1/4, bGivenA: 2/5, bGivenNA: 13/25}`, `reads: {bGivenA: "(C(2,2)+C(3,2))/C(5,2)", bGivenNA: "2/5*2/5+3/5*3/5"}`, `ask: branches` | 2/5 = (1 + 3)/10; 13/25 = 4/25 + 9/25 |
| 2.b (`b23st3q2b`) | P(B) = 0,49 (En déduire) | `tree_from_urn`, same branches, `ask: total` | p(A ∩ B) = 1/10, p(Ā ∩ B) = 39/100, p(B) = 49/100 = 0,49 |
| 3 (`b23st3q3`) | P(A/B̄), as a fraction | `tree_reverse`, `pA: 3/4, pFgA: 13/25, pFgNotA: 2/5, swap: true, events: ["A","B"]` (the tree's first level is Ā, so the asked node prints p(A/B̄)) | p(B̄) = 51/100, p(A ∩ B̄) = 3/20, p(A/B̄) = 5/17 |

Our corrigé gives the same values (no official correction read).

### Steps, lines and board

- **1**: plan cards `total` (card(Ω) = 4: the four faces, equally likely since the die is équilibré), `fav` (card(A) = 1: one face carries 1), `ratio` (p(A) = 1/4). Board: the die's four faces as an urn of numbers. p(Ā) = 1 − p(A) = 3/4 is said in the recipe and written in the copy (`writeup`), and it is credited in 2.b (the `na_and_f` card accepts (1 − 1/4) × 13/25). See «Deviations».
- **2.a**: cards `after_a` (a line: (C(2,2) + C(3,2))/C(5,2), two reds or two blacks among C(5,2) = 10 simultaneous draws), `after_na` (a line: 2/5 × 2/5 + 3/5 × 3/5, with replacement), `tree` (a pick: the filled tree). The value alone is not credited (the reads are the reasoning, «Montrer que»). Counting keys on.
- **2.b**: cards `a_and_f` (1/4 × 2/5), `na_and_f` (3/4 × 13/25), `f` (their sum = 49/100 = 0,49). Board: the tree with the two paths of B marked.
- **3**: cards `not_f` (1 − 49/100 = 51/100), `na_and_nf` (1/4 × 3/5 = 3/20), `na_given_nf` ((3/20)/(51/100) = 5/17). Board: the tree, the paths ending in B̄ marked.

For each question (D113): the fact that decides it, and its picture:
- 1: a balanced die = every face has the same chance; one face of four carries 1. Picture: the four faces 1, 2, 2, 2 (`SlotsPattern`/`EventAreaModel` on the faces).
- 2.a: knowing A, the draw is simultaneous (combinations, two of one colour); knowing Ā, it is with replacement (two independent draws, the same urn twice). Picture: the urn of 2 R + 3 N, and a small tree of two draws with replacement.
- 2.b: B happens on two paths (A then B, Ā then B): multiply along, add across. Picture: `ProbabilityTree` with both paths marked.
- 3: «sachant B̄» puts B̄ under the bar: p(A/B̄) = p(A ∩ B̄)/p(B̄). Picture: `ProbabilityTree` with the two B̄ paths marked.

### Similar questions (each step: one same, one twist)

- 1: a die with faces 1, 1, 2, 3, 3, 3 (p(face 1) = 2/6); a twist with a die of 8 faces.
- 2.a: the same story with other urns (3 R + 2 N; 2 R + 4 N), reads checked by the engine.
- 2.b, 3: trees with other branches (not one of this exercise's values).

### Something new for the app

Nothing new. Every template exists (`num_same` with `when`, `tree_from_urn` given branches + reads, `tree_reverse` with `swap` + `events`). The section `sciences-techniques` already exists in the schema (D_BATCH1 progress, 2026-12-07).

### Deviations from the gap map

- Q1: the map planned `tree_from_urn` with `first: true, notA: true`. That ask (`branches`) always also carries the cards `after_a`, `after_na`, `tree`, which are question 2.a: Q1 would ask 2.a again. Q1 uses `num_same` with `when` (p(A) counted on the four faces) instead; p(Ā) has no card of its own (recipe + copy, credited in 2.b). A card for p(Ā) alone would need a small addition (`tree_from_urn` ask `first` with cards `first`, `not_a` only): left to the coordinator, not built here.

- Q1 is built with `reuseTotal: true`: with one draw (k = 1) the count of the faces, card(Ω) = 4, is read and written alone (no C(4, 1) line). Without it the board files «4» and «C(4,1)» under the support node `ord` (also 4) and never closes the card (the stage 3 fill check said `line_note`).
- Q1 has a pick after p(A), `p_not_a` (p(Ā) = 1 − 1/4 = 3/4 against 1/2 «two numbers» and 1/3 «one face against three»), so p(Ā) is still asked on the board, as a pick.

### The owner's answer

parallel batch: nothing new, defaults used.

## Tutor notes

(English, for the AI teacher; `TUTOR_NOTES['bac2023c-st-ex3']` at stage 4.)

- **b23st3q1 (p(A), p(Ā)):** The die is a regular tetrahedron with faces 1, 2, 2, 2; «équilibré» means the four faces are equally likely, so count faces, never distinct numbers (the trap is p(Ā) = 1/2 «two numbers») and divide by all faces, not by the other faces (1/3). p(A) = card(A)/card(Ω), then p(Ā) = 1 − p(A). Picture: the faces as a box of equal cells with the event's cells coloured, `EventAreaModel` (authored slices, labels «counts»); for p(Ā) the same model with E and «non E» filling the whole box. Model numbers in help: a 12-face die with five faces showing 7.
- **b23st3q2a (p(B/A), p(B/Ā)):** Two different draws hang under the two first branches: after A, two balls at once from 2 R + 3 N (combinations: (C(2,2) + C(3,2))/C(5,2)); after Ā, two draws with replacement (independent: (2/5)² + (3/5)²). B is «same colour» = two reds OR two blacks, so add the two cases. Known mistakes: the same branch under A and Ā (`b23st3_same_draw`), adding the two B branches to 1 (`mut.sums_a_column`). Pictures: the box `Urn` (display mode) for the simultaneous draw; a two-level `ProbabilityTree` R/N with the RR and NN paths marked for the draw with replacement; the main tree `ProbabilityTree` with A, Ā then B, B̄ for the pick «l'arbre complet».
- **b23st3q2b (p(B) = 0,49):** Total probability on the tree: p(A ∩ B) = p(A) × p(B/A), p(Ā ∩ B) = p(Ā) × p(B/Ā), then add the two paths because A and Ā partition the universe. Multiply along a path, add across paths; p(Ā) = 3/4 comes from question 1. Picture: `ProbabilityTree` with the two paths ending in B marked (one path per card, both for the sum).
- **b23st3q3 (p(A/B̄) = 5/17):** «Couleurs différentes» is B̄, the event we know; it goes after the bar. p(B̄) = 1 − p(B), p(A ∩ B̄) = p(A) × (1 − p(B/A)), then divide the path by p(B̄) and reduce the fraction (the paper asks for a fraction). Known mistakes: taking the tree branch p(B̄/A) as the answer (`mut.condition_for_reverse`), dividing upside down (`mut.quotient_upside_down`). Picture: the full `ProbabilityTree` with every branch given, the path A → B̄ marked as the numerator and both B̄ leaves as the denominator.

## Decisions

## Open questions

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
