/**
 * Component contract shared by JSON content and planner output (docs/COMPONENTS_CONTRACT.md,
 * docs/AMENDMENTS.md A3). Props are JSON-only; each component validates its own props
 * with its registry schema before rendering.
 */
import { z } from 'zod';

export const COMPONENT_NAMES = [
  // Probabilités
  'Urn',
  'OutcomeSpace',
  'EventPicker',
  'ComplementView',
  'LawBuilder',
  'LawChart',
  'BinomialExplorer',
  // probability2 (docs/COMPONENTS_PROBABILITY_V2.md)
  'GroupBoxes',
  'ChoiceProduct',
  'SlotsPattern',
  'PartWholeBar',
  'SpreadSlider',
  'RepeatedRuns',
  'VariableTable',
  'EventAreaModel',
  'UrnTemplate',
  'ProbabilityTree',
  // Analyse
  'FunctionPlot',
  'PointOnCurve',
  'FoldSymmetry',
  'TangentSlope',
  'SecantToTangent',
  'VariationTableBuilder',
  'AreaUnderCurve',
  'LimitExplorer',
  'CurveCompare',
  'SequenceExplorer',
  'InverseMirror',
  // Pack C (tpl.curve_draw): placing points and lines on the paper's grid.
  'GridPlacer',
  // Pack G0 (comp.PointPlacer): points only, in a repère or on a graduated line.
  'PointPlacer',
  // Pack G1 (comp.GeometryCanvas): the plane figure, mockup A «Figure épinglée».
  'GeometryCanvas',
  // Pack B2-line (comp.IntervalBuilder): an interval on a graduated line, mockup A «Poser les bornes».
  'IntervalBuilder',
  // Pack F2 (comp.TrigCircle): points on the trigonometric circle, mockup A «Toucher les graduations».
  'TrigCircle',
  // Pack B2.2 (comp.TableBuilder): sign, variation and values tables, mockup A «Ligne par ligne».
  'TableBuilder',
  // Pack J4 (comp.ComplexPlane): the complex plane, mockup A «Repère + affixes».
  'ComplexPlane',
  // Pack I (comp.SolidViewer): the solid, mockup A «Papier, puis tourner par crans».
  'SolidViewer',
  // Pack L (comp.StatsDistribution): a statistics chart, mockup A «Je tape sur la grille».
  'StatsDistribution',
  // Pack H3 (comp.LocusTracer): a moving point and its image's trace, mockup A «Je bouge, ça trace».
  'LocusTracer',
  // Pack K (comp.ArithBoards): residue table, Euclid's ladder, cycle of powers, mockup A «Tableau et échelle».
  'ArithBoards',
  // Generic primitives (COMPONENT_CATALOG.md)
  'ParameterPlayground',
  'PredictReveal',
  'CompareTwo',
  'ExampleGenerator',
  'CounterexampleHunt',
  'StepThrough',
  'NumericTwin',
  'WorkedExample',
] as const;
export const ComponentNameSchema = z.enum(COMPONENT_NAMES);
export type ComponentName = z.infer<typeof ComponentNameSchema>;

/** Any JSON object: no functions, no undefined, no class instances. */
export const JsonObjectSchema = z.record(z.string(), z.json());
export type JsonObject = z.infer<typeof JsonObjectSchema>;

export const ComponentSpecSchema = z.strictObject({
  component: ComponentNameSchema,
  instanceId: z.string().min(1).optional(),
  props: JsonObjectSchema,
});
export type ComponentSpec = z.infer<typeof ComponentSpecSchema>;

export type ComponentMode = 'interactive' | 'readonly' | 'replay';

export interface ComponentEvent {
  component: ComponentName;
  instanceId: string;
  name: string;
  payload: JsonObject;
  ts: number;
}

export interface ComponentResult {
  correct: boolean | null;
  details: JsonObject;
  misconceptionHints?: string[];
}

export interface ComponentHostProps<P> {
  props: P;
  mode: ComponentMode;
  locale: 'ar-TN' | 'fr';
  onEvent: (e: ComponentEvent) => void;
  onResult?: (r: ComponentResult) => void;
}

/** Imperative handle every component exposes (ask / long-press / report send it along). */
export interface ComponentHandle {
  getStateSnapshot(): JsonObject;
}

export interface RegistryEntry<P> {
  schema: z.ZodType<P>;
  kind: 'visual' | 'task';
  weight: 'light' | 'heavy';
  /** Skill ids. */
  teaches: string[];
}

export type ComponentSpecCheck =
  | { ok: true; spec: ComponentSpec }
  | {
      ok: false;
      reason: 'unknown_component' | 'invalid_spec';
      issues: string[];
    };

/** Never throws: the caller renders a fallback and logs `component_error` on failure. */
export function checkComponentSpec(raw: unknown): ComponentSpecCheck {
  const r = ComponentSpecSchema.safeParse(raw);
  if (r.success) {
    return { ok: true, spec: r.data };
  }
  const name = (raw as { component?: unknown } | null)?.component;
  const unknown =
    typeof name === 'string' &&
    !(COMPONENT_NAMES as readonly string[]).includes(name);
  return {
    ok: false,
    reason: unknown ? 'unknown_component' : 'invalid_spec',
    issues: r.error.issues.map(i => `${i.path.join('.')}: ${i.message}`),
  };
}
