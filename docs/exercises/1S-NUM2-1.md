# 1s-num2-1

- Chapter: `1s.activites-numeriques-ii` (Activités numériques II, year 1s)
- Subject: analysis (algebra: powers, radicals, order, absolute value, encadrements)
- Source: our own exercise, «Exercice 1» of `docs/exercises/1s/CH10_ACTIVITES_NUMERIQUES_II.md` (values checked by `check_ch10.py`: all 22967 checks passed, 2026-12-12)
- Model in the app: `1s-num2-3` (same chapter, picks, lines and proof chains)
- Stage: 3 (pack B2-line pilot, `docs/content/D_BATCH4.md` session 6). Question prefix `n21`.
- Generator (outside the repo): the shared notes folder, `b2-line/num21/` (`./run.sh <stage>`).

## Séries and devoirs read first

Same chapter and class as `1s-num2-3`: the list of 15 séries and devoirs read on 2026-12-11 is in `docs/exercises/1S-NUM2-3.md`. What they share and this exercise keeps (own numbers, own words): powers and scientific notation (items 4, 10, 11), radicals reduced to m√3 and compared (items 3, 5, 14), a rationalised denominator (items 5, 7, 8), |…| written without bars (items 2, 5, 6), encadrements from a decimal one and rounding (items 2, 10), an interval from 1 ≤ 2x − 3 ≤ 7 and encadrements of a linear expression (items 6, 7, 15).

## Stage 0: the plan

The exercise, as printed: see «Exercice 1» in `docs/exercises/1s/CH10_ACTIVITES_NUMERIQUES_II.md` (15 questions). No `statement`; part openings: «On pose a = √3 − 1» (3), «On donne 1,732 < √3 < 1,733» (5), «Soit x un réel tel que −1 ≤ 2x − 3 ≤ 1/2» (6).

| Question | Asked | Template (engine) | Cards |
|---|---|---|---|
| n21Q1a | A = (2⁵ × 3⁻² × 6³)/(4³ × 3) = 4 | `num_power` (rules of powers as steps) | idea (pick), compute, conclude (pick) |
| n21Q1b | B = 1,8 × 10⁶, ordre de grandeur 2 × 10⁶ | `num_sci` with `order` | idea, compute, approx, conclude |
| n21Q2a | C = √75 − 2√12 + √27 = 4√3 | `num_radical` (simplest) | idea, compute, conclude |
| n21Q2b | (√3 − 1)(√3 + 1) = 2, D = 2/(√3 − 1) = √3 + 1 | `num_power` + `more` | idea, compute, compute2, conclude |
| n21Q2c | 2√3 < 3√2 | `num_claim` | idea, compare, conclude |
| n21Q3a | 1 < √3 < 2, then 0 < a < 1 | `num_claim` (constant a) + proof chain (lower reason cards) | idea, compare, conclude (proof) |
| n21Q3b | a² = 4 − 2√3 | `num_exact`, given goal | idea, compute, conclude |
| n21Q3c | a² < a < √a < 1/a | `num_claim` + proof chain | idea, compare, conclude (proof) |
| n21Q3d | 4 − 2√3 < √3 − 1, then again by 5 < 3√3 | `num_claim` | idea, compare, conclude |
| n21Q4 | F = \|√3 − 2\| + \|1 − √3\| = 1 | `abs_number` | sign (pick), compute, conclude |
| n21Q5a | 0,732 < a < 0,733; 0,534 < a² < 0,536 | `num_bounds` (given √3), a² by 4 − 2√3 | idea, compare, compare2, conclude |
| n21Q5b | 1/a = (√3 + 1)/2, 1,366 < 1/a < 1,3665, 1,366 à 10⁻³ près, arrondi 1,37 | `num_bounds` via (√3 + 1)/2 | idea (pick: the check of 1/a), compare, conclude (pick: approximations) |
| n21Q6a | x ∈ [1 ; 7/4], drawn on a line in quarters | `interval_draw` with `solve` (⇔ chain) and `start` | solve, draw (IntervalBuilder), conclude |
| n21Q6b | 3/2 ≤ 5 − 2x ≤ 3 | `fn_relation` with `lower` on [1 ; 7/4] | idea, compare, bound, conclude |
| n21Q6c | \|x − 2\| = 2 − x, 1/4 ≤ \|x − 2\| ≤ 1 | `abs_on` with `bounds` | sign, compute, compare, bound, conclude |

