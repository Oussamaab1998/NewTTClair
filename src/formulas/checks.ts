/**
 * The rules a «Formules» theme file must follow, as functions that return
 * what is wrong (empty: fine), each issue named by its rule id so it can be
 * fixed where it is (docs/FORMULAS_PLAN.md stage 1, docs/FORMULAS_FEED_PLAN.md
 * F1). The tests run them on every theme of the app, and `npm run
 * check:formulas` on one file.
 *
 * - derivative: the law holds on sample functions (law.ts), every trap
 *   fails, exactly one «Complète» tile is right, the example is right;
 * - identity: the law holds on random values or a sampler's simulation
 *   (identity.ts), every letter has a source, traps fail and differ,
 *   exactly one tile is right, the example's values satisfy the law;
 * - limit: the numeric hint agrees with the value (limit.ts), each trap's
 *   value fails it, exactly one tile passes;
 * - theorem: the right tile is the hidden hypothesis, the traps differ from
 *   the statement (a teacher checks the mathematics);
 * - every kind: every formula is drawable, the chapters exist and are of
 *   one school year, the French is simple French.
 */
import { CURRICULUM, type Year } from '../content/curriculum';
import { evaluateReal, parseExpression } from '../engine/expression';
import { parseLatexSubset } from '../lesson/math/latexSubset';
import { studentFacingIssues } from '../method/words';
import {
  shownComplete,
  shownExample,
  shownRule,
  shownTiles,
  shownTrap,
} from './display';
import {
  checkIdentity,
  close,
  differIn,
  lettersOfRule,
  parseIn,
  unsourced,
} from './identity';
import {
  checkLaw,
  differ,
  fillHole,
  parseInX,
  sameInX,
  slope,
  valueIn,
} from './law';
import { limitHolds } from './limit';
import {
  FORMULA_VARIABLES,
  type DerivativeRule,
  type FormulaRule,
  type FormulaTheme,
  type IdentityRule,
  type LimitRule,
  type Statement,
  type TheoremRule,
} from './schema';

/** Fewer defined points than this in x: the example check says nothing. */
const MIN_X_POINTS = 5;

/** The letters an expression of a derivative law uses. */
function lettersOf(src: string): Set<string> {
  const r = parseExpression(src, { variables: [...FORMULA_VARIABLES] });
  return new Set(r.ok ? r.variables : []);
}

/** The school year a chapter belongs to, or null if the map has no such chapter. */
export function yearOfChapter(id: string): Year | null {
  return (
    CURRICULUM.tracks.find(t => t.chapters.some(c => c.id === id))?.year ?? null
  );
}

/** The year a rule is taught in (all its chapters share it). */
export function yearOfRule(rule: FormulaRule): Year | null {
  return rule.chapters.length > 0 ? yearOfChapter(rule.chapters[0]!) : null;
}

function guard(id: string, what: string, run: () => string[]): string[] {
  try {
    return run();
  } catch (e) {
    return [`${id} ${what}: ${(e as Error).message}`];
  }
}

function uniqueTrapIds(rule: FormulaRule): string[] {
  const seen = new Set<string>();
  return rule.traps.flatMap(t => {
    const twice = seen.has(t.id);
    seen.add(t.id);
    return twice ? [`${rule.id} trap ${t.id}: id used twice`] : [];
  });
}

function oneRightTile(id: string, good: number[], right: number, tiles: readonly unknown[]): string[] {
  const out: string[] = [];
  if (good.length !== 1) {
    out.push(`${id} complete: ${good.length} tiles make the law true (want 1)`);
  } else if (good[0] !== right) {
    out.push(`${id} complete: tile ${good[0]} is the true one, not ${right}`);
  }
  if (new Set(tiles.map(t => JSON.stringify(t))).size !== tiles.length) {
    out.push(`${id} complete: two tiles are the same`);
  }
  return out;
}

// derivative

