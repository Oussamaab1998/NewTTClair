# 4. The finished plan doc of 2s-t1-ch01-1, the model for yours

Several repo files merged into one upload. Each starts with a line
«===== FILE: <repo path> =====».

===== FILE: docs/exercises/2S-T1-CH01-1.md =====
# 2s-t1-ch01-1

- Chapter: `2s-sc.calcul-dans-r` (Calcul dans ℝ, year 2s; one chapter, so the exercise is not shared and has no `section` line, like `2s-t1-ch02-1`)
- Subject: analysis (algebra: radicals, conjugate, order, absolute value, distance on a line, encadrements)
- Source: our own exercise, «Exercice 1» of `docs/exercises/2sc/T1_CH01_CALCUL_DANS_R.md` (values checked by `check_t1_ch01.py`: all 4763 checks passed, 2026-12-12)
- Model in the app: `1s-num2-1` (same skills with √3; picks, lines, proof chains), `1s-eq-3` (⇔ chains with |…|)
- Stage: 3 (batch D5, `docs/content/D_BATCH5.md`). Question prefix `c21`.
- Generator (outside the repo): the shared notes folder, `c21/` (`./run.sh <stage>`).

## Séries and devoirs read first

The 2ème Sciences sources were read for this chapter on 2026-12-06 (pack A5): `docs/content/sources/2s-sc.md`, chapter 1 (types, levels and «Proposed 3»). The devoirs of the chapter share what this exercise keeps (own numbers, own words): a square (√a − b)² expanded then used to simplify a nested radical, a rationalised denominator, |…| dropped by the sign from an encadrement, distances on a graduated line, |x − c| = r and |x − c| ≤ r, a number between 0 and 1 and the order of t², t, √t, 1/t, encadrements from a decimal one, approximation by default and rounding.

## Stage 0: the plan