Nothing new for the app beyond pack B2-line (`tpl.numbers`, `tpl.absolute_value`, `comp.IntervalBuilder`), built in the same session. Parallel batch: nothing new, defaults used (D_BATCH4: no owner questions mid-way).

## Decisions (defaults)

- 5b: the form 1/a = (√3 + 1)/2 is a pick (card idea, the conjugate), the encadrement of 1/a is his line (num_bounds with `via`), the approximation to 10⁻³ and the rounding to the hundredth are the conclusion pick: the board has no line kind for «valeur approchée à 10⁻³ près».
- 6a: the ⇔ chain is his line (card solve), the drawing is the IntervalBuilder on card draw, judged end by end by the engine; the line is graduated in quarters from 0 to 2.
- 3.a and 3.c end in a proof chain (reasons from the lower cards, pack G0).
- 4 and 6.c use our own `n21_abs_sign`, not a shared slip.

## Built (2026-12-12)

All 15 questions on the board, warm-up of 4, trips, 51 help ladders (3 levels, kinds, 3 prepared questions each), 22 misconceptions (6 line slips). `npm run check:exercise -- 1s-num2-1 --stage 3 --fast`: stages 1 to 3 pass. Generator (outside the repo): side-session notes `b2-line/num21/` (`./run.sh <stage>`).

## Tutor notes

