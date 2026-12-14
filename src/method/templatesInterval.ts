/**
 * «Représenter sur une droite graduée» (pack B2-line, `comp.IntervalBuilder`,
 * mockup A): the template `interval_draw`.
 *
 * Args: `line` ({ from, to, step, labelEvery? }: G0's graduated line, exact
 * steps such as «1/4»), `set` (the interval or union to draw, in the books'
 * syntax: `[1;7/4]`), `maxPieces` (default: the set's own count), and, with
 * `start`, the inequation whose solutions it is («−1 ≤ 2x − 3 ≤ 1/2»): the
 * engine checks the set has exactly its solutions (`sameTruthSet`). With
 * `solve: { goals }` the ⇔ chain that finds the set comes first, on card
 * `solve` (fn_equiv with sets); the drawing is on card `draw`.
 *
 * Every finite end must be a graduation of the line: the content picks the
 * line, the engine refuses one that cannot hold the set.
 */
import { IntervalBuilderPropsSchema } from '../components/algebra/intervalSchema';
import { decodeDrawing, isInf, tickOf, type DrawPiece } from '../engine/intervalDrawing';
import { EngineError } from '../engine/rational';
import { sameTruthSet } from '../engine/relation';
import { graduatedOf } from '../components/algebra/intervalGraduated';
import type { Graph, GraphNode } from './graph';
import { relationContent } from './relationLine';
import { registerTemplate, templateOf, type Args, type GraphCtx, type Template } from './templates';
import { graphOf, str, strs } from './templatesFunction';
import { interval } from './argInterval';

const NO_VALUE: [number, number] = [0, 1];

export const INTERVAL_CARDS = ['solve', 'draw', 'conclude'] as const;

function buildIntervalDraw(args: Args, ctx: GraphCtx): Graph {
  const set = str(args, 'set');
  const pieces: DrawPiece[] | null = decodeDrawing(set);
  if (!pieces || pieces.length === 0) {
    throw new EngineError(`interval_draw: ${set} is not a set the line can draw`);
  }
  const parsed = IntervalBuilderPropsSchema.safeParse({
    line: args.line,
    maxPieces: typeof args.maxPieces === 'number' ? args.maxPieces : Math.max(1, Math.min(3, pieces.length)),
  });
  if (!parsed.success) {
    throw new EngineError(`interval_draw: ${parsed.error.issues.map(i => `${i.path.join('.')} ${i.message}`).join('; ')}`);
  }
  const board = { line: parsed.data.line, maxPieces: parsed.data.maxPieces };
  if (board.maxPieces < pieces.length) {
    throw new EngineError('interval_draw: maxPieces is less than the pieces of the set');
  }
  const g = graduatedOf(board.line);
  for (const p of pieces) {
    for (const e of [p.from, p.to]) {
      if (!isInf(e) && tickOf(g, e.at) === null) {
        throw new EngineError(`interval_draw: the end ${e.at.join('/')} is not a graduation of the line`);
      }
    }
  }
  // The set is the inequation's solutions (the engine's truth sets).
  const start = typeof args.start === 'string' ? args.start : null;
  if (start !== null) {
    const read = (t: string) => {
      try {
        return relationContent.truthOfContent(t, { set: true });
      } catch {
        throw new EngineError(`interval_draw: ${t} does not read`);
      }
    };
    const v = sameTruthSet(read(start), read(`S=${set}`), interval({}), {});
    if (v.kind !== 'same') {
      throw new EngineError(`interval_draw: ${set} is not the set of ${start} (${v.kind})`);
    }
  }
  const nodes: GraphNode[] = [];
  const solve = args.solve as Record<string, unknown> | undefined;
  if (solve !== undefined) {
    if (start === null) {
      throw new EngineError('interval_draw: solve needs start');
    }
    const t = templateOf('fn_equiv');
    if (!t) {
      throw new EngineError('fn_equiv is not registered');
    }
    const goals = [...new Set([`S=${set}`, `x∈${set}`, ...strs(solve as Args, 'goals')])];
    nodes.push(
      ...t.build({ start, goals, on: 'R', set: true }, ctx).nodes.map(n => ({ ...n, id: 'equiv', planCard: 'solve' })),
    );
  }
  nodes.push({
    id: 'interval',
    planCard: 'draw',
    role: 'result',
    unit: 'ratio',
    value: NO_VALUE,
    forms: [],
    bareOk: false,
    inputs: [],
    shape: { kind: 'product', of: [] },
    main: true,
    label: typeof args.label === 'string' ? args.label : '',
    nameKey: 'intervalNode.interval',
    interval: { board, target: set },
  });
  return {
    ...graphOf('interval_draw', solve !== undefined ? INTERVAL_CARDS : INTERVAL_CARDS.filter(c => c !== 'solve'), nodes),
    printed: [],
  };
}

/** Built once per arguments: the graph is read on every act, and never changed. */
const CACHE = new Map<string, Graph>();

const template: Template = {
  id: 'interval_draw',
  cardKeys: INTERVAL_CARDS,
  build(args, ctx) {
    const key = JSON.stringify(args);
    let g = CACHE.get(key);
    if (!g) {
      g = buildIntervalDraw(args, ctx);
      CACHE.set(key, g);
    }
    return g;
  },
};

registerTemplate(template);
