/**
 * The event `at_position` and the `given` of `probability`
 * (docs/exercises/3S-SE-PROBABILITES-EX2.md, «What is new» 1 and 2): one
 * urn of 3 red balls (value 1) and 2 white ones (value 0), two balls drawn
 * in order. Every value is compared with an independent reference written
 * here: the ordered pairs of the five balls listed by two loops, counted with
 * a filter (no engine function).
 */
import { EventPickerPropsSchema } from '../components/probability/schemas';
import { runEngineCall, type Experiment } from './calls';
import { eventOrderIssue, positionsRead, type EventSpec } from './probability';
import { frac, type Fraction } from './rational';

const BALLS = [1, 1, 1, 0, 0];
const urn = BALLS.map((value, i) => ({
  id: value === 1 ? `r${i + 1}` : `b${i - 2}`,
  value,
}));
const WITH: Experiment = { urn, draw: 'ordered_with_replacement', k: 2 };
const WITHOUT: Experiment = { urn, draw: 'ordered', k: 2 };
const AT_ONCE: Experiment = { urn, draw: 'simultaneous', k: 2 };

/** The reference: every ordered pair of ball indices, written apart from the engine. */
function pairs(replacement: boolean): [number, number][] {
  const out: [number, number][] = [];
  for (let i = 0; i < BALLS.length; i++) {
    for (let j = 0; j < BALLS.length; j++) {
      if (replacement || i !== j) {
        out.push([BALLS[i]!, BALLS[j]!]);
      }
    }
  }
  return out;
}
const ref = (
  replacement: boolean,
  event: (x: number, y: number) => boolean,
  given: (x: number, y: number) => boolean = () => true,
): Fraction => {
  const space = pairs(replacement).filter(([x, y]) => given(x, y));
  return frac(space.filter(([x, y]) => event(x, y)).length, space.length);
};

const at = (position: number, value: number): EventSpec => ({
  id: 'at_position',
  args: { position, value },
});
const p = (e: Experiment, event: EventSpec, given?: EventSpec) =>
  runEngineCall(
    { fn: 'probability', args: { event, ...(given && { given }) } },
    { experiment: e },
  );
const ok = (v: Fraction) => ({ ok: true, value: v });

describe('at_position: the ball drawn at a place carries a value', () => {
  it.each([
    [true, 1, 1],
    [true, 1, 0],
    [true, 2, 1],
    [true, 2, 0],
    [false, 1, 1],
    [false, 1, 0],
    [false, 2, 1],
    [false, 2, 0],
  ])(
    'replacement %s: place %i, value %i is the reference',
    (rep, place, value) => {
      expect(p(rep ? WITH : WITHOUT, at(place, value))).toEqual(
        ok(ref(rep, (x, y) => (place === 1 ? x : y) === value)),
      );
    },
  );

  it('gives the plan’s numbers: 3/5 and 2/5 for the first ball, 2/5 for the second white without replacement', () => {
    expect(p(WITH, at(1, 1))).toEqual(ok([3, 5]));
    expect(p(WITHOUT, at(1, 0))).toEqual(ok([2, 5]));
    expect(p(WITHOUT, at(2, 0))).toEqual(ok([2, 5]));
  });

  it('reads the four issues in order: RB and BR are two issues (6/25 each, 3/10 each)', () => {
    const issue = (a: number, b: number): EventSpec => ({
      id: 'and',
      args: { events: [at(1, a), at(2, b)] },
    });
    for (const [a, b] of [
      [1, 1],
      [1, 0],
      [0, 1],
      [0, 0],
    ] as const) {
      expect(p(WITH, issue(a, b))).toEqual(
        ok(ref(true, (x, y) => x === a && y === b)),
      );
      expect(p(WITHOUT, issue(a, b))).toEqual(
        ok(ref(false, (x, y) => x === a && y === b)),
      );
    }
    expect(p(WITH, issue(1, 0))).toEqual(ok([6, 25]));
    expect(p(WITHOUT, issue(0, 1))).toEqual(ok([3, 10]));
  });

  it('counts with count too, inside not / or', () => {
    const r = runEngineCall(
      {
        fn: 'count',
        args: { event: { id: 'not', args: { event: at(2, 1) } } },
      },
      { experiment: WITHOUT },
    );
    expect(r).toEqual(ok([pairs(false).filter(([, y]) => y !== 1).length, 1]));
  });

  it('is refused on a simultaneous draw (no first ball) and past the balls drawn', () => {
    const r = p(AT_ONCE, at(1, 1));
    expect(r.ok).toBe(false);
    expect(!r.ok && r.error).toMatch(/simultaneous/);
    const past = p(WITHOUT, at(3, 1));
    expect(!past.ok && past.error).toMatch(/only 2 balls/);
    // An event without a place reads any draw, as before.
    expect(p(AT_ONCE, { id: 'all_equal' })).toEqual(ok([2, 5]));
  });

  it('names the places an event reads', () => {
    expect(
      positionsRead({
        id: 'or',
        args: {
          events: [at(2, 0), { id: 'not', args: { event: at(1, 1) } }],
        },
      }),
    ).toEqual([2, 1]);
    expect(
      eventOrderIssue(
        { id: 'any_value', args: { value: 0 } },
        'simultaneous',
        2,
      ),
    ).toBeNull();
    expect(eventOrderIssue(at(2, 0), 'ordered', 2)).toBeNull();
  });

  it('is refused in a component on a simultaneous draw (EventPicker props)', () => {
    const props = { balls: urn, k: 2, event: at(2, 0) };
    expect(
      EventPickerPropsSchema.safeParse({ ...props, draw: 'ordered' }).success,
    ).toBe(true);
    const bad = EventPickerPropsSchema.safeParse({
      ...props,
      draw: 'simultaneous',
    });
    expect(bad.success).toBe(false);
    expect(JSON.stringify(bad.error?.issues)).toMatch(/simultaneous/);
  });
});

