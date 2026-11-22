/**
 * One experiment per question (docs/exercises/3S-SE-DENOMBREMENT-EX2.md,
 * «Decisions»): named experiments at exercise level, a question and a value
 * name one; the exercise's `experiment` stays the default and variants keep
 * their own. Everything a question computes uses its experiment: its
 * values, its method graph (expand and loader), its template's procedure
 * rows, its components. Exercises that name none load as before
 * (src/app/exerciseCoverage.test.ts loads them all).
 */
import { methodExercise } from '../method/fixtures/methodExercise';
import { ratToString } from '../engine/rationalFormat';
import {
  loadExercise,
  partContext,
  stepKey,
  variantContext,
  type LoadedExercise,
} from './loader';
import type { Exercise } from './schema';

const trust = {
  reviewed: false,
  contentVersion: 'fxm-0.1.0',
  source: 'authored',
  status: 'ok',
};
const own = (id: string) => ({
  id,
  skillId: 'combinations-count',
  description: id,
  signature: id,
  trust,
});
const misc = [own('draws_with_replacement'), own('counts_balls_not_draws')];

type Raw = ReturnType<typeof methodExercise> & Record<string, unknown>;

/** The fixture urn (4 red, 6 black) with a comité of 4 and a bureau of 3 of its own. */
function withExperiments(part?: string): Raw {
  const raw = methodExercise() as Raw;
  const urn = raw.experiment.urn;
  raw.experiments = {
    comite: { urn, draw: 'simultaneous', k: 4 },
    bureau: { urn, draw: 'ordered', k: 3 },
  };
  if (part !== undefined) {
    (raw.parts[0] as Record<string, unknown>).experiment = part;
  }
  return raw;
}

function load(raw: unknown): LoadedExercise {
  const r = loadExercise(raw, misc);
  if (!r.ok) {
    throw new Error(r.errors.join('\n'));
  }
  return r.loaded;
}

/** The lines frame of the fixture's first card: its graph's main node and the procedure values. */
function totalFrame(l: LoadedExercise) {
  const a = l.answers.get(stepKey.main('1', 'm1.c_total'));
  if (a?.kind !== 'method' || a.frame !== 'lines') {
    throw new Error('no lines frame');
  }
  return {
    main: ratToString(a.graph.nodes.find(n => n.main)!.value),
    extra: a.extra.map(e => `${ratToString(e.value)}:${e.misconceptionId}`),
  };
}

describe('a question with its own experiment', () => {
  it('without one, the exercise experiment (3 balls at once): 120, 10^3, 10', () => {
    const f = totalFrame(load(withExperiments()));
    expect(f.main).toBe('120');
    expect(f.extra).toEqual([
      '1000:draws_with_replacement',
      '10:counts_balls_not_draws',
    ]);
  });

  it('a comité of 4: its graph and its procedure rows are computed on it (210, 10^4)', () => {
    const f = totalFrame(load(withExperiments('comite')));
    expect(f.main).toBe('210');
    expect(f.extra).toEqual([
      '10000:draws_with_replacement',
      '10:counts_balls_not_draws',
    ]);
  });

  it('a bureau drawn in order: the urn template follows its draw (A(10, 3) = 720)', () => {
    expect(totalFrame(load(withExperiments('bureau'))).main).toBe('720');
  });

  it('a counting template on the bureau: the line card and its procedure rows (outcomeCount on the bureau)', () => {
    const raw = withExperiments('bureau');
    const m = raw.parts[0]!.groups[0]!.steps[1] as unknown as {
      graph: unknown;
      plan: { cards: { key: string; needs: string[] }[] };
    };
    m.graph = { template: 'count_product', args: {} };
    const keys = ['product', 'stages', 'kind'];
    m.plan.cards.forEach((c, i) => {
      c.key = keys[i]!;
    });
    const f = totalFrame(load(raw));
    expect(f.main).toBe('720');
    // A member could hold two roles: the bureau drawn with replacement, 10^3.
    expect(f.extra).toEqual([
      '1000:draws_with_replacement',
      '10:counts_balls_not_draws',
    ]);
  });

  it('a value names the experiment it is about; without a name, the exercise one', () => {
    const raw = withExperiments();
    raw.values = {
      nDefault: { fn: 'outcomeCount', args: {} },
      nComite: { fn: 'outcomeCount', args: {}, experiment: 'comite' },
      nBureau: { fn: 'outcomeCount', args: {}, experiment: 'bureau' },
    };
    const v = load(raw).values;
    expect(
      ['nDefault', 'nComite', 'nBureau'].map(id => ratToString(v.get(id)!)),
    ).toEqual(['120', '210', '720']);
  });

  it('an unknown experiment name is refused, for a question and for a value', () => {
    const bad = withExperiments('nope');
    const r = loadExercise(bad, misc);
    expect(r.ok).toBe(false);
    expect(!r.ok && r.errors.join(' ')).toMatch(/unknown experiment nope/);
    const badValue = withExperiments();
    badValue.values = {
      n: { fn: 'outcomeCount', args: {}, experiment: 'zz' },
    };
    const r2 = loadExercise(badValue, misc);
    expect(!r2.ok && r2.errors.join(' ')).toMatch(/unknown experiment zz/);
  });
});

describe('the contexts the lesson and the board read', () => {
  const ex = load(withExperiments('comite')).exercise;
  const variant = (forSteps: string[], experiment?: unknown) =>
    ({
      id: 'v',
      kind: forSteps.length ? 'simpler' : 'prerequisite',
      forSteps,
      ...(experiment !== undefined && { experiment }),
    } as unknown as Exercise['variants'][number]);

  it('a question: its own experiment; an unknown question: the exercise one', () => {
    expect(partContext(ex, '1').experiment?.k).toBe(4);
    expect(partContext(ex, 'zz').experiment?.k).toBe(3);
  });

  it('a variant: its own experiment, else the one of the question it is for, else the exercise one', () => {
    expect(variantContext(ex, variant(['1/m1.c_total'])).experiment?.k).toBe(4);
    expect(variantContext(ex, variant([])).experiment?.k).toBe(3);
    const mine = { urn: ex.experiment!.urn, draw: 'simultaneous', k: 2 };
    expect(
      variantContext(ex, variant(['1/m1.c_total'], mine)).experiment?.k,
    ).toBe(2);
  });
});
