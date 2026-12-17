// Run with node --import tsx. Only the checked, serializable template inputs
// and the matching written submissions go into the authoring packages.
const assert = require('node:assert/strict');
require('../../../../src/method/library.ts');
const { buildGraphFor } = require('../../../../src/method/templates.ts');
const { evaluateLine } = require('../../../../src/method/frame.ts');
const { mutationsFor } = require('../../../../src/method/mutations.ts');
const routes = {};
// One independent counterexample per board, matched to its first written
// step. No forced misconception IDs here: the author still designs feedback.
const traps = {
  '2s-gen-2': [
    'x^2+(6-x)^2=2x^2+36',
    '4*x*(6-x)/2=24x-4x^2',
    '(2x^2-12x+36)+(12x-2x^2)=18',
    '2(a-b)(a+b+6)',
    'f(a)-f(b)<=0',
    '2x^2-12x+36-18=2(x+3)^2',
    '18/36=2',
  ],
  '2s-t1-ch05-3': [
    'vec(AB)=(-3;-1)',
    'det(vec(AB),vec(AC))=10',
    'D(4;4)',
    'S={(2;1)}',
    'AB=10',
    'I(6;8)',
    'S={3}',
    'm=-2/5',
  ],
  '2s-gan-4': [
    'I(4;2)',
    '(x-2)^2+(y-1)^2=5',
    'IC=25',
    'vec(IC)=(4;-3)',
    'vec(AB)=(-6;-8)',
    '3x+4y-10=0',
    '-4*1+3*8-20=8',
    'CE=25',
  ],
  '1s-somvec-2': [
    'vec(AB)+vec(CA)+vec(BC)=vec(AC)',
    'vec(MB)-vec(MA)+vec(BC)=vec(CA)',
    'ABCD parallélogramme',
    'vec(AE)=vec(BC)',
    'vec(BD)=vec(CA)',
    'vec(ED)=2vec(CA)',
  ],
  '1s-ang-1': [
    'ang(ABC)+ang(ACB)=80',
    'ang(BAC)=100',
    'ang(ABD)=60',
    'ang(ADB)=110',
    'ang(EDB)=60',
    'ang(AED)=120',
    '(DF) // (BC)',
    'BEDF rectangle',
    'ang(EBF)=120',
    'ang(EDF)=120',
    'ang(BDF)=60',
  ],
};
// A proof step may cite only cards that the template checked on this
// figure. Bind the local paper letters to the roles of each theorem.
function reason(card, bind) {
  return { card: 'gl.' + card, bind };
}
const reasons = {
  '2s-t1-ch05-3': {
    '1c': [
      reason('vecteurs-egaux-parallelogramme', {
        A: 'A',
        B: 'B',
        C: 'D',
        D: 'C',
      }),
    ],
  },
  '2s-gan-4': {
    '2a': [reason('cercle-diametre', { A: 'A', B: 'B', M: 'C', O: 'I' })],
    '2c': [
      reason('mediatrice-equidistant', { A: 'A', B: 'B', M: 'C', N: 'I' }),
    ],
  },
  '1s-somvec-2': {
    '2a': [reason('regle-parallelogramme', { A: 'A', B: 'B', C: 'C', D: 'D' })],
    '2b': [
      reason('vecteurs-egaux-parallelogramme', {
        A: 'A',
        B: 'E',
        C: 'B',
        D: 'C',
      }),
    ],
    '2c': [reason('milieu-vecteurs', { A: 'D', B: 'E', I: 'B' })],
    3: [reason('colineaires-paralleles', { A: 'E', B: 'D', C: 'A', D: 'C' })],
  },
  '1s-ang-1': {
    '1.ii': [reason('somme-angles', { A: 'A', B: 'B', C: 'C' })],
    '2a': [reason('bissectrice', { A: 'A', B: 'B', C: 'C', D: 'D' })],
    '2b': [
      reason('somme-angles', { A: 'A', B: 'B', C: 'D' }),
      reason('angles-supplementaires', { A: 'A', B: 'D', C: 'C', D: 'B' }),
    ],
    '3a': [
      reason('alternes-internes', { A: 'E', B: 'D', C: 'B', D: 'C' }),
      reason('deux-angles-isocele', { A: 'E', B: 'B', C: 'D' }),
    ],
    '3b': [
      reason('correspondants', { P: 'A', B: 'E', A: 'D', C: 'B', D: 'C' }),
      reason('correspondants', { P: 'A', B: 'D', A: 'E', C: 'C', D: 'B' }),
    ],
    '4a': [
      reason('correspondants-reciproque', {
        P: 'C',
        B: 'D',
        A: 'F',
        C: 'A',
        D: 'B',
      }),
    ],
    '4b': [
      reason('parallelogramme-cotes', { A: 'B', B: 'E', C: 'D', D: 'F' }),
      reason('losange', { A: 'B', B: 'E', C: 'D', D: 'F' }),
    ],
    '5a': [
      reason('angles-supplementaires', { A: 'A', B: 'E', C: 'B', D: 'D' }),
      reason('parallelogramme-proprietes', { A: 'B', B: 'E', C: 'D', D: 'F' }),
    ],
    '5b': [
      reason('alternes-internes', { A: 'A', B: 'B', C: 'D', D: 'F' }),
      reason('bissectrice-reciproque', { A: 'E', B: 'D', C: 'F', D: 'B' }),
      reason('mediatrice-deux-points', { A: 'B', B: 'D', M: 'E', N: 'F' }),
    ],
  },
};
let exerciseId;
function add(q, template, args, lines, focus) {
  const proof = reasons[exerciseId]?.[q];
  if (proof) args.reasons = proof;
  const data = JSON.parse(JSON.stringify({ template, args }));
  try {
    const graph = buildGraphFor(data, { inputs: {} });
    const table = mutationsFor(graph),
      credited = new Set();
    assert.equal(lines.length, graph.nodes.length);
    const plan =
      graph.cards.length > 5
        ? graph.cards.filter(c => c !== 'conclude')
        : graph.cards;
    assert(plan.length >= 3 && plan.length <= 5);
    const incorrect = traps[exerciseId][routes[exerciseId]?.length ?? 0];
    assert(incorrect);
    const wrong = evaluateLine({
      graph,
      raw: incorrect,
      card: graph.nodes[0].planCard,
      credited: new Set(),
      accepted: [],
      table,
    }).outcome;
    assert(
      ['mismatch', 'expr_wrong', 'mutation'].includes(wrong.kind),
      incorrect + ' got ' + wrong.kind,
    );

    const examples = lines.map((raw, i) => {
      const node = graph.nodes[i],
        card = node.planCard;
      const { outcome } = evaluateLine({
        graph,
        raw,
        card,
        credited,
        accepted: [],
        table,
      });
      assert(plan.includes(card));
      assert.equal(outcome.kind, 'credit', raw + ' got ' + outcome.kind);
      assert.equal(outcome.node.id, node.id);
      credited.add(node.id);
      return [card, raw];
    });
    assert.equal(credited.size, graph.nodes.length);
    (routes[exerciseId] ??= []).push({
      q,
      focus,
      plan,
      graph: data,
      examples,
      incorrect,
    });
  } catch (error) {
    throw new Error([exerciseId, q, template, error.message].join(' '), {
      cause: error,
    });
  }
}
const at = (id, x, y) => ({ id, at: [x, y] });
const claim = text => ({ claim: text });
const target = (ref, answer) => ({ ref, target: answer });
const goal = (ref, answer) => ({ ref, goal: answer });
const fixed = (ref, answer) => ({
  ...goal(ref, answer),
  given: true,
  nameless: true,
});
const real = { from: '-inf', to: 'inf', fromOpen: true, toOpen: true };
exerciseId = '2s-gen-2';
const S = '2x^2-12x+36',
  T = '12x-2x^2';
