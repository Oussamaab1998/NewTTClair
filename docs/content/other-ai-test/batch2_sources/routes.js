// Run from the repository root with node --import tsx. Only emit graphs
// accepted by the same template registry that loads the lessons.
const assert = require('node:assert/strict');
require('../../../../src/method/library.ts');
const { buildGraphFor } = require('../../../../src/method/templates.ts');
const { evaluateLine } = require('../../../../src/method/frame.ts');
const { mutationsFor } = require('../../../../src/method/mutations.ts');
const routes = {};
const sequenceExamples = {
  1: ['u(1)=2*39/3+4=30', 'u(2)=2*30/3+4=24'],
  '2a': [
    'v(n+1)=u(n+1)-12=2u(n)/3-8=(2/3)(u(n)-12)=(2/3)v(n)',
    'v(0)=39-12=27',
  ],
  '2b': ['v(n)=27(2/3)^n', 'u(n)=12+27(2/3)^n'],
  '3a': ['lim(n→+∞)v(n)=0', 'lim(n→+∞)u(n)=12'],
  '3b': ['u(n+1)-u(n)=-9(2/3)^n', 'u(n+1)-u(n)<0'],
  4: ['S(n)=81(1-(2/3)^(n+1))', 'lim(n→+∞)(2/3)^(n+1)=0', 'lim(n→+∞)S(n)=81'],
  5: ['u(3)=2*24/3+4=20', 'u(4)=2*20/3+4=52/3'],
};
let id;
function add(q, template, args, examples = []) {
  const data = { template, args };
  const graph = buildGraphFor(data, { inputs: {} });
  if (template.startsWith('seq_'))
    examples = graph.nodes.map((node, i) => [
      node.planCard,
      sequenceExamples[q][i],
    ]);
  if (template === 'trig_exact')
    examples = [['compute', args.ref + '=' + args.target]];
  // Three graphs are choices only. Every written step needs a tested line.
  assert.deepEqual(
    examples.map(([card]) => card),
    graph.nodes.map(n => n.planCard),
    id + ' ' + q,
  );
  const credited = new Set();
  for (const [card, raw] of examples) {
    const { outcome } = evaluateLine({
      graph,
      raw,
      card,
      credited,
      accepted: [],
      table: mutationsFor(graph),
    });
    if (outcome.kind === 'credit') credited.add(outcome.node.id);
    assert.equal(
      outcome.kind,
      'credit',
      id + ' ' + q + ' ' + raw + ' ' + outcome.kind,
    );
  }
  assert.equal(credited.size, graph.nodes.length, id + ' ' + q);
  (routes[id] ??= []).push({
    q,
    graph: data,
    ...(examples.length ? { examples } : {}),
  });
}

id = '3s-suites-reservoir';
const sequences = {
  u: { u0: '39', f: '2x/3+4' },
  v: { of: 'x-12' },
  S: { sum: 'v' },
};
const limit = (target, value) => ({ kind: 'limit', target, value });
const formula = (ref, goal) => ({
  kind: 'line',
  ref,
  mode: 'terms',
  goals: [goal],
  finals: [[]],
});
function seq(q, ...steps) {
  add(q, 'seq_lines', {
    sequences,
    cards: ['step1', 'step2', 'step3'],
    steps: steps.map((s, i) => ({ ...s, card: 'step' + (i + 1) })),
  });
}
add('1', 'seq_terms', { sequences, ask: [1, 2] });
add('2a', 'seq_basic', {
  sequences,
  name: 'v',
  nature: 'geometric',
  ratio: '2/3',
  ask: ['relation', 'first'],
});
seq('2b', formula('v(n)', '27(2/3)^n'), formula('u(n)', '12+27(2/3)^n'));
seq('3a', limit('v(n)', '0'), limit('u(n)', '12'));
seq('3b', formula('u(n+1)-u(n)', '-9(2/3)^n'), {
  kind: 'claim',
  claim: 'u(n+1)-u(n)<0',
  base: 'u',
  on: { from: 12, to: 39, fromOpen: true },
});
seq(
  '4',
  formula('S(n)', '81(1-(2/3)^(n+1))'),
  limit('(2/3)^(n+1)', '0'),
  limit('S(n)', '81'),
);
add('5', 'seq_terms', { sequences, ask: [3, 4] });

id = '4s-etude-ex1';
const expr = '(x^2+3)/(x+1)';
const left = { from: '-inf', to: -1, closed: [false, false] };
const right = { from: -1, to: '+inf', closed: [false, false] };
for (const at of ['-inf', '+inf']) {
  const end = at === '-inf' ? '-∞' : '+∞';
  const lim = 'lim(x→' + end + ')';
  const goal = 'x*(1+3/x^2)/(1+1/x)';
  add(
    '1',
    'fn_limit_lines',
    { expr, name: 'f', at, value: at, goals: [goal] },
    [
      ['rewrite', lim + 'f(x)=' + lim + goal],
      ['limit', lim + goal + '=' + end],
    ],
  );
}
for (const side of ['left', 'right'])
  add(
    '1',
    'fn_limit_lines',
    { expr, name: 'f', at: -1, side, value: side === 'left' ? '-inf' : '+inf' },
    [['limit', side === 'left' ? 'lim(x→-1⁻)f(x)=-∞' : 'lim(x→-1⁺)f(x)=+∞']],
  );
