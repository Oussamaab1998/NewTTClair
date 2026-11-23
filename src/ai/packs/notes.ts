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
      prerequisites: ['random-variable-law', 'fractions-operations', 'powers-rules'],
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
      skills: ['exp-limits', 'forme-indeterminee', 'limit-at-infinity', 'asymptote-interpretation'],
      prerequisites: ['exp-rules', 'fractions-operations'],
      components: [],
    },
    A3a: {
      hybridOnly: true,
      route: [
        'Show the printed formula of f\'(x) (« Montrer que »): the calculation is the answer.',
        'Rule (card rule, a pick): (u/v)\' = (u\'v - uv\')/v^2. Confusions: a plus between the terms; u\'/v\'.',
        'Inner derivative (card inner, a line in x): v(x) = 1+e^(2x), v\'(x) = 2e^(2x). Confusions: e^(2x) (the factor 2 forgotten); 2x·e^(2x).',
        'Full computation (card derive, lines in x): apply the rule, then factor e^x until the printed form. Confusions: the 2 of v\' forgotten (gives e^x/(1+e^(2x))^2); a plus in the rule; the denominator not squared.',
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
        'The variation table from f\'. Sign (card sign, a pick): e^x > 0 and the square is positive, so f\' has the sign of 1 - e^(2x): positive before 0, negative after. Confusion: the signs reversed.',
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
      skills: ['variation-table', 'asymptote-interpretation', 'function-parity'],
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
      skills: ['ordering-vs-choosing', 'combinations-count', 'counting-principle'],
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
};
