import raw from '../../content/exercises/3s-complexes-ex3.json';
import { near, sameAngle } from '../../engine/complex';
import { complexRefValues, type ComplexSpec } from '../../method/complexLine';
import { roadView } from '../tour/tour';
import { namedSlipsOn, openBoard } from './board.testHelper';
import { ctxFor, dontKnow, line, next, order, pick } from './playKit';

const board = (q: string) => openBoard(raw.id, q);

const solutions = {
  cp3A1: [
    [
      '(2-i)/(1+i)=(2-i)*(1-i)/2=(1-3i)/2',
      'conj((2-i)/(1+i))=conj((1-3i)/2)=(1+3i)/2',
    ],
    ['conj((4+i)/(1-i))=conj((3+5i)/2)=(3-5i)/2'],
    ['conj((1+3i)/(2+i))=conj(1+i)=1-i'],
  ],
  cp3A2: [
    [
      '|3+4i|=sqrt(9+16)=5',
      '|1-i|=sqrt(2)',
      '|(3+4i)*(1-i)|=|3+4i|*|1-i|=5*sqrt(2)',
    ],
    ['|(1+2i)*(3-2i)|=sqrt(5)*sqrt(13)=sqrt(65)'],
    ['|(-6+8i)*(2+2i)|=10*sqrt(8)=20*sqrt(2)'],
  ],
  cp3A3: [
    [
      '|-1+i*sqrt(3)|=2',
      '(-1+i*sqrt(3))/2=-1/2+i*sqrt(3)/2',
      'arg(-1+i*sqrt(3))≡2π/3[2π]',
    ],
    [
      '|1+i*sqrt(3)|=2',
      '(1+i*sqrt(3))/2=1/2+i*sqrt(3)/2',
      'arg(1+i*sqrt(3))≡π/3[2π]',
    ],
    [
      '|-2-2i|=2*sqrt(2)',
      '(-2-2i)/(2*sqrt(2))=-sqrt(2)/2-i*sqrt(2)/2',
      'arg(-2-2i)≡-3π/4[2π]',
    ],
  ],
  cp3A4: [
    ['conj(x+i*y)=x-i*y', 'x+i*y+conj(x+i*y)=(x+i*y)+(x-i*y)=2*x'],
    ['conj(3*x+i*y)=3*x-i*y', '3*x+i*y+conj(3*x+i*y)=6*x'],
    ['conj(x-2*i*y)=x+2*i*y', 'x-2*i*y-conj(x-2*i*y)=-4*i*y'],
  ],
  cp3A5: [
    ['i^4=(-1)^2=1', 'i^2027=(i^4)^506*i^3=-i'],
    ['i^2025=(i^4)^506*i=i'],
    ['i^2030=(i^4)^507*i^2=-1'],
  ],
  cp3B1a: [
    ['|a|=sqrt(3+1)=2', 'arg(a)≡π/6[2π]', 'a=2*(cos(π/6)+i*sin(π/6))'],
    ['|a|=3*sqrt(2)', 'arg(a)≡π/4[2π]', 'a=3*sqrt(2)*(cos(π/4)+i*sin(π/4))'],
    ['|a|=2*sqrt(3)', 'arg(a)≡5π/6[2π]', 'a=2*sqrt(3)*(cos(5π/6)+i*sin(5π/6))'],
  ],
  cp3B1b: [
    ['|b|=sqrt(2)', 'arg(b)≡-π/4[2π]', 'b=sqrt(2)*(cos(-π/4)+i*sin(-π/4))'],
    ['|b|=6', 'arg(b)≡-π/6[2π]', 'b=6*(cos(-π/6)+i*sin(-π/6))'],
    [
      '|b|=2*sqrt(2)',
      'arg(b)≡-3π/4[2π]',
      'b=2*sqrt(2)*(cos(-3π/4)+i*sin(-3π/4))',
    ],
  ],
  cp3B2p: [
    ['|a*b|=2*sqrt(2)', 'arg(a*b)≡π/6+(-π/4)≡-π/12[2π]'],
    ['|a*b|=2*sqrt(2)', 'arg(a*b)≡7π/12[2π]'],
    ['|a*b|=6', 'arg(a*b)≡π/2[2π]'],
  ],
  cp3B2q: [
    ['|a/b|=2/sqrt(2)=sqrt(2)', 'arg(a/b)≡π/6-(-π/4)≡5π/12[2π]'],
    ['|a/b|=sqrt(2)/2', 'arg(a/b)≡-π/12[2π]'],
    ['|a/b|=sqrt(2)', 'arg(a/b)≡7π/12[2π]'],
  ],
  cp3B3a: [
    ['a^2=3+2*sqrt(3)*i+i^2=2+2*sqrt(3)*i'],
    ['a^2=4+2*sqrt(5)*i'],
    ['a^2=3-4i'],
  ],
  cp3B3b: [
    [
      '|a^2|=2^2=4',
      'arg(a^2)≡π/6+π/6≡π/3[2π]',
      'a^2=4*(1/2+i*sqrt(3)/2)=2+2*sqrt(3)*i',
    ],
    ['|a^2|=2', 'arg(a^2)≡π/2[2π]', 'a^2=2*(0+i)=2i'],
    ['|a^2|=4', 'arg(a^2)≡-π/3[2π]', 'a^2=4*(1/2-i*sqrt(3)/2)=2-2*sqrt(3)*i'],
  ],
};
const ids = Object.keys(solutions) as (keyof typeof solutions)[];
test('each paper question is playable and has two practices', () => {
  expect(raw.paper.parts.flatMap(p => p.questions.map(q => q.id))).toEqual(ids);
  expect(raw.parts.map(p => p.id)).toEqual(ids);
  for (const part of raw.parts) {
    const method = part.groups[0]!.steps.find(s => s.kind === 'method')!;
    expect(method.similar).toHaveLength(2);
  }
  expect(raw.reviewed).toBe(false);
  expect(raw).not.toHaveProperty('section');
  expect(raw.warmup.start).toHaveLength(4);
});