export function lawIssues(rule: DerivativeRule): string[] {
  const id = rule.id;
  return guard(id, 'law', () => {
    const out: string[] = [];
    const v = checkLaw(rule.law.of, rule.law.d);
    if (v.holds === false) {
      const c = v.counterexample;
      out.push(
        `${id} law: wrong with u = ${c.u}, v = ${c.v}, n = ${c.n}, k = ${c.k}, x = ${c.x} (slope ${c.slope}, law gives ${c.d})`,
      );
    } else if (v.holds === null) {
      out.push(`${id} law: only ${v.points} defined points`);
    }
    out.push(...uniqueTrapIds(rule));
    for (const trap of rule.traps) {
      if (checkLaw(rule.law.of, trap.d).holds !== false) {
        out.push(`${id} trap ${trap.id}: not wrong (it gives the same derivative)`);
      }
    }
    rule.traps.forEach((a, i) =>
      rule.traps.slice(i + 1).forEach(b => {
        if (!differ(a.d, b.d)) {
          out.push(`${id} traps ${a.id} and ${b.id}: the same expression`);
        }
      }),
    );
    return out;
  });
}

export function completeIssues(rule: DerivativeRule): string[] {
  return guard(rule.id, 'complete', () => {
    const { template, tiles, right } = rule.complete;
    const good = tiles
      .map((tile, i) => ({ i, holds: checkLaw(rule.law.of, fillHole(template, tile)).holds }))
      .filter(t => t.holds === true)
      .map(t => t.i);
    return oneRightTile(rule.id, good, right, tiles);
  });
}

export function exampleIssues(rule: DerivativeRule): string[] {
  const id = rule.id;
  const ex = rule.example;
  return guard(id, 'example', () => {
    const out: string[] = [];
    const f = parseInX(ex.f);
    const d = parseInX(ex.d);
    const derivative = sameInX(x => slope(valueIn(f), x), valueIn(d));
    if (!derivative.same) {
      out.push(`${id} example: f′ is not the slope of f at x = ${derivative.at}`);
    } else if (derivative.points < MIN_X_POINTS) {
      out.push(`${id} example: only ${derivative.points} defined points`);
    }
    const letters = lettersOf(rule.law.of);
    if (!letters.has('u') && !letters.has('v')) {
      // A rule on x itself ((xⁿ)′, (√x)′, (1/x)′): its example may mix in
      // a constant factor or a sum, so only its derivative is checked.
      return out;
    }
    const parts = {
      u: ex.u === undefined ? undefined : parseInX(ex.u),
      v: ex.v === undefined ? undefined : parseInX(ex.v),
    };
    for (const letter of ['u', 'v', 'n', 'k'] as const) {
      if (letters.has(letter) && ex[letter] === undefined) {
        out.push(`${id} example: the law uses ${letter}, the example gives none`);
      }
    }
    const of = parseExpression(rule.law.of, {
      variables: [...FORMULA_VARIABLES],
    });
    if (of.ok) {
      const shaped = sameInX(valueIn(f), x =>
        evaluateReal(of.ast, {
          x,
          u: parts.u ? evaluateReal(parts.u, { x }) : NaN,
          v: parts.v ? evaluateReal(parts.v, { x }) : NaN,
          n: ex.n ?? NaN,
          k: ex.k ?? NaN,
        }),
      );
      if (!shaped.same) {
        out.push(`${id} example: f is not the law's function with its parts (x = ${shaped.at})`);
      } else if (shaped.points < MIN_X_POINTS) {
        out.push(`${id} example: f and its parts agree on only ${shaped.points} points`);
      }
    }
    return out;
  });
}

// identity

export function identityIssues(rule: IdentityRule): string[] {
  const id = rule.id;
  return guard(id, 'identity', () => {
    const out: string[] = [];
    for (const l of unsourced(rule)) {
      out.push(`${id} letter ${l}: no domain and not set by the sampler`);
    }
    if (out.length > 0) {
      return out;
    }
    const v = checkIdentity(rule);
    if (v.holds === false) {
      const at = Object.entries(v.scope)
        .map(([k, x]) => `${k} = ${Math.round(x * 1e4) / 1e4}`)
        .join(', ');
      out.push(`${id} law: wrong with ${at} (left ${v.lhs}, right ${v.rhs})`);
    } else if (v.holds === null) {
      out.push(`${id} law: only ${v.points} defined points`);
    }
    out.push(...uniqueTrapIds(rule));
    for (const t of rule.traps) {
      if (checkIdentity(rule, t.rhs).holds !== false) {
        out.push(`${id} trap ${t.id}: not wrong (it gives the same values)`);
      }
    }
    rule.traps.forEach((a, i) =>
      rule.traps.slice(i + 1).forEach(b => {
        if (!differIn(rule, a.rhs, b.rhs)) {
          out.push(`${id} traps ${a.id} and ${b.id}: the same expression`);
        }
      }),
    );
    const { template, tiles, right } = rule.complete;
    const good = tiles
      .map((tile, i) => ({ i, holds: checkIdentity(rule, fillHole(template, tile)).holds }))
      .filter(t => t.holds === true)
      .map(t => t.i);
    out.push(...oneRightTile(id, good, right, tiles));
    if (rule.example) {
      const letters = lettersOfRule(rule);
      const missing = letters.filter(l => !(l in rule.example!));
      if (missing.length > 0) {
        out.push(`${id} example: no value for ${missing.join(', ')}`);
      } else {
        const a = evaluateReal(parseIn(rule.law.lhs, letters), rule.example);
        const b = evaluateReal(parseIn(rule.law.rhs, letters), rule.example);
        if (!Number.isFinite(a) || !Number.isFinite(b) || !close(a, b)) {
          out.push(`${id} example: its values do not satisfy the law (${a} and ${b})`);
        }
      }
    }
    return out;
  });
}

