/**
 * Spoken maths (docs/VOICE_PLAN.md): what the recognizer heard, in French
 * words or symbols («e puissance x sur un plus e puissance deux x»,
 * «E^X + 1»), read into at most 3 candidate expressions for «C'est ça ?».
 *
 * Speech has no brackets, so at each ambiguous point both readings are tried:
 * an exponent stops after its first factor or runs to the end; a denominator
 * is the next factor, the next term or the rest; a function takes the next
 * factor or the rest. Every reading is parsed by the safe parser, readings
 * with the same values on samples are merged, and the rest are ranked:
 * the explicit closers he said, the pieces his exercise contains, then the
 * simplest. Nothing here judges a line: the engine does, after «Valider».
 *
 * «sur» takes the term before it first, like the fraction key (1 + x sur 2
 * is 1 + x/2), and the whole sum before it second ((1 + x)/2);
 * «parenthèse … fermez la parenthèse» and «fin de la puissance» say exactly
 * where a part ends.
 */
import { evaluateReal, parseExpression } from '../engine/expression';
import {
  fromExpression,
  serialize,
  toLine,
  type Node,
} from '../lesson/lines/editor';

// ---------------------------------------------------------------------------
// Words to tokens.

type Fn = 'ln' | 'sqrt' | 'abs' | 'sin' | 'cos' | 'tan' | 'exp';

type Tok =
  /** `heard: 'de'`: the filler «de» read as «deux» (see `tokenize`). */
  | { t: 'num'; v: number; heard?: 'de' }
  | { t: 'x' }
  | { t: 'e' }
  | { t: '+' }
  | { t: '-' }
  | { t: '*' }
  | { t: '/' }
  | { t: '^' }
  | { t: 'sq' }
  | { t: 'cube' }
  | { t: '(' }
  | { t: ')' }
  | { t: 'endpow' }
  | { t: '=' }
  | { t: 'fn'; fn: Fn };

const NUMBERS: Record<string, number> = {
  zéro: 0,
  zero: 0,
  // A recognizer's confusions seen on the simulator (2026-11-21).
  dos: 2,
  un: 1,
  une: 1,
  deux: 2,
  trois: 3,
  quatre: 4,
  cinq: 5,
  six: 6,
  sept: 7,
  huit: 8,
  neuf: 9,
  dix: 10,
  onze: 11,
  douze: 12,
  treize: 13,
  quatorze: 14,
  quinze: 15,
  seize: 16,
  vingt: 20,
  trente: 30,
  quarante: 40,
  cinquante: 50,
  cent: 100,
};

