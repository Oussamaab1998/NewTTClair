import {
  cardOpening,
  daysLeft,
  openingFor,
  parseOpenings,
  type Opening,
} from './openings';

const H = 3_600_000;
const DAY = 24 * H;
// 2026-12-18 10:00 in Tunisia (09:00 UTC).
const NOW = Date.UTC(2026, 11, 18, 9);

const o = (over: Partial<Opening>): Opening => ({
  id: 'o1',
  what: 'chapter',
  chapterId: '4s-m.ln',
  exercises: ['4s-m-ln-ex1', '4s-m-ln-ex2'],
  title: 'Logarithme népérien',
  card: true,
  startsAt: NOW - H,
  endsAt: NOW + 3 * DAY,
  ...over,
});

describe('openings', () => {
  it('reads the server list, dropping only the bad rows', () => {
    const good = o({});
    expect(parseOpenings([good, { id: 'x' }])).toEqual([good]);
    expect(parseOpenings([])).toEqual([]);
    expect(parseOpenings(null)).toBeNull();
    expect(parseOpenings({ ok: false })).toBeNull();
  });

  it('an opening opens its exercises between its start and its end', () => {
    const list = [o({})];
    expect(openingFor('4s-m-ln-ex1', list, NOW)?.id).toBe('o1');
    expect(openingFor('4s-m-exp-ex1', list, NOW)).toBeNull();
    expect(openingFor('4s-m-ln-ex1', list, NOW - 2 * H)).toBeNull();
    expect(openingFor('4s-m-ln-ex1', list, NOW + 3 * DAY)).toBeNull();
  });

  it('the whole app or a class: every exercise; the one that ends last wins', () => {
    const all = o({ id: 'all', what: 'all', chapterId: null, exercises: [], endsAt: NOW + DAY });
    const ln = o({ id: 'ln', endsAt: NOW + 5 * DAY });
    expect(openingFor('anything', [all, ln], NOW)?.id).toBe('all');
    expect(openingFor('4s-m-ln-ex1', [all, ln], NOW)?.id).toBe('ln');
  });

  it('the card: on now and with a card, the one that ends first', () => {
    const later = o({ id: 'later', startsAt: NOW + DAY });
    const noCard = o({ id: 'nocard', card: false, endsAt: NOW + DAY });
    const a = o({ id: 'a', endsAt: NOW + 4 * DAY });
    const b = o({ id: 'b', endsAt: NOW + 2 * DAY });
    expect(cardOpening([later, noCard, a, b], NOW)?.id).toBe('b');
    expect(cardOpening([later, noCard], NOW)).toBeNull();
  });

  it('days left are counted in Tunisia, today included', () => {
    // Ends at midnight in Tunisia on the 21st: 18, 19, 20 = 3 days.
    const end = Date.UTC(2026, 11, 20, 23);
    expect(daysLeft(o({ endsAt: end }), NOW)).toBe(3);
    // Ends tonight at 23:30: the last day.
    expect(daysLeft(o({ endsAt: Date.UTC(2026, 11, 18, 22, 30) }), NOW)).toBe(1);
    // At 23:30 on the 20th, still the last day.
    expect(daysLeft(o({ endsAt: end }), Date.UTC(2026, 11, 20, 22, 30))).toBe(1);
  });
});