For `src/ai/packs/notes.ts` at registration (stage 4, the coordinator's turn), one entry per question:

```ts
    n21Q1a: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): write 6³ = 2³ × 3³ and 4³ = (2²)³ = 2⁶. Confusions: (2²)³ = 2⁵ (n21_power_of_power), computing 6³ and 4³ first.',
        'Compute (card compute, num_power): A = (2⁵ × 2³ × 3⁻² × 3³)/(2⁶ × 3) = 2⁸ × 3/(2⁶ × 3) = 2² = 4. Slips: 8 (mut.n21_power_of_power), 36 (mut.n21_negative_exponent).',
        'Conclude (card conclude, a pick): A = 4.',
        'Never first: A = 4.',
      ],
      notationAfter: null,
      skills: ['powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x³ on [−2, 2]; model numbers powers of 2 and 5 (never A or the numbers of the question).' },
      ],
    },
    n21Q1b: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): 0,00045 = 4,5 × 10⁻⁴. Confusions: 4,5 × 10⁴ (n21_sci_sign), 45 × 10⁻⁵ (n21_sci_form).',
        'Compute (card compute, num_sci): B = (4,5 × 2,4)/0,6 × 10⁻⁴⁺⁷⁺² = 18 × 10⁵ = 1,8 × 10⁶.',
        'Order (card approx): 2 × 10⁶. Confusion: 1 × 10⁶ (n21_order_truncated).',
        'Conclude (a pick): 1,8 × 10⁶ and 2 × 10⁶.',
        'Never first: 1,8 × 10⁶.',
      ],
      notationAfter: null,
      skills: ['scientific-notation'],
      prerequisites: ['scientific-notation'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = 10x on [0, 1]; model numbers 0,0032 and 3,7 × 10⁻² (never B).' },
      ],
    },
    n21Q2a: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): √75 = √(25 × 3) = 5√3. Confusions: √75 = √72 + √3 (n21_root_of_sum), 3√25.',
        'Compute (card compute, num_radical): C = 5√3 − 4√3 + 3√3 = 4√3. Slips: √54 (mut.n21_root_of_sum), 6√3 (mut.n21_coeff_lost).',
        'Conclude (a pick): C = 4√3, m = 4.',
        'Never first: m = 4.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x² on [−4, 4]; model numbers √20, √50 and √8 (never C).' },
      ],
    },
    n21Q2b: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): multiply by the conjugate √3 + 1. Confusions: by √3 − 1 (n21_conjugate_sign), by √3.',
        'Product (card compute, num_power): (√3 − 1)(√3 + 1) = 3 − 1 = 2. Slip: 4 (mut.n21_conjugate_plus).',
        'D (card compute2, the `more` value): 2(√3 + 1)/2 = √3 + 1.',
        'Conclude (a pick): product 2 and D = √3 + 1.',
        'Never first: D = √3 + 1.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x²; model numbers √5 − 2 and √7 − 2 (never √3).' },
      ],
    },
    n21Q2c: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): 2√3 = √12 and 3√2 = √18. Confusions: comparing 2 and 3 only (n21_compare_coefficients), 2√3 = √6 (n21_enter_unsquared).',
        'Compare (card compare, num_claim): 2√3 = √12 < √18 = 3√2.',
        'Conclude (a pick): 2√3 < 3√2.',
        'Never first: which one is bigger.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = √x on [0, 20]; model numbers 3√2 and 2√5 (never 2√3).' },
      ],
    },
    n21Q3a: {
      hybridOnly: true,
      route: [
        'a = √3 − 1. Idea (card idea, a pick): 1 < 3 < 4. Confusions: the calculator (n21_calculator_proof), 2 < 3 < 9.',
        'Encadrement (card compare, num_claim with a as a constant): 1 < √3 < 2, then 0 < a < 1.',
        'Proof (card conclude, a chain): 1 < √3 < 2 (root keeps order; slip 1 < √3 < 4, n21_root_not_taken), then 0 < a < 1 (retract 1).',
        'Never first: 0 < a < 1 with its reasons.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = √x on [0, 10] with 4, 5, 9; model number √5 − 2 (never √3).' },
      ],
    },
    n21Q3b: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): (u − v)² = u² − 2uv + v². Confusions: u² − v² (n21_square_two_terms), a plus in the middle.',
        'Compute (card compute, num_exact, given): (√3 − 1)² = 3 − 2√3 + 1 = 4 − 2√3. Slip: 2 (mut.n21_square_two_terms).',
        'Conclude (a pick).',
        'Never first: the three terms.',
      ],
      notationAfter: null,
      skills: ['radicals'],
      prerequisites: ['radicals'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x²; model numbers (√6 − 1)² and (5 − 2)² (never √3).' },
      ],
    },
    n21Q3c: {
      hybridOnly: true,
      route: [
        'Uses 0 < a < 1 (3.a). Idea (card idea, a pick): a − a² = a(1 − a) > 0. Confusions: the square is always bigger (n21_square_bigger), the calculator.',
        'Order (card compare, num_claim): a² < a, a < √a, √a < 1 < 1/a, then a² < a < √a < 1/a.',
        'Proof (card conclude, a chain of four): a² < a; a < √a; 1 < 1/a (slip 1/a < 1, n21_inverse_keeps_order); the order.',
        'Never first: the order of the four.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x − x² on [0, 1] with 0,5 marked; model number 0,5 (never a).' },
      ],
    },
    n21Q3d: {
      hybridOnly: true,
      route: [
        'Uses a² = 4 − 2√3 (3.b) and a² < a (3.c). Idea (card idea, a pick): it is a² < a.',
        'Difference (card compare, num_claim): (√3 − 1) − (4 − 2√3) = 3√3 − 5, and 5 = √25 < √27 = 3√3.',
        'Conclude (a pick): 4 − 2√3 < √3 − 1. Confusion: 5 > 3√3 because 5 > 3 (n21_compare_coefficients).',
        'Never first: the sign of the difference.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = √x; model numbers 3 and 2√2 (never 5 and 3√3).' },
      ],
    },
    n21Q4: {
      hybridOnly: true,
      route: [
        'Uses 1 < √3 < 2 (3.a). Signs (card sign, a pick): √3 − 2 < 0 and 1 − √3 < 0. Confusion: bars removed without the sign (n21_abs_sign).',
        'Compute (card compute, abs_number): F = 2 − √3 + √3 − 1 = 1.',
        'Conclude (a pick): F = 1.',
        'Never first: F = 1.',
      ],
      notationAfter: null,
      skills: ['absolute-value'],
      prerequisites: ['absolute-value'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = x − 2 on [0, 4]; model numbers |√5 − 3| and |2 − 7| (never F).' },
      ],
    },
    n21Q5a: {
      hybridOnly: true,
      route: [
        'Given 1,732 < √3 < 1,733; uses a² = 4 − 2√3 (3.b). Idea (card idea, a pick): × (−2) reverses the order: −3,466 < −2√3 < −3,464. Confusion: order kept (n21_negative_keeps_order).',
        'a (card compare, num_bounds): 0,732 < a < 0,733.',
        'a² (card compare2, via 4 − 2√3): 0,534 < a² < 0,536.',
        'Conclude (a pick).',
        'Never first: the bounds.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = −2x on [0, 3]; model encadrement 2,449 < √6 < 2,45 (never √3).' },
      ],
    },
    n21Q5b: {
      hybridOnly: true,
      route: [
        'Uses the product 2 (2.b). Idea (card idea, a pick): 1/a = (√3 + 1)/2 by the conjugate. Confusion: 1/√3 − 1 (n21_inverse_split).',
        'Encadrement (card compare, num_bounds via (√3 + 1)/2): 2,732 < √3 + 1 < 2,733, so 1,366 < 1/a < 1,3665.',
        'Conclude (a pick): 1/a ≈ 1,366 to 10⁻³, rounded to the hundredth 1,37. Confusion: 1,36 (n21_round_truncated).',
        'Never first: 1,37.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = (x + 1)/2 on [1, 3]; model encadrement 2,2245 < u < 2,225 (never 1/a).' },
      ],
    },
    n21Q6a: {
      hybridOnly: true,
      route: [
        '−1 ≤ 2x − 3 ≤ 1/2. Solve (card solve, his ⇔ chain): 2 ≤ 2x ≤ 7/2 ⇔ 1 ≤ x ≤ 7/4. Confusion: stop at 2x (n21_forgot_divide).',
        'Draw (card draw, the IntervalBuilder on a line graduated in quarters from 0 to 2): [1 ; 7/4], both ends closed.',
        'Conclude (a pick): x ∈ [1 ; 7/4]. Confusion: open brackets (n21_bracket_open).',
        'Never first: the interval.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'IntervalBuilder', when: 'the card draw itself (never with the answer drawn)' }, { name: 'FunctionPlot', when: 'when needed: g(x) = 2x − 3 on [0, 2,5]; model 2 ≤ 4x − 2 ≤ 6 (never the question).' },
      ],
    },
    n21Q6b: {
      hybridOnly: true,
      route: [
        'Uses 1 ≤ x ≤ 7/4 (6.a). Start (card rewrite, a pick): −7/2 ≤ −2x ≤ −2. Confusion: order kept (n21_negative_keeps_order).',
        'Upper (card compare, fn_relation): 5 − 2x ≤ 5 − 2 = 3.',
        'Lower (card bound): 5 − 2x ≥ 5 − 7/2 = 3/2.',
        'Conclude (a pick): 3/2 ≤ 5 − 2x ≤ 3.',
        'Never first: the two bounds.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = 5 − 2x on [0, 2,5] with 1 and 1,75; model 3 − x on [1, 2] (never 5 − 2x values).' },
      ],
    },
    n21Q6c: {
      hybridOnly: true,
      route: [
        'Uses 1 ≤ x ≤ 7/4 (6.a). Sign (card sign, a pick): −1 ≤ x − 2 ≤ −1/4 < 0. Confusion: positive (n21_abs_sign).',
        'Rewrite (card compute, abs_on): |x − 2| = −(x − 2) = 2 − x.',
        'Upper (card compare): 2 − x ≤ 2 − 1 = 1. Lower (card bound): 2 − x ≥ 2 − 7/4 = 1/4.',
        'Conclude (a pick): |x − 2| = 2 − x and 1/4 ≤ |x − 2| ≤ 1.',
        'Never first: the bounds.',
      ],
      notationAfter: null,
      skills: ['absolute-value'],
      prerequisites: ['absolute-value'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: g(x) = 2 − x on [0, 2]; model |x − 4| on [0, 1] (never |x − 2|).' },
      ],
    },
```

## Review

Everything is `reviewed: false` until a Tunisian math teacher reads the Arabic.