/** Phrases, longest first within each group (matched greedily). */
const PHRASES: readonly [string, Tok | Tok[]][] = [
  ['fin de la puissance', { t: 'endpow' }],
  ['fin de l exposant', { t: 'endpow' }],
  ['fin de puissance', { t: 'endpow' }],
  ['fin puissance', { t: 'endpow' }],
  ['fin exposant', { t: 'endpow' }],
  ['fermez la parenthèse', { t: ')' }],
  ['fermer la parenthèse', { t: ')' }],
  ['ferme la parenthèse', { t: ')' }],
  ['fin de la parenthèse', { t: ')' }],
  ['fermez parenthèse', { t: ')' }],
  ['fermer parenthèse', { t: ')' }],
  ['ferme parenthèse', { t: ')' }],
  ['parenthèse fermante', { t: ')' }],
  ['fin parenthèse', { t: ')' }],
  ['ouvrez la parenthèse', { t: '(' }],
  ['ouvrir la parenthèse', { t: '(' }],
  ['ouvre la parenthèse', { t: '(' }],
  ['ouvre parenthèse', { t: '(' }],
  ['parenthèse ouvrante', { t: '(' }],
  ['entre parenthèses', { t: '(' }],
  ['entre parenthèse', { t: '(' }],
  ['parenthèses', { t: '(' }],
  ['parenthèse', { t: '(' }],
  ['au carré', { t: 'sq' }],
  ['au cube', { t: 'cube' }],
  ['à la puissance', { t: '^' }],
  ['puissance', { t: '^' }],
  ['exposant', { t: '^' }],
  ['divisé par', { t: '/' }],
  ['divisée par', { t: '/' }],
  ['sur', { t: '/' }],
  ['multiplié par', { t: '*' }],
  ['multipliée par', { t: '*' }],
  ['fois', { t: '*' }],
  // Its homophones, as Android's recognizer wrote a spoken «x» (2026-11-22):
  // where nothing follows to multiply, the reader takes them as x.
  ['foie', { t: '*' }],
  ['foi', { t: '*' }],
  ['plus', { t: '+' }],
  ['moins', { t: '-' }],
  ['est égal à', { t: '=' }],
  ['est égale à', { t: '=' }],
  ['égal à', { t: '=' }],
  ['égale à', { t: '=' }],
  ['égale', { t: '=' }],
  ['égal', { t: '=' }],
  ['demi', [{ t: '/' }, { t: 'num', v: 2 }]],
  ['tiers', [{ t: '/' }, { t: 'num', v: 3 }]],
  ['quart', [{ t: '/' }, { t: 'num', v: 4 }]],
  ['logarithme népérien de', { t: 'fn', fn: 'ln' }],
  ['logarithme népérien', { t: 'fn', fn: 'ln' }],
  ['logarithme de', { t: 'fn', fn: 'ln' }],
  ['logarithme', { t: 'fn', fn: 'ln' }],
  ['log de', { t: 'fn', fn: 'ln' }],
  ['log', { t: 'fn', fn: 'ln' }],
  ['l n de', { t: 'fn', fn: 'ln' }],
  ['l n', { t: 'fn', fn: 'ln' }],
  ['ln de', { t: 'fn', fn: 'ln' }],
  ['ln', { t: 'fn', fn: 'ln' }],
  ['racine carrée de', { t: 'fn', fn: 'sqrt' }],
  ['racine carrée', { t: 'fn', fn: 'sqrt' }],
  ['racine de', { t: 'fn', fn: 'sqrt' }],
  ['racine', { t: 'fn', fn: 'sqrt' }],
  ['valeur absolue de', { t: 'fn', fn: 'abs' }],
  ['valeur absolue', { t: 'fn', fn: 'abs' }],
  ['sinus de', { t: 'fn', fn: 'sin' }],
  ['sinus', { t: 'fn', fn: 'sin' }],
  ['sin', { t: 'fn', fn: 'sin' }],
  ['cosinus de', { t: 'fn', fn: 'cos' }],
  ['cosinus', { t: 'fn', fn: 'cos' }],
  ['cos', { t: 'fn', fn: 'cos' }],
  ['tangente de', { t: 'fn', fn: 'tan' }],
  ['tangente', { t: 'fn', fn: 'tan' }],
  ['tan', { t: 'fn', fn: 'tan' }],
  ['exponentielle de', { t: 'fn', fn: 'exp' }],
  ['exponentielle', { t: 'fn', fn: 'exp' }],
  // Android also writes it without the final «-le» (2026-11-22).
  ['exponentiel de', { t: 'fn', fn: 'exp' }],
  ['exponentiel', { t: 'fn', fn: 'exp' }],
  ['exp de', { t: 'fn', fn: 'exp' }],
  ['exp', { t: 'fn', fn: 'exp' }],
];

/** Words that carry nothing (said while thinking, or articles). */
const FILLERS = new Set([
  'alors',
  'donc',
  'euh',
  'bon',
  'ça',
  'fait',
  'le',
  'la',
  'les',
  'de',
  'du',
  'l',
  'd',
  'on',
  'a',
  'et',
  'voilà',
]);

/** Spellings of the letter x a recognizer gives. */
const X_WORDS = new Set(['x', 'ix', 'iks', 'ixe']);
/** Spellings of the letter e (some only before a power: «et puissance x»). */
const E_WORDS = new Set(['e', 'é']);
const E_BEFORE_POWER = new Set(['et', 'eux', 'euh', 'œufs', 'heu']);