// limit

export function limitIssues(rule: LimitRule): string[] {
  const id = rule.id;
  return guard(id, 'limit', () => {
    const out: string[] = [];
    if (!limitHolds(rule)) {
      out.push(`${id} law: the values near the point do not settle on ${rule.law.value}`);
    }
    out.push(...uniqueTrapIds(rule));
    for (const t of rule.traps) {
      if (limitHolds(rule, t.value)) {
        out.push(`${id} trap ${t.id}: not wrong (the values settle on it too)`);
      }
    }
    const { tiles, right } = rule.complete;
    const good = tiles.map((t, i) => ({ i, ok: limitHolds(rule, t) })).filter(t => t.ok).map(t => t.i);
    out.push(...oneRightTile(id, good, right, tiles));
    return out;
  });
}

// theorem

const sameStatement = (a: Statement, b: Statement): boolean =>
  JSON.stringify(a) === JSON.stringify(b);

export function theoremIssues(rule: TheoremRule): string[] {
  const id = rule.id;
  const out: string[] = [];
  const { hide, tiles, right } = rule.complete;
  const hidden = rule.statement.if[hide];
  if (hidden === undefined) {
    out.push(`${id} complete: hypothesis ${hide} does not exist`);
  } else if (tiles[right] !== hidden) {
    out.push(`${id} complete: the right tile is not the hidden hypothesis`);
  }
  if (new Set(tiles).size !== tiles.length) {
    out.push(`${id} complete: two tiles are the same`);
  }
  out.push(...uniqueTrapIds(rule));
  rule.traps.forEach((t, i) => {
    if (sameStatement(t.statement, rule.statement)) {
      out.push(`${id} trap ${t.id}: the same statement as the theorem`);
    }
    rule.traps.slice(i + 1).forEach(o => {
      if (sameStatement(t.statement, o.statement)) {
        out.push(`${id} traps ${t.id} and ${o.id}: the same statement`);
      }
    });
  });
  return out;
}

// every kind

/** Every formula the student sees, by name, for the drawable check. */
export function shownLatex(rule: FormulaRule): [string, string][] {
  const out: [string, string][] = [];
  const add = (what: string, s: { latex: string } | { text: string }) => {
    if ('latex' in s) {
      out.push([what, s.latex]);
    }
  };
  add('rule', shownRule(rule));
  add('complete', shownComplete(rule));
  shownTiles(rule).forEach((s, i) => add(`tile ${i}`, s));
  rule.traps.forEach(t => add(`trap ${t.id}`, shownTrap(rule, t.id)));
  shownExample(rule).forEach((latex, i) => out.push([`example ${i}`, latex]));
  return out;
}

export function drawIssues(rule: FormulaRule): string[] {
  return guard(rule.id, 'display', () =>
    shownLatex(rule).flatMap(([what, latex]) => {
      try {
        parseLatexSubset(latex);
        return [];
      } catch (e) {
        return [`${rule.id} ${what}: not drawable (${(e as Error).message}): ${latex}`];
      }
    }),
  );
}

/** The track a chapter belongs to, or null. */
const trackOfChapter = (id: string): string | null =>
  CURRICULUM.tracks.find(t => t.chapters.some(c => c.id === id))?.id ?? null;

