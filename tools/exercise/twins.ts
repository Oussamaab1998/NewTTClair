/**
 * The derja pass of an exercise (D113 clear words, D114 French twins):
 * every tutor sentence rewritten in clear derja with its simple-French twin.
 *
 *   npx tsx tools/exercise/twins.ts extract <id> <out.json> [--chunks n] [--missing]
 *     the unique derja sentences of the exercise, its errors, its maps and
 *     its help, each with where it is used, cut into n chunk files
 *     (<out>.1.json …) along question boundaries; --missing: only those
 *     with no French twin yet;
 *   npx tsx tools/exercise/twins.ts check <chunk.json> <rewrites.json>
 *     a chunk's rewrites: every key covered, runs that pass the RTL rules,
 *     French twins with no Arabic, no unclear word left;
 *   npx tsx tools/exercise/twins.ts apply <id> <rewrites.json> [more.json…]
 *     writes them back (2-space JSON), sentence by sentence.
 *
 * A sentence is `{"ar": [runs], "math"?: …}`, with the exam's French beside
 * it or not; the exercise's title is not one. Its key is its runs and its formula: the same words in
 * two places are written once.
 */
import fs from 'node:fs';
import path from 'node:path';

import { bannedIn } from '../../src/ai/prompt/lexicon';
import { unclearIn } from '../../src/content/clarity';
import { moreBannedIn } from '../../src/content/help/checks';
import { findRunIssues, type ArRuns } from '../../src/lesson/rich/runs';
import { tripsFileFor } from './files';

const ROOT = path.resolve(__dirname, '../..');

interface Sentence {
  ar: ArRuns;
  math?: string;
  simple?: string;
  [k: string]: unknown;
}

interface Item {
  key: string;
  /** Which question it belongs to ('' for the whole exercise). */
  question: string;
  ar: ArRuns;
  math?: string;
  /** Where it is used: file, then a path with ids. */
  where: string[];
}

interface Rewrite {
  key: string;
  ar: ArRuns;
  simple: string;
  /** Only when the formula changes or is added (never a new value). */
  math?: string;
}

const filesOf = (id: string) => ({
  exercise: path.join(ROOT, 'src/content/exercises', `${id}.json`),
  misconceptions: path.join(
    ROOT,
    'src/content/exercises',
    `${id}.misconceptions.json`,
  ),
  // Older maps are named differently (trips.sc-ex2.json): found by their exerciseId.
  trips: tripsFileFor(id) ?? path.join(ROOT, 'src/content', `trips.${id}.json`),
  help: path.join(ROOT, 'src/content/help', `${id}.json`),
});

const keyOf = (s: { ar: ArRuns; math?: string }): string =>
  JSON.stringify([s.ar, s.math ?? null]);

const isSentence = (x: unknown): x is Sentence =>
  !!x && typeof x === 'object' && Array.isArray((x as Sentence).ar);

