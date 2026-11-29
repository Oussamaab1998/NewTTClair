/**
 * What the tutor needs per question beyond the exercise JSON: a short route
 * outline (English, model-facing), when exam notation may appear, the skills
 * and their older prerequisites, and the components that fit. Authored by the
 * dev team from the owner's method session; reviewed: false.
 */
export interface QuestionNotes {
  route: string[];
  /** Exam notation (C(n,k), the binomial law) only after this node is credited on any graph. */
  notationAfter: string | null;
  skills: string[];
  prerequisites: string[];
  /** The app's interactive components that fit, and the moment each one helps. */
  components: { name: string; when: string }[];
  /**
   * Notes written for the one-move AI of the hybrid lesson only (the pack of
   * src/ai/move): the AI-led chat is not offered on this question.
   */
  hybridOnly?: true;
}

/**
 * Questions the AI tutor leads (a pack with notes); the others keep the
 * scripted lesson for now. Notes marked `hybridOnly` do not count: they feed
 * the hybrid lesson's moves, and the AI-led chat was never written for them.
 */
export function hasTutorNotes(exerciseId: string, questionId: string): boolean {
  const notes = TUTOR_NOTES[exerciseId]?.[questionId];
  return notes !== undefined && notes.hybridOnly !== true;
}

export const TUTOR_NOTES: Readonly<
  Record<string, Readonly<Record<string, QuestionNotes>>>
