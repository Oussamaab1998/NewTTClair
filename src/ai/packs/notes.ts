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
  'bac2026p-ex4': {
    b26p4_1a: {
      hybridOnly: true,
      route: [
        'Limit of f(x) = √(1 + e^x) at -infinity. Form (card rewrite, a pick): e^x -> 0, so 1 + e^x -> 1; no forme indéterminée. Confusions: «a forme indéterminée» (not_indeterminate); e^x -> +infinity at -infinity.',
        'Limit (card limit, a lim line): lim(x→-∞)sqrt(1+e^x)=1. Confusion: 0, the 1 under the root forgotten (b26p4_root_of_zero).',
        'Meaning (card interpret, a pick): the line y = 1 is a horizontal asymptote at -infinity. Confusions: x = 1 (vertical), y = 0.',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = √(9 + e^x) on [−6, 2] with an asymptote marker at 3, or k(x) = e^x on [−6, 2]; never f itself near −∞',
        },
      ],
    },
    b26p4_1b1: {
      hybridOnly: true,
      route: [
        'Limit of f at +infinity. Form (card rewrite, a pick): 1 + e^x -> +infinity, both terms positive; no forme indéterminée. Confusion: «the root slows it down to a number» (b26p4_root_slows).',
        'Limit (card limit, a lim line): lim(x→+∞)sqrt(1+e^x)=+∞.',
        'Meaning (card interpret, a pick): the values grow without bound; the shape on the right is read with f(x)/x at the next question. Confusion: a horizontal asymptote for an infinite limit.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'limit-at-infinity'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = √x on [0, 16] with an hline it crosses, or k(x) = √(3 + e^x)',
        },
      ],
    },
    b26p4_1b2: {
      hybridOnly: true,
      route: [
        'f(x)/x at +infinity is «∞/∞», a forme indéterminée. Transform first (card rewrite, a lim line): for x > 0, √(1 + e^x) = e^(x/2)√(e^(-x) + 1), so f(x)/x = (e^(x/2)/x)√(e^(-x)+1). Confusion: √(e^x) = e^x (b26p4_root_exp_half).',
        'Then read (card limit): e^(x/2)/x = ½·e^X/X with X = x/2 -> +infinity, and the root -> 1: +∞. Confusions: 0 («x wins», b26p4_ratio_zero), 1 (∞/∞ taken as 1).',
        'Meaning (card interpret, a pick): with lim f = +∞, a branche parabolique of direction (O, j). Confusions: direction (O, i); an oblique asymptote.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'models: k(x) = √(e^x) on [−1, 5] (the root halves the exponent), k(x) = e^x/x on [0.5, 6] (e^x beats x), k(x) = x² on [0, 4] (vertical-direction branch)',
        },
      ],
    },
    b26p4_2a1: {
      hybridOnly: true,
      route: [
        'f′(x), the first step of the table (the paper does not print it). Rule (card rule, a pick): (√u)′ = u′/(2√u) with u(x) = 1 + e^x > 0.',
        'Small calculation (card inner, a line): u′(x) = e^x. Confusion: 1 + e^x, the constant kept (constant_derivative_kept).',
        'Full calculation (card derive, a «given» line): the substitution first, (0+e^x)/(2√(1+e^x)), then f′(x) = e^x/(2√(1+e^x)). Confusions: e^x/√(1+e^x) (b26p4_sqrt_two_forgotten), 1/(2√(1+e^x)) (b26p4_chain_forgotten).',
      ],
      notationAfter: null,
      skills: ['chain-rule-exp', 'derivative-meaning'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model k(x) = √x at x0 = 4 or 1, or k(x) = √(x² + 3) at x0 = 1 or 2',
        },
      ],
    },
    b26p4_2a2: {
      hybridOnly: true,
      route: [
        'Table of f, all picks. Sign (card sign): e^x > 0 and 2√(1 + e^x) > 0, so f′(x) > 0 on ℝ. Confusion: f′(0) = 0 (b26p4_exp_can_vanish).',
        'Ends (card ends): 1 at −∞ (question 1.a), +∞ at +∞ (question 1.b). Confusions: swapped ends (lim_wrong_point); 0 at −∞.',
        'Table (card table): one rising arrow from 1 to +∞, no value in the middle, no minimum.',
      ],
      notationAfter: null,
      skills: ['variation-table'],
      prerequisites: ['chain-rule-exp'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = e^x on [−5, 2] (always above the axis), or k(x) = √(9 + e^x) on [−6, 4] (one rising arrow between its limits)',
        },
      ],
    },
    b26p4_2b: {
      hybridOnly: true,
      route: [
        'Drawing Γ, all picks. Asymptote (card asym): y = 1 at −∞ only; Γ is above it since 1 + e^x > 1. Confusions: on both sides; x = 0.',
        'Branch (card branch): a branche parabolique of direction (O, j) at +∞. Confusions: an oblique asymptote; direction (O, i).',
        'Curve (card curve): always rising, through (0 ; √2) since e^0 = 1. Confusions: crossing y = 1; f(0) = 1 (exp_zero_is_zero). Then the plot of Γ.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'variation-table'],
      prerequisites: ['exp-limits'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'f itself (expr:sqrt(1+e^x)) on [−6, 3] with the asymptote y = 1 and the point at 0, only after the last card; in help, the model k(x) = √(9 + e^x) with its asymptote at 3, and k(x) = x² for the branch',
        },
      ],
    },
  },
  'bac2025p-ex4': {
    b25p4I1: {
      hybridOnly: true,
      route: [
        'Limit of f(x) = ln x/(1 − ln x) at e⁻. Form (card rewrite, a pick): ln x → 1 and 1 − ln x → 0⁺ before e (ln x < 1 there), so 1/0⁺; no forme indéterminée. Confusions: «a forme indéterminée» (not_indeterminate); 0⁻ in the denominator, so −∞ (inf_sign).',
        'Limit (card limit, a lim line): lim(x→e⁻) f(x) = +∞.',
        'Meaning (card interpret, a pick): the line x = e is a vertical asymptote of ζ. Confusions: a horizontal line; «at +∞».',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model g(x) = 3/(2 − x) with a vline at x = 2 (the pole), or ln x with an hline at y = 1 to show ln x < 1 before e; never f itself near e',
        },
      ],
    },
    b25p4I2a: {
      hybridOnly: true,
      route: [
        'Continuity of f at 0 to the right. Idea (card idea, a pick): continuous means lim at 0⁺ = f(0) = −1 (given), not «f(0) exists» (b25p4_value_is_enough).',
        'Rewrite (card rewrite, a line): ∞/∞, so divide numerator and denominator by ln x (x in ]0, 1[): f(x) = 1/(1/ln x − 1). Confusion: 1/(1 − 1/ln x) (b25p4_split_order).',
        'Conclude (card conclude, a pick): 1/ln x → 0, so the limit is −1 = f(0). Confusions: −∞ (inf_sign); «∞/∞ = 1» (fi_as_value).',
        'Never first: the rewritten form.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = 1/ln x near 0⁺ with an hline at y = 0 (it goes to 0 slowly), or ln x near 0; never f itself near 0',
        },
      ],
    },
    b25p4I2b: {
      hybridOnly: true,
      route: [
        'Rate at 0⁺. Rewrite (card rewrite, a lim line): f(x) + 1 = 1/(1 − ln x), so (f(x) + 1)/x = 1/(x − x ln x); expanding removes the 0 × ∞ in x(1 − ln x).',
        'Limit (card limit): x ln x → 0 (course limit), so x − x ln x → 0⁺ and the limit is +∞.',
        'Meaning (card interpret, a pick): f is not dérivable à droite en 0; ζ has a demi-tangente verticale at (0 ; −1). Confusions: a vertical asymptote (f has a value at 0); a horizontal tangent.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'derivative-meaning'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x ln x near 0⁺ with an hline at y = 0, or g(x) = √x for a vertical half-tangent; never f itself near 0',
        },
      ],
    },
    b25p4I3a: {
      hybridOnly: true,
      route: [
        'f′ by the quotient rule (card rule, a pick): (u′v − uv′)/v², u = ln x, v = 1 − ln x. Confusions: a plus in the rule (quotient_sign); u′/v′.',
        'u′ (card inner, a line): 1/x; v′ = −1/x.',
        'f′ (card derive, a line): numerator (1/x)(1 − ln x) + (ln x)/x = 1/x, ln x cancels; f′(x) = 1/(x(1 − ln x)²). Confusion: the denominator not squared (den_not_squared).',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'derivative-meaning'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model g = ln x (slope 1/x) or g = ln x/(3 + ln x); never f itself',
        },
      ],
    },
    b25p4I3b: {
      hybridOnly: true,
      route: [
        'Sign of f′ (card sign, a pick): f′ > 0 on ]0, e[ (x > 0, a square). Confusions: a sign change, so an extremum (extremum_without_sign_change); negative (sign_arrow_mismatch).',
        'Ends (card ends, a pick): f(0) = −1 (closed, continuous, question 2.a) and +∞ at e⁻ (question 1). Confusions: −∞ at 0; the ends swapped (inf_sign).',
        'Table (card table, a pick): strictly increasing from −1 to +∞, no extremum.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model derivative 1/(x(x + 1)²) with colorBySign, or a model g(x) = 1/(2 − x) + 2 with a point at 0 and a vline at 2 for the closed and open ends',
        },
      ],
    },
    b25p4I5b: {
      hybridOnly: true,
      route: [
        'Drawing ζ, all picks. Asymptote and start (card asym): x = e vertical asymptote, demi-tangente verticale at (0 ; −1). Confusions: a horizontal asymptote; the curve from the origin.',
        'Axis point (card axis): f(x) = 0 ⇔ ln x = 0 ⇔ x = 1, the point (1 ; 0). Confusions: x = e; the origin.',
        'Curve (card curve): increasing everywhere, from (0 ; −1) up along x = e. Confusions: decreasing; flattening. Then the plot of ζ.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'variation-table'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'f itself (expr:ln(x)/(1-ln(x))) with the point at 1 and a vline at e, only after the last card; in help, a model g(x) = √x/(2 − x), or g(x) = ln x − 2 for «f(x) = 0 ⇔ numerator = 0»',
        },
      ],
    },
  },
  'bac2022p-ex4': {
    b22p4A1a: {
      hybridOnly: true,
      route: [
        'Limit of f(x) = 1/ln x at +∞. Terms (card rewrite, a pick): ln x → +∞ while the numerator stays 1, so 1 over a huge number; no forme indéterminée. Confusions: the ∞ of ln x copied (b22p4_ln_inf_kept); «1/∞ is indeterminate» (not_indeterminate).',
        'Limit (card limit, a lim line): lim(x→+∞) 1/ln x = 0.',
        'Meaning (card interpret, a pick): the line y = 0 (the x-axis) is a horizontal asymptote of (C) at +∞. Confusion: a vertical asymptote.',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['ln-limits'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'ln x (named g) passing a horizontal line y = 3, or a model g(x) = 2 + 3/x with an hline at y = 2; never f itself, never y = 0',
        },
      ],
    },
    b22p4A1b: {
      hybridOnly: true,
      route: [
        'Limit of f at 1 to the right. Terms (card rewrite, a pick): ln 1 = 0 and ln x > 0 for x > 1, so 1/0⁺. Confusions: 0⁻ in the denominator, so −∞ (inf_sign); «0/0».',
        'Limit (card limit, a lim line): lim(x→1⁺) 1/ln x = +∞.',
        'Meaning (card interpret, a pick): the line x = 1 is a vertical asymptote of (C). Confusion: x = 0 (the official correction says x = 0; it is wrong, b22p4_asymptote_x0).',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'asymptote-interpretation'],
      prerequisites: ['ln-limits'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'ln x near 1 with a point at 1 and an hline at y = 0, or a model g(x) = 3/(x − 2) with a vline at x = 2; never f itself near 1',
        },
      ],
    },
    b22p4A2a: {
      hybridOnly: true,
      route: [
        'f′ by the rule of an inverse (card rule, a pick): f = 1/v with v = ln x, (1/v)′ = −v′/v². Confusions: the minus forgotten (b22p4_inverse_sign); 1/v′ (b22p4_inverse_of_derivative).',
        'v′ (card inner, a line): 1/x.',
        'f′ (card derive, a line): −(1/x)/(ln x)² = −1/(x ln²x). Confusions: v′ forgotten, −1/ln²x (b22p4_inner_forgotten); the denominator not squared (den_not_squared).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'algebraic-fractions'],
      prerequisites: ['ln-derivative'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model h(x) = 1/(x + 1) (negative slope), or ln x at 3 and 5 (slope 1/x); never f itself',
        },
      ],
    },
    b22p4A2b: {
      hybridOnly: true,
      route: [
        'Sign of f′ (card sign, a pick): x > 0 and ln²x > 0 on ]1, +∞[, the minus in front makes f′ < 0. Confusions: f′ > 0 (sign_arrow_mismatch); a sign change, so an extremum (extremum_without_sign_change).',
        'Ends (card ends, a pick): +∞ at 1⁺ and 0 at +∞ (question 1). Confusion: f(1) = 0 written as a value (f is not defined at 1).',
        'Table (card table, a pick): strictly decreasing on ]1, +∞[, double bar at 1. Confusion: the table from 0 (the official correction does this; it is wrong, b22p4_table_from_zero).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model derivative −2/(x + 1)² with colorBySign, or a decreasing model 1 + 2/(x − 2) between its asymptotes x = 2 and y = 1',
        },
      ],
    },
    b22p4A2c: {
      hybridOnly: true,
      route: [
        'Drawing (C), all picks. Asymptotes (card symmetry): x = 1 and y = 0. Confusions: x = 0; one asymptote only.',
        'Position (card asymptote): f > 0, so (C) stays above the x-axis and never cuts it; f(e) = 1/ln e = 1 gives the point (e ; 1). Confusion: a cut at (e ; 0).',
        'Curve (card top): comes down from +∞ along x = 1, through (e ; 1), towards the x-axis. Then the plot of (C).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'variation-table'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'f itself (expr:1/ln(x)) with the point at e, only after the last card; in help, a model 1 + 2/(x − 2) with a point at 4',
        },
      ],
    },
    b22p4A3: {
      hybridOnly: true,
      route: [
        'f(x) = x has one solution α on ]1, +∞[, and α < e. Set g(x) = f(x) − x = 1/ln x − x. Sense of g (card sign, a pick): strictly decreasing, a sum of two decreasing functions (f by 2.b, and −x). Confusion: g increasing (b22p4_sum_monotone).',
        'Ends of g (card ends, a pick): +∞ at 1⁺, −∞ at +∞ (0 − ∞ is not indeterminate).',
        'Proof chain (card table): g continuous, strictly decreasing, a bijection of ]1, +∞[ onto ℝ, so 0 has one antecedent α. Confusion: the TVI alone for uniqueness (proof.tvi_for_unique). Then g(e) = 1 − e < 0 = g(α) and g decreasing give α < e. Confusion: the order reversed, α > e (b22p4_alpha_side).',
        'Never shown as a fact: the value of α.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'writing-conclusion'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = 3/x − x or k(x) = 2/(x − 2) − x with colorBySign and an hline at y = 0; never g or f itself',
        },
      ],
    },
  },
  'bac2023p-ex4': {
    b23p4A1a: {
      hybridOnly: true,
      route: [
        'Continuity of f(x) = √x(1 − ln x), f(0) = 0, at 0 to the right. Idea (card idea, a pick): continuous means lim at 0⁺ = f(0). Confusion: «f(0) is defined is enough» (b23p4_value_is_enough).',
        'Rewrite (card rewrite, a line): ln x = 2 ln √x, so f(x) = √x − 2√x ln √x. Confusions: 2√x ln x, the 2 kept (b23p4_ln_sqrt_double); √x ln √x, the 2 lost (b23p4_ln_sqrt_half).',
        'Conclude (card conclude, a pick): X ln X → 0 with X = √x → 0⁺, so the limit is 0 = f(0). Confusions: +∞ because ln x → −∞; «0 × anything = 0» (fi_as_value).',
        'Never first: the rewritten form.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x ln x near 0⁺ with an hline at y = 0 (the course limit X ln X → 0); never f itself near 0',
        },
      ],
    },
    b23p4A1b: {
      hybridOnly: true,
      route: [
        'Rate at 0⁺. Rewrite (card rewrite, a lim line): f(x)/x = (1 − ln x)/√x (√x/x = 1/√x).',
        'Limit (card limit): 1 − ln x → +∞ and √x → 0⁺, so +∞.',
        'Meaning (card interpret, a pick): f is not dérivable à droite en 0; ξ has a demi-tangente verticale at O. Confusions: a vertical asymptote x = 0 (f has a value at 0); a horizontal tangent.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'algebraic-fractions', 'derivative-meaning'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model g(x) = √(x − 1) + 2 with a point at 1: a vertical half-tangent at its start; never f itself near 0',
        },
      ],
    },
    b23p4A2a: {
      hybridOnly: true,
      route: [
        'Limit at +∞. Form (card rewrite, a pick): √x → +∞ and 1 − ln x → −∞, (+∞) × (−∞), no forme indéterminée. Confusions: «∞ × ∞ is indeterminate»; both to +∞.',
        'Limit (card limit, a lim line): lim(x→+∞) f(x) = −∞.',
        'Meaning (card interpret, a pick): an infinite limit, no horizontal asymptote; the next question studies f(x)/x for the branch. Confusions: «y = −∞»; «x = +∞».',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model g(x) = 3 − ln x on a wide window: it goes down slowly without a floor; never f itself',
        },
      ],
    },
    b23p4A2b: {
      hybridOnly: true,
      route: [
        'Branch at +∞. Idea (card idea, a pick): f → −∞, so f(x)/x tells the direction of the curve. Confusions: «f(x)/x is f′» ; «it gives a vertical asymptote».',
        'Rewrite (card rewrite, a line): f(x)/x = 1/√x − 2 ln √x/√x (ln x = 2 ln √x again). Confusion: the 2 lost (b23p4_ln_sqrt_half).',
        'Conclude (card conclude, a pick): ln X/X → 0 with X = √x, so the limit is 0: branche parabolique de direction (O, i). Confusions: a horizontal asymptote y = 0 (b23p4_ratio_as_asymptote); direction (O, j) (b23p4_branch_axis_swapped).',
        'Never first: the rewritten form.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'asymptote-interpretation'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'ln x next to ln x/x (models named g and h) on a wide window: g grows forever, h goes to 0; never f itself',
        },
      ],
    },
    b23p4A3a: {
      hybridOnly: true,
      route: [
        'f′ by the product rule (card rule, a pick): (uv)′ = u′v + uv′, u = √x, v = 1 − ln x. Confusions: u′v′ (b23p4_product_rule); u′v − uv′.',
        'v′ (card inner, a line): −1/x. Confusion: +1/x (b23p4_v_sign).',
        'f′ (card derive, a line): (1/(2√x))(1 − ln x) − √x/x = (1 − ln x − 2)/(2√x), so f′(x) = −(1 + ln x)/(2√x). Confusions: (3 − ln x)/(2√x) from the wrong sign of v′ (b23p4_v_sign); u′ × v′ (b23p4_product_as_product).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'algebraic-fractions'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a product model g(x) = x(2 − ln x) at a point, its slope from the product rule; never f itself',
        },
      ],
    },
    b23p4A3b: {
      hybridOnly: true,
      route: [
        'Sign of f′ (card sign, a pick): 2√x > 0, so the sign of −(1 + ln x): positive before 1/e, negative after. Confusions: always negative «because of the minus» (sign_arrow_mismatch); the change at x = 1.',
        'Top (card top, a pick): f(1/e) = (1/√e)(1 + 1) = 2/√e (ln(1/e) = −1). Confusions: 0 «where f′ = 0»; ln(1/e) = 1 (b23p4_ln_inverse_sign).',
        'Ends (card ends, a pick): f(0) = 0 and −∞ at +∞ (question 2.a). Confusions: +∞; 0.',
        'Table (card table, a pick): increasing from 0 to 2/√e, then decreasing to −∞. Confusion: a minimum (extremum_without_sign_change).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model 2 + ln x with colorBySign (it changes sign at 1/e²), or a model x(1 − ln x) for the top of a table; never f itself',
        },
      ],
    },
    b23p4A4a: {
      hybridOnly: true,
      route: [
        'Tangent T at I(e, 0). Values (card idea, a pick): f(e) = 0 and f′(e) = −(1 + 1)/(2√e) = −1/√e (ln e = 1). Confusions: ln e = 0, slope −1/(2√e) (b23p4_ln_e_zero); f(e) = √e.',
        'Rewrite (card rewrite, a line): y = f′(e)(x − e) + f(e) = −(x − e)/√e. Confusion: a plus sign (tangent_sign).',
        'Conclude (card conclude, a pick): this is the equation in the question. Confusions: f(e) and f′(e) swapped in the formula (b23p4_tangent_formula); a rising tangent.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'exp-rules'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model g(x) = √x at x0 = 4 (point and slope put in the formula); never f itself',
        },
      ],
    },
    b23p4A4b: {
      hybridOnly: true,
      route: [
        'Position of ξ and T on [e, +∞[, all picks. Difference (card rewrite): φ(x) = f(x) + (x − e)/√e, φ′(x) = f′(x) + 1/√e. Confusions: f minus T written with a minus (common_denominator_sign); the sign of f alone.',
        'Compare (card compare): the table of f′ (from question 3.a) shows f′(x) ≥ −1/√e, its minimum at e, so φ′ ≥ 0 and 0 only at e. Confusions: f′ < 0 so φ′ < 0 (b23p4_increasing_means_positive); f′ → 0 at +∞.',
        'Conclude (card conclude): φ increases from φ(e) = 0, so φ ≥ 0: ξ is above T on [e, +∞[. Confusion: only one side checked (b23p4_sign_one_side).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'inequalities'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model (x − 2)² − 3, or x³/8 − 1, with a point where it is 0: a function that increases from 0 stays ≥ 0; never f itself',
        },
      ],
    },
    b23p4A5b: {
      hybridOnly: true,
      route: [
        'Drawing ξ, all picks. Lines (card lines): T through I(e, 0), and the demi-tangente verticale at O. Confusions: an asymptote x = 0; a horizontal tangent at O.',
        'Points (card points): O, the top (1/e ; 2/√e) and I(e ; 0) on the x-axis. Confusions: the top at x = 1; I at x = 1.',
        'Curve (card curve): up from O to the top, then down, crossing at e under T on the left and above after, with the branche parabolique (O, i). Then the plot of ξ with T.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'asymptote-interpretation'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'f itself (expr:sqrt(x)*(1-ln(x))) at x0 = e, only after the last card; in help, a model 4 − (x − 2)² with its top',
        },
      ],
    },
  },
  'bac2026c-ex4': {
    b26c4_1a1: {
      hybridOnly: true,
      route: [
        'Verify f(x) = ln(1 + 1/x) − 1/x on ]0, +infinity[, with f(x) = ln(x + 1) − ln x − 1/x. Rule (card idea, a pick): ln a − ln b = ln(a/b). Confusions: ln(a − b), which gives f = −1/x (b26c4_ln_of_difference).',
        'Rewrite (card rewrite, a line): ln(x+1)-ln(x)-1/x=ln((x+1)/x)-1/x=ln(1+1/x)-1/x; the last −1/x is untouched. Confusion: (x + 1)/x read as 1 + x (b26c4_fraction_split).',
        'Conclude (card conclude, a pick): true for every x > 0 (x + 1 > 0 and x > 0). Confusion: «for every real x».',
      ],
      notationAfter: null,
      skills: ['exp-rules', 'writing-domain-check'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the ln curve (expr:ln(x), named h) with points at 2, 3 and 6, heights ln 6 − ln 2 = ln 3; never f itself',
        },
      ],
    },
    b26c4_1a2: {
      hybridOnly: true,
      route: [
        'Limit of f at +infinity. Form (card rewrite, a lim line): the first form is (+infinity) − (+infinity), a forme indéterminée; use the verified form ln(1 + 1/x) − 1/x.',
        'Limit (card limit, a line): 1/x -> 0, so ln(1 + 1/x) -> ln 1 = 0; the limit is 0. Confusion: 1, ln 1 taken as 1 (b26c4_ln_one_is_one).',
        'Meaning (card interpret, a pick): the line y = 0 is a horizontal asymptote at +infinity. Confusions: x = 0 (vertical); «a zero limit means no asymptote».',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'writing-interpretation'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = ln(1 + 7/x) + 4 with an asymptote marker at y = 4; never y = 0, never f itself',
        },
      ],
    },
    b26c4_1b: {
      hybridOnly: true,
      route: [
        'Show lim f = −infinity at 0+ (given). Form (card rewrite, a lim line): ln(x + 1) -> 0, −ln x -> +infinity and −1/x -> −infinity, a forme indéterminée; write −ln x − 1/x = −(1 + x ln x)/x, so f(x) = ln(x + 1) − (1 + x ln x)/x.',
        'Limit (card limit, a line): x ln x -> 0 (cours), so 1 + x ln x -> 1 and (1 + x ln x)/x -> +infinity; the limit is −infinity. Confusions: x ln x -> −infinity (b26c4_xlnx_minf); the sign of the infinity lost (inf_sign).',
        'Meaning (card interpret, a pick): the line x = 0 is a vertical asymptote. Confusions: y = 0; «Cf cuts the y-axis».',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'writing-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the curve of h(x) = x ln x on [0.01, 1.5] for x ln x -> 0; for the asymptote, a model 1/(x − 2)² near 2; never f itself',
        },
      ],
    },
    b26c4_2a: {
      hybridOnly: true,
      route: [
        'Show f′(x) = 1/(x²(x + 1)) (given). Rules (card rule, a pick): f is a sum; (ln u)′ = u′/u, (ln x)′ = 1/x, (1/x)′ = −1/x².',
        'Inner (card inner, a line): (ln(x + 1))′ = 1/(x + 1). Confusion: 1/x, the inside forgotten (b26c4_ln_inside_forgotten).',
        'Derive (card derive, a line): 1/(x+1)-1/x+1/x^2, then one denominator x²(x + 1) with every product expanded: (x^2-x^2-x+x+1)/(x^2(x+1))=1/(x^2(x+1)). Confusion: −1/x² for (−1/x)′ (b26c4_inverse_derivative_sign).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'chain-rule-exp'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model h(x) = ln(x + 3) at x0 = 0 (slope 1/3); never f itself',
        },
      ],
    },
    b26c4_2b: {
      hybridOnly: true,
      route: [
        'Variation table of f, all picks. Sign (card sign): x² > 0 and x + 1 > 0 on ]0, +infinity[, so f′ > 0. Confusion: a sign change at −1, outside the domain.',
        'Ends (card ends): −infinity at 0+ (1.b) and 0 at +infinity (1.a). Confusion: the ends swapped.',
        'Table (card table): f strictly increasing from −infinity to 0, so f(x) < 0 for every x > 0; 0 is a limit, not a maximum. Confusion: 0 taken as a maximum.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'variation-table'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a positive model derivative 5/(x(x + 4)) with colorBySign, or an increasing model 2 − 1/x under its asymptote y = 2',
        },
      ],
    },
    b26c4_3a: {
      hybridOnly: true,
      route: [
        'Position of Cf and Cg, g(x) = −1/x. Difference (card rewrite, a line): f(x) − g(x) = f(x) + 1/x = ln(x + 1) − ln x = ln(1 + 1/x). Confusion: −g written −1/x, giving ln(1 + 1/x) − 2/x (b26c4_minus_g_sign).',
        'Compare (card compare, a line): 1 + 1/x > 1, so ln(1 + 1/x) > 0.',
        'Conclude (card conclude, a pick): Cf is above Cg on ]0, +infinity[, no crossing. Confusions: a positive difference read as «below»; a crossing point.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the ln curve with a point at 1 (ln > 0 after 1), or a model difference ln(1 + 4/x) above the axis',
        },
      ],
    },
    b26c4_3b: {
      hybridOnly: true,
      route: [
        'Drawing Cf with Cg, all picks. Asymptotes (card asym): x = 0 and y = 0 (at +infinity). Confusions: only one; an oblique asymptote.',
        'Position (card pos): Cf below the x-axis (f < 0) and above Cg (3.a). Confusions: Cf on the axis; Cf below Cg.',
        'Curve (card curve): increasing from −infinity to 0, through (1 ; ln 2 − 1 ≈ −0.31). Confusions: Cf cutting the x-axis; decreasing. Then the plot of f.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'variation-table'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'f itself with the asymptote marker y = 0 and the point at 1, only after the last card; while he picks, a model h(x) = 2 − 1/(x − 1) with asymptote y = 2',
        },
      ],
    },
  },
  'bac2025c-ex2': {
    b25c2I1a: {
      hybridOnly: true,
      route: [
        'Limit of f(x) = x e^x/(1 + x) at −1 on the right. Form (card rewrite, a pick): the numerator x e^x -> −1/e < 0, the denominator 1 + x -> 0⁺ because x > −1. Confusions: 0⁻ for the denominator (pole_side_wrong); replacing x by −1 (value_at_pole).',
        'Limit (card limit, a lim line): negative over a small positive gives lim(x→-1⁺)f(x)=-∞.',
        'Meaning (card interpret, a pick): the line x = −1 is a vertical asymptote. Confusions: a horizontal asymptote (asymptote_axes_swapped); the curve cutting the line.',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'limit-at-a-point', 'asymptotes'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = (x − 5)/(x − 2) on [2.05, 5], diving near 2⁺; never f itself near −1',
        },
      ],
    },
    b25c2I1b1: {
      hybridOnly: true,
      route: [
        'Limit of f at +infinity: «∞/∞», a forme indéterminée. Transform first (card rewrite, a lim line): divide top and bottom by x, f(x) = e^x/(1/x + 1).',
        'Then read (card limit): e^x -> +infinity and 1/x + 1 -> 1, so +∞. Confusions: 1 («∞/∞ = 1», fi_ratio_one), the forme indéterminée written as the value (fi_as_value).',
        'Meaning (card interpret, a pick): no horizontal asymptote, the shape on the right is read with f(x)/x next. Confusions: a horizontal asymptote for an infinite limit (infinite_limit_asymptote); an oblique asymptote with no proof (oblique_without_proof).',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model u(x) = e^x on [0, 4], outgrowing every line; never f itself',
        },
      ],
    },
    b25c2I1b2: {
      hybridOnly: true,
      route: [
        'f(x)/x at +infinity simplifies to e^x/(1 + x), still «∞/∞». Transform (card rewrite, a lim line): divide by x, (e^x/x)/(1/x + 1).',
        'Then read (card limit): e^x/x -> +infinity (croissances comparées) and 1/x + 1 -> 1, so +∞. Confusions: e^x/x -> 0 (exp_over_x_zero); 1 (fi_ratio_one).',
        'Meaning (card interpret, a pick): with lim f = +∞, a branche parabolique of direction (O, j). Confusions: direction (O, i) (parabolic_axis_swapped); an oblique asymptote.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'models: u(x) = e^x/x on [0.5, 6] (e^x beats x), h(x) = e^x/4 on [0, 5] (a vertical-direction branch)',
        },
      ],
    },
    b25c2I2a: {
      hybridOnly: true,
      route: [
        'f′(x), printed by the paper. Rule (card rule, a pick): the quotient rule, u = x e^x (itself a product) and v = 1 + x. Confusions: u′/v′ (quotient_rule_apart); f seen as a product (quotient_as_product).',
        'Small calculation (card inner, a line): u′(x) = (x + 1)e^x. Confusion: e^x alone (product_rule_apart).',
        'Full calculation (card derive, a «given» line): ((x+1)e^x(1+x) − x e^x·1)/(1+x)², e^x in factor, then the printed form. The printed forms alone are a copy, not credited. Confusions: + in the numerator (quotient_sign); the denominator not squared (den_not_squared).',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'derivative-meaning', 'exp-rules'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'k(x) = e^x on [−3, 2] with a point at 0 (slope = value): the exponential is its own derivative',
        },
      ],
    },
    b25c2I2b: {
      hybridOnly: true,
      route: [
        'Sign (card sign, a pick): e^x > 0 and (1 + x)² > 0, so f′ has the sign of x² + x + 1, whose discriminant is −3 < 0 with a > 0: f′ > 0. Confusions: the trinôme has roots (trinome_no_roots); the sign of x read (sign_of_x_read).',
        'Ends (card ends, a pick): −∞ at −1⁺ (question 1.a) and +∞ at +infinity (1.b). Confusions: the ends swapped (lim_wrong_point); a value written at −1 (value_at_pole).',
        'Table (card table, a pick): one rising arrow from −∞ to +∞, a double bar at −1. Confusions: a falling arrow (sign_arrow_reversed); a minimum without a sign change.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'derivative-meaning'],
      prerequisites: ['quotient-rule'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'models: p(x) = x² + 2x + 3 on [−4, 2] with colorBySign (always above the axis), k(x) = x − 1/(x − 2) on [2.1, 7] (rising from −∞ to +∞)',
        },
      ],
    },
    b25c2I3a: {
      hybridOnly: true,
      route: [
        'Slope (card slope, a line): f′(0) = (0 + 0 + 1)e^0/(1 + 0)² = 1. Confusion: e^0 = 0 (exp_zero_is_zero).',
        'Value (card value, a line): f(0) = 0·e^0/(1 + 0) = 0.',
        'Line (card line): y = 1(x − 0) + 0 = x. Confusion: y = x + 1, slope and value swapped (tangent_value_slope_swapped).',
        'Meaning (card conclude, a pick): T passes through the origin. Confusions: horizontal (tangent_value_as_slope); vertical (tangent_axis_swapped).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['quotient-rule'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = (x + 1)e^x on [−3, 1] with a point at 0 (its own tangent y = 2x + 1); never f itself',
        },
      ],
    },
    b25c2I3b: {
      hybridOnly: true,
      route: [
        'Study (card rewrite, a pick): g(x) = e^x − 1 − x, g′(x) = e^x − 1, negative then positive, so g has its minimum g(0) = 0. Confusions: a maximum (sign_arrow_reversed); one value for every x (one_value_for_all).',
        'Compare (card compare, a line): e^x = (e^x − 1 − x) + 1 + x ≥ 0 + 1 + x = 1 + x.',
        'Conclude (card conclude, a pick): true for every real x, with equality at 0. Confusions: only for x ≥ 0 (claim_domain_shrunk); a strict sign (ineq_strict).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'variation-table', 'exp-rules'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x² − 2x + 1 on [−1, 3] (minimum 0 at 1), or g(x) = e^x − 1 − x on [−2, 2], the function the question defines, never with the inequality drawn',
        },
      ],
    },
    b25c2I3c: {
      hybridOnly: true,
      route: [
        'Rewrite (card rewrite, a pick): f(x) − x = x(e^x − 1 − x)/(1 + x); the bracket is ≥ 0 (3.b) and 1 + x > 0 on ]−1, +∞[, so the sign is the sign of x. Confusions: the factor x forgotten (factor_sign_forgotten); the denominator read negative (den_sign_read).',
        'Solve (card solve, a chain of ⇔): f(x)−x>0 ⇔ x>0. Known engine limit: the factored middle link x(e^x−1−x)/(1+x)>0 is not accepted on the board yet; f(x)−x>0⇔x>0 is.',
        'Conclude (card conclude, a pick): ζ below T on ]−1, 0[, above on ]0, +∞[, they meet at O. Confusion: above and below swapped (position_reversed).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'sign-of-product'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model u(x) = x²/(x + 1) − x on [−0.8, 4] with colorBySign (the difference for an own k and y = x)',
        },
      ],
    },
  },
  'bac2024c-ex3': {
    /*
     * Bac Maths, contrôle 2024, Ex3 (docs/exercises/BAC2024C-EX3.md). Urn of
     * 10 balls: white 1, 1, 1, 2, 2 and black 1, 1, 2, 2, 2. A = the first
     * ball is black and numbered 1, B = the second is. The ball goes back
     * only after A. Part 2: (n + 3) whites (three numbered 1) and (m + 2)
     * blacks (two numbered 1), E = black, F = numbered 1. Help examples use
     * a model urn of 6 balls (2 red put back, 4 white not), never these numbers.
     */
    'b24c3-1a': {
      hybridOnly: true,
      route: [
        'p(A) (card first, a line): A needs the colour AND the number, 2 balls out of 10. Confusion: counting every black ball.',
        'p(B/A) (card after_a, a line): after A the ball goes back, the second draw sees the full urn, so p(B/A) = p(A). Confusion: removing a ball anyway (b24c3_put_back_ignored).',
        'p(B/Ā) (card after_na, a line): after Ā the ball stays out, one ball fewer, and the 2 black 1s are all still there (2 out of 9). Confusion: putting it back (b24c3_put_back_assumed).',
        'Tree (card tree, a pick): each number on its branch, a conditional on the branch leaving its condition. Confusion: a column of the tree summed to 1.',
      ],
      notationAfter: null,
      skills: ['probability-by-counting', 'conditional-probability', 'probability-tree'],
      prerequisites: ['equiprobability', 'fractions-simplify'],
      components: [
        {
          name: 'Urn',
          when: 'the model urn of 6 balls (2 red, 4 white), read-only; 5 balls after a white is drawn',
        },
        {
          name: 'ProbabilityTree',
          when: 'the model tree (1/3, 1/3, 2/5) for placing the numbers; never the exercise tree filled',
        },
      ],
    },
    'b24c3-1b': {
      hybridOnly: true,
      route: [
        'Path A then B (card a_and_f, a line): multiply its two branches, p(A) × p(B/A). Confusions: adding along a path; p(A) × p(B).',
        'Path Ā then B (card na_and_f, a line): p(Ā) = 1 − p(A), times p(B/Ā). Confusion: p(B/A) on this path.',
        'Sum (card f, a line): B comes by one path or the other, the two add. «Montrer que»: the calculation is written, the value is given. Confusion: one path only.',
      ],
      notationAfter: null,
      skills: ['probability-tree', 'total-probability'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'ProbabilityTree',
          when: 'the model tree with both paths to B marked (1/9 + 4/15 = 17/45)',
        },
      ],
    },
    'b24c3-1c': {
      hybridOnly: true,
      route: [
        'Which (card which, a pick): «Sachant que la deuxième…» puts B to the right of the bar, against the order of the tree. Confusions: p(B/A) (b24c3_bayes_reversed); p(A ∩ B) (b24c3_intersection_for_conditional).',
        'Formula (card formula, a pick): p(A/B) = p(A ∩ B)/p(B). Confusions: dividing by p(A); the fraction upside down.',
        'Result (card result, a line): 1.b gives both numbers; divide by a fraction = multiply by its inverse. A result above 1 means the fraction is upside down.',
      ],
      notationAfter: null,
      skills: ['reverse-conditional', 'conditional-probability'],
      prerequisites: ['total-probability', 'fractions-operations'],
      components: [
        {
          name: 'ProbabilityTree',
          when: 'the model tree with both paths to B marked: the top path over both (5/17)',
        },
      ],
    },
    'b24c3-2a': {
      hybridOnly: true,
      route: [
        'Total (card step1, a line in n and m): n + m + 5, the five balls numbered 1 count too. Confusion: n + m.',
        'p(E) (card step2): (m + 2)/(n + m + 5). Confusions: blacks over whites; simplifying a sum.',
        'p(F) (card step3): 5/(n + m + 5), number 1 of both colours. Confusion: the 1s of one colour only.',
      ],
      notationAfter: null,
      skills: ['probability-by-counting', 'event-as-set'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'a 12-ball model (E 4, F 3, both 1) with word labels; never the letters of the exercise',
        },
      ],
    },
    'b24c3-2b': {
      hybridOnly: true,
      route: [
        'p(E ∩ F) (card step1, a line): black AND numbered 1, 2/(n + m + 5). Confusion: «or» instead of «and».',
        'Definition (card step2, a pick): independent means p(E ∩ F) = p(E) × p(F). Confusions: a sum; independent read as incompatible.',
        'Equation (card step3, a chain of ⇔): same denominators, multiply by (n + m + 5)², down to 2n = 3m; each step reversible.',
        'Conclusion (card step4, a pick): «si et seulement si» needs both directions, which the ⇔ chain gives. Confusions: one numeric example as a proof; «donc» only.',
      ],
      notationAfter: null,
      skills: ['conditional-probability', 'algebraic-fractions'],
      prerequisites: ['distributivity', 'writing-conclusion'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the 12-ball model with probabilities: 1/3 × 1/4 = 1/12, the overlap equals the product',
        },
      ],
    },
    'b24c3-2c': {
      hybridOnly: true,
      route: [
        'Parameter (card step1, a pick): 2n = 3m with 2 and 3 coprime gives n = 3k, m = 2k. Confusions: n = 2k (swapped); one couple only.',
        'Total (card step2, a line in k): 3k + 2k + 5 = 5k + 5. Confusion: 5k (the five balls numbered 1 forgotten).',
        'Bound (card step3, a chain of ⇔): «au plus 30» is ≤, 5k + 5 ≤ 30 ⇔ k ≤ 5.',
        'List (card step4, a pick): k from 1 (n ≥ 2 and m ≥ 2) to 5: (3, 2), (6, 4), (9, 6), (12, 8), (15, 10). Confusions: k from 0; a strict bound.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'listing-systematically'],
      prerequisites: ['distributivity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model b = 3a/4 with points at a = 4, 8, 12 (multiples) for the parameter; a model t = 7k + 3 with an hline at 24 for the bound',
        },
      ],
    },
  },
  'bac2025c-ex1': {
    /*
     * Bac Maths, contrôle 2025, Ex1 (docs/exercises/BAC2025C-EX1.md). Urn of
     * 5 balls numbered −1, −1, 0, 0, 1; two drawn at once. M = same number on
     * both, X = the sum of the numbers. Part 2: the draw repeated n times with
     * the balls put back. Help examples use model urns and laws (6, 6, 6, 8…;
     * −3, 0, 2, 5; p = 1/4 with 0,98), never these numbers.
     */
    b25c1Q1: {
      hybridOnly: true,
      route: [
        'Total (card total, a line): C(5,2) = 10 equally likely draws. Confusion: 5 × 2 (n_times_k).',
        'M (card fav, a line): −1 and 0 are each on two balls, C(2,2) + C(2,2) = 2; the 1 is on one ball only, so it gives nothing.',
        'Why (card p_why, a pick): the 1 cannot be drawn twice. Confusion: counting the pair {1 ; 1} (ball_drawn_twice).',
        'Ratio (card ratio, a line): 2/10 = 1/5 = 0,2. The given 0,2 must come out of the calculation, never be copied.',
      ],
      notationAfter: null,
      skills: ['sample-space', 'simultaneous-draw', 'counting-pairs', 'equiprobability', 'probability-by-counting'],
      prerequisites: ['combinations-count', 'fractions-simplify'],
      components: [
        {
          name: 'OutcomeSpace',
          when: 'event all_equal, colorBy event, on a model urn (6, 6, 6, 8, 8, 8, 8, 11), never ours',
        },
        { name: 'Urn', when: 'to show that a number on one ball only gives no pair' },
      ],
    },
    b25c1Q2a: {
      hybridOnly: true,
      route: [
        'Values (card values, a pick): −2, −1, 0, 1; 2 is impossible (one ball carries 1). Confusion: the ball numbers instead of the sums (lists_ball_values_not_sums).',
        'Each probability (card others, four lines): −2 from {−1 ; −1} (1/10), −1 from −1 with each 0 (4/10), 1 from each 0 with the 1 (2/10).',
        'Zero (card p_zero, a pick): three draws, {0 ; 0} and each −1 with the 1 (3/10). Confusions: forgetting the opposite pairs (forgets_opposite_pairs); merging the two −1 balls (merges_identical_balls).',
        'Check (card check, a line): the four probabilities add to 1.',
      ],
      notationAfter: null,
      skills: ['random-variable-values', 'random-variable-law', 'law-sum-one'],
      prerequisites: ['probability-by-counting', 'fractions-operations'],
      components: [
        { name: 'OutcomeSpace', when: 'valueFn sum, colorBy value, on the model urn −3, 2, 4, 4' },
        { name: 'LawChart', when: 'a model law, to see the bars add to 1' },
      ],
    },
    b25c1Q2b: {
      hybridOnly: true,
      route: [
        'E(X) (card mean, a line): Σ xᵢ pᵢ = −2/5. Confusion: dropping the minus signs (mean_drops_signs).',
        'E(X²) (card square, a line): Σ xᵢ² pᵢ = 1; the square of a negative value is positive (square_keeps_sign).',
        'V(X) (card var, a line): E(X²) − (E(X))² = 1 − 4/25 = 21/25. Confusion: E(X)² − E(X²) (variance_reversed).',
        'Sign (card p_sign, a pick): a variance is never negative, even with E(X) < 0.',
      ],
      notationAfter: null,
      skills: ['expectation', 'variance'],
      prerequisites: ['fractions-operations', 'sign-of-product'],
      components: [{ name: 'LawChart', when: 'a model law (values and heights); for the sign of V, a law with negative values only' }],
    },
    b25c1Q2c: {
      hybridOnly: true,
      route: [
        'Compare (card compare, a pick): E(X) = −0,4 lies between −1 and 0. Confusion: rounding it to 0 (law_event_extra_value).',
        'Values (card values, a pick): the event holds −2 and −1 only. Confusions: adding 0 (law_event_extra_value); forgetting −2 (law_event_missing_value); the values above E(X) (confuses_event_and_complement).',
        'Sum (card sum, a line): 1/10 + 2/5 = 1/2. The opposite side, 3/10 + 1/5, also makes 1/2 by chance: the engine judges the terms, not only the number.',
      ],
      notationAfter: null,
      skills: ['random-variable-law', 'expectation'],
      prerequisites: ['inequalities', 'fractions-operations'],
      components: [{ name: 'LawChart', when: 'a model law (−3, 0, 2, 5) with the bound placed among the bars' }],
    },
    b25c1Q3: {
      hybridOnly: true,
      route: [
        'Intersection (card inter, a line): a zero sum with two equal numbers is only {0 ; 0}: 1/10. Confusion: dividing by M already (intersection_for_conditional).',
        'Condition (card given, a line): P(M) = 1/5 from question 1, reused.',
        'Formula (card p_cond, a pick): P(A/B) = P(A ∩ B)/P(B).',
        'Quotient (card quotient, a line): (1/10)/(1/5) = 1/2. Confusions: dividing by P(X = 0) (reverses_condition); the fraction upside down. Counting inside M (2 draws, one of sum 0) gives the same 1/2.',
      ],
      notationAfter: null,
      skills: ['conditional-probability'],
      prerequisites: ['event-as-set', 'fractions-operations'],
      components: [
        { name: 'EventAreaModel', when: 'two model events A, B (counts 1, 2, 4, 5) with the intersection, then the conditional overlay' },
      ],
    },
    b25c1Q4a: {
      hybridOnly: true,
      route: [
        'p (card p, a line): each repetition is the draw again with the balls put back; the success is M, p = 1/5.',
        'Opposite (card opposite, a pick): «au moins une fois» is the opposite of «jamais». Confusions: «une seule fois» (exactly_instead_of_at_least); «toujours» (complement_of_all).',
        'Jamais (card none, a line): (4/5)^n, the failure n times. Confusion: (1/5)^n.',
        'Result (card result, a line): p_n = 1 − (4/5)^n, n stays a letter. Confusion: stopping at (4/5)^n (forgot_one_minus).',
      ],
      notationAfter: null,
      skills: ['complement-event', 'independent-trials'],
      prerequisites: ['powers-rules', 'complement-event'],
      components: [
        { name: 'EventAreaModel', when: '«jamais» and its complement «au moins 1» on model counts' },
        { name: 'FunctionPlot', when: 'a model (3/4)^x falling and 1 − (3/4)^x rising, never (4/5)^x' },
      ],
    },
    b25c1Q4b: {
      hybridOnly: true,
      route: [
        'Inequation (card inequation, a line): 1 − (4/5)^n ≥ 0,99 ⇔ (4/5)^n ≤ 0,01; the sense turns when moving the minus. Confusion: (4/5)^n ≥ 0,01 (ineq_direction).',
        'Sign (card flip, a pick): ln 0,8 < 0 because 0,8 < 1, so dividing by it turns the sense.',
        'Solve (card solve, lines): n ln(4/5) ≤ ln(1/100), then n ≥ ln(1/100)/ln(4/5) ≈ 20,6. Confusion: keeping ≤ after dividing (ineq_direction).',
        'Smallest (card smallest, a line): n = 21, the integer after the bound. Check: 0,8^20 ≈ 0,0115 > 0,01 and 0,8^21 ≈ 0,0092 ≤ 0,01. Confusion: 20 (smallest_n_rounds_down).',
      ],
      notationAfter: null,
      skills: ['inequation-ln', 'independent-trials'],
      prerequisites: ['inequalities', 'powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'ln x for the sign below 1; a model 1 − (3/4)^x crossing its bound 0,98 at n = 14' },
      ],
    },
  },
  'bac2026c-ex2': {
    /*
     * Bac Maths, contrôle 2026, Ex2 (docs/exercises/BAC2026C-EX2.md). Urn of
     * 3 balls: 2 white (B), 1 black (N); two balls drawn one after the other
     * with replacement. A = «au moins une boule blanche», B = «la première
     * boule est noire». Then the experiment repeated n times: X = number of
     * times A happens, Y = the rank of the first A (0 if never). Question 4
     * is «Bientôt». Help examples use a model urn 2 red / 5 white and a
     * success 2/7 over 3 trials, never these numbers.
     */
    b26c2q1a: {
      hybridOnly: true,
      route: [
        'Contrary (card opposite, a pick): Ā = «aucune boule blanche» = {NN}, one issue only. Confusions: {BB} taken as the contrary, «exactement une» for «au moins une».',
        'None (card none, a line): P(NN) = (1/3) × (1/3) = 1/9, the draws are independent (the ball is put back).',
        'Result (card result, a line): P(A) = 1 − P(NN) = 8/9. Confusion: stopping at 1/9 (the 1 − forgotten).',
      ],
      notationAfter: null,
      skills: ['complement-event', 'au-moins-un', 'probability-tree'],
      prerequisites: ['fractions-operations', 'event-as-set'],
      components: [
        { name: 'ProbabilityTree', when: 'two levels B 2/3, N 1/3, the NN path marked; on a model urn (2 red, 5 white) for a new example' },
        { name: 'ComplementView', when: 'A and Ā together fill all the issues (after the contrary is picked)' },
      ],
    },
    b26c2q1b: {
      hybridOnly: true,
      route: [
        'Issues (card event, a pick): B = {NB ; NN}, only the first draw decides. Confusion: B taken as {NN} only.',
        'First (card first, a line): P(B) = 1/3, the first branch N (1 ball out of 3). Confusions: 1/9 (NN only), 1/2 (black over white).',
        'Check (card check, a line): the two first branches add to 1, 2/3 + 1/3 = 1.',
        'Say «la boule blanche» and «l\'événement B» in full: the tree letter B (blanche) and the event B share a letter.',
      ],
      notationAfter: null,
      skills: ['probability-tree', 'complement-event'],
      prerequisites: ['fractions-operations', 'event-as-set'],
      components: [
        { name: 'ProbabilityTree', when: 'the two-level tree of the urn, the N branch and its two paths NB, NN marked' },
      ],
    },
    b26c2q2a: {
      hybridOnly: true,
      route: [
        'Type (card type, a pick): n identical independent trials (balls put back), success A, X counts the successes, so X suit la loi binomiale. Confusions: dependent trials, X read as a rank.',
        'p (card p, a line): p = P(A) = 8/9, carried from question 1.',
        'Law (card law, a line in n and k): P(X = k) = C(n,k) (8/9)^k (1/9)^(n−k), k = 0…n. Confusions: C(n,k) forgotten, the failure raised to n, success and failure swapped.',
      ],
      notationAfter: null,
      skills: ['binomial-law', 'powers-rules'],
      prerequisites: ['combinations-count', 'powers-rules'],
      components: [
        { name: 'ProbabilityTree', when: 'a three-level S / S̄ tree, the paths with two successes marked (model p = 2/7)' },
        { name: 'SlotsPattern', when: 'n = 4 slots, k = 2 marked: why C(n,k) counts the places of the successes' },
      ],
    },
    b26c2q2b: {
      hybridOnly: true,
      route: [
        'Formula (card type, a pick): X ~ B(n, p) so E(X) = n p. Confusions: p alone (one trial), n p (1 − p) (that is the variance).',
        'p (card p, a line): p = 8/9 from question 1.',
        'Mean (card mean, a line): E(X) = n × 8/9 = 8n/9; n stays a letter.',
      ],
      notationAfter: null,
      skills: ['binomial-mean'],
      prerequisites: ['fractions-operations'],
      components: [
        { name: 'ProbabilityTree', when: 'a three-level S / S̄ tree on a model p: each trial adds p to the mean' },
      ],
    },
    b26c2q3a: {
      hybridOnly: true,
      route: [
        'Meaning (card type, a pick): Y = 0 means A never happens in the n trials. Confusion: reading Y as a count of successes.',
        'p (card p, a line): P(A) = 8/9, so one failure is 1/9.',
        'Law (card law, a line in n): P(Y = 0) = (1/9)^n, the n independent failures multiply. Confusion: (8/9)^n (success and failure swapped).',
      ],
      notationAfter: null,
      skills: ['binomial-law', 'complement-event', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'ProbabilityTree', when: 'a three-level S / S̄ tree, the all-S̄ path marked (own numbers, never 8/9 or 1/9 as an answer)' },
      ],
    },
    b26c2q3b: {
      hybridOnly: true,
      route: [
        'Meaning (card meaning, a pick): Y = k means A fails at the k − 1 first trials and happens at the k-th. Confusions: k failures, A happening k times.',
        'p (card p, a line): P(A) = 8/9, failure 1/9.',
        'Rank (card rank, two lines): first (1/9)^(k−1) × 8/9, then the printed form 8 (1/9)^k (8/9 = 8 × 1/9, then group the powers). The printed form alone, before the product, is not credited. Confusions: (1/9)^k × 8/9 (k failures), the final success forgotten.',
      ],
      notationAfter: null,
      skills: ['binomial-law', 'powers-rules'],
      prerequisites: ['powers-rules', 'fractions-operations'],
      components: [
        { name: 'ProbabilityTree', when: 'a three-level S / S̄ tree, the path S̄ S̄ S marked (model p = 2/7)' },
      ],
    },
  },
  'bac2023c-ex2': {
    /*
     * Bac Maths, contrôle 2023, Ex2 (docs/exercises/BAC2023C-EX2.md). A die
     * with faces −2, −2, 1, 1, 1, 1 thrown twice; A = «le produit est
     * positif». Then cards drawn simultaneously from a box of 2 green and 3
     * red: 3 cards if A, 2 if Ā. B = «deux cartes vertes». X = the discount,
     * 20 dinars per green card. Paper 1.b is two app questions (b23c2q1b1 the
     * branches, b23c2q1b2 the total). Help examples use a model tree
     * p(A) = 3/8 then a box of 4 green and 3 red, and a law Y on 0, 5, 10
     * (2/7, 4/7, 1/7), never these numbers.
     */
    b23c2q1a: {
      hybridOnly: true,
      route: [
        'Issues (card event, a pick): A = {PP ; NN}, the two faces of the same sign (P = face 1, N = face −2). Confusions: only PP (forgets (−2) × (−2) = 4 > 0), the mixed paths {PN ; NP} (the contrary).',
        'Paths (card paths, a line): p(PP) = (4/6)² = 4/9 and p(NN) = (2/6)² = 1/9, the two throws are independent.',
        'Add (card add, a line): p(A) = 4/9 + 1/9 = 5/9 (the two issues cannot happen together). Confusion: adding along a path instead of multiplying.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'probability-tree'],
      prerequisites: ['fractions-operations', 'event-as-set'],
      components: [
        { name: 'ProbabilityTree', when: 'two throws, branches 2/3 (P) and 1/3 (N), the paths PP and NN marked; for a new example a bag of tokens 3 and −1 with the negative-product paths marked' },
      ],
    },
    b23c2q1b1: {
      hybridOnly: true,
      route: [
        'Branch after A (card after_a, a line): three cards drawn together, p(B/A) = C(2,2) × C(3,1) / C(5,3) = 3/10. Confusion: forgetting the red card C(3,1).',
        'Branch after Ā (card after_na, a line): only two cards, p(B/Ā) = C(2,2) / C(5,2) = 1/10. Confusion: the draw sizes swapped (3 cards under Ā).',
        'Tree (card tree, a pick): the branches of ONE node add to 1 (p(B̄/A) = 7/10, p(B̄/Ā) = 9/10). Confusion: the two B branches adding to 1 (a column, not a node).',
      ],
      notationAfter: null,
      skills: ['probability-tree', 'combinations-count', 'simultaneous-draw'],
      prerequisites: ['fractions-operations', 'conditional-probability'],
      components: [
        { name: 'ProbabilityTree', when: 'the model tree p(A) = 3/8, box of 4 green and 3 red: the branch under A, then under Ā, then the two branches of node A marked' },
      ],
    },
    b23c2q1b2: {
      hybridOnly: true,
      route: [
        'Path A then B (card a_and_f, a line): p(A ∩ B) = 5/9 × 3/10 = 1/6.',
        'Path Ā then B (card na_and_f, a line): p(Ā ∩ B) = 4/9 × 1/10 = 2/45. Confusion: the branch under A reused under Ā.',
        'Total (card f, a line): p(B) = 1/6 + 2/45 = 19/90 (the value the paper gives). Confusions: one path only, adding the branches without the first level.',
      ],
      notationAfter: null,
      skills: ['total-probability', 'probability-tree'],
      prerequisites: ['fractions-operations'],
      components: [
        { name: 'ProbabilityTree', when: 'the model tree, the path A–E marked, then Ā–E, then both' },
      ],
    },
    b23c2q2: {
      hybridOnly: true,
      route: [
        'Which (card which, a pick): «on a obtenu deux cartes vertes» is known, so it goes after the bar: p(A/B). Confusions: p(B/A), p(A ∩ B).',
        'Formula (card formula, a pick): p(A/B) = p(A ∩ B) / p(B). Confusions: dividing by p(A), the quotient upside down.',
        'Result (card result, a line): (1/6) / (19/90) = 15/19.',
      ],
      notationAfter: null,
      skills: ['reverse-conditional', 'conditional-probability'],
      prerequisites: ['fractions-operations', 'total-probability'],
      components: [
        { name: 'ProbabilityTree', when: 'the model tree, both paths to E marked (the denominator), then the path through A (the numerator)' },
      ],
    },
    b23c2q3a: {
      hybridOnly: true,
      route: [
        'Path A then (X = 0) (card a_and_f, a line): no green card among three, C(3,3)/C(5,3) = 1/10, so 5/9 × 1/10 = 1/18.',
        'Path Ā then (X = 0) (card na_and_f, a line): no green among two, C(3,2)/C(5,2) = 3/10, so 4/9 × 3/10 = 2/15. Note the sizes swap compared with B.',
        'Total (card f, a line): p(X = 0) = 1/18 + 2/15 = 17/90 (the paper\'s value). Confusion: 1 − p(B) taken as p(X = 0).',
      ],
      notationAfter: null,
      skills: ['total-probability', 'combinations-count', 'simultaneous-draw'],
      prerequisites: ['fractions-operations', 'probability-tree'],
      components: [
        { name: 'ProbabilityTree', when: 'the model tree p(A) = 2/7 with (Y = 0) leaves (1/35, 1/7), each path marked then both' },
      ],
    },
    b23c2q3b: {
      hybridOnly: true,
      route: [
        'Values (card values, a pick): X ∈ {0 ; 20 ; 40}; 60 is impossible (only two green cards). Confusions: 60 added, 40 missing.',
        'Reuse (card reuse, lines): p(X = 0) = 17/90 from 3.a and p(X = 40) = p(B) = 19/90 from 1.b.',
        'Others (card others, a line): p(X = 20) = 1 − 17/90 − 19/90 = 3/5. Nice check: p(X = 20/A) = p(X = 20/Ā) = 3/5.',
        'Check (card check, a line): 17/90 + 3/5 + 19/90 = 1.',
      ],
      notationAfter: null,
      skills: ['random-variable-law', 'law-sum-one'],
      prerequisites: ['fractions-operations', 'total-probability'],
      components: [
        { name: 'LawChart', when: 'the model law Y on 0, 5, 10 with 2/7, 4/7, 1/7: the known columns, then the missing one' },
      ],
    },
    b23c2q3c: {
      hybridOnly: true,
      route: [
        'Formula (card formula, a pick): E(X) = Σ xᵢ p(X = xᵢ). Confusions: the plain average of the values (20), the sum of the probabilities.',
        'Products (card products, lines): 20 × 3/5 = 12 and 40 × 19/90 = 76/9; the value 0 adds nothing.',
        'Mean (card mean, a line): E(X) = 12 + 76/9 = 184/9 ≈ 20,44 dinars, between 0 and 40.',
      ],
      notationAfter: null,
      skills: ['expectation', 'random-variable-law'],
      prerequisites: ['fractions-operations'],
      components: [
        { name: 'LawChart', when: 'the model law Y with its formula, E(Y) = 30/7, leaning toward the tallest column' },
      ],
    },
  },
  'bac2024c-ex4': {
    /*
     * Bac Maths 2024 contrôle, Ex4 Partie A (docs/exercises/BAC2024C-EX4.md).
     * f(x) = e^(1 − √x) on [0, +∞[, f(0) = e, limit 0 at +∞, f(1) = 1,
     * bijection onto J = ]0, e], f⁻¹(x) = (1 − ln x)². 5.b, 5.c and Partie B
     * are «soon». Hybrid lesson only; the engine computes and judges every value.
     */
    b24c4_1a: {
      hybridOnly: true,
      route: [
        'Limit of f at +infinity. Exponent (card rewrite, a pick): 1 − √x -> −infinity, and e^X -> 0 when X -> −infinity.',
        'Limit (card limit, a line): lim(x→+∞)f(x)=0. Confusion: −infinity (b24c4_exp_minf).',
        'Meaning (card interpret, a pick): y = 0 is an asymptote to (C) at +infinity. Confusion: an asymptote at 0.',
      ],
      notationAfter: null,
      skills: ['exp-limits'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'a model exponential with its horizontal asymptote marker (never y = 0, never f)' },
      ],
    },
    b24c4_1b: {
      hybridOnly: true,
      route: [
        'Rate at 0⁺, 0/0. Rewrite (card rewrite, a lim line): e^(1−√x) − e = e(e^(−√x) − 1), divided by x as e·[(e^(−√x) − 1)/(−√x)]·(−1/√x); the known rate needs its own brackets.',
        'Limit (card limit, a lim line): the bracket -> 1 (eʰ − 1)/h with h = −√x, −e/√x -> −infinity; the limit is −infinity. Confusions: +infinity (b24c4_inf_sign); 0 (b24c4_fi_as_zero); the bracket -> 0 (b24c4_taux_lemma_zero).',
        'Meaning (card interpret, a pick): f is not derivable at 0 on the right; (C) has a vertical half-tangent at A(0 ; e). Confusion: a vertical asymptote.',
      ],
      notationAfter: null,
      skills: ['exp-limits'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'SecantToTangent', when: 'chords of a √-like model curve getting steep near its first point' },
      ],
    },
    b24c4_2a: {
      hybridOnly: true,
      route: [
        'f′(x) for x > 0. Rule (card rule, a pick): (eᵘ)′ = u′eᵘ.',
        'Inner (card inner, a line): (1 − √x)′ = −1/(2√x). Confusions: −1/√x (b24c4_sqrt_derivative); +1/(2√x) (b24c4_inner_sign).',
        'Derive (card derive, a line): a calculation ending at the target, -1/(2sqrt(x))*e^(1-sqrt(x))=-e^(1-sqrt(x))/(2sqrt(x)); the final form alone is not credited. Confusion: e^(1−√x), the chain rule forgotten (b24c4_chain_forgotten).',
      ],
      notationAfter: null,
      skills: ['chain-rule-exp'],
      prerequisites: ['exp-rules'],
      components: [
        { name: 'TangentSlope', when: 'a model e^(2 − x/3), its tangent slope negative everywhere' },
      ],
    },
    b24c4_2b: {
      hybridOnly: true,
      route: [
        'All picks. Sign (card sign): eᵘ > 0 and 2√x > 0, so f′(x) < 0 on ]0, +infinity[. Confusion: f′ zero somewhere.',
        'End (card ends): f is continuous at 0, so 0 is kept in the interval. Confusion: f derivable at 0.',
        'Conclusion (card table): f is strictly decreasing on [0, +infinity[.',
      ],
      notationAfter: null,
      skills: ['variation-table'],
      prerequisites: ['exp-rules'],
      components: [
        { name: 'FunctionPlot', when: 'a decreasing model curve (3 − √x), never f' },
      ],
    },
    b24c4_2c: {
      hybridOnly: true,
      route: [
        'g(x) = f(x) − x. Sense (card sign, a pick): g is strictly decreasing, a sum of two strictly decreasing functions. Confusion: increasing «two minus signs» (b24c4_sum_monotone).',
        'Value (card top, a line): e^(1-1)-1=0, so g(1) = 0. Confusion: e⁰ taken as e (b24c4_exp_zero_is_e; the board cannot read a line equal to e − 1, so this slip shows only in words).',
        'Proof chain (card table): g continuous; strictly decreasing (2.b, an.somme-monotones); g(1) = 0; so 1 is the unique solution (an.solution-unique or an.monotone-ordre). Trap: the TVI alone (proof.tvi_for_unique).',
      ],
      notationAfter: null,
      skills: ['ivt-encadrement', 'writing-conclusion'],
      prerequisites: ['exp-rules'],
      components: [
        { name: 'FunctionPlot', when: 'a decreasing model 3 − x − √x colored by sign, crossing the axis once' },
      ],
    },
    b24c4_3a: {
      hybridOnly: true,
      route: [
        'All picks. Sign (card sign): f′ < 0 on ]0, +infinity[ (2.a).',
        'Ends (card ends): f(0) = e and the limit 0 at +infinity (1.a). Confusion: f(0) = 1 (b24c4_f0_is_one).',
        'Table (card table): x from 0 to +infinity, f from e down to 0. Confusion: 0 written as a minimum reached (b24c4_limit_as_min).',
      ],
      notationAfter: null,
      skills: ['variation-table'],
      prerequisites: ['exp-rules'],
      components: [
        { name: 'FunctionPlot', when: 'a decreasing model with both ends marked' },
      ],
    },
    b24c4_3b: {
      hybridOnly: true,
      route: [
        'Drawing (C). Asymptote (card asym, a pick): y = 0 at +infinity.',
        'Point (card top, a line): e^(1-1)=1, so (1 ; 1) is on (C) and on y = x (2.c). Confusion: f(1) = e.',
        'Shape (card shape, a pick): vertical half-tangent at A(0 ; e), decreasing, above the x-axis. Then the plot of f.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'variation-table'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'f itself with the asymptote y = 0 and the points at 0 and 1, only after the last card' },
      ],
    },
    b24c4_4a: {
      hybridOnly: true,
      route: [
        'Bijection. Conditions (card sign, a pick): continuous and strictly monotone. Confusions: derivable (b24c4_derivable_at_zero); positive (b24c4_bijection_conditions).',
        'J (card ends, a pick): J = ]0, e], open at 0 because 0 is only a limit. Confusions: [0, e] (b24c4_limit_bound_closed); [0, +infinity[ (b24c4_j_is_domain).',
        'Proof chain (card table): f continuous; strictly decreasing (2.b); bijection onto ]0, e] (an.bijection, 1.a). Trap: the TVI alone.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'writing-conclusion'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'a decreasing model 3/(x + 1) + 1 whose images fill ]1, 4]' },
      ],
    },
    b24c4_4b: {
      hybridOnly: true,
      route: [
        'Drawing (C′), all picks. Mirror (card sym): (C′) is the image of (C) by the symmetry about y = x. Confusion: an axis as mirror (b24c4_wrong_mirror).',
        'Asymptote (card asym): x = 0 for (C′). Confusion: y = 0 kept (b24c4_asymptote_not_swapped).',
        'Points (card pts): B(1 ; 1) stays; A′(e ; 0) with a horizontal half-tangent. Confusion: vertical kept (b24c4_tangent_not_swapped). Then the plot of (1 − ln x)².',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation'],
      prerequisites: ['exp-rules'],
      components: [
        { name: 'FunctionPlot', when: 'the pairs e^x / ln x and x² / √x as one-curve models (no y = x mirror component exists)' },
      ],
    },
    b24c4_5a: {
      hybridOnly: true,
      route: [
        'f⁻¹(x) = (1 − ln x)² on J. Sign (card rewrite, a pick): √y ≥ 0, so squaring √y = 1 − ln x needs 1 − ln x ≥ 0. Confusion: no condition (b24c4_sqrt_condition_missing).',
        'Condition (card solve, a ⇔ line): 1-ln(x)≥0⇔ln(x)≤1⇔x≤e, true on J = ]0, e].',
        'Proof chain ⇔ (card conclude): f(y) = x ⇔ 1 − √y = ln x ⇔ √y = 1 − ln x ⇔ y = (1 − ln x)². Confusions: f⁻¹ = 1/f (b24c4_inverse_as_one_over); a = e^x for e^a = x (b24c4_ln_exp_swapped); 1 − (ln x)² (b24c4_square_split).',
      ],
      notationAfter: null,
      skills: ['exp-rules', 'writing-conclusion'],
      prerequisites: ['exp-rules'],
      components: [
        { name: 'FunctionPlot', when: 'ln x under the line y = 1 up to e, and x² to show the square loses the sign' },
      ],
    },
  },
  'bac2024p-ex3': {
    b24p3A1a1: {
      hybridOnly: true,
      route: [
        'f(x) = x − (x − 1) ln(x + 1) on ]−1, +∞[, limit at +∞ (given). Rewrite (card rewrite, a lim line): (+∞) − (+∞) is a forme indéterminée, so factor x out: f(x) = x(1 − (1 − 1/x) ln(x + 1)). Confusion: «(+∞) − (+∞) = 0» (fi_as_value).',
        'Limit (card limit, a line): 1 − 1/x → 1 and ln(x + 1) → +∞, so the bracket → −∞ and x × (−∞) = −∞. Confusion: the sign of the infinity (inf_sign).',
        'Meaning (card interpret, a pick): too early to interpret; an infinite limit at +∞ alone gives no shape, the limit of f(x)/x is needed (next question). Confusion: a horizontal or vertical asymptote (interpretation_misplaced).',
        'Never first: the value of the limit (it is written in the question; the calculation is what counts).',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'a model g(x) = 2x − x ln x (rises a little, then falls without bound), never f itself' },
      ],
    },
    b24p3A1a2: {
      hybridOnly: true,
      route: [
        'Limit of f(x)/x at +∞. Rewrite (card rewrite, a lim line): divide each term by x: f(x)/x = 1 − (1 − 1/x) ln(x + 1); the ln is not divided. Confusion: «f(x)/x = 1 because x/x» (b24p3_ratio_one).',
        'Limit (card limit, a line): 1 − (+∞) = −∞.',
        'Meaning (card interpret, a pick): f → −∞ and f(x)/x → −∞, so (C) has a branche parabolique de direction (O, j⃗), the y-axis. Confusions: the x-axis (b24p3_parabolic_axis_swap); an oblique asymptote (interpretation_misplaced). Then the plot of f.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['forme-indeterminee'],
      components: [
        { name: 'FunctionPlot', when: 'a model h(x) = x − x²/4: a parabola whose slope grows without bound (y-axis direction), never f before the last card' },
      ],
    },
    b24p3A1b: {
      hybridOnly: true,
      route: [
        'Limit at −1⁺ and the asymptote. Form (card rewrite, a pick): x + 1 → 0⁺ so ln(x + 1) → −∞, and x − 1 → −2: the product (x − 1) ln(x + 1) → +∞; no forme indéterminée. Confusion: «0 × ∞» (not_indeterminate).',
        'Limit (card limit, a lim line): lim(x→−1⁺) f(x) = −1 − (+∞) = −∞. Confusion: +∞, the minus before the product forgotten (inf_sign).',
        'Meaning (card interpret, a pick): the line x = −1 is a vertical asymptote of (C). Confusion: horizontal (interpretation_misplaced).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'ln x near 0⁺ with an hline at y = 0, or a model g(x) = 1 + (x − 2) ln x near 0⁺ (vertical asymptote x = 0)' },
      ],
    },
    b24p3A2: {
      hybridOnly: true,
      route: [
        'f′(x) = 2/(x + 1) − ln(x + 1) (given). Rule (card rule, a pick): the second term (x − 1) ln(x + 1) is a product: (uv)′ = u′v + uv′. Confusion: derivative of each factor, multiplied (b24p3_product_rule_apart).',
        'Product (card inner, a line): v′(x) = ln(x + 1) + (x − 1)/(x + 1).',
        'Derivative (card derive, a line from 1 − v′(x) to the given form): the minus applies to both terms; 1 − (x − 1)/(x + 1) = 2/(x + 1). Confusion: 1 − ln(x + 1) + (x − 1)/(x + 1) (b24p3_minus_bracket).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['quotient-rule'],
      components: [
        { name: 'TangentSlope', when: 'a model g(x) = x ln x at x = 2 (slope ln x + 1, the two terms of the product rule)' },
        { name: 'FunctionPlot', when: 'a model h(x) = x − x ln x, top at 1 where h′(x) = −ln x is 0' },
      ],
    },
    b24p3A3a: {
      hybridOnly: true,
      route: [
        'Unique α with f′(α) = 0 and 1,3 < α < 1,4; f′ is strictly decreasing from +∞ to −∞ (given table). Signs (card signs, a line written out, f′(1,3) is not readable): 2/(1,4+1)−ln(1,4+1) < 0 < 2/(1,3+1)−ln(1,3+1) (≈ −0,042 and ≈ 0,037).',
        'Encadrement (card frame, a line): 1,3 < α < 1,4.',
        'Proof chain (card tvi, after the frame): f′ continuous on ]−1, +∞[; strictly decreasing (the given table); so a bijection onto ℝ and a unique solution; signs; so the encadrement. Confusion: the TVI alone for uniqueness (proof.tvi_for_unique).',
      ],
      notationAfter: null,
      skills: ['ivt-encadrement'],
      prerequisites: ['derivative-meaning'],
      components: [
        { name: 'FunctionPlot', when: 'a model k(x) = 2 − x − ln x with an hline at y = 0 and points at 1,5 and 1,6 (the sign changes between them)' },
      ],
    },
    b24p3A3b: {
      hybridOnly: true,
      route: [
        'Sign of f′(x), read with no calculation. Table (card table, a pick): f′ strictly decreasing on ]−1, +∞[.',
        'Zero (card ends, a pick): f′(α) = 0 (question 3.a), and only there.',
        'Sign (card sign, a pick): f′ > 0 on ]−1, α[, f′ < 0 on ]α, +∞[. Confusions: «decreasing, so negative» (b24p3_sign_without_alpha); signs swapped (sign_arrow_mismatch).',
      ],
      notationAfter: null,
      skills: ['sign-of-product'],
      prerequisites: ['ivt-encadrement'],
      components: [
        { name: 'FunctionPlot', when: 'a model m(x) = 1 − x − ln x with colorBySign and a point at its zero x = 1' },
      ],
    },
    b24p3A3c: {
      hybridOnly: true,
      route: [
        'Table of f, with f(0) and f(1). Arrows (card sign, a pick): f increases on ]−1, α], decreases on [α, +∞[. Confusion: the arrow of f′ copied (sign_arrow_mismatch).',
        'Value (card top, a line): f(1) = 1 − (1 − 1) ln 2 = 1; the factor 1 − 1 = 0 kills the ln.',
        'Ends (card ends, a pick): −∞ at −1⁺ and at +∞ (question 1), f(0) = 0.',
        'Table (card table, a pick): −∞ ↗ f(α) ↘ −∞, with 0 and 1 on the rising arrow (1 < 1,3 < α). Confusion: an extremum without a sign change (extremum_without_sign_change).',
      ],
      notationAfter: null,
      skills: ['variation-table'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'a model h(x) = 2x − x ln x with a point at its top e (rises, maximum, falls)' },
      ],
    },
    b24p3A4: {
      hybridOnly: true,
      route: [
        'Sketch of (C) with α = 1,35. Lines (card asym, a pick): asymptote x = −1, branche parabolique (O, j⃗) at +∞.',
        'Points (card points, a pick): (0 ; 0), (1 ; 1) and the top (α ; f(α)), f(α) ≈ 1,05.',
        'Curve (card curve, a pick): up from −∞ near x = −1, through O and (1 ; 1), top at α, then down steeply. Confusion: a curve that misses O (b24p3_curve_misses_point). Then the plot of f.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'variation-table'],
      prerequisites: ['variation-table'],
      components: [
        { name: 'FunctionPlot', when: 'a model g(x) = 1 + (x − 2) ln x (vertical asymptote x = 0, point (1 ; 1)); f itself only after the last card' },
      ],
    },
  },
  'bac2023c-ex3': {
    b23c3_1: {
      hybridOnly: true,
      route: [
        'f(x) = e^(−1/(x + 1)) for x > −1 and f(−1) = 0; show f is continuous at −1 from the right. Form (card rewrite, a pick): as x -> −1+, x + 1 -> 0+, so −1/(x + 1) -> −infinity; no forme indéterminée.',
        'Limit (card limit, a line): e^X -> 0 as X -> −infinity, so the limit is 0. Confusions: the side lost, x + 1 -> 0− giving +infinity (b23c3_side_sign); e^0 = 1 taken as the limit (b23c3_exp_zero_as_limit).',
        'Meaning (card interpret, a pick): the limit equals f(−1) = 0, so f is continuous at −1 from the right.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'writing-conclusion'],
      prerequisites: ['forme-indeterminee'],
      components: [
        { name: 'FunctionPlot', when: 'the curve of e^x (expr:e^(x), named h) going to 0 at −infinity; never f itself' },
      ],
    },
    b23c3_2: {
      hybridOnly: true,
      route: [
        'Show lim f(x)/(x + 1) = 0 as x -> −1+ (given), then interpret. All picks: the change of variable cannot be written as a line on the board.',
        'Form (card rewrite, a pick): put X = 1/(x + 1); X -> +infinity and f(x)/(x + 1) = X e^(−X). Confusions: e^(−X)/X (b23c3_change_var_wrong); 0/0 = 0 (b23c3_zero_over_zero).',
        'Limit (card limit, a pick): X e^(−X) = X/e^X -> 0 (croissances comparées). Confusions: +infinity (b23c3_x_wins); 0 × infinity = 0 (b23c3_fi_product_zero).',
        'Meaning (card interpret, a pick): f(x)/(x + 1) = (f(x) − f(−1))/(x − (−1)), so f is right-differentiable at −1 with f′d(−1) = 0: a horizontal half-tangent at (−1 ; 0). Confusions: an asymptote y = 0; a vertical half-tangent.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'derivative-meaning'],
      prerequisites: ['exp-limits'],
      components: [
        { name: 'FunctionPlot', when: 'a model x²e^(−x) going to 0 at +infinity (croissances comparées); never f itself' },
        { name: 'TangentSlope', when: 'expr:x^2+3x at x0 = 0: the rate of change becomes the slope of the tangent' },
      ],
    },
    b23c3_3a: {
      hybridOnly: true,
      route: [
        'Show f′(x) = f(x)/(x + 1)² on ]−1, +infinity[ (given). Rule (card rule, a pick): (e^u)′ = u′e^u with u = −1/(x + 1).',
        'Inner (card inner, a line): u′ = 1/(x + 1)², positive. Confusion: −1/(x + 1)², which gives −f(x)/(x + 1)² (b23c3_inner_sign).',
        'Derive (card derive, a line): 1/(x+1)^2*e^(-1/(x+1)) = e^(-1/(x+1))/(x+1)^2 = f(x)/(x + 1)². Confusion: the factor e^u forgotten (b23c3_eu_factor_forgotten).',
      ],
      notationAfter: null,
      skills: ['chain-rule-exp', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'TangentSlope', when: 'a model k(x) = 3e^(−2/x) on ]0, +infinity[: the slope stays positive; never f itself' },
      ],
    },
    b23c3_3b: {
      hybridOnly: true,
      route: [
        'Variation table of f. Sign (card sign, a pick): f(x) > 0 and (x + 1)² > 0, so f′(x) > 0 on ]−1, +infinity[; no sign change.',
        'Ends (card ends, a pick): f(−1) = 0 and the limit 1 at +infinity (computed in 4.a). Confusion: 1 taken as a maximum reached.',
        'Table (card table, a pick): f strictly increasing on [−1, +infinity[, from 0 to 1.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['derivative-meaning'],
      components: [
        { name: 'FunctionPlot', when: 'a model k(x) = 3e^(−2/x) increasing under its asymptote marker y = 3; never f itself' },
      ],
    },
    b23c3_4a: {
      hybridOnly: true,
      route: [
        'Show f is a bijection from [−1, +infinity[ onto J = [0, 1[. Form (card rewrite, a pick): −1/(x + 1) -> 0 at +infinity, no forme indéterminée.',
        'Limit (card limit, a line): f -> e^0 = 1. Confusions: 0 (b23c3_exp_zero_is_zero); +infinity (b23c3_exp_always_inf).',
        'Proof chain (card interpret): continuous on [−1, +infinity[ (question 1 + usual functions); strictly increasing (question 3.b); f(−1) = 0 and the limit 1; so a bijection onto [0, 1[, closed at 0 (a value), open at 1 (a limit). Confusions: the TVI alone gives uniqueness (b23c3_tvi_gives_unique); J closed at 1.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'writing-conclusion'],
      prerequisites: ['exp-limits'],
      components: [
        { name: 'FunctionPlot', when: 'a model k(x) = 2 + e^(−x) on [0, +infinity[ with the asymptote marker y = 2 and its point at 0: J = ]2, 3]; never f itself' },
      ],
    },
    b23c3_4b: {
      hybridOnly: true,
      route: [
        'Show f(x) = x has a unique solution α, and 0,4 < α < 0,6. Uniqueness (card tvi, a pick): on [−1, 0[, f(x) ≥ 0 > x, no solution; on [0, +infinity[, g(x) = f(x) − x has g′ = f′ − 1 < 0 (f′ = f/(x + 1)² < 1), so g is strictly decreasing. Confusions: the sign change alone gives uniqueness (b23c3_tvi_gives_unique); g varies like f (b23c3_g_same_variation).',
        'Signs (card signs, a line): g(0,4) ≈ 0,0895 > 0 and g(0,6) ≈ −0,0647 < 0 (the calculator).',
        'Frame (card frame, a line): 0,4 < α < 0,6.',
        'Conclude (card conclude, a pick): one solution α, between 0,4 and 0,6. Confusions: α exact, α = 0,5 (b23c3_alpha_exact); the bounds taken as solutions (b23c3_bounds_as_solutions). α ≈ 0,5173 is the engine value, never given as exact.',
      ],
      notationAfter: null,
      skills: ['ivt-encadrement', 'sign-of-product'],
      prerequisites: ['variation-table'],
      components: [
        { name: 'FunctionPlot', when: 'a model k(x) = x³ + 2x − 5 with points at 1 and 2: it crosses the x-axis once between them; never g itself' },
      ],
    },
    b23c3_5: {
      hybridOnly: true,
      route: [
        'Draw ζ and ζ′, the curve of f⁻¹. Symmetry (card sym, a pick): ζ′ is the reflection of ζ in the line y = x (orthonormal frame). Confusions: the x-axis (b23c3_reciprocal_axis); f⁻¹ read as 1/f (b23c3_reciprocal_as_inverse).',
        'Asymptote (card asym, a pick): the horizontal asymptote y = 1 of ζ becomes the vertical asymptote x = 1 of ζ′. Confusions: the same line kept (b23c3_asymptote_not_reflected); no asymptote (b23c3_asymptote_lost).',
        'Point (card point, a pick): (−1 ; 0) with a horizontal half-tangent becomes (0 ; −1) with a vertical half-tangent. ζ and ζ′ meet on y = x at the point of abscissa α.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'derivative-meaning'],
      prerequisites: ['variation-table'],
      components: [
        { name: 'FunctionPlot', when: 'a model x² with its point (2 ; 4), or 3 − e^(−x) under its asymptote marker y = 3: a point (a ; b) goes to (b ; a)' },
        { name: 'TangentSlope', when: 'expr:(x-1)^2+2 at x0 = 1: a horizontal tangent that the reflection makes vertical' },
      ],
    },
  },
  '4s-ln-ex2': {
    lxA1a: {
      hybridOnly: true,
      route: [
        'Compute g′(x) for g(x) = x² − 1 + ln x on ]0, +∞[. Rule (card rule, a pick): a sum, derived term by term. Inner (card inner, a line): (ln x)′ = 1/x.',
        'Derivative (card derive, a line with its step shown, such as 2x − 0 + 1/x = 2x + 1/x). Confusions: 2x + ln x (ln x not derived, ln_not_derived); 2x − 1 + 1/x (the constant kept, constant_derivative_kept).',
        'Never first: the derivative itself.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model h(x) = x³ + 2 ln x (the slope of a sum), or ln x at x0 = 4 for (ln x)′ = 1/x; never g itself',
        },
      ],
    },
    lxA1b: {
      hybridOnly: true,
      route: [
        'The variation table of g. Sign (a pick): both terms of 2x + 1/x are positive because x > 0, so g′ > 0. Ends (a pick): the table starts at 0 with a double bar; no limits are asked.',
        'Table (a pick): g is croissante on ]0, +∞[. Confusion: the arrow drawn down for a plus sign (lx_arrow_sign). Then a FunctionPlot of g.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x + 3 ln x (always rising) or ln(x − 2) (the domain starts at the bound); after the table pick, the curve of g (explore)',
        },
      ],
    },
    lxA2: {
      hybridOnly: true,
      route: [
        'Compute g(1), then the sign of g. Replace (a pick): x by 1 in every term. Value (card value, a line): 1² − 1 + ln 1 = 0. Confusion: ln 1 taken as 1 (ln_one_is_one).',
        'Sign (a pick): g croissante and g(1) = 0, so g < 0 on ]0, 1[ and g > 0 on ]1, +∞[. Then a FunctionPlot of g.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'inequalities', 'writing-conclusion'],
      prerequisites: ['variation-table'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x³ − 8 with colorBySign (croissante, zero at 2), or ln x where it cuts the axis; never g before the sign pick',
        },
      ],
    },
    lxB1a: {
      hybridOnly: true,
      route: [
        'The limit of f(x) = x − 1 − ln x / x at 0⁺. Terms (card rewrite, a pick): x − 1 → −1 and ln x / x = ln x × 1/x → −∞, so no forme indéterminée. Confusions: «a forme indéterminée» (not_indeterminate); ln x → 0 near 0 (lx_ln_zero).',
        'Limit (card limit, one lim line): lim(x→0⁺) f(x) = +∞ (the minus sign turns −∞). Confusion: −∞ (inf_sign).',
        'Interpret (a pick): x = 0 is a vertical asymptote of the curve. Confusion: a horizontal line (lx_asym_kind).',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = 2 + ln x / x near 0⁺ (the fraction pulls down), or g(x) = 1/(x − 2) with a vline at 2 for the asymptote; never f near 0',
        },
      ],
    },
    lxB1b: {
      hybridOnly: true,
      route: [
        'The limit of f at +∞. Terms (card rewrite, a pick): x − 1 → +∞ and ln x / x → 0 (course limit). Confusion: «ln x → +∞, so the fraction → +∞» (lx_growth).',
        'Limit (card limit, one lim line): lim(x→+∞) f(x) = +∞.',
        'Interpret (a pick): the curve goes up without limit, no horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x/2 + 4 ln x / x, or g(x) = 3 + 1/x with an hline at 3 to show when a horizontal asymptote does exist',
        },
      ],
    },
    lxB1c: {
      hybridOnly: true,
      route: [
        'Show that Δ: y = x − 1 is an asymptote at +∞ («Montrer»: the value alone is a copy). Rewrite (card rewrite, a lim line): lim(x→+∞)(f(x) − (x − 1)) = lim(x→+∞)(−ln x / x).',
        'Limit (card limit, a lim line): −ln x / x → 0, the course limit.',
        'Interpret (a pick): Δ is an asymptote oblique to the curve at +∞. Confusion: vertical or horizontal (lx_asym_kind).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = 3x − 2 + 5/x approaching its line y = 3x − 2; never the line of f',
        },
      ],
    },
    lxB1d: {
      hybridOnly: true,
      route: [
        'The position of the curve and Δ. Sign (card rewrite, a pick): f(x) − (x − 1) = −ln x / x, the denominator x is positive, so the sign is that of −ln x. Confusion: the sign of the quotient (quotient_sign).',
        'Solve (card solve, a chain of ⇔): −ln x / x > 0 ⇔ ln x < 0 ⇔ x < 1 (on ]0, +∞[).',
        'Conclude (a pick): the curve is above Δ on ]0, 1[, below on ]1, +∞[, and they meet at (1 ; 0). Confusion: above and below swapped (lx_position).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'inequalities', 'writing-conclusion'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model difference (x − 4)/x² with colorBySign, or ln x with colorBySign for the sign of ln',
        },
      ],
    },
    lxB2a: {
      hybridOnly: true,
      route: [
        'Show f′(x) = g(x)/x². Rule (card rule, a pick): the quotient rule for ln x / x. Inner (card inner, a line): ((1/x)·x − ln x)/x² = (1 − ln x)/x².',
        'Derivative (card derive, a line): 1 − (1 − ln x)/x² = (x² − (1 − ln x))/x² = (x² − 1 + ln x)/x², which is g(x)/x². Confusions: 1 − (1 + ln x)/x² (a plus in the rule, quotient_sign); 1 − (1 − ln x)/x (den_not_squared).',
        'Never first: the statement form (it is printed; the work is the line before it).',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'algebraic-fractions'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model h(x) = x²/(x + 3) (the quotient rule), or FunctionPlot of k(x) = x − x²/(x + 3) for one denominator',
        },
      ],
    },
    lxB2b: {
      hybridOnly: true,
      route: [
        'The variation table of f. Sign (a pick): x² > 0, so f′ has the sign of g (question A.2): − on ]0, 1[, + on ]1, +∞[. Top (card top, a number line): f(1) = 1 − 1 − ln 1 / 1 = 0. Confusion: ln 1 taken as 1 (ln_one_is_one).',
        'Ends (a pick): +∞ at 0⁺ and at +∞ (questions B.1.a and B.1.b). Table (a pick): decreasing, minimum f(1) = 0, then increasing. Then a FunctionPlot of f.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['derivative-meaning', 'limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x + 4/x (minimum 4 at 2, +∞ at both ends); after the table pick, the curve of f (explore)',
        },
      ],
    },
    lxB2c: {
      hybridOnly: true,
      route: [
        'Deduce ln x ≤ x² − x for x > 0. Minimum (card rewrite, a pick): f(x) ≥ f(1) = 0.',
        'Compare (card compare, a line): ln x = (ln x − x² + x) + x² − x ≤ 0 + x² − x, because ln x − x² + x = −x f(x) ≤ 0. Confusions: the sense changed when multiplying by x > 0 (ineq_false_somewhere); a strict inequality (ineq_strict).',
        'Conclude (a pick): true for every x > 0, equality only at x = 1.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['variation-table'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x + 4/x with an hline at its minimum 4 (the curve never goes below)',
        },
      ],
    },
    lxB3a: {
      hybridOnly: true,
      route: [
        'Find where the tangent is parallel to Δ. Equation (card rewrite, a pick): parallel means f′(x) = 1, the slope of Δ. Confusion: the intercept or the wrong line (lx_parallel_slope).',
        'Solve (card solve, a chain of ⇔): 1 − (1 − ln x)/x² = 1 ⇔ 1 − ln x = 0 ⇔ ln x = 1 ⇔ x = e. Confusion: ln x = 1 read as x = 1 (ln_one_is_one).',
        'Conclude (a pick): one solution, so one tangent, at x = e.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'writing-conclusion'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model h(x) = x² − 3x at x0 = 2 (slope 1), or FunctionPlot of ln x with an hline at 1 (one solution)',
        },
      ],
    },
    lxB3b: {
      hybridOnly: true,
      route: [
        'The tangent T at e and its place with Δ. Slope (card slope, a line): f′(e) = 1 − (1 − ln e)/e² = 1. Parallel (a pick): f′(e) = 1 is the slope of Δ.',
        'Value (card value, a line): f(e) = e − 1 − ln e / e = e − 1 − 1/e, exact (a decimal such as 1,35 is not the exact value). Confusion: f(e) taken from f′ (x_not_replaced).',
        'Line (card line): y = 1(x − e) + e − 1 − 1/e = x − 1 − 1/e. Confusion: y = f′(e)(x + e) + … (tangent_sign).',
        'Conclude (a pick): T is parallel to Δ and below it, at a constant gap 1/e. Confusion: above (lx_position).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'writing-conclusion'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model h(x) = x² − 3x at x0 = 2 (T: y = x − 4, next to a parallel line y = x + 5); never f at e',
        },
      ],
    },
    lxB4: {
      hybridOnly: true,
      route: [
        'Sketch Δ and the curve. Asymptotes (a pick): x = 0 (the y-axis) and Δ: y = x − 1 (questions B.1). Point (a pick): the minimum (1 ; 0), which lies on Δ.',
        'Curve (a pick): above Δ before 1, below after, the tangent at e parallel to Δ. Then a FunctionPlot of f.',
      ],
      notationAfter: null,
      skills: ['variation-table', 'asymptote-interpretation'],
      prerequisites: ['variation-table', 'limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x + 1 + 4/(x − 1) (asymptotes x = 1 and y = x + 1, minimum at 3 marked with a point); after the last pick, the curve of f (explore)',
        },
      ],
    },
  },
  '3s-derivee-ex3': {
    fd3Q1a: {
      hybridOnly: true,
      route: [
        'f(x) = (x² + 3)/(x − 1). Domain: pick «f(x) exists ⟺ x − 1 ≠ 0» (card rewrite). Confusions: the numerator ≠ 0 (domain_numerator), x − 1 > 0 (domain_sqrt_rule).',
        'Solve (card solve, one ⇔ line): x − 1 = 0 ⇔ x = 1.',
        'Conclude (a pick): D_f = ]−∞, 1[ ∪ ]1, +∞[. Confusion: D_f = {1} (domain_inverted). Never first: the value 1.',
      ],
      notationAfter: null,
      skills: ['writing-domain-check', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model g(x) = (x + 7)/(x − 3) with a vline at 3 (the gap in the domain); never f',
        },
      ],
    },
    fd3Q1b1: {
      hybridOnly: true,
      route: [
        'Limit of f at −∞: ∞/∞, a forme indéterminée. Rewrite (lim line): factorise the highest terms, f(x) = x(1 + 3/x²)/(1 − 1/x) (x + 1 + 4/(x − 1) is also accepted).',
        'Limit: x → −∞ and the quotient → 1, so −∞. Confusions: 1 (fi_as_one), +∞ (dominant_sign).',
        'Interpret (a pick): the curve goes down on the left, no horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'LimitExplorer',
          when: 'f as x → −∞, after a wrong value: the values go down without end',
        },
        {
          name: 'FunctionPlot',
          when: 'a model g(x) = (x² − 5)/(x + 7) far out',
        },
      ],
    },
    fd3Q1b2: {
      hybridOnly: true,
      route: [
        'Limit of f at +∞: ∞/∞, factorise: x(1 + 3/x²)/(1 − 1/x).',
        'Limit: x → +∞ and the quotient → 1, so +∞. Confusions: 1 (fi_as_one), −∞ (dominant_sign).',
        'Interpret (a pick): the curve goes up on the right, no horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'LimitExplorer', when: 'f as x → +∞, after a wrong value' },
      ],
    },
    fd3Q1b3: {
      hybridOnly: true,
      route: [
        'Limit of f at 1 on the left. Pick (card rewrite): numerator → 4, denominator → 0⁻. Confusions: 0/0 (not_indeterminate), 0⁺ (side_sign).',
        'Limit (one lim line): lim(x→1⁻) f(x) = −∞. Confusion: +∞ (pole_side).',
        'Interpret (a pick): the curve goes down along the line x = 1. Confusion: the curve crosses x = 1 (curve_crosses_pole).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'LimitExplorer',
          when: 'f at 1 from the left: the values go down without end',
        },
        {
          name: 'FunctionPlot',
          when: 'a model 2/(x − 3) with its vline at 3; never f',
        },
      ],
    },
    fd3Q1b4: {
      hybridOnly: true,
      route: [
        'Limit of f at 1 on the right. Pick (card rewrite): numerator → 4, denominator → 0⁺. Confusions: 0/0 (not_indeterminate), 0⁻ (side_sign).',
        'Limit (one lim line): lim(x→1⁺) f(x) = +∞. Confusion: −∞ (pole_side).',
        'Interpret (a pick): the curve goes up along the line x = 1. Confusion: the curve crosses x = 1 (curve_crosses_pole).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'LimitExplorer',
          when: 'f at 1 from the right: the values go up without end',
        },
      ],
    },
    fd3Q2a: {
      hybridOnly: true,
      route: [
        'Show f′(x) = (x − 3)(x + 1)/(x − 1)². Rule (a pick): the quotient rule (u/v)′ = (u′v − uv′)/v², u = x² + 3, v = x − 1. Confusions: u′/v′ (derivative_apart_card), u′v + uv′ (rule_product_for_quotient).',
        'Inner (a line): v′(x) = 1.',
        'Derive (lines): (2x(x − 1) − (x² + 3))/(x − 1)² = (x² − 2x − 3)/(x − 1)² = (x − 3)(x + 1)/(x − 1)². Confusions: the denominator not squared (den_not_squared), uv′ − u′v (quotient_sign).',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'derivative-meaning'],
      prerequisites: ['quotient-rule'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model quotient at a point, to show what f′ measures; never f',
        },
      ],
    },
    fd3Q2b: {
      hybridOnly: true,
      route: [
        'Variation table. Sign (a pick): (x − 1)² > 0, so f′ has the sign of (x − 3)(x + 1): + outside −1 and 3, − between. Confusions: f′ > 0 because of the square (sign_from_denominator), the trinomial sign inverted (trinomial_sign_inverted).',
        'Values (two lines): f(−1) = −2 and f(3) = 6. Confusion: x left in the denominator, (1 + 3)/2 (den_value_slip).',
        'Ends (a pick): the four limits of 1.b. Confusion: a value written at 1 (value_at_pole).',
        'Table (a pick): double bar at 1, maximum local −2 at −1, minimum local 6 at 3; the maximum is smaller than the minimum because they are on two branches (local_extrema_compare).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'VariationTableBuilder',
          when: 'the table of f after the last pick',
        },
        {
          name: 'FunctionPlot',
          when: 'a model with two turning points on two branches (g(x) = (x² + 16)/x); never f before the table',
        },
      ],
    },
    fd3Q3a: {
      hybridOnly: true,
      route: [
        'Tangent T at A, abscissa 0 (three lines, no pick). Slope: f′(0) = −3.',
        'Value: f(0) = −3.',
        'Line: y = f′(0)(x − 0) + f(0) = −3x − 3. Confusion: the sign inside x − a, y = −3x + 3 (tangent_sign).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model g at another point (g′(7) = 5/9); never f at 0',
        },
      ],
    },
    fd3Q3b1: {
      hybridOnly: true,
      route: [
        'Another point B where the tangent is parallel to T. Rewrite (a pick): parallel means the same coefficient directeur, f′(x) = −3. Confusions: f(x) = −3x − 3 (parallel_as_intersection), f′(x) = 1/3 (parallel_as_perpendicular).',
        'Solve (a chain of ⇔): (x − 3)(x + 1) = −3(x − 1)² ⇔ 4x² − 8x = 0 ⇔ x(x − 2) = 0.',
        'Conclude (a pick): x = 0 is A, x = 2 gives B(2, 7), the only other point. Confusions: x = 0 only (product_zero_one_root), points without ordinate (point_ordinate_missing).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'product-zero'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model with two parallel tangents at two points',
        },
      ],
    },
    fd3Q3b2: {
      hybridOnly: true,
      route: [
        'Tangent T′ at B(2, 7). Slope (a line): f′(2) = −3.',
        'Parallel (a pick): f′(2) = f′(0), so T′ ∥ T. Confusions: T′ = T (parallel_as_same_line), perpendicular (parallel_as_perpendicular).',
        'Value (a line): f(2) = 7. Line: y = −3(x − 2) + 7 = −3x + 13. Confusion: y = −3x + 1 (tangent_sign).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'the same model with its two parallel tangents',
        },
      ],
    },
    fd3Q3c: {
      hybridOnly: true,
      route: [
        'Points with a tangent parallel to the x-axis. Rewrite (a pick): slope 0, f′(x) = 0. Confusions: f(x) = 0 (fd3_axis_cut), f′(x) = 1 (fd3_axis_slope_one).',
        'Solve (one ⇔ line): f′(x) = 0 ⇔ (x − 3)(x + 1) = 0 (a fraction is 0 when its numerator is).',
        'Conclude (a pick): the points (−1, −2) and (3, 6), the extrema of the table. Confusion: only the abscissas, or ordinate 0 (point_ordinate_missing).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'product-zero'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model with an hline at each turning point; never f',
        },
      ],
    },
    fd3Q4a: {
      hybridOnly: true,
      route: [
        'Show f(x) ≥ 6 for x > 1, from the table. Minimum (a pick): on ]1, +∞[ the minimum is f(3) = 6. Confusion: a maximum (sign_arrow_mismatch).',
        'Compare (a relation line): f(x) ≥ f(3) = 6; the claim copied alone is not enough. Confusion: f(x) > 6 (ineq_strict).',
        'Conclude (a pick): for every x > 1, equality only at 3. Confusion: for every x of D_f (fd3_min_whole_domain: f < 0 for x < 1).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'variation-table'],
      prerequisites: ['variation-table'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = x + 16/x with an hline at its minimum 8 (the curve never goes below)',
        },
      ],
    },
    fd3Q4b1: {
      hybridOnly: true,
      route: [
        'Deduce x² + 3 ≥ 6(x − 1) for x > 1. Idea (a pick): x − 1 > 0, multiply f(x) ≥ 6 by it, the sense stays. Confusions: the sense flipped (fd3_sense_flip), one side only (fd3_one_side).',
        'Compare (a relation line): x² + 3 = f(x)(x − 1) ≥ 6(x − 1).',
        'Conclude (a pick): for every x > 1, equality only at 3.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the same model h(x) = x + 16/x: above stays above after multiplying by a positive',
        },
      ],
    },
    fd3Q4b2: {
      hybridOnly: true,
      route: [
        'The same inequality directly. Rewrite (lines): x² + 3 − 6(x − 1) = x² + 3 − 6x + 6 = x² − 6x + 9 = (x − 3)². Confusion: −6(x − 1) = −6x − 6 (fd3_minus_bracket).',
        'Compare (a relation line): (x − 3)² ≥ 0. Confusion: a square negative (fd3_square_sign).',
        'Conclude (a pick): true for every real x, so for x > 1.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model (x − 2)² touching the axis at one point',
        },
      ],
    },
  },
  '3s-probabilites-ex3': {
    pb3q1a: {
      hybridOnly: true,
      route: [
        'Three sweets drawn SIMULTANEOUSLY from 9 (4 mint, 3 lemon, 2 orange): a draw is a group, order does not count. The read word is « simultanément ».',
        'Kind (card kind, a pick): groups, no order, no repeat. Stages (card stages, a pick): the ordered choices 9 × 8 × 7, then divide by the 3! orders of one group.',
        'Product (card product): card(Ω) = C(9,3) = 9 × 8 × 7 / (3 × 2 × 1). Confusions: 9 × 8 × 7 kept (drop_division), 9³ (repeats_allowed).',
        'Never first: the division by 3!, or the number.',
      ],
      notationAfter: null,
      skills: ['simultaneous-draw', 'combinations-count', 'sample-space'],
      prerequisites: ['multiplication-principle'],
      components: [
        {
          name: 'GroupBoxes',
          when: '4 balls, 2 drawn, show_all: each group appears once, whatever the order.',
        },
        {
          name: 'OutcomeSpace',
          when: 'a small urn drawn simultaneously, to count the cells and see card(Ω).',
        },
      ],
    },
    pb3q1bA: {
      hybridOnly: true,
      route: [
        'A: the three sweets have the same flavour. Total (card total): card(Ω) from 1.a, he may write it again.',
        'Fav (card fav): three mint OR three lemon, disjoint cases added: C(4,3) + C(3,3). Then the pick p_orange: three orange is impossible (only two in the box). Confusions: an orange case added (ball_drawn_twice), the cases multiplied (multiplies_paths).',
        'Ratio (card ratio): p(A) = card(A)/card(Ω), simplified. Confusion: the fraction upside down (swap_numerator_denominator).',
        'Never first: why orange gives no draw, or the sum.',
      ],
      notationAfter: null,
      skills: ['event-as-set', 'combinations-count', 'probability-by-counting'],
      prerequisites: ['simultaneous-draw', 'equiprobability'],
      components: [
        {
          name: 'OutcomeSpace',
          when: 'simultaneous, coloured by the all_equal event: the coloured cells are of two sorts, count each and add.',
        },
        {
          name: 'Urn',
          when: 'when he doubts orange: two orange balls cannot give three.',
        },
      ],
    },
    pb3q1bB: {
      hybridOnly: true,
      route: [
        'B: one sweet of each flavour. Total (card total) as in 1.a.',
        'Fav (card fav): one mint × one lemon × one orange = 4 × 3 × 2, no division (each sweet is of a different flavour). Confusions: dividing by the orders as in 1.a, adding the counts.',
        'Ratio (card ratio): p(B) = card(B)/card(Ω), simplified. Confusion: dividing by the ordered draws of 2.a (ordered_instead_of_groups).',
        'Never first: that there is no division.',
      ],
      notationAfter: null,
      skills: [
        'event-as-set',
        'multiplication-principle',
        'probability-by-counting',
      ],
      prerequisites: ['combinations-count'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'one stage per flavour: a mint, then a lemon, then an orange; the product appears.',
        },
        {
          name: 'OutcomeSpace',
          when: 'simultaneous, exactly one red coloured, on a small urn.',
        },
      ],
    },
    pb3q1bC: {
      hybridOnly: true,
      route: [
        'C: at least one mint. Total (card total) as in 1.a.',
        'Fav (card fav): the contrary « no mint » = three among the 5 others, C(5,3); card(C) = card(Ω) − C(5,3). This is the idea of the question: never say it first.',
        'Ratio (card ratio): p(C), simplified. Confusions: the contrary given as the answer (forgot_one_minus on the ratio, forgot_to_subtract on the count).',
      ],
      notationAfter: null,
      skills: ['complement-event', 'au-moins-un', 'combinations-count'],
      prerequisites: ['probability-by-counting'],
      components: [
        {
          name: 'ComplementView',
          when: 'from_complement, simultaneous: the light cells are « no red », the rest is « at least one ».',
        },
      ],
    },
    pb3q1bD: {
      hybridOnly: true,
      route: [
        'D: exactly two mint. Total (card total) as in 1.a.',
        'Fav (card fav): two mint among 4, C(4,2), and the third among the 5 non-mint: C(4,2) × 5. Confusions: the third among all 9 (rest_among_all), the third forgotten (rest_forgotten).',
        'Ratio (card ratio): p(D), simplified. It comes back in 2.c.',
      ],
      notationAfter: null,
      skills: ['event-as-set', 'combinations-count', 'probability-by-counting'],
      prerequisites: ['multiplication-principle'],
      components: [
        {
          name: 'OutcomeSpace',
          when: 'simultaneous, value_eq(count of red, 2) coloured: each coloured cell is two red and one black.',
        },
      ],
    },
    pb3q2a: {
      hybridOnly: true,
      route: [
        'Now SUCCESSIVELY and WITHOUT replacement: order counts, a sweet drawn stays out. The read words are « successivement » and « sans remise ».',
        'Kind (card kind, a pick): ordered, no return. Stages (card stages, a pick): 9, then 8, then 7.',
        'Product (card product): card(Ω) = A(9,3) = 9 × 8 × 7. Confusions: 9³ (repeats_allowed), dividing by 3! (order_ignored).',
      ],
      notationAfter: null,
      skills: [
        'ordering-vs-choosing',
        'multiplication-principle',
        'sample-space',
      ],
      prerequisites: ['counting-principle'],
      components: [
        {
          name: 'SlotsPattern',
          when: 'three places, free: one fewer choice at each place.',
        },
        {
          name: 'OutcomeSpace',
          when: 'ordered, 2 drawn: red then black and black then red are two cells.',
        },
      ],
    },
    pb3q2b: {
      hybridOnly: true,
      route: [
        'E: mint, then lemon, then lemon, in that order. Kind (card kind, a pick) as in 2.a.',
        'First (card first): the choices place by place, 4 × 3 × 2 (the second lemon has one fewer). Product (card product): that product. Confusions: the same lemon count twice (colour_not_removed), nine for the first (rest_among_all).',
        'Ratio (card ratio): over the ordered total of 2.a. Confusion: over the simultaneous total of 1.a (ordered_instead_of_groups).',
      ],
      notationAfter: null,
      skills: [
        'multiplication-principle',
        'ordering-vs-choosing',
        'probability-by-counting',
      ],
      prerequisites: ['event-as-set'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'place by place: a red first, then a black.',
        },
        {
          name: 'OutcomeSpace',
          when: 'ordered, at_position(1, red) coloured.',
        },
      ],
    },
    pb3q2c: {
      hybridOnly: true,
      route: [
        'F: exactly two mint, ordered. Total (card total): A(9,3) from 2.a.',
        'Fav (card fav): the non-mint sweet takes one of 3 places; for each, 4 × 3 for the two mints in order and 5 for it: 3 × 4 × 3 × 5. Confusion: the places forgotten (4 × 3 × 5): the board does not name this one, it goes to the AI.',
        'Ratio (card ratio), then the pick p_vs: p(F) = p(D). The order multiplies the numerator and the denominator by the same 3! when the event does not speak of places. Confusion: « more draws, so bigger » (order_ignored on the pick).',
      ],
      notationAfter: null,
      skills: [
        'multiplication-principle',
        'ordering-vs-choosing',
        'probability-by-counting',
      ],
      prerequisites: ['combinations-count'],
      components: [
        {
          name: 'OutcomeSpace',
          when: 'the same small urn simultaneous then ordered, both red coloured: each cell doubles, the fraction stays.',
        },
      ],
    },
    pb3q2d: {
      hybridOnly: true,
      route: [
        'G: the third sweet is orange. Kind (card kind, a pick) as in 2.a.',
        'First (card first): start with the imposed place, 2 orange. Rest (card rest): the first and second among the 8 left, 8 × 7. Confusion: the rest among all 9 (rest_among_all).',
        'Product (card product): 2 × 8 × 7. Ratio (card ratio): over A(9,3). The result equals 2/9, the chance of orange on any single place.',
        'Never first: to start with the third place.',
      ],
      notationAfter: null,
      skills: [
        'multiplication-principle',
        'ordering-vs-choosing',
        'probability-by-counting',
      ],
      prerequisites: ['counting-principle'],
      components: [
        {
          name: 'OutcomeSpace',
          when: 'ordered, at_position(1, red) coloured: the imposed place first, the other among the rest.',
        },
      ],
    },
    pb3q3a: {
      hybridOnly: true,
      route: [
        'Now successively WITH replacement: order counts, the sweet goes back, the box never changes. The read words are « avec remise ».',
        'Kind (card kind, a pick): ordered, return. Stages (card stages, a pick): 9, 9, 9.',
        'Product (card product): card(Ω) = 9³. Confusions: 3⁹ (base_exponent_swapped), 9 × 3 (adds_stages), 9 × 8 × 7 (removal_assumed).',
      ],
      notationAfter: null,
      skills: [
        'ordering-vs-choosing',
        'multiplication-principle',
        'sample-space',
      ],
      prerequisites: ['counting-principle'],
      components: [
        {
          name: 'OutcomeSpace',
          when: 'ordered_with_replacement, 2 drawn: the cells (A, A) exist only with replacement.',
        },
      ],
    },
    pb3q3b: {
      hybridOnly: true,
      route: [
        'H: three mint. Independent (card independent, a pick): the box is the same at each draw.',
        "Win (card win): p(mint) = 4/9 at one draw. Branch (card branch): (4/9) × (4/9) × (4/9). Confusions: the non-mint 5/9 used (swaps_success_failure, this exercise's own entry), the draws added (adds_instead_of_multiplies).",
        'Counting gives the same: 4³ / 9³.',
      ],
      notationAfter: null,
      skills: [
        'probability-tree',
        'multiplication-principle',
        'equiprobability',
      ],
      prerequisites: ['probability-by-counting'],
      components: [
        {
          name: 'ProbabilityTree',
          when: 'two levels, the same fractions on each level, the red-red path marked.',
        },
      ],
    },
    pb3q3c: {
      hybridOnly: true,
      route: [
        'I: at least one orange. Kind (card kind, a pick) as in 3.a.',
        'None (card none): no orange at any draw, 7 choices each time: 7³. Confusion: 7 × 6 × 5 (removal_assumed). This is the idea of the question: never say it first.',
        'Subtract (card subtract): 9³ − 7³. Confusion: 7³ given as the answer (forgot_to_subtract). Ratio (card ratio): over 9³.',
      ],
      notationAfter: null,
      skills: ['complement-event', 'au-moins-un', 'multiplication-principle'],
      prerequisites: ['probability-by-counting'],
      components: [
        {
          name: 'ComplementView',
          when: 'from_complement, ordered_with_replacement: the light cells have no red.',
        },
      ],
    },
  },
  '3s-asymptotes-ex4': {
    as4Q1a: {
      hybridOnly: true,
      route: [
        '−3x³ + x − 4 at +∞: −3x³ → −∞ and x → +∞, a forme indéterminée. Rewrite (card rewrite, a lim line): factorise by x³: x³(−3 + 1/x² − 4/x³).',
        'Limit (card limit): the bracket → −3 and x³ → +∞, so −∞. Confusion: +∞, the sign of −3 lost (leading_sign).',
        'Meaning (card interpret, a pick): the curve goes down to −∞ on the right; no horizontal asymptote.',
        'Never first: −∞.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the meaning pick: expr:-3x^3+x-4 on [−1, 3], the right branch falling; no asymptote marker.' },
      ],
    },
    as4Q1b: {
      hybridOnly: true,
      route: [
        '(2x² − x + 1)/(x² + 3) at −∞ is ∞/∞. Rewrite (card rewrite, a lim line): factorise x² top and bottom: (2 − 1/x + 1/x²)/(1 + 3/x²). Confusion: ∞/∞ = 1 (fi_as_one).',
        'Limit (card limit): the small fractions → 0, so 2/1 = 2.',
        'Meaning (card interpret, the paper\'s question 2 for 1.b): y = 2 is a horizontal asymptote at −∞. Confusion: a vertical line (interpretation_misplaced).',
        'Never first: 2.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'with the meaning: the fraction on [−14, −1] with an hline marker at y = 2.' },
      ],
    },
    as4Q1c: {
      hybridOnly: true,
      route: [
        '(x + 5)/(x² − 1) at +∞ is ∞/∞. Rewrite (card rewrite, a lim line): factorise x², the degree of the bottom: (1/x + 5/x²)/(1 − 1/x²). Confusion: ∞/∞ = 1 (fi_as_one).',
        'Limit (card limit): the top → 0 and the bottom → 1, so 0: the bottom grows faster.',
        'Meaning (card interpret, the paper\'s question 2 for 1.c): y = 0, the x-axis, is a horizontal asymptote at +∞.',
        'Never first: 0.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'with the meaning: the fraction on [2, 16] with an hline marker at y = 0.' },
      ],
    },
    as4Q1d1: {
      hybridOnly: true,
      route: [
        '(3x − 1)/(x + 2) as x → −2 from the left. Signs (card rewrite, a pick): the top → −7 (negative), the bottom → 0⁻; no forme indéterminée.',
        'Limit (card limit, a lim line): negative over 0⁻ gives +∞. Confusion: −∞, the sign of the top or of 0⁻ forgotten (inf_sign).',
        'Meaning (card interpret, a pick): the curve climbs to +∞ just left of −2.',
        'Never first: +∞.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'limit-at-infinity'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'after the meaning pick: the fraction on [−8, 4] with a vline marker at x = −2.' },
      ],
    },
    as4Q1d2: {
      hybridOnly: true,
      route: [
        'The same fraction as x → −2 from the right. Signs (card rewrite, a pick): the top → −7, the bottom → 0⁺.',
        'Limit (card limit, a lim line): negative over 0⁺ gives −∞. Confusion: +∞ (inf_sign).',
        'Meaning (card interpret, the paper\'s question 2 for 1.d): x = −2 is a vertical asymptote, from both sides (1.d1 and 1.d2).',
        'Never first: −∞.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'with the meaning: the fraction on [−8, 4] with a vline marker at x = −2.' },
      ],
    },
    as4Q1e: {
      hybridOnly: true,
      route: [
        '√(x² + 1) − x at +∞ is +∞ − ∞. Rewrite (card rewrite, a lim line): multiply and divide by the quantité conjuguée √(x² + 1) + x: 1/(√(x² + 1) + x).',
        'Limit (card limit): the bottom → +∞, so 0. Confusion: √(x² + 1) read as x + 1, giving 1 (sqrt_split_lim).',
        'Meaning (card interpret, a pick): the vertical gap between the curve of √(x² + 1) and the line y = x tends to 0, so y = x is an asymptote at +∞. Confusion: y = 0 (interpretation_misplaced).',
        'Never first: 0.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'FunctionPlot', when: 'after the meaning pick: expr:sqrt(x^2+1) on [0, 6]; the component does not draw y = x, describe it.' },
      ],
    },
    as4Q3a1: {
      hybridOnly: true,
      route: [
        'f(x) = (2x − 1)/(x − 3) at −∞ is ∞/∞. Rewrite (card rewrite, a lim line): factorise x: (2 − 1/x)/(1 − 3/x). Confusion: ∞/∞ = 1 (fi_as_one).',
        'Limit (card limit): 2/1 = 2.',
        'Meaning (card interpret, a pick): y = 2 is a horizontal asymptote at −∞.',
        'Never first: 2.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'with the meaning: f on [−20, −1] with an hline marker at y = 2.' },
      ],
    },
    as4Q3a2: {
      hybridOnly: true,
      route: [
        'f at +∞: the same rewrite, (2 − 1/x)/(1 − 3/x) → 2. Confusion: 1 (fi_as_one).',
        'Meaning (card interpret, «En déduire les asymptotes»): y = 2 is a horizontal asymptote at −∞ and at +∞.',
        'Never first: 2.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'with the meaning: f on [5, 24] with an hline marker at y = 2.' },
      ],
    },
    as4Q3a3: {
      hybridOnly: true,
      route: [
        'f as x → 3 from the left. Signs (card rewrite, a pick): the top → 5 (positive), the bottom → 0⁻.',
        'Limit (card limit, a lim line): positive over 0⁻ gives −∞. Confusion: +∞ (inf_sign).',
        'Meaning (card interpret, a pick): the curve goes down to −∞ just left of 3.',
        'Never first: −∞.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'limit-at-infinity'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'after the meaning pick: f on [−3, 9] with a vline marker at x = 3.' },
      ],
    },
    as4Q3a4: {
      hybridOnly: true,
      route: [
        'f as x → 3 from the right. Signs (card rewrite, a pick): the top → 5, the bottom → 0⁺.',
        'Limit (card limit, a lim line): positive over 0⁺ gives +∞. Confusion: −∞ (inf_sign).',
        'Meaning (card interpret, «En déduire les asymptotes»): x = 3 is a vertical asymptote.',
        'Never first: +∞.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'with the meaning: f on [−3, 9] with a vline marker at x = 3.' },
      ],
    },
    as4Q3b1: {
      hybridOnly: true,
      route: [
        'Show f(x) − 2 = 5/(x − 3) for x ≠ 3. Idea (card idea, a pick): start from f(x) − 2 and write 2 = 2(x − 3)/(x − 3). Confusions: subtracting 2 from the top only (sub_top_only); starting from the target (start_from_target).',
        'Rewrite (card rewrite, a line): (2x − 1 − 2(x − 3))/(x − 3) = (2x − 1 − 2x + 6)/(x − 3) = 5/(x − 3). Confusion: −2(x − 3) as −2x − 6, giving −7/(x − 3) (minus_distrib).',
        'Conclusion (card conclude, a pick): for every x ≠ 3. Confusions: «for every real» (pole_forgotten); f(x) = 5/(x − 3) (minus_two_dropped).',
        'Never first: the top 5. A numeric check at x = 4 helps: f(4) − 2 = 5 = 5/1.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [],
    },
    as4Q3b2: {
      hybridOnly: true,
      route: [
        'Position of 𝒞 and y = 2. Difference (card rewrite, a pick): read the sign of f(x) − 2 = 5/(x − 3). Confusions: the sign of f(x) alone (position_sign_of_f); «the top is positive so always positive» (den_sign_ignored).',
        'Solve (card solve, a chain of ⇔): 5/(x − 3) > 0 ⇔ x − 3 > 0 ⇔ x > 3.',
        'Conclusion (card conclude, a pick): 𝒞 above y = 2 on ]3 ; +∞[, below on ]−∞ ; 3[, no common point. Confusions: above and below swapped (position_reversed); meeting at 3 (meet_at_pole).',
        'Never first: the two intervals.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'after the conclusion: f on [−7, 13] with a vline marker at x = 3 and an hline marker at y = 2.' },
      ],
    },
  },
  '3s-continuite-ex2': {
    /*
     * 3ème Sc. exp. / Maths, continuité (docs/exercises/3S-CONTINUITE-EX2.md).
     * f(x) = x³ + x − 1 on ℝ; α ≈ 0,68 with f(α) = 0, β ≈ 1,52 with
     * f(β) = 4. Hybrid lesson only; the engine computes and judges every
     * value. Never show f's own values as a model: draw another polynomial.
     */
    ct2Q1: {
      hybridOnly: true,
      route: [
        'f is continuous on ℝ. Three picks: f is a polynomial (k_poly; ct2_poly_as_quotient if he takes it for a quotient), a polynomial is continuous on ℝ (k_all; ct2_cont_where_positive for «only where f ≥ 0»), conclusion (k_ok; «compute every limit» is the wrong card).',
        'No limits and no values here: the kind of function is the whole reason.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion'],
      prerequisites: [],
      components: [
        { name: 'FunctionPlot', when: 'an own polynomial drawn without lifting the pen, e.g. fn expr:x^3-3x on [−2.5, 2.5]' },
      ],
    },
    ct2Q2: {
      hybridOnly: true,
      route: [
        'f is strictly increasing on ℝ. Three picks: x ↦ x³ strictly increasing on ℝ (k_ok; ct2_cube_positive «x³ > 0», ct2_cube_like_square), x ↦ x − 1 strictly increasing, its coefficient 1 > 0 (k_ok; ct2_affine_constant_sign reads the −1 as the slope), the sum of two strictly increasing functions is strictly increasing (k_ok; ct2_sum_monotony «nothing can be said», comparing two values is not a proof).',
        'No derivative here: this chapter comes before «Dérivabilité».',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: [],
      components: [
        { name: 'FunctionPlot', when: 'own curves one after the other: fn expr:x^3, then the line fn expr:6x-11, then their kind of sum fn expr:x^3+2x, each rising from left to right' },
      ],
    },
    ct2Q3a1: {
      hybridOnly: true,
      route: [
        'f(0). Pick k_all: replace x by 0 everywhere (mut.x_not_replaced if in one term only; ct2_power_as_product reads x³ as 3x).',
        'Line: the value node, f(0) = −1 (ct2_value_at_zero_is_zero «f(0) = 0», ct2_forgot_term drops the −1). Pick k_neg: f(0) is negative.',
      ],
      notationAfter: null,
      skills: ['order-of-operations'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'an own curve and the height of one point, e.g. fn expr:x^3-2x+8 on [−3, 3]' },
      ],
    },
    ct2Q3a2: {
      hybridOnly: true,
      route: [
        'f(1). Pick k_all, line: the value node, f(1) = 1 (same slips as f(0): x replaced in one term only, x³ read as 3x, a term forgotten). Pick k_pos: f(1) is positive.',
        'Sets up 3.b: f(0) and f(1) of opposite signs.',
      ],
      notationAfter: null,
      skills: ['order-of-operations'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'the same own curve fn expr:x^3-2x+8, another point' },
      ],
    },
    ct2Q3b: {
      hybridOnly: true,
      route: [
        'f(x) = 0 has one solution α in ℝ, and 0 < α < 1. Pick k_ok (card tvi): continuous + change of sign gives a solution, strictly increasing gives only one, on all ℝ. Confusions: change of sign alone for uniqueness (k_signs, ct2_tvi_gives_unique), monotony alone for existence (k_incr, ct2_increasing_gives_root).',
        'Lines (card signs, then frame): f(0) < 0, f(1) > 0 (the signs node), then 0 < α < 1 (the alpha node). Pick k_one: one solution, between 0 and 1. Confusions: α = 0,5 (ct2_alpha_midpoint), α a bound (ct2_bounds_as_solutions).',
        'Never first: the interval [0, 1].',
      ],
      notationAfter: null,
      skills: ['ivt-encadrement', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'an own curve crossing the axis once, fn expr:x^3+3x-20 on [1.5, 3.5] with colorBySign' },
      ],
    },
    ct2Q4: {
      hybridOnly: true,
      route: [
        'Sign of f(x). Three picks: f strictly increasing and f(α) = 0 (k_ok; a value is not a reason, continuity alone does not give the sign), f(x) < 0 for x < α and f(x) > 0 for x > α (k_ok; ct2_sign_reversed, ct2_sign_from_0_1 changes the sign at 0 or 1), the sign table − 0 + (k_ok).',
        'Then the board shows f itself with colorBySign (the extras frame after the table).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'variation-table'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'in help, an own curve with colorBySign, fn expr:x^3+3x-20 on [1.5, 3.5]; f itself only on the board after the table' },
      ],
    },
    ct2Q5a1: {
      hybridOnly: true,
      route: [
        'f([0, 1]). Three picks: continuous and strictly increasing gives f([0, 1]) = [f(0), f(1)] (k_ok; ct2_image_reversed), f(0) and f(1) from 3.a (k_ok), f([0, 1]) = [−1, 1] (k_ok; ct2_image_open with open brackets, ct2_image_is_interval).',
      ],
      notationAfter: null,
      skills: ['variation-table'],
      prerequisites: ['variation-table'],
      components: [
        { name: 'FunctionPlot', when: 'an own increasing curve, fn expr:x^3+3x on [1.5, 3.5], the image read on the vertical axis' },
      ],
    },
    ct2Q5a2: {
      hybridOnly: true,
      route: [
        'f(−1). Pick k_all, line: the value node, f(−1) = −3. Known wrong: (−1)³ = 1 gives −1 (mut.ct2_odd_power_sign, named at once). Pick k_ok.',
      ],
      notationAfter: null,
      skills: ['order-of-operations'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'an own curve with a point under the axis, fn expr:x^3+3x on [−2, 2]' },
      ],
    },
    ct2Q5a3: {
      hybridOnly: true,
      route: [
        'f(2), then f([−1, 2]). Pick k_all, line: the value node, f(2) = 9. Pick k_ok: f([−1, 2]) = [f(−1), f(2)] = [−3, 9] (k_rev reversed, k_same the interval itself).',
      ],
      notationAfter: null,
      skills: ['order-of-operations'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'the own increasing curve fn expr:x^3+3x, its image on the vertical axis' },
      ],
    },
    ct2Q5b1: {
      hybridOnly: true,
      route: [
        'x³ + x = 5 ⇔ f(x) = 4. Pick k_ok: subtract 1 on both sides (k_one, ct2_one_side: on one side only, giving f(x) = 5). Line: the equiv node, x³ + x = 5 ⇔ x³ + x − 1 = 4. Pick k_ok: it is f(x) = 4 (k_zero: not f(x) = 0).',
      ],
      notationAfter: null,
      skills: ['inequalities'],
      prerequisites: [],
      components: [
        { name: 'FunctionPlot', when: 'an own curve and a horizontal level, fn expr:x^3+2x-3 on [−2, 2.5]' },
      ],
    },
    ct2Q5b2: {
      hybridOnly: true,
      route: [
        'f(x) = 4 has one solution β, and 1 < β < 2. The board works on g(x) = x³ + x − 5 = f(x) − 4. Pick k_ok (card tvi): f(1) = 1 < 4 < 9 = f(2), continuous, strictly increasing, so one solution. Confusions: change of sign alone (k_signs), the old interval [0, 1] (k_old, ct2_wrong_interval).',
        'Lines: g(1) < 0, g(2) > 0, then 1 < β < 2. Pick k_one. Confusions: β = α (k_alpha, ct2_beta_is_alpha), β = 1,5 (ct2_alpha_midpoint).',
      ],
      notationAfter: null,
      skills: ['ivt-encadrement', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'an own curve crossing the axis once, fn expr:x^3+3x-20 on [1.5, 3.5] with colorBySign' },
      ],
    },
  },
  '3s-asymptotes-ex5': {
    as5Q1a1: {
      hybridOnly: true,
      route: [
        'f is piecewise: x + 1 + 2/(x − 1) for x ≤ 0, √(x² + 2x + 4) − 3 for x > 0. Every question names which expression it uses; the commonest slip of the exercise is using the other one.',
        'f(0) (a value line): 0 ≤ 0, so the first expression; the denominator is 0 − 1 = −1, so 2/(0 − 1) = −2 and f(0) = 1 − 2. Confusion: 0 − 1 read as 1, giving 3 (as5_den_sign).',
        'Never first: the value of f(0).',
      ],
      notationAfter: null,
      skills: ['order-of-operations'],
      prerequisites: ['fractions-operations'],
      components: [
        { name: 'FunctionPlot', when: 'after the value: x + 1 + 2/(x − 1) on [−6, 0] with a point at x = 0.' },
      ],
    },
    as5Q1a2: {
      hybridOnly: true,
      route: [
        'Limit at 0 from the left: x < 0, so the first expression; it is rational and x − 1 ≠ 0 near 0, so substitute. Confusion: calling it a forme indéterminée (nothing is 0/0 or ∞ − ∞ here).',
        'Never first: the limit value.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['fractions-operations'],
      components: [
        { name: 'FunctionPlot', when: 'after the limit: x + 1 + 2/(x − 1) on [−6, 0] with a point at x = 0; LimitExplorer from the left if he wants to slide.' },
      ],
    },
    as5Q1a3: {
      hybridOnly: true,
      route: [
        'Limit at 0 from the right: x > 0, so the second expression; substitute: √4 − 3. Confusion: the root forgotten or the sign lost, giving −5 (as5_sqrt_minus).',
        'Never first: the limit value.',
      ],
      notationAfter: null,
      skills: ['order-of-operations'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'after the limit: √(x² + 2x + 4) − 3 on [0, 4] with a point at x = 0.' },
      ],
    },
    as5Q1b: {
      hybridOnly: true,
      route: [
        'Continuity at 0 (picks): compare the two one-sided limits found in 1.a, they are equal, so f has a limit at 0, and it equals f(0). Confusions: one side is enough; «two expressions, so no limit».',
        'Never first: «f is continuous at 0».',
      ],
      notationAfter: null,
      skills: ['writing-conclusion'],
      prerequisites: ['algebraic-fractions'],
      components: [],
    },
    as5Q2a: {
      hybridOnly: true,
      route: [
        'Limit at −∞, first expression: x + 1 → −∞ and 2/(x − 1) → 0; not a forme indéterminée. Confusion: the fraction «goes to infinity» because its denominator does.',
        'Never first: −∞.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the limit: x + 1 + 2/(x − 1) on [−30, 0], the curve going down on the left.' },
      ],
    },
    as5Q2b1: {
      hybridOnly: true,
      route: [
        'Δ : y = x + 1 at −∞: write f(x) − (x + 1) = 2/(x − 1), then its limit at −∞. Confusion: the numerator 2 taken as the limit (as5_numerator_limit).',
        'Conclusion: the limit of the difference is 0, so Δ is an asymptote to 𝒞 at −∞.',
        'Never first: the limit of the difference.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the conclusion: 2/(x − 1) on [−30, 0] with an hline asymptote marker at y = 0.' },
      ],
    },
    as5Q2b2: {
      hybridOnly: true,
      route: [
        'Position of 𝒞 and Δ on ]−∞, 0]: the sign of f(x) − (x + 1) = 2/(x − 1); x − 1 < 0 there, so the difference is negative. Confusion: «negative means above».',
        'Conclusion (a pick): 𝒞 is below Δ.',
        'Never first: below.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'after the conclusion: 2/(x − 1) on [−30, 0] with colorBySign.' },
      ],
    },
    as5Q3a: {
      hybridOnly: true,
      route: [
        'Limit at +∞, second expression: x² + 2x + 4 → +∞, so the root → +∞, and minus 3 changes nothing. Not a forme indéterminée.',
        'Never first: +∞.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the limit: √(x² + 2x + 4) − 3 on [0, 30].' },
      ],
    },
    as5Q3b: {
      hybridOnly: true,
      route: [
        'Show f(x) − (x − 2) = 3/(√(x² + 2x + 4) + x + 1) for x > 0. First f(x) − (x − 2) = √(x² + 2x + 4) − (x + 1).',
        'Multiply and divide by the conjugate √(x² + 2x + 4) + x + 1, which is positive for x > 0; the numerator becomes (x² + 2x + 4) − (x + 1)². Confusions: squaring the difference; (x + 1)² written x² + 1, giving (2x + 3) on top (as5_square_sum).',
        'If he is stuck, a number helps: (√13 − 3)(√13 + 3) = 13 − 9.',
        'Never first: the top 3.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'distributivity'],
      prerequisites: ['distributivity'],
      components: [],
    },
    as5Q3c1: {
      hybridOnly: true,
      route: [
        'Δ′ : y = x − 2 at +∞: use 3.b; the denominator is a sum that → +∞, so 3 over it → 0. Confusion: the numerator 3 taken as the limit (as5_numerator_limit).',
        'Conclusion: Δ′ is an asymptote to 𝒞 at +∞.',
        'Never first: the limit of the difference.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the conclusion: 3/(√(x² + 2x + 4) + x + 1) on [0, 30] with an hline asymptote marker at y = 0.' },
      ],
    },
    as5Q3c2: {
      hybridOnly: true,
      route: [
        'Position of 𝒞 and Δ′ on ]0, +∞[: by 3.b the difference has a positive top and a positive bottom, so it is positive.',
        'Conclusion (a pick): 𝒞 is above Δ′. Confusion: above and below swapped.',
        'Never first: above.',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'after the conclusion: 3/(√(x² + 2x + 4) + x + 1) on [0, 30] with colorBySign.' },
      ],
    },
    as5Q4a1: {
      hybridOnly: true,
      route: [
        'f(x)/x at +∞: ∞/∞, a forme indéterminée. For x > 0, √(x² + 2x + 4) = x√(1 + 2/x + 4/x²), then divide by x. Confusion: «f → +∞ so f(x)/x → +∞» (as5_ratio_inf).',
        'Never first: the limit value.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the limit: f(x)/x on [1, 60] with an hline asymptote marker at the limit.' },
      ],
    },
    as5Q4a2: {
      hybridOnly: true,
      route: [
        'f(x) − x at +∞: reuse 3.b: f(x) − x = 3/(√(x² + 2x + 4) + x + 1) − 2. Confusions: the −2 dropped, giving 0 (as5_constant_lost); calling −2 a slope.',
        'Never first: the limit value.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'algebraic-fractions'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the limit: f(x) − x on [1, 60] with an hline asymptote marker at the limit.' },
      ],
    },
    as5Q4a3: {
      hybridOnly: true,
      route: [
        'f(x)/x at −∞, first expression: divide each term by x: 1 + 1/x + 2/(x(x − 1)). Confusion: «f → −∞ so f(x)/x → −∞» (as5_ratio_inf).',
        'Never first: the limit value.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the limit: f(x)/x on [−60, −1] with an hline asymptote marker at the limit.' },
      ],
    },
    as5Q4a4: {
      hybridOnly: true,
      route: [
        'f(x) − x at −∞: 1 + 2/(x − 1), the fraction → 0. Confusion: the constant lost, giving 0 (as5_constant_lost).',
        'Never first: the limit value.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the limit: f(x) − x on [−60, −1] with an hline asymptote marker at the limit.' },
      ],
    },
    as5Q4b: {
      hybridOnly: true,
      route: [
        'Compare the four limits of 4.a (picks): the same a on both sides, a different b, so two parallel distinct asymptotes, and they are Δ and Δ′ found in 2 and 3. Confusions: the sides swapped; a finite f(x)/x read as a horizontal asymptote.',
        'Never first: «parallel and distinct».',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'writing-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [],
    },
    as5Q5a: {
      hybridOnly: true,
      route: [
        'f(x) = 0 on ]−∞, 0], first expression: x − 1 ≠ 0, multiply by it: (x + 1)(x − 1) + 2 = 0, that is x² + 1 = 0. Confusions: x² = 1 (the sign of the 1 lost); keeping −1 «because it is in the interval» without checking.',
        'Conclusion (a pick): no solution on ]−∞, 0].',
        'Never first: «no solution».',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'writing-conclusion'],
      prerequisites: ['distributivity'],
      components: [
        { name: 'FunctionPlot', when: 'after the conclusion: x + 1 + 2/(x − 1) on [−6, 0] with an hline at y = 0; the curve stays below the axis.' },
      ],
    },
    as5Q5b: {
      hybridOnly: true,
      route: [
        'f(x) = 0 on ]0, +∞[, second expression: isolate the root, √(x² + 2x + 4) = 3; both sides ≥ 0, so square: x² + 2x − 5 = 0, roots −1 ± √6.',
        'Conclusion (a pick): keep only the positive root. Confusions: keeping both roots (−1 − √6 is on the other expression side); squaring before isolating the root.',
        'Never first: the solution.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-domain-check'],
      prerequisites: ['distributivity'],
      components: [
        { name: 'FunctionPlot', when: 'after the conclusion: √(x² + 2x + 4) − 3 on [0, 4] with an hline at y = 0 and a vline at the root.' },
      ],
    },
  },
  '3s-m-asymptotes-ex6': {
    as6Q1a: {
      hybridOnly: true,
      route: [
        'f(x) = √(x² + x + 1) + x. Complete the square: x² + x + 1 = (x + 1/2)² + 3/4; a square is ≥ 0, so the sum is ≥ 3/4 > 0, hence f is defined and continuous on ℝ.',
        'Confusion: (x + 1/2)² + 1, forgetting the 1/4 already inside the square (as6_square_constant).',
        'Never first: the canonical form.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['distributivity', 'fractions-operations'],
      components: [
        { name: 'FunctionPlot', when: 'after the conclusion: x² + x + 1 on [−3, 2]; the parabola never reaches the x-axis.' },
      ],
    },
    as6Q1b: {
      hybridOnly: true,
      route: [
        '√(x² + x + 1) > |x + 1/2|: write |x + 1/2| = √((x + 1/2)²); under the root on the left there is 3/4 more, and the root is strictly increasing, so the inequality is strict for every real x.',
        'Confusions: |x + 1/2| = x + 1/2 (false when the bracket is negative), or (x + 1/2)² with no root; writing ≥ instead of >.',
        'Never first: the comparison of the two roots.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'after the conclusion: √(x² + x + 1) − |x + 1/2| on [−6, 5]; always above the axis, never touching it.' },
      ],
    },
    as6Q2a: {
      hybridOnly: true,
      route: [
        'Limit of f at +∞: √(x² + x + 1) → +∞ and x → +∞, so (+∞) + (+∞) = +∞; no forme indéterminée here.',
        'Interpretation (a pick): an infinite limit gives no horizontal asymptote at +∞. Confusions: calling it a forme indéterminée, or a horizontal asymptote.',
        'Never first: the limit value.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['forme-indeterminee'],
      components: [
        { name: 'FunctionPlot', when: 'after the interpretation: f on [−1, 8]; the curve climbs without stopping.' },
      ],
    },
    as6Q2b: {
      hybridOnly: true,
      route: [
        'f(x) − (2x + 1/2) = √(x² + x + 1) − (x + 1/2). The sum √(x² + x + 1) + x + 1/2 is > 0 by 1.b (the root beats |x + 1/2| ≥ −(x + 1/2)), so multiply and divide by it; the top is x² + x + 1 − (x + 1/2)² = 3/4.',
        'Conclusion (a pick): true for every real x. Confusions: squaring the difference, a plus between the squares (as6_conj_plus), excluding x = −1/2.',
        'Never first: the numerator 3/4.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'writing-domain-check'],
      prerequisites: ['distributivity', 'powers-rules'],
      components: [],
    },
    as6Q2c: {
      hybridOnly: true,
      route: [
        'Δ : y = 2x + 1/2 at +∞: by 2.b, f(x) − (2x + 1/2) = (3/4)/(√(x² + x + 1) + x + 1/2); the bottom → +∞, so the difference → 0 and Δ is an oblique asymptote.',
        'Position (a pick): the fraction is positive for every x, so 𝒞 is above Δ on ℝ. Confusion: taking the numerator 3/4 as the limit (as6_numerator_limit).',
        'Never first: the limit 0 or the position.',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'sign-of-product'],
      prerequisites: ['limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'after the position: f(x) − (2x + 1/2) on [−4, 12]; always positive and tending to 0.' },
      ],
    },
    as6Q3a: {
      hybridOnly: true,
      route: [
        'For x < 0: multiply and divide by √(x² + x + 1) − x (the conjugate), top x + 1; then √(x² + x + 1) = −x·√(1 + 1/x + 1/x²) because x < 0, and divide top and bottom by x.',
        'Confusions: √(x²) = x, losing the minus (as6_abs_forgotten); stating the result for x > 0.',
        'Never first: the final form.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'forme-indeterminee'],
      prerequisites: ['powers-rules', 'distributivity'],
      components: [],
    },
    as6Q3b: {
      hybridOnly: true,
      route: [
        'Limit at −∞: the first writing is (+∞) + (−∞), a forme indéterminée; the 3.a form gives (1 + 0)/(−1 − 1) = −1/2.',
        'Interpretation (a pick): y = −1/2 is a horizontal asymptote at −∞ only. Confusions: 0, +1/2 (sign lost, as6_half_sign), valid at +∞ too, or vertical.',
        'Never first: the limit value.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['forme-indeterminee', 'fractions-operations'],
      components: [
        { name: 'FunctionPlot', when: 'after the interpretation: f on [−20, 2]; the curve flattens towards y = −1/2 on the left.' },
      ],
    },
    as6Q3c: {
      hybridOnly: true,
      route: [
        'f(x) + 1/2 = √((x + 1/2)² + 3/4) + (x + 1/2) > |x + 1/2| + (x + 1/2) ≥ 0, because |a| + a ≥ 0 for every a.',
        'Position (a pick): 𝒞 is above the line y = −1/2 on ℝ. Confusions: «below», «cuts the line far left», reading the position from the limit alone.',
        'Never first: the sign of f(x) + 1/2.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'asymptote-interpretation'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'after the position: f on [−15, 2] with an hline at y = −1/2; the curve stays above it.' },
      ],
    },
    as6Q4a: {
      hybridOnly: true,
      route: [
        'g(x) = x·f(x). For x ≠ 0, g(x)/x = f(x) = √(x² + x + 1) + x, and f → +∞ at +∞ by 2.a, so g(x)/x → +∞.',
        'Interpretation (a pick): a parabolic branch of direction (Oy) at +∞. Confusions: an oblique asymptote, direction (Ox), dividing f(x) by x again.',
        'Never first: the limit of g(x)/x.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'FunctionPlot', when: 'after the interpretation: g on [−1, 6]; it climbs faster than any line.' },
      ],
    },
    as6Q4b: {
      hybridOnly: true,
      route: [
        'g(x) + x/2 = x(√(x² + x + 1) + x + 1/2); multiply and divide by √(x² + x + 1) − x − 1/2, which is > 0 by 1.b (the root beats |x + 1/2| ≥ x + 1/2); the top becomes (3/4)x.',
        'Conclusion (a pick): true for every real x. Confusions: a plus between the squares (as6_conj_plus), excluding x = 0 (x is on top, not below).',
        'Never first: the top (3/4)x.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'writing-domain-check'],
      prerequisites: ['distributivity', 'powers-rules'],
      components: [],
    },
    as6Q4c: {
      hybridOnly: true,
      route: [
        'For x < 0, divide top and bottom of (3/4)x/(√(x² + x + 1) − x − 1/2) by x, with √(x² + x + 1) = −x·√(1 + 1/x + 1/x²): the bottom → −1 − 1 = −2, so the limit is (3/4)/(−2) = −3/8.',
        'Interpretation (a pick): g(x) − (−x/2 − 3/8) → 0, so y = −x/2 − 3/8 is an oblique asymptote at −∞. Confusions: +3/8 (as6_half_sign), y = −3/8 horizontal, y = −x/2 without the constant.',
        'Never first: the limit value.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['forme-indeterminee', 'fractions-operations'],
      components: [
        { name: 'FunctionPlot', when: 'after the interpretation: g(x) + x/2 on [−30, −1] with an hline at y = −3/8.' },
      ],
    },
  },
  '3s-generalites-ex4': {
    gn4Q1: {
      hybridOnly: true,
      route: [
        'QCM, f(x) = √(4 − x)/(x + 1). Conditions (a pick): radicand ≥ 0 and denominator ≠ 0. Confusions: only the root (gn4_den_forgotten), 4 − x > 0 (gn4_sqrt_strict).',
        'Solve (card solve, one ⇔ line): 4 − x ≥ 0 ⇔ x ≤ 4.',
        'Conclude (a pick): remove −1 from ]−∞, 4], D_f = ]−∞, −1[ ∪ ]−1, 4], answer b). Confusions: answer a) (denominator forgotten), answer c) (inequality reversed, gn4_sqrt_reversed).',
      ],
      notationAfter: null,
      skills: ['writing-domain-check', 'inequalities'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = √(9 − x) that stops at its bound, then say the quotient adds a hole where the denominator is zero; never f',
        },
      ],
    },
    gn4Q2: {
      hybridOnly: true,
      route: [
        'QCM, g(x) = (x² − 1)/|x| on ℝ*. Domain (a pick): ℝ* is symmetric (0 is its own opposite). Confusion: «ℝ* is not symmetric» (gn4_domain_not_symmetric).',
        'Rewrite (one line): g(−x) = ((−x)² − 1)/|−x| = (x² − 1)/|x|, because (−x)² = x² and |−x| = |x|. Slips: (−x)² = −x² (gn4_square_sign), the odd form (odd_for_even).',
        'Conclude (a pick): g(−x) = g(x), g is paire, answer a). Confusions: answer b) from |−x| = −|x| (gn4_abs_negative), answer c) (gn4_one_point_parity).',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'writing-conclusion'],
      prerequisites: ['order-of-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'an even model k(x) = |x| − 2: the curve folds on the y-axis; never g',
        },
        { name: 'FoldSymmetry', when: 'to show the fold on the y-axis of an even model' },
      ],
    },
    gn4Q3: {
      hybridOnly: true,
      route: [
        'QCM, q(x) = x² − 4x + 7. Rewrite (one line on x² − 4x + 7, the letter q is not a line letter): complete the square, (x − 2)² + 3. Slips: (x + 2)² + 3 (gn4_vertex_sign), (x − 2)² + 7 (gn4_completion_constant).',
        'Compare (one line): (x − 2)² + 3 ≥ 3, a square is positive or zero.',
        'Conclude (a pick): q(x) ≥ 3 and q(2) = 3, so the minimum is 3, reached at 2, answer b). Confusions: answer a) q(0) = 7 (gn4_min_at_zero), answer c) the coefficient −4 (gn4_min_is_coefficient).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['order-of-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model parabola h(x) = (x − 8)² + 9 with its lowest point: a minimum needs a lower bound and a point where it is reached; never q',
        },
      ],
    },
  },
  '3s-limites-ex3': {
    /*
     * 3ème, limites et continuité, shared between sections
     * (docs/exercises/3S-LIMITES-EX3.md). 1: four limits at a real point with
     * 0/0 (factorise, sum of cubes, quantité conjuguée, |x − 1| by side);
     * 2: g(x) = (x³ + 8)/(x + 2) for x ≠ −2, g(−2) = a, continuous at −2.
     * No sin, cos or tan. Hybrid lesson only; the engine computes and judges
     * every value.
     */
    lm3Q1a: {
      hybridOnly: true,
      route: [
        'lim(x→3) (x^2-2x-3)/(x^2-9). At 3 both vanish: 0/0, so x - 3 divides both. Rewrite (card rewrite, a lim line): x^2 - 2x - 3 = (x - 3)(x + 1), x^2 - 9 = (x - 3)(x + 3), simplify inside the limit to (x+1)/(x+3).',
        'Limit (card limit, a lim line): substitute 3. Confusions: 0/0 read as 0 (lm3_fi_as_value); x^2 - 2x - 3 = (x - 3)(x - 1) (lm3_factor_wrong).',
        'Meaning (card interpret, a pick): the curve runs into an empty point; not a vertical asymptote (finite limit).',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model with a hole, (x^2-25)/(x^2-5x) on [2, 8], vline at the point and hline at its limit (call it g): the curve runs into the empty point',
        },
      ],
    },
    lm3Q1b: {
      hybridOnly: true,
      route: [
        'lim(x→-2) (x^3+8)/(x+2): 0/0. Rewrite (a lim line): sum of cubes a^3 + b^3 = (a + b)(a^2 - ab + b^2), so x^3 + 8 = (x + 2)(x^2 - 2x + 4); the fraction becomes x^2 - 2x + 4.',
        'Limit (a lim line): substitute -2, careful with signs. Confusions: the middle sign kept, x^2 + 2x + 4 (lm3_factor_wrong); 0/0 read as 0.',
        'Meaning (a pick): an empty point on the curve, not an asymptote. Question 2 reuses this limit.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model polynomial with one empty point, vline at the point and hline at the limit',
        },
      ],
    },
    lm3Q1c: {
      hybridOnly: true,
      route: [
        'lim(x→5) (sqrt(x+4)-3)/(x-5): 0/0 with a root on top. Rewrite (a lim line): multiply top and bottom by the quantité conjuguée sqrt(x+4)+3; the top becomes x - 5 and cancels, leaving 1/(sqrt(x+4)+3).',
        'Limit (a lim line): substitute 5. Confusions: multiplying by sqrt(x+4)-3 (lm3_conjugate_sign); 0/0 read as 0.',
        'Meaning (a pick): an empty point on the curve, not an asymptote.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model such as 1/(sqrt(x+9)+4) near its point, vline and hline markers',
        },
      ],
    },
    lm3Q1dr: {
      hybridOnly: true,
      route: [
        'lim(x→1⁺) (x^2+x-2)/|x-1|. Right of 1, x - 1 > 0 so |x - 1| = x - 1. Rewrite (a lim line): x^2 + x - 2 = (x - 1)(x + 2), simplify to x + 2.',
        'Limit (a lim line): substitute 1. Confusion: the sides swapped, -(x + 2) or -3 (lm3_side_swapped).',
        'Meaning (a pick): the curve, from the right, runs into an open end at height 3.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model with |x| such as (x^2+5|x|)/x: two half-lines, hline markers at 5 and -5',
        },
      ],
    },
    lm3Q1dl: {
      hybridOnly: true,
      route: [
        'lim(x→1⁻) (x^2+x-2)/|x-1|. Left of 1, x - 1 < 0 so |x - 1| = -(x - 1). Rewrite (a lim line): simplify to -(x + 2).',
        'Limit (a lim line): substitute 1. Confusion: the sides swapped, x + 2 or 3 (lm3_side_swapped).',
        'Meaning (a pick): the curve, from the left, runs into an open end at height -3.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model with |x| such as (x^2+5|x|)/x: two half-lines, hline markers at 5 and -5',
        },
      ],
    },
    lm3Q1dc: {
      hybridOnly: true,
      route: [
        'Does the limit at 1 exist? Compare (a pick): the two one-sided limits are 3 and -3, they differ.',
        'Conclude (a pick): no limit at 1. Confusions: opposite numbers taken as equal, one side is enough, not defined so no limit.',
        'Picture (a pick): the curve jumps at 1; it is not one empty point and not an asymptote.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: "the question's own fraction with hline markers at 3 and -3, after the picks (or the model (x^2+5|x|)/x)",
        },
      ],
    },
    lm3Q2: {
      hybridOnly: true,
      route: [
        'Near -2, g(x) is the fraction of 1.b, so lim(x→-2) g(x) = 12: reuse 1.b, do not compute again (a pick).',
        'Continuity at -2 means lim(x→-2) g(x) = g(-2) = a (a pick).',
        'So a = 12 (a pick). Confusions: a = 0 (0/0), defined means continuous, replacing x by 2 instead of -2.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = (x^2-16)/(x-4), k(4) = b, vline 4 and hline 8: the point (4 ; b) must sit on the line to close the hole',
        },
      ],
    },
  },
  '3s-stsi-continuite-ex4': {
    /*
     * 3ème Sc. tech. / Sc. info., continuité (docs/exercises/3S-STSI-CONTINUITE-EX4.md).
     * A QCM of four questions, one answer of three is right, justified: f(x) =
     * (x² − 1)/(x − 1), f(1) = 2; g(x) = x + |x|/x, g(0) = 1; h(x) = √(x − 2)/(x − 5);
     * u(x) = x² + 1 (x ≤ 1), 3x − 1 (x > 1) (k on the source sheet). Hybrid
     * lesson only; the engine computes and judges every value.
     */
    ct4Q1: {
      hybridOnly: true,
      route: [
        'At 1 the fraction (x^2-1)/(x-1) gives 0/0: a forme indéterminée, not «no limit». Rewrite (card rewrite, a lim line): x^2 - 1 = (x - 1)(x + 1), simplify inside the limit.',
        'Limit (card limit, a lim line): substitute 1 in x + 1. Confusions: 0/0 read as 0 (fi_as_value), x^2 - 1 = (x - 1)^2 (ct4_square_factor).',
        'Answer (card interpret, a pick): the limit equals f(1), so f is continue en 1, answer a). Confusions: two expressions so not continuous (answer b, ct4_two_formulas), 0/0 so no limit (answer c, ct4_no_limit_00).',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'algebraic-fractions', 'writing-conclusion'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'x + 1 on [-1, 3] with a point marker at 1: the point (1 ; f(1)) fills the hole, the curve has no gap',
        },
      ],
    },
    ct4Q2r: {
      hybridOnly: true,
      route: [
        'Right of 0 (card rewrite, a lim line): x > 0 so |x| = x, |x|/x = 1 and g(x) = x + 1.',
        'Limit (card limit, a lim line): substitute 0 in x + 1. Confusion: the left formula on the right (side_swapped).',
        'Compare (card interpret, a pick): the right limit equals g(0), so g is continue à droite en 0. Confusions: g(0) is given so g is continuous (ct4_value_enough), the sides swapped.',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'x + abs(x)/x on [-2, 2] with hline markers at 1 and -1: two half-lines, a jump at 0, g(0) on the right one',
        },
      ],
    },
    ct4Q2l: {
      hybridOnly: true,
      route: [
        'Left of 0 (card rewrite, a lim line): x < 0 so |x| = -x, |x|/x = -1 and g(x) = x - 1.',
        'Limit (card limit, a lim line): substitute 0 in x - 1. Confusion: the right formula on the left (side_swapped).',
        'Answer (card interpret, a pick): the left limit differs from g(0), so g is not continue à gauche; with the right side (question 2 à droite), continue à droite seulement, answer b). Confusions: one side is enough (answer a, ct4_one_side), sides swapped (answer c).',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the same g on [-2, 2] with both hline markers: the left half-line does not reach g(0)',
        },
      ],
    },
    ct4Q3: {
      hybridOnly: true,
      route: [
        'h is continue on its ensemble de définition. Conditions (card cond, a pick): x - 2 ≥ 0 for the root and x - 5 ≠ 0 for the denominator. Confusions: x - 2 > 0 (ct4_sqrt_strict), the denominator forgotten (domain_den_forgotten).',
        'Solve (card solve, a chain with ⇔): x - 2 ≥ 0 ⇔ x ≥ 2.',
        'Answer (card conclude, a pick): remove 5, so [2, 5[ ∪ ]5, +∞[, answer c). Confusions: the denominator forgotten (answer a), only where the denominator is positive (answer b, ct4_union_cut).',
      ],
      notationAfter: null,
      skills: ['writing-domain-check', 'writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'sqrt(x-2)/(x-5) on [0, 9] with vline markers at 2 and 5: it starts at 2 and is cut at 5',
        },
      ],
    },
    ct4Q4: {
      hybridOnly: true,
      route: [
        'Right of 1 (card rewrite, a pick): use 3x - 1, the expression for x > 1; no forme indéterminée. Confusions: the other side\'s expression (ct4_wrong_piece), a forme indéterminée seen (not_indeterminate).',
        'Limit (card limit, a lim line): substitute 1 in 3x - 1. Confusion: the - 1 dropped (ct4_constant_dropped).',
        'Answer (card interpret, a pick): the right limit equals u(1) = 1^2 + 1; left of 1 and at 1 it is one polynomial, so continue à gauche; elsewhere polynomials: u continue sur ℝ, answer a). Confusions: two expressions so only ℝ \\ {1} (answer b, ct4_poly_only), not continue à droite (answer c, ct4_right_fail).',
        'Never first: the value of the limit.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion'],
      prerequisites: [],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the piecewise u on [-1, 3] with a point marker at 1: the parabola and the line meet without a jump',
        },
      ],
    },
  },
  '3s-limites-ex4': {
    lm4Q1: {
      hybridOnly: true,
      route: [
        'f(x) = mx − 8 if x ≤ 4, (x − 4)/(√x − 2) if x > 4. Conditions (card rewrite, a pick): the affine piece always computes; the fraction needs x ≥ 0 and √x − 2 ≠ 0. Confusions: the numerator must be non-zero (lm4_num_condition), m changes the domain (lm4_m_condition).',
        'Compare (card compare, a line): x > 4 so √x > √4, √x − 2 > √4 − 2 = 0.',
        'Conclude (card conclude, a pick): D_f = ℝ. Confusions: 4 excluded (lm4_four_forbidden), negatives excluded (lm4_root_everywhere).',
        'Never first: D_f = ℝ.',
      ],
      notationAfter: null,
      skills: ['writing-domain-check', 'inequalities'],
      prerequisites: ['writing-domain-check'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model g(x) = √x − 6 on [0, 64] with y = 0 and x = 36 (never f).' },
      ],
    },
    lm4Q2a: {
      hybridOnly: true,
      route: [
        'Idea (card idea, a pick): for x > 4, x − 4 = (√x)² − 2², a difference of two squares. Confusions: (x − 2)(x + 2) (lm4_square_x), dividing term by term (lm4_cancel_terms).',
        'Rewrite (card rewrite, a line): (x − 4)/(√x − 2) = (√x − 2)(√x + 2)/(√x − 2) = √x + 2; simplify since √x − 2 ≠ 0 (question 1). Confusion: √x − 2 kept (conjugate_sign).',
        'Conclude (card conclude, a pick): valid only on ]4 ; +∞[. Confusions: for every x (lm4_identity_everywhere), at 4 (lm4_wrong_piece).',
        'Never first: √x + 2.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'fractions-simplify'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model g(x) = √x + 7 on [36, 64] with x = 49 and y = 14 (never f).' },
      ],
    },
    lm4Q2b: {
      hybridOnly: true,
      route: [
        'At 4 the fraction is 0/0. Rewrite (card rewrite, a lim line): lim(x→4⁺) f(x) = lim(x→4⁺)(√x + 2), by 2.a. Confusion: 0/0 = 0 (fi_as_value).',
        'Limit (card limit, a line): √ is continue at 4, so √4 + 2 = 4.',
        'Meaning (card interpret, a pick): a finite limit, the curve on the right approaches the point (4 ; 4). Confusions: a vertical asymptote (interpretation_misplaced), f(4) equals the limit (limit_is_value).',
        'Never first: 4.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'writing-interpretation'],
      prerequisites: ['forme-indeterminee'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model g(x) = √x + 7 near 49 with x = 49 and the point (never f).' },
      ],
    },
    lm4Q3a: {
      hybridOnly: true,
      route: [
        'Piece (card rewrite, a pick): left of 4, x ≤ 4, so f(x) = mx − 8. Confusion: the √x + 2 form or the fraction (lm4_wrong_piece).',
        'Limit (card limit, a line with the letter m): lim(x→4⁻)(mx − 8) = 4m − 8.',
        'Compare (card interpret, a pick): f(4) = 4m − 8 too, so continue à gauche for every m. Confusions: m must be found (lm4_m_needed), f(4) not compared (lm4_f4_missing).',
        'Never first: 4m − 8.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion', 'limit-at-infinity'],
      prerequisites: ['writing-conclusion'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model g(x) = 2x + 5 on [0, 6] arriving at its point at 6 (never f).' },
      ],
    },
    lm4Q3b: {
      hybridOnly: true,
      route: [
        'Condition (card cond, a pick): left limit = right limit = f(4). Confusions: f(4) existing is enough (lm4_value_enough), the limits must be 0 (lm4_limits_zero).',
        'Solve (card solve, a chain in m): left already equals f(4) (3.a); right limit 4 (2.b): 4m − 8 = 4 ⇔ 4m = 12 ⇔ m = 3.',
        'Conclude (card conclude, a pick): continue at 4 if and only if m = 3. Confusions: for every m (lm4_left_enough), m = 1 from a sign slip (lm4_m_sign).',
        'Never first: m = 3.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion', 'order-of-operations'],
      prerequisites: ['writing-conclusion'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model g(x) = x + 3 with the point at 6 and y = 10 showing the jump (never f).' },
      ],
    },
    lm4Q3c: {
      hybridOnly: true,
      route: [
        'Piece (card rewrite, a pick): replace m by 1 first: f(x) = x − 8 for x ≤ 4. Confusions: m kept (lm4_m_kept), the root piece (lm4_wrong_piece).',
        'Limit (card limit, a line): lim(x→4⁻)(x − 8) = −4. Confusion: 4, the right side value (side_swapped).',
        'Answer (card interpret, a pick): −4 ≠ 4, a jump, f is not continue at 4. Confusions: continue à gauche is enough (lm4_left_enough), f undefined at 4 (lm4_undefined).',
        'Never first: −4.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion', 'writing-interpretation'],
      prerequisites: ['writing-conclusion'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: the jump model g(x) = x + 3 (point at 6, y = 10) (never f).' },
      ],
    },
    lm4Q4a: {
      hybridOnly: true,
      route: [
        'm = 3. Left (card left, a pick): 3x − 8 is affine, continue on ]−∞ ; 4[ by the rule of the course. Confusion: a limit at every point (lm4_pieces_need_limit).',
        'Right (card right, a pick): f(x) = √x + 2 there (2.a), √ is continue on [0 ; +∞[. Confusions: the fraction is not continue (lm4_frac_not_cont), √ continue on ℝ (lm4_root_everywhere).',
        'At 4 (card at4, a pick): continue by 3.b since m = 3. Confusions: 4 forgotten (lm4_four_forgotten), left side only (lm4_left_enough).',
        'No similar questions here (three picks). Never first: continue on ℝ.',
      ],
      notationAfter: null,
      skills: ['writing-conclusion', 'writing-domain-check'],
      prerequisites: ['writing-conclusion'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: models g(x) = 2x + 7 (affine), h(x) = √x, and the jump plot for the point (never f).' },
      ],
    },
    lm4Q4b: {
      hybridOnly: true,
      route: [
        'm = 3. Before 4 (card cond, a pick): 3x − 8 = 7 gives x = 5, but 5 > 4, refused. Confusions: 5 kept (lm4_piece_condition), only after 4 solved (lm4_one_piece).',
        'After 4 (card solve, a chain on ]4 ; +∞[): √x + 2 = 7 ⇔ √x = 5 ⇔ x = 25, S = {25}. Confusion: x = √5 (lm4_square_lost). A value outside ]4 ; +∞[ in S is refused.',
        'Conclude (card conclude, a pick): S = {25}. Confusions: {5 ; 25} (lm4_piece_condition), √5 (lm4_square_lost).',
        'Never first: S = {25}.',
      ],
      notationAfter: null,
      skills: ['order-of-operations', 'writing-domain-check'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model g(x) = √x + 5 on [6, 49] with y = 11 and x = 36 (never f).' },
      ],
    },
  },
  '3s-denombrement-ex3': {
    /*
     * 3ème, dénombrement (docs/exercises/3S-DENOMBREMENT-EX3.md). Counting
     * only, no probability: a 4-digit padlock code (digits 0 to 9), the
     * anagrams of LIVRE and ANANAS, a grid of 8 answers « Vrai » / « Faux ».
     */
    dn3q1a: {
      hybridOnly: true,
      route: [
        'A 4-digit padlock code, digits 0 to 9: an ordered list where a digit may come back. The read word is « chaque » (each place takes any digit).',
        'Kind (card kind, a pick): ordered, with repeats. Stages (card stages, a pick): 10 choices at each of the 4 places, always the same.',
        'Product (card product): 10^4 = 10000. Confusions: 4^10 (base_exponent_swapped), 10 × 4 (adds_stages), choices dropping 10 × 9 × 8 × 7 (removal_assumed, not named by the board on this line: answer it yourself).',
        'Never first: the power, or the number.',
      ],
      notationAfter: null,
      skills: [
        'counting-principle',
        'multiplication-principle',
        'choices-and-product',
      ],
      prerequisites: [],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'a repeating pool (pool.repeat true, stages from all) on a small model: 2 letters among a, b, c, 3 × 3 = 9.',
        },
      ],
    },
    dn3q1b: {
      hybridOnly: true,
      route: [
        '« deux à deux distincts »: a digit used is gone, the choices drop by one at each place.',
        'Kind (card kind, a pick): ordered, no repeat. Stages (card stages, a pick): 10, then 9, then 8, then 7.',
        'Product (card product): A(10,4) = 10 × 9 × 8 × 7 = 5040. Confusions: 10^4 (repeats_allowed), dividing by 4! as for a group, C(10,4) (order_ignored).',
        'Never first: the dropping choices, or the number.',
      ],
      notationAfter: null,
      skills: [
        'multiplication-principle',
        'ordering-vs-choosing',
        'choices-and-product',
      ],
      prerequisites: ['counting-principle'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'without repeat: a pool of 4 letters, 2 stages, 4 × 3 = 12.',
        },
      ],
    },
    dn3q1c: {
      hybridOnly: true,
      route: [
        'Digits all different AND the first one even: start with the place that has a condition.',
        'Kind (card kind, a pick): ordered, no repeat. First (card first): the even digits 0, 2, 4, 6, 8, so 5 choices (0 included: a code may start with 0).',
        'Rest (card rest): 9 × 8 × 7 = 504 for the 3 other places. Product (card product): 5 × 504 = 2520, half of 1.b. Confusions: 10 choices left instead of 9 (rest_among_all), 0 forgotten among the even digits (4 choices).',
        'Never first: which place to start with, or the 5 choices.',
      ],
      notationAfter: null,
      skills: ['multiplication-principle', 'choices-and-product'],
      prerequisites: ['ordering-vs-choosing'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'two pool groups (V vowels, C consonants), the first stage takes only from V, the others from all.',
        },
      ],
    },
    dn3q1d: {
      hybridOnly: true,
      route: [
        '« au moins une fois le chiffre 0 »: count the contrary, the codes with no 0 at all, and take them away from all the codes.',
        'Kind (card kind, a pick): ordered, with repeats. None (card none): no 0 means 9 choices at each place, 9^4 = 6561.',
        'Subtract (card subtract): 10^4 − 9^4 = 3439 (all the codes from 1.a). Confusions: stopping at 6561 (forgot_to_subtract), counting exactly one 0 only, choices dropping (removal_assumed).',
        'Never first: the word « aucun », or the subtraction.',
      ],
      notationAfter: null,
      skills: ['au-moins-un', 'complement-event', 'multiplication-principle'],
      prerequisites: ['counting-principle'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'two slices « sans a » / « avec un a » on a small model: codes of 2 letters among a, b, c, 9 = 4 + 5.',
        },
      ],
    },
    dn3q2a: {
      hybridOnly: true,
      route: [
        'An anagram of LIVRE uses all 5 letters, all different, in a new order: a permutation. The read word is « toutes ».',
        'Kind (card kind, a pick): an arrangement of all the letters. Stages (card stages, a pick): 5, then 4, 3, 2, 1.',
        'Product (card product): 5! = 120. Confusions: 5^5 (repeats_allowed), « 5 letters so 5 words » (counts_balls_not_draws).',
        'Never first: the factorial, or the number.',
      ],
      notationAfter: null,
      skills: ['multiplication-principle', 'ordering-vs-choosing'],
      prerequisites: ['counting-principle'],
      components: [
        {
          name: 'ChoiceProduct',
          when: '4 stages over a pool of 4 letters without repeat: 4! = 24.',
        },
      ],
    },
    dn3q2b: {
      hybridOnly: true,
      route: [
        'Anagrams of LIVRE that start with a vowel: the vowels are I and E. Start with the place that has a condition.',
        'Kind (card kind, a pick): a permutation. First (card first): 2 choices (I or E). Rest (card rest): the 4 letters left in 4! = 24 orders.',
        'Product (card product): 2 × 24 = 48. Confusions: arranging all 5 letters after the first (rest_among_all), adding 2 + 24 (add_instead_of_multiply).',
        'Never first: the 2 vowels, or the product.',
      ],
      notationAfter: null,
      skills: ['multiplication-principle', 'choices-and-product'],
      prerequisites: ['ordering-vs-choosing'],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'groups V and C, the first stage from V, the others from all, no repeat.',
        },
      ],
    },
    dn3q2c: {
      hybridOnly: true,
      route: [
        'ANANAS: 6 places, three A, two N, one S. The three A are the same letter: only the places they take count, not their order.',
        'Choose (card choose): the 3 places of the A among 6, C(6,3) = 20. Choose2 (card choose2): the 2 places of the N among the 3 left, C(3,2) = 3. Fill (card fill): S takes the last place, 1 way.',
        'Product (card product): 20 × 3 × 1 = 60 = 6!/(3! 2!). Confusions: 6 × 5 × 4 kept for the A (drop_division), 6! = 720 as if the letters were all different, the N chosen among 6 places (rest_among_all).',
        'Never first: that equal letters give groups of places, or the number.',
      ],
      notationAfter: null,
      skills: [
        'combinations-count',
        'ordering-vs-choosing',
        'multiplication-principle',
      ],
      prerequisites: ['counting-principle'],
      components: [
        {
          name: 'GroupBoxes',
          when: 'show_all, places chosen together: 5 places A..E, k = 2, each group of places appears once.',
        },
      ],
    },
    dn3q3a: {
      hybridOnly: true,
      route: [
        'A grid is the ordered list of the 8 answers, each « Vrai » or « Faux »: the same 2 answers come back at every question.',
        'Kind (card kind, a pick): ordered, with repeats. Stages (card stages, a pick): 2 choices for each of the 8 questions.',
        'Product (card product): 2^8 = 256. Confusions: 8^2 (base_exponent_swapped), 2 × 8 (adds_stages).',
        'Never first: the power, or the number.',
      ],
      notationAfter: null,
      skills: [
        'counting-principle',
        'multiplication-principle',
        'choices-and-product',
      ],
      prerequisites: [],
      components: [
        {
          name: 'ChoiceProduct',
          when: 'a repeating pool of 2 answers over 3 questions: 2 × 2 × 2 = 8.',
        },
      ],
    },
    dn3q3b: {
      hybridOnly: true,
      route: [
        'A grid with exactly 3 « Vrai » is known once we know which 3 questions get « Vrai »: a group of places, no order.',
        'Choose (card choose): C(8,3) = 56. Fill (card fill): the 5 other answers are « Faux », 1 way.',
        'Product (card product): 56 × 1 = 56. Confusions: 8 × 7 × 6 = 336 kept (drop_division), giving the others two choices C(8,3) × 2^5.',
        'Never first: that the places of the « Vrai » decide the grid, or the number.',
      ],
      notationAfter: null,
      skills: ['combinations-count', 'ordering-vs-choosing'],
      prerequisites: ['multiplication-principle'],
      components: [
        {
          name: 'GroupBoxes',
          when: '4 questions A..D, k = 2: the 6 groups of two « Vrai ».',
        },
      ],
    },
    dn3q3c: {
      hybridOnly: true,
      route: [
        '« au moins un Vrai »: the contrary is « aucun Vrai », and only one grid has no « Vrai » (eight « Faux »).',
        'Kind (card kind, a pick): ordered, with repeats. None (card none): 1^8 = 1 grid.',
        'Subtract (card subtract): 2^8 − 1 = 255 (all the grids from 3.a). Confusions: stopping at 1 (forgot_to_subtract), counting exactly one « Vrai » (8).',
        'Never first: the contrary, or the subtraction.',
      ],
      notationAfter: null,
      skills: ['au-moins-un', 'complement-event'],
      prerequisites: ['multiplication-principle'],
      components: [
        {
          name: 'EventAreaModel',
          when: 'the slice « aucun Vrai » against the rest, on a small model where « none » is more than one grid (3 answers among a, b, c, « aucun a »).',
        },
      ],
    },
  },
  '3s-si-derivabilite-ex6': {
    nd6Q1: {
      hybridOnly: true,
      route: [
        'f(x) = √(4 − 2x) for x < 0, (x² + 2)/(x + 1) for x ≥ 0. Pick (card rewrite): at 0⁻ the expression is √(4 − 2x). Confusion: the other piece (nd6_wrong_piece).',
        'Limit (one lim line): lim(x→0⁻) f(x) = √4 = 2. Confusion: 4, the root forgotten (nd6_sqrt_forgotten).',
        'Interpret (a pick): f(0) = 2 from the right piece equals the limit, so f is continue en 0. Confusions: a value is enough (nd6_value_only), two formulas cut the curve (nd6_two_formulas).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'writing-conclusion'],
      prerequisites: ['order-of-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model g(x) = √(17 − x) on the left of 1 with its point; never f',
        },
      ],
    },
    nd6Q2a: {
      hybridOnly: true,
      route: [
        'Rate of u = (x² + 2)/(x + 1) at 0⁺: (f(x) − f(0))/x, subtract 2, same denominator, x leaves the top: (x − 2)/(x + 1) (lim line).',
        'Limit: −2, so f′_d(0) = −2. Confusion: 2, the value for the nombre dérivé (nd6_rate_is_value).',
        'Interpret (a pick): f dérivable à droite en 0. Confusion: one side is enough (nd6_one_side_enough).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model g(x) = (x² + 11)/(x + 2) at 1: the secants turn into the tangent; never f',
        },
      ],
    },
    nd6Q2b: {
      hybridOnly: true,
      route: [
        'Rate of v = √(4 − 2x) at 0⁻: multiply by the quantité conjuguée √(4 − 2x) + 2, the top is −2x: −2/(√(4 − 2x) + 2) (lim line). Confusion: the conjugate with − (nd6_conj_sign).',
        'Limit: −1/2, so f′_g(0) = −1/2. Confusions: −1/3 (nd6_sqrt_forgotten), −2 from the other side (nd6_side_swapped).',
        'Interpret (a pick): f dérivable à gauche en 0. Confusion: 0/0 at first means not dérivable (nd6_fi_not_derivable).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model g(x) = √(17 − x) at 1 by the left; never f',
        },
      ],
    },
    nd6Q2c1: {
      hybridOnly: true,
      route: [
        'The board names the right piece u: u′(0) = −2 (= f′_d(0)), u(0) = 2, half-tangent y = −2x + 2 for x ≥ 0 (three lines). Confusions: −2x − 2 (tangent_sign), −x/2 + 2 (nd6_side_swapped).',
        'Conclude (a pick): −2 ≠ −1/2, f is not dérivable en 0, point anguleux. Confusions: continue so dérivable (nd6_cont_enough), the mean of the slopes (nd6_average_slopes).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a corner model k(x) = 4 − |x − 1| at 1, for the point anguleux; never f',
        },
        {
          name: 'TangentSlope',
          when: 'a model g(x) = (x² + 11)/(x + 2) at 1',
        },
      ],
    },
    nd6Q2c2: {
      hybridOnly: true,
      route: [
        'The board names the left piece v: v′(0) = −1/2 (= f′_g(0)), v(0) = 2, half-tangent y = −x/2 + 2 for x ≤ 0. Confusions: −2x + 2 (nd6_side_swapped), −x/2 − 2 (tangent_sign).',
        'Conclude (a pick): the two half-tangents, each with its side. Confusion: a whole line (nd6_half_whole_line).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the corner model k(x) = 4 − |x − 1|',
        },
        {
          name: 'TangentSlope',
          when: 'a model g(x) = √(17 − x) at 1',
        },
      ],
    },
    nd6Q3a: {
      hybridOnly: true,
      route: [
        'Idea (a pick): write the top with the bottom, x² + 2 = (x − 1)(x + 1) + 3. Confusions: x cancelled in a sum (cancel_terms_in_sum), only the top divided (one_part_divided).',
        'Rewrite (one line, fn_rewrite): f(x) = x − 1 + 3/(x + 1) for x ≥ 0. Confusion: − 3/(x + 1) (remainder_sign).',
        'Conclude (a pick): a = 1, b = −1, c = 3. Confusion: the numerator coefficients (coef_copied).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['distributivity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = (x² + 7)/(x + 2) along its oblique line; never f',
        },
      ],
    },
    nd6Q3b1: {
      hybridOnly: true,
      route: [
        'Limit of f at +∞: ∞/∞; rewrite with 3.a (lim line): x − 1 + 3/(x + 1).',
        'Limit: +∞ (x − 1 → +∞, 3/(x + 1) → 0). Confusions: 1 (fi_as_one), −∞ (inf_sign).',
        'Interpret (a pick): no horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = (x² + 7)/(x + 2) climbing',
        },
      ],
    },
    nd6Q3b2: {
      hybridOnly: true,
      route: [
        'Difference (lim line): f(x) − (x − 1) = 3/(x + 1).',
        'Limit: 0. Confusion: 3, the remainder (remainder_as_limit).',
        'Interpret (a pick): D : y = x − 1 is an asymptote oblique at +∞. Confusion: horizontal and vertical swapped (interpretation_misplaced).',
      ],
      notationAfter: null,
      skills: ['asymptote-interpretation', 'limit-at-infinity'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the gap 11/(x + 2) of the model shrinking to 0',
        },
      ],
    },
    nd6Q3b3: {
      hybridOnly: true,
      route: [
        'Difference (one line): (x² + 2)/(x + 1) − (x − 1) = 3/(x + 1). Confusion: −3/(x + 1) (remainder_sign).',
        'Sign on [0, +∞[: 3/(x + 1) > 0.',
        'Conclude (a pick): 𝒞 above D. Confusions: above and below swapped (position_reversed), the curve meets D (curve_meets_asymptote).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model gap curve staying above 0',
        },
      ],
    },
    nd6Q4a1: {
      hybridOnly: true,
      route: [
        'Limit of f at −∞ (v = √(4 − 2x)). Pick (card rewrite): 4 − 2x → +∞, no forme indéterminée. Confusions: a forme indéterminée (not_indeterminate), −∞ (inf_sign).',
        'Limit (one lim line): +∞. Confusions: −∞ (inf_sign), 0 (la2_limit_zero).',
        'Interpret (a pick): the curve goes up on the left, no horizontal asymptote (la2_infinite_horizontal).',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['order-of-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = √(1 − 3x) rising to the left; never f',
        },
      ],
    },
    nd6Q4a2: {
      hybridOnly: true,
      route: [
        'Idea (a pick): 4 − 2x = x²(4/x² − 2/x) and √(x²) = −x for x < 0. Confusion: squaring (as6_square_difference).',
        'Rewrite (one line): √(4 − 2x)/x = −√(4/x² − 2/x). Confusion: the sign lost, √(x²) = x (nd6_abs_forgotten).',
        'Conclude (a pick): only for x < 0. Confusion: for every x (as6_sign_condition).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'writing-domain-check'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model k(x) = √(1 − 3x) on the left, where x is negative',
        },
      ],
    },
    nd6Q4a3: {
      hybridOnly: true,
      route: [
        'Pick (card rewrite): 4/x² → 0 and 2/x → 0, no forme indéterminée. Confusion: a fraction with a huge bottom goes to infinity (as5_frac_big_den).',
        'Limit (one lim line): lim(x→−∞) f(x)/x = 0. Confusion: −∞, the limit of f (nd6_ratio_inf).',
        'Interpret (a pick, paper 4.b): with lim f = +∞, branche parabolique de direction (Ox). Confusions: (Oy) (nd6_branch_axis_swapped), a horizontal asymptote (la2_infinite_horizontal).',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model −√(1/x² − 3/x) creeping to 0, then k rising slowly',
        },
      ],
    },
    nd6Q5a: {
      hybridOnly: true,
      route: [
        'Rate at 1 by the definition (not the derivative): subtract f(1) = 3/2, the top is (x − 1)(2x − 1): (2x − 1)/(2(x + 1)) (lim line).',
        'Limit: 1/4. Confusion: 3/2, the value (nd6_rate_is_value).',
        'Interpret (a pick): f dérivable en 1, f′(1) = 1/4.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model g(x) = (x² + 11)/(x + 2) at 3; never f',
        },
      ],
    },
    nd6Q5b: {
      hybridOnly: true,
      route: [
        'Tangent at 1 (three lines): f′(1) = 1/4, f(1) = 3/2, y = x/4 + 5/4. Confusions: x/4 + 7/4 (tangent_sign), x/4 + 3/2 (nd6_point_forgotten).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model g(x) = (x² + 11)/(x + 2) at 3',
        },
      ],
    },
  },
  '1s-equations-ex2': {
    eq2Q1a: {
      hybridOnly: true,
      route: [
        'Three yearly pool tarifs; x is the number of entries (a whole number). Idea (card idea, a pick): a price = a part paid once + the price of one entry × x. Confusions: the card paid at each entry, (30 + 2,5)x (eq2_card_each), the card times x (mut.eq2_swap).',
        'Rewrite (card rewrite, a line, no chip): B(x) = 30 + 2,5x (2,5x + 30 also finishes). Slips: 30x + 2,5 (eq2_swap), 32,5x (eq2_merge).',
        'Conclude (card conclude, a pick): A(x) = 4x, B(x) = 30 + 2,5x, C(x) = 120. Confusions: C(x) = 120x (eq2_c_times), A(x) = 4 + x (eq2_a_plus).',
        'Never first: B(x) = 30 + 2,5x.',
      ],
      notationAfter: null,
      skills: ['distributivity', 'writing-conclusion'],
      prerequisites: ['distributivity'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model tarif g(x) = 9 + 7x on [0, 10] (a card of 9, then 7 per séance); for a fixed tarif, w(x) = 64 (never 30 + 2,5x).' },
      ],
    },
    eq2Q1b: {
      hybridOnly: true,
      route: [
        'Replace (card idea, a pick): x replaced by 15 where it stands, B(15) = 30 + 2,5 × 15. Confusions: (30 + 2,5) × 15 (mut.eq2_merge15), 30 + 2,5 + 15 (eq2_add_x).',
        'Compute (card compute, a line): multiplication before addition, 30 + 2,5 × 15 = 30 + 37,5 = 67,5.',
        'Conclude (card conclude, a pick): A(15) = 60 < B(15) = 67,5 < C(15) = 120, tarif A is the cheapest. Confusions: B because its entry is cheaper (eq2_cheapest_per_entry), C because unlimited (eq2_c_unlimited).',
        'Never first: 67,5 or «tarif A».',
      ],
      notationAfter: null,
      skills: ['order-of-operations', 'writing-conclusion'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model g(x) = 9 + 7x on [0, 10] with a point at x = 4 (its height is the price; never the exercise\'s tarifs).' },
      ],
    },
    eq2Q2a1: {
      hybridOnly: true,
      route: [
        'Rewrite (card rewrite, a pick): A(x) < B(x) is 4x < 30 + 2,5x. Confusions: the order reversed (eq2_ineq_reversed), = instead of < (eq2_eq_for_ineq).',
        'Solve (card solve, a ⇔ line on [0, +∞[): 4x < 30 + 2,5x ⇔ 1,5x < 30 ⇔ x < 20; dividing by a positive number keeps the sign (ineq_direction).',
        'Conclude (card conclude, a pick): x is a whole number, S = {0 ; 1 ; … ; 19}. Confusions: 20 kept (eq2_bound_in), [0 ; 20[ (eq2_real_interval).',
        'Never first: x < 20 or S.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model difference h(x) = 4x − 8 (11x against 8 + 7x) on [0, 5] with y = 0 and x = 2: under the axis, the first tarif is cheaper.' },
      ],
    },
    eq2Q2a2: {
      hybridOnly: true,
      route: [
        'Rewrite (card rewrite, a pick): the same price is the equation A(x) = B(x), 4x = 30 + 2,5x. Confusions: < instead of = (eq2_ineq_for_eq), 4x − 30 = 0 (eq2_price_zero).',
        'Solve (card solve, a ⇔ line): 4x = 30 + 2,5x ⇔ 1,5x = 30 ⇔ x = 20.',
        'Conclude (card conclude, a pick): 20 entries, A(20) = B(20) = 80 D. Confusions: 80 given as the number of entries (eq2_price_for_x), 30 the card (eq2_card_as_x).',
        'Never first: x = 20.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-interpretation'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model h(x) = 4x − 8 on [0, 5] with a point at its zero x = 2 (the two model prices are equal there).' },
      ],
    },
    eq2Q2b: {
      hybridOnly: true,
      route: [
        'Rewrite (card rewrite, a pick): C(x) = 120 is a number, B(x) < C(x) is 30 + 2,5x < 120. Confusions: 120x (eq2_c_times), the order reversed (eq2_ineq_reversed).',
        'Solve (card solve, a ⇔ line): 30 + 2,5x < 120 ⇔ 2,5x < 90 ⇔ x < 36.',
        'Conclude (card conclude, a pick): S = {0 ; 1 ; … ; 35}. Confusions: 36 kept (eq2_bound_in), [0 ; 36[ (eq2_real_interval).',
        'Never first: x < 36 or S.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model g(x) = 9 + 7x on [0, 10] with y = 58 (a model fixed tarif) and x = 7 where they meet.' },
      ],
    },
    eq2Q3a: {
      hybridOnly: true,
      route: [
        'Rewrite (card rewrite, a pick): a budget of 100 D is «price ≤ 100» (≤: he can spend exactly 100), 4x ≤ 100. Confusions: < (eq2_strict_budget), ≥ (eq2_budget_reversed).',
        'Solve (card solve, a ⇔ line): 4x ≤ 100 ⇔ x ≤ 25. When the division is not exact, «au plus» is the whole number just below (model 7x ≤ 50 ⇔ x ≤ 50/7 ≈ 7,14, so 7).',
        'Conclude (card conclude, a pick): he can pay, at most 25 entries. Confusions: 24 (eq2_strict_budget), 100 entries (eq2_price_for_x).',
        'Never first: 25.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-interpretation'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model k(x) = 7x on [0, 10] with y = 50 (a model budget; never 4x and 100).' },
      ],
    },
    eq2Q3b: {
      hybridOnly: true,
      route: [
        'Rewrite (card rewrite, a pick): the card is paid from the same budget, 30 + 2,5x ≤ 100. Confusions: 2,5x ≤ 100 (eq2_card_forgot), < (eq2_strict_budget).',
        'Solve (card solve, a ⇔ line): 30 + 2,5x ≤ 100 ⇔ 2,5x ≤ 70 ⇔ x ≤ 28.',
        'Conclude (card conclude, a pick): C costs 120 > 100, impossible whatever x; A gives 25, B gives 28: tarif B. Confusions: C for unlimited (eq2_c_unlimited), A because it was cheapest for 15 entries (eq2_cheapest_at15).',
        'Never first: x ≤ 28 or «tarif B».',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'when needed: model g(x) = 9 + 7x on [0, 13] with y = 86 and x = 11.' },
      ],
    },
  },
  '3s-stsi-derivee-ex1': {
    sf1A1: {
      hybridOnly: true,
      route: [
        'QCM: f(x) = √(2x + 5) on ]−5/2, +∞[; answers a) 1/(2√(2x + 5)), b) 1/√(2x + 5), c) 2/√(2x + 5). Rule (a pick): (√u)′ = u′/(2√u), u = 2x + 5 > 0 on the interval.',
        'Inner (a line): u′(x) = 2. Derive (lines): f′(x) = 2/(2√(2x + 5)) = 1/√(2x + 5).',
        'Answer (a pick): b). Confusions: a) forgets u′ (chain_factor_forgotten), c) forgets the 2 under the root (sqrt_two_forgotten).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'a model u(x) = x² + 6x + 11, always above the axis; never 2x + 5' },
        { name: 'TangentSlope', when: 'a model √(x² + 6x + 11) at −1; the answer pick: x³ at 1' },
      ],
    },
    sf1A2: {
      hybridOnly: true,
      route: [
        'QCM: g(1) = 3 and g′(1) = −2 are given, g itself never is. Slope (a line): g′(1) = −2, read in the question. Value (a line): g(1) = 3.',
        'Line (a line): y = −2(x − 1) + 3 = −2x + 5. Answer (a pick): a).',
        'Confusions: b) y = 3x − 2 swaps slope and value (sf1_slope_value_swapped); c) y = −2x + 3 forgets x − 1 (sf1_tangent_no_shift: at x = 1 it gives 1, not 3).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        { name: 'TangentSlope', when: 'a model rational g(x) = x − 2 + 9/(x − 2) at 8; the answer pick: x³ at 1' },
      ],
    },
    sf1A3: {
      hybridOnly: true,
      route: [
        'QCM: h(x) = (x² − 1)(x + 2); answers a) 2x, b) 3x² + 4x − 1, c) 3x² + 4x + 1. Rule (a pick): (uv)′ = u′v + uv′, u = x + 2, v = x² − 1.',
        'Inner (a line): v′(x) = 2x. Derive (a line): h′(x) = (x² − 1) + (x + 2)·2x = 3x² + 4x − 1.',
        'Answer (a pick): b). Confusions: a) multiplies the derivatives (product_rule_as_product), c) turns −1 into +1 (sf1_minus_one_sign).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'a model product x²(x − 3); never h' },
        { name: 'TangentSlope', when: 'a model x² − 4 (the constant does not change the slope), x(x − 4) (two terms)' },
      ],
    },
    sf1A4: {
      hybridOnly: true,
      route: [
        'QCM: k(x) = (3x − 1)/(x + 2) on ]−2, +∞[; answers a) 7/(x + 2)², b) −7/(x + 2)², c) 3. Rule (a pick): (u/v)′ = (u′v − uv′)/v², x + 2 ≠ 0 on the interval.',
        'Inner (a line): v′(x) = 1. Derive (a line): k′(x) = (3(x + 2) − (3x − 1))/(x + 2)² = 7/(x + 2)².',
        'Answer (a pick): a). Confusions: b) swaps the order in the numerator (quotient_sign), c) derives top and bottom apart (quotient_apart).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'quotient-rule'],
      prerequisites: ['algebraic-fractions'],
      components: [
        { name: 'FunctionPlot', when: 'a model (x + 1)/(x − 2) right of its pole; the line x − 5 (slope 1)' },
        { name: 'TangentSlope', when: 'a model 3x/(x + 1) at 0' },
      ],
    },
    sf1B1a: {
      hybridOnly: true,
      route: [
        'f(x) = 2x³ − 3x² − 12x + 1, limit at −∞: a forme indéterminée too. Rewrite (lim line): factorise by x³, x³(2 − 3/x − 12/x² + 1/x³).',
        'Limit (lim line): the bracket → 2 > 0 and x³ → −∞, so −∞. Confusions: +∞ (inf_sign), the term with the minus decides (dominant_term_wrong).',
        'Interpret (a pick): the curve goes down without bound on the left, no horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'model cubics 2x³ − 5x² and 4x² − x³ far out; −1 + 2/(x² + 1) to contrast a finite limit' },
      ],
    },
    sf1B1b: {
      hybridOnly: true,
      route: [
        'Limit of f at +∞: forme indéterminée. Rewrite (lim line): x³(2 − 3/x − 12/x² + 1/x³).',
        'Limit (lim line): the bracket → 2 > 0 and x³ → +∞, so +∞. Confusion: the forme indéterminée read as 0 (fi_as_value).',
        'Interpret (a pick): the curve goes up without bound on the right, no horizontal asymptote.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'model cubics 2x³ − 5x² and 4x² − x³ far out; never f' },
      ],
    },
    sf1B2a: {
      hybridOnly: true,
      route: [
        '«Montrer que» f′(x) = 6(x − 2)(x + 1). Rule (a pick): a polynomial, derived term by term, derivable on ℝ.',
        'Inner (a line): (2x³)′ = 6x². Derive (lines): f′(x) = 6x² − 6x − 12 = 6(x² − x − 2) = 6(x − 2)(x + 1) (check (x − 2)(x + 1) = x² − x − 2).',
        'Confusions: x kept on the linear term (linear_term_kept_x), the constant kept (constant_derivative_kept), the exponent kept (power_keeps_exponent). The target is printed: never accept it alone.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'a model x⁵ + 2x (a polynomial, no break)' },
        { name: 'TangentSlope', when: 'a model x³ at 1, 2x² − x + 6 at 1' },
      ],
    },
    sf1B2b: {
      hybridOnly: true,
      route: [
        'Table of f. Sign (a pick): 6 > 0, so f′ has the sign of (x − 2)(x + 1): + 0 − 0 +. Confusion: the sign inverted (trinomial_sign_inverted).',
        'Values (lines): f(−1) = 8, f(2) = −19. Confusions: (−1)³ = 1 (cube_of_negative), the abscissa given as the extremum (sf1_extremum_is_abscissa).',
        'Ends (a pick): −∞ at −∞, +∞ at +∞, from 1. Table (a pick): ↗ 8 ↘ −19 ↗, maximum local 8 at −1, minimum local −19 at 2. Confusion: arrows against the sign (sign_arrow_mismatch).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['sign-of-product', 'limit-at-infinity'],
      components: [
        { name: 'FunctionPlot', when: 'a model p(x) = x³ − 3x with colorBySign, its turning points at ±1, its far ends; never f' },
      ],
    },
    sf1B3a: {
      hybridOnly: true,
      route: [
        'Tangent T at 0. Slope (a line): f′(0) = 6(0 − 2)(0 + 1) = −12, from 2.a.',
        'Value (a line): f(0) = 1 (only the constant stays).',
        'Line (a line): y = −12(x − 0) + 1 = −12x + 1. Confusion: the sign inside x − a lost (tangent_sign).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        { name: 'TangentSlope', when: 'a model rational g(x) = x − 2 + 9/(x − 2) at 8; never f' },
      ],
    },
    sf1B3b: {
      hybridOnly: true,
      route: [
        'Horizontal tangents. Rewrite (a pick): horizontal ⇔ slope 0 ⇔ f′(x) = 0. Confusions: solving f(x) = 0 (sf1_axis_cut), slope 1 (sf1_axis_slope_one).',
        'Solve (one ⇔ line): 6(x − 2)(x + 1) = 0 ⇔ (x − 2)(x + 1) = 0.',
        'Conclude (a pick): the points (−1, 8) and (2, −19), ordinates read in the table. Confusion: the abscissas only (point_ordinate_missing).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'product-zero'],
      prerequisites: ['derivative-meaning'],
      components: [
        { name: 'TangentSlope', when: 'a model p(x) = x³ − 3x at its turning points −1 and 1' },
        { name: 'FunctionPlot', when: 'its derivative 3(x − 1)(x + 1) cutting the axis; p with its two points' },
      ],
    },
  },
  '3s-nombre-derive-ex4': {
    nd4Q1: {
      hybridOnly: true,
      route: [
        'f(x) = x² − 3x + 2 for x < 2, √(x² + 5) − 3 for x ≥ 2. Pick (card rewrite): at 2⁻ the expression is the polynomial, no forme indéterminée. Confusions: the other piece (nd4_wrong_piece), a forme indéterminée seen (not_indeterminate).',
        'Limit (one lim line): lim(x→2⁻) f(x) = 4 − 6 + 2 = 0.',
        'Interpret (a pick): f(2) = √9 − 3 = 0 equals the limit, so f is continue en 2. Confusions: a value is enough (nd4_value_only), two formulas cut the curve (nd4_two_formulas).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'writing-conclusion'],
      prerequisites: ['order-of-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model g(x) = x² − 4x + 5 (x < 4), √(x² + 9) (x ≥ 4), one piece at a time with the point at 4; never f',
        },
      ],
    },
    nd4Q2a: {
      hybridOnly: true,
      route: [
        'Rate of u = √(x² + 5) − 3 at 2⁺: multiply by the quantité conjuguée √(x² + 5) + 3, the top is x² − 4 = (x − 2)(x + 2): (x + 2)/(√(x² + 5) + 3) (lim line). Confusion: the conjugate with − (nd4_conj_sign).',
        'Limit: 4/6 = 2/3, so f′_d(2) = 2/3. Confusions: 0, the value for the nombre dérivé (nd4_rate_is_value); 4/3, the conjugate applied to the top only (nd4_conj_half).',
        'Interpret (a pick): f dérivable à droite en 2. Confusion: 0/0 at first means not dérivable (nd4_fi_not_derivable).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'TangentSlope',
          when: 'the model g on its right piece √(x² + 9) at 4: the secants turn into the right half-tangent; never f',
        },
      ],
    },
    nd4Q2c: {
      hybridOnly: true,
      route: [
        'Rate of v = x² − 3x + 2 at 2⁻: f(2) = 0 and x² − 3x + 2 = (x − 1)(x − 2), so the rate is x − 1 (lim line).',
        'Limit: 1, so f′_g(2) = 1. Confusion: 0, the value for the nombre dérivé (nd4_rate_is_value).',
        'Interpret (a pick): f dérivable à gauche en 2. Confusion: one side is enough (nd4_one_side_enough).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['distributivity'],
      components: [
        {
          name: 'TangentSlope',
          when: 'the model g on its left piece x² − 4x + 5 at 4; never f',
        },
      ],
    },
    nd4Q2d1: {
      hybridOnly: true,
      route: [
        'Right half-tangent on u at 2: slope u′(2) = 2/√9 = 2/3, value u(2) = 0 (two lines).',
        'Line: y = (2/3)(x − 2) + 0 = 2x/3 − 4/3, for x ≥ 2. Confusions: 2x/3 + 4/3 (tangent_sign), x − 2, the left slope (nd4_side_swapped).',
        'Conclude (a pick): 2/3 ≠ 1, f is not dérivable en 2, a point anguleux. Confusions: continue so dérivable (nd4_cont_enough), one side is enough (nd4_one_side_enough).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'the model g on its right piece at 4, for the slope, the value and the line; never f',
        },
        {
          name: 'FunctionPlot',
          when: 'the corner m(x) = 3 − |x − 4| for the point anguleux',
        },
      ],
    },
    nd4Q2d2: {
      hybridOnly: true,
      route: [
        'Left half-tangent on v at 2: slope v′(2) = 2·2 − 3 = 1, value v(2) = 0 (two lines).',
        'Line: y = 1(x − 2) + 0 = x − 2, for x ≤ 2. Confusions: 2x/3 − 4/3, the right slope (nd4_side_swapped), x + 2 (tangent_sign).',
        'Conclude (a pick): two half-tangents, each with its side. Confusions: the average of the slopes (nd4_average_slopes), whole lines (nd4_half_whole_line).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'the model g on its left piece at 4; never f',
        },
        {
          name: 'FunctionPlot',
          when: 'the corner m(x) = 3 − |x − 4|: a half-line on each side',
        },
      ],
    },
    nd4Q3a: {
      hybridOnly: true,
      route: [
        'Idea (a pick): en revenant à la définition = the rate with h, (f(a + h) − f(a))/h, for a < 2. Confusions: the rule 2x − 3 used directly (nd4_rule_not_definition), the value f(a) alone (nd4_value_not_rate).',
        'Compute (lines in a and h): f(a + h) − f(a) = 2ah + h² − 3h, divided by h: 2a − 3 + h. Confusion: h dropped before the limit, 2a − 3 (nd4_h_dropped).',
        'Conclude (a pick): h → 0 gives f′(a) = 2a − 3, a real number, so f is dérivable en a. Confusions: h kept (nd4_h_kept), 0/0 means not dérivable (nd4_fi_not_derivable).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'writing-domain-check'],
      prerequisites: ['distributivity'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model k(x) = x² − 6x: the secants between a and a + h become the tangent; never f',
        },
      ],
    },
    nd4Q3b1: {
      hybridOnly: true,
      route: [
        'Condition (a pick): parallel to y = −x + 5 means the same slope, f′(x) = −1. Confusions: f(x) = the line (parallel_as_intersection), the perpendicular rule (parallel_as_perpendicular).',
        'Solve (one ⇔ chain): 2x − 3 = −1 ⇔ 2x = 2 ⇔ x = 1.',
        'Conclude (a pick): 1 < 2, the point B(1, 0) with f(1) = 0. Confusions: the slope −1 as the ordinate (nd4_slope_as_ordinate), the ordinate from the line (point_ordinate_missing).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'product-zero'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'the model k(x) = x² − 6x with its tangent parallel to y = 4x + 1 at 5; never f',
        },
        {
          name: 'FunctionPlot',
          when: 'the model k with the point (5, −5) on its curve',
        },
      ],
    },
    nd4Q3b2: {
      hybridOnly: true,
      route: [
        'Slope (a line): f′(1) = 2·1 − 3 = −1.',
        'Parallel (a pick): −1 is the slope of y = −x + 5, so the tangent is parallel. Confusions: parallel = the same line (parallel_as_same_line), the perpendicular rule (parallel_as_perpendicular).',
        'Value f(1) = 0, then the line y = −1(x − 1) + 0 = −x + 1. Confusion: −x − 1 (tangent_sign).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'the model k at 5 for the slope, the parallel and the line; never f',
        },
        {
          name: 'FunctionPlot',
          when: 'the model k with its point, for the value',
        },
      ],
    },
    nd4Q4: {
      hybridOnly: true,
      route: [
        'Rewrite (lim line): x² − 4 = (x − 2)(x + 2), so the quotient is the rate of 2.a times 1/(x + 2) = 1/(√(x² + 5) + 3).',
        'Limit: 1/6 (2/3 × 1/4). Confusion: 2/3, the rate of 2.a alone (nd4_q4_rate_only).',
        'Interpret (a pick): the nombre dérivé à droite times the limit of the other fraction. Confusion: forme indéterminée means no limit (nd4_fi_no_limit).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model quotient q(x) = (√(x² + 9) − 5)/(x² − 4x) near 4⁺; never f',
        },
      ],
    },
  },
  '3s-derivee-ex2': {
    fd2Q1a: {
      hybridOnly: true,
      route: [
        'Arch y = 12 − x², door KHMN of half-width x in ]0, 2√3[. Rewrite (a pick): the curve cuts the x-axis where y = 0, so 12 − x² = 0. Confusions: x = 0 (fd2_axis_swap), 12 − x² > 0 (fd2_above_not_cut).',
        'Solve (card solve, one ⇔ line): 12 − x² = 0 ⇔ x² = 12 ⇔ S = {−2√3 ; 2√3}.',
        'Conclude (a pick): the points (−2√3, 0) and (2√3, 0). Confusions: only 2√3 (fd2_one_root), ±6 from √12 = 6 (fd2_sqrt_half). Never first: 2√3.',
      ],
      notationAfter: null,
      skills: ['product-zero', 'writing-conclusion'],
      prerequisites: ['product-zero'],
      components: [
        { name: 'FunctionPlot', when: 'a model arch h(x) = 7 − x² with its two cut points ±√7; never 12 − x²' },
      ],
    },
    fd2Q1b1: {
      hybridOnly: true,
      route: [
        'Idea (a pick): KH = 2x, HM = 12 − x², so f(x) = 2x(12 − x²). Confusions: KH = x (fd2_half_width), KH + HM (fd2_area_sum).',
        'Rewrite (one line): 2x(12 − x²) = 24x − 2x³. Slips: 24x − 2x² (fd2_power_lost), 12x − x³ (fd2_half_width).',
        'Conclude (a pick): for every x in ]0, 2√3[, in m². Confusions: for every real x (fd2_domain_forgotten), in m (fd2_area_unit).',
      ],
      notationAfter: null,
      skills: ['distributivity', 'powers-rules'],
      prerequisites: ['distributivity'],
      components: [
        { name: 'FunctionPlot', when: 'the model arch h(x) = 7 − x² with a door drawn by two vlines at ±1,5 and an hline at 4,75; never 12 − x²' },
      ],
    },
    fd2Q1b2: {
      hybridOnly: true,
      route: [
        'Idea (a pick): g(x) = 2(KH + HM) = 2(2x + 12 − x²). Confusions: KH + HM (fd2_half_perimeter), 4 × KH (fd2_square_door).',
        'Rewrite (one line): 2(2x + 12 − x²) = −2x² + 4x + 24. Slips: −x² + 2x + 12 (fd2_half_perimeter), −2x² + 2x + 24 (fd2_width_once).',
        'Conclude (a pick): for every x in ]0, 2√3[, in m. Confusions: for every real x (fd2_domain_forgotten), in m² (fd2_area_unit).',
      ],
      notationAfter: null,
      skills: ['distributivity', 'powers-rules'],
      prerequisites: ['distributivity'],
      components: [
        { name: 'FunctionPlot', when: 'the model arch h(x) = 7 − x² with a door drawn by two vlines at ±1,5 and an hline at 4,75; never 12 − x²' },
      ],
    },
    fd2Q2a1: {
      hybridOnly: true,
      route: [
        'Rule (a pick): f is a polynomial, derive term by term. Confusions: the quotient rule (fd2_rule_quotient), (xⁿ)′ = xⁿ⁻¹ (fd2_power_rule_half).',
        'Inner (one line): (x³)′ = 3x².',
        'Derive (one line): f′(x) = 24 − 6x² = 6(4 − x²) = 6(2 − x)(2 + x). Slips: 24 − 6x³ (fd2_power_keeps), 24x − 6x² (fd2_linear_kept). Never first: the factorised form.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'a model h(x) = 48x − x³ on [0, 6,9] with its derivative u(x) = 48 − 3x² in colorBySign; never f' },
      ],
    },
    fd2Q2a2: {
      hybridOnly: true,
      route: [
        'Sign (a pick): on ]0, 2√3[, 6 > 0 and 2 + x > 0, so f′ has the sign of 2 − x. Confusions: f′ < 0 everywhere (fd2_sign_minus), the sign on ℝ (fd2_interval_ignored).',
        'Top (one line): f(2) = 24 × 2 − 2 × 2³ = 32. Slip: 48 − 12 (fd2_cube_as_square).',
        'Ends (a pick): f → 0 at 0 and at 2√3. Confusions: limits at ±∞ (fd2_ends_infinity), f(2√3) = 48√3 (fd2_end_one_term).',
        'Table (a pick): increasing on ]0, 2], decreasing on [2, 2√3[, maximum f(2) = 32. Confusions: arrows swapped (fd2_arrow_swap), always increasing (fd2_max_at_end). Then the board draws f (FunctionPlot extra).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'the model u(x) = 48 − 3x² in colorBySign, then h(x) = 48x − x³ with its top at 4; never f' },
      ],
    },
    fd2Q2b: {
      hybridOnly: true,
      route: [
        'Replace (a pick): f(2) = 24 × 2 − 2 × 2³. Confusions: 2² for 2³ (fd2_cube_as_square), f′(2) (fd2_value_of_derivative).',
        'Value (one line): 48 − 16 = 32. Slip: 36 (fd2_cube_as_square).',
        'Conclude (a pick): x = 2, the door is 4 m wide and 8 m high, area 32 m². Confusions: width 2 (fd2_half_width), height 12 (fd2_height_constant). Never first: 4 m × 8 m.',
      ],
      notationAfter: null,
      skills: ['order-of-operations', 'writing-interpretation'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'the model arch h(x) = 7 − x² with a door drawn by two vlines at ±1,5 and an hline at 4,75; never 12 − x²' },
        { name: 'FunctionPlot', when: 'a model h(x) = 150x − 2x³ on [0, 8,6] with its top at 5 shown' },
      ],
    },
    fd2Q3a1: {
      hybridOnly: true,
      route: [
        'Rule (a pick): g is a polynomial, derive term by term. Confusions: fd2_rule_quotient, fd2_power_rule_half.',
        'Inner (one line): (x²)′ = 2x.',
        'Derive (one line): g′(x) = −4x + 4 = 4(1 − x). Slips: −4x + 28 (fd2_constant_kept), −2x + 4 (fd2_square_derivative).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        { name: 'FunctionPlot', when: 'a model k(x) = −x² + 6x + 5 on [0, 6] with v(x) = −2x + 6 in colorBySign; never g' },
      ],
    },
    fd2Q3a2: {
      hybridOnly: true,
      route: [
        'Sign (a pick): 4 > 0, so g′ has the sign of 1 − x. Confusions: sign swapped (fd2_affine_sign_swap), always positive (fd2_factor_sign_only).',
        'Top (one line): g(1) = −2 + 4 + 24 = 26. Slip: 2 + 4 + 24 (fd2_square_of_negative).',
        'Ends (a pick): g → 24 at 0 and 8√3 at 2√3. Confusions: 0 and 0 copied from f (fd2_ends_copied), 48 + 8√3 (fd2_square_of_negative).',
        'Table (a pick): increasing on ]0, 1], decreasing on [1, 2√3[, maximum g(1) = 26. Confusions: fd2_arrow_swap, maximum 24 at the end (fd2_max_at_end). Then the board draws g (FunctionPlot extra).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        { name: 'FunctionPlot', when: 'the model v(x) = −2x + 6 in colorBySign, then k(x) = −x² + 6x + 5 with its top at 3; never g' },
      ],
    },
    fd2Q3b: {
      hybridOnly: true,
      route: [
        'Replace (a pick): g(1) = −2 × 1² + 4 × 1 + 24. Confusions: (−2 × 1)² (fd2_square_of_negative), g′(1) (fd2_value_of_derivative).',
        'Value (one line): −2 + 4 + 24 = 26. Slip: 30 (fd2_square_of_negative).',
        'Conclude (a pick): x = 1, the door is 2 m wide and 11 m high, perimeter 26 m. Confusions: width 1 (fd2_half_width), height 12 (fd2_height_constant). Never first: 2 m × 11 m.',
      ],
      notationAfter: null,
      skills: ['order-of-operations', 'writing-interpretation'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'the model arch h(x) = 7 − x² with a door drawn by two vlines at ±1,5 and an hline at 4,75; never 12 − x²' },
        { name: 'FunctionPlot', when: 'a model k(x) = −x²/2 + 4x + 42 on [0, 9,1] with its top at 4 shown' },
      ],
    },
    fd2Q3c: {
      hybridOnly: true,
      route: [
        'Replace (a pick): the door of 2.b has x = 2, so its perimeter is g(2). Confusions: f(2) (fd2_area_perimeter_mixed), g(1) (fd2_same_door).',
        'Value (one line): g(2) = −8 + 8 + 24 = 24. Slip: 40 (fd2_square_of_negative).',
        'Conclude (a pick): 24 < 26, not the same door: the biggest area is not the biggest perimeter. Confusions: same door (fd2_same_door), the area door has the biggest perimeter (fd2_compare_wrong).',
      ],
      notationAfter: null,
      skills: ['order-of-operations', 'writing-interpretation'],
      prerequisites: ['order-of-operations'],
      components: [
        { name: 'FunctionPlot', when: 'the two models h(x) = 48x − x³ and k(x) = −x² + 6x + 5 with their tops at different x; never f and g' },
      ],
    },
  },
  '3s-nombre-derive-ex5': {
    nd5Q1: {
      hybridOnly: true,
      route: [
        'f(x) = √(x² − 2x − 8). Domain: pick «what is under the root ≥ 0» (card rewrite). Confusions: > 0 (nd5_root_strict), ≠ 0 like a denominator (nd5_root_as_den).',
        'Solve (card solve, one ⇔ line): x² − 2x − 8 ≥ 0 ⇔ (x − 4)(x + 2) ≥ 0 ⇔ x ≤ −2 ou x ≥ 4. Confusion: the inside of the roots (nd5_sign_inside).',
        'Conclude (a pick): D_f = ]−∞, −2] ∪ [4, +∞[, roots included.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'sign-of-product'],
      prerequisites: ['sign-of-product'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model trinôme p(x) = x² − 6x coloured by sign (positive outside 0 and 6); never f',
        },
      ],
    },
    nd5Q2: {
      hybridOnly: true,
      route: [
        'Axis x = 1: pick «2 − x is in D_f, compute f(2 − x)» (card idea). Confusions: f(−x) (nd5_axis_parity), 1 + x (nd5_axis_plus).',
        'Rewrite (one line): √((2 − x)² − 2(2 − x) − 8) = √(4 − 4x + x² − 4 + 2x − 8) = √(x² − 2x − 8). Confusion: the minus on one term only, √(x² − 6x − 8) (nd5_minus_bracket).',
        'Conclude (a pick): f(2 − x) = f(x), so x = 1 is an axis of symmetry. Confusions: a centre (nd5_axis_center), x = 2 (nd5_axis_value).',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'distributivity'],
      prerequisites: ['distributivity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = √(x² − 6x), a mirror around x = 3; never f',
        },
      ],
    },
    nd5Q3a: {
      hybridOnly: true,
      route: [
        'Rate at 4⁺: 0/0. Rewrite (lim line): (f(x) − f(4))/(x − 4) = (x + 2)/√(x² − 2x − 8) (√((x + 2)/(x − 4)) also accepted).',
        'Limit: the bottom → 0⁺ and the top → 6, so +∞. Confusions: −∞ (nd5_inf_sign), 0 (nd5_rate_is_value).',
        'Interpret (a pick): not dérivable à droite en 4, a vertical demi-tangente at (4, 0). Confusions: «f′(4) = +∞» (nd5_infinite_derivable), horizontal (nd5_horizontal).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'limit-at-a-point'],
      prerequisites: ['limit-at-a-point'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = √(x² − 6x) near 6, leaving its point vertically; never f',
        },
      ],
    },
    nd5Q3b: {
      hybridOnly: true,
      route: [
        'Rate at −2⁻ (the paper says «sans calcul»; the board computes it in one line, the symmetry by x = 1 is told): (f(x) − f(−2))/(x + 2) = (x − 4)/√(x² − 2x − 8).',
        'Limit: the top → −6, the bottom → 0⁺, so −∞. Confusion: +∞ copied from 3.a (nd5_sym_same_sign).',
        'Interpret (a pick): not dérivable à gauche en −2, a vertical demi-tangente at (−2, 0), the mirror of the one at 4.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'limit-at-a-point'],
      prerequisites: ['limit-at-a-point'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = √(x² − 6x) near 0, leaving its point vertically; never f',
        },
      ],
    },
    nd5Q4: {
      hybridOnly: true,
      route: [
        'f = √v with v = x² − 2x − 8 > 0 on ]4, +∞[: pick the rule (√v)′ = v′/(2√v) (card rule). Confusion: dérivable at 4 too (nd5_derivable_at_root).',
        'Inner (one line): v′(x) = 2x − 2.',
        'Derive (one line): 2(x − 1)/(2√(x² − 2x − 8)) = (x − 1)/√(x² − 2x − 8). Confusions: v′ forgotten (nd5_inner_forgotten), the 2 forgotten (nd5_half_forgotten). The line starting on (2x − 2)/(2√…) gets only a note today: lead him from 2(x − 1).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'quotient-rule'],
      prerequisites: ['quotient-rule'],
      components: [
        {
          name: 'TangentSlope',
          when: 'TangentSlope of a model k(x) = √(x² − 6x) at 8; never f',
        },
      ],
    },
    nd5Q5a: {
      hybridOnly: true,
      route: [
        'Start from f′(a) of 4 (a pick, card rewrite). Confusion: f(a) for f′(a) (nd5_value_for_slope).',
        'Solve (one ⇔ chain in a): (a − 1)/√(a² − 2a − 8) = 5/4 ⇔ 4(a − 1) = 5√(…) ⇔ 16(a − 1)² = 25(a² − 2a − 8) ⇔ 9a² − 18a − 216 = 0 ⇔ a² − 2a − 24 = 0. Squaring keeps ⇔ because both sides are positive (a > 1).',
        'Conclude (a pick): the equivalence with «a > 1», which holds since a > 4. Confusion: squaring with no sign condition (nd5_square_always).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'fractions-operations'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'TangentSlope',
          when: 'TangentSlope of a model n(x) = √(x² + 15) at 7 (slope 7/8); never f',
        },
      ],
    },
    nd5Q5b1: {
      hybridOnly: true,
      route: [
        'Parallel to y = (5/4)x ⇔ f′(a) = 5/4 (a pick, card rewrite). Confusion: perpendicular (nd5_perpendicular).',
        'Solve (one ⇔ chain): a² − 2a − 24 = 0 ⇔ (a − 6)(a + 4) = 0 ⇔ a = 6 on ]4, +∞[. Confusion: a = −4 kept (nd5_both_roots).',
        'Conclude (a pick): one point M₀(6, 4). Confusion: the ordinate is the slope (nd5_point_y_is_slope).',
      ],
      notationAfter: null,
      skills: ['product-zero', 'derivative-meaning'],
      prerequisites: ['product-zero'],
      components: [
        {
          name: 'TangentSlope',
          when: 'TangentSlope of a model n(x) = √(x² + 15) at 7; never f',
        },
      ],
    },
    nd5Q5b2: {
      hybridOnly: true,
      route: [
        'Slope (one line): f′(6) = (6 − 1)/√(36 − 12 − 8) = 5/4.',
        'Parallel (a pick): same slope as y = (5/4)x. Confusion: they must share a point (nd5_parallel_point).',
        'Value (one line): f(6) = √16 = 4.',
        'Line (one line): y = (5/4)(x − 6) + 4 = 5x/4 − 7/2. Confusions: 5x/4 + 23/2 (nd5_tangent_sign), 5x/4 + 4 (nd5_point_forgotten).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'distributivity'],
      prerequisites: ['distributivity'],
      components: [
        {
          name: 'TangentSlope',
          when: 'TangentSlope of a model n(x) = √(x² + 15) at 7 (tangent y = 7x/8 + 15/8); never f',
        },
      ],
    },
    nd5Q6a: {
      hybridOnly: true,
      route: [
        'Limit at 6, 0/0. Rewrite (lim line, quantité conjuguée): (√(x² − 2x − 8) − 4)/(x − 6) = (x + 4)/(√(x² − 2x − 8) + 4). Confusion: the minus kept in the conjugate (nd5_conj_sign).',
        'Limit: 10/8 = 5/4. Confusions: 0 (nd5_fi_as_zero), 4 = f(6) (nd5_rate_is_value).',
        'Interpret (a pick): the quotient is the rate of f at 6, so the limit is f′(6), the slope found in 5.b.',
      ],
      notationAfter: null,
      skills: ['forme-indeterminee', 'derivative-meaning'],
      prerequisites: ['forme-indeterminee'],
      components: [
        {
          name: 'TangentSlope',
          when: 'TangentSlope of a model n(x) = √(x² + 15) at 7 (the secant turns into the tangent); never f',
        },
      ],
    },
    nd5Q6b: {
      hybridOnly: true,
      route: [
        'Idea (a pick): f(6 + h) ≈ f(6) + f′(6)h with h = 0,02. Confusions: h = 6,02 (nd5_h_is_point), f(6) alone (nd5_approx_value_only).',
        'Compute (one line): 4 + (5/4) × 0,02 = 4,025.',
        'Conclude (a pick): √(6,02² − 2 × 6,02 − 8) ≈ 4,025, with ≈. Confusions: = (nd5_approx_exact), the slope (nd5_approx_slope).',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'order-of-operations'],
      prerequisites: ['order-of-operations'],
      components: [
        {
          name: 'TangentSlope',
          when: 'TangentSlope of a model n(x) = √(x² + 15) at 7 (the tangent hugging the curve); never f',
        },
      ],
    },
  },
  'bac2023c-st-ex3': {
    /*
     * Bac Sciences techniques, contrôle 2023, Ex3 (docs/exercises/BAC2023C-ST-EX3.md).
     * A balanced tetrahedral die with faces 1, 2, 2, 2; A = «la face porte 1».
     * Then two balls from a box of 2 red and 3 black: simultaneously if A,
     * successively with replacement if Ā. B = «les deux boules sont de même
     * couleur». Help examples use a 12-face die with five 7s, a box of 5 red
     * and 4 black, and model trees (2/9, 3/7, 4/5), never these numbers.
     */
    b23st3q1: {
      hybridOnly: true,
      route: [
        'Total (card total, a line): card(Ω) = 4, the four faces; «équilibré» means the faces are equally likely. Count faces, never distinct numbers.',
        'Favourable (card fav, a line): card(A) = 1, one face carries 1.',
        'Ratio (card ratio, a line): p(A) = 1/4.',
        'p(Ā) (pick p_not_a): p(Ā) = 1 − p(A) = 3/4. Confusions: 1/2 «two numbers» (b23st3_numbers_not_faces), 1/3 «one face against three» (b23st3_odds_not_probability, divides by the other faces instead of all faces).',
      ],
      notationAfter: null,
      skills: ['equiprobability', 'probability-by-counting', 'complement-event'],
      prerequisites: ['fractions-operations', 'event-as-set'],
      components: [
        { name: 'EventAreaModel', when: 'the four faces as equal cells, the face 1 coloured; for p(Ā) the same box filled by E and «non E»; for a new example a 12-face die with five 7s' },
      ],
    },
    b23st3q2a: {
      hybridOnly: true,
      route: [
        'Branch after A (card after_a, a line): two balls at once from 2 R + 3 N, «same colour» = two reds OR two blacks: (C(2,2) + C(3,2))/C(5,2) = (1 + 3)/10 = 2/5. The value alone is not credited (Montrer que).',
        'Branch after Ā (card after_na, a line): two draws with replacement, independent: (2/5)(2/5) + (3/5)(3/5) = 13/25.',
        'Tree (card tree, a pick): the branches of ONE node add to 1. Confusions: the two B branches adding to 1 (mut.sums_a_column), the same draw under A and Ā (b23st3_same_draw).',
      ],
      notationAfter: null,
      skills: ['simultaneous-draw', 'combinations-count', 'probability-tree'],
      prerequisites: ['fractions-operations', 'conditional-probability'],
      components: [
        { name: 'Urn', when: 'display mode, the box of 2 red and 3 black for the simultaneous draw' },
        { name: 'ProbabilityTree', when: 'a two-level R/N tree with the RR and NN paths marked for the draw with replacement; then the main tree A, Ā then B, B̄ for the pick «l\'arbre complet»' },
      ],
    },
    b23st3q2b: {
      hybridOnly: true,
      route: [
        'Path A then B (card a_and_f, a line): p(A ∩ B) = p(A) × p(B/A) = 1/4 × 2/5 = 1/10.',
        'Path Ā then B (card na_and_f, a line): p(Ā ∩ B) = 3/4 × 13/25 = 39/100; p(Ā) = 3/4 comes from question 1.',
        'Total (card f, a line): p(B) = 1/10 + 39/100 = 49/100 = 0,49 (the value the paper gives), because A and Ā partition the universe. Multiply along a path, add across paths.',
      ],
      notationAfter: null,
      skills: ['total-probability', 'probability-tree'],
      prerequisites: ['fractions-operations', 'conditional-probability'],
      components: [
        { name: 'ProbabilityTree', when: 'the two paths ending in B marked, one per card, both for the sum' },
      ],
    },
    b23st3q3: {
      hybridOnly: true,
      route: [
        'Known event (card cond, a line): «couleurs différentes» is B̄, it goes after the bar; p(B̄) = 1 − p(B) = 51/100.',
        'Path (card path, a line): p(A ∩ B̄) = p(A) × (1 − p(B/A)) = 1/4 × 3/5 = 3/20.',
        'Result (card back, a line): p(A/B̄) = (3/20)/(51/100) = 5/17, as a reduced fraction (the paper asks for a fraction).',
        'Difference (pick p_order): p(A/B̄) is not the tree branch p(B̄/A). Confusions: the branch taken as the answer (mut.condition_for_reverse), dividing upside down (mut.quotient_upside_down).',
      ],
      notationAfter: null,
      skills: ['reverse-conditional', 'complement-event'],
      prerequisites: ['fractions-operations', 'total-probability'],
      components: [
        { name: 'ProbabilityTree', when: 'the full tree, the path A → B̄ marked as the numerator and both B̄ leaves as the denominator' },
      ],
    },
  },
  '3s-etude-ex4': {
    et4A1: {
      hybridOnly: true,
      route: [
        'g(x) = x² − 4x + 1, multiple choice: which line is an axis of symmetry. Rule (a pick): x = a is an axis when g(2a − x) = g(x). Confusions: g(−x) (et4_axis_as_even), one value only (et4_axis_one_value).',
        'Rewrite (one line): g(4 − x) = (4 − x)² − 4(4 − x) + 1 = x² − 4x + 1.',
        'Conclude (a pick): b) x = 2. Confusions: y = 2 (et4_axis_horizontal), x = −2 (et4_axis_sign).',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model p(x) = x² + 6x + 5 with a vline at −3 (its axis); never g',
        },
      ],
    },
    et4A2: {
      hybridOnly: true,
      route: [
        'h(x) = x³ − 3x² + 2, multiple choice: which point is a centre of symmetry. Rule (a pick): (a, b) is a centre when h(2a − x) = 2b − h(x). Confusions: a point of the curve (et4_point_as_centre), h(−x) only (center_as_origin).',
        'Rewrite (one line): h(2 − x) = (2 − x)³ − 3(2 − x)² + 2 = −x³ + 3x² − 2 = −h(x).',
        'Conclude (a pick): b) (1, 0); the other answers fail the identity. Confusion: centre and axis mixed (center_axis_confused).',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model q(x) = x³ + 6x² + 9x + 1 with its centre (−2, −1) marked; never h',
        },
      ],
    },
    et4A3: {
      hybridOnly: true,
      route: [
        'k(x) = −(x − 1)³, multiple choice on its variations. Sign (a pick): k′(x) = −3(x − 1)² ≤ 0, zero only at 1. Confusion: a square makes it positive (square_means_positive).',
        'Ends (a pick): +∞ at −∞, −∞ at +∞. Confusion: swapped (ends_swapped).',
        'Table (a pick): b) strictly decreasing on ℝ. Confusion: the flat point at 1 breaks the monotony (et4_flat_point_breaks).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model m(x) = −2(x + 3)³ with its flat point at −3 marked; never k',
        },
      ],
    },
    et4B1a: {
      hybridOnly: true,
      route: [
        'f(x) = (2x + 3)/(x + 1). Domain: pick «x + 1 ≠ 0» (card rewrite). Confusions: the numerator ≠ 0 (domain_numerator), x + 1 > 0 (domain_sqrt_rule).',
        'Solve (one ⇔ line): x + 1 = 0 ⇔ x = −1.',
        'Conclude (a pick): D_f = ]−∞, −1[ ∪ ]−1, +∞[. Confusion: D_f = {−1} (domain_inverted).',
      ],
      notationAfter: null,
      skills: ['writing-domain-check', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) with a vline at 4 (the gap in the domain); never f',
        },
      ],
    },
    et4B1b: {
      hybridOnly: true,
      route: [
        'Show f(x) = 2 + 1/(x + 1) on D_f. Idea (a pick): write the numerator with the denominator, 2x + 3 = 2(x + 1) + 1.',
        'Rewrite (one line): f(x) = (2x + 2 + 1)/(x + 1) = 2 + 1/(x + 1). Confusion: 2 + 3/(x + 1), the rest kept (et4_rest_kept).',
        'Conclude (a pick): true for every x ≠ −1. Confusions: the domain forgotten (et4_domain_forgotten), one value as a proof (et4_one_value).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) with an hline at 5 (the number of the new writing)',
        },
      ],
    },
    et4B2a1: {
      hybridOnly: true,
      route: [
        'Limit of f at −∞: ∞/∞, a forme indéterminée. Rewrite (lim line) with the form of 1.b: lim (2 + 1/(x + 1)).',
        'Limit: 1/(x + 1) → 0, so 2. Confusions: 3, the ratio of the constants (et4_const_ratio); 1 (fi_as_one).',
        'Interpret (a pick): y = 2 is a horizontal asymptote at −∞. Confusion: x = 2 (et4_asymptote_axis_swap).',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['forme-indeterminee'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) and its horizontal asymptote y = 5',
        },
      ],
    },
    et4B2a2: {
      hybridOnly: true,
      route: [
        'Limit of f at +∞, same route as at −∞: rewrite with 2 + 1/(x + 1) (lim line).',
        'Limit: 2. Confusions: 3 (et4_const_ratio), 1 (fi_as_one).',
        'Interpret (a pick, paper 2.b): y = 2 is a horizontal asymptote at −∞ and +∞. Confusion: a finite limit gives no asymptote (et4_finite_no_asymptote).',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity', 'forme-indeterminee'],
      prerequisites: ['forme-indeterminee'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) and its horizontal asymptote y = 5',
        },
      ],
    },
    et4B2a3: {
      hybridOnly: true,
      route: [
        'Limit of f at −1 on the left. Pick: the numerator → 1, the denominator → 0 and is negative on the left. Confusions: the same sign on both sides (side_sign), x replaced by −1 (value_at_pole).',
        'Limit (one line): lim(x→−1⁻) f(x) = −∞. Confusion: +∞ (pole_side).',
        'Interpret (a pick): the curve goes down along x = −1. Confusion: the curve crossing x = −1 (curve_crosses_pole).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['asymptote-interpretation'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) near its vline x = 4',
        },
      ],
    },
    et4B2a4: {
      hybridOnly: true,
      route: [
        'Limit of f at −1 on the right. Pick: the numerator → 1, the denominator → 0 and is positive on the right.',
        'Limit (one line): lim(x→−1⁺) f(x) = +∞. Confusion: −∞ (pole_side).',
        'Interpret (a pick, paper 2.b): x = −1 is a vertical asymptote. Confusions: y = −1 (et4_asymptote_axis_swap), the asymptote forgotten (vertical_asymptote_forgotten).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['asymptote-interpretation'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) near its vline x = 4',
        },
      ],
    },
    et4B3a1: {
      hybridOnly: true,
      route: [
        'Show f′(x) = −1/(x + 1)² (the target is given). Rule (a pick): the quotient rule (u′v − uv′)/v². Confusions: the product rule (rule_product_for_quotient), u′/v′ (derivative_apart_card).',
        'Inner (one line): v′(x) = 1 for v(x) = x + 1.',
        'Derive (one line): (2(x + 1) − (2x + 3)·1)/(x + 1)² = −1/(x + 1)². Confusions: 1/(x + 1)² (quotient_sign), −1/(x + 1) (den_not_squared).',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4), then v(x) = x − 4 (slope 1) and r′ = −1/(x − 4)² entirely below the axis',
        },
      ],
    },
    et4B3a2: {
      hybridOnly: true,
      route: [
        'Table of f. Sign (a pick): f′(x) < 0 on each interval of D_f. Confusions: positive because of the square (square_means_positive), a sign at −1 (sign_change_outside).',
        'Ends (a pick): 2, −∞ | +∞, 2, from the limits of question 2.a. Confusion: swapped (ends_swapped).',
        'Table (a pick): f decreasing on ]−∞, −1[ and on ]−1, +∞[, not on D_f (f(−2) = 1 < f(0) = 3). Confusion: «decreasing on D_f» (et4_dec_on_union).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4): its two descending pieces, the right one higher (r(3) = 4 < r(5) = 6); and r′ below the axis',
        },
      ],
    },
    et4B3b: {
      hybridOnly: true,
      route: [
        'Show I(−1, 2) is a centre of symmetry. Rule (a pick): for x in D_f, −2 − x is in D_f and f(−2 − x) = 4 − f(x). Confusion: f(−x) (center_as_origin).',
        'Rewrite (one line): f(−2 − x) = (2(−2 − x) + 3)/((−2 − x) + 1) = (2x + 1)/(x + 1) = 4 − f(x).',
        'Conclude (a pick): I is a centre. Confusions: I expected on the curve (et4_point_as_centre), 2 in place of 2b (center_axis_confused).',
      ],
      notationAfter: null,
      skills: ['domain-symmetric', 'algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) with both asymptotes: their crossing (4, 5) is the centre',
        },
      ],
    },
    et4B4a1: {
      hybridOnly: true,
      route: [
        'Intersection with (Oy). Pick: x = 0, and 0 is in D_f. Confusion: y = 0 (et4_axes_swapped).',
        'Value (one line): f(0) = (2·0 + 3)/(0 + 1) = 3. Confusion: 2, the number of 2 + 1/(x + 1) alone (et4_value_rest).',
        'Conclude (a pick): the point (0, 3). Confusion: (3, 0) (et4_coords_swapped).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'variation-table'],
      prerequisites: ['variation-table'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) with the point at x = 0 marked (r(0) = 19/4)',
        },
      ],
    },
    et4B4a2: {
      hybridOnly: true,
      route: [
        'Intersection with (Ox). Pick: a quotient is 0 when its numerator is 0 (the denominator is not 0). Confusion: the denominator set to 0 (et4_zero_from_den).',
        'Solve (one ⇔ line): (2x + 3)/(x + 1) = 0 ⇔ 2x + 3 = 0 ⇔ x = −3/2, and −3/2 ≠ −1.',
        'Conclude (a pick): the point (−3/2, 0). Confusion: (0, −3/2) (et4_coords_swapped).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-interpretation'],
      prerequisites: ['writing-interpretation'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) crossing the horizontal axis at 19/5',
        },
      ],
    },
    et4B4b: {
      hybridOnly: true,
      route: [
        'Sketch. Asymptotes (a pick): x = −1 and y = 2. Confusions: one only (vertical_asymptote_forgotten), swapped (et4_asymptote_axis_swap).',
        'Symmetry (a pick): about I(−1, 2): one piece gives the other by a half-turn. Confusion: the origin (center_as_origin).',
        'Curve (a pick): two decreasing pieces through (0, 3) and (−3/2, 0), never joined across x = −1. Confusions: joined (curve_crosses_pole), going up (derivative_sign_reversed).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'asymptote-interpretation'],
      prerequisites: ['asymptote-interpretation'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model r(x) = (5x − 19)/(x − 4) = 5 + 1/(x − 4) with its asymptotes and the point on (Oy); then the board plot of f once the picks are done',
        },
      ],
    },
  },
  '4s-derivabilite-ex2': {
    dv2Q1a1: {
      hybridOnly: true,
      route: [
        'f(x) = 1 + 1/(1 + x) on I = [1, 2]. Pick (card rule): (1/v)′ = −v′/v² with v = 1 + x. Confusion: the plus sign kept.',
        'Inner (one line): v′(x) = 1.',
        'Derive (one line, from the rule): f′(x) = 0 − 1/(1 + x)² = −1/(1 + x)². Confusions: 1/(1 + x)², the minus lost (quotient_sign); −1/(1 + x), the denominator not squared (den_not_squared).',
      ],
      notationAfter: null,
      skills: ['quotient-rule', 'derivative-meaning'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the curve of f on I going down after f′; help pictures use models 1/(x + 4) and x + 4, never f',
        },
      ],
    },
    dv2Q1a2: {
      hybridOnly: true,
      route: [
        'Pick (card rewrite): (1 + x)² > 0, so |f′(x)| = 1/(1 + x)².',
        'Compare (one line): on I, 1 + x ≥ 2, (1 + x)² ≥ 4, so 1/(1 + x)² ≤ 1/4. Confusions: the order kept when inverting (dv2_inverse_order); the end 3 used instead of 2.',
        'Conclude (a pick): for every x in I, |f′(x)| ≤ 1/4.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'derivative-meaning'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'help only: models 1/(x + 3)² and |x|',
        },
      ],
    },
    dv2Q1b: {
      hybridOnly: true,
      route: [
        'Pick (card rewrite): bound f(x) from above and from below on I.',
        'Upper (one line): 1/(1 + x) ≤ 1/2, so f(x) ≤ 3/2 ≤ 2.',
        'Lower (one line): 1/(1 + x) ≥ 1/3, so f(x) ≥ 4/3 ≥ 1.',
        'Conclude (a pick): f(I) ⊂ I. Confusion: the inclusion read the wrong way, I ⊂ f(I) (dv2_inclusion_way).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'fractions-operations'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the curve of f between the lines y = 1 and y = 2 (hline markers); help: model 3 + 2/(x + 2)',
        },
      ],
    },
    dv2Q2a: {
      hybridOnly: true,
      route: [
        'φ(x) = f(x) − x. Pick (card sign): φ′ = f′ − 1 < 0, φ strictly decreasing. Confusion: φ increasing (dv2_sum_monotone).',
        'Pick (card ends): φ(1) = 1/2 > 0 and φ(2) = −2/3 < 0.',
        'Proof chain with its «car»: φ continuous (usual functions), strictly decreasing (1.a and the sign of φ′), signs at the ends (calculation), so one solution α in I (solution unique). Confusion: the TVI alone given for uniqueness (dv2_tvi_unique).',
      ],
      notationAfter: null,
      skills: ['ivt-encadrement', 'writing-conclusion'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the curve of φ crossing 0 once, colored by sign; help: model 4 − x²',
        },
      ],
    },
    dv2Q2b: {
      hybridOnly: true,
      route: [
        'Pick (card rewrite): multiply by 1 + x > 0.',
        'Solve (one line of equivalences): 1 + 1/(1 + x) = x ⇔ x² = 2 ⇔ x = √2.',
        'Conclude (a pick): α = √2 because −√2 is not in I. Confusion: −√2 kept (dv2_negative_root).',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'writing-conclusion'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'help only: the line x + 3 and the parabola x² − 7 meeting',
        },
      ],
    },
    dv2Q3: {
      hybridOnly: true,
      route: [
        'Proof chain with its «car»: f dérivable on I, |f′| ≤ 1/4 on I (1.a), f(√2) = √2 (2.b), so the inégalité des accroissements finis applies between x and √2. Confusion: a number outside I (dv2_point_in_I).',
        'Compare (one line): |f(x) − √2| = |f(x) − f(√2)| ≤ (1/4)|x − √2|.',
        'Conclude (a pick): for every x in I.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'help only: model √x',
        },
      ],
    },
    dv2Q4a1: {
      hybridOnly: true,
      route: [
        'a = 3/2, b = f(a). Pick (card replace): x becomes 3/2 everywhere.',
        'Value (one line): 1 + 1/(1 + 3/2) = 1 + 2/5 = 7/5. Confusion: 1/(5/2) written 5/2, so 5/3 (dv2_fraction_inverse).',
        'Conclude (a pick): 1 < 7/5 < 2, b is in I.',
      ],
      notationAfter: null,
      skills: ['fractions-operations', 'order-of-operations'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the point of f at 3/2 with its value; help: model 1 + 1/(3 + x)',
        },
      ],
    },
    dv2Q4a2: {
      hybridOnly: true,
      route: [
        'c = f(b) with b = 7/5. Pick (card replace).',
        'Value (one line): 1 + 1/(1 + 7/5) = 1 + 5/12 = 17/12. Confusion: 12/7 (dv2_fraction_inverse).',
        'Conclude (a pick): c is in I.',
      ],
      notationAfter: null,
      skills: ['fractions-operations', 'order-of-operations'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the point of f at 7/5 with its value; help: model 1 + 1/(3 + x)',
        },
      ],
    },
    dv2Q4a3: {
      hybridOnly: true,
      route: [
        'd = f(c) with c = 17/12. Pick (card replace).',
        'Value (one line): 1 + 1/(1 + 17/12) = 1 + 12/29 = 41/29. Confusion: 29/17 (dv2_fraction_inverse).',
        'Conclude (a pick): d is in I.',
      ],
      notationAfter: null,
      skills: ['fractions-operations', 'order-of-operations'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the point of f at 17/12 with its value; help: model 1 + 1/(3 + x)',
        },
      ],
    },
    dv2Q4b: {
      hybridOnly: true,
      route: [
        'Proof chain with its «car»: a, b, c are in I (1.b and the values), so question 3 applies in a, in b and in c. Confusion: forgetting to check they are in I (dv2_point_in_I).',
        'Compare (one chain): |d − √2| ≤ (1/4)|c − √2| ≤ (1/4)²|b − √2| ≤ (1/4)³|a − √2|, one factor 1/4 per step; the chain must end on the (1/4)³ form. Confusion: (1/4)³ read as 3/4 (dv2_power_as_product).',
        'Conclude (a pick): the inequality asked.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'powers-rules'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'help only: the shrinking model 3·(1/3)^x',
        },
      ],
    },
    dv2Q4c1: {
      hybridOnly: true,
      route: [
        'Pick (card idea): from 1,4 < √2 < 1,5, subtracting from 3/2 reverses the order. Confusion: the order kept (dv2_reverse_order).',
        'Compare (one line): 0 = 3/2 − 1,5 < 3/2 − √2 < 3/2 − 1,4 = 0,1.',
        'Conclude (a pick): a − √2 is positive, |a − √2| < 0,1.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'order-of-operations'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'help only: the line −x reversing the order',
        },
      ],
    },
    dv2Q4c2: {
      hybridOnly: true,
      route: [
        'Pick (card idea): use 4.b and 4.c1 together.',
        'Compare (one chain): |d − √2| ≤ (1/64)|a − √2| < 0,1/64 = 1/640 < 0,002. Confusion: (1/4)³ computed as 3/4 (dv2_power_as_product).',
        'Conclude (a pick): d is a valeur approchée of √2 à 2·10⁻³ près; d is not equal to √2.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a and b on the curve of f with the line y = √2; help: model 3·(1/3)^x',
        },
      ],
    },
  },
  '4s-exp-ex2': {
    xp11a: {
      hybridOnly: true,
      route: [
        'Solve e^(2x) − 3eˣ + 2 = 0 in ℝ. Letter (card cond, a pick): put X = eˣ > 0, it becomes X² − 3X + 2 = 0. Confusions: ln taken term by term (xp1_ln_of_sum); e^(2x) read as 2eˣ (xp1_e2x_double).',
        'Solve (card solve, a chain of ⇔ lines: eˣ = 1 ou eˣ = 2 ⇔ x = 0 ou x = ln 2). Set (card conclude, a pick): S = {0 ; ln 2}. Confusions: S = {1 ; 2}, the values of X kept (xp1_letter_values); S = {ln 2}, eˣ = 1 forgotten (xp1_root_lost).',
        'Never first: the set of solutions.',
      ],
      notationAfter: null,
      skills: ['exp-rules'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'eˣ with horizontal lines y = 4 and y = 6 (hline markers): each positive level meets the curve once; never the equation of the exercise',
        },
      ],
    },
    xp11b: {
      hybridOnly: true,
      route: [
        'Solve eˣ ≤ 3e^(−x) in ℝ. Multiply (card cond, a pick): eˣ > 0, so e^(2x) ≤ 3 and the sense stays. Confusions: the sense flipped because of the minus (xp1_sense_flipped); ln(3e^(−x)) = 3 − x (xp1_ln_product).',
        'Solve (card solve, ⇔ lines to x ≤ ln(3)/2). Set (card conclude, a pick): S = ]−∞ ; ln(3)/2]. Confusion: the division by 2 forgotten, ]−∞ ; ln 3] (xp1_half_lost).',
      ],
      notationAfter: null,
      skills: ['exp-rules', 'inequalities'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model e^(2x) − 6 coloured by sign: negative on the left, so «inférieur» gives an interval from −∞',
        },
      ],
    },
    xp12a1: {
      hybridOnly: true,
      route: [
        'lim f at +∞ for f(x) = x − 1 + 2e^(−x). Terms (card rewrite, a pick): x − 1 → +∞, 2e^(−x) → 0, no forme indéterminée. Confusion: e^(−x) read like eˣ (xp1_exp_minus_sign).',
        'Limit (card limit, a lim line): +∞; the slip −∞ is inf_sign. Interpret (a pick): no horizontal asymptote (xp1_asym_kind if he says there is one).',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'limit-at-infinity'],
      prerequisites: ['exp-limits'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model k(x) = x + 2 + 4e^(−x) climbing, or 3 + e^(−x) with hline y = 3 for what a horizontal asymptote needs; never f',
        },
      ],
    },
    xp12a2: {
      hybridOnly: true,
      route: [
        'Show Δ: y = x − 1 is an asymptote at +∞. Difference (card rewrite, a lim line): f(x) − (x − 1) = 2e^(−x). Confusion: −2e^(−x) (xp1_diff_sign).',
        'Limit (card limit, a lim line): 0. Confusion: the limit taken as 2, the coefficient (xp1_remainder_as_limit). Interpret (a pick): Δ asymptote oblique at +∞.',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'asymptote-interpretation'],
      prerequisites: ['limit-at-infinity'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model k with its line y = x + 2, or the difference 4e^(−x) going to 0',
        },
      ],
    },
    xp12a3: {
      hybridOnly: true,
      route: [
        'Position of (C) and Δ. Difference (card rewrite, a line): f(x) − (x − 1) = 2e^(−x). Compare (card compare, a line): 2e^(−x) > 0 on ℝ.',
        'Conclude (a pick): (C) above Δ on ℝ, never meeting it. Confusions: position_reversed, curve_meets_asymptote. Then a FunctionPlot of 3e^(−x/2) by sign (explore).',
      ],
      notationAfter: null,
      skills: ['sign-of-product', 'asymptote-interpretation'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a difference that never touches the axis (3e^(−x/2) or 4e^(−x), colorBySign); after the pick, the board plot',
        },
      ],
    },
    xp12b1: {
      hybridOnly: true,
      route: [
        'Verify f(x) = e^(−x)(2 + (x − 1)eˣ) for all real x. Idea (a pick): e^(−x)·eˣ = 1, put the exponential in factor. Rewrite (a line, f to the printed form). Confusion: e^(−x)(2 + x − 1), eˣ lost (xp1_factor_lost).',
        'Conclude (a pick): true for every real x. Confusions: «only for x > 0» (claim_domain_shrunk); one value tested as a proof (xp1_one_value_proof).',
      ],
      notationAfter: null,
      skills: ['exp-rules'],
      prerequisites: ['exp-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model k on the left side: the new writing draws the same curve',
        },
      ],
    },
    xp12b2: {
      hybridOnly: true,
      route: [
        'Deduce lim f at −∞. Rewrite (a lim line): the form e^(−x)(2 + xeˣ − eˣ), the forme indéterminée (−∞) + (+∞) removed; xeˣ → 0 from the course (xp1_xex_inf if he says −∞).',
        'Limit (a lim line): +∞. Confusions: 0 (fi_as_value), −∞ (xp1_dominant_x). Interpret (a pick): the exponential in front grows, the bracket goes to 2.',
      ],
      notationAfter: null,
      skills: ['exp-limits'],
      prerequisites: ['exp-limits'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'xeˣ on [−6 ; 1] flattening to 0, then the model k climbing on the left',
        },
      ],
    },
    xp12c: {
      hybridOnly: true,
      route: [
        'lim f(x)/x at −∞ and interpret. Rewrite (a lim line): 1 − 1/x + 2e^(−x)/x. Limit (a lim line): −∞. Confusions: 1 (xp1_ratio_one), +∞ (xp1_ratio_sign).',
        'Interpret (a pick): branche parabolique de direction (Oy). Confusion: direction (Ox) (xp1_branch_axis_swap). Then a FunctionPlot of g(x) = x + 3e^(−x) (explore).',
      ],
      notationAfter: null,
      skills: ['exp-limits', 'asymptote-interpretation'],
      prerequisites: ['exp-limits'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the quotient 4e^(−x)/x diving to −∞, or the model k getting vertical on the left; after the pick, the board plot',
        },
      ],
    },
    xp12d1: {
      hybridOnly: true,
      route: [
        'f′(x). Rule (a pick): a sum, term by term. Inner (a line): (e^(−x))′ = −e^(−x). Derive (a line with its step, 1 − 0 + 2(−e^(−x)) = 1 − 2e^(−x)).',
        'Confusions: 1 + 2e^(−x), u′ forgotten (xp1_inner_sign); 1 − 2xe^(−x−1), derived like a power (xp1_exp_as_power).',
      ],
      notationAfter: null,
      skills: ['chain-rule-exp', 'derivative-meaning'],
      prerequisites: ['chain-rule-exp'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'e^(−x) decreasing (its derivative is negative), or k′ = 1 − 4e^(−x) by sign; never f′',
        },
      ],
    },
    xp12d2: {
      hybridOnly: true,
      route: [
        'Sign of f′(x) = 1 − 2e^(−x). Method (a pick): solve f′(x) > 0. Confusion: «always positive because the exponential is positive» (xp1_exp_sign_whole).',
        'Solve (⇔ lines to x > ln 2). Sign (a pick): negative before ln 2, zero at ln 2, positive after. Confusion: the sign reversed (xp1_sign_reversed).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'exp-rules'],
      prerequisites: ['chain-rule-exp'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'k′ = 1 − 4e^(−x) coloured by sign, crossing at ln 4',
        },
      ],
    },
    xp12d3: {
      hybridOnly: true,
      route: [
        'The variation table. Sign (a pick) from 2.d. Top (a line): f(ln 2) = ln 2 − 1 + 2e^(−ln 2) = ln 2. Confusion: e^(−ln 2) read as 2, ln 2 − 1 + 4 (xp1_exp_ln_sign).',
        'Ends (a pick): +∞ on both sides, from 2.a and 2.b. Table (a pick): decreasing then increasing, minimum ln 2. Confusion: arrows against the sign (xp1_arrow_sign). Then a FunctionPlot of x + 4e^(−x) with its minimum (explore).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'exp-rules'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model k with its minimum point at ln 4 marked; after the table, the board plot',
        },
      ],
    },
    xp12e: {
      hybridOnly: true,
      route: [
        'Deduce x − 1 + 2e^(−x) ≥ ln 2 for every real x. Minimum (a pick): the table gives f(x) ≥ f(ln 2). Compare (a line, x − 1 + 2e^(−x) = f(x) ≥ f(ln 2) = ln 2).',
        'Conclude (a pick): true for all real x, equality only at ln 2. Confusion: false somewhere (ineq_false_somewhere).',
      ],
      notationAfter: null,
      skills: ['inequalities', 'variation-table'],
      prerequisites: ['variation-table'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model k with the horizontal line of its minimum (hline), touched at one point only',
        },
      ],
    },
    xp12f: {
      hybridOnly: true,
      route: [
        'Tangent T at 0. Slope (a line): f′(0) = 1 − 2e⁰ = −1. Value (a line): f(0) = 1. Line (a line): y = −x + 1.',
        'Confusion: y = −x − 1, the sign of f(0) lost (xp1_tangent_sign). Never first: the equation of T.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'the model k with its tangent at x0 = 0 (slope −3); never f',
        },
      ],
    },
    xp12g: {
      hybridOnly: true,
      route: [
        'Draw Δ, T and (C). Asymptote (a pick): Δ at +∞ and a branche parabolique at −∞ (xp1_asym_kind). Top (a pick): the minimum (ln 2 ; ln 2), not at 0 (xp1_min_at_zero).',
        'Curve (a pick): from high on the left down to the minimum, then up above Δ, touching T at (0 ; 1). Confusions: position_reversed, curve_meets_asymptote, xp1_arrow_sign. Then the FunctionPlot of f (explore).',
      ],
      notationAfter: null,
      skills: ['variation-table', 'asymptote-interpretation'],
      prerequisites: ['variation-table'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model k with its minimum; f itself only after he has picked the curve (the board plot)',
        },
      ],
    },
  },
  '4s-primitives-ex1': {
    pr11a: {
      hybridOnly: true,
      route: [
        'Find a primitive F of f(x) = 3x² − 4x + 1 on ℝ. Letter (card form, a pick): the rule that fits. Write (card primitive, a line): any primitive, + k is right and no k is right too. Conclude (card conclude, a pick): one primitive, since F′ = f on I.',
        'Term by term: xⁿ gives xⁿ⁺¹/(n+1), so F(x) = x³ − 2x² + x. Confusions: the power raised without dividing, 3x³ − 4x² + x (pr1_power_no_divide); the derivative written instead, 6x − 4 (pr1_derive_instead).',
        'Never first: the primitive itself.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'powers-rules'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model primitive W(x) = x⁴ + 3x² − 2x (name W): the slope read at x is w(x), «a primitive is a function whose slope is f»; never F of the exercise',
        },
      ],
    },
    pr11b: {
      hybridOnly: true,
      route: [
        'Find a primitive G of g(x) = (2x + 1)(x² + x + 3)³ on ℝ. Letter (card form, a pick): the rule that fits. Write (card primitive, a line): any primitive, + k is right and no k is right too. Conclude (card conclude, a pick): one primitive, since F′ = f on I.',
        'u = x² + x + 3, u′ = 2x + 1 in front, so G(x) = (x² + x + 3)⁴/4. Confusions: the 1/4 lost (pr1_lost_quarter); u′ kept in the answer (pr1_kept_uprime). Suggest deriving the answer back.',
        'Never first: the primitive itself.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'powers-rules'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model W(x) = (x² + 4)⁵/5: find u inside the power, u′ in front, then u⁴/4; never G of the exercise',
        },
      ],
    },
    pr11c: {
      hybridOnly: true,
      route: [
        'Find a primitive H of h(x) = 1/(x − 2)² on ]2 ; +∞[. Letter (card form, a pick): the rule that fits. Write (card primitive, a line): any primitive, + k is right and no k is right too. Conclude (card conclude, a pick): one primitive, since F′ = f on I.',
        'u′/u² with u = x − 2 gives −1/u, so H(x) = −1/(x − 2). The interval comes from the zero of the denominator. Confusions: the minus lost, 1/(x − 2) (pr1_sign_inverse); the power rule pushed the wrong way, −1/(3(x − 2)³) (pr1_power_no_divide).',
        'Never first: the primitive itself.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model W(x) = −1/(3x + 1) on [0 ; 3]: W climbs, so its slope (the function) is positive; never H of the exercise',
        },
      ],
    },
    pr11d: {
      hybridOnly: true,
      route: [
        'Find a primitive P of p(x) = x/√(x² + 5) on ℝ. Letter (card form, a pick): the rule that fits. Write (card primitive, a line): any primitive, + k is right and no k is right too. Conclude (card conclude, a pick): one primitive, since F′ = f on I.',
        'u′/(2√u) gives √u; u′ = 2x and the numerator x is half of it, which the 2 of the rule absorbs: P(x) = √(x² + 5). Confusions: 2√(x² + 5) (pr1_sqrt_double); √(x² + 5)/2 (pr1_sqrt_half).',
        'Never first: the primitive itself.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model W(x) = √(x² + 7): the half of u′ that the rule absorbs; never P of the exercise',
        },
      ],
    },
    pr11e: {
      hybridOnly: true,
      route: [
        'Find a primitive Q of q(x) = (x + 1)/(x² + 2x + 3)² on ℝ. Letter (card form, a pick): the rule that fits. Write (card primitive, a line): any primitive, + k is right and no k is right too. Conclude (card conclude, a pick): one primitive, since F′ = f on I.',
        'u = x² + 2x + 3 = (x + 1)² + 2 > 0, u′ = 2(x + 1): the numerator is half of u′, so Q(x) = −1/(2(x² + 2x + 3)). Confusions: the 1/2 lost (pr1_lost_half); the minus lost (pr1_sign_inverse).',
        'Never first: the primitive itself.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model W(x) = −1/(2(x² + 4x + 7)): the numerator is half of u′ and the 1/2 stays; never Q of the exercise',
        },
      ],
    },
    pr11f: {
      hybridOnly: true,
      route: [
        'Find a primitive R of r(x) = 1/√x + 2/x³ on ]0 ; +∞[. Letter (card form, a pick): the rule that fits. Write (card primitive, a line): any primitive, + k is right and no k is right too. Conclude (card conclude, a pick): one primitive, since F′ = f on I.',
        'Term by term: 1/√x gives 2√x; 2/x³ = 2x⁻³ gives 2x⁻²/(−2) = −1/x². R(x) = 2√x − 1/x². Confusions: the sign of the second term (pr1_sign_inverse); √x/2 for the first (pr1_sqrt_half).',
        'Never first: the primitive itself.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning', 'powers-rules'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model W(x) = 8√x − 2/x³ on [0.8 ; 4], term by term; never R of the exercise',
        },
      ],
    },
    pr12: {
      hybridOnly: true,
      route: [
        'Find the primitive G of g (from 1.b) with G(−1) = 0. Family (card form, a pick): every primitive is (x² + x + 3)⁴/4 + k. Write (card primitive, a line): G(x) = (x² + x + 3)⁴/4 + k. Confusion: the 1/4 lost, (x² + x + 3)⁴ + k (pr1_lost_quarter).',
        'Constant (card constant, the value alone): G(−1) = 3⁴/4 + k = 0, so k = −81/4. Result (card result, a line): G(x) = (x² + x + 3)⁴/4 − 81/4. Confusions: k = +81/4 (pr1_constant_sign); the condition written on g instead of G; the first primitive kept as the answer. Conclude (card conclude, a pick): one primitive takes 0 at −1.',
        'Never first: k or G.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model primitive (x² + 2)⁴/4 with its point at 0 (value 4), then the same curve moved down by 4 (marker point at 0, value 0): the condition picks one curve of the family; never G of the exercise',
        },
      ],
    },
    pr13a: {
      hybridOnly: true,
      route: [
        'Show that g(x) = (x − 1)√(2x + 1) has g′ = f, f(x) = 3x/√(2x + 1), on ]−1/2 ; +∞[. Rule (card rule, a pick): the product (uv)′ = u′v + uv′.',
        'Inner (card inner, a line): (√(2x + 1))′ = 1/√(2x + 1). Derive (card derive, a line): g′(x) = √(2x + 1) + (x − 1)/√(2x + 1), then everything over √(2x + 1): 3x/√(2x + 1). «Montrer que» means the calculation, not the result copied. Confusions: (√(2x + 1))′ = 1/(2√(2x + 1)), u′ = 2 lost (pr1_sqrt_inner); (uv)′ = u′v′ (pr1_product_as_product).',
        'Never first: the final g′.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'TangentSlope',
          when: 'a model (x + 1)√x (name w): the product rule seen as two slopes',
        },
        {
          name: 'FunctionPlot',
          when: '√(3x + 5), the root and its u′; never g of the exercise',
        },
      ],
    },
    pr13b: {
      hybridOnly: true,
      route: [
        'Find the primitive F of f with F(0) = 0. Known (card form, a pick): g is a primitive of f (3.a), so F(x) = g(x) + k.',
        'Constant (card constant, the value alone): g(0) = −1, so k = 1. Result (card result, a line): F(x) = (x − 1)√(2x + 1) + 1. Confusions: k = −1 (pr1_constant_sign); F = g although g(0) is not 0; k added to f. Conclude (card conclude, a pick): one primitive takes 0 at 0.',
        'Never first: k or F.',
      ],
      notationAfter: null,
      skills: ['derivative-meaning'],
      prerequisites: ['derivative-meaning'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model W(x) = (x + 3)√(x + 1) (value 3 at 0) and W − 3 (value 0 at 0), marker point at 0; never F of the exercise',
        },
      ],
    },
  },
  '4s-probabilites-ex2': {
    /*
     * 4ème, probabilités (docs/exercises/4S-PROBABILITES-EX2.md). A balanced
     * die chooses the urn: 1 or 2 → U₁ (3 red, 2 black), else U₂ (2 red,
     * 3 black); two balls drawn at once. E = «U₁ chosen», R = «two red»,
     * M = «same colour». Part 4: the game repeated n times, balls put back.
     * Help examples use a model die of eight faces, a model urn (5 red,
     * 3 black), trees 2/9, 5/8, 3/8 and 2/7, 4/9, and p = 3/8; never ours.
     */
    pm2q1a: {
      hybridOnly: true,
      route: [
        'First (card first, a line): p(E) = 2/6 = 1/3, read on the die (the value alone counts). Not A (card not_a, a line): p(Ē) = 1 − 1/3 = 2/3.',
        'Branches (cards after_a and after_na, lines, read in each urn): p(R/E) = C(3,2)/C(5,2) = 3/10, p(R/Ē) = C(2,2)/C(5,2) = 1/10. Confusion: the urn not fixed, both urns counted together (pm2_level_mixed).',
        'Tree (card tree, a pick): the branches of one node add up to 1, so R̄ gets 7/10 and 9/10. Confusions: the two R branches summed (sums_a_column); Ē read as R̄ (pm2_level_mixed). Question 1.b is this tree.',
        'Never first: the whole tree.',
      ],
      notationAfter: null,
      skills: ['equiprobability', 'simultaneous-draw', 'combinations-count', 'probability-tree', 'complement-event'],
      prerequisites: ['probability-by-counting', 'fractions-simplify'],
      components: [
        { name: 'EventAreaModel', when: 'the faces of a model die of eight faces, A = 1, 2, 3' },
        { name: 'Urn', when: 'a model urn of 5 red and 3 black, to see two drawn at once' },
        { name: 'ProbabilityTree', when: 'the model tree 2/9, 5/8, 3/8, the two branches of one node marked' },
      ],
    },
    pm2q1c: {
      hybridOnly: true,
      route: [
        'Paths (cards a_and_f and na_and_f, lines): p(E ∩ R) = 1/3 × 3/10 = 1/10, p(Ē ∩ R) = 2/3 × 1/10 = 1/15. Confusions: adding along a path (adds_along_path); the branch given as the path (branch_for_path); the upper branch used after Ē.',
        'Total (card f, a line): p(R) = 1/10 + 1/15 = 1/6. Confusions: one path only; the two branches added.',
        'Never first: p(R).',
      ],
      notationAfter: null,
      skills: ['probability-tree', 'total-probability'],
      prerequisites: ['fractions-operations'],
      components: [
        { name: 'ProbabilityTree', when: 'the model tree 2/9, 5/8, 3/8, one path marked, then both' },
      ],
    },
    pm2q2: {
      hybridOnly: true,
      route: [
        'Which (card which, a pick): we know R, so p(E/R). Confusions: p(R/E) read from the tree (condition_for_reverse); the intersection (intersection_for_conditional).',
        'Formula (card formula, a pick): p(E ∩ R)/p(R). Confusions: divided by p(E); the quotient upside down.',
        'Result (card result, a line): (1/10)/(1/6) = 3/5.',
        'Never first: 3/5.',
      ],
      notationAfter: null,
      skills: ['reverse-conditional', 'conditional-probability'],
      prerequisites: ['total-probability', 'fractions-operations'],
      components: [
        { name: 'ProbabilityTree', when: 'the model tree, the B branches marked: we walk it backwards' },
      ],
    },
    pm2q3a: {
      hybridOnly: true,
      route: [
        'Branches (cards after_a and after_na, lines): M is two red or two black, so (C(3,2) + C(2,2))/C(5,2) = 2/5 in U₁, and the same 2/5 in U₂. Confusion: M read as «two red» (pm2_same_colour_is_red).',
        'Tree (card tree, a pick): M̄ = 1 − M at each node.',
        'Never first: the tree.',
      ],
      notationAfter: null,
      skills: ['simultaneous-draw', 'combinations-count', 'probability-tree'],
      prerequisites: ['probability-by-counting'],
      components: [
        { name: 'Urn', when: 'the model urn of 5 red and 3 black' },
        { name: 'EventAreaModel', when: 'the model pairs split into 2 red, 2 black and mixed' },
      ],
    },
    pm2q3b1: {
      hybridOnly: true,
      route: [
        'Paths (cards a_and_f and na_and_f, lines): 1/3 × 2/5 = 2/15 and 2/3 × 2/5 = 4/15. Total (card f, a line): p(M) = 2/5.',
        'Never first: p(M).',
      ],
      notationAfter: null,
      skills: ['probability-tree', 'total-probability'],
      prerequisites: ['fractions-operations'],
      components: [
        { name: 'ProbabilityTree', when: 'the model tree, the two paths marked' },
      ],
    },
    pm2q3b2: {
      hybridOnly: true,
      route: [
        'Intersection (card a_and_f, a line): p(E ∩ M) = 2/15. Product (card product, a line): p(E) × p(M) = 1/3 × 2/5 = 2/15. Here p(M/E) = p(M), so both lines look the same; the product must use p(M) (independence_conditional_product).',
        'Compare (card compare, a pick): the two numbers are equal. Confusions: the sum a + b (adds_along_path); the branch alone (branch_for_path).',
        'Conclude (card conclude, a pick): E and M are indépendants. Confusions: «incompatibles» (pm2_incompatible_for_independent); equal read as dependent (pm2_equal_read_as_dependent).',
        'Never first: the conclusion.',
      ],
      notationAfter: null,
      skills: ['conditional-probability', 'probability-tree'],
      prerequisites: ['total-probability', 'fractions-operations'],
      components: [
        { name: 'ProbabilityTree', when: 'the model independent tree 2/7, 4/9, 4/9: equal B branches under both nodes' },
        { name: 'EventAreaModel', when: 'a model A ∩ B not empty: independent is not incompatible' },
      ],
    },
    pm2q3c: {
      hybridOnly: true,
      route: [
        'Which and formula (picks): p(E/M) = p(E ∩ M)/p(M). Result (card result, a line): (2/15)/(2/5) = 1/3.',
        'Verdict (card p_verdict, a pick): «vrai», with the calculation. Confusions: p(M/E) (condition_for_reverse); the intersection (intersection_for_conditional). Link to 3.b: independent, so p(E/M) = p(E).',
        'Never first: «vrai» without the calculation.',
      ],
      notationAfter: null,
      skills: ['reverse-conditional', 'conditional-probability'],
      prerequisites: ['fractions-operations'],
      components: [
        { name: 'ProbabilityTree', when: 'the model independent tree 2/7, 4/9' },
      ],
    },
    pm2q4a: {
      hybridOnly: true,
      route: [
        'p (card p, a line): each épreuve gives R with p(R) = 1/6 (balls put back, die thrown again).',
        'Opposite (card opposite, a pick): «au moins une fois» through «aucune fois». Confusions: exactly once (exactly_instead_of_at_least); every time (complement_of_all).',
        'None (card none, a line): (5/6)ⁿ. Result (card result, a line): pₙ = 1 − (5/6)ⁿ. Confusion: n × p.',
        'Never first: pₙ.',
      ],
      notationAfter: null,
      skills: ['independent-trials', 'complement-event'],
      prerequisites: ['total-probability'],
      components: [
        { name: 'EventAreaModel', when: 'a model «aucune / au moins une»' },
        { name: 'FunctionPlot', when: 'the model (5/8)^x going down to 0; never (5/6)^x' },
      ],
    },
    pm2q4b: {
      hybridOnly: true,
      route: [
        'Inequation (card inequation, a line): 1 − (5/6)ⁿ ≥ 9/10 ⇔ (5/6)ⁿ ≤ 1/10.',
        'Flip (card flip, a pick): ln(5/6) < 0, so dividing by it changes the sense. Confusion: the sense kept (ineq_direction).',
        'Solve (card solve, a line): n ln(5/6) ≤ ln(1/10), so n ≥ ln(1/10)/ln(5/6) ≈ 12,6. Smallest (card smallest, a line): n = 13. Confusion: the nearest integer when it is below the bound.',
        'Never first: 13.',
      ],
      notationAfter: null,
      skills: ['independent-trials', 'inequation-ln'],
      prerequisites: ['inequalities'],
      components: [
        { name: 'FunctionPlot', when: 'the model (5/8)^x under a bound; ln below the axis before 1' },
      ],
    },
  },
  '4s-suites-ex1': {
    su2Q1a: {
      hybridOnly: true,
      route: [
        'Compute u₁ and u₂ for u₀ = 3, uₙ₊₁ = (uₙ + 4)/(uₙ + 1). Rule (card rule, a pick): the term after is the formula applied to the term before (n = 0 gives u₁ from u₀).',
        'u₁ (card u1, a line such as u(1) = (3 + 4)/(3 + 1) = 7/4), then u₂ from u₁ (card u2, a line with 7/4 replaced in). Confusions: the +1 of the numerator lost; u₂ computed from u₀ again; the index read as the value (su2_index_for_term).',
        'Never first: the values u₁ or u₂.',
      ],
      notationAfter: null,
      skills: ['fractions-operations', 'order-of-operations'],
      prerequisites: ['fractions-operations'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model h(x) = (4x + 1)/(x + 4) with a point at x = 3, so h(3) reads as the next term; never the f of the exercise',
        },
      ],
    },
    su2Q1b: {
      hybridOnly: true,
      route: [
        'Show uₙ > 0 for every n, by récurrence. Initialisation (card init, a line): u₀ = 3 > 0.',
        'Hérédité (card hered, a line): if uₙ > 0 then uₙ + 4 > 0 and uₙ + 1 > 0, so uₙ₊₁ = (uₙ + 4)/(uₙ + 1) > 0. Conclusion (card conclude, a pick). Confusions: «u₀ > 0 so all» with no hérédité (su2_init_only); the hypothesis used on uₙ₊₁; the conclusion with no initialisation (su2_heredity_only).',
        'Never first: the hérédité line.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'writing-conclusion'],
      prerequisites: ['inequalities'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model h(x) = (4x + 1)/(x + 4) on ]0, 8], staying above the x-axis (positive in, positive out); never the f of the exercise',
        },
      ],
    },
    su2Q2a: {
      hybridOnly: true,
      route: [
        'Show vₙ = (uₙ − 2)/(uₙ + 2) is geometric and give v₀. Exists (card exists, a pick): uₙ + 2 ≠ 0 because uₙ > 0 (1.b).',
        'Relation (card relation, a line): write vₙ₊₁ with uₙ₊₁, replace uₙ₊₁ by its formula, simplify the double fraction until (−1/3)vₙ appears. First term (card first, a line): v₀ = (3 − 2)/(3 + 2) = 1/5. Confusions: the sign of the ratio lost, (1/3)vₙ (su2_ratio_sign); checking one n only (su2_check_one_n).',
        'Never first: the ratio −1/3.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions', 'fractions-simplify'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model 5(1/2)ˣ with points at 0, 1, 2, 3 (each term is the one before times the ratio); never vₙ of the exercise',
        },
      ],
    },
    su2Q2b: {
      hybridOnly: true,
      route: [
        'Write vₙ in terms of n. Formula (card formula, a pick): vₙ = v₀ qⁿ, n as the exponent.',
        'General term (card general, a line): vₙ = (1/5)(−1/3)ⁿ. Check (card check, a line): v₁ = (1/5)(−1/3) = −1/15. Confusions: qⁿ⁺¹ (su2_power_shift); (−1/3)ⁿ written −(1/3)ⁿ; the arithmetic formula (su2_arith_for_geo).',
        'Never first: the general term.',
      ],
      notationAfter: null,
      skills: ['powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'the model 5(1/2)ˣ with its points at 0, 1, 2, 3; never vₙ of the exercise',
        },
      ],
    },
    su2Q2c1: {
      hybridOnly: true,
      route: [
        'Show uₙ = 2(1 + vₙ)/(1 − vₙ). Plan (card plan, a pick): start from the side with vₙ and replace vₙ by (uₙ − 2)/(uₙ + 2).',
        'The line (card line): 2(1 + vₙ)/(1 − vₙ) = (2(uₙ + 2) + 2(uₙ − 2))/((uₙ + 2) − (uₙ − 2)) = uₙ. It is credited only when written from the vₙ side. Denominator (card den, a pick): 1 − vₙ ≠ 0. Confusions: the printed identity copied with no work; a lim used here.',
        'Never first: the simplified numerator 4uₙ.',
      ],
      notationAfter: null,
      skills: ['algebraic-fractions'],
      prerequisites: ['algebraic-fractions'],
      components: [
        {
          name: 'NumericTwin',
          when: 'the help identity on a = 2, 3, 5, 9 (a check by numbers, not a proof); never the identity of the exercise',
        },
      ],
    },
    su2Q2c2: {
      hybridOnly: true,
      route: [
        'Deduce lim uₙ. Fact (card fact, a pick): |−1/3| < 1 so (−1/3)ⁿ → 0.',
        'lim vₙ (card limv, a lim line): lim vₙ = 0. lim uₙ (card limu, a lim line written with the 0s: 2(1 + 0)/(1 − 0) = 2). Confusions: a negative ratio read as going to −∞ (su2_negative_ratio_minus_inf); «alternating, so no limit» (su2_alternating_no_limit).',
        'Never first: the limit 2.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model (1/2)ˣ going down to its asymptote 0, then 10(1 − (1/2)^{x+1}) settling at 10; never uₙ or vₙ of the exercise',
        },
      ],
    },
    su2Q3a: {
      hybridOnly: true,
      route: [
        'Show Sₙ = v₀ + … + vₙ = (3/20)(1 − (−1/3)ⁿ⁺¹). Count (card count, a pick): n + 1 terms, q ≠ 1. Formula (card formula, a pick): first term × (1 − q^{number of terms})/(1 − q).',
        'The line (card sum): Sₙ = (1/5)(1 − (−1/3)ⁿ⁺¹)/(4/3) = (3/20)(1 − (−1/3)ⁿ⁺¹). Confusions: qⁿ instead of qⁿ⁺¹ (su2_sum_count); the arithmetic sum (su2_arith_sum_for_geo); a formula for q = 1 (su2_sum_q_one).',
        'Never first: the closed form.',
      ],
      notationAfter: null,
      skills: ['fractions-operations', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model 10(1 − (1/2)^{x+1}) with points at 0, 1, 2 climbing to its asymptote 10 (partial sums of a plain geometric model); never Sₙ of the exercise',
        },
      ],
    },
    su2Q3b: {
      hybridOnly: true,
      route: [
        'Find lim Sₙ. Fact (card fact, a pick): |−1/3| < 1.',
        'Power (card limp, a lim line): lim (−1/3)ⁿ⁺¹ = 0. Sum (card lims, a lim line): (3/20)(1 − 0) = 3/20. Confusion: lim Sₙ = 0, the terms going to 0 read as the sum (su2_sum_limit_zero).',
        'Never first: the limit 3/20.',
      ],
      notationAfter: null,
      skills: ['limit-at-infinity'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model (1/2)ˣ going to 0, then 10(1 − (1/2)^{x+1}) settling at 10; never Sₙ of the exercise',
        },
      ],
    },
    su2Q4: {
      hybridOnly: true,
      route: [
        'Find the first n with |vₙ| < 10⁻⁴, with no ln. Absolute value (card abs, a line): |vₙ| = (1/5)(1/3)ⁿ.',
        'Solve (card solve, a ⇔ chain on whole n): (1/5)(1/3)ⁿ < 1/10000 ⇔ 3ⁿ > 2000 ⇔ n ≥ 7, since 3⁶ = 729 and 3⁷ = 2187. Rank (card rank, a pick). Confusions: the sign kept inside |vₙ| (su2_abs_kept_sign); the inequality not reversed on inverting; n = 6 (su2_threshold_off_by_one).',
        'Never first: n = 7.',
      ],
      notationAfter: null,
      skills: ['inequalities', 'powers-rules'],
      prerequisites: ['powers-rules'],
      components: [
        {
          name: 'FunctionPlot',
          when: 'a model 3ˣ on [0, 5.5] crossing the line 100 between 4 and 5; never vₙ of the exercise',
        },
      ],
    },
  },
};