function rewrite(q, ref, result, raw, focus) {
  add(q, 'fn_rewrite', { ref, target: result, given: true }, [raw], focus);
}
rewrite(
  '1a',
  'x^2+(6-x)^2',
  S,
  'x^2+(6-x)^2=x^2+36-12x+x^2=2x^2-12x+36',
  'Choose AQ = 6 − x and apply Pythagoras to MQ before expanding.',
);
rewrite(
  '1b',
  '4*x*(6-x)/2',
  T,
  '4*x*(6-x)/2=2x(6-x)=12x-2x^2',
  'Identify one triangle, then count all four.',
);
rewrite(
  '1b',
  '(' + S + ')+(' + T + ')',
  '36',
  '(2x^2-12x+36)+(12x-2x^2)=36',
  'Explain why the sum stays constant using the partition.',
);
add(
  '2a',
  'letter_lines',
  {
    letters: ['a', 'b'],
    names: { f: S },
    ref: 'f(a)-f(b)',
    target: '2(a-b)(a+b-6)',
  },
  ['2(a^2-b^2)-12(a-b)=2(a-b)(a+b-6)'],
  'Use f for S on the keypad. Factor the difference of two squares.',
);
add(
  '2b',
  'fn_variation_def',
  {
    expr: S,
    pieces: [
      {
        on: { from: 0, to: 3, fromOpen: false, toOpen: false },
        direction: 'decreasing',
      },
      {
        on: { from: 3, to: 6, fromOpen: false, toOpen: false },
        direction: 'increasing',
      },
    ],
  },
  ['f(a)-f(b)>=0', 'f(a)-f(b)<=0'],
  'For a ≤ b, check the sign of each factor. Select the table with heights 36, 18, 36.',
);
add(
  '3a',
  'fn_relation',
  {
    name: 'f',
    expr: S,
    lhs: 'f(x)-18',
    rel: '>=',
    rhs: '0',
    on: { from: 0, to: 6, fromOpen: false, toOpen: false },
    rewriteGoals: ['2(x-3)^2'],
  },
  ['2x^2-12x+36-18=2(x-3)^2', '2(x-3)^2>=0'],
  'Use equality at x = 3 to prove the minimum and identify the four midpoints.',
);
add(
  '3a',
  'num_exact',
  { ref: '18/36', target: '1/2' },
  ['18/36=1/2'],
  'Compare the minimum area with the area of ABCD.',
);

