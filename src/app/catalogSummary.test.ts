import catalogIndex from './catalogIndex.generated.json';
import { summarize } from './catalogSummary';
import {
  allParts,
  CATALOG,
  entry,
  findPart,
  partLabel,
  summaryOf,
} from './exercises';

const ex2 = () => require('../content/exercises/bac2022c-ex2.json');
const ex2Misconceptions = () =>
  require('../content/exercises/bac2022c-ex2.misconceptions.json');

describe('catalogIndex.generated.json (docs/PERFORMANCE.md)', () => {
  it('holds every exercise of the catalog, and only those', () => {
    expect(Object.keys(catalogIndex)).toEqual(CATALOG.map(e => e.id));
  });

  it.each(CATALOG.map(e => [e.id, e] as const))(
    '%s: its summary matches its content (else: npm run catalog:index)',
    (_id, e) => {
      expect(e.summary).toEqual(summarize(e.result));
    },
  );

  it.each(CATALOG.map(e => [e.id, e] as const))(
    '%s: its id is the one in its JSON',
    (id, e) => {
      expect((e.raw as { id: string }).id).toBe(id);
    },
  );
});

describe('an exercise loads when it is read, not before', () => {
  it('the lists, the labels and findPart read the summary only', () => {
    const load = jest.fn(ex2);
    const loadMisconceptions = jest.fn(ex2Misconceptions);
    const e = entry('bac2022c-ex2', load, loadMisconceptions);
    const catalog = [e];

    expect(summaryOf(e)).toEqual(catalogIndex['bac2022c-ex2']);
    expect(allParts(catalog).map(p => p.partId)).toEqual([
      '1a',
      '1b',
      '2a',
      '2b',
      'c3a',
      'c3b',
    ]);
    expect(findPart('bac2022c-ex2/c3a', catalog)).toEqual({
      exerciseId: 'bac2022c-ex2',
      partId: 'c3a',
    });
    expect(findPart('nowhere', catalog)).toBeNull();
    expect(load).not.toHaveBeenCalled();
    expect(loadMisconceptions).not.toHaveBeenCalled();

    expect(e.result.ok).toBe(true);
    expect(e.result).toBe(e.result);
    expect(loadMisconceptions).toHaveBeenCalledTimes(1);
  });

  it('without a summary, the lists load it and read the same', () => {
    const e = entry('bac2022c-ex2', ex2, ex2Misconceptions, {});
    expect(e.summary).toBeUndefined();
    expect(summaryOf(e)).toEqual(catalogIndex['bac2022c-ex2']);
  });

  it('a part label still comes from the paper', () => {
    expect(partLabel('c3a')).toBe('3.a');
    expect(partLabel('1b')).toBe('1.b');
    expect(partLabel('2')).toBe('2');
  });
});

describe('a copy with another result', () => {
  it('is summarised from that result, not from the file', () => {
    const e = entry('bac2022c-ex2', ex2, ex2Misconceptions);
    const broken = { ...e, result: { ok: false as const, errors: ['x'] } };
    expect(summaryOf(e).ok).toBe(true);
    expect(summaryOf(broken)).toEqual({ ok: false });
  });
});
