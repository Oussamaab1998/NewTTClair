// Run with node --import tsx. Only the checked, serializable template inputs
// and the matching written submissions go into the authoring packages.
const assert = require('node:assert/strict');
require('../../../../src/method/library.ts');
const { buildGraphFor } = require('../../../../src/method/templates.ts');
const { evaluateLine } = require('../../../../src/method/frame.ts');
const { mutationsFor } = require('../../../../src/method/mutations.ts');
const routes = {};
const {
  encodeTable,
  signTableOf,
  tableAnswer,
} = require('../../../../src/engine/signTable.ts');
let exerciseId;
function add(q, template, args, pairs, focus) {
  const data = JSON.parse(JSON.stringify({ template, args }));
  try {
    const graph = buildGraphFor(data, { inputs: {} });
    const table = mutationsFor(graph),
      credited = new Set();
    const plan =
      graph.cards.length > 5
        ? graph.cards.filter(c => c !== 'conclude')
        : graph.cards;
    assert(plan.length >= 3 && plan.length <= 5, plan.join(','));
    assert.equal(pairs.length, graph.nodes.length);
    const examples = [],
      wrongExamples = [];
    pairs.forEach(([raw, wrong], i) => {
      const node = graph.nodes[i],
        card = node.planCard;
      assert(plan.includes(card));
      const judge = line =>
        evaluateLine({
          graph,
          raw: line,
          card,
          credited: new Set(credited),
          accepted: [],
          table,
        }).outcome;
      const error = judge(wrong);
      assert(
        ['mismatch', 'expr_wrong', 'mutation'].includes(error.kind),
        wrong + ' got ' + error.kind,
      );
      const outcome = judge(raw);
      assert.equal(outcome.kind, 'credit', raw + ' got ' + outcome.kind);
      assert.equal(outcome.node.id, node.id);
      credited.add(node.id);
      examples.push([card, raw]);
      wrongExamples.push([card, wrong]);
    });
    assert.equal(credited.size, graph.nodes.length);
    (routes[exerciseId] ??= []).push({
      q,
      focus,
      plan,
      graph: data,
      examples,
      incorrect: wrongExamples[0][1],
      wrongExamples,
    });
  } catch (error) {
    console.error(exerciseId, q, template, error.message);
    process.exitCode = 1;
  }
}
function numbers(q, rows, focus) {
  const [first, ...more] = rows.map(([ref, target]) => ({ ref, target }));
  add(
    q,
    more.length ? 'num_power' : 'num_exact',
    { ...first, ...(more.length ? { more } : {}) },
    rows.map(([ref, target, wrong]) => [ref + '=' + target, ref + '=' + wrong]),
    focus,
  );
}
function solve(q, start, target, wrong, focus, options = {}) {
  add(
    q,
    'fn_equiv',
    {
      start,
      goals: [target],
      ...(target.startsWith('S=') ? { set: true } : {}),
      ...options,
    },
    [[target, wrong]],
    focus,
  );
}
const at = (id, x, y) => ({ id, at: [x, y] });
const reason = (name, keys, ids) => ({
  card: 'gl.' + name,
  bind: Object.fromEntries([...keys].map((key, i) => [key, ids[i]])),
});
const quad = (name, ids) => reason(name, 'ABCD', ids);
const claims = rows => rows.map(([claim]) => ({ claim }));
function geo(q, figure, rows, focus, reasons = []) {
  add(q, 'geo_claims', { figure, claims: claims(rows), reasons }, rows, focus);
}
function rep(q, figure, rows, focus, end = [], options = {}) {
  const values = rows.map(([ref, goal]) => ({ ref, goal }));
  const pairs = rows.map(([ref, goal, wrong, work]) => [
    [ref, work, goal].filter(Boolean).join('='),
    ref + '=' + wrong,
  ]);
  add(
    q,
    'repere_values',
    {
      figure,
      points: figure.map(p => p.id),
      values,
      ...(end.length ? { claims: claims(end) } : {}),
      ...options,
    },
    [...pairs, ...end],
    focus,
  );
}