function rep(q, figure, values, claims, lines, focus, equations = []) {
  const args = { figure, points: figure.map(p => p.id) };
  if (values.length) args.values = values;
  if (claims.length) args.claims = claims.map(claim);
  if (equations.length) args.equations = equations;
  add(
    q,
    equations.length ? 'repere_equations' : 'repere_values',
    args,
    lines,
    focus,
  );
}
exerciseId = '2s-t1-ch05-3';
const abc = [at('A', 1, 2), at('B', 4, 3), at('C', 2, 5)];
const abdc = [...abc, { id: 'D', translate: { of: 'C', by: ['A', 'B'] } }];
const median = [...abc, { id: 'I', mid: ['B', 'C'] }];
rep(
  '1a',
  abc,
  [goal('vec(AB)', '(3;1)'), goal('vec(AC)', '(1;3)')],
  [],
  ['vec(AB)=(4-1;3-2)=(3;1)', 'vec(AC)=(2-1;5-2)=(1;3)'],
  'Subtract the coordinates of A in both vectors.',
);
rep(
  '1b',
  abc,
  [goal('det(vec(AB),vec(AC))', '8')],
  [],
  ['det(vec(AB),vec(AC))=3*3-1*1=8'],
  'Conclude that the vectors form a basis and the points are not collinear.',
);
rep(
  '1c',
  abdc,
  [goal('D', '(5;6)')],
  ['ABDC parallélogramme'],
  ['D(5;6)', 'ABDC parallélogramme'],
  'Use CD = AB as vectors. Keep D hidden until the answer.',
);
add(
  '2',
  'sys_solve',
  { equations: ['3x+y=5', 'x+3y=7'], expect: ['1', '2'] },
  ['S={(1;2)}'],
  'Select the two component equations. Solve and read the coefficients in the new basis.',
);
rep(
  '3a',
  abc,
  [goal('AB', 'sqrt(10)'), goal('AC', 'sqrt(10)')],
  ['ABC isocèle en A'],
  [
    'AB=sqrt(3^2+1^2)=sqrt(10)',
    'AC=sqrt(1^2+3^2)=sqrt(10)',
    'ABC isocèle en A',
  ],
  'Compare the lengths at the common vertex.',
);
rep(
  '3b',
  median,
  [goal('I', '(3;4)'), goal('vec(AI)', '(2;2)'), goal('vec(BC)', '(-2;2)')],
  ['(AI) ⟂ (BC)'],
  ['I(3;4)', 'vec(AI)=(2;2)', 'vec(BC)=(-2;2)', '(AI) ⟂ (BC)'],
  'Check 2(−2) + 2(2) = 0 using coordinates in the orthonormal frame.',
);
add(
  '4a',
  'fn_equiv',
  {
    variable: 'm',
    start: 'm(m-1)-2*3=0',
    goals: ['S={-2;3}'],
    set: true,
    on: real,
  },
  ['m^2-m-6=0⇔(m-3)(m+2)=0⇔S={-2;3}'],
  'Use the determinant for collinearity. Retain both roots.',
);
add(
  '4b',
  'fn_equiv',
  { variable: 'm', start: '3m+2(m-1)=0', goals: ['m=2/5'], on: real },
  ['3m+2(m-1)=0⇔5m-2=0⇔m=2/5'],
  'Use the coordinate condition for orthogonality and verify the fraction.',
);