/** Lower case, symbols spaced, digits split from letters («2x» → «2 x»). */
export function normalize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’']/g, ' ')
    .replace(/−/g, '-')
    .replace(/[×·]/g, '*')
    .replace(/÷/g, '/')
    .replace(/²/g, ' au carré ')
    .replace(/³/g, ' au cube ')
    .replace(/\^/g, ' puissance ')
    .replace(/([+\-*/()=])/g, ' $1 ')
    .replace(/(\d)([a-zé])/g, '$1 $2')
    .replace(/([a-zé])(\d)/g, '$1 $2')
    .replace(/[,.;:!?«»"]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 0);
}

/**
 * What «J'ai entendu» shows (and the trace keeps): the words the reading
 * understood, «…» for the rest. A recognizer's guess can be any word, even an
 * offensive one; a child never sees it.
 */
export function cleanHeard(text: string): string {
  const words = normalize(text);
  const out: string[] = [];
  let i = 0;
  while (i < words.length) {
    const phrase = phraseAt(words, i);
    if (phrase) {
      const n = phrase[0].split(' ').length;
      out.push(...words.slice(i, i + n));
      i += n;
    } else if (knownWord(words[i]!)) {
      out.push(words[i]!);
      i += 1;
    } else {
      if (out[out.length - 1] !== '…') {
        out.push('…');
      }
      i += 1;
    }
  }
  return out.join(' ');
}

/** The maths phrase that starts at word `i`, if any. */
function phraseAt(words: readonly string[], i: number) {
  return PHRASES.find(([p]) =>
    p.split(' ').every((pw, k) => words[i + k] === pw),
  );
}

/** A word the reader knows by itself (a number, x, e, a symbol, a filler…). */
function knownWord(w: string): boolean {
  return (
    /^\d+$/.test(w) ||
    ['+', '-', '*', '/', '(', ')', '='].includes(w) ||
    w in NUMBERS ||
    X_WORDS.has(w) ||
    E_WORDS.has(w) ||
    FILLERS.has(w) ||
    LABEL_LETTERS.has(w) ||
    EQUALS_WORDS.has(w)
  );
}

export interface Tokens {
  toks: Tok[];
  /** Words that were neither maths nor fillers (they lower the reading's rank). */
  unknown: string[];
}

/** «f de moins x égale …», «g prime de x égale …»: a label before «égale». */
const LABEL_LETTERS = new Set(['f', 'g', 'h', 'u', 'v']);
const EQUALS_WORDS = new Set(['=', 'égale', 'égal']);

export function tokenize(text: string): Tokens {
  let words = normalize(text);
  const first = words[0] ?? '';
  // «f de …»; the recognizer also turns «f de» into a word of its own
  // («Rêve de moins X égal …», simulator, 2026-11-21).
  const misheardLabel =
    words[1] === 'de' && !knownWord(first) && !phraseAt(words, 0);
  if (LABEL_LETTERS.has(first) || misheardLabel) {
    const eq = words.findIndex(w => EQUALS_WORDS.has(w));
    if (eq > 0) {
      words = words.slice(eq + 1);
    }
  }
  const toks: Tok[] = [];
  const unknown: string[] = [];
  let i = 0;
  const powerAt = (k: number) => {
    const w = words[k];
    return w === 'puissance' || w === 'exposant' || w === 'au' || w === '^';
  };
  while (i < words.length) {
    const w = words[i]!;
    // Symbols typed or recognized as symbols.
    if (
      w === '+' ||
      w === '-' ||
      w === '*' ||
      w === '/' ||
      w === '(' ||
      w === ')' ||
      w === '='
    ) {
      toks.push({ t: w } as Tok);
      i += 1;
      continue;
    }
    if (/^\d+$/.test(w)) {
      toks.push({ t: 'num', v: Number(w) });
      i += 1;
      continue;
    }
    const phrase = PHRASES.find(([p]) => {
      const ps = p.split(' ');
      return ps.every((pw, k) => words[i + k] === pw);
    });
    if (phrase) {
      const [p, tok] = phrase;
      toks.push(...(Array.isArray(tok) ? tok : [tok]));
      i += p.split(' ').length;
      continue;
    }
    if (w in NUMBERS) {
      toks.push({ t: 'num', v: NUMBERS[w]! });
    } else if (X_WORDS.has(w)) {
      toks.push({ t: 'x' });
    } else if (E_WORDS.has(w) || (E_BEFORE_POWER.has(w) && powerAt(i + 1))) {
      toks.push({ t: 'e' });
    } else if (
      w === 'de' &&
      ['-', '+', '^', '*'].includes(toks[toks.length - 1]?.t ?? '') &&
      X_WORDS.has(words[i + 1] ?? '')
    ) {
      // «moins de x», «puissance de x»: nobody says «de» there; it is
      // «deux» misheard (Android, 2026-11-22). Dropping it is the other
      // reading (`soundAlikes`).
      toks.push({ t: 'num', v: 2, heard: 'de' });
    } else if (!FILLERS.has(w)) {
      unknown.push(w);
    }
    i += 1;
  }
  return { toks: stripLabel(toks), unknown };
}

/**
 * «f de moins x égale …», «égale …»: the label and a leading «égale» are not
 * part of the line (the board compares each line with the one before).
 */
function stripLabel(toks: Tok[]): Tok[] {
  const eq = toks.findIndex(t => t.t === '=');
  if (eq === 0) {
    return toks.slice(1);
  }
  return toks;
}

// ---------------------------------------------------------------------------
// Readings.

type Ast =
  | { k: 'num'; v: number }
  | { k: 'x' }
  | { k: 'e' }
  /** `implicit`: a product said without «fois» (2x, e^x(1+x)), written without ×. */
  | {
      k: 'bin';
      op: '+' | '-' | '*' | '/' | '^';
      a: Ast;
      b: Ast;
      implicit?: true;
    }
  | { k: 'neg'; a: Ast }
  | { k: 'fn'; fn: Fn; a: Ast }
  | { k: 'eq'; a: Ast; b: Ast };

/** One partial reading: what was read, where it stops, and how unlikely it is. */
interface Parse {
  ast: Ast;
  at: number;
  cost: number;
}

/** Costs of the less likely readings (lower is more likely). */
const COST = {
  /** An exponent or a function argument that runs on past its first factor. */
  long: 1,
  /** …and for each fraction or power it swallows (e^{x/e^{2x}+1} is unlikely). */
  swallow: 2,
  /** A denominator that runs to the next term or to the end. */
  denTerm: 1,
  /** A numerator that is the whole sum before «sur» ((x+2)/4 for «x plus deux sur quatre»). */
  numSum: 1,
  denRest: 2,
  /** A bracket he opened and never closed (closed at the end). */
  unclosed: 1,
  /** A division or a power by the number 1 (nobody says that on purpose). */
  silly: 4,
  /** A word that was neither maths nor a filler. */
  unknown: 2,
  /** A base it had to supply (an «e» the recognizer dropped). */
  repair: 1,
  /** Each later transcript of the recognizer. */
  transcript: 1,
  /** A piece of his exercise in the reading (subtracted). */
  context: 2,
  /** Each word read as the maths letter it sounds like (see `soundAlikes`). */
  soundAlike: 1,
} as const;

/** Readings kept at each step (the rest are the least likely). */
const BEAM = 48;

type Stop = (t: Tok | undefined) => boolean;

const stopAt =
  (...kinds: Tok['t'][]): Stop =>
  t =>
    t === undefined || kinds.includes(t.t);

const best = (ps: Parse[]): Parse[] => {
  const seen = new Map<string, Parse>();
  for (const p of ps) {
    const key = `${p.at}|${show(p.ast)}`;
    const old = seen.get(key);
    if (!old || p.cost < old.cost) {
      seen.set(key, p);
    }
  }
  return [...seen.values()].sort((a, b) => a.cost - b.cost).slice(0, BEAM);
};

class Reader {
  constructor(private readonly toks: Tok[]) {}

  private tok(i: number): Tok | undefined {
    return this.toks[i];
  }

  /** Is `kind` ahead at this level, before `stop`? (an explicit closer was said) */
  private ahead(i: number, kind: Tok['t'], stop: Stop): boolean {
    let depth = 0;
    for (let k = i; k < this.toks.length; k += 1) {
      const t = this.toks[k]!;
      if (t.t === '(') {
        depth += 1;
      } else if (t.t === ')') {
        if (depth === 0) {
          return kind === ')';
        }
        depth -= 1;
      } else if (depth === 0 && t.t === kind) {
        return true;
      } else if (depth === 0 && stop(t)) {
        return false;
      }
    }
    return false;
  }

  /** a ± b ± …, with a leading − allowed. */
  sum(i: number, stop: Stop): Parse[] {
    let out: Parse[] = [];
    const lead = this.tok(i)?.t === '-';
    for (const p of this.term(lead ? i + 1 : i, stop)) {
      out.push(lead ? { ...p, ast: { k: 'neg', a: p.ast } } : p);
    }
    let done: Parse[] = [];
    while (out.length > 0) {
      const next: Parse[] = [];
      for (const p of out) {
        const t = this.tok(p.at);
        if ((t?.t === '+' || t?.t === '-') && !stop(t)) {
          for (const q of this.term(p.at + 1, stop)) {
            next.push({
              ast: { k: 'bin', op: t.t, a: p.ast, b: q.ast },
              at: q.at,
              cost: p.cost + q.cost,
            });
          }
          // «x plus deux sur quatre» may also be (x+2)/4: the whole sum so
          // far on top (speech has no brackets).
          const upToOver: Stop = s => stop(s) || s?.t === '/';
          for (const q of this.term(p.at + 1, upToOver)) {
            if (this.tok(q.at)?.t !== '/') {
              continue;
            }
            const top: Ast = { k: 'bin', op: t.t, a: p.ast, b: q.ast };
            for (const d of this.denominators(q.at + 1, stop)) {
              next.push({
                ast: { k: 'bin', op: '/', a: top, b: d.ast },
                at: d.at,
                cost:
                  p.cost +
                  q.cost +
                  d.cost +
                  COST.numSum +
                  (isOne(d.ast) ? COST.silly : 0),
              });
            }
          }
        } else {
          done.push(p);
        }
      }
      out = best(next);
    }
    done = best(done);
    return done;
  }

  /** Factors joined by «fois», by nothing, or by «sur». */
  term(i: number, stop: Stop): Parse[] {
    let out = this.factor(i, stop);
    let done: Parse[] = [];
    while (out.length > 0) {
      const next: Parse[] = [];
      for (const p of out) {
        const t = this.tok(p.at);
        if (
          t === undefined ||
          stop(t) ||
          t.t === '+' ||
          t.t === '-' ||
          t.t === ')' ||
          t.t === 'endpow' ||
          t.t === '='
        ) {
          done.push(p);
          continue;
        }
        if (t.t === '/') {
          for (const d of this.denominators(p.at + 1, stop)) {
            next.push({
              ast: { k: 'bin', op: '/', a: p.ast, b: d.ast },
              at: d.at,
              cost: p.cost + d.cost + (isOne(d.ast) ? COST.silly : 0),
            });
          }
          continue;
        }
        const from = t.t === '*' && !this.loneTimes(p.at) ? p.at + 1 : p.at;
        const factors = this.factor(from, stop);
        if (factors.length === 0) {
          done.push(p);
          continue;
        }
        for (const f of factors) {
          next.push({
            ast:
              from !== p.at
                ? { k: 'bin', op: '*', a: p.ast, b: f.ast }
                : { k: 'bin', op: '*', a: p.ast, b: f.ast, implicit: true },
            at: f.at,
            cost: p.cost + f.cost,
          });
        }
      }
      out = best(next);
    }
    return best(done);
  }

  /** A denominator: the next factor, the next term, or the rest. */
  private denominators(i: number, stop: Stop): Parse[] {
    return best([
      ...this.factor(i, stop),
      ...this.term(i, stop).map(p => ({ ...p, cost: p.cost + COST.denTerm })),
      ...this.sum(i, stop).map(p => ({ ...p, cost: p.cost + COST.denRest })),
    ]);
  }

  /**
   * An atom with its powers («au carré», «puissance …»). A number followed by
   * x is one factor whose power is on x: «deux x au carré» is 2x², and
   * «puissance deux x» keeps 2x in the exponent.
   */
  factor(i: number, stop: Stop): Parse[] {
    const t = this.tok(i);
    if (t?.t === 'num' && this.tok(i + 1)?.t === 'x') {
      const n: Ast = { k: 'num', v: t.v };
      return this.powered(this.atom(i + 1, stop), stop).map(p => ({
        ...p,
        ast: { k: 'bin', op: '*', a: n, b: p.ast, implicit: true } as Ast,
      }));
    }
    return this.powered(this.atom(i, stop), stop);
  }

  private powered(atoms: Parse[], stop: Stop): Parse[] {
    let out = atoms;
    let done: Parse[] = [];
    while (out.length > 0) {
      const next: Parse[] = [];
      for (const p of out) {
        const t = this.tok(p.at);
        if (t?.t === 'sq' || t?.t === 'cube') {
          next.push({
            ast: {
              k: 'bin',
              op: '^',
              a: p.ast,
              b: { k: 'num', v: t.t === 'sq' ? 2 : 3 },
            },
            at: p.at + 1,
            cost: p.cost,
          });
        } else if (t?.t === '^') {
          for (const x of this.exponents(p.at + 1, stop)) {
            next.push({
              ast: { k: 'bin', op: '^', a: p.ast, b: x.ast },
              at: x.at,
              cost: p.cost + x.cost + (isOne(x.ast) ? COST.silly : 0),
            });
          }
        } else {
          done.push(p);
        }
      }
      out = best(next);
    }
    return best(done);
  }

  /**
   * An exponent: up to «fin de la puissance» when he said it; else its first
   * (signed) factor, or the rest.
   */
  private exponents(i: number, stop: Stop): Parse[] {
    if (this.ahead(i, 'endpow', stop)) {
      return this.sum(i, stopAt('endpow', ')', '=')).flatMap(p =>
        this.tok(p.at)?.t === 'endpow' ? [{ ...p, at: p.at + 1 }] : [],
      );
    }
    const tight = this.signedFactor(i, stop);
    const long = this.longer(i, stop).map(p => ({
      ...p,
      cost: p.cost + COST.long + COST.swallow * nested(p.ast),
    }));
    return best([...tight, ...long]);
  }

  /**
   * A «fois» with nothing after it to multiply («racine de fois plus un»):
   * the recognizer's guess for x (simulator, 2026-11-21).
   */
  private loneTimes(i: number): boolean {
    const next = this.tok(i + 1)?.t;
    return (
      this.tok(i)?.t === '*' &&
      (next === undefined ||
        ['+', '-', ')', '=', '/', 'endpow', 'sq', 'cube'].includes(next))
    );
  }

  /** A factor with a «moins» before it allowed (e^{−x}, exponentielle de −x). */
  private signedFactor(i: number, stop: Stop): Parse[] {
    const lead = this.tok(i)?.t === '-';
    return this.factor(lead ? i + 1 : i, stop).map(p =>
      lead ? { ...p, ast: { k: 'neg', a: p.ast } as Ast } : p,
    );
  }

  /**
   * What runs on past the first factor: the rest, or up to a «fois»
   * («racine de x plus un fois x au carré» may be √(x+1)·x²).
   */
  private longer(i: number, stop: Stop): Parse[] {
    const upToTimes: Stop = t => stop(t) || t?.t === '*';
    return [
      ...this.sum(i, stop),
      ...this.sum(i, upToTimes).filter(p => this.tok(p.at)?.t === '*'),
    ];
  }

  private atom(i: number, stop: Stop): Parse[] {
    const t = this.tok(i);
    if (t === undefined || stop(t)) {
      return [];
    }
    switch (t.t) {
      case 'num':
        return [{ ast: { k: 'num', v: t.v }, at: i + 1, cost: 0 }];
      case 'x':
        return [{ ast: { k: 'x' }, at: i + 1, cost: 0 }];
      case '^':
        // «puissance» with nothing before it: the recognizer dropped the
        // short «e» (seen on the simulator, 2026-11-21); in analyse, e.
        return [{ ast: { k: 'e' }, at: i, cost: COST.repair }];
      case 'e':
        return [{ ast: { k: 'e' }, at: i + 1, cost: 0 }];
      case '*':
        return this.loneTimes(i)
          ? [{ ast: { k: 'x' }, at: i + 1, cost: COST.repair }]
          : [];
      case '(': {
        const inner = this.sum(i + 1, stopAt(')', '='));
        return best(
          inner.map(p =>
            this.tok(p.at)?.t === ')'
              ? { ...p, ast: p.ast, at: p.at + 1 }
              : { ...p, cost: p.cost + COST.unclosed },
          ),
        );
      }
      case 'fn': {
        const wrap = (a: Ast): Ast =>
          t.fn === 'exp'
            ? { k: 'bin', op: '^', a: { k: 'e' }, b: a }
            : { k: 'fn', fn: t.fn, a };
        if (this.tok(i + 1)?.t === '(') {
          return this.atom(i + 1, stop).map(p => ({ ...p, ast: wrap(p.ast) }));
        }
        return best([
          ...this.signedFactor(i + 1, stop).map(p => ({
            ...p,
            ast: wrap(p.ast),
          })),
          ...this.longer(i + 1, stop).map(p => ({
            ...p,
            ast: wrap(p.ast),
            cost: p.cost + COST.long + COST.swallow * nested(p.ast),
          })),
        ]);
      }
      default:
        return [];
    }
  }

  /** The whole line: one side, or two sides joined by «égale». */
  line(): Parse[] {
    const end = this.toks.length;
    const left = this.sum(0, stopAt('='));
    const out: Parse[] = [];
    for (const l of left) {
      if (l.at === end) {
        out.push(l);
      } else if (this.tok(l.at)?.t === '=') {
        for (const r of this.sum(l.at + 1, stopAt('='))) {
          if (r.at === end) {
            out.push({
              ast: { k: 'eq', a: l.ast, b: r.ast },
              at: end,
              cost: l.cost + r.cost,
            });
          }
        }
      }
    }
    return best(out);
  }
}

const isOne = (a: Ast) => a.k === 'num' && a.v === 1;

/** Fractions and powers inside a reading. */
function nested(a: Ast): number {
  switch (a.k) {
    case 'bin':
      return (a.op === '/' || a.op === '^' ? 1 : 0) + nested(a.a) + nested(a.b);
    case 'neg':
    case 'fn':
      return nested(a.a);
    case 'eq':
      return nested(a.a) + nested(a.b);
    default:
      return 0;
  }
}

/** The safe parser's syntax, every part bracketed (the editor drops what is not needed). */
function show(a: Ast): string {
  switch (a.k) {
    case 'num':
      return String(a.v);
    case 'x':
      return 'x';
    case 'e':
      return 'e';
    case 'neg':
      return `(-(${show(a.a)}))`;
    case 'fn':
      return `${a.fn}(${show(a.a)})`;
    case 'eq':
      return `${show(a.a)}=${show(a.b)}`;
    case 'bin':
      return a.implicit
        ? `((${show(a.a)})(${show(a.b)}))`
        : `((${show(a.a)})${a.op}(${show(a.b)}))`;
  }
}

// ---------------------------------------------------------------------------
// Candidates.

export interface Candidate {
  /** Editor nodes: what «C'est ça ?» draws and what goes into his line. */
  nodes: Node[];
  /** The line as the engine reads it. */
  raw: string;
  cost: number;
}

export interface SpokenReading {
  candidates: Candidate[];
  /** The words nothing could read («je n'ai pas compris …»). */
  unknown: string[];
}

/** At most this many candidates in «C'est ça ?». */
export const MAX_CANDIDATES = 3;

/** At most this many words are tried as the letter they sound like. */
const MAX_SOUND_ALIKES = 3;

/**
 * The recognizer hears the short maths letters as numbers: «e puissance x»
 * came back as «deux puissance six» (simulator, 2026-11-21). Each such word
 * is also read as the letter, for a cost; the pieces of his exercise then
 * decide (an exercise without e^x keeps 2^6).
 */
function soundAlikes(toks: Tok[]): { toks: Tok[]; swaps: number }[] {
  // `as: null`: the word is dropped (a «de» that was a filler after all).
  const spots: { at: number; as: Tok | null }[] = [];
  toks.forEach((t, i) => {
    if (t.t !== 'num') {
      return;
    }
    if (t.heard === 'de') {
      spots.push({ at: i, as: null });
    } else if (t.v === 6) {
      spots.push({ at: i, as: { t: 'x' } });
    } else if ((t.v === 2 || t.v === 8) && toks[i + 1]?.t === '^') {
      spots.push({ at: i, as: { t: 'e' } });
    }
  });
  // Every choice of which of these words to read as the letter.
  let out: { toks: (Tok | null)[]; swaps: number }[] = [{ toks, swaps: 0 }];
  for (const spot of spots.slice(0, MAX_SOUND_ALIKES)) {
    out = out.flatMap(v => {
      const swapped = [...v.toks];
      swapped[spot.at] = spot.as;
      return [v, { toks: swapped, swaps: v.swaps + 1 }];
    });
  }
  return out.map(v => ({
    toks: v.toks.filter((t): t is Tok => t !== null),
    swaps: v.swaps,
  }));
}

/** Sample points where two readings are compared (merged when equal everywhere). */
const SAMPLES = [0.31, 1.27, -0.83, 2.05, -1.6];

function valueKey(raw: string): string | null {
  const sides = raw.split('=');
  const parts: string[] = [];
  for (const side of sides) {
    const p = parseExpression(side, { variables: ['x'] });
    if (!p.ok) {
      return null;
    }
    for (const x of SAMPLES) {
      const v = evaluateReal(p.ast, { x });
      parts.push(Number.isFinite(v) ? v.toPrecision(8) : 'nan');
    }
    parts.push('|');
  }
  return parts.join(',');
}

/**
 * Read what he said. `transcripts`: the recognizer's guesses, best first.
 * `context`: pieces of his exercise (the statement's expressions and his
 * credited lines, in the engine's syntax) that make a reading more likely.
 */
export function readSpoken(
  transcripts: readonly string[],
  context: readonly string[] = [],
): SpokenReading {
  const contextPieces = new Set(context.flatMap(piecesOf));
  const byValue = new Map<string, Candidate>();
  let unknownOfBest: string[] = [];
  transcripts.forEach((text, rank) => {
    const { toks, unknown } = tokenize(text);
    if (rank === 0) {
      unknownOfBest = unknown;
    }
    if (toks.length === 0) {
      return;
    }
    const readings = soundAlikes(toks).flatMap(v =>
      new Reader(v.toks)
        .line()
        .map(p => ({ ...p, cost: p.cost + v.swaps * COST.soundAlike })),
    );
    for (const p of readings) {
      const src = show(p.ast);
      const nodes = src.includes('=')
        ? fromExpression(src, ['x'], { line: true })
        : fromExpression(src, ['x']);
      if (!nodes || nodes.length === 0) {
        continue;
      }
      const raw = toLine(nodes);
      const key = valueKey(raw);
      if (key === null) {
        continue;
      }
      const matched = piecesOfNodes(nodes).filter(k =>
        contextPieces.has(k),
      ).length;
      const cost =
        p.cost +
        rank * COST.transcript +
        unknown.length * COST.unknown -
        matched * COST.context;
      const old = byValue.get(key);
      if (
        !old ||
        cost < old.cost ||
        (cost === old.cost && raw.length < old.raw.length)
      ) {
        byValue.set(key, { nodes, raw, cost });
      }
    }
  });
  const candidates = [...byValue.values()]
    .sort((a, b) => a.cost - b.cost || a.raw.length - b.raw.length)
    .slice(0, MAX_CANDIDATES);
  return { candidates, unknown: unknownOfBest };
}

/** The pieces of an expression (serialized): powers, groups, fractions. */
function piecesOf(expr: string): string[] {
  return expr.split('=').flatMap(side => {
    const nodes = fromExpression(side.trim(), ['x']);
    return nodes ? piecesOfNodes(nodes) : [];
  });
}

function piecesOfNodes(nodes: readonly Node[]): string[] {
  const out: string[] = [];
  const walk = (ns: readonly Node[]) => {
    ns.forEach((n, i) => {
      if (n.k === 'sym' && n.v === 'e' && ns[i + 1]?.k === 'pow') {
        out.push(serialize([n, ns[i + 1]!]));
      }
      switch (n.k) {
        case 'frac':
          out.push(serialize([n]));
          walk(n.num);
          walk(n.den);
          break;
        case 'pow':
          walk(n.exp);
          break;
        case 'group':
          out.push(serialize([n]));
          walk(n.body);
          break;
        case 'hole':
          walk(n.fill);
          break;
        default:
          break;
      }
    });
  };
  walk(nodes);
  return out;
}

// ---------------------------------------------------------------------------
// The other way: an expression said in French (the recognizer's hints).

const SAY_NUMBER = Object.fromEntries(
  Object.entries(NUMBERS)
    .filter(([w]) => w !== 'une' && w !== 'zero')
    .map(([w, v]) => [String(v), w]),
);

/** «e puissance deux x», «un plus e puissance deux x»: nodes said aloud. */
export function speak(nodes: readonly Node[]): string {
  const words: string[] = [];
  const say = (ns: readonly Node[]) => {
    for (const n of ns) {
      switch (n.k) {
        case 'sym':
          words.push(
            n.v === '+'
              ? 'plus'
              : n.v === '-'
              ? 'moins'
              : n.v === '*'
              ? 'fois'
              : n.v === '='
              ? 'égale'
              : SAY_NUMBER[n.v] ?? n.v,
          );
          break;
        case 'pow':
          words.push('puissance');
          say(n.exp);
          break;
        case 'frac':
          say(n.num);
          words.push('sur');
          say(n.den);
          break;
        case 'group':
          words.push(
            n.fn === 'sqrt'
              ? 'racine de'
              : n.fn === 'abs'
              ? 'valeur absolue de'
              : n.fn
              ? `${n.fn} de`
              : 'parenthèse',
          );
          say(n.body);
          if (!n.fn) {
            words.push('fermez la parenthèse');
          }
          break;
        case 'choose':
          say(n.n);
          say(n.r);
          break;
        case 'hole':
          say(n.fill);
          break;
      }
    }
  };
  say(nodes);
  return words.join(' ');
}

/** The maths words the recognizer should expect on any line. */
export const MATH_WORDS: readonly string[] = [
  'puissance',
  'sur',
  'plus',
  'moins',
  'fois',
  'égale',
  'au carré',
  'fin de la puissance',
  'parenthèse',
  'fermez la parenthèse',
  'racine de',
  'ln de',
  'valeur absolue de',
  'exponentielle',
  'e',
  'x',
];

/** At most this many hints (Apple: about 100 short phrases). */
const MAX_HINTS = 60;

/** The recognizer's hints: the maths words, then the exercise's pieces said aloud. */
export function hintsFor(context: readonly string[]): string[] {
  const said = context
    .flatMap(c => piecesOf(c))
    .flatMap(key => {
      const nodes = fromExpression(key, ['x']);
      return nodes ? [speak(nodes)] : [];
    });
  return [...new Set([...MATH_WORDS, ...said])].slice(0, MAX_HINTS);
}
