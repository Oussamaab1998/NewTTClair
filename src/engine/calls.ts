/**
 * Registry of engine calls that content can reference by name (docs/DATA.md `EngineCall`).
 * Content never carries answers: it names a function and JSON args, and the
 * engine computes the value. Every result is an exact fraction.
 */
import { smallestNAtLeastOnce } from './atLeastOnce';
import { constantPoint } from './constantPoint';
import { z } from 'zod';

import { FN_IDS, evalFn, isFnId, limitProbe, toRational } from './analysis';
import {
  chooseInverse,
  MAX_ENUMERATION,
  outcomeCountOf,
} from './combinatorics';
import { parseCountingAnswer } from './expression/counting';
import { intSetCount, IntSetSpecSchema, MAX_INT_SET_N } from './intSets';
import {
  BallSchema,
  DrawSchema,
  enumerateOutcomes,
  eventOrderIssue,
  EventSpecSchema,
  expectation,
  law,
  matchingOutcomes,
  probability,
  secondMoment,
  smallestN,
  ValueFnSchema,
  variance,
  type EventSpec,
  type Outcome,
} from './probability';
import {
  add,
  choose,
  EngineError,
  frac,
  mul,
  pow,
  sub,
  type Fraction,
} from './rational';
import { solveTwoEventTree, TREE_QUANTITIES } from './tree';

/** The random experiment of an exercise (shared by its engine calls). */
export const ExperimentSchema = z.strictObject({
  urn: z.array(BallSchema).min(1),
  draw: DrawSchema,
  k: z.number().int().min(1),
});
export type Experiment = z.infer<typeof ExperimentSchema>;

export interface CallContext {
  experiment?: Experiment;
}

const FractionArg = z.tuple([z.number().int(), z.number().int()]);

interface CallDef<A> {
  args: z.ZodType<A>;
  run: (args: A, ctx: CallContext) => Fraction;
}

function outcomes(ctx: CallContext): Outcome[] {
  if (!ctx.experiment) {
    throw new EngineError('this call needs an exercise experiment');
  }
  const { urn, draw, k } = ctx.experiment;
  // 3^10 votes or 10! seatings are counted by formula (countExpr), never listed.
  const size = outcomeCountOf(draw, urn.length, k);
  if (size > MAX_ENUMERATION) {
    throw new EngineError(
      `${size} outcomes: too many to list (cap ${MAX_ENUMERATION}); use countExpr`,
    );
  }
  return enumerateOutcomes(urn, draw, k);
}

/** A counting expression is at most this long (the lines editor's limit). */
const COUNT_EXPR_MAX = 200;

const EventArgs = z.strictObject({
  event: EventSpecSchema,
  valueFn: ValueFnSchema.optional(),
});

/** The draws of an event's question, once the event can be read on them (`at_position` needs an order). */
function outcomesFor(
  events: readonly (EventSpec | undefined)[],
  ctx: CallContext,
): Outcome[] {
  const all = outcomes(ctx);
  const { draw, k } = ctx.experiment!;
  for (const e of events) {
    const issue = e ? eventOrderIssue(e, draw, k) : null;
    if (issue) {
      throw new EngineError(issue);
    }
  }
  return all;
}

const def = <A>(d: CallDef<A>): CallDef<unknown> => d as CallDef<unknown>;