add(
  '2a',
  'fn_rewrite',
  { ref: 'x^2+3', target: '(x-1)(x+1)+4', given: false },
  [['rewrite', 'x^2+3=x^2-1+4=(x-1)(x+1)+4']],
);
add(
  '2a',
  'fn_rewrite',
  { ref: expr, name: 'f', target: 'x-1+4/(x+1)', given: false, exclude: [-1] },
  [['rewrite', '(x^2+3)/(x+1)=x-1+4/(x+1)']],
);
for (const at of ['-inf', '+inf'])
  add('2b', 'fn_limit_lines', { expr: '4/(x+1)', at, value: '0' }, [
    ['limit', 'lim(x→' + (at === '-inf' ? '-∞' : '+∞') + ')4/(x+1)=0'],
  ]);
for (const [rel, on] of [
  ['<', left],
  ['>', right],
])
  add(
    '2c',
    'fn_relation',
    {
      expr,
      name: 'f',
      lhs: 'f(x)-(x-1)',
      rel,
      rhs: '0',
      on,
      rewriteGoals: ['4/(x+1)'],
    },
    [
      ['rewrite', '(x^2+3)/(x+1)-(x-1)=4/(x+1)'],
      ['compare', '4/(x+1)' + rel + '0'],
    ],
  );
const deriv = '(x^2+2x-3)/(x+1)^2';
add(
  '3a',
  'fn_derivative',
  {
    expr,
    exclude: [-1],
    inner: '2x',
    innerOf: 'x^2+3',
    target: deriv,
    given: true,
    goals: ['(2x(x+1)-(x^2+3))/(x+1)^2'],
  },
  [
    ['inner', '2x'],
    ['derive', '(2x(x+1)-(x^2+3))/(x+1)^2=(2x^2+2x-x^2-3)/(x+1)^2=' + deriv],
  ],
);
add(
  '3b',
  'fn_variation',
  { expr, at: -3, top: [-6, 1], at2: 1, top2: [2, 1] },
  [
    ['top', '-6'],
    ['top2', '2'],
  ],
);
add(
  '4',
  'fn_rewrite',
  {
    ref: '((-2-x)^2+3)/(-1-x)+(x^2+3)/(x+1)',
    target: '-4',
    given: false,
    exclude: [-1],
  },
  [['rewrite', '((-2-x)^2+3)/(-1-x)+(x^2+3)/(x+1)=-4']],
);
add(
  '5',
  'fn_tangent',
  {
    expr,
    name: 'f',
    at: 0,
    deriv,
    exclude: [-1],
    target: '-3x+3',
    valueExact: '3',
  },
  [
    ['slope', '-3'],
    ['value', '3'],
    ['line', '-3(x-0)+3=-3x+3'],
  ],
);
add('6', 'fn_sketch', { expr });
add(
  '7',
  'curve_read',
  {
    expr,
    reads: [
      {
        kind: 'count',
        on: [left, right],
        cases: [
          { below: -6, count: 2 },
          { at: -6, count: 1 },
          { between: [-6, 2], count: 0 },
          { at: 2, count: 1 },
          { above: 2, count: 2 },
        ],
      },
    ],
  },
  [2, 1, 0, 1, 2].map((n, i) => ['read' + (i + 1), String(n)]),
);