/** Every sentence of a JSON value, with a readable path (ids where there are ids). */
function walk(
  v: unknown,
  at: string,
  question: string,
  visit: (s: Sentence, where: string, question: string) => void,
): void {
  if (Array.isArray(v)) {
    v.forEach((x, i) => {
      const o = x && typeof x === 'object' ? (x as Record<string, unknown>) : {};
      const id = typeof o.id === 'string' ? o.id : String(i);
      const truth =
        typeof o.truth === 'string' ? ` (card ${o.truth})` : '';
      walk(x, `${at}[${id}${truth}]`, question, visit);
    });
    return;
  }
  if (!v || typeof v !== 'object') {
    return;
  }
  if (isSentence(v)) {
    visit(v, at, question);
  }
  for (const [k, x] of Object.entries(v as Record<string, unknown>)) {
    if (k === 'ar' && isSentence(v)) {
      continue;
    }
    // The exercise's own title is a name (D96), not a sentence of the tutor;
    // a finding's or a map step's title is one.
    if (k === 'title' && !/[.[]/.test(at)) {
      continue;
    }
    let q = question;
    if (x && typeof x === 'object' && !Array.isArray(x)) {
      const qid = (x as { id?: unknown }).id;
      if (k === 'ladders' || /^ln|^exp|^[A-C]\d|^\d/.test(k)) {
        // help ladders are keyed by question id
      }
      if (typeof qid === 'string' && at.endsWith('parts')) {
        q = qid;
      }
    }
    const truth =
      x && typeof x === 'object' && typeof (x as { truth?: unknown }).truth === 'string'
        ? ` (card ${(x as { truth: string }).truth})`
        : '';
    walk(x, `${at}.${k}${truth}`, q, visit);
  }
}

function questionOfPath(where: string, ids: readonly string[]): string {
  return ids.find(id => where.includes(`[${id}]`) || where.includes(`.${id}.`) || where.includes(`.${id}`)) ?? '';
}

function extract(
  id: string,
  out: string,
  chunks: number,
  missing = false,
): void {
  const f = filesOf(id);
  const ex = JSON.parse(fs.readFileSync(f.exercise, 'utf8')) as {
    parts: { id: string }[];
  };
  const ids = ex.parts.map(p => p.id).sort((a, b) => b.length - a.length);
  const order = ex.parts.map(p => p.id);
  const items = new Map<string, Item>();
  for (const [name, file] of Object.entries(f)) {
    if (!fs.existsSync(file)) {
      continue;
    }
    const json: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
    walk(json, name, '', (s, where) => {
      if (missing && typeof s.simple === 'string') {
        return;
      }
      const key = keyOf(s);
      const question = questionOfPath(where, ids);
      const item = items.get(key);
      if (item) {
        item.where.push(where);
        if (item.question === '' && question !== '') {
          item.question = question;
        }
      } else {
        items.set(key, {
          key,
          question,
          ar: s.ar,
          ...(s.math !== undefined && { math: s.math }),
          where: [where],
        });
      }
    });
  }
  const all = [...items.values()].sort(
    (a, b) =>
      (a.question === '' ? -1 : order.indexOf(a.question)) -
      (b.question === '' ? -1 : order.indexOf(b.question)),
  );
  // Chunks along question boundaries, about the same size.
  const target = Math.ceil(all.length / chunks);
  const groups: Item[][] = [];
  let cur: Item[] = [];
  let curQ: string | null = null;
  for (const it of all) {
    if (cur.length >= target && it.question !== curQ && groups.length < chunks - 1) {
      groups.push(cur);
      cur = [];
    }
    cur.push(it);
    curQ = it.question;
  }
  groups.push(cur);
  fs.writeFileSync(out, JSON.stringify({ exerciseId: id, items: all }, null, 2));
  groups.forEach((g, i) => {
    const file = out.replace(/\.json$/, `.${i + 1}.json`);
    fs.writeFileSync(file, JSON.stringify({ exerciseId: id, items: g }, null, 2));
    const qs = [...new Set(g.map(x => x.question || '(whole exercise)'))];
    console.log(`${path.basename(file)}: ${g.length} sentences, ${qs.join(' ')}`);
  });
  console.log(`${all.length} unique sentences`);
}

const ARABIC = /[؀-ۿ]/;

function checkRewrites(chunkFile: string, rewritesFile: string): string[] {
  const chunk = JSON.parse(fs.readFileSync(chunkFile, 'utf8')) as {
    exerciseId: string;
    items: Item[];
  };
  const rewrites = JSON.parse(fs.readFileSync(rewritesFile, 'utf8')) as Rewrite[];
  const subject = (
    JSON.parse(fs.readFileSync(filesOf(chunk.exerciseId).exercise, 'utf8')) as {
      subject?: string;
    }
  ).subject;
  const byKey = new Map(rewrites.map(r => [r.key, r]));
  const issues: string[] = [];
  for (const it of chunk.items) {
    const r = byKey.get(it.key);
    if (!r) {
      issues.push(`missing: ${it.key.slice(0, 80)}`);
      continue;
    }
    const where = (r.simple ?? '').slice(0, 40);
    if (!Array.isArray(r.ar) || r.ar.length === 0) {
      issues.push(`${where}: ar must be runs`);
      continue;
    }
    for (const p of findRunIssues(r.ar)) {
      issues.push(`${where}: run ${p.index}: ${p.problem}`);
    }
    if (typeof r.simple !== 'string' || r.simple.trim() === '') {
      issues.push(`${it.key.slice(0, 60)}: no simple`);
    } else if (ARABIC.test(r.simple)) {
      issues.push(`${where}: Arabic in simple`);
    }
    if (r.math !== undefined && ARABIC.test(r.math)) {
      issues.push(`${where}: Arabic in math`);
    }
    const runs = {
      ar: r.ar.flatMap(x => ('ar' in x ? [x.ar] : [])),
      fr: r.ar.flatMap(x => ('fr' in x ? [x.fr] : [])),
    };
    for (const w of unclearIn(runs, subject)) {
      issues.push(`${where}: unclear «${w.word}»: ${w.use}`);
    }
    const arText = runs.ar.join(' ');
    for (const b of bannedIn(arText)) {
      issues.push(`${where}: not Tunisian «${b.phrase}»: say «${b.use}»`);
    }
    for (const w of moreBannedIn(arText)) {
      issues.push(`${where}: refused word «${w}»`);
    }
    if (/(^|[^\u0621-\u064A])(?:ال|بال|لل|وال|و|ف|ب|ل|ك)?(?:دال[ةه]|متغير|[أا]س(?:س|ي)?)(?![\u0621-\u064A])/.test(arText.replace(/[\u064B-\u0652]/g, ''))) {
      issues.push(`${where}: «الدالة / المتغيّر / الأُس»: say « la fonction », « la variable », « l’exposant » in French`);
    }
    const qMarks = it.ar.some(x => 'ar' in x && x.ar.includes('؟'));
    const newQ = r.ar.some(x => 'ar' in x && x.ar.includes('؟'));
    if (qMarks !== newQ) {
      issues.push(`${where}: a question must stay a question (and a statement a statement)`);
    }
  }
  const known = new Set(chunk.items.map(i => i.key));
  for (const r of rewrites) {
    if (!known.has(r.key)) {
      issues.push(`not in this chunk: ${r.key.slice(0, 60)}`);
    }
  }
  return issues;
}

/**
 * A component's props are validated by `RichPropsSchema`, strict and with no
 * twin (D114: the AI tool schemas stay as they are): their derja is
 * rewritten, but a `simple` there would turn the component into its fallback.
 */
function dropTwinsInProps(v: unknown, inProps = false): void {
  if (Array.isArray(v)) {
    v.forEach(x => dropTwinsInProps(x, inProps));
    return;
  }
  if (!v || typeof v !== 'object') {
    return;
  }
  const o = v as Record<string, unknown>;
  if (inProps && Array.isArray(o.ar)) {
    delete o.simple;
  }
  const isSpec = typeof o.component === 'string';
  for (const [k, x] of Object.entries(o)) {
    dropTwinsInProps(x, inProps || (isSpec && k === 'props'));
  }
}

function apply(id: string, rewriteFiles: readonly string[]): void {
  const byKey = new Map<string, Rewrite>();
  for (const file of rewriteFiles) {
    for (const r of JSON.parse(fs.readFileSync(file, 'utf8')) as Rewrite[]) {
      byKey.set(r.key, r);
    }
  }
  let changed = 0;
  let left = 0;
  for (const file of Object.values(filesOf(id))) {
    if (!fs.existsSync(file)) {
      continue;
    }
    const json: unknown = JSON.parse(fs.readFileSync(file, 'utf8'));
    walk(json, '', '', s => {
      const r = byKey.get(keyOf(s));
      if (!r) {
        left += 1;
        return;
      }
      s.ar = r.ar;
      s.simple = r.simple;
      if (r.math !== undefined) {
        s.math = r.math;
      }
      changed += 1;
    });
    dropTwinsInProps(json);
    fs.writeFileSync(file, `${JSON.stringify(json, null, 2)}\n`);
  }
  console.log(`${changed} sentences rewritten, ${left} left as they were`);
}

function main(): number {
  const [cmd, ...args] = process.argv.slice(2);
  if (cmd === 'extract' && args[0] && args[1]) {
    const n = args.indexOf('--chunks');
    extract(
      args[0],
      args[1],
      n >= 0 ? Number(args[n + 1]) || 1 : 1,
      args.includes('--missing'),
    );
    return 0;
  }
  if (cmd === 'check' && args[0] && args[1]) {
    const issues = checkRewrites(args[0], args[1]);
    if (issues.length === 0) {
      console.log('✓ every sentence rewritten, clear, with its French twin');
      return 0;
    }
    console.log(issues.slice(0, 60).join('\n'));
    console.log(`✗ ${issues.length} issue(s)`);
    return 1;
  }
  if (cmd === 'apply' && args[0] && args.length > 1) {
    apply(args[0], args.slice(1));
    return 0;
  }
  console.log(
    'usage: twins.ts extract <id> <out.json> [--chunks n] [--missing] | check <chunk.json> <rewrites.json> | apply <id> <rewrites.json…>',
  );
  return 1;
}

process.exit(main());