exerciseId = '1s-repere-1';
numbers(
  '1a.i',
  [
    ['-3+4', '1', '-7'],
    ['1-3/2*4', '-5', '7'],
  ],
  'Use directed displacements. Multiply by AB in units of OI before adding the displacement to the abscissa of B.',
);
add(
  '1a.ii',
  'curve_draw',
  {
    axis: { from: -6, to: 2, step: 1 },
    place: [
      {
        objects: [
          { kind: 'point', id: 'A', x: -3 },
          { kind: 'point', id: 'B', x: 1 },
          { kind: 'point', id: 'C', x: -5 },
        ],
      },
    ],
  },
  [['A(-3) B(1) C(-5)', 'A(-3) B(1) C(-4)']],
  'Use the graduated line. B falls on I. Identify the left-to-right order.',
);
numbers(
  '1b',
  [
    ['1-(-3)', '4', '-4'],
    ['-3-(-5)', '2', '-2'],
    ['1-(-5)', '6', '-6'],
  ],
  'Use larger minus smaller for each distance. Check AB + AC = BC before deciding whether A lies on the segment.',
);
numbers(
  '2a',
  [
    ['(1-5)/2', '-2', '-4'],
    ['-3-(-2)', '-1', '1'],
    ['1-(-2)', '3', '-3'],
  ],
  'Find K, then the signed coefficients of KA and KB along OI. Keep their opposite signs.',
);
solve(
  '2a',
  '3k=-1',
  'k=-1/3',
  'k=-3',
  'Read −1 = 3k from the last two coefficients. Check the sign and the order of the ratio.',
  { variable: 'k' },
);
solve(
  '2b',
  'abs(x+2)=3',
  'S={-5;1}',
  'S={1}',
  'Read both directions from K. Identify the two solutions as C and B.',
);
const pqr = [at('P', -1, -2), at('Q', 3, -1), at('R', 4, 3)],
  pqrs = [...pqr, at('S', 0, 2)];
rep(
  '3',
  pqr,
  [
    ['vec(PQ)', '(4;1)', '(-4;-1)', '(3-(-1);-1-(-2))'],
    ['vec(QR)', '(1;4)', '(-1;-4)', '(4-3;3-(-1))'],
  ],
  'Start a new figure. Compare both scale factors from PQ to QR, 1/4 and 4. Conclude non-collinearity and non-alignment.',
);
rep(
  '4a',
  pqrs,
  [['S', '(0;2)', '(2;0)', '(-1+1;-2+4)']],
  'Use PS = QR as vectors. Require x + 1 = 1 and y + 2 = 4 before giving S.',
  [],
  { unknown: 'S' },
);
rep(
  '4b',
  [...pqrs, at('H', 1.5, 0.5)],
  [['H', '(3/2;1/2)', '(3;1)', '((-1+4)/2;(-2+3)/2)']],
  'Call Ω H on the board. Take the midpoint of PR and cross-check with QS.',
);
rep(
  '5a',
  pqrs,
  [
    ['PQ', 'sqrt(17)', 'sqrt(15)', 'sqrt(4^2+1^2)'],
    ['QR', 'sqrt(17)', '17', 'sqrt(1^2+4^2)'],
  ],
  'Use the two component pairs separately. Keep the name of each side on its own line.',
);
rep(
  '5a',
  pqrs,
  [
    ['PR', '5sqrt(2)', '10', 'sqrt(5^2+5^2)'],
    ['QS', '3sqrt(2)', '6', 'sqrt((-3)^2+3^2)'],
  ],
  'Compute the two diagonal lengths in exact form. Compare them.',
);
geo(
  '5b',
  pqrs,
  [['PQRS losange', 'PQRS carré']],
  'Use adjacent equal sides in a parallelogram. Rule out the square by the unequal diagonals.',
  [quad('losange', 'PQRS')],
);
numbers(
  '5c',
  [['5sqrt(2)*3sqrt(2)/2', '15', '30']],
  'Use half the product of the diagonals. Give square units.',
);
solve(
  '6a',
  'x+1=10',
  'x=9',
  'x=11',
  'Compare PT = (x+1,10) with PR = (5,5). Require k = 2 from the second component before solving the first.',
);
rep(
  '6b',
  [...pqr, at('T', 9, 8)],
  [['R', '(4;3)', '(8;6)', '((-1+9)/2;(-2+8)/2)']],
  'Check both coordinates of the midpoint of PT and identify it with R.',
  [['R = P*T', 'T = P*R']],
);
function factor(q, expr, target, wrong, focus) {
  add(
    q,
    'poly_rewrite',
    { expr, to: 'factored', goals: [target] },
    [[expr + '=' + target, expr + '=' + wrong]],
    focus,
  );
}
function divide(q, expr, root, quotient, work, wrong) {
  const product = '(x-' + root + ')(' + quotient + ')';
  add(
    q,
    'poly_divide',
    { expr, root, quotient, name: 'g' },
    [
      [work + '=0', work + '=1'],
      [product, '(x-' + root + ')(' + wrong + ')'],
    ],
    'Check the root by substitution, then match coefficients in descending order. Finish by identifying the three requested numbers.',
  );
}
function sign(q, terms, start, solution, wrong, focus, options = {}) {
  const factors = terms.map(expr =>
    typeof expr === 'string' ? { expr } : expr,
  );
  const raw = encodeTable(tableAnswer(signTableOf({ factors })));
  const mistake = raw.replace(/: ([+-]) /, (_, s) =>
    s === '+' ? ': - ' : ': + ',
  );
  assert.notEqual(mistake, raw);
  add(
    q,
    'poly_sign',
    { factors, start, goals: [solution], ...options },
    [
      [raw, mistake],
      [solution, wrong],
    ],
    focus,
  );
}
exerciseId = '2s-t1-ch03-2';
const basic = 'x^3-2x^2-5x+6',
  basicProduct = '(x-1)(x-3)(x+2)';