id = '4s-ct-cpx-2';
function cx(q, ref, goal, options = {}, raw) {
  add(q, 'cx_lines', { steps: [{ ref, goals: [goal], ...options }] }, [
    ['step1', raw || ref + '=' + goal],
  ]);
}
const polynomial = 'z^3-(3+4i)z^2+(-1+10i)z+3-6i';
cx('1a', '1-(3+4i)+(-1+10i)+3-6i', '0');
cx('1b', '1-(3+4i)', '-2-4i');
cx('1b', '-(3-6i)', '-3+6i');
cx('1b', '(-3+6i)-(-2-4i)', '-1+10i');
cx('1b', polynomial, '(z-1)*(z^2-(2+4i)z-3+6i)', {
  letters: [{ name: 'z', kind: 'complex' }],
});
cx('1c', '(2-2i)^2', '-8i', { given: true }, '(2-2i)^2=4-8i+4i^2=-8i');
add(
  '1c',
  'cx_equation',
  {
    equation: 'z^2-(2+4i)z-3+6i=0',
    letter: 'z',
    coefficients: ['1', '-(2+4i)', '-3+6i'],
    deltaGoal: '-8i',
    sqrtGoal: '2-2i',
    solutions: ['2+i', '3i'],
    road: 'formula',
  },
  [
    ['delta', 'Δ=(2+4i)^2-4*(-3+6i)=-8i'],
    ['sqrt', 'δ=2-2i'],
    ['roots', 'S={2+i;3i}'],
  ],
);
add(
  '1c',
  'cx_equation',
  { equation: polynomial + '=0', solutions: ['1', '2+i', '3i'], road: 'chain' },
  [['solve', 'S={1;2+i;3i}']],
);
const rect = { A: '1', B: '2+i', C: '3i', D: '-1+2i' };
function geometry(q, points, args) {
  const examples = (args.steps || []).map((step, i) => {
    const goal = step.goals[0];
    const raw = step.angle
      ? step.ref + '≡' + goal + '[2π]'
      : step.ref + '=' + goal;
    return ['step' + (i + 1), raw];
  });
  if (args.claims) examples.push(['claim', args.claims[0].claim]);
  add(q, 'cx_geometry', { points, ...args }, examples);
}
function locus(q, points, condition, choices) {
  geometry(q, points, {
    sets: [
      {
        condition,
        cards: choices.map(([text, set], i) => ({ text, set, truth: i === 0 })),
      },
    ],
  });
}
geometry('2a', rect, {
  steps: [
    { ref: '(z_C-z_B)*conj(z_A-z_B)', form: 'imaginary', goals: ['-4i'] },
  ],
  claims: [{ claim: 'ABC rectangle en B' }],
});
geometry('2b', rect, {
  steps: [{ ref: 'z_A+z_C-z_B', goals: ['-1+2i'] }],
  claims: [{ claim: 'ABCD rectangle' }],
});
cx('2c', 'abs(-1-i)*abs(-2+2i)', '4');
geometry('3a', rect, {
  steps: [
    { ref: '(z_A+z_C)/2', goals: ['(1+3i)/2'] },
    { ref: 'abs(z_C-z_A)/2', goals: ['sqrt(10)/2'] },
  ],
});
locus('3a', rect, 'abs(2z-1-3i)=sqrt(10)', [
  ['diamètre [AC]', { diameter: ['A', 'C'] }],
  ['diamètre [AB]', { diameter: ['A', 'B'] }],
  ['droite (AC)', { line: ['A', 'C'] }],
]);
geometry('3b', rect, {
  steps: ['B', 'D'].map(p => ({
    ref: 'abs(2*z_' + p + '-1-3i)',
    goals: ['sqrt(10)'],
  })),
});

id = '4s-ct-cpx-3';
const rhombus = { O: '0', A: 'sqrt(3)+i', B: '2i', C: 'sqrt(3)+3i' };
function polar(q, z, r, angle) {
  cx(q, z, r + '*e^(i*(' + angle + '))', { form: 'exponential' });
}
polar('1', rhombus.A, '2', 'π/6');
polar('1', rhombus.B, '2', 'π/2');
geometry('2a', rhombus, {
  steps: [
    { ref: 'abs(z_A)', goals: ['2'] },
    { ref: 'abs(z_B)', goals: ['2'] },
  ],
});
geometry('2b', rhombus, {
  steps: [{ ref: 'arg(z_B/z_A)', angle: true, goals: ['π/3'] }],
  claims: [{ claim: 'OAB équilatéral' }],
});
geometry('3a', rhombus, { claims: [{ claim: 'OACB losange' }] });
polar('3b', rhombus.C, '2*sqrt(3)', 'π/3');
geometry('3c', rhombus, {
  steps: [{ ref: 'z_A+z_B', goals: ['sqrt(3)+3i'] }],
  claims: [{ claim: 'OACB parallélogramme' }],
});
cx('4a', '(sqrt(3)+i)^6', '-64');
add('4b', 'trig_solve', { equation: 'sin(x)=0' }, [['solve', 'x=kπ']]);

id = '4s-ct-cpx-4';
const square = {
  O: '0',
  A: '1+i*sqrt(3)',
  B: 'sqrt(3)-i',
  C: '1+sqrt(3)+i*(sqrt(3)-1)',
};
polar('1', square.A, '2', 'π/3');
polar('1', square.B, '2', '-π/6');
cx('2a', '-i*(1+i*sqrt(3))', 'sqrt(3)-i');
geometry('2b', square, { claims: [{ claim: 'OAB rectangle isocèle en O' }] });
geometry('3a', square, { claims: [{ claim: 'OACB carré' }] });
geometry('3b', square, { steps: [{ ref: 'z_A+z_B', goals: [square.C] }] });
polar('3b', square.C, '2*sqrt(2)', 'π/12');
for (const [q, ref, target] of [
  ['3c', 'cos(pi/12)', '(sqrt(6)+sqrt(2))/4'],
  ['3c', 'sin(pi/12)', '(sqrt(6)-sqrt(2))/4'],
  ['3d', 'cos(7pi/12)', '(sqrt(2)-sqrt(6))/4'],
  ['3d', 'sin(7pi/12)', '(sqrt(6)+sqrt(2))/4'],
]) {
  add(q, 'trig_exact', { ref, target });
}
cx('4', '(' + square.C + ')^6', '512i');
locus('5', square, 'abs(z-z_A)=abs(z-z_B)', [
  ['droite (OC)', { line: ['O', 'C'] }],
  ['droite (AB)', { line: ['A', 'B'] }],
  ['diamètre [AB]', { diameter: ['A', 'B'] }],
]);
process.stdout.write(JSON.stringify(routes));
