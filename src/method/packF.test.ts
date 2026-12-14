/**
 * Pack F on the board (docs/content/PACK_F_PLAN.md): `trig_exact`,
 * `trig_solve` and `angle_measure`, built and checked, their lines judged
 * through `evaluateLine` as a lesson judges them, their keys, their «show
 * me». The examples are the rows the pack flips (3s-gp-tr-6, 3s-gp-tr-3,
 * 3s-gp-ao-1, 3s-gp-ao-3, 2s-trig-1, 3sab-trf-2…).
 */
import { padLayers } from '../lesson/worksheet/keys';
import { evaluateLine, reviewLine } from './frame';
import { lettersOfNode, notationOf, type Graph } from './graph';
import { mutationsFor } from './mutations';
import { buildGraphFor } from './templates';
import { judgeTrigLine, trigReveal, zerosOf } from './trigLine';
import { parseExpression } from '../engine/expression';
import './library';

const build = (template: string, args: object): Graph =>
  buildGraphFor({ template, args: args as never }, { inputs: {} });

const onBoard = (g: Graph, card: string) => {
  const table = mutationsFor(g);
  return (raw: string, accepted: string[] = []) =>
    evaluateLine({ raw, graph: g, table, card, credited: new Set(), accepted }).outcome;
};

const PILOT_ANGLE = { letter: 'a', fn: 'sin', value: '3/5', from: 'pi/2', to: 'pi' };