function values(spec: ComplexSpec) {
  const samples = complexRefValues(spec);
  if (!samples?.length) throw new Error(spec.ref);
  return samples;
}

test.each([
  ['cp3A1', '(1+3i)/2'],
  ['cp3A2', '5*sqrt(2)'],
  ['cp3A3', '-π/3'],
  ['cp3A4', '2*x'],
  ['cp3A5', 'i'],
])('%s: the credited verdict follows from the engine', (q, claim) => {
  const spec = ctxFor(raw.id, q).pack.main!.graph.nodes.at(-1)!.complex!;
  const left = values(spec);
  const right = values({ ...spec, ref: claim });
  expect(left).toHaveLength(right.length);
  const truth = left.every((z, i) =>
    spec.angle ? sameAngle(z.re, right[i]!.re) : near(z, right[i]!),
  );
  if (q === 'cp3A4') expect(left.every(z => z.im === 0)).toBe(true);
  const method = raw.parts
    .find(p => p.id === q)!
    .groups[0]!.steps.find(s => s.kind === 'method')!;
  const cards = method.picks![0]!.cards;
  expect(cards.map(c => c.copy)).toEqual(['Vrai', 'Faux']);
  expect(cards.map(c => c.truth)).toEqual([String(truth), String(!truth)]);
});

const wrongLines: Record<keyof typeof solutions, string> = {
  cp3A1: '(2-i)/(1+i)=(1+3i)/2',
  cp3A2: '|3+4i|=25',
  cp3A3: '|-1+i*sqrt(3)|=4',
  cp3A4: 'conj(x+i*y)=-x-i*y',
  cp3A5: 'i^4=-1',
  cp3B1a: '|a|=4',
  cp3B1b: '|b|=0',
  cp3B2p: '|a*b|=2+sqrt(2)',
  cp3B2q: '|a/b|=sqrt(2)/2',
  cp3B3a: 'a^2=4+2*sqrt(3)*i',
  cp3B3b: '|a^2|=2',
};
describe.each(ids)('%s', q => {
  const [main, ...practice] = solutions[q];
  test('finishes the board and credits every practice line', () => {
    const { send, ctx, state, at } = board(q);
    expect(send(pick('k_ok')).reason).toBe('pick_ok');
    for (const rawLine of main!)
      expect(send(line(rawLine)).reason).toBe('credit');
    expect(send(pick('k_ok')).reason).toBe('pick_ok');
    expect(at()).toBe('m' + q + '.recipe');
    expect(roadView(ctx, state()).steps.every(s => s.status === 'done')).toBe(
      true,
    );
    expect(send(order(ctx.pack.recipe!.clean)).reason).toBe('recipe');
    for (const lines of practice) {
      for (const rawLine of lines)
        expect(send(line(rawLine)).reason).toBe('similar_line');
      const review = send(next);
      expect(review.reason).toBe('similar_review');
      const outcomes = review.reply.flatMap(p =>
        p.kind === 'note' && p.note.kind === 'review'
          ? [[p.note.outcome, p.note.nodeId]]
          : [],
      );
      expect(outcomes).toEqual(lines.map((_, i) => ['credit', 'cx' + (i + 1)]));
    }
    expect(state().done).toBe(true);
  });
  test('rejects the wrong card and keeps a wrong calculation on its step', () => {
    const { send, at } = board(q);
    const method = raw.parts
      .find(p => p.id === q)!
      .groups[0]!.steps.find(s => s.kind === 'method')!;
    const wrong = method.picks![0]!.cards.find(c => c.truth === 'false')!;
    expect(send(pick(wrong.id)).reason).toBe('pick_wrong');
    expect(at()).toBe('m' + q + '.c_idea');
    send(pick('k_ok'));
    expect(send(line(wrongLines[q])).reason).not.toBe('credit');
    expect(at()).toBe('m' + q + '.c_step1');
  });
  test('each known mistake is named: a card with its own feedback, a line under its id', () => {
    namedSlipsOn(raw, q, main!);
  });
  test('three levels of help keep the student on the first calculation', () => {
    const { send, at } = board(q);
    send(pick('k_ok'));
    for (let level = 1; level <= 3; level++)
      expect(send(dontKnow).reason).toBe('ladder');
    expect(at()).toBe('m' + q + '.c_step1');
  });
});

test('A.3 refuses the opposite direction and accepts a full turn', () => {
  const { send, at } = board('cp3A3');
  send(pick('k_ok'));
  for (const s of solutions.cp3A3[0]!.slice(0, 2)) send(line(s));
  expect(send(line('arg(-1+i*sqrt(3))≡-π/3[2π]')).reason).not.toBe('credit');
  expect(at()).toBe('mcp3A3.c_step3');
  expect(send(line('arg(-1+i*sqrt(3))≡-4π/3[2π]')).reason).toBe('credit');
});
test.each([
  ['cp3A1', '(1+3i)/2'],
  ['cp3A2', '5*sqrt(2)'],
  ['cp3B3b', '2+2*sqrt(3)*i'],
] as const)('%s: copying a known result does not justify it', (q, copy) => {
  const { send } = board(q);
  send(pick('k_ok'));
  for (const s of solutions[q][0]!.slice(0, -1)) send(line(s));
  expect(send(line(copy)).reason).not.toBe('credit');
});
