/// <reference types="node" />
/**
 * «Demande au prof» measured with the REAL help call (D110, plan stage 6,
 * docs/AI_HELP_PLAN.md): presses of «Un autre exemple» / «Explique
 * autrement» built as the board builds them (src/ai/help: the request, the
 * route, the checks), sent through the same money gate as `moves`.
 *
 *   npm run tutor -- help [--cap 8] [--dry] [--exercises a,b] [--levels 1,3]
 *                         [--kinds example,explain] [--personas new,weak]
 *                         [--concurrency 4]
 *
 * The sample: every exercise of the app's catalog with help levels; per
 * question its first step with a help ladder; each level of --levels, each
 * button, each persona. Personas:
 * - new: no history (the digest says so), no error;
 * - weak: the warm-up of the exercise answered «je ne sais pas» throughout,
 *   and «Mes erreurs» seeded with the app's 11 demo errors (src/mistakes/seed.ts).
 *
 * PAID unless --dry: each press is one to four model calls. A call is made
 * only while its worst case fits under what is left of --cap (default $8);
 * then the run stops. --dry sends nothing and prints the estimate.
 *
 * Output (gitignored): out/help-<time>.md (every press: what was asked,
 * the model, cost, wait, refusals and their reasons, the answer as text,
 * the component), and out/help-summary.csv (one row per press).
 */
import { appendFileSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

import { unlimitedBudget } from '../../src/ai/budget/monthly';
import {
  answerText,
  createHelp,
  helpMenu,
  helpRequest,
  helpSchemaOf,
  questionSkills,
  type HelpCallLog,
  type HelpKind,
  type HelpLevel,
  type HelpResult,
} from '../../src/ai/help';
import { profileDigest } from '../../src/ai/profile/digest';
import { applyWarmup, emptyProfile } from '../../src/ai/profile/profile';
import { createBudget } from '../../src/ai/session/budget';
import type { MessagesTransport } from '../../src/ai/transport/messagesApi';
import { CATALOG } from '../../src/app/exercises';
import { helpFor } from '../../src/content/help/help';
import type { LoadedExercise } from '../../src/content/loader';
import {
  act,
  questionCtx,
  startQuestion,
  type QuestionCtx,
} from '../../src/hybrid/conductor/conductor';
import type { ConductorState } from '../../src/hybrid/conductor/types';
import { isTouring } from '../../src/hybrid/tour/tour';
import { errorsDigest } from '../../src/mistakes/aiDigest';
import { emptyErrors, type ErrorLog } from '../../src/mistakes/log';
import { seedLog } from '../../src/mistakes/seed';
import type { WarmupAnswer } from '../../src/warmup/warmup';
import { cappedTransport, type CallRecord } from './moves';

export const HELP_CAP_USD = 8;

type Persona = 'new' | 'weak';

interface Press {
  exerciseId: string;
  questionId: string;
  frameId: string;
  level: HelpLevel;
  kind: HelpKind;
  persona: Persona;
}

interface Outcome {
  press: Press;
  model: string;
  result: HelpResult;
  calls: HelpCallLog[];
  ms: number;
}

const list = (v: string | undefined, d: string[]): string[] =>
  v
    ? v
        .split(',')
        .map(x => x.trim())
        .filter(Boolean)
    : d;

/** The board on that step: past the tour, the route at the step. */
function stateAt(ctx: QuestionCtx, frameId: string): ConductorState | null {
  let s = startQuestion(ctx);
  for (let i = 0; i < 3 && isTouring(ctx, s); i++) {
    s = act(ctx, s, { kind: 'continue' }).state;
  }
  const at = s.route.indexOf(frameId);
  return at < 0 ? null : { ...s, at };
}

/** The persona's digest and errors for one exercise. */
function personaOf(
  persona: Persona,
  loaded: LoadedExercise,
  ctx: QuestionCtx,
  log: ErrorLog,
) {
  if (persona === 'new') {
    return {
      profile: profileDigest(null, ctx.pack.notes, ctx.exerciseId),
      errors: { text: '', ids: [] as string[] },
    };
  }
  const now = Date.parse('2026-11-23T10:00:00Z');
  const warm = loaded.exercise.warmup;
  const answers: WarmupAnswer[] = (warm?.questions ?? []).map(q => ({
    id: q.id,
    skill: q.skill,
    verdict: 'dont_know',
  }));
  const p = applyWarmup(emptyProfile(now), ctx.exerciseId, answers, now);
  const facts = (id: string, exerciseId: string) => {
    const e = CATALOG.find(x => x.id === exerciseId);
    const m = e?.result.ok ? e.result.loaded.misconceptions.get(id) : undefined;
    return m ? { title: m.title ?? id, skillId: m.skillId } : null;
  };
  return {
    profile: profileDigest(p, ctx.pack.notes, ctx.exerciseId),
    errors: errorsDigest(log, {
      skills: questionSkills(ctx),
      exerciseId: ctx.exerciseId,
      facts,
    }),
  };
}

const usd = (n: number) => `$${n.toFixed(4)}`;
const pct = (xs: number[], q: number): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0
    ? 0
    : s[Math.min(s.length - 1, Math.floor(q * s.length))]!;
};

