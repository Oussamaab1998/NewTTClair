# 1s-num2-2

- Chapter: `1s.activites-numeriques-ii` (Activités numériques II, year 1s)
- Subject: analysis (algebra: powers, radicals, absolute value, an interval)
- Source: our own exercise, «Exercice 2» of `docs/exercises/1s/CH10_ACTIVITES_NUMERIQUES_II.md` (values checked by `check_ch10.py`: all 22967 checks passed, 2026-12-12)
- Model in the app: `1s-num2-1` (same chapter, same pieces)
- Stage: 4 (pack B2-line, `docs/content/D_BATCH4.md` session 6, after the pilot 1s-num2-1). Question prefix `n22`.
- Generator (outside the repo): the shared notes folder, `b2-line/num22/` (`./run.sh <stage>`).

## Séries and devoirs read first

Same chapter and class as `1s-num2-3`: the list of 15 séries and devoirs read on 2026-12-11 is in `docs/exercises/1S-NUM2-3.md`. What they share and this exercise keeps (own numbers, own words): powers and scientific notation (items 4, 10, 11), radicals reduced to m√2 and compared (items 3, 5, 14), a rationalised denominator (items 5, 7, 8), |…| written without bars (items 2, 5, 6), an interval from a distance |x − a| ≤ r and the encadrement of a linear expression (items 6, 7, 15).

## Stage 0: the plan

The exercise, as printed: see «Exercice 2» in `docs/exercises/1s/CH10_ACTIVITES_NUMERIQUES_II.md` (9 questions). No `statement`; part opening: «Soit x un réel tel que |x − 1| ≤ 3» (4).

| Question | Asked | Template (engine) | Cards |
|---|---|---|---|
| n22Q1a | A = (2³ × 4⁻² × 8)/2⁻¹ = 8 | `num_power` | idea (pick), compute, conclude (pick) |
| n22Q1b | B = 2 × 10⁴ | `num_sci` | idea, compute, conclude |
| n22Q2a | C = √50 − 3√8 + √18 = 2√2 | `num_radical` | idea, compute, conclude |
| n22Q2b | D = 3/(√2 + 1) = 3√2 − 3 | `num_power` | idea (the conjugate), compute, conclude |
| n22Q2c | 3√5 < 5√2 | `num_claim` | idea, compare, conclude |
| n22Q3 | E = \|√2 − 2\| + \|3 − 2√2\| = 5 − 3√2 | `abs_number` (signs − and +) | sign (pick), compute, conclude |
| n22Q4a | x ∈ [−2 ; 4], drawn on a line in units from −3 to 5 | `interval_draw` with `start` \|x − 1\| ≤ 3 and `solve` | solve, draw (IntervalBuilder), conclude |
| n22Q4b | −3 ≤ 2x + 1 ≤ 9 | `fn_relation` with `lower` on [−2 ; 4] | rewrite (pick), compare, bound, conclude |

Nothing new for the app beyond pack B2-line. Parallel batch: nothing new, defaults used (D_BATCH4: no owner questions mid-way).

## Decisions (defaults)

- 1.b: no order of magnitude (the paper does not ask for one).
- 3: the sign of 3 − 2√2 is read from 2√2 = √8 < √9 = 3 (the sign card).
- 4.a: the student's ⇔ chain may start from |x − 1| ≤ 3 (the engine reads it).

## Built (2026-12-12)

- `src/content/exercises/1s-num2-2.json`: 8 questions, all `available`, warm-up of 4 picks, 3 paper parts.
- `1s-num2-2.misconceptions.json`: 16 own misconceptions; the 4 line slips (`knownWrong`) are `mut.n22_divide_negative`, `mut.n22_coeff_lost`, `mut.n22_conjugate_plus`, `mut.n22_abs_sign`.
- `src/content/trips.1s-num2-2.json` (8 trips) and `src/content/help/1s-num2-2.json` (25 ladders, glossary of 5).
- `npm run check:exercise -- 1s-num2-2 --stage 3 --fast`: stages 1 to 3 pass. Stage 4: registered; play test 16/16, notes in notes.ts, `check:exercise -- 1s-num2-2` Ready.

## Tutor notes

In `src/ai/packs/notes.ts` as `TUTOR_NOTES['1s-num2-2']` (inserted at stage 4, 2026-12-12); the copy below is for reading:

