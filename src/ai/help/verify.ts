/**
 * Every help answer is checked here before he sees it (D110,
 * docs/AI_HELP_PLAN.md §6); a refused one goes back once with the reasons.
 * 1. The blocks pass the teacher's checks (src/ai/teacher/verify.ts):
 *    Tunisian words, French runs, no formula inside Arabic, math that
 *    parses, every "=" true (the engine), no value of his question he has
 *    not found nor its calculation, a final question cut off.
 * 2. «Un autre exemple» is a solved example: its lines are math blocks, or
 *    it shows a component.
 * 3. The component, if any: one of the menu; its props pass its schema with
 *    no fallback on the exercise's urn (rule 4: an invalid one is refused,
 *    never drawn); it reveals no value he has not found (its `reveals`
 *    rules, and any number of its props); it is not the exercise's urn.
 * The model never decides what is right: the numbers it shows are checked
 * by the engine, and the component computes its own from its props.
 */
import type { ComponentName, ComponentSpec } from '../../components/contract';
import { REGISTRY, resolveSpec } from '../../components/registry';
import { revealedByRules } from '../../components/reveals';
import { EXPR_FN_PREFIX } from '../../engine/analysis';
import type { Fraction } from '../../engine/rational';
import { parseRat, sameRat } from '../../engine/rationalFormat';
import { plain } from '../checks/lines';
import { verifyTeacher } from '../teacher/verify';
import { forbiddenValues } from '../verify/message';
import type { HelpAnswerIn } from './tool';
import type { HelpBlock, HelpRequest } from './types';

export type HelpVerdict =
  | { ok: true; blocks: HelpBlock[]; component: ComponentSpec | null }
  | { ok: false; reasons: string[] };

/** Every number of a props object (numbers, and strings that are one number). */
function propNumbers(v: unknown, out: Fraction[] = []): Fraction[] {
  if (typeof v === 'number' && Number.isFinite(v)) {
    const f = parseRat(String(v));
    if (f) {
      out.push(f);
    }
  } else if (typeof v === 'string') {
    const f = parseRat(v.trim());
    if (f) {
      out.push(f);
    }
  } else if (Array.isArray(v)) {
    v.forEach(x => propNumbers(x, out));
  } else if (v && typeof v === 'object') {
    Object.values(v).forEach(x => propNumbers(x, out));
  }
  return out;
}

/** Props of the analysis components that name a function. */
const FN_PROPS = ['fn', 'compareFn', 'numerator', 'denominator'] as const;

/** Small whole numbers (counts, labels, sizes) say nothing about his answer. */
const telling = (f: Fraction): boolean => {
  const n = f[0] / f[1];
  return !(Number.isInteger(n) && Math.abs(n) <= 2);
};

