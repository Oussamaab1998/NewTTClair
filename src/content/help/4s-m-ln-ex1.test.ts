/**
 * The help of 4s-m-ln-ex1 (src/content/help/4s-m-ln-ex1.json): the checks
 * the generic help test cannot do for an exercise written in x.
 * - one ladder per step he writes or picks on, in his order;
 * - every small example has a function of its own: never φ, f or a similar
 *   question's function (compared at sample points, x > 0);
 * - levels 1 and 2 never show the step's own result (its rewritten form, the
 *   value of φ(1), f(1), f′(1), the bounds of α); level 3 of a card step
 *   never quotes the right card;
 * - every line to fill finishes its step in one line (credit), and a wrong
 *   chip in its first slot does not;
 * - every glossary match is text the screen shows.
 */
import { credit } from '../../ai/session/state';
import { CATALOG } from '../../app/exercises';
import { evaluateReal, parseExpression } from '../../engine/expression';
import {
  act,
  questionCtx,
  startQuestion,
  type QuestionCtx,
} from '../../hybrid/conductor/conductor';
import { isTouring } from '../../hybrid/tour/tour';
import exRaw from '../exercises/4s-m-ln-ex1.json';
import tripsRaw from '../trips.4s-m-ln-ex1.json';
import { stepKey, type ResolvedAnswer } from '../loader';
import type { Rich } from '../schema';
import { glossaryMatches, helpFor, HELP_SOURCES } from './help';
import { helpedFrames } from './checks';
import type { Ladder } from './schema';

const ID = '4s-m-ln-ex1';
const help = helpFor(ID)!;
const entry = CATALOG.find(e => e.id === ID)!;

const ctxs = new Map<string, QuestionCtx>();
function ctxOf(q: string): QuestionCtx {
  if (!entry.result.ok) {
    throw new Error(`${ID} does not load`);
  }
  if (!ctxs.has(q)) {
    ctxs.set(q, questionCtx(entry.result.loaded, entry.raw as never, q));
  }
  return ctxs.get(q)!;
}

const QUESTIONS = (exRaw as { parts: { id: string }[] }).parts.map(p => p.id);
/** Every step with a ladder, in his order: question, then route. */
const STEPS = QUESTIONS.flatMap(q =>
  helpedFrames(ctxOf(q)).map(f => `${q}/${f}`),
);
const ladderOf = (step: string): Ladder => {
  const [q, f] = step.split('/') as [string, string];
  return help.ladders[q]![f]!;
};

const squash = (s: string): string => s.replace(/\s+/g, '');
const runTexts = (r: Rich): string[] => [
  ...(r.ar ?? []).map(run => ('ar' in run ? run.ar : run.fr)),
  ...(r.fr !== undefined ? [r.fr] : []),
];

/** LaTeX of a story's function to the board's syntax (\frac{a}{b} → ((a)/(b)), \ln x → ln(x)). */
function plainOf(tex: string): string | null {
  let s = tex
    .replace(/\\left|\\right/g, '')
    .replace(/\\ln\s*x/g, 'ln(x)')
    .replace(/\\[,;!: ]/g, '');
  for (let i = 0; i < 20; i++) {
    const t = s
      .replace(/\^\{([^{}]*)\}/g, '^($1)')
      .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '(($1)/($2))');
    if (t === s) {
      break;
    }
    s = t;
  }
  s = s.replace(/[{}]/g, m => (m === '{' ? '(' : ')')).trim();
  return /\\/.test(s) || s === '' ? null : s;
}

type Fn = (x: number) => number;
function fnOf(expr: string): Fn {
  const p = parseExpression(expr, { variables: ['x'] });
  if (!p.ok) {
    throw new Error(`does not read: ${expr}`);
  }
  return x => evaluateReal(p.ast, { x });
}
const SAMPLES = [0.3, 0.7, 1.4, 2.5, 4.2];
const same = (a: Fn, b: Fn): boolean =>
  SAMPLES.every(
    x => Math.abs(a(x) - b(x)) < 1e-9 * Math.max(1, Math.abs(a(x))),
  );

/** The function an example's story defines (`g(x) = …`), if any. */
function storyFn(l: Ladder): Fn | null {
  for (const r of l.example.story) {
    const first = r.math?.split(/\\qquad|\\quad/)[0]?.trim();
    const m = first && /^[a-z]\(x\)\s*=\s*(.+)$/.exec(first);
    if (m) {
      const plain = plainOf(m[1]!);
      if (plain === null) {
        throw new Error(`the story's function does not read: ${r.math}`);
      }
      return fnOf(plain);
    }
  }
  return null;
}