The exercise, as printed: see «Exercice 1» in the source file (6 questions, 14 board questions). No `statement`; part openings: questions 1–3 («Radicaux et valeur absolue»), 4 («Une droite Δ… K, E, F d'abscisses √5, A et B»), 5 («On pose t = √5 − 2»), 6 («On donne 2,236 < √5 < 2,237»).

| Question | Asked | Template (engine) | Cards |
|---|---|---|---|
| c21Q1a | (√5 − 1)² = 6 − 2√5 | `num_exact` (knownWrong 4: u² − v²; 6: 2uv forgotten) | idea (pick: the identity), compute, conclude (pick) |
| c21Q1b | A = √(6 − 2√5) = √5 − 1 | `num_radical` (knownWrong 1 − √5) | idea (pick: √(u²) = u since u ≥ 0), compute, conclude |
| c21Q2 | B = 4/(√5 − 1) = √5 + 1, then B − A = 2 | `num_power` + `more` (B − A) | idea (pick: conjugate), compute, compute2, conclude |
| c21Q3a | 2 < √5 < 3 | `num_claim` + proof chain (lower reason cards) | idea, compare, conclude (proof) |
| c21Q3b | C = \|2 − √5\| − \|3 − √5\| = 2√5 − 5 | `abs_number` (signs − and +) | sign (pick), compute, conclude |
| c21Q4a | EF = 2, KE = 1, KF = 1; K milieu de [EF] | `num_power` + `more` (three distances as \|…\|) | idea (pick: distance = \|xB − xA\|), compute, compute2, compute3, conclude (pick: K is the midpoint) |
| c21Q4b1 | \|x − √5\| = 1 ⟺ x = √5 − 1 ou x = √5 + 1: E and F | `fn_equiv` (set) — `abs_solve` refuses √5 (rational a, b only) | rewrite (pick: distance KM = 1), solve, conclude (pick: the points E and F) |
| c21Q4b2 | \|x − √5\| ≤ 1 ⟺ √5 − 1 ≤ x ≤ √5 + 1: the segment [EF] | `fn_equiv` (set) | rewrite (pick), solve, conclude (pick: segment [EF]) |
| c21Q5a1 | 0 < t < 1 | `num_claim` (constant t = √5 − 2) | idea (pick: uses 3.a), compare, conclude (pick) |
| c21Q5a2 | (√5 − 2)(√5 + 2) = 1, so 1/t = √5 + 2 | `num_power` + `more` (1/t) | idea (pick: conjugate), compute, compute2, conclude |
| c21Q5b | t² < t < √t < 1/t | `num_claim` (constant t) + proof chain | idea, compare, conclude (proof) |
| c21Q6a | 0,236 < t < 0,237 and 4,236 < 1/t < 4,237 | `num_bounds` (given √5, `claims`, 1/t `via` √5 + 2) | idea, compare, compare2, conclude |
| c21Q6b | 0,055696 < t² < 0,056169 | `num_bounds` (`via` (√5 − 2)²) | idea (pick: squaring positives keeps the order), compare, conclude |
| c21Q6c | t² ≈ 0,05 by default at 10⁻², arrondi 0,06 | `num_claim` 0,055 < t² < 0,06 | idea (pick: what «par défaut» means), compare, conclude (pick: the two values) |

Engine values (probes in `c21/c1.json`, `c2.json`): (√5 − 1)² = 6 − 2√5; √(6 − 2√5) = √5 − 1; 4/(√5 − 1) = √5 + 1; B − A = 2; \|2 − √5\| − \|3 − √5\| = 2√5 − 5; EF = 2, KE = KF = 1; (√5 − 2)(√5 + 2) = 1; t² = 9 − 4√5 ≈ 0,0557; the encadrements as in the table (num_bounds recomputes them from 2,236 < √5 < 2,237 and refuses any other).

Nothing new for the app. Parallel batch: nothing new, defaults used.

## Decisions (defaults)

- 2, 5.a and 4.b are split where the paper asks two things: 5.a in c21Q5a1 (order) and c21Q5a2 (inverse); 4.b in c21Q4b1 (equation) and c21Q4b2 (inequation). Same paper label.
- 4.b: `abs_solve` only takes rational coefficients; the ⇔ chain is a plain `fn_equiv` with `set: true` (credited: S = {√5 − 1 ; √5 + 1}, S = [√5 − 1 ; √5 + 1]). No IntervalBuilder: its ends must be graduations, and √5 ± 1 are not; the segment is a conclusion pick.
- 4.a: the three distances are value lines (\|B − A\| …); «K est le milieu» is the conclusion pick.
- 6.b: the encadrement goes through the encadrement of t (`via` (√5 − 2)²). The corrigé's remark (9 − 4√5 gives a looser 0,052 < t² < 0,056) is a wrong card in the idea pick.
- 6.c: `num_bounds` refuses a looser encadrement as the end, so 6.c is a `num_claim` 0,055 < t² < 0,06 (from 6.b), and the two values (0,05 by default, arrondi 0,06) are the conclusion pick.
- 3.a and 5.b end in a proof chain (reasons from the lower cards, pack G0), as in `1s-num2-1`.

## Owner's answer

parallel batch: nothing new, defaults used.

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.

## Built (2026-12-12)

All 6 paper questions on the board as 14 board questions (4.b and 5.a split in two, same label), no «Bientôt». Warm-up of 4, trips, 47 help ladders (3 levels, kinds, 3 prepared questions each), glossary 8, 27 misconceptions (6 line slips `mut.c21_*`). `npm run check:exercise -- 2s-t1-ch01-1 --stage 3 --fast`: stages 1 to 3 pass; `lexicon.test.ts` and `derjaWords.test.js` pass. Generator (outside the repo): side-session notes `c21/` (`./run.sh <stage>`).

## Tutor notes

For `src/ai/packs/notes.ts` at registration (stage 4, the coordinator's turn), one entry per question:

```ts
    c21Q1a: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): (u − v)² = u² − 2uv + v². Confusions: u² − v² (c21_square_two_terms), a plus in the middle.',
        'Compute (card compute, num_exact): (√5 − 1)² = 5 − 2√5 + 1 = 6 − 2√5. Slips: 4 (mut.c21_square_two_terms), 6 (mut.c21_middle_term_lost).',
        'Conclude (a pick): 6 − 2√5.',
        'Never first: 6 − 2√5.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x² on [−3, 3] (a square is positive); model numbers (√6 − 1)² = 7 − 2√6, (√11 − 2)² (never √5, √3 or √7).' },
      ],
    },
    c21Q1b: {
      hybridOnly: true,
      route: [
        'Uses 1.a. Idea (card idea, a pick): A = √((√5 − 1)²) and √5 − 1 > 0. Confusions: √6 − √(2√5) (c21_root_of_difference), A = 1 − √5 (c21_root_sign).',
        'Compute (card compute, num_radical): √(6 − 2√5) = √((√5 − 1)²) = √5 − 1. Slip: 1 − √5 (mut.c21_root_sign).',
        'Conclude (a pick): A = √5 − 1.',
        'Never first: A = √5 − 1.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = √x on [0, 40] (a root is never negative); model √(7 − 2√6) = √6 − 1 (never √5).' },
      ],
    },
    c21Q2: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): multiply by the conjugate √5 + 1. Confusions: by √5 − 1 (c21_conjugate_sign), by √5.',
        'B (card compute, num_power): 4(√5 + 1)/((√5 − 1)(√5 + 1)) = 4(√5 + 1)/4 = √5 + 1.',
        'B − A (card compute2): (√5 + 1) − (√5 − 1) = 2. Slip: 2√5 (mut.c21_minus_parenthesis).',
        'Conclude (a pick): B = √5 + 1 and B − A = 2.',
        'Never first: B = √5 + 1.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x − 1,5 (a sign); model 5/(√6 − 1) = √6 + 1 and 1/(√2 + 1) = √2 − 1 (never √5, √3 or √7).' },
      ],
    },
    c21Q3a: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): 4 < 5 < 9. Confusions: the calculator (c21_calculator_proof), √5 = 5/2 (c21_root_is_half).',
        'Encadrement (card compare, num_claim): √4 < √5 < √9, so 2 < √5 < 3.',
        'Proof (card conclude, a chain): 4 < 5 < 9 (calc), then 2 < √5 < 3 (step 1 + the root keeps the order).',
        'Never first: 2 < √5 < 3 with its reasons.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'radicals'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = √x on [0, 40] with 25 and 36 marked; model 5 < √30 < 6 (never √5 or √10).' },
      ],
    },
    c21Q3b: {
      hybridOnly: true,
      route: [
        'Uses 2 < √5 < 3 (3.a). Signs (card sign, a pick): 2 − √5 < 0 and 3 − √5 > 0. Confusion: both negative or both positive (c21_abs_sign).',
        'Compute (card compute, abs_number): C = (√5 − 2) − (3 − √5) = 2√5 − 5. Slips: −1 (bars dropped, abs_sign_kept), 1 (mut.c21_minus_parenthesis).',
        'Conclude (a pick): C = 2√5 − 5 (negative: it is a difference).',
        'Never first: C = 2√5 − 5.',
      ],
      notationAfter: null,
      skills: ['absolute-value'],
      prerequisites: ['absolute-value'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x − 1,5 (negative before 1,5); model |1 − √6| = √6 − 1 (never √5 or √7).' },
      ],
    },
    c21Q4a: {
      hybridOnly: true,
      route: [
        'Uses A (1.b) and B (2). Idea (card idea, a pick): MN = |x_N − x_M|. Confusions: the sum of abscissas (c21_distance_sum), the signed difference (c21_distance_sign).',
        'EF (card compute, num_power): |(√5 + 1) − (√5 − 1)| = 2. KE (compute2): |−1| = 1. KF (compute3): 1.',
        'Conclude (a pick): KE = KF and K between E and F, so K is the midpoint of [EF] (c21_midpoint_missed).',
        'Never first: the three distances.',
      ],
      notationAfter: null,
      skills: ['absolute-value', 'radicals'],
      prerequisites: ['absolute-value'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: h(x) = |x − 0,5| on [−1, 2], the V of a distance; model points 1/4, 1 and 7/4 (never √5).' },
      ],
    },
    c21Q4b1: {
      hybridOnly: true,
      route: [
        'Uses KE = KF = 1 (4.a). Reading (card rewrite, a pick): |x − √5| = KM, so KM = 1. Confusions: OM (c21_distance_centre), one case only (c21_abs_one_case).',
        'Solve (card solve, fn_equiv with set): x − √5 = 1 ou x − √5 = −1 ⟺ x = √5 + 1 ou x = √5 − 1.',
        'Conclude (a pick): the points E and F. Confusion: the whole segment (c21_equal_vs_less).',
        'Never first: E and F.',
      ],
      notationAfter: null,
      skills: ['absolute-value'],
      prerequisites: ['absolute-value'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: h(x) = |x − 0,5| with −0,25 and 1,25 marked; model |x − 1/2| = 3/4 (never √5 or 1).' },
      ],
    },
    c21Q4b2: {
      hybridOnly: true,
      route: [
        'Uses 4.b equation. Reading (card rewrite, a pick): KM ≤ 1. Confusions: KM ≥ 1 (c21_ineq_reversed), only two points (c21_equal_vs_less).',
        'Solve (card solve, fn_equiv with set): −1 ≤ x − √5 ≤ 1 ⟺ √5 − 1 ≤ x ≤ √5 + 1.',
        'Conclude (a pick): the segment [EF], x ∈ [√5 − 1 ; √5 + 1]. Confusion: open brackets (c21_bracket_open).',
        'Never first: the segment [EF].',
      ],
      notationAfter: null,
      skills: ['absolute-value', 'inequalities'],
      prerequisites: ['absolute-value'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: h(x) = |x − 0,5|, the part under y = 0,75; model |x − 1/2| ≤ 3/4 (never √5). No IntervalBuilder: √5 ± 1 are not graduations.' },
      ],
    },
    c21Q5a1: {
      hybridOnly: true,
      route: [
        'Uses 2 < √5 < 3 (3.a). Idea (card idea, a pick): from 3.a, retract 2. Confusions: the calculator (c21_calculator_proof), only the middle member (c21_one_member).',
        'Encadrement (card compare, num_claim, constant t): 2 − 2 < √5 − 2 < 3 − 2.',
        'Conclude (a pick): 0 < t < 1.',
        'Never first: 0 < t < 1.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = √x with 25 and 36; model 0 < √30 − 5 < 1 (never √5 or √10).' },
      ],
    },
    c21Q5a2: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): multiply by the conjugate √5 + 2. Confusions: 1/√5 − 1/2 (c21_inverse_of_difference), the calculator.',
        'Product (card compute, num_power): (√5 − 2)(√5 + 2) = 5 − 4 = 1. Slip: 9 (mut.c21_conjugate_plus).',
        'Inverse (card compute2): 1/(√5 − 2) = (√5 + 2)/1 = √5 + 2.',
        'Conclude (a pick): the product is 1, so 1/t = √5 + 2.',
        'Never first: 1/t = √5 + 2.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = 1/x on [0,2, 4] with 0,5 and 2; model (√2 − 1)(√2 + 1) = 1 (never √5, √7 or √10).' },
      ],
    },
    c21Q5b: {
      hybridOnly: true,
      route: [
        'Uses 0 < t < 1 and 1/t = √5 + 2 (5.a). Idea (card idea, a pick): multiply t < 1 by t > 0. Confusions: the square is always bigger (c21_square_bigger), the calculator.',
        'Order (card compare, num_claim): t² < t, t < √t, √t < 1 < 1/t, then t² < t < √t < 1/t.',
        'Proof (card conclude, a chain of four): t² < t; t < √t; √t < 1/t (slip 1/t < √t, c21_inverse_keeps_order); the order.',
        'Never first: the order of the four.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x − x² on [0, 1] with 0,5 marked, or g(x) = 1/x; model numbers 0,5 and 0,25 (never t).' },
      ],
    },
    c21Q6a: {
      hybridOnly: true,
      route: [
        'Uses 1/t = √5 + 2 (5.a). Idea (card idea, a pick): retract 2, then add 2. Confusion: inverting 0,236 < t < 0,237 without reversing (c21_inverse_keeps_order).',
        't (card compare, num_bounds): 2,236 − 2 < √5 − 2 < 2,237 − 2, so 0,236 < t < 0,237.',
        '1/t (card compare2, via √5 + 2): 4,236 < 1/t < 4,237.',
        'Conclude (a pick): the two encadrements.',
        'Never first: the two encadrements.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = 1/x (inverses reverse the order); model 1,414 < √2 < 1,415 (never √5, √7 or √10).' },
      ],
    },
    c21Q6b: {
      hybridOnly: true,
      route: [
        'Uses 0,236 < t < 0,237 (6.a). Idea (card idea, a pick): positive members, squaring keeps the order. Confusions: via 9 − 4√5, looser (c21_wrong_route), order reversed (c21_square_reverses).',
        'Encadrement (card compare, num_bounds via (√5 − 2)²): 0,236² < t² < 0,237².',
        'Conclude (a pick): 0,055696 < t² < 0,056169. Confusion: 0,472 (c21_square_as_double).',
        'Never first: the encadrement of t².',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x² on [0, 1] (increasing there); model 0,414 < r < 0,415 (never t).' },
      ],
    },
    c21Q6c: {
      hybridOnly: true,
      route: [
        'Uses 0,055696 < t² < 0,056169 (6.b). Idea (card idea, a pick): par défaut = a ≤ t² < a + 0,01. Confusions: by excess (c21_default_excess), rounding = truncation (c21_round_truncate).',
        'Encadrement (card compare, num_claim): 0,055 < 0,055696 < t² < 0,056169 < 0,06.',
        'Conclude (a pick): 0,05 by default at 10⁻², arrondi 0,06.',
        'Never first: the two values.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x near zero with 0,03 and 0,04 marked; model 0,0368 (never t²).' },
      ],
    },
```