function checkComponent(
  input: NonNullable<HelpAnswerIn['component']>,
  req: Pick<HelpRequest, 'context' | 'menu'>,
  reasons: string[],
): ComponentSpec | null {
  if (!req.menu.some(m => m.name === input.name)) {
    reasons.push(
      req.menu.length === 0
        ? 'component: none can be shown on this step; answer with blocks only (component null)'
        : `component: ${input.name} is not in the menu`,
    );
    return null;
  }
  let props: unknown;
  try {
    props = JSON.parse(input.props_json);
  } catch {
    reasons.push('component: props_json is not one JSON object');
    return null;
  }
  if (!props || typeof props !== 'object' || Array.isArray(props)) {
    reasons.push('component: props_json is not one JSON object');
    return null;
  }
  // No experiment: a component that draws an urn takes YOUR example's.
  const r = resolveSpec({
    component: input.name as ComponentName,
    props: props as never,
  });
  if (!r.ok) {
    reasons.push(
      `component: ${r.reason} (${r.detail.slice(
        0,
        300,
      )}). Give every prop its schema asks for, with your example's values.`,
    );
    return null;
  }
  const resolved = r.props as Record<string, unknown>;
  // A curve of the app's registry is an exercise's own function: an example
  // draws a function of its own (`expr:`).
  const registryFn = FN_PROPS.map(k => resolved[k]).find(
    v => typeof v === 'string' && !v.startsWith(EXPR_FN_PREFIX),
  );
  if (registryFn !== undefined) {
    reasons.push(
      `component: ${r.name} draws "${String(
        registryFn,
      )}", a function of the exercises; draw YOUR example's function with "expr:<an expression in x>"`,
    );
    return null;
  }
  const forbidden = forbiddenValues(
    req.context.verify,
    Number.POSITIVE_INFINITY,
  );
  const isAnswer = (v: Fraction) => forbidden.some(f => sameRat(f.value, v));
  const rule = revealedByRules(
    REGISTRY[r.name]?.reveals,
    resolved,
    undefined,
    isAnswer,
  );
  const leaked = propNumbers(resolved)
    .filter(telling)
    .find(v => isAnswer(v));
  if (rule || leaked) {
    reasons.push(
      `component: ${r.name} would show ${
        leaked ? plain(leaked) : 'a value'
      } of his question, which he has not found yet; use numbers of your own example`,
    );
    return null;
  }
  const urn = req.context.verify.experiment?.urn;
  if (
    urn !== undefined &&
    'balls' in resolved &&
    JSON.stringify(resolved.balls) === JSON.stringify(urn)
  ) {
    reasons.push(
      `component: ${r.name} draws the exercise's own urn; draw the urn of YOUR example`,
    );
    return null;
  }
  return { component: r.name, props: resolved as never };
}

/**
 * Words with one Tunisian word in their place (src/ai/prompt/lexicon.ts and
 * the teacher's list): swapped before the checks instead of refusing the
 * answer (the live measurement of 2026-11-23 refused dozens for them).
 * «زوج» is not here: as a pair it is right.
 */
export const WORD_REPAIRS: readonly [string, string][] = [
  ['اثنين', 'زوز'],
  ['الاتنين', 'الزوز'],
  ['جوج', 'زوز'],
  ['لماذا', 'علاش'],
  ['شحال', 'قدّاش'],
  ['نسحب', 'نجبدو'],
  ['لكن', 'أما'],
  ['مزيان', 'مليح'],
  ['هاذا', 'هذا'],
];

const AR_LETTER = '\u0600-\u06FF';
const REPAIR_PATTERNS = WORD_REPAIRS.map(
  ([from, to]) =>
    [
      new RegExp(`(^|[^${AR_LETTER}])(و?)${from}(?![${AR_LETTER}])`, 'g'),
      to,
    ] as const,
);

/** An Arabic sentence with the known non-Tunisian words swapped. */
export function repairWords(text: string): string {
  return REPAIR_PATTERNS.reduce(
    (t, [re, to]) =>
      t.replace(re, (_m, before: string, wa: string) => `${before}${wa}${to}`),
    text,
  );
}

export function verifyHelp(
  raw: HelpAnswerIn,
  req: Pick<HelpRequest, 'kind' | 'context' | 'menu'>,
): HelpVerdict {
  const input: HelpAnswerIn = {
    ...raw,
    blocks: raw.blocks.map(b =>
      b.type === 'ar' ? { ...b, text: repairWords(b.text) } : b,
    ),
  };
  const reasons: string[] = [];
  // A fr block is drawn as text: LaTeX there shows its backslashes.
  input.blocks.forEach((b, i) => {
    if (b.type === 'fr' && b.text.includes('\\')) {
      reasons.push(
        `block ${
          i + 1
        }: LaTeX in a fr block shows as raw text; write the formula in its own math block`,
      );
    }
  });
  const t = verifyTeacher(input.blocks, req.context.verify);
  if (!t.ok) {
    reasons.push(...t.reasons);
  }
  const component = input.component
    ? checkComponent(input.component, req, reasons)
    : null;
  if (
    t.ok &&
    req.kind === 'example' &&
    !t.blocks.some(b => b.type === 'math') &&
    !input.component
  ) {
    reasons.push(
      'a solved example needs its lines: write each calculation of YOUR example in its own math block',
    );
  }
  return reasons.length > 0 || !t.ok
    ? { ok: false, reasons }
    : { ok: true, blocks: t.blocks, component };
}
