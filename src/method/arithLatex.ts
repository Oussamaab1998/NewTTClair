/**
 * How a whole-number line is drawn (pack K): «2^{2026} ≡ 2 (mod 7)» as the
 * copy writes it, «[7]» kept as he typed it, PGCD(a ; b) or a ∧ b as he
 * wrote it, sets with braces, «k ∈ ℤ». His own writing, never recomputed.
 * Null when a side is not a whole-number expression (a pack F angle line
 * «29π/3 ≡ −π/3 [2π]» keeps its own drawing).
 */
import { readIntExpr, type IntExpr } from '../engine/arith';

const ALL_LETTERS = 'abcdefghijklmnopqrstuvwxyz'.split('');

const PREC: Record<IntExpr['k'], number> = {
  num: 9,
  var: 9,
  pow: 8,
  neg: 7,
  mul: 6,
  add: 5,
  sub: 5,
  gcd: 4,
  lcm: 4,
};

function tex(e: IntExpr): string {
  const wrap = (x: IntExpr, min: number) => (PREC[x.k] < min ? `\\left(${tex(x)}\\right)` : tex(x));
  switch (e.k) {
    case 'num':
      return e.v.toString();
    case 'var':
      return e.name;
    case 'neg':
      return `-${wrap(e.a, 7)}`;
    case 'add':
      return `${tex(e.a)}+${wrap(e.b, 6)}`;
    case 'sub':
      return `${tex(e.a)}-${wrap(e.b, 6)}`;
    case 'mul': {
      const left = wrap(e.a, 6);
      // 6q, 6(…), n(n+1): no × before a letter or a bracket, as on paper.
      const b = e.b;
      const juxt = b.k === 'var' || PREC[b.k] < 6 || (b.k === 'pow' && b.a.k === 'var');
      return juxt ? `${left}${wrap(b, 7)}` : `${left}\\times ${wrap(b, 7)}`;
    }
    case 'pow':
      return `${wrap(e.a, 9)}^{${tex(e.b)}}`;
    case 'gcd':
    case 'lcm':
      return e.infix
        ? `${wrap(e.a, 5)}${e.k === 'gcd' ? '\\wedge' : '\\vee'}${wrap(e.b, 5)}`
        : `\\mathrm{${e.k === 'gcd' ? 'PGCD' : 'PPCM'}}(${tex(e.a)}\\,;${tex(e.b)})`;
  }
}

const side = (s: string): string | null => {
  const t = s.trim();
  if (t === '') {
    return null;
  }
  const e = readIntExpr(t, ALL_LETTERS);
  if (e) {
    return tex(e);
  }
  // A name before the line (D(42), S, PGCD): drawn as written.
  return /^[A-Z][a-zA-Z_]*(\([0-9;,]*\))?$/.test(t) ? t.replace(/;/g, '\\,;') : null;
};

/** A set «{1 ; 2 ; 3}» or of couples «{(3+12k ; 4+17k)}». */
function setTex(body: string): string | null {
  const parts: string[] = [];
  let depth = 0;
  let cur = '';
  for (const c of body) {
    if (c === '(') {
      depth += 1;
    } else if (c === ')') {
      depth -= 1;
    }
    if (depth === 0 && (c === ';' || c === ',')) {
      parts.push(cur);
      cur = '';
    } else {
      cur += c;
    }
  }
  parts.push(cur);
  const out: string[] = [];
  for (const p of parts) {
    const couple = /^\((.*);(.*)\)$/.exec(p);
    if (couple) {
      const a = side(couple[1]!);
      const b = side(couple[2]!);
      if (a === null || b === null) {
        return null;
      }
      out.push(`(${a}\\,;${b})`);
    } else if (p !== '') {
      const a = side(p);
      if (a === null) {
        return null;
      }
      out.push(a);
    }
  }
  return `\\{${out.join('\\,;')}\\}`;
}

/** One relation «a ≡ b ≡ c [n]» (or with = and ∣). */
function relTex(part: string): string | null {
  let s = part;
  let tail = '';
  const br = /\[([0-9]+)\]$/.exec(s);
  const md = /\(mod(?:ulo)?([0-9]+)\)$/.exec(s);
  if (br) {
    tail = `\\ [${br[1]}]`;
    s = s.slice(0, br.index);
  } else if (md) {
    tail = `\\ (\\mathrm{mod}\\ ${md[1]})`;
    s = s.slice(0, md.index);
  }
  const out: string[] = [];
  let cur = '';
  let depth = 0;
  for (const c of s) {
    depth += c === '(' || c === '{' ? 1 : c === ')' || c === '}' ? -1 : 0;
    const rel = c === '=' ? '=' : c === '≡' ? '\\equiv' : c === '|' || c === '∣' ? '\\mid' : c === '∤' ? '\\nmid' : null;
    if (rel !== null && depth === 0) {
      const t = cur.startsWith('{') ? setTex(cur.slice(1, -1)) : side(cur);
      if (t === null) {
        return null;
      }
      out.push(t, rel);
      cur = '';
    } else {
      cur += c;
    }
  }
  const last = cur.startsWith('{') && cur.endsWith('}') ? setTex(cur.slice(1, -1)) : side(cur);
  if (last === null) {
    return null;
  }
  out.push(last);
  return out.join(' ') + tail;
}

/** Does the line use whole-number notation (≡ with no π, ∣, PGCD, PPCM, ∧ between numbers)? */
export function isArithLine(raw: string): boolean {
  const s = raw.replace(/\s+/g, '');
  if (/[π/]|vec\(|norm\(|[A-Z]{2}∧/.test(s)) {
    return false;
  }
  return /[≡∣∤]|pgcd\(|ppcm\(|PGCD\(|PPCM\(|[0-9)]∧[0-9(a-z]|\(mod[0-9]|^residues\(/.test(s);
}

/** A residue table sent by ArithBoards, «residues(x^(2);5)=0;1;4;4;1», drawn on one line. */
function tableTex(s: string): string | null {
  const m = /^residues\((.+);([0-9]+)\)=(.*)$/.exec(s);
  if (!m) {
    return null;
  }
  const n = Number(m[2]);
  const e = readIntExpr(m[1]!, ALL_LETTERS);
  const letter = /[a-z]/.exec(m[1]!)?.[0] ?? 'x';
  const cells = m[3]!.split(';').map(c => (c === '?' ? '\\ldots' : c));
  if (!e || cells.length !== n) {
    return null;
  }
  // The math renderer has no array: one line, «x = 0 ; 1 ; … → x² ≡ 0 ; 1 ; … [5]».
  const top = Array.from({ length: n }, (_, i) => String(i)).join('\\,;');
  return `${letter} = ${top} \\to ${tex(e)} \\equiv ${cells.join('\\,;')}\\ [${n}]`;
}

export function arithLatex(raw: string): string | null {
  let s = raw.replace(/\s+/g, '').replace(/−/g, '-').replace(/[×·]/g, '*');
  if (s.startsWith('residues(')) {
    return tableTex(s);
  }
  let where = '';
  const z = /,?([a-z])∈ℤ/.exec(s);
  if (z) {
    where = `,\\ ${z[1]}\\in\\mathbb{Z}`;
    s = s.replace(z[0], '');
  }
  const parts = s.split('∨');
  const texts = parts.map(relTex);
  if (texts.some(t => t === null)) {
    return null;
  }
  const body = texts.join('\\ \\text{ou}\\ ');
  // «S = {(…), k ∈ ℤ}»: the «k ∈ ℤ» goes inside the braces.
  return where !== '' && body.endsWith('\\}') ? `${body.slice(0, -2)}${where}\\}` : body + where;
}