/**
 * The chapters exist, at most one per track. A rule may cite chapters of two
 * years: where sections first meet it in different years, each student sees
 * it in his own year, or as a reminder of the year before (decision 8).
 */
export function chapterIssues(rule: FormulaRule): string[] {
  const out: string[] = [];
  const tracks = new Set<string>();
  for (const c of rule.chapters) {
    const track = trackOfChapter(c);
    if (track === null) {
      out.push(`${rule.id} chapter ${c}: not in the curriculum map`);
    } else if (tracks.has(track)) {
      out.push(`${rule.id} chapters: two chapters of ${track}`);
    } else {
      tracks.add(track);
    }
  }
  return out;
}

const ARABIC = /[؀-ۿ]/;

function textIssues(where: string, text: string): string[] {
  const out: string[] = studentFacingIssues({ fr: text }).map(
    i => `${where}: ${i}`,
  );
  if (ARABIC.test(text)) {
    out.push(`${where}: Arabic`);
  }
  if (/[?؟]/.test(text)) {
    out.push(`${where}: a question`);
  }
  return out;
}

/** Pieces of a sentence (a hypothesis, a conclusion, a tile): no full stop at the end. */
function pieceIssues(where: string, text: string): string[] {
  return [
    ...textIssues(where, text),
    ...(text.endsWith('.') ? [`${where}: ends with a full stop`] : []),
  ];
}

export function wordIssues(rule: FormulaRule): string[] {
  const id = rule.id;
  const say = 'say' in rule ? rule.say : undefined;
  const copy = 'copy' in rule ? rule.copy : undefined;
  const out = [
    ...pieceIssues(`${id} name`, rule.name),
    ...(say !== undefined ? textIssues(`${id} say`, say) : []),
    ...(copy !== undefined ? textIssues(`${id} copy`, copy) : []),
    ...(copy !== undefined && !copy.endsWith('.') ? [`${id} copy: does not end with a full stop`] : []),
    ...(rule.condition ? textIssues(`${id} condition`, rule.condition) : []),
  ];
  if (rule.kind === 'derivative' && rule.example.where) {
    out.push(...textIssues(`${id} example where`, rule.example.where));
  }
  if (rule.kind === 'theorem') {
    const pieces = (where: string, st: Statement) => [
      ...st.if.flatMap((h, i) => pieceIssues(`${where} if ${i}`, h)),
      ...pieceIssues(`${where} then`, st.then),
    ];
    out.push(...pieces(`${id} statement`, rule.statement));
    rule.traps.forEach(t => out.push(...pieces(`${id} trap ${t.id}`, t.statement)));
    rule.complete.tiles.forEach((t, i) => out.push(...pieceIssues(`${id} tile ${i}`, t)));
  }
  const titles = new Set<string>();
  for (const t of rule.traps) {
    out.push(...pieceIssues(`${id} trap ${t.id} title`, t.title));
    out.push(...textIssues(`${id} trap ${t.id} why`, t.why));
    if (!t.why.endsWith('.')) {
      out.push(`${id} trap ${t.id} why: does not end with a full stop`);
    }
    if (titles.has(t.title)) {
      out.push(`${id} trap ${t.id} title: used twice`);
    }
    titles.add(t.title);
  }
  return out;
}

function kindIssues(rule: FormulaRule): string[] {
  switch (rule.kind) {
    case 'derivative':
      return [...lawIssues(rule), ...completeIssues(rule), ...exampleIssues(rule)];
    case 'identity':
      return identityIssues(rule);
    case 'limit':
      return limitIssues(rule);
    case 'theorem':
      return theoremIssues(rule);
  }
}

export function ruleIssues(rule: FormulaRule): string[] {
  return [
    ...kindIssues(rule),
    ...drawIssues(rule),
    ...chapterIssues(rule),
    ...wordIssues(rule),
  ];
}

export function themeIssues(theme: FormulaTheme): string[] {
  const out: string[] = [];
  const ids = new Set<string>();
  const names = new Set<string>();
  for (const rule of theme.rules) {
    if (ids.has(rule.id)) {
      out.push(`${rule.id}: id used twice`);
    }
    if (names.has(rule.name)) {
      out.push(`${rule.id}: name used twice`);
    }
    ids.add(rule.id);
    names.add(rule.name);
    out.push(...ruleIssues(rule));
  }
  return out;
}
