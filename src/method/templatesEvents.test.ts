import { runEngineCall, type Experiment } from '../engine/calls';
import type { EventSpec } from '../engine/probability';
import type { Fraction } from '../engine/rational';
import './library';
import { buildGraphFor } from './templates';

const DIE = [1, 2, 3, 4, 5, 6].map(f => ({ id: String(f), w: f === 6 ? 3 : 1 }));
const GROUP = [
  { id: 'fo', w: 14 },
  { id: 'fn', w: 8 },
  { id: 'no', w: 7 },
  { id: 'aucun', w: 11 },
];
const dieAB = {
  outcomes: DIE,
  a: { name: 'A', of: ['2', '4', '6'] },
  b: { name: 'B', of: ['3', '6'] },
};
const groupFN = {
  outcomes: GROUP,
  equi: true,
  a: { name: 'F', of: ['fo', 'fn'] },
  b: { name: 'N', of: ['no', 'fn'] },
};

const graph = (args: Record<string, unknown>) =>
  buildGraphFor({ template: 'prob_events', args }, { inputs: {} });
const values = (args: Record<string, unknown>): Record<string, string> =>
  Object.fromEntries(
    graph(args).nodes.map(n => [n.id, `${n.value[0]}/${n.value[1]}`]),
  );

/** The same law as an urn of tickets: one ticket per unit of weight. */
const urnOf = (outcomes: { w: number }[]): Experiment => ({
  urn: outcomes.flatMap((o, i) =>
    Array.from({ length: o.w }, (_, j) => ({ id: `t${i}_${j}`, value: i })),
  ),
  draw: 'simultaneous',
  k: 1,
});
const engineP = (
  outcomes: { id: string; w: number }[],
  of: string[],
): Fraction => {
  const event: EventSpec = {
    id: 'or',
    args: {
      events: of.map(id => ({
        id: 'any_value',
        args: { value: outcomes.findIndex(o => o.id === id) },
      })),
    },
  };
  const r = runEngineCall(
    { fn: 'probability', args: { event } },
    { experiment: urnOf(outcomes) },
  );
  if (!r.ok) {
    throw new Error(r.error);
  }
  return r.value;
};
const s = (f: Fraction) => `${f[0]}/${f[1]}`;

describe('prob_events (3s-se-probabilites-ex1)', () => {
  it('the law with an unknown q: q = 1/8, p(6) = 3/8', () => {
    expect(values({ ask: 'unknown', outcomes: DIE })).toEqual({
      q: '1/8',
      big: '3/8',
    });
    expect(s(engineP(DIE, ['1']))).toBe('1/8');
    expect(s(engineP(DIE, ['6']))).toBe('3/8');
  });

  it('p(A), p(B), p(A ∩ B) agree with the engine', () => {
    const v = values({ ask: 'event', ...dieAB });
    expect(v).toEqual({ first: '5/8', second: '1/2', both: '3/8' });
    expect(v.first).toBe(s(engineP(DIE, ['2', '4', '6'])));
    expect(v.second).toBe(s(engineP(DIE, ['3', '6'])));
    expect(v.both).toBe(s(engineP(DIE, ['6'])));
  });

  it('the union, the complement and « ni … ni »', () => {
    expect(values({ ask: 'union', ...dieAB })).toEqual({
      union: '3/4',
      complement: '3/8',
    });
    expect(s(engineP(DIE, ['2', '3', '4', '6']))).toBe('3/4');
    expect(values({ ask: 'neither', ...dieAB })).toEqual({
      union: '3/4',
      neither: '1/4',
    });
    expect(s(engineP(DIE, ['1', '5']))).toBe('1/4');
  });

  it('the loaded die against a fair one', () => {
    const g = graph({ ask: 'compare', ...dieAB });
    expect(values({ ask: 'compare', ...dieAB })).toEqual({
      loaded: '5/8',
      fair: '1/2',
    });
    expect(g.vars).toEqual({ a: [5, 8], b: [1, 2] });
  });

  it('the 40 students: p(F), p(N), p(F ∩ N), union, none, only one', () => {
    expect(values({ ask: 'event', ...groupFN })).toEqual({
      first: '11/20',
      second: '3/8',
      both: '1/5',
    });
    expect(values({ ask: 'union', then: 'neither', ...groupFN })).toEqual({
      union: '29/40',
      neither: '11/40',
    });
    expect(s(engineP(GROUP, ['aucun']))).toBe('11/40');
    expect(values({ ask: 'only_one', ...groupFN })).toEqual({
      only_a: '14/1',
      only_b: '7/1',
      result: '21/40',
    });
    expect(s(engineP(GROUP, ['fo', 'no']))).toBe('21/40');
  });

  it('every graph builds (its forms checked), and every slip is off the right value', () => {
    const all = [
      { ask: 'unknown', outcomes: DIE },
      { ask: 'event', ...dieAB },
      { ask: 'union', ...dieAB },
      { ask: 'neither', ...dieAB },
      { ask: 'compare', ...dieAB },
      { ask: 'event', ...groupFN },
      { ask: 'union', then: 'neither', ...groupFN },
      { ask: 'only_one', ...groupFN },
    ];
    for (const args of all) {
      const g = graph(args);
      expect(g.nodes.every(n => n.forms.length > 0)).toBe(true);
      for (const n of g.nodes) {
        for (const m of g.mutate!(n)) {
          expect(m.nodeId).toBe(n.id);
        }
      }
    }
  });

  it('refuses a law with no heavier face and unknown outcomes', () => {
    expect(() =>
      graph({ ask: 'unknown', outcomes: DIE.map(o => ({ ...o, w: 1 })) }),
    ).toThrow(/weighs more/);
    expect(() =>
      graph({ ask: 'event', outcomes: DIE, a: { name: 'A', of: ['7'] }, b: dieAB.b }),
    ).toThrow(/outcomes of the law/);
  });
});