describe('trig_exact: exact values (tpl.trig)', () => {
  it('the pilot 3s-gp-tr-6 B1: cos a from sin a = 3/5 on ]π/2, π[, with its sign (a pick)', () => {
    const g = build('trig_exact', {
      angle: PILOT_ANGLE,
      ref: 'cos(a)',
      target: '-4/5',
      sign: 'cos(a)<0',
      knownWrong: [{ expr: '4/5', id: 'trig_family_missing' }],
    });
    expect(g.cards).toEqual(['idea', 'sign', 'compute', 'conclude']);
    const line = onBoard(g, 'compute');
    expect(line('cos(a)=-sqrt(1-sin(a)^2)=-sqrt(1-(3/5)^2)')).toMatchObject({ kind: 'support' });
    expect(line('cos(a)=-4/5')).toMatchObject({ kind: 'credit' });
    // cos²a = 16/25 is its own step (a second trig_exact): a line about cos²a
    // is not a line about cos a.
    expect(line('cos(a)^2=1-sin(a)^2=16/25')).toMatchObject({ kind: 'expr_wrong' });
    const sq = onBoard(build('trig_exact', { angle: PILOT_ANGLE, ref: 'cos(a)^2', target: '16/25' }), 'compute');
    expect(sq('cos(a)^2=1-sin(a)^2=1-(3/5)^2=16/25')).toMatchObject({ kind: 'credit' });
    expect(line('cos(a)=4/5')).not.toMatchObject({ kind: 'credit' });
    // The sign is a pick card (its reason); the engine checked it at build.
    expect(g.nodes.map(n => n.planCard)).toEqual(['compute']);
  });

  it('3s-gp-tr-6 B2, B3: sin 2a, cos(a + π/3), sin(a − π/4)', () => {
    expect(() => build('trig_exact', { angle: PILOT_ANGLE, ref: 'sin(2a)', target: '-24/25' })).not.toThrow();
    expect(() => build('trig_exact', { angle: PILOT_ANGLE, ref: 'cos(2a)', target: '7/25' })).not.toThrow();
    expect(() => build('trig_exact', { angle: PILOT_ANGLE, ref: 'tan(2a)', target: '-24/7' })).not.toThrow();
    const g = build('trig_exact', {
      angle: PILOT_ANGLE,
      ref: 'cos(a+pi/3)',
      target: '-(4+3sqrt(3))/10',
    });
    const line = onBoard(g, 'compute');
    expect(
      line('cos(a+π/3)=cos(a)cos(π/3)-sin(a)sin(π/3)=(-4/5)(1/2)-(3/5)(sqrt(3)/2)'),
    ).toMatchObject({ kind: 'support' });
    expect(line('cos(a+π/3)=-(4+3sqrt(3))/10')).toMatchObject({ kind: 'credit' });
    // A sign slip in the formula (cos(a + b) with +) is caught as wrong.
    expect(line('cos(a+π/3)=cos(a)cos(π/3)+sin(a)sin(π/3)')).not.toMatchObject({
      kind: 'support',
    });
    expect(() =>
      build('trig_exact', { angle: PILOT_ANGLE, ref: 'sin(a-pi/4)', target: '7sqrt(2)/10' }),
    ).not.toThrow();
  });

  it('«Calculer cos a et tan a»: the other values on their own cards (more)', () => {
    const g = build('trig_exact', {
      angle: PILOT_ANGLE,
      ref: 'cos(a)',
      target: '-4/5',
      sign: 'cos(a)<0',
      more: [{ ref: 'tan(a)', target: '-3/4' }],
    });
    expect(g.cards).toEqual(['idea', 'sign', 'compute', 'compute2', 'conclude']);
    expect(g.nodes.map(n => [n.id, n.planCard])).toEqual([
      ['value', 'compute'],
      ['value2', 'compute2'],
    ]);
    const tan = onBoard(g, 'compute2');
    expect(tan('tan(a)=sin(a)/cos(a)=(3/5)/(-4/5)=-3/4')).toMatchObject({ kind: 'credit' });
    expect(tan('tan(a)=3/4')).not.toMatchObject({ kind: 'credit' });
    expect(() =>
      build('trig_exact', { angle: PILOT_ANGLE, ref: 'cos(a)', target: '-4/5', more: [{ ref: 'tan(a)', target: '3/4' }] }),
    ).toThrow(/more\[0\]/);
    const three = build('trig_exact', {
      angle: PILOT_ANGLE,
      ref: 'sin(2a)',
      target: '-24/25',
      more: [
        { ref: 'cos(2a)', target: '7/25' },
        { ref: 'tan(2a)', target: '-24/7' },
      ],
    });
    expect(three.cards).toEqual(['idea', 'compute', 'compute2', 'compute3', 'conclude']);
  });

  it('3s-gp-tr-1 1a: cos(π/12) by the addition formula', () => {
    const g = build('trig_exact', { ref: 'cos(pi/12)', target: '(sqrt(6)+sqrt(2))/4' });
    const line = onBoard(g, 'compute');
    expect(line('cos(π/12)=cos(π/3-π/4)=cos(π/3)cos(π/4)+sin(π/3)sin(π/4)')).toMatchObject({
      kind: 'support',
    });
    expect(line('cos(π/12)=(sqrt(6)+sqrt(2))/4')).toMatchObject({ kind: 'credit' });
  });

  it('gets sin, cos, tan on the exact calculator, with the angle letter', () => {
    const g = build('trig_exact', { angle: PILOT_ANGLE, ref: 'cos(a)', target: '-4/5', sign: 'cos(a)<0' });
    const node = g.nodes.find(n => n.id === 'value')!;
    const n = notationOf(node)!;
    expect(n).toMatchObject({ exact: true, trig: true, constants: ['a'] });
    const keys = padLayers({ notation: n }).flatMap(l => l.rows.flat());
    expect(keys).toEqual(expect.arrayContaining(['sin', 'cos', 'tan', 'π', 'sqrt', 'a']));
  });

  it('refuses a content mistake', () => {
    expect(() => build('trig_exact', { angle: PILOT_ANGLE, ref: 'cos(a)', target: '4/5' })).toThrow(/is not/);
    expect(() => build('trig_exact', { ref: 'cos(pi/12)', target: 'cos(pi/3-pi/4)' })).toThrow(/still has/);
    expect(() =>
      build('trig_exact', { angle: { ...PILOT_ANGLE, from: '0' }, ref: 'cos(a)', target: '-4/5' }),
    ).toThrow(/2 solutions/);
    expect(() => build('trig_exact', { angle: PILOT_ANGLE, ref: 'cos(a)', target: '-4/5', sign: 'cos(a)>0' })).toThrow(
      /not true/,
    );
  });
});

