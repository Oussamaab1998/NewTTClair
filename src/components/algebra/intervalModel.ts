/**
 * What his taps do on the IntervalBuilder (mockup A «Poser les bornes»), as
 * pure functions the component and its tests share. Nothing here judges: the
 * drawing becomes a set (src/engine/intervalDrawing.ts) on «Vérifier».
 *
 * - a tap on a graduation where an end of a piece is: fermé → ouvert, and a
 *   third tap removes it;
 * - a tap elsewhere: a new end (fermé) on the current piece, or, when it has
 *   two, the chosen end moves there;
 * - «← −∞» and «+∞ →»: that side of the current piece runs off the line;
 * - «+ morceau»: a new piece, once the current one has its two ends;
 * - ◀ ▶: the chosen end moves by one graduation.
 */
import { tickAt, type DrawEnd, type DrawPiece, type Graduated } from '../../engine/intervalDrawing';
import { compare } from '../../engine/rational';

export type Mark = { kind: 'num'; k: number; closed: boolean } | { kind: 'inf'; side: -1 | 1 };

export interface Piece {
  marks: Mark[];
}

export interface Model {
  pieces: Piece[];
  /** The piece the next tap goes to. */
  cur: number;
  /** The chosen end of the current piece (index in its marks), for ◀ ▶ and a move. */
  sel: number | null;
}

export interface Change {
  model: Model;
  /** The event to log (docs/DATA.md, IntervalBuilder). */
  event: { name: string; payload: Record<string, string | number | boolean> } | null;
}

export const emptyModel = (): Model => ({ pieces: [{ marks: [] }], cur: 0, sel: null });

const posOf = (m: Mark): number => (m.kind === 'inf' ? m.side * Infinity : m.k);

/** The marks of a piece from the left. */
const sorted = (p: Piece): Mark[] => [...p.marks].sort((a, b) => posOf(a) - posOf(b));

const replacePiece = (model: Model, i: number, piece: Piece, sel: number | null): Model => ({
  pieces: model.pieces.map((p, j) => (j === i ? piece : p)),
  cur: i,
  sel,
});

/** A tap on graduation k. */
export function tapTick(model: Model, k: number): Change {
  // An end already on this graduation, in any piece: it turns, then goes.
  for (let i = 0; i < model.pieces.length; i++) {
    const p = model.pieces[i]!;
    const j = p.marks.findIndex(m => m.kind === 'num' && m.k === k);
    if (j >= 0) {
      const m = p.marks[j] as Extract<Mark, { kind: 'num' }>;
      if (m.closed) {
        const marks = p.marks.map((x, t) => (t === j ? { ...m, closed: false } : x));
        return { model: replacePiece(model, i, { marks }, j), event: { name: 'toggle_end', payload: { piece: i, k, closed: false } } };
      }
      const marks = p.marks.filter((_, t) => t !== j);
      return { model: replacePiece(model, i, { marks }, null), event: { name: 'remove_end', payload: { piece: i, k } } };
    }
  }
  const i = model.cur;
  const p = model.pieces[i]!;
  if (p.marks.length < 2) {
    const marks: Mark[] = [...p.marks, { kind: 'num', k, closed: true }];
    return { model: replacePiece(model, i, { marks }, marks.length - 1), event: { name: 'put_end', payload: { piece: i, k } } };
  }
  // Two ends: the chosen one (else the nearer) moves here.
  const j = model.sel ?? nearest(p, k);
  const old = p.marks[j]!;
  const marks: Mark[] = p.marks.map((x, t) => (t === j ? { kind: 'num' as const, k, closed: old.kind === 'num' ? old.closed : true } : x));
  return { model: replacePiece(model, i, { marks }, j), event: { name: 'move_end', payload: { piece: i, k } } };
}

function nearest(p: Piece, k: number): number {
  let best = 0;
  p.marks.forEach((m, t) => {
    if (Math.abs(posOf(m) - k) < Math.abs(posOf(p.marks[best]!) - k)) {
      best = t;
    }
  });
  return best;
}

/** «← −∞» (side −1) or «+∞ →» (side 1) on the current piece. */
export function setInfinity(model: Model, side: -1 | 1): Change {
  const i = model.cur;
  const p = model.pieces[i]!;
  const mark: Mark = { kind: 'inf', side };
  let marks: Mark[];
  if (p.marks.some(m => m.kind === 'inf' && m.side === side)) {
    // A second tap takes it back.
    marks = p.marks.filter(m => !(m.kind === 'inf' && m.side === side));
    return { model: replacePiece(model, i, { marks }, null), event: { name: 'remove_infinity', payload: { piece: i, side } } };
  }
  if (p.marks.length < 2) {
    marks = [...p.marks, mark];
  } else {
    // The end on that side gives way to ∞.
    const s = sorted(p);
    const gone = side === -1 ? s[0]! : s[1]!;
    marks = p.marks.map(m => (m === gone ? mark : m));
  }
  return { model: replacePiece(model, i, { marks }, null), event: { name: 'set_infinity', payload: { piece: i, side } } };
}

