/**
 * The components a help answer may show (owner, 2026-11-22: "the AI can use
 * any component of any chapter we are working on"; D110, plan §4): every
 * registered component with a catalog description. The question's family
 * (probability and counting, or analysis) and the generic ones come with
 * their props in the cached prefix; the other family is listed by name and
 * its props come from component_schema (one tool step), so the prompt stays
 * small. Props keep balls / draw / k: an example draws its own urn.
 */
import { CATALOG_META } from '../../components/catalogMeta';
import type { ComponentName } from '../../components/contract';
import { REGISTRY } from '../../components/registry';
import type { QuestionCtx } from '../../hybrid/conductor/conductor';
import { propsOf } from '../../planner/llm/catalog';
import type { MenuEntry } from './types';

type Family = 'probability' | 'analysis' | 'generic';

const ANALYSIS: ReadonlySet<string> = new Set([
  'FunctionPlot',
  'PointOnCurve',
  'FoldSymmetry',
  'LimitExplorer',
  'SecantToTangent',
  'TangentSlope',
  'VariationTableBuilder',
]);
const GENERIC: ReadonlySet<string> = new Set([
  'PredictReveal',
  'CompareTwo',
  'ExampleGenerator',
  'NumericTwin',
  'StepThrough',
]);

export const familyOf = (name: string): Family =>
  ANALYSIS.has(name)
    ? 'analysis'
    : GENERIC.has(name)
    ? 'generic'
    : 'probability';

/** Every component a help answer can show (registered, with a description). */
export function helpComponents(): ComponentName[] {
  return (Object.keys(REGISTRY) as ComponentName[]).filter(
    n => CATALOG_META[n] !== undefined,
  );
}

/** How an example names its own function (the registry's are the exercises'). */
export const EXPR_FN_NOTE =
  'Functions (fn, compareFn, numerator, denominator): always YOUR example\'s, written "expr:" then an expression in x with ^, e^(...), ln(...), sqrt(...), e.g. "expr:(e^x+e^(-x))/2"; never an id of the list (those are the exercises\' functions).';

/**
 * One valid props_json per component the help most often wants (shape only:
 * the AI puts its own numbers in). Each is checked against its schema
 * (help.test.ts), so the model copies a shape that draws.
 */
export const HELP_PROPS_EXAMPLES: Partial<Record<ComponentName, string>> = {
  ProbabilityTree:
    '{"branches":[{"id":"b","latex":"B","p":"3/5","children":[{"id":"b.l","latex":"L","p":"1/4"},{"id":"b.nl","latex":"\\\\overline{L}","p":"3/4"}]},{"id":"nb","latex":"\\\\overline{B}","p":"2/5","children":[{"id":"nb.l","latex":"L","p":"1/2"},{"id":"nb.nl","latex":"\\\\overline{L}","p":"1/2"}]}],"mark":["b","b.l"]}',
  FoldSymmetry: '{"fn":"expr:x^2/(1+x^4)","domain":[-3,3]}',
  FunctionPlot: '{"fn":"expr:(e^x+e^(-x))/2","domain":[-2,2]}',
  PointOnCurve: '{"fn":"expr:x^2+1","x0":1,"domain":[-3,3]}',
};

const whenOf = (name: ComponentName): string => {
  const m = CATALOG_META[name]!;
  const example = HELP_PROPS_EXAMPLES[name];
  return [
    m.whenToUse,
    `He: ${m.studentAction}`,
    ...(m.propsNote ? [`Props: ${m.propsNote}`] : []),
    ...(familyOf(name) === 'analysis' ? [EXPR_FN_NOTE] : []),
    ...(example
      ? [`A valid props_json (shape only, put YOUR numbers): ${example}`]
      : []),
  ].join(' ');
};

const propsCache = new Map<string, string>();
/** A component's props, compact, with its own urn fields (null: not offered). */
export function helpSchemaOf(name: string): string | null {
  if (!helpComponents().includes(name as ComponentName)) {
    return null;
  }
  let p = propsCache.get(name);
  if (p === undefined) {
    p = propsOf(name as ComponentName, { keepExperiment: true });
    propsCache.set(name, p);
  }
  return p;
}

/** The menu of a question: its family and the generic ones in full, the rest by name. */
export function helpMenu(ctx: Pick<QuestionCtx, 'pack'>): MenuEntry[] {
  const mine: Family =
    ctx.pack.domain === 'analysis' ? 'analysis' : 'probability';
  const all = helpComponents();
  const full = all.filter(n => {
    const f = familyOf(n);
    return f === mine || f === 'generic';
  });
  const named = all.filter(n => !full.includes(n));
  return [
    ...full.map(name => ({
      name,
      when: whenOf(name),
      props: helpSchemaOf(name),
    })),
    ...named.map(name => ({
      name,
      when:
        familyOf(name) === 'analysis'
          ? `${CATALOG_META[name]!.whenToUse} ${EXPR_FN_NOTE}`
          : CATALOG_META[name]!.whenToUse,
      props: null,
    })),
  ];
}