describe('trig_solve: equations (tpl.trig)', () => {
  it('2s-trig-1 4a: cos x = −√3/2 on [0, π], the interval only', () => {
    const g = build('trig_solve', {
      equation: 'cos(x)=-sqrt(3)/2',
      on: { from: '0', to: 'pi' },
      inR: false,
      expect: { points: ['5*pi/6'] },
    });
    expect(g.cards).toEqual(['reduce', 'interval', 'conclude']);
    const line = onBoard(g, 'interval');
    expect(line('cos(x)=cos(5π/6)')).toMatchObject({ kind: 'support' });
    expect(line('S={5π/6}')).toMatchObject({ kind: 'credit' });
    expect(line('S={5π/6;7π/6}')).toMatchObject({ kind: 'mutation', id: 'trig_points_interval' });
  });

  it('3sab-trf-2 3a: cos(2x + π/3) = −1/2 in ℝ, then on [0, π]', () => {
    const g = build('trig_solve', {
      equation: 'cos(2x+pi/3)=-1/2',
      on: { from: '0', to: 'pi' },
      expect: {
        families: [
          { base: 'pi/6', period: 'pi' },
          { base: '-pi/2', period: 'pi' },
        ],
        points: ['pi/6', 'pi/2'],
      },
    });
    const line = onBoard(g, 'solve');
    expect(line('cos(2x+π/3)=cos(2π/3)')).toMatchObject({ kind: 'support' });
    expect(
      line('2x+π/3=2π/3+2kπ∨2x+π/3=-2π/3+2kπ'),
    ).toMatchObject({ kind: 'support' });
    expect(line('x=π/6+kπ∨x=-π/2+kπ')).toMatchObject({ kind: 'credit' });
    expect(line('x=π/6+kπ∨x=-π/2+kπ,k∈ℤ')).toMatchObject({ kind: 'credit' });
    // The period not divided by 2.
    expect(line('x=π/6+2kπ∨x=-π/2+2kπ')).toMatchObject({
      kind: 'mutation',
      id: 'trig_period_not_divided',
    });
    // A family forgotten.
    expect(line('x=π/6+kπ')).toMatchObject({ kind: 'mutation', id: 'trig_family_missing' });
    const pts = onBoard(g, 'interval');
    expect(pts('S={π/6;π/2}')).toMatchObject({ kind: 'credit' });
    expect(pts('S={π/6}')).toMatchObject({ kind: 'mutation', id: 'trig_points_interval' });
  });

  it('sin x = 1/2 in ℝ: ±θ is the named slip, the set form credits', () => {
    const g = build('trig_solve', { equation: 'sin(x)=1/2' });
    const line = onBoard(g, 'solve');
    expect(line('S={π/6+2kπ;5π/6+2kπ}')).toMatchObject({ kind: 'credit' });
    expect(line('x=π/6+2kπ∨x=-π/6+2kπ')).toMatchObject({
      kind: 'mutation',
      id: 'trig_sin_supplement',
    });
  });

  it('tan x = 1: kπ, and 2kπ is the period slip', () => {
    const g = build('trig_solve', { equation: 'tan(x)=1' });
    const line = onBoard(g, 'solve');
    expect(line('x=π/4+kπ')).toMatchObject({ kind: 'credit' });
    expect(line('x=π/4+2kπ')).toMatchObject({ kind: 'mutation', id: 'trig_period_kpi' });
  });

  it('3s-gp-tr-5 1a: cos 4x = sin x, a chain of ⇔', () => {
    const g = build('trig_solve', {
      equation: 'cos(4x)=sin(x)',
      on: { from: '0', to: 'pi' },
      expect: { points: ['pi/10', 'pi/2', '9*pi/10'] },
    });
    const line = onBoard(g, 'solve');
    expect(line('cos(4x)=cos(π/2-x)⇔4x=π/2-x+2kπ∨4x=-π/2+x+2kπ')).toMatchObject({
      kind: 'support',
    });
    expect(line('x=π/10+2kπ/5∨x=-π/6+2kπ/3')).toMatchObject({ kind: 'credit' });
  });

  it('an «ou» of equations is sampled (3sab-trf-4 3b, cos x (1 − cos x) = 0 on [0, π])', () => {
    // The step is cos x = 0 or cos x = 1: the template solves cos x = cos(π/2) ∪ …
    // here only the reader is tested: an «ou» of two equations has the union's zeros.
    const spec = {
      kind: 'solve' as const,
      equation: 'cos(x)=0',
      families: [{ base: [1, 2] as const, period: [1, 1] as const }],
    };
    expect(judgeTrigLine(spec, [], 'cos(x)=0')).toEqual({ kind: 'accepted', final: false });
    expect(judgeTrigLine(spec, [], 'x=π/2+kπ')).toEqual({ kind: 'accepted', final: true });
    expect(judgeTrigLine(spec, [], 'sin(x)=0')).toEqual({ kind: 'wrong' });
  });

  it('an «ou» after a produit nul: 3sab-trf-4 3b and 3s-gp-tr-4 2a', () => {
    const g = build('trig_solve', {
      equation: 'cos(x)=0|cos(x)=1',
      on: { from: '0', to: 'pi' },
      inR: false,
      expect: { points: ['0', 'pi/2'] },
    });
    const line = onBoard(g, 'interval');
    expect(line('cos(x)(1-cos(x))=0⇔cos(x)=0∨cos(x)=1')).toMatchObject({ kind: 'support' });
    expect(line('S={0;π/2}')).toMatchObject({ kind: 'credit' });
    const h = build('trig_solve', {
      equation: 'sin(x)=1/2|sin(x)=-1',
      expect: {
        families: [
          { base: 'pi/6', period: '2*pi' },
          { base: '5*pi/6', period: '2*pi' },
          { base: '-pi/2', period: '2*pi' },
        ],
      },
    });
    const l2 = onBoard(h, 'solve');
    expect(l2('x=π/6+2kπ∨x=5π/6+2kπ∨x=-π/2+2kπ')).toMatchObject({ kind: 'credit' });
    expect(l2('x=π/6+2kπ∨x=5π/6+2kπ')).toMatchObject({ kind: 'mutation', id: 'trig_family_missing' });
  });

  it('finds touching zeros and refuses poles', () => {
    const h = (t: string) => {
      const p = parseExpression(t, { variables: ['x'] });
      if (!p.ok) {
        throw new Error(t);
      }
      return p.ast;
    };
    expect(zerosOf(h('cos(x)-1'), -7, 7).map(z => Math.round(z * 1e6) / 1e6)).toEqual([
      -6.283185,
      0,
      6.283185,
    ]);
    expect(zerosOf(h('tan(x)'), -2, 2).map(z => Math.round(z * 1e6) / 1e6)).toEqual([0]);
  });

  it('the keys: x, k and the set keys; «show me» is the engine’s set', () => {
    const g = build('trig_solve', { equation: 'sin(x)=1/2', on: { from: '0', to: '2*pi', closed: [true, false] } });
    const node = g.nodes[0]!;
    expect(lettersOfNode(node)).toBe('x');
    const n = notationOf(node)!;
    expect(n).toEqual({ realLetters: ['x', 'k'], sets: true, integers: true });
    const keys = padLayers({ letters: 'x', notation: n }).flatMap(l => l.rows.flat());
    expect(keys).toEqual(expect.arrayContaining(['x', 'k', 'π', '∨', 'S', '{', '}', ';', 'ℤ']));
    expect(trigReveal(node.trig!)).toBe('x=π/6+2kπ∨x=5π/6+2kπ');
    expect(trigReveal(g.nodes[1]!.trig!)).toBe('S={π/6;5π/6}');
  });

  it('refuses a content mistake', () => {
    expect(() =>
      build('trig_solve', { equation: 'cos(x)=-sqrt(3)/2', on: { from: '0', to: 'pi' }, expect: { points: ['7*pi/6'] } }),
    ).toThrow(/expect.points/);
    expect(() =>
      build('trig_solve', { equation: 'tan(x)=1', expect: { families: [{ base: 'pi/4', period: '2*pi' }] } }),
    ).toThrow(/expect.families/);
    expect(() => build('trig_solve', { equation: 'cos(x)=1/3' })).toThrow(/remarkable/);
    expect(() => build('trig_solve', { equation: 'cos(x)=1/2', inR: false })).toThrow(/interval/);
  });
});