```ts
    n22Q1a: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): 4⁻² = (2²)⁻² = 2⁻⁴ and 8 = 2³. Confusions: 4⁻² = −16 (n22_negative_power), (2²)⁻² = 2⁰ (n22_power_of_power).',
        'Compute (card compute, num_power): A = (2³ × 2⁻⁴ × 2³)/2⁻¹ = 2²/2⁻¹ = 2³ = 8. Slip: 2 (mut.n22_divide_negative).',
        'Conclude (card conclude, a pick): A = 8.',
        'Never first: A = 8.',
      ],
      notationAfter: null,
      skills: ['powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x³ on [−2, 2]; model numbers powers of 7 (never A or the numbers of the question).' },
      ],
    },
    n22Q1b: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): 0,0012 = 1,2 × 10⁻³. Confusions: 1,2 × 10³ (n22_sci_sign), 12 × 10⁻⁴ (n22_sci_form).',
        'Compute (card compute, num_sci): 1,2 × 10⁻³ × 5 × 10⁵ = 6 × 10², then B = (6 × 10²)/(3 × 10⁻²) = 2 × 10⁴.',
        'Conclude (a pick): B = 2 × 10⁴. Confusions: 2 × 10⁰ (n22_divide_negative), 20 × 10³ (n22_sci_form).',
        'Never first: B = 2 × 10⁴.',
      ],
      notationAfter: null,
      skills: ['scientific-notation'],
      prerequisites: ['scientific-notation'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = 10x on [0, 1]; model number (0,004 × 6 × 10⁶)/(3 × 10⁻¹) (never B).' },
      ],
    },
    n22Q2a: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): √50 = √(25 × 2) = 5√2. Confusions: √49 + √1 (n22_root_of_sum), 2√5.',
        'Compute (card compute, num_radical): C = 5√2 − 3 × 2√2 + 3√2 = 2√2. Slip: 5√2 (mut.n22_coeff_lost).',
        'Conclude (a pick): C = 2√2, m = 2.',
        'Never first: m = 2.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = √x on [0, 60]; model numbers √28 and √63 (never C).' },
      ],
    },
    n22Q2b: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): multiply top and bottom by the conjugate √2 − 1. Confusions: by √2 + 1 (n22_conjugate_sign), by √2.',
        'Compute (card compute, num_power): D = 3(√2 − 1)/((√2 + 1)(√2 − 1)) = 3(√2 − 1)/1 = 3√2 − 3. Slip: √2 − 1, a denominator of 3 (mut.n22_conjugate_plus).',
        'Conclude (a pick): D = 3√2 − 3.',
        'Never first: D = 3√2 − 3.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x² on [−4, 4]; model 1/(√5 + 2) = √5 − 2 (never D).' },
      ],
    },
    n22Q2c: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): one root each, 3√5 = √45 and 5√2 = √50. Confusions: compare 3 and 5 only (n22_compare_coefficients), 3√5 = √15 (n22_enter_unsquared).',
        'Compare (card compare, num_claim): 3√5 = √45 < √50 = 5√2, the root keeps the order.',
        'Conclude (a pick): 3√5 < 5√2.',
        'Never first: the order.',
      ],
      notationAfter: null,
      skills: ['radicals', 'inequalities'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = √x on [0, 60] with 45 and 50; model 2√6 and 3√3 (never the question).' },
      ],
    },
    n22Q3: {
      hybridOnly: true,
      route: [
        'Sign (card sign, a pick): √2 − 2 < 0 (√2 < √4) and 3 − 2√2 > 0 (2√2 = √8 < √9). Confusion: a wrong sign (n22_abs_sign).',
        'Compute (card compute, abs_number): E = 2 − √2 + 3 − 2√2 = 5 − 3√2. Slip: √2 − 1, both signs changed (mut.n22_abs_sign).',
        'Conclude (a pick): E = 5 − 3√2.',
        'Never first: E = 5 − 3√2.',
      ],
      notationAfter: null,
      skills: ['absolute-value'],
      prerequisites: ['radicals', 'absolute-value'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = √x on [0, 30] with 6 and 9; model |√6 − 3| + |2√6 − 4| (never E).' },
      ],
    },
    n22Q4a: {
      hybridOnly: true,
      route: [
        '|x − 1| ≤ 3. Solve (card solve, his ⇔ chain, may start from the bars): −3 ≤ x − 1 ≤ 3 ⇔ −2 ≤ x ≤ 4. Confusion: subtracting 1 (n22_abs_shift).',
        'Draw (card draw, the IntervalBuilder on a line graduated in units from −3 to 5): [−2 ; 4], both ends closed.',
        'Conclude (a pick): x ∈ [−2 ; 4]. Confusions: open brackets (n22_bracket_open), [−4 ; 2] (n22_abs_shift).',
        'Never first: the interval.',
      ],
      notationAfter: null,
      skills: ['absolute-value', 'inequalities'],
      prerequisites: ['absolute-value', 'inequalities'],
      components: [
        { name: 'IntervalBuilder', when: 'the card draw itself (never with the answer drawn)' }, { name: 'FunctionPlot', when: 'when needed: g(x) = x − 3 on [0, 6]; model |x − 3| ≤ 2 (never the question).' },
      ],
    },
    n22Q4b: {
      hybridOnly: true,
      route: [
        'Uses −2 ≤ x ≤ 4 (4.a). Start (card rewrite, a pick): −4 ≤ 2x ≤ 8. Confusion: order reversed (n22_positive_flips).',
        'Upper (card compare, fn_relation): 2x + 1 ≤ 2 × 4 + 1 = 9.',
        'Lower (card bound): 2x + 1 ≥ 2 × (−2) + 1 = −3.',
        'Conclude (a pick): −3 ≤ 2x + 1 ≤ 9. Confusion: −4 and 8, the + 1 forgotten (n22_forgot_add).',
        'Never first: the two bounds.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = 4x + 3 on [0, 3] with 1 and 2; model 4x + 3 on [1, 2] (never 2x + 1 values).' },
      ],
    },
```

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
