/**
 * engine.scalarProduct (pack V, slice V4: docs/content/PACK_V_PLAN.md (b) and
 * (c)): the scalar-product lines of a plane figure and its sets of points.
 *
 * A line mixes numbers and vectors as the paper writes them:
 * «→AB·→AC = 4 × 3 × cos(π/3) = 6», «BC² = AB² + AC² − 2→AB·→AC = 13»,
 * «‖u + v‖² = ‖u‖² + 2u·v + ‖v‖²», «→AB·→AM = →AB·(→AC + →CM) = 6 + →AB·→CM»,
 * «cos θ = u·v / (‖u‖ × ‖v‖) = −1/2», «θ = arccos(−1/2) = 2π/3».
 *
 * Each side is read into a typed tree (a number or a vector): a product of
 * two vectors is their scalar product, →u² is u·u, ‖…‖ is a norm, AB (two
 * capitals) a length, cos(→u, →v) the cosine of their angle, θ an angle the
 * step names (in radians). A side has a value in each position of the figure
 * (src/engine/geo2d.ts); a free point M makes an identity «pour tout M».
 *
 * Sets of points (`set_cards`): a condition on M («→AB·→AM = 6») and a set
 * (a line, a height, a médiatrice, a circle) agree when the set's points meet
 * the condition and points just off it do not (tested by sampling).
 *
 * Nothing here is eval: a recursive-descent reader over a fixed token set.
 */
import type { Figure } from './geoClaims';
import { angleMarks, splitPoints } from './geoClaims';
import type { P2, Position } from './geo2d';
import { EngineError } from './rational';
import type { NamedVectors, VecName } from './vectors';

// ---------------------------------------------------------------------------
// The tree.

export type PsFn = 'sqrt' | 'cos' | 'sin' | 'arccos';

export type PsNode =
  | { t: 'num'; v: number; text: string }
  | { t: 'pi' }
  | { t: 'len'; a: string; b: string }
  | { t: 'angle'; name: string }
  | { t: 'vec'; v: VecName }
  | { t: 'fn'; fn: PsFn; a: PsNode }
  | { t: 'norm'; a: PsNode }
  | { t: 'cosv'; a: PsNode; b: PsNode }
  | { t: 'neg'; a: PsNode }
  | { t: 'add' | 'sub' | 'mul' | 'div' | 'pow'; a: PsNode; b: PsNode };

/** What the reader knows: the figure's points, its named vectors, the step's named angles. */
export interface PsScope {
  names: readonly string[];
  named?: NamedVectors;
  /** Angles the step names («θ l'angle de u et v»): each the geometric angle of two vectors, in radians. */
  angles?: Readonly<Record<string, readonly [string, string]>>;
}

// ---------------------------------------------------------------------------
// Writing a line the same way whatever the pad, a keyboard or a book gave.

/** ‖x‖ (or ||x||) as norm(x), pair by pair. */
function norms(s: string): string {
  let out = '';
  let open = false;
  for (let i = 0; i < s.length; i++) {
    const two = s.slice(i, i + 2);
    if (s[i] === '‖' || two === '||' || two === '\\|') {
      out += open ? ')' : 'norm(';
      open = !open;
      i += s[i] === '‖' ? 0 : 1;
      continue;
    }
    out += s[i];
  }
  return out;
}