describe('probability with given: among the outcomes where it holds', () => {
  it.each([
    [true, 1, 1],
    [true, 0, 1],
    [true, 1, 0],
    [true, 0, 0],
    [false, 1, 1],
    [false, 0, 1],
    [false, 1, 0],
    [false, 0, 0],
  ])(
    'replacement %s: second ball %i when the first is %i is the reference',
    (rep, second, first) => {
      expect(p(rep ? WITH : WITHOUT, at(2, second), at(1, first))).toEqual(
        ok(
          ref(
            rep,
            (_x, y) => y === second,
            x => x === first,
          ),
        ),
      );
    },
  );

  it('gives the second level of the plan’s trees: 3/5 after R or B with replacement; 1/2, 1/2 after R and 3/4, 1/4 after B without', () => {
    expect(p(WITH, at(2, 1), at(1, 1))).toEqual(ok([3, 5]));
    expect(p(WITH, at(2, 1), at(1, 0))).toEqual(ok([3, 5]));
    expect(p(WITHOUT, at(2, 1), at(1, 1))).toEqual(ok([1, 2]));
    expect(p(WITHOUT, at(2, 0), at(1, 1))).toEqual(ok([1, 2]));
    expect(p(WITHOUT, at(2, 1), at(1, 0))).toEqual(ok([3, 4]));
    expect(p(WITHOUT, at(2, 0), at(1, 0))).toEqual(ok([1, 4]));
  });

  it('a given that never happens is refused, and given is refused on a simultaneous draw when it reads a place', () => {
    const never: EventSpec = {
      id: 'and',
      args: { events: [at(1, 1), at(1, 0)] },
    };
    const r = p(WITHOUT, at(2, 1), never);
    expect(!r.ok && r.error).toMatch(/never happens/);
    const s = p(AT_ONCE, { id: 'all_equal' }, at(1, 1));
    expect(!s.ok && s.error).toMatch(/simultaneous/);
  });

  it('without given, probability is as before (the same call, the same value)', () => {
    expect(p(AT_ONCE, { id: 'all_equal' })).toEqual(
      runEngineCall(
        { fn: 'probability', args: { event: { id: 'all_equal' } } },
        { experiment: AT_ONCE },
      ),
    );
  });
});