export const ENGINE_CALLS = {
  /** Number of equally likely outcomes of the experiment. */
  outcomeCount: def({
    args: z.strictObject({}),
    run: (_, ctx) => frac(outcomes(ctx).length),
  }),
  /** Number of outcomes in an event. */
  count: def({
    args: EventArgs,
    run: (a, ctx) =>
      frac(
        matchingOutcomes(
          a.event,
          outcomesFor([a.event], ctx),
          a.valueFn ? { valueFn: a.valueFn } : {},
        ).length,
      ),
  }),
  /**
   * p(event), reduced. With `given`: the probability among the outcomes
   * where `given` holds (« la probabilité de R si la première boule est R »,
   * a second-level branch of a tree, no conditional notation).
   */
  probability: def({
    args: z.strictObject({
      event: EventSpecSchema,
      valueFn: ValueFnSchema.optional(),
      given: EventSpecSchema.optional(),
    }),
    run: (a, ctx) => {
      const opts = a.valueFn ? { valueFn: a.valueFn } : {};
      const all = outcomesFor([a.event, a.given], ctx);
      const space = a.given ? matchingOutcomes(a.given, all, opts) : all;
      if (space.length === 0) {
        throw new EngineError('the given event never happens');
      }
      return probability(a.event, space, opts).reduced;
    },
  }),
  /** C(n, k). */
  choose: def({
    args: z.strictObject({
      n: z.number().int().min(0),
      k: z.number().int().min(0),
    }),
    run: a => frac(choose(a.n, a.k)),
  }),
  /** The whole n with C(n, k) = value (« C(n, 2) = 45 »: 10); none: refused. */
  chooseSolve: def({
    args: z.strictObject({
      k: z.number().int().min(1).max(10),
      value: z.number().int().min(1),
    }),
    run: a => frac(chooseInverse(a.k, a.value)),
  }),
  /** 1 − p, for complement exercises that are not about the urn. */
  oneMinus: def({
    args: z.strictObject({ p: FractionArg }),
    run: a => sub([1, 1], frac(a.p[0], a.p[1])),
  }),
  /**
   * A quantity of a two-event probability tree (src/engine/tree.ts), from the
   * first branch, the branch to F after A, and the total p(F) or the branch
   * to F after not A. Needs no experiment.
   */
  tree: def({
    args: z.strictObject({
      quantity: z.enum(TREE_QUANTITIES),
      pA: FractionArg,
      pFgA: FractionArg,
      pF: FractionArg.optional(),
      pFgNotA: FractionArg.optional(),
    }),
    run: a => {
      const pA = frac(a.pA[0], a.pA[1]);
      const pFgA = frac(a.pFgA[0], a.pFgA[1]);
      if ((a.pF === undefined) === (a.pFgNotA === undefined)) {
        throw new EngineError('tree needs exactly one of pF and pFgNotA');
      }
      const t = a.pF
        ? solveTwoEventTree({ pA, pFgA, pF: frac(a.pF[0], a.pF[1]) })
        : solveTwoEventTree({
            pA,
            pFgA,
            pFgNotA: frac(a.pFgNotA![0], a.pFgNotA![1]),
          });
      return t[a.quantity];
    },
  }),
  /** Σ p(X = x) over the law of X (the "sum = 1" habit check). */
  lawSum: def({
    args: z.strictObject({ valueFn: ValueFnSchema }),
    run: (a, ctx) =>
      law(a.valueFn, outcomes(ctx)).reduce<Fraction>(
        (s, r) => add(s, r.p),
        [0, 1],
      ),
  }),
  /** E(X) over the law of X. */
  expectation: def({
    args: z.strictObject({ valueFn: ValueFnSchema }),
    run: (a, ctx) => expectation(law(a.valueFn, outcomes(ctx))).fraction,
  }),
  /** E(X²) over the law of X. */
  secondMoment: def({
    args: z.strictObject({ valueFn: ValueFnSchema }),
    run: (a, ctx) => secondMoment(law(a.valueFn, outcomes(ctx))).fraction,
  }),
  /** V(X) = E(X²) − E(X)² over the law of X. */
  variance: def({
    args: z.strictObject({ valueFn: ValueFnSchema }),
    run: (a, ctx) => variance(law(a.valueFn, outcomes(ctx))).fraction,
  }),
  /** The smallest whole n ≥ nMin with n·p ≥ target (the binomial mean reaching a target). */
  smallestN: def({
    args: z.strictObject({
      p: FractionArg,
      target: FractionArg,
      nMin: z.number().int().min(1).optional(),
    }),
    run: a =>
      frac(
        smallestN({
          p: frac(a.p[0], a.p[1]),
          target: { type: 'E_at_least', value: frac(a.target[0], a.target[1]) },
          ...(a.nMin !== undefined && { nMin: a.nMin }),
        }),
      ),
  }),
  /**
   * The smallest whole n ≥ nMin with 1 − (1 − p)ⁿ ≥ target: « au moins une
   * fois » in n trials reaching a probability (D126; 2025 C Ex1 4b: p = 1/5,
   * target 99/100 gives 21). Exact on whole numbers (src/engine/atLeastOnce.ts),
   * never through ln. Needs no experiment.
   */
  smallestNAtLeastOnce: def({
    args: z.strictObject({
      p: FractionArg,
      target: FractionArg,
      nMin: z.number().int().min(0).optional(),
    }),
    run: a =>
      frac(
        smallestNAtLeastOnce(
          frac(a.p[0], a.p[1]),
          frac(a.target[0], a.target[1]),
          a.nMin ?? 1,
        ),
      ),
  }),
  /**
   * The exact value of a counting expression: C(a,b), A(a,b), n!, ^, + − ×
   * and brackets ("C(10,4) - C(8,2)", "5*6!*4!", "3^10"), read by the
   * Worksheet's own parser (`parseCountingAnswer`), so a formula value needs
   * no factor typed by hand. A count is a whole number ≥ 0: anything else,
   * an unreadable expression or an argument past the exact limits is refused.
   */
  countExpr: def({
    args: z.strictObject({ expr: z.string().min(1).max(COUNT_EXPR_MAX) }),
    run: a => {
      const r = parseCountingAnswer(a.expr);
      if (!r.ok) {
        throw new EngineError(`cannot count "${a.expr}" (${r.reason})`);
      }
      const [num, den] = r.value;
      if (den !== 1 || num < 0) {
        throw new EngineError(
          `"${a.expr}" is ${num}/${den}, not a whole count`,
        );
      }
      return r.value;
    },
  }),
  /**
   * The cardinal of a set of whole numbers of E = {1, …, n} built from
   * « multiple of d », and / or / not (src/engine/intSets.ts): card(M₄) is
   * `{ n: 60, set: { id: 'multiple_of', args: { d: 4 } } }`. Counted by
   * listing E, never by a formula. Needs no experiment.
   */
  intSetCount: def({
    args: z.strictObject({
      n: z.number().int().min(1).max(MAX_INT_SET_N),
      set: IntSetSpecSchema,
    }),
    run: a => frac(intSetCount(a.n, a.set)),
  }),
  /**
   * The coefficient of x^k in the expansion of (a·x + b)^n: C(n, k) a^k
   * b^(n−k), exact and signed (the coefficient of x³ in (2x − 1)⁶ is
   * −160). Past the safe integers it is refused, never rounded.
   */
  binomialCoef: def({
    args: z.strictObject({
      n: z.number().int().min(0).max(60),
      a: z.number().int(),
      b: z.number().int(),
      k: z.number().int().min(0),
    }),
    run: a => {
      if (a.k > a.n) {
        throw new EngineError(`no x^${a.k} in a power ${a.n}`);
      }
      return mul(
        mul(frac(choose(a.n, a.k)), pow(frac(a.a), a.k)),
        pow(frac(a.b), a.n - a.k),
      );
    },
  }),
  /** Product of integers (numeric twins: 0 × 2). */
  product: def({
    args: z.strictObject({ factors: z.array(z.number().int()).min(1) }),
    run: a => a.factors.reduce<Fraction>((p, f) => mul(p, frac(f)), [1, 1]),
  }),
  /**
   * f(x) of a registry function, or of an exercise's own `expr:` function
   * (read by the safe parser; it stays out of the AI catalogue the registry
   * prints), only when it is a small exact fraction (f(0) = 1/2).
   */
  fnAt: def({
    args: z.strictObject({
      fn: z.union([
        z.enum(FN_IDS),
        z
          .templateLiteral(['expr:', z.string()])
          .refine(v => isFnId(v), {
            message: 'expr: needs an expression in x',
          }),
      ]),
      // A number, or a constant with π (`"pi/6"`: a trigonometry exercise).
      x: z.union([
        z.number(),
        z.string().refine(v => constantPoint(v) !== null, {
          message: 'x must be a number or a constant like "pi/6"',
        }),
      ]),
    }),
    run: a => {
      const x = typeof a.x === 'number' ? a.x : constantPoint(a.x)!.value;
      return exactOrThrow(evalFn(a.fn, x), 1e-12, `${a.fn}(${a.x})`);
    },
  }),
  /** Limit at ±infinity by probing, only when it converges to a small fraction. */
  limitAt: def({
    args: z.strictObject({
      fn: z.enum(FN_IDS),
      direction: z.enum(['+inf', '-inf']),
    }),
    run: a => {
      const p = limitProbe(a.fn, a.direction);
      if (!p.converges) {
        throw new EngineError(`${a.fn} does not converge at ${a.direction}`);
      }
      return exactOrThrow(p.estimate, 1e-8, `lim ${a.fn}`);
    },
  }),
} satisfies Record<string, CallDef<unknown>>;

