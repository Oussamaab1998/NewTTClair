/**
 * A press of «Un autre exemple» / «Explique autrement» made into a request
 * (D110, docs/AI_HELP_PLAN.md §3): the teacher's exercise context, the help
 * levels he read (as plain text, so the AI does not repeat them), his tries
 * on the step, the profile digest (warm-up first) and «Mes erreurs» on the
 * question's skills, the earlier presses, and the model from the route.
 * Pure: the board passes what it has.
 */
import { explainLanguage } from '../../i18n/explain';
import type { ExplanationKind, Ladder } from '../../content/help/schema';
import type { Rich } from '../../content/schema';
import type { QuestionCtx } from '../../hybrid/conductor/conductor';
import type { ConductorState } from '../../hybrid/conductor/types';
import { richText } from '../packs/build';
import { prerequisiteClosure } from '../profile/digest';
import { teacherContext } from '../teacher/context';
import { HELP_MODEL, type HelpKind, type HelpLevel } from './route';
import type { HelpBlock, HelpRequest, MenuEntry } from './types';

const text = (r: Rich | undefined): string => richText(r).trim();

/** The help levels he has read up to `level`, as plain text. */
export function ladderText(
  ladder: Ladder,
  level: HelpLevel,
  solution: string | null,
): string {
  const upTo = level === 'solution' ? 3 : level;
  const out: string[] = [];
  const legend = (rows: readonly { math: string; text: Rich }[] | undefined) =>
    (rows ?? []).map(r => `  ${r.math}: ${text(r.text)}`);
  out.push(
    "Level 1, L'idée:",
    ...ladder.idea.text.map(t => `  ${text(t)}`),
    ...legend(ladder.idea.legend),
  );
  if (upTo >= 2) {
    const ex = ladder.example;
    out.push(
      'Level 2, Un exemple résolu (its numbers are its own):',
      ...ex.story.map(t => `  ${text(t)}`),
      ...legend(ex.legend),
      ...ex.lines.map(l => `  ${l.say ? `${text(l.say)} ` : ''}${l.math}`),
      `  Rule: ${text(ex.rule)}`,
      `  Back to the exercise: ${text(ex.bridge)}`,
    );
  }
  if (upTo >= 3) {
    const m = ladder.method;
    out.push(
      'Level 3, La méthode sur nos nombres:',
      ...m.text.map(t => `  ${text(t)}`),
      ...(m.formula ? [`  Formula: ${m.formula}`] : []),
      ...(m.fill
        ? [`  A line to fill: ${m.fill.lead ?? ''} ${m.fill.template}`]
        : []),
    );
  }
  if (level === 'solution') {
    out.push(
      solution
        ? `He has seen the step's full solution: ${solution}`
        : "He has seen the step's full solution (on his screen above).",
    );
  }
  return out.join('\n');
}

/** The skills of the question and their older prerequisites. */
export function questionSkills(ctx: QuestionCtx): string[] {
  const notes = ctx.pack.notes;
  if (notes) {
    return prerequisiteClosure([...notes.skills, ...notes.prerequisites]);
  }
  // No route notes (a question built without them): the skills its errors name.
  return [
    ...new Set([...ctx.loaded.misconceptions.values()].map(m => m.skillId)),
  ];
}

/** His tries on the step he is on (counts and the slips the engine named). */
export function triesText(state: ConductorState): string {
  const p = state.progress;
  const parts: string[] = [];
  if (p.attempts > 0) {
    parts.push(`${p.attempts} wrong answer(s) on this step`);
  }
  if (p.dontKnows > 0) {
    parts.push(`«Je ne sais pas» pressed ${p.dontKnows} time(s)`);
  }
  const slips = Object.keys(p.slips);
  if (slips.length > 0) {
    parts.push(`slips the engine named here: ${slips.join(', ')}`);
  }
  return parts.join('; ');
}

/** An answer as plain text (earlier presses, for the next one). */
export function answerText(blocks: readonly HelpBlock[]): string {
  return blocks
    .map(b =>
      b.type === 'math'
        ? b.latex
        : b.type === 'fr'
        ? b.text
        : b.runs.map(r => ('ar' in r ? r.ar : r.fr)).join(' '),
    )
    .join(' / ');
}

export function helpRequest(o: {
  ctx: QuestionCtx;
  state: ConductorState;
  ladder: Ladder;
  level: HelpLevel;
  kind: HelpKind;
  press: number;
  /** The step's solution as plain text, once revealed (null: not yet). */
  solution: string | null;
  earlier: readonly HelpBlock[][];
  profile: string;
  errors: { text: string; ids: readonly string[] };
  menu: MenuEntry[];
  /** A prepared question and its answer he asks about (D111). */
  about?: string;
  /** The kind that helps him, when one is known (D125). */
  startWith?: ExplanationKind;
}): HelpRequest {
  return {
    kind: o.kind,
    level: o.level,
    press: o.press,
    context: teacherContext(o.ctx, o.state),
    levelText: ladderText(o.ladder, o.level, o.solution),
    about: o.about ?? '',
    tries: triesText(o.state),
    earlier: o.earlier.map(answerText),
    profile: o.profile,
    errors: o.errors.text,
    menu: o.menu,
    model: HELP_MODEL,
    ...(explainLanguage() === 'fr' && { language: 'fr' as const }),
    ...(o.startWith !== undefined &&
      o.kind === 'explain' && { startWith: o.startWith }),
  };
}