add(
  '1a',
  'fn_value',
  { expr: basic, at: 1, name: 'g', target: '0' },
  [['g(1)=1-2-5+6=0', 'g(1)=1-2+5+6=10']],
  'Introduce g(x) = P(x) for the board. Connect a zero value to a root and the factor x − 1.',
);
divide('1b', basic, '1', 'x^2-x-6', '1-2-5+6', 'x^2+x-6');
factor(
  '2a',
  'x^2-x-6',
  '(x-3)(x+2)',
  '(x+3)(x-2)',
  'Choose the two numbers with sum −1 and product −6. Verify the middle term.',
);
factor(
  '2b',
  basic,
  basicProduct,
  '(x-1)(x+3)(x-2)',
  'Restore the factor x − 1 from 1.b and check the leading term.',
);
solve(
  '2b',
  basicProduct + '=0',
  'S={-2;1;3}',
  'S={-2;3}',
  'Apply the zero product rule to all three factors. Give the complete set.',
);
sign(
  '3',
  ['x+2', 'x-1', 'x-3'],
  basic + '<=0',
  'S=]-∞;-2]∪[1;3]',
  'S=]-∞;-2[∪]1;3[',
  'Sort the three roots, check the sign of each factor and include the zeros for ≤.',
);
exerciseId = '2s-t1-ch03-1';
const advanced = '2x^3-3x^2-11x+6',
  product = '(x-3)(x+2)(2x-1)',
  simplified = '(x+2)(2x-1)/(x+3)',
  exclude = [-3, 3];