export function psPlain(raw: string): string {
  // Pack F2 (F2.4): the figure's angles (BAC^, ∠BAC, \widehat{BAC}) as ang(BAC), its areas as aire(ABC).
  const s = angleMarks(raw.normalize('NFC'))
    .replace(/\\mathcal\s*\{\s*A\s*\}\s*(?:_\s*\{?\s*([A-Z]{3,})\s*\}?|\(\s*([A-Z]{3,})\s*\))/g, (_m, a?: string, b?: string) => `aire(${a ?? b ?? ''})`)
    .replace(/\u{1D49C}\s*(?:\(\s*([A-Z]{3,})\s*\)|([A-Z]{3,}))/gu, (_m, a?: string, b?: string) => `aire(${a ?? b ?? ''})`)
    .replace(/[−–]/g, '-')
    .replace(/[×·⋅∙]/g, '*')
    .replace(/÷/g, '/')
    .replace(/[’′]/g, "'")
    .replace(/²/g, '^2')
    .replace(/³/g, '^3')
    .replace(/\\left|\\right/g, '')
    .replace(/\\(?:overrightarrow|vec)\s*\{([^{}]*)\}/g, 'vec($1)')
    .replace(/\\frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, '(($1)/($2))')
    .replace(/\\sqrt\s*\{([^{}]*)\}/g, 'sqrt($1)')
    .replace(/\\times|\\cdot/g, '*')
    .replace(/\\arccos/g, 'arccos')
    .replace(/\babs\(/g, 'norm(')
    .replace(/\\(cos|sin|pi)/g, '$1')
    .replace(/\\theta/g, 'θ')
    .replace(/cos\s*\^\s*\{?\s*\(?\s*-\s*1\s*\)?\s*\}?|cos⁻¹/g, 'arccos')
    .replace(/π/g, 'pi')
    .replace(/→\s*([A-Za-z0-9']+)/g, 'vec($1)')
    .replace(/[{}]/g, m => (m === '{' ? '(' : ')'));
  return norms(s)
    .replace(/\s+/g, '')
    .replace(/([0-9)A-Za-z])√/g, '$1*√')
    .replace(/√\(/g, 'sqrt(')
    .replace(/√([0-9]+(?:[.,][0-9]+)?|[A-Z][A-Z0-9']*)/g, 'sqrt($1)');
}

// ---------------------------------------------------------------------------
// The reader.

type Tok =
  | { k: 'num'; v: number; text: string }
  | { k: 'vec'; name: string }
  | { k: 'named'; name: string }
  | { k: 'len'; run: string }
  | { k: 'angle'; name: string }
  | { k: 'pi' }
  | { k: 'fn'; fn: PsFn | 'norm' }
  | { k: 'op'; v: '+' | '-' | '*' | '/' | '^' | '(' | ')' | ',' };

const FNS: readonly (PsFn | 'norm')[] = ['arccos', 'sqrt', 'norm', 'cos', 'sin'];

function tokens(s: string, scope: PsScope): Tok[] | null {
  const out: Tok[] = [];
  let i = 0;
  while (i < s.length) {
    const rest = s.slice(i);
    if (rest.startsWith('vec(')) {
      const end = s.indexOf(')', i + 4);
      if (end < 0) {
        return null;
      }
      out.push({ k: 'vec', name: s.slice(i + 4, end) });
      i = end + 1;
      continue;
    }
    const fn = FNS.find(f => rest.startsWith(`${f}(`));
    if (fn) {
      out.push({ k: 'fn', fn });
      i += fn.length;
      continue;
    }
    if (rest.startsWith('pi')) {
      out.push({ k: 'pi' });
      i += 2;
      continue;
    }
    const num = /^[0-9]+(?:[.,][0-9]+)?/.exec(rest);
    if (num) {
      const text = num[0];
      out.push({ k: 'num', v: Number(text.replace(',', '.')), text });
      i += text.length;
      continue;
    }
    // Pack F2 (F2.4): a figure angle (in radians, as the vectors' angles) or a triangle's area.
    const fig = /^(ang|aire)\(([A-Z][A-Z0-9']*)\)/.exec(rest);
    if (fig) {
      const ps = splitPoints(fig[2]!, scope);
      if (!ps || ps.length !== 3) {
        return null;
      }
      out.push({ k: 'angle', name: `${fig[1]}:${ps.join(',')}` });
      i += fig[0].length;
      continue;
    }
    const run = /^[A-Z][A-Z0-9']*/.exec(rest);
    if (run) {
      out.push({ k: 'len', run: run[0] });
      i += run[0].length;
      continue;
    }
    const c = s[i]!;
    if (scope.angles && Object.prototype.hasOwnProperty.call(scope.angles, c)) {
      out.push({ k: 'angle', name: c });
      i++;
      continue;
    }
    if (scope.named && Object.prototype.hasOwnProperty.call(scope.named, c)) {
      out.push({ k: 'named', name: c });
      i++;
      continue;
    }
    if ('+-*/^(),'.includes(c)) {
      out.push({ k: 'op', v: c as '+' });
      i++;
      continue;
    }
    return null;
  }
  return out;
}

type Kind = 'S' | 'V';

class Reader {
  private i = 0;
  constructor(
    private readonly toks: Tok[],
    private readonly scope: PsScope,
  ) {}
  done = (): boolean => this.i >= this.toks.length;
  private peek = (): Tok | undefined => this.toks[this.i];
  private isOp = (v: string): boolean => {
    const t = this.peek();
    return t !== undefined && t.k === 'op' && t.v === v;
  };
  private expect(v: string): void {
    if (!this.isOp(v)) {
      throw new EngineError(`scalarProduct: ${v} expected`);
    }
    this.i++;
  }
  sum(): PsNode {
    let a = this.signed();
    for (;;) {
      if (this.isOp('+')) {
        this.i++;
        a = { t: 'add', a, b: this.signed() };
      } else if (this.isOp('-')) {
        this.i++;
        a = { t: 'sub', a, b: this.signed() };
      } else {
        return a;
      }
    }
  }
  private signed(): PsNode {
    if (this.isOp('-')) {
      this.i++;
      return { t: 'neg', a: this.signed() };
    }
    if (this.isOp('+')) {
      this.i++;
    }
    return this.product();
  }
  private product(): PsNode {
    let a = this.power();
    for (;;) {
      const t = this.peek();
      if (t === undefined) {
        return a;
      }
      if (t.k === 'op' && t.v === '*') {
        this.i++;
        a = { t: 'mul', a, b: this.power() };
      } else if (t.k === 'op' && t.v === '/') {
        this.i++;
        a = { t: 'div', a, b: this.power() };
      } else if (t.k !== 'op' || t.v === '(') {
        // 2→AB, 4 cos(π/3), 2(→AB + →AC), 2u·v: a product with no sign.
        a = { t: 'mul', a, b: this.power() };
      } else {
        return a;
      }
    }
  }
  private power(): PsNode {
    const a = this.atom();
    if (this.isOp('^')) {
      this.i++;
      const neg = this.isOp('-');
      if (neg) {
        this.i++;
      }
      const e = this.atom();
      return { t: 'pow', a, b: neg ? { t: 'neg', a: e } : e };
    }
    return a;
  }
  private vecName(name: string): VecName {
    if (name === '0') {
      return { kind: 'zero' };
    }
    if (this.scope.named && Object.prototype.hasOwnProperty.call(this.scope.named, name)) {
      return { kind: 'named', name };
    }
    const pts = splitPoints(name, this.scope);
    if (!pts || pts.length !== 2) {
      throw new EngineError(`scalarProduct: ${name} is not a vector of the figure`);
    }
    return { kind: 'pair', from: pts[0]!, to: pts[1]! };
  }
  private atom(): PsNode {
    const t = this.peek();
    if (t === undefined) {
      throw new EngineError('scalarProduct: the line ends too early');
    }
    this.i++;
    switch (t.k) {
      case 'num':
        return { t: 'num', v: t.v, text: t.text };
      case 'pi':
        return { t: 'pi' };
      case 'vec':
        return { t: 'vec', v: this.vecName(t.name) };
      case 'named':
        return { t: 'vec', v: { kind: 'named', name: t.name } };
      case 'angle':
        return { t: 'angle', name: t.name };
      case 'len': {
        const pts = splitPoints(t.run, this.scope);
        if (!pts || pts.length !== 2) {
          throw new EngineError(`scalarProduct: ${t.run} is not a length`);
        }
        return { t: 'len', a: pts[0]!, b: pts[1]! };
      }
      case 'fn': {
        this.expect('(');
        const a = this.sum();
        if (t.fn === 'cos' && this.isOp(',')) {
          this.i++;
          const b = this.sum();
          this.expect(')');
          return { t: 'cosv', a, b };
        }
        this.expect(')');
        return t.fn === 'norm' ? { t: 'norm', a } : { t: 'fn', fn: t.fn, a };
      }
      case 'op':
        if (t.v === '(') {
          const a = this.sum();
          this.expect(')');
          return a;
        }
        throw new EngineError(`scalarProduct: ${t.v} out of place`);
    }
  }
}

/** A number or a vector (null: the side mixes them, as →AB + 2). */
export function kindOf(n: PsNode): Kind | null {
  switch (n.t) {
    case 'num':
    case 'pi':
    case 'len':
    case 'angle':
      return 'S';
    case 'vec':
      return 'V';
    case 'fn':
      return kindOf(n.a) === 'S' ? 'S' : null;
    case 'norm':
      // ‖→u‖ is a length; |x| of a number is a number (the |x| key).
      return kindOf(n.a) === null ? null : 'S';
    case 'cosv':
      return kindOf(n.a) === 'V' && kindOf(n.b) === 'V' ? 'S' : null;
    case 'neg':
      return kindOf(n.a);
    case 'add':
    case 'sub': {
      const a = kindOf(n.a);
      return a !== null && a === kindOf(n.b) ? a : null;
    }
    case 'mul': {
      const a = kindOf(n.a);
      const b = kindOf(n.b);
      if (a === null || b === null) {
        return null;
      }
      // A number times a vector is a vector; two vectors give their scalar product.
      return a === 'S' && b === 'S' ? 'S' : a === 'V' && b === 'V' ? 'S' : 'V';
    }
    case 'div':
      return kindOf(n.b) === 'S' ? kindOf(n.a) : null;
    case 'pow': {
      const a = kindOf(n.a);
      if (kindOf(n.b) !== 'S') {
        return null;
      }
      // →u² is u·u (only the square of a vector).
      return a === 'S' ? 'S' : a === 'V' && n.b.t === 'num' && n.b.v === 2 ? 'S' : null;
    }
  }
}

/** One side read («→AB·(→AC + →CM)»), or null when it does not read or mixes a number and a vector. */
export function readPsSide(text: string, scope: PsScope): PsNode | null {
  const s = psPlain(text);
  if (s === '') {
    return null;
  }
  if (s === '0' || s === 'vec(0)') {
    return s === '0' ? { t: 'num', v: 0, text: '0' } : { t: 'vec', v: { kind: 'zero' } };
  }
  const toks = tokens(s, scope);
  if (!toks || toks.length === 0) {
    return null;
  }
  try {
    const r = new Reader(toks, scope);
    const n = r.sum();
    return r.done() && kindOf(n) !== null ? n : null;
  } catch {
    return null;
  }
}

/** The sides of a line «a = b = c», read (null when one does not read). */
export function readPsLine(raw: string, scope: PsScope): PsNode[] | null {
  const out: PsNode[] = [];
  for (const p of psPlain(raw).split('=')) {
    const n = readPsSide(p, scope);
    if (!n) {
      return null;
    }
    out.push(n);
  }
  return out;
}

/** Does the side name something of the figure (a vector, a length, an angle)? */
export function hasFigure(n: PsNode): boolean {
  switch (n.t) {
    case 'num':
    case 'pi':
      return false;
    case 'len':
    case 'angle':
    case 'vec':
      return true;
    case 'fn':
    case 'norm':
    case 'neg':
      return hasFigure(n.a);
    case 'cosv':
    case 'add':
    case 'sub':
    case 'mul':
    case 'div':
    case 'pow':
      return hasFigure(n.a) || hasFigure(n.b);
  }
}

/** Does the side hold a scalar product of two vectors? */
export function hasDot(n: PsNode): boolean {
  switch (n.t) {
    case 'mul':
      return (kindOf(n.a) === 'V' && kindOf(n.b) === 'V') || hasDot(n.a) || hasDot(n.b);
    case 'fn':
    case 'norm':
    case 'neg':
      return hasDot(n.a);
    case 'cosv':
    case 'add':
    case 'sub':
    case 'div':
    case 'pow':
      return hasDot(n.a) || hasDot(n.b);
    default:
      return false;
  }
}

// ---------------------------------------------------------------------------
// A canonical writing (the same for →AB·→AC and →AC·→AB, for a + b and b + a).

const vecKeyText = (v: VecName): string => (v.kind === 'pair' ? `${v.from}${v.to}` : v.kind === 'named' ? `~${v.name}` : '0');

function terms(n: PsNode, sign: 1 | -1, out: [1 | -1, PsNode][]): void {
  if (n.t === 'add') {
    terms(n.a, sign, out);
    terms(n.b, sign, out);
  } else if (n.t === 'sub') {
    terms(n.a, sign, out);
    terms(n.b, sign === 1 ? -1 : 1, out);
  } else if (n.t === 'neg') {
    terms(n.a, sign === 1 ? -1 : 1, out);
  } else {
    out.push([sign, n]);
  }
}

function factors(n: PsNode, out: PsNode[]): void {
  if (n.t === 'mul') {
    factors(n.a, out);
    factors(n.b, out);
  } else {
    out.push(n);
  }
}

export function canon(n: PsNode): string {
  switch (n.t) {
    case 'num':
      return String(n.v);
    case 'pi':
      return 'pi';
    case 'len':
      return `L(${[n.a, n.b].sort().join(',')})`;
    case 'angle':
      return `T(${n.name})`;
    case 'vec':
      return `V(${vecKeyText(n.v)})`;
    case 'fn':
      return `${n.fn}(${canon(n.a)})`;
    case 'norm':
      return `N(${canon(n.a)})`;
    case 'cosv':
      return `C(${[canon(n.a), canon(n.b)].sort().join(',')})`;
    case 'add':
    case 'sub':
    case 'neg': {
      const ts: [1 | -1, PsNode][] = [];
      terms(n, 1, ts);
      return `S(${ts.map(([s, t]) => `${s < 0 ? '-' : '+'}${canon(t)}`).sort().join('')})`;
    }
    case 'mul': {
      const fs: PsNode[] = [];
      factors(n, fs);
      return `P(${fs.map(canon).sort().join('*')})`;
    }
    case 'div':
      return `D(${canon(n.a)}/${canon(n.b)})`;
    case 'pow':
      return `E(${canon(n.a)}^${canon(n.b)})`;
  }
}

// ---------------------------------------------------------------------------
// Values in a position.

type Val = number | P2;

/** How a slip test changes the scalar products of a side: as they are, turned round, or as a product of lengths. */
export type DotMode = 'exact' | 'neg' | 'lengths';

const isVec = (v: Val): v is P2 => typeof v === 'object';

function point(pos: Position, id: string): P2 {
  const p = pos.get(id);
  if (!p) {
    throw new EngineError(`scalarProduct: no point ${id}`);
  }
  return p;
}

function vecIn(pos: Position, v: VecName, scope: PsScope): P2 {
  if (v.kind === 'zero') {
    return { x: 0, y: 0 };
  }
  const [from, to] = v.kind === 'pair' ? [v.from, v.to] : scope.named?.[v.name] ?? [];
  if (from === undefined || to === undefined) {
    throw new EngineError('scalarProduct: an unknown vector');
  }
  const p = point(pos, from);
  const q = point(pos, to);
  return { x: q.x - p.x, y: q.y - p.y };
}

const hyp = (u: P2): number => Math.hypot(u.x, u.y);
const dotOf = (u: P2, v: P2): number => u.x * v.x + u.y * v.y;

function angleOf(u: P2, v: P2): number {
  const d = hyp(u) * hyp(v);
  return d === 0 ? Number.NaN : Math.acos(Math.max(-1, Math.min(1, dotOf(u, v) / d)));
}

function num(v: Val): number {
  if (isVec(v)) {
    throw new EngineError('scalarProduct: a vector where a number is needed');
  }
  return v;
}

function valueIn(n: PsNode, pos: Position, scope: PsScope, mode: DotMode): Val {
  const go = (m: PsNode): Val => valueIn(m, pos, scope, mode);
  switch (n.t) {
    case 'num':
      return n.v;
    case 'pi':
      return Math.PI;
    case 'len': {
      const p = point(pos, n.a);
      const q = point(pos, n.b);
      return Math.hypot(q.x - p.x, q.y - p.y);
    }
    case 'angle': {
      const figure = /^(ang|aire):(.+)$/.exec(n.name);
      if (figure) {
        const [a, v, b] = figure[2]!.split(',').map(id => point(pos, id)) as [P2, P2, P2];
        const u: P2 = { x: a.x - v.x, y: a.y - v.y };
        const w: P2 = { x: b.x - v.x, y: b.y - v.y };
        return figure[1] === 'ang' ? angleOf(u, w) : Math.abs(u.x * w.y - u.y * w.x) / 2;
      }
      const pair = scope.angles?.[n.name];
      if (!pair) {
        throw new EngineError(`scalarProduct: no angle ${n.name}`);
      }
      const side = (s: string): P2 => {
        const r = readPsSide(s, scope);
        const v = r ? valueIn(r, pos, scope, 'exact') : 0;
        if (!isVec(v)) {
          throw new EngineError(`scalarProduct: the angle ${n.name} needs two vectors`);
        }
        return v;
      };
      return angleOf(side(pair[0]), side(pair[1]));
    }
    case 'vec':
      return vecIn(pos, n.v, scope);
    case 'fn': {
      const x = num(go(n.a));
      switch (n.fn) {
        case 'sqrt':
          return x < 0 ? Number.NaN : Math.sqrt(x);
        case 'cos':
          return Math.cos(x);
        case 'sin':
          return Math.sin(x);
        case 'arccos':
          return x < -1 - 1e-12 || x > 1 + 1e-12 ? Number.NaN : Math.acos(Math.max(-1, Math.min(1, x)));
      }
      break;
    }
    case 'norm': {
      const v = go(n.a);
      return isVec(v) ? hyp(v) : Math.abs(v);
    }
    case 'cosv': {
      const u = go(n.a);
      const v = go(n.b);
      return isVec(u) && isVec(v) ? Math.cos(angleOf(u, v)) : Number.NaN;
    }
    case 'neg': {
      const v = go(n.a);
      return isVec(v) ? { x: -v.x, y: -v.y } : -v;
    }
    case 'add':
    case 'sub': {
      const a = go(n.a);
      const b = go(n.b);
      const s = n.t === 'add' ? 1 : -1;
      if (isVec(a) && isVec(b)) {
        return { x: a.x + s * b.x, y: a.y + s * b.y };
      }
      return num(a) + s * num(b);
    }
    case 'mul': {
      const a = go(n.a);
      const b = go(n.b);
      if (isVec(a) && isVec(b)) {
        const d = dotOf(a, b);
        return mode === 'neg' ? -d : mode === 'lengths' ? hyp(a) * hyp(b) : d;
      }
      if (isVec(a)) {
        return { x: a.x * num(b), y: a.y * num(b) };
      }
      if (isVec(b)) {
        return { x: b.x * a, y: b.y * a };
      }
      return a * b;
    }
    case 'div': {
      const a = go(n.a);
      const b = num(go(n.b));
      return isVec(a) ? { x: a.x / b, y: a.y / b } : a / b;
    }
    case 'pow': {
      const a = go(n.a);
      const b = num(go(n.b));
      return isVec(a) ? dotOf(a, a) : a ** b;
    }
  }
  return Number.NaN;
}

/** A scalar side's value in each position of the figure (NaN where it has none; null: a vector side). */
export function psValues(fig: Pick<Figure, 'positions'>, n: PsNode, scope: PsScope, mode: DotMode = 'exact'): number[] | null {
  if (kindOf(n) !== 'S') {
    return null;
  }
  return fig.positions.map(pos => {
    try {
      const v = valueIn(n, pos, scope, mode);
      return isVec(v) || !Number.isFinite(v) ? Number.NaN : v;
    } catch {
      return Number.NaN;
    }
  });
}

/** A vector side's value in each position (null: a number side). */
export function psVectors(fig: Pick<Figure, 'positions'>, n: PsNode, scope: PsScope): P2[] | null {
  if (kindOf(n) !== 'V') {
    return null;
  }
  return fig.positions.map(pos => valueIn(n, pos, scope, 'exact') as P2);
}

const sameNum = (a: number, b: number): boolean => Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));

export type PsSame = 'yes' | 'no' | 'unknown';

/** Two sides equal in every position where both have a value (vectors compared as vectors). */
export function psSame(fig: Pick<Figure, 'positions'>, a: PsNode, b: PsNode, scope: PsScope, modeB: DotMode = 'exact'): PsSame {
  const ka = kindOf(a);
  if (ka === null || ka !== kindOf(b)) {
    return 'no';
  }
  if (ka === 'V') {
    const va = psVectors(fig, a, scope)!;
    const vb = psVectors(fig, b, scope)!;
    return va.every((u, i) => sameNum(u.x, vb[i]!.x) && sameNum(u.y, vb[i]!.y)) ? 'yes' : 'no';
  }
  const va = psValues(fig, a, scope)!;
  const vb = psValues(fig, b, scope, modeB)!;
  let compared = 0;
  for (let i = 0; i < va.length; i++) {
    const x = va[i]!;
    const y = vb[i]!;
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      continue;
    }
    if (!sameNum(x, y)) {
      return 'no';
    }
    compared++;
  }
  return compared > 0 ? 'yes' : 'unknown';
}

// ---------------------------------------------------------------------------
// Named slips (PACK_V_PLAN.md (b), V4): what a wrong link «a = b» is.

export const PS_SLIPS = ['ps_lengths_product', 'ps_dot_sign', 'ps_square_root'] as const;
export type PsSlip = (typeof PS_SLIPS)[number];

/**
 * A wrong link «a = b» named, or null:
 * - `ps_lengths_product`: a scalar product written as the product of the
 *   lengths (→AB·→AC = AB × AC, the cosine forgotten);
 * - `ps_dot_sign`: a scalar product with the wrong sign (Al-Kashi with + 2→AB·→AC,
 *   →BA·→BC for →AB·→BC);
 * - `ps_square_root`: a square where the value is asked, or the value where
 *   its square is (BC = 13 with BC² = 13, ‖u + v‖ = 7).
 */
export function psSlip(fig: Pick<Figure, 'positions'>, a: PsNode, b: PsNode, scope: PsScope): PsSlip | null {
  if (kindOf(a) !== 'S' || kindOf(b) !== 'S') {
    return null;
  }
  const dots = hasDot(a) || hasDot(b);
  if (dots && (psSame(fig, b, a, scope, 'lengths') === 'yes' || psSame(fig, a, b, scope, 'lengths') === 'yes')) {
    return 'ps_lengths_product';
  }
  if (dots && (psSame(fig, b, a, scope, 'neg') === 'yes' || psSame(fig, a, b, scope, 'neg') === 'yes')) {
    return 'ps_dot_sign';
  }
  const va = psValues(fig, a, scope)!;
  const vb = psValues(fig, b, scope)!;
  const squared = (x: number[], y: number[]) =>
    x.every((v, i) => Number.isFinite(v) && Number.isFinite(y[i]!) && v > 0 && !sameNum(v, 1) && sameNum(v * v, y[i]!));
  if (squared(va, vb) || squared(vb, va)) {
    return 'ps_square_root';
  }
  return null;
}

/**
 * «AB·AC» written without its arrows: the side is a product of two lengths
 * which, with arrows, is the asked scalar product (`ps_lengths_product`).
 */
export function psArrowsForgotten(side: PsNode, ref: PsNode): boolean {
  if (!hasDot(ref)) {
    return false;
  }
  let lengths = 0;
  const arrows = (n: PsNode): PsNode => {
    if (n.t === 'mul' && n.a.t === 'len' && n.b.t === 'len') {
      lengths += 1;
      return {
        t: 'mul',
        a: { t: 'vec', v: { kind: 'pair', from: n.a.a, to: n.a.b } },
        b: { t: 'vec', v: { kind: 'pair', from: n.b.a, to: n.b.b } },
      };
    }
    switch (n.t) {
      case 'fn':
      case 'norm':
      case 'neg':
        return { ...n, a: arrows(n.a) };
      case 'cosv':
      case 'add':
      case 'sub':
      case 'mul':
      case 'div':
      case 'pow':
        return { ...n, a: arrows(n.a), b: arrows(n.b) };
      default:
        return n;
    }
  };
  const turned = arrows(side);
  return lengths > 0 && canon(turned) === canon(ref);
}

// ---------------------------------------------------------------------------
// Sets of points (`set_cards`), tested by sampling.

export type PsSet =
  | { line: readonly [string, string] }
  /** The line through a point perpendicular to (PQ): a height, a tangent. */
  | { perpendicular: { through: string; to: readonly [string, string] } }
  /** The line through a point parallel to (PQ). */
  | { parallel: { through: string; to: readonly [string, string] } }
  | { bisector: readonly [string, string] }
  | { circle: { centre: string; radius?: string; through?: string } }
  | { diameter: readonly [string, string] }
  | { point: string }
  | { empty: true };

const T_ON = [-2.3, -1.1, -0.4, 0.27, 0.61, 1.37, 2.6];
const lerp = (a: P2, b: P2, t: number): P2 => ({ x: a.x + t * (b.x - a.x), y: a.y + t * (b.y - a.y) });
const turn = (u: P2): P2 => ({ x: -u.y, y: u.x });
const plus = (p: P2, u: P2, k: number): P2 => {
  const n = hyp(u) || 1;
  return { x: p.x + (k * u.x) / n, y: p.y + (k * u.y) / n };
};

/** Points of the set, and points just off it, in the figure's drawing (position 0). */
function samplesOf(set: PsSet, pos: Position, scope: PsScope): { on: P2[]; off: P2[] } {
  const p = (id: string): P2 => point(pos, id);
  if ('empty' in set) {
    return { on: [], off: [] };
  }
  if ('point' in set) {
    const a = p(set.point);
    return { on: [a], off: [plus(a, { x: 1, y: 0 }, 0.43), plus(a, { x: -0.3, y: 1 }, 0.71), plus(a, { x: 1, y: -0.7 }, 1.3)] };
  }
  if ('circle' in set || 'diameter' in set) {
    let o: P2;
    let r: number;
    if ('diameter' in set) {
      const a = p(set.diameter[0]);
      const b = p(set.diameter[1]);
      o = lerp(a, b, 0.5);
      r = hyp({ x: b.x - a.x, y: b.y - a.y }) / 2;
    } else if (set.circle.through !== undefined) {
      o = p(set.circle.centre);
      const q = p(set.circle.through);
      r = hyp({ x: q.x - o.x, y: q.y - o.y });
    } else {
      o = p(set.circle.centre);
      const rs = set.circle.radius === undefined ? null : readPsSide(set.circle.radius, scope);
      const rv = rs ? valueIn(rs, pos, scope, 'exact') : Number.NaN;
      r = typeof rv === 'number' ? rv : Number.NaN;
    }
    if (!(r > 0)) {
      throw new EngineError('scalarProduct: a circle of the set has no radius');
    }
    const on = T_ON.map(t => ({ x: o.x + r * Math.cos(t * 1.7), y: o.y + r * Math.sin(t * 1.7) }));
    const off = [
      ...T_ON.slice(0, 3).map(t => ({ x: o.x + 1.31 * r * Math.cos(t), y: o.y + 1.31 * r * Math.sin(t) })),
      ...T_ON.slice(3, 6).map(t => ({ x: o.x + 0.62 * r * Math.cos(t), y: o.y + 0.62 * r * Math.sin(t) })),
      o,
    ];
    return { on, off };
  }
  let base: P2;
  let u: P2;
  if ('perpendicular' in set || 'parallel' in set) {
    const d = 'perpendicular' in set ? set.perpendicular : set.parallel;
    const a = p(d.to[0]);
    const b = p(d.to[1]);
    const w = { x: b.x - a.x, y: b.y - a.y };
    base = p(d.through);
    u = 'perpendicular' in set ? turn(w) : w;
  } else if ('bisector' in set) {
    const a = p(set.bisector[0]);
    const b = p(set.bisector[1]);
    base = lerp(a, b, 0.5);
    u = turn({ x: b.x - a.x, y: b.y - a.y });
  } else {
    const a = p(set.line[0]);
    base = a;
    const b = p(set.line[1]);
    u = { x: b.x - a.x, y: b.y - a.y };
  }
  const on = T_ON.map(t => ({ x: base.x + t * u.x, y: base.y + t * u.y }));
  return { on, off: on.slice(0, 5).map(q => plus(q, turn(u), 0.37 + 0.2 * hyp(u))) };
}

/** A condition on M («→AB·→AM = 6»): its two sides, read. */
export function readCondition(text: string, scope: PsScope): [PsNode, PsNode] | null {
  const sides = readPsLine(text, scope);
  return sides && sides.length === 2 && kindOf(sides[0]!) === 'S' && kindOf(sides[1]!) === 'S' ? [sides[0]!, sides[1]!] : null;
}

/** Does the point `m` at `at` meet the condition (null: no value there)? */
function meets(cond: [PsNode, PsNode], pos: Position, scope: PsScope, m: string, at: P2): boolean | null {
  const moved = new Map(pos);
  moved.set(m, at);
  try {
    const a = valueIn(cond[0], moved, scope, 'exact');
    const b = valueIn(cond[1], moved, scope, 'exact');
    if (typeof a !== 'number' || typeof b !== 'number' || !Number.isFinite(a) || !Number.isFinite(b)) {
      return null;
    }
    return sameNum(a, b);
  } catch {
    return null;
  }
}

/**
 * No point meets the condition: «left − right» keeps one sign, never 0, on a
 * wide grid around the figure (MA² = −1). A condition met somewhere changes
 * sign or vanishes on the grid.
 */
function emptyOn(cond: [PsNode, PsNode], pos: Position, scope: PsScope, m: string): boolean {
  const pts = [...pos.values()];
  const xs = pts.map(p => p.x);
  const ys = pts.map(p => p.y);
  const cx = (Math.min(...xs) + Math.max(...xs)) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  const r = 3 * Math.max(1, Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys));
  let sign = 0;
  for (let i = -20; i <= 20; i++) {
    for (let j = -20; j <= 20; j++) {
      const moved = new Map(pos);
      moved.set(m, { x: cx + (r * i) / 20 + 0.013, y: cy + (r * j) / 20 + 0.007 });
      let d: number;
      try {
        const a = valueIn(cond[0], moved, scope, 'exact');
        const b = valueIn(cond[1], moved, scope, 'exact');
        if (typeof a !== 'number' || typeof b !== 'number') {
          return false;
        }
        d = a - b;
      } catch {
        continue;
      }
      if (!Number.isFinite(d)) {
        continue;
      }
      if (Math.abs(d) <= 1e-9) {
        return false;
      }
      const s = Math.sign(d);
      if (sign !== 0 && s !== sign) {
        return false;
      }
      sign = s;
    }
  }
  return sign !== 0;
}

/** Is the set exactly the condition's set of points `m` (on its samples, in the figure's drawing)? */
export function setMatches(fig: Pick<Figure, 'positions'>, scope: PsScope, condition: string, set: PsSet, m = 'M'): boolean {
  const cond = readCondition(condition, scope);
  if (!cond) {
    throw new EngineError(`scalarProduct: the condition «${condition}» does not read`);
  }
  const pos = fig.positions[0]!;
  if (!pos.has(m)) {
    throw new EngineError(`scalarProduct: ${m} is not a point of the figure`);
  }
  if ('empty' in set) {
    return emptyOn(cond, pos, scope, m);
  }
  const { on, off } = samplesOf(set, pos, scope);
  const onOk = on.map(q => meets(cond, pos, scope, m, q)).filter((h): h is boolean => h !== null);
  const offOk = off.map(q => meets(cond, pos, scope, m, q)).filter((h): h is boolean => h !== null);
  const enough = 'point' in set ? onOk.length === on.length : onOk.length >= 2;
  return enough && onOk.every(Boolean) && offOk.every(h => !h);
}

// ---------------------------------------------------------------------------
// LaTeX (the board's readback).

export function psLatex(n: PsNode): string {
  const wrap = (m: PsNode): string => (m.t === 'add' || m.t === 'sub' ? `\\left(${psLatex(m)}\\right)` : psLatex(m));
  switch (n.t) {
    case 'num':
      return n.text;
    case 'pi':
      return '\\pi';
    case 'len':
      return `${n.a}${n.b}`;
    case 'angle': {
      const figure = /^(ang|aire):(.+)$/.exec(n.name);
      const pts = figure?.[2]!.split(',').join('') ?? '';
      return !figure ? n.name : figure[1] === 'ang' ? `\\widehat{${pts}}` : `\\mathcal{A}(${pts})`;
    }
    case 'vec':
      return n.v.kind === 'pair' ? `\\overrightarrow{${n.v.from}${n.v.to}}` : `\\overrightarrow{${n.v.kind === 'named' ? n.v.name : '0'}}`;
    case 'fn':
      return n.fn === 'sqrt' ? `\\sqrt{${psLatex(n.a)}}` : `${n.fn === 'arccos' ? '\\cos^{-1}' : `\\${n.fn}`}\\left(${psLatex(n.a)}\\right)`;
    case 'norm':
      return `\\left\\|${psLatex(n.a)}\\right\\|`;
    case 'cosv':
      return `\\cos\\left(${psLatex(n.a)}, ${psLatex(n.b)}\\right)`;
    case 'neg':
      return `-${wrap(n.a)}`;
    case 'add':
      return `${psLatex(n.a)} + ${psLatex(n.b)}`;
    case 'sub':
      return `${psLatex(n.a)} - ${wrap(n.b)}`;
    case 'mul': {
      const dot = kindOf(n.a) === 'V' && kindOf(n.b) === 'V';
      return `${wrap(n.a)} ${dot ? '\\cdot' : '\\times'} ${wrap(n.b)}`;
    }
    case 'div':
      return `\\frac{${psLatex(n.a)}}{${psLatex(n.b)}}`;
    case 'pow':
      return `${n.a.t === 'num' || n.a.t === 'len' || n.a.t === 'vec' || n.a.t === 'pi' || n.a.t === 'angle' || n.a.t === 'norm' ? psLatex(n.a) : `\\left(${psLatex(n.a)}\\right)`}^{${psLatex(n.b)}}`;
  }
}

/** A whole line as LaTeX (the sides joined by «=»); the raw text when a side does not read. */
export function psLineLatex(raw: string, scope: PsScope): string {
  const sides = readPsLine(raw, scope);
  return sides ? sides.map(psLatex).join(' = ') : raw;
}

/** Is the raw line a scalar-product line (a ·, a norm, cos⁻¹, a product or a square of vectors)? */
export const isPsLine = (raw: string): boolean =>
  /norm\(|arccos\(|·|‖|cos\(\s*vec\(/.test(raw) || /vec\([^()]*\)\s*\)?\s*\*\s*\(?\s*vec\(/.test(raw) || /vec\([^()]*\)\s*\^/.test(raw);

const LOOSE_NAMES: readonly string[] = (() => {
  const caps = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  return [...caps.map(c => `${c}'`), ...caps];
})();
const LOOSE_SCOPE: PsScope = {
  names: LOOSE_NAMES,
  named: { u: ['A', 'B'], v: ['A', 'B'], w: ['A', 'B'], i: ['A', 'B'], j: ['A', 'B'] },
  angles: { 'θ': ['u', 'v'], 'α': ['u', 'v'], 'β': ['u', 'v'], 'φ': ['u', 'v'] },
};

/** A scalar-product line as LaTeX with no figure (each capital a point): the board's readback; null when it does not read. */
export function psLooseLatex(raw: string): string | null {
  const sides = readPsLine(raw, LOOSE_SCOPE);
  return sides ? sides.map(psLatex).join(' = ') : null;
}