> = {
  '3s-se-asymptotes-ex2': {
    /*
     * 3ème Sc. exp., limites et comportements asymptotiques
     * (docs/exercises/3S-SE-ASYMPTOTES-EX2.md). f(x) = √(x² + 2x + 5) =
     * √((x + 1)² + 4), the distance from the antenna A(−1, 2) to the car
     * M(x, 0) (the bank calls it d; the board reads only f, g, h…). Symmetry
     * axis x = −1, minimum 2 at H(−1, 0), slanted asymptotes y = x + 1 at +∞
     * and y = −x − 1 at −∞. Hybrid lesson only; the engine computes and
     * judges every value.
     */
    la2_1a: {
      hybridOnly: true,
      route: [
        'Formula (card idea, a pick): AM = √((x_M − x_A)² + (y_M − y_A)²). Confusions: the two gaps added (la2_distance_sum), the root forgotten (la2_distance_no_root).',
        'Calculation (card rewrite, a line): √((x − (−1))² + (0 − 2)²) = √(x² + 2x + 1 + 4) = √(x² + 2x + 5). Slips: x − (−1) written x − 1 (la2_minus_negative), (x + 1)² = x² + 1 (la2_square_sum).',
        'Conclusion (card conclude, a pick): true for every real x, no condition was used.',
        'Another example if asked: B(3, 3), N(x, 0) gives √(x² − 6x + 18).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'writing-conclusion'],
      prerequisites: [],
      components: [],
    },
    la2_1b: {
      hybridOnly: true,
      route: [
        'Canonical form (card rewrite, a line): x² + 2x + 5 = (x + 1)² + 4. Slip: (x + 1)² + 5 (la2_square_constant).',
        'Comparison (card compare, a line): (x + 1)² + 4 ≥ 4 > 0. The decisive fact: a square is ≥ 0.',
        'Conclusion (card conclude, a pick): defined (positive under the root) and continuous (root of a continuous positive polynomial). Confusion: only «defined» concluded (la2_half_shown).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-domain-check'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^2+2x+5 on [−4, 2], range [−1, 14], hline at 4, point at −1: the parabola never goes below 4',
        },
      ],
    },
    la2_2a: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): replace x in the canonical form √((x + 1)² + 4). Confusions: computing f(−x) (la2_parity_instead), f(−2 − x) = −2 − f(x) (la2_composition_split).',
        'Calculation (card rewrite, lines): √((−2 − x + 1)² + 4) = √((−x − 1)² + 4) = √((x + 1)² + 4). The decisive fact: (−x − 1)² = (x + 1)². Slip: the sign in the bracket lost (la2_bracket_sign).',
        'Axis (card conclude, a pick): Q′(−2 − x, f(x)) is on (C), so x = −1 is an axis of symmetry. Confusions: the y-axis (la2_axis_zero), a centre (la2_center_axis).',
        'For the car (pick p_car): two positions symmetric about H(−1, 0) are equally far from the antenna.',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'writing-interpretation'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x^2+2x+5) on [−6, 4], range [0, 6], vline at −1, point at −1: fold the curve on the vertical line',
        },
      ],
    },
    la2_2b: {
      hybridOnly: true,
      route: [
        'Writing (card rewrite, a pick): f(x) = √((x + 1)² + 4). Confusions: √(a + b) = √a + √b (la2_root_split), the root dropped (la2_root_dropped).',
        'Comparison (card compare, a line): f(x) = √((x + 1)² + 4) ≥ √4 = 2, the root being increasing.',
        'Minimum (card conclude, a pick): equality only when (x + 1)² = 0, x = −1: the car at H. Confusions: the minimum at O (la2_min_at_zero), never reached (la2_min_not_reached).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x^2+2x+5) on [−6, 4], range [0, 6], hline at 2, point at −1: the curve touches y = 2 once',
        },
      ],
    },
    la2_3a: {
      hybridOnly: true,
      route: [
        'Form (card rewrite, a pick): every term under the root → +∞, no forme indéterminée. Confusions: «factor first» (not_indeterminate), √(+∞) unknown (la2_root_unknown).',
        'Limit (card limit, a lim line): lim(x→+∞) f(x) = +∞. Slips: −∞ (inf_sign), 0 (la2_limit_zero).',
        'Meaning (card interpret, a pick): the distance grows without bound; no horizontal asymptote (la2_infinite_horizontal).',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x^2+2x+5) on [−1, 10], range [0, 12]: it climbs without stopping',
        },
      ],
    },
    la2_3b: {
      hybridOnly: true,
      route: [
        'At −∞, x² → +∞ and 2x → −∞ under the root: a forme indéterminée.',
        'Rewrite (card rewrite, a lim line): factor x² under the root, √(x²(1 + 2/x + 5/x²)).',
        'Limit (card limit): x² → +∞, the bracket → 1, so +∞. Slip: −∞ because x is negative (inf_sign); a root is positive.',
        'Meaning (card interpret, a pick): the distance grows without bound to the left too.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x^2+2x+5) on [−10, 1], range [0, 12]',
        },
        {
          name: 'LimitExplorer',
          when: 'fn expr:sqrt(x^2+2x+5), direction -inf: slide x to the left and watch f(x) grow',
        },
      ],
    },
    la2_4a: {
      hybridOnly: true,
      route: [
        'Absolute value (card rewrite, a pick): |x + 1| = √((x + 1)²). Confusions: |x + 1| = x + 1 (la2_abs_dropped), = (x + 1)² (la2_abs_square).',
        'Comparison (card compare, a line): f(x) = √((x + 1)² + 4) > √((x + 1)²) = |x + 1|, the root strictly increasing.',
        'Deduction (pick p_deduce): |a| ≥ a and |a| ≥ −a give f(x) − x − 1 > 0 and f(x) + x + 1 > 0, for every x. Confusion: only one of the two (la2_half_shown).',
        'Conclusion (card conclude, a pick): strict, for every real x. Confusion: ≥ only (strict_needed).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x^2+2x+5)-abs(x+1) on [−8, 6], range [−0.5, 2.5], hline at 0: the gap stays above 0',
        },
      ],
    },
    la2_4b: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): multiply and divide by f(x) + x + 1, which is > 0 by 4.a. Confusions: squaring the difference (la2_square_difference), splitting the root (la2_root_split).',
        'Calculation (card rewrite, a line): (x² + 2x + 5 − (x + 1)²)/(f(x) + x + 1) = 4/(f(x) + x + 1). Slip: a plus between the squares (la2_conj_plus).',
        'Conclusion (card conclude, a pick): true for every x; nothing is excluded (la2_den_zero_wrong).',
        'Another example if asked: √10 − 3 = 1/(√10 + 3).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'writing-domain-check'],
      prerequisites: ['inequalities'],
      components: [],
    },
    la2_4c: {
      hybridOnly: true,
      route: [
        'Difference (card rewrite, a lim line): lim(f(x) − (x + 1)) = lim 4/(√(x² + 2x + 5) + x + 1), from 4.b.',
        'Limit (card limit): a fixed number over something → +∞ gives 0. Slip: 4, the numerator (la2_numerator_limit).',
        'Meaning (card interpret, a pick): Δ : y = x + 1 is an oblique asymptote at +∞. Confusions: y = 0 horizontal (la2_hor_for_oblique), the curve cuts Δ (la2_asym_cut).',
        'Position (pick p_position): f(x) − (x + 1) > 0 by 4.a, so (C) is above Δ. Confusions: below (la2_position_reversed), read from the limit (la2_position_from_limit).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x^2+2x+5)-(x+1) on [0, 30], range [−0.3, 2.5], asymptote marker at 0: the gap shrinks to 0, always positive (f with its slanted line cannot be drawn yet)',
        },
        {
          name: 'LimitExplorer',
          when: 'fn expr:sqrt(x^2+2x+5)-(x+1), direction +inf: slide x and watch the gap tend to 0',
        },
      ],
    },
    la2_4d: {
      hybridOnly: true,
      route: [
        'Difference (card rewrite, a lim line): lim(f(x) − (−x − 1)) = lim 4/(√(x²(1 + 2/x + 5/x²)) − x − 1); the root is factored as in question 3 at −∞.',
        'Limit (card limit): the denominator → +∞, so 0.',
        'Meaning (card interpret, a pick): Δ′ : y = −x − 1 is an oblique asymptote at −∞.',
        'Symmetry (pick p_sym): the symmetric of (x, x + 1) about x = −1 is (−2 − x, x + 1), on Δ′. Confusions: Δ and Δ′ parallel (la2_parallel_lines), symmetric about O (la2_center_axis).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x^2+2x+5)+x+1 on [−30, −1], range [−0.3, 2.5], asymptote marker at 0: the gap shrinks to 0 on the left',
        },
      ],
    },
    la2_5a: {
      hybridOnly: true,
      route: [
        'Sign (card rewrite, a pick): for x ≥ −1 both f(x) and x + 1,1 are positive, so squaring keeps the order. Confusions: squaring without checking (la2_square_any_sign), squaring reverses (la2_square_reverses).',
        'Chain (card solve, lines of ⇔): f(x) < x + 1,1 ⇔ x² + 2x + 5 < (x + 1,1)² ⇔ 3,79 < 0,2x ⇔ x > 18,95.',
        'Meaning (card conclude, a pick): past abscissa 18,95, AM and HM differ by less than 100 m (the asymptote in kilometres). Confusions: before the point (la2_equiv_reversed), AM itself small (la2_difference_read).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-interpretation'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x^2+2x+5)-(x+1) on [−1, 30], range [0, 2.2], hline at 0.1, vline at 18.95: the gap goes under 0.1 after the vertical line',
        },
      ],
    },
    la2_5b: {
      hybridOnly: true,
      route: [
        'Condition (card rewrite, a pick): 25 > 18,95, so 5.a applies. Confusions: the calculator (la2_calculator), the limit used for a value (la2_limit_for_value).',
        'Upper bound (card compare, a line): f(25) < 25 + 1,1 = 26,1.',
        'Encadrement (card conclude, a pick): 4.a gives f(25) > 26, so 26 < f(25) < 26,1. Confusions: one bound only (la2_half_shown), bounds on the wrong side (la2_bound_wrong).',
        'Check without a root if asked: 26² = 676 < 680 < 681,21 = 26,1².',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: [],
      components: [],
    },
  },
  '3s-se-generalites-ex1': {
    /*
     * 3ème Sc. exp., généralités sur les fonctions (docs/exercises/3S-SE-GENERALITES-EX1.md).
     * f(x) = 2x/(x² + 1) on ℝ: parity, majorant/maximum, minorant/minimum,
     * sense of variation by the sign of f(a) − f(b), the table; then
     * h(x) = √f(x). No derivatives, no limits in this chapter. Hybrid lesson
     * only; the engine computes and judges every value.
     */
    gn1Q1: {
      hybridOnly: true,
      route: [
        'Domain (card domain, a pick): x^2 + 1 > 0, so D_f = R, symmetric about 0.',
        'Calculation (card rewrite, a line from f(-x)): 2(-x)/((-x)^2+1) = -2x/(x^2+1). The decisive fact: (-x)^2 = x^2, only the numerator changes sign. Confusions: (-x)^2 = -x^2 (square_keeps_sign), the minus put on the square too.',
        'Conclusion (card conclude, a pick): f odd, the curve symmetric about the origin O (not the y-axis: that is for an even function).',
        'Another example if asked: u(x) = 5x/(x^2+7).',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'function-parity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'PointOnCurve',
          when: 'fn expr:2x/(x^2+1), showMirror true, domain [-4, 4]: (x, f(x)) and (-x, -f(x)) are symmetric about O',
        },
      ],
    },
    gn1Q2a: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): write 1 as (x^2+1)/(x^2+1).',
        'Calculation (card rewrite, a line from 1 - 2x/(x^2+1)): (x^2 + 1 - 2x)/(x^2+1) = (x-1)^2/(x^2+1). Confusions: 1 subtracted from the numerator only (one_not_rewritten), (x+1)^2 (square_sign_wrong).',
        'Conclusion (card conclude, a pick): true for every real x; it says nothing yet about the sign of f.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'fractions-operations'],
      prerequisites: ['fractions-operations'],
      components: [],
    },
    gn1Q2b: {
      hybridOnly: true,
      route: [
        'Start (card rewrite, a pick): use 2.a, the difference 1 - f(x).',
        'Comparison (card compare, a line): 1 - f(x) = (x-1)^2/(x^2+1) >= 0, a square over a positive number.',
        'Conclusion (pick): f(x) <= 1, f majorée par 1 (large inequality: it is reached). Then the maximum (pick): f(1) = 1, the bound is reached, so 1 is the maximum. Confusion: majorée taken as maximum without the point (bound_is_extremum).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'f on [-5, 5] with an hline at 1 and a point at 1: the curve stays under y = 1 and touches it once',
        },
      ],
    },
    gn1Q2c: {
      hybridOnly: true,
      route: [
        'Start (card rewrite, a pick): -x is a real too, so f(-x) <= 1 by 2.b.',
        'Comparison (card compare, a line): f(x) = -f(-x) >= -1; multiplying by -1 flips the inequality. Confusion: the sense kept (order_kept_when_negating). The claim f(x) >= -1 copied alone finishes nothing.',
        'Conclusion (pick): f minorée par -1; minimum (pick): f(-1) = -f(1) = -1 is reached, not f(0) = 0 (min_at_zero).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'function-parity'],
      prerequisites: ['function-parity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'f on [-5, 5] with an hline at -1 and points at -1 and 1: the minimum is the mirror of the maximum through O',
        },
      ],
    },
    gn1Q3a: {
      hybridOnly: true,
      route: [
        'Picks only (two letters a and b: no line is judged). Same denominator (a^2+1)(b^2+1); numerator 2a(b^2+1) - 2b(a^2+1).',
        'Factorise: 2ab^2 - 2a^2b + 2a - 2b = 2ab(b - a) + 2(a - b) = 2(a - b)(1 - ab), using b - a = -(a - b). Confusions: fractions subtracted part by part (fraction_subtract_parts), 2(a-b)(1+ab) (factor_sign_wrong).',
        'Conclusion: true for all reals a and b. A numeric check with two small numbers helps.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'distributivity'],
      prerequisites: ['fractions-operations'],
      components: [],
    },
    gn1Q3b: {
      hybridOnly: true,
      route: [
        'Picks only. The denominator is positive; for a < b, a - b < 0.',
        'On [0, 1]: ab < 1, so 1 - ab > 0 and f(a) - f(b) < 0: strictly increasing. On [1, +inf[: ab > 1, so 1 - ab < 0 and f(a) - f(b) > 0: strictly decreasing.',
        'Confusions: ab > 1 for numbers in [0, 1] (product_bound_wrong), the same sign kept on both intervals (sign_copied_across).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'variation-table'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'f on [0, 6] with a point and a vline at 1: it rises to 1, then falls',
        },
      ],
    },
    gn1Q3c: {
      hybridOnly: true,
      route: [
        'Negative side (pick): f odd keeps the same sense on the symmetric interval (an even function reverses it): increasing on [-1, 0], decreasing on ]-inf, -1].',
        'Value (card top, a line): f(1) = 2/(1+1) = 1. Confusion: the +1 forgotten (plus_one_forgotten).',
        'Values (pick): f(0) = 0, f(-1) = -f(1) = -1. Table (pick): decreasing to -1, increasing from -1 to 1 through 0, then decreasing. No limits are asked in this chapter.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'function-parity'],
      prerequisites: ['function-parity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'f on [-6, 6] with points at -1, 0 and 1: the whole table on the curve',
        },
      ],
    },
    gn1Q4a: {
      hybridOnly: true,
      route: [
        'Condition (pick): h(x) exists iff f(x) >= 0 (zero has a square root).',
        'Solve (card solve, a chain of ⇔): 2x/(x^2+1) >= 0 ⇔ 2x >= 0 ⇔ x >= 0, since x^2 + 1 > 0.',
        'Set (pick): D_h = [0, +inf[, closed at 0. Confusions: 0 excluded (sqrt_zero_excluded), only the denominator checked (sqrt_condition_forgotten).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'sign-of-product'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'f on [-5, 5] with colorBySign true (solid where f > 0, dashed where f < 0) and a point at 0',
        },
      ],
    },
    gn1Q4b: {
      hybridOnly: true,
      route: [
        'Known bounds (pick): on D_h, 0 <= f(x) <= 1 (4.a and 2.b).',
        'Comparison (card compare, a line): h(x) = sqrt(2x/(x^2+1)) <= sqrt(1) = 1; the square root keeps the order. The claim h(x) <= 1 copied alone finishes nothing.',
        'Conclusion (pick): 0 <= h(x) <= 1, minorée and majorée: bornée (one bound is not enough, bounded_needs_both).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'h = sqrt(2x/(x^2+1)) on [0, 6] with an hline at 1 and a point at 1',
        },
      ],
    },
    gn1Q4c: {
      hybridOnly: true,
      route: [
        'Picks only. f is strictly increasing and >= 0 on [0, 1] (3.b), so 0 <= f(a) < f(b) for 0 <= a < b <= 1.',
        'The square root is strictly increasing on [0, +inf[: sqrt(f(a)) < sqrt(f(b)), so h is strictly increasing on [0, 1]. No derivative needed.',
        'Confusion: the square root reverses the order between 0 and 1 (sqrt_reverses_order): it enlarges those numbers but keeps their order.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'inequalities'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'h = sqrt(2x/(x^2+1)) on [0, 4] with points at 0 and 1: it rises from 0 to 1',
        },
      ],
    },
  },
  'bac2022c-sc-ex2': {
    '1': {
      route: [
        'Opening: tell the route (plan, count, check, write on paper, then a similar question alone) and that «ما نعرفش» is a good answer. No maths yet.',
        'Plan: he orders the three plan cards (shown shuffled, input "order"). After a right order, one line on why: dividing comes last because it needs both numbers.',
        'Read: he taps the word of the statement that says whether order matters (simultanément: drawn together, order does not matter).',
        'Total: he writes the count of all draws as a line. Typical first idea: a falling product (10*9*8 = 720 counts ORDERED draws) or a wrong start (10+3). Repair: a small box he lists by hand, his rule predicted then checked, "with order vs together" on pairs (12 vs 6), the link between the two numbers, his rule tested on triples (24 vs 4, each group written 6 ways), then the real total 720 / (3*2*1) = 120 with the reason in his words. Only then name it C(10,3).',
        'Favourable: a draw with exactly one red is one red + two blacks. He counts each part, then combines. If he does not know: a small urn (2 reds, 4 blacks) where he lists one red with every black pair. Slips: one-ball choice treated with the order rule (writes 1 for the red part), black pair without its division (6*5 = 30), adding the parts instead of multiplying.',
        'Ratio: favourable / total; "can this be a probability?" catches 120/60; simplify; compare with the target 1/2 the exam gives.',
        'Paper: the write-up fills from his own credited lines (write_paper).',
        'Recipe: he picks his recipe sentences (input "order" with the recipe cards, distractors included), then the clean method card.',
        'Similar questions without help: same structure (5 red, 9 black) then the twist (no red, 7 red 5 black).',
      ],
      notationAfter: 'total',
      skills: [
        'simultaneous-draw',
        'ordering-vs-choosing',
        'combinations-count',
        'multiplication-principle',
        'probability-by-counting',
      ],
      prerequisites: [
        'order-of-operations',
        'brackets-division',
        'listing-systematically',
        'fractions-simplify',
      ],
      components: [
        {
          name: 'GroupBoxes',
          when: 'after he divides the ordered count by the wrong number (720/3) or cannot say why divide by 3*2*1: a SMALL twin (4 to 6 balls, k = 3) where he opens boxes and counts the orderings of one group himself. Never the exercise urn.',
        },
        {
          name: 'Urn',
          when: 'when he is unsure what one draw is or that the balls come out together: he taps balls to make one draw. On a small case (case_id) when he asks to see a box.',
        },
        {
          name: 'ChoiceProduct',
          when: 'after he adds the parts (4 + 15) or cannot say why the red part and the black pair multiply: two stages on a small twin (2 reds, 4 blacks), he picks one in each and sees the cell they make.',
        },
        {
          name: 'PartWholeBar',
          when: 'after a probability above 1 (120/60 = 2, 56/30): feedback mode with his own part and whole, he sees his value past the whole.',
        },
      ],
    },
    '2': {
      route: [
        'Opening: same urn and same draw as Question 1; only the event changes (B: no red ball). Tell the route (plan, count, check, paper, two similar questions alone) and that «ما نعرفش» is a good answer.',
        'Plan: the SAME three plan cards as Question 1 (input "order", shuffled): he sees the plan transfers. One line after: dividing comes last because it needs both numbers.',
        'Read: he taps the word of the statement that says what the event is («aucune»: no red ball at all).',
        'Total: he may reuse his Question 1 total (a bare 120 is accepted, or his line). Ask him in one question why it did not change: the total depends only on the urn and the draw, not on the event.',
        'Favourable: «aucune» means all three balls are black, so he counts groups of 3 among the 6 blacks: 6*5*4/(3*2*1) = 20. Typical slips: colour_swapped (counts groups of reds, 4*3*2/(3*2*1) = 4), drop_division (6*5*4 = 120, the same number as the total: ask "do both numbers count the same kind of draws?", P would be 1), a_count_for_b (copies 60, the count of A). If he does not know: a small urn where he lists the draws with no red himself (make_case urn, then input "list").',
        'Ratio: 20/120 = 1/6; simplify; "can this be a probability?" catches 120/20 = 6. No target is given by the statement.',
        'The exam\'s trap: 1 - P(A) = 1/2 is right only by coincidence (P(A) = 1/2), while P(B) = 1/6: B is only the 20-draw slice of "not A" (20 + 36 + 4 = 60 draws). If he writes 1 - P(A) or a bare 1/2: never "wrong"; test his claim "B is the opposite of A" on a NEW small case (make_case urn reds 3, blacks 4, k 3: no-red draws = 4, "not A" = 17) where he lists the no-red draws himself and compares with what his claim predicts; then back to his line.',
        'After his result (main path, one act): "someone wrote B is the opposite of A: what do you think?" (input "choice"), then the slices of the real urn (EventAreaModel) once his own 20 is credited.',
        'Paper: Tirage simultané de 3 boules parmi 10 : C(10,3) = 120 tirages. B : les 3 boules sont noires, C(6,3) = 20 tirages favorables. p(B) = 20/120 = 1/6 (each line from his credited lines).',
        'Recipe (cards with distractors, e.g. "always subtract P(A) from 1"), then the method card: read the event word; reuse what depends only on the urn and the draw; count the favourable draws for THAT event; divide; check 0..1; the opposite of an event is every case without it.',
        'Similar questions without help: same structure (6 red, 7 black, no red: 286, 35, 35/286), then the twist "au moins une boule rouge" on the same urn (5/6: here 1 - P(B) IS legitimate, because "at least one" is the exact opposite of "none"; (120 - 20)/120 is also right).',
      ],
      // C(n,k) was computed and named in Question 1: no gate here.
      notationAfter: null,
      skills: [
        'event-as-set',
        'complement-event',
        'au-moins-un',
        'combinations-count',
        'probability-by-counting',
      ],
      prerequisites: [
        'listing-systematically',
        'counting-principle',
        'fractions-simplify',
      ],
      components: [
        {
          name: 'EventAreaModel',
          when: 'after his own favourable count 20 is credited (it shows every slice count from the start): source urn reds 4, blacks 6, k 3; events A (exactly one red) and B (no red); overlay "complement" to see that "not A" is 20 + 36 + 4 and B only its 20 slice. Also after the claim test when he wrote 1 - P(A).',
        },
        {
          name: 'Urn',
          when: 'when "aucune" is unclear (what a no-red draw looks like): on a small case (case_id from make_case, e.g. 2 reds 3 blacks, k 3) he taps three balls that make a no-red draw.',
        },
        {
          name: 'GroupBoxes',
          when: 'after drop_division at the favourable count (6*5*4 = 120 for groups): a SMALL twin of 4 or 5 balls with k = 3 (never the exercise urn, never k = 2) where he opens boxes and counts the orderings of one group.',
        },
        {
          name: 'PartWholeBar',
          when: 'after a probability above 1 (120/20 = 6): feedback mode with his own part and whole.',
        },
        {
          name: 'ComplementView',
          when: 'after the twist question is reviewed, if he asks why 1 - P(B) is allowed for "au moins une" but 1 - P(A) was not for B: the event "no red" and its complement as one split bar on the exercise urn.',
        },
      ],
    },
    '3a': {
      route: [
        'Opening: tell the route (recognise the type, the probability of one sequence, count the sequences, build the law; then two similar questions alone) and that «ما نعرفش» is a good answer.',
        'Plan: four cards (input "order"): c_type first; c_seq and c_count both need c_type; c_law needs c_seq and c_count. One line after: the law needs the two numbers.',
        'Read: he taps the word that says each trial starts again from the same urn («remettant»: independent trials, the same p each time).',
        'Type: what is a success in one trial? (input "choice": exactly one red = A / at least one red / no red). Success = A, p = P(A) = 1/2, his own result of Question 1 (carried).',
        'One concrete case FIRST, with lines on the pad (n = 7, k = 2), before any formula: one sequence of 2 successes and 5 failures has probability (1/2)^7 = 1/128 (seven factors 1/2, independence: multiply); the number of such sequences is the number of ways to choose the 2 places of the successes among 7, his own rule from Question 1: 7*6/(2*1) = 21; the law term 21*1/128 = 21/128.',
        'Slips with their message: p_single_trial (1/2 used for a whole sequence), forgets_failures ((1/2)^2 = 1/4), adds_instead_of_multiplies (7*1/2 = 7/2, above one), drop_division at the count (42), reads_choose_as_fraction (7/2), n_times_k (14), one_sequence_as_P_X_k (1/128 given as P(X = 2): "this number is ONE sequence; the question is about all sequences with the same number of successes"), count_given_as_probability (21).',
        'Then the general law: input kind "formula" with expect {expr: "C(n,k)*(1/2)^n", vars: ["n","k"]}; the engine compares his formula exactly and returns a counterexample at a point; put that point next to his own concrete line (his formula at n = 7, k = 2 against his own 21/128). C(n,k)*(1/2)^k*(1/2)^(n-k) and C(n,k)/2^n are both right.',
        "Name the law only after he wrote it: X suit la loi binomiale B(n ; 1/2). The exam's p = 1/2 hides p^k q^(n-k) behind (1/2)^n: that is why the first similar question uses a die.",
        'Paper: Les n épreuves sont indépendantes (tirages avec remise) ; succès A, p = 1/2 ; X suit B(n ; 1/2) ; p(X = k) = C(n,k) (1/2)^k (1/2)^(n-k) = C(n,k)/2^n (from his credited formula).',
        'Recipe and method card (independent repeated trials, success and p, one sequence, the number of sequences, the law), then the similar questions without help: (a) a fair die thrown 3 times, X = number of 6, p(X = 1) = 3*(1/6)*(5/6)^2 = 25/72 (not a make_case case: check his lines with evaluate); (b) the twist: the same urn drawn WITHOUT replacement, p(Y = 1) = 60/120 = 1/2 with the Question 1 method (the binomial law does not apply: binomial_for_dependent gives 54/125).',
      ],
      notationAfter: 'count',
      skills: [
        'random-variable-values',
        'random-variable-law',
        'multiplication-principle',
        'combinations-count',
        'law-sum-one',
      ],
      prerequisites: [
        'powers-rules',
        'fractions-operations',
        'counting-principle',
      ],
      components: [
        {
          name: 'VariableTable',
          when: 'after «ما نعرفش» at the plan or at the law: the n = 2 case by hand, outcomes {kind: "trials", n: 2}, checks ["all_used", "sum", "symmetry"]: he builds the law 1/4, 1/2, 1/4 himself (SS SF FS FF).',
        },
        {
          name: 'SlotsPattern',
          when: 'after drop_division, reads_choose_as_fraction or n_times_k at the count: where do the successes go? n = 5, k = 3 (never n = 7 with k = 2, the step answer; k = 2 is refused); mode "bridge" when he must see that choosing the places of the successes is choosing balls (his Question 1 rule).',
        },
        {
          name: 'RepeatedRuns',
          when: 'after adds_instead_of_multiplies or p_single_trial (independence not seen): mode "two_stage", N = 16, stages p "1/2" then "1/2": 16, 8, 4 runs, a product of independent events.',
        },
        {
          name: 'BinomialExplorer',
          when: 'only after his law is credited (a tapped bar shows its term): n {min 2, max 10, init 7}, p fixed "1/2", toggles off; he taps two bars and compares with his own formula.',
        },
      ],
    },
    '3b': {
      route: [
        'Opening: the same repeated trials as 3a; now the mean and the spread of X in terms of n. Route and «ما نعرفش».',
        'Plan: four cards (input "order"): c_mean1, c_meann (needs c_mean1), c_var1, c_varn (needs c_var1).',
        'Read: «remettant» again (second use of the same word): independent trials, so the means add up and the spreads add up.',
        'One concrete case first (n = 7, p = 1/2 from his earlier results), lines on the pad: one trial mean 0*(1/2)+1*(1/2) = 1/2; n trials 7*(1/2) = 7/2; one trial spread (0-1/2)*(0-1/2)*(1/2)+(1-1/2)*(1-1/2)*(1/2) = 1/4 (the pad has no ^ key: squares as products); n trials 7*(1/4) = 7/4.',
        'Then the formulas in n, one per message, input kind "formula": E(X) with expect {expr: "n/2", vars: ["n"]}, then V(X) with expect {expr: "n/4", vars: ["n"]}. Put a counterexample next to his own concrete line.',
        'Slips: mean_of_one_trial_for_n (1/2, forgets n), n_instead_of_np (7), variance_as_mean (7/2, forgets q), variance_forgets_n (1/4), variance_p_squared: n*p^2 equals n*p*(1-p) ONLY because p = 1/2: the engine cannot tell n*(1/2)^2 from n*(1/2)*(1/2) here; ask which one he means in words (p times q, or p times p) and settle it on the die in the similar question.',
        'Name the formulas after his lines: E(X) = n p and V(X) = n p (1 - p). Paper: X suit la loi binomiale B(n ; 1/2) donc E(X) = n p = n/2 et V(X) = n p (1 - p) = n/4 (from his credited formulas).',
        'Recipe and method card, then the similar questions without help: (a) a fair coin tossed 5 times: E(X) = 5/2, V(X) = 5/4; (b) a fair die thrown 3 times, X = number of 6: E(X) = 1/2, V(X) = 3*(1/6)*(5/6) = 5/12, where n p^2 = 1/12 finally differs (check his lines with evaluate; these are not make_case cases).',
      ],
      // The C(n,k) gate is not used here: no node computes a count of groups.
      notationAfter: null,
      skills: ['random-variable-law', 'random-variable-values', 'law-sum-one'],
      prerequisites: ['fractions-operations', 'powers-rules', 'distributivity'],
      components: [
        {
          name: 'SpreadSlider',
          when: 'after variance_as_mean or «ما نعرفش» at the one-trial spread: family bernoulli, p from "0" to "1", step "1/10", init "3/10" (not the step\'s 1/2); totalLockedUntil positions 3; checkpoint "larger_spread": he finds that the spread is largest at p = 1/2 and is p(1 - p).',
        },
        {
          name: 'RepeatedRuns',
          when: 'when "mean" is not understood as an average per trial: mode "tally", N = 16, a twin law (values [0, 1], probabilities ["3/4", "1/4"], not the step\'s 1/2): runs x value, the total S, S / N.',
        },
        {
          name: 'BinomialExplorer',
          when: 'only after both of his formulas are credited: n {min 2, max 12, init 7}, p fixed "1/2", toggles mean and variance on; he checks n p and n p q at several n against his formulas.',
        },
      ],
    },
  },
  /**
   * The probability tree (two events; src/method/templatesTree.ts, one
   * template per question: t1 tree_other_path, t2 tree_conditional, t3
   * tree_complete, t4 tree_reverse). Hybrid lesson only. No value is written
   * here: the pack prints the engine's values, slips and traps next to these
   * lines. The lesson draws the tree itself: no component.
   */
  'bac2022p-sc-ex2': {
    t1: {
      hybridOnly: true,
      route: [
        'He must SHOW a result the statement prints (« Montrer que »): the value is on the page, the calculation is the answer. A bare value is never his result here.',
        'Known path (card a_and_f): the path from the start through A to F, its two written branches multiplied. Confusions: he adds the two branches; he gives one branch alone (the branch is the probability once he is already at A, the path starts at the root); he takes the total p(F) for one path; he subtracts the printed result from p(F) (that uses what must be shown).',
        'Two paths (card split, a pick, no line): F is reached by two paths that never meet, through A and through not A, so p(F) is the two paths together. This is the idea of the question: never say it first.',
        'Other path (card na_and_f): the total p(F) minus the known path. Confusions: he subtracts the BRANCH to F after A instead of the whole path; he adds the path to the total; he subtracts the two printed numbers from each other (a trap here: it lands on the printed value); a complement (1 minus the total, 1 minus the path); he multiplies along the lower path with the upper branch (the lower one is not known yet). The result is written simplified to the end.',
        'Never first: which two numbers to multiply, that p(F) splits over two paths, what is subtracted from what.',
      ],
      notationAfter: null,
      skills: ['probability-tree', 'total-probability', 'fractions-operations'],
      prerequisites: ['fractions-simplify', 'complement-event'],
      components: [],
    },
    t2: {
      hybridOnly: true,
      route: [
        'He now looks for a BRANCH of the second level, not a path: p(F/Ā), "F knowing not A". The path through not A to F is his result of the question before.',
        'First lower branch (card not_a): the two branches leaving the start add up to 1, so it is 1 minus the branch to A. Confusions: he copies the branch to A; he turns the fraction over (above 1); he takes 1 minus a number that does not leave this node (the branch to F after A, the total p(F)).',
        'Rule (card rule, a pick, no line): a path is its first branch times its second, so the second branch is the path divided by the first branch. Never say it first.',
        'Missing branch (card f_given_na): the path through not A to F divided by the branch to not A. Confusions: he divides by the total p(F) or by the branch to A; the quotient upside down (above 1: "can this be a probability?"); he multiplies instead of dividing; he gives the path itself (a whole path is not a branch); he takes 1 minus the branch to F after A (a trap here: two branches that leave DIFFERENT nodes do not add up to 1, the number only looks right).',
        'Never first: the quotient, or which of his results goes on top.',
      ],
      notationAfter: null,
      skills: [
        'conditional-probability',
        'complement-event',
        'fractions-operations',
      ],
      prerequisites: ['probability-tree', 'fractions-simplify', 'event-as-set'],
      components: [],
    },
    t3: {
      hybridOnly: true,
      route: [
        'He completes the tree: a number on every branch the statement leaves empty. The first two (cards not_a, f_given_na) are his results of the question before, written again with their calculation or reused.',
        'Each remaining branch is the sibling of a known one AT ITS OWN NODE: the branches leaving one node add up to 1. Upper node (card nf_given_a): 1 minus the branch to F after A. Lower node (card nf_given_na): 1 minus the branch to F after not A.',
        'Confusions: he copies the sibling or another branch of the tree; he takes 1 minus a branch that leaves the OTHER node; he takes 1 minus the first branch or 1 minus the total p(F); he redoes the quotient of another branch.',
        'Several branches of this tree are equal by chance, so a right number proves nothing here: ask which node the two branches of his line leave from.',
        'Never first: which branch is the sibling of which.',
      ],
      notationAfter: null,
      skills: ['probability-tree', 'complement-event'],
      prerequisites: ['conditional-probability', 'fractions-operations'],
      components: [],
    },
    t4: {
      hybridOnly: true,
      route: [
        'The tree read backwards: "not A knowing not F". What is known is now the SECOND event (F did not happen) and he looks for the side. It is not the branch written on the tree (not F knowing not A).',
        'What is known (card not_f): the total of not F, 1 minus the total p(F) (or the two paths that end at not F together). Confusions: he copies p(F); he takes 1 minus another number; he adds the two BRANCHES to not F (a branch alone is not a whole path).',
        'The path (card na_and_nf): the path through not A to not F, its two branches multiplied (both are on his completed tree). Confusions: he adds along the path; one branch alone; the second branch of the other event.',
        'The division (card na_given_nf): that path divided by the total of not F. Confusions: he divides by the first branch (that gives back the branch of the tree: the condition the wrong way round); he gives the tree branch itself; he divides by p(F) instead of its opposite; the quotient upside down (above 1); he multiplies.',
        'Never first: that the total of not F goes under the bar, or that the two conditionals are different numbers.',
      ],
      notationAfter: null,
      skills: [
        'reverse-conditional',
        'conditional-probability',
        'total-probability',
        'complement-event',
      ],
      prerequisites: ['probability-tree', 'fractions-operations'],
      components: [],
    },
  },
  // Bac 2022, session de contrôle, Mathématiques, exercice 2 (ex2-1.0.0):
  // balls carry NUMBERS (−1, 0, 0, 1, 2), two drawn at once; no colours.
  'bac2022c-ex2': {
    '1a': {
      hybridOnly: true,
      route: [
        'The balls carry numbers, not colours: −1, 0, 0, 1, 2. The two balls 0 are two DIFFERENT balls. Never speak of red or black balls in this exercise.',
        'All draws (card total): two balls together among five, order does not matter: C(5,2), or 5×4 over 2×1. Confusions: ordered draws (5×4); the two balls 0 taken as one ball (four balls, C(4,2)); 5 × 2 (a trap: it lands on the right number with these numbers, a bare number is never his calculation here).',
        'Same number (card fav): only one number is on two balls, so only ONE draw has two equal numbers (the two balls 0). Confusions: he counts the balls that carry it (2) instead of the draws; he pairs each number with itself as if a ball could be drawn twice (the number 1 is on one ball only).',
        'The division (card ratio): favourable draws over all draws. Confusion: balls over balls (the real session divided by the five balls).',
        'Never first: that only the two balls 0 make the event, or the number of favourable draws.',
      ],
      notationAfter: null,
      skills: [
        'counting-pairs',
        'simultaneous-draw',
        'equiprobability',
        'probability-by-counting',
      ],
      prerequisites: ['listing-systematically', 'combinations-count'],
      components: [],
    },
    '1b': {
      hybridOnly: true,
      route: [
        'He must SHOW a printed result (« Montrer que »): the calculation is the answer, a bare value is never his result.',
        'The word « au moins » makes the direct count long: the opposite event is « no ball carries 0 », the two balls taken among the three balls without 0. This is the idea of the question: never say it first.',
        'Opposite event (card none): its draws, C(3,2), then its probability over all draws. Confusions: he takes the opposite as « exactly one 0 »; three balls for three draws (a trap with these numbers: ask for the calculation); balls over balls (3 over 5, the real session).',
        'Result (card result): 1 minus the opposite probability, or the draws counted directly (one 0 and one other, plus the draw with both 0). Confusions: he gives the opposite probability as the answer; counted directly, he forgets the draw with the two balls 0.',
        'Never first: the opposite event, or which balls the draws of the opposite are taken from.',
      ],
      notationAfter: null,
      skills: ['complement-event', 'au-moins-un', 'combinations-count'],
      prerequisites: ['event-as-set', 'probability-sure-event'],
      components: [],
    },
    '2a': {
      hybridOnly: true,
      route: [
        'X is the PRODUCT of the two numbers drawn. The law is a table: each value X takes and its probability.',
        'Values (card values, a pick, no line): the products of the ten draws, each value written once. Confusions: he lists the numbers on the balls; he adds the product 1 (1 is on one ball only); he adds 4 (2 is on one ball only).',
        'Product zero (card reuse): X = 0 exactly when at least one ball carries 0, which is the event of 1.b: its probability is reused. Confusion: the opposite probability (no ball 0). Never say the link first: ask when a product is zero.',
        'Other values (card others, three lines): each comes from ONE draw only, so each is one draw over all draws. Several lines have the same value here: the card closes with the last one. Confusion: balls over balls.',
        'Check (card check): the probabilities of the law added give 1; a sum below 1 means a value is missing.',
        'Never first: the list of values, or which draw gives which value.',
      ],
      notationAfter: null,
      skills: ['random-variable-values', 'random-variable-law', 'product-zero'],
      prerequisites: ['sign-of-product', 'counting-pairs', 'law-sum-one'],
      components: [],
    },
    '2b': {
      hybridOnly: true,
      route: [
        'From the law of 2.a. Mean (card mean): each value times its probability, added; negative values keep their sign. Confusions: the plain average of the values; the signs dropped. A bare value is never his result: the sum of products is.',
        'Mean of the squares (card square): each value squared times its probability. Confusions: the square of the mean; a negative value squared kept negative.',
        'Variance (card var): the mean of the squares minus the square of the mean. Confusions: minus the mean (not its square); plus the square; the two terms the other way round (a negative variance). The official correction prints 8,9: the engine value is the right one.',
        'Never first: the formula of the variance, or which number is squared.',
      ],
      notationAfter: null,
      skills: ['expectation', 'variance'],
      prerequisites: [
        'random-variable-law',
        'fractions-operations',
        'powers-rules',
      ],
      components: [],
    },
  },
  // Bac 2022, session de contrôle, Mathématiques, exercice 4, Partie A
  // (ex4-1.0.0): f(x) = e^x/(1+e^(2x)). Lines are written with x; the
  // board compares each line with the one before it.
  'bac2022c-ex4': {
    A1: {
      hybridOnly: true,
      route: [
        'Show that f is even. Domain (card domain, a pick): R is symmetric, -x is in R for every x. Confusion: "R has negative numbers so it is not symmetric"; skipping the domain.',
        'Computation (card rewrite, lines in x): f(-x) written out, then simplified until the form of f(x): multiply top and bottom by e^(2x). Confusions: e^(-x) taken as -e^x (a negative exponent read as a negative number); e^(-x)·e^(2x) written e^(-2x); only the top multiplied.',
        'Conclusion (card conclude, a pick): f(-x) = f(x) on a symmetric domain, so f is even. Confusion: "odd" after f(-x) = f(x); one point is not a proof.',
        'Never first: what to multiply by, or the simplified form.',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'function-parity', 'exp-rules'],
      prerequisites: ['powers-rules', 'fractions-operations'],
      components: [],
    },
    A2: {
      hybridOnly: true,
      route: [
        'Show that f tends to 0 at +infinity, then interpret. The given form is infinity over infinity: it must be rewritten first.',
        'Rewrite (card rewrite, lines in x): divide top and bottom by the fastest exponential, e^(2x), to reach e^(-x)/(e^(-2x)+1) (or the same with 1+e^(-2x), which is also f(-x): parity can be used). Confusions: the top becomes 0 after cancelling; only one part divided.',
        'Limit (card limit, a number line such as 0/(0+1) = 0): every exponential with a negative exponent tends to 0. Confusion: the value at x = 0 (1/(1+1)) given for the limit.',
        'Interpretation (card interpret, a pick): the line y = 0 is a horizontal asymptote at +infinity. Confusions: a vertical line x = 0; "the curve cuts the axis" (f > 0 always).',
        'Never first: what to divide by, or the rewritten form.',
      ],
      notationAfter: null,
      skills: [
        'exp-limits',
        'forme-indeterminee',
        'limit-at-infinity',
        'asymptote-interpretation',
      ],
      prerequisites: ['exp-rules', 'fractions-operations'],
      components: [],
    },
    A3a: {
      hybridOnly: true,
      route: [
        "Show the printed formula of f'(x) (« Montrer que »): the calculation is the answer.",
        "Rule (card rule, a pick): (u/v)' = (u'v - uv')/v^2. Confusions: a plus between the terms; u'/v'.",
        "Inner derivative (card inner, a line in x): v(x) = 1+e^(2x), v'(x) = 2e^(2x). Confusions: e^(2x) (the factor 2 forgotten); 2x·e^(2x).",
        "Full computation (card derive, lines in x): apply the rule, then factor e^x until the printed form. Confusions: the 2 of v' forgotten (gives e^x/(1+e^(2x))^2); a plus in the rule; the denominator not squared.",
        'Never first: the factorisation, or the next line.',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'chain-rule-exp', 'derivative-meaning'],
      prerequisites: ['exp-rules', 'algebraic-fractions'],
      components: [],
    },
    A3b: {
      hybridOnly: true,
      route: [
        "The variation table from f'. Sign (card sign, a pick): e^x > 0 and the square is positive, so f' has the sign of 1 - e^(2x): positive before 0, negative after. Confusion: the signs reversed.",
        'Top value (card top, a number line): f(0) = 1/(1+1) = 1/2. Confusion: e^0 taken as 0.',
        'Ends (card ends, a pick): 0 at +infinity (question 2) and, f being even, 0 at -infinity.',
        'Table (card table, a pick): increasing up to 0, maximum 1/2, then decreasing. Confusions: arrows against the sign; no extremum.',
        'Never first: the sign, or the table.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product', 'exp-rules'],
      prerequisites: ['function-parity', 'limit-at-infinity'],
      components: [],
    },
    A4: {
      hybridOnly: true,
      route: [
        'Draw the curve from the earlier results. Symmetry (card symmetry, a pick): f even, so the curve is symmetric about the y-axis. Asymptote (card asymptote, a pick): y = 0 at both ends. Top (card top, a number line): the point (0 ; 1/2).',
        'Then the app shows the curve (a picture step). Confusions: symmetry about the origin (that is odd); an asymptote on one side only.',
      ],
      notationAfter: null,
      skills: [
        'variation-table',
        'asymptote-interpretation',
        'function-parity',
      ],
      prerequisites: ['variation-table'],
      components: [],
    },
  },
  /**
   * The reading club (3ème Sc. exp., dénombrement; docs/exercises/3S-SE-DENOMBREMENT-EX2.md):
   * 10 members, 6 girls (Rim one of them), 4 boys (Omar one of them). Four
   * situations, each its own experiment: a bureau (3 roles, in order), a
   * comité (4 members, no roles), a vote (each of the 10 members picks one of
   * 3 books, repetition allowed), a photo (10 numbered chairs). Counting only:
   * no probability is asked. Hybrid lesson only; no result is written here,
   * the engine computes every value. The keypad does not give A(n,k), C, !
   * and ^ on these cards yet: accept the line however he types it.
   */
  '3s-se-denombrement-ex2': {
    dn2q1a: {
      hybridOnly: true,
      route: [
        'A bureau is an ORDERED choice: three different roles, one member each. The read word is « différents » (a member holds one role only).',
        'Kind (card kind, a pick): order matters, a member cannot hold two roles. Stages (card stages, a pick, then a small twin picture: 4 members, 2 roles): 10 choices, then one fewer, then one fewer.',
        'Product (card product): A(10,3) = 10 × 9 × 8. Confusions: 10^3 (a member in two roles), C(10,3) (the roles ignored), adding the stages.',
        'Never first: that the choices shrink by one, or the product.',
      ],
      notationAfter: null,
      skills: [
        'ordering-vs-choosing',
        'counting-principle',
        'multiplication-principle',
      ],
      prerequisites: ['listing-systematically'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'the twin after the stages pick: 4 members, président then secrétaire, he picks one per stage and sees the shrinking stage.',
        },
      ],
    },
    dn2q1b: {
      hybridOnly: true,
      route: [
        'Constrained roles first (card kind, a pick): the président is a girl, the secrétaire a boy; the trésorier is free.',
        'First (card first): girls × boys for the two constrained roles. Rest (card rest): the trésorier among the members left, 10 − 2 (a bare count is accepted here).',
        'Product (card product): first × rest. Confusions: the trésorier among all 10 (× 10), the trésorier forgotten (only the two constrained roles), the stages added.',
        'Never first: which roles come first, or the number left for the trésorier.',
      ],
      notationAfter: null,
      skills: ['counting-principle', 'multiplication-principle'],
      prerequisites: ['ordering-vs-choosing'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'after his product line: three stages (a girl, a boy, one of the rest) to see his count as a picture.',
        },
      ],
    },
    dn2q1c: {
      hybridOnly: true,
      route: [
        '« Au moins un garçon »: the direct count has many cases; the contrary is « aucun garçon », a bureau of three girls (card kind, a pick). This is the idea of the question: never say it first.',
        'None (card none): the girls-only bureaux, in order: A(6,3). Trap: C(10,3) lands on the same number by chance; written that way it is the slip « order ignored », not his result.',
        'Fav (card fav): all the bureaux (question 1a) minus the girls-only ones. Confusions: the girls-only count not subtracted, « exactly one boy », « only boys » (A(4,3)).',
      ],
      notationAfter: null,
      skills: ['au-moins-un', 'complement-event', 'counting-principle'],
      prerequisites: ['ordering-vs-choosing'],
      components: [],
    },
    dn2q2a: {
      hybridOnly: true,
      route: [
        'A comité has no roles (« sans fonctions »): order does not matter (card kind, a pick).',
        'Stages (card stages, a pick, then CompareTwo on 4 members: 2-role bureaux against 2-member comités): counted with roles, each comité appears once per ordering of its 4 members.',
        'Product (card product): C(10,4), or 10 × 9 × 8 × 7 divided by 4 × 3 × 2 × 1. Confusions: A(10,4) (roles where there are none), divided by 4 instead of 4!, n × k.',
        'Never first: the division by the orderings.',
      ],
      notationAfter: null,
      skills: ['ordering-vs-choosing', 'combinations-count'],
      prerequisites: ['counting-principle', 'brackets-division'],
      components: [
        {
          name: 'CompareTwo',
          when: 'after the stages pick: a ChoiceProduct twin (2 roles among 4) beside GroupBoxes (pairs among 4), 12 against 6.',
        },
      ],
    },
    dn2q2b: {
      hybridOnly: true,
      route: [
        'Exactly 2 girls in a comité of 4: 2 girls AND 2 boys. Each kind is chosen among its own members.',
        'Reds (card reds): C(6,2). Blacks (card blacks): C(4,2). Fav (card fav): their product.',
        'Confusions: the two counts added, C(10,2) (members chosen without the girls/boys split), one part only, an ordered count for a group.',
        'Never first: that the two choices multiply.',
      ],
      notationAfter: null,
      skills: [
        'choices-and-product',
        'combinations-count',
        'multiplication-principle',
      ],
      prerequisites: ['ordering-vs-choosing'],
      components: [
        {
          name: 'GroupBoxes',
          when: 'after his product line: the 210 comités split by their number of girls, one box at a time.',
        },
      ],
    },
    dn2q2c: {
      hybridOnly: true,
      route: [
        '« Au moins un garçon » in a comité: the contrary is « aucun garçon », four girls (card kind, a pick).',
        'None (card none): C(6,4). Fav (card fav): all the comités (question 2a) minus it.',
        'Confusions: « exactly one boy » (C(4,1) × C(6,3)), the girls-only count not subtracted, an ordered count for the girls.',
      ],
      notationAfter: null,
      skills: ['au-moins-un', 'complement-event', 'combinations-count'],
      prerequisites: ['ordering-vs-choosing'],
      components: [],
    },
    dn2q2d: {
      hybridOnly: true,
      route: [
        'Rim and Omar refuse to be together: the condition breaks only when BOTH are in the comité (card kind, a pick). Not « at least one of them », not « neither ».',
        'Both (card both): Rim and Omar in, 2 places left among the 8 others: C(8,2). Confusion: the 2 places chosen among all 10.',
        'Subtract (card subtract): all the comités minus those with both. The check by cases (neither, Rim only, Omar only) is accepted too. Confusions: the « both » count not subtracted, the comités with neither subtracted, a case left out.',
      ],
      notationAfter: null,
      skills: ['complement-event', 'combinations-count'],
      prerequisites: ['event-as-set'],
      components: [],
    },
    dn2q3a: {
      hybridOnly: true,
      route: [
        "A result of the vote is an ordered LIST of 10 votes (« dans l'ordre des membres »), books can repeat (card kind, a pick).",
        'Stages (card stages, a pick, then a twin picture: 2 members, 3 books): every member has the same 3 choices.',
        'Product (card product): 3^10. Confusions: 10^3 (books and members swapped), 3 × 10 or 3 + 3 + … (choices added), shrinking choices.',
        'Never first: who is the base and who is the exponent.',
      ],
      notationAfter: null,
      skills: [
        'counting-principle',
        'multiplication-principle',
        'powers-rules',
      ],
      prerequisites: ['ordering-vs-choosing'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'the twin after the stages pick (2 members × 3 books), then the 10-member strip after his line.',
        },
      ],
    },
    dn2q3b: {
      hybridOnly: true,
      route: [
        'L3 gets no vote: no member may pick it, 2 books are left for each (card kind, then card stages, two picks).',
        'Product (card product): 2^10. Confusions: 10^2 (swapped), 3^10 (the exclusion ignored), 2 × 10.',
      ],
      notationAfter: null,
      skills: ['event-as-set', 'counting-principle', 'powers-rules'],
      prerequisites: ['multiplication-principle'],
      components: [],
    },
    dn2q3c: {
      hybridOnly: true,
      route: [
        'A small picture first (SlotsPattern, 6 members, 2 marked): a result is fixed by WHO votes L1.',
        'Choose (card choose): the 4 members voting L1, together: C(10,4). Fill (card fill): the 6 others vote L2, one way (1). Product (card product): C(10,4) × 1.',
        'Confusions: A(10,4) (the order of the 4 counted). Here « forgot the others » is the right value (× 1): never call it a slip.',
      ],
      notationAfter: null,
      skills: ['combinations-count', 'multiplication-principle'],
      prerequisites: ['ordering-vs-choosing'],
      components: [
        {
          name: 'SlotsPattern',
          when: 'before the first line: 6 slots, he marks the 2 members who vote L1.',
        },
      ],
    },
    dn2q3d: {
      hybridOnly: true,
      route: [
        'L1 exactly 4: choose the 4 (card choose, the same count as in 3c, reused when he has it), then each of the 6 others votes L2 or L3 (card fill): 2^6.',
        'Product (card product): C(10,4) × 2^6. Confusions: C(10,4) alone (the others forgotten), C(10,4) × 2 (one choice for all six together), 6^2 for 2^6, A(10,4).',
      ],
      notationAfter: null,
      skills: [
        'combinations-count',
        'multiplication-principle',
        'powers-rules',
      ],
      prerequisites: ['counting-principle'],
      components: [],
    },
    dn2q4a: {
      hybridOnly: true,
      route: [
        'A disposition: the 10 members on 10 numbered chairs, each on one chair (card kind, a pick).',
        'Stages (card stages, a pick): 10 choices for chair 1, then one fewer, down to 1. Product (card product): 10!.',
        'Confusions: 10^10 (a member on two chairs), the choices added.',
      ],
      notationAfter: null,
      skills: ['counting-principle', 'multiplication-principle'],
      prerequisites: ['ordering-vs-choosing'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'after his line: the 10 shrinking stages as a strip.',
        },
      ],
    },
    dn2q4b: {
      hybridOnly: true,
      route: [
        'The 6 girls side by side form one block that slides over the chairs; inside it the girls change places (card kind, a pick).',
        'Positions (card positions): the block starts at chair 1 … 5: 10 − 6 + 1. Inside (card inside): 6! for the girls in the block × 4! for the boys on the other chairs. Product (card product): positions × inside (5! × 6! is another right road).',
        'Confusions: the positions forgotten (6! × 4!), the boys forgotten (5 × 6!), one position too few (10 − 6).',
      ],
      notationAfter: null,
      skills: ['counting-principle', 'multiplication-principle'],
      prerequisites: ['ordering-vs-choosing'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'after his product line: the block stage, he slides it to every position.',
        },
      ],
    },
    dn2q4c: {
      hybridOnly: true,
      route: [
        'Constrained chairs first (card first): chair 1 one of the 4 boys, chair 10 one of the 3 other boys, so 4 × 3.',
        'Rest (card rest): the 8 other members on the 8 other chairs: 8!. Product (card product): first × rest.',
        'Confusions: one chair too few (7!), every chair counted again (× 10!), the rest forgotten, the rest among all 10.',
      ],
      notationAfter: null,
      skills: ['counting-principle', 'multiplication-principle'],
      prerequisites: ['ordering-vs-choosing'],
      components: [],
    },
  },
  '3s-se-denombrement-ex1': {
    dn1q1a: {
      hybridOnly: true,
      route: [
        'E = {1, …, 60}; M4 and M6 are the multiples of 4 and of 6 in E. Three counts, one line each (cards mult_a, mult_b, mult_both); a bare value is accepted on each.',
        'mult_a: 60 ÷ 4; mult_b: 60 ÷ 6. mult_both: a multiple of 4 AND of 6 is a multiple of their lcm 12, so 60 ÷ 12.',
        'Confusion to watch: the product 4 × 6 = 24 taken as the common multiple (60 ÷ 24, or 2 multiples of 24): slip lcm_as_product.',
        'Never first: the lcm, or any of the three counts.',
      ],
      notationAfter: null,
      skills: ['counting-principle', 'listing-systematically'],
      prerequisites: ['order-of-operations'],
      components: [],
    },
    dn1q1b: {
      hybridOnly: true,
      route: [
        'card(M4 ∪ M6) from the three counts of 1.a. Formula (card formula, a pick): card(A ∪ B) = card(A) + card(B) − card(A ∩ B). Twice (card twice, a pick): the common multiples (12, 24, …) are counted once with M4 and once with M6.',
        'Union (card union, a line): 15 + 10 − 5 (the 1.a counts may be written again as supports).',
        'Confusion: 15 + 10 = 25, the common multiples counted twice (intersection_not_removed).',
        'Never first: the formula or the subtraction.',
      ],
      notationAfter: null,
      skills: ['event-as-set', 'counting-principle'],
      prerequisites: ['complement-event'],
      components: [],
    },
    dn1q1c: {
      hybridOnly: true,
      route: [
        '« ni … ni »: the elements outside M4 ∪ M6. Opposite (card opposite, a pick): count the union and remove it from card(E) = 60.',
        'Union (card union, a line): the 1.b value again, the bare value is enough. Neither (card neither, a line): 60 − 20.',
        'Confusions: 60 − 15 − 10 = 35 (the common multiples removed twice, common_removed_twice); 20 given as the answer (the union itself, forgot_to_subtract).',
      ],
      notationAfter: null,
      skills: ['complement-event', 'event-as-set'],
      prerequisites: ['event-as-set'],
      components: [],
    },
    dn1q2a: {
      hybridOnly: true,
      route: [
        'Four lines: factorial (6! = 6 × 5 × … × 1), arrangement (A(7,3) = 7 × 6 × 5), combination (C(7,3) = A(7,3) ÷ 3!), check (3! × C(7,3) gives A(7,3) back).',
        'After the arrangement line a small twin picture (4 elements: 2 ordered places beside the groups of 2) shows why the combination divides by the orderings of a group.',
        'Confusions: 6! as a sum (21, factorial_as_sum); A(7,3) with a fourth factor (840, extra_factor); C(7,3) on the arrangement card (order_ignored); 210 on the combination card (not divided, drop_division); dividing by 3 instead of 3! (divide_by_k_not_k_factorial).',
      ],
      notationAfter: null,
      skills: [
        'ordering-vs-choosing',
        'combinations-count',
        'counting-principle',
      ],
      prerequisites: ['brackets-division', 'order-of-operations'],
      components: [
        {
          name: 'CompareTwo',
          when: 'after the arrangement line: ChoiceProduct (2 ordered places among 4) beside GroupBoxes (the groups of 2 among 4).',
        },
      ],
    },
    dn1q2b: {
      hybridOnly: true,
      route: [
        'Definition (card definition, a pick): n! = 1 × 2 × … × n. Expand (card expand, a pick): (n + 2)! = (n + 2)(n + 1) × n!.',
        'Simplify (card simplify, lines in n): from (n+2)!/n! down to a side without ! and without a fraction, (n + 1)(n + 2) or n² + 3n + 2; each side must equal the one before it (checked at n = 2 … 12).',
        'Confusions: 2 (the factorials subtracted, factorial_quotient_as_difference), (n + 2)/n (the ! cancelled, factorial_cancelled), n + 2 (one factor only, factorial_one_factor).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'counting-principle'],
      prerequisites: ['algebraic-fractions'],
      components: [],
    },
    dn1q2c: {
      hybridOnly: true,
      route: [
        'Formula (card formula, lines in n): C(n,2) = n(n − 1)/2, a side without C, A or ! ends it.',
        'Table (card table, a pick): he reads n in the values of C(n,2) for n = 9, 10, 11 (36, 45, 55); the engine finds n = 10 as the only solution. The algebra route (n(n − 1) = 90) is not on the board yet.',
        'Check (card check, a line): C(10,2) = 10 × 9 ÷ 2 = 45, the calculation is asked (not the bare value).',
        'Confusions: the neighbour of the table (C(9,2) = 36 or C(11,2) = 55, table_neighbour); the division forgotten (90, or n(n − 1) as the formula, drop_division).',
      ],
      notationAfter: null,
      skills: ['combinations-count', 'listing-systematically'],
      prerequisites: ['brackets-division'],
      components: [],
    },
    dn1q3a: {
      hybridOnly: true,
      route: [
        'Left (card left): C(9,3) = 9 × 8 × 7 / (3 × 2 × 1). Right (card right): C(9,4) = 9 × 8 × 7 × 6 / (4 × 3 × 2 × 1).',
        'Pascal (card pascal): C(10,4) = C(9,3) + C(9,4) with n = 10, p = 4.',
        'Confusions: the wrong p in Pascal (C(9,4) + C(9,5) or C(9,2) + C(9,3), pascal_wrong_p); C(10,4) computed directly (a right value by a forbidden road, pascal_not_used: ask for the two values of the step before); the urn slips of a combination (no division, dividing by p).',
      ],
      notationAfter: null,
      skills: ['combinations-count', 'brackets-division'],
      prerequisites: ['order-of-operations'],
      components: [],
    },
    dn1q3b: {
      hybridOnly: true,
      route: [
        'Keep (card keep, a pick): choosing the 6 taken is choosing the 4 left. Rule (card rule, a pick): C(n, p) = C(n, n − p).',
        'Symmetric (card symmetric, a line): C(10,6) = C(10,4) = 210, the value of 3.a; "sans calcul" means no new product.',
        'Never first: that 10 − 6 = 4, or the value of 3.a.',
      ],
      notationAfter: null,
      skills: ['combinations-count', 'ordering-vs-choosing'],
      prerequisites: ['combinations-count'],
      components: [],
    },
    dn1q4a: {
      hybridOnly: true,
      route: [
        'Formula (card formula, a pick): a = x, b = 2, n = 4. Row (card row, a pick): row 4 of the Pascal triangle, 1 4 6 4 1, then a SlotsPattern picture that builds the row.',
        'Expand (card expand, lines in x): each side equivalent to the one before (checked on 36 points), ending on x⁴ + 8x³ + 24x² + 32x + 16 in any order; x⁴ + 4x³×2 + 6x²×2² + 4x×2³ + 2⁴ is a step.',
        'Confusions: the powers of 2 forgotten (x⁴ + 4x³ + 6x² + 4x + 16, binomial_powers_forgotten), the coefficients forgotten (x⁴ + 2x³ + 4x² + 8x + 16, binomial_coefficients_forgotten), x⁴ + 16 (power_of_sum_as_sum).',
      ],
      notationAfter: null,
      skills: ['powers-rules', 'distributivity', 'combinations-count'],
      prerequisites: ['distributivity', 'powers-rules'],
      components: [
        {
          name: 'SlotsPattern',
          when: 'after the row pick: build_pascal mode on 4 slots, the row C(4,0) … C(4,4) built by listing.',
        },
      ],
    },
    dn1q4b: {
      hybridOnly: true,
      route: [
        'A,b (card ab, a pick): a = 2x and b = −1 (the sign goes with b). Term (card term, a pick): the x³ term is C(6,3) a³ b³.',
        'Coef (card coef, a line): C(6,3) × 2³ × (−1)³ = −160, a signed value.',
        'Confusions: 160 (the sign forgotten, sign_forgotten), 20 or −20 ((2x)³ read as x³, inner_coefficient_forgotten), 40 or −40 (2 not raised to the power, inner_power_forgotten).',
      ],
      notationAfter: null,
      skills: ['powers-rules', 'sign-of-product', 'combinations-count'],
      prerequisites: ['sign-of-product', 'powers-rules'],
      components: [],
    },
    dn1q4c: {
      hybridOnly: true,
      route: [
        'A proof for every n, so the board has no line here: three picks. Recognise (card recognise): the binomial formula (coefficients C(n,k) times powers).',
        'A,b (card ab): a = 1 and b = 2 (not a = b = 1, which gives 2ⁿ). Ones (card ones): 1ᵏ = 1, so the sum is (1 + 2)ⁿ = 3ⁿ.',
        'No similar question (a similar question is judged by lines). 4.d checks the case n = 5 with lines.',
      ],
      notationAfter: null,
      skills: ['powers-rules', 'combinations-count'],
      prerequisites: ['powers-rules'],
      components: [],
    },
    dn1q4d: {
      hybridOnly: true,
      route: [
        'Recall (card recall, a pick): S is the sum of 4.c with n = 5. Power (card power, a line): 3⁵ = 243, the calculation is asked.',
        'Terms (card terms, a line): 1 + 2 × 5 + 4 × 10 + 8 × 10 + 16 × 5 + 32 × 1 = 243; each term may be written on its own line first.',
        'Confusions: 2⁵ = 32 (b taken as 1, b_taken_as_one); 3⁵ written again on the terms card (terms_not_computed: ask for each term).',
      ],
      notationAfter: null,
      skills: ['powers-rules', 'combinations-count'],
      prerequisites: ['powers-rules'],
      components: [],
    },
    dn1q5a: {
      hybridOnly: true,
      route: [
        'The statement says « parties »; the board says « sous-ensembles » (the method words refuse « partie »). By size (card by_size, a pick): parts with 0, 1, …, 6 elements, the empty set included.',
        'Sum (card sum, a pick): C(6,0) + … + C(6,6) = (1 + 1)⁶. Parts (card parts, a line): 2⁶ = 64.',
        'Confusions: 6² = 36 (base and exponent swapped), 2 × 6 = 12 (multiplied instead of raised, adds_stages).',
      ],
      notationAfter: null,
      skills: ['combinations-count', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [],
    },
    dn1q5b: {
      hybridOnly: true,
      route: [
        'Exactly (card exactly, a line): C(6,2) = 15, then a SlotsPattern picture (6 slots, 2 marked) lists them. Fewer (card fewer, a line): the empty set and the 6 singletons, 1 + 6 = 7.',
        'At least (card at_least, a line): 64 − 1 − 6 = 57 (64 from 5.a may be written again).',
        'Confusions: 64 − 6 = 58 (the empty set forgotten, empty_part_forgotten), 64 − 15 = 49 (the parts with exactly 2 removed, removed_wrong_parts), 15 given for « at least » (exactly_instead_of_at_least).',
      ],
      notationAfter: null,
      skills: ['combinations-count', 'complement-event'],
      prerequisites: ['complement-event'],
      components: [
        {
          name: 'SlotsPattern',
          when: 'after the exactly line: guided mode, 6 slots with 2 marked, the 15 choices listed.',
        },
      ],
    },
  },
  '3s-se-probabilites-ex2': {
    pr2q1a: {
      hybridOnly: true,
      route: [
        'Urn: 3 red (R), 2 white (B); two balls drawn WITH replacement (the ball goes back). 3ème: no conditional notation (no p(A/B)); a second-level branch is «the probability of R if the first ball is R».',
        'Four line cards: first (3/5, 2/5, bare), second (the same 3/5 and 2/5: the urn is unchanged; each value is drawn on two branches), paths (one line per issue: 3/5 × 3/5 = 9/25, 3/5 × 2/5 = 6/25, 2/5 × 3/5 = 6/25, 2/5 × 2/5 = 4/25), check (9/25 + 6/25 + 6/25 + 4/25 = 1).',
        'Confusions: 3/2 (reds over whites, colours_ratio), 1/5 (one_ball_for_colour), 2/4 on the second draw (the ball kept out although it is put back, removal_assumed), branches added along a path (adds_along_path), RB + BR = 12/25 taken as one issue (one_of_each_for_path), 1/4 for every issue (issues_equally_likely).',
        'Pictures: an Urn to draw two balls after the read tap, an OutcomeSpace of the 25 draws (RR marked) after the paths. Never first: an issue value.',
      ],
      notationAfter: null,
      skills: [
        'probability-tree',
        'probability-by-counting',
        'multiplication-principle',
      ],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'Urn',
          when: 'after the read tap: he draws two balls, the first goes back (explore).',
        },
        {
          name: 'OutcomeSpace',
          when: 'after the paths: the 25 draws with replacement, RR marked (explore).',
        },
      ],
    },
    pr2q1b: {
      hybridOnly: true,
      route: [
        'G₁ = «the player wins» = the two balls have the same colour. Event (a pick): G₁ = {RR, BB}. Then an EventPicker of the 25 draws (same colour).',
        "Paths (lines, bare accepted): p(RR) = 9/25, p(BB) = 4/25 read again on 1.a's tree. Add (a line): 9/25 + 4/25 = 13/25 (also 1 − 6/25 − 6/25).",
        "Confusions: one issue only (one_path_only), 9/25 × 4/25 (multiplies_paths), 6/25 + 6/25 = 12/25 (the opposite event, complement_event_given), 2/4 (issues_equally_likely), 3/10 + 1/10 (2.b's answer, removal_assumed).",
        'No label in front of a line (never «p(G1) =»). Never first: 13/25.',
      ],
      notationAfter: null,
      skills: ['event-as-set', 'probability-tree'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'EventPicker',
          when: 'after the event pick: he taps the same-colour draws among 25 (explore, 3 tries).',
        },
      ],
    },
    pr2q1c: {
      hybridOnly: true,
      route: [
        'At least one white ball, with replacement. Opposite (a pick): no white ball = {RR}. Then a ComplementView (25 draws, E and its complement).',
        'None (a line, bare accepted): p(RR) = 9/25. Result (a line): 1 − 9/25 = 16/25 (also 6/25 + 6/25 + 4/25, or 2/5 + 3/5 × 2/5).',
        'Confusions: 9/25 given as the answer (forgot_one_minus), 12/25 (exactly one white), 1 − 4/25 (the opposite taken as «no red», colour_swapped), 2/5 (first_draw_only), 2/5 + 2/5 (BB counted twice, adds_whites), 1 − 3/10 (removal_assumed).',
      ],
      notationAfter: null,
      skills: ['complement-event', 'au-moins-un', 'probability-tree'],
      prerequisites: ['complement-event'],
      components: [
        {
          name: 'ComplementView',
          when: 'after the opposite pick: at least one white from no white, 25 draws (explore).',
        },
      ],
    },
    pr2q2a: {
      hybridOnly: true,
      route: [
        'WITHOUT replacement: the first ball stays out. Cards (lines): first (3/5, 2/5), after_r (2 R and 2 B remain, so 2/4 and 2/4), after_b (3 R and 1 B remain, so 3/4 and 1/4), paths (3/5 × 2/4 = 3/10 twice, 2/5 × 3/4 = 3/10, 2/5 × 1/4 = 1/10), check (= 1).',
        'Independent? (a pick after the branches, count_claim on HIS branches): no, R after R (2/4) is smaller than R after B (3/4). «Yes, the same urn» is replacement_assumed.',
        'Confusions: the full urn again on the second draw (replacement_assumed: 3/5, 9/25 …), the colour not removed (3/4 after R, colour_not_removed), the total not reduced (1/5 after B, total_not_reduced), branches added along a path, the second branch alone.',
        "RR, RB and BR are all 3/10: the board credits them in the tree's order. OutcomeSpace of the 20 ordered draws after the paths.",
      ],
      notationAfter: null,
      skills: [
        'probability-tree',
        'conditional-probability',
        'multiplication-principle',
      ],
      prerequisites: ['probability-tree'],
      components: [
        {
          name: 'OutcomeSpace',
          when: 'after the paths: the 20 draws without replacement, RR marked (explore).',
        },
      ],
    },
    pr2q2b: {
      hybridOnly: true,
      route: [
        "G₂ without replacement: the same event {RR, BB} (a pick), read on 2.a's tree. Paths (lines, bare accepted): 3/10, 1/10. Add: 3/10 + 1/10 = 4/10 = 2/5.",
        '2/5 is everywhere (the first branch B, p(G₂), p(G₃)): a bare 2/5 asks for the calculation; 1 − 3/5 and the first branch alone are traps, never a credit.',
        "Confusions: 9/25 + 4/25 (1.b's tree, replacement_assumed), 3/10 + 3/10 (the opposite), 3/10 × 1/10 (multiplies_paths), 2/4 + 1/4 (branches of two nodes, adds_branches_for_total).",
      ],
      notationAfter: null,
      skills: ['event-as-set', 'probability-tree'],
      prerequisites: ['probability-tree'],
      components: [],
    },
    pr2q2c: {
      hybridOnly: true,
      route: [
        'The second ball is white, without replacement. Event (a pick): {RB, BB} (the SECOND letter is B). An OutcomeSpace of the 20 draws (second ball white) follows.',
        'Add (a line): 3/10 + 1/10 = 2/5 (RB and BB may be written alone first, as steps). Compare (a pick, count_claim): equal to the first ball white, 2/5.',
        "The right line is the same as 2.b's (RR = RB = 3/10): the event pick carries the reasoning. Confusions: 2/4 or 1/4 alone (a branch), 3/10 + 3/10 (exactly one white), 3/10 + 3/10 + 1/10 (at least one white).",
      ],
      notationAfter: null,
      skills: ['event-as-set', 'probability-tree', 'total-probability'],
      prerequisites: ['probability-tree'],
      components: [
        {
          name: 'OutcomeSpace',
          when: 'after the event pick: the 20 draws, the second ball white marked (explore).',
        },
      ],
    },
    pr2q3a: {
      hybridOnly: true,
      route: [
        'Simultaneous draw: two balls together, no order. Kind (a pick): a group of 2 balls. Stages (a pick): in order there are 5 × 4 draws, each simultaneous draw counted twice. A CompareTwo (20 ordered beside 10 simultaneous) follows.',
        'Product (a line, counting keys): C(5,2) = 10 or 5 × 4 ÷ 2 = 10.',
        'Confusions: 5 × 4 = 20 (drop_division), 5² = 25 (repeats_allowed), 5 × 2 = 10 (n_times_k: a right value by a wrong road, a trap).',
      ],
      notationAfter: null,
      skills: [
        'simultaneous-draw',
        'ordering-vs-choosing',
        'combinations-count',
      ],
      prerequisites: ['ordering-vs-choosing'],
      components: [
        {
          name: 'CompareTwo',
          when: 'after the stages pick: the 20 ordered draws beside the 10 simultaneous ones.',
        },
      ],
    },
    pr2q3b: {
      hybridOnly: true,
      route: [
        'p(G₃), simultaneous. Lines: total 10 (3.a again, bare), fav C(3,2) + C(2,2) = 3 + 1 = 4, ratio 4/10 = 2/5 (labels card(E), card(G₃), p(G₃)).',
        'Then a pick (vs_g2): p(G₃) = p(G₂): drawing at once is drawing without replacement without looking at the order. A CompareTwo (8 of 20 beside 4 of 10) follows.',
        'Confusions: 5 (balls, counts_balls_not_draws), 2 (ball_drawn_twice), 10/4 (swapped), 4/20 (ordered_instead_of_groups).',
      ],
      notationAfter: null,
      skills: [
        'probability-by-counting',
        'equiprobability',
        'combinations-count',
      ],
      prerequisites: ['combinations-count'],
      components: [
        {
          name: 'CompareTwo',
          when: 'after the comparison pick: the same-colour draws, 8 of 20 ordered beside 4 of 10.',
        },
      ],
    },
    pr2q4: {
      hybridOnly: true,
      route: [
        "Which way is best for the player: no line at all (as Dénombrement Ex1's 4.c). A PredictReveal (guess, then the 25 draws) and a CompareTwo come first.",
        'Values (a pick): p(G₁) = 13/25, p(G₂) = p(G₃) = 2/5. Compare (count_claim): with replacement (2/5 ≤ 13/25). Conclude (count_claim): more than one chance in two (1/2 ≤ 13/25).',
        'No decimal is shown (0.52, 0.4): fractions only. The recipe ends the question (no similar question).',
      ],
      notationAfter: null,
      skills: ['probability-by-counting', 'fractions-operations'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'PredictReveal',
          when: 'after the read tap: he guesses the best way, then sees the 25 draws with the winning ones marked.',
        },
        {
          name: 'CompareTwo',
          when: 'right after: the winning draws among 25 (with replacement) beside those among 20 (without).',
        },
      ],
    },
    pr2q5a: {
      hybridOnly: true,
      route: [
        'Three independent games, each won with p = p(G₃) = 2/5 (from 3.b). 3ème: no random variable, no binomial law; a three-level tree G/P (8 paths), the path GGG marked.',
        'Independent (a pick): multiply along the path GGG. Win (a line, bare): 2/5. Branch (a line): 2/5 × 2/5 × 2/5 = 8/125 (products written out, no power key on fraction lines).',
        'Confusions: 2/5 (one game, p_single_trial), 2/5 × 2/5 (a game forgotten), 2/5 + 2/5 + 2/5 (adds_instead_of_multiplies), 3/5 × 3/5 × 3/5 (swaps_success_failure).',
      ],
      notationAfter: null,
      skills: ['probability-tree', 'multiplication-principle'],
      prerequisites: ['probability-tree'],
      components: [],
    },
    pr2q5b: {
      hybridOnly: true,
      route: [
        'Win at least one game. Opposite (a pick): lose the three games, the path PPP. None (lines): 1 − 2/5 = 3/5 (a step), then 3/5 × 3/5 × 3/5 = 27/125. Result: 1 − 27/125 = 98/125.',
        'Confusions: 27/125 given as the answer (forgot_one_minus), 3 × 2/5 × 3/5 × 3/5 (exactly one, exactly_instead_of_at_least), 1 − 8/125 (the opposite taken as «win all three», complement_of_all), 2/5 (one game, one_game_only).',
      ],
      notationAfter: null,
      skills: ['complement-event', 'au-moins-un', 'probability-tree'],
      prerequisites: ['complement-event'],
      components: [],
    },
    pr2q5c: {
      hybridOnly: true,
      route: [
        'Win exactly one game. Type (a pick): three paths GPP, PGP, PPG. Seq (a line): 2/5 × 3/5 × 3/5 = 18/125. Count (a line, bare): 3. Law: 3 × 18/125 = 54/125.',
        'Confusions: 18/125 alone (one path, one_sequence_as_P_X_k), 2/5 × 3/5 (a game forgotten, game_forgotten), 1 for the count (k_for_count).',
        'Never say «loi binomiale» or «variable aléatoire» (not in the 3ème programme).',
      ],
      notationAfter: null,
      skills: [
        'probability-tree',
        'multiplication-principle',
        'counting-principle',
      ],
      prerequisites: ['probability-tree'],
      components: [],
    },
  },
  '4s-m-exp-ex1': {
    exp1A1a1: {
      hybridOnly: true,
      route: [
        'Limit of g(x) = e^x - x - 1 at -infinity. Form (card rewrite, a pick): e^x -> 0 and -x - 1 -> +infinity, so no forme indéterminée. Confusions: «a forme indéterminée, factor x» (not_indeterminate); e^x -> +infinity at -infinity.',
        'Limit (card limit, a lim line): lim(x→-∞)(e^x-x-1)=+∞. Confusions: -∞ (inf_sign, the sign of -x at -infinity); the line written at +∞ (lim_wrong_point).',
        'Meaning (card interpret, a pick): g(x) grows without bound. Confusion: a horizontal asymptote for an infinite limit.',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'limit-at-infinity'],
      prerequisites: ['exp-rules'],
      components: [],
    },
    exp1A1a2: {
      hybridOnly: true,
      route: [
        'Limit of g at +infinity: e^x - x - 1 is «+∞ − ∞», a forme indéterminée.',
        'Rewrite (card rewrite, a lim line): factor x, lim(x→+∞)(e^x-x-1)=lim(x→+∞)x(e^x/x-1-1/x). Confusion: «+∞ − ∞ = 0» (fi_as_value).',
        'Limit (card limit): the known limit e^x/x -> +infinity, so the bracket and x both grow: +∞. Confusions: -∞ (-x taken as the winner, dominant_term_wrong); e^x/x -> 0 (exp_over_x_zero).',
        'Meaning (card interpret, a pick): e^x wins against x. Never first: what to factor, or the value.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['exp-rules'],
      components: [],
    },
    exp1A1b: {
      hybridOnly: true,
      route: [
        "Variation table of g. Sign (a pick): g'(x) = e^x - 1, negative before 0, zero at 0, positive after. Confusion: «always positive since e^x > 0».",
        'Top value (a value line): g(0) = 1 - 0 - 1 = 0 (e^0 = 1). Confusion: 0 - 0 - 1 = -1 (exp_zero_is_zero).',
        'Ends (a pick): +∞ at both ends, from 1.a. Table (a pick): decreasing then increasing, minimum g(0) = 0.',
        'Never first: g(0), or the table.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'variation-table', 'exp-rules'],
      prerequisites: ['exp-rules'],
      components: [],
    },
    exp1A1c: {
      hybridOnly: true,
      route: [
        'Deduce e^x >= x + 1 for every real x. Minimum (a pick): from the table, g(x) >= g(0) = 0.',
        'Inequality (card compare, relation lines): e^x - x - 1 >= 0 then e^x >= x + 1, or one chain e^x = (e^x-x-1)+x+1 >= 0+x+1 = x+1. Confusions: a strict «>» (false at x = 0, ineq_false_somewhere); the reversed claim (false at x = 1).',
        'Conclusion (a pick): for every real x, equality only at 0. Confusion: «only for x >= 0».',
        'Never first: the inequality line.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'variation-table', 'writing-conclusion'],
      prerequisites: ['variation-table'],
      components: [],
    },
    exp1B1a: {
      hybridOnly: true,
      route: [
        'f(x) = (e^x+1)/(e^x-1) - x on R*: show f is odd. Domain (a pick): R* is symmetric (x ≠ 0 gives -x ≠ 0). Confusion: «0 is missing so not symmetric».',
        'Computation (card rewrite, lines in x): f(-x) = (e^(-x)+1)/(e^(-x)-1) + x, multiply top and bottom by e^x: (1+e^x)/(1-e^x) + x = -f(x). Confusions: e^(-x) read as -e^x (exp_negative_sign); only one part multiplied (multiplies_one_part); -x not replaced (x_not_replaced); the even conclusion (odd_for_even).',
        'Conclusion (a pick): f is odd, (C) symmetric about the origin O. Confusion: symmetric about the y-axis.',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'function-parity', 'exp-rules'],
      prerequisites: ['powers-rules', 'fractions-operations'],
      components: [],
    },
    exp1B1b1: {
      hybridOnly: true,
      route: [
        'Limit of f at 0 from the left. Form (a pick): e^x + 1 -> 2, and for x < 0, e^x < 1 so e^x - 1 -> 0 from below.',
        'Limit (a lim line): lim(x→0⁻)f(x)=-∞. Confusions: +∞ (the sign of e^x - 1 swapped, inf_sign); the other side written (lim_wrong_point).',
        'Meaning (a pick): x = 0 is a vertical asymptote. Confusion: y = 0 horizontal.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['exp-rules'],
      components: [],
    },
    exp1B1b2: {
      hybridOnly: true,
      route: [
        'Limit of f at 0 from the right: for x > 0, e^x - 1 -> 0 from above, so lim(x→0⁺)f(x)=+∞ (opposite to 0⁻).',
        'Confusions: -∞ (inf_sign); the value at 0 computed (f is not defined at 0). Meaning: the vertical asymptote x = 0.',
        'Coincidence: +∞ is also the limit at -∞; each lim line carries its point.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['exp-rules'],
      components: [],
    },
    exp1B2a: {
      hybridOnly: true,
      route: [
        'Check f(x) = 1 - x + 2/(e^x - 1) («Vérifier que»: the calculation is the answer). Idea (a pick): e^x + 1 = (e^x - 1) + 2. Confusion: cancelling e^x in a sum.',
        'Computation (card rewrite, lines): (e^x-1+2)/(e^x-1) - x = 1 + 2/(e^x-1) - x = 1 - x + 2/(e^x-1). Confusion: remainder 1 instead of 2 (remainder_wrong). The printed form alone is a copy.',
        'Conclusion (a pick): for every x ≠ 0.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'exp-rules'],
      prerequisites: ['fractions-operations'],
      components: [],
    },
    exp1B2b: {
      hybridOnly: true,
      route: [
        'Limit of f at +infinity: the fraction is «∞/∞». Rewrite (a lim line): with 2.a, lim(x→+∞)f(x)=lim(x→+∞)(1-x+2/(e^x-1)).',
        'Limit: 2/(e^x - 1) -> 0 and 1 - x -> -infinity, so -∞. Confusions: 1 (the fraction alone, -x forgotten, term_dropped); +∞ (inf_sign).',
        'Never first: the rewritten form or the value.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['exp-rules'],
      components: [],
    },
    exp1B2c: {
      hybridOnly: true,
      route: [
        'Show 0 < f(x) + x - 1 <= 2/x for x > 0. Rewrite (lines): f(x) + x - 1 = (e^x+1)/(e^x-1) - 1 = 2/(e^x - 1).',
        'Inverses (a pick): from A.1.c, e^x - 1 >= x > 0, so 1/(e^x - 1) <= 1/x (the order is reversed). Confusion: the order kept; the claim used for x < 0.',
        'Compare (a relation line): 2/(e^x-1) <= 2/x on ]0, +∞[. Confusion: >= (false at x = 1).',
        'Conclusion (a pick): 2/(e^x - 1) > 0, which gives «0 <». Confusion: >= 0 is too weak (strict_needed).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'algebraic-fractions', 'exp-rules'],
      prerequisites: ['inequalities'],
      components: [],
    },
    exp1B2d: {
      hybridOnly: true,
      route: [
        'Δ: y = -x + 1 is an oblique asymptote at +infinity. Rewrite (a lim line): lim(x→+∞)(f(x)-(-x+1))=lim(x→+∞)2/(e^x-1). Limit: 0.',
        'Meaning and position (a pick): Δ is an oblique asymptote; f(x) - (-x + 1) > 0 on ]0, +∞[ (2.c), so (C) is above Δ. Confusions: below; «(C) cuts Δ».',
        'Confusion: Δ written y = -x (f(x) + x tends to 1, not 0). The squeeze by 2.c is the other road.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'exp-limits', 'limit-at-infinity'],
      prerequisites: ['exp-limits'],
      components: [],
    },
    exp1B2e1: {
      hybridOnly: true,
      route: [
        'Limit of f at -infinity. Way (a pick): f is odd, so the limit at -∞ is the opposite of the limit at +∞; or 2.a with no forme indéterminée.',
        'Limit (a lim line): lim(x→-∞)f(x)=+∞. Confusion: -∞ (the same limit as at +∞, inf_sign).',
        'Meaning (a pick): f(x) grows without bound.',
      ],
      notationAfter: null,
      skills: ['function-parity', 'exp-limits', 'limit-at-infinity'],
      prerequisites: ['function-parity'],
      components: [],
    },
    exp1B2e2: {
      hybridOnly: true,
      route: [
        "Δ': y = -x - 1 is an oblique asymptote at -infinity (the image of Δ by the symmetry about O).",
        'Rewrite (a lim line): lim(x→-∞)(f(x)-(-x-1))=lim(x→-∞)2e^x/(e^x-1) (or 2+2/(e^x-1)). Limit: 0/(0-1) = 0.',
        'Meaning (a pick): oblique asymptote at -∞. Confusion: y = x + 1 (axial symmetry instead of the centre O; its gap does not tend to 0).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'exp-limits', 'function-parity'],
      prerequisites: ['exp-limits'],
      components: [],
    },
    exp1B2e3: {
      hybridOnly: true,
      route: [
        "Position of (C) and Δ' on ]-∞, 0[. Rewrite (lines): f(x) - (-x - 1) = 2 + 2/(e^x - 1) = 2e^x/(e^x - 1).",
        'Sign (a relation line): 2e^x/(e^x-1) < 0 on ]-∞, 0[ (2e^x > 0, e^x - 1 < 0). Confusions: > 0 (the side kept by the symmetry, false at x = -1); <= 0 (strict_needed).',
        "Conclusion (a pick): (C) below Δ'.",
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'inequalities', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [],
    },
    exp1B3a: {
      hybridOnly: true,
      route: [
        "Show f'(x) = -(e^(2x)+1)/(e^x-1)^2 («Montrer que»: the calculation is the answer). Rule (a pick): (u/v)' - 1 with u = e^x + 1, v = e^x - 1.",
        "Inner (a line): v'(x) = e^x.",
        'Derive (lines): (e^x(e^x-1)-(e^x+1)e^x)/(e^x-1)^2 - 1 = -2e^x/(e^x-1)^2 - 1 = -(e^(2x)+1)/(e^x-1)^2. Confusions: -2e^x/(e^x-1)^2 (the derivative of -x dropped, linear_term_dropped); +1 (linear_term_sign); a plus in the rule (quotient_sign); the denominator not squared (den_not_squared).',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'derivative-meaning', 'exp-rules'],
      prerequisites: ['algebraic-fractions'],
      components: [],
    },
    exp1B3b: {
      hybridOnly: true,
      route: [
        "Variation table of f (three picks). Sign: e^(2x) + 1 > 0 and (e^x - 1)^2 > 0, so f'(x) < 0 on R*. Confusions: a sign change at 0; the minus sign dropped.",
        'Ends: +∞ at -∞, -∞ at 0⁻, +∞ at 0⁺, -∞ at +∞ (1.b, 2.b, 2.e). Table: decreasing on ]-∞, 0[ and on ]0, +∞[, double bar at 0.',
        'Confusion: «decreasing on R*» (R* is not an interval: f(-1) < f(1)).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [],
    },
    exp1B4: {
      hybridOnly: true,
      route: [
        'f(x) = 0 has a unique solution α in ]0, +∞[. Theorem (a pick): on the interval ]0, +∞[, f is continuous, strictly decreasing, f(]0, +∞[) = R contains 0. Confusions: the theorem on R* (not an interval); a sign change alone for uniqueness.',
        'Signs (relation lines on numbers): f(1,54) > 0 then f(1,55) < 0 (calculator). Confusion: the signs swapped (f taken as increasing).',
        'Encadrement (a line): 1,54 < α < 1,55. Confusions: one step off (alpha_outside); 1,5 < α < 1,6 is true but too wide.',
        'Solutions (a pick): f odd, f(-α) = 0: the solutions in R* are -α and α. Confusions: α alone; 0 (f not defined at 0).',
      ],
      notationAfter: null,
      skills: ['ivt-encadrement', 'variation-table', 'function-parity'],
      prerequisites: ['variation-table'],
      components: [],
    },
    exp1B5: {
      hybridOnly: true,
      route: [
        "Draw Δ, Δ' and (C) (three picks). Symmetry: about O (f odd). Confusion: about the y-axis.",
        "Asymptotes: x = 0; Δ: y = -x + 1 at +∞ with (C) above; Δ': y = -x - 1 at -∞ with (C) below. Confusions: Δ and Δ' swapped; (C) above both.",
        'Points: (C) cuts the x-axis at α ≈ 1,54 and -α. Confusions: the origin (f not defined at 0); α alone.',
      ],
      notationAfter: null,
      skills: [
        'asymptote-interpretation',
        'function-parity',
        'variation-table',
      ],
      prerequisites: ['function-parity'],
      components: [],
    },
  },
  /**
   * 4ème Mathématiques, fonction logarithme népérien (our own exercise,
   * docs/exercises/BAC-M-LN-EX1.md). Partie A: φ(x) = ln x − x + 1 on
   * ]0, +∞[; Partie B: f(x) = x − 1 + (1 + ln x)/x on ]0, +∞[, (C) its
   * curve. A printed question with two limits, or a derivative then a table,
   * is two app questions. Limit lines are written `lim(x→a) … = …`, relation
   * lines with ≤ ≥ < > ⇔; no label in front of a line (no «f(x) =», no
   * «y =»). Hybrid lesson only; the engine computes and judges every value.
   */
  '3s-se-limites-continuite-ex1': {
    /*
     * 3ème Sc. exp., limites et continuité (docs/exercises/3S-SE-LIMITES-CONTINUITE-EX1.md).
     * Partie A.1: four limits at a point with 0/0; A.2: h(x) = (2x² + |x|)/x;
     * Partie B: f(x) = (x² − 3x + 2)/(√x − 1). No infinite limits in this
     * chapter. Hybrid lesson only; the engine computes and judges every value.
     */
    lc1A1a: {
      hybridOnly: true,
      route: [
        'lim(x→2) (x^3-8)/(x^2-4). At 2 both vanish: 0/0, so x - 2 divides both. Rewrite (card rewrite, a lim line): x^3 - 8 = (x - 2)(x^2 + 2x + 4), x^2 - 4 = (x - 2)(x + 2), simplify inside the limit.',
        'Limit (card limit, a lim line): substitute 2 in (x^2+2x+4)/(x+2). Confusions: 0/0 read as 0 (fi_as_value); x^3 - 8 = (x - 2)(x^2 + 4) (cube_factor_wrong).',
        'Meaning (card interpret, a pick): the curve runs into an empty point; not a vertical asymptote (finite limit).',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the simplified fraction (x^2+2x+4)/(x+2) on [0, 4] with vline x = 2 and hline at the limit: the curve runs into the empty point',
        },
      ],
    },
    lc1A1b: {
      hybridOnly: true,
      route: [
        'lim(x→1) (sqrt(x+3)-2)/(x-1): 0/0 with a root on top. Rewrite (a lim line): multiply top and bottom by the conjugate sqrt(x+3)+2; the top becomes x - 1 and cancels, leaving 1/(sqrt(x+3)+2).',
        'Limit (a lim line): substitute 1. Confusions: the conjugate with the same sign (conjugate_sign); 0/0 read as 0.',
        'Meaning (a pick): an empty point on the curve, not an asymptote.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: '1/(sqrt(x+3)+2) on [-2, 4] with vline x = 1 and hline at the limit',
        },
      ],
    },
    lc1A1c: {
      hybridOnly: true,
      route: [
        'lim(x→3) sqrt((x^2-9)/(x-3)): 0/0 under the root. Rewrite (a lim line): the fraction is x + 3 for x ≠ 3, positive near 3; the root stays.',
        'Limit (a lim line): sqrt of the limit under the root. Confusion: the root dropped at the end (root_forgotten).',
        'Meaning (a pick): an empty point on the curve.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'sqrt(x+3) on [1, 5] with vline x = 3: the root of the simplified fraction',
        },
      ],
    },
    lc1A1d: {
      hybridOnly: true,
      route: [
        'lim(x→-1) (x^2+3x+2)/(|x|-1). Near -1, x < 0 so |x| = -x and |x| - 1 = -(x + 1); x^2 + 3x + 2 = (x + 1)(x + 2). Rewrite (a lim line) to -(x + 2).',
        'Limit (a lim line): substitute -1. Confusions: |x| = x near a negative number (abs_as_x, gives 0); the minus in front lost (minus_sign_lost).',
        'Meaning (a pick): an empty point on the curve.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: '|x| on [-3, 3]: left of 0 the graph is -x; then -(x+2) with vline x = -1',
        },
      ],
    },
    lc1A2r: {
      hybridOnly: true,
      route: [
        'h(x) = (2x^2+|x|)/x, limit at 0 from the right. Rewrite (a lim line): for x > 0, |x| = x, so h(x) = 2x + 1.',
        'Limit (a lim line): substitute 0. Confusion: the left-hand rewriting used (side_swapped).',
        'Meaning (a pick): from the right the curve runs into an empty point on the y-axis; h is not defined at 0.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'h on [-2, 2] with hlines y = 1 and y = -1: two half-lines and a jump at 0',
        },
      ],
    },
    lc1A2l: {
      hybridOnly: true,
      route: [
        'Same h, limit at 0 from the left. Rewrite (a lim line): for x < 0, |x| = -x, so h(x) = 2x - 1.',
        'Limit (a lim line): substitute 0. Confusion: the right-hand rewriting used (side_swapped).',
        'Meaning (a pick): from the left the curve runs into another empty point.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'h on [-2, 2] with both hlines: each side has its own point',
        },
      ],
    },
    lc1A2c: {
      hybridOnly: true,
      route: [
        'Three picks: compare the right and left limits (different), so h has no limit at 0, so h is not prolongeable par continuité (a prolongement needs a finite limit).',
        'Confusions: one side is enough (one_side_enough); the mean of the two; 1 and -1 equal up to the sign (sign_ignored); no limit because h(0) does not exist.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'h on [-2, 2] with both hlines: one point cannot close the jump',
        },
      ],
    },
    lc1B1: {
      hybridOnly: true,
      route: [
        'D_f of f(x) = (x^2-3x+2)/(sqrt(x)-1). Conditions (a pick): x >= 0 and sqrt(x) - 1 ≠ 0.',
        'Solve (a ⇔ line): sqrt(x)-1=0 ⇔ sqrt(x)=1 ⇔ x=1.',
        'Conclusion (a pick): [0, 1[ ∪ ]1, +∞[. Confusions: the root condition forgotten (domain_root_forgotten); the denominator forgotten (domain_den_forgotten).',
      ],
      notationAfter: null,
      skills: ['writing-domain-check'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'sqrt(x) on [0, 4]: nothing left of 0' },
      ],
    },
    lc1B2: {
      hybridOnly: true,
      route: [
        'Montrer que f(x) = (x - 2)(sqrt(x) + 1) on D_f. Idea (a pick): x^2 - 3x + 2 = (x - 1)(x - 2) and x - 1 = (sqrt(x) - 1)(sqrt(x) + 1) for x >= 0.',
        'Calculation (lines, the calculation before the given form): simplify by sqrt(x) - 1, not zero on D_f. Confusions: x - 1 = (sqrt(x) - 1)^2 (conjugate_sign).',
        'Conclusion (a pick): true for every x of D_f, not at 1 (simplify_at_zero).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: '(x-2)(sqrt(x)+1) on [0, 3], only if he asks to see f',
        },
      ],
    },
    lc1B3: {
      hybridOnly: true,
      route: [
        'En déduire lim(x→1) f(x): 0/0 at 1. Rewrite (a lim line): use the form of the previous question inside the limit.',
        'Limit (a lim line): substitute 1 in (x - 2)(sqrt(x) + 1). Confusions: 0/0 read as 0; a lost minus.',
        'Meaning (a pick): an empty point on the curve of f.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: '(x-2)(sqrt(x)+1) on [0, 3] with vline x = 1 and hline at the limit: the empty point',
        },
      ],
    },
    lc1B4: {
      hybridOnly: true,
      route: [
        'Three picks: 1 is not in D_f and the limit at 1 is finite; so f is prolongeable par continuité at 1; F(x) = f(x) on D_f and F(1) = the limit.',
        'Confusions: F(1) = 0 (extension_without_limit); F without its value at 1 (extension_value_missing); «not defined, so no limit» (undefined_means_no_limit).',
      ],
      notationAfter: null,
      skills: ['writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: '(x-2)(sqrt(x)+1) on [0, 3] with vline x = 1 and hline at the limit: the point is now on the curve of F',
        },
      ],
    },
    lc1B5: {
      hybridOnly: true,
      route: [
        'Three picks: sqrt(x) is continuous on [0, +∞[ (right-continuous at 0) and x - 2 is affine; F(x) = (x - 2)(sqrt(x) + 1) on all of [0, +∞[, even at 1; a product of continuous functions is continuous.',
        'Confusions: sqrt not continuous at 0 (root_not_continuous_at_zero); continuity at one point taken for the whole interval (one_point_enough).',
      ],
      notationAfter: null,
      skills: ['writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: '(x-2)(sqrt(x)+1) on [0, 3]: drawn without lifting the pencil',
        },
      ],
    },
  },
  '3s-se-nombre-derive-ex1': {
    /*
     * 3ème Sc. exp., nombre dérivé (docs/exercises/3S-SE-NOMBRE-DERIVE-EX1.md).
     * f(x) = (2x − 1)/(x + 1), g(x) = √(x + 3), u(x) = √(x + 7), v(x) = (2x + 1)⁴,
     * φ(x) = (x − 1)|x + 2|. Lines: `lim(x→a) … = …`, tangent lines with no «y =».
     */
    nd1Q1a: {
      hybridOnly: true,
      route: [
        'f′(0) by the definition. Rate (card rewrite, a lim line): (f(x) − f(0))/x with f(0) = −1; f(x) + 1 = 3x/(x + 1), so the rate is 3/(x + 1). Confusion: plugging 0 into the first fraction (0/0).',
        'Limit (card limit): lim(x→0) 3/(x + 1) = 3. Confusion: −1, the value f(0) (value_for_derivative).',
        'Meaning (card interpret, a pick): f is dérivable at 0 and f′(0) = 3. Confusions: f(0) = 3; a horizontal asymptote.',
        'Never first: the value 3.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'SecantToTangent', when: 'expr:(2x-1)/(x+1), x0 = 0, domain [−0.8, 2]: the secant through (0, −1) turns into the tangent of slope 3' },
      ],
    },
    nd1Q1b: {
      hybridOnly: true,
      route: [
        'Tangent at 0: slope f′(0) = 3 from 1.a (card slope), value f(0) = −1 (card value), then y = 3(x − 0) + (−1) = 3x − 1 (card line).',
        'Confusions: y = f′(a)(x − a) − f(a), giving 3x + 1 (tangent_sign); the value taken for the slope.',
        'Never first: the equation.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        { name: 'FunctionPlot', when: 'expr:(2x-1)/(x+1) on [−0.8, 2] with a point marker at 0' },
        { name: 'TangentSlope', when: 'expr:(2x-1)/(x+1), x0 = 0, a domain right of −1: the slope at the point' },
      ],
    },
    nd1Q1c1: {
      hybridOnly: true,
      route: [
        'Idea (pick): one denominator. Rewrite (lines, the form is given): 2x − 1 = (−1 + 3x)(1 + x) − 3x², so f(x) = −1 + 3x − 3x²/(1 + x). Confusion: testing one value of x.',
        'Conclusion (pick): near 0 the 3x²/(1 + x) term is tiny, f(x) ≈ −1 + 3x (the tangent), f(0,01) ≈ −0,97. Confusions: 3 − 0,01; f(0,01) ≈ f(0).',
        'Never first: the approximation.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'derivative-meaning'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'FunctionPlot', when: 'expr:(2x-1)/(x+1) on [−0.5, 0.5] with a point at 0: curve and tangent almost one' },
      ],
    },
    nd1Q1c2: {
      hybridOnly: true,
      route: [
        'Rewrite (lines): −1 + 3x − f(x) = 3x²/(1 + x), from the form of 1.c. Compare (a relation line): 3x²/(1 + x) < 3x² for x > 0 since 1 + x > 1.',
        'Conclusion (pick): at x = 0,01 the error is below 3 × 0,01² = 0,0003. Confusions: the error equal to 0,0003; the error 0 because x is small.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'algebraic-fractions'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'expr:3x^2/(1+x) then expr:3x^2 on [0, 0.5]: one under the other' },
      ],
    },
    nd1Q1d1: {
      hybridOnly: true,
      route: [
        'Rule (pick): the quotient rule. Inner (line): (x + 1)′ = 1. Derivative (lines): (2(x + 1) − (2x − 1) × 1)/(x + 1)² = 3/(x + 1)².',
        'Confusions: + instead of − (quotient_sign, gives (4x + 1)/(x + 1)²); denominator not squared (den_not_squared); u′/v′.',
      ],
      notationAfter: null,
      skills: ['quotient-rule'],
      prerequisites: ['quotient-rule'],
      components: [
        { name: 'TangentSlope', when: 'expr:(2x-1)/(x+1) on a domain right of −1: the slope stays positive' },
      ],
    },
    nd1Q1d2: {
      hybridOnly: true,
      route: [
        'Condition (pick): parallel to y = 3x + 2 ⇔ f′(x) = 3. Solve (⇔ lines): 3/(x + 1)² = 3 ⇔ (x + 1)² = 1 ⇔ x(x + 2) = 0.',
        'Points (pick): A(0, −1) and B(−2, 5). Confusions: f(x) = 3; the same point instead of the same slope; one root only; abscissas without ordinates.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'algebraic-fractions'],
      prerequisites: ['quotient-rule'],
      components: [
        { name: 'FunctionPlot', when: 'expr:(2x-1)/(x+1) on [−4, 2] with points at 0 and −2: two parallel tangents' },
      ],
    },
    nd1Q1d3: {
      hybridOnly: true,
      route: [
        'Tangent at B: f′(−2) = 3 (card slope), parallel because same slope as y = 3x + 2 (pick), f(−2) = 5 (card value), y = 3(x + 2) + 5 = 3x + 11 (card line).',
        'Confusions: x − (−2) written x − 2; tangent_sign (3x + 1); perpendicular for parallel.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        { name: 'FunctionPlot', when: 'expr:(2x-1)/(x+1) on [−4, −1.2] with a point at −2' },
      ],
    },
    nd1Q2a: {
      hybridOnly: true,
      route: [
        'Rate at 1 with the conjugate (lim line): (√(x + 3) − 2)/(x − 1) = 1/(√(x + 3) + 2). Limit: 1/4. Meaning (pick): g dérivable at 1, g′(1) = 1/4.',
        'Confusions: no conjugate (0/0 again); g(1) = 2 given as the limit (value_for_derivative); a vertical tangent.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'SecantToTangent', when: 'expr:sqrt(x+3), x0 = 1, domain [−3, 6]' },
      ],
    },
    nd1Q2b: {
      hybridOnly: true,
      route: [
        'Affine approximation = tangent at 1: slope 1/4, value 2, y = (1/4)(x − 1) + 2 = x/4 + 7/4 (lines). Then (pick) √4,02 = g(1,02) ≈ 2,005 and √3,96 = g(0,96) ≈ 1,99.',
        'Confusions: substituting 4,02 for x instead of 1,02; writing 2 for both values.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        { name: 'FunctionPlot', when: 'expr:sqrt(x+3) on [−3, 5] with a point at 1' },
      ],
    },
    nd1Q2c: {
      hybridOnly: true,
      route: [
        'Right rate at −3 (lim line, x→−3⁺): √(x + 3)/(x + 3) = 1/√(x + 3) → +∞. Not dérivable on the right.',
        'Meaning (pick): vertical half-tangent at (−3, 0). Confusions: horizontal half-tangent; a vertical asymptote (the function itself tends to 0).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'expr:sqrt(x+3) on [−3, 3] with a point at −3: the curve starts vertical' },
      ],
    },
    nd1Q3a: {
      hybridOnly: true,
      route: [
        'lim(x→2)(√(x + 7) − 3)/(x − 2): conjugate, 1/(√(x + 7) + 3) → 1/6 (lines). Meaning (pick): the rate of u(x) = √(x + 7) at 2, so u′(2) = 1/6.',
        'Confusions: 0/0 read as 0 or as no limit; u(2) = 3 for the limit.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'SecantToTangent', when: 'expr:sqrt(x+7), x0 = 2' },
      ],
    },
    nd1Q3b: {
      hybridOnly: true,
      route: [
        'lim(x→0)((2x + 1)⁴ − 1)/x: a⁴ − 1 = (a − 1)(a + 1)(a² + 1), a − 1 = 2x, so 2(2x + 2)((2x + 1)² + 1) → 8 (lines). Meaning (pick): v′(0) = 8.',
        'Confusion: 4, the inner factor 2 forgotten (chain_factor_dropped).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'SecantToTangent', when: 'expr:(2x+1)^4, x0 = 0, domain [−1, 0.6]' },
      ],
    },
    nd1Q4a: {
      hybridOnly: true,
      route: [
        'Form (pick): x − 1 → −3, |x + 2| → 0, no forme indéterminée. Limit (lim line): lim(x→−2) φ(x) = 0. Conclusion (pick): equal to φ(−2), so continuous.',
        'Confusions: continuity from the value alone; −3 × 0 called indeterminate; continuous so dérivable.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'writing-conclusion'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'expr:(x-1)*abs(x+2) on [−4, 1] with a point at −2: no break, but a corner' },
      ],
    },
    nd1Q4b1: {
      hybridOnly: true,
      route: [
        'Right rate (x→−2⁺): |x + 2| = x + 2, the rate is x − 1 → −3 = φ′_d(−2) (lines). Meaning (pick).',
        'Confusion: «dérivable» after one side only; φ(−2) = −3.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'expr:(x-1)*abs(x+2) on [−4, 1], right of −2' },
      ],
    },
    nd1Q4b2: {
      hybridOnly: true,
      route: [
        'Left rate (x→−2⁻): |x + 2| = −(x + 2), the rate is 1 − x → 3 = φ′_g(−2) (lines). Pick: 3 ≠ −3, φ not dérivable at −2 (point anguleux).',
        'Confusions: both exist so dérivable; continuous so dérivable.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'expr:(x-1)*abs(x+2) on [−4, 1] with a point at −2: the corner' },
      ],
    },
    nd1Q4c: {
      hybridOnly: true,
      route: [
        'On [−2, +∞[ φ = u(x) = (x − 1)(x + 2): u′(−2) = −3, u(−2) = 0, right half-tangent y = −3x − 6 (lines). Pick: left half-tangent y = 3x + 6 (x ≤ −2).',
        'Confusions: the two slopes swapped (tangent_side_swapped); one tangent for both sides.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        { name: 'FunctionPlot', when: 'expr:(x-1)*abs(x+2) on [−4, 1] with a point at −2: two half-lines leave the corner' },
      ],
    },
  },
  '4s-m-ln-ex1': {
    ln1A1a1: {
      hybridOnly: true,
      route: [
        'The limit of φ at 0⁺. Parts (card rewrite, a pick): ln x → −∞ and −x + 1 → 1, no forme indéterminée. Confusions: «a forme indéterminée» (not_indeterminate); ln 0 taken as 0, so 1 (ln_domain_forgotten).',
        'Limit (card limit, one lim line such as lim(x→0⁺)(ln(x)-x+1) = −∞). Confusions: +∞ (inf_sign); lim(x→0) without the side (lim_wrong_point).',
        'Interpret (card interpret, a pick): x = 0 is a vertical asymptote of the curve of φ. Confusion: a horizontal line.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [],
    },
    ln1A1a2: {
      hybridOnly: true,
      route: [
        'The limit of φ at +∞: «+∞ − ∞», a forme indéterminée. Rewrite (card rewrite, lim lines): factor x, lim(x→+∞) x(ln(x)/x − 1 + 1/x), using the known limit ln x / x → 0.',
        'Limit (card limit): the bracket tends to −1, times +∞: −∞ (the value alone ends it after the rewriting). Confusions: 0 («+∞ − ∞ = 0», fi_as_value); +∞ (ln x taken as the faster one, inf_sign); the rewriting written without lim (lim_dropped).',
        'Interpret (a pick): the curve goes down without limit. Then a FunctionPlot of φ.',
        'Never first: the factor to take out, or the bracket.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'after the interpretation pick: the curve of φ (explore).',
        },
      ],
    },
    ln1A1b: {
      hybridOnly: true,
      route: [
        'Show lim(x→1) φ(x)/(x − 1) = 0 («Montrer»: the value alone is a copy). φ(1) = 0, so «0/0». Rewrite (card rewrite, lim lines): φ(x)/(x − 1) = ln x/(x − 1) − 1.',
        'Limit (card limit): the known limit ln x/(x − 1) → 1 at 1, so 1 − 1 = 0. Confusion: 1 (the −1 forgotten, known_limit_misused).',
        'Interpret (a pick): φ(x)/(x − 1) is the rate of change of φ at 1, so φ′(1) = 0: a horizontal tangent at (1 ; 0). Confusions: a horizontal asymptote y = 0; a vertical tangent.',
      ],
      notationAfter: null,
      skills: [
        'forme-indeterminee',
        'derivative-meaning',
        'asymptote-interpretation',
      ],
      prerequisites: ['derivative-meaning'],
      components: [],
    },
    ln1A1c1: {
      hybridOnly: true,
      route: [
        'Compute φ′(x). Rule (card rule, a pick): a sum, derived term by term. Inner (card inner, a line): (ln x)′ = 1/x.',
        'Derivative (card derive, lines): 1/x − 1 = (1 − x)/x (one fraction, so the sign reads). Confusions: 1/x + 1 (linear_term_sign); 1/x (the constant kept, constant_derivative_kept); 1/x² − 1 (ln_derivative_wrong).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [],
    },
    ln1A1c2: {
      hybridOnly: true,
      route: [
        'The variation table of φ. Sign (a pick): x > 0, so φ′ has the sign of 1 − x: + before 1, − after. Top (card top, a number line): φ(1) = ln 1 − 1 + 1 = 0. Confusion: ln 1 taken as 1 (ln_one_is_one).',
        'Ends (a pick): −∞ at 0⁺ and at +∞ (question 1.a). Table (a pick): increasing up to 1, maximum 0, then decreasing. Then a FunctionPlot of φ with the point (1 ; 0).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['derivative-meaning', 'limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'after the table pick: the curve of φ and its top (explore).',
        },
      ],
    },
    ln1A1d: {
      hybridOnly: true,
      route: [
        'Deduce ln x ≤ x − 1 for every x > 0. Maximum (card rewrite, a pick): φ has its maximum 0 at 1, so φ(x) ≤ 0. Confusion: a minimum; one point taken as a proof.',
        'Compare (card compare, relation lines): ln(x) − x + 1 ≤ 0, then ln(x) ≤ x − 1 (or one chain from ln x to x − 1). The claim alone is a copy. Confusion: ≥ (ineq_false_somewhere, the engine shows x = 2).',
        'Conclude (a pick): true for every x > 0, equal only at x = 1. Confusion: strict everywhere (ineq_strict).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'variation-table'],
      prerequisites: ['variation-table'],
      components: [],
    },
    ln1A2: {
      hybridOnly: true,
      route: [
        'Show x² − ln x > 0 for x > 0. Flip (card rewrite, a pick): from 1.d, −ln x ≥ −x + 1 (multiplying by −1 reverses). Confusion: the direction kept (ineq_direction).',
        'Compare (card compare, one relation line): x² − ln x ≥ x² − x + 1 = (x − 1/2)² + 3/4 > 0. Confusions: ≤ (ineq_false_somewhere); 1/4 in the canonical form; ending with ≥ 0 (strict_needed).',
        'Conclude (a pick): strictly positive for every x > 0.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['inequalities'],
      components: [],
    },
    ln1B1a: {
      hybridOnly: true,
      route: [
        'The limit of f at 0⁺, then interpret. Parts (a pick): (1 + ln x)/x = (1 + ln x) × 1/x, (−∞) × (+∞) = −∞; x − 1 → −1. Confusions: a forme indéterminée; +∞ (inf_sign).',
        'Limit (one lim line): lim(x→0⁺) f(x) = −∞. Interpret (a pick): x = 0 is a vertical asymptote of (C). Confusions: y = 0; «at +∞» (interpretation_misplaced).',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [],
    },
    ln1B1b1: {
      hybridOnly: true,
      route: [
        'The limit of f at +∞. Rewrite (lim lines): f(x) = x − 1 + 1/x + ln x / x (the fraction is ∞/∞). Limit: x − 1 → +∞, 1/x → 0, ln x / x → 0: +∞.',
        'Confusions: the rewriting written without lim, then «= +∞» (lim_dropped); (1 + ln x)/x → 1.',
        'Interpret (a pick): the curve goes up without limit.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [],
    },
    ln1B1b2: {
      hybridOnly: true,
      route: [
        'Show Δ: y = x − 1 is an asymptote at +∞. Rewrite (lim lines): lim(x→+∞)(f(x) − (x − 1)) = lim(x→+∞)(1/x + ln(x)/x). Limit: 0 (the statement says it: the value alone with no work is a copy).',
        'Confusion: Δ taken as y = x (the gap f(x) − x tends to −1). Interpret (a pick): Δ is an oblique asymptote of (C) at +∞.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [],
    },
    ln1B1c: {
      hybridOnly: true,
      route: [
        'The position of (C) and Δ. Sign (a pick): f(x) − (x − 1) = (1 + ln x)/x has the sign of 1 + ln x since x > 0.',
        'Solve (one chain of ⇔ on ]0, +∞[): (1 + ln(x))/x > 0 ⇔ 1 + ln(x) > 0 ⇔ ln(x) > −1 ⇔ x > e^(−1). Confusions: x > e (ineq_false_somewhere, x = 1 shown); x < e^(−1) (ineq_direction).',
        'Conclude (a pick): below Δ on ]0 ; 1/e[, above on ]1/e ; +∞[, they meet at B(1/e ; 1/e − 1). Confusion: negative x (ln_domain_forgotten).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'sign-of-product'],
      prerequisites: ['inequalities'],
      components: [],
    },
    ln1B2a: {
      hybridOnly: true,
      route: [
        'Show f′(x) = (x² − ln x)/x² («Montrer»: the calculation first). Rule (a pick): (u/v)′ = (u′v − uv′)/v², u = 1 + ln x, v = x. Inner (a line): u′(x) = 1/x.',
        'Derive (lines): 1 + ((1/x)·x − (1 + ln x))/x² = 1 − ln x / x² = (x² − ln x)/x². Confusions: + in the rule (quotient_sign); x not squared (den_not_squared); (x − 1)′ dropped (linear_term_dropped); (1 + ln x)′ = 1 + 1/x (constant_derivative_kept).',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [],
    },
    ln1B2b: {
      hybridOnly: true,
      route: [
        'The variation table of f (three picks, no value line: f is strictly increasing, no top). Sign: from A.2, x² − ln x > 0 and x² > 0, so f′ > 0. Ends: −∞ at 0⁺, +∞ at +∞ (1.a, 1.b). Table: increasing from −∞ to +∞.',
        'Confusions: a sign change at 1, a maximum (extremum_without_sign_change); decreasing (sign_arrow_mismatch).',
      ],
      notationAfter: null,
      skills: ['variation-table'],
      prerequisites: ['inequalities'],
      components: [],
    },
    ln1B3: {
      hybridOnly: true,
      route: [
        'A unique solution α of f(x) = 0, and 0,47 < α < 0,48. Theorem (a pick): continuous, strictly increasing, from −∞ to +∞, so one solution. Confusion: «continuous and a sign change» alone (existence, not uniqueness).',
        'Signs (relation lines on numbers): f(0,47) < 0 and f(0,48) > 0 (or f(0,47) < 0 < f(0,48)); calculator values stay in the help (no ≈ key). Frame (a line): 0,47 < α < 0,48. Confusions: one step off (alpha_outside); 0,4 < α < 0,5 (too wide, a note).',
      ],
      notationAfter: null,
      skills: ['ivt-encadrement', 'variation-table'],
      prerequisites: ['variation-table'],
      components: [],
    },
    ln1B4a: {
      hybridOnly: true,
      route: [
        'The tangent T at A of abscissa 1. Slope (a number line): f′(1) = (1² − ln 1)/1² = 1. Parallel (a pick): the slope of Δ, so T ∥ Δ. Value (a number line): f(1) = 1 − 1 + (1 + ln 1)/1 = 1. Confusion: ln 1 taken as 1 (ln_one_is_one).',
        'Line (a line in x, «T : y =» is printed on the paper, he writes only the right side): 1(x − 1) + 1 = x. Confusion: −f(1) (tangent_sign, x − 2). f(1) and f′(1) are both 1: swapping them is not visible here.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [],
    },
    ln1B4b: {
      hybridOnly: true,
      route: [
        'Verify f(x) − x = φ(x)/x («Vérifier»: the calculation first). Rewrite (lines in x): x − 1 + (1 + ln(x))/x − x = −1 + (1 + ln(x))/x = (−x + 1 + ln(x))/x = (ln(x) − x + 1)/x. Confusion: (x + 1 + ln x)/x (common_denominator_sign).',
        'Sign (a relation line): (ln(x) − x + 1)/x ≤ 0, from 1.d and x > 0. Confusion: ≥ (ineq_false_somewhere).',
        'Conclude (a pick): (C) below T, A(1 ; 1) their only common point.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'inequalities'],
      prerequisites: ['algebraic-fractions'],
      components: [],
    },
    ln1B5: {
      hybridOnly: true,
      route: [
        'Draw Δ, T and (C) (three picks, then a FunctionPlot of f with A). Asymptotes: x = 0 and Δ. Positions: below T touching at A(1 ; 1); below Δ before B(1/e ; 1/e − 1), above after.',
        'Curve: increasing, cuts the x-axis at α ≈ 0,47, touches T at A, close to Δ at +∞. Confusions: a maximum; through the origin (f not defined at 0).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'asymptote-interpretation'],
      prerequisites: ['variation-table'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'after the curve pick: (C) with the point A (explore).',
        },
      ],
    },
  },
  '3s-se-nombre-derive-ex2': {
    nd2q1: {
      hybridOnly: true,
      route: [
        'A slide: f(x) = −(4/3)x + 4 on [0, 2], f(x) = (1/3)(x − 4)² on ]2, 4]. Continuity at 2: on the right (x > 2) take the SECOND expression (card rewrite, a pick: no forme indéterminée). Confusions: the first expression on the right (nd2_wrong_piece), «a forme indéterminée» (not_indeterminate).',
        'Limit (card limit, one lim line): lim(x→2⁺) (1/3)(x − 4)² = 4/3. Slip: the square forgotten, −2/3 (nd2_square_forgotten).',
        'Conclude (card interpret, a pick): the right limit equals f(2) = 4/3 (first expression), so f is continuous at 2. Confusions: «f(2) exists» (nd2_value_only), «two expressions, so not continuous» (nd2_two_formulas).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'writing-conclusion'],
      prerequisites: ['order-of-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the whole slide, fn expr:-4/3*x+4+(1/3)*((x-2+abs(x-2))/2)^2 on [0, 4], a point marker at 2: the segment and the arc meet with no jump',
        },
      ],
    },
    nd2q2a: {
      hybridOnly: true,
      route: [
        'Left nombre dérivé at 2: on the left f is the straight line, (f(x) − f(2))/(x − 2) is 0/0 at 2 (write it as math). Rewrite (card rewrite, a lim line): f(x) − f(2) = −(4/3)(x − 2), the rate is −4/3.',
        'Limit (card limit): −4/3. Interpret (card interpret, a pick): f is dérivable à gauche, f′_g(2) = −4/3. Confusions: the nombre dérivé taken as f(2) = 4/3 (nd2_rate_is_value), «one side is enough for dérivable» (nd2_one_side_enough).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'fractions-simplify'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'SecantToTangent',
          when: 'on expr:-4/3*x+4 near 2: every secant of a straight line is the line itself, its slope is the rate',
        },
      ],
    },
    nd2q2b: {
      hybridOnly: true,
      route: [
        'Right nombre dérivé at 2 with (1/3)(x − 4)²: 0/0, so factor (card rewrite): (1/3)(x − 4)² − 4/3 = (1/3)(x − 2)(x − 6), the rate is (x − 6)/3.',
        'Limit (card limit): (2 − 6)/3 = −4/3. Slip: the 1/3 lost, −4 (nd2_factor_dropped).',
        'Interpret (card interpret, a pick): f′_g(2) = f′_d(2) = −4/3, so f is dérivable at 2 (no cassure, no shock for the child). Confusions: one side enough (nd2_one_side_enough), «continuous so dérivable» (nd2_cont_enough).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['distributivity'],
      components: [
        {
          name: 'SecantToTangent',
          when: 'the slide (the abs formula of nd2q1), x0 = 2, hSteps [1.5, 1, 0.5, 0.2, 0.05], domain [0, 4]: the secants from the right turn into the line of the segment',
        },
      ],
    },
    nd2q3a: {
      hybridOnly: true,
      route: [
        'Tangent at E(2 ; 4/3): slope f′(2) = −4/3 (from 2.b; also the slope of [DE], (4/3 − 4)/(2 − 0)), value f(2) = 4/3 (first expression), line y = −(4/3)(x − 2) + 4/3 = −(4/3)x + 4. Slip: − f(a) instead of + f(a) (tangent_sign).',
        'Remark (card conclude, a pick): the tangent is the line of the straight part itself: the arc continues the segment with no cassure. Confusions: «parallel but not the same line», «a cassure».',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'writing-conclusion'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'TangentSlope',
          when: 'on the slide (the abs formula of nd2q1) at x0 = 2, domain [0, 4]: the tangent lies on the segment',
        },
      ],
    },
    nd2q3b: {
      hybridOnly: true,
      route: [
        'Left nombre dérivé at 4 (the end of the slide, only the left side exists): f(4) = 0, the rate is (1/3)(x − 4)²/(x − 4) = (x − 4)/3 (card rewrite), limit 0 (card limit).',
        'Interpret for the child (card interpret, a pick): a horizontal demi-tangente at B(4 ; 0): the child reaches the ground gliding parallel to it, no shock. Confusions: slope 0 read as vertical (nd2_zero_vertical), «0 because f(4) = 0» (nd2_rate_is_value).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'writing-interpretation'],
      prerequisites: ['fractions-simplify'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the slide (the abs formula of nd2q1) on [2, 4], a point marker at 4: the curve flattens at B',
        },
      ],
    },
    nd2q4a: {
      hybridOnly: true,
      route: [
        'f′(x) on ]2, 4[: a constant times (x − 4)² (card rule, a pick: (k u)′ = k u′). Inner (card inner): ((x − 4)²)′ = 2(x − 4); slip 2x (nd2_square_inner). Derive (card derive): f′(x) = (2/3)(x − 4); slip 2(x − 4), the 1/3 lost (nd2_factor_dropped).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'TangentSlope',
          when: 'on expr:(1/3)*(x-4)^2, domain [2, 4]: the slope goes from −4/3 to 0 as he slides',
        },
      ],
    },
    nd2q4b1: {
      hybridOnly: true,
      route: [
        'The point F where the tangent is parallel to y = −x: parallel means the same coefficient directeur −1 (card rewrite, a pick: f′(x) = −1). Confusions: product of slopes −1, which is perpendicular (nd2_parallel_perp); solving f(x) = −x.',
        'Solve (card solve, a chain of ⇔): (2/3)(x − 4) = −1 ⇔ x − 4 = −3/2 ⇔ x = 5/2.',
        'Conclude (card conclude, a pick): 5/2 is in ]2, 4[; on [0, 2] the slope is always −4/3 ≠ −1; F(5/2 ; 3/4). Confusion: another point on the segment (nd2_outside_interval).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'inequalities'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'TangentSlope',
          when: 'on expr:(1/3)*(x-4)^2, domain [2, 4]: he slides to where the tangent slope reads −1',
        },
      ],
    },
    nd2q4b2: {
      hybridOnly: true,
      route: [
        'Tangent at F: slope f′(5/2) = (2/3)(5/2 − 4) = −1, value f(5/2) = (1/3)(5/2 − 4)² = 3/4, line y = −(x − 5/2) + 3/4 = −x + 13/4. Slip: − f(a) (tangent_sign).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'fractions-operations'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'TangentSlope',
          when: 'on expr:(1/3)*(x-4)^2, domain [2, 4], x0 = 2.5: the tangent at F, parallel to y = −x',
        },
      ],
    },
    nd2q5a: {
      hybridOnly: true,
      route: [
        'Tangent T at 3: f′(3) = −2/3, f(3) = 1/3, T : y = −(2/3)(x − 3) + 1/3 = −(2/3)x + 7/3. Slip: − f(a) (tangent_sign).',
        'Approximation affine (card conclude, a pick): near 3, f(x) ≈ −(2/3)x + 7/3, only near 3. Confusions: taken as exact or used far from 3 (nd2_approx_exact).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'writing-interpretation'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'SecantToTangent',
          when: 'the slide (the abs formula of nd2q1), x0 = 3, hSteps [0.9, 0.6, 0.3, 0.1, 0.03], domain [2, 4]: curve and tangent cannot be told apart near 3',
        },
      ],
    },
    nd2q5b: {
      hybridOnly: true,
      route: [
        'Difference (card rewrite): f(x) − (−(2/3)x + 7/3) = (1/3)(x² − 6x + 9) = (1/3)(x − 3)². Sign (card compare): ≥ 0, a square.',
        'Conclude (card conclude, a pick): the curve is above T; f(3,03) ≈ T(3,03) = 47/150 (by default), the error is (1/3)(0,03)² m = 3/10 mm. Confusions: positive read as below (nd2_position_swap), the approximation taken as exact (nd2_approx_exact).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['distributivity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'expr:(1/3)*(x-3)^2 on [2, 4]: the difference, a parabola touching 0 at 3',
        },
      ],
    },
  },
  '3s-se-asymptotes-ex1': {
    la1A1a: {
      hybridOnly: true,
      route: [
        'Limit of −2x³ + 5x² − 7 at −∞. Terms (card rewrite, a pick): x³ → −∞, times −2 gives +∞; 5x² → +∞; same direction, so no forme indéterminée. Confusions: −2x³ → −∞ (leading_sign); «(+∞) + (+∞) is a forme indéterminée» (not_indeterminate).',
        'Limit (card limit, a lim line): lim(x→-∞)(-2x^3+5x^2-7)=+∞. The manual rule «limit of the highest term» gets only a note on the board: the line must be the limit of the whole polynomial.',
        'Meaning (card interpret, a pick): the curve climbs to +∞ on the left; no horizontal asymptote.',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the meaning pick: expr:-2x^3+5x^2-7 on [−3, 3], the left branch climbing.' },
      ],
    },
    la1A1b: {
      hybridOnly: true,
      route: [
        '(3x² − x + 4)/(1 − 2x²) at +∞ is ∞/∞. Rewrite (card rewrite, a lim line): factorise x² top and bottom: lim (3 − 1/x + 4/x²)/(1/x² − 2). Confusion: ∞/∞ = 1 (fi_as_one).',
        'Limit (card limit): 1/x → 0 and 4/x² → 0, so 3/(−2) = −3/2. Confusion: 3/2, the sign of −2 lost (ratio_sign).',
        'Meaning (card interpret, the paper\'s question 2 for 1.b): y = −3/2 is a horizontal asymptote at +∞. Confusion: x = −3/2 vertical (interpretation_misplaced).',
        'Never first: −3/2.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'with the meaning: the fraction on [1, 12] with a horizontal guide line (hline) at y = −1.5.' },
        { name: 'LimitExplorer', when: 'if he doubts ∞/∞: numerator and denominator shown apart as x grows.' },
      ],
    },
    la1A1c: {
      hybridOnly: true,
      route: [
        '(x² + 1)/(x + 3) at −∞ is ∞/∞. Rewrite (card rewrite, a lim line): factorise by x: x(1 + 1/x²)/(1 + 3/x).',
        'Limit (card limit): the fraction → 1 and x → −∞, so −∞. Confusion: +∞ because of the square on top (square_sign_kept).',
        'Meaning (card interpret, a pick): the curve goes down to −∞ on the left; no horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [{ name: 'FunctionPlot', when: 'after the meaning pick: the fraction on [−20, −4].' }],
    },
    la1A1d1: {
      hybridOnly: true,
      route: [
        '(x + 1)/(x − 3) at 3 on the left. Top and bottom (card rewrite, a pick): x + 1 → 4 and x − 3 → 0⁻ (x < 3). Confusions: 0⁺ (inf_sign); replacing x by 3 (value_at_pole).',
        'Limit (card limit, a lim line): lim(x→3⁻)(x+1)/(x-3)=−∞. Meaning: the curve goes down along the line x = 3.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'limit-at-infinity'],
      prerequisites: ['sign-of-product'],
      components: [{ name: 'FunctionPlot', when: 'after the meaning pick: the fraction on [−2, 8] with a vline at 3.' }],
    },
    la1A1d2: {
      hybridOnly: true,
      route: [
        'Same fraction at 3 on the right: x − 3 → 0⁺, limit +∞ (card rewrite a pick, card limit a lim line).',
        'Meaning (card interpret, the paper\'s question 2 for 1.d): x = 3 is a vertical asymptote, on both sides (−∞ on the left from 1.d, +∞ on the right). Confusions: y = 3 horizontal (interpretation_misplaced); asymptote on one side only (half_asymptote).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [{ name: 'FunctionPlot', when: 'with the meaning: the fraction on [−2, 8] with a vline at 3, both branches.' }],
    },
    la1A3a: {
      hybridOnly: true,
      route: [
        'Show √(x² + 4x) − x = 4/(√(1 + 4/x) + 1) for x > 0. Idea (a pick): multiply and divide by the conjugate √(x² + 4x) + x. Confusions: √(a + b) = √a + √b (sqrt_split); starting from the result (start_from_target).',
        'Rewrite (lines in x, the calculation first): sqrt(x^2+4x)-x=(x^2+4x-x^2)/(sqrt(x^2+4x)+x)=4x/(sqrt(x^2+4x)+x). Confusion: x not squared (conj_square_forgotten).',
        'Conclude (a pick): x > 0 so √(x² + 4x) = x√(1 + 4/x); divide top and bottom by x. Confusions: dividing the top only (one_part_divided); √(x²) = x for every x (sqrt_square_any_x).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [],
    },
    la1A3b1: {
      hybridOnly: true,
      route: [
        '√(x² + 4x) − x at +∞ is +∞ − ∞. Rewrite (a lim line) with 3.a: lim 4/(√(1 + 4/x) + 1).',
        'Limit: 4/x → 0, the root → 1, so 4/2 = 2. Confusions: 0 (fi_as_value); 4, the root taken to 0 (sqrt_to_zero).',
        'Meaning (a pick): the vertical gap between the curve of √(x² + 4x) and y = x tends to 2; not a horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['algebraic-fractions'],
      components: [{ name: 'FunctionPlot', when: 'after the meaning pick: expr:sqrt(x^2+4x) on [0, 10].' }],
    },
    la1A3b2: {
      hybridOnly: true,
      route: [
        'y = x + 2 asymptote at +∞ («Montrer»: the calculation first). Rewrite (a lim line): √(x² + 4x) − (x + 2) = (√(x² + 4x) − x) − 2, so lim (4/(√(1 + 4/x) + 1) − 2).',
        'Limit: 2 − 2 = 0. Confusion: 2, the line y = x only (intercept_kept). Meaning (a pick): oblique asymptote y = x + 2 at +∞.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [{ name: 'FunctionPlot', when: 'after the meaning pick: expr:sqrt(x^2+4x) on [0, 12]; the line is not drawn, describe it.' }],
    },
    la1B1: {
      hybridOnly: true,
      route: [
        'f(x) = (2x² − 3x − 1)/(x − 2) = ax + b + c/(x − 2). Idea (a pick): make the bottom appear in the numerator, 2x² − 3x − 1 = (2x + 1)(x − 2) + 1. Confusion: cancelling x in a sum (cancel_terms_in_sum).',
        'Rewrite (lines in x): (2x^2-3x-1)/(x-2)=((2x+1)(x-2)+1)/(x-2)=2x+1+1/(x-2). Confusion: −1/(x − 2) (remainder_sign).',
        'Conclude (a pick): a = 2, b = 1, c = 1. Confusion: the numerator\'s coefficients (coef_copied). Check by recombining.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [],
    },
    la1B2a: {
      hybridOnly: true,
      route: [
        'Limit of f at −∞ (∞/∞). Rewrite (a lim line) with the form of 1: lim(2x + 1 + 1/(x − 2)). Limit: 1/(x − 2) → 0, 2x + 1 → −∞. Confusion: 2, the ratio of leading coefficients (ratio_as_limit).',
        'Meaning (a pick): the curve goes down to −∞; it follows an oblique line (question 3).',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['algebraic-fractions'],
      components: [{ name: 'FunctionPlot', when: 'after the meaning pick: f on [−6, 10] with a vline at 2.' }],
    },
    la1B2b: {
      hybridOnly: true,
      route: [
        'Limit of f at +∞, as at −∞: lim(2x + 1 + 1/(x − 2)) = +∞. Confusions: 2 (ratio_as_limit); −∞ (inf_sign).',
        'Meaning (a pick): the curve climbs to +∞.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['algebraic-fractions'],
      components: [{ name: 'FunctionPlot', when: 'after the meaning pick: f on [−6, 10] with a vline at 2.' }],
    },
    la1B2c: {
      hybridOnly: true,
      route: [
        'Limit of f at 2 on the left. Terms (a pick): 2x + 1 → 5 and 1/(x − 2) → −∞ (x − 2 → 0⁻). Confusions: +∞ (inf_sign); f(2) computed (value_at_pole).',
        'Limit (a lim line): lim(x→2⁻)f(x)=−∞. Meaning: the curve goes down along x = 2.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'limit-at-infinity'],
      prerequisites: ['sign-of-product'],
      components: [{ name: 'FunctionPlot', when: 'after the meaning pick: f on [−6, 10] with a vline at 2.' }],
    },
    la1B2d: {
      hybridOnly: true,
      route: [
        'Limit of f at 2 on the right side, where 1/(x − 2) → +∞, so +∞ (a pick, then a lim line).',
        '«Quelle asymptote ?» (a pick): x = 2 vertical asymptote. Confusions: y = 2 or y = 5 horizontal (interpretation_misplaced).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [{ name: 'FunctionPlot', when: 'with the asymptote: f on [−6, 10] with a vline at 2.' }],
    },
    la1B3a1: {
      hybridOnly: true,
      route: [
        'Δ: y = 2x + 1 asymptote at +∞ («Montrer»). Rewrite (a lim line): f(x) − (2x + 1) = 1/(x − 2), so lim 1/(x − 2).',
        'Limit: 0. Confusion: 1, the top of the fraction (remainder_as_limit). Meaning (a pick): Δ oblique asymptote at +∞.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['algebraic-fractions'],
      components: [{ name: 'FunctionPlot', when: 'after the meaning pick: f on [−6, 10]; Δ is described, not drawn.' }],
    },
    la1B3a2: {
      hybridOnly: true,
      route: [
        'Same at −∞: f(x) − (2x + 1) = 1/(x − 2) → 0, Δ oblique asymptote at −∞ too (a lim line, then a pick).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['algebraic-fractions'],
      components: [{ name: 'FunctionPlot', when: 'after the meaning pick: f on [−6, 10].' }],
    },
    la1B3b: {
      hybridOnly: true,
      route: [
        'Position of 𝒞 and Δ. Difference (a pick): f(x) − (2x + 1) = 1/(x − 2). Confusions: the sign of f (position_sign_of_f); always positive (den_sign_ignored).',
        'Solve (a ⇔ line): 1/(x − 2) > 0 ⇔ x − 2 > 0 ⇔ x > 2.',
        'Conclude (a pick): above Δ for x > 2, below for x < 2, no common point. Confusions: swapped (position_reversed); a common point at x = 2 (meet_at_pole).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'sign-of-product'],
      prerequisites: ['inequalities'],
      components: [{ name: 'FunctionPlot', when: 'with the conclusion: expr:1/(x-2) with colorBySign and a vline at 2.' }],
    },
    la1B3c: {
      hybridOnly: true,
      route: [
        'MP for M on 𝒞, P on Δ, same abscissa. Distance (a pick): MP = |f(x) − (2x + 1)| = 1/|x − 2|. Confusions: no absolute value (distance_sign_dropped); |x − 2| (distance_inverted).',
        'Solve (a ⇔ line): 1/|x − 2| < 0,01 ⇔ |x − 2| > 100 (both sides positive, inverting flips the sign).',
        'Conclude (a pick): x < −98 or x > 102. Confusions: −98 < x < 102 (abs_inequality_reversed); one side only (abs_one_side).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'asymptote-interpretation'],
      prerequisites: ['inequalities'],
      components: [{ name: 'FunctionPlot', when: 'with the conclusion: expr:1/abs(x-2) on [−10, 14].' }],
    },
    la1B4a: {
      hybridOnly: true,
      route: [
        'I, intersection of the asymptotes x = 2 and Δ. Idea (a pick): I is on both. Line: 2*2+1=5. Conclude (a pick): I(2 ; 5). Confusions: asymptotes taken as the axes (asymptotes_as_axes); I(5 ; 2) (coords_swapped).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation'],
      prerequisites: ['asymptote-interpretation'],
      components: [{ name: 'FunctionPlot', when: 'with the conclusion: expr:2x+1 with a vline at 2 and the point at 2.' }],
    },
    la1B4b: {
      hybridOnly: true,
      route: [
        'N symmetric of M(x ; f(x)) about I. Idea (a pick): I is the midpoint of [MN]. Line: 2*2-x=4-x. Conclude (a pick): N(4 − x ; 10 − f(x)). Confusions: adding the coordinates (midpoint_added); signs reversed (midpoint_sign).',
        'A numeric M helps: x = 3, f(3) = 8 gives N(1 ; 2).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [],
    },
    la1B4c: {
      hybridOnly: true,
      route: [
        'N on 𝒞: show f(4 − x) = 10 − f(x) for x ≠ 2. Idea (a pick): compute f at the abscissa of N with the form of 1. Confusions: f(4 − x) = f(4) − f(x) (function_linear); testing N on Δ (on_asymptote).',
        'Rewrite (lines in x): 2(4-x)+1+1/((4-x)-2)=9-2x-1/(x-2)=10-(2x+1+1/(x-2)). Confusion: +1/(x − 2), the opposite bottom\'s sign (opposite_bottom_sign).',
        'Conclude (a pick): I(2 ; 5) is a centre of symmetry of 𝒞 (a half-turn around I). Confusions: axis x = 2 (axis_vs_centre); one point only (one_point_enough).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'asymptote-interpretation'],
      prerequisites: ['algebraic-fractions'],
      components: [{ name: 'FunctionPlot', when: 'with the conclusion: f on [−6, 10] with a vline at 2; say «a half-turn around I».' }],
    },
  },
  '3s-se-etude-fonctions-ex1': {
    ef1Q1a: {
      hybridOnly: true,
      route: [
        'f(x) = (x² + 2x + 5)/(x + 1). Domain: pick «f(x) exists ⟺ x + 1 ≠ 0» (card rewrite). Confusions: the numerator ≠ 0 (domain_numerator), x + 1 > 0 (domain_sqrt_rule).',
        'Solve (card solve, one ⇔ line): x + 1 = 0 ⇔ x = −1.',
        'Conclude (a pick): D_f = ]−∞, −1[ ∪ ]−1, +∞[. Confusion: D_f = {−1} (domain_inverted). Never first: the value −1.',
      ],
      notationAfter: null,
      skills: ['writing-domain-check', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [{ name: 'FunctionPlot', when: 'f on [−6, 4]: the curve has a gap at x = −1, nothing is drawn there' }],
    },
    ef1Q1b: {
      hybridOnly: true,
      route: [
        'Find a, b, c with f(x) = ax + b + c/(x + 1). Idea (a pick): same denominator, compare numerators. Confusions: one value of x only (one_equation_three_unknowns), a, b, c read off x² + 2x + 5 (coefficients_read_off).',
        'Rewrite (lines, the form is printed so the calculation comes first): x² + 2x + 5 = (x + 1)² + 4, so f(x) = x + 1 + 4/(x + 1).',
        'Conclude (a pick): a = 1, b = 1, c = 4. Confusion: c = −4 (remainder_sign).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [{ name: 'FunctionPlot', when: 'f with the line y = x + 1: «a line plus a small fraction»' }],
    },
    ef1Q2a1: {
      hybridOnly: true,
      route: [
        'Limit of f at −∞: ∞/∞ in the fraction, a forme indéterminée. Rewrite (lim lines) with 1.b: lim f(x) = lim (x + 1 + 4/(x + 1)).',
        'Limit: x + 1 → −∞ and 4/(x + 1) → 0, so −∞. Confusions: 1 (fi_as_one), +∞ (dominant_sign).',
        'Interpret (a pick): the curve goes down on the left, no horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'LimitExplorer', when: 'f as x → −∞, after a wrong value: the values go down without end' },
        { name: 'FunctionPlot', when: 'f on [−10, 8], both ends' },
      ],
    },
    ef1Q2a2: {
      hybridOnly: true,
      route: [
        'Limit of f at +∞: ∞/∞, rewrite with 1.b: lim (x + 1 + 4/(x + 1)).',
        'Limit: x + 1 → +∞, 4/(x + 1) → 0, so +∞. Confusions: 1 (fi_as_one), −∞ (dominant_sign).',
        'Interpret (a pick): the curve goes up on the right, no horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['algebraic-fractions'],
      components: [{ name: 'LimitExplorer', when: 'f as x → +∞, after a wrong value' }],
    },
    ef1Q2a3: {
      hybridOnly: true,
      route: [
        'Limit of f at −1 on the left. Pick (card rewrite): numerator → 4, denominator → 0⁻. Confusions: 0/0 (not_indeterminate), 0⁺ (side_sign).',
        'Limit (one lim line): lim(x→−1⁻) f(x) = −∞. Confusion: +∞ (pole_side).',
        'Interpret (a pick): the curve goes down along x = −1. Confusion: the curve crosses x = −1 (curve_crosses_pole).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [{ name: 'LimitExplorer', when: 'f near −1 from the left: x = −1.1, −1.01, −1.001 give large negative values' }],
    },
    ef1Q2a4: {
      hybridOnly: true,
      route: [
        'Limit of f at −1 on the right. Pick: numerator → 4, denominator → 0⁺. Confusions: 0/0 (not_indeterminate), 0⁻ (side_sign).',
        'Limit: lim(x→−1⁺) f(x) = +∞. Confusion: −∞ (pole_side).',
        'Interpret (a pick): the curve goes up along x = −1.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [{ name: 'LimitExplorer', when: 'f near −1 from the right: large positive values' }],
    },
    ef1Q2b1: {
      hybridOnly: true,
      route: [
        'Asymptotes. Difference (lim lines): lim(x→+∞)(f(x) − (x + 1)) = lim 4/(x + 1).',
        'Limit: 0.',
        'Interpret (a pick): x = −1 is a vertical asymptote (the infinite limits at −1 from 2.a) and D : y = x + 1 an oblique asymptote at +∞. Confusions: y = 0 horizontal (interpretation_misplaced), y = x (oblique_constant_dropped).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [{ name: 'FunctionPlot', when: 'f with y = x + 1 and x = −1: the curve hugs both' }],
    },
    ef1Q2b2: {
      hybridOnly: true,
      route: [
        'The same difference at −∞: lim(x→−∞)(f(x) − (x + 1)) = lim 4/(x + 1) = 0.',
        'Interpret (a pick): D is also an oblique asymptote at −∞. Confusion: the curve meets D (curve_meets_asymptote).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [{ name: 'FunctionPlot', when: 'f with y = x + 1 on the left branch' }],
    },
    ef1Q2c1: {
      hybridOnly: true,
      route: [
        'Position on ]−1, +∞[. Rewrite (lines): f(x) − (x + 1) = 4/(x + 1).',
        'Compare (a line): 4/(x + 1) > 0, since x + 1 > 0 there.',
        'Conclude (a pick): 𝒞 above D. Confusions: below (position_reversed), a crossing point (curve_meets_asymptote).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [{ name: 'FunctionPlot', when: 'f and D: the right branch above D' }],
    },
    ef1Q2c2: {
      hybridOnly: true,
      route: [
        'Position on ]−∞, −1[: f(x) − (x + 1) = 4/(x + 1) < 0, since x + 1 < 0 there.',
        'Conclude (a pick): 𝒞 below D. Confusion: above (position_reversed).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [{ name: 'FunctionPlot', when: 'f and D: the left branch below D' }],
    },
    ef1Q3a: {
      hybridOnly: true,
      route: [
        'Show f′(x) = (x − 1)(x + 3)/(x + 1)². Rule (a pick): the quotient rule, u = x² + 2x + 5, v = x + 1. Confusions: u′/v′ (derivative_apart_card), the product rule.',
        'Inner (a line): v′(x) = 1.',
        'Derive (lines): ((2x + 2)(x + 1) − (x² + 2x + 5))/(x + 1)² = (x² + 2x − 3)/(x + 1)² = the printed form (also 1 − 4/(x + 1)² from 1.b). Confusions: no square (den_not_squared), uv′ − u′v (quotient_sign).',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'derivative-meaning'],
      prerequisites: ['quotient-rule'],
      components: [{ name: 'TangentSlope', when: 'on f at a point of the right branch, to show what f′ measures' }],
    },
    ef1Q3b: {
      hybridOnly: true,
      route: [
        'Sign (a pick): (x + 1)² > 0, so f′ has the sign of (x − 1)(x + 3): + outside −3 and 1, − between (and ≠ −1). Confusions: always positive (sign_from_denominator), inverted (trinomial_sign_inverted).',
        'Top (a line): f(1) = 1 + 1 + 4/2 = 4.',
        'Ends (a pick): the four limits of 2.a. Confusion: f(−1) has a value (value_at_pole).',
        'Table (a pick): up to the max f(−3) = −4, down to −1 (double bar), down to the min f(1) = 4, up. The max is smaller than the min: two branches (local_extrema_compare).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'VariationTableBuilder', when: 'after a wrong table: he places the signs and arrows himself' },
        { name: 'FunctionPlot', when: 'f with the points (−3, −4) and (1, 4)' },
      ],
    },
    ef1Q4: {
      hybridOnly: true,
      route: [
        'Centre I(−1, 0). Idea (a pick): 2a − x = −2 − x is in D_f; compare f(−2 − x) with 2 × 0 − f(x). Confusions: «f is odd» (center_as_origin), f(−1) (value_at_pole).',
        'Rewrite (lines): f(−2 − x) = (−2 − x) + 1 + 4/(−1 − x) = −(x + 1) − 4/(x + 1).',
        'Conclude (a pick): = −f(x), so I is a centre of symmetry. Confusion: an axis x = −1 (center_axis_confused).',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'FoldSymmetry', when: 'point symmetry about I(−1, 0), after a centre/axis confusion' },
        { name: 'FunctionPlot', when: 'f with I marked where the asymptotes meet' },
      ],
    },
    ef1Q5a: {
      hybridOnly: true,
      route: [
        'Tangents parallel to Δ : y = −3x. Pick: parallel ⟺ f′(x) = −3. Confusions: f(x) = −3x (parallel_as_intersection), f′(x) = 1/3 (parallel_as_perpendicular).',
        'Solve (a ⇔ chain): (x − 1)(x + 3) = −3(x + 1)² ⟺ 4x² + 8x = 0 ⟺ x(x + 2) = 0.',
        'Points (a pick): A(0, 5) and B(−2, −5). Confusions: only x = 0 (product_zero_one_root), ordinates 0 (point_ordinate_missing).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'product-zero'],
      prerequisites: ['derivative-meaning'],
      components: [{ name: 'TangentSlope', when: 'on f with Δ : y = −3x, sliding until the tangent is parallel (x = 0 and x = −2)' }],
    },
    ef1Q5b1: {
      hybridOnly: true,
      route: [
        'Tangent at A(0, 5). Slope (a line): f′(0) = −3. Parallel (a pick): same coefficient as Δ. Confusion: T_A = Δ (parallel_as_same_line).',
        'Value (a line): f(0) = 5. Line: y = −3(x − 0) + 5 = −3x + 5. Confusion: −3x − 5 (tangent_sign).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [{ name: 'PointOnCurve', when: 'A on f with its tangent' }],
    },
    ef1Q5b2: {
      hybridOnly: true,
      route: [
        'Tangent at B(−2, −5): f′(−2) = −3, f(−2) = −5, y = −3(x + 2) − 5 = −3x − 11. Confusion: the sign in x − a (tangent_sign).',
        'Symmetry (a pick): the midpoint of [AB] is I and T_B is the image of T_A. Confusion: equal slopes alone (symmetry_by_slope_only).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [{ name: 'FunctionPlot', when: 'f with T_A, T_B and I' }],
    },
    ef1Q6: {
      hybridOnly: true,
      route: [
        'Asymptotes (a pick): x = −1 and D : y = x + 1. Confusion: only D (vertical_asymptote_forgotten).',
        'Symmetry (a pick): about I(−1, 0). Confusions: an axis, the origin.',
        'Curve (a pick): right branch down from +∞ to (1, 4), then up above D; left branch by symmetry. Confusions: crossing the x-axis (curve_cuts_x_axis: x² + 2x + 5 has no root), one stroke (curve_crosses_pole). Then a FunctionPlot of f.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'asymptote-interpretation'],
      prerequisites: ['variation-table'],
      components: [{ name: 'FunctionPlot', when: 'f with D, x = −1, T_A and T_B, points A, B, (1, 4), (−3, −4)' }],
    },
  },
  '3s-se-probabilites-ex1': {
    pr1a1: {
      hybridOnly: true,
      route: [
        'A loaded die: faces 1 to 5 have the same probability q, face 6 has the triple of face 1 (3q). Not a fair die: never 1/6.',
        'Rule (card rule, a pick): the six probabilities add up to 1. Equation (card equation, a pick): q + q + q + q + q + 3q = 1. Confusions: 6q = 1 (law_ignores_weight), 5q + 3 = 1 (law_weight_added_once), q + 3q = 1 (law_one_face_only).',
        'q (card q, a line): 8q = 1 so q = 1/8. p(6) (card big): 3 × q = 3/8 (big_as_q if he gives q). Table (card table, a pick); check: the sum is 1.',
        'Never first: q or the equation.',
      ],
      notationAfter: null,
      skills: ['law-sum-one'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the loaded die as one bar of 8 equal units: faces 1 to 5 one unit each, face 6 three units (source authored, labels probabilities); the picture of «the triple» and of the weights',
        },
      ],
    },
    pr1a2a: {
      hybridOnly: true,
      route: [
        'Events on the loaded die: A = {2, 4, 6} (even), B = {3, 6} (multiple of 3), A ∩ B = {6}.',
        'Each probability is the SUM of the probabilities of its faces read in the law (1/8 each, 3/8 for face 6), never «number of faces over 6» (counts_outcomes_not_weights): the die is loaded. p(A ∩ B) is read on the common faces, not p(A) × p(B) (intersection_as_product).',
        'Never first: the sets or the sums.',
      ],
      notationAfter: null,
      skills: ['event-as-set', 'law-sum-one'],
      prerequisites: ['law-sum-one'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the loaded die as one bar of 8 equal units: faces 1 to 5 one unit each, face 6 three units (source authored, labels probabilities); the picture of «the triple» and of the weights; the intersection view for A ∩ B',
        },
      ],
    },
    pr1a2b: {
      hybridOnly: true,
      route: [
        'Union formula (card formula, a pick): p(A ∪ B) = p(A) + p(B) − p(A ∩ B); face 6 is in A and in B, so p(A) + p(B) counts it twice (union_forgets_intersection, a sum above 1 is the sign).',
        'Union (card union, a line) with the results of 2.a. Complement (card complement): p(Ā) = 1 − p(A). Confusions: 1 − p(B) (complement_as_other), p(A) itself (forgot_one_minus).',
        'Never first: the formula or a value.',
      ],
      notationAfter: null,
      skills: ['event-as-set', 'complement-event'],
      prerequisites: ['event-as-set'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the loaded die as one bar of 8 equal units: faces 1 to 5 one unit each, face 6 three units (source authored, labels probabilities); the picture of «the triple» and of the weights; the union, then the complement view',
        },
        {
          name: 'ComplementView',
          when: 'p(Ā) as the rest of the bar after p(A)',
        },
      ],
    },
    pr1a3: {
      hybridOnly: true,
      route: [
        'C: neither even nor multiple of 3. Contrary (card contrary, a pick): C is the contrary of A ∪ B. Confusions: C = Ā (neither_one_event_only), C = contrary of A ∩ B (neither_as_not_both).',
        'Union (card union): the value of 2.b again. p(C) = 1 − p(A ∪ B) (card neither). Confusion: 1 − p(A) − p(B) (neither_subtracts_each). Check: C = {1, 5}.',
        'Never first: that C is the contrary of the union.',
      ],
      notationAfter: null,
      skills: ['complement-event'],
      prerequisites: ['event-as-set'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the loaded die as one bar of 8 equal units: faces 1 to 5 one unit each, face 6 three units (source authored, labels probabilities); the picture of «the triple» and of the weights; the complement of A ∪ B',
        },
        { name: 'ComplementView', when: 'C as what is left outside A ∪ B' },
      ],
    },
    pr1a4: {
      hybridOnly: true,
      route: [
        'Compare p(even) with the loaded die (p(A) of 2.a, card loaded) and with a fair die (card fair: 3/6, all faces equal; fair_keeps_weights if he keeps the weights).',
        'Compare (card compare, a pick checked by the engine): same denominator, then the numerators (compares_fractions_badly). Conclude (card conclude): yes, the loaded die favours even numbers, with the reason.',
        'Never first: which one is bigger.',
      ],
      notationAfter: null,
      skills: ['probability-by-counting'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the loaded die as one bar of 8 equal units: faces 1 to 5 one unit each, face 6 three units (source authored, labels probabilities); the picture of «the triple» and of the weights; and a fair die as 6 equal slices, to compare the two bars',
        },
      ],
    },
    pr1b1: {
      hybridOnly: true,
      route: [
        '40 students: 22 football (F), 15 swimming (N), 8 both. One student chosen at random, all equally likely: p = card / card(E), card(E) = 40 (pick p_rule).',
        'p(F) = 22/40, p(N) = 15/40, p(F ∩ N) = 8/40 (three lines). Confusion: dividing by 22 + 15 = 37 or by another group (divides_by_group). The 8 are inside the 22 and inside the 15.',
        'Never first: a value.',
      ],
      notationAfter: null,
      skills: ['equiprobability', 'event-as-set'],
      prerequisites: ['probability-by-counting'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the 40 students as one bar of 4 slices: football only 14, both 8, swimming only 7, none 11 (source authored, labels counts); its intersection, union and complement views',
        },
      ],
    },
    pr1b2: {
      hybridOnly: true,
      route: [
        'Same union formula as in Partie A (card formula, a pick), with p(F), p(N), p(F ∩ N) of B.1 (card union): 29/40. Confusion: 22/40 + 15/40 above the truth (union_forgets_intersection).',
        '«Aucun des deux sports», named S in the lesson, is the contrary of F ∪ N (card contrary, a pick); p(S) = 1 − p(F ∪ N) (card neither). Check by counting: 40 − 29 = 11 students.',
        'Never first: the formula or that «aucun» is the contrary.',
      ],
      notationAfter: null,
      skills: ['event-as-set', 'complement-event'],
      prerequisites: ['equiprobability'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the 40 students as one bar of 4 slices: football only 14, both 8, swimming only 7, none 11 (source authored, labels counts); its intersection, union and complement views; union then complement',
        },
      ],
    },
    pr1b3: {
      hybridOnly: true,
      route: [
        '«Un seul des deux sports»: football only or swimming only, never the 8 who do both (pick p_one; only_one_as_union, only_one_keeps_both).',
        'Football only (card only_a): 22 − 8 = 14 (only_keeps_both if he keeps 22). Swimming only (card only_b): 15 − 8 = 7. Probability (card result): (14 + 7)/40. Check: p(F ∪ N) − p(F ∩ N).',
        'Never first: the two counts.',
      ],
      notationAfter: null,
      skills: ['event-as-set'],
      prerequisites: ['equiprobability'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the 40 students as one bar of 4 slices: football only 14, both 8, swimming only 7, none 11 (source authored, labels counts); its intersection, union and complement views; the two «only» slices on each side of «both»',
        },
      ],
    },
    pr1b4a: {
      hybridOnly: true,
      route: [
        'Two students chosen at once among 40: a draw is a pair, no order: C(40, 2) = 780 draws, all equally likely (pick p_draw: combinations, not arrangements: ordered_instead_of_groups; not 40², repeats_allowed).',
        'D: both play football: C(22, 2) = 231 (card fav). p(D) = 231/780 = 77/260 (card ratio). Confusion: (22/40)², the first student does not come back.',
        'Never first: C(40, 2) or C(22, 2).',
      ],
      notationAfter: null,
      skills: ['combinations-count', 'probability-by-counting'],
      prerequisites: ['combinations-count'],
      components: [
        {
          name: 'UrnTemplate',
          when: 'a small urn of its own (students as balls, two drawn at once) to show why a pair is counted once',
        },
      ],
    },
    pr1b4b: {
      hybridOnly: true,
      route: [
        'H: at least one of the two swims. Through the contrary (pick p_contrary): none of the two swims, both among the 40 − 15 = 25. Confusions: exactly one (exactly_instead_of_at_least), both swim (all_instead_of_at_least).',
        'All draws (card total): 780, as in 4.a. card(H) = 780 − C(25, 2) = 780 − 300 = 480 (card fav; forgot_to_subtract if he stops at 300). p(H) = 480/780 = 8/13, or 1 − 300/780.',
        'Never first: the contrary or C(25, 2).',
      ],
      notationAfter: null,
      skills: ['complement-event', 'combinations-count'],
      prerequisites: ['combinations-count'],
      components: [
        {
          name: 'ComplementView',
          when: 'p(H) and p(none) as one bar: the identity p(H) = 1 − p(none)',
        },
      ],
    },
  },
  '3s-se-continuite-ex1': {
    ct1A1: {
      hybridOnly: true,
      route: [
        'f(x) = x² + mx − 1 if x < 1, √(x + 3) if x ≥ 1. Right of 1 the only expression is √(x + 3) (pick k_sqrt; ct1_wrong_piece if he takes the polynomial).',
        'Line: x ≥ 1 so x + 3 ≥ 4 (relation node, x + 3 ≥ 4 on [1, +∞[). x + 3 is affine, hence continuous, and positive there, so √(x + 3) is continuous on [1, +∞[: f is continuous on the right at 1 (pick k_cont).',
        'Slips: «f(1) exists, so continuous» (ct1_value_enough); claiming continuity at 1 on both sides (ct1_one_side: the left side holds m). No limits: this chapter comes before «Limites».',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'an own square-root curve, e.g. fn expr:sqrt(x+5) on [−5, 8], to show an unbroken curve starting at a point',
        },
      ],
    },
    ct1A2: {
      hybridOnly: true,
      route: [
        'Continuous at 1 ⇔ continuous on the right (done in ct1A1) and on the left (pick k_equal: P(1) = f(1), with P(x) = x² + mx − 1).',
        'Line: f(1) = √(1 + 3) = √4 = 2 (top node). Slip ct1_sqrt_forgotten: 1 + 3. Also √(1 + 3) split as 1 + √3 (ct1_sqrt_split, asked about in the help).',
        'Pick: P(1) = 1 + m − 1 = m (ct1_m_value if he drops the −1). Pick: m = 2, the only value.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion', 'order-of-operations'],
      prerequisites: ['order-of-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'two own pieces meeting at one value, e.g. fn expr:2x on [5, 8] and fn expr:x+5 on [2, 5], drawn one after the other',
        },
      ],
    },
    ct1A3: {
      hybridOnly: true,
      route: [
        'm = 2. Three places, all picks: ]−∞, 1[ (f is a polynomial, continuous), ]1, +∞[ (√ of x + 3 > 0, continuous), and the point 1 (continuous by ct1A2).',
        'Slips: skipping the point where the expression changes (ct1_one_side), using the other side’s expression (ct1_wrong_piece), «a value at every point is enough» (ct1_value_enough).',
      ],
      notationAfter: null,
      skills: ['writing-conclusion'],
      prerequisites: ['writing-conclusion'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'own examples of the two continuous types: fn expr:x^3-x and fn expr:sqrt(x+5)',
        },
      ],
    },
    ct1B1a: {
      hybridOnly: true,
      route: [
        'g(x) = (x² − 4)/|x − 2| if x ≠ 2, g(2) = 4. For x > 2, x − 2 > 0 so |x − 2| = x − 2 (pick k_same; ct1_abs_sign if he changes the sign).',
        'Lines from (x² − 4)/(x − 2): (x − 2)(x + 2)/(x − 2) = x + 2 (the fraction first; the printed x + 2 alone is a copy). Pick: true only for x > 2.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'sign-of-product'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'an own absolute value, fn expr:abs(x-5) on [0, 10], to show its two formulas on each side of 5',
        },
      ],
    },
    ct1B1b: {
      hybridOnly: true,
      route: [
        'For x < 2, x − 2 < 0 so |x − 2| = −(x − 2) = 2 − x (pick k_opp; ct1_abs_sign if he keeps x − 2 or changes the sign of each term).',
        'Lines from (x² − 4)/(2 − x): (x − 2)(x + 2)/(2 − x) = −(x + 2) = −x − 2. Pick: true only for x < 2.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'sign-of-product'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the same own fn expr:abs(x-5) on [0, 10], left of 5 this time',
        },
      ],
    },
    ct1B2: {
      hybridOnly: true,
      route: [
        'Line: the right expression at 2, 2 + 2 = 4 (top node, labelled g(2); slip ct1_wrong_piece: −2 − 2). It equals the given g(2) = 4, so g(x) = x + 2 on [2, +∞[ including 2 (pick k_same).',
        'Affine, hence continuous on the right at 2 (pick k_cont). Not continuous at 2 yet: only the right side is shown (ct1_one_side).',
      ],
      notationAfter: null,
      skills: ['writing-conclusion'],
      prerequisites: ['writing-conclusion'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'an own ray from a filled point, fn expr:x+5 on [5, 10]',
        },
      ],
    },
    ct1B3a: {
      hybridOnly: true,
      route: [
        'On ]1, 2[: g(x) − g(2) = −x − 2 − 4 = −(x + 6), negative, so |g(x) − g(2)| = x + 6 (pick k_x6; ct1_abs_sign for −x − 6, ct1_wrong_piece for the right expression).',
        'Line: x > 1 so x + 6 > 7 (relation node on ]1, 2[). Pick: for every x of the interval, not only near 1 (ct1_gap_small: the gap does not shrink near 2).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'sign-of-product'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'an own jump, fn expr:(x^2-25)/abs(x-5) on [0, 10] with range [−15, 15], to show the gap staying big just left of 5',
        },
      ],
    },
    ct1B3b: {
      hybridOnly: true,
      route: [
        'All picks. Continuous on the left at 2 means |g(x) − g(2)| becomes as small as we want for x near 2, x < 2 (k_small). Here it stays above 7: not continuous on the left (k_not).',
        'Continuous at 2 needs both sides; the left fails, so g is not continuous at 2 (k_no), even though it is continuous on the right (ct1B2). Slips: ct1_value_enough, ct1_gap_small, ct1_one_side.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion', 'inequalities'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the own jump fn expr:(x^2-25)/abs(x-5) on [0, 10], range [−15, 15]',
        },
      ],
    },
    ct1B4: {
      hybridOnly: true,
      route: [
        'All picks. y = x + 2 from (2 ; 4), filled point (x ≥ 2); y = −x − 2 up to (2 ; −4), empty point (x < 2); the curve jumps at 2, the pencil lifts.',
        'Slips: joining the two half-lines with a vertical segment or at the same end (ct1_jump_joined); the end point from the other expression (ct1_wrong_piece).',
      ],
      notationAfter: null,
      skills: ['writing-interpretation'],
      prerequisites: ['writing-interpretation'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the curve of g itself, fn expr:(x^2-4)/abs(x-2) on [−2, 6], or the own jump fn expr:(x^2-25)/abs(x-5) for an example',
        },
      ],
    },
  },
  '3s-se-fonction-derivee-ex1': {
    fd1A1a: {
      hybridOnly: true,
      route: [
        'f₁(x) = x⁴ − 2x³ + 5x − 1 on ℝ: a polynomial, derivable on ℝ (pick k_poly). Derive term by term, (xⁿ)′ = n xⁿ⁻¹, a constant gives 0.',
        'Lines: (x⁴)′ = 4x³ (inner node), then the rule line 4x³ − 2 × 3x² + 5 = 4x³ − 6x² + 5 (the result alone is «skipped»: he shows the rule line first).',
        'Slips: the exponent kept (power_keeps_exponent, 4x⁴), x kept in (5x)′ (linear_term_kept_x), the −1 kept (constant_derivative_kept); card: derivatives multiplied (sum_rule_as_product).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'rarely needed; for «Un autre exemple», an own polynomial such as fn expr:x^3-4x on [−3, 3] with its derivative fn expr:3x^2-4',
        },
      ],
    },
    fd1A1b: {
      hybridOnly: true,
      route: [
        'f₂(x) = (3x − 1)⁴: (uⁿ)′ = n u′ uⁿ⁻¹ with u = 3x − 1 (pick k_chain). Line u′ = 3, then 4 × 3(3x − 1)³ = 12(3x − 1)³.',
        'Slips: u′ forgotten (chain_factor_forgotten, 4(3x − 1)³), the exponent kept (power_keeps_exponent), (u′)ⁿ (power_of_derivative). Never develop the parenthesis.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'not needed; explain with an own parenthesis such as (2x + 7)³ written as lines',
        },
      ],
    },
    fd1A1c: {
      hybridOnly: true,
      route: [
        'f₃(x) = (2x + 1)/(x − 3) on ]3, +∞[: a quotient of polynomials, the denominator does not vanish on I (pick k_quot). Line v′ = 1, then (2(x − 3) − (2x + 1) × 1)/(x − 3)² = −7/(x − 3)².',
        'Slips: u′/v′ (quotient_apart), a plus in the numerator (quotient_sign, 7/(x − 3)²), the denominator not squared (den_not_squared).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'quotient-rule'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the curve of f₃, fn expr:(2x+1)/(x-3) on [3.3, 12], range [0, 26], with an asymptote marker at 3',
        },
      ],
    },
    fd1A1d: {
      hybridOnly: true,
      route: [
        'f₄(x) = √(x² − 2x + 5): u = (x − 1)² + 4 ≥ 4 > 0, so √u is derivable on ℝ (pick k_sqrt; sqrt_sign_not_checked if he skips u > 0). Line u′ = 2x − 2, then (2x − 2)/(2√(x² − 2x + 5)) = (x − 1)/√(x² − 2x + 5).',
        'Slips: the 2 forgotten (sqrt_two_forgotten), u′ forgotten (chain_factor_forgotten), √(u′) (sqrt_of_derivative).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the radicand fn expr:x^2-2x+5 on [−2, 4], range [0, 13], to show it never goes below 4',
        },
      ],
    },
    fd1A1e: {
      hybridOnly: true,
      route: [
        'f₅(x) = x√x on ]0, +∞[: product rule, √x derivable for x > 0 only (pick k_prod; sqrt_derivable_at_zero). Line (√x)′ = 1/(2√x), then √x + x/(2√x) = (3/2)√x, since x/√x = √x.',
        'Slips: u′v′ (product_rule_as_product), one term dropped (product_term_dropped), 1/√x or 2√x for (√x)′.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x) on [0, 4] to show the vertical tangent at 0 (why the interval is open at 0)',
        },
      ],
    },
    fd1A1f: {
      hybridOnly: true,
      route: [
        'f₆(x) = 1/(x² + 1)²: (1/uⁿ)′ = −n u′/uⁿ⁺¹ with u = x² + 1 > 0 (pick k_inv). Line u′ = 2x, then −2 × 2x/(x² + 1)³ = −4x/(x² + 1)³.',
        'Slips: the minus dropped (inverse_sign_dropped), u′ forgotten (chain_factor_forgotten), the wrong exponent (inverse_power_wrong).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'not needed; if asked, the bell fn expr:1/(x^2+1)^2 on [−3, 3] going up then down, matching the sign of −4x',
        },
      ],
    },
    fd1A2a: {
      hybridOnly: true,
      route: [
        'All picks. (x − 3)² > 0 and −7 < 0 so f₃′ < 0 on ]3, +∞[ (k_neg). Ends: +∞ at 3⁺, 2 at +∞ (k_ends). f₃ strictly decreasing on ]3, +∞[ (k_dec), then the curve.',
        'Slips: «a square in the denominator makes it positive» (square_means_positive), a sign change at 3 (sign_change_outside), increasing for f′ < 0 (derivative_sign_reversed).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'derivative-meaning'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:(2x+1)/(x-3) on [3.3, 12], range [0, 26], with a horizontal asymptote marker at y = 2: it only goes down',
        },
      ],
    },
    fd1A2b: {
      hybridOnly: true,
      route: [
        'The denominator √(x² − 2x + 5) is positive, so f₄′ has the sign of x − 1 (pick k_sign). Line f₄(1) = √(1 − 2 + 5) = √4 = 2 (top node, in f₄, not in f₄′). f₄ decreases then increases: a minimum 2 at 1 (pick k_min).',
        'Slips: «a root makes f′ positive» (root_means_positive), the sign of x − 1 reversed (affine_sign_reversed), max/min swapped, no minimum seen (extremum_not_seen).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'derivative-meaning'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:sqrt(x^2-2x+5) on [−3, 5], range [0, 5], markers [{type: point, at: 1, showValue: true}]',
        },
      ],
    },
    fd1B2: {
      hybridOnly: true,
      route: [
        'f(x) = x³ − 3x² + 1, f′(x) = 3x² − 6x (given). Pick k_factor: factorise to read the sign. Line 3x² − 6x = 3x(x − 2). Pick k_sign: + 0 − 0 + (roots 0 and 2).',
        'Slips: deciding from 3x² alone (square_term_decides), testing a few values (sign_from_samples), the root 0 forgotten (factor_root_forgotten), signs reversed (trinome_sign_reversed); in the line 3x(x − 6) or 3(x − 2).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'derivative-meaning'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the parabola of f′, fn expr:3x^2-6x on [−1, 3], range [−4, 9]: below the axis between the roots',
        },
      ],
    },
    fd1B3a1: {
      hybridOnly: true,
      route: [
        'At −∞: x³ → −∞ and −3x² → −∞, the same side, no forme indéterminée (pick k_no_fi). Line lim f = −∞. Pick k_far: no horizontal asymptote.',
        'Slips: x³ → +∞ at −∞ (odd_power_sign), the sign of the result (inf_sign), a forme indéterminée seen (not_indeterminate).',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−3, 1], range [−30, 3]: the curve goes down to the left',
        },
      ],
    },
    fd1B3a2: {
      hybridOnly: true,
      route: [
        'At +∞: (+∞) + (−∞) is a forme indéterminée. Line: factorise by x³, x³(1 − 3/x + 1/x³); read term by term in a small table (3/x → 0, 1/x³ → 0, the bracket → 1). Line +∞. Pick k_far.',
        'Slips: the FI taken as 0 (fi_as_value), −3x² taken as the winner (dominant_term_wrong).',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [1, 5], range [−4, 50]: it dips, then climbs for good',
        },
      ],
    },
    fd1B3b: {
      hybridOnly: true,
      route: [
        'Signs from fd1B2 (pick k_sign). Line f(2) = 8 − 12 + 1 = −3 (top node; f(0) = 1 is read on the table card). Limits from fd1B3a (pick k_ends). Table −∞ ↗ 1 ↘ −3 ↗ +∞ (pick k_table), then the curve.',
        'Slips: arrows reversed (arrow_reversed), the turn missed (turn_not_seen), 3 × 2² computed as 3 × 2 (square_as_double, 8 − 6 + 1), limits swapped (lim_wrong_point).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'derivative-meaning'],
      prerequisites: ['sign-of-product', 'limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−1.5, 3.5], range [−5, 5], markers at 0 and 2 with showValue',
        },
      ],
    },
    fd1B4a1: {
      hybridOnly: true,
      route: [
        'f(−1): replace x in f, not in f′ (pick k_in_f; value_in_derivative, value_read_from_table). Line (−1)³ − 3(−1)² + 1 = −1 − 3 + 1 = −3 (top node). Pick k_sign: negative, the point is under the x-axis.',
        'Slips: (−1)³ taken as 1 (cube_of_negative, 1 − 3 + 1), (−1)² taken as −1 (square_of_negative), −3 read as a root (value_taken_as_root).',
      ],
      notationAfter: null,
      skills: ['powers-rules', 'derivative-meaning'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−1.5, 3.5], range [−5, 5], markers [{type: point, at: -1, showValue: true}]: the point under the axis',
        },
      ],
    },
    fd1B4a2: {
      hybridOnly: true,
      route: [
        'f(1) = 1 − 3 + 1 = −1 (pick k_in_f, top node, pick k_sign: negative). Slip: the 3 in front of x² forgotten (coefficient_dropped, 1 − 1 + 1).',
      ],
      notationAfter: null,
      skills: ['powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−1.5, 3.5], range [−5, 5], markers at 0 and 1 with showValue: the sign changes between them',
        },
      ],
    },
    fd1B4a3: {
      hybridOnly: true,
      route: [
        'f(3) = 27 − 27 + 1 = 1 (pick k_in_f, top node, pick k_sign: positive, above the axis). Slips: 3³ computed as 9 (cube_as_square), the coefficient forgotten (coefficient_dropped).',
      ],
      notationAfter: null,
      skills: ['powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−1.5, 3.5], range [−5, 5], markers at 2 and 3 with showValue',
        },
      ],
    },
    fd1B4b1: {
      hybridOnly: true,
      route: [
        'α on ]−∞, 0]: f continuous (polynomial) and strictly increasing there, and f changes sign (pick k_tvi). Lines f(−1) < 0 then f(0) > 0 (signs node, values from 4.a and the table), then −1 < α < 0 (frame node). Pick k_conc: α is the only solution on ]−∞, 0].',
        'Slips: «the sign changes, so unique» (uniqueness_missing), working on all of ℝ (monotone_on_whole_line), «we cannot conclude» (sign_change_ignored).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'writing-conclusion'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−1.5, 3.5], range [−5, 5], markers at −1 and 0: the curve crosses the axis once between them',
        },
      ],
    },
    fd1B4b2: {
      hybridOnly: true,
      route: [
        'β on [0, 2]: f strictly decreasing there (pick k_tvi). Lines f(0) > 0 then f(1) < 0, then 0 < α < 1: the board only knows the letter α, so the student writes α for β (say so if he asks; on paper he writes β). Pick k_conc.',
        'Same slips as fd1B4b1; also the order of the bounds (the smaller on the left).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'writing-conclusion'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−1.5, 3.5], range [−5, 5], markers at 0 and 1',
        },
      ],
    },
    fd1B4b3: {
      hybridOnly: true,
      route: [
        'γ on [2, +∞[: f strictly increasing there (pick k_tvi). Lines f(2) < 0 then f(3) > 0, then 2 < α < 3 (α stands for γ on the board). Pick k_conc: one solution on each of the three intervals of the table, so exactly three solutions.',
        'Slips: «only two solutions» (uniqueness_missing), sign_change_ignored.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'writing-conclusion'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−1.5, 3.5], range [−5, 5]: the three crossings of the axis',
        },
      ],
    },
    fd1B5a1: {
      hybridOnly: true,
      route: [
        'Start from f(x) + 3, never from the printed result (pick k_from_f; start_from_target, identity_from_one_value). Line x³ − 3x² + 1 + 3 = x³ − 3x² + 4 = (x² − 4x + 4)(x + 1) = (x − 2)²(x + 1) (the printed form alone is «skipped»). Pick k_roots: f(x) = −3 ⟺ x = −1 or x = 2.',
        'Slip: a sign inside a factor, (x − 2)²(x − 1) (factor_sign_swapped): develop to check.',
      ],
      notationAfter: null,
      skills: ['writing-parentheses', 'sign-of-product'],
      prerequisites: ['writing-parentheses'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−1.5, 3.5], range [−5, 5] with the line y = −3 drawn as fn expr:-3: it touches at 2 and crosses at −1',
        },
      ],
    },
    fd1B5a2: {
      hybridOnly: true,
      route: [
        'Start from f(x) − 1 (pick k_from_f). Line x³ − 3x² + 1 − 1 = x³ − 3x² = x²(x − 3). Pick k_roots: f(x) = 1 ⟺ x = 0 or x = 3.',
        'Slips: x²(x + 3) (factor_sign_swapped), one root forgotten (factor_root_forgotten).',
      ],
      notationAfter: null,
      skills: ['writing-parentheses', 'sign-of-product'],
      prerequisites: ['writing-parentheses'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:x^3-3x^2+1 on [−1.5, 3.5], range [−5, 5] with fn expr:1: it touches at 0 and crosses at 3',
        },
      ],
    },
  },
  '3s-se-fonctions-trigo-ex1': {
    /*
     * 3ème Sc. exp., fonctions trigonométriques
     * (docs/exercises/3S-SE-FONCTIONS-TRIGO-EX1.md). Partie A: f(x) = cos 2x
     * + √3 sin 2x = 2cos(2x − π/3), period π, axis x = π/6, f′(x) = −4
     * sin(2x − π/3), table on [0, π], f(x) = 1 and f(x) ≥ 1, tangent at 0
     * y = 2√3 x + 1, the rate limit 2√3, the sketch. Partie B: g(x) = tan x
     * − x on [0, π/2[, g′ = tan² x, lim at π/2⁻ = +∞, tan x ≥ x, tangent
     * y = x at O and the position of tan's curve. Hybrid lesson only; the
     * engine computes and judges every value.
     */
    tr1a1: {
      hybridOnly: true,
      route: [
        'Pick k_formula (cos(a − b) = cos a cos b + sin a sin b), then the line 2cos(2x − π/3) = 2(cos 2x · 1/2 + sin 2x · √3/2) = cos 2x + √3 sin 2x, then pick k_all (for every real x).',
        'Slips: cutting cos(a − b) into cos a − cos b (cos_diff_split), the minus sign of cos(a + b) (cos_diff_sign), swapping cos and sin of π/3 (trig_value_swap), checking one point only.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['distributivity', 'fractions-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:cos(2x)+sqrt(3)*sin(2x) on [−3.2, 3.2]: the same curve as 2cos(2x − π/3), one on the other',
        },
      ],
    },
    tr1a2a: {
      hybridOnly: true,
      route: [
        'Pick k_period (cos repeats every 2π), line 2cos(2(x + π) − π/3) = 2cos(2x − π/3 + 2π) = 2cos(2x − π/3), pick k_pi (period π).',
        'Slips: shifting by π only once, 2cos(2x + π − π/3) (period_shift_once); thinking cos has period π (period_of_cos_pi); two points as a proof.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['distributivity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:2cos(2x-pi/3) on [−3.2, 6.3]: the same arc every π',
        },
      ],
    },
    tr1a2b: {
      hybridOnly: true,
      route: [
        'Pick k_sym (the symmetric point of x about π/6 is π/3 − x), line 2cos(2(π/3 − x) − π/3) = 2cos(π/3 − 2x) = 2cos(2x − π/3) (cos is even), pick k_axis.',
        'Slips: x + π/6, a translation (axis_point_wrong); believing an axis needs f even (axis_needs_even); cos taken as odd (cos_odd).',
      ],
      notationAfter: null,
      skills: ['function-parity'],
      prerequisites: ['domain-symmetric'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:2cos(2x-pi/3) on [−1.5, 2.6], a point marker at 0.5236 (the sommet on the axis x = π/6)',
        },
      ],
    },
    tr1a3a: {
      hybridOnly: true,
      route: [
        "Pick k_chain ((cos u)′ = −u′ sin u), line u′(x) = 2, line f′(x) = 2 × (−2 sin(2x − π/3)) = −4 sin(2x − π/3).",
        "Slips: forgetting u′, −2 sin(2x − π/3) (chain_factor_missing); losing the minus sign (cos_derivative_sign); keeping −π/3 in u′ (inner_derivative_keeps_constant); the product rule.",
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['quotient-rule'],
      components: [
        {
          name: 'TangentSlope',
          when: 'fn expr:2cos(2x-pi/3) near 0.5236: the slope is 0 at the sommet',
        },
      ],
    },
    tr1a3b: {
      hybridOnly: true,
      route: [
        "For x ∈ [0, π], u = 2x − π/3 ∈ [−π/3, 5π/3]; f′ has the sign opposite to sin u: + on [0, π/6[, − on ]π/6, 2π/3[, + on ]2π/3, π] (pick k_sign). Line f(π/6) = 2cos 0 = 2 (top node). Pick k_ends (f(0) = 1, f(2π/3) = −2, f(π) = 1), pick k_table.",
        'Slips: the sign of sin instead of −sin (sign_same_as_sin), u read on [0, π] (sign_interval_u_wrong), the 2 in front forgotten, cos 0 = 1 (top_value_wrong), arrows reversed.',
      ],
      notationAfter: null,
      skills: ['variation-table'],
      prerequisites: ['sign-of-product', 'derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: "fn expr:-4*sin(2x-pi/3) on [0, 3.15] with colorBySign: where f′ is positive, then f itself",
        },
      ],
    },
    tr1a4a: {
      hybridOnly: true,
      route: [
        'Pick k_cos, line 2cos(2x − π/3) = 1 ⇔ cos(2x − π/3) = 1/2, pick k_sol: x = π/3 + kπ or x = kπ; in [0, π]: 0, π/3, π.',
        'Slips: dividing badly, cos = 2 (equation_half_lost); one family only (cos_eq_one_family); keeping 2kπ after dividing by 2 (period_not_divided); missing the ends.',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:2cos(2x-pi/3) on [0, 3.15], point markers at 0, 1.0472 and 3.1416 (where f = 1)',
        },
      ],
    },
    tr1a4b: {
      hybridOnly: true,
      route: [
        'Pick k_u (u ∈ [−π/3, 5π/3]), line 2cos(2x − π/3) ≥ 1 ⇔ cos(2x − π/3) ≥ 1/2, pick k_sol: S = [0, π/3] ∪ {π}.',
        'Slips: the wrong arc (ineq_circle_wrong_arc), forgetting the isolated solution π (ineq_end_point_lost), u read on [0, π] (ineq_u_interval).',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['variation-table'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:2cos(2x-pi/3)-1 on [0, 3.15] with colorBySign: f ≥ 1 where the curve is solid',
        },
      ],
    },
    tr1a5a: {
      hybridOnly: true,
      route: [
        "Line f′(0) = −4 sin(−π/3) = 2√3 (sin is odd), line f(0) = cos 0 + √3 sin 0 = 1, line 2√3(x − 0) + 1 = 2√3 x + 1.",
        'Slips: slope and value swapped (tangent_slope_wrong), the sign of sin(−π/3) (slope_sign_wrong).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['writing-parentheses'],
      components: [
        {
          name: 'TangentSlope',
          when: 'fn expr:cos(2x)+sqrt(3)*sin(2x) at 0: the tangent y = 2√3 x + 1',
        },
      ],
    },
    tr1a5b: {
      hybridOnly: true,
      route: [
        "Pick k_rate (the fraction is (f(x) − f(0))/(x − 0)), line lim(x→0) (f(x) − f(0))/(x − 0) = 2√3, pick k_fp (the limit is f′(0), the slope of T).",
        'Slips: plugging x = 0, 0/0 (rate_not_seen); giving f(0) = 1 (rate_limit_value_f0); +∞ because the denominator tends to 0.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['forme-indeterminee'],
      components: [
        {
          name: 'SecantToTangent',
          when: 'fn expr:cos(2x)+sqrt(3)*sin(2x) at 0: the secant slopes approach 2√3',
        },
      ],
    },
    tr1a6: {
      hybridOnly: true,
      route: [
        'Pick k_pts (points (0;1), (π/6;2), (π/3;1), (5π/12;0), (2π/3;−2), (11π/12;0), (π;1)), pick k_axis (axis x = π/6, horizontal tangents at the sommets), pick k_pi (translations ±π i), then the curve frame.',
        'Slips: translating by 2π (translation_wrong_vector), the y-axis as axis (sketch_axis_wrong), a plain cosine (sketch_points_wrong).',
      ],
      notationAfter: null,
      skills: ['variation-table'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:2cos(2x-pi/3) on [−3.15, 6.29], range [−2.5, 2.5], the sommet marked',
        },
      ],
    },
    tr1b1: {
      hybridOnly: true,
      route: [
        "Pick k_sum (derivative of a difference), line (tan x)′ = 1 + tan² x, line g′(x) = 1 + tan² x − 1 = tan² x.",
        "Slips: forgetting the −1 of (−x)′ (minus_x_derivative_lost), (tan)′ = tan² (tan_derivative_square), (tan)′ = cos.",
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:tan(x)^2 on [0, 1.4]: a square, never negative',
        },
      ],
    },
    tr1b2a1: {
      hybridOnly: true,
      route: [
        'Pick k_terms (tan x → +∞, x → π/2: no forme indéterminée), line lim(x→π/2⁻)(tan x − x) = +∞, pick k_vert (vertical asymptote x = π/2).',
        'Slips: a finite value for tan (tan_limit_value), +∞ − π/2 called a forme indéterminée (tan_limit_fi), a horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['forme-indeterminee'],
      components: [
        {
          name: 'LimitExplorer',
          when: 'fn expr:tan(x)-x approaching 1.5708 from the left',
        },
      ],
    },
    tr1b2a2: {
      hybridOnly: true,
      route: [
        "Pick k_pos (g′ = tan² x ≥ 0, zero only at 0), line g(0) = tan 0 − 0 = 0 (top node), pick k_ends (g(0) = 0, limit +∞), pick k_up (one arrow up).",
        'Slips: a square taken as negative (square_sign_doubt), tan 0 = 1 (g_zero_value), a value written at π/2 (g_end_finite).',
      ],
      notationAfter: null,
      skills: ['variation-table'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:tan(x)-x on [0, 1.45]: it starts at 0 and only climbs',
        },
      ],
    },
    tr1b2b: {
      hybridOnly: true,
      route: [
        'Pick k_diff (tan x ≥ x ⇔ g(x) ≥ 0), line tan x = tan x − x + x ≥ 0 + x = x, pick k_all (equality only at 0).',
        'Slips: checking one value (relation_from_one_point), a strict inequality at 0 (min_not_used).',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['variation-table'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:tan(x)-x on [0, 1.4]: the difference stays above 0',
        },
      ],
    },
    tr1b3a: {
      hybridOnly: true,
      route: [
        "With h = tan: line h′(0) = 1 + tan² 0 = 1, line h(0) = tan 0 = 0, line 1(x − 0) + 0 = x.",
        'Slip: the slope taken as tan 0 = 0, giving y = 0 (tan_tangent_slope).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['writing-parentheses'],
      components: [
        {
          name: 'TangentSlope',
          when: 'fn expr:tan(x) at 0: the tangent y = x',
        },
      ],
    },
    tr1b3b: {
      hybridOnly: true,
      route: [
        'Pick k_odd (tan x − x = −g(−x) for x < 0), line tan x − x = −(tan(−x) − (−x)) ≤ 0, pick k_cross (above on ]0, π/2[, below on ]−π/2, 0[, crossing at O), then the curve frame.',
        'Slips: «above everywhere» (position_one_side), redoing the study on the left (odd_not_used).',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: ['function-parity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'fn expr:tan(x)-x on [−1.3, 1.3] with colorBySign, O marked',
        },
      ],
    },
  },
};