exerciseId = '2s-gan-4';
const ab = [at('A', -1, -3), at('B', 5, 5), { id: 'I', mid: ['A', 'B'] }];
const circle = [...ab, at('C', -2, 4)];
const withE = [...circle, at('E', 1, 8)];
const eq = (equation, form = 'cartesian') => ({ equation, form });
rep(
  '1a',
  ab,
  [goal('I', '(2;1)'), goal('AB', '10'), goal('IA', '5')],
  [],
  ['I(2;1)', 'AB=sqrt(6^2+8^2)=10', 'IA=AB/2=5'],
  'Find the midpoint of the diameter and distinguish diameter from radius.',
);
rep(
  '1b',
  ab,
  [],
  [],
  ['(x-2)^2+(y-1)^2=25', 'x^2+y^2-4x-2y-20=0'],
  'Use the centre and squared radius, then expand.',
  [eq('(x-2)^2+(y-1)^2=25', 'centre'), eq('x^2+y^2-4x-2y-20=0', 'expanded')],
);
rep(
  '2a',
  circle,
  [goal('IC', '5')],
  ['ACB rectangle en C'],
  ['IC=sqrt((-4)^2+3^2)=5', 'ACB rectangle en C'],
  'Test circle membership and use the angle on a diameter.',
);
rep(
  '2b',
  circle,
  [goal('vec(IC)', '(-4;3)')],
  [],
  ['vec(IC)=(-4;3)', '3x+4y-10=0'],
  'Find a Cartesian equation for (IC) from a direction and one point.',
  [eq('3x+4y-10=0')],
);
rep(
  '2c',
  circle,
  [goal('vec(AB)', '(6;8)')],
  ['(IC) ⟂ (AB)'],
  ['vec(AB)=(6;8)', '(IC) ⟂ (AB)'],
  'Check the orthogonality criterion in coordinates. Deduce the perpendicular bisector and CA = CB.',
);
rep(
  '3a',
  circle,
  [],
  [],
  ['-4x+3y-20=0'],
  'Use IC as a normal and impose passage through C.',
  [eq('-4x+3y-20=0')],
);
rep(
  '3b',
  withE,
  [fixed('-4*x_E+3*y_E-20', '0'), goal('IE', '5sqrt(2)')],
  [],
  ['-4*1+3*8-20=0', 'IE=sqrt(1+49)=5sqrt(2)'],
  'Check E on the tangent, then compare IE with the radius.',
);
rep(
  '3c',
  withE,
  [goal('CE', '5')],
  ['ICE rectangle isocèle en C'],
  ['CE=sqrt(3^2+4^2)=5', 'ICE rectangle isocèle en C'],
  'Check CE directly. Use IC perpendicular to CE and compare both lengths.',
);

