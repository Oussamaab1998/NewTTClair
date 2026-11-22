/**
 * His line cut into the parts he can tap in «Revoir» (mockup 5c): values (a
 * number, a fraction of two numbers, a bracket, e^(2x)), the operations and
 * "=". The wrong part is found by comparing his calculation with the right
 * one, part by part: one part differs, that is the error. When his
 * calculation is the right one and only the result differs, the result is
 * the wrong part. Anything else (another shape of line): no single part.
 * Pure; the right line is only compared here, never shown (rule 6).
 */
import { lineLatex } from '../method/lineChain';

export interface LinePart {
  raw: string;
  latex: string;
  kind: 'value' | 'op' | 'eq';
}

const OPS: Readonly<Record<string, string>> = {
  '+': '+',
  '-': '-',
  '*': '\\times',
  '×': '\\times',
  '/': '\\div',
  '÷': '\\div',
};

/** The index of the bracket that closes the one at `open`, or -1. */
function closing(s: string, open: number): number {
  let depth = 0;
  for (let i = open; i < s.length; i++) {
    if (s[i] === '(') {
      depth += 1;
    } else if (s[i] === ')') {
      depth -= 1;
      if (depth === 0) {
        return i;
      }
    }
  }
  return -1;
}

const WORD = /[0-9.,A-Za-z^']/;

/** His line in parts, or null when it cannot be cut (an unknown sign, an open bracket). */
export function lineParts(raw: string): LinePart[] | null {
  const s = raw.replace(/\s+/g, '');
  const out: LinePart[] = [];
  let i = 0;
  while (i < s.length) {
    const c = s[i]!;
    if (c === '=') {
      out.push({ raw: '=', latex: '=', kind: 'eq' });
      i += 1;
      continue;
    }
    // A minus after a value is an operation; at the start it belongs to the value.
    const op = OPS[c];
    if (op !== undefined && !(c === '-' && out.at(-1)?.kind !== 'value')) {
      out.push({ raw: c, latex: op, kind: 'op' });
      i += 1;
      continue;
    }
    const start = i;
    if (c === '-') {
      i += 1;
    }
    while (i < s.length) {
      if (s[i] === '(') {
        const end = closing(s, i);
        if (end < 0) {
          return null;
        }
        i = end + 1;
      } else if (WORD.test(s[i]!)) {
        if (s[i] === '^' && s[i + 1] === '(') {
          const end = closing(s, i + 1);
          if (end < 0) {
            return null;
          }
          i = end + 1;
        } else {
          i += 1;
        }
      } else {
        break;
      }
    }
    // A fraction of two plain numbers is one value (2/3), as he reads it.
    const head = s.slice(start, i);
    if (s[i] === '/' && /^-?\d+$/.test(head) && /\d/.test(s[i + 1] ?? '')) {
      let j = i + 1;
      while (j < s.length && /\d/.test(s[j]!)) {
        j += 1;
      }
      if (!WORD.test(s[j] ?? '') && s[j] !== '(') {
        i = j;
      }
    }
    if (i === start || (c === '-' && i === start + 1)) {
      return null;
    }
    const text = s.slice(start, i);
    out.push({ raw: text, latex: lineLatex(text), kind: 'value' });
  }
  return out.length > 0 ? out : null;
}

/** A value with its outer brackets dropped: (2/3) and 2/3 are the same part. */
const bare = (p: LinePart): string => {
  let r = p.raw;
  while (r.startsWith('(') && closing(r, 0) === r.length - 1) {
    r = r.slice(1, -1);
  }
  return r;
};

const before = (parts: readonly LinePart[]): LinePart[] => {
  const k = parts.findIndex(p => p.kind === 'eq');
  return k < 0 ? [...parts] : parts.slice(0, k);
};

/** The index of the wrong part of his line, against the right line; null when no single part is. */
export function wrongPart(
  his: readonly LinePart[],
  right: readonly LinePart[],
): number | null {
  const a = before(his);
  const b = before(right);
  if (a.length !== b.length || a.length === 0) {
    return null;
  }
  const diff = a.flatMap((p, i) =>
    p.kind !== b[i]!.kind || bare(p) !== bare(b[i]!) ? [i] : [],
  );
  if (diff.length === 1) {
    return diff[0]!;
  }
  if (diff.length > 0) {
    return null;
  }
  // The right calculation: the result is what is wrong.
  const last = his.length - 1;
  const rightLast = right.at(-1);
  return his.some(p => p.kind === 'eq') &&
    his[last]?.kind === 'value' &&
    rightLast !== undefined &&
    bare(his[last]!) !== bare(rightLast)
    ? last
    : null;
}