describe(`${ID} help: the file`, () => {
  it('parses, unreviewed, registered, with a ladder for each step in his order', () => {
    expect(help).not.toBeNull();
    expect(help.reviewed).toBe(false);
    expect(HELP_SOURCES[ID]).toBeDefined();
    const authored = Object.entries(help.ladders).flatMap(([q, byFrame]) =>
      Object.keys(byFrame).map(f => `${q}/${f}`),
    );
    expect(authored).toEqual(STEPS);
    expect(STEPS).toHaveLength(53);
  });
});

describe(`${ID} help: the small examples`, () => {
  it("no example uses φ, f or a similar question's function", () => {
    const raw = exRaw as {
      parts: {
        groups: {
          steps: {
            kind: string;
            similar?: { graph: { args: Record<string, unknown> } }[];
          }[];
        }[];
      }[];
    };
    const exprs = new Set<string>(['ln(x)-x+1', 'x-1+(1+ln(x))/x']);
    for (const p of raw.parts) {
      for (const s of p.groups[0]!.steps) {
        for (const sim of s.similar ?? []) {
          const a = sim.graph.args;
          const e = (a.expr ?? a.g ?? a.lhs) as string | undefined;
          if (e && !/[fgh]\(x\)/.test(e)) {
            exprs.add(e);
          }
        }
      }
    }
    const others = [...exprs].map(fnOf);
    const hits = STEPS.filter(s => {
      const g = storyFn(ladderOf(s));
      return g !== null && others.some(o => same(g, o));
    });
    expect(hits).toEqual([]);
    // Some examples do have a function of their own (the check is not empty).
    expect(
      STEPS.filter(s => storyFn(ladderOf(s)) !== null).length,
    ).toBeGreaterThanOrEqual(12);
  });

  it("levels 1 and 2 never show the step's own result", () => {
    /** The step's result as it is written (squashed LaTeX or words). */
    const OWN: Record<string, string[]> = {
      'ln1A1a1/mln1A1a1.c_limit': ['(\\lnx-x+1)=-\\infty', 'φ(x)=-\\infty'],
      'ln1A1a2/mln1A1a2.c_rewrite': ['\\frac{\\lnx}{x}-1+\\frac{1}{x}'],
      'ln1A1a2/mln1A1a2.c_limit': ['φ(x)=-\\infty'],
      'ln1A1b/mln1A1b.c_rewrite': ['\\frac{\\lnx}{x-1}-1'],
      'ln1A1c1/mln1A1c1.c_inner': ["(\\lnx)'=\\frac{1}{x}"],
      'ln1A1c1/mln1A1c1.c_derive': ['\\frac{1-x}{x}'],
      'ln1A1c2/mln1A1c2.c_top': ['φ(1)=0'],
      'ln1A2/mln1A2.c_compare': ['+\\frac{3}{4}'],
      'ln1B1a/mln1B1a.c_limit': ['f(x)=-\\infty'],
      'ln1B1b1/mln1B1b1.c_rewrite': ['x-1+\\frac{1}{x}+\\frac{\\lnx}{x}'],
      'ln1B1c/mln1B1c.c_solve': ['e^{-1}', '\\frac{1}{e}'],
      'ln1B2a/mln1B2a.c_inner': ["u'(x)=\\frac{1}{x}"],
      'ln1B3/mln1B3.c_frame': ['0{,}47<\\alpha<0{,}48'],
      'ln1B4a/mln1B4a.c_slope': ["f'(1)=1"],
      'ln1B4a/mln1B4a.c_value': ['f(1)=1'],
      'ln1B4a/mln1B4a.c_line': ['y=x'],
      'ln1B4b/mln1B4b.c_rewrite': ['\\frac{\\lnx-x+1}{x}'],
    };
    const shown: string[] = [];
    for (const [step, results] of Object.entries(OWN)) {
      expect(STEPS).toContain(step);
      const l = ladderOf(step);
      const rich: Rich[] = [
        ...l.idea.text,
        ...(l.idea.legend ?? []).map(x => x.text),
        ...l.example.story,
        ...l.example.lines.flatMap(x => (x.say ? [x.say] : [])),
        l.example.rule,
        l.example.bridge,
      ];
      const texts = [
        ...rich.flatMap(runTexts),
        ...rich.flatMap(r => (r.math ? [r.math] : [])),
        ...(l.idea.legend ?? []).map(x => x.math),
        ...l.example.lines.map(x => x.math),
      ].map(squash);
      for (const r of results) {
        if (texts.some(t => t.includes(r))) {
          shown.push(`${step}: ${r}`);
        }
      }
    }
    expect(shown).toEqual([]);
  });

  it('level 3 of a card step never quotes the right card', () => {
    const quoted: string[] = [];
    for (const step of STEPS) {
      const [q, frameId] = step.split('/') as [string, string];
      const f = ctxOf(q).frames.get(frameId)?.frame;
      if (f?.type !== 'cards') {
        continue;
      }
      const texts = ladderOf(step)
        .method.text.flatMap(runTexts)
        .map(squash)
        .join('|');
      for (const c of f.cards.filter(x => x.truth === 'true')) {
        const said = squash(runTexts(c.text).join(''));
        if (said.length > 0 && texts.includes(said)) {
          quoted.push(`${step}: ${c.id}`);
        }
      }
    }
    expect(quoted).toEqual([]);
  });
});