solve(
  '1',
  '2*3^3+9a-11*3+6=0',
  'a=-3',
  'a=3',
  'Use P(3) = 0 before fixing the parameter. Reduce to 9a + 27 = 0.',
  { variable: 'a' },
);
divide('2a', advanced, '3', '2x^2+3x-2', '54-27-33+6', '2x^2-3x-2');
factor(
  '2b',
  advanced,
  product,
  '(x-3)(x-2)(2x+1)',
  'Use the quotient from 2.a. Check the factor 2 in the leading term and keep x − 3.',
);
solve(
  '2b',
  product + '=0',
  'S={-2;1/2;3}',
  'S={-2;2;3}',
  'Solve each linear equation, including 2x − 1 = 0.',
);
sign(
  '3',
  ['x+2', '2x-1', 'x-3'],
  advanced + '>0',
  'S=]-2;1/2[∪]3;+∞[',
  'S=[-2;1/2]∪[3;+∞[',
  'Check the leading sign and remove every root for a strict inequality.',
);
add(
  '4a',
  'fn_rewrite',
  { ref: 'x^2*(2x^3-3x^2)-2x^5', target: '-3x^4', given: true },
  [['x^2*(2x^3-3x^2)-2x^5=2x^5-3x^4-2x^5=-3x^4', 'x^2*(2x^3-3x^2)-2x^5=-3x^2']],
  'Isolate only terms of degree at least four. Explain why all remaining contributions have degree at most three. Give degree and leading coefficient separately.',
);
numbers(
  '4b',
  [['(3^2+1)*0-2*3^5', '-486', '0']],
  'Reuse P(3) = 0 and decide whether 3 is also a root of Q.',
);
solve(
  '5a',
  'x^2-9=0',
  'S={-3;3}',
  'S={3}',
  'Find both forbidden values, then select the complement in ℝ as the domain of f.',
);
add(
  '5b',
  'fn_rewrite',
  { ref: product + '/(x^2-9)', target: simplified, given: true },
  [
    [
      product + '/(x^2-9)=' + simplified,
      product + '/(x^2-9)=(x+2)(2x-1)/(x-3)',
    ],
  ],
  'Factor the denominator first. Require both original exclusions before and after cancelling x − 3.',
);
sign(
  '5c',
  ['x+2', '2x-1', { expr: 'x+3', den: true }],
  simplified + '<=0',
  'S=]-∞;-3[∪[-2;1/2]',
  'S=]-∞;-3]∪[-2;1/2]',
  'Use the reduced expression on D. Mark −3 forbidden. Intersect with D explicitly, checking that 3 is already outside the selected intervals.',
  { exclude },
);
solve(
  '5d',
  simplified + '=0',
  'S={-2;1/2}',
  'S={-2;1/2;3}',
  'Find the numerator roots on the original domain. Explain why 3 must be removed.',
  { exclude },
);
const free = (id, x, y) => ({ ...at(id, x, y), free: true });
const translate = (id, of, by) => ({ id, translate: { of, by: [...by] } });
const mid = (id, ends) => ({ id, mid: [...ends] });
const vec = id => 'vec(' + id + ')';
const parallelogram = ids => quad('vecteurs-egaux-parallelogramme', ids);
const midpoint = ids => reason('milieu-vecteurs', 'ABI', ids);
function vectors(q, figure, steps, focus, end = [], reasons = []) {
  const args = {
    figure,
    vectors: steps.map(([ref, goal, via]) => ({
      ref: vec(ref),
      goal: vec(goal),
      given: Boolean(via),
    })),
    reasons,
  };
  if (end.length) args.claims = claims(end);
  const pairs = steps.map(([ref, goal, via]) => [
    [ref, via, goal].filter(Boolean).map(vec).join('='),
    vec(ref) + '=' + vec([...goal].reverse().join('')),
  ]);
  add(
    q,
    end.length ? 'vec_claim' : 'vec_lines',
    args,
    [...pairs, ...end],
    focus,
  );
}
exerciseId = '1s-transl-2';
// E lies inside the displayed bounds even while the placement target is hidden.
const first = [
  free('A', 6, 4),
  free('B', 0, 0),
  free('C', 2, 0),
  mid('I', 'AC'),
  translate('D', 'A', 'BC'),
];
const extended = [...first, translate('E', 'C', 'BC')];
geo(
  '1',
  first,
  [['ABCD parallélogramme', 'ABDC parallélogramme']],
  'Guide the construction on paper. Copy the direction, sense and length of BC from A. Use the given vector equality and non-alignment to identify the quadrilateral.',
  [parallelogram('ADCB')],
);
geo(
  '2',
  first,
  [['I = B*D', 'I = A*B']],
  'Use the common midpoint of the diagonals. Identify I on AC first.',
);
add(
  '3',
  'geo_place',
  {
    figure: [...first, { ...extended.at(-1), hidden: true }],
    objects: [{ polygon: [...'ABCD'] }, { line: ['B', 'C'] }],
    place: [{ points: [{ id: 'E', on: { line: ['B', 'C'] } }] }],
  },
  [['E[(BC)]24/12', 'E[(BC)]6/12']],
  'Continue beyond C by one more BC. C must be the midpoint of BE.',
);
vectors(
  '3a',
  extended,
  [['CE', 'AD', 'BC']],
  'Use C as midpoint of BE before reusing the construction of D.',
);
vectors(
  '3b',
  extended,
  [['AC', 'DE']],
  'First select ADEC in cyclic order and justify it by AD = CE as vectors. Then identify the matching directed sides.',
  [],
  [parallelogram('ADEC')],
);
vectors(
  '4a',
  extended,
  [
    ['AD', 'BC'],
    ['CE', 'BC'],
  ],
  'Select C as the image of B first. Verify A maps to D and C maps to E. Give the three images in the order asked.',
);
geo(
  '4b',
  extended,
  [['DE = AC', 'DE = BC']],
  'Track A, B, C in that order to get triangle DCE. Apply preservation of distances to AC and its image.',
);
exerciseId = '1s-transl-3';
const base = [
  free('A', 0, 0),
  free('B', 4, 1),
  free('D', 1, 3),
  translate('C', 'D', 'AB'),
  mid('O', 'AC'),
];
const both = [...base, translate('E', 'B', 'AB'), translate('F', 'D', 'AD')];
vectors(
  '1a',
  both,
  [
    ['BE', 'AB'],
    ['DF', 'AD'],
  ],
  'Construct the two images on paper, extending AB beyond B and AD beyond D. Check both directed equalities.',
);
geo(
  '1b',
  both,
  [
    ['B = A*E', 'E = A*B'],
    ['D = A*F', 'F = A*D'],
  ],
  'Use equal consecutive directed segments and distinct endpoints to justify each midpoint.',
  [midpoint('AEB'), midpoint('AFD')],
);
vectors(
  '2a',
  both,
  [['BE', 'DC', 'AB']],
  'First combine the translation and opposite sides of ABCD. Check non-alignment and the order of BECD.',
  [['BECD parallélogramme', 'BEDC parallélogramme']],
  [parallelogram('BECD')],
);
vectors(
  '2b',
  both,
  [['DF', 'BC', 'AD']],
  'Carry out the second proof with AD as the common vector. Preserve the order DFCB.',
  [['DFCB parallélogramme', 'DFBC parallélogramme']],
  [parallelogram('DFCB')],
);
vectors(
  '2c',
  both,
  [['EC', 'CF', 'BD']],
  'Use both parallelograms. Reverse FC = DB to get CF = BD as vectors before deducing the midpoint.',
  [['C = E*F', 'E = C*F']],
  [midpoint('EFC')],
);
geo(
  '3a',
  base,
  [['OC = OA', 'OC = OB']],
  'Use O as midpoint of AC. Compare OC with the radius to conclude C belongs to Γ.',
);
const image = [...both, translate('H', 'O', 'AB')];
geo(
  '3b',
  image,
  [['HB = OA', 'HB = OB']],
  'Use H for O′. Identify the image centre and unchanged radius, then use the image of A to prove membership of B.',
);
geo(
  '3c',
  image,
  [
    ['H ∈ [EC]', 'H ∈ [BD]'],
    ['H = E*C', 'H = B*D'],
  ],
  'Map BD to EC. Explain why the image of O lies on EC and why its distances to E and C are equal.',
);
const centroid = [...both, { id: 'G', centroid: [...'AEF'] }];
geo(
  '4a',
  centroid,
  [
    ['G ∈ [AC]', 'G ∈ [AB]'],
    ['AG = 2/3*AC', 'AG = 1/3*AC'],
  ],
  'Use C as midpoint of EF. Measure two thirds of the median from A.',
  [reason('centre-gravite', 'ABCGI', 'AEFGC')],
);
geo(
  '4b',
  centroid,
  [
    ['CG = 1/3*AC', 'CG = 2/3*AC'],
    ['CG = 2/3*CO', 'CG = 1/3*CO'],
  ],
  'Subtract AG from AC, then use AC = 2 CO. Track the reference length.',
);
geo(
  '4c',
  centroid,
  [
    ['G ∈ [CO]', 'G ∈ [AO]'],
    ['G centre de gravité de BCD', 'G centre de gravité de ABC'],
  ],
  'Prove G lies between O and C by comparing AG and AO. Use O as midpoint of BD, and the verified ratio from C on this median.',
);
console.log(JSON.stringify(routes));