describe('angle_measure: angles with π (line.angle)', () => {
  it('3s-gp-ao-1 1a: the principal measure of 29π/3', () => {
    const g = build('angle_measure', { of: '29*pi/3', expect: '-pi/3' });
    const line = onBoard(g, 'measure');
    expect(line('29π/3=30π/3-π/3=10π-π/3')).toMatchObject({ kind: 'support' });
    expect(line('29π/3≡-π/3[2π]')).toMatchObject({ kind: 'credit' });
    expect(line('-π/3')).toMatchObject({ kind: 'credit' });
    // = between two measures that differ by 10π.
    expect(line('29π/3=-π/3')).toMatchObject({ kind: 'mutation', id: 'angle_equal_not_congruent' });
    // Right modulo 2π, not principal.
    expect(line('5π/3')).toMatchObject({ kind: 'mutation', id: 'angle_not_principal' });
    expect(line('29π/3≡5π/3[2π]')).toMatchObject({ kind: 'support' });
    expect(line('29π/3≡π/3[2π]')).toEqual({ kind: 'expr_wrong', where: 'whole' });
  });

  it('3s-gp-ao-3 1: −53π/6 and 2026π/3', () => {
    const a = onBoard(build('angle_measure', { of: '-53*pi/6', expect: '-5*pi/6' }), 'measure');
    expect(a('-53π/6=-48π/6-5π/6=-8π-5π/6')).toMatchObject({ kind: 'support' });
    expect(a('-53π/6≡-5π/6[2π]')).toMatchObject({ kind: 'credit' });
    const b = onBoard(build('angle_measure', { of: '2026*pi/3', expect: '-2*pi/3' }), 'measure');
    expect(b('2026π/3=676π-2π/3')).toMatchObject({ kind: 'support' });
    expect(b('-2π/3')).toMatchObject({ kind: 'credit' });
  });

  it('3s-gp-ao-3 2: pairs of vectors by Chasles, the opposite vector adds π', () => {
    const angles = { '(u,v)': 'pi/3', '(u,w)': '-3*pi/4' };
    const g = build('angle_measure', { of: '(v,w)', angles, expect: '11*pi/12' });
    const line = onBoard(g, 'measure');
    expect(line('(v,w)≡(v,u)+(u,w)[2π]')).toMatchObject({ kind: 'support' });
    expect(line('(v,w)≡-π/3-3π/4≡-13π/12[2π]')).toMatchObject({ kind: 'support' });
    expect(line('(v,w)≡11π/12[2π]')).toMatchObject({ kind: 'credit' });
    const h = onBoard(build('angle_measure', { of: '(-u,v)', angles, expect: '-2*pi/3' }), 'measure');
    expect(h('(-u,v)≡π+(u,v)[2π]')).toMatchObject({ kind: 'support' });
    expect(h('(-u,v)≡π/3[2π]')).toMatchObject({ kind: 'mutation', id: 'angle_opposite_vector' });
    expect(h('(-u,v)≡-2π/3[2π]')).toMatchObject({ kind: 'credit' });
  });

  it('a [π] line proves less than [2π]: right, never final', () => {
    const g = build('angle_measure', { of: '29*pi/3', expect: '-pi/3' });
    const line = onBoard(g, 'measure');
    expect(line('29π/3≡-π/3[π]')).toMatchObject({ kind: 'support' });
  });

  it('the keys: the calculator with π and ≡ [ ] (F2); «show me»', () => {
    const g = build('angle_measure', { of: '29*pi/3' });
    const node = g.nodes[0]!;
    expect(lettersOfNode(node)).toBeNull();
    expect(notationOf(node)).toEqual({ exact: true, congruence: true });
    expect(trigReveal(node.trig!)).toBe('29π/3≡-π/3[2π]');
  });

  it('refuses a content mistake', () => {
    expect(() => build('angle_measure', { of: '29*pi/3', expect: '5*pi/3' })).toThrow(/expect/);
    expect(() => build('angle_measure', { of: '(v,w)' })).toThrow(/given angles/);
    expect(() => build('angle_measure', { of: '1/3' })).toThrow(/multiple of π/);
  });
});

describe('trig steps in a similar question (reviewLine)', () => {
  it('a right line counts, the answer settles the step, a slip is named', () => {
    const g = build('trig_solve', { equation: 'tan(x)=1' });
    const table = mutationsFor(g);
    const onTheWay = new Map<string, string[]>();
    const review = (raw: string) => reviewLine(g, table, raw, new Set(), onTheWay);
    expect(review('tan(x)=tan(π/4)')).toEqual({ outcome: 'credit' });
    expect(review('x=π/4+kπ')).toEqual({ outcome: 'credit', nodeId: 'families' });
    expect(review('x=π/4+2kπ')).toMatchObject({ outcome: 'slip', id: 'trig_period_kpi' });
  });
});