export async function helpCommand(
  a: Record<string, string>,
  load: (id: string) => { loaded: LoadedExercise; raw: never },
  outDir: string,
  transport: () => MessagesTransport,
): Promise<void> {
  const dry = a.dry === 'true';
  const cap = Number(a.cap ?? HELP_CAP_USD);
  const levels = list(a.levels, ['1', '3']).map(l =>
    l === 'solution' ? 'solution' : (Number(l) as 1 | 2 | 3),
  ) as HelpLevel[];
  const kinds = list(a.kinds, ['explain', 'example']) as HelpKind[];
  const personas = list(a.personas, ['new', 'weak']) as Persona[];
  const concurrency = Math.max(1, Number(a.concurrency ?? 4));
  const wanted = a.exercises ? new Set(list(a.exercises, [])) : null;

  // The sample: per question, its first step with a ladder.
  const presses: Press[] = [];
  for (const e of CATALOG) {
    if (!e.result.ok || (wanted && !wanted.has(e.id))) {
      continue;
    }
    const help = helpFor(e.id);
    for (const [questionId, frames] of Object.entries(help?.ladders ?? {})) {
      const frameId = Object.keys(frames)[0];
      if (!frameId) {
        continue;
      }
      for (const persona of personas) {
        for (const level of levels) {
          for (const kind of kinds) {
            presses.push({
              exerciseId: e.id,
              questionId,
              frameId,
              level,
              kind,
              persona,
            });
          }
        }
      }
    }
  }

  const budget = createBudget({ sessionCapUsd: cap });
  const records: CallRecord[] = [];
  const gate = cappedTransport({
    inner: dry ? null : transport(),
    budget,
    onCall: c => records.push(c),
  });
  const log = seedLog(Date.parse('2026-11-20T10:00:00Z'));
  const empty = emptyErrors();
  const outcomes: Outcome[] = [];
  const skipped: string[] = [];

  const one = async (p: Press): Promise<void> => {
    if (gate.capped()) {
      return;
    }
    const { loaded, raw } = load(p.exerciseId);
    let ctx: QuestionCtx;
    try {
      ctx = questionCtx(loaded, raw, p.questionId);
    } catch {
      skipped.push(`${p.exerciseId}/${p.questionId}: no question context`);
      return;
    }
    const state = stateAt(ctx, p.frameId);
    const ladder = helpFor(p.exerciseId)?.ladders[p.questionId]?.[p.frameId];
    if (!state || !ladder) {
      skipped.push(
        `${p.exerciseId}/${p.questionId}/${p.frameId}: step not on the route`,
      );
      return;
    }
    const who = personaOf(
      p.persona,
      loaded,
      ctx,
      p.persona === 'weak' ? log : empty,
    );
    const req = helpRequest({
      ctx,
      state,
      ladder,
      level: p.level,
      kind: p.kind,
      press: 1,
      solution: null,
      earlier: [],
      profile: who.profile,
      errors: who.errors,
      menu: helpMenu(ctx),
    });
    const calls: HelpCallLog[] = [];
    const help = createHelp({
      transport: gate,
      budget: unlimitedBudget(),
      schemaOf: helpSchemaOf,
      onCall: c => calls.push(c),
    });
    const t0 = Date.now();
    const result = await help(req);
    outcomes.push({
      press: p,
      model: req.model,
      result,
      calls,
      ms: Date.now() - t0,
    });
    const tag = result.ok ? `ok ${result.answer.model}` : result.reason;
    console.log(
      `${outcomes.length}/${presses.length} ${p.exerciseId} ${p.questionId} L${
        p.level
      } ${p.kind} ${p.persona}: ${tag} ${usd(
        result.ok ? result.answer.costUsd : result.costUsd,
      )}`,
    );
  };

  // A few presses at a time (a student waits on one; the run on several).
  const queue = [...presses];
  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      for (let p = queue.shift(); p; p = queue.shift()) {
        await one(p);
      }
    }),
  );

  // ---- the report
  mkdirSync(outDir, { recursive: true });
  const stamp = new Date().toISOString().replace(/[:.]/g, '-');
  const md: string[] = [
    `# «Demande au prof»: ${
      dry ? 'DRY run (nothing sent)' : 'live run'
    } ${stamp}`,
    '',
    `Presses planned ${presses.length}, done ${outcomes.length}${
      gate.capped() ? ' (the cap stopped the run)' : ''
    }; spent ${usd(budget.spentUsd())} of the ${usd(cap)} cap; ${
      records.length
    } model calls.`,
    '',
  ];
  const ok = outcomes.filter(o => o.result.ok);
  const byKey = (f: (o: Outcome) => string) => {
    const m = new Map<string, Outcome[]>();
    for (const o of outcomes) {
      m.set(f(o), [...(m.get(f(o)) ?? []), o]);
    }
    return m;
  };
  const costOf = (o: Outcome) =>
    o.result.ok ? o.result.answer.costUsd : o.result.costUsd;
  md.push('## Summary', '');
  md.push(
    `- shown: ${ok.length} of ${outcomes.length}; refused twice: ${
      outcomes.filter(o => !o.result.ok && o.result.reason === 'refused').length
    }; no answer (offline, error): ${
      outcomes.filter(o => !o.result.ok && o.result.reason === 'offline').length
    }`,
  );
  md.push(
    `- shown after a refusal: ${
      ok.filter(o => o.result.ok && o.result.answer.refusals > 0).length
    }`,
  );
  for (const [k, os] of byKey(o => `${o.press.kind} (${o.model} first)`)) {
    const costs = os.map(costOf);
    const ms = os.map(o => o.ms);
    md.push(
      `- ${k}: ${os.length} presses, cost mean ${usd(
        costs.reduce((s, x) => s + x, 0) / os.length,
      )}, wait p50 ${(pct(ms, 0.5) / 1000).toFixed(1)} s, p90 ${(
        pct(ms, 0.9) / 1000
      ).toFixed(1)} s`,
    );
  }
  const comps = ok.flatMap(o =>
    o.result.ok && o.result.answer.component
      ? [o.result.answer.component.component]
      : [],
  );
  md.push(
    `- components shown: ${comps.length} (${
      [...new Set(comps)]
        .map(c => `${c} ×${comps.filter(x => x === c).length}`)
        .join(', ') || 'none'
    })`,
  );
  const reasons = outcomes.flatMap(o => o.calls.flatMap(c => c.rejected));
  const counts = new Map<string, number>();
  for (const r of reasons) {
    const key = r.replace(/block \d+/g, 'block n').slice(0, 90);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  md.push('', '### Refusal reasons (all calls)', '');
  for (const [r, n] of [...counts].sort((x, y) => y[1] - x[1]).slice(0, 25)) {
    md.push(`- ${n} × ${r}`);
  }
  if (skipped.length > 0) {
    md.push('', '### Skipped', '', ...skipped.map(s => `- ${s}`));
  }
  md.push('', '## Every press', '');
  for (const o of outcomes) {
    const p = o.press;
    md.push(
      `### ${p.exerciseId} ${p.questionId} · ${p.frameId} · level ${p.level} · ${p.kind} · ${p.persona}`,
      '',
      `route: ${o.model}; ${o.calls
        .map(
          c =>
            `${c.model} ${usd(c.costUsd)} ${(c.latencyMs / 1000).toFixed(1)} s${
              c.rejected.length ? ` refused: ${c.rejected.join(' | ')}` : ''
            }`,
        )
        .join(' → ')}; total ${usd(costOf(o))}, ${(o.ms / 1000).toFixed(1)} s`,
      '',
    );
    if (o.result.ok) {
      const ans = o.result.answer;
      md.push(
        ...ans.blocks.map(b =>
          b.type === 'math' ? `    $${b.latex}$` : `    ${answerText([b])}`,
        ),
      );
      if (ans.component) {
        md.push(
          '',
          `    [component ${ans.component.component}] ${JSON.stringify(
            ans.component.props,
          ).slice(0, 400)}`,
        );
      }
    } else {
      md.push(`    (no answer: ${o.result.reason})`);
    }
    md.push('');
  }
  const file = path.join(outDir, `help-${stamp}.md`);
  writeFileSync(file, md.join('\n'));
  const csv = path.join(outDir, 'help-summary.csv');
  if (!existsSync(csv)) {
    writeFileSync(
      csv,
      'run,exercise,question,frame,level,kind,persona,route,model,ok,reason,refusals,calls,usd,ms,component\n',
    );
  }
  appendFileSync(
    csv,
    outcomes
      .map(o => {
        const r = o.result;
        return [
          stamp,
          o.press.exerciseId,
          o.press.questionId,
          o.press.frameId,
          o.press.level,
          o.press.kind,
          o.press.persona,
          o.model,
          r.ok ? r.answer.model : '',
          r.ok,
          r.ok ? '' : r.reason,
          r.ok ? r.answer.refusals : r.refusals,
          o.calls.length,
          costOf(o).toFixed(5),
          o.ms,
          r.ok && r.answer.component ? r.answer.component.component : '',
        ].join(',');
      })
      .join('\n') + '\n',
  );
  console.log(`\nspent ${usd(budget.spentUsd())}; report: ${file}`);
}