function exactOrThrow(x: number, tol: number, what: string): Fraction {
  const q = toRational(x, { tol });
  if (!q) {
    throw new EngineError(`${what} is not a small exact fraction`);
  }
  return q;
}
export type EngineCallName = keyof typeof ENGINE_CALLS;

export function isEngineCallName(name: string): name is EngineCallName {
  return Object.prototype.hasOwnProperty.call(ENGINE_CALLS, name);
}

interface SetCallDef<A> {
  args: z.ZodType<A>;
  run: (args: A, ctx: CallContext) => number[];
}
const setDef = <A>(d: SetCallDef<A>): SetCallDef<unknown> =>
  d as SetCallDef<unknown>;

/** Calls whose result is a set of integers (answers of type `set`), sorted ascending. */
export const SET_CALLS = {
  /** Values taken by a random variable (with p > 0). */
  lawValues: setDef({
    args: z.strictObject({ valueFn: ValueFnSchema }),
    run: (a, ctx) => law(a.valueFn, outcomes(ctx)).map(r => r.value),
  }),
} satisfies Record<string, SetCallDef<unknown>>;

export type CallResult<T = Fraction> =
  | { ok: true; value: T }
  | { ok: false; error: string };

/** Runs a named call; never throws (content errors are reported, not crashed on). */
export function runEngineCall(
  call: { fn: string; args: unknown },
  ctx: CallContext,
): CallResult {
  if (!isEngineCallName(call.fn)) {
    return { ok: false, error: `unknown engine call ${call.fn}` };
  }
  return runDef(call.fn, ENGINE_CALLS[call.fn], call.args, ctx);
}

/** Same as runEngineCall, for set-valued calls. */
export function runSetCall(
  call: { fn: string; args: unknown },
  ctx: CallContext,
): CallResult<number[]> {
  if (!Object.prototype.hasOwnProperty.call(SET_CALLS, call.fn)) {
    return { ok: false, error: `unknown set call ${call.fn}` };
  }
  const d = SET_CALLS[call.fn as keyof typeof SET_CALLS];
  return runDef(call.fn, d, call.args, ctx);
}

function runDef<T>(
  fn: string,
  d: { args: z.ZodType<unknown>; run: (a: unknown, c: CallContext) => T },
  rawArgs: unknown,
  ctx: CallContext,
): CallResult<T> {
  const args = d.args.safeParse(rawArgs);
  if (!args.success) {
    return {
      ok: false,
      error: `${fn}: bad args (${args.error.issues
        .map(i => `${i.path.join('.')}: ${i.message}`)
        .join('; ')})`,
    };
  }
  try {
    return { ok: true, value: d.run(args.data, ctx) };
  } catch (e) {
    if (e instanceof EngineError) {
      return { ok: false, error: `${fn}: ${e.message}` };
    }
    throw e;
  }
}