/** «+ morceau»: a new piece, once the current one is whole. */
export function addPiece(model: Model, max: number): Change {
  const p = model.pieces[model.cur]!;
  if (model.pieces.length >= max || p.marks.length < 1 || (p.marks.length === 1 && !isPoint(p))) {
    return { model, event: null };
  }
  const n = model.pieces.length;
  return {
    model: { pieces: [...model.pieces, { marks: [] }], cur: n, sel: null },
    event: { name: 'add_piece', payload: { piece: n } },
  };
}

/** ◀ (−1) or ▶ (1): the chosen end by one graduation, within the line. */
export function nudge(model: Model, dir: -1 | 1, count: number): Change {
  const i = model.cur;
  const p = model.pieces[i]!;
  const j = model.sel;
  const m = j === null ? undefined : p.marks[j];
  if (j === null || !m || m.kind !== 'num') {
    return { model, event: null };
  }
  const k = m.k + dir;
  if (k < 0 || k > count || p.marks.some(x => x.kind === 'num' && x.k === k)) {
    return { model, event: null };
  }
  const marks = p.marks.map((x, t) => (t === j ? { ...m, k } : x));
  return { model: replacePiece(model, i, { marks }, j), event: { name: 'move_end', payload: { piece: i, k } } };
}

/** Choosing a piece (a tap on its shaded part or its chip). */
export const choosePiece = (model: Model, i: number): Change =>
  i === model.cur || i < 0 || i >= model.pieces.length
    ? { model, event: null }
    : { model: { ...model, cur: i, sel: null }, event: { name: 'select_piece', payload: { piece: i } } };

/** A lone closed end is a point ({2}). */
const isPoint = (p: Piece): boolean => p.marks.length === 1 && p.marks[0]!.kind === 'num' && p.marks[0]!.closed;

/** Every piece has its two ends (or is a lone closed point): «Vérifier» may judge. */
export const isComplete = (model: Model): boolean =>
  model.pieces.length > 0 &&
  model.pieces.every(
    p =>
      isPoint(p) ||
      (p.marks.length === 2 && !(p.marks[0]!.kind === 'inf' && p.marks[1]!.kind === 'inf' && p.marks[0]!.side === p.marks[1]!.side)),
  );

/** The drawing as pieces of the engine (exact ends); null while one is not whole. */
export function drawingOf(model: Model, g: Graduated): DrawPiece[] | null {
  if (!isComplete(model)) {
    return null;
  }
  return model.pieces.map(p => {
    if (isPoint(p)) {
      const m = p.marks[0] as Extract<Mark, { kind: 'num' }>;
      const at = tickAt(g, m.k);
      return { from: { at, closed: true }, to: { at, closed: true } };
    }
    const [a, b] = sorted(p) as [Mark, Mark];
    const end = (m: Mark): DrawEnd => (m.kind === 'inf' ? { inf: true } : { at: tickAt(g, m.k), closed: m.closed });
    return { from: end(a), to: end(b) };
  });
}

/** A drawing (his line, or a snapshot) back into marks on this line; null when an end is off it. */
export function modelOf(pieces: readonly DrawPiece[], g: Graduated): Model | null {
  const kOf = (e: DrawEnd): number | null => {
    if ('inf' in e) {
      return null;
    }
    for (let k = 0; k <= g.count; k++) {
      if (compare(tickAt(g, k), e.at) === 0) {
        return k;
      }
    }
    return -1;
  };
  const out: Piece[] = [];
  for (const p of pieces) {
    const a = kOf(p.from);
    const b = kOf(p.to);
    if (a === -1 || b === -1) {
      return null;
    }
    const left: Mark = a === null ? { kind: 'inf', side: -1 } : { kind: 'num', k: a, closed: !('inf' in p.from) && p.from.closed };
    if (a !== null && a === b) {
      out.push({ marks: [left] });
      continue;
    }
    const right: Mark = b === null ? { kind: 'inf', side: 1 } : { kind: 'num', k: b, closed: !('inf' in p.to) && p.to.closed };
    out.push({ marks: [left, right] });
  }
  return out.length === 0 ? null : { pieces: out, cur: out.length - 1, sel: null };
}