exerciseId = '1s-somvec-2';
const free = (name, x, y) => ({ ...at(name, x, y), free: true });
const arbitrary = [
  free('A', 0, 0),
  free('B', 5, 1),
  free('C', 1, 4),
  free('D', 7, 3),
  free('M', -2, 1),
];
const triangle = arbitrary.slice(0, 3);
const one = [...triangle, { id: 'D', translate: { of: 'B', by: ['A', 'C'] } }];
const both = [...one, { id: 'E', translate: { of: 'B', by: ['C', 'A'] } }];
function vectors(q, figure, pairs, claims, focus) {
  const args = {
    figure,
    vectors: pairs.map(([ref, end]) => ({ ...goal(ref, end), given: true })),
  };
  if (claims.length) args.claims = claims.map(claim);
  add(
    q,
    claims.length ? 'vec_claim' : 'vec_lines',
    args,
    [
      ...pairs.map(([ref, end, work]) =>
        [ref, work, end].filter(Boolean).join('='),
      ),
      ...claims,
    ],
    focus,
  );
}
vectors(
  '1',
  arbitrary,
  [
    [
      'vec(AB)+vec(CA)+vec(BC)',
      'vec(0)',
      'vec(AB)+vec(BC)+vec(CA)=vec(AC)+vec(CA)',
    ],
  ],
  [],
  'Reorder the terms into a closed path.',
);
vectors(
  '1',
  arbitrary,
  [
    [
      'vec(MB)-vec(MA)+vec(BC)',
      'vec(AC)',
      'vec(AM)+vec(MB)+vec(BC)=vec(AB)+vec(BC)',
    ],
    [
      'vec(AB)-vec(CB)-vec(DC)',
      'vec(AD)',
      'vec(AB)+vec(BC)+vec(CD)=vec(AC)+vec(CD)',
    ],
  ],
  [],
  'Reverse each subtracted arrow before chaining.',
);
add(
  '2a',
  'geo_claims',
  { figure: one, claims: [claim('ABDC parallélogramme')] },
  ['ABDC parallélogramme'],
  'Read the sum as the diagonal from A. Preserve the vertex order.',
);
vectors(
  '2b',
  both,
  [['vec(AE)', 'vec(CB)', 'vec(AB)-vec(AC)=vec(CA)+vec(AB)']],
  ['AEBC parallélogramme'],
  'Reverse AC, then use equal opposite vectors.',
);
vectors(
  '2c',
  both,
  [
    ['vec(BD)', 'vec(AC)', 'vec(BA)+vec(AD)=vec(BA)+vec(AB)+vec(AC)'],
    ['vec(BE)', 'vec(CA)', 'vec(BA)+vec(AE)=vec(BA)+vec(AB)-vec(AC)'],
  ],
  ['B = D*E'],
  'Compare opposite displacements with the same origin B.',
);
vectors(
  '3',
  both,
  [['vec(ED)', '2vec(AC)', 'vec(EB)+vec(BD)=vec(AC)+vec(AC)']],
  ['(ED) // (AC)', 'ED=2*AC'],
  'Pass through B and distinguish vector equality from length.',
);