describe(`${ID} help: the lines to fill`, () => {
  /** The question with the trip passed and every line step before `frameId` his. */
  function stateAt(ctx: QuestionCtx, frameId: string) {
    let s = startQuestion(ctx);
    if (isTouring(ctx, s)) {
      s = act(ctx, s, { kind: 'continue' }).state;
    }
    const at = s.route.indexOf(frameId);
    for (const id of s.route.slice(0, at)) {
      const f = ctx.frames.get(id)?.frame;
      const answer = ctx.loaded.answers.get(
        stepKey.main(ctx.questionId, id),
      ) as ResolvedAnswer | undefined;
      if (
        f?.type !== 'lines' ||
        answer?.kind !== 'method' ||
        answer.frame !== 'lines'
      ) {
        continue;
      }
      for (const n of answer.graph.nodes.filter(x => x.planCard === f.key)) {
        credit(s.session, 'main', n.id);
      }
    }
    s.at = at;
    return s;
  }
  const filled = (template: string, answer: readonly string[]): string => {
    let i = 0;
    return template.replace(/\{\}/g, () => answer[i++] ?? '');
  };
  const lineSteps = () => STEPS.filter(s => ladderOf(s).method.fill);

  it('every line step has one (25 of them)', () => {
    expect(lineSteps()).toHaveLength(25);
  });

  it('each line, filled with its answer, finishes its step in one line (credit)', () => {
    const unfinished: string[] = [];
    for (const step of lineSteps()) {
      const fill = ladderOf(step).method.fill!;
      const [q, frameId] = step.split('/') as [string, string];
      const ctx = ctxOf(q);
      const frame = ctx.frames.get(frameId)!.frame;
      const answer = ctx.loaded.answers.get(
        stepKey.main(q, frameId),
      ) as ResolvedAnswer;
      if (
        frame.type !== 'lines' ||
        answer.kind !== 'method' ||
        answer.frame !== 'lines'
      ) {
        unfinished.push(`${step}: not a line step`);
        continue;
      }
      const raw = filled(fill.template, fill.answer);
      const r = act(ctx, stateAt(ctx, frameId), { kind: 'line', raw });
      const credited = new Set(r.state.session.credited.main ?? []);
      const nodes = answer.graph.nodes.filter(
        n => n.main && n.planCard === frame.key,
      );
      if (r.out.reason !== 'credit' || !nodes.every(n => credited.has(n.id))) {
        unfinished.push(`${step}: ${raw} → ${r.out.reason}`);
      }
    }
    expect(unfinished).toEqual([]);
  });

  it('a wrong chip in the first slot is not credited', () => {
    const credited: string[] = [];
    for (const step of lineSteps()) {
      const fill = ladderOf(step).method.fill!;
      const [q, frameId] = step.split('/') as [string, string];
      const ctx = ctxOf(q);
      const wrong = fill.chips.find(c => c !== fill.answer[0])!;
      const raw = filled(fill.template, [wrong, ...fill.answer.slice(1)]);
      const r = act(ctx, stateAt(ctx, frameId), { kind: 'line', raw });
      if (r.out.reason === 'credit') {
        credited.push(`${step}: ${raw}`);
      }
    }
    expect(credited).toEqual([]);
  });
});

describe(`${ID} help: the glossary`, () => {
  /** Every text of the exercise and its trip: what the screen can show. */
  const screen = (() => {
    const out: string[] = [];
    const walk = (v: unknown): void => {
      if (typeof v === 'string') {
        out.push(v);
      } else if (Array.isArray(v)) {
        v.forEach(walk);
      } else if (v && typeof v === 'object') {
        Object.values(v).forEach(walk);
      }
    };
    walk(exRaw);
    walk(tripsRaw);
    return out.map(squash).join('\n');
  })();

  it('every match is text the screen shows', () => {
    const missing = help.glossary.flatMap(e =>
      e.match
        .filter(m => !screen.includes(squash(m)))
        .map(m => `${e.id}: ${m}`),
    );
    expect(missing).toEqual([]);
  });

  it('a long press on the paper finds its entries', () => {
    const ids = (pressed: string) =>
      glossaryMatches(ID, pressed).map(e => e.id);
    expect(ids('Interpréter graphiquement le résultat.')).toContain(
      'interpreter',
    );
    expect(ids('En déduire que pour tout réel x > 0')).toContain('deduire');
    expect(ids('\\lim_{x \\to 0^{+}} φ(x)')).toEqual(
      expect.arrayContaining(['lim', 'zero_plus']),
    );
    expect(ids('Étudier la position relative de (C) et Δ.')).toContain(
      'position',
    );
  });
});