exerciseId = '1s-ang-1';
// Define the rays from the givens. The two intersections with parallels or
// angle rays are constructions, never preselected numerical answer points.
const polar = (id, centre, deg) => ({
  id,
  hidden: true,
  polar: { centre, r: 1, deg },
});
const inter = (id, l, r) => ({ id, inter: [l.split(''), r.split('')] });
const basic = [
  at('B', 0, 0),
  at('C', 7, 0),
  polar('U', 'B', 60),
  polar('V', 'C', 140),
  inter('A', 'BU', 'CV'),
];
const bisect = [...basic, polar('W', 'B', 30), inter('D', 'BW', 'AC')];
const throughD = [
  ...bisect,
  { id: 'E', parallel: { through: 'D', to: ['B', 'C'] }, meets: ['A', 'B'] },
];
const rhombus = [
  ...throughD,
  { id: 'X', hidden: true, rotate: { of: 'C', about: 'D', deg: -80 } },
  inter('F', 'DX', 'BC'),
];
function angles(q, figure, steps, claims, focus) {
  const args = { figure };
  if (steps.length)
    args.values = steps.map(([a, , v]) => target('ang(' + a + ')', v));
  if (claims.length) args.claims = claims.map(claim);
  add(
    q,
    claims.length ? 'geo_claims' : 'geo_values',
    args,
    [...steps.map(([a, s, v]) => 'ang(' + a + ')=' + s + '=' + v), ...claims],
    focus,
  );
}
add(
  '1.i',
  'geo_values',
  { figure: basic, ref: 'ang(ABC)+ang(ACB)', target: '100' },
  ['ang(ABC)+ang(ACB)=60+40=100'],
  'Choose the base and the two rays on the same side. Check that the sum is below 180 degrees.',
);
angles(
  '1.ii',
  basic,
  [['BAC', '180-100', '80']],
  [],
  'Complete the angle sum of ABC.',
);
angles(
  '2a',
  bisect,
  [
    ['ABD', '60/2', '30'],
    ['DBC', '60/2', '30'],
  ],
  [],
  'Use the bisector at B.',
);
angles(
  '2b',
  bisect,
  [
    ['ADB', '180-80-30', '70'],
    ['BDC', '180-70', '110'],
  ],
  [],
  'Use the straight angle at D and check 110 + 30 + 40.',
);
angles(
  '3a',
  throughD,
  [['EDB', 'ang(DBC)', '30']],
  ['EBD isocèle en E'],
  'Use alternate interior angles, then compare the base angles.',
);
angles(
  '3b',
  throughD,
  [
    ['AED', 'ang(ABC)', '60'],
    ['ADE', 'ang(ACB)', '40'],
  ],
  [],
  'Use the two transversals separately.',
);
angles(
  '4a',
  rhombus,
  [],
  ['(DF) // (AB)'],
  'Compare CDF and CAB and apply the converse for corresponding angles.',
);
angles(
  '4b',
  rhombus,
  [],
  ['BEDF parallélogramme', 'BEDF losange'],
  'Use opposite parallels first and then EB = ED from 3.a.',
);
angles(
  '5a',
  rhombus,
  [
    ['EBF', 'ang(ABC)', '60'],
    ['BED', '180-60', '120'],
  ],
  [],
  'Start at B. Distinguish the supplementary angles at E.',
);
angles(
  '5a',
  rhombus,
  [
    ['EDF', 'ang(EBF)', '60'],
    ['DFB', 'ang(BED)', '120'],
  ],
  [],
  'Use opposite angles and check the four angles total 360 degrees.',
);
angles(
  '5b',
  rhombus,
  [['BDF', 'ang(ABD)', '30']],
  ['[DB) bissectrice de EDF^', '(EF) ⟂ (BD)'],
  'Compare the two halves at D. Use EB = ED and FB = FD to identify the perpendicular bisector of BD.',
);
for (const key of Object.keys(traps))
  assert.equal(routes[key].length, traps[key].length);
process.stdout.write(JSON.stringify(routes));
